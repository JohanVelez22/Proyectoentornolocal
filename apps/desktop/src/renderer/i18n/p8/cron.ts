/**
 * Textos de la herramienta Cron (P8), en los 16 idiomas. `es` es la forma de referencia: los demás
 * tienen exactamente las mismas claves.
 */
const es = {
  tarjeta: {
    nombre: 'Cron',
    descripcion: 'Entender y armar un horario de cron y ver sus próximas ejecuciones.',
  },
  claves: 'programar horario tarea repetir programador',
  intro:
    'Una expresión cron dice cada cuánto se repite una tarea. Escriba o pegue la suya y vea, en palabras sencillas, cuándo se ejecuta.',
  expresion: 'Expresión cron',
  marcador: 'Por ejemplo: */5 * * * *',
  vacio:
    'Escriba una expresión de cinco campos (minuto, hora, día del mes, mes y día de la semana), elija un ejemplo o ármela con las opciones de abajo.',
  ejemplos: 'Ejemplos comunes',
  significa: 'Qué significa',
  resumen: {
    cadaMinuto: 'Cada minuto.',
    cadaNMinutos: (n: number) => `Cada ${n} minutos.`,
    cadaHora: (minuto: number) => `Cada hora, en el minuto ${minuto}.`,
    cadaNHoras: (n: number, minuto: number) => `Cada ${n} horas, en el minuto ${minuto}.`,
    diario: (hora: string) => `Todos los días a las ${hora}.`,
    semanal: (dias: string, hora: string) => `Cada semana: ${dias}, a las ${hora}.`,
    mensual: (dia: number, hora: string) => `El día ${dia} de cada mes a las ${hora}.`,
    anual: (fecha: string, hora: string) => `Una vez al año: el ${fecha} a las ${hora}.`,
    general: 'Se ejecuta en cada minuto que cumple todas las condiciones de la tabla.',
  },
  notas: {
    reinicioHora: (minutos: string) =>
      `La cuenta vuelve a empezar en cada hora: se ejecuta en los minutos ${minutos}.`,
    reinicioDia: (horas: string) =>
      `La cuenta vuelve a empezar cada día: se ejecuta a las ${horas}.`,
    mesesSinDia: (dia: number) =>
      `Los meses que no tienen día ${dia} se saltan: en ellos no se ejecuta.`,
  },
  campos: {
    minuto: 'Minuto',
    hora: 'Hora',
    diaMes: 'Día del mes',
    mes: 'Mes',
    diaSemana: 'Día de la semana',
  },
  partes: {
    todos: 'cualquiera',
    cada: (n: number) => `cada ${n}`,
    rango: (a: string, b: string) => `de ${a} a ${b}`,
    rangoCada: (a: string, b: string, n: number) => `de ${a} a ${b}, cada ${n}`,
  },
  diasAlternativos:
    'Con día del mes y día de la semana a la vez, cron ejecuta la tarea cuando se cumple cualquiera de los dos.',
  proximas: 'Próximas 5 ejecuciones',
  zona: (zona: string) => `En la hora de este equipo (${zona}).`,
  cambioHorario: 'Ese día cambia la hora',
  nunca:
    'La expresión está bien escrita, pero esa fecha no existe (por ejemplo, un 31 de febrero): no se ejecutará nunca.',
  laravel: 'Para el programador de Laravel',
  laravelAyuda: 'Pegue la línea en routes/console.php y cambie «inspire» por su comando.',
  copiarExpresion: 'Copiar expresión',
  copiarLinea: 'Copiar línea',
  armar: 'Armar con opciones',
  frecuencia: 'Se repite',
  tipos: {
    minutos: 'Cada cierto número de minutos',
    horas: 'Cada cierto número de horas',
    diario: 'Todos los días',
    semanal: 'Algunos días de la semana',
    mensual: 'Un día de cada mes',
  },
  cadaCuantos: 'Cada cuántos',
  errores: {
    larga: 'La expresión es demasiado larga.',
    campos: (n: number) =>
      `Una expresión cron tiene 5 campos separados por espacios y aquí hay ${n}. Si el primero son los segundos, quítelo.`,
    reboot: '@reboot se ejecuta al encender el equipo: no tiene un horario que calcular.',
    quartz: (campo: string, texto: string) =>
      `${campo}: «${texto}» es de otro formato (Quartz). Aquí se usa el cron clásico: ponga * o un número.`,
    valor: (campo: string, texto: string) => `${campo}: no se entiende «${texto}».`,
    atajo: (texto: string) =>
      `No se conoce «${texto}». Los atajos son @hourly, @daily, @weekly, @monthly y @yearly.`,
    fuera: (campo: string, texto: string, minimo: number, maximo: number) =>
      `${campo}: ${texto} está fuera de rango (va de ${minimo} a ${maximo}).`,
    rango: (campo: string, texto: string) =>
      `${campo}: en «${texto}» el primer número debe ser el menor.`,
    paso: (campo: string, texto: string) => `${campo}: el paso de «${texto}» no es válido.`,
  },
  privacidad: 'Todo se calcula en este equipo.',
};

export type TextosCron = typeof es;

const en: TextosCron = {
  tarjeta: {
    nombre: 'Cron',
    descripcion: 'Understand and build a cron schedule and see its next runs.',
  },
  claves: 'schedule task repeat scheduler timetable',
  intro:
    'A cron expression says how often a task repeats. Type or paste yours and see, in plain words, when it runs.',
  expresion: 'Cron expression',
  marcador: 'For example: */5 * * * *',
  vacio:
    'Type a five-field expression (minute, hour, day of month, month and day of week), pick an example or build it with the options below.',
  ejemplos: 'Common examples',
  significa: 'What it means',
  resumen: {
    cadaMinuto: 'Every minute.',
    cadaNMinutos: (n) => `Every ${n} minutes.`,
    cadaHora: (minuto) => `Every hour, at minute ${minuto}.`,
    cadaNHoras: (n, minuto) => `Every ${n} hours, at minute ${minuto}.`,
    diario: (hora) => `Every day at ${hora}.`,
    semanal: (dias, hora) => `Every week: ${dias}, at ${hora}.`,
    mensual: (dia, hora) => `On day ${dia} of every month at ${hora}.`,
    anual: (fecha, hora) => `Once a year: on ${fecha} at ${hora}.`,
    general: 'It runs on every minute that meets all the conditions in the table.',
  },
  notas: {
    reinicioHora: (minutos) => `The count starts again every hour: it runs at minutes ${minutos}.`,
    reinicioDia: (horas) => `The count starts again every day: it runs at ${horas}.`,
    mesesSinDia: (dia) => `Months that have no day ${dia} are skipped: it does not run in them.`,
  },
  campos: {
    minuto: 'Minute',
    hora: 'Hour',
    diaMes: 'Day of month',
    mes: 'Month',
    diaSemana: 'Day of week',
  },
  partes: {
    todos: 'any',
    cada: (n) => `every ${n}`,
    rango: (a, b) => `from ${a} to ${b}`,
    rangoCada: (a, b, n) => `from ${a} to ${b}, every ${n}`,
  },
  diasAlternativos:
    'With both a day of month and a day of week, cron runs the task when either one matches.',
  proximas: 'Next 5 runs',
  zona: (zona) => `In this computer's time (${zona}).`,
  cambioHorario: 'The clocks change that day',
  nunca:
    'The expression is written correctly, but that date does not exist (for example, February 31): it will never run.',
  laravel: 'For the Laravel scheduler',
  laravelAyuda: 'Paste the line into routes/console.php and replace “inspire” with your command.',
  copiarExpresion: 'Copy expression',
  copiarLinea: 'Copy line',
  armar: 'Build with options',
  frecuencia: 'Repeats',
  tipos: {
    minutos: 'Every few minutes',
    horas: 'Every few hours',
    diario: 'Every day',
    semanal: 'Some days of the week',
    mensual: 'One day of every month',
  },
  cadaCuantos: 'How often',
  errores: {
    larga: 'The expression is too long.',
    campos: (n) =>
      `A cron expression has 5 fields separated by spaces and this one has ${n}. If the first one is seconds, remove it.`,
    reboot: '@reboot runs when the computer starts: there is no schedule to work out.',
    quartz: (campo, texto) =>
      `${campo}: “${texto}” belongs to another format (Quartz). Classic cron is used here: put * or a number.`,
    valor: (campo, texto) => `${campo}: “${texto}” is not understood.`,
    atajo: (texto) =>
      `“${texto}” is not known. The shortcuts are @hourly, @daily, @weekly, @monthly and @yearly.`,
    fuera: (campo, texto, minimo, maximo) =>
      `${campo}: ${texto} is out of range (it goes from ${minimo} to ${maximo}).`,
    rango: (campo, texto) => `${campo}: in “${texto}” the first number must be the smaller one.`,
    paso: (campo, texto) => `${campo}: the step in “${texto}” is not valid.`,
  },
  privacidad: 'Everything is worked out on this computer.',
};

