"""Audit matched firing layouts. See docs/firearm-layouts.md."""
import csv
from collections import defaultdict, Counter
from pathlib import Path
from statistics import mean

folder = Path(__file__).resolve().parents[1] / 'reports' / 'layouts'


def read(files):
    setups = defaultdict(dict)
    for file in files:
        with (folder / (file + '.csv')).open() as stream:
            for r in csv.DictReader(stream):
                key = r['case'], r['seed'], r['side']
                entry = r['flip'], r['army']
                assert entry not in setups[key]
                setups[key][entry] = r
    grouped = defaultdict(list)
    swaps = 0
    for (name, seed, side), data in setups.items():
        a, b = [data['0', s] for s in '01']
        assert a['winner'] == b['winner'] and a['ticks'] == b['ticks']
        assert len(data) in (2, 4)
        if len(data) == 4:
            for r in (a, b):
                assert dict(r, flip='1') == data['1', r['army']]
            swaps += 1
        grouped[name].append((a, b))
    return grouped, swaps


def summarize(version, name, pairs):
    assert len(pairs) == 24
    assert len(set(a['seed'] for a, _ in pairs)) == 12
    wins = Counter(a['winner'] for a, _ in pairs)
    row = dict(build=version, case=name, battles=len(pairs), winsA=wins['A'], winsB=wins['B'],
               draws=wins['draw'], limits=wins['limit'])
    for side in '01':
        row['winsA_side' + side] = sum(a['side'] == side and a['winner'] == 'A' for a, _ in pairs)
    for i, label in enumerate('AB'):
        army = [p[i] for p in pairs]
        for field in ('bullets60', 'gunDamage60', 'loss60', 'travel60'):
            row[field + label] = round(mean(float(a[field]) for a in army), 1)
        row['focus' + label] = round(mean(int(a['focus']) for a in army) / 60, 2)
        row['blockedPct' + label] = round(100 * sum(int(a['blocked']) for a in army)
                                          / sum(int(a['inRange']) for a in army), 1)
        row['leaderFirst' + label] = sum(0 < int(p[i]['leaderBreak']) <
                                         (int(p[1-i]['leaderBreak']) or 99999) for p in pairs)
    return row


old, _ = read(['before', 'fresh-before', 'additional-101', 'additional-301'])
new, checks = read(['after', 'fresh-after'])
assert old.keys() == new.keys() and len(old) == 13 and checks == 26
rows = []
for name in old:
    assert {(a['seed'], a['side']) for a, _ in old[name]} == {(a['seed'], a['side']) for a, _ in new[name]}
    for version, data in [('before', old), ('after', new)]:
        rows.append(summarize(version, name, data[name]))
with (folder / 'summary.csv').open('w', newline='') as stream:
    writer = csv.DictWriter(stream, fieldnames=rows[0], lineterminator='\n')
    writer.writeheader()
    writer.writerows(rows)
print(sum(r['battles'] for r in rows), 'main battles,', checks, 'extra index swaps,',
      sum(r['limits'] for r in rows), 'timeouts')
