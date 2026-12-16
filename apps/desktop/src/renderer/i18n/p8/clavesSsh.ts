/**
 * Textos de Claves SSH (P8), en los 16 idiomas. `es` es la forma de referencia.
 */
const es = {
  tarjeta: {
    nombre: 'Claves SSH',
    descripcion: 'Ver sus claves públicas, crear una nueva y llevarla a GitHub.',
  },
  claves: 'llave pública privada crear servidor',
  intro:
    'Una clave SSH le deja entrar a GitHub o a un servidor sin escribir la contraseña. Tiene dos partes: la pública, que se comparte, y la privada, que nunca sale de su equipo.',
  tusClaves: 'Sus claves públicas',
  carpeta: (ruta: string) => `Carpeta: ${ruta}`,
  sinClaves: 'Aún no hay claves en esta carpeta. Cree la primera aquí abajo.',
  huella: 'Huella',
  sinEtiqueta: 'sin etiqueta',
  sinPrivada: 'Solo está la parte pública: su clave privada no está en esta carpeta.',
  copiarPublica: 'Copiar clave pública',
  actualizar: 'Actualizar',
  crear: {
    titulo: 'Crear una clave nueva',
    tipo: 'Se crea una clave ed25519, la recomendada hoy: corta, rápida y segura.',
    nombre: 'Nombre del archivo',
    nombreAyuda:
      'Solo letras, números, guiones y puntos. Si ya existe una clave con ese nombre, no se toca.',
    etiqueta: 'Etiqueta (opcional)',
    etiquetaMarcador: 'Por ejemplo: su correo',
    frase: 'Frase de contraseña (opcional)',
    fraseRepetir: 'Repita la frase',
    fraseAyuda:
      'Con frase, quien copie su clave privada no podrá usarla. Se la pedirán cada vez que use la clave; no se guarda en ningún sitio y no se puede recuperar.',
    comoSeCrea:
      'Sin frase, la crea el generador de Windows (ssh-keygen). Con frase, la crea WolfCore Dev por dentro: ssh-keygen solo acepta la frase escrita en la línea de órdenes, donde otros programas del equipo podrían verla.',
    boton: 'Crear clave',
  },
  hecho: {
    titulo: 'Clave creada',
    texto: (archivo: string) =>
      `Su clave pública está en ${archivo}. Cópiela y péguela donde se la pidan.`,
    privada:
      'La clave privada queda en la misma carpeta, con el mismo nombre sin «.pub». No la comparta ni la envíe a nadie.',
  },
  errores: {
    nombre: 'Ese nombre no sirve. Use solo letras, números, guiones y puntos, sin espacios.',
    comentario: 'La etiqueta solo admite letras, números, espacios y los signos @ . _ + -',
    frase: 'La frase debe tener al menos 8 caracteres.',
    fraseDistinta: 'Las dos frases no coinciden.',
    existe: (nombre: string) =>
      `Ya hay una clave llamada «${nombre}». No se ha tocado: elija otro nombre.`,
    fallo: 'No se pudo crear la clave. No se cambió nada en su carpeta.',
  },
  github: {
    titulo: 'Cómo usarla en GitHub',
    pasos: [
      'Copie su clave pública con el botón de arriba.',
      'En GitHub abra Settings → SSH and GPG keys → New SSH key. La dirección es:',
      'Escriba un título, pegue la clave en «Key» y pulse Add SSH key.',
      'Compruebe la conexión con esta orden en una terminal:',
    ],
    respuesta:
      'Si todo va bien, GitHub le saluda con su nombre de usuario. La primera vez le preguntará si confía en el servidor: compare la huella con la que publica GitHub antes de aceptar.',
    otroNombre:
      'Si la clave no se llama id_ed25519, ssh no la prueba sola: indíquela con «ssh -i» o añádala a su archivo config.',
  },
};

export type TextosClavesSsh = typeof es;

const en: TextosClavesSsh = {
  tarjeta: {
    nombre: 'SSH keys',
    descripcion: 'See your public keys, create a new one and take it to GitHub.',
  },
  claves: 'key public private create server',
  intro:
    'An SSH key lets you sign in to GitHub or a server without typing the password. It has two parts: the public one, which you share, and the private one, which never leaves your computer.',
  tusClaves: 'Your public keys',
  carpeta: (ruta) => `Folder: ${ruta}`,
  sinClaves: 'There are no keys in this folder yet. Create the first one below.',
  huella: 'Fingerprint',
  sinEtiqueta: 'no label',
  sinPrivada: 'Only the public part is here: its private key is not in this folder.',
  copiarPublica: 'Copy public key',
  actualizar: 'Refresh',
  crear: {
    titulo: 'Create a new key',
    tipo: 'An ed25519 key is created, the one recommended today: short, fast and secure.',
    nombre: 'File name',
    nombreAyuda:
      'Only letters, numbers, hyphens and dots. If a key with that name already exists, it is left untouched.',
    etiqueta: 'Label (optional)',
    etiquetaMarcador: 'For example: your email',
    frase: 'Passphrase (optional)',
    fraseRepetir: 'Repeat the passphrase',
    fraseAyuda:
      'With a passphrase, anyone who copies your private key cannot use it. You will be asked for it each time you use the key; it is not saved anywhere and cannot be recovered.',
    comoSeCrea:
      'Without a passphrase, the Windows generator (ssh-keygen) creates it. With a passphrase, WolfCore Dev creates it internally: ssh-keygen only takes the passphrase on the command line, where other programs on the computer could see it.',
    boton: 'Create key',
  },
  hecho: {
    titulo: 'Key created',
    texto: (archivo) =>
      `Your public key is in ${archivo}. Copy it and paste it where it is asked for.`,
    privada:
      'The private key stays in the same folder, with the same name without ".pub". Do not share it or send it to anyone.',
  },
  errores: {
    nombre: 'That name will not work. Use only letters, numbers, hyphens and dots, without spaces.',
    comentario: 'The label only takes letters, numbers, spaces and the signs @ . _ + -',
    frase: 'The passphrase must be at least 8 characters long.',
    fraseDistinta: 'The two passphrases do not match.',
    existe: (nombre) =>
      `There is already a key called "${nombre}". It was not touched: choose another name.`,
    fallo: 'The key could not be created. Nothing was changed in your folder.',
  },
  github: {
    titulo: 'How to use it on GitHub',
    pasos: [
      'Copy your public key with the button above.',
      'On GitHub open Settings → SSH and GPG keys → New SSH key. The address is:',
      'Type a title, paste the key into "Key" and press Add SSH key.',
      'Check the connection with this command in a terminal:',
    ],
    respuesta:
      'If all goes well, GitHub greets you by your username. The first time it will ask whether you trust the server: compare the fingerprint with the one GitHub publishes before accepting.',
    otroNombre:
      'If the key is not called id_ed25519, ssh does not try it on its own: pass it with "ssh -i" or add it to your config file.',
  },
};