const fr: TextosCron = {
  tarjeta: {
    nombre: 'Cron',
    descripcion: 'Comprendre et composer un horaire cron et voir ses prochaines exécutions.',
  },
  claves: 'planifier horaire tâche répéter planificateur',
  intro:
    'Une expression cron indique à quelle fréquence une tâche se répète. Saisissez ou collez la vôtre et voyez, en mots simples, quand elle s’exécute.',
  expresion: 'Expression cron',
  marcador: 'Par exemple : */5 * * * *',
  vacio:
    'Saisissez une expression à cinq champs (minute, heure, jour du mois, mois et jour de la semaine), choisissez un exemple ou composez-la avec les options ci-dessous.',
  ejemplos: 'Exemples courants',
  significa: 'Ce que cela signifie',
  resumen: {
    cadaMinuto: 'Chaque minute.',
    cadaNMinutos: (n) => `Toutes les ${n} minutes.`,
    cadaHora: (minuto) => `Chaque heure, à la minute ${minuto}.`,
    cadaNHoras: (n, minuto) => `Toutes les ${n} heures, à la minute ${minuto}.`,
    diario: (hora) => `Tous les jours à ${hora}.`,
    semanal: (dias, hora) => `Chaque semaine : ${dias}, à ${hora}.`,
    mensual: (dia, hora) => `Le ${dia} de chaque mois à ${hora}.`,
    anual: (fecha, hora) => `Une fois par an : le ${fecha} à ${hora}.`,
    general: 'Elle s’exécute à chaque minute qui remplit toutes les conditions du tableau.',
  },
  notas: {
    reinicioHora: (minutos) =>
      `Le compte repart à chaque heure : elle s’exécute aux minutes ${minutos}.`,
    reinicioDia: (horas) => `Le compte repart chaque jour : elle s’exécute à ${horas}.`,
    mesesSinDia: (dia) =>
      `Les mois qui n’ont pas de jour ${dia} sont sautés : elle ne s’y exécute pas.`,
  },
  campos: {
    minuto: 'Minute',
    hora: 'Heure',
    diaMes: 'Jour du mois',
    mes: 'Mois',
    diaSemana: 'Jour de la semaine',
  },
  partes: {
    todos: 'n’importe lequel',
    cada: (n) => `tous les ${n}`,
    rango: (a, b) => `de ${a} à ${b}`,
    rangoCada: (a, b, n) => `de ${a} à ${b}, tous les ${n}`,
  },
  diasAlternativos:
    'Avec un jour du mois et un jour de la semaine à la fois, cron lance la tâche dès que l’un des deux correspond.',
  proximas: '5 prochaines exécutions',
  zona: (zona) => `À l’heure de cet ordinateur (${zona}).`,
  cambioHorario: 'Changement d’heure ce jour-là',
  nunca:
    'L’expression est bien écrite, mais cette date n’existe pas (par exemple un 31 février) : elle ne s’exécutera jamais.',
  laravel: 'Pour le planificateur de Laravel',
  laravelAyuda:
    'Collez la ligne dans routes/console.php et remplacez « inspire » par votre commande.',
  copiarExpresion: 'Copier l’expression',
  copiarLinea: 'Copier la ligne',
  armar: 'Composer avec des options',
  frecuencia: 'Se répète',
  tipos: {
    minutos: 'Toutes les quelques minutes',
    horas: 'Toutes les quelques heures',
    diario: 'Tous les jours',
    semanal: 'Certains jours de la semaine',
    mensual: 'Un jour de chaque mois',
  },
  cadaCuantos: 'Tous les combien',
  errores: {
    larga: 'L’expression est trop longue.',
    campos: (n) =>
      `Une expression cron comporte 5 champs séparés par des espaces et il y en a ${n} ici. Si le premier correspond aux secondes, retirez-le.`,
    reboot: '@reboot s’exécute au démarrage de l’ordinateur : il n’y a pas d’horaire à calculer.',
    quartz: (campo, texto) =>
      `${campo} : « ${texto} » appartient à un autre format (Quartz). Ici, c’est le cron classique : mettez * ou un nombre.`,
    valor: (campo, texto) => `${campo} : « ${texto} » n’est pas compris.`,
    atajo: (texto) =>
      `« ${texto} » est inconnu. Les raccourcis sont @hourly, @daily, @weekly, @monthly et @yearly.`,
    fuera: (campo, texto, minimo, maximo) =>
      `${campo} : ${texto} est hors limites (de ${minimo} à ${maximo}).`,
    rango: (campo, texto) =>
      `${campo} : dans « ${texto} », le premier nombre doit être le plus petit.`,
    paso: (campo, texto) => `${campo} : le pas de « ${texto} » n’est pas valide.`,
  },
  privacidad: 'Tout est calculé sur cet ordinateur.',
};

const pt: TextosCron = {
  tarjeta: {
    nombre: 'Cron',
    descripcion: 'Entender e montar um horário de cron e ver as próximas execuções.',
  },
  claves: 'agendar horário tarefa repetir agendador',
  intro:
    'Uma expressão cron diz de quanto em quanto tempo uma tarefa se repete. Escreva ou cole a sua e veja, em palavras simples, quando ela é executada.',
  expresion: 'Expressão cron',
  marcador: 'Por exemplo: */5 * * * *',
  vacio:
    'Escreva uma expressão de cinco campos (minuto, hora, dia do mês, mês e dia da semana), escolha um exemplo ou monte-a com as opções abaixo.',
  ejemplos: 'Exemplos comuns',
  significa: 'O que significa',
  resumen: {
    cadaMinuto: 'A cada minuto.',
    cadaNMinutos: (n) => `A cada ${n} minutos.`,
    cadaHora: (minuto) => `A cada hora, no minuto ${minuto}.`,
    cadaNHoras: (n, minuto) => `A cada ${n} horas, no minuto ${minuto}.`,
    diario: (hora) => `Todos os dias às ${hora}.`,
    semanal: (dias, hora) => `Toda semana: ${dias}, às ${hora}.`,
    mensual: (dia, hora) => `No dia ${dia} de cada mês às ${hora}.`,
    anual: (fecha, hora) => `Uma vez por ano: em ${fecha} às ${hora}.`,
    general: 'É executada em cada minuto que cumpre todas as condições da tabela.',
  },
  notas: {
    reinicioHora: (minutos) =>
      `A contagem recomeça a cada hora: é executada nos minutos ${minutos}.`,
    reinicioDia: (horas) => `A contagem recomeça a cada dia: é executada às ${horas}.`,
    mesesSinDia: (dia) => `Os meses que não têm dia ${dia} são pulados: neles não é executada.`,
  },
  campos: {
    minuto: 'Minuto',
    hora: 'Hora',
    diaMes: 'Dia do mês',
    mes: 'Mês',
    diaSemana: 'Dia da semana',
  },
  partes: {
    todos: 'qualquer',
    cada: (n) => `a cada ${n}`,
    rango: (a, b) => `de ${a} até ${b}`,
    rangoCada: (a, b, n) => `de ${a} até ${b}, a cada ${n}`,
  },
  diasAlternativos:
    'Com dia do mês e dia da semana ao mesmo tempo, o cron executa a tarefa quando qualquer um dos dois coincide.',
  proximas: 'Próximas 5 execuções',
  zona: (zona) => `No horário deste computador (${zona}).`,
  cambioHorario: 'Nesse dia o horário muda',
  nunca:
    'A expressão está bem escrita, mas essa data não existe (por exemplo, 31 de fevereiro): nunca será executada.',
  laravel: 'Para o agendador do Laravel',
  laravelAyuda: 'Cole a linha em routes/console.php e troque “inspire” pelo seu comando.',
  copiarExpresion: 'Copiar expressão',
  copiarLinea: 'Copiar linha',
  armar: 'Montar com opções',
  frecuencia: 'Repete-se',
  tipos: {
    minutos: 'De tantos em tantos minutos',
    horas: 'De tantas em tantas horas',
    diario: 'Todos os dias',
    semanal: 'Alguns dias da semana',
    mensual: 'Um dia de cada mês',
  },
  cadaCuantos: 'De quanto em quanto',
  errores: {
    larga: 'A expressão é longa demais.',
    campos: (n) =>
      `Uma expressão cron tem 5 campos separados por espaços e aqui há ${n}. Se o primeiro for o dos segundos, remova-o.`,
    reboot: '@reboot é executado ao ligar o computador: não há horário para calcular.',
    quartz: (campo, texto) =>
      `${campo}: “${texto}” é de outro formato (Quartz). Aqui se usa o cron clássico: coloque * ou um número.`,
    valor: (campo, texto) => `${campo}: não foi possível entender “${texto}”.`,
    atajo: (texto) =>
      `“${texto}” não é conhecido. Os atalhos são @hourly, @daily, @weekly, @monthly e @yearly.`,
    fuera: (campo, texto, minimo, maximo) =>
      `${campo}: ${texto} está fora do intervalo (vai de ${minimo} a ${maximo}).`,
    rango: (campo, texto) => `${campo}: em “${texto}” o primeiro número deve ser o menor.`,
    paso: (campo, texto) => `${campo}: o passo de “${texto}” não é válido.`,
  },
  privacidad: 'Tudo é calculado neste computador.',
};

