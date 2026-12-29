import {LOCS} from './data.js';
export const MODES=b=>[['curriculum',b('Curriculum quiz','Kuiz kurikulum')],['world',b('World Exploration quiz','Kuiz Penjelajahan Dunia')],['battle','Geo-Sci Battle'],['speed','Speed Challenge'],['picture','Picture Challenge'],['match','Match & Connect'],['detective','Disaster Detective']];
const nm=(X,id)=>{const l=LOCS.find(x=>x.id===id);return l?`${l.n[X.lang]} (${l.c[X.lang]})`:id};
export async function runQuiz(el,P,X){const{t,esc}=X,b=(en,ms)=>X.lang==='ms'?ms:en;
 if(!X.me||X.me.role!=='student'){X.toast(t('need'));return}
 if(['world','detective'].includes(P.mode)&&!P.loc)P={...P,loc:LOCS[Math.floor(Math.random()*LOCS.length)].id};
 let d;try{d=await X.api('arena?'+new URLSearchParams({...P,lang:X.lang}))}catch(e){X.toast(e.message);return}
 if(!d.questions.length){el.innerHTML=`<p class="tag">${b('No verified content for this quiz yet. A teacher must verify it in Content Studio.','Belum ada kandungan disahkan untuk kuiz ini. Guru perlu mengesahkannya dalam Studio Kandungan.')}</p>`;return}
 const kind=d.kind||'mcq',L=LOCS.find(l=>l.id===P.loc);
 const Q=d.questions.map(x=>kind==='mcq'?{...x,o:[...x.o].sort(()=>Math.random()-.5)}:x);let left=P.mode==='speed'?Q.length*15:0,iv,done=false;
 const item=(x,i)=>kind==='picture'?`<div class="q"><img src="${esc(x.img)}" alt="" class="pic"><b>${b('Which disaster is this?','Bencana apakah ini?')}</b>${x.o.map(o=>`<label><input type="radio" name="q${i}" value="${o}"> ${esc(nm(X,o))}</label>`).join('')}</div>`
  :kind==='match'?`<div class="q"><b>${i+1}. ${esc(x.q)}</b><select data-m="${i}"><option value="">—</option>${d.pool.map(o=>`<option>${esc(o)}</option>`).join('')}</select></div>`
  :`<div class="q"><b>${i+1}. ${esc(x.q)}</b>${x.o.map(o=>`<label><input type="radio" name="q${i}" value="${esc(o)}"> ${esc(o)}</label>`).join('')}</div>`;
 el.innerHTML=(P.mode==='detective'&&L?`<div class="case">🕵️ <b>${b('Case file','Fail kes')}</b><br>${esc(L.sci[X.lang])} ${esc(L.eff[X.lang])}<br><small>${b('Clues point to','Petunjuk menuju ke')}: ${esc(L.c[X.lang])}</small></div>`:'')+(kind==='match'?`<p class="tag">${b('Choose the matching answer for each question.','Pilih jawapan yang sepadan untuk setiap soalan.')}</p>`:'')+(left?'<p class="tag" id="tm2"></p>':'')+Q.map(item).join('')+`<button id="sb">${t('submit')}</button>`;
 const fin=async()=>{if(done)return;done=true;clearInterval(iv);const a=Q.map((x,i)=>{const c=el.querySelector(`input[name=q${i}]:checked`)||el.querySelector(`[data-m="${i}"]`);return{id:x.id,text:c?c.value:''}});
  try{const r=await X.api('arena/submit',{...P,answers:a});el.innerHTML=`<h3>${r.correct}/${r.total}</h3><p>${r.recorded?`+${r.xp} XP`:b('XP is awarded only on the first attempt of each quiz.','XP hanya diberi pada percubaan pertama setiap kuiz.')}</p>`+r.review.map((x,i)=>`<div class="q"><span class="${x.ok?'ok':'bad'}">${x.ok?'✔':'✘'}</span> ${esc(Q[i].q||'#'+(i+1))}<br>${x.ok?'':`<b>${esc(kind==='picture'?nm(X,x.c):x.c)}</b> `}${esc(x.e)}</div>`).join('')}catch(e){done=false;X.toast(e.message)}};
 el.querySelector('#sb').onclick=fin;
 if(left){const tm=el.querySelector('#tm2'),tick=()=>{tm.textContent='⏱ '+left+'s';if(left--<=0)fin()};tick();iv=setInterval(tick,1000);X.onLeave(()=>clearInterval(iv))}}
export async function arena(X){const{app,t,esc}=X,b=(en,ms)=>X.lang==='ms'?ms:en;
 const dk=await X.api('dskp').then(d=>d.rows).catch(()=>[]);
 app.innerHTML=`<div class="wrap"><h2>${t('arena')}</h2><div class="grid"><label>${b('Mode','Mod')}<select id="am">${MODES(b).map(([k,l])=>`<option value="${k}">${l}</option>`).join('')}</select></label>
 <label>${b('Location (world / detective)','Lokasi (dunia / detektif)')}<select id="al"><option value="">🎲 ${b('random','rawak')}</option>${LOCS.map(l=>`<option value="${l.id}">${esc(nm(X,l.id))}</option>`).join('')}</select></label>
 <label>${b('Subject','Subjek')}<select id="as"><option value="">—</option><option value="geography">${t('geo')}</option><option value="science">${t('scn')}</option></select></label>
 <label>${b('Form','Tingkatan')}<select id="af"><option value="">—</option>${[1,2,3,4,5].map(n=>`<option>${n}</option>`).join('')}</select></label>
 <label>${b('Chapter','Bab')}<input id="ac" list="dc"></label></div><datalist id="dc">${[...new Set(dk.map(x=>x.chapter).filter(Boolean))].map(v=>`<option value="${esc(v)}">`).join('')}</datalist><p><button id="ag">${b('Start','Mula')}</button></p><div id="aq"></div></div>`;
 const g=i=>document.getElementById(i).value,go=P=>runQuiz(document.getElementById('aq'),P,X);
 document.getElementById('ag').onclick=()=>{const m=g('am'),w=['world','detective'].includes(m);go({mode:m,loc:w?g('al'):'',subject:g('as'),form:g('af'),chapter:g('ac'),n:10})};
 const as=sessionStorage.getItem('asg');if(as){sessionStorage.removeItem('asg');go(JSON.parse(as))}}