const fr: TextosClavesSsh = {
  tarjeta: {
    nombre: 'Clés SSH',
    descripcion: 'Voir vos clés publiques, en créer une nouvelle et l’ajouter à GitHub.',
  },
  claves: 'clef publique privée créer serveur',
  intro:
    'Une clé SSH vous permet d’entrer sur GitHub ou sur un serveur sans saisir le mot de passe. Elle a deux parties : la publique, que l’on partage, et la privée, qui ne quitte jamais votre ordinateur.',
  tusClaves: 'Vos clés publiques',
  carpeta: (ruta) => `Dossier : ${ruta}`,
  sinClaves: 'Il n’y a pas encore de clé dans ce dossier. Créez la première ci-dessous.',
  huella: 'Empreinte',
  sinEtiqueta: 'sans étiquette',
  sinPrivada: 'Seule la partie publique est là : sa clé privée n’est pas dans ce dossier.',
  copiarPublica: 'Copier la clé publique',
  actualizar: 'Actualiser',
  crear: {
    titulo: 'Créer une nouvelle clé',
    tipo: 'Une clé ed25519 est créée, celle que l’on recommande aujourd’hui : courte, rapide et sûre.',
    nombre: 'Nom du fichier',
    nombreAyuda:
      'Seulement des lettres, des chiffres, des tirets et des points. Si une clé porte déjà ce nom, elle n’est pas touchée.',
    etiqueta: 'Étiquette (facultative)',
    etiquetaMarcador: 'Par exemple : votre adresse e-mail',
    frase: 'Phrase secrète (facultative)',
    fraseRepetir: 'Répétez la phrase',
    fraseAyuda:
      'Avec une phrase, celui qui copie votre clé privée ne pourra pas s’en servir. Elle vous sera demandée à chaque utilisation de la clé ; elle n’est enregistrée nulle part et ne peut pas être récupérée.',
    comoSeCrea:
      'Sans phrase, c’est le générateur de Windows (ssh-keygen) qui la crée. Avec une phrase, WolfCore Dev la crée en interne : ssh-keygen n’accepte la phrase que sur la ligne de commande, où d’autres programmes de l’ordinateur pourraient la voir.',
    boton: 'Créer la clé',
  },
  hecho: {
    titulo: 'Clé créée',
    texto: (archivo) =>
      `Votre clé publique est dans ${archivo}. Copiez-la et collez-la là où on vous la demande.`,
    privada:
      'La clé privée reste dans le même dossier, avec le même nom sans « .pub ». Ne la partagez pas et ne l’envoyez à personne.',
  },
  errores: {
    nombre:
      'Ce nom ne convient pas. Utilisez seulement des lettres, des chiffres, des tirets et des points, sans espaces.',
    comentario:
      'L’étiquette n’accepte que des lettres, des chiffres, des espaces et les signes @ . _ + -',
    frase: 'La phrase doit compter au moins 8 caractères.',
    fraseDistinta: 'Les deux phrases ne sont pas identiques.',
    existe: (nombre) =>
      `Il existe déjà une clé nommée « ${nombre} ». Elle n’a pas été touchée : choisissez un autre nom.`,
    fallo: 'La clé n’a pas pu être créée. Rien n’a été modifié dans votre dossier.',
  },
  github: {
    titulo: 'Comment l’utiliser sur GitHub',
    pasos: [
      'Copiez votre clé publique avec le bouton ci-dessus.',
      'Sur GitHub, ouvrez Settings → SSH and GPG keys → New SSH key. L’adresse est :',
      'Saisissez un titre, collez la clé dans « Key » et appuyez sur Add SSH key.',
      'Vérifiez la connexion avec cette commande dans un terminal :',
    ],
    respuesta:
      'Si tout va bien, GitHub vous salue par votre nom d’utilisateur. La première fois, il demandera si vous faites confiance au serveur : comparez l’empreinte avec celle que publie GitHub avant d’accepter.',
    otroNombre:
      'Si la clé ne s’appelle pas id_ed25519, ssh ne l’essaie pas tout seul : indiquez-la avec « ssh -i » ou ajoutez-la à votre fichier config.',
  },
};

const pt: TextosClavesSsh = {
  tarjeta: {
    nombre: 'Chaves SSH',
    descripcion: 'Ver as suas chaves públicas, criar uma nova e levá-la ao GitHub.',
  },
  claves: 'chave pública privada criar servidor',
  intro:
    'Uma chave SSH permite entrar no GitHub ou em um servidor sem digitar a senha. Ela tem duas partes: a pública, que se compartilha, e a privada, que nunca sai do seu computador.',
  tusClaves: 'Suas chaves públicas',
  carpeta: (ruta) => `Pasta: ${ruta}`,
  sinClaves: 'Ainda não há chaves nesta pasta. Crie a primeira aqui embaixo.',
  huella: 'Impressão digital',
  sinEtiqueta: 'sem etiqueta',
  sinPrivada: 'Só a parte pública está aqui: a chave privada não está nesta pasta.',
  copiarPublica: 'Copiar chave pública',
  actualizar: 'Atualizar',
  crear: {
    titulo: 'Criar uma chave nova',
    tipo: 'É criada uma chave ed25519, a recomendada hoje: curta, rápida e segura.',
    nombre: 'Nome do arquivo',
    nombreAyuda:
      'Só letras, números, hifens e pontos. Se já existir uma chave com esse nome, ela não é alterada.',
    etiqueta: 'Etiqueta (opcional)',
    etiquetaMarcador: 'Por exemplo: o seu e-mail',
    frase: 'Frase secreta (opcional)',
    fraseRepetir: 'Repita a frase',
    fraseAyuda:
      'Com frase, quem copiar a sua chave privada não poderá usá-la. Ela será pedida sempre que você usar a chave; não fica guardada em lugar nenhum e não pode ser recuperada.',
    comoSeCrea:
      'Sem frase, quem cria é o gerador do Windows (ssh-keygen). Com frase, o WolfCore Dev cria por dentro: o ssh-keygen só aceita a frase na linha de comando, onde outros programas do computador poderiam vê-la.',
    boton: 'Criar chave',
  },
  hecho: {
    titulo: 'Chave criada',
    texto: (archivo) => `A sua chave pública está em ${archivo}. Copie e cole onde for pedida.`,
    privada:
      'A chave privada fica na mesma pasta, com o mesmo nome sem ".pub". Não a compartilhe nem a envie a ninguém.',
  },
  errores: {
    nombre: 'Esse nome não serve. Use só letras, números, hifens e pontos, sem espaços.',
    comentario: 'A etiqueta só aceita letras, números, espaços e os sinais @ . _ + -',
    frase: 'A frase deve ter pelo menos 8 caracteres.',
    fraseDistinta: 'As duas frases não coincidem.',
    existe: (nombre) =>
      `Já existe uma chave chamada "${nombre}". Ela não foi alterada: escolha outro nome.`,
    fallo: 'Não foi possível criar a chave. Nada foi alterado na sua pasta.',
  },
  github: {
    titulo: 'Como usá-la no GitHub',
    pasos: [
      'Copie a sua chave pública com o botão acima.',
      'No GitHub abra Settings → SSH and GPG keys → New SSH key. O endereço é:',
      'Escreva um título, cole a chave em "Key" e pressione Add SSH key.',
      'Confira a conexão com este comando em um terminal:',
    ],
    respuesta:
      'Se tudo der certo, o GitHub cumprimenta você pelo nome de usuário. Na primeira vez ele perguntará se você confia no servidor: compare a impressão digital com a que o GitHub publica antes de aceitar.',
    otroNombre:
      'Se a chave não se chamar id_ed25519, o ssh não a testa sozinho: indique-a com "ssh -i" ou adicione-a ao seu arquivo config.',
  },
};

