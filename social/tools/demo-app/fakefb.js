// Fake Firebase compat (demo offline). Nessun dato reale.
(function(){
  var STORE = window.__DEMO_STORE || {};
  function clone(x){return x===undefined?undefined:JSON.parse(JSON.stringify(x));}
  function isFV(v){return v&&v.__fv;}
  function applyData(old, data, merge){
    var out = merge ? Object.assign({}, old||{}) : {};
    Object.keys(data||{}).forEach(function(k){
      var v=data[k];
      if(k.indexOf('.')>0 && merge){ // field path
        var parts=k.split('.'),o=out;for(var i=0;i<parts.length-1;i++){o[parts[i]]=Object.assign({},o[parts[i]]||{});o=o[parts[i]];}
        o[parts[parts.length-1]]=resolve(o[parts[parts.length-1]],v);return;
      }
      out[k]=resolve(out[k],v);
    });
    return out;
  }
  function resolve(old,v){
    if(isFV(v)){
      if(v.t==='ts') return new Date().toISOString();
      if(v.t==='del') return undefined;
      if(v.t==='union'){var a=(old||[]).slice();v.a.forEach(function(x){if(a.indexOf(x)<0)a.push(x)});return a;}
      if(v.t==='remove'){return (old||[]).filter(function(x){return v.a.indexOf(x)<0});}
      if(v.t==='inc') return (old||0)+v.n;
    }
    return clone(v);
  }
  var listeners={};
  function notify(path){(listeners[path]||[]).forEach(function(f){f()});}
  function snap(path){var d=STORE[path];return {exists:d!==undefined,id:path.split('/').pop(),ref:docRef(path),data:function(){return clone(d)},get:function(k){return d?clone(d[k]):undefined}};}
  function docRef(path){
    return {id:path.split('/').pop(),path:path,
      collection:function(n){return colRef(path+'/'+n)},
      get:function(){return Promise.resolve(snap(path))},
      set:function(data,opts){STORE[path]=applyData(STORE[path],data,opts&&opts.merge);notify(path);return Promise.resolve()},
      update:function(data){STORE[path]=applyData(STORE[path],data,true);notify(path);return Promise.resolve()},
      delete:function(){delete STORE[path];notify(path);return Promise.resolve()},
      onSnapshot:function(cb){var f=function(){cb(snap(path))};(listeners[path]=listeners[path]||[]).push(f);setTimeout(f,0);return function(){}}
    };
  }
  function colRef(path,filters){
    filters=filters||[];
    function docs(){var pre=path+'/';return Object.keys(STORE).filter(function(k){return k.indexOf(pre)===0&&k.slice(pre.length).indexOf('/')<0}).map(snap)
      .filter(function(s){return filters.every(function(f){var v=s.data()[f[0]];if(f[1]==='=='){return v===f[2]}if(f[1]==='array-contains'){return (v||[]).indexOf(f[2])>=0}return true})});}
    var c={id:path.split('/').pop(),path:path,
      doc:function(id){return docRef(path+'/'+(id||('d'+Math.random().toString(36).slice(2,10))))},
      add:function(d){var r=c.doc();return r.set(d).then(function(){return r})},
      where:function(a,op,b){return colRef(path,filters.concat([[a,op,b]]))},
      orderBy:function(){return c},limit:function(){return c},startAfter:function(){return c},
      get:function(){var ds=docs();return Promise.resolve({docs:ds,empty:!ds.length,size:ds.length,forEach:function(f){ds.forEach(f)}})},
      onSnapshot:function(cb){setTimeout(function(){var ds=docs();cb({docs:ds,empty:!ds.length,size:ds.length,forEach:function(f){ds.forEach(f)},docChanges:function(){return []}})},0);return function(){}}
    };
    return c;
  }
  var db={collection:function(n){return colRef(n)},doc:function(p){return docRef(p)},
    batch:function(){var ops=[];return {set:function(r,d,o){ops.push(function(){return r.set(d,o)})},update:function(r,d){ops.push(function(){return r.update(d)})},delete:function(r){ops.push(function(){return r.delete()})},commit:function(){return Promise.all(ops.map(function(f){return f()}))}}},
    runTransaction:function(fn){return fn({get:function(r){return r.get()},set:function(r,d,o){return r.set(d,o)},update:function(r,d){return r.update(d)}})},
    settings:function(){},enablePersistence:function(){return Promise.resolve()}};
  var user={uid:'demoUid',email:'marco.demo@example.com',displayName:'Marco Bianchi',emailVerified:true,photoURL:null,
    getIdToken:function(){return Promise.resolve('x')},reload:function(){return Promise.resolve()}};
  var auth={currentUser:user,onAuthStateChanged:function(cb){setTimeout(function(){cb(user)},50);return function(){}},
    signOut:function(){return Promise.resolve()},signInWithPopup:function(){return Promise.resolve({user:user})},
    signInWithEmailAndPassword:function(){return Promise.resolve({user:user})},createUserWithEmailAndPassword:function(){return Promise.resolve({user:user})},
    sendPasswordResetEmail:function(){return Promise.resolve()},setPersistence:function(){return Promise.resolve()}};
  function firestore(){return db}
  firestore.FieldValue={serverTimestamp:function(){return{__fv:1,t:'ts'}},delete:function(){return{__fv:1,t:'del'}},
    arrayUnion:function(){return{__fv:1,t:'union',a:[].slice.call(arguments)}},arrayRemove:function(){return{__fv:1,t:'remove',a:[].slice.call(arguments)}},
    increment:function(n){return{__fv:1,t:'inc',n:n}}};
  firestore.Timestamp={now:function(){var d=new Date();return{toDate:function(){return d},toMillis:function(){return +d},seconds:Math.floor(d/1000)}},
    fromDate:function(d){return{toDate:function(){return d},toMillis:function(){return +d},seconds:Math.floor(d/1000)}}};
  function authFn(){return auth}
  authFn.GoogleAuthProvider=function(){this.setCustomParameters=function(){}};
  authFn.Auth={Persistence:{LOCAL:'local'}};
  window.firebase={initializeApp:function(){return{}},auth:authFn,firestore:firestore,apps:[{}]};
  window.__DEMO_STORE=STORE;
})();
