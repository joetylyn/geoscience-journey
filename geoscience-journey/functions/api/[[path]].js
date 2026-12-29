// Quiz answers live ONLY here (server side). Draft content - pending teacher verification.
const Q={
tsunami:[{q:'Apakah punca utama tsunami 2004 di Lautan Hindi?',o:['Gempa bumi dasar laut di zon subduksi','Letusan gunung berapi di darat','Tanah runtuh di bukit','Ribut taufan'],a:0,e:'Pergerakan plet tiba-tiba mengangkat dasar laut dan menolak air.'},{q:'Apakah tindakan terbaik apabila air laut surut mendadak?',o:['Pergi melihat dasar laut','Berlari ke tempat tinggi dengan segera','Berenang ke tengah laut','Menunggu di pantai'],a:1,e:'Air surut mendadak ialah tanda amaran semula jadi; pindah ke tempat tinggi.'}],
volcano:[{q:'Batuan cair panas di bawah permukaan bumi dipanggil?',o:['Lava','Magma','Abu','Batu apung'],a:1,e:'Magma menjadi lava apabila sampai ke permukaan.'},{q:'Gunung Merapi terletak di pulau mana?',o:['Sumatera','Borneo','Jawa','Sulawesi'],a:2,e:'Merapi terletak di bahagian tengah Pulau Jawa.'}],
landslide:[{q:'Faktor semula jadi yang boleh mencetuskan tanah runtuh ialah?',o:['Cuaca cerah','Hujan lebat berpanjangan','Angin perlahan','Embun pagi'],a:1,e:'Air meningkatkan berat tanah dan mengurangkan kekuatan cerun.'},{q:'Aktiviti manusia yang meningkatkan risiko tanah runtuh ialah?',o:['Menanam pokok','Memotong cerun tanpa penstabilan','Membina sistem saliran','Memantau cerun'],a:1,e:'Pemotongan cerun tanpa penstabilan melemahkan kestabilan cerun.'}],
earthquake:[{q:'Titik di permukaan bumi tepat di atas fokus dipanggil?',o:['Episentre','Magnitud','Zon subduksi','Kawah'],a:0,e:'Fokus di dalam bumi; episentre di permukaan di atasnya.'},{q:'Gelombang seismik manakah tiba terlebih dahulu?',o:['Gelombang S','Gelombang permukaan','Gelombang P','Gelombang radio'],a:2,e:'Gelombang P bergerak paling laju.'}],
sinkhole:[{q:'Jenis batuan yang mudah dilarutkan air bawah tanah dan menyebabkan lubang benam ialah?',o:['Granit','Batu kapur','Basalt','Kuarza'],a:1,e:'Batu kapur larut dalam air berasid lemah.'},{q:'Lubang benam berlaku apabila?',o:['Bumbung rongga bawah tanah runtuh','Gunung berapi meletus','Glasier bergerak','Ombak menghakis pantai'],a:0,e:'Tanah di atas rongga tidak lagi dapat menampung beban.'}],
glacier:[{q:'Gas rumah hijau utama yang meningkat akibat aktiviti manusia ialah?',o:['Oksigen','Nitrogen','Karbon dioksida','Argon'],a:2,e:'CO2 memerangkap haba dan menyumbang kepada pemanasan global.'},{q:'Tasik yang terbentuk daripada air lebur glasier dipanggil?',o:['Tasik oksbow','Tasik glasier','Tasik kawah','Tasik tapal kuda'],a:1,e:'Tasik glasier boleh pecah dan menyebabkan banjir (GLOF).'}]};
const enc=new TextEncoder(),hex=b=>[...new Uint8Array(b)].map(x=>x.toString(16).padStart(2,'0')).join('');
async function hash(pw,salt){const k=await crypto.subtle.importKey('raw',enc.encode(pw),'PBKDF2',false,['deriveBits']);return hex(await crypto.subtle.deriveBits({name:'PBKDF2',hash:'SHA-256',salt:enc.encode(salt),iterations:100000},k,256))}
const J=(d,s=200,h={})=>new Response(JSON.stringify(d),{status:s,headers:{'content-type':'application/json',...h}});
const rnd=n=>hex(crypto.getRandomValues(new Uint8Array(n)));
const cookie=t=>`sid=${t}; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=${t?604800:0}`;
async function who(r,db){const m=(r.headers.get('cookie')||'').match(/sid=([a-f0-9]+)/);if(!m)return null;return db.prepare('SELECT u.id,u.name,u.email,u.role FROM sessions s JOIN users u ON u.id=s.user_id WHERE s.token=? AND s.expires>?').bind(m[1],Date.now()).first()}
async function session(db,id){const t=rnd(24);await db.prepare('INSERT INTO sessions VALUES(?,?,?)').bind(t,id,Date.now()+6048e5).run();return t}
async function legacy({request:r,env}){
 const db=env.DB,p=new URL(r.url).pathname.replace(/^\/api\/?/,'').split('/'),m=r.method;
 try{
  const b=m==='POST'?await r.json().catch(()=>({})):{};
  if(p[0]==='register'&&m==='POST'){
   const name=String(b.name||'').trim().slice(0,80),email=String(b.email||'').trim().toLowerCase(),role=b.role;
   if(!name||!/^\S+@\S+\.\S+$/.test(email))return J({error:'Nama atau emel tidak sah'},400);
   if(String(b.password||'').length<8)return J({error:'Kata laluan minimum 8 aksara'},400);
   if(!['student','teacher'].includes(role))return J({error:'Peranan tidak sah'},400);
   if(role==='teacher'&&(!env.TEACHER_CODE||b.code!==env.TEACHER_CODE))return J({error:'Kod guru tidak betul'},403);
   if(await db.prepare('SELECT 1 FROM users WHERE email=?').bind(email).first())return J({error:'Emel sudah didaftarkan'},409);
   const salt=rnd(16),res=await db.prepare('INSERT INTO users(name,email,role,salt,pass_hash,created) VALUES(?,?,?,?,?,?)').bind(name,email,role,salt,await hash(b.password,salt),Date.now()).run();
   const id=res.meta.last_row_id,t=await session(db,id);return J({user:{id,name,email,role}},200,{'set-cookie':cookie(t)})}
  if(p[0]==='login'&&m==='POST'){
   const u=await db.prepare('SELECT * FROM users WHERE email=?').bind(String(b.email||'').trim().toLowerCase()).first();
   if(!u||await hash(String(b.password||''),u.salt)!==u.pass_hash)return J({error:'Emel atau kata laluan salah'},401);
   const t=await session(db,u.id);return J({user:{id:u.id,name:u.name,email:u.email,role:u.role}},200,{'set-cookie':cookie(t)})}
  if(p[0]==='logout'){const x=(r.headers.get('cookie')||'').match(/sid=([a-f0-9]+)/);if(x)await db.prepare('DELETE FROM sessions WHERE token=?').bind(x[1]).run();return J({ok:1},200,{'set-cookie':cookie('')})}
  if(p[0]==='leaderboard'){const{results}=await db.prepare("SELECT u.name,SUM(m.xp) xp,COUNT(*) missions FROM missions m JOIN users u ON u.id=m.user_id WHERE u.role='student' GROUP BY u.id ORDER BY xp DESC LIMIT 20").all();return J({rows:results})}
  const u=await who(r,db);
  if(p[0]==='me'){if(!u)return J({user:null,missions:[]});const{results}=await db.prepare('SELECT loc,correct,total,xp FROM missions WHERE user_id=?').bind(u.id).all();return J({user:u,missions:results})}
  if(p[0]==='quiz'&&Q[p[1]]){
   if(!u||u.role!=='student')return J({error:'Log masuk sebagai pelajar'},401);
   if(m==='GET')return J({questions:Q[p[1]].map(({q,o})=>({q,o}))});
   if(p[2]==='submit'&&m==='POST'){const qs=Q[p[1]],a=b.answers;if(!Array.isArray(a)||a.length!==qs.length)return J({error:'Jawapan tidak sah'},400);
    const review=qs.map((x,i)=>({ok:a[i]===x.a,e:x.e})),correct=review.filter(x=>x.ok).length,xp=correct*10+(correct===qs.length?10:0);
    const res=await db.prepare('INSERT OR IGNORE INTO missions VALUES(?,?,?,?,?,?)').bind(u.id,p[1],correct,qs.length,xp,Date.now()).run();
    const rec=res.meta.changes>0;return J({correct,total:qs.length,xp:rec?xp:0,recorded:rec,review})}}
  if(p[0]==='teacher'){if(!u||u.role!=='teacher')return J({error:'Hanya guru'},403);
   const{results}=await db.prepare('SELECT u.name,u.email,m.loc,m.correct,m.total,m.xp,m.created FROM missions m JOIN users u ON u.id=m.user_id ORDER BY m.created DESC').all();
   if(p[1]==='results.csv'){const q=v=>'"'+String(v).replace(/"/g,'""').replace(/^([=+\-@])/,"'$1")+'"';
    return new Response('name,email,mission,correct,total,xp,date\n'+results.map(x=>[x.name,x.email,x.loc,x.correct,x.total,x.xp,new Date(x.created).toISOString()].map(q).join(',')).join('\n'),{headers:{'content-type':'text/csv','content-disposition':'attachment; filename=results.csv'}})}
   if(p[1]==='results')return J({rows:results})}
  return J({error:'Tidak dijumpai'},404);
 }catch(e){return J({error:'Ralat pelayan'},500)}}

const SC=(md,b)=>[md,['world','detective'].includes(md)?b.loc:'',b.subject,b.form,b.chapter].map(v=>v||'').join('|'),LID=['landslide','sinkhole','earthquake','volcano','tsunami','glacier'],T=(v,n=200)=>v==null||v===''?null:String(v).slice(0,n);
const NO=()=>J({error:'Teachers only'},403),XP='COALESCE((SELECT SUM(xp) FROM missions WHERE user_id=u.id),0)+COALESCE((SELECT SUM(xp) FROM attempts WHERE user_id=u.id),0)';
async function seed(db){const n=await db.prepare('SELECT COUNT(*) c FROM questions').first();if(n.c)return;for(const[loc,qs]of Object.entries(Q))for(const x of qs)await db.prepare("INSERT INTO questions(loc,subject,lang,q,opts,ans,expl,src,status,created) VALUES(?,'integrated','ms',?,?,?,?,'seed','draft',?)").bind(loc,x.q,JSON.stringify(x.o),x.a,x.e,Date.now()).run()}
export async function onRequest(c){
 const{request:r,env}=c,db=env.DB,url=new URL(r.url),p=url.pathname.replace(/^\/api\/?/,'').split('/'),m=r.method,S=url.searchParams;
 if(!['media','questions','dskp','classes','arena','file','leaderboard','assignments'].includes(p[0]))return legacy(c);
 try{
  const rc=r.clone(),ct=r.headers.get('content-type')||'',fd=ct.includes('multipart')?await rc.formData():null,b=fd?Object.fromEntries(fd):m==='POST'?await rc.json().catch(()=>({})):{};
  if(p[0]==='file'){if(!env.MEDIA)return J({error:'R2 not configured'},501);const k=p.slice(1).join('/'),h=await env.MEDIA.head(k);if(!h)return J({error:'Not found'},404);
   const hd=new Headers({'accept-ranges':'bytes','cache-control':'public,max-age=3600','x-content-type-options':'nosniff','content-security-policy':'sandbox','content-type':(h.httpMetadata&&h.httpMetadata.contentType)||'application/octet-stream'});
   const rg=(r.headers.get('range')||'').match(/bytes=(\d+)-(\d*)/);
   if(rg){const a=+rg[1],e=Math.min(rg[2]?+rg[2]:h.size-1,h.size-1),o=await env.MEDIA.get(k,{range:{offset:a,length:e-a+1}});hd.set('content-range',`bytes ${a}-${e}/${h.size}`);hd.set('content-length',e-a+1);return new Response(o.body,{status:206,headers:hd})}
   const o=await env.MEDIA.get(k);hd.set('content-length',h.size);return new Response(o.body,{headers:hd})}
  if(p[0]==='leaderboard'){const{results}=await db.prepare(`SELECT * FROM(SELECT u.name,${XP} xp,(SELECT COUNT(*) FROM missions WHERE user_id=u.id) missions FROM users u WHERE u.role='student') WHERE xp>0 ORDER BY xp DESC LIMIT 20`).all();return J({rows:results})}
  const u=await who(r,db),tch=u&&u.role==='teacher';
  if(['media','questions','dskp'].includes(p[0])&&m==='POST'&&['status','delete'].includes(p[1])){if(!tch)return NO();const ids=(b.ids||[]).map(Number).filter(Boolean).slice(0,90);if(!ids.length)return J({error:'No ids'},400);const ph=ids.map(()=>'?').join();
   if(p[1]==='delete')await db.prepare(`DELETE FROM ${p[0]} WHERE id IN (${ph})`).bind(...ids).run();
   else{if(!['draft','pending','verified'].includes(b.status))return J({error:'Bad status'},400);await db.prepare(`UPDATE ${p[0]} SET status=? WHERE id IN (${ph})`).bind(b.status,...ids).run()}return J({ok:1})}
  if(p[0]==='media'&&!p[1]){
   if(m==='GET'){const w=[],a=[];for(const k of['kind','loc','subject','form','grp','status'])if(S.get(k)){w.push(k+'=?');a.push(S.get(k))}if(!tch)w.push("status='verified'");
    const{results}=await db.prepare(`SELECT * FROM media ${w.length?'WHERE '+w.join(' AND '):''} ORDER BY grp,sort,id DESC LIMIT 500`).bind(...a).all();return J({rows:results})}
   if(!tch)return NO();const f=b.file;let src=T(b.url,500),mime=T(b.mime,80);
   if(f&&f.size){if(!env.MEDIA)return J({error:'R2 bucket MEDIA is not configured - paste a link instead, or see README'},501);if(f.size>95e6)return J({error:'File over 95 MB'},413);
    const key=rnd(12)+'-'+String(f.name).replace(/[^\w.-]/g,'_').slice(-40);await env.MEDIA.put(key,f.stream(),{httpMetadata:{contentType:f.type}});src='/api/file/'+key;mime=f.type}
   if(!src||!['comic','video','vr','music','pdf','image'].includes(b.kind))return J({error:'Invalid media'},400);
   if(!/^(\/api\/file\/|https?:\/\/)/.test(src))return J({error:'Link must start with http(s)'},400);
   await db.prepare('INSERT INTO media(kind,loc,subject,form,chapter,topic,sp,title_ms,title_en,src,mime,grp,sort,status,owner,created) VALUES(?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)').bind(b.kind,T(b.loc),T(b.subject),T(b.form),T(b.chapter),T(b.topic),T(b.sp),T(b.title_ms),T(b.title_en),src,mime,T(b.grp,40),+b.sort||0,'draft',u.id,Date.now()).run();return J({ok:1})}
  if(p[0]==='questions'&&!p[1]){if(!tch)return NO();
   if(m==='GET'){await seed(db);const w=[],a=[];for(const k of['loc','subject','form','status','lang'])if(S.get(k)){w.push(k+'=?');a.push(S.get(k))}
    const{results}=await db.prepare(`SELECT * FROM questions ${w.length?'WHERE '+w.join(' AND '):''} ORDER BY id DESC LIMIT 300`).bind(...a).all();return J({rows:results.map(x=>({...x,opts:JSON.parse(x.opts)}))})}
   let n=0;for(const x of(Array.isArray(b.rows)?b.rows:[b]).slice(0,30)){if(!x.q||!Array.isArray(x.opts)||x.opts.length!==4||!(x.ans>=0&&x.ans<4))continue;
    await db.prepare('INSERT INTO questions(loc,subject,form,chapter,topic,sp,lang,q,opts,ans,expl,src,status,owner,created) VALUES(?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)').bind(T(x.loc),T(x.subject),T(x.form),T(x.chapter),T(x.topic),T(x.sp),x.lang==='en'?'en':'ms',T(x.q,500),JSON.stringify(x.opts.map(o=>String(o).slice(0,200))),+x.ans,T(x.expl,500),x.src==='ai'?'ai':'manual','draft',u.id,Date.now()).run();n++}return J({added:n})}
  if(p[0]==='dskp'&&!p[1]){if(m==='GET'){const{results}=await db.prepare(`SELECT * FROM dskp ${tch?'':"WHERE status='verified'"} ORDER BY subject,form,id LIMIT 1000`).all();return J({rows:results})}
   if(!tch)return NO();let n=0;for(const x of(b.rows||[]).slice(0,300)){if(!x.topic&&!x.chapter&&!x.sp)continue;await db.prepare('INSERT INTO dskp(subject,form,chapter,topic,sp,sk,text,status,owner,created) VALUES(?,?,?,?,?,?,?,?,?,?)').bind(T(x.subject),T(x.form),T(x.chapter),T(x.topic,300),T(x.sp),T(x.sk),T(x.text,1000),'draft',u.id,Date.now()).run();n++}return J({added:n})}
  if(p[0]==='classes'){if(!tch)return NO();
   if(!p[1]){if(m==='POST'){const nm=T(b.name,80);if(!nm)return J({error:'Name required'},400);await db.prepare('INSERT INTO classes(teacher_id,name,form,created) VALUES(?,?,?,?)').bind(u.id,nm,+b.form||null,Date.now()).run();return J({ok:1})}
    const{results}=await db.prepare('SELECT c.*,(SELECT COUNT(*) FROM class_members WHERE class_id=c.id) n FROM classes c WHERE teacher_id=? ORDER BY id DESC').bind(u.id).all();return J({rows:results})}
   const cl=await db.prepare('SELECT * FROM classes WHERE id=? AND teacher_id=?').bind(+p[1],u.id).first();if(!cl)return J({error:'Not found'},404);
   if(p[2]==='assignments'){if(m==='POST'){const md=T(b.mode,20);if(!['world','curriculum','battle','speed','picture','match','detective'].includes(md))return J({error:'Bad mode'},400);await db.prepare('INSERT INTO assignments(class_id,mode,loc,subject,form,chapter,due,created) VALUES(?,?,?,?,?,?,?,?)').bind(cl.id,md,['world','detective'].includes(md)?T(b.loc):null,T(b.subject),T(b.form),T(b.chapter),T(b.due,10),Date.now()).run();return J({ok:1})}
    const{results}=await db.prepare('SELECT * FROM assignments WHERE class_id=? ORDER BY id DESC').bind(cl.id).all();return J({rows:results})}
   if(p[2]==='unassign'){await db.prepare('DELETE FROM assignments WHERE id=? AND class_id=?').bind(+b.aid,cl.id).run();return J({ok:1})}
   if(p[2]==='add'){const em=String(b.email||'').trim().toLowerCase();let s=await db.prepare("SELECT id FROM users WHERE email=? AND role='student'").bind(em).first();
    if(!s){if(!b.name||String(b.password||'').length<8||!/^\S+@\S+\.\S+$/.test(em))return J({error:'No student with this email. To create one, fill name and an 8+ character password.'},404);
     if(await db.prepare('SELECT 1 FROM users WHERE email=?').bind(em).first())return J({error:'Email belongs to a non-student account'},409);const salt=rnd(16);
     s={id:(await db.prepare("INSERT INTO users(name,email,role,salt,pass_hash,created) VALUES(?,?,'student',?,?,?)").bind(T(b.name,80),em,salt,await hash(b.password,salt),Date.now()).run()).meta.last_row_id}}
    await db.prepare('INSERT OR IGNORE INTO class_members VALUES(?,?)').bind(cl.id,s.id).run();return J({ok:1})}
   if(p[2]==='remove'){await db.prepare('DELETE FROM class_members WHERE class_id=? AND user_id=?').bind(cl.id,+b.user_id).run();return J({ok:1})}
   const{results}=await db.prepare(`SELECT u.id,u.name,u.email,${XP} xp FROM class_members cm JOIN users u ON u.id=cm.user_id WHERE cm.class_id=?`).bind(cl.id).all();return J({class:cl,rows:results})}
  if(p[0]==='assignments'){if(!u||u.role!=='student')return J({rows:[]});const{results}=await db.prepare('SELECT a.*,c.name cname FROM assignments a JOIN class_members cm ON cm.class_id=a.class_id JOIN classes c ON c.id=a.class_id WHERE cm.user_id=? ORDER BY a.id DESC LIMIT 50').bind(u.id).all();
   for(const x of results)x.done=!!(x.mode==='world'?await db.prepare('SELECT 1 FROM missions WHERE user_id=? AND loc=?').bind(u.id,x.loc).first():await db.prepare('SELECT 1 FROM attempts WHERE user_id=? AND scope=?').bind(u.id,SC(x.mode,x)).first());return J({rows:results})}
  if(p[0]==='arena'){
   if(m==='GET'){const md=S.get('mode'),w=["status='verified'"],a=[],lg=S.get('lang')==='en'?'en':'ms',n=Math.min(+S.get('n')||10,20),sh=x=>x.sort(()=>Math.random()-.5);
    if(md==='picture'){const{results}=await db.prepare("SELECT id,src,loc FROM media WHERE kind='image' AND loc IS NOT NULL AND status='verified' ORDER BY RANDOM() LIMIT ?").bind(n).all();return J({kind:'picture',questions:results.map(x=>({id:x.id,img:x.src,o:sh([x.loc,...sh(LID.filter(l=>l!==x.loc)).slice(0,3)])}))})}
    if(md==='world'||md==='detective'){w.push('loc=?');a.push(S.get('loc'))}else if(md!=='battle')for(const k of['subject','form','chapter'])if(S.get(k)){w.push(k+'=?');a.push(S.get(k))}
    const{results}=await db.prepare(`SELECT id,q,opts,ans FROM questions WHERE ${w.join(' AND ')} ORDER BY (lang=?) DESC,RANDOM() LIMIT ?`).bind(...a,lg,md==='match'?5:n).all();
    if(md==='match')return J({kind:'match',questions:results.map(x=>({id:x.id,q:x.q})),pool:sh(results.map(x=>JSON.parse(x.opts)[x.ans]))});
    return J({questions:results.map(x=>({id:x.id,q:x.q,o:JSON.parse(x.opts)}))})}
   if(p[1]==='submit'&&m==='POST'){if(!u||u.role!=='student')return J({error:'Log in as a student'},401);const a=(b.answers||[]).slice(0,20);if(!a.length)return J({error:'No answers'},400);
    const ids=a.map(x=>+x.id),ph=ids.map(()=>'?').join(),md=['world','curriculum','battle','speed','picture','match','detective'].includes(b.mode)?b.mode:'curriculum';let review;
    if(md==='picture'){const{results}=await db.prepare(`SELECT id,loc FROM media WHERE kind='image' AND status='verified' AND id IN (${ph})`).bind(...ids).all();const mp=new Map(results.map(x=>[x.id,x.loc]));review=a.map(x=>({ok:mp.get(+x.id)===x.text,c:mp.get(+x.id)||'',e:''}))}
    else{const{results}=await db.prepare(`SELECT id,opts,ans,expl FROM questions WHERE status='verified' AND id IN (${ph})`).bind(...ids).all();const mp=new Map(results.map(x=>[x.id,x]));review=a.map(x=>{const q=mp.get(+x.id);if(!q)return{ok:false,c:'',e:''};const o=JSON.parse(q.opts);return{ok:o[q.ans]===x.text,c:o[q.ans],e:q.expl||''}})}
    const correct=review.filter(x=>x.ok).length,total=a.length;let xp,res;
    if(md==='world'){if(!LID.includes(b.loc))return J({error:'Bad location'},400);xp=correct*10+(correct===total?10:0);res=await db.prepare('INSERT OR IGNORE INTO missions VALUES(?,?,?,?,?,?)').bind(u.id,b.loc,correct,total,xp,Date.now()).run()}
    else{xp=correct*5;res=await db.prepare('INSERT OR IGNORE INTO attempts VALUES(?,?,?,?,?,?)').bind(u.id,SC(md,b),correct,total,xp,Date.now()).run()}
    const rec=res.meta.changes>0;return J({correct,total,xp:rec?xp:0,recorded:rec,review})}}
  return J({error:'Not found'},404);
 }catch(e){return J({error:'Server error'},500)}}
