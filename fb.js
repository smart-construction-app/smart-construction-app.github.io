/* SMART Construction — تشغيل البرنامج على الموقع: تسجيل الدخول والحفظ في Firebase */
(function(){
'use strict';
const V='10.12.2',DOM='@smart-construction.app',CH=700000;
const css=`#fbG{position:fixed;inset:0;z-index:99999;background:#111 radial-gradient(800px 500px at 80% -10%,rgba(250,204,21,.18),transparent 60%);display:grid;place-items:center;padding:20px;font-family:'IBM Plex Sans Arabic',Tahoma,Arial,sans-serif;direction:rtl}
#fbG .bx{background:#fff;color:#111;border-radius:16px;width:100%;max-width:380px;padding:26px 24px;box-shadow:0 20px 60px rgba(0,0,0,.45);border-top:5px solid #facc15}
#fbG h1{margin:0 0 2px;font-size:22px}#fbG .s{color:#666;font-size:13px;margin-bottom:18px}
#fbG label{display:block;font-size:13px;font-weight:600;margin:10px 0 4px}#fbG input{width:100%;box-sizing:border-box;font-size:16px;padding:11px 12px;border:1px solid #d4d4d4;border-radius:10px;direction:ltr;text-align:left}
#fbG button{width:100%;margin-top:14px;font-size:16px;font-weight:700;padding:12px;border:0;border-radius:10px;background:#111;color:#facc15;cursor:pointer}#fbG button.l{background:none;color:#444;font-weight:500;margin-top:8px;text-decoration:underline}
#fbG .e{color:#b91c1c;font-size:13px;min-height:18px;margin-top:8px}#fbG .n{font-size:14px;line-height:1.8}#fbG b.u{direction:ltr;display:inline-block;background:#fef9c3;padding:0 6px;border-radius:6px}
#fbOut{position:fixed;left:10px;bottom:10px;z-index:9000;font:12px Tahoma,Arial;background:#111;color:#facc15;border:0;border-radius:8px;padding:6px 10px;opacity:.75;cursor:pointer}@media print{#fbOut{display:none}}`;
const st=document.createElement('style');st.textContent=css;document.head.appendChild(st);
const G=document.createElement('div');G.id='fbG';G.innerHTML='<div class="bx"><h1>SMART Construction</h1><div class="s">Hadawy Construction</div><div class="n">جاري التحميل…</div></div>';
(document.body||document.documentElement).appendChild(G);
const box=()=>G.querySelector('.bx'),esc=t=>String(t).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const load=src=>new Promise((ok,no)=>{const s=document.createElement('script');s.src=src;s.onload=ok;s.onerror=()=>no(new Error(src));document.head.appendChild(s)});
function head(){return'<h1>SMART Construction</h1><div class="s">Hadawy Construction</div>'}
function msg(h){box().innerHTML=head()+'<div class="n">'+h+'</div>'}
const cleanU=u=>String(u||'').trim().toLowerCase().replace(/\s+/g,'');
const okU=u=>/^[a-z0-9._-]{3,30}$/.test(u);
let fs,auth,me=null,owner=false,uname='';

async function cfg(){const t=await (await fetch('firebase-config.txt',{cache:'no-store'})).text();const o={};
 for(const k of ['apiKey','authDomain','projectId','storageBucket','messagingSenderId','appId']){const m=t.match(new RegExp(k+'\\s*:\\s*["\']([^"\']+)["\']'));if(m)o[k]=m[1]}
 if(!o.apiKey||!o.projectId)throw new Error('cfg');return o}

function loginForm(err){box().innerHTML=head()+`<form id="fbF"><label>اسم المستخدم</label><input id="fbU" autocomplete="username" autocapitalize="none" spellcheck="false"><label>كلمة المرور</label><input id="fbP" type="password" autocomplete="current-password"><div class="e" id="fbE">${esc(err||'')}</div><button type="submit">دخول</button><button type="button" class="l" id="fbN">حساب جديد</button></form>`;
 const f=G.querySelector('#fbF'),E=G.querySelector('#fbE');let mode='in';
 G.querySelector('#fbN').onclick=()=>{mode=mode==='in'?'up':'in';f.querySelector('button[type=submit]').textContent=mode==='in'?'دخول':'إنشاء الحساب';G.querySelector('#fbN').textContent=mode==='in'?'حساب جديد':'عندي حساب';G.querySelector('#fbP').autocomplete=mode==='in'?'current-password':'new-password';E.textContent=mode==='up'?'اختر اسم مستخدم بالحروف الإنجليزية أو الأرقام، وكلمة مرور 6 أحرف على الأقل.':''};
 f.onsubmit=async e=>{e.preventDefault();const u=cleanU(G.querySelector('#fbU').value),p=G.querySelector('#fbP').value;
  if(!okU(u))return E.textContent='اسم المستخدم بالحروف الإنجليزية أو الأرقام (3 أحرف على الأقل).';if(p.length<6)return E.textContent='كلمة المرور 6 أحرف على الأقل.';
  E.textContent='…';try{if(mode==='up')await auth.createUserWithEmailAndPassword(u+DOM,p);else await auth.signInWithEmailAndPassword(u+DOM,p)}
  catch(x){const c=x&&x.code||'';E.textContent=c.includes('email-already')?'اسم المستخدم محجوز، اختر اسمًا آخر.':c.includes('weak-password')?'كلمة المرور ضعيفة.':c.includes('too-many')?'محاولات كثيرة، انتظر قليلاً.':c.includes('network')?'لا يوجد اتصال بالإنترنت.':'اسم المستخدم أو كلمة المرور غير صحيحة.'}}}

async function onUser(u){if(!u){me=null;return loginForm()}
 if(me&&me.uid===u.uid)return;me=u;uname=(u.email||'').replace(DOM,'');msg('جاري الدخول…');
 try{
  const od=fs.doc('meta/owner');let o=await od.get();
  if(!o.exists){try{await od.set({uid:u.uid,username:uname,at:new Date().toISOString()});o=await od.get()}catch(e){o=await od.get()}}
  owner=o.exists&&o.data().uid===u.uid;
  const ud=fs.doc('users/'+u.uid);let s=await ud.get();
  if(!s.exists){await ud.set({username:uname,ok:owner,at:new Date().toISOString()});s=await ud.get()}
  if(!owner&&!(s.data()||{}).ok){wait();ud.onSnapshot(x=>{if(x.exists&&x.data().ok)location.reload()},()=>{});return}
  start();
 }catch(e){msg('تعذّر الاتصال بقاعدة البيانات. تأكد من الإنترنت ثم <a href="" style="color:#b45309">أعد المحاولة</a>.')}}

function wait(){msg(`حسابك جاهز وفي انتظار موافقة المدير.<br>اسم المستخدم: <b class="u">${esc(uname)}</b><br>اطلب من المدير يضيفك في «الموظفين» ويكتب اسم المستخدم ده في خانة «اسم المستخدم في الموقع».<br><br>الصفحة هتفتح لوحدها أول ما يوافق.`);
 const b=document.createElement('button');b.className='l';b.textContent='خروج';b.onclick=()=>auth.signOut().then(()=>location.reload());box().appendChild(b)}

/* ---------- الملفات: تُحفظ داخل قاعدة البيانات ---------- */
const b64=blob=>new Promise((ok,no)=>{const r=new FileReader();r.onload=()=>ok(String(r.result).split(',')[1]||'');r.onerror=no;r.readAsDataURL(blob)});
async function shrink(file,type){if(!/^image\/(jpeg|png|webp)$/.test(type)||file.size<350000)return{blob:file,type};
 try{const bm=await createImageBitmap(file),M=1800,k=Math.min(1,M/Math.max(bm.width,bm.height)),c=document.createElement('canvas');c.width=Math.round(bm.width*k);c.height=Math.round(bm.height*k);const x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,c.width,c.height);x.drawImage(bm,0,0,c.width,c.height);
  const b=await new Promise(r=>c.toBlob(r,'image/jpeg',.8));return b&&b.size<file.size?{blob:b,type:'image/jpeg'}:{blob:file,type}}catch(e){return{blob:file,type}}}
const rid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,10);
const assets={async upload(file,opt){const t0=(opt&&opt.type)||file.type||'application/octet-stream',{blob,type}=await shrink(file,t0),d=await b64(blob),id=rid(),n=Math.max(1,Math.ceil(d.length/CH));
  if(d.length>40*CH){const e=new Error('too_large');e.code='too_large';throw e}
  for(let k=1;k<n;k++)await fs.doc('files/'+id+'_'+k).set({d:d.slice(k*CH,(k+1)*CH)});
  await fs.doc('files/'+id).set({ty:type,n,sz:blob.size,d:d.slice(0,CH),by:uname,at:new Date().toISOString()});return{id}},
 async delete(id){try{const s=await fs.doc('files/'+id).get();const n=s.exists?(s.data().n||1):1;for(let k=1;k<n;k++)await fs.doc('files/'+id+'_'+k).delete();await fs.doc('files/'+id).delete()}catch(e){}}};
