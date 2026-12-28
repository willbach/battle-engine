# Weapons before 1900

This catalog includes broad types, regional variants, named models and some siege equipment. The entries can overlap. A region identifies one association with a weapon. It does not restrict which armies could use it.

## Evidence

- **Institutional reference** links the entry to a selected source in `references.json`.
- **Dated object** links to a name match in [The Met collection](https://github.com/metmuseum/openaccess) (CC0). The object date ends before 1900. It does not give the service life of a weapon.
- **Index match** means a name or alias occurs in the linked English Wikipedia article. The match can be incidental.
- **Needs research** means the catalog has no source for the entry.

The first applicable label takes priority. Check the source before assigning a weapon to an army. Check the date, place and unit separately. The catalog does not establish battlefield use for every entry.

## Update the catalog

Run these commands from the engine root with Node 22 or later.

1. Edit `content/arsenal/types.txt`. Use `family|region|Name=alias;Other name`. The build derives IDs from names. Preserve existing names to keep saved references valid.
2. Add source titles, URLs and linked names to `references.json`. The normal build uses the local snapshot in `links.json`. To refresh it, install beautifulsoup4 and lxml. Run `python3 scripts/index-arsenal.py MetObjects.csv path/to/article-html` with local English Wikipedia HTML files that include canonical links and sections. Review the changes for false matches.
3. Run `npm run build:arsenal -- ../atlas`. This updates `catalog.json` and the Atlas HTML, CSV and JSON files. Omit the output directory to write the web files to `reports/arsenal`.
4. Run `npm run build:wasm` after any rating or roster change. Run `npm run test:arsenal`. Run `node scripts/check-arsenal.mjs http://127.0.0.1:4216/weapons.html` with the Atlas server running.

## Combat ratings

`scripts/weapon-ratings.mjs` defines family values, modifiers and named overrides. These are game estimates. The historical links do not substantiate the numerical values. `balance.json` stores three game adjustments for entries that would otherwise share values. Each array sets length, power and armor bypass. A longer weapon costs handling or accuracy. More damage increases recovery time. More armor bypass costs stamina or projectile speed. The initial allocation uses the smallest available combinations for each set of tied entries. The allocation has no historical significance.

Keep the assignments fixed during normal builds. To allocate new ties, run `node scripts/allocate-weapon-balance.mjs` between two catalog builds. Remove an entry from the balance file if a new model override replaces its adjustments. Review the result before rebuilding WebAssembly.

Distances use game yards. Times use simulation seconds. Values describe regular troops before other modifiers. Ranged ammo counts volleys. The game uses a single projectile model for each ranged entry. It does not simulate individual magazines, poison, fire spread, ship movement or structural damage. Mines trigger once per slot. Other obstacles trigger again after a delay. Both use formation slots and can take damage. Siege assault and naval equipment use land combat approximations. The base unit still determines movement, animation, bracing, training and troop cost.

## Unit equipment

The sandbox lists compatible weapons for each unit type. Select a formation, choose a unit and a weapon, then use **Set type**. A standard weapon keeps the original roster rules. The inspector shows the active weapon. The range ring accounts for visibility.

Use `createArsenal(catalog)` from `packages/arsenal/index.mjs` for scenario authoring. Its `lookup` method accepts a name, alias or ID. Its `configure` method returns equipment IDs and a command for the worker. Approximate weapons require `allowApproximation` in this helper. Index matches and entries without sources require `allowCandidates`. Sandbox choices are explicit and use all compatible records.

```js
battle.send({type:"configure", ids:[0], kind:2, count:40,
  weaponId:"english-longbow", sidearmId:"gladius"});
```

The example tests slot compatibility. It does not document a historical pairing. The worker and Rust engine validate both slots. Stored scenario groups can include the same two IDs. Scenario ammunition overrides the usual supply. The engine resolves IDs at deployment. It caches the primary and contact statistics on each formation. A replay uses the same IDs and checks the engine build.

Run `node scripts/check-weapon-deployment.mjs` with the development server running. Run `cargo test --release -p battle-core arsenal:: -- --include-ignored --nocapture` for the paired trials. Each trial lasts up to 12 simulation seconds. The tests use small groups to isolate weapon effects. They do not measure army balance.