const de: TextosCron = {
  tarjeta: {
    nombre: 'Cron',
    descripcion: 'Einen Cron-Zeitplan verstehen, zusammenstellen und die nächsten Läufe sehen.',
  },
  claves: 'planen zeitplan aufgabe wiederholen planer',
  intro:
    'Ein Cron-Ausdruck legt fest, wie oft sich eine Aufgabe wiederholt. Geben Sie Ihren ein oder fügen Sie ihn ein und sehen Sie in einfachen Worten, wann er ausgeführt wird.',
  expresion: 'Cron-Ausdruck',
  marcador: 'Zum Beispiel: */5 * * * *',
  vacio:
    'Geben Sie einen Ausdruck mit fünf Feldern ein (Minute, Stunde, Tag des Monats, Monat und Wochentag), wählen Sie ein Beispiel oder stellen Sie ihn mit den Optionen unten zusammen.',
  ejemplos: 'Häufige Beispiele',
  significa: 'Was es bedeutet',
  resumen: {
    cadaMinuto: 'Jede Minute.',
    cadaNMinutos: (n) => `Alle ${n} Minuten.`,
    cadaHora: (minuto) => `Jede Stunde, in Minute ${minuto}.`,
    cadaNHoras: (n, minuto) => `Alle ${n} Stunden, in Minute ${minuto}.`,
    diario: (hora) => `Jeden Tag um ${hora}.`,
    semanal: (dias, hora) => `Jede Woche: ${dias}, um ${hora}.`,
    mensual: (dia, hora) => `Am ${dia}. jedes Monats um ${hora}.`,
    anual: (fecha, hora) => `Einmal im Jahr: am ${fecha} um ${hora}.`,
    general: 'Er läuft in jeder Minute, die alle Bedingungen der Tabelle erfüllt.',
  },
  notas: {
    reinicioHora: (minutos) =>
      `Die Zählung beginnt jede Stunde neu: Er läuft in den Minuten ${minutos}.`,
    reinicioDia: (horas) => `Die Zählung beginnt jeden Tag neu: Er läuft um ${horas}.`,
    mesesSinDia: (dia) =>
      `Monate ohne den Tag ${dia} werden übersprungen: In ihnen läuft er nicht.`,
  },
  campos: {
    minuto: 'Minute',
    hora: 'Stunde',
    diaMes: 'Tag des Monats',
    mes: 'Monat',
    diaSemana: 'Wochentag',
  },
  partes: {
    todos: 'beliebig',
    cada: (n) => `alle ${n}`,
    rango: (a, b) => `von ${a} bis ${b}`,
    rangoCada: (a, b, n) => `von ${a} bis ${b}, alle ${n}`,
  },
  diasAlternativos:
    'Sind Tag des Monats und Wochentag beide angegeben, führt Cron die Aufgabe aus, sobald einer von beiden zutrifft.',
  proximas: 'Nächste 5 Läufe',
  zona: (zona) => `In der Zeit dieses Computers (${zona}).`,
  cambioHorario: 'An diesem Tag wird die Uhr umgestellt',
  nunca:
    'Der Ausdruck ist richtig geschrieben, aber dieses Datum gibt es nicht (zum Beispiel einen 31. Februar): Er wird nie ausgeführt.',
  laravel: 'Für den Laravel-Scheduler',
  laravelAyuda:
    'Fügen Sie die Zeile in routes/console.php ein und ersetzen Sie „inspire“ durch Ihren Befehl.',
  copiarExpresion: 'Ausdruck kopieren',
  copiarLinea: 'Zeile kopieren',
  armar: 'Mit Optionen zusammenstellen',
  frecuencia: 'Wiederholung',
  tipos: {
    minutos: 'Alle paar Minuten',
    horas: 'Alle paar Stunden',
    diario: 'Jeden Tag',
    semanal: 'An bestimmten Wochentagen',
    mensual: 'An einem Tag jedes Monats',
  },
  cadaCuantos: 'Wie oft',
  errores: {
    larga: 'Der Ausdruck ist zu lang.',
    campos: (n) =>
      `Ein Cron-Ausdruck hat 5 durch Leerzeichen getrennte Felder, hier sind es ${n}. Falls das erste die Sekunden sind, entfernen Sie es.`,
    reboot: '@reboot läuft beim Start des Computers: Es gibt keinen Zeitplan zu berechnen.',
    quartz: (campo, texto) =>
      `${campo}: „${texto}“ gehört zu einem anderen Format (Quartz). Hier gilt das klassische Cron: Setzen Sie * oder eine Zahl.`,
    valor: (campo, texto) => `${campo}: „${texto}“ wird nicht verstanden.`,
    atajo: (texto) =>
      `„${texto}“ ist unbekannt. Die Kürzel sind @hourly, @daily, @weekly, @monthly und @yearly.`,
    fuera: (campo, texto, minimo, maximo) =>
      `${campo}: ${texto} liegt außerhalb des Bereichs (von ${minimo} bis ${maximo}).`,
    rango: (campo, texto) => `${campo}: In „${texto}“ muss die erste Zahl die kleinere sein.`,
    paso: (campo, texto) => `${campo}: Die Schrittweite in „${texto}“ ist ungültig.`,
  },
  privacidad: 'Alles wird auf diesem Computer berechnet.',
};

const hi: TextosCron = {
  tarjeta: {
    nombre: 'Cron',
    descripcion: 'cron का समय समझें, बनाएँ और उसके अगले रन देखें।',
  },
  claves: 'शेड्यूल समय कार्य दोहराना अनुसूची',
  intro:
    'cron एक्सप्रेशन बताता है कि कोई कार्य कितनी बार दोहराया जाता है। अपना एक्सप्रेशन लिखें या चिपकाएँ और सरल शब्दों में देखें कि वह कब चलता है।',
  expresion: 'cron एक्सप्रेशन',
  marcador: 'उदाहरण: */5 * * * *',
  vacio:
    'पाँच फ़ील्ड वाला एक्सप्रेशन लिखें (मिनट, घंटा, महीने का दिन, महीना और सप्ताह का दिन), कोई उदाहरण चुनें या नीचे के विकल्पों से बनाएँ।',
  ejemplos: 'आम उदाहरण',
  significa: 'इसका मतलब',
  resumen: {
    cadaMinuto: 'हर मिनट।',
    cadaNMinutos: (n) => `हर ${n} मिनट में।`,
    cadaHora: (minuto) => `हर घंटे, मिनट ${minuto} पर।`,
    cadaNHoras: (n, minuto) => `हर ${n} घंटे में, मिनट ${minuto} पर।`,
    diario: (hora) => `हर दिन ${hora} बजे।`,
    semanal: (dias, hora) => `हर सप्ताह: ${dias}, ${hora} बजे।`,
    mensual: (dia, hora) => `हर महीने की ${dia} तारीख़ को ${hora} बजे।`,
    anual: (fecha, hora) => `साल में एक बार: ${fecha} को ${hora} बजे।`,
    general: 'यह हर उस मिनट में चलता है जो तालिका की सभी शर्तें पूरी करता है।',
  },
  notas: {
    reinicioHora: (minutos) => `गिनती हर घंटे फिर से शुरू होती है: यह इन मिनटों पर चलता है: ${minutos}।`,
    reinicioDia: (horas) => `गिनती हर दिन फिर से शुरू होती है: यह इन समयों पर चलता है: ${horas}।`,
    mesesSinDia: (dia) => `जिन महीनों में ${dia} तारीख़ नहीं होती, वे छोड़ दिए जाते हैं: उनमें यह नहीं चलता।`,
  },
  campos: {
    minuto: 'मिनट',
    hora: 'घंटा',
    diaMes: 'महीने का दिन',
    mes: 'महीना',
    diaSemana: 'सप्ताह का दिन',
  },
  partes: {
    todos: 'कोई भी',
    cada: (n) => `हर ${n}`,
    rango: (a, b) => `${a} से ${b} तक`,
    rangoCada: (a, b, n) => `${a} से ${b} तक, हर ${n}`,
  },
  diasAlternativos:
    'जब महीने का दिन और सप्ताह का दिन दोनों दिए हों, तो cron कार्य तब चलाता है जब दोनों में से कोई एक मेल खाए।',
  proximas: 'अगले 5 रन',
  zona: (zona) => `इस कंप्यूटर के समय में (${zona})।`,
  cambioHorario: 'उस दिन घड़ी का समय बदलता है',
  nunca: 'एक्सप्रेशन सही लिखा है, पर वह तारीख़ होती ही नहीं (जैसे 31 फ़रवरी): यह कभी नहीं चलेगा।',
  laravel: 'Laravel शेड्यूलर के लिए',
  laravelAyuda: 'यह पंक्ति routes/console.php में चिपकाएँ और “inspire” की जगह अपना कमांड लिखें।',
  copiarExpresion: 'एक्सप्रेशन कॉपी करें',
  copiarLinea: 'पंक्ति कॉपी करें',
  armar: 'विकल्पों से बनाएँ',
  frecuencia: 'दोहराव',
  tipos: {
    minutos: 'हर कुछ मिनट में',
    horas: 'हर कुछ घंटे में',
    diario: 'हर दिन',
    semanal: 'सप्ताह के कुछ दिन',
    mensual: 'हर महीने का एक दिन',
  },
  cadaCuantos: 'कितने अंतर पर',
  errores: {
    larga: 'एक्सप्रेशन बहुत लंबा है।',
    campos: (n) =>
      `cron एक्सप्रेशन में स्पेस से अलग किए गए 5 फ़ील्ड होते हैं और यहाँ ${n} हैं। अगर पहला फ़ील्ड सेकंड का है, तो उसे हटा दें।`,
    reboot: '@reboot कंप्यूटर चालू होने पर चलता है: गणना करने के लिए कोई समय नहीं है।',
    quartz: (campo, texto) =>
      `${campo}: “${texto}” दूसरे फ़ॉर्मैट (Quartz) का है। यहाँ सामान्य cron चलता है: * या कोई संख्या लिखें।`,
    valor: (campo, texto) => `${campo}: “${texto}” समझ में नहीं आया।`,
    atajo: (texto) =>
      `“${texto}” ज्ञात नहीं है। शॉर्टकट हैं: @hourly, @daily, @weekly, @monthly और @yearly।`,
    fuera: (campo, texto, minimo, maximo) =>
      `${campo}: ${texto} सीमा से बाहर है (${minimo} से ${maximo} तक)।`,
    rango: (campo, texto) => `${campo}: “${texto}” में पहली संख्या छोटी होनी चाहिए।`,
    paso: (campo, texto) => `${campo}: “${texto}” का चरण मान्य नहीं है।`,
  },
  privacidad: 'सब कुछ इसी कंप्यूटर पर गिना जाता है।',
};

