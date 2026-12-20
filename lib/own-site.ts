import { readFileSync } from "fs"
import { basename, join } from "path"

// СВОЙ АДРЕС ЭЛЕМЕНТА (шаг 324-5, решение владельца 2026-09-28: «с каким доменом по умолчанию работать: … третьего уровня
// либо … двух уровневый»). У проекта один `url` — адрес корня, и настройки проекта (CONFIG) раздают его всем; у элемента,
// которому узел выдал свой главный адрес, он свой. Узел пишет его в папку данных элемента (`SERVICE_DATA_DIR/domain.json`,
// поле `url`) при «Подключить» и при выборе главного адреса; элемент читает на каждый запрос — без пересборки, страницы
// перерисовывает `revalidate`, которую узел зовёт в ответ на то же нажатие.
// Нет файла или поля — элемент живёт настройками проекта, как раньше.

/** Источник ядра своего узла (`https://architect.<зона>`) из файла домена узла, или `null` — узел без своего домена.
 *  324-6: элемент с собственным главным адресом живёт в чужой для ядра зоне; доверие к ядру — по этому точному адресу,
 *  а не по зоне. */
export function nodeCoreOrigin(): string | null {
  const file = process.env.NODE_DOMAIN_FILE?.trim()
  if (!file) return null
  try {
    const h = (JSON.parse(readFileSync(file, "utf8")) as { architectHostname?: unknown }).architectHostname
    return typeof h === "string" && /^[a-z0-9.-]+$/.test(h) ? `https://${h}` : null
  } catch {
    return null
  }
}

// СВЯЗИ ЭЛЕМЕНТА С УЗЛОМ (шаг 324-7, решение владельца 2026-09-28: «новый раздел который отрубает синхронизацию проекта от
// CONFIG, от блоков, от дизайна и позволяет проекту продолжить своё развитие абсолютно самостоятельно»). Переключатели — в
// «Настройках» элемента у ядра; состояние узел пишет в `SERVICE_DATA_DIR/links.json` (`{ config }`).
// Нет файла или ключа — действует умолчание элемента (`OWN_LINK_DEFAULTS` ниже). Выключенная: CONFIG — копия настроек проекта не ложится поверх
// своих файлов и не забирается; Дизайн — оформление не забирается. «Блоки» узел выключает в `components.json` сам.
export type LinkKind = "config"

// Geochron's own default (Roma, 2026-12-20, card cd689bfd: «Да так и. Нужно» — its own domain, name and look): the CONFIG link
// is OFF unless the node says otherwise in `links.json`, so APP-CONFIG/PLATFORM-CONFIG of this element give the title,
// og:site_name, the name and the icons on every node. The node's explicit switch still wins.
const OWN_LINK_DEFAULTS: Record<LinkKind, boolean> = { config: false }

export function linkOn(kind: LinkKind): boolean {
  const fallback = OWN_LINK_DEFAULTS[kind]
  const dir = process.env.SERVICE_DATA_DIR?.trim()
  if (!dir) return fallback
  try {
    const v = (JSON.parse(readFileSync(join(dir, "links.json"), "utf8")) as Record<string, unknown>)[kind]
    return typeof v === "boolean" ? v : fallback
  } catch {
    return fallback
  }
}

// 🔒 394 (владелец 2026-10-05: «почини sitemap элемента roman, и не только этого, а потенциально каждого AGI ITEM»). Без
// своего домена адресом элемента был `url` проекта — адрес КОРНЯ: карта сайта, robots, canonical и hreflang элемента на
// `roman.<зона>` вели на `<зона>`. Теперь без `domain.json` адрес — поддомен элемента в зоне узла, то же правило, что у
// узла (`app/api/node/preview-url`, 393): `<адрес>.<зона>`, адрес — `address.json` (переименование), иначе id = имя папки
// данных. У узла нет своего домена — `null`, остаётся `url` проекта.
function subdomainUrl(dir: string): string | null {
  const file = process.env.NODE_DOMAIN_FILE?.trim()
  if (!file) return null
  let zone: unknown
  try { zone = (JSON.parse(readFileSync(file, "utf8")) as { zone?: unknown }).zone } catch { return null }
  if (typeof zone !== "string" || !/^[a-z0-9.-]+$/.test(zone)) return null
  let address: unknown = basename(dir.replace(/[\\/]+$/, ""))
  try {
    const a = (JSON.parse(readFileSync(join(dir, "address.json"), "utf8")) as { address?: unknown }).address
    if (typeof a === "string") address = a
  } catch { /* адрес не менялся — id */ }
  return typeof address === "string" && /^[a-z0-9](?:[a-z0-9-]*[a-z0-9])?$/.test(address) ? `https://${address}.${zone}` : null
}

export function ownSiteUrl(): string | null {
  const dir = process.env.SERVICE_DATA_DIR?.trim()
  if (!dir) return null
  try {
    const url = (JSON.parse(readFileSync(join(dir, "domain.json"), "utf8")) as { url?: unknown }).url
    if (typeof url === "string" && /^https:\/\/[a-z0-9.-]+$/.test(url)) return url
  } catch { /* своего домена нет */ }
  return subdomainUrl(dir)
}
