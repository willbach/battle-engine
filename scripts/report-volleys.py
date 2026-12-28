"""Check army swaps and compare the saved trials. See docs/volley-trials.md."""
import csv
from collections import Counter, defaultdict
from pathlib import Path
from statistics import mean

folder = Path(__file__).resolve().parents[1] / 'reports' / 'volley'
inputs = 'group attacker armorA shieldA densityA defender armorB shieldB densityB range n filesB bardedA'.split()
outputs = 'result ticks lossA lossB fatigueA fatigueB damageA damageB routA routB'.split()


def read(path):
    with (folder / path).open() as stream:
        return list(csv.DictReader(stream))


def key(row):
    return tuple(row[k] for k in inputs)


def audit(build, rows):
    groups = defaultdict(list)
    for row in rows:
        groups[key(row)].append(row)
    for case, batch in groups.items():
        by_seed = {(r['seed'], r['flip']): r for r in batch}
        assert len(by_seed) == len(batch)
        seeds = {r['seed'] for r in batch}
        pairs = [(by_seed[s, '0'], by_seed[s, '1']) for s in seeds]
        changed = sum(any(a[k] != b[k] for k in outputs) for a, b in pairs)
        outcomes = Counter(r['result'] for r in batch)
        yield dict(build=build, **dict(zip(inputs, case)), pairs=len(seeds),
                   changedPairs=changed,
                   changedOutcome=sum(a['result'] != b['result'] for a, b in pairs),
                   attackerWins=outcomes['a'], defenderWins=outcomes['b'],
                   draws=outcomes['draw'], timeouts=outcomes['timeout'],
                   meanLossA=round(mean(int(r['lossA']) for r in batch), 2),
                   meanLossB=round(mean(int(r['lossB']) for r in batch), 2))


summary = []
for name, original in [('main', '../equipment/tuned.csv'), ('sizes', '../equipment/sizes.csv'),
                       ('range', 'range-before.csv'), ('fresh', None)]:
    current = read(name + '.csv')
    if original:
        previous = read(original)
        def setup(rows):
            return Counter((key(r), r['seed'], r['flip']) for r in rows)
        assert setup(previous) == setup(current)
    for version, data in ([('before', previous)] if original else []) + [('after', current)]:
        results = list(audit(name + '-' + version, data))
        totals = {k: sum(row[k] for row in results) for k in
                  'pairs changedPairs changedOutcome attackerWins defenderWins draws timeouts'.split()}
        print(name, version, totals)
        if version == 'after':
            assert totals['changedPairs'] == 0
        summary.extend(results)

with (folder / 'summary.csv').open('w', newline='') as stream:
    writer = csv.DictWriter(stream, fieldnames=summary[0], lineterminator='\n')
    writer.writeheader()
    writer.writerows(summary)