const id: TextosCron = {
  tarjeta: {
    nombre: 'Cron',
    descripcion: 'Memahami dan menyusun jadwal cron serta melihat eksekusi berikutnya.',
  },
  claves: 'jadwal tugas ulang penjadwal waktu',
  intro:
    'Ekspresi cron menyatakan seberapa sering sebuah tugas diulang. Ketik atau tempel ekspresi Anda dan lihat, dengan kata-kata sederhana, kapan tugas itu dijalankan.',
  expresion: 'Ekspresi cron',
  marcador: 'Contoh: */5 * * * *',
  vacio:
    'Ketik ekspresi lima kolom (menit, jam, tanggal, bulan, dan hari dalam seminggu), pilih contoh, atau susun dengan opsi di bawah.',
  ejemplos: 'Contoh umum',
  significa: 'Artinya',
  resumen: {
    cadaMinuto: 'Setiap menit.',
    cadaNMinutos: (n) => `Setiap ${n} menit.`,
    cadaHora: (minuto) => `Setiap jam, pada menit ${minuto}.`,
    cadaNHoras: (n, minuto) => `Setiap ${n} jam, pada menit ${minuto}.`,
    diario: (hora) => `Setiap hari pukul ${hora}.`,
    semanal: (dias, hora) => `Setiap minggu: ${dias}, pukul ${hora}.`,
    mensual: (dia, hora) => `Tanggal ${dia} setiap bulan pukul ${hora}.`,
    anual: (fecha, hora) => `Setahun sekali: ${fecha} pukul ${hora}.`,
    general: 'Dijalankan pada setiap menit yang memenuhi semua syarat di tabel.',
  },
  notas: {
    reinicioHora: (minutos) =>
      `Hitungan dimulai lagi setiap jam: dijalankan pada menit ${minutos}.`,
    reinicioDia: (horas) => `Hitungan dimulai lagi setiap hari: dijalankan pada pukul ${horas}.`,
    mesesSinDia: (dia) =>
      `Bulan yang tidak memiliki tanggal ${dia} dilewati: pada bulan itu tidak dijalankan.`,
  },
  campos: {
    minuto: 'Menit',
    hora: 'Jam',
    diaMes: 'Tanggal',
    mes: 'Bulan',
    diaSemana: 'Hari dalam seminggu',
  },
  partes: {
    todos: 'apa saja',
    cada: (n) => `setiap ${n}`,
    rango: (a, b) => `dari ${a} sampai ${b}`,
    rangoCada: (a, b, n) => `dari ${a} sampai ${b}, setiap ${n}`,
  },
  diasAlternativos:
    'Jika tanggal dan hari dalam seminggu sama-sama diisi, cron menjalankan tugas saat salah satunya cocok.',
  proximas: '5 eksekusi berikutnya',
  zona: (zona) => `Dalam waktu komputer ini (${zona}).`,
  cambioHorario: 'Hari itu jam berubah',
  nunca:
    'Ekspresi ditulis dengan benar, tetapi tanggal itu tidak ada (misalnya 31 Februari): tidak akan pernah dijalankan.',
  laravel: 'Untuk penjadwal Laravel',
  laravelAyuda: 'Tempel baris ini ke routes/console.php dan ganti “inspire” dengan perintah Anda.',
  copiarExpresion: 'Salin ekspresi',
  copiarLinea: 'Salin baris',
  armar: 'Susun dengan opsi',
  frecuencia: 'Pengulangan',
  tipos: {
    minutos: 'Setiap beberapa menit',
    horas: 'Setiap beberapa jam',
    diario: 'Setiap hari',
    semanal: 'Beberapa hari dalam seminggu',
    mensual: 'Satu hari setiap bulan',
  },
  cadaCuantos: 'Seberapa sering',
  errores: {
    larga: 'Ekspresi terlalu panjang.',
    campos: (n) =>
      `Ekspresi cron memiliki 5 kolom yang dipisahkan spasi dan di sini ada ${n}. Jika kolom pertama adalah detik, hapus kolom itu.`,
    reboot: '@reboot dijalankan saat komputer menyala: tidak ada jadwal untuk dihitung.',
    quartz: (campo, texto) =>
      `${campo}: “${texto}” berasal dari format lain (Quartz). Di sini dipakai cron klasik: isi dengan * atau angka.`,
    valor: (campo, texto) => `${campo}: “${texto}” tidak dipahami.`,
    atajo: (texto) =>
      `“${texto}” tidak dikenal. Pintasannya adalah @hourly, @daily, @weekly, @monthly, dan @yearly.`,
    fuera: (campo, texto, minimo, maximo) =>
      `${campo}: ${texto} di luar rentang (dari ${minimo} sampai ${maximo}).`,
    rango: (campo, texto) => `${campo}: pada “${texto}” angka pertama harus yang lebih kecil.`,
    paso: (campo, texto) => `${campo}: langkah pada “${texto}” tidak valid.`,
  },
  privacidad: 'Semuanya dihitung di komputer ini.',
};

const it: TextosCron = {
  tarjeta: {
    nombre: 'Cron',
    descripcion: 'Capire e comporre una pianificazione cron e vederne le prossime esecuzioni.',
  },
  claves: 'pianificare orario compito ripetere pianificatore',
  intro:
    'Un’espressione cron indica ogni quanto si ripete un’attività. Scriva o incolli la sua e veda, in parole semplici, quando viene eseguita.',
  expresion: 'Espressione cron',
  marcador: 'Per esempio: */5 * * * *',
  vacio:
    'Scriva un’espressione di cinque campi (minuto, ora, giorno del mese, mese e giorno della settimana), scelga un esempio o la componga con le opzioni qui sotto.',
  ejemplos: 'Esempi comuni',
  significa: 'Che cosa significa',
  resumen: {
    cadaMinuto: 'Ogni minuto.',
    cadaNMinutos: (n) => `Ogni ${n} minuti.`,
    cadaHora: (minuto) => `Ogni ora, al minuto ${minuto}.`,
    cadaNHoras: (n, minuto) => `Ogni ${n} ore, al minuto ${minuto}.`,
    diario: (hora) => `Tutti i giorni alle ${hora}.`,
    semanal: (dias, hora) => `Ogni settimana: ${dias}, alle ${hora}.`,
    mensual: (dia, hora) => `Il giorno ${dia} di ogni mese alle ${hora}.`,
    anual: (fecha, hora) => `Una volta all’anno: il ${fecha} alle ${hora}.`,
    general: 'Viene eseguita in ogni minuto che soddisfa tutte le condizioni della tabella.',
  },
  notas: {
    reinicioHora: (minutos) =>
      `Il conteggio riparte a ogni ora: viene eseguita ai minuti ${minutos}.`,
    reinicioDia: (horas) => `Il conteggio riparte ogni giorno: viene eseguita alle ${horas}.`,
    mesesSinDia: (dia) =>
      `I mesi che non hanno il giorno ${dia} vengono saltati: in quei mesi non viene eseguita.`,
  },
  campos: {
    minuto: 'Minuto',
    hora: 'Ora',
    diaMes: 'Giorno del mese',
    mes: 'Mese',
    diaSemana: 'Giorno della settimana',
  },
  partes: {
    todos: 'qualsiasi',
    cada: (n) => `ogni ${n}`,
    rango: (a, b) => `da ${a} a ${b}`,
    rangoCada: (a, b, n) => `da ${a} a ${b}, ogni ${n}`,
  },
  diasAlternativos:
    'Con giorno del mese e giorno della settimana insieme, cron esegue l’attività quando corrisponde uno dei due.',
  proximas: 'Prossime 5 esecuzioni',
  zona: (zona) => `Nell’ora di questo computer (${zona}).`,
  cambioHorario: 'Quel giorno cambia l’ora',
  nunca:
    'L’espressione è scritta bene, ma quella data non esiste (per esempio un 31 febbraio): non verrà mai eseguita.',
  laravel: 'Per lo scheduler di Laravel',
  laravelAyuda: 'Incolli la riga in routes/console.php e sostituisca «inspire» con il suo comando.',
  copiarExpresion: 'Copia espressione',
  copiarLinea: 'Copia riga',
  armar: 'Componi con le opzioni',
  frecuencia: 'Si ripete',
  tipos: {
    minutos: 'Ogni tot minuti',
    horas: 'Ogni tot ore',
    diario: 'Tutti i giorni',
    semanal: 'Alcuni giorni della settimana',
    mensual: 'Un giorno di ogni mese',
  },
  cadaCuantos: 'Ogni quanto',
  errores: {
    larga: 'L’espressione è troppo lunga.',
    campos: (n) =>
      `Un’espressione cron ha 5 campi separati da spazi e qui ce ne sono ${n}. Se il primo indica i secondi, lo tolga.`,
    reboot: '@reboot viene eseguito all’avvio del computer: non c’è un orario da calcolare.',
    quartz: (campo, texto) =>
      `${campo}: «${texto}» appartiene a un altro formato (Quartz). Qui si usa il cron classico: metta * o un numero.`,
    valor: (campo, texto) => `${campo}: «${texto}» non è comprensibile.`,
    atajo: (texto) =>
      `«${texto}» non è riconosciuto. Le scorciatoie sono @hourly, @daily, @weekly, @monthly e @yearly.`,
    fuera: (campo, texto, minimo, maximo) =>
      `${campo}: ${texto} è fuori intervallo (va da ${minimo} a ${maximo}).`,
    rango: (campo, texto) => `${campo}: in «${texto}» il primo numero deve essere il minore.`,
    paso: (campo, texto) => `${campo}: il passo di «${texto}» non è valido.`,
  },
  privacidad: 'Tutto viene calcolato su questo computer.',
};

