# The first screen of Geochron's landing page

The reference for the element's agent when it builds its own public page. Agreed with the person on 2026-12-17 (core step 985).
The look is the standard of the Fractera landings, taken from https://projects.fractera.ai: the same fonts, colours, buttons and the
example card. The picture on the right is `assets/geochron-hero.png` (a transparent PNG, it sits on the dark page with no seam).

Screens: `readme/first-screen-ru-1440.png`, `readme/first-screen-en-1440.png`, `readme/first-screen-ru-390.png`,
`readme/first-screen-en-390.png`. The link picture (1200×630) is the same screen: `readme/snippet-ru.png`, `readme/snippet-en.png`.

## Line limits (desktop, a 520 px text column)

| Part | At most | Measured |
|---|---|---|
| Headline | 3 lines | 3 |
| First description | 3 lines | 2 |
| Second description | 3 lines | 3 |
| Example card text | 4 lines | 4 |

## Russian

- Badge: «Геохрон · Fractera» · pill «Открытый исходный код» (links to this repository)
- Headline: Время, места и люди в одном плане
- First description: Календарь, который знает, что вы не умеете телепортироваться
- Second description: Он считает дорогу и окна мастеров, а по теории Уикенса видит, что можно делать одновременно. Считает код, ИИ только
  переводит слова в план.
- Buttons: «Как это устроено ↓» (primary, to the section below) · «Почему считает код» (to the section on the method) · GitHub (icon)
- Example card: **Например,** слесарь у вас дома до 16:00, а кино в 16:00 на другом конце города. Календарь конфликта не видит. Геохрон
  видит 55 минут дороги и заранее предлагает сеанс, на который вы успеете, или мастера на утро.

## English

- Badge: «Geochron · Fractera» · pill «Open source»
- Headline: Time, places and people in one plan
- First description: A calendar that knows you can’t teleport
- Second description: It counts the travel and the craftsmen’s windows, and by Wickens’ theory sees what you can do at once. Code does
  the math; AI only turns words into a plan.
- Buttons: «How it works ↓» · «Why code does the math» · GitHub (icon)
- Example card: **For example,** a locksmith is at your home until 16:00, and the film starts at 16:00 across town. A calendar sees no
  conflict. Geochron sees 55 minutes of travel and offers a showing you can make, or the locksmith in the morning.

## The tokens of the screen

| Element | Value |
|---|---|
| Background | `radial-gradient(992px 640px at 40% 58%, rgba(190,30,86,.62), transparent 70%), linear-gradient(#050716, #0d1140)` with a few stars |
| Headline | Georgia, 66 px, weight 780, line height 0.98, letter spacing −2.97 px, white, `text-wrap: balance` |
| First description | Geologica, 28 px, weight 600, line height 1.2, `#ffd9a4` |
| Second description | Geologica, 20 px, weight 350, line height 31 px, `#dcd8f3` |
| Primary button | `#d1203a`, radius 18 px, height 56 px, Geologica 17.5 px weight 640 |
| Ghost button | `rgba(255,255,255,.1)` with a 1 px inner line `rgba(255,255,255,.22)` |
| Pill | `rgba(52,211,153,.12)`, text `#d7ffe9`, radius 99 px |
| Example card | lined paper `#fffaf0` with a rule every 28 px (`rgba(190,150,120,.4)`), radius 14 px; Shantell Sans, label `#b3122f`, text `#3a2418` |

The button «Как это устроено» stays until version 1 works; a button that starts something is written only when there is something to
start.
