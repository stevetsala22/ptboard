import re,json,sys
md=open(sys.argv[1]).read()
base="https://raw.githubusercontent.com/stevetsala22/ptboard/d2a0556/social/posts-it/"
plan=[("2026-12-14","post-1.jpg"),("2026-12-16","c1-doppia-progressione/",6),("2026-12-18","post-2.jpg"),("2026-12-20","c2-blocchi/",6),("2026-12-22","post-3.jpg"),("2026-12-27","c3-gennaio/",6),("2026-12-30","s4-scarico/01.jpg"),("2027-01-02","c4-primo-incontro/",7),("2027-01-05","s5-split/01.jpg"),("2027-01-07","c5-rpe/",6),("2027-01-09","s6-link/01.jpg"),("2027-01-12","s7-modelli/01.jpg")]
secs=re.split(r'\n## ',md)[1:]
out=[]
for i,p in enumerate(plan):
    s=secs[i]; head,body=s.split('\n',1)
    key=p[1].rstrip('/')
    assert key.split('/')[0] in head, (head,key)
    imgs=[base+p[1]+"%02d.jpg"%k for k in range(1,p[2]+1)] if len(p)==3 else [base+p[1]]
    out.append({"id":key.split('/')[0].replace('.jpg',''),"date":p[0],"head":head,"images":imgs,"caption":body.strip()})
json.dump(out,open('manifest.json','w'),ensure_ascii=False,indent=1)
for o in out: print(o['date'],o['id'],len(o['images']),repr(o['caption'][:50]),'...',repr(o['caption'][-40:]))
