/* Entschlüsseln und Laden, genutzt vom Sperrbildschirm und vom Hintergrunddienst. */
var SZ=(()=>{const B=()=>typeof registration!=='undefined'?registration.scope:new URL('./',location.href.split('#')[0]).href,U=p=>new URL(p,B()).href;
 const db=()=>new Promise((j,n)=>{const r=indexedDB.open('schuetzling',1);r.onupgradeneeded=()=>r.result.createObjectStore('k');r.onsuccess=()=>j(r.result);r.onerror=()=>n(r.error)});
 const tu=async(m,f)=>{const d=await db();try{return await new Promise((j,n)=>{const t=d.transaction('k',m),q=f(t.objectStore('k'));t.oncomplete=()=>j(q.result);t.onerror=t.onabort=()=>n(t.error)})}finally{d.close()}};
 const lies=k=>tu('readonly',s=>s.get(k)),setz=(k,w)=>tu('readwrite',s=>s.put(w,k));
 const b64=t=>Uint8Array.from(atob(t),c=>c.charCodeAt(0));
 const auf=async(key,x)=>{const a=new Uint8Array(x);return crypto.subtle.decrypt({name:'AES-GCM',iv:a.slice(0,12)},key,a.slice(12))};
 const platt=async d=>new Response(new Blob([d]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();
 const version=async()=>{const r=await fetch(U('version.json')+'?'+Date.now(),{cache:'no-store'});if(!r.ok)throw Error('netz');return r.json()};
 const schluessel=async(pw,v)=>crypto.subtle.deriveKey({name:'PBKDF2',hash:'SHA-256',salt:b64(v.salz),iterations:v.runden},await crypto.subtle.importKey('raw',new TextEncoder().encode(norm(pw)),'PBKDF2',false,['deriveKey']),{name:'AES-GCM',length:256},false,['decrypt']);
 const norm=t=>t.toLowerCase().trim().replace(/[\s_.,–-]+/g,'-');
 const roh=async(n,immer)=>{const c=await caches.open('sz-daten'),u=U('d/'+n);let r=await c.match(u);if(!r){r=await fetch(u);if(!r.ok)throw Error('netz');await c.put(u,r.clone())}return r.arrayBuffer()};
 const verzeichnis=async(key,v)=>JSON.parse(new TextDecoder().decode(await platt(await auf(key,await(await fetch(U('d/'+v.index),{cache:'no-store'})).arrayBuffer()))));
 const datei=async(key,f)=>{const d=await auf(key,await roh(f.d));return f.z?platt(d):d};
 /* alle Dateien holen, erst danach umschalten */
 async function lade(key,v,index,melde=()=>{}){const l=[...new Set(Object.values(index).map(f=>f.d))];let i=0,k=0;const w=async()=>{while(i<l.length){const n=l[i++];for(let v=0;;v++)try{await roh(n);break}catch(e){if(v>2)throw e;await new Promise(r=>setTimeout(r,600*(v+1)))}melde(++k/l.length)}};await Promise.all([w(),w(),w(),w(),w(),w()]);await setz('stand',{key,index,v:v.v});const c=await caches.open('sz-daten'),da=new Set(l.map(n=>U('d/'+n)));for(const q of await c.keys())if(!da.has(q.url))await c.delete(q)}
 async function neu(){const s=await lies('stand');if(!s)return false;const v=await version();if(v.v===s.v)return false;await lade(s.key,v,await verzeichnis(s.key,v));return true}
 return{lies,setz,version,schluessel,verzeichnis,lade,datei,neu,norm}})();
