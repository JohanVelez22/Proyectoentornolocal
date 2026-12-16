import type { TextosP11b } from './es';

/** P11b (fr). Misma forma que `es.ts`. */
export const p11bFr: TextosP11b = {
  servicios: {
    titulo: 'Services',
    ayuda: 'Programmes qui restent en marche : serveur web, PHP, bases de données et courrier.',
    enMarcha: (n: number, total: number) => `En marche : ${n} sur ${total}`,
    conError: (n: number) => `Avec des problèmes : ${n}`,
    conErrorAyuda:
      'Chaque carte en difficulté indique ce qui se passe et propose le bouton pour corriger ou réessayer.',
  },
  lenguajes: {
    titulo: 'Langages et outils',
    ayuda:
      'Ils ne se démarrent ni ne s’arrêtent : ils sont prêts dès l’installation et vos projets les utilisent seuls.',
    contador: (n: number) => `Installés : ${n}`,
    vacioTitulo: 'Aucun langage installé pour l’instant',
    vacioTexto:
      'Si votre projet utilise Node.js, Python, Go ou un autre langage, installez-le depuis « Non installés ».',
    listo: 'Prêt à l’emploi',
    versionActiva: 'Version active',
    versionActivaAyuda: 'Celle qu’utilisent les nouveaux projets.',
    instaladas: (n: number) => `Versions installées : ${n}`,
    cambiar: 'Changer de version',
    errorCarga: 'Impossible de lire quels langages et outils sont installés.',
    enSistema: 'Installé sur le système',
    versionSistema: 'Version du système',
    versionDesconocida: 'version inconnue',
    ruta: 'Chemin',
    instalarGestionada: 'Installer une version gérée',
    notaSistema:
      'WolfCore Dev le détecte, mais ne l’installe ni ne le modifie. Une version gérée cohabite avec celle du système.',
  },
  sinInstalar: {
    titulo: 'Non installés',
    ayuda:
      'Ce que vous pouvez ajouter quand vous en avez besoin. « Installer » vous amène au choix de la version.',
    contador: (n: number) => `Disponibles : ${n}`,
    lenguajes: 'Langages et outils',
    instalando: (porcentaje: number) => `Installation… ${porcentaje} %`,
    fallo: 'L’installation ne s’est pas terminée.',
    dialogo: (nombre: string) => `Installer ${nombre}`,
    paraQue: {
      node: 'Exécute les projets JavaScript : Vite, React, Vue, Next et leurs outils.',
      python: 'Exécute les projets Python, comme Django, Flask ou FastAPI.',
      java: 'Exécute les projets Java, comme Spring Boot. Maven et Gradle en ont besoin.',
      dotnet: 'Exécute et compile les projets .NET, comme ASP.NET Core.',
      go: 'Compile et exécute les projets écrits en Go.',
      rust: 'Compile les projets Rust avec cargo et rustup.',
      bun: 'Alternative rapide à Node.js pour exécuter et installer des paquets JavaScript.',
      deno: 'Exécute JavaScript et TypeScript sans configuration préalable.',
      zig: 'Compile les projets Zig ; sert aussi de compilateur C.',
      kotlin: 'Compile les projets Kotlin. Nécessite Java.',
      dart: 'Exécute et compile les projets Dart.',
      ruby: 'Exécute les projets Ruby, comme Rails ou Jekyll.',
      maven: 'Construit les projets Java qui ont un fichier pom.xml.',
      gradle: 'Construit les projets Java et Kotlin qui utilisent Gradle.',
      composer:
        'Installe les paquets PHP dont vos projets ont besoin (Laravel, Symfony…). Nécessite PHP.',
    },
  },
};