const de: TextosClavesSsh = {
  tarjeta: {
    nombre: 'SSH-Schlüssel',
    descripcion:
      'Ihre öffentlichen Schlüssel ansehen, einen neuen erstellen und bei GitHub eintragen.',
  },
  claves: 'schlüssel öffentlich privat erstellen server',
  intro:
    'Mit einem SSH-Schlüssel melden Sie sich bei GitHub oder einem Server an, ohne das Passwort einzugeben. Er hat zwei Teile: den öffentlichen, den man weitergibt, und den privaten, der Ihren Computer nie verlässt.',
  tusClaves: 'Ihre öffentlichen Schlüssel',
  carpeta: (ruta) => `Ordner: ${ruta}`,
  sinClaves: 'In diesem Ordner gibt es noch keine Schlüssel. Erstellen Sie unten den ersten.',
  huella: 'Fingerabdruck',
  sinEtiqueta: 'ohne Bezeichnung',
  sinPrivada:
    'Nur der öffentliche Teil ist da: Der private Schlüssel liegt nicht in diesem Ordner.',
  copiarPublica: 'Öffentlichen Schlüssel kopieren',
  actualizar: 'Aktualisieren',
  crear: {
    titulo: 'Neuen Schlüssel erstellen',
    tipo: 'Es wird ein ed25519-Schlüssel erstellt, der heute empfohlene: kurz, schnell und sicher.',
    nombre: 'Dateiname',
    nombreAyuda:
      'Nur Buchstaben, Ziffern, Bindestriche und Punkte. Gibt es schon einen Schlüssel mit diesem Namen, bleibt er unberührt.',
    etiqueta: 'Bezeichnung (optional)',
    etiquetaMarcador: 'Zum Beispiel: Ihre E-Mail-Adresse',
    frase: 'Passphrase (optional)',
    fraseRepetir: 'Passphrase wiederholen',
    fraseAyuda:
      'Mit Passphrase kann niemand Ihren privaten Schlüssel benutzen, der ihn kopiert. Sie wird bei jeder Verwendung des Schlüssels abgefragt; sie wird nirgends gespeichert und lässt sich nicht wiederherstellen.',
    comoSeCrea:
      'Ohne Passphrase erstellt ihn der Generator von Windows (ssh-keygen). Mit Passphrase erstellt ihn WolfCore Dev intern: ssh-keygen nimmt die Passphrase nur in der Befehlszeile an, wo andere Programme des Computers sie sehen könnten.',
    boton: 'Schlüssel erstellen',
  },
  hecho: {
    titulo: 'Schlüssel erstellt',
    texto: (archivo) =>
      `Ihr öffentlicher Schlüssel liegt in ${archivo}. Kopieren Sie ihn und fügen Sie ihn dort ein, wo er verlangt wird.`,
    privada:
      'Der private Schlüssel bleibt im selben Ordner, mit demselben Namen ohne „.pub“. Geben Sie ihn nicht weiter und senden Sie ihn niemandem.',
  },
  errores: {
    nombre:
      'Dieser Name geht nicht. Verwenden Sie nur Buchstaben, Ziffern, Bindestriche und Punkte, ohne Leerzeichen.',
    comentario:
      'Die Bezeichnung erlaubt nur Buchstaben, Ziffern, Leerzeichen und die Zeichen @ . _ + -',
    frase: 'Die Passphrase muss mindestens 8 Zeichen lang sein.',
    fraseDistinta: 'Die beiden Passphrasen stimmen nicht überein.',
    existe: (nombre) =>
      `Es gibt schon einen Schlüssel namens „${nombre}“. Er wurde nicht verändert: Wählen Sie einen anderen Namen.`,
    fallo: 'Der Schlüssel konnte nicht erstellt werden. In Ihrem Ordner wurde nichts geändert.',
  },
  github: {
    titulo: 'So verwenden Sie ihn bei GitHub',
    pasos: [
      'Kopieren Sie Ihren öffentlichen Schlüssel mit der Schaltfläche oben.',
      'Öffnen Sie bei GitHub Settings → SSH and GPG keys → New SSH key. Die Adresse lautet:',
      'Geben Sie einen Titel ein, fügen Sie den Schlüssel unter „Key“ ein und klicken Sie auf Add SSH key.',
      'Prüfen Sie die Verbindung mit diesem Befehl in einem Terminal:',
    ],
    respuesta:
      'Wenn alles stimmt, begrüßt GitHub Sie mit Ihrem Benutzernamen. Beim ersten Mal wird gefragt, ob Sie dem Server vertrauen: Vergleichen Sie den Fingerabdruck mit dem von GitHub veröffentlichten, bevor Sie zustimmen.',
    otroNombre:
      'Heißt der Schlüssel nicht id_ed25519, probiert ssh ihn nicht von selbst: Geben Sie ihn mit „ssh -i“ an oder tragen Sie ihn in Ihre config-Datei ein.',
  },
};

const hi: TextosClavesSsh = {
  tarjeta: {
    nombre: 'SSH कुंजियाँ',
    descripcion: 'अपनी सार्वजनिक कुंजियाँ देखें, नई बनाएँ और उसे GitHub में जोड़ें।',
  },
  claves: 'कुंजी सार्वजनिक निजी बनाएँ सर्वर',
  intro:
    'SSH कुंजी से आप पासवर्ड लिखे बिना GitHub या किसी सर्वर में जा सकते हैं। इसके दो हिस्से होते हैं: सार्वजनिक, जिसे साझा किया जाता है, और निजी, जो आपके कंप्यूटर से कभी बाहर नहीं जाता।',
  tusClaves: 'आपकी सार्वजनिक कुंजियाँ',
  carpeta: (ruta) => `फ़ोल्डर: ${ruta}`,
  sinClaves: 'इस फ़ोल्डर में अभी कोई कुंजी नहीं है। पहली कुंजी नीचे बनाएँ।',
  huella: 'फ़िंगरप्रिंट',
  sinEtiqueta: 'बिना लेबल',
  sinPrivada: 'यहाँ सिर्फ़ सार्वजनिक हिस्सा है: इसकी निजी कुंजी इस फ़ोल्डर में नहीं है।',
  copiarPublica: 'सार्वजनिक कुंजी कॉपी करें',
  actualizar: 'रीफ़्रेश करें',
  crear: {
    titulo: 'नई कुंजी बनाएँ',
    tipo: 'ed25519 कुंजी बनती है, जो आज अनुशंसित है: छोटी, तेज़ और सुरक्षित।',
    nombre: 'फ़ाइल का नाम',
    nombreAyuda: 'सिर्फ़ अक्षर, अंक, हाइफ़न और बिंदु। अगर उस नाम की कुंजी पहले से है, तो उसे छुआ नहीं जाता।',
    etiqueta: 'लेबल (वैकल्पिक)',
    etiquetaMarcador: 'उदाहरण: आपका ईमेल',
    frase: 'पासफ़्रेज़ (वैकल्पिक)',
    fraseRepetir: 'पासफ़्रेज़ दोबारा लिखें',
    fraseAyuda:
      'पासफ़्रेज़ होने पर आपकी निजी कुंजी कॉपी करने वाला उसे इस्तेमाल नहीं कर पाएगा। कुंजी के हर इस्तेमाल पर यह पूछा जाएगा; यह कहीं सहेजा नहीं जाता और वापस नहीं पाया जा सकता।',
    comoSeCrea:
      'पासफ़्रेज़ के बिना इसे Windows का जनरेटर (ssh-keygen) बनाता है। पासफ़्रेज़ के साथ इसे WolfCore Dev अंदर ही बनाता है: ssh-keygen पासफ़्रेज़ सिर्फ़ कमांड लाइन पर लेता है, जहाँ कंप्यूटर के दूसरे प्रोग्राम उसे देख सकते हैं।',
    boton: 'कुंजी बनाएँ',
  },
  hecho: {
    titulo: 'कुंजी बन गई',
    texto: (archivo) => `आपकी सार्वजनिक कुंजी ${archivo} में है। उसे कॉपी करें और जहाँ माँगी जाए वहाँ चिपकाएँ।`,
    privada:
      'निजी कुंजी उसी फ़ोल्डर में रहती है, उसी नाम से पर ".pub" के बिना। उसे किसी से साझा न करें और किसी को न भेजें।',
  },
  errores: {
    nombre: 'यह नाम नहीं चलेगा। सिर्फ़ अक्षर, अंक, हाइफ़न और बिंदु इस्तेमाल करें, बिना स्पेस के।',
    comentario: 'लेबल में सिर्फ़ अक्षर, अंक, स्पेस और ये चिह्न चलते हैं: @ . _ + -',
    frase: 'पासफ़्रेज़ कम से कम 8 अक्षरों का होना चाहिए।',
    fraseDistinta: 'दोनों पासफ़्रेज़ एक जैसे नहीं हैं।',
    existe: (nombre) => `"${nombre}" नाम की कुंजी पहले से है। उसे छुआ नहीं गया: कोई दूसरा नाम चुनें।`,
    fallo: 'कुंजी नहीं बन सकी। आपके फ़ोल्डर में कुछ नहीं बदला गया।',
  },
  github: {
    titulo: 'इसे GitHub में कैसे इस्तेमाल करें',
    pasos: [
      'ऊपर के बटन से अपनी सार्वजनिक कुंजी कॉपी करें।',
      'GitHub में Settings → SSH and GPG keys → New SSH key खोलें। पता यह है:',
      'एक शीर्षक लिखें, कुंजी को "Key" में चिपकाएँ और Add SSH key दबाएँ।',
      'टर्मिनल में इस कमांड से कनेक्शन जाँचें:',
    ],
    respuesta:
      'सब ठीक रहा तो GitHub आपके उपयोगकर्ता नाम से अभिवादन करेगा। पहली बार वह पूछेगा कि क्या आप सर्वर पर भरोसा करते हैं: स्वीकार करने से पहले फ़िंगरप्रिंट को GitHub के प्रकाशित फ़िंगरप्रिंट से मिलाएँ।',
    otroNombre:
      'अगर कुंजी का नाम id_ed25519 नहीं है, तो ssh उसे अपने आप नहीं आज़माता: उसे "ssh -i" से बताएँ या अपनी config फ़ाइल में जोड़ें।',
  },
};

