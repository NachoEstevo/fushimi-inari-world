import {railRise} from './kyoto-imakumano-cut.mjs';
import {entrance,drawHall} from './kyoto-station-access.mjs';
import * as THREE from 'three/webgpu';
import {texture,uniform,uv} from 'three/tsl';
import {pathWidth} from '../geography/geo-core.mjs';
import {segmentDistance} from './forest-floor.mjs';
import {railParts} from './keihan-rail-parts.mjs';

// OSM platform rings supply the actual curves and widths. Canopy extents
// follow the five PLATEAU roof parcels omitted by kyoto-sector-buildings.mjs.
const canopies={
 'way/1033212817':[-1615,-1541,'jr'],
 'way/1033212818':[-1627,-1533,'jr'],
 'way/1033212819':[-1630,-1533,'keihan'],
 'way/1033212820':[-1634,-1536,'keihan']
};
const lines={jr:'#226594',keihan:'#337464'};
const isKeihan=t=>t.ref==='KH'||t.name==='京阪電気鉄道京阪本線';
const plates=['jr','keihan','entry'];
const atlas={paper:[.94,.5,.94,.5],hall:[.012,.10,.69,.242],ticket:[.725,.014,.825,.243],tap:[.014,.018,.076,.077]};
for(const [i,key] of plates.entries())atlas[key]=[6/512,1-(i*128+110)/512,422/512,1-(i*128+6)/512];

function stationPrint(){
 const sheet=globalThis.document?.createElement?.('canvas');
 if(!sheet?.getContext)return null;
 sheet.width=sheet.height=512;
 const c=sheet.getContext('2d');
 if(!c)return null;
 c.fillStyle='white';c.fillRect(0,0,512,512);
 c.textAlign='center';c.textBaseline='middle';
 const text=(s,x,y,h,ink='#223643')=>{
  c.font='bold '+h+'px sans-serif';c.fillStyle=ink;c.fillText(s,x,y);
 };
 for(const [i,key] of plates.entries()){
  const y=i*128+4,entry=key==='entry';
  c.fillStyle='#faf8ea';c.fillRect(4,y,420,108);
  c.fillStyle=lines[key]||lines.jr;c.fillRect(4,y+94,420,14);
  if(entry){c.fillStyle=lines.keihan;c.fillRect(214,y+94,210,14);}
  text(entry?'東福寺駅':'東福寺',245,y+36,58);
  text(entry?'Tōfukuji Station':'Tōfukuji',245,y+78,27);
  text(key==='keihan'?'KH36':'JR',58,y+(entry?33:48),key==='keihan'?31:39,lines[key]||lines.jr);
  if(entry)text('京阪',58,y+70,29,lines.keihan);
 }
 drawHall(c,text);
 const map=new THREE.CanvasTexture(sheet);
 map.colorSpace=THREE.SRGBColorSpace;map.anisotropy=4;
 return map;
}

function platform(p,{id,points,tags},ground,stats){
 const [first,last,line]=canopies[id];
 const ring=points.slice(0,-1),edge=tags.ref==='1'?1:-1;
 const deck=ring.map(([x,,z])=>[x,ground(x,z)+1.18,z]);
 const surface=deck.map(([x,,z])=>new THREE.Vector2(x,z));
 for(const [a,b,c] of THREE.ShapeUtils.triangulateShape(surface,[]))p.tri(deck[c],deck[b],deck[a],'#a39d93');
 for(const [i,a] of deck.entries()){
  const b=deck[(i+1)%deck.length];
  const at=([x,y,z],d,h)=>[x-edge*d,y+h,z];
  p.quad(at(a,0,-1.5),at(b,0,-1.5),b,a,'#736d64','paper',.5);
  if((b[2]-a[2])*edge<1)continue;
  for(const [u,v,tint] of [[.02,.15,'#ece8da'],[.36,.65,'#dfb74d']]){
   p.quad(at(a,u,.021),at(b,u,.021),at(b,v,.021),at(a,v,.021),tint);
  }
 }
 const count=Math.ceil((last-first)/8),ink=lines[line];
 let prev;
 for(let i=0;i<=count;i++){
  const z=first+(last-first)*i/count,xs=[];
  for(const [k,[a,,b]] of ring.entries()){
   const [c,,d]=ring[(k+1)%ring.length];
   if((b<z)!==(d<z))xs.push(a+(c-a)*(z-b)/(d-b));
  }
  if(!xs.length)continue;
  const lo=Math.min(...xs),hi=Math.max(...xs),x=(lo+hi)/2;
  const y=ground(x,z)+1.18,w=Math.min(2.38,(hi-lo)/2);
  const at=(side,h)=>[x+w*side,y+h,z];
  p.box(x,y+1.54,z,.16,3.15,.16,'#68706f');
  p.box(x,y+3.09,z,2*w,.18,.14,'#d3d0bd');
  if(prev){
   for(const s of [-1,1]){
    p.quad(prev.at(s,3.21),at(s,3.21),at(0,3.56),prev.at(0,3.56),'#7e8887');
    p.quad(prev.at(s,3),at(s,3),at(s,3.21),prev.at(s,3.21),ink);
   }
   if(i%4===2){
    const yaw=Math.atan2(x-prev.x,z-prev.z),dx=(x+prev.x)/2,dz=(z+prev.z)/2,dy=(y+prev.y)/2;
    p.box(dx,dy+2.65,dz,.12,.77,2.9,'#314650',yaw);
    for(const s of [-1,1]){
     p.panel(dx+s*.064*Math.cos(yaw),dy+2.65,dz-s*.064*Math.sin(yaw),2.8,.7,line,'#fff',yaw+s*Math.PI/2);
    }
    p.box(dx,dy+3.28,dz,.085,.55,.1,'#506067');
    stats.signs++;
   }
  }
  prev={at,x,y,z};
 }
 stats.platforms++;
}

