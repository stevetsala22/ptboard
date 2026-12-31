// Stub Firebase con dati demo di una palestra (nessuna rete, nessun dato reale)
(function(){
  var NOW=Date.now(),D=864e5,UID='demo-owner',G='g1';
  var S={};
  S['users/'+UID]={email:'sara.demo@example.com',nome:'Sara',plan:'pro',planType:'annuale',planExpiresAt:NOW+200*D,createdAt:NOW-90*D,tema:'light',lingua:'it',
    gymId:G,gymRole:'owner',gyms:[{id:G,nome:'Studio Forma',ruolo:'owner'}],lastSpace:'gym',spaces:['pt','gym'],onboardingDone:true};
  S['users/'+UID+'/appdata/main']={patients:[],bookings:[],dataVersion:4,isLight:true};
  S['gyms/'+G]={nome:'Studio Forma',ownerUid:UID,members:[UID,'t2','t3','t4'],
    memberRoles:{[UID]:'owner',t2:'trainer',t3:'trainer',t4:'trainer'},
    memberInfo:{[UID]:{nome:'Sara Conti',email:'sara.demo@example.com'},t2:{nome:'Giulia Neri',email:'giulia.demo@example.com'},t3:{nome:'Marco Riva',email:'marco.demo@example.com'},t4:{nome:'Luca Ferri',email:'luca.demo@example.com'}},
    activeInvites:[],createdAt:NOW-90*D};
  var cl=[['Bianchi','Paolo','Perdere peso','t3'],['Rossi','Anna','Tonificare','t2'],['Greco','Davide','Aumentare massa','t4'],['Esposito','Chiara','Salute','t2'],['Romano','Fabio','Forza','t3'],['Colombo','Elena','Resistenza',UID],['Ricci','Matteo','Perdere peso','t4'],['Marino','Sofia','Tonificare','t2']];
  cl.forEach(function(c,i){var id='P00'+(i+1);S['gyms/'+G+'/clients/'+id]={nome:c[1],cognome:c[0],obiettivo:c[2],createdByUid:c[3],createdAt:NOW-(20+i*3)*D,codice:'P00'+(i+1),test:{mwtDist:String(460+i*25),stsRip:String(11+i)},ddn:'12/04/19'+(80+i),sesso:i%2?'F':'M',schede:[]};});
  function clone(x){return x===undefined?undefined:JSON.parse(JSON.stringify(x));}
  function snap(path){var d=S[path];return {exists:!!d,id:path.split('/').pop(),ref:docRef(path),data:function(){return clone(d)},get:function(k){return d&&d[k]}};}
  function children(col){var n=col.split('/').length;return Object.keys(S).filter(function(k){return k.indexOf(col+'/')===0&&k.split('/').length===n+1;});}
  function qsnap(col,filters){var ks=children(col).filter(function(k){return filters.every(function(f){var v=S[k][f[0]];if(f[1]==='array-contains')return Array.isArray(v)&&v.indexOf(f[2])!==-1;if(f[1]==='==')return v===f[2];return true;});});
    var docs=ks.map(snap);return {empty:!docs.length,docs:docs,size:docs.length,forEach:function(cb){docs.forEach(cb)}};}
  function docRef(path){return {id:path.split('/').pop(),path:path,
    get:function(){return Promise.resolve(snap(path))},
    set:function(v,o){S[path]=Object.assign(o&&o.merge?(S[path]||{}):{},clone(v));return Promise.resolve()},
    update:function(v){S[path]=Object.assign(S[path]||{},clone(v));return Promise.resolve()},
    delete:function(){delete S[path];return Promise.resolve()},
    onSnapshot:function(cb){setTimeout(function(){cb(snap(path))},0);return function(){}},
    collection:function(c){return colRef(path+'/'+c)}};}
  function colRef(path,filters){filters=filters||[];var q={doc:function(id){return docRef(path+'/'+(id||('x'+Math.random().toString(36).slice(2,9))))},
    add:function(v){var r=docRef(path+'/x'+Math.random().toString(36).slice(2,9));S[r.path]=clone(v);return Promise.resolve(r)},
    get:function(){return Promise.resolve(qsnap(path,filters))},onSnapshot:function(cb){setTimeout(function(){cb(qsnap(path,filters))},0);return function(){}},
    where:function(a,b,c){return colRef(path,filters.concat([[a,b,c]]))},orderBy:function(){return q},limit:function(){return q}};return q;}
  var db={collection:function(c){return colRef(c)},doc:docRef,batch:function(){return {set:function(){},update:function(){},delete:function(){},commit:function(){return Promise.resolve()}}},
    runTransaction:function(f){return f({get:function(r){return r.get()},set:function(){},update:function(){}})}};
  var user={uid:UID,email:'sara.demo@example.com',emailVerified:true,displayName:'Sara',providerData:[{providerId:'google.com'}],getIdToken:function(){return Promise.resolve('x')}};
  var auth={currentUser:user,onAuthStateChanged:function(cb){setTimeout(function(){cb(user)},50);return function(){}},signOut:function(){return Promise.resolve()},
    signInWithPopup:function(){return Promise.resolve({user:user})},getRedirectResult:function(){return Promise.resolve({})},setPersistence:function(){return Promise.resolve()},useDeviceLanguage:function(){}};
  function ts(d){return {toDate:function(){return new Date(d)},toMillis:function(){return d},seconds:Math.floor(d/1000)};}
  var fs=function(){return db};fs.FieldValue={serverTimestamp:function(){return Date.now()},arrayUnion:function(){return [].slice.call(arguments)},arrayRemove:function(){return []},delete:function(){return null},increment:function(n){return n}};
  fs.Timestamp={now:function(){return ts(Date.now())},fromDate:function(d){return ts(+d)},fromMillis:ts};
  var au=function(){return auth};au.GoogleAuthProvider=function(){this.setCustomParameters=function(){};this.addScope=function(){}};au.Auth={Persistence:{LOCAL:'local'}};
  window.firebase={initializeApp:function(){return {}},apps:[{}],auth:au,firestore:fs,app:function(){return {}}};
})();
