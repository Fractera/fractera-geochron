// @local — the live day diagram in Russian (core step 988): Claire's Thursday morning 17.12 (data/services/s1f03/reports/claire-report-ru.md
// §2; the places' points from geochron-landing/events.ru.json; the road by version-1 sources — ROAD17 of the approved mock) and every word
// the diagram says. Its English twin is flow-en.ts (step 988-fin); the islands read the visitor's set through flow-words.ts.
import type { Day, PriceWords, Src } from "./flow-engine"

const pl = (n: number, one: string, few: string, many: string) => (n % 10 === 1 && n % 100 !== 11 ? one : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14) ? few : many)
export const minutes = (n: number) => `${n} ${pl(n, "минута", "минуты", "минут")}`
export const hm = (n: number) => (n < 60 ? `${n} мин` : `${Math.floor(n / 60)} ч${n % 60 ? ` ${n % 60} мин` : ""}`)

export const DAY: Day = {
  name: "чт 17.12", arrive0: "08:51", t0: "08:40", t1: "14:30",
  places: ["PR2", "TYR", "OFC", "PHO", "LAW", "HOM"],
  pl: [
    { code: "PR2", name: "Дом на продажу #16", nom: "дом #16", loc: "у дома #16", dat: "к просмотру дома", gen: "дома #16", color: "#FDBA74", icon: "key", ll: [51.5565, -0.103], addr: "Highbury Hill" },
    { code: "TYR", name: "Шиномонтаж", nom: "шиномонтаж", loc: "в шиномонтаже", dat: "к шиномонтажу", gen: "шиномонтажа", color: "#7DD3FC", icon: "wrench", ll: [51.553, -0.113], addr: "Holloway Road" },
    { code: "OFC", name: "Офис", nom: "офис", loc: "в офисе", dat: "к разбору в офисе", gen: "офиса", color: "#C4B5FD", icon: "office", ll: [51.526, -0.0855], addr: "Шордич" },
    { code: "PHO", name: "Фотостудия", nom: "студия", loc: "в студии", dat: "к фотосессии", gen: "студии", color: "#F9A8D4", icon: "camera", ll: [51.5228, -0.104] },
    { code: "LAW", name: "Юрист", nom: "юрист", loc: "у юриста", dat: "к юристу", gen: "юриста", color: "#FDE68A", icon: "scale", ll: [51.516, -0.117], addr: "Холборн" },
    { code: "HOM", name: "Дом", nom: "дом", loc: "дома", dat: "домой", gen: "дома", color: "#86EFAC", icon: "home", ll: [51.5525, -0.0985] },
  ],
  deeds: [
    { id: "view", name: "Просмотр дома #16", low: "просмотр дома", place: "PR2", kind: "Anchor", s: "08:55", e: "09:15", pin: true, project: "Покупка дома" },
    { id: "tyre", name: "Замена колёс", low: "колёса", place: "TYR", kind: "Hold", s: "09:25", e: "10:20", slot: true, project: "Зимние колёса" },
    { id: "ceo", name: "Видеозвонок с CEO", low: "созвон с CEO", place: "TYR", kind: "Compatible", s: "09:30", e: "10:10", project: "Дорожная карта" },
    { id: "mom", name: "Звонок маме про мастера", low: "звонок маме", place: "TYR", kind: "Compatible", s: "10:12", e: "10:15", before: "10:30", project: "Ремонт шкафа" },
    { id: "review", name: "Квартальный разбор", low: "разбор", place: "OFC", kind: "Anchor", s: "10:45", e: "11:45", project: "Дорожная карта" },
    { id: "lead", name: "Один на один с лидом дизайна", low: "встреча с лидом", place: "OFC", kind: "Anchor", s: "11:50", e: "12:10" },
    { id: "photo", name: "Фотосессия для LinkedIn", low: "фотосессия", place: "PHO", kind: "Anchor", s: "12:30", e: "13:25", project: "Портфолио LinkedIn" },
    { id: "law", name: "Юрист: условия по дому", low: "юрист", place: "LAW", kind: "Anchor", s: "13:50", e: "14:25", project: "Покупка дома" },
    { id: "master", name: "Мастер чинит шкаф", low: "мастер", place: "HOM", kind: "Auto", s: "10:30", e: "12:30", note: "впускает мама", project: "Ремонт шкафа" },
  ],
  // a deed of another day the «+ Добавить событие» chat can bring here (Friday 18.12, office, 13:35–14:25)
  future: { board: { id: "board", name: "Board pack: подписать продуктовый раздел", low: "board pack", place: "OFC", kind: "Anchor", s: "13:35", e: "14:25", from: "пт 18.12" } },
  slots: [{ s: "09:10", e: "10:10" }, { s: "09:25", e: "10:20" }],
  // version-1 sources: the studio has no address («студия в Клеркенуэлле»), so a road touching it is 30 minutes unless the person said
  // otherwise — and on 15.12 she said office → studio «минут 14»
  road: {
    "PR2>TYR": { src: "line", how: "машина" },
    "TYR>OFC": { src: "line", how: "машина" },
    "OFC>PHO": { src: "hand", m: 14, how: "автобус 243", date: "15.12", said: "от офиса до студии на 243-м минут 14", kind: "обычно" },
    "PHO>LAW": { src: "none", m: 30, how: "автобус 243", noAddr: "PHO" },
  },
}

