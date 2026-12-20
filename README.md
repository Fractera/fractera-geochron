# Geochron: spatio-temporal planning and task grouping by Wickens' multiple resource theory

**Geochron groups your matters, the people you depend on and your tools into the fewest trips and the most parallel time, and shows
the day as one Marey thread you can regroup by hand.** It counts travel between places, checks by Wickens' multiple resource theory
what can run at the same time, and warns about a conflict before it happens.

<p align="center">
  <img src="https://img.shields.io/badge/Spatio--temporal_planning-1F6FEB?style=for-the-badge" alt="Spatio-temporal planning">
  <img src="https://img.shields.io/badge/Task_grouping-0E9F6E?style=for-the-badge" alt="Task grouping">
  <img src="https://img.shields.io/badge/Wickens_MRT-7C3AED?style=for-the-badge" alt="Wickens' multiple resource theory">
  <img src="https://img.shields.io/badge/Marey_thread-D97706?style=for-the-badge" alt="Marey thread">
  <img src="https://img.shields.io/badge/Next.js-000000?style=for-the-badge&logo=nextdotjs&logoColor=white" alt="Next.js">
  <img src="https://img.shields.io/badge/License-MIT-FACC15?style=for-the-badge" alt="MIT license">
</p>

<p align="center">
  <a href="https://geochron.fractera.ai"><img src="docs/readme/snippet-en.png" alt="Time, places and people in one plan: a calendar that knows you can't teleport" width="100%"></a>
</p>

<p align="center">
  <a href="https://geochron.fractera.ai"><b>Website: geochron.fractera.ai</b></a> ·
  <a href="https://fractera.ai"><b>Get Fractera free</b></a> ·
  <a href="https://github.com/Fractera/web4-node-starter-kit"><b>Main repository</b></a> ·
  <a href="#questions-and-answers"><b>Questions and answers</b></a>
</p>

> **Status.** Concept and passport, published on 2026-12-17. Version 1 is not built yet, and Geochron has no doors to call. Its
> development is led step by step by its person; this page describes what it is being built to do.

## What it does

- Groups matters four ways: one visit to a place, one route through several places, activities that share time without getting in
  each other's way, and tasks of one channel back to back.
- Checks every pair of activities by Wickens' multiple resource theory: what each asks of your eyes, ears, words, hands, voice and
  attention.
- Counts travel between places and the windows of the people and tools a matter needs: a craftsman's hours, a courier's route, a
  terminal's opening time.
- Draws the day as a Marey thread: one line of your body through places in time, with the threads of the people you meet.
- Proposes a plan from its own calculations. You decide: drag a matter into a group or out of it, pull one in from another day, lock
  what must stay alone.
- Gives each project back only the corrections for its own matters.

## Why a calendar is not enough

A locksmith works at your home from 15:00 to 16:00, and the film starts at 16:00 across town. A calendar stores both as half-open
intervals, [15:00, 16:00) and [16:00, 18:00); they do not overlap, so it accepts both. The trip takes 55 minutes on a Tuesday at four,
plus a ten-minute buffer. Geochron checks every two consecutive places with

```
end(A) + travel(place A → place B, at that time) + buffer  ≤  start(B)
```

and here it fails by 65 minutes. Geochron sees it before Tuesday and offers what to move: a showing you can make, or the locksmith in
the morning.

## A day before and after grouping

Tuesday holds six matters from four projects:

| Matter | Project | Window | Where | Takes |
|---|---|---|---|---|
| Order booklets | Business | the print shop's hours, 10:00 to 19:00 | print shop | 15 min, you present |
| Pick up a parcel | Shopping | until Friday, 10:00 to 20:00 | parcel terminal | 10 min, you present |
| Buy bread, milk and sour cream | Home | any time today | grocery | 15 min, you present |
| Call a client | Business | 14:00 sharp | anywhere quiet | 30 min, ears, voice and attention |
| Plan the Barcelona trip | Life | this week | a desk | 1 hour, eyes, words and attention |
| A podcast you saved | Life | any time | anywhere | 1 hour, ears and words |

Planned one by one, the errands become three separate round trips, about 110 minutes on the road.

Geochron proposes one route group and puts the podcast inside it:

```
12:10  leave home
12:30  print shop, 15 min          after a 20 min drive
13:00  parcel terminal, 10 min     after a 15 min drive
13:20  grocery, 15 min             after a 10 min drive
13:50  home                        after a 15 min drive
       the podcast plays in the car: ears are free while eyes, space and hands drive
14:00  call the client, locked in time
14:40  plan the Barcelona trip at the desk, not during the call: both need words
```