const id: TextosClavesSsh = {
  tarjeta: {
    nombre: 'Kunci SSH',
    descripcion: 'Melihat kunci publik Anda, membuat yang baru, dan memasangnya di GitHub.',
  },
  claves: 'kunci publik privat buat server',
  intro:
    'Kunci SSH memungkinkan Anda masuk ke GitHub atau ke server tanpa mengetik kata sandi. Kunci ini punya dua bagian: yang publik, yang dibagikan, dan yang privat, yang tidak pernah keluar dari komputer Anda.',
  tusClaves: 'Kunci publik Anda',
  carpeta: (ruta) => `Folder: ${ruta}`,
  sinClaves: 'Belum ada kunci di folder ini. Buat yang pertama di bawah.',
  huella: 'Sidik jari',
  sinEtiqueta: 'tanpa label',
  sinPrivada: 'Hanya bagian publik yang ada: kunci privatnya tidak ada di folder ini.',
  copiarPublica: 'Salin kunci publik',
  actualizar: 'Segarkan',
  crear: {
    titulo: 'Buat kunci baru',
    tipo: 'Kunci ed25519 yang dibuat, jenis yang disarankan saat ini: pendek, cepat, dan aman.',
    nombre: 'Nama berkas',
    nombreAyuda:
      'Hanya huruf, angka, tanda hubung, dan titik. Jika sudah ada kunci dengan nama itu, kunci tersebut tidak disentuh.',
    etiqueta: 'Label (opsional)',
    etiquetaMarcador: 'Contoh: email Anda',
    frase: 'Frasa sandi (opsional)',
    fraseRepetir: 'Ulangi frasa sandi',
    fraseAyuda:
      'Dengan frasa sandi, orang yang menyalin kunci privat Anda tidak dapat memakainya. Frasa akan diminta setiap kali kunci dipakai; tidak disimpan di mana pun dan tidak dapat dipulihkan.',
    comoSeCrea:
      'Tanpa frasa sandi, kunci dibuat oleh generator Windows (ssh-keygen). Dengan frasa sandi, WolfCore Dev membuatnya sendiri: ssh-keygen hanya menerima frasa sandi lewat baris perintah, tempat program lain di komputer dapat melihatnya.',
    boton: 'Buat kunci',
  },
  hecho: {
    titulo: 'Kunci dibuat',
    texto: (archivo) =>
      `Kunci publik Anda ada di ${archivo}. Salin lalu tempel di tempat yang memintanya.`,
    privada:
      'Kunci privat tetap di folder yang sama, dengan nama yang sama tanpa ".pub". Jangan bagikan atau kirim kepada siapa pun.',
  },
  errores: {
    nombre:
      'Nama itu tidak dapat dipakai. Gunakan hanya huruf, angka, tanda hubung, dan titik, tanpa spasi.',
    comentario: 'Label hanya menerima huruf, angka, spasi, dan tanda @ . _ + -',
    frase: 'Frasa sandi harus terdiri dari minimal 8 karakter.',
    fraseDistinta: 'Kedua frasa sandi tidak sama.',
    existe: (nombre) =>
      `Sudah ada kunci bernama "${nombre}". Kunci itu tidak disentuh: pilih nama lain.`,
    fallo: 'Kunci tidak dapat dibuat. Tidak ada yang diubah di folder Anda.',
  },
  github: {
    titulo: 'Cara memakainya di GitHub',
    pasos: [
      'Salin kunci publik Anda dengan tombol di atas.',
      'Di GitHub buka Settings → SSH and GPG keys → New SSH key. Alamatnya:',
      'Tulis judul, tempel kunci di "Key", lalu tekan Add SSH key.',
      'Periksa koneksi dengan perintah ini di terminal:',
    ],
    respuesta:
      'Jika semuanya lancar, GitHub menyapa Anda dengan nama pengguna Anda. Pertama kali, Anda akan ditanya apakah memercayai server itu: bandingkan sidik jarinya dengan yang diterbitkan GitHub sebelum menerima.',
    otroNombre:
      'Jika kunci tidak bernama id_ed25519, ssh tidak mencobanya sendiri: sebutkan dengan "ssh -i" atau tambahkan ke berkas config Anda.',
  },
};

const it: TextosClavesSsh = {
  tarjeta: {
    nombre: 'Chiavi SSH',
    descripcion: 'Vedere le sue chiavi pubbliche, crearne una nuova e portarla su GitHub.',
  },
  claves: 'chiave pubblica privata creare server',
  intro:
    'Una chiave SSH le permette di entrare su GitHub o su un server senza scrivere la password. Ha due parti: quella pubblica, che si condivide, e quella privata, che non esce mai dal suo computer.',
  tusClaves: 'Le sue chiavi pubbliche',
  carpeta: (ruta) => `Cartella: ${ruta}`,
  sinClaves: 'In questa cartella non ci sono ancora chiavi. Crei la prima qui sotto.',
  huella: 'Impronta',
  sinEtiqueta: 'senza etichetta',
  sinPrivada: 'C’è solo la parte pubblica: la chiave privata non è in questa cartella.',
  copiarPublica: 'Copia chiave pubblica',
  actualizar: 'Aggiorna',
  crear: {
    titulo: 'Crea una nuova chiave',
    tipo: 'Viene creata una chiave ed25519, quella consigliata oggi: corta, veloce e sicura.',
    nombre: 'Nome del file',
    nombreAyuda:
      'Solo lettere, numeri, trattini e punti. Se esiste già una chiave con quel nome, non viene toccata.',
    etiqueta: 'Etichetta (facoltativa)',
    etiquetaMarcador: 'Per esempio: la sua e-mail',
    frase: 'Frase segreta (facoltativa)',
    fraseRepetir: 'Ripeta la frase',
    fraseAyuda:
      'Con la frase, chi copia la sua chiave privata non potrà usarla. Le verrà chiesta ogni volta che usa la chiave; non viene salvata da nessuna parte e non si può recuperare.',
    comoSeCrea:
      'Senza frase, la crea il generatore di Windows (ssh-keygen). Con la frase, la crea WolfCore Dev al suo interno: ssh-keygen accetta la frase solo sulla riga di comando, dove altri programmi del computer potrebbero vederla.',
    boton: 'Crea chiave',
  },
  hecho: {
    titulo: 'Chiave creata',
    texto: (archivo) =>
      `La sua chiave pubblica è in ${archivo}. La copi e la incolli dove le viene chiesta.`,
    privada:
      'La chiave privata resta nella stessa cartella, con lo stesso nome senza «.pub». Non la condivida e non la invii a nessuno.',
  },
  errores: {
    nombre: 'Quel nome non va bene. Usi solo lettere, numeri, trattini e punti, senza spazi.',
    comentario: 'L’etichetta accetta solo lettere, numeri, spazi e i segni @ . _ + -',
    frase: 'La frase deve avere almeno 8 caratteri.',
    fraseDistinta: 'Le due frasi non coincidono.',
    existe: (nombre) =>
      `Esiste già una chiave chiamata «${nombre}». Non è stata toccata: scelga un altro nome.`,
    fallo: 'Non è stato possibile creare la chiave. Nella sua cartella non è cambiato nulla.',
  },
  github: {
    titulo: 'Come usarla su GitHub',
    pasos: [
      'Copi la sua chiave pubblica con il pulsante qui sopra.',
      'Su GitHub apra Settings → SSH and GPG keys → New SSH key. L’indirizzo è:',
      'Scriva un titolo, incolli la chiave in «Key» e prema Add SSH key.',
      'Controlli la connessione con questo comando in un terminale:',
    ],
    respuesta:
      'Se tutto va bene, GitHub la saluta con il suo nome utente. La prima volta chiederà se si fida del server: confronti l’impronta con quella pubblicata da GitHub prima di accettare.',
    otroNombre:
      'Se la chiave non si chiama id_ed25519, ssh non la prova da solo: la indichi con «ssh -i» o la aggiunga al suo file config.',
  },
};

