import type { TextosP4 } from './es';

/** P4b (nl). Misma forma que `es.ts`. */
export const p4Nl: TextosP4 = {
  alarma: {
    titulo: 'Herinnering',
    mas: (n: number) => `+${n} meer`,
    silenciar: 'Dempen',
    cerrar: 'Sluiten',
    cerrarAyuda: 'Venster sluiten (de herinnering blijft openstaan in de Agenda)',
    nuevaHora: 'Nieuw tijdstip',
    aplazar: 'Verzetten',
    volver: 'Terug',
    hecho: 'Klaar',
    posponer: (m: number) => `${m} min uitstellen`,
    otraHora: 'Ander tijdstip',
    fallo: 'Dat is niet gelukt. Probeer het vanuit de Agenda.',
    horaInvalida: 'Kies een datum en tijd in de toekomst.',
  },
  historial: {
    titulo: 'Gespreksgeschiedenis',
    buscar: 'Zoeken in de geschiedenis',
    sinResultados: 'Geen gesprek komt overeen.',
    borrarTitulo: 'Gesprek verwijderen',
    borrarTexto: (titulo: string) =>
      `“${titulo}” verwijderen? Dit kan niet ongedaan worden gemaakt.`,
    borrar: 'Verwijderen',
    cancelar: 'Annuleren',
  },
  temas: {
    marcar: 'Als favoriet markeren',
    quitar: 'Uit favorieten verwijderen',
    lleno: 'U hebt al 6 favorieten: verwijder er een om een andere te markeren',
  },
  recordatorio: {
    previoTitulo: 'Herinnering komt eraan',
    falta: (min: number): string =>
      min >= 1440 ? 'Nog 1 dag' : min >= 60 ? 'Nog 1 uur' : 'Nog 10 minuten',
    motivo: 'Reden',
    motivoMarcador: 'Waar het voor is (optioneel)',
    avisosPrevios: 'Vooraf melden',
    antes: (min: number): string =>
      min >= 1440 ? '1 dag vooraf' : min >= 60 ? '1 uur vooraf' : '10 minuten vooraf',
    tono: 'Toon',
    probarTono: 'Testen',
  },
  avisos: {
    verEnGit: 'Bekijken in Git',
    verActualizacion: 'Update bekijken',
  },
  telegram: {
    accionAgenda: 'Agenda-herinneringen aanmaken, wijzigen en verwijderen',
  },
  ajustes: {
    titulo: 'Geschiedenis, repository’s en e-mail',
    descripcion:
      'Wat er van uw gesprekken wordt bewaard, of externe wijzigingen in uw repository’s worden gevolgd en of belangrijke meldingen ook per e-mail komen.',
    historialTitulo: 'Gespreksgeschiedenis',
    historial: 'Geschiedenis van Chat en Zen-Pas bewaren',
    historialAyuda:
      'Wordt op deze computer bewaard, zonder sleutels of bijlagen. Uitgeschakeld worden nieuwe gesprekken vergeten bij het sluiten van de app; al bewaarde gesprekken blijven tot u ze verwijdert.',
    remotosTitulo: 'Externe wijzigingen in repository’s',
    remotos: 'Melden bij nieuwe commits op de remote',
    remotosAyuda:
      'Controleert (git fetch) de projecten die een repository met een remote zijn, met de inloggegevens die Git al op deze computer heeft. Uw bestanden worden niet gewijzigd.',
    cada: 'Controleren elke',
    comprobar: 'Nu controleren',
    nunca: 'Nog niet gecontroleerd.',
    ultima: (fecha: string) => `Laatste controle: ${fecha}.`,
    conCambios: (n: number) => `Projecten met nieuwe commits: ${n}.`,
    sinCambios: 'Geen nieuwe commits.',
    correoTitulo: 'Meldingen per e-mail',
    correoAyuda:
      'Optioneel. Stuurt de nieuwe versie van WolfCore Dev, externe wijzigingen en herinneringen per e-mail, via een SMTP-provider uit het scherm Mail. Het wachtwoord blijft versleuteld bij die provider.',
    correo: 'Meldingen per e-mail versturen',
    pausado:
      'Gepauzeerd na meerdere fouten achter elkaar. Controleer de provider en verstuur een test.',
    sinProveedores: 'Er zijn nog geen SMTP-providers. Voeg er een toe in het scherm Mail.',
    abrirCorreo: 'Mail openen',
    proveedor: 'SMTP-provider',
    faltaProveedor: 'Kies een provider',
    sinClave:
      'De gekozen provider heeft geen opgeslagen wachtwoord. Sla het op in het scherm Mail.',
    faltaPara: 'Typ en bewaar het adres dat de meldingen ontvangt.',
    para: 'Versturen naar',
    paraMarcador: 'u@voorbeeld.nl',
    paraInvalido: 'Typ een geldig e-mailadres.',
    sinCambiosPara: 'Er zijn geen wijzigingen om op te slaan.',
    guardar: 'Opslaan',
    guardado: 'Adres opgeslagen.',
    categorias: {
      alarmas: 'Herinneringen en wekkers',
      version: 'Nieuwe versie van WolfCore Dev',
      repos: 'Externe wijzigingen in repository’s',
    },
    probar: 'Test versturen',
    probarTitulo: 'Een testmail versturen',
    probarTexto: (para: string) =>
      `Er wordt een testmail naar ${para} verstuurd met de gekozen provider.`,
    probarEnviar: 'Versturen',
    probarOk: (para: string) => `Testmail verstuurd naar ${para}.`,
    probarFallo: 'De test kon niet worden verstuurd',
    errorGuardar: 'Opslaan is niet gelukt',
  },
};
