# What if a chicken laid a chicken instead of an egg · production sheet

Voice: ElevenLabs "Marcus", take 1, 62.7 s = 1880 f. One place (a small farm yard: coop with three nest boxes, run, roost,
fence, fire pit with tripod) in day and night light, plus explainer props on a stage in the yard. 19 shots, 18 cuts (17.2 per minute).
Frames come from `words_en.json` (`story.ts` → `B`); none are typed by hand.

| # | Sentence (start f) | What happens (one action) | Camera (shot id) |
|---|---|---|---|
| 1 | What if a chicken laid a chicken… (0) | The farmer lifts Balloon off her nest; a chick sits under her, peeps, hops out and runs off | `hook` (the loop shot) |
| 2 | You see, every morning the farmer takes… fries it (119) | The farmer shuffles along the nest boxes taking one egg from each hen; an egg hits the pan on the fire | `eggs` → `fry` |
| 3 | But this little hen is tired… (250) | Balloon's angry face at the frying pan | `bface` |
| 4 | So she keeps every egg inside (346) | She clamps her beak and puffs up | `keep` |
| 5 | The other hens laugh and call her Balloon (408) | The hens around her laugh | `laugh` |
| 6 | Day by day she grows rounder… (472) | Day/night flicker; she swells, down to her two stick legs | `grow` |
| 7 | The farmer finds an empty nest… (580) | Three empty nests, one by one | `nests` |
| 8 | "No eggs? Then soup," … giant pot on the fire (667) | The farmer turns, carries the big pot to the fire; flames jump | `nests` → `pot` |
| 9 | That night, a hungry fox slips under the fence (777) | Night; the fox squeezes under the fence | `fence` |
| 10 | The hens flap up to the high roost… can't even jump (845) | The hens flap up; Balloon hops and fails | `roost` |
| 11 | She just sits down hard… nothing happens (952) | She plops down, dust; eyes closed; nothing | `sit` |
| 12-15 | But why don't real hens do this? … walks away light (1058) | Explainer: "?", a big egg opens as a LUNCH BOX: FOOD (yolk), WATER (white), AIR (pores); "1 DAY", the hen walks away | `explain` (keyed) |
| 16 | But a chick needs twenty-one days… a quarter of their mother (1409) | X-ray egg with a DAY counter to 21; a balance: hen 2 kg vs twelve chicks ½ kg, "¼" | `xray` (keyed) |
| 17 | The fox opens his mouth (1544) | Night; the fox's jaws open over Balloon | `mouth` |
| 18 | Then Balloon pops… like popcorn (1591) | A pop star; feathers; twelve chicks shoot out one by one | `mouth` |
| 19 | They chase the fox… into the soup pot (1682) | The chicks chase the fox under the fence; he leaps into the pot, splash | `chase` → `splash` |
| 20 | Next morning… breakfast runs away again (1774) | The soggy fox in the pot at dawn; the farmer lifts Balloon, a chick runs out (= the hook) | `morning` → `end` (the loop) |

Exaggeration (one, flagged in IDEA.md): she "pops" and twelve chicks shoot out at once. The checked facts: 21-day incubation,
about a day to build an egg, a day-old chick ≈ 2/3 of its egg, so twelve chicks ≈ ½ kg ≈ ¼ of a 2 kg hen.

Checks (`checks.ts`): shot order, camera jumps and the loop, cuts per minute ≤ 18, planted feet (farmer, fox),
clearances (farmer vs nest boxes, fox in the pot, pot above the stones, birds above the ground): PASS.

Render: `Chicken` comp (captions on), 1880 frames in 160-frame chunks joined losslessly (`out/ck_final.sh` pattern).
Cover: `ChickenNoCaptions` frame 75, title by `python cover_title.py f0075.png chicken_cover.png`.
