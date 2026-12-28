# Armor, shields and horse armor through 1899

This is a working type index. It includes broad types, regional variants and components. Names can overlap. It does not establish a date of adoption or a particular unit's inventory. An item without a source needs historical review. A linked object illustrates a type. Its materials and date apply to that object only. The game ratings are estimates.

The starting references include [The Met open collection](https://github.com/metmuseum/openaccess), [The Met on Tibetan equipment](https://www.metmuseum.org/essays/tibetan-arms-and-armor), [Royal Armouries on lamellar construction](https://royalarmouries.org/objects-and-stories/up-close-online-exhibition/lamellar-armour-and-helmet) and [State Library Victoria on the Kelly gang](https://guides.slv.vic.gov.au/ned-kelly/armour). The scenario uses [Agincourt 600 on men-at-arms](https://www.agincourt600.com/2015/06/08/what-armour-did-henry-vs-men-at-arms-wear/) as general context. The uniform kits for each formation are modeling choices. The sources do not support identical equipment for all soldiers.

## Editing the data

Each line of `types.txt` contains the slot, region, construction, coverage, load and names. Names determine the IDs. Keep saved IDs stable when adding aliases. The values in `sources.json` are Met object IDs or direct reference links. In `materials.json`, each row gives covered-area resistance from 0 to 100. The column order matches `Impact` in the Rust engine and `attacks` in the generated catalog.

1. Run `npm run build:arsenal -- ../atlas` if weapon classes change.
2. Run `npm run build:defenses -- ../atlas`.
3. Run `npm run build` and `node scripts/install-agincourt.mjs` to update WebAssembly and the Atlas worker.
4. Run `npm run test:defenses`, `bash scripts/test-rust.sh`, `node scripts/check-defenses.mjs` and `node scripts/check-weapon-deployment.mjs`. The two browser checks use the Atlas and sandbox servers.

## Equipping a formation

Use Battle setup during deployment. A protection command takes five IDs, in order from body, head, limbs and shield to mount. Each slot accepts one item. A null body keeps the roster defense. Select `unarmored` to remove it. Only cavalry can use horse armor. The generic shield selector replaces a named shield. Type changes reset equipment in the engine. Apply protection after unit type and shield size.

```js
battle.send({type:"protection",ids:[0],defenses:["white-armor","visored-bascinet","articulated-plate-arm-and-leg-harness",null,null]});
```

A scenario group can use the same `defenses` array. Scenario groups with custom gear and no shield receive no shield. Older groups keep their roster defaults. The default sandbox roster retains the legacy flat defense model until the player selects historical armor.

## Model limits

- The model averages hit exposure across the formation. The body accounts for 62%, the head for 16% and the limbs for 22%. Each piece covers part of its zone. Horse protection can reduce up to 34% of remaining damage. These are game weights.
- The model assigns one dominant attack class to each weapon. It does not switch between cuts and thrusts for the same weapon. Construction and penetration determine how much damage passes through. Residual damage can represent uncovered areas or transferred impact. It does not prove a weapon pierced the material.
- Named shields use facing, frontal coverage, cohesion, neighboring support and guard strain. They do not block area blasts or attacks from behind. A supported wall closes part of the unprotected area. Shields do not break or wear out.
- Each load point costs 1.2% of base speed and increases stamina expenditure. The game does not model exact item mass, thickness, plate quality, injury location or multiple overlapping garments.
- The Atlas test measures one item's expected reduction on an otherwise unprotected target. It assumes a hit without formation support. The slider changes distance. It does not test firing lanes, minimum firing distance or hit probability.
