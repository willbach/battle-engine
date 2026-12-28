"""Rebuild evidence links from local copies of the Met CSV and reference HTML.
Run from the engine directory. Requires beautifulsoup4 and lxml.
"""
import csv,json,re,sys,unicodedata
from collections import defaultdict
from pathlib import Path
from bs4 import BeautifulSoup
root=Path('content/arsenal')
def norm(v):
    return re.sub('[^a-z0-9]+',' ',unicodedata.normalize('NFKD',v).encode('ascii','ignore').decode().lower()).strip()
keys={}
for line in (root/'types.txt').read_text().splitlines():
    if not line or line.startswith('#'): continue
    for item in line.split('|')[2].split(';'):
        name,*aliases=item.split('=')
        for k in [name,*aliases]:
            assert norm(k) not in keys or keys[norm(k)]==name,(k,name,keys.get(norm(k)))
            keys[norm(k)]=name
evidence=defaultdict(dict)
csv.field_size_limit(10000000)
for r in csv.DictReader(open(sys.argv[1],encoding='utf-8-sig')):
    if not r['Object End Date'] or int(r['Object End Date'])>=1900:continue
    if not r['Object Begin Date'] or int(r['Object Begin Date'])>int(r['Object End Date']):continue
    label=re.sub('<[^>]+>','',r['Object Name']).strip()
    if re.search('miniature|ceremonial|model of|votive|toy|ritual|replica|ornamental|practice|print|miniature|fragment',r['Title'],re.I):continue
    # Match the museum's object name, never a keyword from a painting or print.
    match=re.fullmatch(r'(?:Pair of |Blade and mounting for a |Blade for a )?([^(]+?)(?: \(([^)]+)\))?(?: with (?:sheath|scabbard))?',label,re.I)
    if not match:continue
    core,detail=match.groups()
    if detail and norm(core) not in keys and norm(core) not in ('short sword','long sword','polearm','pole arm','short blade'):continue
    name=keys.get(norm(detail or core))
    if name=='Baton':continue
    if not name or (name in ['Mortar','Halberd','Club','Knife','Axe','Bow','Staff','Dart','Mace','Sling','Blade','Arrow','Gun','Sword cane','Fire arrow','Target rifle','Trident','Dagger','Spear','Saber','Cannon','Hatchet','Baton','Boomerang','Maul','Pistol','Bolas','Katar'] and r['Department']!='Arms and Armor'):continue
    if r['Department'] not in ['Arms and Armor','Ancient Near Eastern Art','Greek and Roman Art','Egyptian Art','Arts of Africa, Oceania, and the Americas','Islamic Art','The American Wing','Asian Art']:continue
    o={'object':int(r['Object ID']),'start':int(r['Object Begin Date']),'end':int(r['Object End Date']),'label':label,'culture':r['Culture'] or r['Country']}
    item=evidence[name]
    if 'met' not in item or o['end']<item['met']['end']:item['met']=o
pages={}
for f in sorted(Path(sys.argv[2]).iterdir()):
    if not f.is_file() or f.stat().st_size<12000:continue
    html=BeautifulSoup(f.read_bytes(),'lxml',from_encoding='utf-8')
    url=html.select_one('link[rel=canonical]')
    if not url or not url['href'].startswith('https://en.wikipedia.org/wiki/'):continue
    for x in html.select('sup, .navbox, .reflist, .metadata, .sidebar, .mw-editsection, .infobox, .hatnote, .toc'):x.decompose()
    body=' '+norm(' '.join(t.get_text(' ',strip=True) for t in html.select('section p, section li, section th, section td, section h2, section h3')))+' '
    page=url['href'].split('/wiki/')[1]
    if len(body)<120:continue
    pages[page]=body
priority=['List_of_firearms_before_the_20th_century','List_of_weapons_in_the_American_Civil_War','Types_of_swords','Types_of_daggers','Polearm','List_of_medieval_and_early_modern_gunpowder_artillery']
for k,name in keys.items():
    if len(k)<4 or k in ['gun staff','sang','baker','basilisk','sword','general','club','throwing','sling','dart','staff','spear','sword','knife','dragoon','cutlass','sabre','pike','cannon','mortar','baton','repeater','mine','bow','rifle','revolver','axe','gun','pistol','shotgun','sword','saber','lance','howitzer','shield','arrow','grenade']:continue
    links=[p for p,t in pages.items() if ' '+k+' ' in t or ' '+k+'s ' in t]
    if not links:continue
    links.sort(key=lambda p:(0 if norm(p)==k else 1,priority.index(p) if p in priority else 99,len(pages[p])))
    evidence[name].setdefault('index',links[0])
(root/'links.json').write_text(json.dumps(evidence,ensure_ascii=False,indent=2,sort_keys=True)+'\n')
print(len(pages),'pages',len(evidence),'matches',sum('met' in e for e in evidence.values()),'museum objects')