const ja: TextosCron = {
  tarjeta: {
    nombre: 'Cron',
    descripcion: 'cron のスケジュールを理解して組み立て、次回の実行を確認します。',
  },
  claves: 'スケジュール 定期 タスク 繰り返し 予定',
  intro:
    'cron 式は、タスクをどのくらいの間隔で繰り返すかを表します。式を入力するか貼り付けると、いつ実行されるかをやさしい言葉で確認できます。',
  expresion: 'cron 式',
  marcador: '例: */5 * * * *',
  vacio:
    '5 つの項目（分、時、日、月、曜日）からなる式を入力するか、例を選ぶか、下のオプションで組み立ててください。',
  ejemplos: 'よく使う例',
  significa: '意味',
  resumen: {
    cadaMinuto: '毎分。',
    cadaNMinutos: (n) => `${n} 分ごと。`,
    cadaHora: (minuto) => `毎時 ${minuto} 分。`,
    cadaNHoras: (n, minuto) => `${n} 時間ごと、${minuto} 分に。`,
    diario: (hora) => `毎日 ${hora}。`,
    semanal: (dias, hora) => `毎週：${dias}、${hora}。`,
    mensual: (dia, hora) => `毎月 ${dia} 日の ${hora}。`,
    anual: (fecha, hora) => `年に 1 回：${fecha} の ${hora}。`,
    general: '表のすべての条件を満たす分ごとに実行されます。',
  },
  notas: {
    reinicioHora: (minutos) => `数え直しは毎時行われます。実行されるのは次の分です: ${minutos}。`,
    reinicioDia: (horas) => `数え直しは毎日行われます。実行されるのは次の時刻です: ${horas}。`,
    mesesSinDia: (dia) => `${dia} 日がない月は飛ばされ、その月は実行されません。`,
  },
  campos: {
    minuto: '分',
    hora: '時',
    diaMes: '日',
    mes: '月',
    diaSemana: '曜日',
  },
  partes: {
    todos: 'すべて',
    cada: (n) => `${n} ごと`,
    rango: (a, b) => `${a} から ${b} まで`,
    rangoCada: (a, b, n) => `${a} から ${b} まで、${n} ごと`,
  },
  diasAlternativos:
    '日と曜日の両方を指定した場合、cron はどちらか一方が一致したときにタスクを実行します。',
  proximas: '次の 5 回の実行',
  zona: (zona) => `このコンピューターの時刻（${zona}）で表示しています。`,
  cambioHorario: 'この日は時刻が切り替わります',
  nunca:
    '式の書き方は正しいですが、その日付は存在しません（例: 2 月 31 日）。実行されることはありません。',
  laravel: 'Laravel スケジューラー用',
  laravelAyuda:
    'この行を routes/console.php に貼り付け、「inspire」をご自分のコマンドに置き換えてください。',
  copiarExpresion: '式をコピー',
  copiarLinea: '行をコピー',
  armar: 'オプションで組み立てる',
  frecuencia: '繰り返し',
  tipos: {
    minutos: '数分ごと',
    horas: '数時間ごと',
    diario: '毎日',
    semanal: '特定の曜日',
    mensual: '毎月の特定の日',
  },
  cadaCuantos: '間隔',
  errores: {
    larga: '式が長すぎます。',
    campos: (n) =>
      `cron 式は空白で区切った 5 つの項目からなりますが、ここには ${n} 個あります。先頭が秒の場合は削除してください。`,
    reboot: '@reboot はコンピューターの起動時に実行されるため、計算するスケジュールがありません。',
    quartz: (campo, texto) =>
      `${campo}：「${texto}」は別の形式（Quartz）の書き方です。ここでは標準の cron を使います。* か数字を入力してください。`,
    valor: (campo, texto) => `${campo}：「${texto}」を解釈できません。`,
    atajo: (texto) =>
      `「${texto}」は使えません。使える省略形は @hourly、@daily、@weekly、@monthly、@yearly です。`,
    fuera: (campo, texto, minimo, maximo) =>
      `${campo}：${texto} は範囲外です（${minimo} から ${maximo} まで）。`,
    rango: (campo, texto) => `${campo}：「${texto}」は最初の数字を小さいほうにしてください。`,
    paso: (campo, texto) => `${campo}：「${texto}」の間隔が正しくありません。`,
  },
  privacidad: 'すべてこのコンピューター上で計算されます。',
};

const ko: TextosCron = {
  tarjeta: {
    nombre: 'Cron',
    descripcion: 'cron 일정을 이해하고 만들며 다음 실행 시각을 확인합니다.',
  },
  claves: '예약 일정 작업 반복 스케줄러',
  intro:
    'cron 표현식은 작업이 얼마나 자주 반복되는지 나타냅니다. 표현식을 입력하거나 붙여 넣으면 언제 실행되는지 쉬운 말로 확인할 수 있습니다.',
  expresion: 'cron 표현식',
  marcador: '예: */5 * * * *',
  vacio:
    '다섯 개 필드(분, 시, 일, 월, 요일)로 된 표현식을 입력하거나, 예시를 고르거나, 아래 옵션으로 만드세요.',
  ejemplos: '자주 쓰는 예시',
  significa: '의미',
  resumen: {
    cadaMinuto: '매분.',
    cadaNMinutos: (n) => `${n}분마다.`,
    cadaHora: (minuto) => `매시 ${minuto}분.`,
    cadaNHoras: (n, minuto) => `${n}시간마다, ${minuto}분에.`,
    diario: (hora) => `매일 ${hora}.`,
    semanal: (dias, hora) => `매주: ${dias}, ${hora}.`,
    mensual: (dia, hora) => `매월 ${dia}일 ${hora}.`,
    anual: (fecha, hora) => `1년에 한 번: ${fecha} ${hora}.`,
    general: '표의 모든 조건을 만족하는 분마다 실행됩니다.',
  },
  notas: {
    reinicioHora: (minutos) => `매시간 처음부터 다시 셉니다. 실행되는 분: ${minutos}.`,
    reinicioDia: (horas) => `매일 처음부터 다시 셉니다. 실행되는 시각: ${horas}.`,
    mesesSinDia: (dia) => `${dia}일이 없는 달은 건너뜁니다. 그 달에는 실행되지 않습니다.`,
  },
  campos: {
    minuto: '분',
    hora: '시',
    diaMes: '일',
    mes: '월',
    diaSemana: '요일',
  },
  partes: {
    todos: '모두',
    cada: (n) => `${n}마다`,
    rango: (a, b) => `${a}부터 ${b}까지`,
    rangoCada: (a, b, n) => `${a}부터 ${b}까지, ${n}마다`,
  },
  diasAlternativos: '일과 요일을 함께 지정하면 cron은 둘 중 하나만 맞아도 작업을 실행합니다.',
  proximas: '다음 5회 실행',
  zona: (zona) => `이 컴퓨터의 시간(${zona}) 기준입니다.`,
  cambioHorario: '이날은 시간이 바뀝니다',
  nunca: '표현식은 올바르게 작성되었지만 그 날짜는 없습니다(예: 2월 31일). 실행되지 않습니다.',
  laravel: 'Laravel 스케줄러용',
  laravelAyuda: '이 줄을 routes/console.php에 붙여 넣고 “inspire”를 원하는 명령으로 바꾸세요.',
  copiarExpresion: '표현식 복사',
  copiarLinea: '줄 복사',
  armar: '옵션으로 만들기',
  frecuencia: '반복',
  tipos: {
    minutos: '몇 분마다',
    horas: '몇 시간마다',
    diario: '매일',
    semanal: '특정 요일',
    mensual: '매월 하루',
  },
  cadaCuantos: '간격',
  errores: {
    larga: '표현식이 너무 깁니다.',
    campos: (n) =>
      `cron 표현식은 공백으로 구분된 5개 필드로 이루어지는데 여기에는 ${n}개가 있습니다. 첫 번째가 초라면 지우세요.`,
    reboot: '@reboot는 컴퓨터가 켜질 때 실행되므로 계산할 일정이 없습니다.',
    quartz: (campo, texto) =>
      `${campo}: “${texto}”은(는) 다른 형식(Quartz)입니다. 여기서는 기본 cron을 사용합니다. * 또는 숫자를 입력하세요.`,
    valor: (campo, texto) => `${campo}: “${texto}”을(를) 이해할 수 없습니다.`,
    atajo: (texto) =>
      `“${texto}”은(는) 알 수 없습니다. 사용할 수 있는 단축 표기는 @hourly, @daily, @weekly, @monthly, @yearly입니다.`,
    fuera: (campo, texto, minimo, maximo) =>
      `${campo}: ${texto}은(는) 범위를 벗어났습니다(${minimo}부터 ${maximo}까지).`,
    rango: (campo, texto) => `${campo}: “${texto}”에서 첫 번째 숫자가 더 작아야 합니다.`,
    paso: (campo, texto) => `${campo}: “${texto}”의 간격이 올바르지 않습니다.`,
  },
  privacidad: '모든 계산은 이 컴퓨터에서 이루어집니다.',
};

