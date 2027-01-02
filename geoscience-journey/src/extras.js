import * as T from 'three';
import {OrbitControls} from 'three/examples/jsm/controls/OrbitControls.js';
import {VRButton} from 'three/examples/jsm/webxr/VRButton.js';
import {LOCS} from './data.js';
const MODES=['tsunami','volcano','earthquake','landslide','sinkhole','glacier'];
/* ---- Home disaster animation ---- */
export function fx(cv,m0){const c=cv.getContext('2d');let m=m0,W,H,P=[],t=0,raf,iv;
 const rs=()=>{W=cv.width=cv.clientWidth;H=cv.height=cv.clientHeight};rs();addEventListener('resize',rs);
 const PR={volcano:{c:'255,122,60',vy:-3,vx:1,g:.02,y:1},landslide:{c:'176,138,90',vy:1,vx:-1.5,g:.12,y:0},glacier:{c:'184,233,242',vy:.8,vx:0,g:.03,y:0}};
 const loop=()=>{raf=requestAnimationFrame(loop);t++;c.clearRect(0,0,W,H);cv.style.transform='';const p=PR[m];
  if(p){if(P.length<90)P.push({x:Math.random()*W,y:p.y?H:-10,vx:p.vx*(Math.random()+.3),vy:p.vy*(Math.random()+.5),r:2+Math.random()*5,a:1});
   if(m==='volcano'){const g=c.createRadialGradient(W*.3,H,10,W*.3,H,H*.7);g.addColorStop(0,'rgba(255,90,30,.35)');g.addColorStop(1,'rgba(255,90,30,0)');c.fillStyle=g;c.fillRect(0,0,W,H)}
   P=P.filter(q=>q.a>0&&q.y>-20&&q.y<H+20);P.forEach(q=>{q.x+=q.vx;q.y+=q.vy;q.vy+=p.g;q.a-=.005;c.fillStyle=`rgba(${p.c},${Math.max(q.a,0)})`;c.beginPath();c.arc(q.x,q.y,q.r,0,7);c.fill()})}
  if(m==='tsunami')for(let k=0;k<3;k++){c.fillStyle=`rgba(53,198,179,${.18+k*.06})`;c.beginPath();c.moveTo(0,H);for(let x=0;x<=W;x+=12)c.lineTo(x,H*(.72-.06*k)-Math.sin(x/70+t/25+k*2)*(18+14*Math.sin(t/90)));c.lineTo(W,H);c.fill()}
  if(m==='earthquake'){cv.style.transform=`translate(${Math.sin(t*1.7)*5}px,${Math.cos(t*2.3)*4}px)`;c.strokeStyle='rgba(184,233,242,.5)';c.lineWidth=2;c.beginPath();let x=W*.5,y=H;c.moveTo(x,y);const n=t%160/4;for(let i=0;i<n;i++){x+=Math.sin(i*12.9)*22;y-=H/40;c.lineTo(x,y)}c.stroke()}
  if(m==='sinkhole'){const r=(1-(t%200)/200)*Math.min(W,H)*.35+10;c.fillStyle='rgba(0,0,0,.45)';c.beginPath();c.ellipse(W*.5,H*.8,r*1.4,r*.5,0,0,7);c.fill();c.strokeStyle='rgba(138,109,75,.7)';c.lineWidth=4;c.stroke()}};
 const cyc=()=>{clearInterval(iv);iv=setInterval(()=>{m=MODES[(MODES.indexOf(m)+1)%6];P=[]},9000)};
 if(matchMedia('(prefers-reduced-motion: reduce)').matches)m='tsunami',loop(),cancelAnimationFrame(raf);else{loop();cyc()}
 return{set(x){m=x;P=[];cyc()},stop(){cancelAnimationFrame(raf);clearInterval(iv);removeEventListener('resize',rs)}}}
/* ---- Music: /media/audio/ambient.mp3 if present, else synth drone ---- */
let au,ac;
export async function music(on){if(au){au.pause();au=null}if(ac){ac.close();ac=null}if(!on)return;
 let src='/media/audio/ambient.mp3';try{const d=await fetch('/api/media?kind=music').then(r=>r.json());if(d.rows[0])src=d.rows[0].src}catch{}au=new Audio(src);au.loop=true;au.volume=.4;
 au.play().catch(()=>{au=null;ac=new AudioContext();const f=ac.createBiquadFilter();f.frequency.value=500;const g=ac.createGain();g.gain.value=.06;f.connect(g);g.connect(ac.destination);
  [110,164.8,220.5].forEach((fr,i)=>{const o=ac.createOscillator();o.frequency.value=fr;o.type='sine';const l=ac.createOscillator();l.frequency.value=.07+i*.03;const lg=ac.createGain();lg.gain.value=2;l.connect(lg);lg.connect(o.frequency);o.connect(f);o.start();l.start()})})}
