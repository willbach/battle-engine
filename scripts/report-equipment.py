"""Summarize paired release-mode runs. See docs/equipment-trials.md."""
import csv
from collections import Counter, defaultdict
from pathlib import Path
from statistics import mean

folder = Path(__file__).resolve().parents[1] / 'reports' / 'equipment'
identity = 'group attacker armorA shieldA densityA defender armorB shieldB densityB range n filesB bardedA'.split()


def load(file):
    with (folder / file).open() as stream:
        rows = list(csv.DictReader(stream))
    for r in rows:
        r.setdefault('filesB', '10')
        r.setdefault('bardedA', 'false')
    return rows


def group(rows):
    groups = defaultdict(list)
    for r in rows:
        groups[tuple(r[k] for k in identity)].append(r)
    return groups


def metrics(rows):
    outcomes = Counter(r['result'] for r in rows)
    return dict(runs=len(rows), attackerWins=outcomes['a'], defenderWins=outcomes['b'],
                draws=outcomes['draw'], timeouts=outcomes['timeout'],
                meanSeconds=round(mean(int(r['ticks']) / 30 for r in rows), 2),
                meanLossA=round(mean(int(r['lossA']) for r in rows), 2),
                meanLossB=round(mean(int(r['lossB']) for r in rows), 2),
                routsA=sum(r['routA']=='true' for r in rows),
                routsB=sum(r['routB']=='true' for r in rows))


def pairs(rows):
    return [(r['seed'], r['flip']) for r in rows]


before, after, extra = [group(load(file)) for file in ('baseline.csv', 'tuned.csv', 'sizes.csv')]
assert before.keys() == after.keys()
for key in before:
    assert pairs(before[key]) == pairs(after[key])
results = []
for build, groups in [('baseline', before), ('tuned', after), ('sizes', extra)]:
    for key, rows in groups.items():
        assert len(set(pairs(rows))) == len(rows)
        assert Counter(r['seed'] for r in rows) == Counter({r['seed']:2 for r in rows})
        results.append(dict(build=build, **dict(zip(identity, key)), **metrics(rows)))
    combined = sum(groups.values(), [])
    print(build, metrics(combined))
    for flip in ('0','1'):
        print('Attacker on army', flip, metrics([r for r in combined if r['flip']==flip])['attackerWins'])
with (folder/'summary.csv').open('w', newline='') as stream:
    writer = csv.DictWriter(stream, fieldnames=results[0],lineterminator='\n')
    writer.writeheader()
    writer.writerows(results)
