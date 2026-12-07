import type { TextosRetos } from './tipos';

/** Explicaciones y preguntas de los retos en este idioma, traducidas del inglés. */
export const retosUk: TextosRetos = {
  'js-typeof-null': {
    explicacion:
      'typeof null повертає «object»: це історична помилка JavaScript, яку зберігають заради сумісності.',
  },
  'js-suma-texto': {
    explicacion:
      'Якщо один з операндів + є рядком, + виконує конкатенацію: 1 стає «1», і результат — «12».',
  },
  'js-length': {
    explicacion: 'length — це кількість елементів: 3. Індекси йдуть від 0 до 2.',
  },
  'js-join': {
    explicacion:
      'join об’єднує елементи в один рядок із заданим роздільником. split робить навпаки (для рядка).',
  },
  'js-const': {
    explicacion:
      'Константу (const) не можна перепризначити: рядок 2 викликає TypeError. Використовуйте let, якщо значення змінюється.',
  },
  'js-coma-flotante': {
    explicacion:
      'Числа зберігаються у двійковому форматі з рухомою комою: 0.1 + 0.2 дає 0.30000000000000004, тож це не дорівнює 0.3.',
  },
  'js-sort': {
    explicacion:
      'sort() без функції порівнює елементи як рядки: «10» стоїть перед «2». Для чисел: sort((a, b) => a - b).',
  },
  'js-bloque': {
    explicacion:
      'let має блочну область видимості: x всередині фігурних дужок — це інша змінна. Зовні вона й надалі дорівнює 5.',
  },
  'js-filter': {
    explicacion:
      'filter повертає новий масив з елементами, що задовольняють умову. map перетворив би всі елементи, а find повертає лише перший.',
  },
  'js-undefined-prop': {
    explicacion:
      'usuario.direccion дорівнює undefined, а читання .calle з undefined викликає TypeError. usuario.direccion?.calle цього уникає.',
  },
  'js-multiplica-texto': {
    explicacion:
      'На відміну від +, оператор * завжди перетворює значення на числа: «5» * «2» дорівнює 10.',
  },
  'js-typeof-nan': {
    explicacion:
      'NaN («не число»), як не дивно, є значенням типу number. Щоб його виявити, використовуйте Number.isNaN().',
  },
  'js-var-timeout': {
    explicacion:
      'var не створює окрему змінну для кожної ітерації: коли спрацьовують setTimeout, цикл уже завершився, і i дорівнює 3. З let було б виведено 0 1 2.',
  },
  'js-microtarea': {
    explicacion:
      'then виконаного промісу виконується як мікрозавдання, коли поточний код завершується: спочатку a і c, потім b.',
  },
  'js-spread': {
    explicacion:
      'Синтаксис розгортання (...) копіює властивості original; edad, записане після нього, перезаписує значення.',
  },
  'js-await': {
    explicacion:
      'Функція async повертає проміс: у рядку 4 бракує await (const valor = await cargar();). Без нього виводиться «[object Promise]1».',
  },
  'py-len': {
    explicacion: 'len рахує символи рядка: h, o, l, a — це 4.',
  },
  'py-division-entera': {
    explicacion:
      '// — це цілочисельне ділення (округлення вниз): 7 // 2 дорівнює 3. Звичайне ділення 7 / 2 дало б 3.5.',
  },
  'py-repetir': {
    explicacion: 'Множення рядка на ціле число повторює його: «ab» тричі.',
  },
  'py-append': {
    explicacion:
      'append додає елемент у кінець списку. У списків Python немає push; add належить множинам, а insert потребує ще й позиції.',
  },
  'py-dos-puntos': {
    explicacion: 'Бракує двокрапки наприкінці if (рядок 2): if edad >= 18:',
  },
  'py-indice-negativo': {
    explicacion: 'Від’ємні індекси відлічуються з кінця: -1 — це останній елемент.',
  },
  'py-bool-vacio': {
    explicacion: 'Порожній рядок у Python вважається хибним, як і 0, None, [] та {}.',
  },
  'py-potencia': {
    explicacion: '** — це піднесення до степеня. У Python ^ — це побітове XOR, а не степінь.',
  },
  'py-str-int': {
    explicacion:
      'Не можна додати рядок і ціле число (TypeError у рядку 4). Використовуйте f"Total: {total}" або str(total).',
  },
  'py-flotante': {
    explicacion:
      'Як і в більшості мов, 0.1 + 0.2 дає 0.30000000000000004. Щоб порівнювати десяткові числа, використовуйте math.isclose().',
  },
  'py-comprension-if': {
    explicacion: 'i % 2 дорівнює 1 (істина) для непарних чисел: від 0 до 4 залишаються 1 і 3.',
  },
  'py-sorted': {
    explicacion:
      'sorted() повертає новий список і не чіпає початковий. numeros.sort() змінив би його (і повернув би None).',
  },
  'py-defecto-mutable': {
    explicacion:
      'Типове значення [] створюється лише один раз, під час оголошення функції, і є спільним для всіх викликів. Використайте lista=None і створюйте список усередині.',
  },
  'py-referencia': {
    explicacion:
      'b = a не копіює список: обидва імені вказують на той самий список. Щоб скопіювати його, використайте a.copy() або list(a).',
  },
  'py-items': {
    explicacion:
      'items() повертає пари (ключ, значення), які розпаковуються в nombre та edad. entries у Python не існує.',
  },
  'py-global': {
    explicacion:
      'Через присвоєння contador усередині функції Python вважає змінну локальною, тож рядок 3 читає її до того, як вона отримала значення (UnboundLocalError). Потрібно global contador.',
  },
  'php-strlen': {
    explicacion: 'strlen повертає довжину рядка: 4.',
  },
  'php-suma-texto': {
    explicacion:
      'У PHP + завжди означає додавання: числовий рядок «5» перетворюється на 5. Для об’єднання рядків використовують крапку (.).',
  },
  'php-interpolacion': {
    explicacion:
      'У подвійних лапках PHP підставляє значення змінних. З одинарними лапками вивелося б «Hola $nombre».',
  },
  'php-count': {
    explicacion:
      'count() рахує елементи масиву. strlen призначена для рядків; length і size — не функції PHP.',
  },
  'php-punto-y-coma': {
    explicacion:
      'Бракує крапки з комою наприкінці рядка 2. PHP повідомляє про рядок 3 («unexpected token echo»), бо саме там помічає проблему.',
  },
  'php-division': {
    explicacion:
      '/ повертає дробове число, якщо ділення не націло: 2.5. Для цілочисельного ділення використовуйте intdiv(10, 4).',
  },
  'php-comparacion-8': {
    explicacion:
      'Починаючи з PHP 8, під час порівняння числа з нечисловим рядком порівнюються як рядки: «0» не дорівнює «a». У PHP 7 було true.',
  },
  'php-precedencia-punto': {
    explicacion:
      'Починаючи з PHP 8, + і - мають вищий пріоритет, ніж крапка: спочатку обчислюється 3 + 2, а потім результат приєднується. У PHP 7 це була помилка типу.',
  },
  'php-array-filter': {
    explicacion:
      '=== порівнює значення й тип: парні числа дають остачу 0. Одне = було б присвоєнням і тут є синтаксичною помилкою.',
  },
  'php-argumentos': {
    explicacion:
      'doble() потребує один аргумент, а в рядку 5 її викликано без жодного: ArgumentCountError.',
  },
  'php-repeat': {
    explicacion:
      'str_repeat повторює «ab» двічі, а strtoupper перетворює «c» на велику літеру; крапка їх об’єднує.',
  },
  'php-referencia-foreach': {
    explicacion:
      'Після першого foreach $v усе ще є посиланням на $a[2]. Другий foreach записує в $a[2] кожне значення: 1, потім 2, а потім його саме (2). Після foreach за посиланням виконуйте unset($v).',
  },
  'php-intdiv': {
    explicacion:
      'intdiv(7, 2) дорівнює 3, а % має вищий пріоритет, ніж крапка: 7 % 3 дорівнює 1. Результат — «3 1».',
  },
  'php-null-coalescing': {
    explicacion:
      '?? повертає значення ліворуч, якщо воно існує і не дорівнює null; інакше — значення праворуч.',
  },
  'php-promocion': {
    explicacion:
      'Підвищення властивостей конструктора (PHP 8) оголошує й присвоює $x, щойно ви вказуєте видимість: public int $x.',
  },
  'php-privada': {
    explicacion:
      'Властивість є private: поза класом її не можна прочитати (рядок 6, «Cannot access private property»). Додайте метод getNombre() або зробіть її public.',
  },
  'sql-count': {
    explicacion: 'COUNT(*) рахує всі рядки, зокрема й ті, що містять NULL: 4.',
  },
  'sql-where': {
    explicacion: 'WHERE залишає лише рядки з Cali: рядок Luis.',
  },
  'sql-count-distinct': {
    explicacion: 'DISTINCT прибирає повтори: Bogotá, Cali і Medellín — це 3.',
  },
  'sql-completa-where': {
    explicacion:
      'WHERE фільтрує рядки. HAVING фільтрує групи (після GROUP BY); IF і WHEN тут не вживаються.',
  },
  'sql-order-by': {
    explicacion: 'Бракує BY: правильно ORDER BY nombre (рядок 4).',
  },
  'sql-count-columna': {
    explicacion: 'COUNT(стовпець) пропускає NULL: у Juan немає віку, тож результат — 3.',
  },
  'sql-group-by': {
    explicacion:
      'GROUP BY створює одну групу на кожне місто; у Bogotá 2 клієнти, тож воно стоїть першим за сортування за спаданням.',
  },
  'sql-igual-null': {
    explicacion:
      'Ніщо не дорівнює NULL (навіть сам NULL): порівняння дає «невідомо», і жоден рядок не повертається. Пишіть WHERE edad IS NULL.',
  },
  'sql-avg': {
    explicacion: 'AVG ігнорує NULL: (30 + 25 + 41) / 3 = 32. Деякі СУБД показують це як 32.0.',
  },
  'sql-having': {
    explicacion:
      'Щоб відфільтрувати за результатом агрегатної функції (COUNT) після GROUP BY, використовують HAVING.',
  },
  'sql-coalesce': {
    explicacion:
      'COALESCE повертає перше значення, що не є NULL: вік Juan дорівнює NULL, тож результат — 0.',
  },
  'sql-join-suma': {
    explicacion:
      'JOIN поєднує кожне замовлення з його клієнтом; Ana має два замовлення (100 + 50), і в неї найбільша сума.',
  },
  'sql-left-join': {
    explicacion:
      'LEFT JOIN зберігає всіх клієнтів: Ana з’являється двічі (два замовлення), а Luis, Eva і Juan — по одному разу: 5 рядків.',
  },
  'sql-in-subconsulta': {
    explicacion:
      'Підзапит повертає кілька рядків (1, 1, 3): потрібен IN. З = більшість СУБД видають помилку, бо очікують одне значення.',
  },
  'sql-agregado-where': {
    explicacion:
      'Агрегатні функції не можна використовувати у WHERE (рядок 3). Скористайтеся підзапитом: WHERE edad > (SELECT AVG(edad) FROM clientes).',
  },
  'sql-group-by-columna': {
    explicacion:
      'nombre не входить до GROUP BY і не міститься в агрегатній функції (рядок 1): PostgreSQL і MySQL (з ONLY_FULL_GROUP_BY, типовий режим) відхиляють такий запит. SQLite його дозволяє, але ім’я, яке він обирає, довільне.',
  },
  'git-init': {
    explicacion: 'git init створює папку .git з порожнім репозиторієм.',
    pregunta: 'Яка команда створює новий репозиторій у поточній папці?',
  },
  'git-status': {
    explicacion:
      'git status коротко показує стан: непідготовлені й підготовлені зміни та нові файли.',
    pregunta: 'Яка команда показує, які файли змінилися і які підготовлено до коміту?',
  },
  'git-commit-m': {
    explicacion: '-m (або --message) задає повідомлення без відкриття редактора.',
    pregunta: 'Створіть коміт із повідомленням в одному рядку:',
  },
  'git-push': {
    explicacion:
      'git push надсилає ваші коміти до віддаленого репозиторію. pull і fetch роблять навпаки: завантажують.',
    pregunta: 'Яка команда завантажує ваші коміти у віддалену гілку?',
  },
  'git-switch-c': {
    explicacion:
      'git switch -c створює гілку й одразу перемикається на неї. З checkout це було git checkout -b.',
    pregunta: 'Створіть гілку й перемкніться на неї одним кроком:',
  },
  'git-fetch': {
    explicacion: 'fetch лише завантажує; pull — це fetch + merge (або rebase).',
    pregunta: 'Яка команда завантажує зміни з віддаленого репозиторію БЕЗ злиття з вашою гілкою?',
  },
  'git-restore': {
    explicacion:
      'git restore файл повертає файл до підготовленої версії або до останнього коміту. reset --hard скасував би УСЮ роботу.',
    pregunta: 'Скасуйте НЕпідготовлені зміни в app.js:',
  },
  'git-restore-staged': {
    explicacion: '--staged лише прибирає файл із підготовлених; зміни залишаються в робочій папці.',
    pregunta: 'Приберіть app.js із області підготовки, не втративши його змін:',
  },
  'git-stash': {
    explicacion: 'git stash відкладає їх убік; git stash pop повертає їх назад.',
    pregunta: 'Відкладіть незавершені зміни, щоб перемкнути гілку, і поверніть їх пізніше:',
  },
  'git-log-oneline': {
    explicacion:
      '--oneline показує короткий id і заголовок кожного коміту. -1 показав би лише останній.',
    pregunta: 'Перегляньте історію, по одному рядку на коміт:',
  },
  'git-reset-soft': {
    explicacion:
      '--soft переміщує гілку на один коміт назад і залишає зміни підготовленими. --hard видалив би їх; revert створив би ще один коміт.',
    pregunta: 'Скасуйте останній (ще не опублікований) коміт, зберігши його зміни підготовленими:',
  },
  'git-revert': {
    explicacion:
      'revert створює новий коміт із протилежними змінами: спільна історія не змінюється, тож ніхто не втрачає роботу.',
    pregunta: 'Скасуйте ВЖЕ опублікований коміт, не переписуючи історію:',
  },
  'git-resuelto': {
    explicacion:
      'git add готує розв’язану версію; потім git commit (або git merge --continue) завершує злиття.',
    pregunta:
      'Після редагування файлу з конфліктом під час злиття: що позначає його як розв’язаний?',
  },
  'git-amend': {
    explicacion:
      '--amend замінює останній коміт; не використовуйте його для комітів, які вже поширено.',
    pregunta: 'Змініть повідомлення останнього (ще не опублікованого) коміту:',
  },
  'git-cherry-pick': {
    explicacion: 'cherry-pick застосовує зміни цього коміту як новий коміт у вашій гілці.',
    pregunta: 'Перенесіть один коміт з іншої гілки в поточну:',
  },
  'git-diff-staged': {
    explicacion:
      'Простий git diff порівнює робочу папку з підготовленими змінами; --staged (або --cached) порівнює підготовлені зміни з останнім комітом.',
    pregunta: 'Подивіться, що змінилося між підготовленими змінами й останнім комітом:',
  },
};