Sixty minutes on the road instead of 110. The parcel was due by Friday: pulling it into Tuesday's route saves a trip later in the week.
This is a proposal. If you would rather fetch the parcel on Friday, drag it out of the group and the route is recomputed without it.

## Groups

A group is a set of activities Geochron proposes to do together. There are four kinds, and they nest: a stay at home can hold a
parallel bundle.

| Kind | What joins | Example | Built from |
|---|---|---|---|
| Stay | activities at one place whose windows can share one visit | the office from 13:00 to 16:00: a meeting, a coffee delivery, copying documents | one place (or a radius) and overlapping windows |
| Route | activities at different places joined into one trip | print shop, terminal, grocery | windows, opening hours, the travel matrix |
| Parallel | activities that share time without sharing channels | a craftsman repairing at home, your call, a render running | resource profiles whose interference stays under the limit |
| Series | tasks of one channel back to back | three calls in one half hour | the channel, to save switching |

An activity never joins a group when its window cannot meet the others, when its resource profile clashes, or when it is locked.

## The Marey thread

Étienne-Jules Marey drew the trains between Paris and Lyon as lines on a grid of time and stations: a slanted line is a train
moving, a crossing is two trains meeting. Geochron draws you the same way. Places are lanes (home `DOM`, office `OFC`, a district
`SZAO`), time runs across, and your day is one thread:

- a stay is the thread lying in a lane; a group there is a framed knot, for example "OFC 13:00–16:00 · ×3 + 🎧1";
- a trip is a slanted segment labelled with travel and slack, "45 min · +15", and a deficit is red, "−35 min";
- the people and tools a matter needs have their own threads: the craftsman's thread crosses yours at home on Thursday at 13:00, and
  that crossing is the meeting;