const nl: TextosCron = {
  tarjeta: {
    nombre: 'Cron',
    descripcion: 'Een cron-schema begrijpen, samenstellen en de volgende uitvoeringen zien.',
  },
  claves: 'plannen schema taak herhalen planner',
  intro:
    'Een cron-expressie geeft aan hoe vaak een taak wordt herhaald. Typ of plak die van u en zie in gewone woorden wanneer hij wordt uitgevoerd.',
  expresion: 'Cron-expressie',
  marcador: 'Bijvoorbeeld: */5 * * * *',
  vacio:
    'Typ een expressie met vijf velden (minuut, uur, dag van de maand, maand en dag van de week), kies een voorbeeld of stel hem samen met de opties hieronder.',
  ejemplos: 'Veelgebruikte voorbeelden',
  significa: 'Wat het betekent',
  resumen: {
    cadaMinuto: 'Elke minuut.',
    cadaNMinutos: (n) => `Elke ${n} minuten.`,
    cadaHora: (minuto) => `Elk uur, op minuut ${minuto}.`,
    cadaNHoras: (n, minuto) => `Elke ${n} uur, op minuut ${minuto}.`,
    diario: (hora) => `Elke dag om ${hora}.`,
    semanal: (dias, hora) => `Elke week: ${dias}, om ${hora}.`,
    mensual: (dia, hora) => `Op dag ${dia} van elke maand om ${hora}.`,
    anual: (fecha, hora) => `Eén keer per jaar: op ${fecha} om ${hora}.`,
    general: 'Hij wordt uitgevoerd in elke minuut die aan alle voorwaarden in de tabel voldoet.',
  },
  notas: {
    reinicioHora: (minutos) =>
      `De telling begint elk uur opnieuw: hij wordt uitgevoerd op de minuten ${minutos}.`,
    reinicioDia: (horas) => `De telling begint elke dag opnieuw: hij wordt uitgevoerd om ${horas}.`,
    mesesSinDia: (dia) =>
      `Maanden zonder dag ${dia} worden overgeslagen: dan wordt hij niet uitgevoerd.`,
  },
  campos: {
    minuto: 'Minuut',
    hora: 'Uur',
    diaMes: 'Dag van de maand',
    mes: 'Maand',
    diaSemana: 'Dag van de week',
  },
  partes: {
    todos: 'elke',
    cada: (n) => `om de ${n}`,
    rango: (a, b) => `van ${a} tot en met ${b}`,
    rangoCada: (a, b, n) => `van ${a} tot en met ${b}, om de ${n}`,
  },
  diasAlternativos:
    'Met zowel een dag van de maand als een dag van de week voert cron de taak uit zodra een van de twee klopt.',
  proximas: 'Volgende 5 uitvoeringen',
  zona: (zona) => `In de tijd van deze computer (${zona}).`,
  cambioHorario: 'Die dag wordt de klok verzet',
  nunca:
    'De expressie is goed geschreven, maar die datum bestaat niet (bijvoorbeeld 31 februari): hij wordt nooit uitgevoerd.',
  laravel: 'Voor de Laravel-planner',
  laravelAyuda: 'Plak de regel in routes/console.php en vervang “inspire” door uw eigen opdracht.',
  copiarExpresion: 'Expressie kopiëren',
  copiarLinea: 'Regel kopiëren',
  armar: 'Samenstellen met opties',
  frecuencia: 'Herhaling',
  tipos: {
    minutos: 'Om de zoveel minuten',
    horas: 'Om de zoveel uur',
    diario: 'Elke dag',
    semanal: 'Bepaalde dagen van de week',
    mensual: 'Eén dag van elke maand',
  },
  cadaCuantos: 'Hoe vaak',
  errores: {
    larga: 'De expressie is te lang.',
    campos: (n) =>
      `Een cron-expressie heeft 5 velden, gescheiden door spaties, en hier staan er ${n}. Als het eerste de seconden zijn, haal dat dan weg.`,
    reboot:
      '@reboot wordt uitgevoerd wanneer de computer opstart: er valt geen schema te berekenen.',
    quartz: (campo, texto) =>
      `${campo}: “${texto}” hoort bij een ander formaat (Quartz). Hier wordt klassieke cron gebruikt: vul * of een getal in.`,
    valor: (campo, texto) => `${campo}: “${texto}” wordt niet begrepen.`,
    atajo: (texto) =>
      `“${texto}” is onbekend. De afkortingen zijn @hourly, @daily, @weekly, @monthly en @yearly.`,
    fuera: (campo, texto, minimo, maximo) =>
      `${campo}: ${texto} valt buiten het bereik (van ${minimo} tot en met ${maximo}).`,
    rango: (campo, texto) => `${campo}: in “${texto}” moet het eerste getal het kleinste zijn.`,
    paso: (campo, texto) => `${campo}: de stap in “${texto}” is niet geldig.`,
  },
  privacidad: 'Alles wordt op deze computer berekend.',
};

const pl: TextosCron = {
  tarjeta: {
    nombre: 'Cron',
    descripcion: 'Zrozumieć i ułożyć harmonogram cron oraz zobaczyć najbliższe uruchomienia.',
  },
  claves: 'harmonogram zadanie powtarzanie planowanie terminarz',
  intro:
    'Wyrażenie cron określa, jak często powtarza się zadanie. Wpisz lub wklej swoje i zobacz prostymi słowami, kiedy zostanie uruchomione.',
  expresion: 'Wyrażenie cron',
  marcador: 'Na przykład: */5 * * * *',
  vacio:
    'Wpisz wyrażenie z pięciu pól (minuta, godzina, dzień miesiąca, miesiąc i dzień tygodnia), wybierz przykład albo ułóż je za pomocą opcji poniżej.',
  ejemplos: 'Typowe przykłady',
  significa: 'Co to znaczy',
  resumen: {
    cadaMinuto: 'Co minutę.',
    cadaNMinutos: (n) => `Co ${n} min.`,
    cadaHora: (minuto) => `Co godzinę, w minucie ${minuto}.`,
    cadaNHoras: (n, minuto) => `Co ${n} godz., w minucie ${minuto}.`,
    diario: (hora) => `Codziennie o ${hora}.`,
    semanal: (dias, hora) => `Co tydzień: ${dias}, o ${hora}.`,
    mensual: (dia, hora) => `${dia}. dnia każdego miesiąca o ${hora}.`,
    anual: (fecha, hora) => `Raz w roku: ${fecha} o ${hora}.`,
    general: 'Uruchamia się w każdej minucie, która spełnia wszystkie warunki z tabeli.',
  },
  notas: {
    reinicioHora: (minutos) =>
      `Liczenie zaczyna się od nowa co godzinę: uruchamia się w minutach ${minutos}.`,
    reinicioDia: (horas) => `Liczenie zaczyna się od nowa każdego dnia: uruchamia się o ${horas}.`,
    mesesSinDia: (dia) =>
      `Miesiące, które nie mają dnia ${dia}, są pomijane: wtedy się nie uruchamia.`,
  },
  campos: {
    minuto: 'Minuta',
    hora: 'Godzina',
    diaMes: 'Dzień miesiąca',
    mes: 'Miesiąc',
    diaSemana: 'Dzień tygodnia',
  },
  partes: {
    todos: 'dowolny',
    cada: (n) => `co ${n}`,
    rango: (a, b) => `od ${a} do ${b}`,
    rangoCada: (a, b, n) => `od ${a} do ${b}, co ${n}`,
  },
  diasAlternativos:
    'Gdy podano jednocześnie dzień miesiąca i dzień tygodnia, cron uruchamia zadanie, gdy pasuje którykolwiek z nich.',
  proximas: 'Najbliższe 5 uruchomień',
  zona: (zona) => `Według czasu tego komputera (${zona}).`,
  cambioHorario: 'Tego dnia zmienia się czas',
  nunca:
    'Wyrażenie jest poprawnie zapisane, ale taka data nie istnieje (na przykład 31 lutego): nigdy się nie uruchomi.',
  laravel: 'Dla harmonogramu Laravel',
  laravelAyuda: 'Wklej wiersz do routes/console.php i zamień „inspire” na swoje polecenie.',
  copiarExpresion: 'Kopiuj wyrażenie',
  copiarLinea: 'Kopiuj wiersz',
  armar: 'Ułóż za pomocą opcji',
  frecuencia: 'Powtarzanie',
  tipos: {
    minutos: 'Co kilka minut',
    horas: 'Co kilka godzin',
    diario: 'Codziennie',
    semanal: 'W wybrane dni tygodnia',
    mensual: 'W jeden dzień każdego miesiąca',
  },
  cadaCuantos: 'Jak często',
  errores: {
    larga: 'Wyrażenie jest za długie.',
    campos: (n) =>
      `Wyrażenie cron ma 5 pól oddzielonych spacjami, a tutaj jest ich ${n}. Jeśli pierwsze to sekundy, usuń je.`,
    reboot: '@reboot uruchamia się przy starcie komputera: nie ma harmonogramu do obliczenia.',
    quartz: (campo, texto) =>
      `${campo}: „${texto}” pochodzi z innego formatu (Quartz). Tutaj używany jest klasyczny cron: wpisz * albo liczbę.`,
    valor: (campo, texto) => `${campo}: nie można zrozumieć „${texto}”.`,
    atajo: (texto) =>
      `„${texto}” nie jest znane. Skróty to @hourly, @daily, @weekly, @monthly i @yearly.`,
    fuera: (campo, texto, minimo, maximo) =>
      `${campo}: ${texto} jest poza zakresem (od ${minimo} do ${maximo}).`,
    rango: (campo, texto) => `${campo}: w „${texto}” pierwsza liczba musi być mniejsza.`,
    paso: (campo, texto) => `${campo}: krok w „${texto}” jest nieprawidłowy.`,
  },
  privacidad: 'Wszystko jest obliczane na tym komputerze.',
};

