import type { TextosR28 } from './es';

export const r28Hi: TextosR28 = {
  wireguard: {
    titulo: 'WireGuard (VPN)',
    intro:
      'एक WireGuard टनल बनाएँ या आयात करें और उसे Windows सेवा के रूप में चालू करें. यह आपके सर्वर या निजी नेटवर्क से एन्क्रिप्टेड जुड़ने के लिए है.',
    privadaNunca:
      'निजी कुंजी आपके कंप्यूटर पर बनती है और कभी बाहर नहीं जाती: न दिखाई जाती है, न इस स्क्रीन पर भेजी जाती है.',
    guiaTitulo: 'यहाँ WireGuard कैसे काम करता है',
    guia1:
      'WireGuard एक आधुनिक VPN है: यह आपके कंप्यूटर को एक एन्क्रिप्टेड टनल के ज़रिए दूसरे छोर (सर्वर या नेटवर्क) से जोड़ता है.',
    guia2:
      'टनल बनाते समय WolfCore Dev आपके कंप्यूटर पर कुंजी-युग्म बनाता है. निजी कुंजी सुरक्षित रूप से सहेजी जाती है और दिखाई नहीं देती; सार्वजनिक कुंजी कॉपी करके सर्वर को दें.',
    guia3:
      '`.conf` आयात करते समय एक साफ़ प्रति सहेजी जाती है. यदि फ़ाइल में सिस्टम कमांड (PostUp/PreUp/PostDown/PreDown) हों तो वे दिखाई जाती हैं, पर सुरक्षा के लिए लागू नहीं की जातीं.',
    guia4:
      'टनल चालू करने पर वह Windows सेवा के रूप में स्थापित होता है और इसके लिए व्यवस्थापक अनुमति चाहिए. पहले नाम और गंतव्य (Endpoint) की पुष्टि होती है.',
    guia5:
      'WireGuard प्रोग्राम कंप्यूटर पर स्थापित होना चाहिए (आधिकारिक साइट से). WolfCore Dev उपयोग से पहले उसका हस्ताक्षर जाँचता है.',
    necesitaInstalar: 'टनल चालू करने के लिए कंप्यूटर पर WireGuard प्रोग्राम स्थापित होना चाहिए.',
    enlaceDescarga: 'WireGuard डाउनलोड करें (आधिकारिक साइट)',
    instalarVerificado: 'WireGuard इंस्टॉल करें (सत्यापित)',
    instaladoOk: 'WireGuard इंस्टॉल हो गया।',
    errorInstalar: 'WireGuard इंस्टॉल नहीं हो सका।',
    yaInstalado: 'WireGuard इस कंप्यूटर पर पहले से इंस्टॉल है।',
    instalarNota:
      'WolfCore Dev तय किया गया आधिकारिक संस्करण (1.1.1) डाउनलोड करता है, उसका हैश और हस्ताक्षर जाँचता है और एक व्यवस्थापक अनुमति से इंस्टॉल करता है।',

    tusTuneles: 'आपके टनल',
    sinTuneles: 'अभी कोई टनल नहीं. एक बनाएँ या कोई `.conf` फ़ाइल आयात करें.',
    estadoActivo: 'चालू',
    estadoInactivo: 'बंद',
    estadoAusente: 'स्थापित नहीं',
    activar: 'चालू करें',
    desactivar: 'बंद करें',
    verDetalle: 'विवरण देखें',

    crearTitulo: 'टनल बनाएँ',
    importarTitulo: '.conf आयात करें',

    nombre: 'टनल का नाम',
    nombreEjemplo: 'घर, दफ़्तर…',
    nombreAyuda: 'अक्षर, अंक और «-», «_», «.» (अधिकतम 32). यह Windows सेवा का नाम होगा.',
    direcciones: 'पते (Address)',
    direccionesAyuda: 'VPN के भीतर आपका IP, जैसे 10.0.0.2/32. कई को अल्पविराम से अलग करें.',
    dns: 'DNS (वैकल्पिक)',
    dnsAyuda: 'VPN के DNS सर्वर, जैसे 1.1.1.1. कई को अल्पविराम से अलग करें.',
    listenPort: 'सुनने का पोर्ट (वैकल्पिक)',
    peerTitulo: 'पीयर (Peer)',
    clavePublicaPeer: 'सर्वर की सार्वजनिक कुंजी',
    endpoint: 'Endpoint (होस्ट:पोर्ट)',
    endpointAyuda: 'सर्वर का सार्वजनिक पता, जैसे vpn.example.com:51820.',
    allowedIPs: 'अनुमत IP (AllowedIPs)',
    allowedIpsAyuda: 'कौन-सा ट्रैफ़िक VPN से जाता है. 0.0.0.0/0, ::/0 सब कुछ भेजता है.',
    presharedKey: 'पूर्व-साझा कुंजी (वैकल्पिक)',
    crear: 'टनल बनाएँ',
    creado: 'टनल बन गया. कनेक्शन पूरा करने के लिए यह सार्वजनिक कुंजी सर्वर को दें:',
    copiarPublica: 'सार्वजनिक कुंजी कॉपी करें',
    privadaGuardada: 'निजी कुंजी आपके कंप्यूटर पर सुरक्षित रूप से सहेजी गई; यह कभी नहीं दिखाई जाती.',
    listo: 'हो गया',

    pegar: '`.conf` फ़ाइल की सामग्री यहाँ चिपकाएँ',
    revisar: 'जाँचें',
    revisionTitulo: 'यह आयात किया जाएगा:',
    comandosAviso:
      'फ़ाइल में सिस्टम कमांड (PostUp/PreUp/PostDown/PreDown) हैं. सुरक्षा के लिए ये लागू नहीं होंगे:',
    importarGuardar: 'आयात करें और सहेजें',
    importado: 'टनल आयात किया गया.',

    detalleTitulo: 'टनल का विवरण',
    clavePublica: 'सार्वजनिक कुंजी',
    clavePrivada: 'निजी कुंजी (छिपी हुई)',

    borrarConfirma:
      'सहेजा गया टनल हटा दिया जाएगा. इससे पहले से चालू टनल बंद नहीं होता; ज़रूरत हो तो पहले बंद करें.',

    activarTitulo: 'टनल चालू करें',
    activarTexto: (nombre: string, endpoint: string): string =>
      `«${nombre}» चालू किया जाएगा और ${endpoint} से जुड़ेगा. Windows व्यवस्थापक अनुमति माँगेगा.`,
    activarSinEndpoint: (nombre: string): string =>
      `«${nombre}» चालू किया जाएगा. Windows व्यवस्थापक अनुमति माँगेगा.`,
    activarOk: 'चालू करें',
    activado: 'टनल चालू हुआ.',
    desactivado: 'टनल बंद हुआ.',
    errorActivar: 'टनल चालू नहीं किया जा सका.',
    errorDesactivar: 'टनल बंद नहीं किया जा सका.',
    noCopiado: 'कॉपी नहीं हो सका.',
  },
  codigos: {
    'archivos.ruta_invalida': 'That path is not valid.',
    'archivos.nombre_invalido':
      'That name is not valid: do not use folder separators or special characters.',
    'archivos.no_existe': 'That is no longer here: read the folder again.',
    'archivos.no_carpeta': 'That is not a folder.',
    'archivos.sin_permiso': 'You do not have permission for that.',
    'archivos.disco_lleno': 'There is no space left on the disk.',
    'archivos.fallo': 'The file operation could not be completed.',
    'archivos.ya_existe': 'There is already something named «{nombre}».',
    'archivos.sin_confirmar': 'The deletion needs to be confirmed.',
    'archivos.no_borrado': 'It could not be sent to the Recycle Bin.',
    'red.ruta_invalida': 'That network path is not valid.',
    'red.nombre_invalido': 'That name is not valid.',
    'red.sin_acceso':
      'Windows does not have access to that share yet. Use «Connect with Windows» to sign in.',
    'red.no_encontrado': 'That network share was not found.',
    'red.no_carpeta': 'That is not a folder.',
    'red.fallo': 'The network share could not be read.',
    'red.ya_existe': 'There is already something named «{nombre}».',
    'red.no_agregado': 'That network share isn’t on the list. Add it first.',
    'wireguard.ya_existe': 'There is already a tunnel named «{nombre}».',
    'wireguard.sin_confirmacion': 'The action needs to be confirmed.',
    'wireguard.no_borrado': 'The tunnel could not be sent to the Recycle Bin.',
    'wireguard.arch_no_soportada': 'इस कंप्यूटर की आर्किटेक्चर के लिए कोई इंस्टॉलर नहीं है।',
    'wireguard.descarga_fallida': 'WireGuard इंस्टॉलर डाउनलोड नहीं हो सका।',
    'wireguard.instalador_sha': 'डाउनलोड किया गया इंस्टॉलर तय हैश से मेल नहीं खाता; इंस्टॉल नहीं किया गया।',
    'wireguard.instalador_firma': 'इंस्टॉलर का हस्ताक्षर मान्य नहीं है; इंस्टॉल नहीं किया गया।',
    'optimizar.ajuste_desconocido': 'वह ऑप्टिमाइज़ेशन सेटिंग पहचानी नहीं गई।',
  },
  ficha: {
    nombre: 'WireGuard (VPN)',
    descripcion: 'WireGuard टनल बनाएँ या आयात करें और Windows सेवा के रूप में चालू करें.',
  },
};
