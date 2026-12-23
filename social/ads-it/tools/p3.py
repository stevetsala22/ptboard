import json
PAGE="1032893199913222"; IG="17841480648270922"; LINK="https://personaltrainerboard.com/inizia.html"
H=dict(l.split() for l in open('p3-hashes.txt'))
def tags(c): return "utm_source=meta&utm_medium=paid&utm_campaign=palier3&utm_content="+c
ST={
 "A":dict(h45="4bcec0e98bfb09d970f8de85ad4ac955",h916="4d8919dee61a7ee550755f24cc83e8d8",title="Basta schede su Excel",desc="Gratis, senza carta",
  body="Valutazione su carta, scheda su Excel, PDF sistemato a mano alle undici di sera. Con PT Board fai tutto nella stessa app: valutazione guidata in circa 20 minuti, scheda e programma di 4 settimane generati dalla valutazione, PDF con il tuo logo da mandare su WhatsApp. È gratis, nessuna carta di credito richiesta."),
 "B":dict(h45=H["B2-45"],h916=H["B2-916"],title="Valutazioni da professionista",desc="Norme ACSM e NSCA",
  body="Il primo incontro decide se il cliente resta. Con PT Board fai una valutazione guidata: anamnesi, PAR-Q, composizione corporea, test funzionali (6 minuti di cammino, sit-to-stand, handgrip, plank). L'app confronta i risultati con norme ACSM, NSCA e Rikli & Jones e ti propone la scheda. Gratis, nessuna carta di credito."),
 "C":dict(h45=H["C2-45"],h916=H["C2-916"],title="La scheda sul telefono del cliente",desc="Gratis, senza carta",
  body="Il tuo cliente apre un link sul telefono e trova la scheda del giorno: esercizi con le immagini, timer per EMOM e AMRAP, carichi e ripetizioni da segnare, lo storico delle sedute. Nessuna app da installare. Tu la prepari in PT Board, gratis."),
}
CAR={
 "A":dict(body="Quante ore passi ogni settimana a impaginare schede? PT Board parte dalla valutazione del cliente e ti propone la scheda: tu la modifichi come vuoi (superset, circuiti, EMOM, piramidali, drop set) e la invii in un minuto. Gratis, senza carta di credito.",
  cards=["Basta schede su Excel","Valutazione guidata","Scheda e programma di 4 settimane","PDF con il tuo logo","Inizia gratis"]),
 "B":dict(body="Numeri, non impressioni. Misuri il punto di partenza del cliente con test standard, gli consegni un PDF con il tuo logo e rifai i test alla fine del ciclo per mostrargli i progressi. PT Board è gratis: ti iscrivi e fai la prima valutazione oggi.",
  cards=["Il primo incontro che convince","Test standard","Norme ACSM e NSCA","Una scheda su quei dati","Inizia gratis"]),
 "C":dict(body="Basta schede in foto su WhatsApp. Con PT Board mandi al cliente un link con la sua scheda sempre aggiornata, oppure un PDF con il tuo logo. Lui segna quello che fa, tu vedi le sue sedute. Gratis, nessuna carta di credito.",
  cards=["Il cliente sa sempre cosa fare","Un link, niente app","Timer e storico inclusi","Oppure un PDF col tuo logo","Inizia gratis"]),
}
out={}
for k,a in ST.items():
  spec={"images":[{"hash":a["h45"],"adlabels":[{"name":f"{k}3_45"}]},{"hash":a["h916"],"adlabels":[{"name":f"{k}3_916"}]}],
   "bodies":[{"text":a["body"]}],"titles":[{"text":a["title"]}],"descriptions":[{"text":a["desc"]}],
   "link_urls":[{"website_url":LINK}],"call_to_action_types":["SIGN_UP"],"ad_formats":["SINGLE_IMAGE"],"optimization_type":"PLACEMENT",
   "asset_customization_rules":[
    {"customization_spec":{"publisher_platforms":["facebook","instagram"],"facebook_positions":["story","facebook_reels"],"instagram_positions":["story","reels"]},"image_label":{"name":f"{k}3_916"},"priority":1},
    {"customization_spec":{"publisher_platforms":["facebook","instagram"]},"image_label":{"name":f"{k}3_45"},"priority":2}]}
  out[k+"-v1"]={"name":f"P3 {k}-v1 – {a['title']}","object_story_spec":json.dumps({"page_id":PAGE,"instagram_user_id":IG}),"asset_feed_spec":json.dumps(spec,ensure_ascii=False),"url_tags":tags(k+"-v1")}
for k,a in CAR.items():
  hs=[H[f"{k}-{i}"] for i in range(1,5)]+[H["A-5"]]
  ch=[{"link":LINK,"image_hash":h,"name":n,"description":"Gratis, senza carta","call_to_action":{"type":"SIGN_UP","value":{"link":LINK}}} for h,n in zip(hs,a["cards"])]
  oss={"page_id":PAGE,"instagram_user_id":IG,"link_data":{"link":LINK,"message":a["body"],"child_attachments":ch,"multi_share_optimized":False,"multi_share_end_card":False,"call_to_action":{"type":"SIGN_UP","value":{"link":LINK}}}}
  out[k+"-car"]={"name":f"P3 {k}-car – carosello","object_story_spec":json.dumps(oss,ensure_ascii=False),"url_tags":tags(k+"-car")}
json.dump(out,open('p3-creatives.json','w'),ensure_ascii=False)
print(list(out))
