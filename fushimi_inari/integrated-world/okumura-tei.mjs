import * as THREE from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {mountainDisplay,mountainStallFinish} from './mountain-stall-finishes.mjs';
import {pottedPlant,returnJoinery,smallTorii} from './mountain-stall-fittings.mjs';
import {teaPanelUV} from './tea-house-glazing.mjs';

const wood='#a56a44',dark='#4d3021';
const warm='#ffdeb1';

function sideShelves(d){
 // The room holds offerings, white souvenir shirts and two ranks of wooden
 // tags. The original names on the tags are deliberately left unrecorded.
 for(const h of [.956,1.259]){
  d.block(1.184,h,-1.587,2.164,.056,.372,wood,'timber');
  for(let i=0;i<9;i++){
   const tint=['#eeca85','#f5dabe','#8db58f','#d67147','#aaa085'][i%5];
   const x=.235+i*.234;
   d.block(x,h+.135,-1.55,.19,.215,.152,tint,'plain');
   d.panel(x,h+.145,-1.468,.104,.187,i%3?'brocade':'label',warm);
  }
 }
 for(let k=0;k<2;k++)for(let j=0;j<14;j++){
  const u=.201+j*.149,y=1.934+k*.245;
  d.panel(u,y,-1.775,.11,.218,'timber',j%3?'#c79159':'#dda764');
  d.panel(u,y+.079,-1.77,.023,.018,'paper',dark);
 }
 for(const [x,tint]of [[.451,'#f8eedd'],[1.066,'#ffdbba'],[1.68,'#fff9e0']]){
  d.panel(x,1.607,-1.437,.318,.402,'plain',tint);
  d.panel(x,1.672,-1.442,.561,.158,'plain',tint);
  d.panel(x,1.607,-1.431,.192,.312,'torii');
 }
}

function display(d){
 // A low side platform, the red cloth over the card shelf and the separate
 // display of votive gates leave an unobstructed view into the doorway.
 d.block(1.036,.34,-.725,1.911,.697,1.492,'#94603d','boards');
 d.block(1.036,.717,-.733,1.93,.09,1.581,'#be8651','timber');
 d.block(1.049,.525,-1.692,1.996,1.047,.52,wood,'boards');
 d.panel(.401,1.059,-.224,.473,.596,'torii','#fff',.115);
 for(let j=0;j<3;j++)smallTorii(d,.787+.455*j,.767,-.718,.401-j*.054);
 pottedPlant(d,1.653,.761,-.278,.109,'#a14e2d');
 d.block(2.523,.22,-.98,1.126,.44,1.975,'#9c6946','boards');
 d.block(2.511,.468,-.98,1.097,.064,2,'#b27b50','timber');
 d.block(3.597,.506,-.439,1.137,.947,.79,'#c68353','boards');
 d.block(3.603,1.032,-.447,1.233,.105,.861,'#a72e37','plain');
 d.panel(3.601,.931,-.01,1.22,.217,'plain','#af2334');
 d.panel(3.613,1.001,.001,.32,.414,'dedication');
 for(const x of [3.244,3.611,3.977])smallTorii(d,x,1.107,-.285,.256);
 d.block(3.544,1.671,-.739,1.139,1.177,.073,wood,'boards');
 for(let j=0;j<4;j++)for(let k=0;k<3;k++){
  const color=['#efcaa5','#e29777','#acd9c5','#f0deb3'][(j+2*k)%4];
  d.panel(3.154+j*.256,1.389+k*.306,-.697,.212,.282,(j+k)%3?'brocade':'torii',color);
 }
}

// Keep the observed white cabinet and the three-tier drinks window inside
// the surveyed frontage. The lit insert reuses the existing cold-case tile.
function vendingCase(d,group,a,b,floor,len,glass){
 const x=len-.672;
 d.block(x,.996,-.311,.947,1.919,.878,'#f1e6d2');
 d.quad([x-.482,.469,-.747],[x-.482,.469,.103],[x-.482,1.909,.103],[x-.482,1.909,-.747],'#fff','kirin');
 d.block(x,1.408,.13,.861,.896,.056,'#4e4742');
 const w=new THREE.Mesh(new THREE.BoxGeometry(.787,.827,.026),glass);
 teaPanelUV(w.geometry,7);
 const dx=(a[0]-b[0])/len,dz=(a[2]-b[2])/len;
 w.rotation.y=-Math.atan2(dz,dx);
 w.position.set(b[0]+dx*x-dz*.169,floor+1.41,b[2]+dz*x+dx*.169);
 w.name='Okumura-tei · cold drinks';w.receiveShadow=true;group.add(w);
 d.block(x+.251,.718,.155,.291,.325,.106,'#543f38');
 d.panel(x+.25,.804,.216,.192,.061,'paper','#769588');
 d.panel(x+.25,.66,.218,.151,.025,'paper','#f4dbbd');
 d.block(x,.319,.159,.682,.165,.062,'#332c28');
 d.panel(x,.341,.197,.614,.087,'paper','#5b5550');
 d.panel(x,.126,.133,.762,.042,'lattice');
}