// the sources' icons as in the approved «Точность» section (⚡ is the alarm, never a source; the API is 📡)
export const SRC_I: Record<Src, string> = { line: "📐", none: "⏱", hand: "✋", note: "✋", trips: "🚶", maps: "🗺", api: "📡" }
export const SRC_G: Record<Src, string> = { line: "по прямой", none: "без адреса", hand: "вручную", note: "вручную", trips: "по поездкам", maps: "по картам", api: "по API" }
export const SRC_H: Record<Src, string> = { line: "по прямой", none: "без адреса", hand: "ваша оценка", note: "ваша заметка", trips: "по вашим поездкам", maps: "по картам, без пробок", api: "API с пробками" }

export const PRICE: PriceWords = {
  added: (low, from, at, loc) => `${low}: ${from} → чт ${at} ${loc}, рядом с разбором, под вашу ответственность`,
  moved: (low, a, b) => `${low}: ${a} → ${b}`,
  dur: (low, a, b) => `${low}: ${hm(a)} → ${hm(b)}`,
  away: (low) => `на другой день перенесено: ${low}`,
  stayEnd: (nom, a, b) => `${nom} до ${a} вместо ${b}`,
  road: (from, to, a, b, src, m) => `дорога ${from} → ${to}: ${a} → ${b} мин, ${SRC_G[src]}, запас ${m} мин`,
  margin: (from, to, a, b) => `запас ${from} → ${to}: ${a} → ${b} мин`,
  deficit: (dat, n) => `${dat} не успеваете на ${minutes(n)}`,
  late: (low, at, before) => `${low} в ${at}, а мастер приходит в ${before}`,
  fine: "день сходится",
}

export const KIND_H: Record<string, string> = { Anchor: "нужны вы лично", Hold: "ждёт вас на месте, можно заниматься другим", Compatible: "можно параллельно", Auto: "идёт без вас" }

