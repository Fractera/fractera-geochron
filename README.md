# Geochron

![Geochron: a map, a compass, an hourglass, a flip calendar and a tool box with a phone and a tablet; a glowing sailing ship behind them](docs/readme/geochron-hero.png)

**Time, places and people in one plan.** A calendar that knows you can't teleport.

Geochron plans a person's day on three axes: time, place and the person's own resources. It counts the travel between places and the
windows of the people involved, checks by Wickens' multiple resource theory which activities can run at the same time, and shows a
conflict before it happens, together with a correction. Code does the math; a language model only turns words into a strict plan.

> **Status.** Concept and passport, published on 2026-12-17. Version 1 is not built yet, and Geochron has no doors to call. This
> repository is the native element's starter, born from `fractera-native-item-starter` v0.1.107; its development is led step by step
> by its person.

## Where it lives

Geochron is a native element of every [Fractera](https://fractera.ai) node, pre-installed like sign-in, the data stores, the deep
memory and the marketplace client. On a node a person's matters live in the projects of the custom elements: a home, a car, a blog, a
business. Each project knows only its own matters, so nobody sees the person's day as a whole. Geochron does.

| | |
|---|---|
| Registry id | `geochron` (`provides: geochron`: the core and the projects find it by that, never by its id) |
| Kind | native, part of the project, on the node's own Claude subscription |
| Outside network | none (`network.a2a: false`): the plan of a person's day is not work for outside agents |
| Power | on by default; computes only when a project asks, may sleep between calls and wakes on a call |
| Memory | about 115 to 150 MB awake |
| Its data | its own space in the node's data element: places, the travel matrix, resource profiles, plans |

## Why a calendar is not enough

A locksmith works at your home from 15:00 to 16:00, and the film starts at 16:00 across town. A calendar stores both as half-open
intervals, [15:00, 16:00) and [16:00, 18:00); they do not overlap, so it accepts both. The body cannot do it: the trip takes 55
minutes on a Tuesday at four, plus a ten-minute buffer. The rule Geochron checks for every two consecutive places is

```
end(A) + travel(place A → place B, at that time) + buffer  ≤  start(B)
```

and here it fails by 65 minutes. Geochron sees it before Tuesday and offers what to move: a showing you can make, or the locksmith in
the morning.

## The three axes

### Time

Windows (not earlier than, not later than), durations and order: what must come after what. Underneath are Allen's interval algebra
(13 relations between two intervals) and a simple temporal network, a graph of time points with constraints `Y − X ≤ δ` whose
consistency is checked by searching for negative cycles in polynomial time.

### Place

The person's places, each with a short code (home `DOM`, office `OFC`), and a travel matrix between them. The day is drawn as a Marey
thread, after Étienne-Jules Marey's train charts of the 1880s: one line of the body through lanes of places in time. A slanted segment
is a trip, labelled with its travel time and its slack («45 min · +15»); a deficit is red («−35 min»). A stay cluster folds the
matters of one place into one interval, for example the office from 13:00 to 16:00 with three matters and a podcast. A matter can be
split across places (part 1/2 in one district, part 2/2 at home), and repeating matters carry their own mark.

### Resources

Wickens' multiple resource theory says two tasks interfere less when they draw on different resources: perception (eyes or ears),
code (words or space) and response (hands or voice), plus attention, the body and its place. Its computational model adds the demand
of each task to a penalty for every dimension they share. So training and a podcast fit together, training and a call do not, and a
call and writing a letter do not either, because both are words.

Every activity also has a presence kind:

| Kind | Meaning | Example |
|---|---|---|
| Anchor | presence is required | a meeting with Ivan at the office, 13:00 to 15:00 |
| Hold | be at the place, other things can run meanwhile | a delivery between 13:30 and 15:30 |
| Auto | runs without the person | a render from 12:30 to 17:00 |
| Compatible | can run in parallel | a podcast, ears only |
| Remote | somewhere else, needs a trip | picking up an order at a terminal |

Other people enter the plan the same way: a craftsman, a courier or a client brings their own window, like a tool with working hours.

## Where a model works, and where it never does

Language models are unreliable at strict temporal logic and at keeping intervals transitively consistent. Geochron is built the
neuro-symbolic way. A model turns chaotic text (a message, a receipt, a letter) into strict JSON, above all the resource profile of an
activity: which channels it takes and how heavily. Each profile is kept as a dictionary entry and calibrated to the person by their own
corrections, so a known activity costs no model the next time. Placement, travel, the compatibility of resources and every conflict are
computed by deterministic code.

## The standard between the projects and Geochron

The projects hold every matter, its clock and its hands (the native elements that reach the world: mail, messengers, couriers).
Geochron is an advisor without hands.

1. **What a project sends.** The shape of an event, never its content: what the activity is in words (the project may hint at its
   resources; Geochron decides the profile by one dictionary for all elements), its window, its duration, its place, its presence kind,
   what it comes after, and who set its time: the person, an agent or a trigger.
2. **What Geochron returns,** to that project only:
   - a correction `{ time, place, presence kind }`. When an agent or a trigger set the time, the project applies it inside the window
     by itself. When the person set the time, it becomes a proposal from the matter, and the person decides;
   - a proposal: another window, a split into parts, one trip for several matters, a hand instead of presence.
3. **Two calls,** arriving with version 1: `check`, a what-if that holds the window tentatively while a letter is out, and `place`,
   after the other side confirmed.
4. **Its rights.** Geochron never activates an event, never creates a matter or a branch, never reads a letter or a matter's talk,
   never speaks to the person about a matter and never calls a hand. It creates only objects of the day: travel, slack, a stay cluster,
   a leave-by time, which it hands to the matter as part of a correction. The person hears about a correction from the matter itself.
5. **Never on the path of «now».** An urgent event goes straight from a hand to its project and the person: through the project's event
   door, a time earlier than the next minute starts at once, a later one goes to the project's clock. Geochron learns of it afterwards and
   rearranges the rest of the day.
6. **Optional by design.** When Geochron is off, every project works as before.

## A worked example: two craftsmen

1. The matter «repair the drawer» starts with a step that asks two craftsmen for quotes. The step is a typed call of a hand:
   `{ hand: mail, input: the letter and two addresses, expects: price, date and duration, reply to: this element, matter and step,
   deadline: three days }`.
2. The mail element sends both letters. It matches each reply to its letter by the mail headers, in code; a small model fills the
   expected JSON from the reply.
3. The replies come back through the project's event door. The matter waits for both in code and sends the person a short card for
   each, with no model; the model wakes once, when both replies are in or the deadline has passed, to compare them.
4. A letter to a craftsman, declining one and inviting the other, goes only through the hand and only after the person's yes.
5. The chosen craftsman proposes Thursday, 13:00 to 16:00, at home. The project asks Geochron to `check`: Thursday is weighed across
   every element, and the window is held while the reply goes out. After the craftsman confirms, `place`. The duration comes from his
   reply, and the repair event links back to that letter.

## Roadmap

The product quiz holds the versions as a draft; its first step starts on the person's word.

1. **Conflicts of one day.** Given a day of activities with windows, durations, places, presence kinds and resource profiles, and a
   travel matrix, find every conflict of time, travel and resources, and draw the Marey thread with slack and deficit on every move, by
   code. A day with no conflict shows none.
2. **Corrections and proposals.** For a conflicting activity, at least one correction removes the conflict; a time the person set comes
   back only as a proposal.
3. **The projects' doors.** `check` and `place`, together with the projects' side of the standard in Fractera's core.

Not now: live traffic and transit timetables, real-time event streams, and heavy solvers or spatial databases before one person's day
needs them.

## The landing page

The first screen in Russian and English, its texts, line limits and design tokens: [docs/first-screen.md](docs/first-screen.md).

![The first screen of Geochron's landing page, in English](docs/readme/first-screen-en-1440.png)

The link preview (1200×630): [English](docs/readme/snippet-en.png) · [Russian](docs/readme/snippet-ru.png).

## For the element's agent

`CLAUDE.md` is the agent's instruction; its section 11 says what this element is. The work records live in `development-docs/`, the
product quiz in `development-docs/product/quiz.json`, the passport in `OWN-SERVICE-PROPS/`.

## License

MIT, see [LICENSE](LICENSE).
