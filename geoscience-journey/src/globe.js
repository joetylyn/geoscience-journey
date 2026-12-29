import * as T from 'three';
import {OrbitControls} from 'three/examples/jsm/controls/OrbitControls.js';
import {LOCS} from './data.js';
const vec=(lat,lon,r)=>{const p=(90-lat)*Math.PI/180,t=(lon+180)*Math.PI/180;return new T.Vector3(-r*Math.sin(p)*Math.cos(t),r*Math.cos(p),r*Math.sin(p)*Math.sin(t))};
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
export function mountGlobe(el,{onPick,auto,labels,lang,thumbs}){
 el.style.position='relative';const W=()=>el.clientWidth,H=()=>el.clientHeight;
 const ren=new T.WebGLRenderer({antialias:true,alpha:true});ren.setPixelRatio(Math.min(devicePixelRatio,2));ren.setSize(W(),H());el.appendChild(ren.domElement);
 const sc=new T.Scene(),cam=new T.PerspectiveCamera(45,W()/H(),.1,100);cam.position.set(0,.8,3.2);
 sc.add(new T.AmbientLight(0xffffff,1.2));const dl=new T.DirectionalLight(0xffffff,1.3);dl.position.set(5,3,5);sc.add(dl);
 const mat=new T.MeshStandardMaterial({color:0x123B56});sc.add(new T.Mesh(new T.SphereGeometry(1,64,64),mat));
 new T.TextureLoader().load('https://unpkg.com/three-globe/example/img/earth-blue-marble.jpg',t=>{t.colorSpace=T.SRGBColorSpace;mat.map=t;mat.color.set(0xffffff);mat.needsUpdate=true});
 const pins=LOCS.map(l=>{const m=new T.Mesh(new T.SphereGeometry(.03,16,16),new T.MeshBasicMaterial({color:0xff6a13}));m.position.copy(vec(l.lat,l.lon,1.02));m.userData.id=l.id;sc.add(m);return m});
 const lb=labels?LOCS.map(l=>{const d=document.createElement('button');d.className='lbl';d.innerHTML=`<img alt="" src="${esc(thumbs&&thumbs[l.id]||'/media/locations/'+l.id+'.jpg')}"><span>${esc(l.n[lang])} (${esc(l.c[lang])}, ${esc(l.k[lang])})</span>`;const im=d.firstChild;im.onerror=()=>{im.onerror=null;im.src=`/media/locations/${l.id}.svg`};d.onclick=()=>onPick&&onPick(l.id);el.append(d);return d}):[];
 let show=LOCS.map(()=>true);
 const ctl=new OrbitControls(cam,ren.domElement);ctl.enableDamping=true;ctl.minDistance=1.4;ctl.maxDistance=6;ctl.autoRotate=!!auto;ctl.autoRotateSpeed=.8;
 let goal=null;ctl.addEventListener('start',()=>goal=null);
 let d0;const ray=new T.Raycaster();
 ren.domElement.addEventListener('pointerdown',e=>d0=[e.clientX,e.clientY]);
 ren.domElement.addEventListener('pointerup',e=>{if(!d0||Math.hypot(e.clientX-d0[0],e.clientY-d0[1])>5)return;const b=ren.domElement.getBoundingClientRect();
  ray.setFromCamera(new T.Vector2((e.clientX-b.left)/b.width*2-1,-(e.clientY-b.top)/b.height*2+1),cam);const h=ray.intersectObjects(pins.filter(p=>p.visible))[0];if(h)onPick&&onPick(h.object.userData.id)});
 let raf;const loop=()=>{raf=requestAnimationFrame(loop);if(goal)cam.position.lerp(goal,.06);ctl.update();ren.render(sc,cam);
  const cd=cam.position.clone().normalize();pins.forEach((p,i)=>{p.visible=show[i];p.scale.setScalar(1+.3*Math.sin(Date.now()/280+i));const l=lb[i];if(!l)return;const v=p.position.clone();const vis=show[i]&&v.clone().normalize().dot(cd)>.25;l.style.display=vis?'flex':'none';if(vis){v.project(cam);l.style.left=(v.x+1)/2*W()+'px';l.style.top=(1-v.y)/2*H()+'px'}})};loop();
 const rs=()=>{ren.setSize(W(),H());cam.aspect=W()/H();cam.updateProjectionMatrix()};addEventListener('resize',rs);
 return{fly(id){const l=LOCS.find(x=>x.id===id);if(l){goal=vec(l.lat,l.lon,2.2);ctl.autoRotate=false}},setFilter(f){show=LOCS.map(f)},dispose(){cancelAnimationFrame(raf);removeEventListener('resize',rs);ren.dispose();el.innerHTML=''}};
}
