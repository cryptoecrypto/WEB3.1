import json,sys
tree=json.load(open('web3.1/crypy-tree-main.json'))
html=[e['path'] for e in tree['entries'] if e['type']=='blob' and e['path'].lower().endswith(('.html','.htm'))]
assert len(html)==tree['totalHtml']==437, (len(html),tree['totalHtml'])
assert len(html)==len(set(html)), 'duplicata'
assert all(not p.lower().endswith('.dll') for p in html)
assert all('://' not in p for p in html)
folders={e['path'] for e in tree['entries'] if e['type']=='tree'}
for p in html:
    parts=p.split('/')
    for i in range(len(parts)-1):
        assert '/'.join(parts[:i+1]) in folders, p
print(f"OK: {len(html)} HTMLs na arvore, {len(folders)} pastas, 0 duplicatas, 0 DLL, 0 saidas externas")
