import { IDIOMAS_UI, type IdiomaUi } from '@pel/core';
import { TEXTOS_NUEVOS } from './textosNuevos';

/** Textos del proceso principal (bandeja y diálogos nativos) en los idiomas de la interfaz. */
const TEXTOS = {
  es: {
    escrTitulo: 'Confirmar la escritura',
    escrAfecta: 'La sentencia afectará a {n} fila(s) de la base «{base}».',
    escrPregunta: '¿Aplicar los cambios?',
    escrAplicar: 'Aplicar',
    escrCancelar: 'Cancelar',
    pgResetTitulo: 'Restablecer pgAdmin',
    pgResetDetalle:
      'Se borrarán las conexiones y los ajustes guardados de pgAdmin. Sus bases de datos NO se tocan.\n\n¿Restablecer pgAdmin?',
    pgResetAplicar: 'Restablecer',
    actTitulo: 'Instalar la actualización',
    actMensaje:
      'WolfCore Dev se cerrará para instalar la versión {version} y los servicios encendidos se apagarán. Antes se guarda un respaldo de su configuración. ¿Continuar?',
    actInstalar: 'Instalar y reiniciar',
    abrir: 'Abrir',
    iniciarTodo: 'Iniciar todo',
    detenerTodo: 'Detener todo',
    salir: 'Salir',
    bandejaNinguno: 'Ningún servicio encendido',
    bandejaUno: '1 servicio encendido',
    bandejaVarios: '{n} servicios encendidos',
    bandejaConError: '{n} con error',
    workspaces: 'Workspaces',
    workspaceParcial: 'parcial',
    preguntaApagar: '¿Apagar los servicios?',
    siApagar: 'Sí, apagar',
    noApagar: 'No, dejarlos encendidos',
    cancelar: 'Cancelar',
    recordatorioTitulo: 'Recordatorio',
    recordatorioPerdidoTitulo: 'Recordatorio perdido',
    alarmaTitulo: 'Alarma',
    alarmaCuerpo: 'Es la hora.',
    temporizadorTitulo: 'Temporizador terminado',
    temporizadorCuerpo: 'El tiempo se agotó.',
    sinGuardarTitulo: 'Cambios sin guardar',
    vtSubirTitulo: '¿Subir este archivo a VirusTotal?',
    vtSubirTexto:
      'Se subirá «{n}». Lo que se sube a VirusTotal queda guardado allí y lo pueden ver y descargar sus clientes (empresas de seguridad). No suba documentos con datos privados.',
    vtSubirSi: 'Subir',
    vtSubirNo: 'Cancelar',
    recProbarConfTitulo: 'Confirmar una acción de la prueba',
    recProbarConfMensaje:
      'La IA quiere pulsar «{objetivo}», que puede ser una acción destructiva o de envío. ¿Permitirla?',
    recProbarPermitir: 'Permitir',
    wgActivarTitulo: 'Activar el túnel de WireGuard',
    wgActivarMensaje:
      'Se activará «{nombre}» y se conectará a {destino}. Windows pedirá permiso de administrador.',
    wgActivarSinDestino: 'Se activará «{nombre}». Windows pedirá permiso de administrador.',
    wgActivarPermitir: 'Activar',
    wgBorrarTitulo: 'Borrar el túnel',
    wgBorrarMensaje:
      'Se enviará «{nombre}» a la papelera. Perderá su clave privada y no se podrá recuperar.',
    wgBorrarActivo: ' El túnel está activo: conviene desactivarlo antes.',
    wgBorrarConfirmar: 'Enviar a la papelera',
    transfSubirTitulo: 'Copiar al servidor',
    transfBajarTitulo: 'Copiar a este equipo',
    transfMensaje: 'Se copiarán {cantidad} elemento(s) a:\n{destino}',
    transfSobrescribe: 'Ya existen y se sobrescribirán: {lista}',
    transfCopiar: 'Copiar',
    sinGuardarTexto: 'El editor de código tiene cambios sin guardar. Si sigue, se pierden.',
    sinGuardarSalir: 'Salir sin guardar',
    sinGuardarSeguir: 'Seguir editando',
    cliTitulo: 'Orden de la terminal (wolf)',
    cliTunelInternet:
      'Una orden de la terminal quiere publicar {dominio} en internet con {proveedor}. Cualquiera con el enlace podrá verlo.',
    cliTunelTailnet:
      'Una orden de la terminal quiere compartir {dominio} con los equipos de su tailnet ({proveedor}).',
    cliPublicoEn: 'Dirección pública: https://{publico}',
    cliDatosReales:
      'ATENCIÓN: {dominio} tiene DATOS REALES. Para continuar, elija abajo su dominio exacto. Si no pidió esto, cancele.',
    cliPublicar: 'Publicar',
    cliPhpGlobal:
      'Una orden de la terminal quiere cambiar el PHP de todas las terminales a la versión {version}.',
    cliCambiar: 'Cambiar',
    carpetaDatosAislada:
      'carpeta de datos de prueba, sin tocar hosts, PATH ni certificados del sistema',
    carpetaDatosInvalida:
      'WOLFCORE_DATOS no es una carpeta de datos válida: debe ser absoluta, no del sistema y distinta de la carpeta real (y de la anterior). La app se cierra sin tocar nada.',
    capturaAtajoOcupado:
      'El atajo {atajo} ya lo usa otro programa y no se pisó. La captura de pantalla queda sin atajo global: elija otro en Ajustes.',
    capturaPermisoTitulo: 'Permiso para grabar la pantalla',
    capturaPermisoTexto:
      'Para capturar la pantalla, macOS pide que WolfCore Dev tenga el permiso de grabación de pantalla. Ábralo en Ajustes del Sistema (Privacidad y seguridad), active WolfCore Dev y vuelva a intentarlo. Nada de lo capturado sale de este equipo.',
    capturaAbrirPreferencias: 'Abrir los ajustes',
    capturaNoDisponible: 'La captura de pantalla no está disponible en este equipo.',
    grabTitulo: 'Grabación de pantalla',
    grabAvisoCercaDuracion:
      'La grabación está por llegar al límite de duración y se detendrá sola.',
    grabAvisoCercaTamano: 'La grabación está por llegar al límite de tamaño y se detendrá sola.',
    grabAvisoTopeDuracion:
      'La grabación se detuvo al llegar al límite de duración. Guárdela desde la vista previa.',
    grabAvisoTopeTamano:
      'La grabación se detuvo al llegar al límite de tamaño. Guárdela desde la vista previa.',
    grabAvisoRecuperada:
      'Hay una grabación de una sesión anterior sin guardar. Guárdela o descártela en la herramienta de captura, pestaña Grabación.',
  },
  en: {
    escrTitulo: 'Confirm the write',
    escrAfecta: 'The statement will affect {n} row(s) in the "{base}" database.',
    escrPregunta: 'Apply the changes?',
    escrAplicar: 'Apply',
    escrCancelar: 'Cancel',
    pgResetTitulo: 'Reset pgAdmin',
    pgResetDetalle:
      'pgAdmin’s saved connections and settings will be deleted. Your databases are NOT touched.\n\nReset pgAdmin?',
    pgResetAplicar: 'Reset',
    actTitulo: 'Install the update',
    actMensaje:
      'WolfCore Dev will close to install version {version} and any running services will be stopped. A backup of your settings is saved first. Continue?',
    actInstalar: 'Install and restart',
    abrir: 'Open',
    iniciarTodo: 'Start all',
    detenerTodo: 'Stop all',
    salir: 'Quit',
    bandejaNinguno: 'No services running',
    bandejaUno: '1 service running',
    bandejaVarios: '{n} services running',
    bandejaConError: '{n} with errors',
    workspaces: 'Workspaces',
    workspaceParcial: 'partial',
    preguntaApagar: 'Stop the services?',
    siApagar: 'Yes, stop them',
    noApagar: 'No, keep them running',
    cancelar: 'Cancel',
    recordatorioTitulo: 'Reminder',
    recordatorioPerdidoTitulo: 'Missed reminder',
    alarmaTitulo: 'Alarm',
    alarmaCuerpo: 'It is time.',
    temporizadorTitulo: 'Timer finished',
    temporizadorCuerpo: 'Time is up.',
    sinGuardarTitulo: 'Unsaved changes',
    vtSubirTitulo: 'Upload this file to VirusTotal?',
    vtSubirTexto:
      '“{n}” will be uploaded. Files uploaded to VirusTotal are stored there and can be seen and downloaded by its customers (security companies). Do not upload documents with private data.',
    vtSubirSi: 'Upload',
    vtSubirNo: 'Cancel',
    recProbarConfTitulo: 'Confirm a test action',
    recProbarConfMensaje:
      'The AI wants to click "{objetivo}", which may be a destructive or submitting action. Allow it?',
    recProbarPermitir: 'Allow',
    wgActivarTitulo: 'Activate the WireGuard tunnel',
    wgActivarMensaje:
      '«{nombre}» will be activated and will connect to {destino}. Windows will ask for administrator permission.',
    wgActivarSinDestino:
      '«{nombre}» will be activated. Windows will ask for administrator permission.',
    wgActivarPermitir: 'Activate',
    wgBorrarTitulo: 'Delete the tunnel',
    wgBorrarMensaje:
      '«{nombre}» will be sent to the Recycle Bin. Its private key will be lost and cannot be recovered.',
    wgBorrarActivo: ' The tunnel is active: it is best to deactivate it first.',
    wgBorrarConfirmar: 'Send to Recycle Bin',
    transfSubirTitulo: 'Copy to the server',
    transfBajarTitulo: 'Copy to this computer',
    transfMensaje: '{cantidad} item(s) will be copied to:\n{destino}',
    transfSobrescribe: 'These already exist and will be overwritten: {lista}',
    transfCopiar: 'Copy',
    sinGuardarTexto: 'The code editor has unsaved changes. If you continue, they are lost.',
    sinGuardarSalir: 'Leave without saving',
    sinGuardarSeguir: 'Keep editing',
    cliTitulo: 'Terminal command (wolf)',
    cliTunelInternet:
      'A terminal command wants to publish {dominio} on the internet with {proveedor}. Anyone with the link will be able to see it.',
    cliTunelTailnet:
      'A terminal command wants to share {dominio} with the devices on your tailnet ({proveedor}).',
    cliPublicoEn: 'Public address: https://{publico}',
    cliDatosReales:
      'WARNING: {dominio} has REAL DATA. To continue, choose its exact domain below. If you did not ask for this, cancel.',
    cliPublicar: 'Publish',
    cliPhpGlobal:
      'A terminal command wants to change the PHP of all terminals to version {version}.',
    cliCambiar: 'Change',
    carpetaDatosAislada:
      'test data folder, without touching the system hosts, PATH or certificates',
    carpetaDatosInvalida:
      'WOLFCORE_DATOS is not a valid data folder: it must be absolute, not a system folder and different from the real one (and the previous one). The app closes without touching anything.',
    capturaAtajoOcupado:
      'The shortcut {atajo} is already used by another program and was left alone. Screen capture has no global shortcut: choose another in Settings.',
    capturaPermisoTitulo: 'Screen recording permission',
    capturaPermisoTexto:
      'To capture the screen, macOS needs WolfCore Dev to have the screen recording permission. Open it in System Settings (Privacy & Security), turn on WolfCore Dev and try again. Nothing you capture leaves this computer.',
    capturaAbrirPreferencias: 'Open settings',
    capturaNoDisponible: 'Screen capture is not available on this computer.',
    grabTitulo: 'Screen recording',
    grabAvisoCercaDuracion:
      'The recording is about to reach the duration limit and will stop on its own.',
    grabAvisoCercaTamano:
      'The recording is about to reach the size limit and will stop on its own.',
    grabAvisoTopeDuracion: 'The recording stopped at the duration limit. Save it from the preview.',
    grabAvisoTopeTamano: 'The recording stopped at the size limit. Save it from the preview.',
    grabAvisoRecuperada:
      'There is an unsaved recording from a previous session. Save or discard it in the capture tool, Recording tab.',
  },
  pt: {
    escrTitulo: 'Confirmar a gravação',
    escrAfecta: 'A instrução afetará {n} linha(s) do banco «{base}».',
    escrPregunta: 'Aplicar as alterações?',
    escrAplicar: 'Aplicar alterações',
    escrCancelar: 'Não aplicar',
    pgResetTitulo: 'Redefinir o pgAdmin',
    pgResetDetalle:
      'As conexões e configurações salvas do pgAdmin serão apagadas. Seus bancos de dados NÃO são afetados.\n\nRedefinir o pgAdmin?',
    pgResetAplicar: 'Redefinir',
    actTitulo: 'Instalar a atualização',
    actMensaje:
      'O WolfCore Dev será fechado para instalar a versão {version} e os serviços ligados serão desligados. Antes, é guardado um backup das suas configurações. Continuar?',
    actInstalar: 'Instalar e reiniciar',
    abrir: 'Abrir',
    iniciarTodo: 'Iniciar tudo',
    detenerTodo: 'Parar tudo',
    salir: 'Sair',
    bandejaNinguno: 'Nenhum serviço ligado',
    bandejaUno: '1 serviço ligado',
    bandejaVarios: '{n} serviços ligados',
    bandejaConError: '{n} com erro',
    workspaces: 'Espaços de trabalho',
    workspaceParcial: 'em parte',
    preguntaApagar: 'Desligar os serviços?',
    siApagar: 'Sim, desligar',
    noApagar: 'Não, deixá-los ligados',
    cancelar: 'Cancelar',
    recordatorioTitulo: 'Lembrete',
    recordatorioPerdidoTitulo: 'Lembrete perdido',
    alarmaTitulo: 'Alarme',
    alarmaCuerpo: 'É a hora.',
    temporizadorTitulo: 'Temporizador concluído',
    temporizadorCuerpo: 'O tempo acabou.',
    sinGuardarTitulo: 'Alterações não salvas',
    vtSubirTitulo: 'Enviar este arquivo ao VirusTotal?',
    vtSubirTexto:
      '“{n}” será enviado. O que é enviado ao VirusTotal fica guardado lá e pode ser visto e baixado pelos clientes dele (empresas de segurança). Não envie documentos com dados privados.',
    vtSubirSi: 'Enviar',
    vtSubirNo: 'Não enviar',
    recProbarConfTitulo: 'Confirmar uma ação do teste',
    recProbarConfMensaje:
      'A IA quer clicar em «{objetivo}», que pode ser uma ação destrutiva ou de envio. Autorizar?',
    recProbarPermitir: 'Autorizar',
    wgActivarTitulo: 'Ativar o túnel do WireGuard',
    wgActivarMensaje:
      '«{nombre}» será ativado e se conectará a {destino}. O Windows pedirá permissão de administrador.',
    wgActivarSinDestino: '«{nombre}» será ativado. O Windows pedirá permissão de administrador.',
    wgActivarPermitir: 'Ativar',
    wgBorrarTitulo: 'Excluir o túnel',
    wgBorrarMensaje:
      '«{nombre}» será enviado para a lixeira. Perderá a sua chave privada e não poderá ser recuperada.',
    wgBorrarActivo: ' O túnel está ativo: convém desativá-lo antes.',
    wgBorrarConfirmar: 'Enviar para a lixeira',
    transfSubirTitulo: 'Copiar para o servidor',
    transfBajarTitulo: 'Copiar para este computador',
    transfMensaje: 'Serão copiados {cantidad} item(ns) para:\n{destino}',
    transfSobrescribe: 'Já existem e serão substituídos: {lista}',
    transfCopiar: 'Copiar',
    sinGuardarTexto: 'O editor de código tem alterações não salvas. Se continuar, elas se perdem.',
    sinGuardarSalir: 'Sair sem salvar',
    sinGuardarSeguir: 'Continuar editando',
    cliTitulo: 'Comando do terminal (wolf)',
    cliTunelInternet:
      'Um comando do terminal quer publicar {dominio} na internet com {proveedor}. Qualquer pessoa com o link poderá vê-lo.',
    cliTunelTailnet:
      'Um comando do terminal quer compartilhar {dominio} com os dispositivos da sua tailnet ({proveedor}).',
    cliPublicoEn: 'Endereço público: https://{publico}',
    cliDatosReales:
      'ATENÇÃO: {dominio} tem DADOS REAIS. Para continuar, escolha abaixo o domínio exato. Se não pediu isto, cancele.',
    cliPublicar: 'Tornar público',
    cliPhpGlobal:
      'Um comando do terminal quer mudar o PHP de todos os terminais para a versão {version}.',
    cliCambiar: 'Mudar',
    carpetaDatosAislada:
      'pasta de dados de teste, sem tocar o hosts, o PATH nem os certificados do sistema',
    carpetaDatosInvalida:
      'WOLFCORE_DATOS não é uma pasta de dados válida: deve ser absoluta, não do sistema e diferente da pasta real (e da anterior). O app fecha sem tocar em nada.',
    capturaAtajoOcupado:
      'O atalho {atajo} já é usado por outro programa e não foi alterado. A captura de tela fica sem atalho global: escolha outro em Ajustes.',
    capturaPermisoTitulo: 'Permissão para gravar a tela',
    capturaPermisoTexto:
      'Para capturar a tela, o macOS exige que o WolfCore Dev tenha a permissão de gravação de tela. Abra-a em Ajustes do Sistema (Privacidade e segurança), ative o WolfCore Dev e tente de novo. Nada do que for capturado sai deste computador.',
    capturaAbrirPreferencias: 'Abrir os ajustes',
    capturaNoDisponible: 'A captura de tela não está disponível neste computador.',
    grabTitulo: 'Gravação de tela',
    grabAvisoCercaDuracion: 'A gravação está perto do limite de duração e vai parar sozinha.',
    grabAvisoCercaTamano: 'A gravação está perto do limite de tamanho e vai parar sozinha.',
    grabAvisoTopeDuracion:
      'A gravação parou ao atingir o limite de duração. Salve-a na visualização.',
    grabAvisoTopeTamano:
      'A gravação parou ao atingir o limite de tamanho. Salve-a na visualização.',
    grabAvisoRecuperada:
      'Há uma gravação de uma sessão anterior sem salvar. Salve-a ou descarte-a na ferramenta de captura, aba Gravação.',
  },
  fr: {
    escrTitulo: "Confirmer l'écriture",
    escrAfecta: '{n} ligne(s) de la base « {base} » seront touchées par cette instruction.',
    escrPregunta: 'Appliquer les modifications ?',
    escrAplicar: 'Appliquer',
    escrCancelar: 'Annuler',
    pgResetTitulo: 'Réinitialiser pgAdmin',
    pgResetDetalle:
      'Les connexions et réglages enregistrés de pgAdmin seront supprimés. Vos bases de données ne sont PAS touchées.\n\nRéinitialiser pgAdmin ?',
    pgResetAplicar: 'Réinitialiser',
    actTitulo: 'Installer la mise à jour',
    actMensaje:
      'WolfCore Dev va se fermer pour installer la version {version} et les services en marche seront arrêtés. Une sauvegarde de vos réglages est faite avant. Continuer ?',
    actInstalar: 'Installer et redémarrer',
    abrir: 'Ouvrir',
    iniciarTodo: 'Tout démarrer',
    detenerTodo: 'Tout arrêter',
    salir: 'Quitter',
    bandejaNinguno: 'Aucun service démarré',
    bandejaUno: '1 service démarré',
    bandejaVarios: '{n} services démarrés',
    bandejaConError: '{n} en erreur',
    workspaces: 'Espaces de travail',
    workspaceParcial: 'partiel',
    preguntaApagar: 'Arrêter les services ?',
    siApagar: 'Oui, les arrêter',
    noApagar: 'Non, les laisser actifs',
    cancelar: 'Annuler',
    recordatorioTitulo: 'Rappel',
    recordatorioPerdidoTitulo: 'Rappel manqué',
    alarmaTitulo: 'Alarme',
    alarmaCuerpo: "C'est l'heure.",
    temporizadorTitulo: 'Minuteur terminé',
    temporizadorCuerpo: 'Le temps est écoulé.',
    sinGuardarTitulo: 'Modifications non enregistrées',
    vtSubirTitulo: 'Envoyer ce fichier à VirusTotal ?',
    vtSubirTexto:
      '« {n} » sera envoyé. Ce qui est envoyé à VirusTotal y reste stocké et peut être vu et téléchargé par ses clients (sociétés de sécurité). N’envoyez pas de documents contenant des données privées.',
    vtSubirSi: 'Envoyer',
    vtSubirNo: 'Annuler',
    recProbarConfTitulo: 'Confirmer une action du test',
    recProbarConfMensaje:
      'L’IA veut cliquer sur « {objetivo} », qui peut être une action destructive ou d’envoi. Autoriser ?',
    recProbarPermitir: 'Autoriser',
    wgActivarTitulo: 'Activer le tunnel WireGuard',
    wgActivarMensaje:
      '« {nombre} » sera activé et se connectera à {destino}. Windows demandera une autorisation d’administrateur.',
    wgActivarSinDestino:
      '« {nombre} » sera activé. Windows demandera une autorisation d’administrateur.',
    wgActivarPermitir: 'Activer',
    wgBorrarTitulo: 'Supprimer le tunnel',
    wgBorrarMensaje:
      '« {nombre} » sera envoyé à la corbeille. Sa clé privée sera perdue et irrécupérable.',
    wgBorrarActivo: ' Le tunnel est actif : il vaut mieux le désactiver d’abord.',
    wgBorrarConfirmar: 'Envoyer à la corbeille',
    transfSubirTitulo: 'Copier vers le serveur',
    transfBajarTitulo: 'Copier vers cet ordinateur',
    transfMensaje: '{cantidad} élément(s) seront copiés vers :\n{destino}',
    transfSobrescribe: 'Ceux-ci existent déjà et seront écrasés : {lista}',
    transfCopiar: 'Copier',
    sinGuardarTexto:
      'L’éditeur de code contient des modifications non enregistrées. Si vous continuez, elles sont perdues.',
    sinGuardarSalir: 'Quitter sans enregistrer',
    sinGuardarSeguir: 'Continuer à modifier',
    cliTitulo: 'Commande du terminal (wolf)',
    cliTunelInternet:
      'Une commande du terminal veut publier {dominio} sur internet avec {proveedor}. Toute personne ayant le lien pourra le voir.',
    cliTunelTailnet:
      'Une commande du terminal veut partager {dominio} avec les appareils de votre tailnet ({proveedor}).',
    cliPublicoEn: 'Adresse publique : https://{publico}',
    cliDatosReales:
      'ATTENTION : {dominio} contient des DONNÉES RÉELLES. Pour continuer, choisissez ci-dessous son domaine exact. Si ce n’était pas voulu, annulez.',
    cliPublicar: 'Publier',
    cliPhpGlobal:
      'Une commande du terminal veut changer le PHP de tous les terminaux vers la version {version}.',
    cliCambiar: 'Changer',
    carpetaDatosAislada:
      'dossier de données de test, sans toucher au hosts, au PATH ni aux certificats du système',
    carpetaDatosInvalida:
      "WOLFCORE_DATOS n'est pas un dossier de données valide : il doit être absolu, hors des dossiers système et différent du dossier réel (et du précédent). L'application se ferme sans rien toucher.",
    capturaAtajoOcupado:
      'Le raccourci {atajo} est déjà utilisé par un autre programme et n’a pas été modifié. La capture d’écran n’a plus de raccourci global : choisissez-en un autre dans les Réglages.',
    capturaPermisoTitulo: 'Autorisation d’enregistrer l’écran',
    capturaPermisoTexto:
      'Pour capturer l’écran, macOS exige que WolfCore Dev ait l’autorisation d’enregistrement de l’écran. Ouvrez-la dans les Réglages Système (Confidentialité et sécurité), activez WolfCore Dev et réessayez. Rien de ce qui est capturé ne quitte cet ordinateur.',
    capturaAbrirPreferencias: 'Ouvrir les réglages',
    capturaNoDisponible: 'La capture d’écran n’est pas disponible sur cet ordinateur.',
    grabTitulo: 'Enregistrement de l’écran',
    grabAvisoCercaDuracion:
      'L’enregistrement approche de la durée maximale et s’arrêtera tout seul.',
    grabAvisoCercaTamano:
      'L’enregistrement approche de la taille maximale et s’arrêtera tout seul.',
    grabAvisoTopeDuracion:
      'L’enregistrement s’est arrêté à la durée maximale. Sauvegardez-le depuis l’aperçu.',
    grabAvisoTopeTamano:
      'L’enregistrement s’est arrêté à la taille maximale. Sauvegardez-le depuis l’aperçu.',
    grabAvisoRecuperada:
      'Un enregistrement d’une session précédente n’a pas été sauvegardé. Sauvegardez-le ou supprimez-le dans l’outil de capture, onglet Enregistrement.',
  },
  de: {
    escrTitulo: 'Schreibvorgang bestätigen',
    escrAfecta: 'Die Anweisung betrifft {n} Zeile(n) der Datenbank „{base}".',
    escrPregunta: 'Änderungen anwenden?',
    escrAplicar: 'Anwenden',
    escrCancelar: 'Abbrechen',
    pgResetTitulo: 'pgAdmin zurücksetzen',
    pgResetDetalle:
      'Die gespeicherten Verbindungen und Einstellungen von pgAdmin werden gelöscht. Ihre Datenbanken werden NICHT verändert.\n\npgAdmin zurücksetzen?',
    pgResetAplicar: 'Zurücksetzen',
    actTitulo: 'Aktualisierung installieren',
    actMensaje:
      'WolfCore Dev wird geschlossen, um Version {version} zu installieren, und laufende Dienste werden beendet. Vorher wird eine Sicherung Ihrer Einstellungen gespeichert. Fortfahren?',
    actInstalar: 'Installieren und neu starten',
    abrir: 'Öffnen',
    iniciarTodo: 'Alle starten',
    detenerTodo: 'Alle stoppen',
    salir: 'Beenden',
    bandejaNinguno: 'Keine Dienste gestartet',
    bandejaUno: '1 Dienst gestartet',
    bandejaVarios: '{n} Dienste gestartet',
    bandejaConError: '{n} mit Fehler',
    workspaces: 'Workspaces',
    workspaceParcial: 'teilweise',
    preguntaApagar: 'Dienste stoppen?',
    siApagar: 'Ja, stoppen',
    noApagar: 'Nein, weiterlaufen lassen',
    cancelar: 'Abbrechen',
    recordatorioTitulo: 'Erinnerung',
    recordatorioPerdidoTitulo: 'Verpasste Erinnerung',
    alarmaTitulo: 'Wecker',
    alarmaCuerpo: 'Es ist so weit.',
    temporizadorTitulo: 'Timer abgelaufen',
    temporizadorCuerpo: 'Die Zeit ist um.',
    cliTitulo: 'Terminalbefehl (wolf)',
    cliTunelInternet:
      'Ein Terminalbefehl möchte {dominio} über {proveedor} im Internet veröffentlichen. Jeder mit dem Link kann die Website aufrufen.',
    cliTunelTailnet:
      'Ein Terminalbefehl möchte {dominio} mit den Geräten Ihres Tailnets ({proveedor}) teilen.',
    cliPublicoEn: 'Öffentliche Adresse: https://{publico}',
    cliDatosReales:
      'ACHTUNG: {dominio} enthält ECHTE DATEN. Wählen Sie zum Fortfahren unten die exakte Domain aus. Wenn Sie dies nicht angefordert haben, brechen Sie ab.',
    cliPublicar: 'Veröffentlichen',
    cliPhpGlobal:
      'Ein Terminalbefehl möchte die PHP-Version für alle Terminals auf {version} umstellen.',
    cliCambiar: 'Ändern',
    carpetaDatosAislada: 'Testdatenordner, ohne hosts, PATH oder Systemzertifikate zu verändern',
    carpetaDatosInvalida:
      'WOLFCORE_DATOS ist kein gültiger Datenordner: Er muss absolut sein, kein Systemordner und verschieden vom echten (und vorherigen) Ordner. Die App wird ohne Änderungen geschlossen.',
    sinGuardarTitulo: 'Nicht gespeicherte Änderungen',
    vtSubirTitulo: 'Diese Datei zu VirusTotal hochladen?',
    vtSubirTexto:
      '„{n}“ wird hochgeladen. Was zu VirusTotal hochgeladen wird, bleibt dort gespeichert und kann von dessen Kunden (Sicherheitsfirmen) gesehen und heruntergeladen werden. Laden Sie keine Dokumente mit privaten Daten hoch.',
    vtSubirSi: 'Hochladen',
    vtSubirNo: 'Abbrechen',
    recProbarConfTitulo: 'Eine Aktion des Tests bestätigen',
    recProbarConfMensaje:
      'Die KI möchte auf „{objetivo}" klicken, was eine zerstörerische oder absendende Aktion sein kann. Erlauben?',
    recProbarPermitir: 'Erlauben',
    wgActivarTitulo: 'WireGuard-Tunnel aktivieren',
    wgActivarMensaje:
      '„{nombre}“ wird aktiviert und verbindet sich mit {destino}. Windows fragt nach Administratorrechten.',
    wgActivarSinDestino: '„{nombre}“ wird aktiviert. Windows fragt nach Administratorrechten.',
    wgActivarPermitir: 'Aktivieren',
    wgBorrarTitulo: 'Tunnel löschen',
    wgBorrarMensaje:
      '„{nombre}“ wird in den Papierkorb verschoben. Der private Schlüssel geht verloren und kann nicht wiederhergestellt werden.',
    wgBorrarActivo: ' Der Tunnel ist aktiv: Deaktivieren Sie ihn besser zuerst.',
    wgBorrarConfirmar: 'In den Papierkorb',
    transfSubirTitulo: 'Auf den Server kopieren',
    transfBajarTitulo: 'Auf diesen Computer kopieren',
    transfMensaje: '{cantidad} Element(e) werden kopiert nach:\n{destino}',
    transfSobrescribe: 'Diese sind bereits vorhanden und werden überschrieben: {lista}',
    transfCopiar: 'Kopieren',
    sinGuardarTexto:
      'Der Code-Editor hat nicht gespeicherte Änderungen. Wenn Sie fortfahren, gehen sie verloren.',
    sinGuardarSalir: 'Ohne Speichern beenden',
    sinGuardarSeguir: 'Weiter bearbeiten',
    capturaAtajoOcupado:
      'Das Tastenkürzel {atajo} wird bereits von einem anderen Programm verwendet und wurde nicht überschrieben. Die Bildschirmaufnahme hat kein globales Tastenkürzel: Wählen Sie in den Einstellungen ein anderes.',
    capturaPermisoTitulo: 'Berechtigung zur Bildschirmaufzeichnung',
    capturaPermisoTexto:
      'Zum Aufnehmen des Bildschirms verlangt macOS, dass WolfCore Dev die Berechtigung zur Bildschirmaufzeichnung hat. Öffnen Sie sie in den Systemeinstellungen (Datenschutz & Sicherheit), aktivieren Sie WolfCore Dev und versuchen Sie es erneut. Nichts von dem, was Sie aufnehmen, verlässt diesen Computer.',
    capturaAbrirPreferencias: 'Einstellungen öffnen',
    capturaNoDisponible: 'Die Bildschirmaufnahme ist auf diesem Computer nicht verfügbar.',
    grabTitulo: 'Bildschirmaufnahme',
    grabAvisoCercaDuracion:
      'Die Aufnahme erreicht bald die maximale Dauer und wird von selbst gestoppt.',
    grabAvisoCercaTamano:
      'Die Aufnahme erreicht bald die maximale Größe und wird von selbst gestoppt.',
    grabAvisoTopeDuracion:
      'Die Aufnahme wurde bei der maximalen Dauer gestoppt. Speichern Sie sie in der Vorschau.',
    grabAvisoTopeTamano:
      'Die Aufnahme wurde bei der maximalen Größe gestoppt. Speichern Sie sie in der Vorschau.',
    grabAvisoRecuperada:
      'Eine Aufnahme aus einer früheren Sitzung ist nicht gespeichert. Speichern oder verwerfen Sie sie im Aufnahmewerkzeug, Reiter Aufnahme.',
  },
  it: {
    escrTitulo: 'Conferma la scrittura',
    escrAfecta: "L'istruzione riguarderà {n} riga/righe del database «{base}».",
    escrPregunta: 'Applicare le modifiche?',
    escrAplicar: 'Applica',
    escrCancelar: 'Annulla',
    pgResetTitulo: 'Reimposta pgAdmin',
    pgResetDetalle:
      'Le connessioni e le impostazioni salvate di pgAdmin verranno eliminate. I tuoi database NON vengono toccati.\n\nReimpostare pgAdmin?',
    pgResetAplicar: 'Reimposta',
    actTitulo: "Installare l'aggiornamento",
    actMensaje:
      'WolfCore Dev si chiuderà per installare la versione {version} e i servizi attivi verranno spenti. Prima viene salvato un backup delle sue impostazioni. Continuare?',
    actInstalar: 'Installa e riavvia',
    abrir: 'Apri',
    iniciarTodo: 'Avvia tutto',
    detenerTodo: 'Ferma tutto',
    salir: 'Esci',
    bandejaNinguno: 'Nessun servizio acceso',
    bandejaUno: '1 servizio acceso',
    bandejaVarios: '{n} servizi accesi',
    bandejaConError: '{n} in errore',
    workspaces: 'Workspaces',
    workspaceParcial: 'parziale',
    preguntaApagar: 'Fermare i servizi?',
    siApagar: 'Sì, ferma',
    noApagar: 'No, lasciali attivi',
    cancelar: 'Annulla',
    recordatorioTitulo: 'Promemoria',
    recordatorioPerdidoTitulo: 'Promemoria perso',
    alarmaTitulo: 'Sveglia',
    alarmaCuerpo: "È l'ora.",
    temporizadorTitulo: 'Timer terminato',
    temporizadorCuerpo: 'Il tempo è scaduto.',
    cliTitulo: 'Comando da terminale (wolf)',
    cliTunelInternet:
      'Un comando da terminale vuole pubblicare {dominio} su internet con {proveedor}. Chiunque abbia il link potrà vederlo.',
    cliTunelTailnet:
      'Un comando da terminale vuole condividere {dominio} con i dispositivi della sua tailnet ({proveedor}).',
    cliPublicoEn: 'Indirizzo pubblico: https://{publico}',
    cliDatosReales:
      'ATTENZIONE: {dominio} contiene DATI REALI. Per continuare, scelga sotto il dominio esatto. Se non ha richiesto questa operazione, annulli.',
    cliPublicar: 'Pubblica',
    cliPhpGlobal:
      'Un comando da terminale vuole cambiare il PHP di tutti i terminali alla versione {version}.',
    cliCambiar: 'Cambia',
    carpetaDatosAislada:
      'cartella dati di test, senza modificare hosts, PATH né certificati di sistema',
    carpetaDatosInvalida:
      'WOLFCORE_DATOS non è una cartella dati valida: deve essere assoluta, non di sistema e diversa dalla cartella reale (e dalla precedente). L’app si chiude senza modificare nulla.',
    sinGuardarTitulo: 'Modifiche non salvate',
    vtSubirTitulo: 'Caricare questo file su VirusTotal?',
    vtSubirTexto:
      'Verrà caricato «{n}». Ciò che si carica su VirusTotal resta salvato lì e i suoi clienti (aziende di sicurezza) possono vederlo e scaricarlo. Non carichi documenti con dati privati.',
    vtSubirSi: 'Carica',
    vtSubirNo: 'Annulla',
    recProbarConfTitulo: 'Conferma un’azione del test',
    recProbarConfMensaje:
      'L’IA vuole fare clic su «{objetivo}», che può essere un’azione distruttiva o di invio. Consentire?',
    recProbarPermitir: 'Consenti',
    wgActivarTitulo: 'Attiva il tunnel WireGuard',
    wgActivarMensaje:
      '«{nombre}» verrà attivato e si connetterà a {destino}. Windows chiederà i permessi di amministratore.',
    wgActivarSinDestino:
      '«{nombre}» verrà attivato. Windows chiederà i permessi di amministratore.',
    wgActivarPermitir: 'Attiva',
    wgBorrarTitulo: 'Elimina il tunnel',
    wgBorrarMensaje:
      '«{nombre}» verrà spostato nel cestino. La sua chiave privata andrà persa e non sarà recuperabile.',
    wgBorrarActivo: ' Il tunnel è attivo: meglio disattivarlo prima.',
    wgBorrarConfirmar: 'Sposta nel cestino',
    transfSubirTitulo: 'Copia sul server',
    transfBajarTitulo: 'Copia su questo computer',
    transfMensaje: 'Verranno copiati {cantidad} elemento/i in:\n{destino}',
    transfSobrescribe: 'Esistono già e verranno sovrascritti: {lista}',
    transfCopiar: 'Copia',
    sinGuardarTexto: "L'editor di codice ha modifiche non salvate. Se continua, andranno perse.",
    sinGuardarSalir: 'Esci senza salvare',
    sinGuardarSeguir: 'Continua a modificare',
    capturaAtajoOcupado:
      "La scorciatoia {atajo} è già usata da un altro programma e non è stata sovrascritta. L'acquisizione dello schermo resta senza scorciatoia globale: ne scelga un'altra in Impostazioni.",
    capturaPermisoTitulo: 'Autorizzazione per la registrazione dello schermo',
    capturaPermisoTexto:
      "Per acquisire lo schermo, macOS richiede che WolfCore Dev abbia l'autorizzazione per la registrazione dello schermo. La apra in Impostazioni di Sistema (Privacy e sicurezza), attivi WolfCore Dev e riprovi. Nulla di ciò che acquisisce lascia questo computer.",
    capturaAbrirPreferencias: 'Apri le impostazioni',
    capturaNoDisponible: "L'acquisizione dello schermo non è disponibile su questo computer.",
    grabTitulo: 'Registrazione dello schermo',
    grabAvisoCercaDuracion:
      'La registrazione sta per raggiungere il limite di durata e si fermerà da sola.',
    grabAvisoCercaTamano:
      'La registrazione sta per raggiungere il limite di dimensione e si fermerà da sola.',
    grabAvisoTopeDuracion:
      'La registrazione si è fermata al limite di durata. La salvi dall’anteprima.',
    grabAvisoTopeTamano:
      'La registrazione si è fermata al limite di dimensione. La salvi dall’anteprima.',
    grabAvisoRecuperada:
      'C’è una registrazione di una sessione precedente non salvata. La salvi o la scarti nello strumento di cattura, scheda Registrazione.',
  },
  ru: {
    escrTitulo: 'Подтвердить запись',
    escrAfecta: 'Инструкция затронет строк: {n} в базе «{base}».',
    escrPregunta: 'Применить изменения?',
    escrAplicar: 'Применить',
    escrCancelar: 'Отмена',
    pgResetTitulo: 'Сбросить pgAdmin',
    pgResetDetalle:
      'Сохранённые подключения и настройки pgAdmin будут удалены. Ваши базы данных НЕ затрагиваются.\n\nСбросить pgAdmin?',
    pgResetAplicar: 'Сбросить',
    actTitulo: 'Установить обновление',
    actMensaje:
      'WolfCore Dev закроется, чтобы установить версию {version}, а запущенные службы будут остановлены. Перед этим сохраняется резервная копия ваших настроек. Продолжить?',
    actInstalar: 'Установить и перезапустить',
    abrir: 'Открыть',
    iniciarTodo: 'Запустить всё',
    detenerTodo: 'Остановить всё',
    salir: 'Выход',
    bandejaNinguno: 'Нет запущенных служб',
    bandejaUno: 'Запущена 1 служба',
    bandejaVarios: 'Запущено служб: {n}',
    bandejaConError: 'с ошибкой: {n}',
    workspaces: 'Workspaces',
    workspaceParcial: 'частично',
    preguntaApagar: 'Остановить службы?',
    siApagar: 'Да, остановить',
    noApagar: 'Нет, оставить работать',
    cancelar: 'Отмена',
    recordatorioTitulo: 'Напоминание',
    recordatorioPerdidoTitulo: 'Пропущенное напоминание',
    alarmaTitulo: 'Будильник',
    alarmaCuerpo: 'Время пришло.',
    temporizadorTitulo: 'Таймер завершён',
    temporizadorCuerpo: 'Время вышло.',
    cliTitulo: 'Команда терминала (wolf)',
    cliTunelInternet:
      'Команда терминала хочет опубликовать {dominio} в интернете через {proveedor}. Любой, у кого есть ссылка, сможет открыть сайт.',
    cliTunelTailnet:
      'Команда терминала хочет открыть доступ к {dominio} для устройств вашей tailnet ({proveedor}).',
    cliPublicoEn: 'Публичный адрес: https://{publico}',
    cliDatosReales:
      'ВНИМАНИЕ: {dominio} содержит РЕАЛЬНЫЕ ДАННЫЕ. Чтобы продолжить, выберите ниже его точный домен. Если вы этого не запрашивали, нажмите «Отмена».',
    cliPublicar: 'Опубликовать',
    cliPhpGlobal: 'Команда терминала хочет переключить PHP во всех терминалах на версию {version}.',
    cliCambiar: 'Изменить',
    carpetaDatosAislada: 'тестовая папка данных без изменения hosts, PATH и системных сертификатов',
    carpetaDatosInvalida:
      'WOLFCORE_DATOS не является допустимой папкой данных: путь должен быть абсолютным, не системным и отличным от основной (и предыдущей) папки. Приложение закрывается без изменений.',
    sinGuardarTitulo: 'Несохранённые изменения',
    vtSubirTitulo: 'Загрузить этот файл в VirusTotal?',
    vtSubirTexto:
      'Будет загружен «{n}». Загруженное в VirusTotal хранится там, и его клиенты (компании по безопасности) могут его видеть и скачивать. Не загружайте документы с личными данными.',
    vtSubirSi: 'Загрузить',
    vtSubirNo: 'Отмена',
    recProbarConfTitulo: 'Подтвердите действие проверки',
    recProbarConfMensaje:
      'ИИ хочет нажать «{objetivo}» — это может быть необратимое действие или отправка. Разрешить?',
    recProbarPermitir: 'Разрешить',
    wgActivarTitulo: 'Включить туннель WireGuard',
    wgActivarMensaje:
      '«{nombre}» будет включён и подключится к {destino}. Windows запросит права администратора.',
    wgActivarSinDestino: '«{nombre}» будет включён. Windows запросит права администратора.',
    wgActivarPermitir: 'Включить',
    wgBorrarTitulo: 'Удалить туннель',
    wgBorrarMensaje:
      '«{nombre}» будет перемещён в корзину. Его закрытый ключ будет потерян и не подлежит восстановлению.',
    wgBorrarActivo: ' Туннель активен: лучше сначала отключить его.',
    wgBorrarConfirmar: 'В корзину',
    transfSubirTitulo: 'Копировать на сервер',
    transfBajarTitulo: 'Копировать на этот компьютер',
    transfMensaje: 'Будет скопировано элементов: {cantidad} в:\n{destino}',
    transfSobrescribe: 'Уже существуют и будут перезаписаны: {lista}',
    transfCopiar: 'Копировать',
    sinGuardarTexto:
      'В редакторе кода есть несохранённые изменения. Если вы продолжите, они будут потеряны.',
    sinGuardarSalir: 'Выйти без сохранения',
    sinGuardarSeguir: 'Продолжить редактирование',
    capturaAtajoOcupado:
      'Сочетание клавиш {atajo} уже используется другой программой и не было изменено. У захвата экрана нет глобального сочетания: выберите другое в настройках.',
    capturaPermisoTitulo: 'Разрешение на запись экрана',
    capturaPermisoTexto:
      'Чтобы захватывать экран, macOS требует, чтобы у WolfCore Dev было разрешение на запись экрана. Откройте его в «Системных настройках» (Конфиденциальность и безопасность), включите WolfCore Dev и повторите попытку. Ничто из захваченного не покидает этот компьютер.',
    capturaAbrirPreferencias: 'Открыть настройки',
    capturaNoDisponible: 'Захват экрана недоступен на этом компьютере.',
    grabTitulo: 'Запись экрана',
    grabAvisoCercaDuracion: 'Запись скоро достигнет предела по длительности и остановится сама.',
    grabAvisoCercaTamano: 'Запись скоро достигнет предела по размеру и остановится сама.',
    grabAvisoTopeDuracion:
      'Запись остановлена при достижении предела длительности. Сохраните её в окне просмотра.',
    grabAvisoTopeTamano:
      'Запись остановлена при достижении предела размера. Сохраните её в окне просмотра.',
    grabAvisoRecuperada:
      'Есть несохранённая запись из предыдущего сеанса. Сохраните или удалите её в инструменте захвата, вкладка «Запись».',
  },
  zh: {
    escrTitulo: '确认写入',
    escrAfecta: '该语句将影响数据库“{base}”中的 {n} 行。',
    escrPregunta: '应用更改？',
    escrAplicar: '应用',
    escrCancelar: '取消',
    pgResetTitulo: '重置 pgAdmin',
    pgResetDetalle:
      '将删除 pgAdmin 已保存的连接和设置。您的数据库不会受到影响。\n\n要重置 pgAdmin 吗？',
    pgResetAplicar: '重置',
    actTitulo: '安装更新',
    actMensaje:
      'WolfCore Dev 将关闭以安装版本 {version}，正在运行的服务将被停止。此前会保存您的设置备份。是否继续？',
    actInstalar: '安装并重启',
    abrir: '打开',
    iniciarTodo: '全部启动',
    detenerTodo: '全部停止',
    salir: '退出',
    bandejaNinguno: '没有已启动的服务',
    bandejaUno: '1 个服务已启动',
    bandejaVarios: '{n} 个服务已启动',
    bandejaConError: '{n} 个出错',
    workspaces: '工作区',
    workspaceParcial: '部分运行',
    preguntaApagar: '是否停止所有服务？',
    siApagar: '是，停止',
    noApagar: '否，保持运行',
    cancelar: '取消',
    recordatorioTitulo: '提醒',
    recordatorioPerdidoTitulo: '错过的提醒',
    alarmaTitulo: '闹钟',
    alarmaCuerpo: '时间到了。',
    temporizadorTitulo: '计时器已结束',
    temporizadorCuerpo: '时间到。',
    cliTitulo: '终端命令 (wolf)',
    cliTunelInternet:
      '有一条终端命令希望通过 {proveedor} 将 {dominio} 发布到互联网。任何持有链接的人都可以访问。',
    cliTunelTailnet: '有一条终端命令希望将 {dominio} 共享给您 tailnet 中的设备（{proveedor}）。',
    cliPublicoEn: '公开地址：https://{publico}',
    cliDatosReales:
      '警告：{dominio} 包含真实数据。若要继续，请在下方选择其准确域名。若非您本人请求，请取消。',
    cliPublicar: '发布',
    cliPhpGlobal: '有一条终端命令希望将所有终端的 PHP 切换为版本 {version}。',
    cliCambiar: '切换',
    carpetaDatosAislada: '测试数据文件夹，不修改系统 hosts、PATH 或证书',
    carpetaDatosInvalida:
      'WOLFCORE_DATOS 不是有效的数据文件夹：必须为绝对路径、非系统目录且不同于真实（及先前的）文件夹。应用将关闭且不做任何更改。',
    sinGuardarTitulo: '有未保存的更改',
    vtSubirTitulo: '将此文件上传到 VirusTotal？',
    vtSubirTexto:
      '将上传“{n}”。上传到 VirusTotal 的文件会保存在那里，其客户（安全公司）可以查看和下载。请勿上传含有隐私数据的文档。',
    vtSubirSi: '上传',
    vtSubirNo: '取消',
    recProbarConfTitulo: '确认测试的一个操作',
    recProbarConfMensaje: 'AI 想要点击「{objetivo}」，这可能是破坏性或提交操作。允许吗？',
    recProbarPermitir: '允许',
    wgActivarTitulo: '激活 WireGuard 隧道',
    wgActivarMensaje: '将激活「{nombre}」并连接到 {destino}。Windows 将请求管理员权限。',
    wgActivarSinDestino: '将激活「{nombre}」。Windows 将请求管理员权限。',
    wgActivarPermitir: '激活',
    wgBorrarTitulo: '删除隧道',
    wgBorrarMensaje: '「{nombre}」将被移到回收站。其私钥将丢失且无法恢复。',
    wgBorrarActivo: ' 隧道处于激活状态：建议先停用。',
    wgBorrarConfirmar: '移到回收站',
    transfSubirTitulo: '复制到服务器',
    transfBajarTitulo: '复制到本机',
    transfMensaje: '将复制 {cantidad} 项到：\n{destino}',
    transfSobrescribe: '以下已存在，将被覆盖：{lista}',
    transfCopiar: '复制',
    sinGuardarTexto: '代码编辑器中有未保存的更改。如果继续，这些更改将丢失。',
    sinGuardarSalir: '不保存并退出',
    sinGuardarSeguir: '继续编辑',
    capturaAtajoOcupado:
      '快捷键 {atajo} 已被其他程序占用，未作更改。屏幕截图目前没有全局快捷键：请在设置中选择其他快捷键。',
    capturaPermisoTitulo: '屏幕录制权限',
    capturaPermisoTexto:
      '要截取屏幕，macOS 需要 WolfCore Dev 拥有屏幕录制权限。请在“系统设置”（隐私与安全性）中打开该权限，启用 WolfCore Dev 后重试。您截取的任何内容都不会离开此电脑。',
    capturaAbrirPreferencias: '打开设置',
    capturaNoDisponible: '此电脑无法使用屏幕截图。',
    grabTitulo: '屏幕录制',
    grabAvisoCercaDuracion: '录制即将达到时长上限，并会自动停止。',
    grabAvisoCercaTamano: '录制即将达到大小上限，并会自动停止。',
    grabAvisoTopeDuracion: '录制已在达到时长上限时停止。请在预览中保存。',
    grabAvisoTopeTamano: '录制已在达到大小上限时停止。请在预览中保存。',
    grabAvisoRecuperada: '有一段上次会话中未保存的录制。请在截图工具的“录制”选项卡中保存或丢弃。',
  },
  ja: {
    escrTitulo: '書き込みの確認',
    escrAfecta: 'この文はデータベース「{base}」の {n} 行に影響します。',
    escrPregunta: '変更を適用しますか？',
    escrAplicar: '適用',
    escrCancelar: 'キャンセル',
    pgResetTitulo: 'pgAdmin を再設定',
    pgResetDetalle:
      'pgAdmin の保存された接続と設定が削除されます。データベースには影響しません。\n\npgAdmin を再設定しますか？',
    pgResetAplicar: '再設定',
    actTitulo: 'アップデートのインストール',
    actMensaje:
      'バージョン {version} をインストールするため WolfCore Dev を終了し、実行中のサービスを停止します。事前に設定のバックアップを保存します。続行しますか？',
    actInstalar: 'インストールして再起動',
    abrir: '開く',
    iniciarTodo: 'すべて起動',
    detenerTodo: 'すべて停止',
    salir: '終了',
    bandejaNinguno: '起動中のサービスはありません',
    bandejaUno: '1 件のサービスが起動中',
    bandejaVarios: '{n} 件のサービスが起動中',
    bandejaConError: '{n} 件がエラー',
    workspaces: 'ワークスペース',
    workspaceParcial: '一部起動',
    preguntaApagar: 'サービスを停止しますか？',
    siApagar: 'はい、停止する',
    noApagar: 'いいえ、起動したままにする',
    cancelar: 'キャンセル',
    recordatorioTitulo: 'リマインダー',
    recordatorioPerdidoTitulo: '見逃したリマインダー',
    alarmaTitulo: 'アラーム',
    alarmaCuerpo: '時間です。',
    temporizadorTitulo: 'タイマー終了',
    temporizadorCuerpo: '時間になりました。',
    cliTitulo: 'ターミナルコマンド (wolf)',
    cliTunelInternet:
      'ターミナルコマンドが {proveedor} を使って {dominio} をインターネットに公開しようとしています。リンクを知る誰でも閲覧できます。',
    cliTunelTailnet:
      'ターミナルコマンドが {dominio} を tailnet 上の端末（{proveedor}）と共有しようとしています。',
    cliPublicoEn: '公開アドレス: https://{publico}',
    cliDatosReales:
      '警告: {dominio} には実データが含まれています。続行するには下で正確なドメインを選択してください。心当たりがない場合はキャンセルしてください。',
    cliPublicar: '公開する',
    cliPhpGlobal:
      'ターミナルコマンドがすべてのターミナルの PHP をバージョン {version} に変更しようとしています。',
    cliCambiar: '変更する',
    carpetaDatosAislada: 'テスト用データフォルダ（システムの hosts・PATH・証明書は変更されません）',
    carpetaDatosInvalida:
      'WOLFCORE_DATOS は有効なデータフォルダではありません。絶対パスであり、システムフォルダでなく、本来の（および以前の）フォルダと異なる必要があります。何も変更せず終了します。',
    sinGuardarTitulo: '未保存の変更',
    vtSubirTitulo: 'このファイルを VirusTotal にアップロードしますか？',
    vtSubirTexto:
      '「{n}」をアップロードします。VirusTotal にアップロードしたものはそこに保存され、その顧客（セキュリティ企業）が閲覧・ダウンロードできます。個人情報を含む文書はアップロードしないでください。',
    vtSubirSi: 'アップロード',
    vtSubirNo: 'キャンセル',
    recProbarConfTitulo: 'テストの操作を確認',
    recProbarConfMensaje:
      'AIが「{objetivo}」をクリックしようとしています。破壊的または送信の操作かもしれません。許可しますか？',
    recProbarPermitir: '許可',
    wgActivarTitulo: 'WireGuard トンネルを有効化',
    wgActivarMensaje:
      '「{nombre}」を有効化し、{destino} に接続します。Windows が管理者権限を要求します。',
    wgActivarSinDestino: '「{nombre}」を有効化します。Windows が管理者権限を要求します。',
    wgActivarPermitir: '有効化',
    wgBorrarTitulo: 'トンネルを削除',
    wgBorrarMensaje: '「{nombre}」をごみ箱に移動します。秘密鍵は失われ、復元できません。',
    wgBorrarActivo: ' トンネルは有効です。先に無効化することをおすすめします。',
    wgBorrarConfirmar: 'ごみ箱に移動',
    transfSubirTitulo: 'サーバーにコピー',
    transfBajarTitulo: 'このパソコンにコピー',
    transfMensaje: '{cantidad} 件を次の場所にコピーします:\n{destino}',
    transfSobrescribe: '次はすでに存在し、上書きされます: {lista}',
    transfCopiar: 'コピー',
    sinGuardarTexto: 'コードエディターに未保存の変更があります。続行すると失われます。',
    sinGuardarSalir: '保存せずに終了',
    sinGuardarSeguir: '編集を続ける',
    capturaAtajoOcupado:
      'ショートカット {atajo} は他のプログラムで使用されているため、変更されませんでした。画面キャプチャにはグローバルショートカットがありません。設定で別のものを選んでください。',
    capturaPermisoTitulo: '画面収録の権限',
    capturaPermisoTexto:
      '画面をキャプチャするには、macOS で WolfCore Dev に画面収録の権限が必要です。システム設定（プライバシーとセキュリティ）で権限を開き、WolfCore Dev をオンにして、もう一度お試しください。キャプチャした内容がこのコンピューターの外に出ることはありません。',
    capturaAbrirPreferencias: '設定を開く',
    capturaNoDisponible: 'このコンピューターでは画面キャプチャを利用できません。',
    grabTitulo: '画面の録画',
    grabAvisoCercaDuracion: '録画はまもなく時間の上限に達し、自動的に停止します。',
    grabAvisoCercaTamano: '録画はまもなくサイズの上限に達し、自動的に停止します。',
    grabAvisoTopeDuracion: '録画は時間の上限で停止しました。プレビューから保存してください。',
    grabAvisoTopeTamano: '録画はサイズの上限で停止しました。プレビューから保存してください。',
    grabAvisoRecuperada:
      '前回のセッションの未保存の録画があります。キャプチャツールの「録画」タブで保存または破棄してください。',
  },
  ko: {
    escrTitulo: '쓰기 확인',
    escrAfecta: '이 문은 "{base}" 데이터베이스의 {n}행에 영향을 줍니다.',
    escrPregunta: '변경 사항을 적용할까요?',
    escrAplicar: '적용',
    escrCancelar: '취소',
    pgResetTitulo: 'pgAdmin 재설정',
    pgResetDetalle:
      'pgAdmin에 저장된 연결과 설정이 삭제됩니다. 데이터베이스는 영향을 받지 않습니다.\n\npgAdmin을 재설정할까요?',
    pgResetAplicar: '재설정',
    actTitulo: '업데이트 설치',
    actMensaje:
      '버전 {version}을(를) 설치하기 위해 WolfCore Dev가 종료되고 실행 중인 서비스가 중지됩니다. 먼저 설정 백업이 저장됩니다. 계속하시겠습니까?',
    actInstalar: '설치 후 다시 시작',
    abrir: '열기',
    iniciarTodo: '모두 시작',
    detenerTodo: '모두 중지',
    salir: '종료',
    bandejaNinguno: '실행 중인 서비스 없음',
    bandejaUno: '서비스 1개 실행 중',
    bandejaVarios: '서비스 {n}개 실행 중',
    bandejaConError: '{n}개 오류',
    workspaces: '워크스페이스',
    workspaceParcial: '부분 실행',
    preguntaApagar: '서비스를 중지하시겠습니까?',
    siApagar: '예, 중지합니다',
    noApagar: '아니요, 실행 상태로 둡니다',
    cancelar: '취소',
    recordatorioTitulo: '알림',
    recordatorioPerdidoTitulo: '놓친 알림',
    alarmaTitulo: '알람',
    alarmaCuerpo: '시간이 되었습니다.',
    temporizadorTitulo: '타이머 종료',
    temporizadorCuerpo: '시간이 다 되었습니다.',
    cliTitulo: '터미널 명령 (wolf)',
    cliTunelInternet:
      '터미널 명령이 {proveedor}을(를) 통해 {dominio}을(를) 인터넷에 공개하려고 합니다. 링크가 있는 누구나 볼 수 있습니다.',
    cliTunelTailnet:
      '터미널 명령이 {dominio}을(를) tailnet 기기와 공유하려고 합니다 ({proveedor}).',
    cliPublicoEn: '공개 주소: https://{publico}',
    cliDatosReales:
      '주의: {dominio}에는 실제 데이터가 있습니다. 계속하려면 아래에서 정확한 도메인을 선택하십시오. 요청한 작업이 아니라면 취소하십시오.',
    cliPublicar: '공개',
    cliPhpGlobal: '터미널 명령이 모든 터미널의 PHP를 버전 {version}(으)로 변경하려고 합니다.',
    cliCambiar: '변경',
    carpetaDatosAislada:
      '테스트 데이터 폴더입니다. 시스템 hosts, PATH 및 인증서는 변경하지 않습니다',
    carpetaDatosInvalida:
      'WOLFCORE_DATOS가 올바른 데이터 폴더가 아닙니다. 절대 경로여야 하며, 시스템 폴더가 아니어야 하고, 실제 데이터 폴더(및 이전 폴더)와 달라야 합니다. 아무것도 변경하지 않고 앱을 종료합니다.',
    sinGuardarTitulo: '저장되지 않은 변경 사항',
    vtSubirTitulo: '이 파일을 VirusTotal에 업로드할까요?',
    vtSubirTexto:
      '“{n}”을(를) 업로드합니다. VirusTotal에 올린 파일은 그곳에 저장되며 고객사(보안 기업)가 보고 내려받을 수 있습니다. 개인 정보가 담긴 문서는 올리지 마세요.',
    vtSubirSi: '업로드',
    vtSubirNo: '취소',
    recProbarConfTitulo: '테스트 동작 확인',
    recProbarConfMensaje:
      'AI가 「{objetivo}」을(를) 클릭하려고 합니다. 파괴적이거나 전송 동작일 수 있습니다. 허용할까요?',
    recProbarPermitir: '허용',
    wgActivarTitulo: 'WireGuard 터널 활성화',
    wgActivarMensaje:
      '「{nombre}」을(를) 활성화하고 {destino}에 연결합니다. Windows가 관리자 권한을 요청합니다.',
    wgActivarSinDestino: '「{nombre}」을(를) 활성화합니다. Windows가 관리자 권한을 요청합니다.',
    wgActivarPermitir: '활성화',
    wgBorrarTitulo: '터널 삭제',
    wgBorrarMensaje:
      '「{nombre}」을(를) 휴지통으로 보냅니다. 개인 키가 사라지며 복구할 수 없습니다.',
    wgBorrarActivo: ' 터널이 활성 상태입니다. 먼저 비활성화하는 것이 좋습니다.',
    wgBorrarConfirmar: '휴지통으로 보내기',
    transfSubirTitulo: '서버로 복사',
    transfBajarTitulo: '이 컴퓨터로 복사',
    transfMensaje: '{cantidad}개 항목을 다음 위치로 복사합니다:\n{destino}',
    transfSobrescribe: '이미 있어 덮어씁니다: {lista}',
    transfCopiar: '복사',
    sinGuardarTexto:
      '코드 편집기에 저장되지 않은 변경 사항이 있습니다. 계속하면 변경 사항이 사라집니다.',
    sinGuardarSalir: '저장하지 않고 나가기',
    sinGuardarSeguir: '계속 편집',
    capturaAtajoOcupado:
      '단축키 {atajo}은(는) 이미 다른 프로그램에서 사용 중이라 변경하지 않았습니다. 화면 캡처에는 전역 단축키가 없습니다. 설정에서 다른 단축키를 선택하세요.',
    capturaPermisoTitulo: '화면 기록 권한',
    capturaPermisoTexto:
      '화면을 캡처하려면 macOS에서 WolfCore Dev에 화면 기록 권한이 필요합니다. 시스템 설정(개인정보 보호 및 보안)에서 권한을 열고 WolfCore Dev를 켠 다음 다시 시도하세요. 캡처한 내용은 이 컴퓨터를 벗어나지 않습니다.',
    capturaAbrirPreferencias: '설정 열기',
    capturaNoDisponible: '이 컴퓨터에서는 화면 캡처를 사용할 수 없습니다.',
    grabTitulo: '화면 녹화',
    grabAvisoCercaDuracion: '녹화가 곧 시간 제한에 도달하여 자동으로 중지됩니다.',
    grabAvisoCercaTamano: '녹화가 곧 크기 제한에 도달하여 자동으로 중지됩니다.',
    grabAvisoTopeDuracion: '녹화가 시간 제한에 도달하여 중지되었습니다. 미리 보기에서 저장하세요.',
    grabAvisoTopeTamano: '녹화가 크기 제한에 도달하여 중지되었습니다. 미리 보기에서 저장하세요.',
    grabAvisoRecuperada:
      '이전 세션의 저장되지 않은 녹화가 있습니다. 캡처 도구의 녹화 탭에서 저장하거나 삭제하세요.',
  },
  hi: {
    escrTitulo: 'लेखन की पुष्टि करें',
    escrAfecta: 'यह कथन "{base}" डेटाबेस की {n} पंक्ति(याँ) प्रभावित करेगा।',
    escrPregunta: 'परिवर्तन लागू करें?',
    escrAplicar: 'लागू करें',
    escrCancelar: 'रद्द करें',
    pgResetTitulo: 'pgAdmin रीसेट करें',
    pgResetDetalle:
      'pgAdmin के सहेजे गए कनेक्शन और सेटिंग्स हटा दी जाएंगी। आपके डेटाबेस को नहीं छुआ जाता।\n\npgAdmin रीसेट करें?',
    pgResetAplicar: 'रीसेट करें',
    actTitulo: 'अपडेट इंस्टॉल करें',
    actMensaje:
      'संस्करण {version} इंस्टॉल करने के लिए WolfCore Dev बंद होगा और चल रही सेवाएँ रोक दी जाएँगी। पहले आपकी सेटिंग्स का बैकअप सहेजा जाता है। जारी रखें?',
    actInstalar: 'इंस्टॉल करें और पुनः आरंभ करें',
    abrir: 'खोलें',
    iniciarTodo: 'सभी शुरू करें',
    detenerTodo: 'सभी बंद करें',
    salir: 'बाहर निकलें',
    bandejaNinguno: 'कोई सेवा चालू नहीं',
    bandejaUno: '1 सेवा चालू',
    bandejaVarios: '{n} सेवाएँ चालू',
    bandejaConError: '{n} में त्रुटि',
    workspaces: 'वर्कस्पेस',
    workspaceParcial: 'आंशिक',
    preguntaApagar: 'क्या सेवाएँ बंद करें?',
    siApagar: 'हाँ, बंद करें',
    noApagar: 'नहीं, चालू रहने दें',
    cancelar: 'रद्द करें',
    recordatorioTitulo: 'रिमाइंडर',
    recordatorioPerdidoTitulo: 'छूटा हुआ रिमाइंडर',
    alarmaTitulo: 'अलार्म',
    alarmaCuerpo: 'समय हो गया है।',
    temporizadorTitulo: 'टाइमर समाप्त',
    temporizadorCuerpo: 'समय पूरा हुआ।',
    cliTitulo: 'टर्मिनल कमांड (wolf)',
    cliTunelInternet:
      'एक टर्मिनल कमांड {proveedor} के माध्यम से {dominio} को इंटरनेट पर प्रकाशित करना चाहता है। लिंक वाला कोई भी व्यक्ति इसे देख सकेगा।',
    cliTunelTailnet:
      'एक टर्मिनल कमांड {dominio} को आपके tailnet के उपकरणों के साथ साझा करना चाहता है ({proveedor})।',
    cliPublicoEn: 'सार्वजनिक पता: https://{publico}',
    cliDatosReales:
      'चेतावनी: {dominio} में वास्तविक डेटा है। जारी रखने के लिए, नीचे इसका सटीक डोमेन चुनें। यदि आपने यह अनुरोध नहीं किया था, तो रद्द करें।',
    cliPublicar: 'प्रकाशित करें',
    cliPhpGlobal: 'एक टर्मिनल कमांड सभी टर्मिनलों का PHP संस्करण {version} में बदलना चाहता है।',
    cliCambiar: 'बदलें',
    carpetaDatosAislada: 'परीक्षण डेटा फ़ोल्डर, बिना hosts, PATH या सिस्टम प्रमाणपत्रों में बदलाव किए',
    carpetaDatosInvalida:
      'WOLFCORE_DATOS एक मान्य डेटा फ़ोल्डर नहीं है: यह पूर्ण पथ होना चाहिए, सिस्टम फ़ोल्डर नहीं होना चाहिए और वास्तविक फ़ोल्डर (तथा पिछले फ़ोल्डर) से भिन्न होना चाहिए। ऐप बिना किसी बदलाव के बंद हो रहा है।',
    sinGuardarTitulo: 'बिना सहेजे बदलाव',
    vtSubirTitulo: 'यह फ़ाइल VirusTotal पर अपलोड करें?',
    vtSubirTexto:
      '«{n}» अपलोड होगी। VirusTotal पर अपलोड की गई चीज़ें वहीं सहेजी रहती हैं और उसके ग्राहक (सुरक्षा कंपनियाँ) उन्हें देख और डाउनलोड कर सकते हैं। निजी जानकारी वाले दस्तावेज़ अपलोड न करें।',
    vtSubirSi: 'अपलोड करें',
    vtSubirNo: 'रद्द करें',
    recProbarConfTitulo: 'जाँच की एक क्रिया की पुष्टि करें',
    recProbarConfMensaje:
      'AI «{objetivo}» पर क्लिक करना चाहता है, जो विनाशकारी या भेजने वाली क्रिया हो सकती है। अनुमति दें?',
    recProbarPermitir: 'अनुमति दें',
    wgActivarTitulo: 'WireGuard टनल चालू करें',
    wgActivarMensaje: '«{nombre}» चालू होगा और {destino} से जुड़ेगा। Windows व्यवस्थापक अनुमति मांगेगा।',
    wgActivarSinDestino: '«{nombre}» चालू होगा। Windows व्यवस्थापक अनुमति मांगेगा।',
    wgActivarPermitir: 'चालू करें',
    wgBorrarTitulo: 'टनल हटाएं',
    wgBorrarMensaje:
      '«{nombre}» को रीसायकल बिन में भेजा जाएगा। इसकी निजी कुंजी खो जाएगी और पुनर्प्राप्त नहीं की जा सकती।',
    wgBorrarActivo: ' टनल सक्रिय है: पहले इसे बंद करना बेहतर है।',
    wgBorrarConfirmar: 'रीसायकल बिन में भेजें',
    transfSubirTitulo: 'सर्वर पर कॉपी करें',
    transfBajarTitulo: 'इस कंप्यूटर पर कॉपी करें',
    transfMensaje: '{cantidad} आइटम यहाँ कॉपी होंगे:\n{destino}',
    transfSobrescribe: 'ये पहले से मौजूद हैं और अधिलेखित होंगे: {lista}',
    transfCopiar: 'कॉपी करें',
    sinGuardarTexto: 'कोड एडिटर में बिना सहेजे बदलाव हैं। यदि आप आगे बढ़ते हैं, तो वे खो जाएँगे।',
    sinGuardarSalir: 'बिना सहेजे बाहर निकलें',
    sinGuardarSeguir: 'संपादन जारी रखें',
    capturaAtajoOcupado:
      'शॉर्टकट {atajo} का उपयोग पहले से किसी अन्य प्रोग्राम द्वारा किया जा रहा है, इसलिए उसे नहीं बदला गया। स्क्रीन कैप्चर के लिए कोई ग्लोबल शॉर्टकट नहीं है: सेटिंग्स में कोई दूसरा चुनें।',
    capturaPermisoTitulo: 'स्क्रीन रिकॉर्डिंग की अनुमति',
    capturaPermisoTexto:
      'स्क्रीन कैप्चर करने के लिए macOS में WolfCore Dev को स्क्रीन रिकॉर्डिंग की अनुमति चाहिए। इसे सिस्टम सेटिंग्स (गोपनीयता और सुरक्षा) में खोलें, WolfCore Dev चालू करें और फिर से प्रयास करें। आप जो कुछ कैप्चर करते हैं, वह इस कंप्यूटर से बाहर नहीं जाता।',
    capturaAbrirPreferencias: 'सेटिंग्स खोलें',
    capturaNoDisponible: 'इस कंप्यूटर पर स्क्रीन कैप्चर उपलब्ध नहीं है।',
    grabTitulo: 'स्क्रीन रिकॉर्डिंग',
    grabAvisoCercaDuracion: 'रिकॉर्डिंग अवधि की सीमा पर पहुँचने वाली है और अपने आप रुक जाएगी।',
    grabAvisoCercaTamano: 'रिकॉर्डिंग आकार की सीमा पर पहुँचने वाली है और अपने आप रुक जाएगी।',
    grabAvisoTopeDuracion: 'रिकॉर्डिंग अवधि की सीमा पर रुक गई। इसे पूर्वावलोकन से सहेजें।',
    grabAvisoTopeTamano: 'रिकॉर्डिंग आकार की सीमा पर रुक गई। इसे पूर्वावलोकन से सहेजें।',
    grabAvisoRecuperada:
      'पिछले सत्र की एक रिकॉर्डिंग सहेजी नहीं गई है। उसे कैप्चर टूल के रिकॉर्डिंग टैब में सहेजें या हटाएँ।',
  },
  tr: {
    escrTitulo: 'Yazmayı onayla',
    escrAfecta: 'Bu ifade "{base}" veritabanındaki {n} satırı etkileyecek.',
    escrPregunta: 'Değişiklikler uygulansın mı?',
    escrAplicar: 'Uygula',
    escrCancelar: 'İptal',
    pgResetTitulo: 'pgAdmin’i sıfırla',
    pgResetDetalle:
      'pgAdmin’in kayıtlı bağlantıları ve ayarları silinecek. Veritabanlarınıza DOKUNULMAZ.\n\npgAdmin sıfırlansın mı?',
    pgResetAplicar: 'Sıfırla',
    actTitulo: 'Güncellemeyi yükle',
    actMensaje:
      'WolfCore Dev, {version} sürümünü yüklemek için kapanacak ve çalışan hizmetler durdurulacak. Önce ayarlarınızın bir yedeği kaydedilir. Devam edilsin mi?',
    actInstalar: 'Yükle ve yeniden başlat',
    abrir: 'Aç',
    iniciarTodo: 'Tümünü başlat',
    detenerTodo: 'Tümünü durdur',
    salir: 'Çık',
    bandejaNinguno: 'Çalışan hizmet yok',
    bandejaUno: '1 hizmet çalışıyor',
    bandejaVarios: '{n} hizmet çalışıyor',
    bandejaConError: '{n} hatalı',
    workspaces: 'Çalışma alanları',
    workspaceParcial: 'kısmi',
    preguntaApagar: 'Hizmetler durdurulsun mu?',
    siApagar: 'Evet, durdur',
    noApagar: 'Hayır, çalışır bırak',
    cancelar: 'İptal',
    recordatorioTitulo: 'Hatırlatıcı',
    recordatorioPerdidoTitulo: 'Kaçırılan hatırlatıcı',
    alarmaTitulo: 'Alarm',
    alarmaCuerpo: 'Zamanı geldi.',
    temporizadorTitulo: 'Zamanlayıcı bitti',
    temporizadorCuerpo: 'Süre doldu.',
    cliTitulo: 'Terminal komutu (wolf)',
    cliTunelInternet:
      'Bir terminal komutu {dominio} sitesini {proveedor} ile internette yayınlamak istiyor. Bağlantıya sahip herkes görebilir.',
    cliTunelTailnet:
      'Bir terminal komutu {dominio} sitesini tailnet cihazlarınızla ({proveedor}) paylaşmak istiyor.',
    cliPublicoEn: 'Genel adres: https://{publico}',
    cliDatosReales:
      'DİKKAT: {dominio} GERÇEK VERİLER içeriyor. Devam etmek için aşağıdan tam alan adını seçin. Bunu siz istemediyseniz iptal edin.',
    cliPublicar: 'Yayınla',
    cliPhpGlobal:
      'Bir terminal komutu tüm terminallerin PHP sürümünü {version} olarak değiştirmek istiyor.',
    cliCambiar: 'Değiştir',
    carpetaDatosAislada: 'test veri klasörü; hosts, PATH ve sistem sertifikalarına dokunulmaz',
    carpetaDatosInvalida:
      'WOLFCORE_DATOS geçerli bir veri klasörü değil: mutlak olmalı, sistem klasörü olmamalı ve gerçek (ve önceki) klasörden farklı olmalıdır. Uygulama hiçbir şeye dokunmadan kapanıyor.',
    sinGuardarTitulo: 'Kaydedilmemiş değişiklikler',
    vtSubirTitulo: 'Bu dosya VirusTotal’a yüklensin mi?',
    vtSubirTexto:
      '“{n}” yüklenecek. VirusTotal’a yüklenenler orada saklanır ve müşterileri (güvenlik şirketleri) tarafından görülüp indirilebilir. Özel veri içeren belgeleri yüklemeyin.',
    vtSubirSi: 'Yükle',
    vtSubirNo: 'İptal',
    recProbarConfTitulo: 'Testin bir işlemini onayla',
    recProbarConfMensaje:
      'Yapay zekâ «{objetivo}» ögesine tıklamak istiyor; bu yıkıcı veya gönderen bir işlem olabilir. İzin verilsin mi?',
    recProbarPermitir: 'İzin ver',
    wgActivarTitulo: 'WireGuard tünelini etkinleştir',
    wgActivarMensaje:
      '«{nombre}» etkinleştirilecek ve {destino} adresine bağlanacak. Windows yönetici izni isteyecek.',
    wgActivarSinDestino: '«{nombre}» etkinleştirilecek. Windows yönetici izni isteyecek.',
    wgActivarPermitir: 'Etkinleştir',
    wgBorrarTitulo: 'Tüneli sil',
    wgBorrarMensaje:
      '«{nombre}» geri dönüşüm kutusuna gönderilecek. Özel anahtarı kaybolacak ve kurtarılamaz.',
    wgBorrarActivo: ' Tünel etkin: önce devre dışı bırakmanız önerilir.',
    wgBorrarConfirmar: 'Geri dönüşüm kutusuna gönder',
    transfSubirTitulo: 'Sunucuya kopyala',
    transfBajarTitulo: 'Bu bilgisayara kopyala',
    transfMensaje: '{cantidad} öğe şuraya kopyalanacak:\n{destino}',
    transfSobrescribe: 'Bunlar zaten var ve üzerine yazılacak: {lista}',
    transfCopiar: 'Kopyala',
    sinGuardarTexto:
      'Kod düzenleyicide kaydedilmemiş değişiklikler var. Devam ederseniz kaybolurlar.',
    sinGuardarSalir: 'Kaydetmeden çık',
    sinGuardarSeguir: 'Düzenlemeye devam et',
    capturaAtajoOcupado:
      '{atajo} kısayolu zaten başka bir program tarafından kullanılıyor ve değiştirilmedi. Ekran yakalamanın genel bir kısayolu yok: Ayarlar’dan başka bir tane seçin.',
    capturaPermisoTitulo: 'Ekran kaydı izni',
    capturaPermisoTexto:
      'Ekranı yakalamak için macOS, WolfCore Dev’in ekran kaydı iznine sahip olmasını ister. İzni Sistem Ayarları’nda (Gizlilik ve Güvenlik) açın, WolfCore Dev’i etkinleştirin ve yeniden deneyin. Yakaladığınız hiçbir şey bu bilgisayardan çıkmaz.',
    capturaAbrirPreferencias: 'Ayarları aç',
    capturaNoDisponible: 'Ekran yakalama bu bilgisayarda kullanılamıyor.',
    grabTitulo: 'Ekran kaydı',
    grabAvisoCercaDuracion: 'Kayıt süre sınırına yaklaşıyor ve kendiliğinden duracak.',
    grabAvisoCercaTamano: 'Kayıt boyut sınırına yaklaşıyor ve kendiliğinden duracak.',
    grabAvisoTopeDuracion: 'Kayıt süre sınırına ulaşınca durdu. Önizlemeden kaydedin.',
    grabAvisoTopeTamano: 'Kayıt boyut sınırına ulaşınca durdu. Önizlemeden kaydedin.',
    grabAvisoRecuperada:
      'Önceki oturumdan kaydedilmemiş bir kayıt var. Yakalama aracının Kayıt sekmesinde kaydedin veya silin.',
  },
  id: {
    escrTitulo: 'Konfirmasi penulisan',
    escrAfecta: 'Pernyataan ini akan memengaruhi {n} baris di basis data "{base}".',
    escrPregunta: 'Terapkan perubahan?',
    escrAplicar: 'Terapkan',
    escrCancelar: 'Batal',
    pgResetTitulo: 'Setel ulang pgAdmin',
    pgResetDetalle:
      'Koneksi dan pengaturan pgAdmin yang tersimpan akan dihapus. Basis data Anda TIDAK tersentuh.\n\nSetel ulang pgAdmin?',
    pgResetAplicar: 'Setel ulang',
    actTitulo: 'Pasang pembaruan',
    actMensaje:
      'WolfCore Dev akan ditutup untuk memasang versi {version} dan layanan yang berjalan akan dihentikan. Cadangan pengaturan Anda disimpan lebih dulu. Lanjutkan?',
    actInstalar: 'Pasang dan mulai ulang',
    abrir: 'Buka',
    iniciarTodo: 'Mulai semua',
    detenerTodo: 'Hentikan semua',
    salir: 'Keluar',
    bandejaNinguno: 'Tidak ada layanan menyala',
    bandejaUno: '1 layanan menyala',
    bandejaVarios: '{n} layanan menyala',
    bandejaConError: '{n} bermasalah',
    workspaces: 'Workspace',
    workspaceParcial: 'sebagian',
    preguntaApagar: 'Hentikan semua layanan?',
    siApagar: 'Ya, hentikan',
    noApagar: 'Tidak, biarkan berjalan',
    cancelar: 'Batal',
    recordatorioTitulo: 'Pengingat',
    recordatorioPerdidoTitulo: 'Pengingat terlewat',
    alarmaTitulo: 'Alarm',
    alarmaCuerpo: 'Sudah waktunya.',
    temporizadorTitulo: 'Timer selesai',
    temporizadorCuerpo: 'Waktu habis.',
    cliTitulo: 'Perintah terminal (wolf)',
    cliTunelInternet:
      'Sebuah perintah terminal ingin memublikasikan {dominio} ke internet menggunakan {proveedor}. Siapa pun yang memiliki tautan dapat melihatnya.',
    cliTunelTailnet:
      'Sebuah perintah terminal ingin membagikan {dominio} ke perangkat di tailnet Anda ({proveedor}).',
    cliPublicoEn: 'Alamat publik: https://{publico}',
    cliDatosReales:
      'PERHATIAN: {dominio} berisi DATA NYATA. Untuk melanjutkan, pilih domain persisnya di bawah ini. Jika Anda tidak meminta ini, batalkan.',
    cliPublicar: 'Publikasikan',
    cliPhpGlobal:
      'Sebuah perintah terminal ingin mengubah PHP di semua terminal ke versi {version}.',
    cliCambiar: 'Ubah',
    carpetaDatosAislada:
      'folder data uji coba, tanpa mengubah hosts, PATH, maupun sertifikat sistem',
    carpetaDatosInvalida:
      'WOLFCORE_DATOS bukan folder data yang valid: harus berupa jalur absolut, bukan folder sistem, dan berbeda dari folder data asli (maupun sebelumnya). Aplikasi ditutup tanpa mengubah apa pun.',
    sinGuardarTitulo: 'Perubahan belum disimpan',
    vtSubirTitulo: 'Unggah file ini ke VirusTotal?',
    vtSubirTexto:
      '“{n}” akan diunggah. Yang diunggah ke VirusTotal disimpan di sana dan dapat dilihat serta diunduh oleh pelanggannya (perusahaan keamanan). Jangan unggah dokumen berisi data pribadi.',
    vtSubirSi: 'Unggah',
    vtSubirNo: 'Batal',
    recProbarConfTitulo: 'Konfirmasi tindakan pengujian',
    recProbarConfMensaje:
      'AI ingin mengeklik «{objetivo}», yang mungkin merupakan tindakan destruktif atau pengiriman. Izinkan?',
    recProbarPermitir: 'Izinkan',
    wgActivarTitulo: 'Aktifkan terowongan WireGuard',
    wgActivarMensaje:
      '«{nombre}» akan diaktifkan dan terhubung ke {destino}. Windows akan meminta izin administrator.',
    wgActivarSinDestino: '«{nombre}» akan diaktifkan. Windows akan meminta izin administrator.',
    wgActivarPermitir: 'Aktifkan',
    wgBorrarTitulo: 'Hapus terowongan',
    wgBorrarMensaje:
      '«{nombre}» akan dikirim ke Recycle Bin. Kunci pribadinya akan hilang dan tidak dapat dipulihkan.',
    wgBorrarActivo: ' Terowongan sedang aktif: sebaiknya nonaktifkan dulu.',
    wgBorrarConfirmar: 'Kirim ke Recycle Bin',
    transfSubirTitulo: 'Salin ke server',
    transfBajarTitulo: 'Salin ke komputer ini',
    transfMensaje: '{cantidad} item akan disalin ke:\n{destino}',
    transfSobrescribe: 'Ini sudah ada dan akan ditimpa: {lista}',
    transfCopiar: 'Salin',
    sinGuardarTexto:
      'Editor kode memiliki perubahan yang belum disimpan. Jika Anda melanjutkan, perubahan itu akan hilang.',
    sinGuardarSalir: 'Keluar tanpa menyimpan',
    sinGuardarSeguir: 'Lanjutkan mengedit',
    capturaAtajoOcupado:
      'Pintasan {atajo} sudah dipakai program lain dan tidak diubah. Tangkapan layar tidak memiliki pintasan global: pilih pintasan lain di Pengaturan.',
    capturaPermisoTitulo: 'Izin perekaman layar',
    capturaPermisoTexto:
      'Untuk menangkap layar, macOS mengharuskan WolfCore Dev memiliki izin perekaman layar. Buka izin tersebut di Pengaturan Sistem (Privasi & Keamanan), aktifkan WolfCore Dev, lalu coba lagi. Tidak ada hasil tangkapan yang keluar dari komputer ini.',
    capturaAbrirPreferencias: 'Buka pengaturan',
    capturaNoDisponible: 'Tangkapan layar tidak tersedia di komputer ini.',
    grabTitulo: 'Perekaman layar',
    grabAvisoCercaDuracion: 'Perekaman hampir mencapai batas durasi dan akan berhenti sendiri.',
    grabAvisoCercaTamano: 'Perekaman hampir mencapai batas ukuran dan akan berhenti sendiri.',
    grabAvisoTopeDuracion: 'Perekaman berhenti di batas durasi. Simpan dari pratinjau.',
    grabAvisoTopeTamano: 'Perekaman berhenti di batas ukuran. Simpan dari pratinjau.',
    grabAvisoRecuperada:
      'Ada rekaman dari sesi sebelumnya yang belum disimpan. Simpan atau buang di alat tangkapan, tab Perekaman.',
  },
  pl: {
    escrTitulo: 'Potwierdź zapis',
    escrAfecta: 'Instrukcja dotknie {n} wierszy w bazie „{base}".',
    escrPregunta: 'Zastosować zmiany?',
    escrAplicar: 'Zastosuj',
    escrCancelar: 'Anuluj',
    pgResetTitulo: 'Zresetuj pgAdmin',
    pgResetDetalle:
      'Zapisane połączenia i ustawienia pgAdmin zostaną usunięte. Twoje bazy danych NIE są naruszane.\n\nZresetować pgAdmin?',
    pgResetAplicar: 'Zresetuj',
    actTitulo: 'Zainstaluj aktualizację',
    actMensaje:
      'WolfCore Dev zamknie się, aby zainstalować wersję {version}, a uruchomione usługi zostaną zatrzymane. Wcześniej zapisywana jest kopia zapasowa ustawień. Kontynuować?',
    actInstalar: 'Zainstaluj i uruchom ponownie',
    abrir: 'Otwórz',
    iniciarTodo: 'Uruchom wszystko',
    detenerTodo: 'Zatrzymaj wszystko',
    salir: 'Zakończ',
    bandejaNinguno: 'Brak włączonych usług',
    bandejaUno: '1 usługa włączona',
    bandejaVarios: 'Włączone usługi: {n}',
    bandejaConError: '{n} z błędem',
    workspaces: 'Przestrzenie robocze',
    workspaceParcial: 'częściowo',
    preguntaApagar: 'Czy zatrzymać usługi?',
    siApagar: 'Tak, zatrzymaj',
    noApagar: 'Nie, pozostaw uruchomione',
    cancelar: 'Anuluj',
    recordatorioTitulo: 'Przypomnienie',
    recordatorioPerdidoTitulo: 'Pominięte przypomnienie',
    alarmaTitulo: 'Budzik',
    alarmaCuerpo: 'Już czas.',
    temporizadorTitulo: 'Minutnik zakończył odliczanie',
    temporizadorCuerpo: 'Czas minął.',
    cliTitulo: 'Polecenie terminala (wolf)',
    cliTunelInternet:
      'Polecenie terminala chce opublikować {dominio} w internecie za pomocą {proveedor}. Każda osoba z linkiem będzie mogła uzyskać dostęp.',
    cliTunelTailnet:
      'Polecenie terminala chce udostępnić {dominio} urządzeniom w sieci tailnet ({proveedor}).',
    cliPublicoEn: 'Adres publiczny: https://{publico}',
    cliDatosReales:
      'UWAGA: {dominio} zawiera RZECZYWISTE DANE. Aby kontynuować, należy wybrać poniżej dokładną domenę. Jeśli to nie było zamierzone, należy anulować.',
    cliPublicar: 'Opublikuj',
    cliPhpGlobal:
      'Polecenie terminala chce zmienić wersję PHP we wszystkich terminalach na {version}.',
    cliCambiar: 'Zmień',
    carpetaDatosAislada:
      'testowy folder danych — bez modyfikowania pliku hosts, PATH ani certyfikatów systemowych',
    carpetaDatosInvalida:
      'WOLFCORE_DATOS nie jest prawidłowym folderem danych: ścieżka musi być bezwzględna, nie może być folderem systemowym i musi różnić się od rzeczywistego (oraz poprzedniego) folderu. Aplikacja zamknie się bez wprowadzania zmian.',
    sinGuardarTitulo: 'Niezapisane zmiany',
    vtSubirTitulo: 'Przesłać ten plik do VirusTotal?',
    vtSubirTexto:
      'Zostanie przesłany „{n}”. To, co trafia do VirusTotal, zostaje tam zapisane i mogą to oglądać oraz pobierać jego klienci (firmy zajmujące się bezpieczeństwem). Nie przesyłaj dokumentów z prywatnymi danymi.',
    vtSubirSi: 'Prześlij',
    vtSubirNo: 'Anuluj',
    recProbarConfTitulo: 'Potwierdź działanie testu',
    recProbarConfMensaje:
      'SI chce kliknąć „{objetivo}”, co może być działaniem niszczącym lub wysyłającym. Zezwolić?',
    recProbarPermitir: 'Zezwól',
    wgActivarTitulo: 'Włącz tunel WireGuard',
    wgActivarMensaje:
      '„{nombre}” zostanie włączony i połączy się z {destino}. Windows poprosi o uprawnienia administratora.',
    wgActivarSinDestino:
      '„{nombre}” zostanie włączony. Windows poprosi o uprawnienia administratora.',
    wgActivarPermitir: 'Włącz',
    wgBorrarTitulo: 'Usuń tunel',
    wgBorrarMensaje:
      '„{nombre}” zostanie przeniesiony do kosza. Jego klucz prywatny zostanie utracony i nie będzie można go odzyskać.',
    wgBorrarActivo: ' Tunel jest aktywny: lepiej najpierw go wyłączyć.',
    wgBorrarConfirmar: 'Przenieś do kosza',
    transfSubirTitulo: 'Kopiuj na serwer',
    transfBajarTitulo: 'Kopiuj na ten komputer',
    transfMensaje: 'Zostanie skopiowanych elementów: {cantidad} do:\n{destino}',
    transfSobrescribe: 'Już istnieją i zostaną nadpisane: {lista}',
    transfCopiar: 'Kopiuj',
    sinGuardarTexto:
      'Edytor kodu zawiera niezapisane zmiany. Kontynuowanie spowoduje utratę zmian.',
    sinGuardarSalir: 'Wyjdź bez zapisywania',
    sinGuardarSeguir: 'Kontynuuj edycję',
    capturaAtajoOcupado:
      'Skrót {atajo} jest już używany przez inny program i nie został zmieniony. Przechwytywanie ekranu nie ma globalnego skrótu: należy wybrać inny w Ustawieniach.',
    capturaPermisoTitulo: 'Uprawnienie do nagrywania ekranu',
    capturaPermisoTexto:
      'Aby przechwytywać ekran, macOS wymaga, aby WolfCore Dev miał uprawnienie do nagrywania ekranu. Należy włączyć WolfCore Dev w Ustawieniach systemowych (Prywatność i ochrona) i spróbować ponownie. Nic z przechwyconych treści nie opuszcza tego komputera.',
    capturaAbrirPreferencias: 'Otwórz ustawienia',
    capturaNoDisponible: 'Przechwytywanie ekranu nie jest dostępne na tym komputerze.',
    grabTitulo: 'Nagrywanie ekranu',
    grabAvisoCercaDuracion: 'Nagranie zbliża się do limitu czasu i zatrzyma się samo.',
    grabAvisoCercaTamano: 'Nagranie zbliża się do limitu rozmiaru i zatrzyma się samo.',
    grabAvisoTopeDuracion: 'Nagranie zatrzymało się przy limicie czasu. Zapisz je z podglądu.',
    grabAvisoTopeTamano: 'Nagranie zatrzymało się przy limicie rozmiaru. Zapisz je z podglądu.',
    grabAvisoRecuperada:
      'Jest niezapisane nagranie z poprzedniej sesji. Zapisz je lub odrzuć w narzędziu przechwytywania, na karcie Nagrywanie.',
  },
  nl: {
    escrTitulo: 'Schrijfactie bevestigen',
    escrAfecta: 'De instructie raakt {n} rij(en) in de database "{base}".',
    escrPregunta: 'Wijzigingen toepassen?',
    escrAplicar: 'Toepassen',
    escrCancelar: 'Annuleren',
    pgResetTitulo: 'pgAdmin herstellen',
    pgResetDetalle:
      'De opgeslagen verbindingen en instellingen van pgAdmin worden verwijderd. Je databases worden NIET aangeraakt.\n\npgAdmin herstellen?',
    pgResetAplicar: 'Herstellen',
    actTitulo: 'Update installeren',
    actMensaje:
      'WolfCore Dev wordt gesloten om versie {version} te installeren en draaiende diensten worden gestopt. Eerst wordt een back-up van uw instellingen opgeslagen. Doorgaan?',
    actInstalar: 'Installeren en opnieuw starten',
    abrir: 'Openen',
    iniciarTodo: 'Alles starten',
    detenerTodo: 'Alles stoppen',
    salir: 'Afsluiten',
    bandejaNinguno: 'Geen services actief',
    bandejaUno: '1 service actief',
    bandejaVarios: '{n} services actief',
    bandejaConError: '{n} met fout',
    workspaces: 'Workspaces',
    workspaceParcial: 'gedeeltelijk',
    preguntaApagar: 'De diensten stoppen?',
    siApagar: 'Ja, stoppen',
    noApagar: 'Nee, actief laten',
    cancelar: 'Annuleren',
    recordatorioTitulo: 'Herinnering',
    recordatorioPerdidoTitulo: 'Gemiste herinnering',
    alarmaTitulo: 'Wekker',
    alarmaCuerpo: 'Het is zover.',
    temporizadorTitulo: 'Timer afgelopen',
    temporizadorCuerpo: 'De tijd is om.',
    cliTitulo: 'Terminalopdracht (wolf)',
    cliTunelInternet:
      'Een terminalopdracht wil {dominio} op internet publiceren met {proveedor}. Iedereen met de link kan dit bekijken.',
    cliTunelTailnet:
      'Een terminalopdracht wil {dominio} delen met de apparaten op uw tailnet ({proveedor}).',
    cliPublicoEn: 'Openbaar adres: https://{publico}',
    cliDatosReales:
      'LET OP: {dominio} bevat ECHTE GEGEVENS. Kies hieronder uw exacte domein om door te gaan. Als u dit niet heeft aangevraagd, annuleer dan.',
    cliPublicar: 'Publiceren',
    cliPhpGlobal:
      'Een terminalopdracht wil de PHP-versie voor alle terminals wijzigen naar versie {version}.',
    cliCambiar: 'Wijzigen',
    carpetaDatosAislada: 'testgegevensmap, zonder hosts, PATH of systeemcertificaten aan te raken',
    carpetaDatosInvalida:
      'WOLFCORE_DATOS is geen geldige gegevensmap: deze moet absoluut zijn, geen systeemmap zijn en verschillen van de echte map (en de vorige). De app sluit af zonder iets te wijzigen.',
    sinGuardarTitulo: 'Niet-opgeslagen wijzigingen',
    vtSubirTitulo: 'Dit bestand naar VirusTotal uploaden?',
    vtSubirTexto:
      '“{n}” wordt geüpload. Wat naar VirusTotal wordt geüpload, blijft daar bewaard en kan door de klanten (beveiligingsbedrijven) worden bekeken en gedownload. Upload geen documenten met privégegevens.',
    vtSubirSi: 'Uploaden',
    vtSubirNo: 'Annuleren',
    recProbarConfTitulo: 'Een testactie bevestigen',
    recProbarConfMensaje:
      'De AI wil op «{objetivo}» klikken, wat een destructieve of verzendende actie kan zijn. Toestaan?',
    recProbarPermitir: 'Toestaan',
    wgActivarTitulo: 'WireGuard-tunnel activeren',
    wgActivarMensaje:
      '„{nombre}” wordt geactiveerd en maakt verbinding met {destino}. Windows vraagt om beheerdersrechten.',
    wgActivarSinDestino: '„{nombre}” wordt geactiveerd. Windows vraagt om beheerdersrechten.',
    wgActivarPermitir: 'Activeren',
    wgBorrarTitulo: 'Tunnel verwijderen',
    wgBorrarMensaje:
      '„{nombre}” wordt naar de prullenbak verplaatst. De privésleutel gaat verloren en kan niet worden hersteld.',
    wgBorrarActivo: ' De tunnel is actief: schakel hem eerst beter uit.',
    wgBorrarConfirmar: 'Naar prullenbak',
    transfSubirTitulo: 'Naar de server kopiëren',
    transfBajarTitulo: 'Naar deze computer kopiëren',
    transfMensaje: 'Er worden {cantidad} item(s) gekopieerd naar:\n{destino}',
    transfSobrescribe: 'Deze bestaan al en worden overschreven: {lista}',
    transfCopiar: 'Kopiëren',
    sinGuardarTexto:
      'De code-editor heeft niet-opgeslagen wijzigingen. Als u doorgaat, gaan ze verloren.',
    sinGuardarSalir: 'Afsluiten zonder opslaan',
    sinGuardarSeguir: 'Verder bewerken',
    capturaAtajoOcupado:
      'De sneltoets {atajo} wordt al door een ander programma gebruikt en is met rust gelaten. Schermopname heeft geen globale sneltoets: kies een andere bij Instellingen.',
    capturaPermisoTitulo: 'Toestemming voor schermopname',
    capturaPermisoTexto:
      'Om het scherm vast te leggen vereist macOS dat WolfCore Dev toestemming voor schermopname heeft. Open die bij Systeeminstellingen (Privacy en beveiliging), schakel WolfCore Dev in en probeer het opnieuw. Niets van wat u vastlegt verlaat deze computer.',
    capturaAbrirPreferencias: 'Instellingen openen',
    capturaNoDisponible: 'Schermopname is niet beschikbaar op deze computer.',
    grabTitulo: 'Schermopname',
    grabAvisoCercaDuracion: 'De opname bereikt bijna de tijdslimiet en stopt vanzelf.',
    grabAvisoCercaTamano: 'De opname bereikt bijna de groottelimiet en stopt vanzelf.',
    grabAvisoTopeDuracion: 'De opname is gestopt bij de tijdslimiet. Sla hem op via het voorbeeld.',
    grabAvisoTopeTamano: 'De opname is gestopt bij de groottelimiet. Sla hem op via het voorbeeld.',
    grabAvisoRecuperada:
      'Er is een niet-opgeslagen opname van een vorige sessie. Sla hem op of verwijder hem in het opnamehulpmiddel, tabblad Opname.',
  },
  uk: {
    escrTitulo: 'Підтвердити запис',
    escrAfecta: 'Інструкція вплине на {n} рядків у базі «{base}».',
    escrPregunta: 'Застосувати зміни?',
    escrAplicar: 'Застосувати',
    escrCancelar: 'Скасувати',
    pgResetTitulo: 'Скинути pgAdmin',
    pgResetDetalle:
      'Збережені підключення та налаштування pgAdmin буде видалено. Ваші бази даних НЕ зачіпаються.\n\nСкинути pgAdmin?',
    pgResetAplicar: 'Скинути',
    actTitulo: 'Встановити оновлення',
    actMensaje:
      'WolfCore Dev закриється, щоб встановити версію {version}, а запущені служби буде зупинено. Перед цим зберігається резервна копія ваших налаштувань. Продовжити?',
    actInstalar: 'Встановити й перезапустити',
    abrir: 'Відкрити',
    iniciarTodo: 'Запустити все',
    detenerTodo: 'Зупинити все',
    salir: 'Вийти',
    bandejaNinguno: 'Немає запущених служб',
    bandejaUno: 'Запущено 1 службу',
    bandejaVarios: 'Запущено служб: {n}',
    bandejaConError: 'з помилкою: {n}',
    workspaces: 'Робочі простори',
    workspaceParcial: 'частково',
    preguntaApagar: 'Зупинити служби?',
    siApagar: 'Так, зупинити',
    noApagar: 'Ні, залишити запущеними',
    cancelar: 'Скасувати',
    recordatorioTitulo: 'Нагадування',
    recordatorioPerdidoTitulo: 'Пропущене нагадування',
    alarmaTitulo: 'Будильник',
    alarmaCuerpo: 'Настав час.',
    temporizadorTitulo: 'Таймер завершено',
    temporizadorCuerpo: 'Час вийшов.',
    cliTitulo: 'Команда з термінала (wolf)',
    cliTunelInternet:
      'Команда з термінала хоче опублікувати {dominio} в інтернеті за допомогою {proveedor}. Будь-хто з посиланням зможе переглянути його.',
    cliTunelTailnet:
      'Команда з термінала хоче надати доступ до {dominio} для пристроїв вашої мережі tailnet ({proveedor}).',
    cliPublicoEn: 'Публічна адреса: https://{publico}',
    cliDatosReales:
      'УВАГА: {dominio} містить РЕАЛЬНІ ДАНІ. Щоб продовжити, оберіть нижче його точний домен. Якщо ви цього не запитували, скасуйте.',
    cliPublicar: 'Опублікувати',
    cliPhpGlobal: 'Команда з термінала хоче змінити PHP для всіх терміналів на версію {version}.',
    cliCambiar: 'Змінити',
    carpetaDatosAislada: 'тестова папка даних, без змін у hosts, PATH чи системних сертифікатах',
    carpetaDatosInvalida:
      'WOLFCORE_DATOS не є дійсною папкою даних: шлях має бути абсолютним, не системним і відрізнятися від основної папки (та від попередньої). Програма закриється, нічого не змінюючи.',
    sinGuardarTitulo: 'Незбережені зміни',
    vtSubirTitulo: 'Завантажити цей файл у VirusTotal?',
    vtSubirTexto:
      'Буде завантажено «{n}». Те, що завантажено у VirusTotal, зберігається там, і його клієнти (компанії з безпеки) можуть це бачити й завантажувати. Не завантажуйте документи з особистими даними.',
    vtSubirSi: 'Завантажити',
    vtSubirNo: 'Скасувати',
    recProbarConfTitulo: 'Підтвердьте дію перевірки',
    recProbarConfMensaje:
      'ШІ хоче натиснути «{objetivo}» — це може бути руйнівна дія або надсилання. Дозволити?',
    recProbarPermitir: 'Дозволити',
    wgActivarTitulo: 'Увімкнути тунель WireGuard',
    wgActivarMensaje:
      '«{nombre}» буде ввімкнено та підключено до {destino}. Windows запросить права адміністратора.',
    wgActivarSinDestino: '«{nombre}» буде ввімкнено. Windows запросить права адміністратора.',
    wgActivarPermitir: 'Увімкнути',
    wgBorrarTitulo: 'Видалити тунель',
    wgBorrarMensaje:
      '«{nombre}» буде надіслано до кошика. Його приватний ключ буде втрачено й неможливо відновити.',
    wgBorrarActivo: ' Тунель активний: краще спершу вимкнути його.',
    wgBorrarConfirmar: 'До кошика',
    transfSubirTitulo: 'Копіювати на сервер',
    transfBajarTitulo: 'Копіювати на цей комп’ютер',
    transfMensaje: 'Буде скопійовано елементів: {cantidad} до:\n{destino}',
    transfSobrescribe: 'Вже існують і будуть перезаписані: {lista}',
    transfCopiar: 'Копіювати',
    sinGuardarTexto: 'У редакторі коду є незбережені зміни. Якщо ви продовжите, їх буде втрачено.',
    sinGuardarSalir: 'Вийти без збереження',
    sinGuardarSeguir: 'Продовжити редагування',
    capturaAtajoOcupado:
      'Комбінацію клавіш {atajo} уже використовує інша програма, і її не було змінено. Для захоплення екрана немає глобальної комбінації: виберіть іншу в налаштуваннях.',
    capturaPermisoTitulo: 'Дозвіл на запис екрана',
    capturaPermisoTexto:
      'Щоб захоплювати екран, macOS вимагає, щоб WolfCore Dev мав дозвіл на запис екрана. Відкрийте його в «Системних налаштуваннях» (Конфіденційність і безпека), увімкніть WolfCore Dev і спробуйте ще раз. Ніщо із захопленого не залишає цей комп’ютер.',
    capturaAbrirPreferencias: 'Відкрити налаштування',
    capturaNoDisponible: 'Захоплення екрана недоступне на цьому комп’ютері.',
    grabTitulo: 'Запис екрана',
    grabAvisoCercaDuracion: 'Запис незабаром досягне межі тривалості й зупиниться сам.',
    grabAvisoCercaTamano: 'Запис незабаром досягне межі розміру й зупиниться сам.',
    grabAvisoTopeDuracion:
      'Запис зупинено на межі тривалості. Збережіть його в попередньому перегляді.',
    grabAvisoTopeTamano: 'Запис зупинено на межі розміру. Збережіть його в попередньому перегляді.',
    grabAvisoRecuperada:
      'Є незбережений запис із попереднього сеансу. Збережіть або видаліть його в інструменті захоплення, вкладка «Запис».',
  },
  ...TEXTOS_NUEVOS,
} satisfies Record<IdiomaUi, Record<string, string>>;