const ja: TextosClavesSsh = {
  tarjeta: {
    nombre: 'SSH 鍵',
    descripcion: '公開鍵を確認し、新しい鍵を作成して GitHub に登録します。',
  },
  claves: '鍵 公開鍵 秘密鍵 作成 サーバー',
  intro:
    'SSH 鍵があれば、パスワードを入力せずに GitHub やサーバーに接続できます。鍵は 2 つの部分からなります。共有する公開鍵と、このコンピューターから決して外に出ない秘密鍵です。',
  tusClaves: '公開鍵',
  carpeta: (ruta) => `フォルダー: ${ruta}`,
  sinClaves: 'このフォルダーにはまだ鍵がありません。下で最初の鍵を作成してください。',
  huella: 'フィンガープリント',
  sinEtiqueta: 'ラベルなし',
  sinPrivada: '公開鍵だけがあります。対応する秘密鍵はこのフォルダーにありません。',
  copiarPublica: '公開鍵をコピー',
  actualizar: '更新',
  crear: {
    titulo: '新しい鍵を作成',
    tipo: '現在推奨されている ed25519 の鍵を作成します。短く、速く、安全です。',
    nombre: 'ファイル名',
    nombreAyuda:
      '英数字、ハイフン、ピリオドだけが使えます。同じ名前の鍵がすでにある場合、その鍵には触れません。',
    etiqueta: 'ラベル（任意）',
    etiquetaMarcador: '例: メールアドレス',
    frase: 'パスフレーズ（任意）',
    fraseRepetir: 'パスフレーズをもう一度',
    fraseAyuda:
      'パスフレーズを付けると、秘密鍵をコピーされても使われません。鍵を使うたびに入力を求められます。どこにも保存されず、忘れると取り戻せません。',
    comoSeCrea:
      'パスフレーズなしの場合は Windows のジェネレーター（ssh-keygen）が作成します。パスフレーズありの場合は WolfCore Dev が内部で作成します。ssh-keygen はパスフレーズをコマンドラインでしか受け取れず、そこではほかのプログラムから見える恐れがあるためです。',
    boton: '鍵を作成',
  },
  hecho: {
    titulo: '鍵を作成しました',
    texto: (archivo) =>
      `公開鍵は ${archivo} にあります。コピーして、求められた場所に貼り付けてください。`,
    privada:
      '秘密鍵は同じフォルダーに、「.pub」のない同じ名前で保存されています。誰にも共有したり送ったりしないでください。',
  },
  errores: {
    nombre:
      'その名前は使えません。英数字、ハイフン、ピリオドだけを使い、空白は入れないでください。',
    comentario: 'ラベルに使えるのは、文字、数字、空白と、記号 @ . _ + - だけです。',
    frase: 'パスフレーズは 8 文字以上にしてください。',
    fraseDistinta: '2 つのパスフレーズが一致しません。',
    existe: (nombre) =>
      `「${nombre}」という鍵がすでにあります。その鍵には触れていません。別の名前を選んでください。`,
    fallo: '鍵を作成できませんでした。フォルダーの中は何も変更していません。',
  },
  github: {
    titulo: 'GitHub で使う方法',
    pasos: [
      '上のボタンで公開鍵をコピーします。',
      'GitHub で Settings → SSH and GPG keys → New SSH key を開きます。アドレスは次のとおりです:',
      'タイトルを入力し、鍵を「Key」に貼り付けて Add SSH key を押します。',
      'ターミナルで次のコマンドを実行して接続を確認します:',
    ],
    respuesta:
      'うまくいけば、GitHub がユーザー名で挨拶を返します。初回はサーバーを信頼するか尋ねられます。承認する前に、フィンガープリントを GitHub が公開しているものと見比べてください。',
    otroNombre:
      '鍵の名前が id_ed25519 でない場合、ssh は自動では使いません。「ssh -i」で指定するか、config ファイルに追加してください。',
  },
};

const ko: TextosClavesSsh = {
  tarjeta: {
    nombre: 'SSH 키',
    descripcion: '공개 키를 확인하고, 새 키를 만들어 GitHub에 등록합니다.',
  },
  claves: '키 공개키 개인키 만들기 서버',
  intro:
    'SSH 키가 있으면 비밀번호를 입력하지 않고 GitHub나 서버에 접속할 수 있습니다. 키는 두 부분으로 되어 있습니다. 공유하는 공개 키와, 이 컴퓨터 밖으로 절대 나가지 않는 개인 키입니다.',
  tusClaves: '공개 키',
  carpeta: (ruta) => `폴더: ${ruta}`,
  sinClaves: '이 폴더에는 아직 키가 없습니다. 아래에서 첫 키를 만드세요.',
  huella: '지문',
  sinEtiqueta: '레이블 없음',
  sinPrivada: '공개 키만 있습니다. 짝이 되는 개인 키가 이 폴더에 없습니다.',
  copiarPublica: '공개 키 복사',
  actualizar: '새로 고침',
  crear: {
    titulo: '새 키 만들기',
    tipo: '현재 권장되는 ed25519 키를 만듭니다. 짧고 빠르고 안전합니다.',
    nombre: '파일 이름',
    nombreAyuda:
      '영문자, 숫자, 하이픈, 마침표만 쓸 수 있습니다. 같은 이름의 키가 이미 있으면 그 키는 건드리지 않습니다.',
    etiqueta: '레이블(선택)',
    etiquetaMarcador: '예: 이메일 주소',
    frase: '암호문(선택)',
    fraseRepetir: '암호문 다시 입력',
    fraseAyuda:
      '암호문을 걸면 누가 개인 키를 복사해 가도 사용할 수 없습니다. 키를 쓸 때마다 암호문을 묻습니다. 어디에도 저장하지 않으며 잊으면 되찾을 수 없습니다.',
    comoSeCrea:
      '암호문이 없으면 Windows의 생성기(ssh-keygen)가 만듭니다. 암호문이 있으면 WolfCore Dev가 내부에서 만듭니다. ssh-keygen은 암호문을 명령줄로만 받는데, 거기서는 컴퓨터의 다른 프로그램이 볼 수 있기 때문입니다.',
    boton: '키 만들기',
  },
  hecho: {
    titulo: '키를 만들었습니다',
    texto: (archivo) => `공개 키는 ${archivo}에 있습니다. 복사해서 요청하는 곳에 붙여 넣으세요.`,
    privada:
      '개인 키는 같은 폴더에 ".pub"가 없는 같은 이름으로 있습니다. 누구에게도 공유하거나 보내지 마세요.',
  },
  errores: {
    nombre: '그 이름은 쓸 수 없습니다. 영문자, 숫자, 하이픈, 마침표만 쓰고 공백은 넣지 마세요.',
    comentario: '레이블에는 글자, 숫자, 공백과 기호 @ . _ + - 만 쓸 수 있습니다.',
    frase: '암호문은 8자 이상이어야 합니다.',
    fraseDistinta: '두 암호문이 서로 다릅니다.',
    existe: (nombre) =>
      `"${nombre}"라는 키가 이미 있습니다. 그 키는 건드리지 않았습니다. 다른 이름을 고르세요.`,
    fallo: '키를 만들 수 없었습니다. 폴더에서 바뀐 것은 없습니다.',
  },
  github: {
    titulo: 'GitHub에서 사용하는 방법',
    pasos: [
      '위의 버튼으로 공개 키를 복사합니다.',
      'GitHub에서 Settings → SSH and GPG keys → New SSH key를 엽니다. 주소는 다음과 같습니다:',
      '제목을 쓰고 "Key"에 키를 붙여 넣은 뒤 Add SSH key를 누릅니다.',
      '터미널에서 다음 명령으로 연결을 확인합니다:',
    ],
    respuesta:
      '잘 되면 GitHub가 사용자 이름으로 인사합니다. 처음에는 서버를 신뢰할지 묻습니다. 수락하기 전에 지문을 GitHub가 공개한 지문과 비교하세요.',
    otroNombre:
      '키 이름이 id_ed25519가 아니면 ssh가 알아서 쓰지 않습니다. "ssh -i"로 지정하거나 config 파일에 추가하세요.',
  },
};

