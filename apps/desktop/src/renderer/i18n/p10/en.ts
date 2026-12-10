import type { TextosP10 } from './es';

/** P10 (en). Misma forma que `es.ts`. */
export const p10En: TextosP10 = {
  dominio: {
    etiqueta: 'Domain extension',
    etiquetas: {
      reservado: 'recommended, never exists on the internet',
      loopback: 'always opens on this computer',
      mdns: 'local network (may be slow)',
      hsts: 'HTTPS only, hides the real domain',
      publico: 'real domain, hides the internet site',
    },
    avisos: {
      loopback:
        'Browsers always send .localhost to this computer: it works even if the hosts file fails.',
      mdns: 'Windows and macOS ask the network about .local first (mDNS/Bonjour): the first load may take a few seconds or clash with another device with the same name. If it feels slow, use .test.',
      hsts: (dominio: string) =>
        `Browsers only open this extension over HTTPS (HSTS preload list). It also exists on the internet: while the site exists, ${dominio} will open your local copy on this computer.`,
      publico: (dominio: string) =>
        `This is a real internet domain: while this site exists, ${dominio} will open your local copy on this computer instead of the real site. Use it only if that is what you want.`,
      https:
        'For HTTPS, WolfCore Dev adds this exact domain (never the whole extension) to its certificate authority; Windows will ask you to confirm once.',
    },
    confirmarPublico: (dominio: string) =>
      `I understand that ${dominio} will hide the real site on this computer while it exists.`,
    ampliarTitulo: (dominio: string) => `HTTPS still needs to be set up for ${dominio}`,
    ampliarTexto:
      'For security, the WolfCore Dev certificate authority only signs .test, .localhost and the domains you approve one by one. Meanwhile the site works over HTTP. When you click, a new authority that includes this domain is created, Windows asks you to confirm it, the certificates are issued again and the previous one is removed.',
    ampliar: 'Set up HTTPS for this domain',
    caAmpliada: (dominio: string) => `HTTPS ready for ${dominio}.`,
    problemas: {
      vacio: 'Type a domain for the site.',
      largo: 'The domain is too long (253 characters maximum).',
      etiqueta:
        'Use only letters, numbers, hyphens and dots (no accents or spaces); each part between dots 1 to 63 characters long, not starting or ending with a hyphen.',
      sinSufijo: (dominio: string) => `The extension is missing, for example ${dominio}.test.`,
      sufijoNumerico: 'The extension cannot be only numbers.',
      reservado: (dominio: string) =>
        `${dominio} is used by the computer itself: choose another name.`,
      confirmarPublico: (dominio: string) =>
        `${dominio} exists on the internet: tick the confirmation under the extension to use it.`,
    },
    ajustes: {
      titulo: 'Extension for new sites',
      ayuda:
        'The one suggested when creating or importing a project. Each site can use another one when edited. Public extensions (.com, .dev…) are only chosen site by site, with confirmation.',
      guardado: (sufijo: string) => `New sites will use .${sufijo}.`,
    },
  },
};
