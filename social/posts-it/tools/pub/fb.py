import json,sys,urllib.request,urllib.parse,datetime
from zoneinfo import ZoneInfo
G="https://graph.facebook.com/v21.0/"
PAGE="1032893199913222"
def call(path,data=None,tok=None):
    d=dict(data or {}); 
    if tok: d['access_token']=tok
    if data is None:
        url=G+path+('&' if '?' in path else '?')+urllib.parse.urlencode(d); req=urllib.request.Request(url)
    else:
        req=urllib.request.Request(G+path,data=urllib.parse.urlencode(d).encode())
    try: return json.load(urllib.request.urlopen(req))
    except urllib.error.HTTPError as e: return json.load(e)
acc=call("me/accounts?fields=id,access_token")
ptok=[a for a in acc['data'] if a['id']==PAGE][0]['access_token']
FEED="--feed" in sys.argv
only=[a for a in sys.argv[1:] if a!="--feed"]
res=json.load(open('fbres.json')) if __import__('os').path.exists('fbres.json') else {}
for o in json.load(open('manifest.json')):
    if only and o['id'] not in only: continue
    if o['id'] in res: print('skip',o['id']); continue
    ts=int(datetime.datetime.fromisoformat(o['date']+"T18:30").replace(tzinfo=ZoneInfo("Europe/Rome")).timestamp())
    if len(o["images"])==1 and not FEED:
        r=call(PAGE+"/photos",{"url":o['images'][0],"caption":o.get('caption_fb',o['caption']),"published":"false","scheduled_publish_time":str(ts)},ptok)
    else:
        ids=[]
        for u in o['images']:
            p=call(PAGE+"/photos",{"url":u,"published":"false","temporary":"true"},ptok)
            if 'id' not in p: print('photo err',o['id'],p); sys.exit(1)
            ids.append(p['id'])
        d={"message":o.get('caption_fb',o['caption']),"published":"false","scheduled_publish_time":str(ts)}
        for i,x in enumerate(ids): d["attached_media[%d]"%i]=json.dumps({"media_fbid":x})
        r=call(PAGE+"/feed",d,ptok)
    print(o['id'],o['date'],r)
    if 'id' in r or 'post_id' in r:
        res[o['id']]=r; json.dump(res,open('fbres.json','w'),indent=1)
    else: sys.exit(1)