/* ---- Comics: pictures -> moving pictures (seeded pan/zoom/tilt per panel) ---- */
const rng=a=>()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
export function motion(i,seed){const r=rng(seed*97+i*13+1),R=(a,b)=>a+(b-a)*r(),d=i%2?1:-1;
 const f=(z,x,y,rx,ry)=>`perspective(900px) rotateX(${rx}deg) rotateY(${ry}deg) scale(${z}) translate(${x}%,${y}%)`;
 const a=f(R(1.02,1.12),R(-3,3),R(-3,3),R(-4,4),R(-6,6)),b=f(R(1.25,1.5),R(-6,6)*d,R(-5,5),R(-6,6),R(-10,10)*d);
 return{kf:i%3===2?[{transform:b},{transform:a}]:[{transform:a},{transform:b}],origin:`${R(20,80)}% ${R(20,80)}%`}}
export async function comics(X,id){const{app,t,esc}=X;const man=await fetch('/media/comics/manifest.json').then(r=>r.json()).catch(()=>[]);const cr=await fetch('/api/media?kind=comic').then(r=>r.json()).then(d=>d.rows).catch(()=>[]);const gs={};cr.forEach(x=>{(gs[x.grp]=gs[x.grp]||{id:'g'+x.grp,loc:x.loc,title:{ms:x.topic||'Komik',en:x.topic||'Comic'},panels:[]}).panels.push({src:x.src,cap:{ms:x.title_ms||'',en:x.title_en||x.title_ms||''}})});man.push(...Object.values(gs));
 let cur=man.find(c=>c.id===id)||man[0],panels=cur?cur.panels:[],i=0,play=true,an;
 app.innerHTML=`<div class="wrap"><h2>${t('comics')}</h2><select id="cs" aria-label="${t('comics')}">${man.map(c=>`<option value="${c.id}" ${cur&&c.id===cur.id?'selected':''}>${esc(c.title[X.lang])}${c.loc?' · '+esc(((LOCS.find(l=>l.id===c.loc)||{}).n||{})[X.lang]||''):''}</option>`).join('')}</select>
 <div class="stage" id="st"></div><p id="cp" class="cap"></p><p><button id="pv" class="alt">${t('prev2')}</button> <button id="pp">${t('pause')}</button> <button id="nx" class="alt">${t('next')}</button></p>
 <label>${t('upload')}<input id="up" type="file" accept="image/*" multiple></label><p class="tag">${t('comicNote')}</p></div>`;
 const st=document.getElementById('st'),show=n=>{if(!panels.length){st.textContent='-';return}i=(n+panels.length)%panels.length;an&&an.cancel();const p=panels[i],m=motion(i,(cur?cur.id.length:3));
  st.innerHTML=`<img alt="" src="${p.src}">`;const im=st.firstChild;im.style.transformOrigin=m.origin;
  an=im.animate(m.kf,{duration:7000,easing:'ease-in-out',fill:'forwards'});an.onfinish=()=>play&&show(i+1);
  st.animate([{opacity:0},{opacity:1}],{duration:500});document.getElementById('cp').textContent=p.cap?p.cap[X.lang]:''};
 X.onLeave(()=>{play=false;an&&an.cancel()});show(0);
 document.getElementById('cs').onchange=e=>{cur=man.find(c=>c.id===e.target.value);panels=cur.panels;show(0)};
 pv.onclick=()=>show(i-1);nx.onclick=()=>show(i+1);pp.onclick=()=>{play=!play;pp.textContent=t(play?'pause':'play');if(play)show(i)};
 up.onchange=e=>{panels=[...e.target.files].map(f=>({src:URL.createObjectURL(f),cap:{ms:f.name,en:f.name}}));cur=null;show(0)}}