// DEM tiles contain ground, not bridge decks. Use continuous grades across
// OSM way splits and lift the Shinkansen clear of the JR line west of Kamo.
function lift(x,keihan,bullet,nara){
 if(keihan)return 0;
 if(nara)return Math.min(5.9,Math.max(0,(-x-287)*.109));
 if(bullet)return Math.max(0,Math.min(6.8,(-x-159)*.078))+Math.max(0,Math.min(6.4,(-x-310)*.033));
 return 5.8;
}

function pierClearance(paths,rail){
 const segments=[];
 for(const {tags,points} of [...paths,...rail]){
  const jr=tags.name==='JR奈良線';
  if(!tags.highway&&!jr&&!isKeihan(tags))continue;
  const margin=tags.highway?pathWidth(tags)/2+1.05:2.7;
  for(let i=1;i<points.length;i++){
   const [x,,z]=points[i-1],[u,,v]=points[i];
   if(Math.min(z,v)> -1660)continue;
   segments.push({jr,margin,a:[x,z],b:[u,v],x0:Math.min(x,u)-margin,x1:Math.max(x,u)+margin,
    z0:Math.min(z,v)-margin,z1:Math.max(z,v)+margin});
  }
 }
 return (x,z,nara)=>!segments.some(s=>x>=s.x0&&x<=s.x1&&z>=s.z0&&z<=s.z1&&
  !(nara&&s.jr)&&segmentDistance(x,z,s.a,s.b)<s.margin);
}

export function drawKyotoTrack(p,{tags,points},ground,stats,clear){
 const keihan=isKeihan(tags),bullet=tags.name==='東海道新幹線',nara=tags.name==='JR奈良線';
 const gauge=Number(tags.gauge||1067)/1000;
 const main=tags.name==='東海道本線';
 const rise=(x,y)=>main&&x> -264?railRise(x,y):lift(x,keihan,bullet,nara);
 let nextPier=13;
 for(let i=1;i<points.length;i++){
  const [x,,z]=points[i-1],[u,,v]=points[i];
  const length=Math.hypot(u-x,v-z);
  if(length<.01)continue;
  const dx=(u-x)/length,dz=(v-z)/length;
  const near=(keihan||nara)&&z> -1690;
  const steps=Math.ceil(length/(near?9:26));
  let a;
  for(let j=0;j<=steps;j++){
   const cx=x+(u-x)*j/steps,cz=z+(v-z)*j/steps;
   const y=ground(cx,cz),height=rise(cx,y),cy=y+.18+height;
   const b=(w,h)=>[cx+w*dz,cy+h,cz-w*dx];
   if(a){
    const sweep=(w,r,q,t,ink)=>p.quad(a(w,r),b(w,r),b(q,t),a(q,t),ink);
    sweep(-1.49,0,1.49,0,'#645f5a');
    for(const s of [-1,1]){
     const k=gauge*s/2;
     sweep(k-.045,.149,k+.045,.149,'#c8c8bd');
     if(near)sweep(k-.045,.149,k-.045,.029,'#764e38');
     sweep(1.49*s,0,(height>.5?1.49:1.71)*s,height>.5?-.93:-.46,height>.5?'#858782':'#504a42');
    }
    if(height>.5)sweep(1.49,-.93,-1.49,-.93,'#656661');
    if(near){
     const span=length/steps,count=Math.ceil(span/.78);
     const tie=(w,t)=>{
      const start=a(w,.048),end=b(w,.048);
      return start.map((q,k)=>q+(end[k]-q)*t);
     };
     for(let k=0;k<count;k++){
      const t=(k+.5)/count,r=Math.min(.11/span,.4/count);
      p.quad(tie(-1.1,t-r),tie(-1.1,t+r),tie(1.1,t+r),tie(1.1,t-r),k%2?'#8f887d':'#999487');
     }
    }
   }
   a=b;
  }
  // Skip the short bridge spans over roads. Large spans use sparse piers.
  for(;nextPier<length;nextPier+=32){
   const cx=x+nextPier*dx,cz=z+nextPier*dz,h=rise(cx,main?ground(cx,cz):0);
   if(h<2||tags.bridge==='yes'&&length<25||!clear(cx,cz,nara))continue;
   p.box(cx,ground(cx,cz)+h/2-.52,cz,1.18,h,1.41,'#85867f',Math.atan2(dx,dz));
   stats.piers++;
  }
  nextPier-=length;
  stats.metres+=length;
 }
 stats.tracks++;
}