export type TextosMain = (typeof TEXTOS)['es'];

/** es, en, pt y fr son completos y obligatorios: el compilador lo exige aquí. */
export const COMPLETOS: Record<'es' | 'en' | 'pt' | 'fr', TextosMain> = TEXTOS;

const completados = new Map<IdiomaUi, TextosMain>();

/**
 * Textos del proceso principal en el idioma pedido (español si es `null`). Los idiomas que no
 * son es, en, pt ni fr pueden dejar claves sin traducir: lo que falte sale en inglés.
 */
export function textosMain(idioma: IdiomaUi | null): TextosMain {
  const i = idioma ?? 'es';
  let t = completados.get(i);
  if (!t) {
    t = { ...TEXTOS.en, ...(TEXTOS[i] as Partial<TextosMain>) };
    completados.set(i, t);
  }
  return t;
}

/** Claves de `textosMain` que cada idioma no tiene propias (las que salen en inglés). */
export function clavesSinTraducirMain(idioma: IdiomaUi): string[] {
  const propio = TEXTOS[idioma] as Record<string, string>;
  return Object.keys(TEXTOS.es).filter((k) => !(k in propio));
}

/** Idioma de la interfaz para un locale del sistema (`es-CO` → `es`); inglés si no es de los cuatro. */
export function idiomaDeLocale(locale: string): IdiomaUi {
  const l = (locale || '').slice(0, 2).toLowerCase();
  return (IDIOMAS_UI as readonly string[]).includes(l) ? (l as IdiomaUi) : 'en';
}
