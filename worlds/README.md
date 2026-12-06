# How to add a new world (subject)

Each world is one file in this folder that calls `BB.registerWorld({...})`.
The engine (3D town, wardrobe, house, gifts, streak, saving) is shared, so a new world only needs content.
Clothes, furniture, the house and the streak are shared across all worlds. Daily missions and records are kept per world.

Steps:
1. Copy `english-g4.js` to a new file, for example `hebrew-g4.js` or `math-g4.js`.
2. Change `id`, `name`, `sub`, `emoji`, `lang` (voice language: `'he-IL'` for Hebrew, `'en-US'` for English), `testDate` and `theme` (colors).
3. Write the `topics`. Each topic is `{ name, emoji, gen({n, mode, rng}) → questions[], learn(mode) → cards[] | null, progressKeys?() }`.
4. Write the `buildings`. Each building is `{ id, shape, color, roof, prop?, emoji, name:{en,he}, topic, modes?, mock?, special? }`.
5. Write `dailyPlan(dayKey)`. It returns 7 missions `{ b, mode? }`.
6. Write `mockTest(n)`, `weakList(n)`, `npcLines`, `huntWords` and `wordInfo(key)`.
7. Add `<script src="worlds/<file>.js"></script>` to `index.html` before `js/main.js`.

## Values for `buildings`

- `shape`: `house`, `school`, `shop`, `tower`, `dome`, `tent`, `library`, `castle`, `studio`, `cinema`.
- `prop` (decoration on the roof): `dress`, `cupcake`, `heart`, `note`, `reel`, `blocks` (with `blocks:['1','2','3']`), `star`, `ferris`, `home`.
- `special: 'home'` makes the building the entrance to the house. `mock: true` makes it a mock test.

## Question formats

Every question has these fields:

- `key`: a key for spaced repetition, for example `'w:apple'`.
- `prompt`: Hebrew instruction text (may contain HTML).
- `sub`: optional sub-line.
- `show`: what to show the player.
- `answer`: text spoken aloud at the end.
- `explain`: HTML shown after a wrong answer.

`show.type` is one of: `pic` (`v` = emoji or `'svg:name'`), `word`, `heword`, `sent`, `listen` (spoken only), `story` (`v` = text, `q` = question) or `html`. Add `say` for a 🔊 button.

The three kinds of question:

- `choice`: needs `layout` and `options`.
  - `layout` is one of: `words`, `pics`, `he`, `list`, `tf`, `scenes`.
  - `options` entries look like `{ text | he | pic | html, ok:true/false }`. Exactly one must be `ok`.
- `build`: the player taps tiles in order.
  - `tokens` holds the tiles: `['c','a','t']` for letters, or words when `letters:false`.
  - `extra` adds decoy tiles.
- `pairs`: the player matches two columns.
  - `pairs` entries look like `{ a:{pic|text|he}, b:{pic|text|he}, say? }`.

For Hebrew content, use `he` in `options` and `layout:'he'`. The page is already right-to-left.

## Quests (missions in the 3D world, not a quiz)

A world can also provide quests. If it doesn't, the buildings just stay quizzes.

- **Restaurant:** give a building a mode with `quest: 'kitchen'`, for example `modes: [{ id: 'cook', quest: 'kitchen', ... }]`, and give the world a `kitchen` object:
  - `ing`: ingredients `{ id: { en, pl?, icon } }`.
  - `shelf`: the ingredient ids on the shelf, in order.
  - `customers`: `[{ label, who, he, icon, look }]`.
  - `titles`: every recipe title (used for the recipe book).
  - `numWord(n)`, `thanks(rng)` → `{ en, he }`.
  - `recipe(rng, customer, seenIds)` → `{ id, title, icon, order: { en, he }, steps }`.

  A step is `{ en, he, ... }` with one of these shapes:
  - `take: id, n, at` — take n from the shelf and tap `at`. Add `hold: true` at the sink; the items stay in her hands.
  - `hand: true, at` — put what she holds.
  - `act: 'mix', at: 'bowl', make` — mix.
  - `from, at, make?` — move a dish from one place to another. `at` can be `'cust'`, which serves the customer.

  Places: `sink`, `bowl`, `plate`, `cup`, `oven`, `cust`.
- **Post office:** a building with `quest: 'errands'`, plus an `errands` object in the world:
  - `gen(rng, k, prevSpecs)` → spec. The spec is `{ type: 'lost' | 'deliver' | 'count', giver, giverAt, item, itemAt, n?, decoyItems: [{ ..., at }], decoyNpcs: [{ ..., at }] }`.
  - `line(spec, kind, ctx)` → `{ en, he }`. Kinds: `letter`, `need`, `wrong`, `count`, `notMe`, `hello`, `pile`, `thanks`.
  - `short(spec)` and `numWord(n)`.

  Places are building ids or `'fountain'`.
- **Adventures (people with ❗ in the town):** an `adventures` array in the world (engine: `js/adventure.js`). Each adventure is
  `{ id, at, emoji, title, giver: { name, icon }, outfit(), hello: { en, he }, doneLine, make(rng, { name }) }`.
  - `at` is the building the giver stands next to.
  - `make` returns a list of stages. Each stage is `{ goal, objs, intro: { en, he }, short, learn, reward?, lines? }`.
  - `goal: 'collect'`: she picks up items and brings them back to the giver. Add `need` (item ids) and `lines: { extra, missing, thanks }` (`{x}` is replaced with the item's name).
  - `goal: 'touch'`: she finds the one object whose `role` is `'target'`. Objects with `role: 'decoy'` count as a mistake and say their `say`.
  - An object is `{ kind: 'item' | 'sign' | 'npc', role, at, side, icon, label?, en?, he?, say?, look? }`.
- **Chats (💬 above people):** a `townfolk` list `[{ name, f, look }]` (who walks in the town) and
  `chats: { make(rng, person, playerName) → { q: { en, he, pic?, n? }, opts: [{ en, ok, re: { en, he } }] }, bye }`.
  Each person can be chatted with once a day.
- **Phrases for playing with friends:** `phrases: [[en, he, group], ...]` and `phraseGroups: [[group, icon, heTitle], ...]`. Friends send each other the index, so only add new phrases at the end. See `FRIENDS-SETUP.md` for the shared town.