// A shared portal over the four actual track centres. Limit fine overhead
// detail to the platform zone where the player can see it from the street.
function overhead(p,rail,ground,stats){
 let previous;
 for(let z=-1640;z<=-1490;z+=25){
  const xs=[];
  for(const {tags,points} of rail){
   if(!isKeihan(tags)&&tags.name!=='JR奈良線')continue;
   for(let i=1;i<points.length;i++){
    const [x,,a]=points[i-1],[u,,b]=points[i];
    if((a<z)!==(b<z))xs.push(x+(u-x)*(z-a)/(b-a));
   }
  }
  if(xs.length!==4)continue;
  xs.sort((a,b)=>a-b);
  const left=xs[0]-3.1,right=xs[3]+3.1;
  const top=Math.max(...xs.map(x=>ground(x,z)))+6.83;
  for(const x of [left,right]){
   const h=top-ground(x,z)+.24;
   p.box(x,top-h/2,z,.18,h,.18,'#5a625f');
  }
  for(const h of [top,top-.37])p.box((left+right)/2,h,z,right-left+.45,.115,.19,'#565e5b');
  const cables=xs.map(x=>[x,top-.97,z]);
  for(const [i,[x,y]] of cables.entries()){
   p.box(x,y+.51,z,.076,1,.076,'#424c49');
   if(!previous)continue;
   const [a,b,c]=previous[i];
   p.quad([a,b,c],[x,y,z],[x,y+.028,z],[a,b+.028,c],'#474947');
  }
  previous=cables;
  stats.gantries++;
 }
}

export function buildNorthRail(rail,ground,paths=[]){
 const group=new THREE.Group(),station=railParts(atlas),corridor=railParts(atlas),viaduct=railParts(atlas);
 const clear=pierClearance(paths,rail);
 const stats={tracks:0,platforms:0,signs:0,piers:0,gantries:0,metres:0,triangles:0,draws:0};
 for(const way of rail){
  const {tags,id}=way;
  if(tags.railway==='platform'&&canopies[id])platform(station,way,ground,stats);
  if(tags.railway==='rail'&&tags.tunnel!=='yes'){
   const local=isKeihan(tags)||tags.name==='JR奈良線';
   drawKyotoTrack(local?corridor:viaduct,way,ground,stats,clear);
  }
 }
 if(stats.platforms===4){entrance(station,ground);overhead(station,rail,ground,stats);stats.signs++;}
 const map=stats.signs?stationPrint():null;
 const material=new THREE.MeshLambertNodeMaterial({vertexColors:true,side:THREE.DoubleSide,map});
 const lamps=uniform(0);
 if(map)material.emissiveNode=texture(map).rgb.mul(uv().x.lessThan(.87).select(lamps,0));
 for(const [parts,name] of [[station,'Tōfukuji'],[corridor,'Nara & Keihan'],[viaduct,'Tōkaidō']]){
  const mesh=parts.flush(group,material,'Kyoto · '+name);
  if(!mesh)continue;
  mesh.castShadow=mesh.receiveShadow=false;
  stats.triangles+=mesh.geometry.index.count/3;
  stats.draws++;
 }
 stats.metres=Math.round(stats.metres);
 return {group,stats,setLight(value){lamps.value=value;},dispose(){
  for(const mesh of group.children)mesh.geometry.dispose();
  group.clear();material.dispose();map?.dispose();
 }};
}

/* SPDX-License-Identifier: CPAL-1.0
The contents of this file are subject to the Common Public Attribution License Version 1.0 (the
"License"); you may not use this file except in compliance with the License. You may obtain a copy
of the License at https://github.com/NachoEstevo/fushimi-inari-world/blob/main/LICENSE. The License
is based on the Mozilla Public License Version 1.1 but Sections 14 and 15 have been added to cover
use of software over a computer network and provide for limited attribution for the Original
Developer. In addition, Exhibit A has been modified to be consistent with Exhibit B.
Software distributed under the License is distributed on an "AS IS" basis, WITHOUT WARRANTY OF ANY
KIND, either express or implied. See the License for the specific language governing rights and
limitations under the License.
The Original Code is the Fushimi Inari software. The Initial Developer of the Original Code is
Ignacio Estevo. All portions of the code written by Ignacio Estevo are Copyright (c) 2026 Ignacio
Estevo. All Rights Reserved.
*/
