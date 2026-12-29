import './style.css';
import {mountGlobe} from './globe.js';
import {LOCS,D} from './data.js';
import {fx,music,comics,learn,passport,vr,locMedia,terra} from './extras.js';
import {runQuiz,arena,MODES} from './arena.js';
import {studio} from './studio.js';
const app=document.getElementById('app'),nav=document.getElementById('nav');
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
let lang=localStorage.getItem('lang')||'ms',me=null,g=null,off=[],mus=false;
const t=k=>D[lang][k]??k;
const api=async(p,body)=>{const r=await fetch('/api/'+p,{method:body?'POST':'GET',headers:{'content-type':'application/json'},body:body&&JSON.stringify(body)});const d=await r.json().catch(()=>({}));if(!r.ok)throw new Error(d.error||'Error');return d};
const toast=m=>{const e=document.createElement('div');e.className='toast';e.setAttribute('role','status');e.textContent=m;document.body.append(e);setTimeout(()=>e.remove(),3000)};
const X={app,t,esc,api,toast,get lang(){return lang},get me(){return me},onLeave:f=>off.push(f)};
document.getElementById('mb').onclick=()=>nav.classList.toggle('open');
document.getElementById('lg').onclick=()=>{lang=lang==='ms'?'en':'ms';localStorage.setItem('lang',lang);document.documentElement.lang=lang;route()};
document.getElementById('mu').onclick=e=>{mus=!mus;music(mus);e.target.setAttribute('aria-pressed',mus)};
function renderNav(r){document.getElementById('lg').textContent=lang==='ms'?'EN':'BM';document.getElementById('mu').textContent='♪ '+t('music');
 const L=[['','home'],['explore','explore'],['learn','learn'],['comics','comics'],['vr','vr'],['arena','arena']];if(me&&me.role==='teacher')L.push(['studio','studio']);if(me&&me.role==='student')L.push(['passport','passport']);L.push(['leaderboard','board'],['status','status']);
 L.push(me?['dashboard',me.role==='teacher'?'dashT':'dashS']:['login','login']);
 nav.innerHTML=L.map(([h,k])=>`<a href="#/${h}" class="${r===h?'on':''}">${t(k)}</a>`).join('')+(me?`<a href="#" id="lo">${t('logout')}</a>`:'');nav.classList.remove('open');
 const lo=document.getElementById('lo');if(lo)lo.onclick=async e=>{e.preventDefault();await api('logout',{});me=null;location.hash='#/';route()}}
