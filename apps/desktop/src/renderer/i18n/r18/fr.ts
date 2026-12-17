import type { TextosR18 } from './es';

export const r18Fr: TextosR18 = {
  sinInstalar: {
    ayuda:
      'Ce que vous pouvez ajouter quand vous en avez besoin. « Installer la dernière » la télécharge ici même et affiche l’avancement ; « Choisir la version » vous amène à la liste complète.',
    ultima: 'Installer la dernière',
    elegir: 'Choisir la version',
    buscando: 'Recherche de la dernière version…',
    hecha: (v: string): string => `Version ${v} installée.`,
    sinHuella:
      'Aucune version récente n’a d’empreinte sûre : choisissez vous-même la version dans la liste.',
  },
  remoto: {
    texto:
      'Recevez des avis et pilotez WolfCore Dev depuis votre téléphone. Vous voyez ici d’un coup d’œil si chaque canal est connecté ; leur configuration se trouve dans l’écran Contrôle à distance.',
    telegram: 'Avis et commandes depuis votre conversation. Gratuit.',
    whatsapp: 'Avis uniquement, avec le compte Meta de votre entreprise.',
    waActivo: 'Envoi des avis actif',
    waApagado: 'Configuré, avis désactivés',
    waSinConfigurar: 'Non configuré',
    abrirWhatsapp: 'Ouvrir WhatsApp',
  },
  edicion: {
    comparar: 'Choisissez une édition pour comparer ce que chacune inclut.',
    incluyeHome: 'Ce qu’inclut Windows Home',
    teniaHome: 'Ce que vous aviez avant, avec Windows Home',
    si: 'Inclus',
    parte: 'En partie',
    no: 'Non inclus',
    home: {
      bitlocker:
        'Uniquement le chiffrement de base de l’appareil, et pas sur tous les ordinateurs.',
      hyperv: 'Pas de machines virtuelles intégrées à Windows.',
      sandbox: 'Pas de Windows jetable pour les essais.',
      remoto:
        'Vous pouvez vous connecter à d’autres ordinateurs, mais personne ne peut se connecter à celui-ci.',
    },
  },
  temas: {
    ultimo: 'Il doit rester au moins un favori',
    ayuda:
      'Marquez d’une étoile jusqu’à 5 thèmes : ils apparaissent dans le bouton de thème, avec « Suivre le système ».',
    conteo: (n: number, max: number): string => `Favoris : ${n} sur ${max}`,
  },
  aislado: {
    nombre: 'Machines virtuelles',
    descripcion:
      'Programmes pour faire des essais dans un système à part, sans risque pour le vôtre.',
    intro:
      'Windows Sandbox n’existe que sous Windows. Sur cet ordinateur, vous pouvez faire de même avec une machine virtuelle : un système à part où essayer des programmes, à supprimer ensuite.',
    recomendado: 'Recommandé',
    web: 'Site officiel',
    comando: 'Pour l’installer, collez cette commande dans le terminal :',
    programas: {
      cajas:
        'L’option la plus simple sous Linux : elle télécharge le système et crée la machine pour vous.',
      virtManager: 'Gestionnaire graphique de QEMU et KVM, avec plus de contrôle sur la machine.',
      virtualbox: 'Gratuit ; fonctionne de la même façon sous Linux, macOS et Windows.',
      utm: 'Gratuit et simple ; utilise QEMU et la virtualisation d’Apple.',
      parallels: 'Payant ; très bien intégré à macOS.',
      vmware: 'Gratuit ; demande un compte Broadcom pour le télécharger.',
    },
  },
};
