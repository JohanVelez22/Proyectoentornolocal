import net from 'node:net';

/**
 * Pide al sistema `n` puertos libres en 127.0.0.1 (escuchando en el puerto 0 a la vez y cerrando).
 * Evita elegir puertos al azar, que en Windows pueden caer en los rangos reservados por Hyper-V/WinNAT.
 */
export async function puertosLibres(n: number): Promise<number[]> {
  const servidores = await Promise.all(
    Array.from(
      { length: n },
      () =>
        new Promise<net.Server>((ok, mal) => {
          const s = net.createServer();
          s.once('error', mal);
          s.listen(0, '127.0.0.1', () => ok(s));
        }),
    ),
  );
  const puertos = servidores.map((s) => (s.address() as net.AddressInfo).port);
  await Promise.all(servidores.map((s) => new Promise<void>((ok) => s.close(() => ok()))));
  return puertos;
}