const V={
 '':()=>{app.innerHTML=`<section class="hero"><canvas class="fx" id="fx"></canvas><div class="in"><h1>GEOSCIENCE' JOURNEY</h1><p class="tg">${t('tag')}</p><p>${t('sub')}</p><a class="btn" href="#/explore">${t('go')}</a> <a class="btn alt" href="#/login">${t('loginBtn')}</a><p class="fxb">${LOCS.map(l=>`<button class="alt" data-m="${l.id}">${esc(l.n[lang])}</button>`).join('')}</p><div id="hc" class="hc"></div></div><div class="globe" id="gl"></div></section>`;
  const f=fx(document.getElementById('fx'),'tsunami');X.onLeave(()=>f.stop());document.querySelectorAll('[data-m]').forEach(b=>b.onclick=()=>{f.set(b.dataset.m);locMedia(X,b.dataset.m,document.getElementById('hc'),true)});
  g=mountGlobe(document.getElementById('gl'),{auto:true,lang,onPick:()=>location.hash='#/explore'})},
 explore:async()=>{const th={};try{(await api('media?kind=image')).rows.forEach(x=>x.loc&&!th[x.loc]&&(th[x.loc]=x.src))}catch{}const cs=[...new Set(LOCS.map(l=>l.c[lang]))];
  app.innerHTML=`<div class="split"><div><div class="bar"><input id="sq" placeholder="${t('search')}" aria-label="${t('search')}"><span id="chips"><button class="alt on" data-c="">${t('all')}</button>${cs.map(c=>`<button class="alt" data-c="${esc(c)}">${esc(c)}</button>`).join('')}</span></div><div class="globe" id="gl"></div></div><div class="panel" id="pn"><h3>${t('pick')}</h3><p>${t('pickd')}</p>${LOCS.map(l=>`<button class="alt" data-id="${l.id}">${esc(l.n[lang])} (${esc(l.c[lang])})</button> `).join('')}</div></div>`;
  const open=id=>{g.fly(id);panel(id)};g=mountGlobe(document.getElementById('gl'),{labels:true,lang,thumbs:th,onPick:open});
  let q='',cc='';const ap=()=>g.setFilter(l=>(!cc||l.c[lang]===cc)&&(!q||JSON.stringify([l.n,l.c,l.k]).toLowerCase().includes(q)));
  sq.oninput=e=>{q=e.target.value.trim().toLowerCase();ap()};
  document.querySelectorAll('[data-c]').forEach(b=>b.onclick=()=>{cc=b.dataset.c;document.querySelectorAll('[data-c]').forEach(x=>x.classList.toggle('on',x===b));ap()});
  document.querySelectorAll('[data-id]').forEach(b=>b.onclick=()=>open(b.dataset.id))},
 learn:()=>learn(X),arena:()=>arena(X),studio:()=>studio(X),comics:()=>comics(X,location.hash.split('/')[2]),vr:()=>vr(X),passport:()=>passport(X),
 leaderboard:async()=>{const d=await api('leaderboard');app.innerHTML=`<div class="wrap"><h2>${t('board')}</h2>${d.rows.length?`<table><tr><th>#</th><th>${t('name')}</th><th>XP</th><th>${t('mdone')}</th></tr>${d.rows.map((r,i)=>`<tr><td>${['🥇','🥈','🥉'][i]||i+1}</td><td>${esc(r.name)}</td><td>${r.xp}</td><td>${r.missions}/6</td></tr>`).join('')}</table>`:`<p>${t('none')}</p>`}</div>`},
 login:()=>{app.innerHTML=`<div class="wrap"><h2>${t('login')}</h2><label>${t('email')}<input id="e" type="email" autocomplete="username"></label><label>${t('pass')}<input id="p" type="password" autocomplete="current-password"></label><button id="go">${t('loginBtn')}</button>
  <h2>${t('regT')}</h2><label>${t('name')}<input id="rn"></label><label>${t('email')}<input id="re" type="email"></label><label>${t('pass')} (8+)<input id="rp" type="password" autocomplete="new-password"></label><label>${t('role')}<select id="rr"><option value="student">${t('student')}</option><option value="teacher">${t('teacher')}</option></select></label><label>${t('code')}<input id="rc"></label><button id="reg">${t('reg')}</button></div>`;
  const done=d=>{me=d.user;toast(t('ok'));location.hash='#/dashboard'};
  go.onclick=()=>api('login',{email:e.value,password:p.value}).then(done).catch(x=>toast(x.message));
  reg.onclick=()=>api('register',{name:rn.value,email:re.value,password:rp.value,role:rr.value,code:rc.value}).then(done).catch(x=>toast(x.message))},
 dashboard:async()=>{if(!me){location.hash='#/login';return}const d=await api('me');
  if(me.role==='teacher'){const r=await api('teacher/results');app.innerHTML=`<div class="wrap"><h2>${t('dashT')}</h2><p>${esc(me.name)} - ${r.rows.length}</p><a class="btn" href="#/studio">${t('studio')}</a> <a class="btn alt" href="/api/teacher/results.csv">${t('csv')}</a>${r.rows.length?`<table><tr><th>${t('student')}</th><th>Misi</th><th>✔</th><th>XP</th></tr>${r.rows.map(x=>`<tr><td>${esc(x.name)}</td><td>${esc(x.loc)}</td><td>${x.correct}/${x.total}</td><td>${x.xp}</td></tr>`).join('')}</table>`:`<p>${t('none')}</p>`}</div>`;return}
  const as=await api('assignments').then(r=>r.rows).catch(()=>[]),ml=Object.fromEntries(MODES((en,ms)=>lang==='ms'?ms:en));const xp=d.missions.reduce((a,m)=>a+m.xp,0);app.innerHTML=`<div class="wrap"><h2>${t('hi')}, ${esc(me.name)}</h2><p>XP <b>${xp}</b> - ${t('mdone')} <b>${d.missions.length}/6</b></p>${LOCS.map(l=>{const m=d.missions.find(x=>x.loc===l.id);return `<p>${m?'✅':'⬜'} ${esc(l.n[lang])} ${m?`<span class="tag">${m.correct}/${m.total}</span>`:''}</p>`}).join('')}<a class="btn" href="#/explore">${t('explore')}</a> <a class="btn alt" href="#/passport">${t('passport')}</a>${as.length?`<h3>${t('asg')}</h3>`+as.map(x=>`<p>${x.done?'✅':'⬜'} ${esc(ml[x.mode]||x.mode)} · ${esc(x.cname)} ${x.due?'· '+esc(x.due):''} ${x.done?'':`<button class="sm" data-as="${esc(JSON.stringify({mode:x.mode,loc:x.loc||'',subject:x.subject||'',form:x.form||'',chapter:x.chapter||'',n:10}))}">${t('go')}</button>`}</p>`).join(''):''}</div>`},
 status:()=>{app.innerHTML=`<div class="wrap"><h2>${t('status')}</h2><p>${t('stB')}</p><p>${t('stT')}</p></div>`}};
function panel(id){const l=LOCS.find(x=>x.id===id),p=document.getElementById('pn');
 p.innerHTML=`<h3>${esc(l.n[lang])}</h3><div id="lm"></div><span class="tag">${esc(l.c[lang])}</span> <span class="tag">${t('draft')}</span><p><b>${t('case')}:</b> ${esc(l.k[lang])}</p><p><b>${t('what')}</b> ${esc(l.what[lang])}</p><p><b>${t('sci')}:</b> ${esc(l.sci[lang])}</p><p><b>${t('eff')}:</b> ${esc(l.eff[lang])}</p><p><b>${t('prev')}:</b> ${esc(l.prev[lang])}</p><div class="mas">${terra(70)}<p class="bub">${esc(l.kid[lang])} <button class="alt sm" id="sp" aria-label="Speak">🔊</button></p></div><p><button id="sm">${t('start')}</button></p><div id="qz"></div>`;
 locMedia(X,id,document.getElementById('lm'));document.getElementById('sp').onclick=()=>speak(l.kid[lang]);
 document.getElementById('sm').onclick=()=>runQuiz(document.getElementById('qz'),{mode:'world',loc:id},X)}
const speak=s=>{speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(s);u.lang=lang==='ms'?'ms-MY':'en-GB';document.body.classList.add('talk');u.onend=u.onerror=()=>document.body.classList.remove('talk');speechSynthesis.speak(u)};
document.addEventListener('click',e=>{const b=e.target.closest('[data-as]');if(b){sessionStorage.setItem('asg',b.dataset.as);location.hash='#/arena'}});
let tt;function mascot(r){const k='tip_'+(r||'home'),tx=t(k)===k?t('tip_home'):t(k);document.getElementById('terra').innerHTML=`<div class="tb" id="tb">${esc(tx)} <button class="alt sm" id="ts" aria-label="Speak">🔊</button></div><button class="tm" id="tm" aria-label="Terra">${terra(84)}</button>`;
 const tb=document.getElementById('tb');clearTimeout(tt);tt=setTimeout(()=>tb.hidden=true,9000);document.getElementById('tm').onclick=()=>tb.hidden=!tb.hidden;document.getElementById('ts').onclick=()=>speak(tx)}
async function route(){off.forEach(f=>f());off=[];g&&g.dispose();g=null;const r=location.hash.replace(/^#\/?/,'').split('/')[0];renderNav(r);mascot(r);
 try{await(V[r]||V[''])()}catch(e){app.innerHTML=`<div class="wrap"><h2>Error</h2><p>${esc(e.message)}</p></div>`}}
addEventListener('hashchange',route);document.documentElement.lang=lang;
api('me').then(d=>me=d.user).catch(()=>{}).finally(route);