const nl: TextosClavesSsh = {
  tarjeta: {
    nombre: 'SSH-sleutels',
    descripcion: 'Uw publieke sleutels bekijken, een nieuwe maken en die aan GitHub toevoegen.',
  },
  claves: 'sleutel publiek privé maken server',
  intro:
    'Met een SSH-sleutel meldt u zich aan bij GitHub of een server zonder het wachtwoord te typen. Hij heeft twee delen: het publieke deel, dat u deelt, en het privédeel, dat uw computer nooit verlaat.',
  tusClaves: 'Uw publieke sleutels',
  carpeta: (ruta) => `Map: ${ruta}`,
  sinClaves: 'Er staan nog geen sleutels in deze map. Maak hieronder de eerste.',
  huella: 'Vingerafdruk',
  sinEtiqueta: 'geen label',
  sinPrivada: 'Alleen het publieke deel staat hier: de privésleutel staat niet in deze map.',
  copiarPublica: 'Publieke sleutel kopiëren',
  actualizar: 'Vernieuwen',
  crear: {
    titulo: 'Een nieuwe sleutel maken',
    tipo: 'Er wordt een ed25519-sleutel gemaakt, de soort die nu wordt aangeraden: kort, snel en veilig.',
    nombre: 'Bestandsnaam',
    nombreAyuda:
      'Alleen letters, cijfers, streepjes en punten. Bestaat er al een sleutel met die naam, dan blijft die ongemoeid.',
    etiqueta: 'Label (optioneel)',
    etiquetaMarcador: 'Bijvoorbeeld: uw e-mailadres',
    frase: 'Wachtwoordzin (optioneel)',
    fraseRepetir: 'Herhaal de wachtwoordzin',
    fraseAyuda:
      'Met een wachtwoordzin kan iemand die uw privésleutel kopieert er niets mee. U moet hem invoeren telkens als u de sleutel gebruikt; hij wordt nergens bewaard en kan niet worden teruggehaald.',
    comoSeCrea:
      'Zonder wachtwoordzin maakt de generator van Windows (ssh-keygen) de sleutel. Met wachtwoordzin maakt WolfCore Dev hem zelf: ssh-keygen neemt de wachtwoordzin alleen aan op de opdrachtregel, waar andere programma’s op de computer hem kunnen zien.',
    boton: 'Sleutel maken',
  },
  hecho: {
    titulo: 'Sleutel gemaakt',
    texto: (archivo) =>
      `Uw publieke sleutel staat in ${archivo}. Kopieer hem en plak hem waar erom wordt gevraagd.`,
    privada:
      'De privésleutel blijft in dezelfde map, met dezelfde naam zonder ".pub". Deel hem niet en stuur hem naar niemand.',
  },
  errores: {
    nombre:
      'Die naam kan niet. Gebruik alleen letters, cijfers, streepjes en punten, zonder spaties.',
    comentario: 'Het label mag alleen letters, cijfers, spaties en de tekens @ . _ + - bevatten.',
    frase: 'De wachtwoordzin moet minstens 8 tekens lang zijn.',
    fraseDistinta: 'De twee wachtwoordzinnen zijn niet gelijk.',
    existe: (nombre) =>
      `Er bestaat al een sleutel met de naam "${nombre}". Die is niet aangeraakt: kies een andere naam.`,
    fallo: 'De sleutel kon niet worden gemaakt. Er is niets gewijzigd in uw map.',
  },
  github: {
    titulo: 'Zo gebruikt u hem op GitHub',
    pasos: [
      'Kopieer uw publieke sleutel met de knop hierboven.',
      'Open op GitHub Settings → SSH and GPG keys → New SSH key. Het adres is:',
      'Typ een titel, plak de sleutel in "Key" en klik op Add SSH key.',
      'Controleer de verbinding met deze opdracht in een terminal:',
    ],
    respuesta:
      'Als alles goed gaat, begroet GitHub u met uw gebruikersnaam. De eerste keer wordt gevraagd of u de server vertrouwt: vergelijk de vingerafdruk met die van GitHub voordat u akkoord gaat.',
    otroNombre:
      'Heet de sleutel niet id_ed25519, dan probeert ssh hem niet vanzelf: geef hem op met "ssh -i" of zet hem in uw config-bestand.',
  },
};

const pl: TextosClavesSsh = {
  tarjeta: {
    nombre: 'Klucze SSH',
    descripcion: 'Zobacz swoje klucze publiczne, utwórz nowy i dodaj go do GitHuba.',
  },
  claves: 'klucz publiczny prywatny utwórz serwer',
  intro:
    'Klucz SSH pozwala wejść na GitHuba lub serwer bez wpisywania hasła. Ma dwie części: publiczną, którą się udostępnia, i prywatną, która nigdy nie opuszcza komputera.',
  tusClaves: 'Twoje klucze publiczne',
  carpeta: (ruta) => `Folder: ${ruta}`,
  sinClaves: 'W tym folderze nie ma jeszcze kluczy. Utwórz pierwszy poniżej.',
  huella: 'Odcisk',
  sinEtiqueta: 'bez etykiety',
  sinPrivada: 'Jest tylko część publiczna: klucza prywatnego nie ma w tym folderze.',
  copiarPublica: 'Kopiuj klucz publiczny',
  actualizar: 'Odśwież',
  crear: {
    titulo: 'Utwórz nowy klucz',
    tipo: 'Powstaje klucz ed25519, zalecany obecnie: krótki, szybki i bezpieczny.',
    nombre: 'Nazwa pliku',
    nombreAyuda:
      'Tylko litery, cyfry, łączniki i kropki. Jeśli klucz o tej nazwie już istnieje, pozostaje nietknięty.',
    etiqueta: 'Etykieta (opcjonalnie)',
    etiquetaMarcador: 'Na przykład: adres e-mail',
    frase: 'Hasło klucza (opcjonalnie)',
    fraseRepetir: 'Powtórz hasło klucza',
    fraseAyuda:
      'Z hasłem nikt, kto skopiuje klucz prywatny, nie będzie mógł go użyć. Trzeba je podawać przy każdym użyciu klucza; nie jest nigdzie zapisywane i nie da się go odzyskać.',
    comoSeCrea:
      'Bez hasła klucz tworzy generator systemu Windows (ssh-keygen). Z hasłem tworzy go sam WolfCore Dev: ssh-keygen przyjmuje hasło tylko w wierszu poleceń, gdzie mogłyby je zobaczyć inne programy na komputerze.',
    boton: 'Utwórz klucz',
  },
  hecho: {
    titulo: 'Klucz utworzony',
    texto: (archivo) =>
      `Klucz publiczny jest w pliku ${archivo}. Skopiuj go i wklej tam, gdzie jest wymagany.`,
    privada:
      'Klucz prywatny zostaje w tym samym folderze, pod tą samą nazwą bez „.pub”. Nie udostępniaj go i nikomu nie wysyłaj.',
  },
  errores: {
    nombre: 'Ta nazwa się nie nadaje. Użyj tylko liter, cyfr, łączników i kropek, bez spacji.',
    comentario: 'Etykieta może zawierać tylko litery, cyfry, spacje i znaki @ . _ + -',
    frase: 'Hasło klucza musi mieć co najmniej 8 znaków.',
    fraseDistinta: 'Oba hasła nie są takie same.',
    existe: (nombre) =>
      `Klucz o nazwie „${nombre}” już istnieje. Nie został zmieniony: wybierz inną nazwę.`,
    fallo: 'Nie udało się utworzyć klucza. W folderze nic się nie zmieniło.',
  },
  github: {
    titulo: 'Jak użyć go w GitHubie',
    pasos: [
      'Skopiuj klucz publiczny przyciskiem powyżej.',
      'W GitHubie otwórz Settings → SSH and GPG keys → New SSH key. Adres to:',
      'Wpisz tytuł, wklej klucz w polu „Key” i naciśnij Add SSH key.',
      'Sprawdź połączenie tym poleceniem w terminalu:',
    ],
    respuesta:
      'Jeśli wszystko jest w porządku, GitHub przywita Cię nazwą użytkownika. Za pierwszym razem zapyta, czy ufasz serwerowi: przed zgodą porównaj odcisk z tym, który publikuje GitHub.',
    otroNombre:
      'Jeśli klucz nie nazywa się id_ed25519, ssh nie użyje go sam: wskaż go opcją „ssh -i” albo dodaj do pliku config.',
  },
};

