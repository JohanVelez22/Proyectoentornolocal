import { defineStore } from 'pinia';
import { computed, ref, shallowRef } from 'vue';
import {
  alternarTemaFavorito,
  huecoTemaPropio,
  IDS_TEMAS,
  MAX_TEMAS_PROPIOS,
  sinTemasHuerfanos,
  MAX_TEMAS_FAVORITOS,
  TEMAS_FAVORITOS_INICIALES,
  conVisibilidad,
  esPerfilBase,
  esPerfilUso,
  herramientaVisible as herramientaVisibleEnPerfil,
  moduloVisible as moduloVisibleEnPerfil,
  modulosVisibles as modulosVisiblesEnPerfil,
  perfilModificado as perfilUsoModificado,
  personalizar,
  restablecerPerfil,
  temaEfectivo,
  temaEsOscuro,
  temasOcultosValidos,
  temasProtegidos,
  type CambiosPreferenciasUi,
  type IdTema,
  type IdTemaClaro,
  type IdTemaIntegrado,
  type IdTemaPropio,
  type IdTemaOscuro,
  type EstadoPerfilUso,
  type FormatoHora,
  type PerfilBase,
  type PerfilUso,
  type PreferenciasUi,
  type TemaPropio,
} from '@pel/core';
import { api } from '../api';
import { cambiarFormatoHora, cambiarIdioma, idioma, textos, type Idioma } from '../i18n';
import { registrarTemasPropios, resolverPropio } from '../temas';

export type TemaUi = PreferenciasUi['tema'];

/** ¿Se pinta oscuro? 'sistema' sigue al del sistema (`prefers-color-scheme`); un tema, su base. */
export function esOscuro(tema: TemaUi, sistemaOscuro: boolean): boolean {
  return tema === 'sistema' ? sistemaOscuro : temaEsOscuro(tema);
}

/**
 * Tema, idioma, acento y asistente de primer uso. Los cambios se aplican al instante (en caliente)
 * y se guardan en `config.json` → `ui`; si guardar falla, se vuelve al valor anterior.
 */