/** every other word of the diagram */
export const UI = {
  top: "Геохрон · кластер + нить", city: "Лондон", title: "Кластер пребывания + нить Марея",
  prevDay: "Предыдущий день", nextDay: "Следующий день", fri: "пт 18.12", friTitle: "Пятница, 18 декабря",
  friMoved: (names: string) => `Перенесено сюда: ${names}. Время на пятницу Геохрон предложит при пересчёте, а применит его проект.`,
  friNone: "Сюда пока ничего не перенесено.", back: "← К четвергу",
  tabs: [["naive", "Наивно (паутина)", "Наивно"], ["cluster", "Кластер (рек.)", "Кластер"], ["deeds", "По делам", "По делам"]] as [string, string, string][],
  undo: "Отменить", reset: "План Геохрона", replan: "Перепланировать день",
  stNodur: (n: number) => `У ${n} ${pl(n, "дела", "дел", "дел")} нет длительности. Пока её не задать, Геохрон не планирует день`,
  stNaive: (n: number) => `Обычный календарь видит здесь ${n} ${pl(n, "конфликт", "конфликта", "конфликтов")}: он думает, что вы нужны в каждом деле лично`,
  stStale: "Вы изменили день. Нажмите «Перепланировать день», и Геохрон всё пересчитает",
  stDeficit: (dat: string, n: number) => `Не успеваете ${dat} на ${minutes(n)}`,
  stLate: (name: string, at: string, before: string) => `${name} в ${at}, а мастер приходит в ${before}`,
  stThin: (n: number) => `Утро сходится, но в ${n} ${pl(n, "месте", "местах", "местах")} запас тонкий`,
  stOk: "Утро сходится: на каждом переезде есть запас",
  road: "Дорога:", walk: "Уточнить дорогу",
  foldPlaces: "Свернуть места", showPlaces: "Показать места",
  cluster: (n: number) => `Кластер ×${n}`, clusterPill: (code: string, a: string, b: string, n: number) => `Кластер ${code} [${a}–${b}] · ×${n}`,
  add: "Добавить событие",
  locks: { pin: "закреплено", override: "под вашу ответственность" },
  // the right drawer
  close: "Закрыть", drawer: { deed: "Событие", leg: "Переезд", add: "Новое событие", price: "Итог пересчёта", road: "Уточнить дорогу" },
  tab: { desc: "Описание", chat: "Чат", map: "Карта", art: "Артефакт" },
  how: "Как вы нужны", with: "Вместе с ним", alone: "ничего, это дело одно", project: "Проект", lock: "Замок",
  lockPin: "время закреплено вами", lockOver: "под вашу ответственность", due: "Срок", dueText: (t: string) => `до ${t}, пока не пришёл мастер`,
  slots: "Окна шиномонтажа", slot: (s: string, n: number) => `${s} · ${n} мин`,
  wordsHint: "Перенести его в другую группу или поменять главное в дне можно словами в чате дела: Геохрон пересчитает день и покажет цену.",
  toDay: "Перенести на другой день", pickDay: "Выберите день", toDayAt: (d: string) => `Перенести на ${d}`,
  askMove: (name: string, d: string) => `Перенести «${name}» на ${d}?`,
  askMoveP: (d: string, project?: string) => `Дело уйдёт с этого дня. Время на ${d} Геохрон предложит при пересчёте, а применит его проект${project ? ` «${project}»` : ""}.`,
  cancel: "Отмена", move: "Перенести",
  // durations (road TZ §12; his 2844, 2858; live recompute 2906)
  dur: "Длительность", durNone: "Не задана: пока стоит 30 минут, и день не планируется",
  durOf: (n: number, mine: boolean) => `${hm(n)}, ${mine ? "задано вами" : "из проекта"}`,
  durChip: (n: number) => `${n} мин`, durH1: "1 ч", durH8: "8 ч", durSlider: "Длительность от 1 до 8 часов, шаг 15 минут",
  durPrice: "Цена решения", durUndo: "Отменить",
  // the edge
  margin: (n: number) => `Запас ${minutes(n)}`, thin: (n: number) => `Запас всего ${minutes(n)}`, late: (n: number) => `Не успеваете на ${minutes(n)}`,
  staleHead: "День изменён. Запас Геохрон посчитает после «Перепланировать день»",
  whyLate: (name: string, at: string, n: number) => `${name} заканчивается в ${at}, а ехать ${minutes(n)}.`,
  whyThin: (src: string) => `Меньше 10 минут перед делом, где вы нужны лично, а дорога посчитана ${src}.`,
  whyOk: "Можно ехать спокойно.",
  leave: "Выезд", way: "В пути", arrive: "Приезд", wayIs: (n: number, src: string) => `${minutes(n)}, ${src}`, arriveAt: (a: string, s: string) => `${a}, начало в ${s}`,
  origin: "Откуда минуты",
  oLine: (k: string) => `${k} км × 1,3 на изгибы улиц ÷ 20 км/ч. Без пробок, светофоров и стоянки.`, oLineB: "📐 По прямой",
  oNone: (name: string) => `у места «${name}» нет адреса, поэтому ровно 30 минут. Пришлите адрес в Telegram, и я посчитаю.`, oNoneB: "⏱ Без адреса",
  oHand: (date?: string) => `✋ Ваша оценка${date ? ` от ${date}` : ""}`, oScope: { today: ", только на сегодня", always: ", для этой дороги всегда" },
  oNote: (date?: string) => `✋ Ваша заметка от ${date}`, oNoteH: (why: string, kind: string, m: number, was: number, ask: string) => `${why[0].toUpperCase()}${why.slice(1)}, ${kind}: ${minutes(m)} вместо ${was}. ${ask} спрошу, идёт ли ещё ${why}.`,
  oHist: (date: string, day: string) => [[date, "записана в чате ребра"], [day, "применена к этому дню"]] as [string, string][],
  api: "Проверка через API — в следующей версии",
  // the road walk (road TZ §6)
  walkNone: "Грубых переездов нет", walkNoneP: "Минуты каждого переезда взяты из ваших слов, поездок или карт.",
  walkOf: (i: number, n: number) => `Переезд ${i} из ${n}`, walkDone: "Готово", walkN: (n: number, m: number) => `Уточнено ${n} из ${m}`,
  walkAlways: "всегда", walkToday: "только сегодня", walkSkipped: "пропущено",
  walkStale: "День изменён. Запасы Геохрон пересчитает по кнопке.",
  walkLine: (n: number) => `По прямой: около ${minutes(n)}`, walkNoneSrc: (n: number) => `Без адреса: ровно ${minutes(n)}`,
  walkLineP: (k: string) => `${k} км по прямой, формула не знает ни пробок, ни светофоров.`, walkNoAddrP: (name: string) => `У места «${name}» нет адреса, считать не из чего.`,
  walkAsk: "Сколько обычно едете?", walkOwn: "Своё", walkSkip: "Пропустить", walkOwnPh: "мин", walkOwnL: "Своё число минут", walkOk: "Готово",
  walkSay: "или скажите словами", walkAddr: "Или пришлите адрес в Telegram, и Геохрон посчитает сам.",
  walkScope: (n: number) => `${minutes(n)}. Так всегда или только сегодня?`, walkAlwaysB: "Так всегда", walkTodayB: "Только сегодня",
  walkScopeH: "«Так всегда» станет заметкой для этой дороги в обе стороны. «Только сегодня» забудется после поездки.",
  // the add-event chat (stills fl-d1, fl-d2)
  addT: "Добавить событие", addP: "В продукте здесь открывается обычный чат с вашим проектом в Telegram, а первое сообщение пишет Геохрон.",
  addFirst: (name: string, a: string, b: string, free: string[]) => `Вы в группе «${name}», чт 17.12, ${a}–${b}.${free.length ? ` Свободно ${free.join(" и ")}.` : ""} Что сюда добавить?`,
  addMe1: "Хочу подписать здесь board pack, а не в пятницу.",
  addAi1: "Board pack стоит в пятницу, 13:35–14:25, тоже в офисе. В четверг свободного времени в офисе меньше, чем ему нужно, значит, подписывать придётся во время разбора. А это пара «только раздельно»: и разбору, и подписи нужны ваши глаза и внимание. Я бы оставил его в пятнице.",
  addMe2: "Под мою ответственность.",
  addAi2: "Хорошо. Ставлю board pack в четверг в офисе, рядом с разбором, с пометкой «под вашу ответственность». Подтвердите.",
  addAi2Done: "Готово: board pack в четверг в офисе, рядом с разбором. Отметил «под вашу ответственность» и спорить больше не буду.",
  addGo: "Перенести сюда под мою ответственность", addElse: "Пример разговора есть у группы «Офис»: там Клэр переносит сюда board pack из пятницы.",
  geo: "Геохрон", agent: "Агент",
  priceL: "Цена решения,",
  // the chats
  chatPh: { deed: "Написать в дело…", leg: "Написать Геохрону…" }, send: "Отправить", msg: "Сообщение",
  busy: { deed: "дополняет", leg: "Геохрон читает ответ" },
  matter: { title: "Зимние колёса", sub: "Личный Штаб · Машина · в работе" },
  matterFeed: [["day", "12 ноября"], ["out", "Надо поменять колёса на зимние до морозов, на Рождество едем в Котсуолдс.", "19:04"],
    ["in", "Записал: шиномонтаж на Holloway Road, четверг 17 декабря, 09:10, на час. Зимние шины лежат у них на хранении с весны.", "19:05"],
    ["day", "Вчера"], ["in", "Геохрон предложил сдвинуть запись на 09:25 ради просмотра дома #16 в 08:55, мастер согласен. Работа займёт 55 минут.", "16:12"],
    ["day", "Сегодня"]] as string[][],
  matterHint: "Кстати, хорошо бы заменить фильтр в салоне, потому что много пыли",
  matterReply: "Добавил в событие: салонный фильтр. Скажите мастеру сейчас, пока машина на подъёмнике. Обычно это минут десять, к 10:20 он успеет всё.",
  matterChip: "Артефакт события обновлён: + Салонный фильтр", matterPlain: "Записал в дело.",
  otherMatter: (project?: string) => `Чат дела${project ? ` «${project}»` : ""} ведёт его проект. Пример разговора есть у замены колёс: откройте её.`,
  legToday: "Сегодня",
  legFirstLine: (gen1: string, gen2: string, n: number) => `По прямой от ${gen1} до ${gen2} около ${minutes(n)}, без пробок и светофоров. Знаете эту дорогу лучше? Напишите, я запомню.`,
  legFirstNone: (name: string) => `У места «${name}» нет адреса, поэтому на дорогу стоит ровно 30 минут. Сколько обычно едете?`,
  legFirstHand: (said: string, date: string) => `Эти минуты из ваших слов от ${date}: «${said}». Если дорога изменилась, напишите.`,
  legKb: ["Знаю сам", "Оставить как есть"],
  legKeep: (n: number, src: string) => `Хорошо, оставляю ${minutes(n)}, ${src}.`, legHowMany: "Сколько минут, примерно?",
  legHand: (a: string, b: string, n: number, was: number) => `Записал: ${a} → ${b}, ${minutes(n)} вместо ${was}. День изменён: нажмите «Перепланировать день».`,
  legNote: (a: string, b: string, why: string, n: number, was: number) => `Запомнил: ${a} ↔ ${b}, ${why} с 17.12, ${minutes(n)} вместо ${was}, пока не скажете, что она кончилась. 31 декабря спрошу, идёт ли она ещё. День изменён: нажмите «Перепланировать день».`,
  legNoteChip: (a: string, b: string, n: number) => `Заметка: ${a} ↔ ${b} · ${n} мин · на период`,
  legHint: "От шиномонтажа до офиса сейчас стройка, закладывай полчаса",
  // the artifact (grey = what was, colour = what came)
  art: { title: "Колёса к первому морозу", meta: "Событие · четверг, 09:25", upd: "↻ обновлён", newH: "🧰 Салонный фильтр",
    newP: "В салоне много пыли: попросить мастера заменить фильтр, пока машина на подъёмнике.", newT: "⏱ Минут десять, к 10:20 всё готово.", newCk: "Сказать мастеру про фильтр",
    other: "Артефакт этого дела собирает его проект. Пример с обновлением есть у замены колёс." },
  // the maps (his 2856: the move from the origin to the destination; not from a router — a dashed straight line)
  mapFrom: "Откуда", mapTo: "Куда", mapLine: "По прямой", mapWay: "В пути", km: (k: string) => `${k} км`,
  mapLineHint: "Пунктир — прямая между двумя точками: улиц Геохрон пока не знает, они появятся со своими картами. Карта © участники OpenStreetMap.",
  mapNoAddr: "У одного из мест нет адреса, поэтому карты нет. Пришлите адрес в Telegram, и здесь появится дорога.",
  mapDeed: (name: string, addr: string) => `${name}, ${addr}`, mapDeedNone: "У этого места пока нет адреса, поэтому карты нет.",
  mapAlt: (a: string, b: string) => `Прямая от «${a}» до «${b}»`, mapDeedAlt: (name: string) => `Место «${name}» на карте`,
  wait: "Схема дня загружается…",
  // Friday's day picker
  dayName: (d: Date) => `${["вс", "пн", "вт", "ср", "чт", "пт", "сб"][d.getDay()]} ${String(d.getDate()).padStart(2, "0")}.12`,
  // words that lived inside code before step 988-fin, so each language says its own
  min: "мин", day17: "17 декабря", period: "на период", lineMaps: { "PR2>TYR": "/geochron/flow/line-PR2-TYR.jpg", "TYR>OFC": "/geochron/flow/line-TYR-OFC.jpg" } as Record<string, string>,
  whyWords: { works: "стройка", repair: "ремонт дороги" },
}
export type FlowWords = typeof UI
