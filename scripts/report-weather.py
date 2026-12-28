"""Summarize matched Highland Crossing replays from both builds."""
import csv
from collections import Counter
from pathlib import Path
from statistics import median

folder = Path(__file__).resolve().parents[1] / 'reports' / 'weather'


def load(version):
    rows = {}
    for prefix in ('', 'fresh-'):
        with (folder / f'{prefix}{version}.csv').open() as stream:
            for r in csv.DictReader(stream):
                key = r['weather'], int(r['seed'])
                assert key not in rows
                rows[key] = r
    return rows


before, after = load('before'), load('after')
assert before.keys() == after.keys()
assert len(after) == 96
assert all(r['winner'] != 'limit' for r in after.values())
# Verify that the saved baseline still contains the original six battles.
for i, seconds in enumerate([327.5, 393.5, 169.5, 135, 510, 163.5], start=101):
    assert float(before['original', i * 93827]['seconds']) == seconds

with (folder / 'swaps.csv').open() as stream:
    for row in csv.DictReader(stream):
        assert row['sameFire'] == 'true' and row['firstDiff'] == '-'
        if row['case'] == 'snow':
            replay = after['original', int(row['seed'])]
            assert float(replay['seconds']) == int(row['ticks']) / 30
            assert replay['winner'] == row['winner'] and replay['bullets'] == row['bullets']

results = []
for name in dict.fromkeys(k[0] for k in before):
    for version, data in [('before', before), ('after', after)]:
        batch = [r for (weather, _), r in data.items() if weather == name]
        assert len(batch) == 12
        summary = {k: round(median(float(r[k]) for r in batch), 2)
                   for k in ('seconds', 'longestQuiet', 'firstHit', 'bullets', 'peakFatigue', 'travel')}
        results.append(dict(weather=name, version=version, **summary,
                            maxSeconds=max(float(r['seconds']) for r in batch),
                            maxQuiet=max(float(r['longestQuiet']) for r in batch),
                            winsA=Counter(r['winner'] for r in batch)['A']))
with (folder / 'summary.csv').open('w', newline='') as stream:
    writer = csv.DictWriter(stream, fieldnames=results[0], lineterminator='\n')
    writer.writeheader()
    writer.writerows(results)
