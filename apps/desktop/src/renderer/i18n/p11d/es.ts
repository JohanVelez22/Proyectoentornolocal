/**
 * Textos de P11 (es, forma de referencia): novedades del remoto en el panel del repositorio,
 * «Control remoto» (Telegram y WhatsApp) y la plantilla «Free LLM API» de los proveedores de IA.
 * Cada idioma tiene su archivo hermano con la misma forma; el diccionario lo incorpora en `p11d`.
 */
export const p11dEs = {
  git: {
    pestana: 'Novedades',
    boton: (n: number): string => `Novedades (${n})`,
    botonAyuda:
      'Commits nuevos del remoto y, con GitHub conectado, issues, pull requests y comentarios nuevos.',
    descripcion:
      'Lo que hay de nuevo en el remoto de este proyecto. Nada cambia en su carpeta hasta que usted pulse «Traer cambios».',
    commitsTitulo: (rama: string): string => `Commits nuevos en ${rama}`,
    commitsNinguno: 'No hay commits nuevos en el remoto.',
    sinRevisar:
      'Aún no se ha consultado el remoto de este proyecto. Pulse «Actualizar» para verlo ahora.',
    sinRemoto: 'Esta rama no sigue a ninguna rama remota: no hay nada que traer.',
    errorRemoto:
      'No se pudo consultar el remoto. Compruebe la conexión y que Git tenga acceso al repositorio (pruebe «git fetch» en la Terminal) y pulse «Actualizar».',
    yMas: (n: number): string => `…y ${n} más.`,
    traer: 'Traer cambios',
    consultado: (fecha: string): string => `Consultado: ${fecha}`,
    actualizar: 'Actualizar',
    githubTitulo: 'En GitHub',
    githubNinguna: 'No hay issues, pull requests ni comentarios nuevos.',
    githubSinSesion:
      'Conecte su cuenta de GitHub para ver aquí los issues, los pull requests y los comentarios nuevos de este repositorio.',
    githubError:
      'No se pudo consultar GitHub. Compruebe la conexión y que su cuenta tenga acceso a este repositorio, y pulse «Actualizar».',
    githubLimite:
      'GitHub pidió esperar antes de volver a consultar. Se muestra lo último que se vio; vuelva a intentarlo más tarde.',
    githubNota: 'Solo lectura: «Marcar como leído» se guarda en este equipo, no en GitHub.',
    tipoIssue: 'Issue',
    tipoPr: 'Pull request',
    tipoComentario: 'Comentario',
    abrir: 'Abrir',
    marcarLeido: 'Marcar como leído',
    marcarTodo: 'Marcar todo como leído',
    nuevo: 'Nuevo',
    errorAccion: 'No se pudo completar la acción',
    ajustesIndice: 'Historial, Git y correo',
  },
  remoto: {
    canalEtiqueta: 'Canal de control remoto',
    telegramResumen:
      'Gratis. Necesita una cuenta de Telegram y crear un bot con @BotFather (unos dos minutos). Sirve para recibir avisos y para dar órdenes desde su chat.',
    whatsappResumen:
      'Solo avisos. Usa la API oficial de Meta (WhatsApp Cloud API): necesita una cuenta de Meta para desarrolladores y Meta cobra por cada aviso entregado.',
    necesitaTitulo: 'Qué necesita',
    necesita1:
      'Una cuenta de Meta para desarrolladores y una app con el producto WhatsApp. Crearlas es gratis.',
    necesita2:
      'Un número de la empresa. Meta le da uno de prueba gratis, que solo escribe a los números que usted autorice (hasta cinco). Para uso continuo registre un número propio que no esté en uso en la app de WhatsApp.',
    necesita3: 'Un token de acceso permanente y una plantilla de mensaje aprobada por Meta.',
    cuestaTitulo: 'Qué cuesta',
    cuesta1:
      'Meta cobra cada mensaje entregado según el país del número que lo recibe. Consulte la tarifa vigente antes de activar los avisos.',
    cuesta2:
      'WolfCore Dev no cobra nada ni usa intermediarios: los mensajes van de su equipo a Meta. Para no gastar de más, se envían como mucho diez avisos por hora.',
    verTarifas: 'Ver tarifas de Meta',
    soloAvisos:
      'Por WhatsApp solo se envían avisos. Recibir órdenes exigiría publicar un servidor en Internet; para dar órdenes desde el teléfono use Telegram. No se usan programas que automatizan WhatsApp Web: Meta bloquea los números que lo hacen.',
    asistenteTitulo: 'Configurar los avisos por WhatsApp',
    p1Titulo: 'Cree la app en Meta y copie sus identificadores',
    p1Texto:
      'En Meta for Developers cree una app y añada el producto WhatsApp. En «Configuración de la API» verá el identificador del número de teléfono y el de la cuenta de WhatsApp Business: cópielos aquí (solo dígitos; no son el número de teléfono).',
    abrirMeta: 'Abrir Meta for Developers',
    idNumero: 'Identificador del número de teléfono',
    idCuenta: 'Identificador de la cuenta de WhatsApp Business',
    p2Titulo: 'Pegue el token de acceso',
    p2Texto:
      'El token temporal del panel vence en pocas horas. Para avisos continuos cree un usuario del sistema en la configuración del negocio y genere un token permanente con los permisos whatsapp_business_messaging y whatsapp_business_management.',
    token: 'Token de acceso',
    tokenGuardado: (final: string): string =>
      `Token guardado (termina en ${final}). Se guarda cifrado en este equipo.`,
    guardarComprobar: 'Guardar y comprobar',
    numeroVerificado: (telefono: string, nombre: string): string =>
      `Meta lo reconoce: ${telefono} · ${nombre}`,
    borrarToken: 'Borrar token',
    borrarTokenTexto:
      '¿Borrar el token de WhatsApp de este equipo? Los avisos por WhatsApp se apagan.',
    p3Titulo: 'Indique su número de WhatsApp',
    p3Texto:
      'Es el número que recibirá los avisos, con el código del país (por ejemplo, 57 300 123 4567). Si usa el número de prueba de Meta, añada antes su número a la lista de destinatarios en el panel de la API.',
    destino: 'Número que recibe los avisos',
    p4Titulo: 'Envíe un mensaje de prueba',
    p4Texto:
      'Se envía la plantilla «hello_world» que Meta crea con cada cuenta. Si le llega, el token, los identificadores y su número están bien.',
    probar: 'Enviar mensaje de prueba',
    probarTitulo: '¿Enviar un mensaje de prueba?',
    probarTexto: (numero: string): string =>
      `Se enviará un mensaje real de WhatsApp al ${numero}. Meta puede cobrarlo según su tarifa.`,
    enviado: 'Mensaje enviado. Revise su WhatsApp.',
    p5Titulo: 'Cree la plantilla de avisos',
    p5Texto:
      'Meta solo deja enviar avisos con plantillas aprobadas (los mensajes libres solo valen durante las 24 horas siguientes a que usted le escriba al número). Cree esta en el Administrador de WhatsApp › Plantillas de mensajes, con categoría «Utilidad». La revisión suele tardar minutos y como mucho un día.',
    plantillaNombre: 'Nombre de la plantilla',
    plantillaIdioma: 'Código de idioma (es, es_MX, en_US…)',
    plantillaCuerpoTitulo: 'Cuerpo de la plantilla (cópielo tal cual)',
    plantillaCuerpo: 'Aviso de WolfCore Dev: {{1}}. Detalle: {{2}}. Enviado desde su equipo.',
    plantillaEjemplos:
      'Ejemplos para las variables: {{1}} «Servicio detenido» y {{2}} «Nginx se detuvo».',
    comprobarPlantilla: 'Guardar y comprobar plantilla',
    probarPlantilla: 'Probar con esta plantilla',
    estadoAprobada: 'Aprobada por Meta.',
    estadoPendiente: 'En revisión: vuelva a comprobar en unos minutos.',
    estadoRechazada:
      'Meta la rechazó o la pausó: revise el motivo en el Administrador de WhatsApp, corríjala y vuelva a comprobar.',
    estadoOtroIdioma:
      'Existe, pero con otro código de idioma: escriba aquí el mismo que eligió al crearla.',
    estadoNoExiste:
      'No hay una plantilla con ese nombre en esta cuenta: créela con el nombre exacto y vuelva a comprobar.',
    ejemploTitulo: 'Mensaje de prueba',
    ejemploCuerpo: 'Si lee esto, los avisos por WhatsApp funcionan',
    p6Titulo: 'Active los avisos y elija cuáles',
    p6Texto:
      'Cada aviso marcado se envía con su plantilla: como mucho uno por minuto del mismo origen y diez por hora.',
    activar: 'Enviar avisos por WhatsApp',
    ultimoBien: (fecha: string): string => `Último envío: ${fecha}. Meta lo aceptó.`,
    ultimoMal: (fecha: string, motivo: string): string =>
      `Último envío: ${fecha}. Falló: ${motivo}`,
    omitidos: (n: number): string => `${n} avisos no se enviaron por el límite de frecuencia.`,
    desvincular: 'Quitar WhatsApp',
    desvincularTexto:
      '¿Borrar el token y toda la configuración de WhatsApp de este equipo? En Meta no cambia nada.',
  },
  ia: {
    avisoGratis:
      'Lo gratuito tiene límites que cambian a menudo, y algunos proveedores usan lo que usted envía para mejorar sus modelos. No envíe claves, datos personales ni código privado por una capa gratuita. Use siempre su propia clave: los servicios que reparten claves de otras personas no son de fiar y aquí no se ofrecen.',
    entrena: 'Su capa gratuita puede usar lo que usted envía para mejorar sus modelos.',
    freeTexto:
      'Programa de código abierto (FreeLLMAPI) que se instala en su equipo y reúne en una sola dirección las capas gratuitas de varios proveedores. Usted añade sus propias claves; no usa claves de nadie más. Como clave, pegue la clave unificada que el programa le muestra.',
    freeAviso:
      'Pensado para pruebas personales: cada proveedor mantiene sus límites y sus condiciones de uso de datos. Debe estar en marcha en su equipo para que responda.',
    freeRepositorio: 'Ver el repositorio y cómo instalarlo',
    enSuEquipo: 'En su equipo',
  },
  codigos: {
    'whatsapp.argumento_invalido': 'Dato no válido: {campo}. Revíselo y vuelva a intentarlo.',
    'whatsapp.token_invalido':
      'Ese texto no parece un token de acceso de Meta. Cópielo completo desde el panel de la app, sin espacios.',
    'whatsapp.token_rechazado':
      'Meta rechazó el token: venció o fue revocado. Genere uno nuevo (mejor uno permanente de un usuario del sistema) y péguelo en el paso 2.',
    'whatsapp.sin_permiso':
      'El token no tiene permiso para este número. Dele los permisos whatsapp_business_messaging y whatsapp_business_management y asigne la cuenta de WhatsApp al usuario del sistema.',
    'whatsapp.destino_no_permitido':
      'Meta no permite escribir a ese número. Con el número de prueba, añádalo antes a la lista de destinatarios en el panel de la API.',
    'whatsapp.plantilla':
      'Meta no acepta la plantilla: no existe con ese nombre e idioma, no está aprobada o sus variables no coinciden. Revísela en el paso 5.',
    'whatsapp.limite':
      'Meta limitó los envíos por ahora. Espere unos minutos antes de volver a probar.',
    'whatsapp.no_entregable':
      'El mensaje no se pudo entregar. Compruebe que el número tiene WhatsApp y que está escrito con el código del país.',
    'whatsapp.pago':
      'Meta pide un método de pago válido en la cuenta de WhatsApp Business. Añádalo en la configuración del negocio.',
    'whatsapp.dato_rechazado':
      'Meta rechazó algún dato. Compruebe los identificadores del paso 1 y el número de destino.',
    'whatsapp.fallo':
      'Meta respondió con un error (código {estado}). Vuelva a intentarlo más tarde.',
    'whatsapp.sin_red':
      'No se pudo conectar con Meta. Compruebe su conexión a Internet y vuelva a intentarlo.',
    'whatsapp.sin_confirmar': 'Confirme la acción en el diálogo antes de continuar.',
    'whatsapp.incompleto':
      'Falta configuración: complete los pasos anteriores del asistente (identificador, token y número de destino).',
  },
};

export type TextosP11d = typeof p11dEs;
