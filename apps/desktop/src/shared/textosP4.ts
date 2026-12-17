import type { IdiomaUi, TextosAgendaTelegram } from '@pel/core';

/**
 * P4b: textos del proceso principal para la Agenda por Telegram, los avisos previos de un
 * recordatorio y los avisos por correo, en los 16 idiomas completos de la interfaz. Los demás
 * idiomas (parciales) salen en inglés. En español, de usted.
 */
export interface TextosP4Main {
  agenda: TextosAgendaTelegram;
  /** Notificación de un aviso previo: título y cuánto falta. */
  previoTitulo: string;
  previoDia: string;
  previoHora: string;
  previoMinutos: string;
  /** Correo de «Enviar prueba». */
  correoPruebaAsunto: string;
  correoPruebaTexto: string;
  /** `{titulo}`. */
  correoAlarmaAsunto: string;
  /** Última línea de cada correo. */
  correoPie: string;
}

type IdiomaP4 =
  | 'es'
  | 'en'
  | 'fr'
  | 'pt'
  | 'de'
  | 'it'
  | 'ru'
  | 'zh'
  | 'ja'
  | 'ko'
  | 'hi'
  | 'tr'
  | 'id'
  | 'pl'
  | 'nl'
  | 'uk';

const ORDENES =
  '/recordar {f} {t} | {m}\n/editar_recordatorio {c} {f} {t} | {m}\n/borrar_recordatorio {c}';

/** Las órdenes con sus argumentos traducidos (`título`, `motivo`, `código` y el formato de fecha). */
const ordenes = (t: string, m: string, c: string, f = 'YYYY-MM-DD HH:MM'): string =>
  ORDENES.split('{t}').join(t).split('{m}').join(m).split('{c}').join(c).split('{f}').join(f);

