import type { TextosP7 } from './es';

/** P7 (fr). Misma forma que `es.ts`. */
export const p7Fr: TextosP7 = {
  codigos: {
    'herramientas.juego_solucion_bloqueada':
      'La solution s’affiche après {intentos} tentatives. Vous pouvez d’abord demander un indice.',
    'herramientas.juego_sin_confirmar':
      'Confirmez avant de supprimer la progression : c’est irréversible.',
  },
  ui: {
    modos: {
      editor: 'Éditeur libre',
      guiados: 'Défis guidés',
      repaso: 'Révision rapide',
    },
    editor: {
      sqlAyuda:
        'Le SQL s’exécute sur une base SQLite temporaire en mémoire, jamais sur vos bases réelles. Si vous avez besoin de tables, créez-les dans « Entrée standard ».',
      goAyuda: 'Go est compilé avant d’être exécuté : la première fois peut prendre plus de temps.',
      compilacion: 'Le programme n’a pas compilé. Voici ce qu’a dit le compilateur :',
      instalar: 'Installer',
      faltaSql: 'Le SQL utilise le SQLite fourni avec Python. Installez Python pour l’utiliser.',
      faltaBash:
        'Bash ne s’installe pas depuis WolfCore Dev : il est fourni avec Git pour Windows (git-scm.com). Installez-le puis rouvrez cet outil.',
    },
    intro:
      'Écrivez un programme qui lit l’entrée et écrit la réponse. Il s’exécute sur cet ordinateur avec chaque test du défi et sa sortie est comparée à la sortie attendue.',
    marcador: {
      aria: 'Votre progression',
      puntos: 'Points',
      racha: 'Série de jours',
      mejor: 'Record : {n}',
      retos: 'Défis réussis',
      de: '{a} sur {b}',
      insignias: 'Badges',
      faltan: 'Encore {n} points pour {rango}',
      rangoMaximo: 'Rang maximal atteint',
    },
    rangos: ['Apprenti', 'Pratiquant', 'Compétent', 'Avancé', 'Maître'],
    sonido: 'Son à la réussite d’un défi',
    reiniciar: {
      boton: 'Supprimer la progression',
      titulo: 'Supprimer toute la progression ?',
      texto:
        'Les points, les séries, les badges et les défis réussis sont supprimés. C’est irréversible.',
      confirmar: 'Supprimer la progression',
      cancelar: 'Annuler',
      hecho: 'Progression supprimée.',
      motivo: 'Il n’y a pas encore de progression à supprimer.',
    },
    mapa: {
      lenguajes: 'Langage',
      aria: 'Défis de {lenguaje}',
      niveles: {
        n1: 'Débutant',
        n2: 'Intermédiaire',
        n3: 'Avancé',
      },
      estados: {
        superado: 'Réussi',
        abierto: 'Disponible',
        bloqueado: 'Verrouillé',
      },
      nodo: 'Défi {n} : {titulo}. {estado}',
      sinInstalar: 'Non installé',
    },
    reto: {
      cabecera: 'Défi {n} · {nivel}',
      puntos: '{n} points',
      enIngles:
        'Cet énoncé n’est pas encore traduit dans votre langue : il est affiché en anglais.',
      ejemplos: 'Exemples',
      datos: 'Données d’exemple',
      entrada: 'Entrée',
      esperado: 'Sortie attendue',
      obtenido: 'Votre sortie',
      sinSalida: '(rien)',
      editorAria: 'Code du défi',
      comprobar: 'Vérifier',
      comprobando: 'Vérification…',
      detener: 'Arrêter',
      restablecer: 'Réinitialiser le code',
      pista: 'Demander un indice ({n} sur {total})',
      sinPistas: 'Vous avez vu tous les indices de ce défi.',
      pistaTitulo: 'Indice {n}',
      pistaCoste: 'Chaque indice retire 20 % des points du défi.',
      verSolucion: 'Voir la solution',
      solucion: 'Solution',
      solucionMotivo: 'Disponible après {n} tentatives.',
      solucionCoste:
        'Si vous consultez la solution avant de réussir, le défi ne rapportera que 10 % de ses points.',
      usarSolucion: 'Copier dans l’éditeur',
      vacio: 'Écrivez votre code avant de vérifier.',
      instaleMotivo: 'Installez {lenguaje} pour vérifier ce défi.',
      atajo: 'Ctrl+Entrée vérifie',
      siguiente: 'Défi suivant',
      bloqueado: 'Réussissez l’un des défis précédents pour ouvrir celui-ci.',
    },
    resultado: {
      resumen: '{a} tests réussis sur {b}',
      superado: 'Défi réussi',
      ganados: '+{n} points',
      yaSuperado: 'Vous aviez déjà réussi ce défi : il ne rapporte pas de points à nouveau.',
      compilacion: 'Le programme n’a pas compilé',
      detenido: 'Vérification arrêtée. Elle ne compte pas comme une tentative.',
      prueba: 'Test {n}',
      oculta: 'masqué',
      estados: {
        pasa: 'Correct',
        falla: 'Sortie différente',
        error: 'Terminé avec une erreur',
        plazo: 'Temps dépassé',
        detenido: 'Arrêté',
        sin_ejecutar: 'Non exécuté',
      },
      error: 'Erreur',
      ocultaAyuda:
        'Les tests masqués n’affichent pas leurs données : revoyez les cas limites de l’énoncé.',
      nuevaInsignia: 'Nouveau badge : {nombre}',
      subeRango: 'Nouveau rang : {nombre}',
    },
    insignias: {
      titulo: 'Badges',
      obtenida: 'Obtenu',
      pendiente: 'À obtenir',
      lista: {
        primerReto: {
          nombre: 'Premier pas',
          como: 'Réussissez votre premier défi.',
        },
        sinPistas: {
          nombre: 'Sans aide',
          como: 'Réussissez 5 défis sans demander d’indice.',
        },
        alPrimero: {
          nombre: 'Du premier coup',
          como: 'Réussissez 3 défis à la première tentative.',
        },
        dificil: {
          nombre: 'Grand défi',
          como: 'Réussissez un défi de niveau avancé sans consulter la solution.',
        },
        poliglota: {
          nombre: 'Polyglotte',
          como: 'Réussissez des défis dans 3 langages différents.',
        },
        lenguajeCompleto: {
          nombre: 'Carte complète',
          como: 'Réussissez tous les défis d’un langage.',
        },
        racha3: {
          nombre: 'Constance',
          como: 'Réussissez des défis 3 jours de suite.',
        },
        racha7: {
          nombre: 'Semaine complète',
          como: 'Réussissez des défis 7 jours de suite.',
        },
        puntos100: {
          nombre: '100 points',
          como: 'Atteignez 100 points.',
        },
        puntos300: {
          nombre: '300 points',
          como: 'Atteignez 300 points.',
        },
      },
    },
    cargando: 'Chargement des défis…',
  },
};
