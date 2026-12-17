/** Textos de la ronda posterior a la 0.3.1 (17 de diciembre). */
export const r18Es = {
  sinInstalar: {
    ayuda:
      'Lo que puede añadir cuando lo necesite. «Instalar la última» la descarga aquí mismo y le muestra el avance; «Elegir versión» le lleva a la lista completa.',
    ultima: 'Instalar la última',
    elegir: 'Elegir versión',
    buscando: 'Buscando la última versión…',
    hecha: (v: string): string => `Versión ${v} instalada.`,
    sinHuella:
      'Ninguna versión reciente trae una huella segura: elija usted la versión en la lista.',
  },
  remoto: {
    texto:
      'Reciba avisos y maneje WolfCore Dev desde el teléfono. Aquí ve de un vistazo si cada canal está conectado; su configuración está en la pantalla Control remoto.',
    telegram: 'Avisos y órdenes desde su chat. Gratis.',
    whatsapp: 'Solo avisos, con la cuenta de Meta de su empresa.',
    waActivo: 'Enviando avisos',
    waApagado: 'Configurado, avisos apagados',
    waSinConfigurar: 'Sin configurar',
    abrirWhatsapp: 'Abrir WhatsApp',
  },
  edicion: {
    comparar: 'Elija una edición para comparar lo que incluye cada una.',
    incluyeHome: 'Qué incluye Windows Home',
    teniaHome: 'Qué tenía antes, con Windows Home',
    si: 'Incluido',
    parte: 'Solo en parte',
    no: 'No incluido',
    home: {
      bitlocker: 'Solo el cifrado básico del dispositivo, y no en todos los equipos.',
      hyperv: 'Sin máquinas virtuales propias de Windows.',
      sandbox: 'Sin el Windows desechable para pruebas.',
      remoto: 'Puede entrar a otros equipos, pero nadie puede entrar a este.',
    },
  },
  temas: {
    ultimo: 'Debe quedar al menos un favorito',
    ayuda:
      'Marque con la estrella hasta 5 temas: son los que salen en el botón de tema, junto a «Seguir al sistema».',
    conteo: (n: number, max: number): string => `Favoritos: ${n} de ${max}`,
  },
  aislado: {
    nombre: 'Máquinas virtuales',
    descripcion: 'Programas para probar algo en un sistema aparte, sin riesgo para el suyo.',
    intro:
      'Windows Sandbox solo existe en Windows. En este equipo puede hacer lo mismo con una máquina virtual: un sistema aparte donde probar programas y borrarlo después.',
    recomendado: 'Recomendado',
    web: 'Sitio oficial',
    comando: 'Para instalarlo, pegue este comando en la terminal:',
    programas: {
      cajas: 'La opción más sencilla en Linux: descarga el sistema y crea la máquina por usted.',
      virtManager: 'Administrador gráfico de QEMU y KVM, con más control sobre la máquina.',
      virtualbox: 'Gratuito; funciona igual en Linux, macOS y Windows.',
      utm: 'Gratuito y sencillo; usa QEMU y la virtualización de Apple.',
      parallels: 'De pago; muy integrado con macOS.',
      vmware: 'Gratuito; pide una cuenta de Broadcom para descargarlo.',
    },
  },
};
export type TextosR18 = typeof r18Es;