const ru: TextosCron = {
  tarjeta: {
    nombre: 'Cron',
    descripcion: 'Понять и составить расписание cron и увидеть ближайшие запуски.',
  },
  claves: 'расписание задача повтор планировщик запланировать',
  intro:
    'Выражение cron задаёт, как часто повторяется задача. Введите или вставьте своё и увидьте простыми словами, когда оно выполняется.',
  expresion: 'Выражение cron',
  marcador: 'Например: */5 * * * *',
  vacio:
    'Введите выражение из пяти полей (минута, час, день месяца, месяц и день недели), выберите пример или составьте его с помощью параметров ниже.',
  ejemplos: 'Частые примеры',
  significa: 'Что это значит',
  resumen: {
    cadaMinuto: 'Каждую минуту.',
    cadaNMinutos: (n) => `Каждые ${n} мин.`,
    cadaHora: (minuto) => `Каждый час, в минуту ${minuto}.`,
    cadaNHoras: (n, minuto) => `Каждые ${n} ч, в минуту ${minuto}.`,
    diario: (hora) => `Каждый день в ${hora}.`,
    semanal: (dias, hora) => `Каждую неделю: ${dias}, в ${hora}.`,
    mensual: (dia, hora) => `${dia}-го числа каждого месяца в ${hora}.`,
    anual: (fecha, hora) => `Раз в год: ${fecha} в ${hora}.`,
    general: 'Выполняется в каждую минуту, которая подходит под все условия таблицы.',
  },
  notas: {
    reinicioHora: (minutos) =>
      `Отсчёт начинается заново каждый час: выполняется в минуты ${minutos}.`,
    reinicioDia: (horas) => `Отсчёт начинается заново каждый день: выполняется в ${horas}.`,
    mesesSinDia: (dia) =>
      `Месяцы, в которых нет ${dia}-го числа, пропускаются: в них задача не выполняется.`,
  },
  campos: {
    minuto: 'Минута',
    hora: 'Час',
    diaMes: 'День месяца',
    mes: 'Месяц',
    diaSemana: 'День недели',
  },
  partes: {
    todos: 'любое значение',
    cada: (n) => `каждые ${n}`,
    rango: (a, b) => `с ${a} по ${b}`,
    rangoCada: (a, b, n) => `с ${a} по ${b}, каждые ${n}`,
  },
  diasAlternativos:
    'Если заданы и день месяца, и день недели, cron запускает задачу, когда совпадает любой из них.',
  proximas: 'Ближайшие 5 запусков',
  zona: (zona) => `По времени этого компьютера (${zona}).`,
  cambioHorario: 'В этот день переводят часы',
  nunca:
    'Выражение записано верно, но такой даты не существует (например, 31 февраля): оно никогда не выполнится.',
  laravel: 'Для планировщика Laravel',
  laravelAyuda: 'Вставьте строку в routes/console.php и замените «inspire» на свою команду.',
  copiarExpresion: 'Копировать выражение',
  copiarLinea: 'Копировать строку',
  armar: 'Составить с помощью параметров',
  frecuencia: 'Повторение',
  tipos: {
    minutos: 'Раз в несколько минут',
    horas: 'Раз в несколько часов',
    diario: 'Каждый день',
    semanal: 'В некоторые дни недели',
    mensual: 'В один день каждого месяца',
  },
  cadaCuantos: 'Как часто',
  errores: {
    larga: 'Выражение слишком длинное.',
    campos: (n) =>
      `В выражении cron 5 полей, разделённых пробелами, а здесь их ${n}. Если первое поле — секунды, удалите его.`,
    reboot: '@reboot выполняется при включении компьютера: рассчитывать расписание не из чего.',
    quartz: (campo, texto) =>
      `${campo}: «${texto}» относится к другому формату (Quartz). Здесь используется классический cron: укажите * или число.`,
    valor: (campo, texto) => `${campo}: не удалось понять «${texto}».`,
    atajo: (texto) =>
      `«${texto}» неизвестно. Сокращения: @hourly, @daily, @weekly, @monthly и @yearly.`,
    fuera: (campo, texto, minimo, maximo) =>
      `${campo}: ${texto} вне диапазона (от ${minimo} до ${maximo}).`,
    rango: (campo, texto) => `${campo}: в «${texto}» первое число должно быть меньшим.`,
    paso: (campo, texto) => `${campo}: шаг в «${texto}» недопустим.`,
  },
  privacidad: 'Всё вычисляется на этом компьютере.',
};

const tr: TextosCron = {
  tarjeta: {
    nombre: 'Cron',
    descripcion: 'Bir cron zamanlamasını anlayın, oluşturun ve sonraki çalışmalarını görün.',
  },
  claves: 'zamanlama görev tekrar zamanlayıcı takvim',
  intro:
    'Cron ifadesi bir görevin ne sıklıkla tekrarlandığını belirtir. Kendi ifadenizi yazın veya yapıştırın ve ne zaman çalıştığını sade sözlerle görün.',
  expresion: 'Cron ifadesi',
  marcador: 'Örnek: */5 * * * *',
  vacio:
    'Beş alanlı bir ifade yazın (dakika, saat, ayın günü, ay ve haftanın günü), bir örnek seçin veya aşağıdaki seçeneklerle oluşturun.',
  ejemplos: 'Sık kullanılan örnekler',
  significa: 'Ne anlama geliyor',
  resumen: {
    cadaMinuto: 'Her dakika.',
    cadaNMinutos: (n) => `Her ${n} dakikada bir.`,
    cadaHora: (minuto) => `Her saat, ${minuto}. dakikada.`,
    cadaNHoras: (n, minuto) => `Her ${n} saatte bir, ${minuto}. dakikada.`,
    diario: (hora) => `Her gün saat ${hora}.`,
    semanal: (dias, hora) => `Her hafta: ${dias}, saat ${hora}.`,
    mensual: (dia, hora) => `Her ayın ${dia}. günü saat ${hora}.`,
    anual: (fecha, hora) => `Yılda bir kez: ${fecha}, saat ${hora}.`,
    general: 'Tablodaki tüm koşulları sağlayan her dakikada çalışır.',
  },
  notas: {
    reinicioHora: (minutos) => `Sayım her saat yeniden başlar: şu dakikalarda çalışır: ${minutos}.`,
    reinicioDia: (horas) => `Sayım her gün yeniden başlar: şu saatlerde çalışır: ${horas}.`,
    mesesSinDia: (dia) => `${dia}. günü olmayan aylar atlanır: o aylarda çalışmaz.`,
  },
  campos: {
    minuto: 'Dakika',
    hora: 'Saat',
    diaMes: 'Ayın günü',
    mes: 'Ay',
    diaSemana: 'Haftanın günü',
  },
  partes: {
    todos: 'herhangi biri',
    cada: (n) => `her ${n}`,
    rango: (a, b) => `${a} ile ${b} arası`,
    rangoCada: (a, b, n) => `${a} ile ${b} arası, her ${n}`,
  },
  diasAlternativos:
    'Ayın günü ve haftanın günü birlikte verildiğinde cron, ikisinden biri uyduğunda görevi çalıştırır.',
  proximas: 'Sonraki 5 çalışma',
  zona: (zona) => `Bu bilgisayarın saatine göre (${zona}).`,
  cambioHorario: 'O gün saat değişiyor',
  nunca:
    'İfade doğru yazılmış, ancak böyle bir tarih yok (örneğin 31 Şubat): hiçbir zaman çalışmayacak.',
  laravel: 'Laravel zamanlayıcısı için',
  laravelAyuda:
    'Satırı routes/console.php dosyasına yapıştırın ve “inspire” yerine kendi komutunuzu yazın.',
  copiarExpresion: 'İfadeyi kopyala',
  copiarLinea: 'Satırı kopyala',
  armar: 'Seçeneklerle oluştur',
  frecuencia: 'Tekrar',
  tipos: {
    minutos: 'Birkaç dakikada bir',
    horas: 'Birkaç saatte bir',
    diario: 'Her gün',
    semanal: 'Haftanın bazı günleri',
    mensual: 'Her ayın bir günü',
  },
  cadaCuantos: 'Ne sıklıkla',
  errores: {
    larga: 'İfade çok uzun.',
    campos: (n) =>
      `Bir cron ifadesi boşlukla ayrılmış 5 alandan oluşur, burada ise ${n} alan var. İlki saniyeyse onu silin.`,
    reboot: '@reboot bilgisayar açıldığında çalışır: hesaplanacak bir zamanlama yoktur.',
    quartz: (campo, texto) =>
      `${campo}: “${texto}” başka bir biçime (Quartz) aittir. Burada klasik cron kullanılır: * veya bir sayı yazın.`,
    valor: (campo, texto) => `${campo}: “${texto}” anlaşılamadı.`,
    atajo: (texto) =>
      `“${texto}” bilinmiyor. Kısaltmalar: @hourly, @daily, @weekly, @monthly ve @yearly.`,
    fuera: (campo, texto, minimo, maximo) =>
      `${campo}: ${texto} aralık dışında (${minimo} ile ${maximo} arası olmalı).`,
    rango: (campo, texto) => `${campo}: “${texto}” içinde ilk sayı küçük olan olmalıdır.`,
    paso: (campo, texto) => `${campo}: “${texto}” içindeki adım geçerli değil.`,
  },
  privacidad: 'Her şey bu bilgisayarda hesaplanır.',
};