const BC=new Map();
function blobOf(id){if(!BC.has(id))BC.set(id,(async()=>{const s=await fs.doc('files/'+id).get();if(!s.exists)throw new Error('404');const m=s.data();let d=m.d||'';
 for(let k=1;k<(m.n||1);k++){const p=await fs.doc('files/'+id+'_'+k).get();d+=p.exists?p.data().d:''}
 const bin=atob(d),u=new Uint8Array(bin.length);for(let i=0;i<bin.length;i++)u[i]=bin.charCodeAt(i);return new Blob([u],{type:m.ty||'application/octet-stream'})})().catch(e=>{BC.delete(id);throw e}));return BC.get(id)}
const BU=new Map();async function urlOf(id){if(!BU.has(id))BU.set(id,URL.createObjectURL(await blobOf(id)));return BU.get(id)}
const RX=/^\/_blob\/([A-Za-z0-9_-]+)/;
const nf=window.fetch.bind(window);
window.fetch=function(u,o){const s=typeof u==='string'?u:(u&&u.url)||'';const m=s.match(RX);if(m&&fs)return blobOf(m[1]).then(b=>new Response(b,{status:200,headers:{'Content-Type':b.type}}),()=>new Response('',{status:404}));return nf(u,o)};
const PX='data:image/gif;base64,R0lGODlhAQABAAAAACH5BAEKAAEALAAAAAABAAEAAAICTAEAOw==';
function fix(el){const s=el.getAttribute('src');const m=s&&s.match(RX);if(!m)return;el.setAttribute('src',PX);urlOf(m[1]).then(u=>el.setAttribute('src',u),()=>{el.removeAttribute('src');if(el.onerror)try{el.onerror()}catch(e){}})}
new MutationObserver(L=>{for(const r of L){if(r.type==='attributes'){fix(r.target);continue}for(const n of r.addedNodes){if(n.nodeType!==1)continue;if(n.matches&&n.matches('img[src],video[src],source[src]'))fix(n);if(n.querySelectorAll)n.querySelectorAll('img[src],video[src],source[src]').forEach(fix)}}}).observe(document.documentElement,{subtree:true,childList:true,attributes:true,attributeFilter:['src']});

