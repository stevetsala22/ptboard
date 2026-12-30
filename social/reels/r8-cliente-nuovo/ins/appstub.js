// Stub Firebase per catturare l'app con dati demo (nessuna rete, nessun dato reale)
(function(){
  var NOW=Date.now();
  var UID='demo-pt';
  var store={};
  store['users/'+UID]={email:'marco.demo@example.com',nome:'Marco',plan:'pro',planType:'annuale',planExpiresAt:NOW+200*864e5,createdAt:NOW-40*864e5,tema:'light',lingua:'it',onboardingDone:true};
  store['users/'+UID+'/appdata/main']=window.__DEMO_MAIN||{patients:[],bookings:[],dataVersion:4,isLight:true};
  function ts(d){return {toDate:function(){return new Date(d)},toMillis:function(){return d},seconds:Math.floor(d/1000)};}
  function snap(path){var d=store[path];return {exists:!!d,id:path.split('/').pop(),data:function(){return d?JSON.parse(JSON.stringify(d)):undefined},get:function(k){return d&&d[k]}};}
  function qsnap(){return {empty:true,docs:[],size:0,forEach:function(){}};}
  function docRef(path){return {id:path.split('/').pop(),path:path,
    get:function(){return Promise.resolve(snap(path))},
    set:function(v,o){store[path]=Object.assign(o&&o.merge?(store[path]||{}):{},v);return Promise.resolve()},
    update:function(v){store[path]=Object.assign(store[path]||{},v);return Promise.resolve()},
    delete:function(){delete store[path];return Promise.resolve()},
    onSnapshot:function(cb){setTimeout(function(){cb(snap(path))},0);return function(){}},
    collection:function(c){return colRef(path+'/'+c)}};}
  function colRef(path){var q={doc:function(id){return docRef(path+'/'+(id||('x'+Math.random().toString(36).slice(2))))},
    add:function(){return Promise.resolve(docRef(path+'/new'))},
    get:function(){return Promise.resolve(qsnap())},onSnapshot:function(cb){setTimeout(function(){cb(qsnap())},0);return function(){}}};
    q.where=q.orderBy=q.limit=function(){return q};return q;}
  var db={collection:colRef,doc:docRef,batch:function(){return {set:function(){},update:function(){},delete:function(){},commit:function(){return Promise.resolve()}}},
    runTransaction:function(f){return f({get:function(r){return r.get()},set:function(){},update:function(){}})},enablePersistence:function(){return Promise.resolve()}};
  var user={uid:UID,email:'marco.demo@example.com',emailVerified:true,displayName:'Marco',providerData:[{providerId:'google.com'}],getIdToken:function(){return Promise.resolve('x')}};
  var auth={currentUser:user,onAuthStateChanged:function(cb){setTimeout(function(){cb(user)},50);return function(){}},signOut:function(){return Promise.resolve()},
    signInWithPopup:function(){return Promise.resolve({user:user})},getRedirectResult:function(){return Promise.resolve({})},setPersistence:function(){return Promise.resolve()},useDeviceLanguage:function(){}};
  var fs=function(){return db};fs.FieldValue={serverTimestamp:function(){return ts(Date.now())},arrayUnion:function(){return [].slice.call(arguments)},arrayRemove:function(){return []},delete:function(){return null},increment:function(n){return n}};
  fs.Timestamp={now:function(){return ts(Date.now())},fromDate:function(d){return ts(+d)},fromMillis:ts};
  var au=function(){return auth};au.GoogleAuthProvider=function(){this.setCustomParameters=function(){};this.addScope=function(){}};au.Auth={Persistence:{LOCAL:'local'}};
  window.firebase={initializeApp:function(){return {}},apps:[{}],auth:au,firestore:fs,app:function(){return {}}};
})();
