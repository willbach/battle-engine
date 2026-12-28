"""Audit unchanged deployments and old vs new AI trials."""
import csv
import json
import runpy
from pathlib import Path
from statistics import mean

base = runpy.run_path(str(Path(__file__).with_name('report-terrain-layouts.py')))
out = base['ROOT'] / 'reports' / 'terrain-ai'
read = base['read']
fields = base['FIELDS']
matched = base['MATCHED']
seeds = base['SEEDS']


def duels(field, seeds=seeds, *, fresh=False, folder=out, source=None, include_command=False):
    pairs = {}
    file = source or ('ridge-fresh.csv' if fresh else f'duel-{field}.csv')
    with (folder / file).open() as stream:
        for r in csv.DictReader(stream):
            k = r.pop('case'), int(r.pop('seed')), int(r.pop('side'))
            index = int(r.pop('flip')), int(r.pop('army'))
            assert index not in pairs.setdefault(k, {})
            pairs[k][index] = r
    assert set(pairs) == {(c, s, end) for c in ('mirror', 'cluster')
                          for s in seeds for end in (0, 1)}
    for k, pair in pairs.items():
        assert len(pair) == (4 if k[1] == seeds[0] else 2)
        for army in (0, 1):
            if k[1] == seeds[0]:
                assert pair[0, army] == pair[1, army]
            assert pair[0, army]['winner'] == pair[0, 0]['winner']
            assert pair[0, army]['ticks'] == pair[0, 0]['ticks']
    rows = []
    for case in ['both', 'mirror', 'cluster']:
        battles = [p for k, p in pairs.items() if case == 'both' or k[0] == case]
        wins = [p[0, 0]['winner'] for p in battles]
        assert set(wins) <= {'A', 'B', 'draw', 'limit'}
        row = dict(field=fields[field], case=case, new=wins.count('A'), old=wins.count('B'),
                   draws=wins.count('draw'), limits=wins.count('limit'))
        for i, ai in enumerate(('new', 'old')):
            if include_command:
                row[ai+'LeaderFirst'] = sum(
                    0 < int(p[0, i]['leaderBreak']) < (int(p[0, 1-i]['leaderBreak']) or float('inf'))
                    for p in battles)
            for col in ('bullets60', 'loss60', 'travel60'):
                row[ai+col] = round(mean(float(p[0, i][col]) for p in battles), 1)
            row[ai+'Blocked'] = blocked([p[0, i] for p in battles])
        rows.append(row)
    return rows


def blocked(samples):
    return round(100 * sum(float(r['blocked']) for r in samples)
                 / sum(float(r['inRange']) for r in samples), 2)


def compare(field, baseline=base["OUT"], folder=out):
    old, new = read(field, baseline), read(field, folder)
    assert old.keys() == new.keys()
    for case in ['combined', *base['CASES']]:
        keys = [k for k in old if k[0] in (matched if case == 'combined' else [case])]
        row = dict(field=fields[field], case=case, battles=len(keys))
        for label, data in [('old', old), ('new', new)]:
            summary = base['summarize'](field, case, data, old)
            for k, v in summary.items():
                if k not in ('case', 'field', 'battles', 'AtoB', 'BtoA'):
                    row[label+k] = v
            samples = [data[k][i] for k in keys for i in (0, 1)]
            row[label+'Blocked'] = blocked(samples)
            for metric in ('bullets60', 'loss60', 'travel60'):
                row[label+metric] = round(mean(s[metric] for s in samples), 2)
        row['AtoB'] = summary['AtoB']
        row['BtoA'] = summary['BtoA']
        yield row


def write(name, rows, folder=out):
    with (folder / name).open('w', newline='') as stream:
        writer = csv.DictWriter(stream, fieldnames=rows[0], lineterminator='\n')
        writer.writeheader()
        writer.writerows(rows)


def render(folder, results, *, title, section, new, old, extra_table='<p id="fresh"></p>'):
    template = Path(__file__).with_name('terrain-ai.html').read_text()
    for key, value in dict(title=title, section=section, new=new, old=old, extra_table=extra_table).items():
        template = template.replace('{{' + key + '}}', value)
    (folder / 'index.html').write_text(template.replace('/*DATA*/', json.dumps(results)))


if __name__ == '__main__':
    comparison = [r for f in fields for r in compare(f)]
    duel = [r for f in fields for r in duels(f)]
    fresh = duels('5', [s * 93827 for s in range(401, 413)], fresh=True)
    write('fresh.csv', fresh)
    write('comparison.csv', comparison)
    write('duels.csv', duel)
    render(out, [comparison, duel, fresh], title='Terrain-aware commanders',
           section='Command trials', new='Revised AI', old='Previous AI')
    for r in comparison:
        if r['case'] == 'combined':
            print(r['field'], r['oldA'], r['newA'], r['oldBlocked'], r['newBlocked'])