/* ---------- المدير: من يُضاف في «الموظفين» باسم مستخدمه يُسمح له بالدخول ---------- */
function syncTeam(){if(!owner)return;fs.doc('app/core').onSnapshot(async sn=>{if(!sn.exists)return;let t=[];try{t=(JSON.parse(sn.data().json).team)||[]}catch(e){return}
 const allow=new Set(t.filter(m=>m.uid&&m.active!==0&&!m.owner).map(m=>cleanU(m.uid)));
 try{const us=await fs.collection('users').get();for(const d of us.docs){if(d.id===me.uid)continue;const want=allow.has(d.data().username);if(!!d.data().ok!==want)await d.ref.update({ok:want})}}catch(e){}},()=>{})}

function start(){
 window.claude={use:async ns=>{if(ns==='db')return fs;if(ns==='assets')return assets;
  if(ns==='user')return{isOwner:async()=>owner,id:async()=>uname};return null}};
 const sc=document.getElementById('smartApp');const s=document.createElement('script');s.textContent=sc.textContent;document.body.appendChild(s);
 G.remove();syncTeam();
 const b=document.createElement('button');b.id='fbOut';b.textContent='خروج ('+uname+')';b.onclick=()=>{if(confirm('تسجيل الخروج؟'))auth.signOut().then(()=>location.reload())};document.body.appendChild(b)}

(async()=>{try{
 const c=await cfg();
 await load(`https://www.gstatic.com/firebasejs/${V}/firebase-app-compat.js`);
 await Promise.all([load(`https://www.gstatic.com/firebasejs/${V}/firebase-auth-compat.js`),load(`https://www.gstatic.com/firebasejs/${V}/firebase-firestore-compat.js`)]);
 firebase.initializeApp(c);auth=firebase.auth();fs=firebase.firestore();
 auth.onAuthStateChanged(onUser);
}catch(e){msg(e&&e.message==='cfg'?'ملف الربط firebase-config.txt فاضي أو ناقص. لازم يتلصق فيه كود الربط بتاع Firebase.':'تعذّر تحميل البرنامج. تأكد من الإنترنت ثم <a href="" style="color:#b45309">أعد المحاولة</a>.')}})();
if('serviceWorker'in navigator)navigator.serviceWorker.register('sw.js').catch(()=>{});
})();
