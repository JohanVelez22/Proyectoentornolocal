import type { TextosParciales } from '../es';

const plural = (n: number, ek: string, anek: string): string => `${n} ${n === 1 ? ek : anek}`;

/**
 * Claves añadidas después de la traducción inicial (D47 en adelante), en este idioma. Se fusionan
 * sobre el diccionario principal al cargar (ver `i18n/index.ts`); lo que falte sale en inglés.
 * Las claves pendientes las lista `node scripts/i18n-faltantes.mjs`.
 */
export const hiExtra: TextosParciales = {
  clienteHttpUi: {
    regionIdioma: 'देश के अनुसार भाषा (Accept-Language)',
    regionPlaceholder: 'देश चुनें…',
    respuesta: 'प्रतिक्रिया',
  },
  tarjetaProyecto: {
    detalles: 'विवरण',
    compartir: 'साझा करें',
  },
  guiaVideo: {
    noDisponible: 'यह वीडियो इस संस्करण में उपलब्ध नहीं है।',
  },
  tareas: {
    repoEjecutaResumen: 'रिपॉज़िटरी में जो है वह जस का तस चलता है',
  },
  app: { lema: 'आपका लोकल स्टैक, काम के लिए तैयार' },
  resumenGlobal: {
    cortoApagado: 'सब बंद',
    cortoEncendidos: (n) => `${n} चालू`,
    cortoErrores: (n) => plural(n, 'में त्रुटि', 'में त्रुटि'),
    cortoCargando: 'जुड़ रहा…',
    cortoSinConexion: 'ऑफ़लाइन',
    irAServicios: 'सेवाएँ खोलें',
    /** Texto largo de la pastilla (D54c): con un solo error nombra el servicio. */
    errorServicio: (nombre: string) => `${nombre}: त्रुटि`,
    variosErrores: (n: number) => `${n} सेवाओं में त्रुटि`,
    irAlServicio: 'सेवा पर जाएँ',
    problemasInicio: (n: number) => `होम में ${n} समस्या`,
  },
  acciones: {
    irA: (destino: string) => `${destino} पर जाएँ`,
    elegirOpcion: 'एक विकल्प चुनें',
    ejemploPrefijo: 'उदा.:',
    copiarCompleto: 'पूरा पाठ कॉपी करें',
  },
  errores: {
    uacHuerfano: 'यदि Windows की अनुमति विंडो दिखे, तो आप उसे रद्द कर सकते हैं: अब वह कुछ नहीं करेगी।',
    codigos: {
      'herramientas.path_invalido':
        'PATH की प्रविष्टि {entrada} मान्य नहीं है ({razon})। कुछ सहेजा नहीं गया।',
      'herramientas.path_largo':
        'परिणामी PATH {longitud} अक्षर का है और अधिकतम {maximo} की अनुमति है। प्रविष्टियाँ हटाकर फिर प्रयास करें।',
      'herramientas.path_cambiado':
        'आपके संपादन के दौरान PATH बदल गया (किसी अन्य प्रोग्राम ने बदला)। इसे फिर लोड करें और बदलाव दोहराएँ।',
      'herramientas.path_sin_confirmar': 'PATH बदलने की पुष्टि नहीं मिली।',
      'herramientas.path_sin_respaldo':
        'पुनर्स्थापित करने के लिए कोई बैकअप नहीं है, या पूर्व बैकअप सहेजा नहीं जा सका। कुछ नहीं बदला गया।',
      'herramientas.path_cancelado': 'व्यवस्थापक अनुमति रद्द की गई: सिस्टम PATH नहीं बदला।',
      'herramientas.path_no_guardado': 'PATH सहेजा नहीं जा सका ({motivo})।',
      'herramientas.descomprimir_invalido': 'फ़ाइल क्षतिग्रस्त है या मान्य ZIP नहीं है।',
      'herramientas.descomprimir_necesita_7zip':
        'इस प्रारूप (7z, RAR, tar.gz…) के लिए 7-Zip चाहिए, जिसे यह संस्करण अभी उपयोग नहीं करता। अभी केवल ZIP खुलते हैं।',
      'herramientas.descomprimir_sin_confirmar': 'निकालने की पुष्टि नहीं मिली।',
      'herramientas.descomprimir_peligroso':
        'आर्काइव में खतरनाक पथ हैं या छेड़छाड़ हुई है: कुछ नहीं निकाला गया ({nombre})।',
      'herramientas.descomprimir_cifrado': 'आर्काइव पासवर्ड-सुरक्षित है और यह उपकरण इसे नहीं खोल सकता।',
      'herramientas.descomprimir_metodo':
        'आर्काइव ऐसी संपीड़न विधि का उपयोग करता है जिसे यह उपकरण समर्थित नहीं करता।',
      'herramientas.descomprimir_demasiado':
        'आर्काइव सुरक्षा सीमा ({limite}, अधिकतम {maximo}) से अधिक है। फ़ाइल पर भरोसा हो तो उन्नत में बढ़ा सकते हैं।',
      'herramientas.descomprimir_pisa':
        'कुछ फ़ाइलें पहले से हैं और अधिलेखित हो जाएँगी ({cantidad}): {lista}। अधिलेखन की पुष्टि नहीं मिली।',
      'herramientas.descomprimir_conflicto': 'जहाँ फ़ोल्डर जाना है वहाँ फ़ाइल है (या उलटा): {nombre}।',
      'herramientas.descomprimir_destino': 'गंतव्य फ़ोल्डर मान्य नहीं है (यह एक फ़ाइल है)।',
      'herramientas.descomprimir_ocupado': 'एक निकासी पहले से चल रही है।',
      'chat.argumento_invalido': 'अमान्य तर्क: {campo}।',
      'chat.no_existe': 'वह बातचीत अब मौजूद नहीं है।',
      'chat.no_guardado': 'चैट का इतिहास सहेजा नहीं जा सका। डिस्क की जगह और डेटा फ़ोल्डर की अनुमतियाँ जाँचें।',
      'chat.mensaje_vacio': 'संदेश लिखें या कोई छवि संलग्न करें।',
      'chat.mensaje_largo': 'संदेश बहुत लंबा है (अधिकतम {maximo} अक्षर)।',
      'chat.datos_sensibles':
        'संदेश में कुंजियाँ या गोपनीय जानकारी लगती है ({cantidad})। भेजने से पहले तय करें कि उन्हें हटाना है या नहीं।',
      'chat.nube_sin_aceptar': 'भेजने से पहले इनके क्लाउड नोटिस को स्वीकार करें: {proveedores}।',
      'chat.sin_modelo':
        'कोई स्थानीय मॉडल उपलब्ध नहीं है। AI › स्थानीय में एक इंस्टॉल करें या क्लाउड प्रदाता चुनें।',
      'chat.sin_vision': 'यह मॉडल छवियाँ स्वीकार नहीं करता। दृष्टि वाला मॉडल चुनें या छवियाँ हटा दें।',
      'chat.imagen_invalida': 'छवि मान्य नहीं है: 5 MB तक की PNG, JPEG या WebP का उपयोग करें।',
      'chat.demasiadas_imagenes': 'एक संदेश में अधिकतम {maximo} छवियाँ संलग्न की जा सकती हैं।',
      'chat.ocupado': 'यह बातचीत पहले से उत्तर की प्रतीक्षा कर रही है।',
      'chat.demasiadas': 'बहुत सारे उत्तर चल रहे हैं। प्रतीक्षा करें या किसी एक को रोकें।',
      'chat.sin_respuesta': 'मॉडल ने कोई उत्तर नहीं दिया। फिर से प्रयास करें या कोई दूसरा मॉडल चुनें।',
      'chat.combo_sin_opciones':
        'कॉम्बो का कोई प्रदाता अभी उपयोग नहीं किया जा सकता (कुंजी या मॉडल नहीं है)।',
      'chat.sin_confirmar': 'आगे बढ़ने से पहले संवाद में कार्रवाई की पुष्टि करें।',
      'telegram.token_invalido':
        'यह पाठ Telegram टोकन जैसा नहीं दिखता। यह 123456789:AAH… जैसा होना चाहिए (@BotFather देता है)।',
      'telegram.token_rechazado':
        'Telegram इस टोकन को स्वीकार नहीं करता। जाँचें कि आपने इसे पूरा कॉपी किया है, या @BotFather से नया माँगें।',
      'telegram.sin_token': 'पहले बॉट का टोकन सहेजें।',
      'telegram.sin_red': 'Telegram से कनेक्ट नहीं हो सका। अपना इंटरनेट कनेक्शन जाँचें।',
      'telegram.plazo': 'Telegram ने समय पर उत्तर नहीं दिया। फिर से प्रयास करें।',
      'telegram.respuesta_rara': 'Telegram ने अप्रत्याशित उत्तर दिया (कोड {estado})।',
      'telegram.limite': 'Telegram आगे बढ़ने से पहले {segundos} सेकंड प्रतीक्षा करने को कहता है।',
      'telegram.conflicto':
        'कोई अन्य प्रोग्राम इस बॉट के संदेश पढ़ रहा है (या वेबहुक सक्रिय है)। केवल WolfCore Dev के लिए अलग बॉट उपयोग करें।',
      'telegram.sin_confirmar': 'आगे बढ़ने से पहले संवाद में कार्रवाई की पुष्टि करें।',
      'telegram.chat_no_pendiente': 'वह चैट अब लंबित सूची में नहीं है। उनसे बॉट को फिर से /start भेजने को कहें।',
      'telegram.ya_vinculado': 'पहले से एक चैट जुड़ी है। दूसरी स्वीकार करने से पहले उसे अलग करें।',
      'telegram.argumento_invalido': 'अमान्य तर्क: {campo}।',
      'wsl.sin_confirmar': 'आगे बढ़ने से पहले संवाद में कार्रवाई की पुष्टि करें।',
      'wsl.virtualizacion_apagada':
        'इस कंप्यूटर के फ़र्मवेयर (BIOS/UEFI) में वर्चुअलाइज़ेशन बंद है। उसे वहाँ चालू करें और फिर से प्रयास करें।',
      'wsl.ocupado': 'WSL की स्थापना पहले से चल रही है।',
      'wsl.reinicio_fallo':
        'पुनः प्रारंभ को शेड्यूल या रद्द नहीं किया जा सका। यदि कोई शेड्यूल नहीं था, तो रद्द करने के लिए कुछ नहीं है।',
      'edicion.sin_confirmar': 'आगे बढ़ने से पहले संवाद में कार्रवाई की पुष्टि करें।',
      'edicion.sin_entender': 'यह पुष्टि करने वाला बॉक्स चुनें कि Windows सक्रिय नहीं रहेगा।',
      'edicion.no_es_home': 'यह Windows अब Home संस्करण के रूप में नहीं दिखता, इसलिए कुछ भी नहीं बदला गया।',
      'edicion.no_leida': 'Windows संस्करण पढ़ा नहीं जा सका, इसलिए कुछ भी नहीं बदला गया।',
      'edicion.ocupado': 'संस्करण से जुड़ी कार्रवाई पहले से चल रही है।',
      'red.red_cambio': 'खोज के दौरान नेटवर्क बदल गया, इसलिए उसे रोक दिया गया। फिर से खोजें।',
      'proyectos.paso_generar_no_omitible': 'आधिकारिक कमांड से प्रोजेक्ट बनाने वाले चरण छोड़े नहीं जा सकते।',
      'proyectos.sin_venv': '.venv वर्चुअल एनवायरनमेंट नहीं मिला: पहले “वर्चुअल एनवायरनमेंट बनाएँ” चलाएँ।',
      'ia.reglas_bloque_alterado':
        'WolfCore Dev का ब्लॉक (उसके चिह्नों के बीच) यहाँ से बदला, हटाया या जोड़ा नहीं जा सकता: केवल उसके बाहर का हिस्सा संपादित करें।',
      'ia.reglas_secreto':
        'नए टेक्स्ट में कुंजी या गुप्त जानकारी लगती है: इसे सहेजा नहीं गया। ये फ़ाइलें अक्सर रिपॉज़िटरी में चली जाती हैं।',
      'ia.plantillas_invalidas':
        'टेम्पलेट फ़ाइल मान्य नहीं है या उसमें अनुचित चीज़ें हैं (कुंजी, असुरक्षित पता या अतिरिक्त फ़ील्ड): कुछ भी आयात नहीं हुआ।',
      'ia.plantillas_sin_confirmar': 'पुष्टि करें कि आप प्रदाता टेम्पलेट आयात करना चाहते हैं।',
      'conversor.rango_invalido': 'दिए गए पेज मान्य नहीं हैं: दस्तावेज़ के भीतर की संख्याएँ दें, जैसे 1-3, 5।',
      'conversor.pocos_pdf': 'जोड़ने के लिए 2 से 50 PDF चाहिए।',
      'herramientas.fuente_no_es_tuya':
        'यह फ़ॉन्ट आपके उपयोगकर्ता के लिए इंस्टॉल नहीं है: केवल उपयोगकर्ता फ़ॉन्ट हटाए जा सकते हैं।',
      'plantillas.sin_archivos':
        'फ़ोल्डर में सहेजने लायक कोई फ़ाइल नहीं है: सब कुछ बाहर रखा गया (जैसे .env, vendor या node_modules)।',
      'herramientas.politica_directiva':
        'PowerShell की निष्पादन नीति आपके संगठन की नीति से तय है: इसे यहाँ से नहीं बदला जा सकता।',
      'herramientas.fuente_fallo': 'फ़ॉन्ट इंस्टॉल नहीं हो सका। अपना इंटरनेट कनेक्शन जाँचें और फिर प्रयास करें।',
      'doctor.puerto_mismo':
        '{servicio} पहले से WolfCore Dev के बाहर चल रहा है ({programa})। आप इसे जैसा है वैसा उपयोग कर सकते हैं, या बंद कर दें ताकि WolfCore Dev इसे संभाले।',
      'respaldo_nube.carpeta_invalida':
        'यह फ़ोल्डर उपयोग नहीं किया जा सकता: कोई मौजूदा सामान्य फ़ोल्डर चुनें (लिंक, ड्राइव का रूट या WolfCore Dev का डेटा फ़ोल्डर नहीं)।',
      'respaldo_nube.no_escribe':
        'चुने गए फ़ोल्डर में लिखा नहीं जा सका। जाँचें कि वह मौजूद है और आपके पास लिखने की अनुमति है।',
      'respaldo_nube.verificacion':
        'बैकअप सत्यापन में विफल रहा, इसलिए सहेजा नहीं गया। कोई पिछली प्रति नहीं हटाई गई।',
      'respaldo_nube.archivo_invalido': 'यह फ़ाइल WolfCore Dev का बैकअप नहीं है।',
      'wsl.no_disponible': 'इस कंप्यूटर पर WSL उपलब्ध नहीं है।',
      'wsl.distro_invalida': 'वह वितरण मौजूद नहीं है या खोला नहीं जा सकता।',
      'herramientas.ohmyposh_no_instalado': 'Oh My Posh इंस्टॉल नहीं है: पहले उसे इंस्टॉल करें।',
      'herramientas.ohmyposh_alterado':
        'Oh My Posh प्रोग्राम इंस्टॉल के बाद बदल गया है, इसलिए आपकी प्रोफ़ाइल में कुछ नहीं लिखा गया। कृपया उसे फिर से इंस्टॉल करें।',
      'herramientas.mejora_sin_gpu':
        'Vulkan के साथ संगत कोई GPU नहीं मिला: पारंपरिक विधि का उपयोग होगा, जो AI नहीं है।',
      'herramientas.redimension_medida': 'आकार बदलने के लिए दिया गया माप मान्य नहीं है।',
      'herramientas.redimension_salida':
        'परिणाम ({ancho}×{alto} px) सुरक्षित सीमा ({maximo}) से अधिक हो जाएगा।',
      'herramientas.svg_invalido': 'SVG में ऐसे तत्व हैं जिन्हें सहेजा नहीं जा सकता।',
      'herramientas.mejora_entrada_grande':
        'छवि ({ancho}×{alto} px) इस गुणक से सुधारने के लिए बहुत बड़ी है: परिणाम {maximo} से अधिक हो जाएगा।',
      'herramientas.mejora_no_instalada': 'AI सुधार प्रोग्राम स्थापित नहीं है।',
      'herramientas.mejora_fallo': 'सुधार प्रोग्राम छवि को संसाधित नहीं कर सका।',
      'herramientas.mejora_plazo': 'सुधार में {segundos} सेकंड से अधिक समय लगा और उसे रद्द कर दिया गया।',
      'herramientas.mejora_cancelada': 'सुधार रद्द किया गया।',
      'herramientas.mejora_ocupada': 'एक सुधार पहले से चल रहा है: कृपया उसके पूरा होने की प्रतीक्षा करें।',
      'bd.diagrama_invalido': 'डायग्राम सहेजा नहीं जा सका: उसकी सामग्री मान्य नहीं है।',
      'ia.combo_cambio': 'पूर्वावलोकन के बाद .env बदल गई है: कॉम्बो लागू करने से पहले उसे दोबारा देखें।',
      'ia.combo_quita_clave':
        '.env के AI ब्लॉक में एक सहेजी हुई कुंजी है: कॉम्बो लागू करने से वह हट जाएगी। हटाने की पुष्टि अलग से करें।',
      'ia.reglas_sin_confirmar': 'पुष्टि करें कि आप नियमों को प्रोजेक्ट की फ़ाइल में लिखना चाहते हैं।',
      'ia.reglas_cambio': 'पूर्वावलोकन के बाद फ़ाइल बदल गई है: लिखने से पहले उसे दोबारा देखें।',
      'ia.reglas_marcas_rotas':
        'फ़ाइल में WolfCore Dev के चिह्न अधूरे या दोहराए गए हैं: उन्हें हाथ से ठीक करें; कुछ भी नहीं बदला गया।',
      'ia.reglas_demasiado_grande': 'फ़ाइल बहुत बड़ी है (1 MiB से अधिक): उसे बदला नहीं गया।',
      'ia.combo_invalido': 'कॉम्बो मान्य नहीं है: नाम, प्रदाता, मॉडल, एजेंट और बैकअप जाँचें।',
      'ia.combo_no_existe': 'कॉम्बो अब मौजूद नहीं है।',
      'lobo.pregunta_invalida': 'अधिकतम 800 अक्षरों का प्रश्न लिखें।',
      'lobo.datos_sensibles': 'प्रश्न में कोई कुंजी या गुप्त जानकारी लगती है: कुछ भी नहीं भेजा गया।',
      'lobo.nube_sin_confirmar':
        'क्लाउड प्रदाता का उपयोग करने के लिए पहले सूचना स्वीकार करें: आपका प्रश्न इस कंप्यूटर से बाहर जाता है।',
      'lobo.sin_modelo_local':
        'कोई स्थानीय Ollama मॉडल उपलब्ध नहीं है: Ollama चालू करके मॉडल इंस्टॉल करें, या क्लाउड प्रदाता चुनें।',
      'lobo.sin_respuesta': 'सहायक ने कोई उत्तर नहीं दिया। फिर से प्रयास करें।',
      'lobo.demasiadas':
        'Zen-Pas के पास पहले से प्रश्न प्रगति में हैं: उनके पूरे होने की प्रतीक्षा करें या उन्हें रद्द करें।',
      'lobo.argumento_invalido': 'अमान्य मान ({campo})।',
      'ia.combo_sin_confirmar': 'पुष्टि करें कि आप कॉम्बो को प्रोजेक्ट की .env फ़ाइल में लागू करना चाहते हैं।',
      'ia.combo_datos_sensibles':
        'पाठ में कोई कुंजी या गुप्त जानकारी दिखती है: प्रदाता को कुछ भी नहीं भेजा गया।',
      'actualizador.sin_clave': 'अपडेट बंद हैं: इस संस्करण में प्रकाशन कुंजी कॉन्फ़िगर नहीं है।',
      'actualizador.firma_invalida':
        'नए संस्करण का हस्ताक्षर सत्यापित नहीं हो सका (गायब है, मेल नहीं खाता या किसी और कुंजी का है): कुछ भी डाउनलोड या इंस्टॉल नहीं हुआ।',
      'actualizador.url_no_permitida':
        'नया संस्करण GitHub के बाहर के डाउनलोड की ओर इशारा करता है: उसे अस्वीकार कर दिया गया और कुछ भी इंस्टॉल नहीं हुआ।',
      'doctor.copia_aislada_antigua':
        'WolfCore Dev के डेटा की एक अलग की गई प्रति मौजूद है (MSIX पैकेज के भीतर चलाने के समय की): यह असली फ़ोल्डर नहीं है और इसमें पुराना डेटा हो सकता है। इसे देखें और ज़रूरत न हो तो हाथ से हटा दें।',
      'asistentes.cli_inactiva':
        '{asistente} को जोड़ने के लिए wolf कमांड चाहिए: सेटिंग्स से इसे PATH में जोड़ें और फिर से प्रयास करें।',
      'cli.mcp_apagado':
        'WolfCore Dev का MCP सर्वर बंद है। इसे सेटिंग › MCP सर्वर में चालू करें और फिर से प्रयास करें।',
      'actualizador.sin_actualizacion':
        'इस कार्रवाई के लिए कोई अपडेट तैयार नहीं है। कृपया अपडेट फिर से खोजें।',
      'actualizador.version_invalida': 'दी गई संस्करण संख्या मान्य नहीं है।',
      'actualizador.integridad':
        'डाउनलोड प्रकाशित चेकसम (sha512) से मेल नहीं खाता: उसे हटा दिया गया और कुछ भी इंस्टॉल नहीं हुआ।',
      'actualizador.sin_red':
        'अपडेट खोजने या डाउनलोड करने के लिए GitHub से कनेक्ट नहीं हो सका। कृपया अपना कनेक्शन जाँचें।',
      'actualizador.respaldo':
        'अपडेट से पहले का बैकअप नहीं बन सका, इसलिए कुछ भी इंस्टॉल नहीं हुआ। जगह खाली करें और फिर से प्रयास करें।',
      'actualizador.fallo': 'अपडेट पूरा नहीं हो सका। कृपया बाद में फिर से प्रयास करें।',
      'doctor.entorno_virtualizado':
        'WolfCore Dev एक अलग की गई प्रति (MSIX पैकेज) के अंदर चल रहा है, जैसे किसी अन्य ऐप के टर्मिनल से शुरू किया गया: इसका डेटा असली फ़ोल्डर में नहीं, बल्कि एक अलग प्रति में सहेजा जाता है। इसे बंद करें और स्टार्ट मेन्यू से खोलें।',
      'php.parche_rama_en_cambio':
        'PHP {rama} का संस्करण अभी बदला जा रहा है। इसके पूरा होने की प्रतीक्षा करें और फिर प्रयास करें।',
      'php.parche_procesos_ilegibles':
        'यह जाँचा नहीं जा सका कि PHP की कोई प्रक्रिया चल रही है या नहीं; कुछ नहीं बदला गया।',
      'php.parche_espacio_ilegible': 'डिस्क की खाली जगह जाँची नहीं जा सकी; अपडेट तैयार नहीं किया गया।',
      'php.parche_destino_invalido': 'PHP अपडेट का फ़ोल्डर मान्य नहीं है; कुछ भी इंस्टॉल नहीं हुआ।',
      'php.parche_sin_novedad': 'PHP {rama} पहले से उपलब्ध नवीनतम पैच पर है।',
      'php.parche_no_arranca':
        'PHP {rama} का नया पैच आपकी php.ini के साथ शुरू नहीं होता; उसे हटा दिया गया और सब कुछ पहले जैसा है।',
      'php.parche_sin_espacio':
        'PHP अपडेट तैयार करने के लिए पर्याप्त खाली जगह नहीं है: ≈{necesarios} MB चाहिए और {libres} MB बचे हैं।',
      'php.parche_sin_confirmar': 'PHP बदलाव की पुष्टि नहीं हुई; कुछ भी नहीं बदला गया।',
      'php.parche_no_preparado': 'PHP {rama} के लिए अभी कोई पैच तैयार नहीं है। पहले उसे तैयार करें।',
      'php.parche_sin_anterior': 'PHP {rama} के लिए वापस जाने हेतु कोई पिछला संस्करण सहेजा हुआ नहीं है।',
      'php.parche_en_uso':
        'PHP {rama} की प्रक्रियाएँ अभी भी चल रही हैं (उदाहरण के लिए किसी प्रोजेक्ट की)। उन्हें बंद करके फिर प्रयास करें; कुछ नहीं बदला गया।',
      'php.parche_revertido':
        'PHP {rama} का बदलाव पूरा नहीं हो सका; सब कुछ पहले जैसा कर दिया गया और पिछला संस्करण चल रहा है।',
      'php.parche_no_revertido':
        'PHP {rama} का बदलाव न पूरा हो सका और न ही पूरी तरह वापस लिया जा सका। सेवाएँ और PHP लॉग देखें।',
      'bd.vector_sin_bases': 'कम से कम एक डेटाबेस चुनें।',
      'bd.vector_demasiadas': 'एक ही ऑपरेशन में बहुत अधिक डेटाबेस हैं।',
      'bd.vector_ocupado': 'pgvector का एक और ऑपरेशन पहले से चल रहा है। उसके पूरा होने तक प्रतीक्षा करें।',
      'bd.vector_confirmacion': 'जारी रखने के लिए ऑपरेशन की पुष्टि करें।',
      'bd.vector_no_instalado': 'pgvector इंस्टॉल नहीं है: डेटाबेस में "pgvector इंस्टॉल करें" का उपयोग करें।',
      'asistentes.no_existe': 'यह असिस्टेंट समर्थित नहीं है।',
      'asistentes.no_instalado': '{asistente} इंस्टॉल नहीं है।',
      'asistentes.no_compatible': '{asistente} को अभी कनेक्ट नहीं किया जा सकता।',
      'asistentes.enlace_rechazado': '{archivo} एक लिंक (सिम्बॉलिक लिंक या जंक्शन) है: इसे बदला नहीं गया।',
      'asistentes.vista_desfasada': 'पूर्वावलोकन के बाद फ़ाइल बदल गई है। कृपया पूर्वावलोकन दोबारा देखें।',
      'asistentes.sin_carpeta': '{asistente} का कॉन्फ़िगरेशन फ़ोल्डर मौजूद नहीं है।',
      'asistentes.entrada_no_editable':
        '{archivo} में wolfcore प्रविष्टि का प्रारूप ऐसा है जिसे बिना जोखिम के संपादित नहीं किया जा सकता; कृपया इसे स्वयं संपादित करें।',
      'discos.sin_lectura': 'डिस्क की सेहत नहीं पढ़ी जा सकी। कृपया दोबारा प्रयास करें।',
      'discos.sin_eventos': 'डिस्क की घटनाएँ नहीं पढ़ी जा सकीं।',
      'discos.admin_cancelado': 'व्यवस्थापक अनुमति रद्द कर दी गई: कुछ भी नहीं पढ़ा गया।',
      'discos.admin_tiempo': 'व्यवस्थापक की अनुमति का समय पर उत्तर नहीं मिला: कुछ नहीं पढ़ा गया।',
      'discos.admin_fallo': 'व्यवस्थापक अनुमतियों के साथ डिस्क की सेहत नहीं पढ़ी जा सकी।',
      'doctor.disco_atencion': 'डिस्क {modelo} पर ध्यान देने की ज़रूरत है।',
      'doctor.disco_critico': 'डिस्क {modelo} गंभीर स्थिति में है: जल्द से जल्द बैकअप लें।',
      'servicios.no_encendio': '{nombre} शुरू नहीं हो सका। सेवाएँ और उसके लॉग देखें।',
      'tuneles.binario_alterado':
        'इंस्टॉल की गई {nombre} फ़ाइल अब वह नहीं है जिसे इंस्टॉल करते समय जाँचा गया था, इसलिए उसका उपयोग नहीं किया जाएगा। कृपया उसे सेवाएँ से दोबारा इंस्टॉल करें।',
      'tuneles.sitio_no_confiable':
        '{dominio} पर अभी तक भरोसा नहीं किया गया है: प्रकाशित करने से पहले प्रोजेक्ट में «मैं इस रिपॉज़िटरी पर भरोसा करता हूँ» चुनें।',
      'clientehttp.peticion_invalida': 'अनुरोध में अमान्य डेटा: {campo}।',
      'clientehttp.variable_sin_definir': 'वेरिएबल “{nombre}” सक्रिय परिवेश में परिभाषित नहीं है।',
      'clientehttp.secreto_faltante':
        'सहेजा गया एक गोपनीय मान गायब है: उसे फिर से लिखें और अनुरोध या परिवेश को सहेजें।',
      'clientehttp.secreto_no_guardado':
        'एक गोपनीय मान सहेजा नहीं जा सका: उसमें नई पंक्तियाँ नहीं हो सकतीं, वह 16 KB से बड़ा नहीं हो सकता, और सिस्टम एन्क्रिप्शन उपलब्ध होना चाहिए।',
      'clientehttp.url_invalida': 'URL मान्य नहीं है।',
      'clientehttp.url_con_credenciales':
        'URL में उपयोगकर्ता या पासवर्ड नहीं हो सकता: प्रमाणीकरण टैब का उपयोग करें।',
      'clientehttp.protocolo': 'केवल http:// और https:// URL स्वीकार किए जाते हैं।',
      'clientehttp.cabecera_invalida': 'हेडर “{nombre}” मान्य नहीं है।',
      'clientehttp.cuerpo_grande': 'अनुरोध की बॉडी 1 MB से बड़ी है।',
      'clientehttp.plazo': 'अनुरोध {segundos} s की समय-सीमा से अधिक चला।',
      'clientehttp.cancelado': 'अनुरोध रद्द किया गया।',
      'clientehttp.sin_conexion':
        'कनेक्ट नहीं हो सका ({motivo})। पता, पोर्ट और सर्वर के चालू होने की जाँच करें।',
      'clientehttp.certificado': 'सर्वर का प्रमाणपत्र सत्यापित नहीं किया जा सका ({motivo})।',
      'clientehttp.demasiadas_redirecciones': 'लगातार {max} से अधिक रीडायरेक्ट।',
      'clientehttp.curl_invalido': 'यह पाठ मान्य curl कमांड नहीं है।',
      'clientehttp.curl_grande': 'curl पाठ बहुत बड़ा है (अधिकतम 64 KB)।',
      'clientehttp.no_existe': 'यह आइटम अब मौजूद नहीं है।',
      'clientehttp.limite': 'सहेजे जा सकने वाले आइटमों की सीमा पूरी हो गई।',
      'ejemplohttp.no_arranca': 'उदाहरण सर्वर शुरू नहीं हो सका।',
      'laboratoriogit.sin_git': 'इस कंप्यूटर पर Git इंस्टॉल नहीं है।',
      'laboratoriogit.orden_invalida': 'यह कमांड लैब की सूची में नहीं है।',
      'laboratoriogit.nombre_invalido':
        'नाम में केवल अक्षर, अंक, हाइफ़न और अंडरस्कोर हो सकते हैं (अधिकतम 30 वर्ण)।',
      'laboratoriogit.mensaje_invalido':
        'संदेश एक पंक्ति का, अधिकतम 200 वर्णों का होना चाहिए और “-” से शुरू नहीं होना चाहिए।',
      'laboratoriogit.archivo_invalido': 'यह फ़ाइल अभ्यास फ़ाइलों में से नहीं है।',
      'laboratoriogit.contenido_invalido': 'सामग्री अधिकतम 2000 वर्णों का पाठ होनी चाहिए।',
      'laboratoriogit.ruta_insegura': 'लैब फ़ोल्डर अपेक्षित फ़ोल्डर नहीं है, इसलिए उसे छुआ नहीं गया।',
      'laboratoriogit.fallo_sistema':
        'सिस्टम ने लैब फ़ोल्डर को तैयार करने या उपयोग करने की अनुमति नहीं दी। «लैब रीसेट करें» आज़माएँ।',
      'buscar.ruta_vetada': 'इस फ़ोल्डर में WolfCore Dev का डेटा है: इसमें खोज नहीं की जाती।',
      'buscar.resultado_caducado': 'यह परिणाम अब उपलब्ध नहीं है: फिर से खोजें।',
      'buscar.resultado_invalido': 'यह परिणाम खोला नहीं जा सकता।',
      'diff.raiz_invalida': 'ऐसे दो फ़ोल्डर चुनें जो मौजूद हों और लिंक न हों।',
      'diff.ruta_vetada': 'इस फ़ोल्डर में WolfCore Dev का डेटा है: इसकी तुलना नहीं की जाती।',
      'diff.cancelado': 'तुलना रद्द की गई।',
      'diff.plazo': 'तुलना में {segundos} s से अधिक समय लगा और उसे रद्द कर दिया गया।',
      'diff.memoria': 'तुलना के लिए बहुत अधिक मेमोरी चाहिए ({maximo} से अधिक) और उसे रद्द कर दिया गया।',
      'diff.ocupado': 'एक तुलना पहले से चल रही है: उसे रद्द करें या प्रतीक्षा करें।',
      'diff.caducado': 'यह तुलना अब उपलब्ध नहीं है: फिर से तुलना करें।',
      'diff.archivo_invalido': 'इस फ़ाइल की अब तुलना नहीं की जा सकती: वह बदल गई या हट गई।',
      'diff.fallo': 'तुलना विफल रही।',
      'red.sin_confirmar': 'आगे बढ़ने से पहले संवाद में कार्रवाई की पुष्टि करें।',
      'red.rango_no_permitido':
        'केवल निजी नेटवर्क (10.x, 172.16 से 172.31 और 192.168.x), अधिकतम 254 डिवाइस तक, खंगाले जाते हैं।',
      'red.sin_adaptador': 'खोजबीन के लिए कोई सक्रिय नेटवर्क नहीं है।',
      'red.red_publica': 'सार्वजनिक नेटवर्क में अन्य डिवाइस की खोजबीन नहीं की जाती।',
      'red.perfil_desconocido':
        'यह जाँचा नहीं जा सका कि नेटवर्क निजी है या सार्वजनिक, इसलिए अन्य डिवाइस की खोजबीन नहीं की जाती।',
      'red.ocupado': 'मेरा नेटवर्क का कोई अन्य कार्य पहले से चल रहा है: उसके समाप्त होने तक प्रतीक्षा करें।',
      'red.equipo_no_valido': 'केवल स्थानीय नेटवर्क के निजी IPv4 पते स्वीकार किए जाते हैं।',
      'red.equipo_desconocido': 'वह डिवाइस सूची में नहीं है: नेटवर्क को दोबारा पढ़ें।',
      'red.recurso_no_valido': 'वह संसाधन डिवाइस की सूची में नहीं है।',
      'red.carpeta_no_valida': 'वह साझा फ़ोल्डर यहाँ से हटाया नहीं जा सकता।',
      'red.lectura_fallo': 'इस कंप्यूटर का नेटवर्क पढ़ा नहीं जा सका।',
      'red.quitar_fallo': 'फ़ोल्डर को साझा करना बंद नहीं किया जा सका।',
      'red.velocidad_fallo': 'गति नहीं मापी जा सकी: कनेक्शन जाँचें।',
      'compartir.confirmacion_requerida':
        'इंटरनेट पर साझा करने की पुष्टि WolfCore Dev विंडो में करनी होगी।',
      'compartir.ocupado': 'कुछ पहले से साझा है: पहले साझा करना रोकें।',
      'compartir.ruta_invalida': 'ऐसा फ़ोल्डर या फ़ाइल चुनें जो मौजूद हो।',
      'compartir.duracion_invalida': '15 मिनट, 1 घंटा या 4 घंटे चुनें।',
      'compartir.proveedor_invalido': 'यह टनल समर्थित नहीं है: Cloudflare या ngrok का उपयोग करें।',
      'compartir.raiz_unidad': 'ड्राइव का रूट साझा नहीं किया जाता। उसके भीतर का कोई फ़ोल्डर चुनें।',
      'compartir.carpeta_usuario':
        'पूरा व्यक्तिगत फ़ोल्डर (या वह फ़ोल्डर जिसमें वह शामिल हो) साझा नहीं किया जाता। कोई उपफ़ोल्डर चुनें।',
      'compartir.carpeta_datos': 'WolfCore Dev का डेटा फ़ोल्डर साझा नहीं किया जाता।',
      'compartir.sitio_datos_reales': 'वास्तविक डेटा वाली साइट (या उसके भीतर कुछ भी) साझा नहीं की जाती।',
      'compartir.carpeta_secretos':
        'इस फ़ोल्डर में कुंजियाँ हैं (.ssh, .aws, .git…) और इसे साझा नहीं किया जाता।',
      'compartir.carpeta_sistema': 'सिस्टम फ़ोल्डर साझा नहीं किए जाते।',
      'compartir.archivo_sensible':
        'यह फ़ाइल गोपनीय या वास्तविक डेटा वाली लगती है और साझा नहीं की जाती।',
      'compartir.carpeta_perfil':
        'उपयोगकर्ता के प्रोग्रामों का डेटा (AppData, .claude, .config…) साझा नहीं किया जाता।',
      'compartir.archivo_grande':
        'यह फ़ाइल जाँचने के लिए बहुत बड़ी है और मीडिया फ़ाइल या पैकेज नहीं है: इसे साझा नहीं किया जाता।',
      'compartir.tunel_sin_url': 'टनल ने {segundos} s में अपना पता नहीं दिया। फिर से प्रयास करें।',
      'compartir.tunel_cerrado': 'टनल पूरी तरह खुलने से पहले ही बंद हो गया।',
      'compartir.fallo': 'साझा नहीं किया जा सका।',
      'disco.raiz_invalida': 'ऐसा फ़ोल्डर या ड्राइव चुनें जो मौजूद हो और पढ़ा जा सके।',
      'disco.cancelado': 'विश्लेषण रद्द किया गया।',
      'info.ruta_invalida': 'पथ मान्य नहीं है: वह पूर्ण और स्थानीय होना चाहिए।',
      'info.no_existe': 'फ़ाइल या फ़ोल्डर मौजूद नहीं है।',
      'info.sin_ruta':
        'यह आइटम डिस्क पर मौजूद फ़ाइल नहीं है (उदाहरण के लिए, कोई अटैचमेंट या zip के अंदर की कोई चीज़): कृपया इसे पहले किसी फ़ोल्डर में सहेजें।',
      'info.enlace': 'यह एक लिंक है: कृपया उसके बजाय लक्ष्य फ़ाइल या फ़ोल्डर चुनें।',
      'info.hash_grande': 'फ़ाइल {maximo} MB से बड़ी है: हैश की गणना नहीं की जाती।',
      'disco.plazo': 'विश्लेषण में {minutos} मिनट से अधिक समय लगा और उसे रद्द कर दिया गया।',
      'disco.memoria': 'विश्लेषण के लिए बहुत अधिक मेमोरी चाहिए ({maximo} से अधिक)।',
      'disco.ocupado': 'एक विश्लेषण पहले से चल रहा है: उसे रद्द करें या प्रतीक्षा करें।',
      'disco.caducado': 'यह विश्लेषण अब उपलब्ध नहीं है: फिर से विश्लेषण करें।',
      'disco.entrada_invalida': 'यह फ़ोल्डर अब मौजूद नहीं है या बदल गया है: फिर से विश्लेषण करें।',
      'disco.fallo': 'विश्लेषण विफल रहा।',
      'reverb.no_laravel': 'Reverb केवल Laravel प्रोजेक्ट्स में उपलब्ध है।',
      'reverb.no_confiado': 'Reverb चालू करने के लिए प्रोजेक्ट में “मैं इस रिपॉज़िटरी पर भरोसा करता हूँ” चुनें।',
      'reverb.sin_paquete':
        'laravel/reverb पैकेज गायब है: composer require laravel/reverb से उसे इंस्टॉल करें।',
      'reverb.sin_confirmar': 'पुष्टि करें कि आप Reverb चालू करना चाहते हैं।',
      'reverb.sin_activar': 'पहले प्रोजेक्ट में Reverb चालू करें।',
      'env.meilisearch_no_disponible': 'Meilisearch इंस्टॉल नहीं है: उसे सेवाएँ में इंस्टॉल करें।',
      'bd.lentas_confirmar':
        'धीमी क्वेरी लॉगिंग बदलने का असर पूरे सर्वर पर पड़ता है: इसकी पुष्टि करनी होगी। कुछ भी नहीं बदला गया।',
      'bd.lentas_umbral_invalido': 'समय 0.1 से 60 सेकंड के बीच होना चाहिए।',
      'bd.lentas_motor_no_soportado':
        'धीमी क्वेरी केवल WolfCore Dev द्वारा प्रबंधित MySQL, MariaDB और PostgreSQL पर बदली जा सकती हैं।',
      'bd.lentas_literal_no_permitido':
        'SQL को उसके मानों के साथ नहीं दिखाया जाता: डेटाबेस में वास्तविक डेटा है या क्वेरी को किसी ज्ञात डेटाबेस से नहीं जोड़ा जा सकता।',
      'bd.lentas_entrada_no_existe': 'यह क्वेरी अब लॉग में नहीं है। इसे फिर से पढ़ें।',
      'bd.lentas_fallo': 'धीमी क्वेरी लॉग पढ़ा या बदला नहीं जा सका। जाँचें कि सर्वर चालू है।',
      'bd.esquema_base_no_existe': 'यह डेटाबेस उस सर्वर पर मौजूद नहीं है।',
      'bd.esquema_motor_no_soportado': 'स्कीमा व्यूअर MySQL, MariaDB और PostgreSQL के लिए है।',
      'bd.esquema_lectura_fallo': 'डेटाबेस का स्कीमा पढ़ा नहीं जा सका। जाँचें कि सर्वर चालू है।',
      'captura.atajo_invalido':
        'यह शॉर्टकट मान्य नहीं है: Ctrl, Alt, Shift या Super के साथ कोई अक्षर, अंक या F कुंजी इस्तेमाल करें।',
      'captura.atajo_no_permitido':
        'यह शॉर्टकट अनुमत नहीं है: Ctrl या Super के साथ कोई और मॉडिफ़ायर इस्तेमाल करें (Shift के बिना Ctrl+Alt दरअसल AltGr है और @ लिखना बिगाड़ देता है) और Ctrl+C या Alt+F4 जैसे आम शॉर्टकट से बचें।',
      'captura.atajo_ocupado': 'शॉर्टकट {atajo} किसी अन्य प्रोग्राम द्वारा पहले से इस्तेमाल किया जा रहा है।',
      'captura.no_disponible': 'इस कंप्यूटर पर स्क्रीन कैप्चर उपलब्ध नहीं है।',
      'captura.permiso_denegado': 'स्क्रीन रिकॉर्डिंग की अनुमति नहीं है।',
      'captura.sin_imagen': 'कैप्चर करने के लिए कोई छवि नहीं है।',
      'captura.imagen_invalida': 'कैप्चर की गई छवि मान्य नहीं है।',
      'disco.sin_confirmar': 'आगे बढ़ने से पहले डायलॉग में सफ़ाई की पुष्टि करें।',
      'disco.categoria_invalida': 'यह सफ़ाई श्रेणी मौजूद नहीं है।',
      'disco.ruta_vetada':
        'इस श्रेणी का एक संरक्षित पथ से संबंध है (डेटा, बैकअप, प्रोजेक्ट्स या FlyEnv); कुछ भी साफ़ नहीं किया गया।',
      'disco.sin_analisis':
        'साफ़ करने से पहले फिर से विश्लेषण करें: विश्लेषण की अवधि समाप्त हो गई है या वह मौजूद नहीं है।',
      'disco.ocupada': 'एक विश्लेषण या सफ़ाई पहले से चल रही है।',
      'disco.sin_registro': 'सफ़ाई का लॉग नहीं बनाया जा सका; कुछ भी नहीं हटाया गया।',
      'editor.sin_confirmar': 'आगे बढ़ने से पहले सहेजने की पुष्टि करें।',
      'editor.confirmacion_reforzada':
        'यह फ़ाइल गोपनीय जानकारी वाली लगती है या वास्तविक डेटा वाली साइट की है: इसे सहेजने के लिए अतिरिक्त जाँच के साथ पुष्टि करें।',
      'editor.ruta_invalida': 'फ़ाइल का पथ मान्य नहीं है।',
      'editor.no_existe': 'फ़ाइल मौजूद नहीं है।',
      'editor.no_regular': 'केवल सामान्य फ़ाइलें संपादित की जा सकती हैं।',
      'editor.ruta_vetada':
        'यह फ़ाइल WolfCore Dev के डेटा फ़ोल्डर के भीतर है: इसे एडिटर से खोला या सहेजा नहीं जा सकता।',
      'editor.archivo_env': '.env फ़ाइलें प्रोजेक्ट के वेरिएबल से प्रबंधित होती हैं, एडिटर से नहीं।',
      'editor.demasiado_grande': 'फ़ाइल एडिटर के लिए बहुत बड़ी है (अधिकतम {maximo})।',
      'editor.binario': 'फ़ाइल पाठ नहीं है (बाइनरी है): इसे यहाँ संपादित नहीं किया जा सकता।',
      'editor.codificacion': 'फ़ाइल UTF-8 में नहीं है: उसे नुकसान से बचाने के लिए एडिटर उसे नहीं खोलता।',
      'editor.no_abierto': 'यह फ़ाइल एडिटर में खोली नहीं गई थी (या उसका संस्करण बदल गया): इसे फिर से खोलें।',
      'editor.eol_mixto':
        'फ़ाइल में पंक्ति-अंत के अलग-अलग प्रकार मिले हुए हैं: सहेजने के लिए उन्हें एक समान करने की पुष्टि करें।',
      'editor.contenido_invalido': 'सामग्री मान्य पाठ नहीं है।',
      'editor.huella_invalida': 'खुली फ़ाइल की फ़िंगरप्रिंट गायब है: इसे फिर से खोलें।',
      'editor.archivo_cambiado':
        'फ़ाइल खुलने के बाद एडिटर के बाहर बदल गई है। उसे फिर से लोड करें या ओवरराइट करने की पुष्टि करें।',
      'editor.copia_fallo': 'बैकअप प्रति नहीं बनाई जा सकी ({codigo}); कुछ भी सहेजा नहीं गया।',
      'editor.lectura_fallo': 'फ़ाइल पढ़ी नहीं जा सकी ({codigo})।',
      'editor.escritura_fallo': 'फ़ाइल सहेजी नहीं जा सकी ({codigo})। मूल फ़ाइल को छुआ नहीं गया।',
      'doctor.reparacion_tiempo': 'व्यवस्थापक की अनुमति का समय पर उत्तर नहीं मिला: कुछ भी नहीं बदला गया।',
      'memoria.sin_confirmar': 'आगे बढ़ने से पहले डायलॉग में क्रिया की पुष्टि करें।',
      'memoria.modo_invalido': 'वह मेमोरी खाली करने का स्तर मौजूद नहीं है।',
      'memoria.no_disponible': 'मेमोरी खाली करना यहाँ उपलब्ध नहीं है या सिस्टम को पढ़ नहीं सका।',
      'conversor.ocupado':
        'एक रूपांतरण पहले से चल रहा है और दूसरा प्रतीक्षा में है: उसके पूरा होने तक प्रतीक्षा करें।',
      'doctor.firewall_reglas_acotadas':
        'WolfCore Dev के प्रोग्रामों के लिए {cantidad} नियम हैं जो लोकल नेटवर्क तक सीमित हैं (केवल निजी प्रोफ़ाइल, लोकल सबनेट और विशिष्ट पोर्ट), ठीक वैसे ही जैसे ऐप स्वयं साइट साझा करने के लिए सुझाता है। वे केवल दिखाए जाते हैं: यहाँ से हटाए नहीं जाते।',
      'doctor.firewall_almacen_inseguro':
        'नियमों की सुरक्षित प्रति पर भरोसा नहीं किया जा सकता (अनुमतियाँ या सामग्री उससे अलग है जो दिखाई गई थी): कोई नियम बनाया या बदला नहीं गया।',
      'doctor.firewall_quitadas':
        'WolfCore Dev ने पहले {cantidad} फ़ायरवॉल नियम हटाए थे और उनकी एक प्रति रखी है: ज़रूरत हो तो आप उन्हें फिर से बना सकते हैं।',
      'doctor.firewall_parcial':
        'कुछ नियम हटा दिए गए, पर कुछ नहीं: सूची दिखाए जाने के बाद वे बदल गए, WolfCore Dev के नहीं थे, या Windows ने उन्हें हटाने नहीं दिया। सूची जाँचें।',
      'doctor.firewall_sin_cambios':
        'कोई नियम नहीं बदला गया: वे अब उससे मेल नहीं खाते जो दिखाया गया था, या उन्हें बदला नहीं जा सका।',
      'doctor.firewall_registro_fallido':
        'नियमों की प्रति सुरक्षित रजिस्ट्री कुंजी HKLM\\SOFTWARE\\WolfCoreDev\\Cortafuegos में सहेजी नहीं जा सकी: कुछ भी नहीं बदला गया।',
      'catalogo.paquete_invalido':
        'डाउनलोड किया गया पैकेज सुरक्षित नहीं है (फ़ोल्डर के बाहर के पथ, लिंक या अत्यधिक आकार)।',
      'catalogo.extraccion_fallo': 'डाउनलोड किया गया .7z पैकेज पढ़ा या एक्सट्रैक्ट नहीं किया जा सका।',
      'runtimes.falta_runtime': 'इस प्रोजेक्ट के लिए {nombre} इंस्टॉल नहीं है: उसे सेवाएँ से इंस्टॉल करें।',
      'runtimes.falta_jdk': 'इस प्रोजेक्ट के लिए कोई JDK इंस्टॉल नहीं है: Java को सेवाएँ से इंस्टॉल करें।',
      'runtimes.instalacion_incompleta': '{nombre} का इंस्टॉलेशन अधूरा है: उसे सेवाएँ से फिर से इंस्टॉल करें।',
      'procesos.escucha_publica':
        'प्रोसेस {direccion}:{puerto} ({programa}) पर सुन रही है, जो नेटवर्क के लिए खुला है। उसे रोक दिया गया: वह केवल 127.0.0.1 पर सुन सकती है।',
      'procesos.escucha_publica_livereload':
        'प्रोसेस {direccion}:{puerto} ({programa}) पर सुन रही है, जो नेटवर्क के लिए खुला है। उसे रोक दिया गया: वह केवल 127.0.0.1 पर सुन सकती है। यह Spring DevTools LiveReload है: इसे spring.devtools.livereload.enabled=false से बंद करें।',
      'procesos.escucha_publica_inspector':
        'प्रोसेस {direccion}:{puerto} ({programa}) पर सुन रही है, जो नेटवर्क के लिए खुला है। उसे रोक दिया गया: वह केवल 127.0.0.1 पर सुन सकती है। यह Node इंस्पेक्टर है: --inspect=127.0.0.1 का उपयोग करें।',
    },
  },
  inicio: {
    tiles: {
      hostsSinRegistrar: (n: number) => (n > 0 ? 'डोमेन पंजीकृत नहीं' : ''),
    },
    servicios: { irA: (nombre) => `${nombre} सेवा पर जाएँ` },
    tuneles: { irA: (nombre) => `प्रोजेक्ट ${nombre} पर जाएँ` },
  },
  servicios: {
    estadoConProceso: (estado: string, pid: number) => `${estado} (प्रोसेस ${pid})`,
    sinParaEncenderTodo:
      'कुछ भी लंबित नहीं है: Nginx, PHP और आपके प्रोजेक्ट के डेटाबेस पहले से चालू हैं या इंस्टॉल नहीं हैं। बाकी सेवाएँ उनके अपने “शुरू करें” बटन से चालू करें।',
    franjaExternos: {
      texto: 'आपने अभी तक वेब सर्वर या PHP इंस्टॉल नहीं किया है। बाहरी इंजन अपने-आप पहचाने गए।',
      accion: 'Nginx और PHP इंस्टॉल करें',
    },
    externos: {
      titulo: 'आपके कंप्यूटर पर मिले',
      ayuda: 'इन्हें कोई अन्य प्रोग्राम प्रबंधित करता है; WolfCore Dev केवल इन्हें दिखाता है।',
    },
    borrarDatos: { que: { meilisearch: 'Meilisearch के सभी इंडेक्स' } },
    ftp: {
      redLocalAyuda:
        'बंद होने पर केवल यही कंप्यूटर कनेक्ट कर सकता है (127.0.0.1)। प्रत्येक प्रोजेक्ट अपनी पहुँच प्रोजेक्ट्स में चालू करता है।',
      compartir: {
        enlace: 'फ़ोल्डर या फ़ाइल साझा करें…',
        ayuda:
          'FTP को टनल से साझा नहीं किया जाता: वह एन्क्रिप्टेड नहीं है और टनल केवल HTTP ले जाता है। इंटरनेट पर कुछ प्रकाशित करने के लिए “फ़ोल्डर या फ़ाइल साझा करें” (HTTP, केवल पढ़ने के लिए) का उपयोग करें; FTP लोकल नेटवर्क पर ही रहता है।',
      },
    },
    datosConexion: 'कनेक्शन विवरण',
    grupos: {
      complementos: 'ऐड-ऑन',
    },
    gruposAyuda: {
      complementos: 'आपकी सेवाओं के साथ चलने वाले प्रोग्राम: FTP, Composer और डेटाबेस प्रबंधन टूल।',
    },
  },
  bd: {
    pgvector: {
      ayuda:
        'pgvector की मदद से "वेक्टर" (संख्याओं की सूचियाँ, जो किसी टेक्स्ट या छवि का अर्थ दर्शाती हैं) सहेजे और खोजे जा सकते हैं, जो AI खोज के लिए उपयोगी है। PostgreSQL में इसे हर डेटाबेस में अलग-अलग सक्रिय किया जाता है, क्योंकि हर डेटाबेस के अपने एक्सटेंशन होते हैं।',
      variasBoton: 'कई डेटाबेस में सक्रिय करें',
      variasTitulo: 'कई डेटाबेस में pgvector सक्रिय करें',
      variasTexto: 'इस इंस्टेंस के वे डेटाबेस चुनें जिनमें एक्सटेंशन बनाना है। जिनमें यह पहले से है, वे नहीं बदलेंगे।',
      truncado: 'केवल पहले 200 डेटाबेस दिखाए गए हैं: एक ऑपरेशन में जितने समा सकते हैं, उससे अधिक हैं।',
      variasVacio: 'इस इंस्टेंस में अभी कोई डेटाबेस नहीं है।',
      seleccionarTodas: 'सभी चुनें',
      quitarSeleccion: 'चयन हटाएँ',
      yaLaTiene: 'पहले से सक्रिय',
      datosReales: 'वास्तविक डेटा',
      variasConfirmarTitulo: 'सक्रियण की पुष्टि करें',
      variasConfirmarTexto: (n: number) =>
        `चुने गए डेटाबेस (${n}) में pgvector एक्सटेंशन बनाया जाएगा। कोई डेटा न हटाया जाएगा, न बदला जाएगा।`,
      variasActivar: (n: number) => `चुने गए डेटाबेस में सक्रिय करें (${n})`,
      informeTitulo: 'डेटाबेस के अनुसार परिणाम',
      estados: {
        activada: 'सक्रिय किया गया',
        yaEstaba: 'पहले से सक्रिय था',
        error: 'त्रुटि',
        quitada: 'हटाया गया',
        requiereAviso: 'छुआ नहीं गया: वास्तविक डेटा',
      },
      motivos: {
        dependencias: 'कुछ ऑब्जेक्ट एक्सटेंशन का उपयोग कर रहे हैं',
        sistema: 'यह सिस्टम डेटाबेस है',
        nombreNoValido: 'यह नाम WolfCore Dev के लिए मान्य नहीं है (केवल छोटे अक्षर, संख्याएँ और अंडरस्कोर)',
        sinPgvector: 'pgvector इंस्टॉल नहीं है',
        noExiste: 'डेटाबेस अब मौजूद नहीं है',
        permiso: 'अनुमति नहीं मिली',
        conexion: 'PostgreSQL से कनेक्शन टूट गया',
        enUso: 'डेटाबेस उपयोग में है',
        otro: 'PostgreSQL ने ऑपरेशन अस्वीकार कर दिया',
      },
      realesTexto: (n: number) =>
        `चुने गए डेटाबेस में से ${n} में वास्तविक डेटा है, इसलिए उन्हें नहीं छुआ गया। यदि आप उनमें भी pgvector सक्रिय करना चाहते हैं, तो स्पष्ट रूप से पुष्टि करें। एक्सटेंशन डेटा नहीं हटाता, फिर भी हाल का बैकअप रखना बेहतर है।`,
      realesBoton: 'वास्तविक डेटा वाले डेटाबेस में भी सक्रिय करें',
      cerrar: 'बंद करें',
      plantilla: {
        titulo: 'नए डेटाबेस',
        explicacion:
          'PostgreSQL के टेम्पलेट template1 में एक्सटेंशन बनाता है: बाद में बनने वाले डेटाबेस में यह होगा; मौजूदा डेटाबेस नहीं बदलेंगे।',
        estadoSi: 'सक्रिय: नए डेटाबेस में pgvector होगा',
        noSePudo: 'जाँच नहीं हो सकी',
        estadoNo: 'सक्रिय नहीं: नए डेटाबेस में pgvector नहीं होगा',
        activar: 'नए डेटाबेस में भी सक्रिय करें',
        quitar: 'नए डेटाबेस से हटाएँ',
        confirmarActivarTitulo: 'नए डेटाबेस में pgvector सक्रिय करें',
        confirmarActivarTexto:
          'template1 में एक्सटेंशन बनाया जाएगा। अब से आप जो डेटाबेस बनाएँगे उनमें यह होगा; मौजूदा डेटाबेस नहीं बदलेंगे। आप इसे कभी भी हटा सकते हैं।',
        confirmarQuitarTitulo: 'नए डेटाबेस से pgvector हटाएँ',
        confirmarQuitarTexto:
          'template1 से एक्सटेंशन हटाया जाएगा। नए डेटाबेस में यह नहीं होगा; जो डेटाबेस इसका उपयोग कर रहे हैं वे नहीं बदलेंगे।',
        activadaOk: 'नए डेटाबेस में pgvector सक्रिय किया गया',
        quitadaOk: 'नए डेटाबेस से pgvector हटाया गया',
        yaEstaba: 'कोई बदलाव नहीं: यह पहले से ऐसा ही था',
      },
      errorBases: 'डेटाबेस की स्थिति नहीं पढ़ी जा सकी',
    },
    dialogoConexion: {
      tituloServicio: 'Meilisearch से कनेक्शन',
      notaMeilisearch:
        'प्रोजेक्ट में उपयोग करने के लिए: वेरिएबल (.env) → ब्लॉक जोड़ें → Meilisearch। कुंजी छिपाकर एक पूर्वावलोकन दिखाया जाता है और पुष्टि आवश्यक है। यह कुंजी केवल इसी कंप्यूटर की है।',
    },
  },
  instalar: {
    ngrokCuenta: {
      titulo: 'अपना ngrok खाता जोड़ें',
      intro: 'टनल खोलने के लिए ngrok को आपके खाते के authtoken की आवश्यकता होती है।',
      paso1: 'ngrok डैशबोर्ड में साइन इन करें और अपना authtoken कॉपी करें।',
      abrirPanel: 'ngrok डैशबोर्ड खोलें',
      paso2: 'इसे इस फ़ील्ड में पेस्ट करें।',
      etiqueta: 'ngrok authtoken',
      marcador: 'authtoken यहाँ पेस्ट करें',
      paso3: 'इसे सहेजें: यह इस कंप्यूटर पर एन्क्रिप्ट होकर रखा जाता है।',
      guardar: 'authtoken सहेजें',
      borrar: 'authtoken हटाएँ',
      guardado: (f) => `authtoken सहेजा गया (अंत में ${f})।`,
      sinGuardar: 'अभी कोई authtoken सहेजा नहीं गया है।',
      nota: 'WolfCore Dev इसे ngrok को केवल टनल प्रक्रिया के NGROK_AUTHTOKEN पर्यावरण चर के माध्यम से देता है, और आपके डेटा फ़ोल्डर के भीतर अपनी अलग कॉन्फ़िगरेशन का उपयोग करता है। यह आपके उपयोगकर्ता की ngrok.yml में कभी नहीं लिखता और कमांड लाइन का उपयोग नहीं करता।',
    },
    servicios: {
      ngrok: { nombre: 'ngrok', detalle: 'आपके खाते से सार्वजनिक टनल (ngrok)' },
      meilisearch: {
        nombre: 'Meilisearch',
        detalle: 'Laravel Scout के लिए खोज (github.com/meilisearch)',
      },
    },
  },
  sitios: {
    tipos: {
      rails: 'Rails (लोकल पोर्ट)',
      springboot: 'Spring Boot (लोकल पोर्ट)',
      aspnet: 'ASP.NET Core (लोकल पोर्ट)',
      go: 'Go (लोकल पोर्ट)',
      rust: 'Rust (लोकल पोर्ट)',
      bun: 'Bun (लोकल पोर्ट)',
      deno: 'Deno (लोकल पोर्ट)',
    },
    tiposCortos: {
      rails: 'Rails',
      springboot: 'Spring Boot',
      aspnet: 'ASP.NET',
      go: 'Go',
      rust: 'Rust',
      bun: 'Bun',
      deno: 'Deno',
    },
  },
  tunel: {
    tokenCambiar: 'बदलें',
    tokenGuardadoOk: 'टोकन इस कंप्यूटर पर (एन्क्रिप्टेड) सहेज लिया गया।',
    guardarSinToken: 'टोकन नहीं है: सहेजने के लिए उसे चिपकाएँ।',
    guardarSinCuenta: 'सहेजने के लिए अपना Cloudflare खाता कनेक्ट करें।',
    sinAtar: 'जुड़ा नहीं',
    sinAtarAyuda:
      'यह टनल WolfCore Dev के बंद होने से नहीं जोड़ी जा सकी: ऐप क्रैश हो जाए तो यह खुली रह सकती है। ऐप दोबारा खुलने पर यह अपने आप बंद हो जाएगी।',
    ngrokAyuda:
      'ngrok को सेवाएँ से इंस्टॉल करें (आधिकारिक डाउनलोड, सत्यापित SHA-256 चेकसम के साथ) या इस कंप्यूटर पर पहले से मौजूद ngrok का उपयोग करें। authtoken भी वहीं, «अपना ngrok खाता जोड़ें» में सहेजा जाता है। इसकी वैश्विक कॉन्फ़िगरेशन में कोई बदलाव नहीं किया जाता।',
    sinConfianza:
      'इस प्रोजेक्ट पर भरोसा नहीं किया गया है: इसे प्रकाशित करने के लिए «मैं इस रिपॉज़िटरी पर भरोसा करता हूँ» चुनें।',
  },
  tuneles: {
    compartido: {
      titulo: 'अभी साझा किया जा रहा फ़ोल्डर या फ़ाइल',
      dejar: 'साझा करना बंद करें',
    },
    manuales: 'मैन्युअल टनल: फ़ोल्डर और FTP…',
    manualesAyuda: 'cloudflared और ngrok के साथ चरण-दर-चरण गाइड, FTP और TCP की चेतावनियों समेत।',
    irAProyectos: 'प्रोजेक्ट्स पर जाएँ',
    compartir: {
      enlace: 'फ़ोल्डर या फ़ाइल साझा करें…',
      ayuda: 'साइट की ज़रूरत के बिना कोई फ़ोल्डर या एक अकेली फ़ाइल (केवल पढ़ने के लिए) प्रकाशित करता है।',
    },
  },
  reverb: {
    titulo: 'Reverb',
    modificado:
      'इस प्रोजेक्ट की Reverb प्रोसेस में WolfCore Dev की कमांड नहीं है (अन्य होस्ट, प्रोग्राम या पोर्ट)। उसे चालू करने पर वह मानक प्रोसेस से बदल जाती है, जो केवल 127.0.0.1 पर सुनती है।',
    ayuda: 'Laravel WebSockets, केवल 127.0.0.1 पर।',
    puerto: (p) => 'पोर्ट {p}'.replace('{p}', String(p)),
    interruptor: (dominio) => '{d} के लिए Reverb चालू या बंद करें'.replace('{d}', dominio),
    activarTitulo: 'Reverb चालू करें?',
    activarTexto: (dominio) =>
      '{d} में “php artisan reverb:start” चलेगा, जो किसी खाली पोर्ट पर केवल 127.0.0.1 पर सुनेगा। प्रोजेक्ट का कोड उसके अपने PHP के साथ चलता है।'.replace(
        '{d}',
        dominio,
      ),
    desactivarTitulo: 'Reverb बंद करें?',
    desactivarTexto:
      'प्रोसेस रुक जाती है और प्रोजेक्ट से हटा दी जाती है। .env में REVERB_* वेरिएबल को छुआ नहीं जाता।',
    activar: 'चालू करें',
    desactivar: 'बंद करें',
    proponer: 'REVERB_* वेरिएबल सुझाएँ',
    tituloError: 'Reverb',
    estados: { apagado: 'रुका हुआ', iniciando: 'शुरू हो रहा है', encendido: 'चालू', error: 'विफल' },
  },
  ftpSitio: {
    compartirNota:
      'FTP केवल लोकल नेटवर्क के लिए है: उसे इंटरनेट टनल से साझा नहीं किया जाता क्योंकि वह पासवर्ड और फ़ाइलें बिना एन्क्रिप्शन के भेजता है।',
    compartirIr: 'किसी फ़ोल्डर या फ़ाइल को अस्थायी लिंक से साझा करें',
  },
  ia: {
    plantillas: {
      exportar: 'टेम्पलेट निर्यात करें',
      importar: 'टेम्पलेट आयात करें',
      exportado: (n: number) => `टेम्पलेट कॉपी किए गए (${n}), बिना कुंजियों के।`,
      titulo: 'प्रदाता टेम्पलेट आयात करें',
      pegar: 'निर्यात किया गया टेक्स्ट यहाँ चिपकाएँ',
      revisar: 'जाँचें',
      sinClaves:
        'टेम्पलेट में कुंजियाँ नहीं होतीं: हर प्रदाता अपनी कुंजी माँगेगा। फ़ाइल में कुछ संदिग्ध (कुंजी, असुरक्षित पता) हो तो वह पूरी अस्वीकार हो जाती है।',
      importarN: (n: number) => `${n} आयात करें`,
      importado: (n: number) => `${n} आयात हुए (कुंजी नहीं: हर एक की कुंजी जोड़ें)।`,
    },
    dialogo: {
      avanzado: 'उन्नत',
    },
    pestanas: { etiqueta: 'AI अनुभाग', agentes: 'एजेंट्स', nube: 'क्लाउड', local: 'लोकल मॉडल' },
    guia: {
      titulo: 'त्वरित मार्गदर्शिका: क्लाउड AI',
      queEs:
        'क्लाउड प्रदाता वह कंपनी है जो अपने सर्वरों पर AI मॉडल चलाती है। आप इस कंप्यूटर पर मॉडल इंस्टॉल करने के बजाय अपने खाते से इंटरनेट पर उनका उपयोग करते हैं।',
      apiKey:
        'API कुंजी वह लंबा पासवर्ड है जो प्रदाता आपको देता है। WolfCore Dev उसे इस कंप्यूटर पर एन्क्रिप्ट करके रखता है, कभी कॉन्फ़िगरेशन फ़ाइलों में नहीं लिखता और दोबारा नहीं दिखाता।',
      plantilla: 'यह टेम्पलेट उपयोग करें',
      openrouter:
        'एक खाते और एक कुंजी से अलग-अलग कंपनियों के कई मॉडल; कुछ मुफ़्त हैं। कई मॉडल आज़माने के लिए सुविधाजनक।',
      nvidia:
        'build.nvidia.com का कैटलॉग, OpenAI-संगत इंटरफ़ेस के साथ (https://integrate.api.nvidia.com/v1)। कुंजी उसी वेबसाइट पर माँगी जाती है।',
      omniroute:
        'आपके अपने कंप्यूटर पर चलने वाला गेटवे (npm पैकेज “omniroute”, MIT लाइसेंस), जो एक ही स्थानीय पते से आपके अनुरोधों को कई प्रदाताओं में बाँटता है: http://127.0.0.1:20128/v1।',
      comprobando: 'OmniRoute की जाँच हो रही है…',
      instalado: 'इंस्टॉल है (संस्करण {version})।',
      instaladoSinVersion: 'इंस्टॉल है।',
      noInstalado: 'यह इंस्टॉल नहीं मिला। इंस्टॉल करने के लिए टर्मिनल में यह चलाएँ:',
      enMarcha:
        '127.0.0.1:20128 पर कुछ सुन रहा है। WolfCore Dev यह पक्का नहीं कह सकता कि यह OmniRoute है: यदि है, तो आप इसे प्रदाता के रूप में जोड़ सकते हैं।',
      apagado: 'यह चल नहीं रहा। WolfCore Dev इसे शुरू नहीं करता: इसे स्वयं शुरू करें और “फिर से जाँचें” दबाएँ।',
      comprobar: 'फिर से जाँचें',
      anadir: 'OmniRoute को प्रदाता के रूप में जोड़ें',
      anadido: 'OmniRoute पहले से आपकी प्रदाता सूची में है।',
      anadidoOk:
        'OmniRoute जोड़ा गया। उसकी एक्सेस कुंजी अभी बाकी है: उसे OmniRoute डैशबोर्ड में बनाएँ और प्रदाता संपादित करते समय चिपकाएँ।',
      cuandoTitulo: 'मेरे लिए कौन-सा सही है?',
      cuando1: 'यदि सिर्फ़ कई मॉडल आज़माने हैं: OpenRouter।',
      cuando2: 'यदि आपके पास NVIDIA खाता है या उसके मॉडल चाहिए: NVIDIA।',
      cuando3: 'यदि आप कई प्रदाता या मुफ़्त कोटा इस्तेमाल करते हैं और एक ही पता चाहते हैं: OmniRoute।',
      cuando4: 'यदि कुछ भी आपके कंप्यूटर से बाहर नहीं जाना चाहिए: दूसरे टैब के स्थानीय मॉडल उपयोग करें।',
      documentacion: 'दस्तावेज़ीकरण',
    },
  },
  iaProyecto: {
    hostPrivado:
      'बेस URL आपके स्थानीय नेटवर्क के किसी कंप्यूटर या लिंक-लोकल पते की ओर इशारा करता है: आपकी कुंजी उस कंप्यूटर को भेजी जाएगी। पुष्टि करें कि वह आपका और भरोसेमंद है।',
    pestanas: {
      combos: 'कॉम्बो',
      reglas: 'नियम',
    },
    reglas: {
      modoEditar: 'फ़ाइल संपादित करें',
      editarAyuda:
        'यहाँ आप फ़ाइल का बाकी हिस्सा बदल सकते हैं। WolfCore Dev का ब्लॉक (उसके चिह्नों के बीच) संपादित नहीं हो सकता: वह जैसा है वैसा रहेगा। बदलाव दिखाए जाते हैं और लिखने से पहले तारीख वाली प्रति सहेजी जाती है।',
      abrirEditar: 'संपादन के लिए खोलें',
      estadoExiste: (kb: string) => `मौजूद · ${kb}`,
      estadoNuevo: 'मौजूद नहीं: सहेजने पर बनाई जाएगी',
      estadoBloque: 'WolfCore Dev ब्लॉक के साथ',
      estadoRoto: 'WolfCore Dev के चिह्न टूटे हैं: उन्हें हाथ से ठीक करें',
      guardarCambios: 'बदलाव सहेजें',
      editorEtiqueta: 'फ़ाइल की सामग्री',
      titulo: 'प्रोजेक्ट के लिए AI नियम',
      intro:
        'WolfCore Dev के नियम उस फ़ाइल में लिखता है जिसे AI एजेंट पढ़ते हैं। केवल WolfCore Dev के चिह्नों के बीच का ब्लॉक बदलता है: आपकी अपनी सामग्री को छुआ नहीं जाता और पहले तारीख़ वाली प्रति सहेजी जाती है।',
      proyecto: 'प्रोजेक्ट',
      archivo: 'फ़ाइल',
      modoPoner: 'नियम जोड़ें या अपडेट करें',
      modoQuitar: 'ब्लॉक हटाएँ',
      vistaPrevia: 'पूर्वावलोकन देखें',
      cambios: 'बदलाव',
      acciones: {
        borrar: 'फ़ाइल हटा दी जाएगी: उसमें केवल WolfCore Dev के नियम थे।',
        crear: 'फ़ाइल ब्लॉक के साथ बनाई जाएगी।',
        agregar: 'ब्लॉक अंत में जोड़ा जाएगा।',
        reemplazar: 'मौजूदा ब्लॉक अपडेट किया जाएगा।',
        quitar: 'ब्लॉक हटाया जाएगा।',
        sin_cambios: 'बदलने के लिए कुछ नहीं है।',
      },
      copia: 'लिखने से पहले मौजूदा फ़ाइल की तारीख़ वाली प्रति सहेजी जाती है।',
      escribir: 'प्रोजेक्ट में लिखें',
      quitar: 'प्रोजेक्ट से हटाएँ',
      confirmarEscribir: (archivo: string) => `क्या नियमों को ${archivo} में लिखें?`,
      confirmarQuitar: (archivo: string) => `क्या ${archivo} से WolfCore Dev का ब्लॉक हटाएँ?`,
      hecho: (archivo: string) => `${archivo} अपडेट हो गई।`,
      hechoCopia: 'पिछली फ़ाइल की एक प्रति सहेजी गई।',
      sinProyectos: 'अभी कोई प्रोजेक्ट नहीं है।',
    },
    combos: {
      salud: {
        sinDatos: 'मापा नहीं गया',
        sano: 'ठीक से जवाब देता है',
        lento: 'धीमा',
        falla: 'विफल',
        medir: 'मापें',
        ayuda:
          'मॉडल सूची (आपका कुछ नहीं भेजा जाता) और कॉम्बो परीक्षणों से मापा जाता है; केवल इसी सत्र में मान्य।',
      },
      titulo: 'AI कॉम्बो',
      intro:
        'कॉम्बो एक प्रदाता, एक मॉडल और एक एजेंट को जोड़ता है, मुख्य प्रदाता विफल होने पर बैकअप प्रदाताओं के साथ। इसे एक बार में किसी प्रोजेक्ट की .env में लागू किया जाता है। कुंजियाँ कॉम्बो में सहेजी नहीं जातीं और .env में नहीं लिखी जातीं: वे एन्क्रिप्टेड भंडार में ही रहती हैं।',
      nuevo: 'नया कॉम्बो',
      vacio: 'अभी कोई कॉम्बो नहीं है।',
      sinProveedores: 'पहले क्लाउड टैब में एक प्रदाता जोड़ें।',
      sinModelo: 'प्रदाता का मॉडल',
      sinAgente: 'कोई एजेंट नहीं',
      proveedorBorrado: 'प्रदाता हटा दिया गया',
      respaldosEtiqueta: 'बैकअप',
      editar: 'संपादित करें',
      borrar: 'हटाएँ',
      aplicar: 'प्रोजेक्ट पर लागू करें',
      probar: 'श्रृंखला जाँचें',
      form: {
        estrategias: {
          prioridad: 'प्राथमिकता',
          rapida: 'सबसे तेज़',
          rotacion: 'रोटेशन',
        },
        estrategia: 'रणनीति',
        estrategiaAyuda:
          'प्राथमिकता: दिए गए क्रम में। सबसे तेज़: जिसने सबसे पहले जवाब दिया उससे शुरू (“मापें” और परीक्षणों से मापा जाता है)। रोटेशन: हर बार अलग से शुरू।',
        plazo: 'प्रत्येक प्रदाता की प्रतीक्षा (सेकंड)',
        plazoAyuda: 'यदि कोई प्रदाता अटक जाए और उस समय में जवाब न दे, तो अगले पर जाया जाता है (3 से 60)।',
        tituloNuevo: 'नया कॉम्बो',
        tituloEditar: 'कॉम्बो संपादित करें',
        nombre: 'नाम',
        proveedor: 'प्रदाता',
        modelo: 'मॉडल',
        modeloAyuda: 'खाली: प्रदाता का मॉडल उपयोग होगा।',
        agente: 'एजेंट',
        respaldos: 'बैकअप प्रदाता',
        respaldosAyuda:
          'पिछला कोटा, शेष राशि, समय या त्रुटि के कारण विफल हो तो उन्हें क्रम से आज़माया जाता है। हर प्रदाता के लिए केवल एक प्रयास।',
      },
      borrarTitulo: (nombre: string) => `क्या कॉम्बो «${nombre}» हटाएँ?`,
      borrarTexto: 'केवल कॉम्बो हटता है; प्रदाता और उनकी कुंजियाँ नहीं बदलतीं।',
      aplicarDialogo: {
        quitaClave:
          '.env के मौजूदा AI ब्लॉक में «प्रोजेक्ट में उपयोग करें» से लिखी गई कुंजी है। कॉम्बो लागू करने से वह .env से हट जाती है (वह तारीख़ वाली प्रति में रहती है)।',
        quitarClave: '.env से कुंजी हटाएँ',
        titulo: (nombre: string) => `«${nombre}» लागू करें`,
        proyecto: 'प्रोजेक्ट',
        bloque: '.env में लिखा जाने वाला ब्लॉक',
        existeEnv: '.env पहले से मौजूद है: तारीख़ वाली प्रति सहेजी जाएगी।',
        sinEnv: '.env बनाई जाएगी।',
        conflictos: (claves: string) => `.env में ${claves} पहले से किसी और मान के साथ परिभाषित हैं।`,
        reemplazar: 'इन वेरिएबल को बदलें',
        avisoClave: (proveedor: string) =>
          `यह ब्लॉक ${proveedor} की कुंजी नहीं लिखता। यदि आपके प्रोजेक्ट को उसकी ज़रूरत है, तो क्लाउड टैब में «प्रोजेक्ट में उपयोग करें» का उपयोग करें, जो आपकी पुष्टि माँगता है।`,
        escribir: '.env में लिखें',
        hecho: '.env अपडेट हो गई।',
        hechoCopia: 'पिछली .env की एक प्रति सहेजी गई।',
      },
      prueba: {
        titulo: 'परीक्षण संदेश',
        texto:
          'प्रदाताओं की श्रृंखला से एक बहुत छोटा परीक्षण संदेश भेजा जाएगा और यह आपके खाते के टोकन खर्च करता है। आपके प्रोजेक्ट का कुछ भी नहीं भेजा जाता।',
        enviar: 'भेजें',
        respondio: (nombre: string) => `${nombre} ने उत्तर दिया।`,
        respondioRespaldo: (nombre: string) => `एक बैकअप प्रदाता ने उत्तर दिया: ${nombre}।`,
        fallo: 'किसी प्रदाता ने उत्तर नहीं दिया।',
        intentos: {
          ok: 'उत्तर दिया',
          limite: 'कोटा समाप्त',
          sin_saldo: 'शेष राशि समाप्त',
          plazo: 'समय पर उत्तर नहीं दिया',
          sin_red: 'कनेक्शन नहीं',
          error: 'सर्वर त्रुटि',
          sin_clave: 'कोई कुंजी सहेजी नहीं',
          sin_modelo: 'कोई मॉडल नहीं',
          tope: 'समय सीमा पूरी हो गई',
        },
      },
    },
  },
  iaLocal: {
    progreso: {
      quedan: (t) => `${t} शेष`,
      resumenTiempos: (total, manifiesto, descarga, verificacion, guardado) =>
        `कुल ${total}: मैनिफ़ेस्ट ${manifiesto}, डाउनलोड ${descarga}, सत्यापन ${verificacion}, सहेजना ${guardado}।`,
    },
    compat: {
      capacidades: {
        vision: 'विज़न',
        herramientas: 'टूल',
        razonamiento: 'तर्क',
        codigo: 'कोड',
        embeddings: 'एम्बेडिंग',
        contextoLargo: 'लंबा संदर्भ',
        aviso: 'क्षमताएँ ज्ञात मॉडलों की तालिका से आती हैं; जो मॉडल उसमें नहीं है वह कोई क्षमता नहीं दिखाता।',
      },
      etiquetas: {
        recomendado: 'अनुशंसित',
        liviano: 'हल्का',
        equilibrado: 'संतुलित',
        pesado: 'भारी',
        dificil: 'इस कंप्यूटर पर कठिन',
      },
      sugerenciaVram: 'आपके कंप्यूटर के लिए: लगभग {b}B तक के मॉडल, जो ग्राफ़िक्स कार्ड की मेमोरी में आ जाते हैं।',
      sugerenciaRam: 'आपके कंप्यूटर के लिए: लगभग {b}B तक के मॉडल, जो RAM में चलते हैं।',
      sugerenciaPequena: 'आपके कंप्यूटर के लिए: केवल बहुत छोटे मॉडल (1B से कम)।',
      sugerenciaDesconocida: 'आपके कंप्यूटर का हार्डवेयर पढ़ा नहीं जा सका, इसलिए कोई सुझाव नहीं है।',
      aviso: 'यह केवल मार्गदर्शन है: आप कोई भी मॉडल डाउनलोड कर सकते हैं।',
      comprobando: 'आपके कंप्यूटर की जाँच हो रही है…',
      niveles: {
        recomendado: 'अनुशंसित',
        lento: 'धीमा हो सकता है',
        'no-cabe': 'नहीं आता',
        desconocido: 'कोई डेटा नहीं',
      } as Record<string, string>,
      motivos: {
        'cabe-vram':
          'ग्राफ़िक्स कार्ड की मेमोरी में आराम से आ जाता है (≈{necesario} चाहिए, {disponible} उपलब्ध)।',
        'justo-vram':
          'ग्राफ़िक्स कार्ड में आ जाता है, पर बस किसी तरह (≈{necesario} चाहिए, {disponible} उपलब्ध)।',
        'solo-ram':
          'ग्राफ़िक्स कार्ड में नहीं आता और RAM में चलेगा (≈{necesario} चाहिए, {disponible} उपयोग योग्य): धीमा।',
        'cabe-ram': 'RAM में आराम से आ जाता है (≈{necesario} चाहिए, {disponible} उपयोग योग्य)।',
        'ram-justo':
          'RAM में आ जाता है, पर बस किसी तरह (≈{necesario} चाहिए, {disponible} उपयोग योग्य): धीमा हो सकता है।',
        'cpu-limite':
          'RAM में आराम से आ जाता है (≈{necesario} चाहिए, {disponible} उपयोग योग्य), पर उपयोगी ग्राफ़िक्स कार्ड के बिना CPU इसे धीरे गणना करता है: धीमा हो सकता है।',
        'sin-memoria': '≈{necesario} मेमोरी चाहिए और आपके कंप्यूटर में ≈{disponible} है।',
        'sin-disco': 'डाउनलोड के लिए डिस्क पर पर्याप्त खाली जगह नहीं है ({disponible} बचे हैं)।',
        'tamano-desconocido': 'मॉडल का आकार जाँचा नहीं जा सका (Ollama रजिस्ट्री से कनेक्शन नहीं)।',
        'equipo-desconocido': 'आपके कंप्यूटर की मेमोरी पढ़ी नहीं जा सकी।',
      } as Record<string, string>,
    },
    descargar: {
      coincidencias: 'मेल खाने वाले मॉडल',
      sinCoincidencias: 'कोई ज्ञात मॉडल मेल नहीं खाता: आप ollama.com/library से सटीक नाम लिख सकते हैं।',
      confirmarTexto:
        'आप डाउनलोड को किसी भी समय रद्द कर सकते हैं; जो हिस्सा पहले डाउनलोड हो चुका है, वह हटा दिया जाता है।',
      tamano: (t) => `डाउनलोड का आकार: ${t}।`,
      tamanoDesconocido:
        'आकार की जाँच नहीं हो सकी (Ollama रजिस्ट्री से कनेक्शन नहीं है)। मॉडल आमतौर पर 1 से 40 GB से अधिक के होते हैं।',
      libre: (l) => `मॉडल डिस्क पर खाली जगह: ${l}।`,
      libreDesconocido: 'डिस्क की खाली जगह नापी नहीं जा सकी।',
      sinEspacio: (t, l) =>
        `पर्याप्त जगह नहीं है: मॉडल ${t} लेता है और केवल ${l} खाली है। कुछ जगह खाली करें या छोटा मॉडल चुनें।`,
    },
  },
  proyectos: {
    github: {
      comprobando: 'GitHub से कनेक्शन जाँचा जा रहा है…',
    },
    asistente: { ruby: 'Ruby', maven: 'Maven', gradle: 'Gradle' },
    tarjeta: { verEnBases: 'डेटाबेस में देखें' },
  },
  panel: {
    insignias: { memoriaAlta: 'अधिक मेमोरी' },
    discos: {
      salud: 'डिस्क की सेहत',
      titulo: 'डिस्क स्थान',
      leyendo: 'डिस्क पढ़ी जा रही हैं…',
      sistema: 'सिस्टम',
      datos: 'WolfCore डेटा',
      ambos: 'सिस्टम और WolfCore डेटा',
      libre: (unidad, libre, pct) => `${unidad} ${libre} खाली (${pct} %)`,
      poco: 'खाली जगह कम है',
      casiLleno: 'जगह लगभग खत्म',
      liberar: 'जगह खाली करें',
      versiones: 'अनुपयोगी संस्करण साफ़ करें',
      temporales: 'WolfCore की अस्थायी फ़ाइलें और कैश साफ़ करें',
      ocupaMas: 'देखें कि सबसे अधिक जगह क्या लेता है',
    },
    alertas: {
      externo: (servicio: string, programa: string) =>
        `${servicio} पहले से WolfCore Dev के बाहर चल रहा है (${programa})। आप इसे जैसा है वैसा उपयोग कर सकते हैं, या बंद कर दें ताकि WolfCore Dev इसे संभाले।`,
      grupo: (n) => `मिली समस्याएँ (${n})`,
      verTodos: (n) => `सभी ${n} दिखाएँ`,
      verMenos: 'कम दिखाएँ',
      masAcciones: 'अधिक क्रियाएँ',
    },
    procesos: { resto: 'अन्य सेवाएँ' },
  },
  captura: {
    realce: {
      titulo: 'टेक्स्ट हाइलाइट',
      ninguno: 'कोई नहीं',
      contorno: 'आउटलाइन',
      sombra: 'छाया',
    },
    barra: 'ड्रॉइंग टूल',
    herramientas: {
      recuadro: 'बॉक्स',
      flecha: 'तीर',
      linea: 'रेखा',
      resaltador: 'हाइलाइटर',
      texto: 'पाठ',
      pixelar: 'पिक्सेलेट',
      pixelarAyuda: 'पिक्सेलेट (संवेदनशील डेटा के लिए सुरक्षित नहीं: छिपाएँ का उपयोग करें)',
      ocultar: 'छिपाएँ',
      ocultarAyuda: 'ठोस रंग से छिपाएँ (संवेदनशील डेटा के लिए अनुशंसित)',
    },
    deshacer: 'पूर्ववत करें',
    rehacer: 'फिर से करें',
    copiar: 'कॉपी करें',
    copiarAyuda:
      'क्लिपबोर्ड पर कॉपी करें। Windows क्लिपबोर्ड उसे अपने इतिहास में रख सकता है या अन्य डिवाइस से सिंक कर सकता है।',
    guardar: 'सहेजें…',
    alConversor: 'इमेज कन्वर्टर को भेजें',
    cerrar: 'रद्द करें (Esc)',
    nuevaSeleccion: 'नया चयन',
    color: 'रंग',
    grosor: 'मोटाई',
    formato: 'फ़ॉर्मेट',
    cargando: 'कैप्चर तैयार हो रहा है…',
    guiaRegion: 'क्षेत्र चुनने के लिए खींचें। Esc रद्द करता है।',
    guiaVentana: 'वह विंडो चुनें जिसे आप कैप्चर करना चाहते हैं। Esc रद्द करता है।',
    sinVentanas: 'कैप्चर की जा सकने वाली कोई विंडो नहीं है।',
    textoPlaceholder: 'लिखें और Enter दबाएँ',
    copiada: 'क्लिपबोर्ड पर कॉपी किया गया',
    guardada: (archivo) => `${archivo} में सहेजा गया`,
    errorCargar: 'कैप्चर खोला नहीं जा सका।',
    errorCopiar: 'छवि कॉपी नहीं की जा सकी।',
    errorGuardar: 'छवि सहेजी नहीं जा सकी।',
    errorConversor: 'छवि कन्वर्टर को नहीं भेजी जा सकी।',
    errorVentana: 'वह विंडो कैप्चर नहीं की जा सकी।',
    dimensiones: (ancho, alto) => `${ancho}×${alto} px`,
    panel: {
      ayuda:
        'सब कुछ इसी कंप्यूटर पर होता है: कैप्चर किसी सेवा पर अपलोड नहीं होता और आपके सहेजने तक डिस्क पर सहेजा नहीं जाता। WolfCore Dev की विंडो कुछ क्षण के लिए छिप जाती हैं ताकि वे छवि में न आएँ।',
      region: 'क्षेत्र',
      regionAyuda: 'क्षेत्र चुनने के लिए स्क्रीन पर खींचें।',
      ventana: 'विंडो',
      ventanaAyuda: 'खुली विंडो में से कोई एक चुनें।',
      pantalla: 'पूरी स्क्रीन',
      pantallaAyuda: 'वह स्क्रीन जहाँ कर्सर है।',
      atajoActivo: (atajo) => `ग्लोबल शॉर्टकट चालू है: ${atajo} (क्षेत्र)।`,
      atajoInactivo: 'कोई ग्लोबल शॉर्टकट नहीं है। इसे सेटिंग्स में चालू करें।',
      noDisponible: 'इस कंप्यूटर पर स्क्रीन कैप्चर उपलब्ध नहीं है।',
      permisoDenegado: 'स्क्रीन रिकॉर्डिंग की अनुमति नहीं है। इसे सिस्टम सेटिंग्स में WolfCore Dev के लिए चालू करें।',
      ocupada: 'एक कैप्चर पहले से चल रहा है।',
    },
    ajustes: {
      titulo: 'स्क्रीन कैप्चर',
      descripcion:
        'क्षेत्र, विंडो या पूरी स्क्रीन, एक त्वरित एडिटर के साथ। यह 100% लोकल है: जब तक आप तय न करें, कुछ भी अपलोड या सहेजा नहीं जाता।',
      activar: 'ग्लोबल शॉर्टकट',
      activarAyuda:
        'डिफ़ॉल्ट रूप से बंद। चालू करने पर वह तभी पंजीकृत होता है जब उसे कोई अन्य प्रोग्राम इस्तेमाल न करता हो, और WolfCore Dev बंद होने पर वह मुक्त हो जाता है।',
      atajo: 'संयोजन',
      grabar: 'बदलें',
      grabando: 'संयोजन दबाएँ…',
      grabandoAyuda:
        'Ctrl या Super के साथ कोई अन्य मॉडिफ़ायर (जैसे Ctrl+Alt+Shift) और कोई अक्षर, अंक या F कुंजी इस्तेमाल करें। Ctrl+C जैसे आम शॉर्टकट से बचें।',
      formato: 'सहेजते समय फ़ॉर्मेट',
      activado: (atajo) => `शॉर्टकट ${atajo} चालू किया गया।`,
      desactivado: 'शॉर्टकट बंद किया गया।',
      ocupado: (atajo) =>
        `शॉर्टकट ${atajo} किसी अन्य प्रोग्राम द्वारा पहले से इस्तेमाल किया जा रहा है और कुछ भी नहीं बदला गया। कोई दूसरा संयोजन आज़माएँ।`,
      ocupadoInicio:
        'सहेजा गया शॉर्टकट किसी अन्य प्रोग्राम द्वारा पहले से इस्तेमाल किया जा रहा है और पंजीकृत नहीं हुआ। कोई दूसरा संयोजन चुनें।',
      sinPermiso: 'macOS पर स्क्रीन रिकॉर्डिंग की अनुमति आवश्यक है; पहली बार कैप्चर करते समय आपसे पूछा जाएगा।',
      formatoGuardado: 'फ़ॉर्मेट सहेजा गया।',
    },
  },
  ajustes: {
    telegram: {
      vinculoTitulo: 'जुड़ी हुई चैट',
      vinculoAyuda:
        'केवल एक निजी चैट बॉट का उपयोग कर सकती है। अपने Telegram खाते से बॉट को /start भेजें: वह यहाँ स्वीकृति के लिए दिखेगी। जब तक आप किसी को स्वीकृत नहीं करते, बॉट कुछ नहीं करता।',
      esperando: 'किसी के बॉट को /start भेजने की प्रतीक्षा है…',
      pendientesTitulo: 'जिन चैट ने /start भेजा',
      sinUsuario: '@यूज़रनेम नहीं',
      aprobar: 'स्वीकृत करें',
      descartar: 'हटाएँ',
      aprobarTitulo: 'इस चैट को जोड़ें?',
      aprobarTexto:
        '{nombre} ({usuario}, id {id}) आपकी सेवाओं की स्थिति देख सकेगा, उन्हें चालू-बंद कर सकेगा (पुष्टि के साथ) और Zen-Pas से प्रश्न पूछ सकेगा। केवल तभी स्वीकृत करें जब यह आप हों।',
      aprobarConfirmar: 'हाँ, यह मेरी चैट है',
      vinculado: '{nombre} ({usuario}, id {id}) से जुड़ा है।',
      desvincular: 'अलग करें',
      desvincularTitulo: 'इस चैट को अलग करें?',
      desvincularTexto: 'बॉट इसे उत्तर देना और सूचनाएँ भेजना बंद कर देगा। बाद में आप दूसरी चैट जोड़ सकते हैं।',
      desvincularConfirmar: 'अलग करें',
      avisosTitulo: 'Telegram को भेजी जाने वाली सूचनाएँ',
      avisosAyuda:
        'घंटी जैसी ही सूचनाएँ, केवल जिन्हें आप चुनें। एक ही प्रकार की प्रति मिनट अधिकतम एक और प्रति घंटे 20; पाठ में कभी पथ या कुंजियाँ नहीं होतीं।',
      ordenesTitulo: 'चैट कमांड',
      ordenesTexto:
        '/estado सेवाएँ दिखाता है। /encender <सेवा> और /apagar <सेवा> हाँ/नहीं बटनों से पुष्टि माँगते हैं (60 सेकंड में समाप्त और केवल एक बार मान्य)। /ayuda कमांड सूचीबद्ध करता है। व्यवस्थापक, मिटाना, इंस्टॉल, सार्वजनिक टनल या मनमाने कमांड कुछ नहीं हैं।',
      iaTitulo: 'Zen-Pas से प्रश्न',
      iaAyuda: 'चैट में लिखे गए सामान्य पाठ का उत्तर Zen-Pas देता है, उन्हीं नियमों और गोपनीयता सुरक्षा के साथ।',
      iaModelo: 'उत्तर देने का मॉडल',
      iaLocal: 'स्थानीय मॉडल (Ollama)',
      iaNube:
        'यह मॉडल क्लाउड पर चलता है: आपके प्रश्नों का पाठ आपके कंप्यूटर से बाहर जाएगा। बॉट पहली बार बताएगा और आपके “हाँ” की प्रतीक्षा करेगा।',
      iaNubeAceptada: 'आप इस मॉडल के लिए यह सूचना पहले ही स्वीकार कर चुके हैं।',
      ignorados: 'अन्य चैट से अनदेखे संदेश: {n}',
      registroTitulo: 'स्थानीय लॉग',
      registroAyuda:
        'जुड़ी चैट से प्राप्त और भेजा गया, टोकन या कुंजियों के बिना। केवल इसी कंप्यूटर पर सहेजा जाता है।',
      registroVacio: 'अभी कोई गतिविधि नहीं।',
      registroBorrar: 'लॉग मिटाएँ',
      sentidoRecibido: 'प्राप्त',
      sentidoEnviado: 'भेजा',
      sentidoSistema: 'सिस्टम',
      indicadorSin: 'Telegram: सेट नहीं है। सेट करने के लिए क्लिक करें।',
      indicadorConectado: 'Telegram: जुड़ा हुआ। सेटिंग खोलने के लिए क्लिक करें।',
      indicadorDesconectado: 'Telegram: डिस्कनेक्ट। सेटिंग खोलने के लिए क्लिक करें।',
      indicadorError: 'Telegram: त्रुटि। क्या हुआ देखने के लिए क्लिक करें।',
      errorGuardar: 'Telegram परिवर्तन सहेजा नहीं जा सका',
      titulo: 'Telegram',
      descripcion:
        'WolfCore Dev की सूचनाएँ अपने फ़ोन पर पाएँ और निजी चैट से अपनी सेवाओं को नियंत्रित करें। कोई पोर्ट नहीं खुलता: ऐप केवल Telegram से जुड़ता है।',
      estadoConectado: 'जुड़ा हुआ',
      estadoDesconectado: 'डिस्कनेक्ट',
      estadoError: 'त्रुटि',
      estadoSinConfigurar: 'सेट नहीं है',
      pasosTitulo: 'अपना बॉट कैसे बनाएँ (केवल एक बार)',
      paso1: '1. Telegram में @BotFather खोजें (उस पर नीला सत्यापन चिह्न होता है) और उसे /newbot भेजें।',
      paso2: '2. बॉट का नाम चुनें, फिर “bot” पर समाप्त होने वाला यूज़रनेम चुनें, जैसे my_wolfcore_bot।',
      paso3:
        '3. @BotFather एक टोकन देगा, जैसे 123456789:AAH… की एक पंक्ति। उसे कॉपी करें। जिसके पास यह टोकन है वही बॉट को नियंत्रित करता है: इसे साझा न करें।',
      paso4:
        '4. इसे नीचे चिपकाएँ और “सहेजें और जाँचें” दबाएँ। यह इस कंप्यूटर पर एन्क्रिप्ट होकर सहेजा जाता है और दोबारा नहीं दिखता।',
      tokenEtiqueta: 'बॉट टोकन',
      tokenPlaceholder: '123456789:AAH…',
      tokenFormato: 'यह Telegram टोकन जैसा नहीं दिखता: अंक, कोलन और अक्षर, बिना रिक्त स्थान के।',
      guardarProbar: 'सहेजें और जाँचें',
      cambiar: 'बदलें',
      probar: 'जाँचें',
      quitar: 'टोकन हटाएँ',
      cancelar: 'रद्द करें',
      tokenGuardado: 'टोकन सहेजा गया (एन्क्रिप्टेड)',
      botEs: 'आपका बॉट @{usuario} है।',
      abrirBot: 'Telegram में t.me/{usuario} खोलें और /start भेजें।',
      probarOk: 'Telegram ने उत्तर दिया: बॉट @{usuario} काम कर रहा है।',
      quitarTitulo: 'Telegram टोकन हटाएँ?',
      quitarTexto:
        'एन्क्रिप्टेड टोकन मिट जाएगा, चैट अलग हो जाएगी और बॉट काम करना बंद कर देगा। दोबारा उपयोग के लिए टोकन फिर से चिपकाना होगा।',
      quitarConfirmar: 'टोकन हटाएँ',
      activo: 'Telegram चालू',
      activoAyuda: 'बंद होने पर WolfCore Dev Telegram से नहीं जुड़ता।',
    },
    herramientas: {
      pathAbrirVariables: 'पर्यावरण चर खोलें',
    },
    indiceAria: 'सेटिंग्स के अनुभाग',
    avisos: {
      tipos: {
        'salud-disco': 'डिस्क की सेहत की सूचनाएँ',
      },
    },
  },
  avisos: {
    hacerRespaldo: 'अभी बैकअप लें',
  },
  herramientas: {
    descomprimir: {
      estados: {
        enlace: 'नहीं बनेगा (लिंक)',
        especial: 'नहीं बनेगा (विशेष)',
        cifrada: 'पासवर्ड वाला',
        metodo: 'विधि समर्थित नहीं',
        ruta: 'खतरनाक पथ',
        duplicada: 'दोहराया नाम',
      },
      bloqueos: {
        ruta: 'आर्काइव में खतरनाक पथ हैं (निरपेक्ष, “..” वाले, नेटवर्क, Windows के आरक्षित नाम या “:” स्ट्रीम)। यह छेड़छाड़ किया हुआ है: कुछ नहीं निकाला जाएगा।',
        duplicada:
          'दोहराए गए नाम हैं (अक्षर-भेद के बिना): निकालते समय फ़ाइलें अधिलेखित करने की चाल। कुछ नहीं निकाला जाएगा।',
        cifrada: 'इसमें पासवर्ड-सुरक्षित फ़ाइलें हैं, जिन्हें यह उपकरण नहीं खोल सकता।',
        metodo: 'यह ऐसी संपीड़न विधि का उपयोग करता है जिसे यह उपकरण समर्थित नहीं करता।',
        entradas: 'इसमें निर्धारित सीमा (उन्नत) से अधिक प्रविष्टियाँ हैं।',
        bytes: 'निकालने पर यह निर्धारित सीमा (उन्नत) से अधिक भारी होगा।',
        proporcion: 'निकाले हुए/संपीड़ित का अनुपात संदिग्ध है: यह संपीड़न बम जैसा लगता है।',
      },
      ayuda:
        'कोई ZIP चुनें या यहाँ छोड़ें। निकालने से पहले आकार के साथ पूरी सामग्री दिखती है। गंतव्य फ़ोल्डर के बाहर कुछ नहीं लिखा जाता और आपकी पुष्टि के बिना कुछ भी अधिलेखित नहीं होता।',
      zona: 'ZIP फ़ाइल यहाँ छोड़ें',
      elegir: 'फ़ाइल चुनें…',
      cambiar: 'बदलें…',
      destino: 'गंतव्य',
      destinoNueva: 'फ़ाइल के पास नया फ़ोल्डर: {nombre}',
      elegirCarpeta: 'दूसरा फ़ोल्डर चुनें…',
      usarNueva: 'नया फ़ोल्डर उपयोग करें',
      contenido: 'सामग्री',
      resumen: '{archivos} फ़ाइलें और {carpetas} फ़ोल्डर',
      omitidos: 'जो प्रतीकात्मक लिंक या विशेष फ़ाइलें नहीं बनाई जाएँगी: {n}।',
      colNombre: 'नाम',
      colTam: 'आकार',
      mas: 'और {n} नहीं दिखाए गए।',
      pisaTitulo: '{n} फ़ाइलें अधिलेखित होंगी',
      pisaTexto: 'ये फ़ाइलें गंतव्य फ़ोल्डर में पहले से हैं और ZIP में उसी नाम की अन्य फ़ाइलें हैं।',
      pisaConfirmar: 'हाँ, उन {n} फ़ाइलों को अधिलेखित करें',
      avanzado: 'उन्नत: सुरक्षा सीमाएँ',
      limitesAyuda:
        'ये संपीड़न “बम” से बचाते हैं: छोटी फ़ाइल जो खुलने पर गीगाबाइट घेर ले। मान तभी बढ़ाएँ जब आप फ़ाइल पर भरोसा करें।',
      limiteMb: 'अधिकतम कुल आकार (MB)',
      limiteEntradas: 'अधिकतम प्रविष्टियाँ',
      limiteProporcion: 'अधिकतम अनुपात (निकाला हुआ / संपीड़ित)',
      extraer: 'निकालें',
      extrayendo: 'निकाल रहे हैं…',
      cancelar: 'रद्द करें',
      progreso: '{total} में से {hechos} फ़ाइलें · {bytes}',
      listo: '{ruta} में निकाला गया: {archivos} फ़ाइलें ({bytes})।',
      cancelado: 'रद्द किया गया। जो निकल चुका था वह {ruta} में है ({archivos} फ़ाइलें, {bytes})।',
      formatos:
        'अभी केवल ZIP फ़ाइलें खुलती हैं। 7z, RAR और tar.gz के लिए 7-Zip चाहिए होगा, जिसे यह संस्करण अभी उपयोग नहीं करता।',
      contrasena:
        'पासवर्ड वाले ZIP यहाँ नहीं खुलते: हमारी लाइब्रेरी डिक्रिप्ट नहीं करती। जिस प्रोग्राम ने बनाया उसी से पासवर्ड हटाएँ।',
    },
    registroPasos: {
      titulo: 'क्या चलाया गया',
      ok: 'सफल',
      fallo: 'विफल',
      noEjecutado: 'चलाया नहीं गया',
      desconocido: 'अज्ञात',
    },
    promptTerminal: {
      intro:
        '“प्रॉम्प्ट” वह पंक्ति है जहाँ आप कमांड लिखते हैं। Oh My Posh, Oh My Zsh या Oh My Bash के साथ वह रंगों, आइकनों और Git की जानकारी के साथ दिखता है। अपना सिस्टम चुनें और चरणों का पालन करें: कमांड आधिकारिक हैं और आप उन्हें अपने टर्मिनल में पेस्ट करते हैं; यह गाइड अपने आप कुछ नहीं चलाती।',
      sistema: 'आपका सिस्टम',
      esteEquipo: 'यह कंप्यूटर',
      notaWsl:
        'यदि आप WSL का उपयोग करते हैं, तो “Linux” चुनें और अपने डिस्ट्रीब्यूशन (जैसे Ubuntu) के अंदर चरणों का पालन करें।',
      shell: 'आपका शेल',
      shellAyuda:
        'पता नहीं कौन सा है? अपने टर्मिनल में “echo $SHELL” चलाएँ: उत्तर zsh या bash पर समाप्त होता है।',
      hacerloAqui: 'WolfCore Dev से करें',
      hacerloMano: 'कमांड के साथ चरण-दर-चरण',
      requisitosTitulo: '1. आवश्यकताएँ जाँचें',
      reqWin: 'winget चाहिए, जो अद्यतन Windows 10 और 11 के साथ आता है। जाँचने के लिए चलाएँ:',
      reqMac: 'Zsh और Git चाहिए। macOS में ये पहले से हैं (Git, Xcode कमांड लाइन टूल्स के साथ आता है)। जाँचें:',
      reqZshLinux:
        'Zsh, Git, curl और unzip चाहिए। अपने डिस्ट्रीब्यूशन की पंक्ति से इन्हें इंस्टॉल करें (apt: Debian और Ubuntu; dnf: Fedora):',
      reqBash:
        'Bash 4 या नया, Git, curl और unzip चाहिए। संस्करण जाँचें और कुछ कम हो तो अपने डिस्ट्रीब्यूशन की पंक्ति से इंस्टॉल करें (apt: Debian और Ubuntu; dnf: Fedora):',
      instalarTitulo: '2. इंस्टॉल करें',
      instWin: 'Windows के आधिकारिक इंस्टॉलर winget से Oh My Posh इंस्टॉल करें:',
      instZsh:
        'Oh My Zsh का आधिकारिक इंस्टॉलर चलाएँ। यह प्रोजेक्ट की एक स्क्रिप्ट डाउनलोड करके चलाता है और आपकी मौजूदा .zshrc की प्रति रखता है। पहले देखना चाहें तो उसे आधिकारिक पेज पर पढ़ें।',
      instBash:
        'Oh My Bash का आधिकारिक इंस्टॉलर चलाएँ। यह प्रोजेक्ट की एक स्क्रिप्ट डाउनलोड करके चलाता है और आपकी मौजूदा .bashrc की प्रति रखता है। पहले देखना चाहें तो उसे आधिकारिक पेज पर पढ़ें।',
      fuenteTitulo: '3. Nerd Font इंस्टॉल करें',
      fuenteTexto:
        'प्रॉम्प्ट के आइकनों के लिए Nerd Font चाहिए, जैसे Meslo। इसके बिना आइकनों की जगह डिब्बे दिखेंगे। इंस्टॉल करने के बाद उसे अपने टर्मिनल की सेटिंग में चुनें।',
      fuenteWin: 'Windows पर, Oh My Posh इंस्टॉल होने के बाद (प्रशासक अधिकार नहीं चाहिए):',
      fuenteMac: 'macOS पर, Homebrew से:',
      fuenteLinux:
        'Linux पर, Nerd Fonts प्रोजेक्ट से Meslo डाउनलोड करें, उसे केवल अपने उपयोगकर्ता के लिए इंस्टॉल करें और फ़ॉन्ट कैश ताज़ा करें:',
      activarTitulo: '4. चालू करें और थीम चुनें',
      actWin: 'अपनी PowerShell प्रोफ़ाइल खोलें, अंत में यह पंक्ति जोड़ें, सहेजें और नया टर्मिनल खोलें:',
      actZsh:
        '“~/.zshrc” खोलें, ZSH_THEME वाली पंक्ति को अपनी पसंद की थीम से बदलें (थीम आधिकारिक पेज पर हैं) और नया टर्मिनल खोलें:',
      actBash:
        '“~/.bashrc” खोलें, OSH_THEME वाली पंक्ति को अपनी पसंद की थीम से बदलें (थीम आधिकारिक पेज पर हैं) और नया टर्मिनल खोलें:',
      volverTitulo: '5. वापस कैसे जाएँ',
      volWin:
        'अपनी प्रोफ़ाइल से oh-my-posh वाली पंक्ति हटाएँ (या ऊपर के पैनल में “ब्लॉक हटाएँ” उपयोग करें) और चाहें तो इसे अनइंस्टॉल करें:',
      volZsh: 'यह कमांड Oh My Zsh हटाती है और आपकी पिछली .zshrc बहाल करती है। इसके बाद नया टर्मिनल खोलें:',
      volBash:
        'यह कमांड Oh My Bash हटाती है और आपकी पिछली .bashrc बहाल करती है। इसके बाद नया टर्मिनल खोलें:',
      volShell: 'यदि इंस्टॉलर ने आपका शेल Zsh कर दिया और आप Bash वापस चाहते हैं:',
      oficial: 'आधिकारिक वेबसाइटें',
      aviso:
        'कमांड आपके टर्मिनल में चलती हैं, WolfCore Dev में नहीं। पेस्ट करने से पहले उन्हें पढ़ लें: कुछ आधिकारिक प्रोजेक्ट की स्क्रिप्ट डाउनलोड करके चलाती हैं।',
    },
    contrasenas: {
      auditar: {
        titulo: 'कमज़ोर पासवर्ड',
        avanzado: 'उन्नत',
        avanzadoAyuda: 'यदि तालिका “email” और “password” कॉलम वाली “users” नहीं है, तो उसे यहाँ बदलें।',
      },
    },
    fuentesNerd: {
      titulo: 'Nerd Font चुनें',
      ayuda:
        'इसे Nerd Fonts के आधिकारिक रिलीज़ से डाउनलोड किया जाता है, इसका SHA-256 फ़िंगरप्रिंट जाँचा जाता है और यह केवल आपके उपयोगकर्ता के लिए इंस्टॉल होता है (एडमिनिस्ट्रेटर नहीं चाहिए)। फिर इसे अपने टर्मिनल या एडिटर की सेटिंग में चुनें।',
      peso: 'डाउनलोड का आकार फ़ॉन्ट के अनुसार 16 से 134 MB के बीच है।',
      vistaPrevia: 'पूर्वावलोकन',
      sinVistaPrevia:
        'असली पूर्वावलोकन इंस्टॉल के बाद दिखता है; तब तक सिस्टम के मोनोस्पेस फ़ॉन्ट में दिखाया जाता है।',
      instalada: 'इंस्टॉल है',
      delSistema: 'सिस्टम में इंस्टॉल है',
      noInstalada: 'इंस्टॉल नहीं है',
      instalar: 'इंस्टॉल करें',
      instalando: 'डाउनलोड और इंस्टॉल हो रहा है…',
      quitar: 'हटाएँ',
      quitarTitulo: (nombre: string) => `${nombre} हटाएँ?`,
      quitarTexto:
        'केवल आपके उपयोगकर्ता की प्रति हटती है (उसका रजिस्ट्री मान और आपका फ़ॉन्ट फ़ोल्डर)। सिस्टम की किसी चीज़ को नहीं छुआ जाता। अगर कोई टर्मिनल इसका उपयोग कर रहा है, तो बदलाव उसे दोबारा शुरू करने पर दिखेगा।',
      instaladaOk: (nombre: string) => `${nombre} इंस्टॉल हो गया। अपने टर्मिनल की सेटिंग में इसे चुनें।`,
      quitadaOk: (nombre: string) => `${nombre} हटा दिया गया।`,
      soloUsuario: 'सिस्टम में इंस्टॉल फ़ॉन्ट यहाँ से नहीं हटाए जा सकते।',
    },
    wsl: {
      rebHora: 'पुनः प्रारंभ का अनुमानित समय:',
      dlgComando: 'चलाया जाने वाला कमांड:',
      comprobar: 'फिर से जाँचें',
      rebTitulo: 'पुनः प्रारंभ करना ज़रूरी है',
      rebTexto:
        'WSL चालू करना पूरा करने के लिए Windows को पुनः प्रारंभ करना होगा। पहले अपना काम सहेजें। WolfCore Dev अपने आप कुछ भी पुनः प्रारंभ नहीं करता।',
      rebMasTarde: 'बाद में पुनः प्रारंभ करें',
      rebAhora: 'अभी पुनः प्रारंभ करें…',
      rebRecordatorio: 'ठीक है: जब संभव हो पुनः प्रारंभ करें। तब तक WSL काम नहीं करेगा।',
      rebDlgTitulo: 'कंप्यूटर पुनः प्रारंभ करें',
      rebDlgTexto:
        'कंप्यूटर 60 सेकंड में पुनः प्रारंभ होगा और Windows बदलाव सहेजे बिना ऐप्स बंद कर देगा। अभी अपना काम सहेजें और बंद करें। तब तक आप इसे यहीं से रद्द कर सकते हैं।',
      rebDlgBoton: '60 सेकंड में पुनः प्रारंभ करें',
      rebProgramado: '60 सेकंड में पुनः प्रारंभ शेड्यूल किया गया।',
      rebCancelar: 'पुनः प्रारंभ रद्द करें',
      rebCancelado: 'पुनः प्रारंभ रद्द किया गया।',
      listoTitulo: 'WSL तैयार है',
      listoTexto: 'WSL स्थापित है और काम कर रहा है। आप किसी वितरण के भीतर टर्मिनल खोल सकते हैं।',
      listoSinDistro:
        'WSL काम करता है, लेकिन कोई वितरण नहीं है। चरण 2 में एक चुनें और “WSL स्थापित करें…” दबाएँ।',
      listoPrimera:
        'यदि आपने अभी कोई वितरण स्थापित किया है और वह सूची में नहीं दिखता, तो उसे एक बार प्रारंभ मेनू से खोलें (जैसे “Ubuntu”) और उपयोगकर्ता नाम व पासवर्ड के साथ सेटअप पूरा करें।',
      paso2Intro:
        'चुनें कि क्या स्थापित करना है। आपकी पुष्टि के बाद ही WolfCore Dev प्रशासक अनुमतियों के साथ “wsl.exe --install” चलाता है। आप Windows से सुविधाएँ खुद भी चालू कर सकते हैं।',
      queInstalar: 'क्या स्थापित करें',
      soloMotor: 'केवल WSL, बिना वितरण के (बाद में चुनूँगा)',
      abrirCaracteristicas: 'Windows सुविधाएँ खोलें',
      caracteristicasAyuda:
        'वहाँ आप “वर्चुअल मशीन प्लेटफ़ॉर्म” और “Linux के लिए Windows सबसिस्टम” चुन सकते हैं; फिर Windows पुनः प्रारंभ करने को कहेगा।',
      instalar: 'WSL स्थापित करें…',
      dlgTitulo: 'WSL स्थापित करें',
      dlgInstalara: 'स्थापित होगा:',
      dlgEfecto:
        'WSL को चाहिए वाली Windows सुविधाएँ चालू होंगी और आपकी चुनी हुई चीज़ डाउनलोड होगी। इसमें कई मिनट लग सकते हैं और इंटरनेट कनेक्शन चाहिए।',
      dlgUac:
        'Windows प्रशासक अनुमतियाँ (UAC) माँगेगा। उनसे केवल Windows के System32 फ़ोल्डर का wsl.exe, “--install” तर्क के साथ चलता है।',
      dlgReinicio:
        'पूरा होने पर संभवतः पुनः प्रारंभ करना पड़ेगा। WolfCore Dev कंप्यूटर को कभी अपने आप पुनः प्रारंभ नहीं करता: कब करना है, यह आप तय करते हैं।',
      dlgEntiendo: 'मैं समझता/समझती हूँ कि प्रशासक अनुमतियाँ माँगी जाएँगी और पुनः प्रारंभ करना पड़ सकता है',
      dlgBoton: 'प्रशासक अनुमतियों के साथ स्थापित करें',
      resInstalado: 'स्थापना पूरी हुई। यदि Windows को ज़रूरत हो, तो WSL पूरा करने के लिए पुनः प्रारंभ करें।',
      resCancelado: 'प्रशासक अनुमति रद्द की गई: कुछ भी स्थापित नहीं हुआ।',
      resTiempo: 'प्रतीक्षा का समय समाप्त हो गया। पता नहीं कितना हुआ; “फिर से जाँचें” दबाएँ।',
      resFallo: 'स्थापना ठीक से पूरी नहीं हुई। नीचे का लॉग देखें।',
      etapaNoInstalado: 'WSL अभी स्थापित नहीं है',
      etapaVirtualizacionApagada: 'वर्चुअलाइज़ेशन चालू करना बाकी है',
      etapaReinicioPendiente: 'कंप्यूटर को पुनः प्रारंभ करना बाकी है',
      etapaSinDistribucion: 'WSL स्थापित है, लेकिन कोई वितरण नहीं है',
      etapaListo: 'WSL तैयार है',
      paso1: '1. आवश्यकताएँ जाँचें',
      paso2: '2. WSL स्थापित करें',
      paso3: '3. कंप्यूटर पुनः प्रारंभ करें',
      paso4: '4. WSL का उपयोग करें',
      reqArchivo: 'wsl.exe प्रोग्राम',
      reqMotor: 'WSL इंजन',
      reqMaquinaVirtual: 'वर्चुअल मशीन प्लेटफ़ॉर्म',
      reqSubsistema: 'Linux के लिए Windows सबसिस्टम',
      reqVirtualizacion: 'फ़र्मवेयर (BIOS/UEFI) में वर्चुअलाइज़ेशन',
      reqReinicio: 'Windows में पुनः प्रारंभ लंबित',
      valEncontrado: 'मिला',
      valNoEncontrado: 'नहीं मिला',
      valResponde: 'उत्तर दे रहा है',
      valNoResponde: 'उत्तर नहीं दे रहा',
      valActivada: 'चालू',
      valDesactivada: 'बंद',
      valSi: 'हाँ',
      valNo: 'नहीं',
      valDesconocido: 'अज्ञात',
      reqNota:
        '“अज्ञात” दिखने वाली चीज़ें प्रशासक अनुमतियों के बिना नहीं पढ़ी जा सकीं; इसका मतलब यह नहीं कि कोई समस्या है।',
      virtApagada:
        'फ़र्मवेयर (BIOS/UEFI) में वर्चुअलाइज़ेशन बंद है और WSL इस तरह काम नहीं कर सकता। इसे Windows से नहीं बदला जा सकता: पुनः प्रारंभ करें, फ़र्मवेयर सेटअप खोलें (आमतौर पर चालू करते समय Del, F2 या F10) और “Intel Virtualization Technology” या “SVM Mode” (AMD) चालू करें।',
      intro:
        'WSL से आप Windows के भीतर Linux का उपयोग कर सकते हैं। यह मार्गदर्शिका चरण-दर-चरण आपके साथ चलती है और आपकी पुष्टि के बिना आपके कंप्यूटर में कुछ नहीं बदलती।',
      noDisponible: 'इस कंप्यूटर पर WSL उपलब्ध नहीं है।',
      sinDistribuciones: 'WSL में कोई वितरण इंस्टॉल नहीं है।',
      distribucion: 'वितरण',
      estado: 'स्थिति',
      version: 'संस्करण',
      porDefecto: 'डिफ़ॉल्ट',
      interna: 'Docker Desktop का आंतरिक: नहीं खुलेगा',
      abrirTerminal: 'टर्मिनल खोलें',
      puertos:
        'WSL वितरण के पोर्ट 127.0.0.1 पर स्वयं प्रकाशित करता है; WolfCore Dev पोर्ट न खोलता है, न आगे भेजता है।',
      abierta: 'टर्मिनल खुल गया।',
    },
    edicionWindows: {
      puntoDlgTitulo: 'पुनर्स्थापना बिंदु बनाएँ',
      puntoDlgTexto:
        'Checkpoint-Computer से पुनर्स्थापना बिंदु बनाने के लिए Windows प्रशासक अनुमतियाँ (UAC) माँगेगा। और कुछ नहीं बदलता; यदि सिस्टम सुरक्षा बंद है, तो यह नहीं बनता।',
      puntoDlgBoton: 'प्रशासक अनुमतियों के साथ बनाएँ',
      dlgTitulo: 'Windows Home से Pro में बदलें',
      dlgPasos: 'एक ही प्रशासक अनुमति (UAC) से यह इसी क्रम में चलेगा:',
      dlgClave:
        'यह कुंजी Microsoft की संस्करण उन्नयन के लिए सार्वजनिक सामान्य कुंजी है; यह लाइसेंस नहीं है और Windows को सक्रिय नहीं करती।',
      dlgReinicio:
        'बदलाव का अंत Windows स्वयं (changepk.exe) द्वारा किए गए पुनः प्रारंभ से होता है, WolfCore Dev द्वारा नहीं, और यह पूरा होते ही हो सकता है। पुष्टि करने से पहले अपना काम सहेजें।',
      dlgEntiendo: 'मैं समझता/समझती हूँ कि लाइसेंस खरीदने तक Windows सक्रिय नहीं रहेगा',
      dlgBoton: 'प्रशासक अनुमतियों के साथ Pro में बदलें',
      resHecho:
        'चरण चलाए गए। पूरा करने के लिए Windows कंप्यूटर को पुनः प्रारंभ करेगा या आपसे पुनः प्रारंभ करने को कहेगा: अपना काम सहेजें।',
      resCancelado: 'प्रशासक अनुमति रद्द की गई: कुछ भी नहीं बदला गया।',
      resTiempo: 'प्रतीक्षा का समय समाप्त हो गया। पता नहीं बदलाव कितना हुआ; संस्करण जाँचें।',
      resFallo: 'बदलाव ठीक से पूरा नहीं हुआ। नीचे का लॉग देखें।',
      aviso:
        'यह Microsoft की सार्वजनिक सामान्य कुंजी से संस्करण को Pro में बदलता है (यह लाइसेंस नहीं है)। जब तक आप मूल Windows Pro लाइसेंस खरीदकर दर्ज नहीं करते, Windows Pro में बिना सक्रियण के रहेगा।',
      antesTitulo: 'शुरू करने से पहले',
      antesTexto:
        'अपना काम सहेजें और बंद करें: बदलाव के दौरान Windows पुनः प्रारंभ होता है। हम पहले एक पुनर्स्थापना बिंदु बनाने की सलाह देते हैं।',
      puntoBoton: 'पुनर्स्थापना बिंदु बनाएँ',
      puntoAyuda:
        'यह प्रशासक अनुमतियाँ माँगता है। यह तभी काम करता है जब Windows ड्राइव पर सिस्टम सुरक्षा चालू हो।',
      puntoCreado: 'पुनर्स्थापना बिंदु बनाया गया।',
      puntoApagada:
        'नहीं बनाया जा सका: सिस्टम सुरक्षा बंद लगती है। आप इसे “सिस्टम सुरक्षा” में चालू कर सकते हैं, या अपनी ज़िम्मेदारी पर बिना पुनर्स्थापना बिंदु के आगे बढ़ सकते हैं।',
      puntoCancelado: 'प्रशासक अनुमति रद्द की गई: पुनर्स्थापना बिंदु नहीं बनाया गया।',
      puntoTiempo: 'प्रतीक्षा का समय समाप्त हो गया: पता नहीं बना या नहीं। “सिस्टम सुरक्षा” में जाँचें।',
      puntoFallo: 'पुनर्स्थापना बिंदु नहीं बनाया जा सका।',
      cambiar: 'Windows Pro में बदलें…',
      releer: 'संस्करण फिर से जाँचें',
      intro:
        'यह इस कंप्यूटर का Windows संस्करण दिखाता है और Home होने पर Pro में बदलने में मार्गदर्शन करता है। संस्करण पढ़ने के लिए प्रशासक अनुमतियाँ नहीं चाहिए।',
      edicion: 'संस्करण',
      home: 'Windows Home',
      pro: 'Pro या उससे ऊपर',
      otra: 'अन्य संस्करण',
      noLeida: 'Windows संस्करण नहीं पढ़ा जा सका।',
      guiaHome:
        'इस कंप्यूटर में Windows Home है। आप यहाँ से Pro में बदल सकते हैं, लेकिन पहले पढ़ लें कि इसका क्या मतलब है।',
      pasos:
        'पूरा होने और कंप्यूटर के पुनः प्रारंभ होने पर Windows Pro में बिना सक्रियण के रहेगा। सक्रिय करने के लिए मूल Windows Pro लाइसेंस खरीदें और सेटिंग › सक्रियण में दर्ज करें।',
      abrir: 'लाइसेंस खरीदें या दर्ज करें (सक्रियण)',
      noAbrio: 'खोला नहीं जा सका। सेटिंग › सिस्टम › सक्रियण खोलें।',
      yaPro: 'इस कंप्यूटर पर पहले से Pro या उससे ऊपर का संस्करण है।',
      sinClaves:
        'WolfCore Dev में कोई एक्टिवेटर या तृतीय-पक्ष टूल नहीं है और वह कभी उत्पाद कुंजियाँ न माँगता है, न सहेजता है। वह केवल संस्करण बदलने के लिए Microsoft की सार्वजनिक सामान्य कुंजी का उपयोग करता है, जो लाइसेंस नहीं है।',
    },
    ohMyPosh: {
      politicaRebaja:
        'ध्यान दें: आपकी वर्तमान नीति फ़ैक्टरी नीति से अधिक सख्त है (AllSigned या स्पष्ट रूप से तय)। इसे RemoteSigned करने से आपके उपयोगकर्ता की सुरक्षा घटती है: स्थानीय स्क्रिप्ट के लिए अब हस्ताक्षर ज़रूरी नहीं रहेगा।',
      politica: 'PowerShell निष्पादन नीति',
      politicaBloquea: (politica: string) =>
        `PowerShell आपकी प्रोफ़ाइल चलने नहीं देता (वर्तमान नीति: ${politica}), इसलिए Oh My Posh दिखाई नहीं देता।`,
      politicaDirectiva: 'यह नीति आपके संगठन की नीति द्वारा तय है: WolfCore Dev इसे बदल नहीं सकता।',
      politicaCorregir: 'मेरी प्रोफ़ाइल की अनुमति दें (RemoteSigned, केवल मेरा उपयोगकर्ता)',
      politicaExplica:
        'नीति केवल आपके उपयोगकर्ता के लिए (बिना व्यवस्थापक के) RemoteSigned कर दी जाएगी: आपकी अपनी स्क्रिप्ट, जैसे प्रोफ़ाइल, चल सकेंगी और इंटरनेट से डाउनलोड की गई स्क्रिप्ट के लिए हस्ताक्षर अब भी ज़रूरी रहेगा। कंप्यूटर या अन्य उपयोगकर्ताओं की कोई सेटिंग नहीं बदलती।',
      politicaSi: 'हाँ, मेरे उपयोगकर्ता के लिए बदलें',
      politicaHecha: 'हो गया: PowerShell अब आपकी प्रोफ़ाइल चला सकता है। जाँचने के लिए नया टर्मिनल खोलें।',
      politicaSigue:
        'नीति अब भी प्रोफ़ाइल को रोक रही है: कंप्यूटर का कोई अन्य नियम इसे तय कर रहा हो सकता है। नए टर्मिनल में आज़माएँ।',
      fuenteInstalar: 'Meslo फ़ॉन्ट इंस्टॉल करें',
      fuenteInstalando: 'फ़ॉन्ट इंस्टॉल हो रहा है…',
      fuenteInstalada:
        'फ़ॉन्ट इंस्टॉल हो गया। अपने टर्मिनल की सेटिंग में «MesloLGM Nerd Font» चुनें और नया टर्मिनल खोलें।',
      fuenteAviso:
        'यह बटन Oh My Posh से ही GitHub पर आधिकारिक Nerd Fonts प्रोजेक्ट से Meslo फ़ॉन्ट (Nerd Font) डाउनलोड करता है और बिना व्यवस्थापक के केवल आपके उपयोगकर्ता के लिए इंस्टॉल करता है। इंटरनेट चाहिए।',
      fuenteSitio: 'nerdfonts.com खोलें',
      abrirTerminal: 'टर्मिनल खोलें',
      intro:
        'Oh My Posh PowerShell में रंगीन प्रॉम्प्ट और Git की जानकारी दिखाता है। WolfCore Dev इसे आधिकारिक रिलीज़ से डाउनलोड करता है (जाँचा हुआ चेकसम) और आपकी प्रोफ़ाइल में केवल एक चिह्नित ब्लॉक लिखता है, पूर्वावलोकन और बैकअप के साथ।',
      programa: 'प्रोग्राम',
      instalado: (version: string) => `इंस्टॉल किया गया (संस्करण ${version})`,
      noInstalado: 'इंस्टॉल नहीं है',
      alterado:
        'इंस्टॉल करने के बाद फ़ाइल बदल गई है, इसलिए उसका उपयोग नहीं किया जाएगा। कृपया इसे फिर से इंस्टॉल करें।',
      instalar: 'Oh My Posh इंस्टॉल करें',
      instalando: 'इंस्टॉल हो रहा है…',
      perfil: 'PowerShell प्रोफ़ाइल',
      perfilNoInstalado: 'इंस्टॉल नहीं है',
      vistaPrevia: 'प्रोफ़ाइल का पूर्वावलोकन',
      sinCambios: 'कोई बदलाव नहीं: प्रोफ़ाइल पहले से ऐसी ही है।',
      poner: 'प्रोफ़ाइल में लिखें',
      quitar: 'ब्लॉक हटाएँ',
      aplicado: 'प्रोफ़ाइल अपडेट हो गई। देखने के लिए नया टर्मिनल खोलें।',
      copia: (ruta: string) => `पिछली प्रोफ़ाइल का बैकअप: ${ruta}`,
      fuente: 'Nerd Font फ़ॉन्ट',
      fuenteDetectada: 'इस कंप्यूटर पर एक Nerd Font इंस्टॉल है।',
      fuenteNo: 'कोई Nerd Font नहीं मिला: इसके बिना Oh My Posh के आइकन डिब्बों जैसे दिखते हैं।',
      fuenteGuia:
        'यदि आप हाथ से करना चाहें, तो PowerShell में (बिना व्यवस्थापक के) यह कमांड चलाएँ या nerdfonts.com से कोई फ़ॉन्ट डाउनलोड करें। फिर उसे अपने टर्मिनल की सेटिंग में चुनें।',
      nota: 'WolfCore Dev आपकी प्रोफ़ाइल कभी नहीं चलाता: वह केवल WolfCore Dev के चिह्नों के बीच ब्लॉक लिखता है, बाकी सब जैसा है वैसा रहता है।',
      hayBloque: 'इस प्रोफ़ाइल में WolfCore Dev का ब्लॉक पहले से है।',
    },
    conversor: {
      motorAyudaResumen: 'WolfCore Dev खुद क्या बदलता है और LibreOffice क्या जोड़ता है',
      necesitaMotor: 'LibreOffice चाहिए',
      aproximada: 'लेआउट बदल सकता है',
      variasPaginas: 'कई पेज वाला PDF .zip के रूप में सहेजा जाता है, जिसमें हर पेज की एक छवि होती है।',
      avisoMotor:
        'इस रूपांतरण के लिए LibreOffice चाहिए। इसे नीचे डाउनलोड करें (वैकल्पिक इंजन) या कोई और रूपांतरण चुनें।',
      cancelar: 'रूपांतरण रद्द करें',
      pdfTitulo: 'PDF टूल',
      pdfAyuda: 'सब कुछ इसी कंप्यूटर पर होता है और हमेशा नई फ़ाइल बनती है: मूल फ़ाइलों को छुआ नहीं जाता।',
      unir: 'PDF जोड़ें',
      unirAyuda: 'कई PDF को सूची के क्रम में एक में जोड़ता है।',
      dividir: 'PDF बाँटें',
      dividirAyuda: 'PDF को पेज या रेंज के अनुसार बाँटता है; कई हिस्से हों तो .zip में आते हैं।',
      comprimir: 'PDF संपीड़ित करें',
      comprimirAyuda: 'इसे हल्का करके दोबारा सहेजता है; अगर वज़न कम न हो तो कुछ नहीं बनाता।',
      rotar: 'PDF घुमाएँ',
      rotarAyuda: 'सभी पेज या केवल बताए गए पेज घुमाता है।',
      agregarPdf: 'PDF जोड़ें',
      subir: 'ऊपर',
      bajar: 'नीचे',
      paginas: 'पेज (वैकल्पिक)',
      paginasAyuda: 'जैसे 1-3, 5। खाली: सभी पेज (बाँटने में हर पेज का एक हिस्सा)।',
      grados: 'घुमाव',
      unirBoton: 'जोड़ें और सहेजें…',
      dividirBoton: 'बाँटें और सहेजें…',
      rotarBoton: 'घुमाएँ और सहेजें…',
      motorTitulo: 'LibreOffice इंजन (वैकल्पिक)',
      motorSistema: 'इस कंप्यूटर पर इंस्टॉल LibreOffice का उपयोग हो रहा है।',
      motorPropio: (v: string) =>
        `WolfCore Dev द्वारा डाउनलोड किया गया LibreOffice (${v}) उपयोग हो रहा है।`,
      motorNinguno: 'LibreOffice इंजन नहीं है: केवल वही रूपांतरण उपलब्ध हैं जो WolfCore Dev खुद करता है।',
      motorAyuda:
        'इंजन के बिना WolfCore Dev खुद ये करता है: Word से HTML, Markdown और टेक्स्ट; Excel और CSV आपस में; Markdown और HTML से PDF; PDF से टेक्स्ट, JPG और PNG; और छवियाँ आपस में। LibreOffice के साथ ये जुड़ते हैं: Word से PDF और ODT, Excel से PDF, ODS और HTML, PowerPoint से PDF, ODS से Excel, PDF और CSV, और PDF से Word (लेआउट बदल सकता है)।',
      motorOficial:
        'The Document Foundation का आधिकारिक MSI डाउनलोड होता है, उसका SHA-256 फ़िंगरप्रिंट जाँचा जाता है और उसे इंस्टॉल किए बिना खोला जाता है (एडमिनिस्ट्रेटर नहीं चाहिए)।',
      motorDescargar: (mb: number) => `LibreOffice डाउनलोड करें (${mb} MB)`,
      motorDescargando: 'डाउनलोड और तैयारी हो रही है… इसमें कई मिनट लग सकते हैं।',
      motorQuitar: 'डाउनलोड किया इंजन हटाएँ',
      motorListo: 'LibreOffice रूपांतरण के लिए तैयार है।',
      motorQuitado: 'इंजन हटा दिया गया।',
      cuadriculaGrados90: 'दाएँ 90°',
      cuadriculaGrados180: '180°',
      cuadriculaGrados270: 'बाएँ 90°',
      avisoLibreOfficeResumen: 'यह रूपांतरण पहले से इंस्टॉल LibreOffice का उपयोग करता है',
    },
    bom: {
      explicacionResumen: 'दिखाता है कि किन फ़ाइलों में BOM है और सफ़ाई से पहले प्रति रखता है',
    },
    certificados: {
      explicacionResumen: 'WolfCore Dev की स्थानीय CA से प्रमाणपत्र पर हस्ताक्षर करता है',
    },
    entorno: {
      discos: {
        repuestoValor: '{n} % (निर्माता की चेतावनी सीमा: {u} %)',
        ficha: {
          estimadoWolf: 'WolfCore का अनुमान',
          estados: {
            ok: 'सामान्य',
            atencion: 'ध्यान दें',
            critico: 'गंभीर',
            sinDato: 'डेटा नहीं',
          },
          recomendacion: {
            excelente: 'कुछ करने की आवश्यकता नहीं है। अपना नियमित बैकअप जारी रखें।',
            buena: 'महत्वपूर्ण चीज़ों का बैकअप लेते रहें और समय-समय पर यह स्क्रीन देखते रहें।',
            regular: 'जल्द बैकअप लें और इस डिस्क को अधिक बार जाँचें।',
            mala: 'अभी सभी महत्वपूर्ण चीज़ों का बैकअप लें और उसे बदलने की योजना बनाएँ।',
            noDisponible: 'डेटा के बिना कोई ठोस सुझाव नहीं दिया जा सकता; हमेशा की तरह बैकअप लेते रहें।',
          },
          explicacion: {
            excelente:
              'डिस्क बहुत अच्छी हालत में है: Windows को कोई समस्या नहीं दिखती और घिसावट के कोई संकेत नहीं हैं।',
            buena: 'डिस्क ठीक से काम कर रही है। उपयोग से सामान्य घिसावट है, पर चिंता की कोई बात नहीं।',
            regular:
              'डिस्क में चेतावनियाँ हैं (घिसावट, तापमान या त्रुटियाँ)। वह अभी चल रही है, पर उस पर नज़र रखना ठीक रहेगा।',
            mala: 'डिस्क में खराबी के गंभीर संकेत हैं। वह किसी भी समय काम करना बंद कर सकती है।',
            noDisponible:
              'Windows ने इस डिस्क का आकलन करने के लिए पर्याप्त डेटा नहीं दिया। आप व्यवस्थापक अनुमतियों के साथ पढ़ने का प्रयास कर सकते हैं।',
          },
          niveles: {
            excelente: 'उत्कृष्ट',
            buena: 'अच्छी',
            regular: 'सामान्य',
            mala: 'खराब',
            noDisponible: 'उपलब्ध नहीं',
          },
          salud: 'स्वास्थ्य',
          rendimiento: 'प्रदर्शन',
          estimado: 'अनुमानित',
          tiempoEncendido: 'चालू रहने का समय (दिन)',
          escrito: 'कुल लिखा गया डेटा',
          escritoMotivo:
            'पूर्ण S.M.A.R.T. रीडर के बिना Windows यह मान नहीं देता। यह टूल इसके लिए कुछ भी इंस्टॉल नहीं करता और न ही अतिरिक्त अनुमतियाँ माँगता है।',
          vidaRestante: 'अनुमानित शेष आयु (वर्ष)',
          vidaAgotada: 'समाप्त',
          vidaSinBase: 'अभी अनुमान नहीं लगाया जा सकता: मापी गई घिसावट 0 % है या डेटा उपलब्ध नहीं है।',
          vidaHdd: 'लागू नहीं: हार्ड डिस्क घिसावट की जानकारी नहीं देती।',
          vidaUsada: 'उपयोग की गई आयु',
          estimacion:
            'स्वास्थ्य और प्रदर्शन Windows से मिली जानकारी (स्थिति, तापमान, त्रुटियाँ और घिसावट) से निकाले गए मोटे अनुमान हैं। ये किसी निर्माता का आँकड़ा या गति परीक्षण नहीं हैं।',
          rendimientoSin: 'तापमान या त्रुटि का कोई मान न मिलने पर अनुमान का कोई आधार नहीं है।',
          atributos: 'Windows द्वारा दिए गए गुण (S.M.A.R.T. जैसे)',
          colAtributo: 'गुण',
          colValor: 'मान',
          colEstado: 'स्थिति',
        },
        titulo: 'डिस्क की सेहत',
        intro:
          'Windows के अनुसार हर डिस्क की स्थिति, बिना कुछ इंस्टॉल किए। केवल पढ़ने के लिए: डिस्क पर कुछ भी नहीं बदला जाता।',
        actualizar: 'ताज़ा करें',
        leerAdmin: 'व्यवस्थापक अनुमतियों के साथ पढ़ें',
        leerAdminAyuda:
          'Windows आपकी अनुमति (UAC) केवल तब माँगेगा जब आप यह बटन दबाएँगे। यह सिर्फ़ डेटा पढ़ता है और अपने आप कभी नहीं चलता।',
        sinDiscos: 'Windows ने कोई भौतिक डिस्क नहीं बताई।',
        numeroDisco: 'डिस्क {n}',
        unidades: 'ड्राइव: {u}',
        sinUnidades: 'ड्राइव अक्षर नहीं',
        datosWolf: 'WolfCore Dev का डेटा',
        proyectos: 'प्रोजेक्ट',
        tipoDesconocido: 'प्रकार नहीं बताया गया',
        veredictos: {
          bien: 'अच्छी',
          atencion: 'ध्यान दें',
          critico: 'गंभीर',
          no_disponible: 'उपलब्ध नहीं',
        },
        motivos: {
          repuesto_bajo:
            'NVMe का उपलब्ध रिज़र्व घटकर {repuesto} % रह गया (निर्माता की चेतावनी {umbralRepuesto} % पर है)।',
          errores_medio: 'NVMe ड्राइव में {medio} मीडिया और डेटा अखंडता त्रुटियाँ दर्ज हैं।',
          aviso_nvme:
            'NVMe ड्राइव ने अपनी गंभीर चेतावनी दी है (कम रिज़र्व, तापमान, घटी विश्वसनीयता या केवल-पठन)।',
          estado_warning: 'Windows “Warning” (चेतावनी) स्थिति बता रहा है।',
          estado_unhealthy: 'Windows “Unhealthy” (खराब) स्थिति बता रहा है।',
          estado_operacional: 'संचालन स्थिति किसी खराबी का संकेत देती है ({estado})।',
          errores_sin_corregir: 'अनसुधारी त्रुटियाँ हैं (पढ़ना: {lectura}, लिखना: {escritura})।',
          prediccion_fallo: 'डिस्क विफलता का पूर्वानुमान दे रही है (SMART)।',
          desgaste: '{desgaste}% घिसावट (सीमा: {umbral}%)।',
          temperatura: 'तापमान {temperatura} °C (सीमा: {limite} °C)।',
          errores_corregidos_suben: 'सुधारी गई पढ़ने की त्रुटियाँ पिछली रीडिंग से बढ़ी हैं (कुल {cantidad})।',
        },
        contadores: {
          repuesto: 'उपलब्ध रिज़र्व (NVMe)',
          usoVida: 'उपयोग की गई आयु (NVMe)',
          erroresMedio: 'मीडिया और अखंडता त्रुटियाँ (NVMe)',
          datosLeidos: 'कुल पढ़ा गया डेटा (NVMe)',
          apagados: 'असुरक्षित शटडाउन (NVMe)',
          temperatura: 'तापमान',
          desgaste: 'घिसावट',
          lecturaCorregidos: 'सुधारी गई पढ़ने की त्रुटियाँ',
          lecturaNoCorregidos: 'अनसुधारी पढ़ने की त्रुटियाँ',
          escrituraCorregidos: 'सुधारी गई लिखने की त्रुटियाँ',
          escrituraNoCorregidos: 'अनसुधारी लिखने की त्रुटियाँ',
          horas: 'चालू रहने के घंटे',
          prediccion: 'विफलता का पूर्वानुमान',
        },
        noDisponible: 'उपलब्ध नहीं',
        noDisponibleMotivo: 'उपलब्ध नहीं ({motivo})',
        motivoSin: {
          admin: 'व्यवस्थापक अनुमतियाँ ज़रूरी हैं',
          bus: 'इस तरह का कनेक्शन (USB या RAID) काउंटर उपलब्ध नहीं कराता',
          no_soportado: 'डिस्क या उसका कंट्रोलर इन्हें समर्थन नहीं देता',
          no_leidos: 'Windows ने कोई मान नहीं लौटाया',
        },
        prediccionSin: {
          sin_acceso: 'व्यवस्थापक अनुमतियाँ ज़रूरी हैं',
          no_disponible: 'यह कंप्यूटर इसे उपलब्ध नहीं कराता',
        },
        prediccionSinFallo: 'कोई विफलता अपेक्षित नहीं',
        prediccionFallo: 'विफलता अपेक्षित',
        bienSoloEstado: 'ठीक (केवल वह स्थिति जो Windows बताता है)',
        noAplicaHdd: 'लागू नहीं (HDD)',
        ultimoDatoAdmin: 'व्यवस्थापक अनुमतियों के साथ अंतिम डेटा: {fecha}',
        ultimoDatoContadores: 'काउंटरों का अंतिम डेटा: {fecha}',
        horasValor: '{n} घंटे',
        criterios: {
          titulo: 'निर्णय कैसे तय होता है?',
          critico:
            'गंभीर: Windows Warning या Unhealthy स्थिति या संचालन में खराबी बताता है, अनसुधारी त्रुटियाँ हैं, या डिस्क विफलता का पूर्वानुमान देती है।',
          atencion:
            'ध्यान दें: {desgaste}% या अधिक घिसावट, निर्माता की अधिकतम सीमा से ऊपर तापमान (यह न हो तो SSD और NVMe पर {ssd} °C या अधिक, HDD पर {hdd} °C या अधिक), या सुधारी गई पढ़ने की त्रुटियों का पिछली रीडिंग से बढ़ना।',
          bien: 'अच्छी: स्थिति Healthy और ऊपर की कोई बात नहीं।',
          noDisponible: 'उपलब्ध नहीं: Windows ने उस डिस्क का पर्याप्त डेटा नहीं दिया।',
        },
        leidoAdmin: 'डेटा व्यवस्थापक अनुमतियों के साथ पढ़ा गया।',
        requiereAdminAviso:
          'कुछ डेटा के लिए व्यवस्थापक अनुमतियाँ ज़रूरी हैं। आप इसे ऊपर के बटन से पढ़ सकते हैं: Windows तभी आपकी अनुमति माँगेगा।',
        nota: 'यह रीडिंग केवल मार्गदर्शन है, गारंटी नहीं: अच्छा संकेत विफलता को नहीं रोकता। ज़रूरी चीज़ों का बैकअप रखें।',
        privacidad: 'सीरियल नंबर और विशिष्ट पहचान न तो पढ़ी जाती हैं और न दिखाई जाती हैं।',
      },
      eventosDisco: {
        titulo: 'डिस्क की घटनाएँ',
        intro: 'पिछले {dias} दिनों में डिस्क से जुड़ी Windows System लॉग की प्रविष्टियाँ। केवल पढ़ने के लिए।',
        actualizar: 'घटनाएँ ताज़ा करें',
        copiar: 'घटनाएँ कॉपी करें',
        copiado: 'घटनाएँ कॉपी हो गईं',
        vacio: 'पिछले {dias} दिनों में डिस्क की कोई घटना नहीं है।',
        sinDisco: 'डिस्क नहीं बताई गई',
        disco: 'डिस्क {n}',
        unidad: 'ड्राइव {u}',
        gravedad: {
          info: 'सूचना',
          aviso: 'चेतावनी',
          critico: 'गंभीर',
        },
        explicaciones: {
          disco_7: 'डिस्क में एक खराब ब्लॉक है।',
          disco_11: 'कंट्रोलर ने डिस्क पर त्रुटि पकड़ी।',
          disco_51: 'पेजिंग संचालन के दौरान डिस्क पर त्रुटि हुई।',
          disco_52: 'डिस्क का पूर्वानुमान है कि वह विफल होने वाली है।',
          disco_55: 'किसी ड्राइव के फ़ाइल सिस्टम में गड़बड़ी पाई गई।',
          disco_129: 'डिस्क कंट्रोलर जवाब नहीं दे रहा था, इसलिए Windows को उसे रीसेट करना पड़ा।',
          disco_98: 'Windows ने वॉल्यूम की जाँच की और वह ठीक स्थिति में है।',
          disco_140: 'सिस्टम वॉल्यूम के ट्रांज़ैक्शन लॉग में डेटा नहीं लिख सका; डेटा क्षतिग्रस्त हो सकता है।',
          disco_153: 'डिस्क का एक संचालन विफल हुआ और उसे दोबारा आज़माया गया।',
          disco_157: 'डिस्क अप्रत्याशित रूप से अलग हो गई।',
        },
        tope: 'अधिकतम {n} घटनाएँ दिखाई जाती हैं।',
        cabeceraCopia: 'डिस्क की घटनाएँ (पिछले {dias} दिन)',
      },
      equipo: {
        titulo: 'मेरा कंप्यूटर',
        copiarResumen: 'सारांश कॉपी करें',
        resumenCopiado: 'सारांश कॉपी हो गया',
        privacidad: 'सारांश में क्रमांक या अद्वितीय पहचानकर्ता शामिल नहीं हैं।',
        desconocido: 'अज्ञात',
        sinGpu: 'कोई नहीं मिला',
        so: 'ऑपरेटिंग सिस्टम',
        cpu: 'प्रोसेसर',
        ram: 'मेमोरी (RAM)',
        gpu: 'ग्राफ़िक्स कार्ड',
        placa: 'मदरबोर्ड',
        disco: 'ड्राइव {u}',
        compilacion: 'बिल्ड {n}',
        nucleosHilos: '{n} कोर, {h} थ्रेड',
        ramDetalle: 'कुल {total}, खाली {libre}',
        vram: '{v} VRAM',
        discoDetalle: '{total} में से {libre} खाली',
        ssd: 'SSD',
        hdd: 'HDD',
        resumenTitulo: 'कंप्यूटर का सारांश · WolfCore Dev {v}',
        resumenTituloSinVersion: 'कंप्यूटर का सारांश · WolfCore Dev',
      },
    },
    infoArchivo: {
      tipos: {
        excel: 'स्प्रेडशीट',
        word: 'दस्तावेज़',
        powerpoint: 'प्रस्तुति',
        pdf: 'PDF दस्तावेज़',
        imagen: 'छवि',
        audio: 'ऑडियो',
        video: 'वीडियो',
        comprimido: 'संपीड़ित फ़ाइल',
        codigo: 'कोड',
        texto: 'पाठ',
        ejecutable: 'प्रोग्राम या स्क्रिप्ट',
        basedatos: 'डेटाबेस',
        carpeta: 'फ़ोल्डर',
        otro: 'फ़ाइल',
      },
      cambiar: 'फ़ाइल बदलें',
      sueltaOtro: 'या कोई दूसरी फ़ाइल या फ़ोल्डर यहाँ छोड़ें।',
      zona: 'किसी फ़ाइल या फ़ोल्डर की जानकारी देखने के लिए उसे यहाँ छोड़ें। केवल पढ़ा जाता है: कुछ भी नहीं बदला जाता।',
      soltarEnVentana: 'जानकारी देखने के लिए छोड़ें',
      ruta: 'पथ',
      mime: 'MIME प्रकार',
      creado: 'बनाया गया',
      accedido: 'अंतिम बार एक्सेस किया गया',
      atributos: 'विशेषताएँ',
      soloLectura: 'केवल पढ़ने योग्य',
      oculto: 'छिपा हुआ',
      ninguno: 'कोई नहीं',
      dimensiones: 'आयाम',
      sensible: 'संवेदनशील फ़ाइल: उसका विवरण दिखाया जाता है, सामग्री कभी नहीं।',
      esArchivo: 'फ़ाइल',
      esCarpeta: 'फ़ोल्डर',
      tamanoTotal: 'कुल आकार',
      archivos: 'फ़ाइलें',
      carpetas: 'उप-फ़ोल्डर',
      analizando: 'फ़ोल्डर का विश्लेषण किया जा रहा है…',
      cancelar: 'रद्द करें',
      cancelado: 'विश्लेषण रद्द किया गया।',
      abrirDisco: 'डिस्क उपयोग में खोलें',
      incompleto: 'कुछ आइटम गिने नहीं गए: लिंक, अस्वीकृत पहुँच या बहुत बड़े फ़ोल्डर।',
      raizUnidadTitulo: 'क्या पूरा ड्राइव विश्लेषित करें?',
      raizUnidadTexto:
        'आप {ruta}, यानी पूरे ड्राइव का विश्लेषण करने जा रहे हैं। इसमें बहुत समय लग सकता है, क्योंकि इसकी सारी सामग्री देखी जाती है। क्या जारी रखें?',
      raizUnidadAnalizar: 'विश्लेषण करें',
    },
    chmod: {
      permisos: 'अनुमतियाँ',
      propietario: 'स्वामी',
      grupo: 'समूह',
      otros: 'अन्य',
      leer: 'पढ़ना (r)',
      escribir: 'लिखना (w)',
      ejecutar: 'चलाना (x)',
      especiales: 'विशेष बिट',
      setuid: 'setuid: स्वामी की अनुमतियों के साथ चलता है',
      setgid:
        'setgid: समूह की अनुमतियों के साथ चलता है; किसी फ़ोल्डर पर, उसके अंदर नया बना सब कुछ वही समूह विरासत में पाता है',
      sticky: 'sticky: फ़ोल्डर में केवल स्वामी ही हटा सकता है',
      habituales: 'सामान्य मान',
      octal: 'ऑक्टल (8-आधारी)',
      simbolico: 'प्रतीकात्मक',
      octalInvalido: '0 से 7 तक के 3 या 4 अंक दर्ज करें (जैसे 755)।',
      simbolicoInvalido: 'rwxr-xr-x जैसे 9 अक्षर दर्ज करें।',
      ejemplo: 'उदाहरण',
      archivo: 'फ़ाइल का नाम',
      archivoPorDefecto: 'फ़ाइल',
      nota: 'Windows पर लागू नहीं होता; यह Linux और macOS सर्वरों के लिए है।',
      avisoOtros: 'सर्वर का कोई भी उपयोगकर्ता इसे बदल सकता है: «अन्य» को लिखने की अनुमति देने से बचें।',
    },
    lista: {
      descomprimir: {
        nombre: 'अनज़िप करें',
        descripcion: 'ZIP खोलें, उसकी सामग्री देखें और दुर्भावनापूर्ण आर्काइव से सुरक्षा के साथ निकालें।',
      },
      wsl: {
        nombre: 'WSL',
        descripcion: 'Linux वितरण और उनके भीतर टर्मिनल।',
      },
      edicionWindows: {
        nombre: 'Home से Pro',
        descripcion: 'Windows संस्करण और Pro पर जाने की आधिकारिक गाइड।',
      },
      ohMyPosh: {
        nombre: 'टर्मिनल प्रॉम्प्ट',
        descripcion:
          'Oh My Posh, Oh My Zsh और Oh My Bash के साथ Windows, Linux और macOS के लिए गाइड।',
      },
      chmod: {
        nombre: 'chmod अनुमतियाँ',
        descripcion: 'चेकबॉक्स, ऑक्टल और प्रतीकात्मक रूप, Linux और macOS सर्वरों के लिए।',
      },
      clienteHttp: {
        nombre: 'HTTP क्लाइंट',
        descripcion: 'API आज़माएँ: अनुरोध, परिवेश, कलेक्शन और इतिहास।',
      },
      captura: {
        nombre: 'स्क्रीन कैप्चर',
        descripcion: 'क्षेत्र, विंडो या पूरी स्क्रीन, एक त्वरित एडिटर के साथ।',
      },
      guiaTuneles: {
        nombre: 'टनल गाइड',
        descripcion: 'Cloudflare और ngrok चरण-दर-चरण, कॉपी करने योग्य कमांड के साथ।',
      },
      guiaHttp: { nombre: 'HTTP गाइड', descripcion: 'स्टेटस कोड और मेथड, खोज और उदाहरणों के साथ।' },
      guiaGit: {
        nombre: 'Git और GitHub गाइड',
        descripcion: 'कमांड और वर्कफ़्लो, सुरक्षित अभ्यास के लिए एक लैब के साथ।',
      },
      limpiezaDisco: {
        nombre: 'डिस्क सफ़ाई',
        descripcion:
          'अस्थायी फ़ाइलों और दोबारा बन सकने वाले कैश का विश्लेषण करें और हटाएँ, पूर्वावलोकन और पुष्टि के साथ।',
      },
      editor: {
        nombre: 'कोड एडिटर',
        descripcion: 'टेक्स्ट फ़ाइलें हाइलाइटिंग, बैकअप प्रति और पुष्टि के साथ सहेजने की सुविधा के साथ संपादित करें।',
      },
      compartir: {
        nombre: 'फ़ोल्डर या फ़ाइल साझा करें',
        descripcion: 'किसी फ़ोल्डर या फ़ाइल को अस्थायी, केवल पढ़ने योग्य लिंक से इंटरनेट पर प्रकाशित करें।',
      },
      miRed: {
        nombre: 'मेरा नेटवर्क',
        descripcion:
          'इस कंप्यूटर के साझा फ़ोल्डर, स्थानीय नेटवर्क के डिवाइस और स्पीड टेस्ट। कोई रिमोट कंट्रोल नहीं।',
      },
      usoDisco: {
        nombre: 'डिस्क उपयोग',
        descripcion: 'ड्राइव या फ़ोल्डर में जगह कौन लेता है: ट्री, सबसे बड़ी फ़ाइलें और फ़ोल्डर, एक्सटेंशन के अनुसार।',
      },
      diffCarpetas: {
        nombre: 'फ़ोल्डर तुलना',
        descripcion:
          'दो फ़ोल्डरों की तुलना करता है: केवल एक में, केवल दूसरे में और भिन्न, प्रत्येक फ़ाइल के अंतर के साथ।',
      },
      grabarPantalla: {
        nombre: 'स्क्रीन रिकॉर्ड करें',
        descripcion: 'आपके सिस्टम में पहले से मौजूद रिकॉर्डर खोलता है।',
      },
    },
    secciones: {
      codigo: 'कोड',
      red: 'नेटवर्क',
      seguridad: 'सुरक्षा',
      archivos: 'फ़ाइलें और मीडिया',
      sistema: 'सिस्टम',
    },
    tarjetas: {
      comparar: { nombre: 'तुलना', descripcion: 'पाठ और फ़ोल्डर: अंतर आमने-सामने।' },
      qr: { nombre: 'QR', descripcion: 'किसी पाठ या लिंक से, या ताकि दूसरे आपके Wi-Fi से जुड़ सकें।' },
      guias: {
        nombre: 'गाइड',
        descripcion: 'HTTP, टनल और Git, उदाहरणों और कॉपी करने योग्य कमांड के साथ।',
      },
    },
    pestanas: {
      diff: 'पाठ',
      diffCarpetas: 'फ़ोल्डर',
      qr: 'QR',
      qrWifi: 'Wi-Fi',
      guiaHttp: 'HTTP',
      guiaTuneles: 'टनल',
      guiaGit: 'Git',
    },
    grabar: {
      ayuda:
        'WolfCore Dev का अपना कोई रिकॉर्डर नहीं है: वह आपके सिस्टम में पहले से मौजूद रिकॉर्डर खोलता है। वीडियो वहीं सहेजा जाता है जहाँ वह टूल सहेजता है।',
      abrir: 'रिकॉर्डर खोलें',
      abierta: 'Snipping Tool खुल गया। स्क्रीन का क्षेत्र चुनें और Start दबाएँ।',
      noSePudo: 'Snipping Tool यहाँ से नहीं खोला जा सका। गाइड में दिए शॉर्टकट में से किसी एक का उपयोग करें।',
      guiaTitulo: 'अपने सिस्टम पर रिकॉर्ड कैसे करें',
      guias: {
        windows: {
          titulo: 'Windows',
          pasos: [
            'Snipping Tool से रिकॉर्ड करने के लिए Win + Shift + R दबाएँ।',
            'यदि आपका Snipping Tool अपडेट नहीं है, तो Xbox Game Bar से रिकॉर्ड करने के लिए Win + Alt + R दबाएँ।',
            'ऊपर दिखने वाली बार के बटन से रिकॉर्डिंग रोकें।',
          ],
        },
        macos: {
          titulo: 'macOS',
          pasos: [
            'कैप्चर बार खोलने के लिए Cmd + Shift + 5 दबाएँ।',
            'पूरी स्क्रीन या चुने हुए हिस्से की रिकॉर्डिंग चुनें।',
            'Record दबाएँ और समाप्त करने के लिए मेनू बार में रोकने का बटन दबाएँ।',
          ],
        },
        linux: {
          titulo: 'Linux',
          pasos: [
            'हर डेस्कटॉप में एक रिकॉर्डर होता है: GNOME में Ctrl + Alt + Shift + R; KDE में Spectacle।',
            'यदि कोई नहीं है, तो अपने पैकेज मैनेजर से OBS Studio या SimpleScreenRecorder इंस्टॉल करें।',
          ],
        },
      },
    },
    errores: {
      regex: (detalle) => (detalle ? `अमान्य एक्सप्रेशन: ${detalle}` : 'अमान्य एक्सप्रेशन।'),
      regexDetalle: {
        corchete: 'एक ब्रैकेट “[” बंद नहीं किया गया है।',
        parentesis: 'एक कोष्ठक “(” बंद नहीं किया गया है।',
        parentesisSobra: 'एक बंद करने वाले कोष्ठक “)” का कोई खुलने वाला कोष्ठक नहीं है।',
        nadaQueRepetir: 'एक क्वांटिफ़ायर (“*”, “+”, “?” या “{}”) के पास दोहराने के लिए कुछ नहीं है।',
        barraAlFinal: 'पैटर्न बैकस्लैश पर समाप्त नहीं हो सकता।',
        rangoInvertido: 'कैरेक्टर क्लास में एक रेंज उलटी है (उदाहरण के लिए “z-a”)।',
        cuantificador: '“{}” क्वांटिफ़ायर अधूरा है या उसकी संख्याएँ उलटी हैं।',
        grupo: 'ग्रुप का नाम या रूप मान्य नहीं है।',
        escape: 'बैकस्लैश एस्केप अनुक्रम मान्य नहीं है।',
      },
    },
    busqueda: {
      excluir: 'इन्हें भी छोड़ें (अल्पविराम से अलग करें)',
      incluirPesadas: 'भारी फ़ोल्डर शामिल करें (node_modules, vendor, .git…)',
      contexto: 'संदर्भ पंक्तियाँ',
      grupoNombres: (n) => `नाम से (${n})`,
      grupoContenido: (n) => `सामग्री से (${n})`,
      carpeta: 'फ़ोल्डर',
      listaAria: 'खोज परिणाम',
      atajos: '↑ ↓ से आगे बढ़ें, एडिटर में खोलने के लिए Enter, रद्द करने या पाठ पर लौटने के लिए Esc।',
      sensible: (n) => `संवेदनशील फ़ाइल: पंक्ति ${n} पर मिलान (उसकी सामग्री नहीं दिखाई जाती)।`,
      mostrarMas: (n) => `${n} और दिखाएँ`,
      linea: (n) => `पंक्ति ${n}`,
      sinGrupo: 'इस समूह में कोई परिणाम नहीं।',
      topeBytes: 'पढ़ने की सीमा पूरी हो गई: खोज को सीमित करें।',
    },
    compartir: {
      instaladores:
        'प्रोग्राम और इंस्टॉलर (.exe, .msi) 8 MB से बड़े होने पर भी साझा किए जाते हैं, यदि वे सामग्री से वास्तव में वही हों।',
      navegadorBloquea:
        'Chrome, Edge और SmartScreen कम जाने-पहचाने पतों से प्रोग्राम (.exe, .msi) के डाउनलोड पर चेतावनी दे सकते हैं या उन्हें रोक सकते हैं: यह डाउनलोड करने वाले के ब्राउज़र की सुरक्षा है, कोई खराबी नहीं। डाउनलोड करने वाला «रखें» चुन सकता है, या आप प्रोग्राम को .zip में रखकर भेज सकते हैं।',
      clave: {
        pedir: 'लिंक के अलावा उपयोगकर्ता नाम और पासवर्ड भी माँगें',
        usuario: 'उपयोगकर्ता नाम',
        clave: 'पासवर्ड',
        generar: 'दूसरा बनाएँ',
        copiar: 'पासवर्ड कॉपी करें',
        ayuda:
          'लिंक खोलने वाले को ब्राउज़र का एक बॉक्स दिखेगा जो ये जानकारी माँगेगा। ये टनल (HTTPS) से एन्क्रिप्टेड होकर जाती हैं और WolfCore Dev इन्हें कभी लॉग में नहीं लिखता। इन्हें लिंक के साथ नहीं, किसी और माध्यम से साझा करें।',
      },
      explicacionResumen:
        'किसी फ़ोल्डर या फ़ाइल को इंटरनेट पर प्रकाशित करता है: केवल पढ़ने के लिए और अस्थायी लिंक के साथ',
      explicacion:
        'इस कंप्यूटर के किसी फ़ोल्डर या फ़ाइल को अस्थायी लिंक के साथ इंटरनेट पर प्रकाशित करता है। यह केवल पढ़ने के लिए है: लिंक वाला कोई भी व्यक्ति देख और डाउनलोड कर सकता है, पर अपलोड या कुछ बदल नहीं सकता। लिंक में एक गोपनीय कोड होता है, वह आपके चुने समय पर समाप्त हो जाता है और WolfCore Dev बंद करने पर बंद हो जाता है। .env फ़ाइलें, कुंजियाँ, .git फ़ोल्डर और वास्तविक डेटा वाली साइटें कभी साझा नहीं की जातीं।',
      eleccion: 'क्या साझा करें',
      elegirCarpeta: 'फ़ोल्डर चुनें…',
      elegirArchivo: 'फ़ाइल चुनें…',
      elegido: 'चुना गया',
      duracion: 'साझा करना रोकें',
      duraciones: { m15: '15 मिनट', h1: '1 घंटा', h4: '4 घंटे' },
      tunel: 'टनल',
      tuneles: {
        'cloudflare-rapido': 'Cloudflare (त्वरित, बिना खाते के)',
        ngrok: 'ngrok (आपके टोकन के साथ)',
      },
      ngrokSinToken: 'ngrok को आपका टोकन चाहिए: उसे किसी साइट के टनल विकल्पों में सहेजें।',
      compartir: 'साझा करें…',
      sinFtp: 'FTP को टनल से साझा नहीं किया जाता: वह एन्क्रिप्टेड नहीं है और टनल केवल HTTP ले जाता है।',
      vacio: {
        titulo: 'कुछ भी साझा नहीं है',
        texto:
          'अस्थायी सार्वजनिक लिंक पाने के लिए कोई फ़ोल्डर या फ़ाइल चुनें। आपके पुष्टि करने तक कुछ भी प्रकाशित नहीं होता।',
      },
      grandes:
        '8 MB से बड़ी टेक्स्ट फ़ाइलें या अज्ञात प्रकार की फ़ाइलें साझा नहीं की जातीं, क्योंकि उनकी पूरी जाँच नहीं हो सकती; छवियाँ, ऑडियो, वीडियो और पैकेज (zip, 7z, gz, pdf) साझा की जाती हैं। वे सूची में चिह्नित दिखती हैं।',
      comprimidos:
        'संपीड़ित फ़ाइल (.zip, .7z, .gz) जैसी है वैसी ही साझा की जाती है, भीतर देखे बिना: यदि उसमें .env फ़ाइल या कुंजियाँ हैं, तो वे प्रकाशित हो जाती हैं।',
      confirmar: {
        titulo: 'इंटरनेट पर साझा करें',
        pregunta: 'इसे इंटरनेट पर प्रकाशित करें?',
        rutaReal: 'वास्तविक पथ (लिंक हल किए गए)',
        ruta: 'सटीक पथ',
        aviso: (dur) =>
          `लिंक तैयार होने के क्षण से यह ${dur} के लिए इंटरनेट पर सार्वजनिक रहेगा। लिंक वाला कोई भी व्यक्ति साझा की गई सामग्री को देख और डाउनलोड कर सकेगा।`,
        boton: 'इंटरनेट पर साझा करें',
      },
      abriendo: 'टनल खुल रहा है…',
      activa: 'साझा हो रहा है',
      enlace: 'सार्वजनिक लिंक',
      copiar: 'लिंक कॉपी करें',
      qr: 'लिंक का QR कोड',
      vence: (hasta, restan) => `${hasta} पर समाप्त (${restan})`,
      restan: (min) => (min <= 1 ? '1 मिनट से कम' : `${min} मिनट`),
      dejar: 'साझा करना रोकें',
      fin: {
        vencio: 'समय समाप्त: सर्वर और टनल बंद कर दिए गए।',
        tunel: 'टनल बंद हो गया और साझा करना रुक गया।',
      },
      registro: {
        titulo: 'पहुँच',
        ayuda: 'नवीनतम 200, केवल मेमोरी में। वे लिंक का गोपनीय कोड कभी नहीं दिखाते।',
        vacioTitulo: 'अभी तक कोई पहुँच नहीं',
        vacioTexto: 'जब भी कोई लिंक खोलेगा, वह यहाँ दिखेगा।',
        col: { hora: 'समय', ip: 'IP', ruta: 'पथ', codigo: 'कोड' },
        sinPermiso: '(सही कोड के बिना)',
      },
    },
    miRed: {
      explicacionResumen: 'किसी कंप्यूटर को नियंत्रित किए बिना अपना नेटवर्क देखें: केवल पढ़ता और पूछताछ करता है',
      explicacion:
        'किसी भी डिवाइस को नियंत्रित किए बिना अपना नेटवर्क देखें: इस कंप्यूटर के साझा फ़ोल्डर, स्थानीय नेटवर्क के डिवाइस और एक स्पीड टेस्ट। यह केवल पढ़ता और पूछताछ करता है: इसमें रिमोट कंट्रोल, रिमोट डेस्कटॉप या अन्य डिवाइस पर कुछ चलाने की सुविधा नहीं है।',
      carpetas: {
        titulo: 'इस कंप्यूटर के साझा फ़ोल्डर',
        ayuda:
          'नेटवर्क के अन्य डिवाइस इस कंप्यूटर पर क्या खोल सकते हैं। Windows के प्रशासनिक शेयर (C$, ADMIN$, IPC$) छिपे रहते हैं और यहाँ से हटाए नहीं जा सकते।',
        mostrarAdministrativas: 'प्रशासनिक शेयर दिखाएँ',
        administrativa: 'प्रशासनिक',
        col: {
          nombre: 'नाम',
          ruta: 'फ़ोल्डर',
          descripcion: 'विवरण',
          usuarios: 'कनेक्शन',
          acciones: 'कार्रवाइयाँ',
        },
        dejar: 'साझा करना बंद करें',
        vacioTitulo: 'कोई फ़ोल्डर साझा नहीं है',
        vacioTexto: 'इस कंप्यूटर का कोई भी फ़ोल्डर नेटवर्क पर साझा नहीं है।',
        confirmar: {
          titulo: 'फ़ोल्डर साझा करना बंद करें',
          pregunta: (nombre: string) => `क्या आप “${nombre}” को साझा करना बंद करना चाहते हैं?`,
          efecto:
            'अन्य डिवाइस अब यह फ़ोल्डर नहीं देख पाएँगे। इसकी फ़ाइलें न हटाई जाती हैं और न ही स्थानांतरित की जाती हैं।',
          uac: 'इसके लिए व्यवस्थापक अनुमतियाँ आवश्यक हैं: Windows उपयोगकर्ता खाता नियंत्रण (UAC) की सूचना दिखाएगा, जिसे आपको स्वीकार करना होगा। यदि आप उसे रद्द करते हैं या समय पर उत्तर नहीं देते, तो कुछ भी नहीं बदलेगा।',
          entiendo: 'मैं समझता/समझती हूँ कि व्यवस्थापक अनुमतियाँ माँगी जाएँगी और फ़ोल्डर साझा नहीं रहेगा।',
          boton: 'जारी रखें',
        },
        resultado: {
          quitada: (nombre: string) => `“${nombre}” अब साझा नहीं है।`,
          cancelado: 'Windows की सूचना रद्द कर दी गई: कुछ भी नहीं बदला।',
          tiempo: 'Windows की सूचना स्वीकार करने का समय समाप्त हो गया: कुछ भी नहीं बदला।',
        },
      },
      equipos: {
        copiarIp: 'IP कॉपी करें',
        origen: {
          dns: 'रिवर्स DNS से नाम',
          netbios: 'NetBIOS से नाम',
          mdns: 'mDNS से नाम',
          este_equipo: 'इस कंप्यूटर का नाम',
        },
        estado: {
          enLinea: 'ऑनलाइन',
          soloArp: 'ARP तालिका में दिखा',
          esteEquipo: 'यह कंप्यूटर',
          puerta: 'गेटवे',
          ayudaSoloArp:
            'इस कंप्यूटर ने हाल ही में इससे बात की थी, पर इसने ping का उत्तर नहीं दिया: यह बंद हो सकता है या उत्तर न देता हो।',
        },
        titulo: 'स्थानीय नेटवर्क के डिवाइस',
        ayuda:
          'पढ़ने में इस कंप्यूटर की ARP तालिका (वे डिवाइस जिनसे यह पहले संवाद कर चुका है) का उपयोग होता है: यह तुरंत होता है और नेटवर्क पर कुछ नहीं भेजता।',
        leer: 'नेटवर्क पढ़ें',
        redActiva: 'सक्रिय नेटवर्क',
        perfil: {
          privado: 'निजी नेटवर्क',
          publico: 'सार्वजनिक नेटवर्क',
          dominio: 'डोमेन नेटवर्क',
          desconocido: 'प्रोफ़ाइल अज्ञात',
        },
        publica:
          'सार्वजनिक नेटवर्क में अन्य डिवाइस की खोजबीन नहीं की जाती। Windows में नेटवर्क को निजी करने के लिए: सेटिंग › नेटवर्क और इंटरनेट › गुण › नेटवर्क प्रोफ़ाइल।',
        tunel: 'सक्रिय नेटवर्क एक VPN या टनल है, इसलिए अन्य डिवाइस की खोजबीन नहीं की जाती।',
        ipEsteEquipo: 'इस डिवाइस का IP',
        perfilDesconocido:
          'यह जाँचा नहीं जा सका कि नेटवर्क निजी है या सार्वजनिक, इसलिए अन्य डिवाइस की खोजबीन नहीं की जाती।',
        sinRed: 'खोजबीन के लिए कोई सक्रिय निजी नेटवर्क नहीं है।',
        escanear: 'डिवाइस खोजें',
        progreso: (hechos: number, total: number) => `${total} में से ${hechos} पते जाँचे गए…`,
        escaneoListo: (cantidad: number, red: string) =>
          `${red} में खोज पूरी हुई: सूची में ${cantidad} डिवाइस हैं।`,
        escaneoCancelado: (hechos: number, total: number) =>
          `${total} में से ${hechos} पते जाँचने के बाद खोज रद्द कर दी गई।`,
        vacioTitulo: 'दिखाने के लिए कोई डिवाइस नहीं',
        vacioTexto:
          'नेटवर्क पर कुछ भेजे बिना वे डिवाइस देखने के लिए, जिन्हें यह कंप्यूटर पहले से जानता है, “नेटवर्क पढ़ें” दबाएँ। यदि आप पहले ही पढ़ चुके हैं, तो “डिवाइस खोजें” आज़माएँ।',
        col: {
          estado: 'स्थिति',
          ip: 'IP पता',
          nombre: 'नाम',
          mac: 'MAC',
          fabricante: 'निर्माता',
        },
        ping: 'पिंग करें',
        verCarpetas: 'फ़ोल्डर देखें',
        confirmar: {
          nombres:
            'नाम पता करने के लिए नाम की पूछताछ (DNS, NetBIOS और mDNS) केवल मिले हुए कंप्यूटरों को भेजी जाती है। एक बार में 16 और अधिकतम 40 पते प्रति सेकंड।',
          titulo: 'अपने नेटवर्क में डिवाइस खोजें',
          texto: (red: string, cantidad: number) =>
            `डिवाइस खोजने के लिए ${red} के ${cantidad} पतों में से प्रत्येक पर, गति सीमित रखते हुए, एक के बाद एक पिंग भेजा जाएगा।`,
          adaptador: (nombre: string) => `नेटवर्क एडाप्टर: ${nombre}।`,
          limites:
            'केवल आपका सक्रिय निजी नेटवर्क खंगाला जाता है (अधिकतम 254 पते)। कोई पोर्ट नहीं जाँचा जाता और किसी डिवाइस में प्रवेश नहीं किया जाता। आप कभी भी रद्द कर सकते हैं।',
          boton: 'डिवाइस खोजें',
        },
      },
      ping: {
        resultado: (recibidos: number, enviados: number, media: number) =>
          `${enviados} में से ${recibidos} उत्तर · औसत ${media} ms`,
        sinRespuesta: (enviados: number) => `${enviados} में से 0 · कोई उत्तर नहीं`,
      },
      recursos: {
        titulo: (ip: string) => `${ip} के साझा फ़ोल्डर`,
        vacio: 'यह डिवाइस कोई दिखाई देने वाला फ़ोल्डर साझा नहीं करता।',
        ayuda:
          'वे फ़ाइल एक्सप्लोरर में खुलते हैं। यदि डिवाइस उपयोगकर्ता नाम और पासवर्ड माँगता है, तो उन्हें Windows माँगता है, यह एप्लिकेशन नहीं।',
        abrir: 'खोलें',
        fallo: {
          denegado: 'क्रेडेंशियल के बिना यह डिवाइस अपने फ़ोल्डर देखने नहीं देता।',
          inaccesible: 'डिवाइस से कनेक्ट नहीं हो सका।',
          error: 'उस डिवाइस के फ़ोल्डर की जानकारी नहीं ली जा सकी।',
        },
      },
      velocidad: {
        titulo: 'स्पीड टेस्ट',
        ayuda: (mb: number) =>
          `आपके इंटरनेट कनेक्शन की लेटेंसी, डाउनलोड और अपलोड गति मापता है। इसमें लगभग ${mb} MB डेटा लगता है।`,
        medir: 'गति मापें',
        fases: {
          latencia: 'लेटेंसी मापी जा रही है…',
          bajada: 'डाउनलोड गति मापी जा रही है…',
          subida: 'अपलोड गति मापी जा रही है…',
        },
        latencia: 'लेटेंसी',
        bajada: 'डाउनलोड',
        subida: 'अपलोड',
        cancelada: 'माप रद्द कर दिया गया: अब तक जो मापा गया, वही दिखाया गया है।',
        incompleta: 'एक माप अपनी समय-सीमा तक पहुँच गया: वह मान लगभग है।',
        confirmar: {
          titulo: 'गति मापें',
          texto: (bajada: number, subida: number, total: number) =>
            `Cloudflare (speed.cloudflare.com) से लगभग ${bajada} MB डाउनलोड और लगभग ${subida} MB अपलोड किया जाएगा: कुल लगभग ${total} MB डेटा। यदि आपके कनेक्शन में डेटा सीमा है, तो इस खपत का ध्यान रखें।`,
          privacidad:
            'आपका कोई भी डेटा नहीं भेजा जाता: अपलोड होने वाला डेटा केवल शून्य है। आप कभी भी रद्द कर सकते हैं।',
          boton: 'मापें',
        },
      },
    },
    usoDisco: {
      mapa: {
        ayuda:
          'प्रत्येक ब्लॉक एक फ़ोल्डर या फ़ाइल है और उसका क्षेत्रफल उसके घेरे गए स्थान के अनुपात में है। किसी फ़ोल्डर में जाने के लिए उस पर क्लिक करें, और लौटने के लिए “एक स्तर ऊपर” या ऊपर के पथ का उपयोग करें। रंग फ़ाइल का प्रकार बताते हैं।',
        subir: 'एक स्तर ऊपर',
        entrar: 'इस फ़ोल्डर में जाएँ',
        camino: 'आप कहाँ हैं',
        sinBloques: 'यहाँ बनाने के लिए कुछ नहीं है: फ़ोल्डर खाली है या उसमें सब कुछ बहुत छोटा है।',
        tipos: 'फ़ाइल प्रकार के अनुसार रंग',
        seleccion: (nombre: string, tamano: string, delActual: string, deTotal: string) =>
          `${nombre}: ${tamano} (वर्तमान फ़ोल्डर का ${delActual}, कुल का ${deTotal})`,
        bloque: (nombre: string, tamano: string, porcentaje: string) =>
          `${nombre}, ${tamano}, ${porcentaje}`,
      },
      explicacionResumen: 'जगह कौन घेरता है: केवल नाम और आकार पढ़ता है, कुछ नहीं बदलता',
      explicacion:
        'दिखाता है कि ड्राइव या फ़ोल्डर में जगह क्या लेता है। वह केवल नाम और आकार पढ़ता है (सामग्री कभी नहीं), लिंक या जंक्शन का अनुसरण नहीं करता और अलग प्रोसेस में चलता है। वह कुछ भी हटाता, हिलाता या बदलता नहीं है।',
      unidades: 'ड्राइव',
      unidad: (ruta, etiqueta) => (etiqueta ? `${ruta} ${etiqueta}` : ruta),
      espacioUnidad: (libre, total) => `${total} में से ${libre} खाली`,
      sinUnidades: 'ड्राइव की सूची पढ़ी नहीं जा सकी। आप कोई फ़ोल्डर चुन सकते हैं।',
      elegirCarpeta: 'फ़ोल्डर चुनें…',
      analizando: 'विश्लेषण हो रहा है…',
      leyendo: 'पढ़ा जा रहा है',
      progreso: (archivos, carpetas, bytes) => `${archivos} फ़ाइलें · ${carpetas} फ़ोल्डर · ${bytes}`,
      cancelar: 'रद्द करें',
      cancelado: 'विश्लेषण रद्द किया गया।',
      resumen: (total, archivos, carpetas) => `${archivos} फ़ाइलों और ${carpetas} फ़ोल्डरों में ${total}`,
      duracion: (segundos) => `इसमें ${segundos} s लगे।`,
      vistas: {
        mapa: 'मानचित्र',
        circular: 'वृत्ताकार',
        arbol: 'ट्री',
        carpetas: 'फ़ोल्डर',
        archivos: 'फ़ाइलें',
        extensiones: 'एक्सटेंशन',
      },
      arbolAyuda:
        'आकार के अनुसार क्रमबद्ध। केवल वे फ़ोल्डर और फ़ाइलें दिखाई जाती हैं जिनका वज़न कुल का कम से कम 0.5% है; बाकी “अन्य” में जोड़ दिया जाता है।',
      carpetasAyuda:
        'अपने स्वयं के सबसे अधिक वज़न वाले 50 फ़ोल्डर: उनमें सीधे मौजूद फ़ाइलों का वज़न, उपफ़ोल्डरों को छोड़कर।',
      archivosAyuda: 'सबसे बड़ी 50 फ़ाइलें।',
      extensionesAyuda: 'सबसे अधिक जगह लेने वाले 20 एक्सटेंशन; बाकी “अन्य एक्सटेंशन” में जाते हैं।',
      col: {
        tipo: 'प्रकार',
        uso: 'स्थान का उपयोग',
        nombre: 'नाम',
        tamano: 'आकार',
        porcentaje: 'कुल का',
        archivos: 'फ़ाइलें',
        ruta: 'पथ',
        extension: 'एक्सटेंशन',
      },
      otros: (n) => `अन्य (${n} छोटी फ़ाइलें)`,
      sinExtension: '(बिना एक्सटेंशन)',
      otrasExtensiones: 'अन्य एक्सटेंशन',
      expandir: (nombre) => `${nombre} को फैलाएँ`,
      contraer: (nombre) => `${nombre} को समेटें`,
      abrir: 'Explorer में खोलें',
      copiar: 'पथ कॉपी करें',
      denegada: 'पढ़ा नहीं जा सका',
      avisos: {
        enlaces: (n) => `${n} लिंक या जंक्शन का अनुसरण नहीं किया गया और उन्हें 0 गिना गया है।`,
        denegados: (n) =>
          `${n} आइटम पढ़े नहीं जा सके (अनुमति नहीं थी, या विश्लेषण के दौरान बदल गए)। एडमिनिस्ट्रेटर अधिकारों के बिना कुछ सिस्टम फ़ोल्डर नहीं पढ़े जा सकते: यह टूल उन्हें नहीं माँगता।`,
        enlacesDuros: (n) => `हार्ड-लिंक वाली फ़ाइलों के ${n} अतिरिक्त नाम दो बार नहीं गिने गए।`,
        enlacesDurosIncompleto:
          'हार्ड लिंक इतने अधिक थे कि रजिस्ट्री भर गई: कुल में कोई फ़ाइल दो बार गिनी जा सकती है।',
        truncado: 'अधिकतम गहराई पूरी हो गई: कुछ फ़ोल्डर गिने नहीं गए।',
        tamanoLogico:
          'आकार तार्किक हैं (प्रत्येक फ़ाइल जो बताती है), डिस्क पर उपयोग की गई जगह नहीं: केवल-ऑनलाइन OneDrive फ़ाइलें, संपीड़ित फ़ाइलें और स्पार्स फ़ाइलें अलग हो सकती हैं।',
        verEnlaces: 'जिन लिंक का अनुसरण नहीं किया गया उन्हें दिखाएँ',
      },
      limpieza: {
        titulo: 'जगह खाली करें',
        texto:
          'यह टूल केवल नापता है। अस्थायी फ़ाइलें और दोबारा बन सकने वाले कैश, या अनुपयोगी सेवा संस्करण हटाने के लिए, पहले से मौजूद इन विकल्पों का उपयोग करें:',
        temporales: 'डिस्क सफ़ाई',
        versiones: 'अनुपयोगी संस्करण (सेवाएँ)',
      },
      vacio: {
        titulo: 'अभी कोई विश्लेषण नहीं',
        texto: 'यह देखने के लिए कि जगह क्या लेता है, कोई ड्राइव या फ़ोल्डर चुनें। कुछ भी बदला नहीं जाता।',
      },
      sinContenido: {
        titulo: 'गिनने के लिए कुछ नहीं',
        texto: 'इस फ़ोल्डर में कोई पढ़ी जा सकने वाली फ़ाइल नहीं है।',
      },
    },
    diffCarpetas: {
      explicacionResumen: 'दो फ़ोल्डरों की तुलना करता है, उनमें कुछ नहीं बदलता',
      explicacion:
        'दो फ़ोल्डरों की तुलना करता है, उनमें कुछ भी बदले बिना: क्या केवल एक में है, केवल दूसरे में है और क्या भिन्न है। वह लिंक का अनुसरण नहीं करता और अलग प्रोसेस में चलता है।',
      carpetaA: 'फ़ोल्डर A',
      carpetaB: 'फ़ोल्डर B',
      elegir: 'फ़ोल्डर चुनें',
      sinElegir: 'चुना नहीं गया',
      comparar: 'तुलना करें',
      comparando: 'तुलना हो रही है…',
      cancelar: 'रद्द करें',
      cancelada: 'तुलना रद्द की गई।',
      iguales: 'दोनों फ़ोल्डर समान हैं।',
      grupoSoloA: 'केवल A में',
      grupoSoloB: 'केवल B में',
      grupoDistintos: 'भिन्न',
      grupo: (nombre, n) => `${nombre} (${n})`,
      vacio: 'कोई नहीं',
      resumen: (a, b, iguales) => `A: ${a} फ़ाइलें · B: ${b} फ़ाइलें · ${iguales} समान`,
      truncado: 'एक सीमा पूरी हो गई (फ़ाइलें, गहराई या आकार): सूची पूरी नहीं है।',
      recortado: (mostrados, total) => `दिखाई गई फ़ाइलों से अधिक फ़ाइलें हैं (${total} में से ${mostrados})।`,
      sinComparar: (n) => `समान आकार वाली ${n} बड़ी फ़ाइलों की सामग्री से तुलना नहीं की गई।`,
      omitidos: (n) => `${n} लिंक, जंक्शन या विशेष आइटम छोड़े गए।`,
      motivoTamano: 'भिन्न आकार',
      motivoContenido: 'समान आकार, भिन्न सामग्री',
      tamano: (a, b) => `A: ${a} · B: ${b}`,
      elegirArchivo: 'उसका अंतर देखने के लिए सूची से कोई “भिन्न” फ़ाइल चुनें।',
      soloEnUno: (lado) => `यह फ़ाइल केवल ${lado} में मौजूद है।`,
      cargando: 'फ़ाइलें पढ़ी जा रही हैं…',
      binario: 'फ़ाइलें भिन्न हैं, पर वे पाठ नहीं हैं: अंतर नहीं दिखाया जाता।',
      sensible:
        'संवेदनशील फ़ाइल (.env, कुंजियाँ या वास्तविक डेटा): वह भिन्न है, पर उसकी सामग्री नहीं दिखाई जाती। आप उसे एडिटर में खोल सकते हैं, जो सुदृढ़ पुष्टि माँगता है।',
      tope: (kb) => `फ़ाइलें भिन्न हैं, पर वे ${kb} KB से बड़ी हैं: पाठ का अंतर नहीं दिखाया जाता।`,
      demasiadoDistinto: 'फ़ाइलें इतनी अलग हैं कि पंक्ति-दर-पंक्ति अंतर नहीं दिखाया जाता।',
      saltos: { lf: 'LF', crlf: 'CRLF', mixto: 'मिश्रित पंक्ति-अंत', ninguno: 'पंक्ति-अंत नहीं' },
      saltosDistintos: (a, b) => `पंक्ति-अंत: A में ${a} है और B में ${b}।`,
      soloSaltos: 'पंक्तियों का पाठ समान है: केवल पंक्ति-अंत (फ़ाइल के अंत वाले सहित) या BOM बदला है।',
      resumenArchivo: (agregadas, quitadas) => `${agregadas} पंक्तियाँ जोड़ी गईं, ${quitadas} हटाई गईं`,
      truncadoArchivo: 'केवल पहली पंक्तियाँ दिखाई गई हैं।',
      lineasIguales: (n) => `… ${n} समान पंक्तियाँ …`,
      abrirA: 'A को एडिटर में खोलें',
      abrirB: 'B को एडिटर में खोलें',
      atajos: '↑ ↓ से आगे बढ़ें, अंतर देखने के लिए Enter, रद्द करने के लिए Esc।',
      listaAria: (grupo) => `फ़ाइलें: ${grupo}`,
      detalleAria: 'फ़ाइल के अंतर',
    },
    clienteHttp: {
      mas: 'और',
      pestanas: {
        etiqueta: 'HTTP क्लाइंट के अनुभाग',
        peticion: 'अनुरोध',
        coleccion: 'कलेक्शन',
        historial: 'इतिहास',
        entornos: 'परिवेश',
      },
      entorno: 'परिवेश',
      sinEntorno: 'कोई परिवेश नहीं',
      metodo: 'मेथड',
      url: 'URL',
      urlPlaceholder: 'https://api.example.test/path या {{base}}/path',
      enviar: 'भेजें',
      enviarAtajo: 'भेजें (Ctrl+Enter)',
      cancelar: 'रद्द करें',
      nueva: 'नया',
      guardar: 'कलेक्शन में सहेजें',
      nombre: 'नाम',
      nombrePlaceholder: 'अनुरोध का नाम',
      guardada: 'अनुरोध सहेजा गया',
      ayudaVariables: 'चुने हुए परिवेश से मान लेने के लिए {{variable}} का उपयोग करें।',
      secciones: {
        params: 'पैरामीटर',
        cabeceras: 'हेडर',
        cuerpo: 'बॉडी',
        auth: 'प्रमाणीकरण',
        opciones: 'विकल्प',
      },
      par: {
        clave: 'नाम',
        valor: 'मान',
        agregar: 'पंक्ति जोड़ें',
        quitar: 'पंक्ति हटाएँ',
        activa: 'पंक्ति चालू',
        falta: 'गोपनीय मान गायब है: भेजने के लिए उसे लिखें।',
      },
      cuerpo: {
        tipo: 'बॉडी का प्रकार',
        ninguno: 'कोई नहीं',
        json: 'JSON',
        form: 'फ़ॉर्म (urlencoded)',
        multipart: 'Multipart (केवल पाठ)',
        raw: 'कच्चा पाठ',
        tipoContenido: 'Content-Type',
        texto: 'सामग्री',
        multipartAyuda: 'केवल पाठ फ़ील्ड: डिस्क की कोई फ़ाइल नहीं भेजी जाती।',
      },
      auth: {
        tipo: 'प्रकार',
        ninguna: 'कोई नहीं',
        bearer: 'Bearer',
        basic: 'Basic',
        apikey: 'API कुंजी',
        token: 'टोकन',
        usuario: 'उपयोगकर्ता',
        clave: 'पासवर्ड',
        nombre: 'हेडर या पैरामीटर का नाम',
        en: 'यहाँ भेजें',
        cabecera: 'हेडर',
        query: 'क्वेरी स्ट्रिंग',
        ayuda:
          'मान सिस्टम द्वारा एन्क्रिप्ट करके रखा जाता है; कलेक्शन, इतिहास और परिवेश केवल उसका संदर्भ रखते हैं।',
      },
      secreto: {
        guardado: 'सहेजा गया (एन्क्रिप्टेड)। बदलने के लिए लिखें।',
        mostrar: 'दिखाएँ',
        ocultar: 'छिपाएँ',
        quitar: 'हटाएँ',
        valor: 'सहेजा गया मान',
        porNombre: 'इसे एन्क्रिप्ट करके सहेजा जाएगा क्योंकि नाम किसी गोपनीय मान जैसा लगता है।',
      },
      opciones: {
        plazo: 'समय-सीमा (सेकंड)',
        plazoAyuda: '1 से 120 सेकंड तक।',
        ignorarCert: 'इस अनुरोध के लिए प्रमाणपत्र की त्रुटियाँ अनदेखी करें',
        ignorarAviso:
          'खतरनाक: कनेक्शन का सत्यापन नहीं होता। यह केवल इस अनुरोध और उसके होस्ट पर लागू होता है। WolfCore की .test साइटें पहले से अपनी CA से सत्यापित हैं।',
        limites:
          'अधिकतम 10 MB का उत्तर और अधिकतम 10 रीडायरेक्ट। कोई सहेजी गई कुकी नहीं और कोई सिस्टम प्रॉक्सी नहीं।',
      },
      respuesta: {
        enviando: 'भेजा जा रहा है…',
        estado: 'स्थिति',
        tiempo: 'समय',
        tamano: 'आकार',
        cuerpo: 'बॉडी',
        cabeceras: 'हेडर',
        redirecciones: 'रीडायरेक्ट',
        vacioTitulo: 'अभी कोई उत्तर नहीं',
        vacioTexto: 'URL लिखें और भेजें दबाएँ। अनुरोध WolfCore Dev से निकलता है।',
        binario: (bytes, tipo) => `${bytes} बाइट का बाइनरी, प्रकार ${tipo || 'अज्ञात'}।`,
        sinCuerpo: 'उत्तर में कोई बॉडी नहीं है।',
        truncada: 'उत्तर 10 MB से अधिक था: उसे काट दिया गया और वह अधूरा है।',
        parcial: (mostrados) => `पहले ${mostrados} वर्ण दिखाए जा रहे हैं।`,
        sinRedirecciones: 'कोई रीडायरेक्ट नहीं हुआ।',
        salto: (n) => `छलाँग ${n}`,
        urlFinal: 'अंतिम URL',
        certIgnorado: 'इस अनुरोध के लिए प्रमाणपत्र की त्रुटियाँ अनदेखी की गईं।',
        caWolf: 'WolfCore Dev की CA से सत्यापित।',
        copiar: 'बॉडी कॉपी करें',
        copiado: 'बॉडी कॉपी की गई',
        formato: 'फ़ॉर्मेट किया गया JSON',
        crudo: 'मूल पाठ',
      },
      curl: {
        copiar: 'curl के रूप में कॉपी करें',
        incluir: 'क्रेडेंशियल शामिल करें',
        incluirAyuda:
          'अचयनित होने पर गोपनीय मान <secreto> के रूप में निकलते हैं। चयनित होने पर कमांड में वास्तविक क्रेडेंशियल होते हैं।',
        copiado: 'curl कमांड कॉपी की गई',
        importar: 'curl इम्पोर्ट करें',
        importarTitulo: 'curl कमांड इम्पोर्ट करें',
        importarAyuda:
          'curl कमांड पेस्ट करें। उसे केवल पाठ के रूप में पढ़ा जाता है: कुछ भी चलाया नहीं जाता। क्रेडेंशियल एन्क्रिप्टेड स्टोर में जाते हैं।',
        importarPlaceholder:
          "curl -X POST https://api.example.test/path -H 'Accept: application/json'",
        importarBoton: 'इम्पोर्ट करें',
        importada: 'अनुरोध कलेक्शन में इम्पोर्ट किया गया',
        avisos: {
          opcion_ignorada: (d) => `विकल्प अनदेखा किया गया: ${d}`,
          archivo_ignorado: (d) => `डिस्क की फ़ाइलें नहीं पढ़ी जातीं: ${d}`,
          inseguro_ignorado:
            '-k/--insecure को अनदेखा किया गया। यदि आपको इसकी ज़रूरत है, तो «प्रमाणपत्र की त्रुटियाँ अनदेखी करें» को हाथ से चालू करें।',
          comando_cortado: 'शेल ऑपरेटर (|, ;, &, >) के बाद का सब कुछ अनदेखा किया गया।',
          sin_evaluar:
            'पाठ में $(…), बैकटिक या शेल वेरिएबल थे: उनका मूल्यांकन नहीं किया जाता और वे पाठ ही रहते हैं।',
          url_sin_esquema: 'URL में स्कीम नहीं थी: http:// का उपयोग किया गया।',
          varias_urls: (d) => `एक अतिरिक्त आर्गुमेंट अनदेखा किया गया: ${d}`,
          cabecera_invalida: (d) => `एक अमान्य हेडर अनदेखा किया गया: ${d}`,
          secretos_guardados:
            'इम्पोर्ट किए गए क्रेडेंशियल एन्क्रिप्ट करके सहेजे गए; कलेक्शन केवल उनका संदर्भ रखता है।',
        },
      },
      coleccion: {
        vacioTitulo: 'कलेक्शन खाली है',
        vacioTexto: 'किसी अनुरोध को हाथ के पास रखने के लिए उसे सहेजें या कोई curl कमांड इम्पोर्ट करें।',
        abrir: 'खोलें',
        borrar: 'हटाएँ',
        borrada: 'अनुरोध हटाया गया',
      },
      historial: {
        vacioTitulo: 'कोई इतिहास नहीं',
        vacioTexto: 'अंतिम 100 अनुरोध यहाँ क्रेडेंशियल के बिना रहते हैं: संवेदनशील हेडर *** के रूप में दिखते हैं।',
        abrir: 'खोलें',
        limpiar: 'इतिहास साफ़ करें',
        sinRespuesta: 'कोई उत्तर नहीं',
      },
      entornos: {
        vacioTitulo: 'कोई परिवेश नहीं',
        vacioTexto:
          'परिवेश {{base}} या {{token}} जैसे वेरिएबल परिभाषित करता है। गोपनीय चिह्नित वेरिएबल एन्क्रिप्ट करके सहेजे जाते हैं।',
        nuevo: 'नया परिवेश',
        nombre: 'परिवेश का नाम',
        variable: 'वेरिएबल',
        valor: 'मान',
        secreta: 'गोपनीय',
        agregar: 'वेरिएबल जोड़ें',
        quitar: 'वेरिएबल हटाएँ',
        guardar: 'परिवेश सहेजें',
        guardado: 'परिवेश सहेजा गया',
        borrar: 'परिवेश हटाएँ',
        borrado: 'परिवेश हटाया गया',
        usar: 'इस परिवेश का उपयोग करें',
        activo: 'सक्रिय',
        sinNombre: 'परिवेश के लिए एक नाम लिखें।',
      },
    },
    imagenes: {
      nombreCaptura: 'screenshot',
      accionRedimensionar: 'आकार बदलें',
      accionVectorizar: 'SVG में वेक्टराइज़ करें',
      accionMejorar: 'AI से बेहतर बनाएँ',
      redimModo: 'आकार कैसे बदलें',
      porPixeles: 'पिक्सेल से',
      porPorcentaje: 'प्रतिशत से',
      porDpi: 'DPI से',
      anchoPx: 'चौड़ाई (px)',
      altoPx: 'ऊँचाई (px)',
      mantener: 'अनुपात बनाए रखें',
      porcentajeEtiqueta: 'प्रतिशत',
      dpiOrigen: 'मूल DPI',
      dpiDestino: 'लक्ष्य DPI',
      sufijoEtiqueta: 'प्रति का प्रत्यय',
      copiaAviso: (s) =>
        `मूल फ़ाइल के पास «${s}» प्रत्यय के साथ एक प्रति सहेजी जाती है। मूल फ़ाइल कभी बदली या अधिलेखित नहीं की जाती; नाम पहले से हो तो (1) जोड़ा जाता है।`,
      tamanoResultado: (a, b) => `परिणाम: ${a}×${b} px`,
      redimensionar: 'आकार बदलें',
      redimensionando: 'आकार बदला जा रहा है…',
      elegirLote: 'कई छवियाँ चुनें…',
      loteElegidas: (n) => `${n} छवियाँ चुनी गईं`,
      loteProgreso: (h, total) => `छवि ${h} / ${total}`,
      loteResumen: (ok, mal) =>
        mal === 0 ? `पूर्ण: ${ok} प्रतियाँ बनीं।` : `पूर्ण: ${ok} प्रतियाँ बनीं और ${mal} में त्रुटि रही।`,
      detener: 'रोकें',
      copiaCreada: (archivo) => `प्रति बनी: ${archivo}`,
      midiendo: 'इस कंप्यूटर की गति मापी जा रही है…',
      tiempoEstimado: (d) => `अनुमानित समय: ${d}`,
      colores: 'रंग',
      detalle: 'विवरण',
      detalleBajo: 'कम',
      detalleMedio: 'मध्यम',
      detalleAlto: 'अधिक',
      vectorizar: 'वेक्टराइज़ करें',
      vectorizando: 'ट्रेस हो रहा है…',
      vectorAviso:
        'ट्रेस करने से पहले छवि की सबसे लंबी भुजा 1200 px तक घटाई जाती है। यह लोगो, चित्रों और कम रंगों वाले स्क्रीनशॉट पर अच्छा काम करता है; फ़ोटो कम सटीक आती है और फ़ाइल बड़ी हो सकती है।',
      trazados: (n) => `${n} पथ`,
      guardarSvg: 'SVG सहेजें',
      errorVectorizar: 'इस छवि को वेक्टराइज़ नहीं किया जा सका (उसमें बहुत अधिक विवरण हो सकता है)।',
      sufijoVectorizada: '-vector',
      mejoraFactor: 'गुणक',
      mejoraTipo: 'छवि का प्रकार',
      tipoFoto: 'फ़ोटो',
      tipoDibujo: 'चित्र',
      mejoraConIa: (gpu) => `AI आपके ग्राफ़िक्स कार्ड (${gpu}) पर चलेगा। कुछ भी इस कंप्यूटर से बाहर नहीं जाता।`,
      avisoNoInstalada:
        'AI सुधार प्रोग्राम स्थापित नहीं है। तब तक पारंपरिक विधि (Lanczos) का उपयोग होता है: यह छवि को बड़ा करती है, लेकिन यह AI नहीं है और नया विवरण नहीं गढ़ती।',
      avisoSinGpu:
        'Vulkan के साथ संगत कोई ग्राफ़िक्स कार्ड नहीं मिला। पारंपरिक विधि (Lanczos) का उपयोग होता है: यह छवि को बड़ा करती है, लेकिन यह AI नहीं है और नया विवरण नहीं गढ़ती।',
      avisoAlterada:
        'सुधार प्रोग्राम स्थापना के बाद बदल गया है, इसलिए उपयोग नहीं हो रहा। पारंपरिक विधि (Lanczos) का उपयोग होता है: यह छवि को बड़ा करती है, लेकिन यह AI नहीं है।',
      mejoraDescarga:
        'आधिकारिक प्रोग्राम (परियोजना की GitHub रिलीज़) का वैकल्पिक डाउनलोड, जिसे उसके SHA-256 फ़िंगरप्रिंट से सत्यापित किया जाता है। यह कुछ ही MB का है और आपकी छवियाँ कंप्यूटर से बाहर नहीं जातीं।',
      instalarMejora: 'सुधार प्रोग्राम स्थापित करें',
      instalandoMejora: 'स्थापित हो रहा है…',
      mejoraHonesta:
        'AI विश्वसनीय लगने वाला विवरण जोड़ता है; जो छवि में था ही नहीं, उसे वापस नहीं लाता। छोटे अक्षरों या चेहरों पर वह नक़्श गढ़ सकता है: कृपया परिणाम जाँच लें।',
      mejorar: 'बेहतर बनाएँ',
      mejorando: 'बेहतर बनाया जा रहा है…',
      cancelarMejora: 'रद्द करें',
      mejoraCancelada: 'सुधार रद्द किया गया।',
      resultadoIa: (s) => `AI से ${s} सेकंड में बेहतर बनाई गई।`,
      resultadoClasico: 'पारंपरिक विधि (Lanczos) से बड़ी की गई। यह AI नहीं है।',
      sufijoMejorada: '-enhanced',
    },
  },
  doctor: {
    revisandoLento: (s: number) =>
      `${s} सेकंड से जाँच जारी है। फ़ायरवॉल और एंटीवायरस की जाँच में 15 सेकंड तक लग सकते हैं।`,
    perfilesFirewall: {
      Private: 'निजी',
      Public: 'सार्वजनिक',
      Domain: 'डोमेन',
      Any: 'कोई भी',
    },
    revisiones: {
      virtualizacion: 'अलग किया गया परिवेश',
      discos: 'डिस्क की सेहत',
    },
    evidencias: {
      proceso_aislado: 'पैकेज: {paquete}',
      copia_aislada: 'अलग की गई प्रति: {ruta}',
      disco_modelo: '{modelo} (डिस्क {numero})',
      disco_estado: 'Windows {estado} स्थिति बता रहा है।',
      disco_operacional: 'संचालन स्थिति: {estado}।',
      disco_errores: 'अनसुधारी त्रुटियाँ: पढ़ने में {lectura} और लिखने में {escritura}।',
      disco_prediccion: 'डिस्क विफलता का पूर्वानुमान दे रही है (SMART)।',
      disco_desgaste: '{desgaste}% घिसावट (सीमा: {umbral}%)।',
      disco_temperatura: 'तापमान {temperatura} °C (सीमा: {limite} °C)।',
      disco_corregidos: 'सुधारी गई पढ़ने की त्रुटियाँ बढ़ी हैं (कुल {cantidad})।',
      texto: '{texto}',
      puerto_dueno: 'पोर्ट {puerto}: {proceso} (PID {pid})',
      puerto_dueno_exe: 'पोर्ट {puerto}: {proceso} (PID {pid}) — {ejecutable}',
      rango_reservado: 'आरक्षित रेंज {desde}-{hasta} ({puerto} सहित)',
      ca_vencida: 'CA की अवधि {dias} दिन पहले समाप्त हो गई',
      ca_por_vencer: 'CA की अवधि {dias} दिनों में समाप्त होगी',
      certificado_vencido: '{dominio} के प्रमाणपत्र की अवधि {dias} दिन पहले समाप्त हो गई',
      certificado_por_vencer: '{dominio} के प्रमाणपत्र की अवधि {dias} दिनों में समाप्त होगी',
      firefox_perfiles: 'भरोसे के बिना Firefox प्रोफ़ाइल:',
      firefox_perfil: '{perfil}',
      firefox_perfil_abierto: '{perfil} (खुला है)',
      firefox_perfil_fuera: '{perfil} (Firefox फ़ोल्डर के बाहर)',
      hosts_ilegible: '{ruta}: पढ़ा नहीं जा सका ({motivo})',
      hosts_codificacion: '{ruta}: {codificacion} एन्कोडिंग',
      hosts_bloques: '{ruta}: WolfCore Dev के {bloques} ब्लॉक',
      hosts_sin_cierre: '{ruta}: WolfCore Dev के एक ब्लॉक में समापन चिह्न नहीं है',
      hosts_faltan: 'hosts में गायब: {dominios}',
      hosts_solo_lectura: '{ruta}: केवल-पठन विशेषता',
      path_repetidas: 'दोहराए गए: {entradas}',
      path_delante: '{entrada} WolfCore Dev के टूल से पहले आता है और उसमें {programa} भी है',
      antivirus_sin_leer: 'एंटीवायरस सक्रिय है; उसके अपवाद पढ़े नहीं जा सके (एडमिनिस्ट्रेटर चाहिए)।',
      antivirus_sin_exclusion: 'एंटीवायरस सक्रिय है और WolfCore Dev का डेटा फ़ोल्डर अपवाद में नहीं है।',
      enlazador_ausente: 'Visual Studio Build Tools के C++ टूल नहीं मिले।',
      vcredist_ausente: 'Microsoft Visual C++ 2015-2022 (x64) इंस्टॉल नहीं है।',
      firewall_no_comprobado: 'फ़ायरवॉल नियम पढ़े नहीं जा सके (एडमिनिस्ट्रेटर की ज़रूरत हो सकती है)।',
      firewall_reglas: 'WolfCore Dev: {propias} · WolfCore परीक्षणों के बचे हुए: {pruebas}',
      firewall_acotadas: 'लोकल नेटवर्क तक सीमित नियम:',
      firewall_ajenas: 'अन्य प्रोग्रामों के नियम:',
      firewall_quitadas: 'हटाए गए नियम जिन्हें बहाल किया जा सकता है:',
    },
    ver: 'देखें',
    verPuertos: 'पोर्ट देखें',
    dialogo: {
      reglas: 'प्रभावित नियम: जिन्हें आप छूना नहीं चाहते उनका चयन हटाएँ।',
      sinSeleccion: 'आगे बढ़ने के लिए कम से कम एक नियम चुनें।',
      reglasNota:
        'आपकी पुष्टि और एडमिनिस्ट्रेटर अनुमति के बिना कुछ नहीं बदलता। यदि कोई नियम दिखाए जाने के बाद बदल गया हो, तो उसे छोड़ दिया जाता है।',
    },
    reparaciones: {
      firewall:
        'उन इनबाउंड फ़ायरवॉल नियमों को एक-एक करके और उनके सटीक नाम से हटाएँ। पहले सुरक्षित रजिस्ट्री कुंजी HKLM\\SOFTWARE\\WolfCoreDev\\Cortafuegos में एक प्रति सहेजी जाती है ताकि उन्हें फिर से बनाया जा सके। अन्य प्रोग्रामों के नियमों को कभी नहीं छुआ जाता।',
      firewall_restaurar:
        'आपके चुने नियमों को सुरक्षित प्रति से (etc/ की फ़ाइल से नहीं) उसी प्रोग्राम, प्रोफ़ाइल, प्रोटोकॉल, पोर्ट और पतों के साथ फिर से बनाएँ जो दिखाए गए हैं। वे प्रोग्राम फिर से नेटवर्क कनेक्शन स्वीकार कर सकेंगे।',
    },
  },
  versiones: {
    soloUltima: 'Composer हमेशा अपने नवीनतम संस्करण में इंस्टॉल होता है।',
    parchePhp: {
      noBorrada: (version: string) =>
        `${version} की प्रति हटाई नहीं जा सकी (शायद कोई फ़ाइल उपयोग में है): वह अब भी पैच फ़ोल्डर में जगह घेर रही है।`,
      titulo: (rama: string, nueva: string) => `PHP ${rama} को ${nueva} पर अपडेट करें`,
      tituloVolver: (rama: string) => `PHP ${rama}: पिछले संस्करण पर लौटें`,
      cargando: 'पैच की जाँच हो रही है…',
      fallaPlan: 'PHP पैच की जाँच नहीं हो सकी',
      versiones: (actual: string, nueva: string) => `वर्तमान संस्करण ${actual}; उपलब्ध ${nueva}।`,
      preparaTexto: 'इसे सत्यापित फ़िंगरप्रिंट के साथ डाउनलोड करके बगल में रखा जाता है। अभी कुछ नहीं बदलता।',
      preparar: 'तैयार करें',
      prepararFallo: 'पैच तैयार नहीं हो सका',
      preparado: (actual: string) =>
        `पैच बगल में तैयार है। आपके साइट तब तक PHP ${actual} का उपयोग करते रहेंगे जब तक आप बदलाव की पुष्टि नहीं करते।`,
      copiaHecha: 'अपडेट तैयार करने से पहले आपकी php.ini और एक्सटेंशन की प्रति बनाई गई।',
      extensionesCopiadas: (lista: string) => `तृतीय-पक्ष एक्सटेंशन पैच में ले जाए गए: ${lista}।`,
      avisosTitulo: 'एक्सटेंशन जो लोड नहीं हो सकते',
      avisoApi: (archivo: string, api: string, apiPhp: string) =>
        `${archivo} को ${api} के लिए संकलित किया गया है और यह PHP ${apiPhp} है: यह लोड नहीं हो सकता। अपने आप कुछ भी सक्रिय या निष्क्रिय नहीं किया जाता।`,
      sitiosAfectados: (rama: string, n: number) =>
        `ये साइट PHP ${rama} का उपयोग करते हैं और पुनः आरंभ होंगे: ${n}`,
      sitiosMas: (n: number) => `और ${n} अन्य`,
      sinSitios: (rama: string) => `कोई साइट PHP ${rama} का उपयोग नहीं करती।`,
      enUso: 'PHP उपयोग में है: उसे रोककर फिर शुरू किया जाएगा।',
      noEnUso: 'PHP बंद है: पुनः आरंभ करने को कुछ नहीं है।',
      comprobacion:
        'बदलने से पहले जाँचा जाता है कि इस संस्करण का कोई php.exe या php-cgi.exe चालू न हो, किसी प्रोजेक्ट का भी नहीं; कोई चालू हो तो कुछ नहीं बदला जाता।',
      unaAnterior: (version: string) =>
        `केवल एक पिछला संस्करण रखा जाता है: बदलने पर ${version} की प्रति हटा दी जाती है।`,
      cambiar: (nueva: string) => `${nueva} पर बदलें`,
      confirmarCambio: 'बदलाव की पुष्टि करें',
      deshacer: 'यदि बीच में कुछ विफल हो, तो सब कुछ पूर्ववत हो जाता है और वर्तमान संस्करण चलता रहता है।',
      cambiado: (rama: string, nueva: string) => `PHP ${rama} अब ${nueva} है।`,
      volver: (anterior: string) => `पिछले संस्करण पर लौटें (${anterior})`,
      confirmarVolver: 'वापसी की पुष्टि करें',
      cambioFallo: 'PHP बदला नहीं जा सका',
      seccionTitulo: 'PHP के पिछले संस्करण पर लौटें',
      seccionFila: (rama: string, actual: string) => `PHP ${rama} (वर्तमान ${actual})`,
    },
    avisoMaven:
      'WolfCore Dev Maven को सीधे JDK के साथ चलाता है और सुरक्षा के लिए .mvn/jvm.config या MAVEN_OPTS वेरिएबल नहीं पढ़ता। यदि आपके प्रोजेक्ट को उनकी ज़रूरत है, तो Maven को टर्मिनल से चलाएँ।',
    avisoRuby:
      'Ruby, Devkit (MSYS2) के बिना और आपके PATH या Windows रजिस्ट्री को छुए बिना इंस्टॉल होता है: कोई इंस्टॉलर नहीं है। जिन नेटिव एक्सटेंशन वाले gem का पहले से बना बाइनरी नहीं है, उन्हें Devkit चाहिए। यह एक मैन्युअल चरण है: प्रोजेक्ट से टर्मिनल खोलें और "ridk install" चलाएँ (यह आपके कंप्यूटर पर MSYS2 इंस्टॉल करता है और इंटरनेट से डाउनलोड करता है)।',
    avisoJdk:
      'Maven और Gradle WolfCore Dev के JDK से चलते हैं, और अभी कोई इंस्टॉल नहीं है। सेवाओं की सूची से Java (Temurin) इंस्टॉल करें।',
    avisoMeilisearch:
      'Meilisearch के प्रत्येक माइनर संस्करण का अपना डेटा होता है। यदि आप किसी दूसरे माइनर संस्करण पर जाते हैं (उदाहरण के लिए 1.58 से 1.59), तो उसके इंडेक्स और MEILISEARCH_KEY नए होंगे: आपको दोबारा इंडेक्स करना होगा और अपने प्रोजेक्ट्स का .env अपडेट करना होगा।',
    servicios: {
      ngrok: 'ngrok',
      meilisearch: 'Meilisearch',
      ruby: 'Ruby',
      maven: 'Maven',
      gradle: 'Gradle',
    },
    anteriores: (n) => `पहले के पैच (${n})`,
  },
  memoria: {
    subtitulos: {
      liviano: 'केवल WolfCore Dev और उसकी सेवाएँ',
      moderado: 'साथ में खुले हुए गैर-महत्वपूर्ण प्रोग्राम भी',
      profundo: 'साथ ही Windows की फ़ाइल कैश',
    },
    etiqueta: 'मेमोरी खाली करें',
    tituloEtiqueta: 'RAM मेमोरी खाली करें',
    liberando: 'खाली की जा रही है…',
    niveles: {
      liviano: 'हल्का',
      moderado: 'मध्यम',
      profundo: 'गहरा',
    },
    queHace: {
      liviano:
        'WolfCore Dev और उसकी सेवाओं की कार्यशील मेमोरी घटाता है; Windows ज़रूरत पड़ने पर उसे फिर से लोड कर लेता है।',
      moderado:
        'ऊपर वाला, साथ ही खुले हुए गैर-महत्वपूर्ण प्रोग्रामों की कार्यशील मेमोरी भी; Windows ज़रूरत पड़ने पर उसे फिर से लोड कर लेता है। कोई प्रोग्राम बंद नहीं होता।',
      profundo: 'ऊपर वाला, साथ ही Windows का फ़ाइल कैश और स्टैंडबाय सूची खाली करता है।',
    },
    requiereAdmin: 'व्यवस्थापक की अनुमति माँगता है',
    calculando: 'गणना हो रही है…',
    noDisponible: 'उपलब्ध नहीं',
    sugerencia:
      'किसी स्तर पर माउस ले जाएँ या उसे फ़ोकस करें, ताकि पता चले कि वह क्या करता है और कितनी मेमोरी खाली करेगा।',
    liberaria: (cantidad: string) => `लगभग ≈ ${cantidad} खाली होगी`,
    liberariaHasta: (cantidad: string) => `अधिकतम ≈ ${cantidad} खाली हो सकती है`,
    procesosCifra: (cantidad: string) => `प्रोसेस से ≈ ${cantidad}`,
    procesosCifraHasta: (cantidad: string) => `प्रोसेस से अधिकतम ≈ ${cantidad}`,
    listaEsperaCifra: (cantidad: string) => `स्टैंडबाय सूची (${cantidad}) खाली मेमोरी बन जाती है`,
    avisoPantallaTitulo: 'फ़ुल स्क्रीन मिली',
    avisoPantalla: 'कोई गेम या ऐप्लिकेशन फ़ुल स्क्रीन में चल रहा है: मेमोरी खाली करने से अटकाव हो सकता है।',
    notaEstimacion:
      'यह इस समय की मेमोरी पर आधारित अनुमान है: वास्तविक मान अलग हो सकता है। कोई प्रोग्राम बंद नहीं होता और कुछ भी नष्ट नहीं होता।',
    notaProfundo:
      'अगली बार उपयोग करने पर प्रोग्राम को ज़रूरी चीज़ें दोबारा लोड करने में थोड़ा अधिक समय लग सकता है।',
    profundoTitulo: 'गहरे मोड में मेमोरी खाली करें',
    profundoTexto:
      'प्रोसेस की मेमोरी, स्टैंडबाय सूची और Windows फ़ाइल कैश खाली किए जाएँगे। कोई प्रोग्राम बंद नहीं होता और कुछ भी नष्ट नहीं होता।',
    confirmarUac:
      'Windows व्यवस्थापक की अनुमति वाली एक विंडो (UAC) दिखाएगा, जिसे जारी रखने के लिए आपको स्वीकार करना होगा। यदि आप उसे रद्द करते हैं, तो केवल प्रोसेस खाली होंगे।',
    continuar: 'जारी रखें',
    cancelar: 'रद्द करें',
    aumentoTitulo: 'अभी मापी गई बढ़ोतरी',
    nivelAplicado: (nivel: string) => `लागू किया गया स्तर: ${nivel}।`,
    antes: 'पहले उपलब्ध मेमोरी',
    despues: 'बाद में उपलब्ध मेमोरी',
    aumentoDisponible: 'उपलब्ध मेमोरी में बढ़ोतरी',
    aumentoLibre: 'खाली मेमोरी में बढ़ोतरी',
    procesos: (vaciados: number, omitidos: number) =>
      `खाली किए गए प्रोसेस: ${vaciados}। छोड़े गए: ${omitidos}।`,
    purga: {
      hecha: 'स्टैंडबाय सूची और फ़ाइल कैश खाली कर दिए गए।',
      cancelada: 'व्यवस्थापक की अनुमति रद्द कर दी गई: केवल प्रोसेस खाली किए गए।',
      tiempo: 'व्यवस्थापक की अनुमति का समय पर उत्तर नहीं मिला: केवल प्रोसेस खाली किए गए।',
      sinCache: 'स्टैंडबाय सूची खाली हो गई, लेकिन Windows फ़ाइल कैश खाली नहीं कर सका।',
      error: 'स्टैंडबाय सूची खाली नहीं की जा सकी: केवल प्रोसेस खाली किए गए।',
    },
    notaResultado:
      '“उपलब्ध” का मतलब खाली मेमोरी और Windows की स्टैंडबाय सूची का योग है। यह अभी मापा गया मान है: Windows उस मेमोरी का तुरंत फिर उपयोग कर लेता है, इसलिए कोई दूसरा प्रोग्राम माँगते ही यह फिर घट सकता है।',
    cerrar: 'बंद करें',
  },
  guias: {
    tunelesManuales: {
      titulo: 'मैन्युअल टनल: फ़ोल्डर और FTP',
      intro:
        'जो WolfCore Dev आपके लिए नहीं खोलता, उसके लिए आप cloudflared या ngrok से खुद टनल चला सकते हैं। हर कमांड आपके कंप्यूटर का एक पोर्ट इंटरनेट पर प्रकाशित करता है: ज़रूरत भर ही इस्तेमाल करें और Ctrl+C से बंद करें।',
      carpetaTitulo: 'वेब पर फ़ोल्डर साझा करें',
      carpetaServir: '1. फ़ोल्डर को लोकल पोर्ट पर चलाएँ (केवल 127.0.0.1):',
      carpetaTunel: '2. cloudflared (मुफ़्त, बिना खाते) या ngrok (खाता और टोकन चाहिए) से टनल खोलें:',
      carpetaAviso:
        'लिंक वाला कोई भी फ़ोल्डर की सारी सामग्री देख सकता है। पासवर्ड, कुंजियों या .env फ़ाइलों वाली कोई चीज़ साझा न करें। सुरक्षित और समय-सीमा वाले साझाकरण के लिए टूल › साझा करें का उपयोग करें।',
      ftpTitulo: 'FTP सर्वर को उपलब्ध कराना (TCP)',
      ftpTcp:
        'FTP वेब नहीं है: यह TCP इस्तेमाल करता है। cloudflared का मुफ़्त टनल (trycloudflare.com) केवल HTTP आगे भेजता है, इसलिए यह FTP के लिए काम नहीं करता। ngrok में TCP सक्षम खाता चाहिए (सत्यापन कार्ड माँगा जा सकता है)। cloudflared में आपके अपने डोमेन का टनल और दूसरे छोर पर cloudflared access tcp चाहिए।',
      ftpClaro:
        'FTP एन्क्रिप्टेड नहीं है: उपयोगकर्ता नाम और पासवर्ड इंटरनेट पर खुले रूप में जाते हैं। बाद में हटाया जा सकने वाला परीक्षण खाता इस्तेमाल करें, असली सर्वर का कभी नहीं।',
      ftpPasivo:
        'इसके अलावा FTP अलग डेटा पोर्ट (पैसिव मोड) खोलता है: टनल से केवल एक पोर्ट लगभग कभी काफ़ी नहीं होता। हो सके तो SFTP इस्तेमाल करें या फ़ोल्डर को वेब पर साझा करें।',
      ftpEjemplo: 'ngrok के साथ उदाहरण (आपके परीक्षण FTP का पोर्ट 2121):',
      nota: 'WolfCore Dev ने इन कमांड को असली सेवाओं पर नहीं परखा है: कुछ बदला हो तो cloudflared और ngrok के दस्तावेज़ देखें।',
    },
    plantillasTuneles: {
      plantillas: {
        tcpAviso:
          'चेतावनी: टनल खुला रहने तक वह पोर्ट इंटरनेट से पहुँच योग्य रहता है। काम पूरा होते ही उसे बंद कर दें।',
        httpTitulo: 'वेब पेज (HTTP)',
        http: 'यह WolfCore Dev आपके लिए करता है: अपनी साइट खोलें और “साझा करें” चुनें। कोई भी प्रदाता चलेगा; Cloudflare क्विक सबसे आसान है।',
        tcpTitulo: 'कोई भी पोर्ट (TCP)',
        tcp: 'वेब के अलावा अपनी सेवा के लिए। केवल TCP टनल वाले प्रदाता इसे देते हैं (ngrok सत्यापित खाते और प्लान के अनुसार; Tailscale आपके निजी नेटवर्क में)। 8080 की जगह अपना पोर्ट लिखें।',
        ftpTitulo: 'परीक्षण FTP',
        ftp: 'FTP डेटा के लिए दूसरा चैनल इस्तेमाल करता है: TCP टनल से वह केवल निष्क्रिय (passive) मोड और स्थिर डेटा पोर्ट के साथ चलता है, और पासवर्ड बिना एन्क्रिप्शन के जाता है। परीक्षण के लिए खाली साइट इस्तेमाल करें; संभव हो तो SFTP (SSH) चुनें।',
        bdTitulo: 'डेटाबेस',
        bd: 'किसी भरोसेमंद व्यक्ति को थोड़ी देर डेटा दिखाने के लिए उपयोगी। इंटरनेट पर खुले डेटाबेस पर तुरंत लॉगिन के प्रयास होने लगते हैं: मज़बूत पासवर्ड, केवल-पठन उपयोगकर्ता का उपयोग करें और काम खत्म होते ही टनल बंद करें। निजी नेटवर्क और भी बेहतर है।',
        sshTitulo: 'SSH',
        ssh: 'इससे बाहर से इस कंप्यूटर में लॉगिन किया जा सकता है। इसे केवल कुंजियों या मज़बूत पासवर्ड के साथ इस्तेमाल करें और काम खत्म होते ही टनल बंद करें। Cloudflare में जुड़ने वाले को cloudflared चाहिए; ngrok में TCP के लिए सत्यापित खाता चाहिए।',
      },
      proveedores: {
        cloudflareRapido:
          'Cloudflare क्विक: केवल HTTP/HTTPS और बिना खाते के। हर उपयोग पर पता बदलता है और उपलब्धता की कोई गारंटी नहीं। यह TCP, FTP, डेटाबेस या SSH के लिए उपयोगी नहीं।',
        cloudflareNombre:
          'Cloudflare नामित: Cloudflare पर खाता और डोमेन चाहिए। यह HTTP प्रकाशित करता है; SSH या TCP के लिए जुड़ने वाले को Cloudflare Access के साथ cloudflared (या WARP) इस्तेमाल करना होगा: यह ऐसा सार्वजनिक पोर्ट नहीं जिसे कोई भी क्लाइंट खोल सके।',
        ngrok:
          'ngrok: HTTP मुफ़्त खाते से चलता है। TCP टनल (SSH, डेटाबेस, FTP) के लिए सत्यापित खाता चाहिए और सीमाएँ प्लान पर निर्भर हैं। पता और पोर्ट बदल सकते हैं।',
        expose:
          'Expose: HTTP आपके खाते से चलता है। TCP टनल प्लान पर निर्भर हैं: उन पर निर्भर होने से पहले उसका दस्तावेज़ देखें।',
        tailscale:
          'Tailscale: Serve केवल आपके निजी नेटवर्क के उपकरणों के साथ साझा करता है (दूसरे उपकरण में भी Tailscale हो तो SSH, डेटाबेस और FTP के लिए ठीक)। Funnel इंटरनेट पर प्रकाशित करता है और मुख्यतः HTTPS के लिए है।',
      },
      valores: {
        si: 'हाँ',
        no: 'नहीं',
        cond: 'शर्तों के साथ',
      },
      titulo: 'वेब पेज के अलावा कुछ साझा करना',
      ahora:
        'आज WolfCore Dev आपकी साइटों के लिए HTTP टनल खोलता है। TCP, FTP, डेटाबेस और SSH के लिए यह मार्गदर्शिका वह कमांड देती है जिसे आप अपने टर्मिनल में चलाते हैं: WolfCore Dev उसे नहीं चलाता और आपके लिए कोई पोर्ट नहीं खोलता।',
      matrizTitulo: 'प्रत्येक प्रदाता क्या अनुमति देता है?',
      colProveedor: 'प्रदाता',
      colBd: 'डेटाबेस',
      leyenda:
        'शर्तों के साथ: यह आपके प्लान या खाते पर, या इस पर निर्भर करता है कि जुड़ने वाला भी कोई प्रोग्राम इस्तेमाल करे या आपके निजी नेटवर्क में हो। हर प्रदाता का नोट पढ़ें।',
      comandoNota: 'इसे स्वयं अपने टर्मिनल में चलाएँ; WolfCore Dev इसे नहीं चलाता।',
      seguridad:
        'मज़बूत पासवर्ड के बिना डेटाबेस, SSH या FTP को इंटरनेट पर साझा न करें और न ही उसे खुला छोड़ें: काम खत्म होते ही बंद करें। संभव हो तो Tailscale जैसे निजी नेटवर्क का उपयोग करें।',
    },
    tuneles: { titulo: 'टनल गाइड', copiar: 'कमांड कॉपी करें' },
    http: {
      buscar: 'संख्या, नाम या पाठ से खोजें',
      familia: 'परिवार',
      todas: 'सभी',
      verMetodos: 'मेथड',
      verCodigos: 'स्टेटस कोड',
      resultados: (n) => `${n} परिणाम`,
      vacio: 'खोज से कुछ मेल नहीं खाता।',
      seguro: 'सुरक्षित',
      noSeguro: 'असुरक्षित',
      idempotente: 'इडेम्पोटेंट',
      noIdempotente: 'गैर-इडेम्पोटेंट',
      noEstandar: 'गैर-मानक',
      broma: 'मज़ाकिया कोड (RFC 2324)',
      causas: 'आम कारण',
      solucion: 'इसे कैसे ठीक करें',
      ejemplo: 'उदाहरण',
      copiarEjemplo: 'उदाहरण कॉपी करें',
      probar: 'आज़माएँ',
      probarTitulo: 'इस उदाहरण को HTTP क्लाइंट में आज़माएँ (आपके भेजें दबाने तक कुछ नहीं भेजा जाता)',
      servidorActivo: (puerto) =>
        `जब तक आप गाइड या HTTP क्लाइंट का उपयोग करते हैं, उदाहरण सर्वर 127.0.0.1:${puerto} पर चल रहा है। वह केवल इसी कंप्यूटर से पहुँचने योग्य है और आपके बाहर निकलने पर या 10 मिनट अनुपयोग के बाद रुक जाता है।`,
      sinTraduccion: 'इस भाषा में अनुवादित नहीं है: अंग्रेज़ी में दिखाया गया है।',
      familias: {
        '1xx': '1xx सूचनात्मक',
        '2xx': '2xx सफलता',
        '3xx': '3xx रीडायरेक्शन',
        '4xx': '4xx क्लाइंट त्रुटि',
        '5xx': '5xx सर्वर त्रुटि',
      },
    },
    git: {
      sim: {
        retos: {
          init: 'एक खाली रिपॉज़िटरी बनाएँ।',
          primerCommit: 'पहला कमिट करें: फ़ाइल बनाएँ, git add से तैयार करें और git commit -m से सहेजें।',
          rama: 'एक नई ब्रांच बनाएँ और उस पर जाएँ।',
          commitEnRama: 'नई ब्रांच पर एक कमिट करें (एक और फ़ाइल बनाएँ, तैयार करें और कमिट करें)।',
          fusionar: 'main पर लौटें और git merge से नई ब्रांच को मिलाएँ।',
          deshacer: 'main के आख़िरी कमिट को उसके बदलाव रखते हुए पूर्ववत करें (git reset --soft HEAD~1)।',
        },
        intro:
          'बिना जोखिम के git का अभ्यास करें: यह सिम्युलेटर केवल मेमोरी में रहता है और आपके कंप्यूटर की किसी रिपॉज़िटरी या फ़ाइल को नहीं छूता। कोई कमांड लिखें और आरेख को बदलते देखें।',
        prompt: 'कमांड लिखें, उदाहरण: git init',
        ejecutar: 'चलाएँ',
        reiniciar: 'शुरू से शुरू करें',
        terminal: 'अभ्यास टर्मिनल',
        salidaVacia: 'git जो प्रिंट करता, वह यहाँ दिखेगा। git init आज़माएँ।',
        ayudaTitulo: 'समझे जाने वाले कमांड',
        ayudaTexto:
          'git init, add, commit, branch, switch, checkout, merge, log, status और reset; साथ ही काम करने के लिए फ़ाइलें बनाने हेतु touch, echo पाठ > फ़ाइल, cat, ls और rm। सूची के लिए help लिखें।',
        diagrama: 'कमिट और ब्रांच आरेख',
        diagramaVacio: 'अभी कोई कमिट नहीं है। एक फ़ाइल बनाएँ, git add से तैयार करें और पहला कमिट करें।',
        diagramaAyuda:
          'हर वृत्त एक कमिट है; लेबल ब्रांच और HEAD (जिस बिंदु पर आप काम कर रहे हैं) की जगह दिखाते हैं।',
        retosTitulo: 'निर्देशित चुनौतियाँ',
        retoNumero: 'चुनौती {n}/{total}',
        retoHecho: 'चुनौती पूरी हुई!',
        todosHechos: 'आपने सभी चुनौतियाँ पूरी कर लीं! अपने आप आज़माते रहें या फिर से शुरू करें।',
        verPista: 'संकेत देखें',
        ocultarPista: 'संकेत छिपाएँ',
        saltar: 'यह चुनौती छोड़ें',
      },
      verSimulador: 'सिम्युलेटर',
      buscar: 'कोई विषय या कमांड खोजें',
      verGuia: 'गाइड',
      verLaboratorio: 'लैब',
      todos: 'सभी',
      grupos: {
        basico: 'बुनियादी बातें',
        ramas: 'ब्रांच',
        deshacer: 'पूर्ववत करना',
        remotos: 'रिमोट और टैग',
        github: 'GitHub',
      },
      resultados: (n) => `${n} विषय`,
      vacio: 'खोज से कुछ मेल नहीं खाता।',
      ejemplo: 'उदाहरण',
      errores: 'आम गलतियाँ',
      copiarEjemplo: 'उदाहरण कॉपी करें',
      peligroso: 'खतरनाक',
      sinTraduccion: 'इस भाषा में अनुवादित नहीं है: अंग्रेज़ी में दिखाया गया है।',
      avisoGithub:
        'यह भाग केवल स्पष्टीकरण है: WolfCore Dev इस गाइड से खाते नहीं बनाता, GitHub में साइन इन नहीं करता और टोकन का उपयोग नहीं करता। उदाहरणों में दिए नाम और मान काल्पनिक हैं।',
      irLaboratorio: 'लैब में अभ्यास करें',
      lab: {
        intro:
          'एक अभ्यास रिपॉज़िटरी और एक लोकल “रिमोट”, WolfCore Dev के अपने फ़ोल्डर में। यह इंटरनेट या GitHub का उपयोग नहीं करता, और आपके प्रोजेक्ट्स या आपकी git सेटिंग्स को नहीं छूता।',
        sinGit: {
          titulo: 'Git इंस्टॉल नहीं है',
          texto:
            'लैब आपके सिस्टम के git का उपयोग करती है और उसके बिना नहीं खुल सकती। Git इंस्टॉल करें और यह टैब फिर से खोलें; WolfCore Dev आपके लिए कुछ इंस्टॉल नहीं करता।',
        },
        cargando: 'लैब तैयार हो रही है…',
        reiniciar: 'लैब रीसेट करें',
        reiniciarAyuda: 'केवल अभ्यास फ़ोल्डर हटाता है और उसे नया जैसा छोड़ देता है।',
        reiniciado: 'लैब रीसेट हो गई।',
        version: (v) => `git ${v}`,
        ordenes: 'कमांड',
        mensaje: 'commit संदेश',
        mensajePorDefecto: 'अभ्यास बदलाव',
        rama: 'ब्रांच',
        etiqueta: 'टैग',
        archivo: 'फ़ाइल',
        grupos: {
          basico: 'बुनियादी बातें',
          ramas: 'ब्रांच',
          guardar: 'सहेजना और पूर्ववत करना',
          remoto: 'लोकल रिमोट',
        },
        archivos: {
          titulo: 'अभ्यास फ़ाइलें',
          ayuda: 'केवल इन फ़ाइलों को संपादित किया जा सकता है, अधिकतम 2000 वर्णों के पाठ के साथ।',
          guardar: 'फ़ाइल सहेजें',
          guardado: 'फ़ाइल सहेजी गई।',
          areaTexto: (n) => `${n} की सामग्री`,
        },
        salida: 'आउटपुट',
        salidaVacia: 'git का उत्तर यहाँ देखने के लिए कोई कमांड दबाएँ।',
        codigo: (n) => (n === 0 ? 'ठीक से पूरा हुआ' : `कोड ${n} के साथ समाप्त हुआ`),
        truncada: 'आउटपुट बीच में काट दिया गया।',
        historial: 'इतिहास',
        historialVacio: 'अभी तक कोई commit नहीं है: git init, git add और git commit चलाएँ।',
        conflicto: {
          titulo: 'निर्देशित अभ्यास: एक टकराव',
          intro: 'दो ब्रांच एक ही पंक्ति बदलती हैं। आप देखेंगे कि टकराव कैसे दिखता है और उसे कैसे सुलझाया जाता है।',
          paso: (n, total) => `चरण ${n} / ${total}`,
          ejecutar: 'यह चरण चलाएँ',
          hecho: 'हो गया',
          reempezar: 'फिर से शुरू करें',
          esperado: 'Git ने टकराव की सूचना दी: इस चरण में यह अपेक्षित है।',
          elegir: { mia: 'main वाली रखें (हरी)', otra: 'rama-a वाली रखें (लाल)', ambas: 'दोनों रखें' },
          final: 'हो गया: आपने एक टकराव सुलझा लिया। इतिहास देखें।',
          pasos: [
            {
              titulo: 'लैब तैयार करें',
              texto: 'लैब रीसेट होती है और colores.txt (“color: azul”) के साथ पहला commit बनता है।',
            },
            {
              titulo: 'rama-a पर पंक्ति बदलें',
              texto: 'rama-a ब्रांच बनती है, पंक्ति “color: rojo” हो जाती है और उसका commit किया जाता है।',
            },
            {
              titulo: 'main पर वही पंक्ति बदलें',
              texto:
                'main पर लौटा जाता है, पंक्ति “color: verde” हो जाती है और उसका commit किया जाता है।',
            },
            {
              titulo: 'मर्ज आज़माएँ',
              texto:
                'rama-a को main में मर्ज किया जाता है। Git तय नहीं कर पाता कि कौन-सी पंक्ति रखे और एक टकराव छोड़ देता है।',
            },
            {
              titulo: 'एक संस्करण चुनें',
              texto: 'चुनें कि पंक्ति का कौन-सा संस्करण रखना है। colores.txt में अब टकराव के चिह्न हैं।',
            },
            {
              titulo: 'समाधान की पुष्टि करें',
              texto: 'colores.txt स्टेज की जाती है (add) और मर्ज को पूरा करने वाला commit बनता है।',
            },
          ],
        },
      },
    },
  },
  editorCodigo: {
    intro: (mb) =>
      `टेक्स्ट फ़ाइलों के लिए हाइलाइटिंग वाला एक हल्का एडिटर, ${mb} MB तक की फ़ाइलों के लिए। फ़ाइल को सिस्टम डायलॉग में चुनें; सहेजते समय हमेशा पुष्टि माँगी जाती है और पहले WolfCore Dev के डेटा फ़ोल्डर में एक प्रति रखी जाती है।`,
    abrir: 'फ़ाइल खोलें…',
    abriendo: 'खुल रही है…',
    guardar: 'सहेजें',
    guardando: 'सहेजा जा रहा है…',
    recargar: 'डिस्क से फिर लोड करें',
    vacio: 'संपादन शुरू करने के लिए कोई फ़ाइल खोलें।',
    sinCambios: 'कोई बदलाव नहीं',
    conCambios: 'बिना सहेजे बदलाव',
    posicion: (linea, columna) => `पंक्ति ${linea}, स्तंभ ${columna}`,
    areaTexto: (nombre) => `कोड एडिटर: ${nombre}`,
    salirTeclado: 'कीबोर्ड से एडिटर से बाहर निकलने के लिए Esc और फिर Tab दबाएँ।',
    guardado: 'फ़ाइल सहेजी गई।',
    copiaPrevia: (ruta) => `बैकअप प्रति: ${ruta}`,
    cancelar: 'रद्द करें',
    enlaceDuro:
      'डिस्क पर इस फ़ाइल के एक से अधिक नाम हैं (हार्ड लिंक)। उसे सहेजने से वह लिंक टूट जाता है: बाकी नाम पुरानी सामग्री ही रखते हैं।',
    saltosMixtos: {
      aviso: 'इस फ़ाइल में पंक्ति-अंत मिले हुए हैं। सहेजने पर वे सभी LF में एक समान हो जाते हैं।',
      aceptar: 'मैं पंक्ति-अंत को एक समान करना स्वीकार करता हूँ',
    },
    envGestor: {
      aviso:
        '.env फ़ाइलें प्रोजेक्ट के वेरिएबल में, उनके गोपनीय मानों वाले प्रवाह के साथ संपादित होती हैं। यह बटन प्रोजेक्ट के रूट की .env खोलता है, जो वह फ़ाइल नहीं हो सकती जिसे आपने खोलने की कोशिश की थी।',
      boton: 'प्रोजेक्ट के रूट की .env खोलें',
    },
    huellaPerdida: 'सहेजा गया, पर नई फ़िंगरप्रिंट पढ़ी नहीं जा सकी: फ़ाइल फिर से लोड की गई।',
    confirmarGuardar: {
      titulo: 'बदलाव सहेजें',
      texto: (nombre) =>
        `${nombre} लिखी जाने वाली है। पहले, डिस्क पर अभी जो है उसकी एक प्रति WolfCore Dev के डेटा फ़ोल्डर में सहेजी जाती है।`,
      boton: 'बैकअप प्रति के साथ सहेजें',
    },
    refuerzo: {
      abrirTitulo: 'संवेदनशील फ़ाइल',
      guardarTitulo: 'संवेदनशील फ़ाइल सहेजें',
      secreto:
        'यह फ़ाइल गोपनीय जानकारी (निजी कुंजियाँ, टोकन या क्रेडेंशियल) वाली लगती है। उसकी सामग्री स्क्रीन पर दिखाई जाएगी।',
      datosReales:
        'यह फ़ाइल उस साइट की है जिसे वास्तविक डेटा वाली चिह्नित किया गया है। कोई गलत बदलाव वास्तविक जानकारी को प्रभावित कर सकता है।',
      instruccion: (nombre) => `आगे बढ़ने के लिए फ़ाइल का नाम लिखें: ${nombre}`,
      etiqueta: 'फ़ाइल का नाम',
      abrirBoton: 'फिर भी खोलें',
      guardarBoton: 'फिर भी सहेजें',
    },
    cambioExterno: {
      titulo: 'फ़ाइल एडिटर के बाहर बदल गई',
      texto:
        'आपके खोलने के बाद किसी अन्य प्रोग्राम ने उसे बदला है, इसलिए कुछ भी सहेजा नहीं गया। आप उसे फिर से लोड कर सकते हैं (आपके बदलाव खो जाएँगे) या यहाँ जो आपके पास है उससे उसे ओवरराइट कर सकते हैं।',
      recargar: 'फिर लोड करें और मेरे बदलाव छोड़ दें',
      sobrescribir: 'ओवरराइट करें…',
      sobrescribirTitulo: 'फ़ाइल ओवरराइट करें',
      sobrescribirTexto:
        'दूसरे प्रोग्राम द्वारा किए गए बदलाव खो जाएँगे। उसकी वर्तमान सामग्री बैकअप प्रति में रहेगी।',
      sobrescribirBoton: 'हाँ, ओवरराइट करें',
      volver: 'वापस जाएँ',
    },
    descartar: {
      titulo: 'बिना सहेजे बदलाव',
      texto: 'एडिटर में बिना सहेजे बदलाव हैं। यदि आप आगे बढ़ते हैं, तो वे खो जाएँगे।',
      confirmar: 'बदलाव छोड़ें',
      seguir: 'संपादन जारी रखें',
    },
    cm: {
      'Control character': 'नियंत्रण वर्ण',
      'Selection deleted': 'चयन हटाया गया',
      'Go to line': 'पंक्ति पर जाएँ',
      go: 'जाएँ',
      Find: 'खोजें',
      Replace: 'बदलें',
      next: 'अगला',
      previous: 'पिछला',
      all: 'सभी',
      'match case': 'अक्षर-भेद मिलाएँ',
      regexp: 'रेगुलर एक्सप्रेशन',
      'by word': 'पूरे शब्द से',
      replace: 'बदलें',
      'replace all': 'सभी बदलें',
      close: 'बंद करें',
      'current match': 'वर्तमान मिलान',
      'on line': 'पंक्ति पर',
      'replaced match on line $': 'पंक्ति $ पर मिलान बदला गया',
      'replaced $ matches': '$ मिलान बदले गए',
      'folded code': 'समेटा हुआ कोड',
      unfold: 'फैलाएँ',
      to: 'से',
    },
  },
  limpiezaDisco: {
    intro:
      'पहले यह विश्लेषण करता है और दिखाता है कि प्रत्येक आइटम कितना लेता है। आपकी पुष्टि तक कुछ भी हटाया नहीं जाता, और वह कभी अपने-आप या बैकग्राउंड में नहीं चलता।',
    analizar: 'विश्लेषण करें',
    analizando: 'विश्लेषण हो रहा है…',
    cancelarAnalisis: 'रद्द करें',
    vacio: 'साफ़ करने के लिए कुछ नहीं है।',
    categorias: {
      temp: {
        nombre: 'अस्थायी फ़ाइलें',
        ayuda:
          'आपके TEMP फ़ोल्डर की 24 घंटे से पुरानी फ़ाइलें। स्थायी रूप से हटाई जाती हैं; वे अपने-आप फिर बन जाती हैं।',
      },
      'cache-chrome': {
        nombre: 'Google Chrome कैश',
        ayuda: 'केवल प्रत्येक प्रोफ़ाइल के कैश फ़ोल्डर; कुकी, पासवर्ड या इतिहास कभी नहीं।',
      },
      'cache-edge': {
        nombre: 'Microsoft Edge कैश',
        ayuda: 'केवल प्रत्येक प्रोफ़ाइल के कैश फ़ोल्डर; कुकी, पासवर्ड या इतिहास कभी नहीं।',
      },
      'cache-brave': {
        nombre: 'Brave कैश',
        ayuda: 'केवल प्रत्येक प्रोफ़ाइल के कैश फ़ोल्डर; कुकी, पासवर्ड या इतिहास कभी नहीं।',
      },
      'cache-firefox': {
        nombre: 'Firefox कैश',
        ayuda: 'केवल प्रत्येक प्रोफ़ाइल का cache2 फ़ोल्डर; कुकी, पासवर्ड या इतिहास कभी नहीं।',
      },
      'wolfcore-descargas': {
        nombre: 'WolfCore Dev के कैश किए हुए डाउनलोड',
        ayuda: 'बिखरे हुए आर्काइव जो अब उपयोग में नहीं हैं। रीसायकल बिन में भेजे जाते हैं।',
      },
      'wolfcore-registros': {
        nombre: 'WolfCore Dev के लॉग',
        ayuda: '30 दिन से पुराने लॉग। रीसायकल बिन में भेजे जाते हैं।',
      },
      prefetch: {
        nombre: 'Windows Prefetch',
        ayuda:
          'वैकल्पिक। Windows इसे फिर बना लेता है, पर इसके लिए WolfCore Dev का एडमिनिस्ट्रेटर के रूप में चलना ज़रूरी है।',
      },
    },
    bloqueos: {
      'navegador-abierto':
        'ब्राउज़र खुला है या बैकग्राउंड में चल रहा है: उसका कैश साफ़ करने के लिए उसे पूरी तरह बंद करें (Edge में स्टार्टअप बूस्ट और बैकग्राउंड एक्सटेंशन भी बंद करें)',
      'requiere-admin': 'WolfCore Dev को एडमिनिस्ट्रेटर के रूप में चलाना आवश्यक है',
      'ruta-vetada': 'संरक्षित पथ: साफ़ नहीं किया गया',
      'temp-no-seguro':
        'TEMP वेरिएबल ऐसे फ़ोल्डर की ओर इशारा करता है जो उपयोगकर्ता का अस्थायी फ़ोल्डर नहीं है (दस्तावेज़, पूरी ड्राइव, नेटवर्क पथ…): साफ़ नहीं किया गया',
    },
    borradoDefinitivo: 'स्थायी रूप से हटाया जाता है (वे अपने-आप फिर बन जाते हैं)',
    borradoPapelera: 'सिस्टम के रीसायकल बिन में भेजा जाता है',
    archivos: (n) => (n === 1 ? '1 फ़ाइल' : `${n} फ़ाइलें`),
    carpetas: 'फ़ोल्डर के अनुसार',
    truncado: 'विश्लेषण फ़ाइल सीमा पर रुक गया: दिखाए गए से अधिक हैं।',
    marcadas: (n, t) => `${t} में से ${n} श्रेणियाँ चयनित`,
    total: (b) => `लगभग ${b} खाली होगा`,
    limpiar: 'चयनित साफ़ करें',
    confirmarTitulo: 'इन श्रेणियों को साफ़ करें?',
    confirmarTexto: (n) => `${n} श्रेणियाँ साफ़ की जाएँगी।`,
    confirmarDefinitivo: 'TEMP और कैश स्थायी रूप से हटाए जाते हैं (वे अपने-आप फिर बन जाते हैं)।',
    confirmarPapelera: 'WolfCore Dev के लॉग और डाउनलोड रीसायकल बिन में जाते हैं।',
    confirmarPrefetch:
      'Prefetch: Windows इसे फिर बना लेता है, पर प्रोग्रामों की पहली शुरुआतें थोड़ी धीमी हो सकती हैं।',
    confirmar: 'हाँ, साफ़ करें',
    cancelar: 'रद्द करें',
    detener: 'सफ़ाई रोकें',
    resultadoTitulo: 'परिणाम',
    liberado: (b) => `खाली किया गया: ${b}`,
    enPapelera: (b) => `इसमें से ${b} रीसायकल बिन में है (उसे खाली करने पर जगह वापस मिलती है)।`,
    saltados: (n) => `${n} फ़ाइलें छोड़ी गईं`,
    cancelado: 'सफ़ाई रद्द की गई: जो पहले हट चुका है वह हटा ही रहता है।',
    topeEjecucion: 'प्रति-रन फ़ाइल सीमा पूरी हो गई: जारी रखने के लिए फिर से विश्लेषण करें और साफ़ करें।',
    registroFallido:
      'सफ़ाई का लॉग अब लिखा नहीं जा सका, इसलिए सफ़ाई रुक गई: जो हटाया गया उसका लॉग उस बिंदु तक दर्ज है।',
    motivos: {
      'en-uso': 'उपयोग में है',
      enlace: 'लिंक या रीपार्स पॉइंट (अनुसरण नहीं किया गया)',
      protegido: 'संरक्षित (.env, FlyEnv या समान)',
      cambio: 'विश्लेषण के बाद बदल गया',
      'sin-papelera': 'रीसायकल बिन उपलब्ध नहीं है',
      ilegible: 'पढ़ा नहीं जा सका',
      error: 'हटाते समय त्रुटि',
    },
    verRegistros: 'लॉग देखें',
    registroEn: (r) => `इस सफ़ाई का लॉग: ${r}`,
    otraVez: 'फिर से शुरू करें',
    protegidas:
      'इन्हें कभी नहीं छुआ जाता: डेटा, बैकअप, प्रोजेक्ट्स, डेटाबेस या .env फ़ाइलें। लिंक का अनुसरण नहीं किया जाता और इस सूची के पथों के बाहर कुछ नहीं छुआ जाता।',
  },
  preferencias: {
    efectoCristal: 'काँच प्रभाव',
    efectoCristalAyuda:
      'नरम ग्रेडिएंट पृष्ठभूमि और पारभासी सतहें, जो उनके पीछे की चीज़ों को धुंधला करती हैं। यदि आपका कंप्यूटर कम पारदर्शिता माँगे, तो यह अपने आप बंद हो जाता है।',
    traduccionParcial: 'आंशिक अनुवाद',
    idiomas: {
      vi: 'Tiếng Việt',
      th: 'ไทย',
      sv: 'Svenska',
      cs: 'Čeština',
      ro: 'Română',
      el: 'Ελληνικά',
    },
    asistente: 'स्वागत टूर',
    asistenteAyuda: 'मुख्य स्क्रीनों का टूर फिर से देखें: सेवाएँ, प्रोजेक्ट्स, डेटाबेस, टूल और Doctor।',
    asistenteAbrir: 'टूर देखें',
    avanzadas: 'उन्नत अनुभाग दिखाएँ',
    avanzadasAyuda: 'साइडबार में कम उपयोग होने वाली स्क्रीनें जोड़ता है, जैसे कंटेनर। वे Ctrl+K से भी पहुँच में हैं।',
    animacionInicio: 'स्टार्टअप एनिमेशन',
    animacionInicioAyuda:
      'ऐप खुलते समय लोगो को चमकती रेखा से बनाया जाता है। क्लिक करके इसे छोड़ा जा सकता है। यदि Windows में गति कम करने का विकल्प चालू है, तो केवल एक छोटा फ़ेड दिखाई देता है।',
  },
  paleta: {
    irAServicio: (nombre) => `${nombre} सेवा पर जाएँ`,
    irAProyecto: (nombre) => `प्रोजेक्ट ${nombre} पर जाएँ`,
    versionesDe: (nombre) => `${nombre} के संस्करण`,
    asistente: 'स्वागत टूर देखें',
  },
  env: { bloques: { meilisearch: 'Meilisearch (अपनी कुंजी के साथ)' } },
  estadosVacios: {
    basesSinMotor: {
      titulo: 'अभी कोई डेटाबेस इंजन नहीं',
      texto:
        'अपने प्रोजेक्ट्स के डेटाबेस बनाने और प्रबंधित करने के लिए सेवाएँ से MySQL, MariaDB, PostgreSQL या MongoDB इंस्टॉल करें।',
      accion: 'सेवाएँ पर जाएँ',
    },
    serviciosVacio: {
      titulo: 'अभी कोई सेवा इंस्टॉल नहीं है',
      texto:
        'सेवाएँ (Nginx, PHP, डेटाबेस…) ही आपकी साइटों को चलाती हैं। Nginx और PHP से, या किसी डेटाबेस से शुरुआत करें।',
      accion: 'सेवा इंस्टॉल करें',
    },
    registrosSinFuentes: {
      titulo: 'अभी कोई लॉग नहीं',
      texto:
        'जैसे ही कोई सेवा, साइट या प्रोसेस अपनी पहली पंक्ति लिखती है, लॉग यहाँ दिखने लगते हैं। कोई सेवा चालू करें और लौट आएँ।',
      accion: 'सेवाएँ पर जाएँ',
    },
    registrosElegir: {
      titulo: 'कोई लॉग चुनें',
      texto: 'उसकी पंक्तियाँ लाइव देखने के लिए ऊपर के चयनकर्ता में कोई स्रोत चुनें।',
      accion: '',
    },
    depuracionVacio: {
      titulo: 'अभी कोई डंप नहीं आया',
      texto:
        'जब कोई साइट dump(), dd() या wd() चलाती है, तो डंप तुरंत यहाँ दिखता है। अपनी साइट खोलें और वह कोड चलाएँ।',
      accion: '',
    },
    depuracionApagado: {
      titulo: 'कैप्चर बंद है',
      texto:
        'कैप्चर चालू होने पर आपकी साइटों के dump() और dd() कॉल ब्राउज़र को छुए बिना यहाँ पहुँचते हैं। इसे चालू करें और कोई साइट शुरू करें।',
      accion: 'कैप्चर चालू करें',
    },
    depuracionElegir: {
      titulo: 'कोई डंप चुनें',
      texto: 'उसकी सामग्री, फ़ाइल और स्रोत URL देखने के लिए सूची से कोई डंप चुनें।',
      accion: '',
    },
    erroresVacio: {
      titulo: 'लॉग में कोई त्रुटि नहीं',
      texto:
        'PHP, Nginx और प्रोजेक्ट की त्रुटियाँ लिखे जाते ही यहाँ समूहबद्ध होकर दिखती हैं। खाली सूची अच्छी खबर है।',
      accion: '',
    },
    erroresElegir: {
      titulo: 'कोई त्रुटि चुनें',
      texto: 'उसका ट्रेस देखने और फ़ाइल को एडिटर में खोलने के लिए सूची से कोई त्रुटि चुनें।',
      accion: '',
    },
    doctorSinRevision: {
      titulo: 'अभी कोई जाँच नहीं चली',
      texto:
        'Doctor पोर्ट, होस्ट, प्रमाणपत्र और संस्करण जाँचता है और बताता है कि जो विफल हो उसे कैसे ठीक करें। पहली जाँच चलाएँ।',
      accion: 'अभी जाँचें',
    },
    doctorSinHallazgos: {
      titulo: 'सब ठीक है',
      texto: 'पिछली जाँच में कोई समस्या नहीं मिली। यदि कुछ जवाब देना बंद कर दे तो फिर जाँचें।',
      accion: 'फिर जाँचें',
    },
    contenedoresVacio: {
      titulo: 'कोई कंटेनर नहीं',
      texto:
        'इस कंप्यूटर के Docker या Podman कंटेनर यहाँ दिखते हैं। docker run या docker compose से एक बनाएँ और रीफ़्रेश दबाएँ।',
      accion: 'रीफ़्रेश करें',
    },
    avisos: {
      titulo: 'कोई सूचना नहीं',
      texto: 'सेवाओं का बंद होना, व्यस्त पोर्ट और समाप्त होने वाले प्रमाणपत्र यहाँ दिखेंगे।',
      accion: '',
    },
    instantaneas: {
      titulo: 'अभी कोई स्नैपशॉट नहीं',
      texto:
        'स्नैपशॉट इस डेटाबेस की स्थिति सहेजता है ताकि कुछ गलत होने पर आप पीछे लौट सकें। ऊपर के बटन से पहला स्नैपशॉट लें।',
      accion: '',
    },
    basesSinBases: {
      titulo: 'इस सर्वर पर अपना कोई डेटाबेस नहीं है',
      texto: 'अपने प्रोजेक्ट के लिए डेटाबेस बनाएँ या कोई मौजूदा डंप इम्पोर्ट करें।',
      accion: 'डेटाबेस बनाएँ',
    },
    iaNube: {
      titulo: 'अभी कोई AI प्रदाता नहीं',
      texto:
        'प्रदाता (OpenAI, Anthropic, OpenRouter और अन्य) आपके एजेंट्स को क्लाउड मॉडल उपयोग करने देता है। कुंजी इस कंप्यूटर पर एन्क्रिप्ट करके रखी जाती है।',
      accion: 'प्रदाता जोड़ें',
    },
    iaSinModelos: {
      titulo: 'अभी कोई लोकल मॉडल नहीं',
      texto: 'ऑफ़लाइन उपयोग के लिए नीचे की सूची से कोई मॉडल डाउनलोड करें।',
      accion: '',
    },
    versiones: {
      titulo: 'दिखाने के लिए कोई संस्करण नहीं',
      texto: 'सूची आधिकारिक कैटलॉग से डाउनलोड होती है। अपना कनेक्शन जाँचें और सूची रीफ़्रेश करें।',
      accion: 'सूची रीफ़्रेश करें',
    },
    buscar: {
      titulo: 'कोई मिलान नहीं',
      texto:
        'फ़ोल्डर में कुछ भी आपकी खोज से मेल नहीं खाता। दूसरे शब्द आज़माएँ, “अक्षर-भेद मिलाएँ” का चयन हटाएँ या फ़ाइल फ़िल्टर देखें।',
      accion: '',
    },
  },
  asistenteInicio: {
    animacionNota: 'यदि आप ऐप खुलते समय लोगो एनिमेशन नहीं चाहते, तो इसे सेटिंग्स › दिखावट में बंद करें।',
    titulo: 'स्वागत टूर',
    saltar: 'छोड़ें',
    terminar: 'शुरू करें',
    cerrar: 'टूर बंद करें',
    reabrir: 'बाहर निकलने के लिए Esc दबाएँ। आप इसे सेटिंग्स › दिखावट से फिर देख सकते हैं।',
    ir: (destino) => `${destino} पर जाएँ`,
    pasos: {
      bienvenida: {
        titulo: 'WolfCore Dev में आपका स्वागत है',
        texto:
          'आपका लोकल डेवलपमेंट परिवेश एक ही विंडो में: सेवाएँ, HTTPS वाली .test साइटें, डेटाबेस, मेल और टूल। इस टूर में एक मिनट लगता है और यह आपके कंप्यूटर पर कुछ नहीं बदलता।',
      },
      servicios: {
        titulo: 'सेवाएँ',
        texto:
          'यहाँ एक स्विच से Nginx, PHP और डेटाबेस चालू करें। यदि वे अभी इंस्टॉल नहीं हैं, तो संस्करण टैब उन्हें सत्यापित चेकसम के साथ डाउनलोड करता है।',
      },
      proyectos: {
        titulo: 'प्रोजेक्ट्स',
        texto:
          'नया प्रोजेक्ट बनाएँ या कोई फ़ोल्डर या रिपॉज़िटरी इम्पोर्ट करें। हर साइट को HTTPS के साथ अपना .test पता मिलता है।',
      },
      bases: {
        titulo: 'डेटाबेस',
        texto: 'ऐप छोड़े बिना डेटाबेस बनाएँ, डंप इम्पोर्ट और एक्सपोर्ट करें, और बैकअप लें व बहाल करें।',
      },
      herramientas: {
        titulo: 'टूल और Ctrl+K',
        texto:
          'एडिटर, खोज, तुलना, पासवर्ड, छवियाँ और बहुत कुछ, अनुभाग के अनुसार समूहबद्ध। किसी भी स्क्रीन पर अपनी ज़रूरत तक पहुँचने के लिए Ctrl+K दबाएँ।',
      },
      doctor: {
        titulo: 'Doctor',
        texto:
          'यह पोर्ट, होस्ट, प्रमाणपत्र और संस्करण जाँचता है और सुझाता है कि जो विफल हो उसे कैसे ठीक करें। जब कुछ जवाब न दे तब इसे खोलें।',
      },
      listo: {
        titulo: 'सब तैयार है',
        texto:
          'कोई सेवा चालू करके या अपना पहला प्रोजेक्ट बनाकर शुरुआत करें। आप इस टूर को सेटिंग्स › दिखावट से फिर देख सकते हैं।',
      },
    },
  },
  perfiles: {
    asistente: {
      versiones: { sustituida: (v) => `यह अब कैटलॉग में नहीं है: इसके बदले ${v} इंस्टॉल किया जाएगा।` },
      resultado: { sustituida: (v) => `प्रोफ़ाइल के संस्करण के बदले ${v} इंस्टॉल किया गया।` },
    },
    motivos: {
      version_sustituida:
        'वह संस्करण अब कैटलॉग में नहीं है: उसी माइनर संस्करण (उदाहरण के लिए 8.3) का सबसे नया संस्करण इंस्टॉल किया गया।',
    },
  },
  consultasLentas: {
    boton: 'धीमी क्वेरी',
    titulo: (motor) => `${motor} पर धीमी क्वेरी`,
    descripcion: 'वे क्वेरी जो आपके चुने समय से अधिक लेती हैं, सबसे धीमी से सबसे तेज़ तक।',
    cargando: 'धीमी क्वेरी लोड हो रही हैं…',
    estadoTitulo: 'लॉग की स्थिति',
    estadoActivo: (s) => `लॉगिंग चालू है: ${s} s से अधिक की क्वेरी दर्ज होती हैं।`,
    estadoApagado: 'लॉगिंग बंद है।',
    noGestionada:
      'WolfCore Dev इस सर्वर को प्रबंधित नहीं करता (उदाहरण के लिए, जिसे किसी अन्य प्रोग्राम ने शुरू किया हो): आप इसे यहाँ केवल देख सकते हैं, बदल नहीं सकते।',
    umbral: 'इनसे अधिक की क्वेरी दर्ज करें (सेकंड)',
    activar: 'लॉगिंग चालू करें',
    aplicarUmbral: 'समय बदलें',
    desactivar: 'लॉगिंग बंद करें',
    actualizar: 'लॉग फिर से पढ़ें',
    confirmarTitulo: 'धीमी क्वेरी लॉगिंग बदलें',
    confirmarActivar: (motor, s) =>
      `पूरे ${motor} सर्वर के लिए लॉगिंग चालू की जाएगी (${s} s से अधिक की क्वेरी) और उसके कॉन्फ़िगरेशन में सहेजी जाएगी। इसका असर उसके सभी डेटाबेस पर पड़ता है।`,
    confirmarDesactivar: (motor) =>
      `पूरे ${motor} सर्वर के लिए लॉगिंग बंद की जाएगी और उसके कॉन्फ़िगरेशन में सहेजी जाएगी। जो पहले दर्ज हो चुका है, वह रखा जाता है।`,
    confirmarBoton: 'बदलाव की पुष्टि करें',
    cancelar: 'रद्द करें',
    activado: 'धीमी क्वेरी लॉगिंग चालू की गई',
    desactivado: 'धीमी क्वेरी लॉगिंग बंद की गई',
    privacidad:
      'SQL उसके मानों को “?” से बदलकर दिखाया जाता है, क्योंकि उसमें ग्राहकों का वास्तविक डेटा हो सकता है। इसमें से कुछ भी इस कंप्यूटर से बाहर नहीं जाता और ऐप के लॉग में नहीं लिखा जाता।',
    columnas: {
      duracion: 'अवधि',
      filas: 'जाँची गई पंक्तियाँ',
      base: 'डेटाबेस',
      fecha: 'तिथि',
      sql: 'क्वेरी',
      acciones: 'क्रियाएँ',
    },
    sinBase: 'किसी से संबद्ध नहीं',
    verLiteral: 'मूल पाठ दिखाएँ',
    ocultarLiteral: 'मूल पाठ छिपाएँ',
    literalAviso: 'SQL जैसी है वैसी, अपने मानों के साथ',
    sqlOculto: 'SQL छिपी है',
    sqlOcultoAyuda:
      'वास्तविक डेटा को जोखिम में डाले बिना यह क्वेरी नहीं दिखाई जा सकती: इस सर्वर पर वास्तविक डेटा वाले डेटाबेस हैं या क्वेरी को सुरक्षित रूप से किसी डेटाबेस से नहीं जोड़ा जा सकता।',
    copiar: 'कॉपी करें',
    copiado: 'क्वेरी कॉपी की गई',
    truncado: (n) => `लॉग के अंत (अंतिम 5 MB) से अधिकतम ${n} सबसे धीमी क्वेरी दिखाई गई हैं।`,
    vacioTitulo: 'अभी कोई धीमी क्वेरी दर्ज नहीं हुई',
    vacioTextoApagado:
      'लॉगिंग चालू करें और अपनी साइटें उपयोग करें: चुने गए समय से अधिक लेने वाली क्वेरी यहाँ दिखेंगी।',
    vacioTextoActivo:
      'अब तक कोई क्वेरी चुने गए समय से अधिक नहीं लगी। अपनी साइटें उपयोग करें और लॉग फिर से पढ़ें।',
  },
  esquemaBd: {
    boton: 'स्कीमा देखें',
    titulo: (base) => `${base} का स्कीमा`,
    descripcion: 'केवल पढ़ने के लिए: टेबल, कॉलम, कुंजियाँ और संबंध। आपकी टेबलों का कोई डेटा नहीं पढ़ा जाता।',
    cargando: 'स्कीमा पढ़ा जा रहा है…',
    error: 'डेटाबेस का स्कीमा पढ़ा नहीं जा सका।',
    reintentar: 'फिर से प्रयास करें',
    buscar: 'कोई टेबल खोजें',
    tablas: (n) => plural(n, 'टेबल', 'टेबल'),
    vista: 'व्यू',
    truncado: (n) => `सूची ${n} टेबल तक काट दी गई: डेटाबेस में और हैं।`,
    sinResultados: 'कोई टेबल खोज से मेल नहीं खाती।',
    elegir: 'उसके कॉलम, कुंजियाँ और संबंध देखने के लिए सूची से कोई टेबल चुनें।',
    columnas: 'कॉलम',
    indices: 'इंडेक्स',
    sinIndices: 'इस टेबल में कोई इंडेक्स नहीं है।',
    relaciones: 'संबंध',
    sinRelaciones: 'इस टेबल का दूसरों से कोई संबंध नहीं है।',
    salientes: 'संदर्भित करता है',
    entrantes: 'इनके द्वारा संदर्भित',
    alBorrar: 'हटाने पर:',
    alActualizar: 'अपडेट पर:',
    irA: (tabla) => `टेबल ${tabla} पर जाएँ`,
    col: { nombre: 'कॉलम', tipo: 'प्रकार', nulo: 'NULL संभव', defecto: 'डिफ़ॉल्ट', clave: 'कुंजी' },
    si: 'हाँ',
    no: 'नहीं',
    pk: 'PK',
    unico: 'अद्वितीय',
    vacioTitulo: 'इस डेटाबेस में कोई टेबल नहीं है',
    vacioTexto: 'जब आप टेबल बनाएँगे (उदाहरण के लिए, अपने प्रोजेक्ट के माइग्रेशन से), वे यहाँ दिखेंगी।',
  },
  asistentes: {
    soloConfiguracion: 'कॉन्फ़िगरेशन मिला; प्रोग्राम नहीं मिला',
    conectadoPuente: 'wolf mcp ब्रिज से जुड़ा है: जब तक WolfCore Dev खुला है, यह काम करता है',
    motivoSinCli:
      'इसके लिए wolf कमांड चाहिए: सेटिंग्स (wolf कमांड वाला अनुभाग) से इसे PATH में जोड़ें और फिर से पहचानें।',
    notaPuente:
      'यह «wolf mcp» ब्रिज से जुड़ता है: फ़ाइल में केवल उसे चलाने वाला कमांड होता है, टोकन कभी नहीं, और प्रोग्राम को अलग से खोलने पर भी यह काम करता है। WolfCore Dev खुला होना चाहिए और MCP सर्वर चालू होना चाहिए।',
    pestana: 'असिस्टेंट कनेक्ट करें',
    explicacion:
      'कनेक्ट करने से आपका AI असिस्टेंट (Claude, Codex…) आपकी WolfCore Dev सेवाओं को देख और संभाल सकता है; संवेदनशील कार्यों के लिए हमेशा आपकी पुष्टि माँगी जाती है।',
    alcance:
      'WolfCore Dev हर प्रोग्राम की सेटिंग में केवल अपनी “wolfcore” प्रविष्टि जोड़ता या हटाता है, पहले तारीख़ वाली एक प्रति सहेजता है और आपका टोकन इन फ़ाइलों में कभी नहीं लिखता।',
    notaVariable: 'इसके काम करने के लिए असिस्टेंट को WolfCore Dev से खोलें (AI › एजेंट › “प्रोजेक्ट में खोलें”)।',
    recargar: 'फिर से पहचानें',
    conectado: 'कनेक्टेड: इसे WolfCore Dev से खोलें (AI › एजेंट)',
    conectadoAppGrafica: 'इसे WolfCore Dev से खोलें (AI › एजेंट) ताकि यह कनेक्ट हो सके',
    noSePudoLeer: 'पढ़ा नहीं जा सका',
    instalado: 'इंस्टॉल है, कनेक्ट नहीं',
    noInstalado: 'इंस्टॉल नहीं है',
    noCompatible: 'अभी समर्थित नहीं',
    motivoLocales: 'इसके लिए टोकन को सादे पाठ में सहेजना पड़ेगा; यह एक सुरक्षित ब्रिज के साथ आएगा।',
    motivoAppGrafica:
      'यह एक ग्राफ़िकल ऐप है और AI › एजेंट अभी इसे टोकन के साथ नहीं खोल सकता: जब तक यह संभव न हो, “कनेक्ट करें” बंद रहेगा।',
    motivoIlegible: {
      invalido:
        'इसका कॉन्फ़िगरेशन मान्य नहीं है; WolfCore Dev उसे नहीं छूता। कृपया उसे ठीक करें या किसी प्रति से पुनर्स्थापित करें।',
      demasiado_grande: 'फ़ाइल 5 MB से बड़ी है और कॉन्फ़िगरेशन जैसी नहीं लगती; WolfCore Dev उसे नहीं छूता।',
      sin_acceso: 'फ़ाइल खोली नहीं जा सकी (अनुमतियाँ, या यह सामान्य फ़ाइल नहीं है)।',
    },
    conectar: 'कनेक्ट करें',
    quitar: 'डिस्कनेक्ट करें',
    copiar: 'कॉन्फ़िगरेशन कॉपी करें',
    carpeta: 'कॉन्फ़िगरेशन फ़ोल्डर खोलें',
    archivo: 'कॉन्फ़िगरेशन फ़ाइल',
    cambios: 'फ़ाइल में यह बदलेगा:',
    omitidas: (n: number) => `… ${n} अपरिवर्तित पंक्तियाँ …`,
    titulo: (n: string) => `${n} कनेक्ट करें`,
    tituloQuitar: (n: string) => `${n} का कनेक्शन हटाएँ`,
    aceptarConectar: 'कनेक्ट करें',
    aceptarQuitar: 'कनेक्शन हटाएँ',
    preparando: 'पूर्वावलोकन तैयार किया जा रहा है…',
    archivoNuevo: 'फ़ाइल अभी मौजूद नहीं है: उसे बनाया जाएगा।',
    sinCambios: 'बदलने के लिए कुछ नहीं है: यह पहले से ऐसा ही है।',
    copiaPrevia: 'लिखने से पहले फ़ाइल के पास तारीख़ वाली एक प्रति सहेजी जाती है (आख़िरी 5 रखी जाती हैं)।',
    comentarios:
      'ध्यान दें: “wolfcore” प्रविष्टि के अंदर की टिप्पणियाँ हट जाएँगी। फ़ाइल का बाकी हिस्सा नहीं बदलेगा।',
    finalesMezclados:
      'ध्यान दें: फ़ाइल में पंक्ति-समाप्ति के प्रकार मिले हुए हैं (CRLF और LF) और पूरी फ़ाइल दोबारा लिखे जाने पर वे एक जैसे हो जाएँगे।',
    hConectado: (n: string) => `${n} कनेक्ट हो गया।`,
    hQuitado: (n: string) => `${n} का कनेक्शन हटा दिया गया।`,
    hSinCambios: 'कुछ नहीं बदला।',
    hCopia: (n: string) => `प्रति सहेजी गई: ${n}`,
    hTokenEscrito: 'फ़ाइल में टोकन सादे पाठ में लिखा था: प्रति में वह छिपा दिया गया है और फ़ाइल में अब नहीं है।',
    hTokenSigue: (donde: string) =>
      `टोकन फ़ाइल के किसी और हिस्से (“${donde}”) में अब भी सादे पाठ में लिखा है और उसे छुआ नहीं गया: कृपया उसे स्वयं हटाएँ। पिछली प्रति उसे छिपाकर (***) रखती है।`,
    hCopiada: 'कॉन्फ़िगरेशन कॉपी हो गया (टोकन के बिना)।',
  },
  avisoPlegable: {
    verDetalles: 'विवरण देखें',
    ocultarDetalles: 'विवरण छिपाएँ',
    tunelesRapidos: 'त्वरित टनल कैसे काम करते हैं',
    seguridadBuzones: 'कैचर और सुरक्षा से जुड़े नोट',
    sinProveedores: 'अभी तक कोई रिमोट SMTP प्रदाता नहीं है',
  },
  agentes: {
    conectado: 'जुड़ा हुआ',
    desconectar: 'डिस्कनेक्ट करें',
    notaMcpTitulo: 'एजेंट MCP पर कैसे प्रमाणित होते हैं',
  },
  actualizaciones: {
    titulo: 'अपडेट',
    dialogoTitulo: 'WolfCore Dev का नया संस्करण उपलब्ध है',
    versiones: (actual: string, nueva: string) =>
      `इंस्टॉल किया संस्करण: ${actual}। नया संस्करण: ${nueva}।`,
    notas: 'नया क्या है',
    smartscreen:
      'Windows SmartScreen चेतावनी दिखा सकता है, क्योंकि WolfCore Dev पर अभी कोड-साइनिंग प्रमाणपत्र से हस्ताक्षर नहीं हैं। इंस्टॉल से पहले डाउनलोड को चेकसम (sha512) से सत्यापित किया जाता है।',
    respaldoSinBases:
      'इंस्टॉल से पहले आपकी सेटिंग्स का बैकअप सहेजा जाता है। इसमें डेटाबेस और पासवर्ड शामिल नहीं हैं: ज़रूरत हो तो डेटाबेस का अपना बैकअप खुद बनाएँ। आपकी पुष्टि के बिना कुछ भी इंस्टॉल नहीं होता।',
    masTarde: 'बाद में',
    omitir: 'यह संस्करण छोड़ें',
    actualizarAhora: 'अभी अपडेट करें',
    instalar: 'इंस्टॉल करें और पुनः आरंभ करें',
    descargando: (porcentaje: number) => `डाउनलोड हो रहा है… ${porcentaje}%`,
    lista: 'अपडेट डाउनलोड और सत्यापित हो चुका है। इंस्टॉल करने पर WolfCore Dev बंद होकर फिर से खुलता है।',
    ajustes: {
      sinClave:
        'अपडेट बंद हैं: इस संस्करण में प्रकाशन कुंजी कॉन्फ़िगर नहीं है, इसलिए यह जाँच नहीं सकता कि नया संस्करण प्रामाणिक है। आप GitHub पर प्रकाशित संस्करण देखकर उन्हें हाथ से इंस्टॉल कर सकते हैं।',
      abrirPagina: 'संस्करणों का पेज खोलें',
      reportar: 'कोई समस्या बताएं या कोई सुविधा माँगें',
      descripcion:
        'WolfCore Dev केवल GitHub पर आधिकारिक रूप से प्रकाशित संस्करणों में नए संस्करण खोजता है और आपकी पुष्टि के बिना कभी कोई संस्करण इंस्टॉल नहीं करता।',
      buscarAlAbrir: 'खोलते समय अपडेट खोजें',
      buscarAhora: 'अभी खोजें',
      alDia: 'WolfCore Dev अद्यतित है।',
      ultima: (fecha: string) => `अंतिम जाँच: ${fecha}`,
      nunca: 'अभी तक जाँच नहीं की गई है।',
      omitida: (version: string) => `छोड़ा गया संस्करण: ${version}`,
      volverAvisar: 'फिर से सूचित करें',
    },
  },
  diagramaBd: {
    boton: 'डायग्राम देखें',
    titulo: (base: string) => `${base} का डायग्राम`,
    descripcion:
      'केवल पढ़ने के लिए: तालिकाएँ, कुंजियाँ और संबंध ज़ूम और ड्रैग के साथ बनाए जाते हैं। आपकी तालिकाओं का कोई डेटा नहीं पढ़ा जाता।',
    ayuda:
      'घूमने के लिए पृष्ठभूमि को खींचें और ज़ूम इन या आउट करने के लिए माउस व्हील का उपयोग करें। किसी तालिका के संबंध हाइलाइट करने के लिए उस पर क्लिक करें।',
    calculando: 'डायग्राम की गणना हो रही है…',
    error: 'डेटाबेस का डायग्राम नहीं बनाया जा सका।',
    recortado: (mostradas: number, total: number) =>
      `${total} में से ${mostradas} तालिकाएँ दिखाई जा रही हैं: चुनी गई तालिका के सबसे निकट वाली। किसी अन्य तालिका को उसके संबंधों के साथ देखने के लिए उसे चुनें।`,
    fueraDeVista: (n: number) => `दृश्य से बाहर की तालिकाओं से संबंध: ${n}`,
    enfocar: 'फ़ोकस तालिका',
    buscar: 'तालिका खोजें…',
    acercar: 'ज़ूम इन',
    alejar: 'ज़ूम आउट',
    ajustar: 'विंडो में फ़िट करें',
    lienzo: 'डेटाबेस की तालिकाओं और उनके संबंधों का डायग्राम',
    tabla: (nombre: string, columnas: number) => `तालिका ${nombre} (${columnas} कॉलम)`,
    otrasColumnas: (n: number) => `अन्य कॉलम: ${n}`,
    fk: 'FK',
    leyenda:
      'PK: प्राथमिक कुंजी। FK: विदेशी कुंजी। हर रेखा एक फ़ील्ड को उस फ़ील्ड से जोड़ती है जिसकी ओर वह संकेत करता है; 1:N का अर्थ है कि लक्ष्य तालिका की एक पंक्ति से कई संबंधित पंक्तियाँ जुड़ सकती हैं, और 1:1 का अर्थ केवल एक।',
    esquema: 'स्कीमा',
    todosEsquemas: 'सभी स्कीमा',
    exportarSvg: 'SVG निर्यात करें',
    exportarPng: 'PNG निर्यात करें',
    exportado: 'डायग्राम सहेज लिया गया।',
    errorExportar: 'डायग्राम निर्यात नहीं किया जा सका।',
    topeAlcanzado: (n: number) =>
      `${n} तालिकाएँ पढ़ने की सीमा पूरी हो गई: डेटाबेस में और भी हैं और वे डायग्राम में नहीं दिखतीं।`,
  },
  /** Respaldo cifrado en una carpeta sincronizada (F9). */
  lobo: {
    abrirEnChat: 'चैट में खोलें',
    abrirEnChatAyuda:
      'Zen-Pas केवल WolfCore Dev के बारे में उत्तर देता है। आप यह प्रश्न चैट में पूछ सकते हैं, जो प्रोग्राम या आपके प्रोजेक्ट नहीं देखती।',
    fijas: {
      saludo:
        'नमस्ते! मैं Zen-Pas हूँ, WolfCore Dev का सहायक। मैं बता सकता हूँ कि ऐप कैसे इस्तेमाल करें, किसी त्रुटि या चेतावनी का क्या मतलब है, और सुधार सुझा सकता हूँ। मैं आपकी क्या मदद करूँ?',
      gracias: 'आपका स्वागत है! WolfCore Dev के बारे में कुछ और चाहिए तो मैं यहीं हूँ।',
      despedida: 'फिर मिलेंगे! जब मेरी ज़रूरत हो, भेड़िये के आइकन से मुझे खोल लीजिए।',
      ayuda:
        'मैं Zen-Pas हूँ और केवल पढ़ने के मोड में काम करता हूँ: मैं मैनुअल और ऐप की स्थिति देखकर बताता हूँ कि कोई काम कैसे करें, त्रुटि या चेतावनी का क्या मतलब है और कौन-सा सुधार आपके लिए ठीक रहेगा। मैं अपने आप कुछ नहीं बदलता और दूसरे विषयों पर बात नहीं कर सकता।',
      sinModelo:
        'जवाब देने के लिए मुझे एक AI मॉडल चाहिए, और अभी कोई उपलब्ध नहीं है। विकल्प 1 (स्थानीय, निजी): सेवाएँ में Ollama चालू करें और AI › स्थानीय मॉडल में कोई मॉडल इंस्टॉल करें (जैसे llama3.2)। विकल्प 2: नीचे दिए चयनकर्ता में कोई क्लाउड प्रदाता चुनें।',
    },
    titulo: 'Zen-Pas, WolfCore Dev सहायक',
    abrir: 'सहायक Zen-Pas खोलें',
    cerrar: 'Zen-Pas बंद करें',
    ayudaMover: 'इसे खींचें या तीर कुंजियों से हिलाएँ; Esc पैनल बंद करता है',
    soloLectura: 'केवल पढ़ने के लिए: Zen-Pas मैनुअल और ऐप की स्थिति देखता है, पर कुछ बदलता या चलाता नहीं।',
    conversacion: 'Zen-Pas के साथ बातचीत',
    vacio:
      'मुझसे WolfCore Dev के बारे में पूछें: सेवाएँ, प्रोजेक्ट, डेटाबेस, टनल, AI… यदि प्रश्न ऐप से जुड़ा नहीं है, तो मैं उत्तर नहीं दूँगा।',
    rechazo: 'मैं केवल WolfCore Dev में मदद कर सकता हूँ। ऐप के बारे में कोई प्रश्न पूछकर देखें।',
    irA: (pantalla: string) => `${pantalla} पर जाएँ`,
    fuentes: 'मैनुअल के स्रोत',
    viaLocal: (modelo: string) => `${modelo} ने इसी कंप्यूटर पर उत्तर दिया`,
    viaNube: (nombre: string) => `${nombre} ने उत्तर दिया (प्रश्न कंप्यूटर से बाहर गया)`,
    pensando: 'Zen-Pas मैनुअल में खोज रहा है…',
    dondeSeProcesa: 'प्रोसेसिंग कहाँ होती है',
    local: 'इसी कंप्यूटर पर (Ollama)',
    saleDelEquipo: 'कंप्यूटर से बाहर जाता है',
    sinModeloLocal:
      'Ollama में कोई मॉडल इंस्टॉल नहीं है: AI › स्थानीय मॉडल में एक इंस्टॉल करें या क्लाउड प्रदाता चुनें।',
    avisoNube: (nombre: string) =>
      `आपका प्रश्न, मैनुअल के कुछ अंश और बिना नामों का स्थिति-सारांश इस कंप्यूटर से ${nombre} को भेजे जाएँगे। Zen-Pas कभी कुंजियाँ या .env फ़ाइलें नहीं भेजता।`,
    aceptoNube: 'मैं समझता हूँ कि मेरा प्रश्न इस कंप्यूटर से बाहर जाता है',
    pregunta: 'आपका प्रश्न',
    ejemplo: 'उदाहरण: डेटाबेस कैसे बनाऊँ?',
    cancelar: 'रद्द करें',
    preguntar: 'पूछें',
    enmascarado: 'उत्तर का एक हिस्सा गुप्त जानकारी जैसा लगा, इसलिए छिपा दिया गया।',
  },
  respaldoNube: {
    titulo: 'क्लाउड में एन्क्रिप्टेड बैकअप',
    descripcion:
      'WolfCore Dev एक एन्क्रिप्टेड फ़ाइल को ऐसे फ़ोल्डर में सहेजता है जिसे Google Drive, OneDrive या Dropbox सिंक करता है। यह किसी भी क्लाउड में साइन इन नहीं करता और आपका पासफ़्रेज़ नहीं सहेजता: उसके बिना कोई भी बैकअप नहीं खोल सकता।',
    aviso: 'पासफ़्रेज़ को सुरक्षित जगह रखें। खो जाने पर बैकअप वापस नहीं पाया जा सकता।',
    carpeta: 'सिंक किया जाने वाला फ़ोल्डर',
    sinCarpeta: 'आपने अभी तक कोई फ़ोल्डर नहीं चुना है।',
    elegir: 'फ़ोल्डर चुनें…',
    sugeridas: 'पाए गए फ़ोल्डर',
    copias: 'रखी जाने वाली प्रतियाँ',
    incluirBases: 'डेटाबेस शामिल करें',
    incluirCa: 'CA और प्रमाणपत्र शामिल करें',
    frase: 'एन्क्रिप्शन पासफ़्रेज़',
    fraseRepetida: 'पासफ़्रेज़ दोबारा लिखें',
    problemas: {
      frase_corta: (min: number) => `पासफ़्रेज़ में कम से कम ${min} अक्षर होने चाहिए।`,
      distinta: 'दोनों पासफ़्रेज़ मेल नहीं खाते।',
    },
    respaldar: 'अभी बैकअप लें',
    hecho: (copias: number) => `बैकअप सहेजा गया और सत्यापित हुआ। फ़ोल्डर में प्रतियाँ: ${copias}।`,
    listaTitulo: 'फ़ोल्डर में बैकअप',
    vacia: 'इस फ़ोल्डर में कोई बैकअप नहीं है।',
    verificar: 'सत्यापित करें',
    restaurar: 'पुनर्स्थापित करें…',
    verificado: 'बैकअप उस पासफ़्रेज़ से खुलता है और सुरक्षित है।',
    pideFrase: 'सत्यापित या पुनर्स्थापित करने के लिए पासफ़्रेज़ लिखें।',
  },
  nav: {
    ayuda: 'सहायता',
  },
  barra: {
    contraerBuscador: 'खोज को आवर्धक शीशे में समेटें',
    expandirBuscador: 'पूरी खोज दिखाएँ',
    memoriaAyuda: 'कितना खाली करना है चुनें: हल्का, मध्यम या गहरा',
    discoEtiqueta: 'डिस्क स्थान खाली करें',
    discoAyuda: 'हटाई जा सकने वाली अस्थायी फ़ाइलें और कैश खोजता है और कुछ भी हटाने से पहले सूची दिखाता है',
    atras: 'पीछे (Alt+←)',
    adelante: 'आगे (Alt+→)',
    ayuda: 'इस स्क्रीन की सहायता (F1)',
    volverA: (pantalla: string) => `${pantalla} पर वापस जाएँ`,
  },
  ayuda: {
    descripcion: 'WolfCore Dev का मैनुअल, खोज के साथ। किसी भी स्क्रीन पर F1 दबाएँ, उसका अध्याय खुल जाएगा।',
    buscar: 'मैनुअल में खोजें… (जैसे “पोर्ट बदलना”, “डेटाबेस बनाना”)',
    capitulos: 'अध्याय',
    resultados: (n: number) => `${n} परिणाम`,
    sinResultados: (q: string) => `मैनुअल में “${q}” नहीं मिला। दूसरे शब्द आज़माएँ या Zen-Pas से पूछें।`,
    preguntarLobo: 'Zen-Pas से पूछें',
    soloEspanol: 'फ़िलहाल मैनुअल केवल स्पेनिश में उपलब्ध है।',
    masEnManual: 'मैनुअल में और देखें →',
    capituloNoExiste: 'यह अध्याय मौजूद नहीं है। सूची से कोई चुनें।',
    grupoManual: 'मैनुअल',
  },
  depuracion: {
    elegirPhp: (dominio: string) => `${dominio} के लिए PHP चुनें →`,
  },
  selectorModelo: {
    vision: 'दृष्टि',
    grupoCombos: 'कॉम्बो (बैकअप के साथ कई प्रदाता)',
    comboEtiqueta: 'कॉम्बो',
    etiqueta: 'मॉडल',
    automatico: 'स्वचालित (पहला उपलब्ध स्थानीय मॉडल)',
    grupoLocal: 'इस कंप्यूटर पर',
    grupoNube: 'क्लाउड (प्रश्न कंप्यूटर से बाहर जाता है)',
    nubeEtiqueta: 'क्लाउड',
    local: 'स्थानीय',
    nube: 'क्लाउड',
    usando: 'उपयोग में: {modelo} ({donde})',
    ollamaApagado: 'Ollama चालू नहीं है।',
    encender: 'चालू करें? (AI › स्थानीय)',
    sinModelos: 'कोई स्थानीय मॉडल इंस्टॉल नहीं है।',
    instalar: 'एक इंस्टॉल करें? (AI › स्थानीय)',
    buscar: 'फिर से खोजें',
  },
  acercaDe: {
    queEs:
      'WolfCore Dev Windows पर आपके स्थानीय डेवलपमेंट वातावरण को संभालता है: सेवाएँ, HTTPS वाली .test साइटें, डेटाबेस, टनल, टूल और AI, सब एक ही ऐप में।',
    incluyeTitulo: 'इसमें क्या है',
    incluye:
      'सेवाएँ (Nginx, PHP, MySQL, MariaDB, PostgreSQL, Redis, MongoDB), रेसिपी वाले प्रोजेक्ट और .test साइटें, टनल, टेस्ट मेल, टूल (कनवर्टर, एडिटर, स्क्रीनशॉट, HTTP क्लाइंट), लोकल और क्लाउड AI, Doctor, डिस्क की सेहत और 16 भाषाएँ।',
    licenciaPrograma: 'WolfCore Dev MIT लाइसेंस के तहत वितरित किया जाता है।',
    notasTitulo: (v: string) => `संस्करण ${v} में नया क्या है`,
    sinNotas: 'इस संस्करण के लिए कोई नोट नहीं है।',
    anteriores: 'पिछले संस्करण',
    creditosTitulo: 'क्रेडिट और तृतीय-पक्ष लाइसेंस',
    creditosTexto:
      'WolfCore Dev मुक्त सॉफ़्टवेयर पर आधारित है। यह सूची ऐप के साथ आने वाली प्रोडक्शन निर्भरताओं और उनके लाइसेंस से बनाई गई है।',
    verLicencias: (n: number) => `सभी ${n} निर्भरताएँ दिखाएँ`,
    ocultarLicencias: 'सूची छिपाएँ',
    buscarLicencia: 'निर्भरता खोजें…',
    sinCoincidencias: 'कोई मेल नहीं मिला।',
    abrirManual: 'मैनुअल खोलें',
    abrirRepositorio: 'रिपॉज़िटरी और रिलीज़',
  },
  plantillas: {
    renombrar: {
      titulo: 'टेम्पलेट का नाम बदलें',
      hecha: (nombre: string) => `टेम्पलेट का नाम बदलकर “${nombre}” कर दिया गया।`,
      error: 'टेम्पलेट का नाम नहीं बदला जा सका',
    },
    carpeta: {
      titulo: 'फ़ोल्डर से टेम्पलेट',
      intro:
        'किसी प्रोजेक्ट का फ़ोल्डर चुनें: नए प्रोजेक्ट शुरू करने के लिए उसकी फ़ाइलों की एक प्रति टेम्पलेट के रूप में सहेजी जाती है। .env, vendor, node_modules, .git, कुंजियाँ और गोपनीय लगने वाली फ़ाइलें कभी शामिल नहीं होतीं।',
      elegir: 'फ़ोल्डर चुनें',
      cambiar: 'फ़ोल्डर बदलें',
      sinElegir: 'अभी तक कोई फ़ोल्डर नहीं चुना गया है।',
    },
    lista: {
      desdeCarpeta: 'फ़ोल्डर से बनाएँ',
      editarEtiqueta: (nombre: string) => `टेम्पलेट ${nombre} का नाम बदलें`,
    },
  },
  panelDisco: {
    buscando: 'साफ़ किए जा सकने वाले आइटम खोजे जा रहे हैं…',
    nada: 'अभी साफ़ करने के लिए कुछ भी सुरक्षित नहीं है।',
    recientes: '24 घंटे से नई अस्थायी फ़ाइलों और उपयोग में मौजूद चीज़ों को छुआ नहीं जाता।',
    limpiarX: (x: string) => `${x} साफ़ करें`,
    todoEnUso: 'कुछ भी खाली नहीं हुआ: फ़ाइलें उपयोग में हैं। उन प्रोग्रामों को बंद करें और फिर प्रयास करें।',
    soloPapelera: 'सब कुछ रीसायकल बिन में गया: उसे खाली करने पर जगह वापस मिलेगी।',
    ahoraLibres: (x: string) => `अब ${x} खाली है।`,
    usados: (u: string, t: string) => `${t} में से ${u} उपयोग में`,
  },
  nuevoProyecto: {
    terminal: {
      abrir: 'समाप्त होने पर फ़ोल्डर में टर्मिनल खोलें',
      cual: 'टर्मिनल',
    },
    faltaRuntime: (n: string) => `${n} नहीं है: प्रोजेक्ट बनाने से पहले इसे सर्विसेज़ से इंस्टॉल करें।`,
    categorias: {
      frontend: 'फ्रंटएंड',
      backend: 'बैकएंड',
      estatico: 'स्थैतिक',
    },
    tipos: {
      rails: {
        nombre: 'Ruby on Rails',
        descripcion: 'Ruby · rails new',
      },
      dotnet: {
        nombre: '.NET',
        descripcion: '.NET · dotnet new web',
      },
      go: {
        nombre: 'Go',
        descripcion: 'Go · go mod init',
      },
      flask: {
        nombre: 'Flask',
        descripcion: 'Python · pip install flask',
      },
      django: {
        nombre: 'Django',
        descripcion: 'Python · django-admin startproject',
      },
      nest: {
        nombre: 'NestJS',
        descripcion: 'Node · nest new',
      },
      express: {
        nombre: 'Express',
        descripcion: 'Node · express-generator',
      },
      nuxt: {
        nombre: 'Nuxt',
        descripcion: 'Node · nuxi init',
      },
      next: {
        nombre: 'Next.js',
        descripcion: 'Node · create-next-app',
      },
      astro: {
        nombre: 'Astro',
        descripcion: 'Node · create-astro',
      },
      angular: {
        nombre: 'Angular',
        descripcion: 'Node · ng new',
      },
      svelte: {
        nombre: 'Svelte',
        descripcion: 'Node · sv create',
      },
      vue: {
        nombre: 'Vue',
        descripcion: 'Node · create-vue',
      },
      react: {
        nombre: 'React',
        descripcion: 'Node · create-vite',
      },
    },
  },
  chat: {
    pestana: 'चैट',
    lista: 'बातचीत',
    nueva: 'नई बातचीत',
    listaVacia: 'अभी कोई बातचीत नहीं है। अपना पहला संदेश लिखें।',
    sinTitulo: 'बिना शीर्षक की बातचीत',
    renombrar: 'नाम बदलें',
    renombrarTitulo: 'बातचीत का नाम',
    borrar: 'हटाएँ',
    borrarTitulo: 'इस बातचीत को हटाएँ?',
    borrarTexto: 'इस कंप्यूटर से «{titulo}» हटा दी जाएगी। इसे पूर्ववत नहीं किया जा सकता।',
    borrarTodo: 'सब हटाएँ',
    borrarTodoTitulo: 'चैट का पूरा इतिहास हटाएँ?',
    borrarTodoTexto: 'इस कंप्यूटर से सभी बातचीत हटा दी जाएँगी। इसे पूर्ववत नहीं किया जा सकता।',
    cancelar: 'रद्द करें',
    cerrar: 'बंद करें',
    exportar: '.md में निर्यात करें',
    exportado: 'बातचीत निर्यात हो गई।',
    exportadoEl: 'WolfCore Dev से निर्यात, दिनांक:',
    con: 'के साथ',
    usted: 'आप',
    modelo: 'मॉडल',
    sinAcceso:
      'यह चैट आपका प्रोग्राम, प्रोजेक्ट या फ़ाइलें नहीं देख सकती: केवल वही जो आप यहाँ लिखें, चिपकाएँ या संलग्न करें।',
    vacioTitulo: 'जो चाहें उस पर बात करें',
    vacioTexto:
      'ऊपर कोई मॉडल चुनें और अपना संदेश लिखें। आप पाठ चिपका सकते हैं या दृष्टि वाले मॉडल के साथ छवि संलग्न कर सकते हैं।',
    sug1: 'किसी अवधारणा को सरल उदाहरण से समझाएँ',
    sug2: 'औपचारिक ईमेल लिखने में मेरी मदद करें',
    sug3: 'इस पाठ की समीक्षा करें और इसे बेहतर बनाएँ:',
    sug4: 'किसी छोटे प्रोजेक्ट के लिए विचार दें',
    escribir: 'अपना संदेश लिखें…',
    enviar: 'भेजें',
    detener: 'रोकें',
    reintentar: 'फिर से प्रयास करें',
    copiar: 'कॉपी करें',
    copiado: 'कॉपी हो गया',
    copiarCodigo: 'कोड कॉपी करें',
    codigo: 'कोड',
    atajo: 'Enter भेजता है · Shift+Enter नई पंक्ति जोड़ता है',
    pensando: 'सोच रहा है…',
    razonamiento: 'मॉडल का तर्क',
    incompleta: 'उत्तर पूरा होने से पहले रुक गया।',
    cortada: 'प्रदाता की लंबाई सीमा के कारण उत्तर कट गया।',
    respondioRespaldo: 'कॉम्बो के बैकअप ने उत्तर दिया।',
    enEsteEquipo: 'इस कंप्यूटर पर',
    saleDelEquipo: 'क्लाउड: पाठ कंप्यूटर से बाहर जाता है',
    adjuntar: 'छवि संलग्न करें',
    sinVision: 'यह मॉडल छवियाँ स्वीकार नहीं करता। छवि संलग्न करने के लिए «दृष्टि» लेबल वाला मॉडल चुनें।',
    imagenTipo: 'केवल PNG, JPEG या WebP छवियाँ स्वीकार की जाती हैं।',
    imagenTamano: 'छवि {mb} MB से बड़ी है।',
    imagenMaximo: 'एक संदेश में अधिकतम {n} छवियाँ संलग्न की जा सकती हैं।',
    imagenesMax: 'अधिकतम {n} छवियाँ, प्रत्येक {mb} तक (PNG, JPEG या WebP)।',
    imagenesEnviadas: 'भेजी गई छवियाँ: {n} (इतिहास में सहेजी नहीं जातीं)।',
    quitarImagen: 'छवि हटाएँ',
    secretosTitulo: 'आपके संदेश में कुंजियाँ या गोपनीय जानकारी लगती है',
    secretosTexto:
      'कंप्यूटर से बाहर गई जानकारी वापस नहीं ली जा सकती। आप भेजने से पहले उसे संदेश से हटा सकते हैं या जानबूझकर जैसा है वैसा भेज सकते हैं।',
    secretosNota:
      'यह गलत अलर्ट हो सकता है (जैसे लंबा पहचानकर्ता)। इतिहास में कुंजियाँ कभी सहेजी नहीं जातीं: सहेजते समय उन्हें छिपा दिया जाता है।',
    secretoClave: 'कुंजी या टोकन',
    secretoRotulado: 'पासवर्ड या गोपनीय मान',
    secretoPrivada: 'निजी कुंजी',
    secretoOpaca: 'संदिग्ध लंबी स्ट्रिंग',
    secretoLargo: '{n} अक्षर',
    quitarYEnviar: 'हटाकर भेजें',
    enviarAsi: 'जैसा है वैसा भेजें',
    nubeTitulo: 'यह संदेश आपके कंप्यूटर से बाहर जाएगा',
    nubeTexto:
      'इस चैट में आप जो लिखेंगे (और छवियाँ) वह इंटरनेट पर {proveedores} को भेजा जाएगा। प्रदाता उसे रख सकता है और आपकी योजना के अनुसार उपयोग पर शुल्क लग सकता है। यदि आप ऐसा नहीं चाहते, तो स्थानीय मॉडल चुनें।',
    nubeNota: 'प्रत्येक प्रदाता के लिए केवल एक बार पूछा जाता है। आप इस सूचना की सहमति कभी भी वापस ले सकते हैं।',
    nubeAceptar: 'समझ गया, आगे बढ़ें',
    nubeRevocar: 'क्लाउड सूचना वापस लें',
  },
};