const uk: TextosCron = {
  tarjeta: {
    nombre: 'Cron',
    descripcion: 'Зрозуміти й скласти розклад cron і побачити найближчі запуски.',
  },
  claves: 'розклад завдання повтор планувальник запланувати',
  intro:
    'Вираз cron визначає, як часто повторюється завдання. Введіть або вставте свій і побачте простими словами, коли він виконується.',
  expresion: 'Вираз cron',
  marcador: 'Наприклад: */5 * * * *',
  vacio:
    'Введіть вираз із п’яти полів (хвилина, година, день місяця, місяць і день тижня), виберіть приклад або складіть його за допомогою параметрів нижче.',
  ejemplos: 'Поширені приклади',
  significa: 'Що це означає',
  resumen: {
    cadaMinuto: 'Щохвилини.',
    cadaNMinutos: (n) => `Кожні ${n} хв.`,
    cadaHora: (minuto) => `Щогодини, у хвилину ${minuto}.`,
    cadaNHoras: (n, minuto) => `Кожні ${n} год, у хвилину ${minuto}.`,
    diario: (hora) => `Щодня о ${hora}.`,
    semanal: (dias, hora) => `Щотижня: ${dias}, о ${hora}.`,
    mensual: (dia, hora) => `${dia}-го числа кожного місяця о ${hora}.`,
    anual: (fecha, hora) => `Раз на рік: ${fecha} о ${hora}.`,
    general: 'Виконується кожної хвилини, яка відповідає всім умовам таблиці.',
  },
  notas: {
    reinicioHora: (minutos) =>
      `Відлік починається заново щогодини: виконується у хвилини ${minutos}.`,
    reinicioDia: (horas) => `Відлік починається заново щодня: виконується о ${horas}.`,
    mesesSinDia: (dia) =>
      `Місяці, у яких немає ${dia}-го числа, пропускаються: у них завдання не виконується.`,
  },
  campos: {
    minuto: 'Хвилина',
    hora: 'Година',
    diaMes: 'День місяця',
    mes: 'Місяць',
    diaSemana: 'День тижня',
  },
  partes: {
    todos: 'будь-яке значення',
    cada: (n) => `кожні ${n}`,
    rango: (a, b) => `з ${a} по ${b}`,
    rangoCada: (a, b, n) => `з ${a} по ${b}, кожні ${n}`,
  },
  diasAlternativos:
    'Якщо задано і день місяця, і день тижня, cron запускає завдання, коли збігається будь-який із них.',
  proximas: 'Найближчі 5 запусків',
  zona: (zona) => `За часом цього комп’ютера (${zona}).`,
  cambioHorario: 'Цього дня переводять годинник',
  nunca:
    'Вираз записано правильно, але такої дати не існує (наприклад, 31 лютого): він ніколи не виконається.',
  laravel: 'Для планувальника Laravel',
  laravelAyuda: 'Вставте рядок у routes/console.php і замініть «inspire» на свою команду.',
  copiarExpresion: 'Копіювати вираз',
  copiarLinea: 'Копіювати рядок',
  armar: 'Скласти за допомогою параметрів',
  frecuencia: 'Повторення',
  tipos: {
    minutos: 'Раз на кілька хвилин',
    horas: 'Раз на кілька годин',
    diario: 'Щодня',
    semanal: 'У деякі дні тижня',
    mensual: 'В один день кожного місяця',
  },
  cadaCuantos: 'Як часто',
  errores: {
    larga: 'Вираз задовгий.',
    campos: (n) =>
      `У виразі cron 5 полів, розділених пробілами, а тут їх ${n}. Якщо перше поле — секунди, приберіть його.`,
    reboot: '@reboot виконується під час увімкнення комп’ютера: розкладу для обчислення немає.',
    quartz: (campo, texto) =>
      `${campo}: «${texto}» належить до іншого формату (Quartz). Тут використовується класичний cron: вкажіть * або число.`,
    valor: (campo, texto) => `${campo}: не вдалося зрозуміти «${texto}».`,
    atajo: (texto) =>
      `«${texto}» невідоме. Скорочення: @hourly, @daily, @weekly, @monthly і @yearly.`,
    fuera: (campo, texto, minimo, maximo) =>
      `${campo}: ${texto} поза діапазоном (від ${minimo} до ${maximo}).`,
    rango: (campo, texto) => `${campo}: у «${texto}» перше число має бути меншим.`,
    paso: (campo, texto) => `${campo}: крок у «${texto}» неприпустимий.`,
  },
  privacidad: 'Усе обчислюється на цьому комп’ютері.',
};

const zh: TextosCron = {
  tarjeta: {
    nombre: 'Cron',
    descripcion: '看懂并组合 cron 计划，查看接下来的执行时间。',
  },
  claves: '计划 定时 任务 重复 调度',
  intro: 'cron 表达式说明任务多久重复一次。输入或粘贴您的表达式，即可用通俗的话看到它何时执行。',
  expresion: 'cron 表达式',
  marcador: '例如：*/5 * * * *',
  vacio:
    '请输入由五个字段（分钟、小时、日期、月份和星期）组成的表达式，选择一个示例，或用下面的选项组合。',
  ejemplos: '常用示例',
  significa: '含义',
  resumen: {
    cadaMinuto: '每分钟。',
    cadaNMinutos: (n) => `每 ${n} 分钟。`,
    cadaHora: (minuto) => `每小时的第 ${minuto} 分钟。`,
    cadaNHoras: (n, minuto) => `每 ${n} 小时，在第 ${minuto} 分钟。`,
    diario: (hora) => `每天 ${hora}。`,
    semanal: (dias, hora) => `每周：${dias}，${hora}。`,
    mensual: (dia, hora) => `每月 ${dia} 日 ${hora}。`,
    anual: (fecha, hora) => `每年一次：${fecha} ${hora}。`,
    general: '在满足表中全部条件的每一分钟执行。',
  },
  notas: {
    reinicioHora: (minutos) => `每小时重新计数：在这些分钟执行：${minutos}。`,
    reinicioDia: (horas) => `每天重新计数：在这些时刻执行：${horas}。`,
    mesesSinDia: (dia) => `没有 ${dia} 日的月份会被跳过：那些月份不执行。`,
  },
  campos: {
    minuto: '分钟',
    hora: '小时',
    diaMes: '日期',
    mes: '月份',
    diaSemana: '星期',
  },
  partes: {
    todos: '任意',
    cada: (n) => `每隔 ${n}`,
    rango: (a, b) => `从 ${a} 到 ${b}`,
    rangoCada: (a, b, n) => `从 ${a} 到 ${b}，每隔 ${n}`,
  },
  diasAlternativos: '同时指定日期和星期时，只要其中一个符合，cron 就会执行任务。',
  proximas: '接下来的 5 次执行',
  zona: (zona) => `按本机时间（${zona}）显示。`,
  cambioHorario: '当天时间有调整',
  nunca: '表达式写法正确，但这个日期不存在（例如 2 月 31 日）：它永远不会执行。',
  laravel: '用于 Laravel 调度器',
  laravelAyuda: '把这一行粘贴到 routes/console.php，并把“inspire”换成您的命令。',
  copiarExpresion: '复制表达式',
  copiarLinea: '复制这一行',
  armar: '用选项组合',
  frecuencia: '重复方式',
  tipos: {
    minutos: '每隔几分钟',
    horas: '每隔几小时',
    diario: '每天',
    semanal: '每周的某几天',
    mensual: '每月的某一天',
  },
  cadaCuantos: '间隔',
  errores: {
    larga: '表达式太长。',
    campos: (n) =>
      `cron 表达式由 5 个用空格分隔的字段组成，这里有 ${n} 个。如果第一个是秒，请删掉。`,
    reboot: '@reboot 在电脑开机时执行：没有可计算的时间。',
    quartz: (campo, texto) =>
      `${campo}：“${texto}”属于另一种格式（Quartz）。这里使用标准 cron：请填 * 或数字。`,
    valor: (campo, texto) => `${campo}：无法理解“${texto}”。`,
    atajo: (texto) =>
      `无法识别“${texto}”。可用的简写有 @hourly、@daily、@weekly、@monthly 和 @yearly。`,
    fuera: (campo, texto, minimo, maximo) =>
      `${campo}：${texto} 超出范围（应在 ${minimo} 到 ${maximo} 之间）。`,
    rango: (campo, texto) => `${campo}：“${texto}”中第一个数字应较小。`,
    paso: (campo, texto) => `${campo}：“${texto}”中的间隔无效。`,
  },
  privacidad: '全部在本机计算。',
};

export const textosCron = { es, en, fr, pt, de, hi, id, it, ja, ko, nl, pl, ru, tr, uk, zh };
