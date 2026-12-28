"""Pair firearm trials by deployment, seed and starting end across maps."""
import csv
import json
from pathlib import Path
from statistics import mean

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / 'reports' / 'terrain-layouts'
FIELDS = {'flat': 'Flat control', **{
    str(i): f['name'] for i, f in enumerate(json.loads((ROOT / 'content/battlefields.json').read_text()))
}}
MATCHED = ['matched', 'matched-five', 'matched-center', 'matched-left']
CASES = MATCHED + ['original', 'five', 'four', 'reverse-command', 'guns-command',
                   'five-pikes', 'four-pikes', 'center', 'mirror']
SEEDS = [i * 93827 for i in [*range(101, 107), *range(301, 307)]]


def read(field, folder=OUT):
    pairs = {}
    with (folder / (field + '.csv')).open() as stream:
        for row in csv.DictReader(stream):
            key = row.pop('case'), int(row.pop('seed')), int(row.pop('side'))
            army = int(row.pop('army'))
            assert row.pop('flip') == '0' and army in (0, 1)
            assert row['winner'] in ('A', 'B', 'draw', 'limit')
            pair = pairs.setdefault(key, {})
            assert army not in pair
            pair[army] = {k: v if k == 'winner' else float(v) for k, v in row.items()}
    assert pairs.keys() == {(c, s, end) for c in CASES for s in SEEDS for end in (0, 1)}
    for pair in pairs.values():
        for k in ('winner', 'ticks'):
            assert pair[0][k] == pair[1][k]
    # In the mirror case, switching ends only exchanges the army labels.
    for seed in SEEDS:
        for i in (0, 1):
            a = pairs['mirror', seed, 0][i]
            b = pairs['mirror', seed, 1][1-i]
            assert all(a[k] == b[k] for k in a if k != 'winner')
            assert a['winner'] == {'A': 'B', 'B': 'A'}.get(b['winner'], b['winner'])
    return pairs


def summarize(field, name, data, flat):
    cases = MATCHED if name == 'combined' else [name]
    keys = [k for k in data if k[0] in cases]
    wins = [data[k][0]['winner'] for k in keys]
    changes = [(flat[k][0]['winner'], data[k][0]['winner']) for k in keys]
    row = dict(field=FIELDS[field], case=name, battles=len(keys),
               A=wins.count('A'), B=wins.count('B'), draws=wins.count('draw'),
               limits=wins.count('limit'), AtoB=changes.count(('A', 'B')),
               BtoA=changes.count(('B', 'A')),
               seconds=round(mean(data[k][0]['ticks'] for k in keys) / 30, 1))
    for i, army in enumerate('AB'):
        samples = [data[k][i] for k in keys]
        row[army+'Plus'] = sum(data[k][i]['winner'] == army for k in keys if k[2] == i)
        row[army+'Minus'] = sum(data[k][i]['winner'] == army for k in keys if k[2] != i)
        row[army+'BlockedPct'] = round(100 * sum(r['blocked'] for r in samples)
                                       / sum(r['inRange'] for r in samples), 1)
        for stat in ['bullets60', 'loss60', 'travel60', 'gunDamage60']:
            row[army+stat] = round(mean(r[stat] for r in samples), 1)
        row[army+'Focus'] = round(mean(r['focus'] for r in samples) / 60, 2)
        row[army+'LeaderBreak60'] = sum(0 < r['leaderBreak'] <= 1800 for r in samples)
        row[army+'LeaderFirst'] = sum(
            0 < data[k][i]['leaderBreak'] < (data[k][1-i]['leaderBreak'] or float('inf'))
            for k in keys)
        shots = [r['first'] / 30 for r in samples if r['first']]
        row[army+'FirstSeconds'] = round(mean(shots), 2) if shots else None
    return row


def main():
    flat = read('flat')
    rows = []
    for field in FIELDS:
        data = flat if field == 'flat' else read(field)
        for case in ['combined', *CASES]:
            rows.append(summarize(field, case, data, flat))
    with (OUT / 'summary.csv').open('w', newline='') as stream:
        writer = csv.DictWriter(stream, fieldnames=rows[0], lineterminator='\n')
        writer.writeheader()
        writer.writerows(rows)
    template = (ROOT / 'scripts/terrain-layouts.html').read_text()
    (OUT / 'index.html').write_text(template.replace('/*DATA*/', json.dumps(rows)))
    for row in rows:
        if row['case'] == 'combined':
            print(row['field'], row['A'], row['B'], row['draws'], row['limits'])


if __name__ == '__main__':
    main()
