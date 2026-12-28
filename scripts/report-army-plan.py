"""Pair army-wide planning with the preceding formation-level decisions."""
import runpy
from pathlib import Path

audit = runpy.run_path(str(Path(__file__).with_name('report-terrain-ai.py')))
baseline = audit['out']
out = baseline.parent / 'army-plan'


def compare(field):
    return audit['compare'](field, baseline, out)


def duels(field, fresh=False):
    seeds = [s * 93827 for s in range(401, 413)] if fresh else audit['seeds']
    return audit['duels'](field, seeds, fresh=fresh, folder=out, include_command=True)


def holdout():
    return audit['duels']('5', [s * 93827 for s in range(501, 513)],
                          folder=out, include_command=True, source='ridge-holdout.csv')


if __name__ == '__main__':
    comparison = [r for f in audit['fields'] for r in compare(f)]
    duel = [r for f in audit['fields'] for r in duels(f)]
    fresh = duels('5', True)
    check = holdout()
    audit['write']('holdout.csv', check, out)
    for name, rows in zip(['comparison', 'duels', 'fresh'], [comparison, duel, fresh]):
        audit['write'](name + '.csv', rows, out)
    audit['render'](out, [comparison, duel, fresh, check], title='Army terrain planning',
                    section='Army coordination', new='Army planning', old='Local AI',
                    extra_table=Path(__file__).with_name('ridge-check.html').read_text())
    for row in duel:
        if row['case'] == 'both':
            print(row['field'], row['new'], row['old'])