function awning(d,w){
 const lintel=w/2;
 d.block(lintel,2.779,.477,w+.064,.099,1.111,'#7d5c42','boards');
 d.block(lintel,2.748,1.031,w+.15,.127,.091,'#605447','timber');
 d.block(lintel,2.743,.131,w+.122,.159,.212,'#664732');
 // Pale and green striped valance above the ochre lettering. The two
 // pendant lamps and the interactive bench remain with their legacy owner.
 for(let j=0;j<21;j++){
  const a=j*w/21,b=(j+1)*w/21;
  const y=2.36+.013*Math.cos(j);
  // Only the central nine strips carry print. Reuse the unlettered outer pair.
  const strip=j<6||j>14?j%2:j-6;
  d.quad([a,y+.007,1.089],[b-.003,y,1.083],[b-.003,2.71,1.064],[a,2.71,1.064],'#fff','stripe',1,.77,'#fff',strip/9,(strip+1)/9);
 }
 d.block(2.28,2.544,.161,4.014,.044,.071,wood);
 for(let i=0;i<4;i++){
  const x=.316+i*.826;
  d.quad([x,2.005,.231],[x+.817,2.017,.211],[x+.817,2.552,.161],[x,2.552,.161],'#fff','okumura',1,.8,'#fff',i/4,(i+1)/4);
 }
 d.panel(3.871,2.064,.241,.489,.621,'torii','#fff',.063);
 // Small gable over the mapped west edge in the frontal photograph.
 d.triangle([.591,3.26,.175],[w-.591,3.26,.175],[lintel,4.006,.175],'#704832');
 for(const side of [-1,1]){
  const x=lintel+side*(lintel-.54);
  d.quad([x,3.244,.219],[lintel,3.963,.219],[lintel,4.062,.219],[x,3.343,.219],'#493527');
  d.quad([x,3.343,.219],[lintel,4.062,.219],[lintel,4.062,-2.597],[x,3.343,-1.578],'#48534d');
 }
}

export function buildOkumuraTei(root,group,points,spec,glass){
 const parts=[];
 for(let i=0;i<points.length;i++){
  const a=points[i],b=points[(i+1)%points.length];
  const dx=b[0]-a[0],dz=b[2]-a[2],w=Math.hypot(dx,dz);
  const normal=[dz/w,-dx/w];
  if(i===4){
   const d=mountainDisplay([b[0],b[2]],normal,spec.floor);
   d.quad([0,0,0],[w,0,0],[w,0,-2],[0,0,-2],'#b7a288','boards');
   d.quad([0,2.64,0],[w,2.64,0],[w,2.64,-2],[0,2.64,-2],wood,'timber');
   d.panel(w/2,2.911,-.052,w,.602,'boards',wood);
   d.panel(w/2,1.389,-1.983,w,2.791,'boards','#9c6845');
   d.panel(2.512,1.151,-1.969,.937,2.277,'glass','#bb9b74');
   for(const u of [.123,w-.123])d.quad([u,0,-1.983],[u,0,-.056],[u,2.69,-.056],[u,2.69,-1.983],'#945c35','boards');
   for(const u of [.085,w-.085])d.block(u,1.327,-.078,.155,2.685,.184,wood,'timber','post');
   for(const u of [2.021,3.045])d.block(u,1.271,-1.889,.089,2.527,.139,dark);
   sideShelves(d);display(d);vendingCase(d,group,a,b,spec.floor,w,glass);awning(d,w);
   parts.push(d.finish());
  }else{
   const d=mountainDisplay([(b[0]+a[0])/2,(b[2]+a[2])/2],normal,spec.floor);
   returnJoinery(d,w,spec.height-.05,w>3);
   if(w>3.6){
    const width=Math.min(2.04,w*.54);
    d.block(0,1.948,.191,width+.071,1.31,.131,wood);
    d.panel(0,1.95,.269,width,1.219,'lattice');
    d.block(0,2.621,.216,width+.173,.119,.329,wood,'timber');
   }
   parts.push(d.finish());
  }
 }
 const geometry=mergeGeometries(parts);parts.forEach(p=>p.dispose());
 const mesh=new THREE.Mesh(geometry,mountainStallFinish(root));
 mesh.name='Okumura-tei · awning, offerings and return joinery';
 mesh.castShadow=mesh.receiveShadow=true;group.add(mesh);
}
