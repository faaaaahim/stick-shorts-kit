# The Vest That Beat a Thousand Paper Towels · production sheet

Kitchenova reusable bamboo kitchen towel launch reel. Voice: ElevenLabs "Marcus", take 1, 62.7 s = 1880 f. One place (a busy railway
platform: Raju Chai Corner stall with counter, kettle on the stove, duckboard, bin, clothes line; the station building, water tower,
overhead wires; the express train) in day and night light, plus a micro-world explainer stage. 19 shots, 18 cuts (17.2 per minute).
Frames come from `words_en.json` (`story.ts` → `B`); none are typed by hand.

| # | Sentence (start f) | What happens (one action) | Camera (shot id) |
|---|---|---|---|
| 1 | He spilled a whole kettle of chai… drank every drop (0) | Shoved, the boy tips the giant kettle; chai pours off the counter; he throws Grandpa's vest on the puddle and it soaks it up | `hook` (the loop shot) |
| 2 | You see, he pours chai at the busiest station in town (131) | Wide: the station, walkers, the guard; the boy pours glasses | `station` |
| 3 | But the owner thinks rags belong in a museum (218) | The owner holds up a stained rag, drops it in the bin | `owner` |
| 4 | He stacks paper towels as tall as the kettle (285) | Ten rolls stacked one by one into a tower | `owner` |
| 5 | "Paper is the future," he says (353) | Low angle on the smug owner | `future` |
| 6 | Then he points at the boy's vest: "Hello, Grandpa!" (403) | He points; the vest on the boy's shoulder | `grandpa` |
| 7 | Every night, the boy washes Grandpa… (469) | Night: the boy scrubs the vest in a bucket, hangs it on the line | `night` |
| 8 | Every morning, the owner rips a fresh sheet for every drop (553) | Three drops, three sheets ripped, crumpled, tossed in the bin | `sheets` |
| 9-10 | The bin swells into a paper mountain. For a week, nothing goes wrong (641) | The bin bursts into a mountain; the owner's thumbs-up; day/night dips | `mountain` |
| 11 | Then the morning express pulls in… (756) | The express arrives along the platform; passengers pour out | `express` |
| 12 | The crowd shoves the boy, the giant kettle tips… (854) | The shove, the kettle tips, a wave of chai rolls down the platform | `spill` |
| 13 | The owner throws his tower at it… porridge (1002) | He throws the ten rolls into the flood; they melt | `throw` |
| 14 | But why does wet paper fall apart? (1095) | A soggy roll sags and tears in his hands | `soggy` |
| 15-18 | Well, paper is tiny plant fibres… a little stronger when wet (1153) | Explainer: fibre "people" holding hands; water slides in, they let go; cloth threads twist and weave into a net; a cotton thread holds a chai glass | `explain` (keyed) |
| 19 | So the boy soaks the wave with Grandpa… (1567) | He slaps the vest down, wrings it into the bucket, soaks again | `soak` |
| 20 | The platform is dry before the guard blows his whistle (1667) | The crowd cheers, the boy holds up the vest; the guard blows the whistle and waves the flag | `whistle` |
| 21 | Next morning, the owner hangs Kitchenova's new reusable bamboo towels by the kettle, just before (1729) | The owner hangs the Kitchenova roll (real label) on the stall pole; close-up on the label; he takes a sheet, wrings it, holds it up whole; the kettle; "just before" runs into the hook | `roll` → `label` → `wring` → `end` (the loop) |

Product facts used (kitchenova.in): "Bamboo kitchen towels, reusable roll of 20 sheets". Claims kept to reusable / washable;
the science is about paper vs woven cotton, never a claim about the product's strength.
Exaggeration (one, flagged in IDEA.md): one cotton vest dries a whole platform before the whistle.

Checks (`checks.ts`): shot order, camera jumps, still frames and the loop, cuts per minute ≤ 18, the loop seam (kettle, pour, night),
planted feet of everyone (boy, owner, passengers, guard; on the platform or the duckboard), clearances (boy and owner vs the counter,
the kettle above the counter): PASS.

Render: `ChaiTowel` comp (captions on), 1880 frames in 160-frame chunks joined losslessly (`out/ck_final.sh` pattern).
Cover: `ChaiTowelNoCaptions` frame 1040, title by `python cover_title.py f1040.png chai_towel_cover.png`.
Sound: see SOUND.md.
