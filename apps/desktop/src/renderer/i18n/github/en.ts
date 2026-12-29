/** English texts for the project repository and GitHub (P5); same shape as `es.ts`. */
const plural = (n: number, uno: string, varios: string): string => `${n} ${n === 1 ? uno : varios}`;

export const githubEn = {
  codigos: {
    'git.destino_invalido':
      'The remote repository changed since the review: review again before pulling changes.',
    'git.sin_seguir_pisados':
      'There are untracked files that the update would overwrite: move or delete them before pulling changes. Nothing was touched.',
    'git.subir_fallo': 'Could not push: {detalle}',
    'agente.ruta': 'That path is not valid inside the project: {ruta}',
    'agente.secreto': '“{ruta}” holds keys: the AI does not read or change it.',
    'agente.grande': '“{ruta}” is too large to edit with AI.',
    'agente.binario': '“{ruta}” is not a UTF-8 text file and is left as it is.',
    'agente.no_existe': '“{ruta}” was not found in the project.',
    'agente.no_se_pudo_escribir':
      'Could not write “{ruta}”. Check that it is not open in another program and that you have permission.',
    'agente.sesion_no_existe': 'That conversation no longer exists. Start a new one.',
    'agente.cambio_fuera':
      '“{ruta}” changed elsewhere, so nothing was overwritten. Ask for the change again.',
    'agente.peticion_vacia': 'Write what you want to change.',
    'agente.ocupado':
      'A change is already under way in this project. Wait for it to finish or stop it.',
    'agente.proyecto_grande':
      'The project is too large to copy. Use an AI model instead of the subscription.',
    'agente.asistente_cuota':
      '{agente} says your subscription’s usage has run out. Wait for it to renew or choose another.',
    'agente.asistente_sesion':
      '{agente} needs you to sign in. Open it once in AI › Agents, sign in with your account and come back.',
    'agente.asistente_fallo':
      '{agente} could not finish. Check that it opens correctly in AI › Agents and try again.',
    'git.ruta_sin_cambios': 'That file no longer has changes: refresh the list.',
    'git.deshacer_sin_confirmar': 'Confirm before undoing the changes.',
    'git.deshacer_sin_commits': 'There is no commit to go back to yet: save a commit first.',
    'git.deshacer_fallo': 'Could not undo the changes: {detalle}',
    'git.nada_que_recuperar': 'There is nothing undone to restore.',
    'git.recuperar_fallo': 'Could not restore what was undone (the copy is still kept): {detalle}',
    'github.repo_invalido': 'Type the repository as owner/name or paste its github.com address.',
    'github.limite':
      'GitHub asks to wait a little before checking again. Try again in a few minutes.',
    'github.repo_no_encontrado':
      'GitHub cannot find that repository: check the name or whether your account can see it.',
    'github.sin_permiso': 'GitHub does not allow your account to do that in this repository.',
    'github.sin_respuesta': 'GitHub did not respond. Check your internet connection and try again.',
    'github.demasiados_repos':
      'You already follow {maximo} repositories, the maximum: unfollow one first.',
    'github.respuesta_invalida': 'Write the reply before posting it (up to 20,000 characters).',
    'github.confirmar_respuesta': 'Confirm that you want to post the reply on GitHub.',
    'github.gh_no_instalado': 'GitHub CLI (gh) is not installed: install it first.',
    'github.sesion_en_curso': 'A GitHub sign-in is already in progress.',
    'github.sesion_fallo': 'The GitHub sign-in could not be completed. Please try again.',
    'github.sesion_caducada': 'The code expired before it was authorized. Request a new one.',
    'github.sin_sesion': 'Sign in to GitHub first.',
    'github.cerrar_sesion_fallo': 'Could not sign out of GitHub.',
    'github.url_no_permitida': 'Only https://github.com addresses are opened.',
    'github.hilo_invalido': 'The GitHub notification is not valid.',
    'github.marcar_fallo': 'Could not mark it as read on GitHub.',
    'github.nombre_invalido':
      'The repository name can only contain letters, numbers, “.”, “-” and “_”.',
    'github.ya_tiene_remoto': 'The project already has a remote repository: no need to publish it.',
    'github.dentro_de_otro_repo':
      'The folder is inside another git repository: publish it from the top folder.',
    'github.remoto_no_vacio':
      'The repository {nombre} already exists and is not empty: nothing was uploaded. Choose another name.',
    'github.publicar_bloqueado':
      '{cantidad} sensitive files or values were found: nothing was uploaded.',
    'github.demasiados_archivos':
      'There are more than {maximo} files: check the .gitignore (are node_modules or vendor missing?).',
    'github.sin_archivos': 'Choose at least one file to upload.',
    'github.archivo_no_permitido':
      'One of the chosen files can no longer be uploaded: review again.',
    'github.sin_identidad':
      'Git does not know who signs the commits: set your name and email in git (user.name and user.email).',
    'github.confirmar_publico':
      'Confirm that anyone will be able to see the code before publishing it publicly.',
    'github.publicar_fallo':
      'Could not publish to GitHub. Check your connection and try again; nothing was forced.',
    'github.publicar_en_curso': 'A publication is already in progress.',
  },
  tipoAviso: 'GitHub activity (PRs, comments, issues and reviews)',
  ui: {
    conexion: {
      iniciarSesion: 'Sign in to GitHub',
      cerrarSesion: 'Sign out',
      conectadoComo: (usuario: string) => `Signed in as @${usuario}`,
      preparando: 'Preparing the sign-in…',
      codigoTitulo: 'Enter this code on GitHub',
      copiarYAbrir: 'Copy code and open GitHub',
      codigoCopiado: 'Code copied. Paste it on the GitHub page.',
      codigoAyuda:
        'github.com/login/device will open. Sign in however you like (password, Google, passkey or two-factor authentication) and paste the code. This window will update by itself.',
      vence: (hora: string) => `The code expires at ${hora}.`,
      esperando: 'Waiting for you to authorize on GitHub…',
      permisos: (lista: string) =>
        `Permissions requested by GitHub CLI: ${lista}. The token stays in the system credential store; WolfCore Dev never sees it.`,
      cancelado: 'Sign-in cancelled.',
      conectado: (usuario: string) => `Done: signed in as @${usuario}.`,
      cerrarTitulo: 'Sign out of GitHub?',
      cerrarTexto:
        'GitHub CLI will forget your session on this computer. You can sign in again at any time.',
      sesionCerrada: 'Signed out of GitHub.',
      alternativaToken:
        'If you prefer not to use GitHub CLI, you can save a token (it is stored encrypted).',
    },
    repositorio: {
      boton: 'View repository',
      titulo: (nombre: string) => `Repository of ${nombre}`,
      pestanaGrafo: 'Branches and history',
      pestanaCambios: 'Changes',
      actualizar: 'Refresh',
      cargando: 'Reading the repository…',
      sinCommits: 'There are no commits in this repository yet.',
      truncado: (n: number) => `Showing the last ${n} commits.`,
      diagrama: 'Branch diagram',
      leyenda: {
        head: 'HEAD (where you are)',
        local: 'Local branch',
        remota: 'Remote branch',
        etiqueta: 'Tag',
        fusion: 'Merge',
      },
      ramasTitulo: 'Local branches',
      sigueA: (upstream: string) => `tracks ${upstream}`,
      sinUpstream: 'no remote branch',
      porSubir: (n: number) => plural(n, 'commit to push', 'commits to push'),
      porTraer: (n: number) => plural(n, 'commit to pull', 'commits to pull'),
      desaparecida: 'the remote branch no longer exists',
      actual: 'current',
      ramasRemotasTitulo: 'Branches only on the remote',
      soloRemota: 'only on the remote',
      commitDe: (autor: string, fecha: string) => `${autor} · ${fecha}`,
      sinCambios: 'No changes: everything is committed.',
      zonas: {
        conflicto: 'In conflict',
        preparado: 'Staged for commit',
        sinPreparar: 'Not staged',
        sinSeguir: 'Untracked (new)',
      },
      estados: {
        A: 'added',
        M: 'modified',
        D: 'deleted',
        R: 'renamed',
        C: 'copied',
        T: 'type changed',
        '?': 'new',
        U: 'in conflict',
      },
      cambiosTruncados: (n: number) => `Showing the first ${n} files.`,
      elegirArchivo: 'Choose a file to see its changes.',
      binario: 'Binary file: it cannot be shown.',
      sensible: 'File with credentials: its content is not shown for security.',
      diffTruncado: 'The change is very long: only the beginning is shown.',
      renombradoDesde: (origen: string) => `before: ${origen}`,
    },
    actualizar: {
      titulo: 'Update from the repository',
      comprobando: 'Checking the remote repository…',
      alDia: (upstream: string) => `Already up to date: there are no new changes on ${upstream}.`,
      avance: (n: number, upstream: string) =>
        `There ${n === 1 ? 'is' : 'are'} ${plural(n, 'new commit', 'new commits')} on ${upstream}. They will be pulled with a fast-forward, without touching your files.`,
      yMas: (n: number) => `and ${n} more`,
      divergida: (adelante: number, atras: number) =>
        `Your branch and the remote one have different commits (${adelante} yours and ${atras} remote). It cannot move forward without merging: resolve it with git. Nothing was touched.`,
      cambiosLocales: (n: number) =>
        `You have ${plural(n, 'file', 'files')} with uncommitted changes. Commit or discard them before pulling changes. Nothing was touched.`,
      sinUpstream:
        'This branch does not track any remote branch: there is nowhere to pull changes from.',
      sinRama: 'The repository is on a detached commit (no branch): there is nothing to pull.',
      traer: (n: number) => `Pull ${plural(n, 'commit', 'commits')}`,
      nota: 'Nothing is ever forced: it only moves forward if there are no conflicts.',
    },
    publicar: {
      sugerencia: 'This project is not on GitHub yet.',
      boton: 'Publish to GitHub',
      titulo: 'Publish to GitHub',
      intro:
        'Create a GitHub repository with this project. Before anything is uploaded, it is checked for passwords, keys and other sensitive data.',
      conectarPrimero: 'To publish, first connect your GitHub account.',
      nombre: 'Repository name',
      nombreAyuda: 'Letters, numbers, “.”, “-” and “_”.',
      visibilidad: 'Visibility',
      privado: 'Private (recommended)',
      privadoAyuda: 'Only you and the people you invite will be able to see it.',
      publico: 'Public',
      publicoAyuda: 'Anyone on the internet will be able to see the code.',
      publicoTitulo: 'Publish the code publicly?',
      publicoTexto:
        'Anyone on the internet will be able to see, download and copy all the code you upload. Check that there is no private data. Are you sure you want it public?',
      publicoSi: 'Yes, make it public',
      publicoNo: 'Keep it private',
      revisando: 'Checking the project…',
      revisar: 'Check again',
      archivosTitulo: 'Files that will be uploaded',
      elegidos: (n: number, total: number) => `${n} of ${total} selected`,
      elegirTodo: 'Select all',
      quitarTodo: 'Clear all',
      conHistorial:
        'The project already has history: its commits will be uploaded as they are. To remove a file from the history, do it with git before publishing.',
      hallazgosTitulo: 'Sensitive data was found: it cannot be published',
      hallazgosTexto: 'Uncheck these files (or delete them from the project) and check again:',
      hallazgosHistorial:
        'These files were in the git history: even if they are gone, they would be uploaded. Clean them from the history before publishing.',
      omitidosTitulo: 'Left unchecked for safety',
      omitidosTexto:
        'These files seem to contain sensitive data and will not be uploaded. Review their content before checking them.',
      motivos: {
        archivo_sensible: 'file with credentials or keys',
        clave_privada: 'private key',
        token: 'possible token or key',
        volcado_sql: 'database dump',
        respaldo: 'backup',
        historial: 'was in the git history',
      },
      detectores: {
        privada: 'private key',
        github: 'GitHub token',
        aws: 'AWS key',
        slack: 'Slack token',
        stripe: 'Stripe key',
        anthropic: 'Anthropic key',
        openai: 'OpenAI key',
        google: 'Google key',
        gitlab: 'GitLab token',
        npm: 'npm token',
        huggingface: 'Hugging Face token',
        telegram: 'Telegram token',
        asignacion: 'secret value',
        url: 'user and password in an address',
      } as Record<string, string>,
      linea: (n: number) => `line ${n}`,
      gitignoreTitulo: 'Proposed .gitignore',
      gitignoreAyuda:
        'The project has no .gitignore. This is the proposed one and you can edit it. Secrets, keys, dependencies (node_modules, vendor) and backups are always excluded.',
      bloqueos: {
        tiene_remoto: 'This project already has a remote repository.',
        dentro_de_otro_repo:
          'The folder is inside another git repository: publish it from the top folder.',
        cambios_locales: 'There are uncommitted changes: commit before publishing.',
        demasiados: (maximo: number) =>
          `There are more than ${maximo} files: check the .gitignore (are node_modules or vendor missing?).`,
      },
      siguiente: 'Next',
      volver: 'Back',
      confirmarTitulo: 'Confirm the publication',
      resumenRepo: (nombre: string, visibilidad: string) =>
        `Repository: ${nombre} (${visibilidad})`,
      resumenArchivos: (n: number) => `${plural(n, 'file', 'files')} will be uploaded:`,
      resumenPush: (rama: string) =>
        `A normal push of the ${rama} branch will be made. Nothing is ever forced.`,
      visibilidades: { privado: 'private', publico: 'public' },
      publicarAhora: 'Publish now',
      pasos: {
        revisar: 'Checking the files…',
        preparar: 'Preparing the first commit…',
        crear: 'Creating the repository on GitHub…',
        subir: 'Uploading the files…',
      },
      hecho: 'Published to GitHub',
      hechoTexto: (url: string) => `The project is now at ${url}.`,
      abrir: 'Open on GitHub',
    },
    avisos: {
      titulo: 'GitHub alerts',
      texto:
        'Shows news about your pull requests, comments, issues and reviews in the Alert center. Read-only: it checks GitHub every few minutes with your GitHub CLI session. Off by default.',
      activar: 'Receive GitHub alerts',
      ultima: (hora: string) => `Last check: ${hora}.`,
      cada: (n: number) => `Checked every ${plural(n, 'minute', 'minutes')}.`,
      sinSesion: 'Sign in to GitHub (Projects › Add project › GitHub) to receive alerts.',
      fallo: 'Could not check GitHub; it will try again later.',
      abrir: 'Open on GitHub',
      marcarLeido: 'Mark as read on GitHub',
      marcado: 'Marked as read on GitHub.',
    },
  },
};