- four views: naive (each matter alone, a web of trips), clusters (Geochron's proposal), by matters and by zones;
- a counter of conflicts, and the choice of a window where a trip does not fit (16:15, 16:40 or 17:00).

The thread is where grouping becomes visible: fewer slanted segments mean fewer trips, and more stacked activities in a lane mean more
done in parallel. It is also where you regroup by hand.

## Travel time: where the minutes come from

Every trip on the thread shows where its minutes came from, and you choose how precise and how automatic that is. In Geochron's
settings, tick one source or several:

| Source | Mark | Cost | What it knows | Who it suits |
|---|---|---|---|---|
| Exactly 30 minutes | ⏱ | free | nothing: a flat allowance per trip; ticking it turns the others off | someone who travels little and would rather not think about roads |
| Straight line | 📐 | free, offline | the distance and the kind of transport | everyone, as the fallback |
| Own maps (the «Routes» element) | 🗺 | free, the server's memory | streets, one-way systems, turn bans; transit where the city publishes timetables | most people |
| Your notes | ✋ | one model pass per note | what only you know: road works, the jam by the stadium | most people |
| Your trips | 🚶 | free | how long your roads really take, by hour and weekday | anyone whose routes repeat |
| Live traffic API | 📡 | paid, your own key | traffic, closures, transit | people with more than about ten new addresses a day: a delivery driver, a field technician |

With own maps on, the straight line becomes the fallback for places outside your region; with the API on, own maps become the
fallback. Your notes and your trips add to any choice, and Geochron compares them with the main source. The API's mark is a
satellite dish, because on the thread a red bolt already means you will be late.

**The order for one trip A → B.**

1. Find both places in the project's place book. The book lives in the projects; Geochron keeps none.
2. Find what is already known: notes about the road A ↔ B and about each place («road works by the office» applies to every road to
   and from the office), and your trips on that road at the same hour and weekday.
3. With the API on, its number leads and is compared with your note and your trips. If they differ by more than ten minutes, the
   trip gets an orange «!» and Geochron asks in the trip's chat which to trust: «API» closes the note, «me» keeps it as a lock for
   that road.
4. Without the API: a note that still holds, then your trips, then own maps, then the straight line. A place with no address gets 30
   minutes and a question.
5. The rougher the source, the more slack Geochron leaves before the next activity.

**The straight line** is the distance between the two places' coordinates on the Earth's surface (the haversine formula), times a
detour factor for city streets (about 1.3, tuned by your trips), divided by the average speed of the kind of transport. It is instant,
free and needs no key or network. Home in Highbury to an office in Shoreditch is 3.08 km in a straight line: 3.08 × 1.3 ÷ 20 km/h ≈ 12
minutes by car, while OSRM on OpenStreetMap gives 9.7 minutes without traffic. Short trips come out nearly right and long ones
roughly, and those are the ones Geochron asks you about.

**Own maps** are a native element, «Routes»: a router (OSRM or Valhalla) on the OpenStreetMap data of your region. It arrives with the
node's base set asleep and without maps. Your region is downloaded and prepared once, only on your word, with its size and memory
named first.

**A note about a road has a life of its own.**

1. It is born in the trip's chat («I know this road», or just in words) or in «Check the roads».
2. A model reads the words once into strict data: from, to (or one place), minutes or «+N», the kind, the reason, from when and until
   when. The kinds: right now (a jam), for a period (road works) and usually (a morning jam by the stadium, with hours and weekdays).
   After a number you give, one tap says which: «always» or «only today». «Since 15 December road works between home and the office,
   40 minutes instead of 10» becomes home ↔ office, 40 minutes, for a period, road works, from 15.12, until cancelled. A note holds
   both ways unless you say «there».
3. Geochron confirms it in one line, and you correct it in words if it misread you.
4. Your words with their date go to the deep memory, in Geochron's own space; the number goes to Geochron's table in the node's data
   layer. Each job lives in one store.
5. Every plan on that road uses it while it holds, and the trip says «✋ your note from 15.12: road works».
6. «Right now» ends with the trip. «For a period» with no end date gets one question after 14 days: «Are the road works still on?».
   «Usually» lasts until you cancel it. The API and your trips are compared with it.
7. It closes by your words, by its date or by the answer «API». Its history stays in the memory.

**Where you see it.** A small source mark on every trip, whose colour still means slack: green, an orange «!», a red bolt. The day's
header sums it up, «Roads: 2 by hand · 1 straight line · 1 no address», and «Check the roads» walks the rough trips one by one, the
thinnest first, with the buttons 5 · 10 · 15 · 20 · other. A project's plan warns when a rough trip comes before an activity that needs
you there in person, with a button straight to «Check the roads». Until the API arrives, its button opens a window saying the check
is coming soon.

## Wickens' multiple resource theory, with examples

Christopher Wickens' theory says two tasks get in each other's way when they ask for the same kind of resource. It separates four
dimensions: stages (perceiving and thinking versus responding), codes (words versus space), modalities (eyes versus ears) and, for the
eyes, focal versus ambient vision. Its computational model adds the demand of each task to a penalty for every dimension the two
share. Geochron keeps a resource profile for each activity:

| Activity | Eyes | Ears | Words | Space | Hands | Voice | Body and place |
|---|---|---|---|---|---|---|---|
| Driving | high | | | high | high | | in the car |
| Podcast | | medium | medium | | | | anywhere |
| Phone call | | high | high | | | high | anywhere quiet |
| Gym training | low | | | medium | high | | the gym |
| Writing a letter | high | | high | | medium | | a desk |
| Waiting at home for a delivery (Hold) | | low | | | | | home |
| A render or an upload (Auto) | | | | | | | none |

And it judges pairs by them:

| Pair | Verdict | Why |
|---|---|---|
| driving and a podcast | together | ears and words are free while eyes, space and hands drive |
| driving and a phone call | apart | even hands-free, a conversation takes the attention the road needs |
| training and a podcast | together | the body and space are busy, the ears are free |
| training and a call | apart | voice and breath, and attention |
| writing and a podcast | apart | both are words |
| writing and instrumental music | together | music without words asks nothing of the verbal code |
| a call and waiting for a delivery | together | Hold only asks you to be at home |
| anything and a render | together | Auto asks nothing of you |

Each profile is a dictionary entry calibrated to you. Say that you take calls while walking but never while cooking, and the entries
change for every project at once. A known activity never costs a model again.

## Questions and answers

**What does a project pass to Geochron?** The shape of each activity, never its content: what it is in words, its window and duration,
its place, how you must be present (Anchor, Hold, Auto, Compatible or Remote), what it comes after, the people and tools it needs with
their own windows, who set its time (you, an agent or a trigger) and its locks.

**What does Geochron do with it?** It gives each activity a resource profile, builds the groups (stays, routes, parallel bundles,
series), lays them on your Marey thread next to the threads of the people involved, scores the plan by travel, waiting, interference
and lateness, and proposes the best variant. A model only turns words into strict JSON; everything else is computed by code. The plan
is an assumption from its own calculations, never a decision made for you.

**How do I see the result?** On the Marey view: lanes of places, time across, your thread, the groups framed, travel and slack on every
trip, conflicts in red with their count. A short card of the day comes to Telegram with a button to the view ("Tuesday: 3 groups, 60
minutes on the road instead of 110, 1 conflict"). Each matter tells its own part in its own card, for example "on the way: two more
matters".

**How do I correct it?** In the view, or in words in Telegram, where a model turns the words into the same operation and code applies
it:

| You want to | In the view | In words |
|---|---|---|
| move a matter | drag it on the thread | "move the print shop to 11:00" |
| add a matter to a group | drag it into the frame | "pick up the parcel on the way" |
| take a matter out of a group | drag it out of the frame | "the pharmacy separately" |
| pull a matter from another day | open that day and drag it here | "the parcel from Friday to today" |
| lock a matter | tap the lock: in time, in place, to its day, or alone | "nothing around the doctor's visit" |
| pick a window | tap 16:15, 16:40 or 17:00 | "16:40" |

Every manual change is your decision. Geochron keeps it as a hard rule, replans the rest around it and shows what the change cost or
saved. The drag-and-drop modeling tool comes with a later version; the operations and their rules are fixed now, so the projects can
rely on them.

**What are groups made of?** Activities whose windows can meet: at one place (a stay), on one trip (a route), with resource profiles
that let them share time (a parallel bundle), or on one channel (a series). Nothing locked joins a group.

**How do I take a matter out of a group?** Drag it out or say so. It gets its own slot, and the group is recomputed without it.

**How do I add a matter to a group?** Drag it in or say so. Geochron checks the windows, the travel and the resources; when the matter
cannot fit, it says why and offers the nearest fit.

**Can I add a matter from another day?** Yes. Pull it from another day or week into this period as long as its own limits allow it:
a parcel due by Friday can come to Tuesday, a delivery booked for Saturday cannot. When a limit stops it, Geochron names the limit.

**How do I keep a matter out of every group?** Lock it: in time, in place, to its day, or alone. A matter locked alone gets nothing in
parallel and no errands around it, for a doctor's visit, an exam or a difficult conversation. Locks come from you, or from the project
that marks an activity exclusive.

**How does the result get back to the projects?** Each project receives corrections for its own matters only: the new time and place,
how to be present, the group it joined (its own members by name, other projects' as a count) and when to leave. Your manual changes
are applied as they are. Geochron's own changes are applied inside the window when an agent or a trigger set the time; when you set the
time, the matter brings them to you as a proposal. A correction for an event that has already happened is ignored, and Geochron
replans.

## The standard between the projects and Geochron

The projects of a node's custom elements hold every matter, its clock and its hands: the native elements that reach the world, such as
mail, messengers and couriers. Geochron is an advisor without hands. It never activates an event, never creates a matter or a branch,
never reads a letter or a matter's talk, never calls a hand, and speaks to you about the day as a whole, never about a matter. It
creates only objects of the day: trips, slack, groups and leave-by times. Urgent events never wait for it: a hand delivers them
straight to the project and to you, and Geochron rearranges the rest of the day afterwards. When it is off, every project works as
before. Two calls arrive with version 1: `check`, a what-if that holds a window while a letter is out, and `place`, after the other side
confirms.

## Roadmap

1. **The thread and the conflicts of one day,** by code: every conflict of time, travel and resources found, a day with none shows
   none.
2. **Groups and proposals:** stays, routes, parallel bundles and series, scored and proposed; a time you set comes back only as a
   proposal.
3. **Manual modeling:** move, add to a group, take out of a group, pull from another period, lock, pick a window; each change kept as
   your decision.
4. **The projects' doors:** `check` and `place`, with the projects' side of the standard in Fractera's core.
5. **The roads:** the straight line and your notes first; then own maps (the «Routes» element) and the times of your real trips; live
   traffic last, a paid source with your own key.

Not now: real-time event streams, heavy solvers and spatial databases before one person's day needs them.

## Part of Fractera

Geochron is a native element of every [Fractera](https://fractera.ai) node, pre-installed like sign-in, the data stores, the deep
memory and the marketplace client (registry id `geochron`). It runs on the node's own Claude subscription, computes only when a
project asks, may sleep between calls and keeps its own data (places, the travel matrix, resource profiles, plans and your decisions)
in its own space of the node's data element. It does not work for outside agents. The core and the other elements are in the
[main repository](https://github.com/Fractera/web4-node-starter-kit); the first screen of its landing page, in Russian and English, is
in [docs/first-screen.md](docs/first-screen.md).

<p align="center">
  <a href="https://github.com/Fractera/fractera-geochron"><img src="docs/readme/git-star.gif" alt="Star the project on GitHub" width="400"></a>
</p>

## License

MIT, see [LICENSE](LICENSE).