const ru: TextosClavesSsh = {
  tarjeta: {
    nombre: 'Ключи SSH',
    descripcion: 'Посмотреть свои открытые ключи, создать новый и добавить его в GitHub.',
  },
  claves: 'ключ открытый закрытый создать сервер',
  intro:
    'Ключ SSH позволяет входить в GitHub или на сервер без ввода пароля. У него две части: открытая, которой делятся, и закрытая, которая никогда не покидает ваш компьютер.',
  tusClaves: 'Ваши открытые ключи',
  carpeta: (ruta) => `Папка: ${ruta}`,
  sinClaves: 'В этой папке пока нет ключей. Создайте первый ниже.',
  huella: 'Отпечаток',
  sinEtiqueta: 'без метки',
  sinPrivada: 'Здесь только открытая часть: закрытого ключа в этой папке нет.',
  copiarPublica: 'Копировать открытый ключ',
  actualizar: 'Обновить',
  crear: {
    titulo: 'Создать новый ключ',
    tipo: 'Создаётся ключ ed25519, рекомендуемый сегодня: короткий, быстрый и надёжный.',
    nombre: 'Имя файла',
    nombreAyuda:
      'Только буквы, цифры, дефисы и точки. Если ключ с таким именем уже есть, он остаётся нетронутым.',
    etiqueta: 'Метка (необязательно)',
    etiquetaMarcador: 'Например: ваша почта',
    frase: 'Парольная фраза (необязательно)',
    fraseRepetir: 'Повторите фразу',
    fraseAyuda:
      'С фразой тот, кто скопирует ваш закрытый ключ, не сможет им воспользоваться. Её будут спрашивать при каждом использовании ключа; она нигде не сохраняется, и восстановить её нельзя.',
    comoSeCrea:
      'Без фразы ключ создаёт генератор Windows (ssh-keygen). С фразой его создаёт сам WolfCore Dev: ssh-keygen принимает фразу только в командной строке, где её могут увидеть другие программы на компьютере.',
    boton: 'Создать ключ',
  },
  hecho: {
    titulo: 'Ключ создан',
    texto: (archivo) =>
      `Ваш открытый ключ находится в файле ${archivo}. Скопируйте его и вставьте там, где его просят.`,
    privada:
      'Закрытый ключ остаётся в той же папке, под тем же именем без «.pub». Никому его не показывайте и не отправляйте.',
  },
  errores: {
    nombre: 'Такое имя не подходит. Используйте только буквы, цифры, дефисы и точки, без пробелов.',
    comentario: 'В метке допустимы только буквы, цифры, пробелы и знаки @ . _ + -',
    frase: 'Фраза должна быть не короче 8 символов.',
    fraseDistinta: 'Две фразы не совпадают.',
    existe: (nombre) => `Ключ с именем «${nombre}» уже есть. Он не тронут: выберите другое имя.`,
    fallo: 'Не удалось создать ключ. В вашей папке ничего не изменилось.',
  },
  github: {
    titulo: 'Как использовать его в GitHub',
    pasos: [
      'Скопируйте открытый ключ кнопкой выше.',
      'В GitHub откройте Settings → SSH and GPG keys → New SSH key. Адрес:',
      'Введите название, вставьте ключ в поле «Key» и нажмите Add SSH key.',
      'Проверьте подключение этой командой в терминале:',
    ],
    respuesta:
      'Если всё в порядке, GitHub поприветствует вас по имени пользователя. В первый раз он спросит, доверяете ли вы серверу: прежде чем согласиться, сравните отпечаток с тем, который публикует GitHub.',
    otroNombre:
      'Если ключ называется не id_ed25519, ssh сам его не пробует: укажите его через «ssh -i» или добавьте в файл config.',
  },
};

const tr: TextosClavesSsh = {
  tarjeta: {
    nombre: 'SSH anahtarları',
    descripcion: 'Açık anahtarlarınızı görün, yeni bir anahtar oluşturun ve GitHub’a ekleyin.',
  },
  claves: 'anahtar açık özel oluştur sunucu',
  intro:
    'SSH anahtarı, parola yazmadan GitHub’a veya bir sunucuya girmenizi sağlar. İki parçası vardır: paylaşılan açık anahtar ve bilgisayarınızdan hiç çıkmayan özel anahtar.',
  tusClaves: 'Açık anahtarlarınız',
  carpeta: (ruta) => `Klasör: ${ruta}`,
  sinClaves: 'Bu klasörde henüz anahtar yok. İlkini aşağıda oluşturun.',
  huella: 'Parmak izi',
  sinEtiqueta: 'etiket yok',
  sinPrivada: 'Burada yalnızca açık parça var: özel anahtarı bu klasörde değil.',
  copiarPublica: 'Açık anahtarı kopyala',
  actualizar: 'Yenile',
  crear: {
    titulo: 'Yeni anahtar oluştur',
    tipo: 'Bugün önerilen ed25519 türünde bir anahtar oluşturulur: kısa, hızlı ve güvenli.',
    nombre: 'Dosya adı',
    nombreAyuda:
      'Yalnızca harf, rakam, tire ve nokta. Bu adla bir anahtar zaten varsa ona dokunulmaz.',
    etiqueta: 'Etiket (isteğe bağlı)',
    etiquetaMarcador: 'Örnek: e-posta adresiniz',
    frase: 'Parola cümlesi (isteğe bağlı)',
    fraseRepetir: 'Parola cümlesini yineleyin',
    fraseAyuda:
      'Parola cümlesi olursa özel anahtarınızı kopyalayan kişi onu kullanamaz. Anahtarı her kullandığınızda sorulur; hiçbir yere kaydedilmez ve geri alınamaz.',
    comoSeCrea:
      'Parola cümlesi yoksa anahtarı Windows üreteci (ssh-keygen) oluşturur. Parola cümlesi varsa WolfCore Dev kendi içinde oluşturur: ssh-keygen parola cümlesini yalnızca komut satırından alır ve orada bilgisayardaki başka programlar görebilir.',
    boton: 'Anahtar oluştur',
  },
  hecho: {
    titulo: 'Anahtar oluşturuldu',
    texto: (archivo) =>
      `Açık anahtarınız ${archivo} dosyasında. Kopyalayıp istendiği yere yapıştırın.`,
    privada:
      'Özel anahtar aynı klasörde, ".pub" olmadan aynı adla durur. Kimseyle paylaşmayın, kimseye göndermeyin.',
  },
  errores: {
    nombre: 'Bu ad olmaz. Yalnızca harf, rakam, tire ve nokta kullanın; boşluk koymayın.',
    comentario: 'Etiket yalnızca harf, rakam, boşluk ve @ . _ + - işaretlerini kabul eder.',
    frase: 'Parola cümlesi en az 8 karakter olmalı.',
    fraseDistinta: 'İki parola cümlesi aynı değil.',
    existe: (nombre) =>
      `"${nombre}" adında bir anahtar zaten var. Ona dokunulmadı: başka bir ad seçin.`,
    fallo: 'Anahtar oluşturulamadı. Klasörünüzde hiçbir şey değişmedi.',
  },
  github: {
    titulo: 'GitHub’da nasıl kullanılır',
    pasos: [
      'Yukarıdaki düğmeyle açık anahtarınızı kopyalayın.',
      'GitHub’da Settings → SSH and GPG keys → New SSH key sayfasını açın. Adres:',
      'Bir başlık yazın, anahtarı "Key" alanına yapıştırın ve Add SSH key düğmesine basın.',
      'Bağlantıyı bir terminalde şu komutla denetleyin:',
    ],
    respuesta:
      'Her şey yolundaysa GitHub sizi kullanıcı adınızla selamlar. İlk seferde sunucuya güvenip güvenmediğinizi sorar: kabul etmeden önce parmak izini GitHub’ın yayımladığıyla karşılaştırın.',
    otroNombre:
      'Anahtarın adı id_ed25519 değilse ssh onu kendiliğinden denemez: "ssh -i" ile belirtin veya config dosyanıza ekleyin.',
  },
};

