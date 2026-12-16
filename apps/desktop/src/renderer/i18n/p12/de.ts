/** Textos del pulido de la 0.3.0 (de); la forma de referencia es `p12/es.ts`. */
import type { p12Es } from './es';

export const p12De: typeof p12Es = {
  codigos: {
    'bd.env_no_confiado':
      'Damit WolfCore Dev die .env ändern kann, verwenden Sie zuerst „Diesem Projekt vertrauen“ auf der Projektkarte. Oder ändern Sie den Port von Hand.',
    'tuneles.sitio_no_confiable':
      '{dominio} ist noch nicht vertrauenswürdig: Verwenden Sie „Diesem Projekt vertrauen“ auf der Projektkarte, bevor Sie es veröffentlichen.',
    'proyectos.no_confiado':
      'Verwenden Sie „Diesem Projekt vertrauen“ auf der Projektkarte, um das Rezept auszuführen.',
    'reverb.no_confiado':
      'Verwenden Sie „Diesem Projekt vertrauen“ auf der Projektkarte, um Reverb einzuschalten.',
    'tareas.sitio_no_confiado':
      'Verwenden Sie „Diesem Projekt vertrauen“ auf der Projektkarte, um seine Aufgaben auszuführen.',
    'tareas.receta_cambio':
      'Das Rezept des Projekts hat sich geändert, seit Sie ihm vertraut haben: Prüfen Sie es und verwenden Sie erneut „Diesem Projekt vertrauen“.',
    'git.config_no_confiable':
      'Das Repository bringt eine eigene Konfiguration mit ({clave}), die Programme auf diesem Computer ausführen kann. Wenn Sie ihm vertrauen, verwenden Sie „Diesem Projekt vertrauen“ auf der Projektkarte.',
  },
  confianza: {
    tareaNoConfiado:
      'Das Projekt ist nicht als vertrauenswürdig markiert: Verwenden Sie „Diesem Projekt vertrauen“, damit die Aufgabe läuft.',
    tunel:
      'Dieses Projekt ist nicht vertrauenswürdig: Verwenden Sie „Diesem Projekt vertrauen“ auf seiner Karte, um es veröffentlichen zu können.',
    pruebas:
      'Dieses Projekt ist nicht vertrauenswürdig: Seine Tests laufen erst, wenn Sie ihm vertrauen.',
    casilla: 'Diesem Projekt vertrauen: Installationsschritte ausführen',
    asistente:
      'Prüfen Sie das Rezept und aktivieren Sie „Diesem Projekt vertrauen“ im Assistenten, um es ausführen zu können.',
    importados:
      'Keine importierte Website führt Rezepte aus, bis Sie „Diesem Projekt vertrauen“ auf ihrer Karte verwenden.',
  },
  wsl: {
    intro:
      'Installieren Sie Oh My Zsh oder Oh My Bash in einer WSL-Distribution und wählen Sie das Design. Es wird nur ein markierter Block in Ihre .zshrc oder .bashrc geschrieben, mit Vorschau und datierter Sicherung. Wenn es Ihnen nicht gefällt, stellt „Zum vorherigen Aussehen zurück“ den alten Zustand wieder her.',
    volver: 'Zum vorherigen Aussehen zurück',
    volverTema: 'Das Design „{tema}“ kommt zurück: das, das Sie vor der letzten Änderung hatten.',
    volverSinTema:
      'Das von WolfCore Dev gesetzte Design wird entfernt und das Terminal sieht wieder aus wie zuvor.',
    volverConserva:
      'Es ändert sich nur der markierte Block von WolfCore Dev: Was Sie danach in die Datei geschrieben haben, bleibt erhalten.',
    volverHecho: 'Fertig: Das Terminal hat wieder das vorherige Aussehen.',
    volverPista:
      'Wenn Ihnen die Änderung nicht gefällt, verwenden Sie „Zum vorherigen Aussehen zurück“.',
  },
  telnet: {
    ecoLocal:
      'Dieser Server sendet nicht zurück, was Sie tippen, deshalb zeigt WolfCore Dev es auf dem Bildschirm an. Achtung: Wenn er nach einem Passwort fragt, ist auch dieses beim Tippen sichtbar.',
  },
};
