/**
 * Credencial de Escritorio remoto en el Administrador de credenciales de Windows, que es de donde
 * `mstsc.exe` toma el usuario y la contraseña de un servidor (`TERMSRV/<servidor>`).
 *
 * Se escribe con `CredWriteW` (advapi32 por FFI con koffi) y no con `cmdkey`, porque la línea de
 * órdenes de un proceso la puede leer cualquier programa del usuario. Es de SESIÓN (no se guarda en
 * el disco) y se borra al cerrar la ventana de Escritorio remoto. Una credencial que ya tuviera la
 * persona para ese servidor no se toca nunca: se reconoce la propia por su comentario.
 */
export interface CredencialesEscritorio {
  /** `propia`: la escribió WolfCore Dev; `ajena`: ya había una de la persona; `no`: ninguna. */
  mirar(destino: string): 'propia' | 'ajena' | 'no';
  /** false si Windows no la aceptó. */
  poner(destino: string, usuario: string, contrasena: string): boolean;
  /** Borra solo la propia. */
  quitar(destino: string): void;
}

const CRED_TYPE_GENERIC = 1;
const CRED_PERSIST_SESSION = 1;
/** CRED_MAX_CREDENTIAL_BLOB_SIZE. */
const MAX_BLOB = 5 * 512;
export const COMENTARIO_CREDENCIAL = 'WolfCore Dev (temporal)';

/** Nombre que busca `mstsc.exe`: sin puerto, aunque la conexión use otro. */
export const destinoCredencial = (host: string): string => `TERMSRV/${host}`;

interface Koffi {
  load(n: string): { func(...a: unknown[]): (...a: unknown[]) => unknown };
  struct(def: Record<string, unknown>): unknown;
  pointer(t: unknown): unknown;
  out(t: unknown): unknown;
  decode(p: unknown, t: unknown): unknown;
}

let cargadas: Promise<CredencialesEscritorio | null> | null = null;

/** null si koffi o la librería no cargan (entonces Windows pide la contraseña). */
export function credencialesEscritorioWin(): Promise<CredencialesEscritorio | null> {
  return (cargadas ??= cargar().catch(() => null));
}

async function cargar(): Promise<CredencialesEscritorio> {
  const mod = (await import('koffi')) as unknown as { default?: unknown };
  const koffi = (mod.default ?? mod) as Koffi;
  const lib = koffi.load('advapi32.dll');
  const T = koffi.struct({
    Flags: 'uint32',
    Type: 'uint32',
    TargetName: 'str16',
    Comment: 'str16',
    FechaBaja: 'uint32',
    FechaAlta: 'uint32',
    CredentialBlobSize: 'uint32',
    CredentialBlob: 'void *',
    Persist: 'uint32',
    AttributeCount: 'uint32',
    Attributes: 'void *',
    TargetAlias: 'str16',
    UserName: 'str16',
  });
  const p = koffi.pointer(T);
  const CredWriteW = lib.func('__stdcall', 'CredWriteW', 'int', [p, 'uint32']);
  const CredReadW = lib.func('__stdcall', 'CredReadW', 'int', [
    'str16',
    'uint32',
    'uint32',
    koffi.out(koffi.pointer('void *')),
  ]);
  const CredDeleteW = lib.func('__stdcall', 'CredDeleteW', 'int', ['str16', 'uint32', 'uint32']);
  const CredFree = lib.func('__stdcall', 'CredFree', 'void', ['void *']);

  const mirar = (destino: string): 'propia' | 'ajena' | 'no' => {
    const sal: unknown[] = [null];
    if (!CredReadW(destino, CRED_TYPE_GENERIC, 0, sal) || !sal[0]) return 'no';
    try {
      const c = koffi.decode(sal[0], T) as { Comment: string | null };
      return c.Comment === COMENTARIO_CREDENCIAL ? 'propia' : 'ajena';
    } finally {
      CredFree(sal[0]);
    }
  };
  return {
    mirar,
    poner(destino, usuario, contrasena) {
      const blob = Buffer.from(contrasena, 'utf16le');
      if (blob.length === 0 || blob.length > MAX_BLOB || mirar(destino) === 'ajena') return false;
      try {
        return (
          CredWriteW(
            {
              Flags: 0,
              Type: CRED_TYPE_GENERIC,
              TargetName: destino,
              Comment: COMENTARIO_CREDENCIAL,
              FechaBaja: 0,
              FechaAlta: 0,
              CredentialBlobSize: blob.length,
              CredentialBlob: blob,
              Persist: CRED_PERSIST_SESSION,
              AttributeCount: 0,
              Attributes: null,
              TargetAlias: null,
              UserName: usuario,
            },
            0,
          ) !== 0
        );
      } finally {
        blob.fill(0);
      }
    },
    quitar(destino) {
      if (mirar(destino) === 'propia') CredDeleteW(destino, CRED_TYPE_GENERIC, 0);
    },
  };
}