/* ---- YouTube links need an iframe; uploaded files use <video> ---- */
function player(src,esc,style,attrs){const m=String(src).match(/(?:youtu\.be\/|youtube(?:-nocookie)?\.com\/(?:watch\?(?:[^#]*&)?v=|embed\/|shorts\/|live\/))([\w-]{11})/);
 return m?`<iframe src="https://www.youtube.com/embed/${m[1]}" title="YouTube video" style="width:100%;aspect-ratio:16/9;border:0;border-radius:10px" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" referrerpolicy="strict-origin-when-cross-origin" allowfullscreen></iframe>`:`<video ${attrs} src="${esc(src)}" style="${style}"></video>`}
/* ---- Learning Centre (folder-based; unverified items are labelled) ---- */
export async function learn(X){const{app,t,esc}=X;const lib=await fetch('/media/library.json').then(r=>r.json()).catch(()=>[]);const ar=await fetch('/api/media').then(r=>r.json()).then(d=>d.rows).catch(()=>[]);const seen=new Set();ar.forEach(x=>{if(!['video','pdf','comic'].includes(x.kind))return;if(x.kind==='comic'){if(seen.has(x.grp))return;seen.add(x.grp)}const ti=x.kind==='comic'?x.topic:x.title_ms;lib.push({loc:x.loc,subject:x.subject,form:x.form,chapter:x.chapter,topic:x.topic,sp:x.sp,type:x.kind,src:x.src,comic:'g'+x.grp,title:{ms:ti||'-',en:(x.kind==='comic'?x.topic:x.title_en)||ti||'-'},status:x.status})});
 app.innerHTML=`<div class="wrap"><h2>${t('learn')}</h2><div class="bar"><select id="fs"><option value="">${t('subj')}</option><option value="geography">${t('geo')}</option><option value="science">${t('scn')}</option></select><select id="ff"><option value="">${t('form')}</option>${[1,2,3,4,5].map(n=>`<option>${n}</option>`).join('')}</select><select id="ft"><option value="">${t('type')}</option>${['video','comic','pdf','note'].map(k=>`<option value="${k}">${t(k)}</option>`).join('')}</select><select id="fl"><option value="">${t('loc')}</option>${LOCS.map(l=>`<option value="${l.id}">${esc(l.n[X.lang])} (${esc(l.c[X.lang])})</option>`).join('')}</select><input id="fq" placeholder="${t('search')}"></div><div id="li"></div></div>`;
 const draw=()=>{const s=fs.value,f=ff.value,ty=ft.value,q=fq.value.toLowerCase();const r=lib.filter(x=>(!fl.value||x.loc===fl.value)&&(!s||x.subject===s)&&(!f||String(x.form)===f)&&(!ty||x.type===ty)&&(!q||JSON.stringify(x).toLowerCase().includes(q)));
  li.innerHTML=r.length?r.map(x=>`<div class="q"><b>${esc(x.title[X.lang]||x.title.ms)}</b> ${x.loc?`<span class="tag">📍 ${esc(((LOCS.find(l=>l.id===x.loc)||{}).n||{})[X.lang]||x.loc)}</span>`:''} <span class="tag">${t(x.subject==='science'?'scn':'geo')}</span> ${x.form?`<span class="tag">${t('form')} ${esc(x.form)}</span>`:''} ${x.chapter?`<span class="tag">${esc(x.chapter)}</span>`:''} ${x.sp?`<span class="tag">SP ${esc(x.sp)}</span>`:''} <span class="tag">${t(x.status==='verified'?'ver':'pend')}</span><p>${x.type==='video'?player(x.src,esc,'max-width:100%','controls'):x.type==='comic'?`<a class="btn" href="#/comics/${esc(x.comic)}">${t('comic')}</a>`:`<a class="btn" target="_blank" rel="noopener" href="${esc(x.src)}">${t(x.type)}</a>`}</p></div>`).join(''):`<p>${t('emp')}</p>`};
 [fs,ff,ft,fl].forEach(e=>e.onchange=draw);fq.oninput=draw;draw()}
/* ---- Passport: badges, certificate, mascot ---- */
const COL={tsunami:['#35C6B3','🌊'],volcano:['#ff7a3c','🌋'],earthquake:['#B8E9F2','🏚️'],landslide:['#b08a5a','⛰️'],sinkhole:['#8a6d4b','🕳️'],glacier:['#7fd0ee','🧊']};
export const terra=s=>`<svg viewBox="0 0 120 120" width="${s}" height="${s}" role="img" aria-label="Terra"><circle cx="60" cy="64" r="40" fill="#123B56" stroke="#35C6B3" stroke-width="4"/><path d="M38 52q10-14 22-6t-4 18-18-12zM70 72q12-6 16 6t-12 8z" fill="#B5D85B"/><circle cx="48" cy="60" r="6" fill="#fff"/><circle cx="72" cy="60" r="6" fill="#fff"/><circle class="eye" cx="49" cy="61" r="3" fill="#071827"/><circle class="eye" cx="73" cy="61" r="3" fill="#071827"/><path class="mouth" d="M50 76q10 9 20 0" stroke="#fff" stroke-width="3" fill="none" stroke-linecap="round"/><path d="M28 38q32-30 64 0z" fill="#ff6a13"/><rect x="24" y="36" width="72" height="6" rx="3" fill="#c24e0a"/></svg>`;
const badge=(id,on,gold)=>{const[c,e]=gold?['#f5c542','🌍']:COL[id];return `<svg viewBox="0 0 100 110" width="96" height="106"><polygon points="50,4 92,28 92,76 50,100 8,76 8,28" fill="${on?c:'#1b3347'}" stroke="#B5D85B" stroke-width="3"/><text x="50" y="64" font-size="34" text-anchor="middle">${on?e:'🔒'}</text></svg>`};
export async function passport(X){const{app,t,esc,me,api}=X;if(!me||me.role!=='student'){location.hash='#/login';return}
 const d=await api('me'),done=d.missions.map(m=>m.loc),all=done.length===6,xp=d.missions.reduce((a,m)=>a+m.xp,0);
 const cert=`<svg id="cert" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 560" width="100%"><rect width="800" height="560" fill="#071827"/><rect x="20" y="20" width="760" height="520" rx="18" fill="none" stroke="#B5D85B" stroke-width="4"/><rect x="34" y="34" width="732" height="492" rx="12" fill="none" stroke="#35C6B3" stroke-width="1.5"/><text x="400" y="110" font-size="22" fill="#35C6B3" text-anchor="middle" font-family="Arial,sans-serif">GEOSCIENCE' JOURNEY</text><text x="400" y="180" font-size="46" fill="#fff" text-anchor="middle" font-family="Georgia,serif">${t('cert')}</text><text x="400" y="250" font-size="20" fill="#B8E9F2" text-anchor="middle" font-family="Arial,sans-serif">${esc(X.lang==='ms'?'Dianugerahkan kepada':'Awarded to')}</text><text x="400" y="320" font-size="42" fill="#B5D85B" text-anchor="middle" font-family="Georgia,serif">${esc(me.name)}</text><text x="400" y="380" font-size="20" fill="#fff" text-anchor="middle" font-family="Arial,sans-serif">Global Geoscience Explorer</text><text x="400" y="420" font-size="16" fill="#B8E9F2" text-anchor="middle" font-family="Arial,sans-serif">${new Date().toLocaleDateString(X.lang==='ms'?'ms-MY':'en-GB')}</text><g transform="translate(640 390)">${terra(120).replace('<svg ','<svg x="0" y="0" ')}</g></svg>`;
 app.innerHTML=`<div class="wrap"><h2>${t('passport')}</h2><div class="mas">${terra(90)}<p class="bub">${t(done.length?'mN':'m0')}</p></div><p>XP <b>${xp}</b> - ${t('mdone')} <b>${done.length}/6</b></p><h3>${t('badges')}</h3><div class="bg">${LOCS.map(l=>`<div>${badge(l.id,done.includes(l.id))}<br><small>${l.b}</small></div>`).join('')}<div>${badge('',all,true)}<br><small>Global Geoscience Explorer</small></div></div>
 <h3>${t('cert')}</h3>${all?`<div id="cw">${cert}</div><p class="mas">${terra(60)}<span class="bub">${t('congrat')}</span></p><p><button id="dl">${t('dl')}</button> <button class="alt" id="pr">${t('print')}</button></p>`:`<p>${t('lock')}</p>`}</div>`;
 if(all){pr.onclick=()=>print();dl.onclick=()=>{const im=new Image();im.onload=()=>{const c=document.createElement('canvas');c.width=1600;c.height=1120;c.getContext('2d').drawImage(im,0,0,1600,1120);c.toBlob(b=>{const a=document.createElement('a');a.href=URL.createObjectURL(b);a.download='geoscience-certificate.png';a.click()})};im.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(document.getElementById('cert').outerHTML)}}}
/* ---- VR 360 (WebXR when supported; drag-to-look fallback) ---- */
export async function vr(X){const{app,t,esc}=X;
 app.innerHTML=`<div class="wrap"><h2>${t('vr')}</h2><p>${LOCS.map(l=>`<button class="alt" data-v="${l.id}">${esc(l.n[X.lang])} (${esc(l.c[X.lang])})</button> `).join('')}</p><div id="vs"></div></div>`;
 const kind=async id=>{try{const d=await fetch('/api/media?kind=vr&loc='+id).then(r=>r.json()),x=d.rows[0];if(x)return[x.src,(x.mime||'').startsWith('video')||/\.mp4$/.test(x.src)?'video':'image']}catch{}for(const [e,k] of [['jpg','image'],['mp4','video']]){try{const r=await fetch(`/media/vr/${id}.${e}`,{method:'HEAD'});if((r.headers.get('content-type')||'').startsWith(k+'/'))return[`/media/vr/${id}.${e}`,k]}catch{}}return null};
 let stop;X.onLeave(()=>stop&&stop());
 document.querySelectorAll('[data-v]').forEach(b=>b.onclick=async()=>{stop&&stop();const id=b.dataset.v,k=await kind(id),vs=document.getElementById('vs');
  if(!k){vs.innerHTML=`<p class="tag">${t('noMedia')}</p>`;return}
  vs.innerHTML=`<div class="globe" id="vw"></div><p><button id="fs2">${t('full')}</button> ${k[1]==='video'?`<button class="alt" id="vp">${t('play')}</button>`:''}</p>`;const el=document.getElementById('vw');
  const ren=new T.WebGLRenderer({antialias:true});ren.xr.enabled=true;ren.setSize(el.clientWidth,el.clientHeight);el.append(ren.domElement);
  const sc=new T.Scene(),cam=new T.PerspectiveCamera(70,el.clientWidth/el.clientHeight,.1,1100);cam.position.set(0,0,.1);
  let tex,vd;if(k[1]==='video'){vd=document.createElement('video');vd.src=k[0];vd.loop=true;vd.playsInline=true;tex=new T.VideoTexture(vd);document.getElementById('vp').onclick=()=>vd.paused?vd.play():vd.pause()}else tex=new T.TextureLoader().load(k[0]);
  tex.colorSpace=T.SRGBColorSpace;const g=new T.SphereGeometry(500,60,40);g.scale(-1,1,1);sc.add(new T.Mesh(g,new T.MeshBasicMaterial({map:tex})));
  const c=new OrbitControls(cam,ren.domElement);c.enableZoom=false;c.rotateSpeed=-.4;c.enableDamping=true;el.append(VRButton.createButton(ren));
  ren.setAnimationLoop(()=>{c.update();ren.render(sc,cam)});document.getElementById('fs2').onclick=()=>el.requestFullscreen&&el.requestFullscreen();
  stop=()=>{ren.setAnimationLoop(null);vd&&vd.pause();ren.dispose()}});const pre=location.hash.split('/')[2];if(pre){const bt=document.querySelector('[data-v="'+pre+'"]');bt&&bt.click()}}

/* ---- Everything uploaded for one location (used on globe panel + home) ---- */
export async function locMedia(X,id,el,compact){const{t,esc}=X;let rows=[];try{rows=(await fetch('/api/media?loc='+id).then(r=>r.json())).rows||[]}catch{}
 const by=k=>rows.filter(x=>x.kind===k),vd=by('video'),im=by('image'),pf=by('pdf'),v3=by('vr'),cm={};by('comic').forEach(x=>cm[x.grp]=cm[x.grp]||x);
 const dr=x=>x.status!=='verified'?` <span class="tag">${t('pend')}</span>`:'';let h='';
 vd.slice(0,compact?1:9).forEach(x=>h+=`<p>${player(x.src,esc,'width:100%;border-radius:10px','controls muted playsinline')}<br><small>${esc(x[X.lang==='ms'?'title_ms':'title_en']||'')}${dr(x)}</small></p>`);
 if(!compact||!vd.length)im.slice(0,compact?1:12).forEach(x=>h+=`<img src="${esc(x.src)}" alt="" class="pic">${dr(x)}`);
 h+='<p>'+Object.values(cm).map(x=>`<a class="btn alt sm" href="#/comics/g${esc(x.grp)}">🎞 ${esc(x.topic||t('comic'))}</a> `).join('')+(v3.length?`<a class="btn alt sm" href="#/vr/${id}">🥽 VR 360</a> `:!compact?`<span class="tag">${t('vrwait')}</span> `:'')+(compact?`<a class="btn sm" href="#/explore">${t('explore')}</a>`:pf.map(x=>`<a class="btn alt sm" target="_blank" rel="noopener" href="${esc(x.src)}">📄 ${esc(x.title_ms||'PDF')}</a> `).join(''))+'</p>';
 el.innerHTML=rows.length?h:`<p class="tag">${t('nomedia')}</p>`+(compact?`<a class="btn sm" href="#/explore">${t('explore')}</a>`:'')}