const TEXTOS: Record<IdiomaP4, TextosP4Main> = {
  es: {
    agenda: {
      ayuda: `Agenda:\n/agenda: sus próximos recordatorios, con su código\n\nAcciones de la Agenda (piden su PIN y se activan en la app):\n${ordenes('título', 'motivo', 'código', 'AAAA-MM-DD HH:MM')}\n\nTambién:\n/nota texto: guarda una nota\n/alarma HH:MM nombre: suena la próxima vez que sea esa hora`,
      agendaTitulo: 'Próximos recordatorios:',
      agendaVacia: 'No tiene recordatorios próximos.',
      formatoRecordar:
        'Escríbalo así:\n/recordar AAAA-MM-DD HH:MM título | motivo\nEl motivo es opcional. Ejemplo:\n/recordar 2026-12-24 09:30 Llamar al cliente | Revisar el presupuesto',
      formatoEditar:
        'Escríbalo así:\n/editar_recordatorio código AAAA-MM-DD HH:MM título | motivo\nEl código sale en /agenda. Sin título se conserva el que tenía.',
      formatoBorrar: 'Escríbalo así:\n/borrar_recordatorio código\nEl código sale en /agenda.',
      fechaPasada: 'Esa fecha ya pasó. Indique una fecha y hora futuras.',
      noExiste: 'No hay un recordatorio con el código {codigo}. Mire los códigos con /agenda.',
      confirmarCrear: '¿Crear el recordatorio «{titulo}» para el {fecha}?',
      confirmarEditar: '¿Cambiar el recordatorio «{titulo}» al {fecha}?',
      confirmarBorrar: '¿Borrar el recordatorio «{titulo}» ({fecha})?',
      creado: 'Recordatorio creado. Está en Herramientas › Agenda › Recordatorios.',
      editado: 'Recordatorio cambiado.',
      borrado: 'Recordatorio borrado.',
      formatoNota: 'Escríbalo así:\n/nota el texto de la nota',
      formatoAlarma:
        'Escríbalo así:\n/alarma HH:MM nombre\nEl nombre es opcional. Ejemplo:\n/alarma 06:30 Gimnasio',
      confirmarNota: '¿Guardar la nota «{titulo}»?',
      confirmarAlarma: '¿Crear una alarma para las {hora}?',
      notaCreada: 'Nota guardada. Está en Herramientas › Agenda › Notas.',
      alarmaCreada: 'Alarma creada. Está en Herramientas › Reloj › Alarmas.',
    },
    previoTitulo: 'Recordatorio próximo',
    previoDia: 'Falta 1 día',
    previoHora: 'Falta 1 hora',
    previoMinutos: 'Faltan 10 minutos',
    correoPruebaAsunto: 'Prueba de avisos de WolfCore Dev',
    correoPruebaTexto:
      'Este es un correo de prueba. Si lo recibe, los avisos por correo de WolfCore Dev están bien configurados.',
    correoAlarmaAsunto: 'Recordatorio: {titulo}',
    correoPie: 'Enviado por WolfCore Dev desde su equipo.',
  },
  en: {
    agenda: {
      ayuda: `Agenda:\n/agenda: your upcoming reminders, with their code\n\nAgenda actions (they ask for your PIN and are turned on in the app):\n${ordenes('title', 'reason', 'code')}\n\nAlso:\n/nota text: saves a note\n/alarma HH:MM name: rings the next time it is that hour`,
      agendaTitulo: 'Upcoming reminders:',
      agendaVacia: 'You have no upcoming reminders.',
      formatoRecordar:
        'Write it like this:\n/recordar YYYY-MM-DD HH:MM title | reason\nThe reason is optional. Example:\n/recordar 2026-12-24 09:30 Call the client | Review the quote',
      formatoEditar:
        'Write it like this:\n/editar_recordatorio code YYYY-MM-DD HH:MM title | reason\nThe code is shown in /agenda. Without a title, the current one is kept.',
      formatoBorrar:
        'Write it like this:\n/borrar_recordatorio code\nThe code is shown in /agenda.',
      fechaPasada: 'That date has already passed. Give a future date and time.',
      noExiste: 'There is no reminder with the code {codigo}. See the codes with /agenda.',
      confirmarCrear: 'Create the reminder “{titulo}” for {fecha}?',
      confirmarEditar: 'Move the reminder “{titulo}” to {fecha}?',
      confirmarBorrar: 'Delete the reminder “{titulo}” ({fecha})?',
      creado: 'Reminder created. It is in Tools › Agenda › Reminders.',
      editado: 'Reminder changed.',
      borrado: 'Reminder deleted.',
      formatoNota: 'Write it like this:\n/nota the text of the note',
      formatoAlarma:
        'Write it like this:\n/alarma HH:MM name\nThe name is optional. Example:\n/alarma 06:30 Gym',
      confirmarNota: 'Save the note “{titulo}”?',
      confirmarAlarma: 'Create an alarm for {hora}?',
      notaCreada: 'Note saved. It is in Tools › Agenda › Notes.',
      alarmaCreada: 'Alarm created. It is in Tools › Clock › Alarms.',
    },
    previoTitulo: 'Upcoming reminder',
    previoDia: '1 day left',
    previoHora: '1 hour left',
    previoMinutos: '10 minutes left',
    correoPruebaAsunto: 'WolfCore Dev notification test',
    correoPruebaTexto:
      'This is a test email. If you received it, WolfCore Dev email notifications are set up correctly.',
    correoAlarmaAsunto: 'Reminder: {titulo}',
    correoPie: 'Sent by WolfCore Dev from your computer.',
  },
  fr: {
    agenda: {
      ayuda: `Agenda :\n/agenda : vos prochains rappels, avec leur code\n\nActions de l’Agenda (elles demandent votre PIN et s’activent dans l’application) :\n${ordenes('titre', 'motif', 'code', 'AAAA-MM-JJ HH:MM')}\n\nAussi :\n/nota texte : enregistre une note\n/alarma HH:MM nom : sonne la prochaine fois qu’il est cette heure`,
      agendaTitulo: 'Prochains rappels :',
      agendaVacia: 'Vous n’avez aucun rappel à venir.',
      formatoRecordar:
        'Écrivez-le ainsi :\n/recordar AAAA-MM-JJ HH:MM titre | motif\nLe motif est facultatif. Exemple :\n/recordar 2026-12-24 09:30 Appeler le client | Revoir le devis',
      formatoEditar:
        'Écrivez-le ainsi :\n/editar_recordatorio code AAAA-MM-JJ HH:MM titre | motif\nLe code figure dans /agenda. Sans titre, l’actuel est conservé.',
      formatoBorrar: 'Écrivez-le ainsi :\n/borrar_recordatorio code\nLe code figure dans /agenda.',
      fechaPasada: 'Cette date est déjà passée. Indiquez une date et une heure futures.',
      noExiste: 'Aucun rappel ne porte le code {codigo}. Consultez les codes avec /agenda.',
      confirmarCrear: 'Créer le rappel « {titulo} » pour le {fecha} ?',
      confirmarEditar: 'Déplacer le rappel « {titulo} » au {fecha} ?',
      confirmarBorrar: 'Supprimer le rappel « {titulo} » ({fecha}) ?',
      creado: 'Rappel créé. Il est dans Outils › Agenda › Rappels.',
      editado: 'Rappel modifié.',
      borrado: 'Rappel supprimé.',
      formatoNota: 'Écrivez-le ainsi :\n/nota le texte de la note',
      formatoAlarma:
        'Écrivez-le ainsi :\n/alarma HH:MM nom\nLe nom est facultatif. Exemple :\n/alarma 06:30 Sport',
      confirmarNota: 'Enregistrer la note « {titulo} » ?',
      confirmarAlarma: 'Créer une alarme à {hora} ?',
      notaCreada: 'Note enregistrée. Elle est dans Outils › Agenda › Notes.',
      alarmaCreada: 'Alarme créée. Elle est dans Outils › Horloge › Alarmes.',
    },
    previoTitulo: 'Rappel à venir',
    previoDia: 'Dans 1 jour',
    previoHora: 'Dans 1 heure',
    previoMinutos: 'Dans 10 minutes',
    correoPruebaAsunto: 'Test des notifications de WolfCore Dev',
    correoPruebaTexto:
      'Ceci est un e-mail de test. Si vous le recevez, les notifications par e-mail de WolfCore Dev sont bien configurées.',
    correoAlarmaAsunto: 'Rappel : {titulo}',
    correoPie: 'Envoyé par WolfCore Dev depuis votre ordinateur.',
  },
  pt: {
    agenda: {
      ayuda: `Agenda:\n/agenda: os seus próximos lembretes, com o código\n\nAções da Agenda (pedem o seu PIN e são ativadas no app):\n${ordenes('título', 'motivo', 'código', 'AAAA-MM-DD HH:MM')}\n\nTambém:\n/nota texto: guarda uma nota\n/alarma HH:MM nome: toca na próxima vez que for essa hora`,
      agendaTitulo: 'Próximos lembretes:',
      agendaVacia: 'Não há lembretes próximos.',
      formatoRecordar:
        'Escreva assim:\n/recordar AAAA-MM-DD HH:MM título | motivo\nO motivo é opcional. Exemplo:\n/recordar 2026-12-24 09:30 Ligar para o cliente | Rever o orçamento',
      formatoEditar:
        'Escreva assim:\n/editar_recordatorio código AAAA-MM-DD HH:MM título | motivo\nO código aparece em /agenda. Sem título, mantém-se o atual.',
      formatoBorrar: 'Escreva assim:\n/borrar_recordatorio código\nO código aparece em /agenda.',
      fechaPasada: 'Essa data já passou. Indique uma data e hora futuras.',
      noExiste: 'Não há um lembrete com o código {codigo}. Veja os códigos com /agenda.',
      confirmarCrear: 'Criar o lembrete «{titulo}» para {fecha}?',
      confirmarEditar: 'Mudar o lembrete «{titulo}» para {fecha}?',
      confirmarBorrar: 'Apagar o lembrete «{titulo}» ({fecha})?',
      creado: 'Lembrete criado. Está em Ferramentas › Agenda › Lembretes.',
      editado: 'Lembrete alterado.',
      borrado: 'Lembrete apagado.',
      formatoNota: 'Escreva assim:\n/nota o texto da nota',
      formatoAlarma:
        'Escreva assim:\n/alarma HH:MM nome\nO nome é opcional. Exemplo:\n/alarma 06:30 Academia',
      confirmarNota: 'Guardar a nota «{titulo}»?',
      confirmarAlarma: 'Criar um alarme para as {hora}?',
      notaCreada: 'Nota guardada. Está em Ferramentas › Agenda › Notas.',
      alarmaCreada: 'Alarme criado. Está em Ferramentas › Relógio › Alarmes.',
    },
    previoTitulo: 'Lembrete próximo',
    previoDia: 'Falta 1 dia',
    previoHora: 'Falta 1 hora',
    previoMinutos: 'Faltam 10 minutos',
    correoPruebaAsunto: 'Teste dos avisos do WolfCore Dev',
    correoPruebaTexto:
      'Este é um e-mail de teste. Se o recebeu, os avisos por e-mail do WolfCore Dev estão bem configurados.',
    correoAlarmaAsunto: 'Lembrete: {titulo}',
    correoPie: 'Enviado pelo WolfCore Dev a partir do seu computador.',
  },
  de: {
    agenda: {
      ayuda: `Agenda:\n/agenda: Ihre nächsten Erinnerungen mit ihrem Code\n\nAktionen der Agenda (sie fragen nach Ihrer PIN und werden in der App aktiviert):\n${ordenes('Titel', 'Grund', 'Code')}\n\nAußerdem:\n/nota Text: speichert eine Notiz\n/alarma HH:MM Name: klingelt, sobald es das nächste Mal so spät ist`,
      agendaTitulo: 'Nächste Erinnerungen:',
      agendaVacia: 'Sie haben keine anstehenden Erinnerungen.',
      formatoRecordar:
        'Schreiben Sie es so:\n/recordar JJJJ-MM-TT HH:MM Titel | Grund\nDer Grund ist optional. Beispiel:\n/recordar 2026-12-24 09:30 Kunden anrufen | Angebot prüfen',
      formatoEditar:
        'Schreiben Sie es so:\n/editar_recordatorio Code JJJJ-MM-TT HH:MM Titel | Grund\nDer Code steht in /agenda. Ohne Titel bleibt der bisherige erhalten.',
      formatoBorrar: 'Schreiben Sie es so:\n/borrar_recordatorio Code\nDer Code steht in /agenda.',
      fechaPasada:
        'Dieses Datum ist bereits vergangen. Geben Sie ein künftiges Datum mit Uhrzeit an.',
      noExiste: 'Es gibt keine Erinnerung mit dem Code {codigo}. Die Codes sehen Sie mit /agenda.',
      confirmarCrear: 'Erinnerung „{titulo}“ für {fecha} anlegen?',
      confirmarEditar: 'Erinnerung „{titulo}“ auf {fecha} verschieben?',
      confirmarBorrar: 'Erinnerung „{titulo}“ ({fecha}) löschen?',
      creado: 'Erinnerung angelegt. Sie steht unter Werkzeuge › Agenda › Erinnerungen.',
      editado: 'Erinnerung geändert.',
      borrado: 'Erinnerung gelöscht.',
      formatoNota: 'So schreiben:\n/nota Text der Notiz',
      formatoAlarma:
        'So schreiben:\n/alarma HH:MM Name\nDer Name ist optional. Beispiel:\n/alarma 06:30 Sport',
      confirmarNota: 'Notiz „{titulo}“ speichern?',
      confirmarAlarma: 'Wecker für {hora} Uhr erstellen?',
      notaCreada: 'Notiz gespeichert. Sie steht unter Werkzeuge › Agenda › Notizen.',
      alarmaCreada: 'Wecker erstellt. Er steht unter Werkzeuge › Uhr › Wecker.',
    },
    previoTitulo: 'Anstehende Erinnerung',
    previoDia: 'Noch 1 Tag',
    previoHora: 'Noch 1 Stunde',
    previoMinutos: 'Noch 10 Minuten',
    correoPruebaAsunto: 'Test der Benachrichtigungen von WolfCore Dev',
    correoPruebaTexto:
      'Dies ist eine Test-E-Mail. Wenn Sie sie erhalten, sind die E-Mail-Benachrichtigungen von WolfCore Dev richtig eingerichtet.',
    correoAlarmaAsunto: 'Erinnerung: {titulo}',
    correoPie: 'Gesendet von WolfCore Dev auf Ihrem Computer.',
  },
  it: {
    agenda: {
      ayuda: `Agenda:\n/agenda: i suoi prossimi promemoria, con il codice\n\nAzioni dell’Agenda (chiedono il suo PIN e si attivano nell’app):\n${ordenes('titolo', 'motivo', 'codice')}\n\nInoltre:\n/nota testo: salva una nota\n/alarma HH:MM nome: suona la prossima volta che è quell’ora`,
      agendaTitulo: 'Prossimi promemoria:',
      agendaVacia: 'Non ha promemoria in arrivo.',
      formatoRecordar:
        'Lo scriva così:\n/recordar AAAA-MM-GG HH:MM titolo | motivo\nIl motivo è facoltativo. Esempio:\n/recordar 2026-12-24 09:30 Chiamare il cliente | Rivedere il preventivo',
      formatoEditar:
        'Lo scriva così:\n/editar_recordatorio codice AAAA-MM-GG HH:MM titolo | motivo\nIl codice è in /agenda. Senza titolo resta quello attuale.',
      formatoBorrar: 'Lo scriva così:\n/borrar_recordatorio codice\nIl codice è in /agenda.',
      fechaPasada: 'Quella data è già passata. Indichi una data e un’ora future.',
      noExiste: 'Non c’è un promemoria con il codice {codigo}. Veda i codici con /agenda.',
      confirmarCrear: 'Creare il promemoria «{titulo}» per il {fecha}?',
      confirmarEditar: 'Spostare il promemoria «{titulo}» al {fecha}?',
      confirmarBorrar: 'Eliminare il promemoria «{titulo}» ({fecha})?',
      creado: 'Promemoria creato. È in Strumenti › Agenda › Promemoria.',
      editado: 'Promemoria modificato.',
      borrado: 'Promemoria eliminato.',
      formatoNota: 'Scriva così:\n/nota il testo della nota',
      formatoAlarma:
        'Scriva così:\n/alarma HH:MM nome\nIl nome è facoltativo. Esempio:\n/alarma 06:30 Palestra',
      confirmarNota: 'Salvare la nota «{titulo}»?',
      confirmarAlarma: 'Creare una sveglia per le {hora}?',
      notaCreada: 'Nota salvata. È in Strumenti › Agenda › Note.',
      alarmaCreada: 'Sveglia creata. È in Strumenti › Orologio › Sveglie.',
    },
    previoTitulo: 'Promemoria in arrivo',
    previoDia: 'Manca 1 giorno',
    previoHora: 'Manca 1 ora',
    previoMinutos: 'Mancano 10 minuti',
    correoPruebaAsunto: 'Prova degli avvisi di WolfCore Dev',
    correoPruebaTexto:
      'Questa è un’e-mail di prova. Se la riceve, gli avvisi via e-mail di WolfCore Dev sono configurati correttamente.',
    correoAlarmaAsunto: 'Promemoria: {titulo}',
    correoPie: 'Inviato da WolfCore Dev dal suo computer.',
  },
  ru: {
    agenda: {
      ayuda: `Ежедневник:\n/agenda: ближайшие напоминания с их кодом\n\nДействия ежедневника (запрашивают ваш PIN и включаются в приложении):\n${ordenes('название', 'причина', 'код')}\n\nТакже:\n/nota текст: сохраняет заметку\n/alarma ЧЧ:ММ название: прозвонит, когда в следующий раз наступит это время`,
      agendaTitulo: 'Ближайшие напоминания:',
      agendaVacia: 'Ближайших напоминаний нет.',
      formatoRecordar:
        'Напишите так:\n/recordar ГГГГ-ММ-ДД ЧЧ:ММ название | причина\nПричина необязательна. Пример:\n/recordar 2026-12-24 09:30 Позвонить клиенту | Проверить смету',
      formatoEditar:
        'Напишите так:\n/editar_recordatorio код ГГГГ-ММ-ДД ЧЧ:ММ название | причина\nКод показан в /agenda. Без названия остаётся прежнее.',
      formatoBorrar: 'Напишите так:\n/borrar_recordatorio код\nКод показан в /agenda.',
      fechaPasada: 'Эта дата уже прошла. Укажите будущие дату и время.',
      noExiste: 'Напоминания с кодом {codigo} нет. Коды можно посмотреть командой /agenda.',
      confirmarCrear: 'Создать напоминание «{titulo}» на {fecha}?',
      confirmarEditar: 'Перенести напоминание «{titulo}» на {fecha}?',
      confirmarBorrar: 'Удалить напоминание «{titulo}» ({fecha})?',
      creado: 'Напоминание создано. Оно в разделе Инструменты › Ежедневник › Напоминания.',
      editado: 'Напоминание изменено.',
      borrado: 'Напоминание удалено.',
      formatoNota: 'Напишите так:\n/nota текст заметки',
      formatoAlarma:
        'Напишите так:\n/alarma ЧЧ:ММ название\nНазвание необязательно. Пример:\n/alarma 06:30 Спортзал',
      confirmarNota: 'Сохранить заметку «{titulo}»?',
      confirmarAlarma: 'Создать будильник на {hora}?',
      notaCreada: 'Заметка сохранена. Она в разделе Инструменты › Ежедневник › Заметки.',
      alarmaCreada: 'Будильник создан. Он в разделе Инструменты › Часы › Будильники.',
    },
    previoTitulo: 'Скоро напоминание',
    previoDia: 'Остался 1 день',
    previoHora: 'Остался 1 час',
    previoMinutos: 'Осталось 10 минут',
    correoPruebaAsunto: 'Проверка уведомлений WolfCore Dev',
    correoPruebaTexto:
      'Это проверочное письмо. Если вы его получили, уведомления WolfCore Dev по почте настроены правильно.',
    correoAlarmaAsunto: 'Напоминание: {titulo}',
    correoPie: 'Отправлено WolfCore Dev с вашего компьютера.',
  },
  zh: {
    agenda: {
      ayuda: `日程：\n/agenda：即将到来的提醒及其代码\n\n日程操作（需要您的 PIN，并在应用中启用）：\n${ordenes('标题', '原因', '代码')}\n\n另外：\n/nota 内容：保存笔记\n/alarma HH:MM 名称：下次到该时间时响铃`,
      agendaTitulo: '即将到来的提醒：',
      agendaVacia: '没有即将到来的提醒。',
      formatoRecordar:
        '请这样写：\n/recordar 年-月-日 时:分 标题 | 原因\n原因可以不写。示例：\n/recordar 2026-12-24 09:30 给客户打电话 | 核对报价',
      formatoEditar:
        '请这样写：\n/editar_recordatorio 代码 年-月-日 时:分 标题 | 原因\n代码见 /agenda。不写标题则保留原标题。',
      formatoBorrar: '请这样写：\n/borrar_recordatorio 代码\n代码见 /agenda。',
      fechaPasada: '该日期已经过去。请填写将来的日期和时间。',
      noExiste: '没有代码为 {codigo} 的提醒。可用 /agenda 查看代码。',
      confirmarCrear: '要创建 {fecha} 的提醒“{titulo}”吗？',
      confirmarEditar: '要把提醒“{titulo}”改到 {fecha} 吗？',
      confirmarBorrar: '要删除提醒“{titulo}”（{fecha}）吗？',
      creado: '提醒已创建。 位于 工具 › 日程 › 提醒。',
      editado: '提醒已修改。',
      borrado: '提醒已删除。',
      formatoNota: '请这样写：\n/nota 笔记内容',
      formatoAlarma: '请这样写：\n/alarma HH:MM 名称\n名称可不填。例如：\n/alarma 06:30 健身',
      confirmarNota: '保存笔记“{titulo}”？',
      confirmarAlarma: '创建 {hora} 的闹钟？',
      notaCreada: '笔记已保存，位于 工具 › 日程 › 笔记。',
      alarmaCreada: '闹钟已创建，位于 工具 › 时钟 › 闹钟。',
    },
    previoTitulo: '提醒即将到来',
    previoDia: '还有 1 天',
    previoHora: '还有 1 小时',
    previoMinutos: '还有 10 分钟',
    correoPruebaAsunto: 'WolfCore Dev 通知测试',
    correoPruebaTexto: '这是一封测试邮件。如果您收到了它，说明 WolfCore Dev 的邮件通知已正确配置。',
    correoAlarmaAsunto: '提醒：{titulo}',
    correoPie: '由您电脑上的 WolfCore Dev 发送。',
  },
  ja: {
    agenda: {
      ayuda: `予定表：\n/agenda：今後のリマインダーとそのコード\n\n予定表の操作（PIN が必要で、アプリで有効にします）：\n${ordenes('タイトル', '理由', 'コード')}\n\nほかに:\n/nota 本文: メモを保存します\n/alarma HH:MM 名前: 次にその時刻になったら鳴ります`,
      agendaTitulo: '今後のリマインダー：',
      agendaVacia: '今後のリマインダーはありません。',
      formatoRecordar:
        '次のように書いてください：\n/recordar 年-月-日 時:分 タイトル | 理由\n理由は省略できます。例：\n/recordar 2026-12-24 09:30 顧客に電話 | 見積もりを確認',
      formatoEditar:
        '次のように書いてください：\n/editar_recordatorio コード 年-月-日 時:分 タイトル | 理由\nコードは /agenda で確認できます。タイトルを省くと現在のものが残ります。',
      formatoBorrar:
        '次のように書いてください：\n/borrar_recordatorio コード\nコードは /agenda で確認できます。',
      fechaPasada: 'その日時はすでに過ぎています。これからの日時を指定してください。',
      noExiste: 'コード {codigo} のリマインダーはありません。/agenda でコードを確認してください。',
      confirmarCrear: '{fecha} のリマインダー「{titulo}」を作成しますか？',
      confirmarEditar: 'リマインダー「{titulo}」を {fecha} に変更しますか？',
      confirmarBorrar: 'リマインダー「{titulo}」（{fecha}）を削除しますか？',
      creado: 'リマインダーを作成しました。 場所: ツール › スケジュール › リマインダー',
      editado: 'リマインダーを変更しました。',
      borrado: 'リマインダーを削除しました。',
      formatoNota: '次のように書いてください:\n/nota メモの本文',
      formatoAlarma:
        '次のように書いてください:\n/alarma HH:MM 名前\n名前は省略できます。例:\n/alarma 06:30 ジム',
      confirmarNota: 'メモ「{titulo}」を保存しますか？',
      confirmarAlarma: '{hora} のアラームを作成しますか？',
      notaCreada: 'メモを保存しました。場所: ツール › スケジュール › メモ',
      alarmaCreada: 'アラームを作成しました。場所: ツール › 時計 › アラーム',
    },
    previoTitulo: 'まもなくリマインダー',
    previoDia: 'あと 1 日',
    previoHora: 'あと 1 時間',
    previoMinutos: 'あと 10 分',
    correoPruebaAsunto: 'WolfCore Dev 通知のテスト',
    correoPruebaTexto:
      'これはテストメールです。届いていれば、WolfCore Dev のメール通知は正しく設定されています。',
    correoAlarmaAsunto: 'リマインダー：{titulo}',
    correoPie: 'お使いのコンピューターの WolfCore Dev から送信されました。',
  },
  ko: {
    agenda: {
      ayuda: `일정:\n/agenda: 다가오는 알림과 코드\n\n일정 작업(PIN을 묻고 앱에서 켭니다):\n${ordenes('제목', '사유', '코드')}\n\n추가 명령:\n/nota 내용: 메모를 저장합니다\n/alarma HH:MM 이름: 다음에 그 시각이 되면 울립니다`,
      agendaTitulo: '다가오는 알림:',
      agendaVacia: '다가오는 알림이 없습니다.',
      formatoRecordar:
        '이렇게 적어 주세요:\n/recordar 연-월-일 시:분 제목 | 사유\n사유는 선택 사항입니다. 예:\n/recordar 2026-12-24 09:30 고객에게 전화 | 견적 검토',
      formatoEditar:
        '이렇게 적어 주세요:\n/editar_recordatorio 코드 연-월-일 시:분 제목 | 사유\n코드는 /agenda 에 나옵니다. 제목이 없으면 기존 제목을 유지합니다.',
      formatoBorrar: '이렇게 적어 주세요:\n/borrar_recordatorio 코드\n코드는 /agenda 에 나옵니다.',
      fechaPasada: '이미 지난 날짜입니다. 앞으로의 날짜와 시간을 적어 주세요.',
      noExiste: '코드가 {codigo}인 알림이 없습니다. /agenda 로 코드를 확인하세요.',
      confirmarCrear: '{fecha}에 알림 “{titulo}”을(를) 만들까요?',
      confirmarEditar: '알림 “{titulo}”을(를) {fecha}(으)로 바꿀까요?',
      confirmarBorrar: '알림 “{titulo}”({fecha})을(를) 삭제할까요?',
      creado: '알림을 만들었습니다. 위치: 도구 › 일정 › 알림',
      editado: '알림을 변경했습니다.',
      borrado: '알림을 삭제했습니다.',
      formatoNota: '다음과 같이 쓰세요:\n/nota 메모 내용',
      formatoAlarma:
        '다음과 같이 쓰세요:\n/alarma HH:MM 이름\n이름은 생략할 수 있습니다. 예:\n/alarma 06:30 운동',
      confirmarNota: '메모 “{titulo}”을(를) 저장할까요?',
      confirmarAlarma: '{hora} 알람을 만들까요?',
      notaCreada: '메모를 저장했습니다. 위치: 도구 › 일정 › 메모',
      alarmaCreada: '알람을 만들었습니다. 위치: 도구 › 시계 › 알람',
    },
    previoTitulo: '곧 알림',
    previoDia: '1일 남음',
    previoHora: '1시간 남음',
    previoMinutos: '10분 남음',
    correoPruebaAsunto: 'WolfCore Dev 알림 테스트',
    correoPruebaTexto:
      '테스트 메일입니다. 이 메일을 받으셨다면 WolfCore Dev 메일 알림이 올바르게 설정된 것입니다.',
    correoAlarmaAsunto: '알림: {titulo}',
    correoPie: '사용자 컴퓨터의 WolfCore Dev에서 보냈습니다.',
  },
  hi: {
    agenda: {
      ayuda: `एजेंडा:\n/agenda: आपके आने वाले रिमाइंडर, उनके कोड के साथ\n\nएजेंडा की कार्रवाइयाँ (ये आपका PIN माँगती हैं और ऐप में चालू की जाती हैं):\n${ordenes('शीर्षक', 'कारण', 'कोड')}\n\nसाथ ही:\n/nota पाठ: नोट सहेजता है\n/alarma HH:MM नाम: अगली बार वह समय होने पर बजता है`,
      agendaTitulo: 'आने वाले रिमाइंडर:',
      agendaVacia: 'कोई आने वाला रिमाइंडर नहीं है।',
      formatoRecordar:
        'इसे ऐसे लिखें:\n/recordar YYYY-MM-DD HH:MM शीर्षक | कारण\nकारण वैकल्पिक है। उदाहरण:\n/recordar 2026-12-24 09:30 ग्राहक को कॉल करें | कोटेशन देखें',
      formatoEditar:
        'इसे ऐसे लिखें:\n/editar_recordatorio कोड YYYY-MM-DD HH:MM शीर्षक | कारण\nकोड /agenda में दिखता है। शीर्षक न देने पर मौजूदा शीर्षक रहता है।',
      formatoBorrar: 'इसे ऐसे लिखें:\n/borrar_recordatorio कोड\nकोड /agenda में दिखता है।',
      fechaPasada: 'वह तारीख बीत चुकी है। आगे की तारीख और समय बताएँ।',
      noExiste: 'कोड {codigo} वाला कोई रिमाइंडर नहीं है। /agenda से कोड देखें।',
      confirmarCrear: '{fecha} के लिए रिमाइंडर “{titulo}” बनाएँ?',
      confirmarEditar: 'रिमाइंडर “{titulo}” को {fecha} पर ले जाएँ?',
      confirmarBorrar: 'रिमाइंडर “{titulo}” ({fecha}) हटाएँ?',
      creado: 'रिमाइंडर बन गया। यह उपकरण › एजेंडा › रिमाइंडर में है।',
      editado: 'रिमाइंडर बदल दिया गया।',
      borrado: 'रिमाइंडर हटा दिया गया।',
      formatoNota: 'इस तरह लिखें:\n/nota नोट का पाठ',
      formatoAlarma: 'इस तरह लिखें:\n/alarma HH:MM नाम\nनाम वैकल्पिक है। उदाहरण:\n/alarma 06:30 जिम',
      confirmarNota: 'नोट “{titulo}” सहेजें?',
      confirmarAlarma: '{hora} का अलार्म बनाएँ?',
      notaCreada: 'नोट सहेजा गया। यह उपकरण › एजेंडा › नोट्स में है।',
      alarmaCreada: 'अलार्म बन गया। यह उपकरण › घड़ी › अलार्म में है।',
    },
    previoTitulo: 'रिमाइंडर आने वाला है',
    previoDia: '1 दिन बाकी',
    previoHora: '1 घंटा बाकी',
    previoMinutos: '10 मिनट बाकी',
    correoPruebaAsunto: 'WolfCore Dev सूचनाओं का परीक्षण',
    correoPruebaTexto:
      'यह एक परीक्षण ईमेल है। अगर यह आपको मिला है, तो WolfCore Dev की ईमेल सूचनाएँ सही ढंग से सेट हैं।',
    correoAlarmaAsunto: 'रिमाइंडर: {titulo}',
    correoPie: 'आपके कंप्यूटर से WolfCore Dev द्वारा भेजा गया।',
  },
  tr: {
    agenda: {
      ayuda: `Ajanda:\n/agenda: yaklaşan hatırlatıcılarınız ve kodları\n\nAjanda işlemleri (PIN’inizi ister ve uygulamadan açılır):\n${ordenes('başlık', 'neden', 'kod')}\n\nAyrıca:\n/nota metin: bir not kaydeder\n/alarma SS:DD ad: saat bir sonraki kez bu olduğunda çalar`,
      agendaTitulo: 'Yaklaşan hatırlatıcılar:',
      agendaVacia: 'Yaklaşan hatırlatıcınız yok.',
      formatoRecordar:
        'Şöyle yazın:\n/recordar YYYY-AA-GG SS:DD başlık | neden\nNeden isteğe bağlıdır. Örnek:\n/recordar 2026-12-24 09:30 Müşteriyi ara | Teklifi gözden geçir',
      formatoEditar:
        'Şöyle yazın:\n/editar_recordatorio kod YYYY-AA-GG SS:DD başlık | neden\nKod /agenda içinde görünür. Başlık yazılmazsa mevcut başlık kalır.',
      formatoBorrar: 'Şöyle yazın:\n/borrar_recordatorio kod\nKod /agenda içinde görünür.',
      fechaPasada: 'Bu tarih geçmiş. İleri bir tarih ve saat belirtin.',
      noExiste: '{codigo} kodlu bir hatırlatıcı yok. Kodları /agenda ile görebilirsiniz.',
      confirmarCrear: '{fecha} için “{titulo}” hatırlatıcısı oluşturulsun mu?',
      confirmarEditar: '“{titulo}” hatırlatıcısı {fecha} tarihine alınsın mı?',
      confirmarBorrar: '“{titulo}” hatırlatıcısı ({fecha}) silinsin mi?',
      creado: 'Hatırlatıcı oluşturuldu. Yeri: Araçlar › Ajanda › Hatırlatıcılar.',
      editado: 'Hatırlatıcı değiştirildi.',
      borrado: 'Hatırlatıcı silindi.',
      formatoNota: 'Şöyle yazın:\n/nota notun metni',
      formatoAlarma:
        'Şöyle yazın:\n/alarma SS:DD ad\nAd isteğe bağlıdır. Örnek:\n/alarma 06:30 Spor',
      confirmarNota: '“{titulo}” notu kaydedilsin mi?',
      confirmarAlarma: '{hora} için alarm oluşturulsun mu?',
      notaCreada: 'Not kaydedildi. Yeri: Araçlar › Ajanda › Notlar.',
      alarmaCreada: 'Alarm oluşturuldu. Yeri: Araçlar › Saat › Alarmlar.',
    },
    previoTitulo: 'Yaklaşan hatırlatıcı',
    previoDia: '1 gün kaldı',
    previoHora: '1 saat kaldı',
    previoMinutos: '10 dakika kaldı',
    correoPruebaAsunto: 'WolfCore Dev bildirim denemesi',
    correoPruebaTexto:
      'Bu bir deneme e-postasıdır. Size ulaştıysa WolfCore Dev e-posta bildirimleri doğru ayarlanmıştır.',
    correoAlarmaAsunto: 'Hatırlatıcı: {titulo}',
    correoPie: 'Bilgisayarınızdaki WolfCore Dev tarafından gönderildi.',
  },
  id: {
    agenda: {
      ayuda: `Agenda:\n/agenda: pengingat Anda berikutnya, beserta kodenya\n\nTindakan Agenda (meminta PIN Anda dan diaktifkan di aplikasi):\n${ordenes('judul', 'alasan', 'kode')}\n\nJuga:\n/nota teks: menyimpan catatan\n/alarma HH:MM nama: berbunyi saat jam itu tiba berikutnya`,
      agendaTitulo: 'Pengingat berikutnya:',
      agendaVacia: 'Tidak ada pengingat berikutnya.',
      formatoRecordar:
        'Tulis seperti ini:\n/recordar TTTT-BB-HH JJ:MM judul | alasan\nAlasan bersifat opsional. Contoh:\n/recordar 2026-12-24 09:30 Telepon klien | Tinjau penawaran',
      formatoEditar:
        'Tulis seperti ini:\n/editar_recordatorio kode TTTT-BB-HH JJ:MM judul | alasan\nKode ada di /agenda. Tanpa judul, judul yang sekarang dipertahankan.',
      formatoBorrar: 'Tulis seperti ini:\n/borrar_recordatorio kode\nKode ada di /agenda.',
      fechaPasada: 'Tanggal itu sudah lewat. Berikan tanggal dan jam yang akan datang.',
      noExiste: 'Tidak ada pengingat dengan kode {codigo}. Lihat kodenya dengan /agenda.',
      confirmarCrear: 'Buat pengingat “{titulo}” untuk {fecha}?',
      confirmarEditar: 'Pindahkan pengingat “{titulo}” ke {fecha}?',
      confirmarBorrar: 'Hapus pengingat “{titulo}” ({fecha})?',
      creado: 'Pengingat dibuat. Ada di Alat › Agenda › Pengingat.',
      editado: 'Pengingat diubah.',
      borrado: 'Pengingat dihapus.',
      formatoNota: 'Tulis seperti ini:\n/nota isi catatan',
      formatoAlarma:
        'Tulis seperti ini:\n/alarma HH:MM nama\nNama opsional. Contoh:\n/alarma 06:30 Olahraga',
      confirmarNota: 'Simpan catatan “{titulo}”?',
      confirmarAlarma: 'Buat alarm untuk pukul {hora}?',
      notaCreada: 'Catatan disimpan. Ada di Alat › Agenda › Catatan.',
      alarmaCreada: 'Alarm dibuat. Ada di Alat › Jam › Alarm.',
    },
    previoTitulo: 'Pengingat segera tiba',
    previoDia: 'Tinggal 1 hari',
    previoHora: 'Tinggal 1 jam',
    previoMinutos: 'Tinggal 10 menit',
    correoPruebaAsunto: 'Uji pemberitahuan WolfCore Dev',
    correoPruebaTexto:
      'Ini adalah email uji. Jika Anda menerimanya, pemberitahuan email WolfCore Dev sudah diatur dengan benar.',
    correoAlarmaAsunto: 'Pengingat: {titulo}',
    correoPie: 'Dikirim oleh WolfCore Dev dari komputer Anda.',
  },
  pl: {
    agenda: {
      ayuda: `Terminarz:\n/agenda: najbliższe przypomnienia wraz z kodem\n\nDziałania terminarza (proszą o PIN i włącza się je w aplikacji):\n${ordenes('tytuł', 'powód', 'kod')}\n\nPonadto:\n/nota tekst: zapisuje notatkę\n/alarma GG:MM nazwa: zadzwoni, gdy następnym razem będzie ta godzina`,
      agendaTitulo: 'Najbliższe przypomnienia:',
      agendaVacia: 'Nie ma najbliższych przypomnień.',
      formatoRecordar:
        'Proszę napisać tak:\n/recordar RRRR-MM-DD GG:MM tytuł | powód\nPowód jest opcjonalny. Przykład:\n/recordar 2026-12-24 09:30 Zadzwonić do klienta | Sprawdzić wycenę',
      formatoEditar:
        'Proszę napisać tak:\n/editar_recordatorio kod RRRR-MM-DD GG:MM tytuł | powód\nKod widać w /agenda. Bez tytułu zostaje dotychczasowy.',
      formatoBorrar: 'Proszę napisać tak:\n/borrar_recordatorio kod\nKod widać w /agenda.',
      fechaPasada: 'Ta data już minęła. Proszę podać przyszłą datę i godzinę.',
      noExiste: 'Nie ma przypomnienia o kodzie {codigo}. Kody pokazuje /agenda.',
      confirmarCrear: 'Utworzyć przypomnienie „{titulo}” na {fecha}?',
      confirmarEditar: 'Przenieść przypomnienie „{titulo}” na {fecha}?',
      confirmarBorrar: 'Usunąć przypomnienie „{titulo}” ({fecha})?',
      creado: 'Przypomnienie utworzone. Jest w Narzędzia › Kalendarz › Przypomnienia.',
      editado: 'Przypomnienie zmienione.',
      borrado: 'Przypomnienie usunięte.',
      formatoNota: 'Proszę napisać tak:\n/nota treść notatki',
      formatoAlarma:
        'Proszę napisać tak:\n/alarma GG:MM nazwa\nNazwa jest opcjonalna. Przykład:\n/alarma 06:30 Siłownia',
      confirmarNota: 'Zapisać notatkę „{titulo}”?',
      confirmarAlarma: 'Utworzyć budzik na {hora}?',
      notaCreada: 'Notatka zapisana. Jest w Narzędzia › Kalendarz › Notatki.',
      alarmaCreada: 'Budzik utworzony. Jest w Narzędzia › Zegar › Budziki.',
    },
    previoTitulo: 'Zbliża się przypomnienie',
    previoDia: 'Został 1 dzień',
    previoHora: 'Została 1 godzina',
    previoMinutos: 'Zostało 10 minut',
    correoPruebaAsunto: 'Test powiadomień WolfCore Dev',
    correoPruebaTexto:
      'To jest wiadomość testowa. Jeśli dotarła, powiadomienia e-mail WolfCore Dev są poprawnie skonfigurowane.',
    correoAlarmaAsunto: 'Przypomnienie: {titulo}',
    correoPie: 'Wysłane przez WolfCore Dev z Państwa komputera.',
  },
  nl: {
    agenda: {
      ayuda: `Agenda:\n/agenda: uw komende herinneringen, met hun code\n\nAgenda-acties (ze vragen om uw pincode en worden in de app ingeschakeld):\n${ordenes('titel', 'reden', 'code')}\n\nOok:\n/nota tekst: bewaart een notitie\n/alarma UU:MM naam: gaat af zodra het weer zo laat is`,
      agendaTitulo: 'Komende herinneringen:',
      agendaVacia: 'U hebt geen komende herinneringen.',
      formatoRecordar:
        'Schrijf het zo:\n/recordar JJJJ-MM-DD UU:MM titel | reden\nDe reden is optioneel. Voorbeeld:\n/recordar 2026-12-24 09:30 Klant bellen | Offerte nakijken',
      formatoEditar:
        'Schrijf het zo:\n/editar_recordatorio code JJJJ-MM-DD UU:MM titel | reden\nDe code staat in /agenda. Zonder titel blijft de huidige behouden.',
      formatoBorrar: 'Schrijf het zo:\n/borrar_recordatorio code\nDe code staat in /agenda.',
      fechaPasada: 'Die datum is al voorbij. Geef een datum en tijd in de toekomst op.',
      noExiste: 'Er is geen herinnering met de code {codigo}. Bekijk de codes met /agenda.',
      confirmarCrear: 'De herinnering “{titulo}” voor {fecha} aanmaken?',
      confirmarEditar: 'De herinnering “{titulo}” verplaatsen naar {fecha}?',
      confirmarBorrar: 'De herinnering “{titulo}” ({fecha}) verwijderen?',
      creado: 'Herinnering aangemaakt. Ze staat in Hulpmiddelen › Agenda › Herinneringen.',
      editado: 'Herinnering gewijzigd.',
      borrado: 'Herinnering verwijderd.',
      formatoNota: 'Schrijf het zo:\n/nota de tekst van de notitie',
      formatoAlarma:
        'Schrijf het zo:\n/alarma UU:MM naam\nDe naam is optioneel. Voorbeeld:\n/alarma 06:30 Sporten',
      confirmarNota: 'De notitie “{titulo}” bewaren?',
      confirmarAlarma: 'Een wekker voor {hora} maken?',
      notaCreada: 'Notitie bewaard. Ze staat in Hulpmiddelen › Agenda › Notities.',
      alarmaCreada: 'Wekker gemaakt. Hij staat in Hulpmiddelen › Klok › Wekkers.',
    },
    previoTitulo: 'Herinnering komt eraan',
    previoDia: 'Nog 1 dag',
    previoHora: 'Nog 1 uur',
    previoMinutos: 'Nog 10 minuten',
    correoPruebaAsunto: 'Test van de meldingen van WolfCore Dev',
    correoPruebaTexto:
      'Dit is een testmail. Als u deze ontvangt, zijn de e-mailmeldingen van WolfCore Dev goed ingesteld.',
    correoAlarmaAsunto: 'Herinnering: {titulo}',
    correoPie: 'Verzonden door WolfCore Dev vanaf uw computer.',
  },
  uk: {
    agenda: {
      ayuda: `Щоденник:\n/agenda: найближчі нагадування з їхнім кодом\n\nДії щоденника (запитують ваш PIN і вмикаються в програмі):\n${ordenes('назва', 'причина', 'код')}\n\nТакож:\n/nota текст: зберігає нотатку\n/alarma ГГ:ХХ назва: задзвонить, коли наступного разу настане цей час`,
      agendaTitulo: 'Найближчі нагадування:',
      agendaVacia: 'Найближчих нагадувань немає.',
      formatoRecordar:
        'Напишіть так:\n/recordar РРРР-ММ-ДД ГГ:ХХ назва | причина\nПричина необов’язкова. Приклад:\n/recordar 2026-12-24 09:30 Зателефонувати клієнту | Переглянути кошторис',
      formatoEditar:
        'Напишіть так:\n/editar_recordatorio код РРРР-ММ-ДД ГГ:ХХ назва | причина\nКод показано в /agenda. Без назви залишається попередня.',
      formatoBorrar: 'Напишіть так:\n/borrar_recordatorio код\nКод показано в /agenda.',
      fechaPasada: 'Ця дата вже минула. Вкажіть майбутні дату й час.',
      noExiste: 'Нагадування з кодом {codigo} немає. Коди можна переглянути командою /agenda.',
      confirmarCrear: 'Створити нагадування «{titulo}» на {fecha}?',
      confirmarEditar: 'Перенести нагадування «{titulo}» на {fecha}?',
      confirmarBorrar: 'Видалити нагадування «{titulo}» ({fecha})?',
      creado: 'Нагадування створено. Воно в розділі Інструменти › Агенда › Нагадування.',
      editado: 'Нагадування змінено.',
      borrado: 'Нагадування видалено.',
      formatoNota: 'Напишіть так:\n/nota текст нотатки',
      formatoAlarma:
        'Напишіть так:\n/alarma ГГ:ХХ назва\nНазва необов’язкова. Приклад:\n/alarma 06:30 Спортзал',
      confirmarNota: 'Зберегти нотатку «{titulo}»?',
      confirmarAlarma: 'Створити будильник на {hora}?',
      notaCreada: 'Нотатку збережено. Вона в розділі Інструменти › Агенда › Нотатки.',
      alarmaCreada: 'Будильник створено. Він у розділі Інструменти › Годинник › Будильники.',
    },
    previoTitulo: 'Незабаром нагадування',
    previoDia: 'Залишився 1 день',
    previoHora: 'Залишилася 1 година',
    previoMinutos: 'Залишилося 10 хвилин',
    correoPruebaAsunto: 'Перевірка сповіщень WolfCore Dev',
    correoPruebaTexto:
      'Це перевірний лист. Якщо ви його отримали, сповіщення WolfCore Dev поштою налаштовано правильно.',
    correoAlarmaAsunto: 'Нагадування: {titulo}',
    correoPie: 'Надіслано WolfCore Dev з вашого комп’ютера.',
  },
};

/** Idiomas con estos textos propios (una prueba comprueba que son los 16 completos). */
export const IDIOMAS_TEXTOS_P4 = Object.keys(TEXTOS) as IdiomaUi[];

/** Los textos de P4 del proceso principal en el idioma de la interfaz (inglés si no lo tiene). */
export function textosP4Main(idioma: IdiomaUi | null): TextosP4Main {
  return (
    (idioma ? (TEXTOS as Partial<Record<IdiomaUi, TextosP4Main>>)[idioma] : undefined) ?? TEXTOS.en
  );
}

/** El texto de «falta…» de un aviso previo (1 día, 1 hora o 10 minutos antes). */
export function textoPrevio(t: TextosP4Main, minutos: number): string {
  return minutos >= 1440 ? t.previoDia : minutos >= 60 ? t.previoHora : t.previoMinutos;
}
