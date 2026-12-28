/** Textos del repositorio y de GitHub (P5) en neerlandés; misma forma que es.ts. */
const plural = (n: number, uno: string, varios: string): string => `${n} ${n === 1 ? uno : varios}`;

export const githubNl = {
  codigos: {
    'git.destino_invalido':
      'De externe repository is gewijzigd sinds de controle: controleer opnieuw voordat u wijzigingen ophaalt.',
    'git.sin_seguir_pisados':
      'Er zijn niet-gevolgde bestanden die door de update zouden worden overschreven: verplaats of verwijder ze voordat u wijzigingen ophaalt. Er is niets gewijzigd.',
    'git.subir_fallo': 'Pushen is mislukt: {detalle}',
    'agente.ruta': 'Dat pad is niet geldig binnen het project: {ruta}',
    'agente.secreto': '“{ruta}” bevat sleutels: de AI leest of wijzigt het niet.',
    'agente.grande': '“{ruta}” is te groot om met AI te bewerken.',
    'agente.binario': '“{ruta}” is geen UTF-8-tekstbestand en blijft zoals het is.',
    'agente.no_existe': '“{ruta}” is niet gevonden in het project.',
    'agente.no_se_pudo_escribir':
      'Kan “{ruta}” niet schrijven. Controleer of het niet in een ander programma open is en of u rechten hebt.',
    'agente.sesion_no_existe': 'Dat gesprek bestaat niet meer. Begin een nieuw gesprek.',
    'agente.cambio_fuera':
      '“{ruta}” is elders gewijzigd en er is niets overschreven. Vraag de wijziging opnieuw.',
    'agente.peticion_vacia': 'Schrijf wat u wilt wijzigen.',
    'agente.ocupado':
      'Er loopt al een wijziging in dit project. Wacht tot die klaar is of stop die.',
    'agente.proyecto_grande':
      'Het project is te groot om te kopiëren. Gebruik een AI-model in plaats van het abonnement.',
    'agente.asistente_cuota':
      '{agente} meldt dat het gebruik van uw abonnement op is. Wacht op vernieuwing of kies een andere.',
    'agente.asistente_sesion':
      '{agente} vraagt u in te loggen. Open het één keer in AI › Agenten, meld u aan en kom terug.',
    'agente.asistente_fallo':
      '{agente} kon het niet afmaken. Controleer of het goed opent in AI › Agenten en probeer opnieuw.',
    'git.ruta_sin_cambios': 'Dat bestand heeft geen wijzigingen meer: vernieuw de lijst.',
    'git.deshacer_sin_confirmar': 'Bevestig voordat u wijzigingen ongedaan maakt.',
    'git.deshacer_sin_commits':
      'Er is nog geen commit om naar terug te gaan: sla eerst een commit op.',
    'git.deshacer_fallo': 'Wijzigingen konden niet ongedaan worden gemaakt: {detalle}',
    'git.nada_que_recuperar': 'Er is niets ongedaan gemaakt om te herstellen.',
    'git.recuperar_fallo':
      'Het ongedane kon niet worden hersteld (de kopie blijft bewaard): {detalle}',
    'github.repo_invalido': 'Typ de repository als eigenaar/naam of plak het github.com-adres.',
    'github.limite': 'GitHub vraagt om even te wachten. Probeer het over enkele minuten opnieuw.',
    'github.repo_no_encontrado':
      'GitHub vindt die repository niet: controleer de naam of of uw account deze mag zien.',
    'github.sin_permiso': 'GitHub staat dat uw account niet toe in deze repository.',
    'github.sin_respuesta':
      'GitHub reageerde niet. Controleer uw internetverbinding en probeer het opnieuw.',
    'github.demasiados_repos':
      "U volgt al {maximo} repository's, het maximum: stop eerst met het volgen van één ervan.",
    'github.respuesta_invalida':
      'Schrijf het antwoord voordat u het plaatst (maximaal 20.000 tekens).',
    'github.confirmar_respuesta': 'Bevestig dat u het antwoord op GitHub wilt plaatsen.',
    'github.gh_no_instalado': 'GitHub CLI (gh) is niet geïnstalleerd: installeer het eerst.',
    'github.sesion_en_curso': 'Er is al een GitHub-aanmelding bezig.',
    'github.sesion_fallo':
      'De aanmelding bij GitHub kon niet worden voltooid. Probeer het opnieuw.',
    'github.sesion_caducada':
      'De code is verlopen voordat deze is goedgekeurd. Vraag een nieuwe aan.',
    'github.sin_sesion': 'Meld u eerst aan bij GitHub.',
    'github.cerrar_sesion_fallo': 'Afmelden bij GitHub is niet gelukt.',
    'github.url_no_permitida': 'Alleen adressen van https://github.com worden geopend.',
    'github.hilo_invalido': 'De GitHub-melding is ongeldig.',
    'github.marcar_fallo': 'Markeren als gelezen op GitHub is niet gelukt.',
    'github.nombre_invalido':
      'De naam van de repository mag alleen letters, cijfers, “.”, “-” en “_” bevatten.',
    'github.ya_tiene_remoto':
      'Het project heeft al een externe repository: publiceren is niet nodig.',
    'github.dentro_de_otro_repo':
      'De map staat in een andere git-repository: publiceer vanuit de hoofdmap.',
    'github.remoto_no_vacio':
      'De repository {nombre} bestaat al en is niet leeg: er is niets geüpload. Kies een andere naam.',
    'github.publicar_bloqueado':
      'Er zijn {cantidad} gevoelige bestanden of gegevens gevonden: er is niets geüpload.',
    'github.demasiados_archivos':
      'Er zijn meer dan {maximo} bestanden: controleer de .gitignore (ontbreken node_modules of vendor?).',
    'github.sin_archivos': 'Kies minstens één bestand om te uploaden.',
    'github.archivo_no_permitido':
      'Een van de gekozen bestanden kan niet meer worden geüpload: controleer opnieuw.',
    'github.sin_identidad':
      'Git weet niet wie de commits ondertekent: stel uw naam en e-mailadres in git in (user.name en user.email).',
    'github.confirmar_publico':
      'Bevestig dat iedereen de code kan zien voordat u deze openbaar publiceert.',
    'github.publicar_fallo':
      'Publiceren op GitHub is mislukt. Controleer uw verbinding en probeer het opnieuw; er is niets geforceerd.',
    'github.publicar_en_curso': 'Er is al een publicatie bezig.',
  },
  tipoAviso: 'GitHub-activiteit (PR’s, opmerkingen, issues en reviews)',
  ui: {
    conexion: {
      iniciarSesion: 'Aanmelden bij GitHub',
      cerrarSesion: 'Afmelden',
      conectadoComo: (usuario: string) => `Aangemeld als @${usuario}`,
      preparando: 'Aanmelding voorbereiden…',
      codigoTitulo: 'Voer deze code in op GitHub',
      copiarYAbrir: 'Code kopiëren en GitHub openen',
      codigoCopiado: 'Code gekopieerd. Plak hem op de GitHub-pagina.',
      codigoAyuda:
        'github.com/login/device wordt geopend. Meld u aan zoals u wilt (wachtwoord, Google, passkey of tweestapsverificatie) en plak de code. Dit venster wordt vanzelf bijgewerkt.',
      vence: (hora: string) => `De code verloopt om ${hora}.`,
      esperando: 'Wachten tot u toestemming geeft op GitHub…',
      permisos: (lista: string) =>
        `Machtigingen die GitHub CLI vraagt: ${lista}. De token blijft in de referentieopslag van het systeem; WolfCore Dev ziet hem nooit.`,
      cancelado: 'Aanmelding geannuleerd.',
      conectado: (usuario: string) => `Klaar: aangemeld als @${usuario}.`,
      cerrarTitulo: 'Afmelden bij GitHub?',
      cerrarTexto:
        'GitHub CLI vergeet uw sessie op deze computer. U kunt zich op elk moment opnieuw aanmelden.',
      sesionCerrada: 'GitHub-sessie beëindigd.',
      alternativaToken:
        'Als u GitHub CLI liever niet gebruikt, kunt u een token opslaan (deze wordt versleuteld bewaard).',
    },
    repositorio: {
      boton: 'Repository bekijken',
      titulo: (nombre: string) => `Repository van ${nombre}`,
      pestanaGrafo: 'Branches en geschiedenis',
      pestanaCambios: 'Wijzigingen',
      actualizar: 'Vernieuwen',
      cargando: 'Repository lezen…',
      sinCommits: 'Er zijn nog geen commits in deze repository.',
      truncado: (n: number) => `De laatste ${n} commits worden getoond.`,
      diagrama: 'Branchdiagram',
      leyenda: {
        head: 'HEAD (waar u bent)',
        local: 'Lokale branch',
        remota: 'Externe branch',
        etiqueta: 'Tag',
        fusion: 'Merge',
      },
      ramasTitulo: 'Lokale branches',
      sigueA: (upstream: string) => `volgt ${upstream}`,
      sinUpstream: 'geen externe branch',
      porSubir: (n: number) => plural(n, 'commit om te pushen', 'commits om te pushen'),
      porTraer: (n: number) => plural(n, 'commit om op te halen', 'commits om op te halen'),
      desaparecida: 'de externe branch bestaat niet meer',
      actual: 'huidige',
      ramasRemotasTitulo: 'Branches alleen op de remote',
      soloRemota: 'alleen op de remote',
      commitDe: (autor: string, fecha: string) => `${autor} · ${fecha}`,
      sinCambios: 'Geen wijzigingen: alles is opgeslagen.',
      zonas: {
        conflicto: 'In conflict',
        preparado: 'Klaargezet voor de commit',
        sinPreparar: 'Niet klaargezet',
        sinSeguir: 'Niet gevolgd (nieuw)',
      },
      estados: {
        A: 'toegevoegd',
        M: 'gewijzigd',
        D: 'verwijderd',
        R: 'hernoemd',
        C: 'gekopieerd',
        T: 'type gewijzigd',
        '?': 'nieuw',
        U: 'in conflict',
      },
      cambiosTruncados: (n: number) => `De eerste ${n} bestanden worden getoond.`,
      elegirArchivo: 'Kies een bestand om de wijzigingen te zien.',
      binario: 'Binair bestand: kan niet worden getoond.',
      sensible: 'Bestand met inloggegevens: de inhoud wordt om veiligheidsredenen niet getoond.',
      diffTruncado: 'De wijziging is erg lang: alleen het begin wordt getoond.',
      renombradoDesde: (origen: string) => `voorheen: ${origen}`,
    },
    actualizar: {
      titulo: 'Bijwerken vanuit de repository',
      comprobando: 'Externe repository controleren…',
      alDia: (upstream: string) => `Al bijgewerkt: er zijn geen nieuwe wijzigingen in ${upstream}.`,
      avance: (n: number, upstream: string) =>
        `Er ${n === 1 ? 'is' : 'zijn'} ${plural(n, 'nieuwe commit', 'nieuwe commits')} in ${upstream}. Ze worden opgehaald met een fast-forward, zonder uw bestanden aan te raken.`,
      yMas: (n: number) => `en nog ${n}`,
      divergida: (adelante: number, atras: number) =>
        `Uw branch en de externe branch hebben verschillende commits (${adelante} van u en ${atras} extern). Zonder te mergen kan het niet verder: los het op met git. Er is niets gewijzigd.`,
      cambiosLocales: (n: number) =>
        `U heeft ${plural(n, 'bestand', 'bestanden')} met niet-opgeslagen wijzigingen. Sla ze op (commit) of verwerp ze voordat u wijzigingen ophaalt. Er is niets gewijzigd.`,
      sinUpstream:
        'Deze branch volgt geen enkele externe branch: er is niets om wijzigingen van op te halen.',
      sinRama: 'De repository staat op een losse commit (geen branch): er is niets op te halen.',
      traer: (n: number) => `${plural(n, 'commit', 'commits')} ophalen`,
      nota: 'Er wordt nooit iets geforceerd: er wordt alleen doorgegaan als er geen conflicten zijn.',
    },
    publicar: {
      sugerencia: 'Dit project staat nog niet op GitHub.',
      boton: 'Publiceren op GitHub',
      titulo: 'Publiceren op GitHub',
      intro:
        'Maak een GitHub-repository met dit project. Voordat er iets wordt geüpload, wordt gecontroleerd of er geen wachtwoorden, sleutels of andere gevoelige gegevens in zitten.',
      conectarPrimero: 'Om te publiceren, koppelt u eerst uw GitHub-account.',
      nombre: 'Naam van de repository',
      nombreAyuda: 'Letters, cijfers, “.”, “-” en “_”.',
      visibilidad: 'Zichtbaarheid',
      privado: 'Privé (aanbevolen)',
      privadoAyuda: 'Alleen u en de mensen die u uitnodigt kunnen het zien.',
      publico: 'Openbaar',
      publicoAyuda: 'Iedereen op internet kan de code zien.',
      publicoTitulo: 'De code openbaar publiceren?',
      publicoTexto:
        'Iedereen op internet kan alle code die u uploadt zien, downloaden en kopiëren. Controleer of er geen privégegevens in zitten. Weet u zeker dat u het openbaar wilt maken?',
      publicoSi: 'Ja, openbaar maken',
      publicoNo: 'Privé houden',
      revisando: 'Project controleren…',
      revisar: 'Opnieuw controleren',
      archivosTitulo: 'Bestanden die worden geüpload',
      elegidos: (n: number, total: number) => `${n} van ${total} geselecteerd`,
      elegirTodo: 'Alles selecteren',
      quitarTodo: 'Selectie wissen',
      conHistorial:
        'Het project heeft al een geschiedenis: de commits worden ongewijzigd geüpload. Om een bestand uit de geschiedenis te verwijderen, doet u dat met git voordat u publiceert.',
      hallazgosTitulo: 'Gevoelige gegevens gevonden: publiceren is niet mogelijk',
      hallazgosTexto:
        'Haal het vinkje bij deze bestanden weg (of verwijder ze uit het project) en controleer opnieuw:',
      hallazgosHistorial:
        'Deze bestanden stonden in de git-geschiedenis: ook al bestaan ze niet meer, ze zouden worden geüpload. Maak de geschiedenis schoon voordat u publiceert.',
      omitidosTitulo: 'Om veiligheidsredenen niet aangevinkt',
      omitidosTexto:
        'Deze bestanden lijken gevoelige gegevens te bevatten en worden niet geüpload. Controleer de inhoud voordat u ze aanvinkt.',
      motivos: {
        archivo_sensible: 'bestand met inloggegevens of sleutels',
        clave_privada: 'privésleutel',
        token: 'mogelijke token of sleutel',
        volcado_sql: 'databasedump',
        respaldo: 'back-up',
        historial: 'stond in de git-geschiedenis',
      },
      detectores: {
        privada: 'privésleutel',
        github: 'GitHub-token',
        aws: 'AWS-sleutel',
        slack: 'Slack-token',
        stripe: 'Stripe-sleutel',
        anthropic: 'Anthropic-sleutel',
        openai: 'OpenAI-sleutel',
        google: 'Google-sleutel',
        gitlab: 'GitLab-token',
        npm: 'npm-token',
        huggingface: 'Hugging Face-token',
        telegram: 'Telegram-token',
        asignacion: 'geheime waarde',
        url: 'gebruikersnaam en wachtwoord in een adres',
      } as Record<string, string>,
      linea: (n: number) => `regel ${n}`,
      gitignoreTitulo: 'Voorgestelde .gitignore',
      gitignoreAyuda:
        'Het project heeft geen .gitignore. Dit is het voorgestelde bestand en u kunt het bewerken. Geheimen, sleutels, afhankelijkheden (node_modules, vendor) en back-ups worden altijd uitgesloten.',
      bloqueos: {
        tiene_remoto: 'Dit project heeft al een externe repository.',
        dentro_de_otro_repo:
          'De map staat in een andere git-repository: publiceer vanuit de hoofdmap.',
        cambios_locales:
          'Er zijn niet-opgeslagen wijzigingen: maak een commit voordat u publiceert.',
        demasiados: (maximo: number) =>
          `Er zijn meer dan ${maximo} bestanden: controleer de .gitignore (ontbreken node_modules of vendor?).`,
      },
      siguiente: 'Volgende',
      volver: 'Terug',
      confirmarTitulo: 'Publicatie bevestigen',
      resumenRepo: (nombre: string, visibilidad: string) =>
        `Repository: ${nombre} (${visibilidad})`,
      resumenArchivos: (n: number) => `${plural(n, 'bestand', 'bestanden')} worden geüpload:`,
      resumenPush: (rama: string) =>
        `Er wordt een gewone push van de branch ${rama} uitgevoerd. Er wordt nooit iets geforceerd.`,
      visibilidades: { privado: 'privé', publico: 'openbaar' },
      publicarAhora: 'Nu publiceren',
      pasos: {
        revisar: 'Bestanden controleren…',
        preparar: 'Eerste commit voorbereiden…',
        crear: 'Repository op GitHub maken…',
        subir: 'Bestanden uploaden…',
      },
      hecho: 'Gepubliceerd op GitHub',
      hechoTexto: (url: string) => `Het project staat nu op ${url}.`,
      abrir: 'Openen op GitHub',
    },
    avisos: {
      titulo: 'GitHub-meldingen',
      texto:
        'Toont in het Meldingencentrum het nieuws over uw pull requests, opmerkingen, issues en reviews. Alleen lezen: controleert elke paar minuten GitHub met uw GitHub CLI-sessie. Standaard uitgeschakeld.',
      activar: 'GitHub-meldingen ontvangen',
      ultima: (hora: string) => `Laatste controle: ${hora}.`,
      cada: (n: number) => `Wordt elke ${plural(n, 'minuut', 'minuten')} gecontroleerd.`,
      sinSesion:
        'Meld u aan bij GitHub (Projecten › Project toevoegen › GitHub) om meldingen te ontvangen.',
      fallo: 'GitHub kon niet worden gecontroleerd; er wordt later opnieuw geprobeerd.',
      abrir: 'Openen op GitHub',
      marcarLeido: 'Markeren als gelezen op GitHub',
      marcado: 'Gemarkeerd als gelezen op GitHub.',
    },
  },
};
