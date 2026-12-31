# usage: python3 reel.py fb <id>   (programma il video sulla Pagina FB)
#        python3 reel.py ig <id> [--dry]   (pubblica il Reel su Instagram)
import json,sys,time,urllib.request,urllib.parse,os,datetime
from zoneinfo import ZoneInfo
G="https://graph.facebook.com/v21.0/"; IG="17841480648270922"; PAGE="1032893199913222"
def call(path,data=None,tok=None):
    d=dict(data or {}); d['access_token']=tok
    if data is None: req=urllib.request.Request(G+path+('&' if '?' in path else '?')+urllib.parse.urlencode(d))
    else: req=urllib.request.Request(G+path,data=urllib.parse.urlencode(d).encode())
    try: return json.load(urllib.request.urlopen(req,timeout=300))
    except urllib.error.HTTPError as e: return json.load(e)
acc=json.load(urllib.request.urlopen(G+"me/accounts?fields=id,access_token"))
tok=[a for a in acc['data'] if a['id']==PAGE][0]['access_token']
where,rid=sys.argv[1],sys.argv[2]; dry='--dry' in sys.argv
o=[x for x in json.load(open('reels.json')) if x['id']==rid][0]
resf='reelres.json'; res=json.load(open(resf)) if os.path.exists(resf) else {}
key=where+':'+rid
if key in res: print('GIA FATTO',res[key]); sys.exit(0)
if where=='fb':
    ts=int(datetime.datetime.fromisoformat(o['date']+"T18:30").replace(tzinfo=ZoneInfo("Europe/Rome")).timestamp())
    cap=o['caption'].replace("👉 link in bio","👉 https://personaltrainerboard.com")
    if ts>time.time()+900: r=call(PAGE+"/videos",{"file_url":o['video'],"description":cap,"published":"false","scheduled_publish_time":str(ts)},tok)
    elif o.get('file'):  # caricamento diretto del file (Facebook non sempre scarica da raw.githubusercontent)
        import subprocess
        out=subprocess.run(['curl','-s','-X','POST',G+PAGE+'/videos','--form-string','access_token='+tok,'--form-string','description='+cap,'--form-string','published=true','-F','source=@'+o['file']+';type=video/mp4'],capture_output=True,text=True,timeout=600).stdout
        r=json.loads(out)
        if 'id' in r: time.sleep(5); r=call(r['id']+"?fields=permalink_url,created_time",None,tok)
    else: r=call(PAGE+"/videos",{"file_url":o['video'],"description":cap,"published":"true"},tok)  # data passata: subito
else:
    c=call(IG+"/media",{"media_type":"REELS","video_url":o['video'],"caption":o['caption'],"share_to_feed":"true"},tok)
    if 'id' not in c: print('ERR',c); sys.exit(1)
    for _ in range(60):
        s=call(c['id']+"?fields=status_code,status",None,tok)
        if s.get('status_code')!='IN_PROGRESS': break
        time.sleep(5)
    if s.get('status_code')!='FINISHED': print('ERR',s); sys.exit(1)
    print('container ok',c['id'])
    if dry: sys.exit(0)
    p=call(IG+"/media_publish",{"creation_id":c['id']},tok)
    if 'id' not in p: print('ERR publish',p); sys.exit(1)
    r=call(p['id']+"?fields=permalink,timestamp",None,tok)
print(key,r)
if 'id' in r: res[key]=r; json.dump(res,open(resf,'w'),indent=1)
else: sys.exit(1)