const uk: TextosClavesSsh = {
  tarjeta: {
    nombre: 'Ключі SSH',
    descripcion: 'Переглянути свої відкриті ключі, створити новий і додати його до GitHub.',
  },
  claves: 'ключ відкритий закритий створити сервер',
  intro:
    'Ключ SSH дає змогу входити до GitHub або на сервер без введення пароля. Він має дві частини: відкриту, якою діляться, і закриту, яка ніколи не залишає ваш комп’ютер.',
  tusClaves: 'Ваші відкриті ключі',
  carpeta: (ruta) => `Папка: ${ruta}`,
  sinClaves: 'У цій папці ще немає ключів. Створіть перший нижче.',
  huella: 'Відбиток',
  sinEtiqueta: 'без мітки',
  sinPrivada: 'Тут лише відкрита частина: закритого ключа в цій папці немає.',
  copiarPublica: 'Копіювати відкритий ключ',
  actualizar: 'Оновити',
  crear: {
    titulo: 'Створити новий ключ',
    tipo: 'Створюється ключ ed25519, рекомендований сьогодні: короткий, швидкий і надійний.',
    nombre: 'Ім’я файлу',
    nombreAyuda:
      'Лише літери, цифри, дефіси та крапки. Якщо ключ із таким іменем уже є, він лишається недоторканим.',
    etiqueta: 'Мітка (необов’язково)',
    etiquetaMarcador: 'Наприклад: ваша пошта',
    frase: 'Парольна фраза (необов’язково)',
    fraseRepetir: 'Повторіть фразу',
    fraseAyuda:
      'З фразою той, хто скопіює ваш закритий ключ, не зможе ним скористатися. Її питатимуть під час кожного використання ключа; вона ніде не зберігається, і відновити її неможливо.',
    comoSeCrea:
      'Без фрази ключ створює генератор Windows (ssh-keygen). З фразою його створює сам WolfCore Dev: ssh-keygen приймає фразу лише в командному рядку, де її можуть побачити інші програми на комп’ютері.',
    boton: 'Створити ключ',
  },
  hecho: {
    titulo: 'Ключ створено',
    texto: (archivo) =>
      `Ваш відкритий ключ лежить у файлі ${archivo}. Скопіюйте його та вставте там, де його просять.`,
    privada:
      'Закритий ключ лишається в тій самій папці, під тим самим іменем без «.pub». Нікому його не показуйте й не надсилайте.',
  },
  errores: {
    nombre:
      'Таке ім’я не підходить. Використовуйте лише літери, цифри, дефіси та крапки, без пробілів.',
    comentario: 'У мітці дозволено лише літери, цифри, пробіли та знаки @ . _ + -',
    frase: 'Фраза має містити щонайменше 8 символів.',
    fraseDistinta: 'Дві фрази не збігаються.',
    existe: (nombre) => `Ключ з іменем «${nombre}» уже є. Його не змінено: виберіть інше ім’я.`,
    fallo: 'Не вдалося створити ключ. У вашій папці нічого не змінилося.',
  },
  github: {
    titulo: 'Як користуватися ним у GitHub',
    pasos: [
      'Скопіюйте відкритий ключ кнопкою вище.',
      'У GitHub відкрийте Settings → SSH and GPG keys → New SSH key. Адреса:',
      'Введіть назву, вставте ключ у поле «Key» і натисніть Add SSH key.',
      'Перевірте з’єднання цією командою в терміналі:',
    ],
    respuesta:
      'Якщо все гаразд, GitHub привітає вас за іменем користувача. Першого разу він запитає, чи довіряєте ви серверу: перш ніж погодитися, порівняйте відбиток із тим, який публікує GitHub.',
    otroNombre:
      'Якщо ключ називається не id_ed25519, ssh сам його не пробує: вкажіть його через «ssh -i» або додайте до файлу config.',
  },
};

const zh: TextosClavesSsh = {
  tarjeta: {
    nombre: 'SSH 密钥',
    descripcion: '查看您的公钥、创建新密钥，并把它添加到 GitHub。',
  },
  claves: '密钥 公钥 私钥 创建 服务器',
  intro:
    '有了 SSH 密钥，不用输入密码就能登录 GitHub 或服务器。它分两部分：公钥可以分享，私钥永远不会离开您的电脑。',
  tusClaves: '您的公钥',
  carpeta: (ruta) => `文件夹：${ruta}`,
  sinClaves: '这个文件夹里还没有密钥。请在下方创建第一个。',
  huella: '指纹',
  sinEtiqueta: '无标签',
  sinPrivada: '这里只有公钥：对应的私钥不在这个文件夹里。',
  copiarPublica: '复制公钥',
  actualizar: '刷新',
  crear: {
    titulo: '创建新密钥',
    tipo: '将创建 ed25519 密钥，这是目前推荐的类型：短、快、安全。',
    nombre: '文件名',
    nombreAyuda: '只能用字母、数字、连字符和点。如果已有同名密钥，不会改动它。',
    etiqueta: '标签（可选）',
    etiquetaMarcador: '例如：您的邮箱',
    frase: '密码短语（可选）',
    fraseRepetir: '再次输入密码短语',
    fraseAyuda:
      '设置密码短语后，即使有人复制了您的私钥也无法使用。每次使用密钥时都会要求输入；它不会保存在任何地方，也无法找回。',
    comoSeCrea:
      '不设密码短语时，由 Windows 的生成器（ssh-keygen）创建。设置密码短语时，由 WolfCore Dev 在内部创建：ssh-keygen 只能通过命令行接收密码短语，而电脑上的其他程序可能看到命令行。',
    boton: '创建密钥',
  },
  hecho: {
    titulo: '密钥已创建',
    texto: (archivo) => `您的公钥在 ${archivo} 中。请复制它，并粘贴到需要的地方。`,
    privada: '私钥保留在同一个文件夹中，文件名相同但没有“.pub”。不要分享，也不要发给任何人。',
  },
  errores: {
    nombre: '这个名称不能用。只能用字母、数字、连字符和点，不要有空格。',
    comentario: '标签只能包含字母、数字、空格和这些符号：@ . _ + -',
    frase: '密码短语至少要有 8 个字符。',
    fraseDistinta: '两次输入的密码短语不一致。',
    existe: (nombre) => `已经有名为“${nombre}”的密钥。没有改动它：请换一个名称。`,
    fallo: '无法创建密钥。您的文件夹中没有任何改动。',
  },
  github: {
    titulo: '如何在 GitHub 上使用',
    pasos: [
      '用上方的按钮复制您的公钥。',
      '在 GitHub 打开 Settings → SSH and GPG keys → New SSH key。地址是：',
      '填写标题，把密钥粘贴到“Key”中，然后点击 Add SSH key。',
      '在终端中用这条命令检查连接：',
    ],
    respuesta:
      '一切正常的话，GitHub 会用您的用户名向您问好。第一次连接时会询问是否信任该服务器：接受之前，请把指纹与 GitHub 公布的指纹对比。',
    otroNombre:
      '如果密钥的名称不是 id_ed25519，ssh 不会自动尝试它：请用“ssh -i”指定，或把它加入您的 config 文件。',
  },
};

export const textosClavesSsh = { es, en, fr, pt, de, hi, id, it, ja, ko, nl, pl, ru, tr, uk, zh };
