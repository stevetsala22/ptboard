# usage: python3 ig.py <id> [--dry]   (--dry = crea i contenitori senza pubblicare)
import json,sys,time,urllib.request,urllib.parse,os
G="https://graph.facebook.com/v21.0/"; IG="17841480648270922"; PAGE="1032893199913222"
def call(path,data=None,tok=None):
    d=dict(data or {}); d['access_token']=tok
    if data is None: req=urllib.request.Request(G+path+('&' if '?' in path else '?')+urllib.parse.urlencode(d))
    else: req=urllib.request.Request(G+path,data=urllib.parse.urlencode(d).encode())
    try: return json.load(urllib.request.urlopen(req))
    except urllib.error.HTTPError as e: return json.load(e)
acc=json.load(urllib.request.urlopen(G+"me/accounts?fields=id,access_token"))
tok=[a for a in acc['data'] if a['id']==PAGE][0]['access_token']
pid=sys.argv[1]; dry='--dry' in sys.argv
res=json.load(open('igres.json')) if os.path.exists('igres.json') else {}
if pid in res: print('GIA PUBBLICATO',res[pid]); sys.exit(0)
o=[x for x in json.load(open('manifest.json')) if x['id']==pid][0]
def wait(c):
    for _ in range(40):
        s=call(c+"?fields=status_code,status",None,tok)
        if s.get('status_code')=='FINISHED': return
        if s.get('status_code') in ('ERROR','EXPIRED'): print('ERR',s); sys.exit(1)
        time.sleep(3)
    print('timeout',c); sys.exit(1)
if len(o['images'])==1:
    c=call(IG+"/media",{"image_url":o['images'][0],"caption":o['caption']},tok)
else:
    kids=[]
    for u in o['images']:
        k=call(IG+"/media",{"image_url":u,"is_carousel_item":"true"},tok)
        if 'id' not in k: print('ERR child',k); sys.exit(1)
        wait(k['id']); kids.append(k['id'])
    c=call(IG+"/media",{"media_type":"CAROUSEL","children":",".join(kids),"caption":o['caption']},tok)
if 'id' not in c: print('ERR container',c); sys.exit(1)
wait(c['id']); print('container ok',c['id'])
if dry: sys.exit(0)
p=call(IG+"/media_publish",{"creation_id":c['id']},tok)
if 'id' not in p: print('ERR publish',p); sys.exit(1)
m=call(p['id']+"?fields=permalink,timestamp",None,tok)
res[pid]=m; json.dump(res,open('igres.json','w'),indent=1); print('PUBBLICATO',m)
