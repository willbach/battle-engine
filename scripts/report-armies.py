"""Summarize army-index swaps. Run after the simulations in docs/army-trials.md."""
import csv
from collections import defaultdict
from pathlib import Path

folder = Path(__file__).resolve().parents[1] / 'reports' / 'armies'


def read(name):
    cases = defaultdict(dict)
    with (folder / (name + '.csv')).open() as stream:
        for row in csv.DictReader(stream):
            key = row['case'], row['seed']
            assert row['flip'] not in cases[key]
            cases[key][row['flip']] = row
    return cases


def summarize(name, cases):
    groups = defaultdict(list)
    for (case, _), runs in cases.items():
        a, b = runs['0'], runs['1']
        assert len(runs) == 2
        if name != 'before':
            assert a['sameFire'] == 'true' and a['firstDiff'] == '-', a
            assert dict(a, flip='1') == b, (a, b)
        groups[case].append((a, b))
    for case, pairs in groups.items():
        rows = [r for pair in pairs for r in pair]
        yield dict(build=name, case=case, pairs=len(pairs),
                   changedOutcome=sum(a['winner'] != b['winner'] for a, b in pairs),
                   changedFire=sum(a['sameFire'] != 'true' for a, _ in pairs),
                   changedState=sum(a['firstDiff'] != '-' for a, _ in pairs),
                   timeouts=sum(r['winner'] == 'limit' for r in rows),
                   redirectTicks=sum(int(r['redirectTicks']) for r in rows),
                   volleys=sum(int(r['volleys']) for r in rows),
                   bullets=sum(int(r['bullets']) for r in rows))


before, after, fresh = (read(name) for name in ['before', 'after', 'new'])
assert before.keys() == after.keys()
def extended(data, filename):
    longer = read(filename)
    assert data.keys() == longer.keys()
    for key, runs in data.items():
        for flip, original in runs.items():
            rerun = longer[key][flip]
            if original['winner'] != 'limit':
                assert original == rerun
            else:
                assert int(rerun['ticks']) >= int(original['ticks'])
    return longer


summary = []
for name, data in [('before', before), ('after', after), ('new', fresh),
                   ('extended', extended(after, 'extended')),
                   ('new-long', extended(fresh, 'new-long'))]:
    batch = list(summarize(name, data))
    print(name, {k: sum(row[k] for row in batch) for k in list(batch[0])[2:]})
    summary.extend(batch)

with (folder / 'summary.csv').open('w', newline='') as stream:
    writer = csv.DictWriter(stream, fieldnames=summary[0], lineterminator='\n')
    writer.writeheader()
    writer.writerows(summary)