export const usePreferencias = defineStore('preferencias', () => {
  const tema = ref<TemaUi>('sistema');
  /** Con «Seguir al sistema», el tema que se pinta en modo claro y en modo oscuro. */
  const temaSistemaClaro = ref<IdTemaClaro>('claro');
  const temaSistemaOscuro = ref<IdTemaOscuro>('oscuro');
  /** Temas escondidos de la galería y de los menús (Personalizar lista). */
  const temasOcultos = ref<IdTemaIntegrado[]>([]);
  /** Temas creados por la persona (shallow: se envían tal cual al guardar). */
  const temasPropios = shallowRef<TemaPropio[]>([]);
  /** P4b: temas marcados con la estrella en el selector rápido (arriba del menú, hasta 6). */
  const temasFavoritos = ref<IdTema[]>([]);
  const acento = ref<string | null>(null);
  const asistenteVisto = ref(true);
  /** El asistente de primeros pasos ya se completó u omitió (true hasta leerlo: no se abre solo). */
  const asistenteConfigVisto = ref(true);
  /** «Preparar la IA local» ya se ofreció al abrir (true hasta leerlo: no se abre solo). */
  const asistenteIaVisto = ref(true);
  /** Ya se avisó del costo de abrir un agente (se muestra una sola vez). */
  const avisoCostoAgentes = ref(false);
  /** Muestra las secciones avanzadas de la barra lateral (Contenedores). */
  const seccionesAvanzadas = ref(false);
  /** Animación del logo al abrir la aplicación (D56). */
  const animacionInicio = ref(true);
  /** Animación de inicio completa aunque Windows tenga apagados los efectos de animación. */
  const animacionesForzadas = ref(false);
  /** Efecto de cristal: degradado de fondo y superficies translúcidas (G1b). */
  const efectoCristal = ref(true);
  /** Listas de versiones: mostrar también las que ya no tienen soporte (G5a). */
  const versionesAntiguas = ref(false);
  /** Cómo se lee la hora en todo el programa: la del idioma, 12 horas o 24 horas. */
  const formatoHora = ref<FormatoHora>('sistema');
  /**
   * Perfil de uso (P5): qué módulos del menú y qué tarjetas de Herramientas se ven. Hasta leer las
   * preferencias vale Experto (todo a la vista): nunca se esconde algo por no haber cargado aún.
   */
  const perfilUso = ref<PerfilUso>('experto');
  /** Perfil fijo del que partió Personalizado. */
  const perfilUsoBase = ref<PerfilBase>('intermedio');
  const modulosOcultos = ref<string[]>([]);
  const herramientasOcultas = ref<string[]>([]);
  const cargado = ref(false);

  function aplicar(leidas: PreferenciasUi): void {
    const p = sinTemasHuerfanos({
      ...leidas,
      temasFavoritos: leidas.temasFavoritos ?? [],
      temasPropios: leidas.temasPropios ?? [],
    });
    temasPropios.value = p.temasPropios;
    registrarTemasPropios(p.temasPropios);
    tema.value = p.tema;
    temaSistemaClaro.value = p.temaSistemaClaro ?? 'claro';
    temaSistemaOscuro.value = p.temaSistemaOscuro ?? 'oscuro';
    temasOcultos.value = [...(p.temasOcultos ?? [])];
    // Vacía = todavía no eligió: salen WolfCore claro y oscuro. La última estrella no se quita.
    temasFavoritos.value = p.temasFavoritos?.length
      ? [...p.temasFavoritos]
      : [...TEMAS_FAVORITOS_INICIALES];
    acento.value = p.acento;
    asistenteVisto.value = p.asistenteVisto;
    asistenteConfigVisto.value = p.asistenteConfigVisto !== false;
    asistenteIaVisto.value = p.asistenteIaVisto !== false;
    avisoCostoAgentes.value = p.avisoCostoAgentes;
    seccionesAvanzadas.value = p.seccionesAvanzadas === true;
    animacionInicio.value = p.animacionInicio !== false;
    animacionesForzadas.value = p.animacionesForzadas === true;
    efectoCristal.value = p.efectoCristal !== false;
    versionesAntiguas.value = p.versionesAntiguas === true;
    formatoHora.value = p.formatoHora ?? 'sistema';
    cambiarFormatoHora(formatoHora.value);
    perfilUso.value = esPerfilUso(p.perfilUso) ? p.perfilUso : 'experto';
    perfilUsoBase.value = esPerfilBase(p.perfilUsoBase) ? p.perfilUsoBase : 'intermedio';
    modulosOcultos.value = [...(p.modulosOcultos ?? [])];
    herramientasOcultas.value = [...(p.herramientasOcultas ?? [])];
    if (p.idioma) cambiarIdioma(p.idioma);
  }

  async function cargar(): Promise<void> {
    try {
      aplicar(await api().preferencias.leer());
    } finally {
      cargado.value = true;
    }
  }

  async function guardar(cambios: CambiosPreferenciasUi): Promise<void> {
    const previo: PreferenciasUi = {
      tema: tema.value,
      temaSistemaClaro: temaSistemaClaro.value,
      temaSistemaOscuro: temaSistemaOscuro.value,
      temasOcultos: [...temasOcultos.value],
      temasFavoritos: [...temasFavoritos.value],
      temasPropios: temasPropios.value,
      idioma: idioma.value,
      acento: acento.value,
      asistenteVisto: asistenteVisto.value,
      asistenteConfigVisto: asistenteConfigVisto.value,
      asistenteIaVisto: asistenteIaVisto.value,
      avisoCostoAgentes: avisoCostoAgentes.value,
      seccionesAvanzadas: seccionesAvanzadas.value,
      animacionInicio: animacionInicio.value,
      animacionesForzadas: animacionesForzadas.value,
      efectoCristal: efectoCristal.value,
      formatoHora: formatoHora.value,
      versionesAntiguas: versionesAntiguas.value,
      perfilUso: perfilUso.value,
      perfilUsoBase: perfilUsoBase.value,
      modulosOcultos: [...modulosOcultos.value] as PreferenciasUi['modulosOcultos'],
      herramientasOcultas: [...herramientasOcultas.value],
    };
    aplicar({ ...previo, ...cambios });
    try {
      aplicar(await api().preferencias.guardar({ ...cambios }));
    } catch (e) {
      aplicar(previo);
      throw e;
    }
  }

  /** El tema que se pinta con el modo del sistema dado. */
  function temaActivo(sistemaOscuro: boolean): IdTema {
    return temaEfectivo(
      {
        tema: tema.value,
        temaSistemaClaro: temaSistemaClaro.value,
        temaSistemaOscuro: temaSistemaOscuro.value,
      },
      sistemaOscuro,
    );
  }

  /** Los temas que no se pueden ocultar: base, el elegido y los de «Seguir al sistema». */
  const protegidos = computed(() =>
    temasProtegidos({
      tema: tema.value,
      temaSistemaClaro: temaSistemaClaro.value,
      temaSistemaOscuro: temaSistemaOscuro.value,
    }),
  );
  /** Temas que se ofrecen en la galería y en los menús (todos menos los ocultos), en su orden. */
  const integradosVisibles = computed<IdTemaIntegrado[]>(() =>
    IDS_TEMAS.filter((id) => protegidos.value.has(id) || !temasOcultos.value.includes(id)),
  );
  /** Los propios van primero y no se ocultan (se borran). */
  const temasVisibles = computed<IdTema[]>(() => [
    ...temasPropios.value.map((p) => p.id),
    ...integradosVisibles.value,
  ]);

  /** ¿Cabe guardar un tema de esa base? Editar uno sin cambiarle la base siempre cabe. */
  const hayHuecoTemaPropio = (oscuro: boolean, id: IdTemaPropio | null): boolean =>
    (id !== null && temaEsOscuro(id) === oscuro) ||
    huecoTemaPropio(temasPropios.value, oscuro) !== null;

  /**
   * Guarda un tema nuevo (`id` null) o los cambios de uno y lo pone en uso. Si al editarlo pasa de
   * claro a oscuro (o al revés) cambia de id, y conserva su sitio y su estrella.
   */
  async function guardarTemaPropio(
    datos: Omit<TemaPropio, 'id'>,
    id: IdTemaPropio | null,
  ): Promise<void> {
    const oscuro = resolverPropio(datos).oscuro;
    const nuevo =
      id !== null && temaEsOscuro(id) === oscuro ? id : huecoTemaPropio(temasPropios.value, oscuro);
    if (nuevo === null) throw new Error(textos.r19.temas.lleno(MAX_TEMAS_PROPIOS));
    const listo: TemaPropio = { ...datos, id: nuevo };
    const cambios: CambiosPreferenciasUi = {
      temasPropios:
        id === null
          ? [...temasPropios.value, listo]
          : temasPropios.value.map((p) => (p.id === id ? listo : p)),
    };
    if (id !== null && id !== nuevo && temasFavoritos.value.includes(id))
      cambios.temasFavoritos = temasFavoritos.value.map((f) => (f === id ? nuevo : f));
    if (tema.value !== 'sistema') cambios.tema = nuevo;
    else if (oscuro) cambios.temaSistemaOscuro = nuevo as IdTemaOscuro;
    else cambios.temaSistemaClaro = nuevo as IdTemaClaro;
    return guardar(cambios);
  }
  /** Borra un tema propio; si estaba en uso, vuelve el de WolfCore de la misma base. */
  const borrarTemaPropio = (id: IdTemaPropio): Promise<void> =>
    guardar({ temasPropios: temasPropios.value.filter((p) => p.id !== id) });

  function cambiarTemasOcultos(ids: readonly IdTemaIntegrado[]): Promise<void> {
    return guardar({
      temasOcultos: temasOcultosValidos(ids, {
        tema: tema.value,
        temaSistemaClaro: temaSistemaClaro.value,
        temaSistemaOscuro: temaSistemaOscuro.value,
      }),
    });
  }

  const esUltimoFavorito = (id: IdTema): boolean =>
    temasFavoritos.value.length === 1 && temasFavoritos.value[0] === id;
  /** Marca o desmarca un tema como favorito (con el tope lleno, marcar otro no cambia nada). */
  async function alternarFavorito(id: IdTema): Promise<void> {
    if (esUltimoFavorito(id)) return;
    return guardar({ temasFavoritos: alternarTemaFavorito(temasFavoritos.value, id) });
  }
  const favoritosLlenos = computed(() => temasFavoritos.value.length >= MAX_TEMAS_FAVORITOS);
  /** El perfil de uso entero, en la forma que piden las funciones del núcleo. */
  const estadoPerfil = computed<EstadoPerfilUso>(() => ({
    perfil: perfilUso.value,
    base: perfilUsoBase.value,
    modulosOcultos: modulosOcultos.value,
    herramientasOcultas: herramientasOcultas.value,
  }));
  /** Módulos del menú lateral que se ven con el perfil actual. */
  const modulosVisibles = computed(() =>
    modulosVisiblesEnPerfil(perfilUso.value, estadoPerfil.value),
  );
  const moduloVisible = (id: string): boolean =>
    moduloVisibleEnPerfil(id, perfilUso.value, estadoPerfil.value);
  /** ¿Se ve esta tarjeta de Herramientas con el perfil actual? */
  const herramientaVisible = (id: string): boolean =>
    herramientaVisibleEnPerfil(id, perfilUso.value, estadoPerfil.value);
  /** Personalizado que ya no coincide con su perfil de partida («Restablecer» tiene qué hacer). */
  const perfilModificado = computed(() => perfilUsoModificado(estadoPerfil.value));

  function guardarPerfil(e: EstadoPerfilUso): Promise<void> {
    return guardar({
      perfilUso: e.perfil,
      perfilUsoBase: e.base,
      modulosOcultos: [...e.modulosOcultos] as CambiosPreferenciasUi['modulosOcultos'],
      herramientasOcultas: [...e.herramientasOcultas],
    });
  }
  /** Elegir un perfil. Personalizado parte de lo que se veía: al elegirlo nada cambia de sitio. */
  function cambiarPerfilUso(p: PerfilUso): Promise<void> {
    if (p === perfilUso.value) return Promise.resolve();
    return p === 'personalizado'
      ? guardarPerfil(personalizar(estadoPerfil.value))
      : guardar({ perfilUso: p });
  }
  /** Mostrar u ocultar un módulo o una tarjeta: el perfil pasa a Personalizado. */
  function cambiarVisibilidad(
    tipo: 'modulo' | 'herramienta',
    id: string,
    visible: boolean,
  ): Promise<void> {
    const nuevo = conVisibilidad(estadoPerfil.value, tipo, id, visible);
    return nuevo === estadoPerfil.value ? Promise.resolve() : guardarPerfil(nuevo);
  }
  /** «Restablecer»: vuelve al perfil fijo del que partió Personalizado. */
  const restablecerPerfilUso = (): Promise<void> =>
    guardarPerfil(restablecerPerfil(estadoPerfil.value));

  return {
    perfilUso,
    perfilUsoBase,
    modulosOcultos,
    herramientasOcultas,
    modulosVisibles,
    moduloVisible,
    herramientaVisible,
    perfilModificado,
    cambiarPerfilUso,
    cambiarVisibilidad,
    restablecerPerfilUso,
    tema,
    temasOcultos,
    temasFavoritos,
    favoritosLlenos,
    esUltimoFavorito,
    alternarFavorito,
    protegidos,
    temasVisibles,
    integradosVisibles,
    temasPropios,
    maxTemasPropios: MAX_TEMAS_PROPIOS,
    hayHuecoTemaPropio,
    guardarTemaPropio,
    borrarTemaPropio,
    cambiarTemasOcultos,
    temaSistemaClaro,
    temaSistemaOscuro,
    temaActivo,
    idioma: computed<Idioma>(() => idioma.value),
    acento,
    asistenteVisto,
    asistenteConfigVisto,
    asistenteIaVisto,
    avisoCostoAgentes,
    seccionesAvanzadas,
    animacionInicio,
    animacionesForzadas,
    efectoCristal,
    formatoHora,
    versionesAntiguas,
    cargado,
    cargar,
    guardar,
    cambiarTema: (t: TemaUi) => guardar({ tema: t }),
    cambiarTemaSistema: (modo: 'claro' | 'oscuro', t: IdTema) =>
      guardar(
        modo === 'claro'
          ? { temaSistemaClaro: t as IdTemaClaro }
          : { temaSistemaOscuro: t as IdTemaOscuro },
      ),
    cambiarIdioma: (i: Idioma) => guardar({ idioma: i }),
    cambiarAcento: (a: string | null) => guardar({ acento: a }),
    marcarAsistenteVisto: () => guardar({ asistenteVisto: true }),
    marcarAsistenteConfigVisto: () => guardar({ asistenteConfigVisto: true }),
    marcarAsistenteIaVisto: () => guardar({ asistenteIaVisto: true }),
    cambiarSeccionesAvanzadas: (v: boolean) => guardar({ seccionesAvanzadas: v }),
    cambiarAnimacionInicio: (v: boolean) => guardar({ animacionInicio: v }),
    cambiarAnimacionesForzadas: (v: boolean) => guardar({ animacionesForzadas: v }),
    cambiarEfectoCristal: (v: boolean) => guardar({ efectoCristal: v }),
    cambiarFormatoHora: (v: FormatoHora) => guardar({ formatoHora: v }),
    cambiarVersionesAntiguas: (v: boolean) => guardar({ versionesAntiguas: v }),
    marcarAvisoCostoAgentes: () => guardar({ avisoCostoAgentes: true }),
  };
});
