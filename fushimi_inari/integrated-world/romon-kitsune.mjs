import * as THREE from 'three';
import {withoutPart} from './romon-export-detail.mjs';

// Original sculpture in the gate's local metres. Photographic references:
// references/real_photos/06_kitsune_key.jpg and 09_romon_day_front.jpg.
// https://kyoto-shrine.com/husimiinari-kitune/ and
// https://matsumotoyusuke.net/entry/fushimiinari show the pair from below.
// Looking up the approach, north (left) holds the key, south the jewel.
const bronze='#617676',ridge='#5f7576',recess='#172b2c',brass='#a98e5c';
const tau=Math.PI*2;
const batch=()=>({position:[],color:[],index:[]});
export {batch,finish,sculpt,paw,headProfile,patina};

function finish({position,color,index}){
 const g=new THREE.BufferGeometry();
 g.setAttribute('position',new THREE.Float32BufferAttribute(position,3));
 g.setAttribute('color',new THREE.Float32BufferAttribute(color,3));
 g.setIndex(index);g.computeVertexNormals();g.computeBoundingBox();g.computeBoundingSphere();
 return g;
}

// A profile row gives centre XYZ, two cross-section radii and an optional
// shade. Joining rings keeps the curved shoulders, tapered wrists, muzzle,
// folds and tail in two indexed meshes for the pair.
function sculpt(target,x,y,z,yaw,pitch=0){
 const c=Math.cos(yaw),s=Math.sin(yaw),tone=new THREE.Color();
 const up=Math.cos(pitch),down=Math.sin(pitch);
 function vertex(p,light){
  const front=down*p[1]+up*p[2];
  target.position.push(x+c*p[0]+s*front,y+up*p[1]-down*p[2],z+c*front-s*p[0]);
  target.color.push(tone.r*light,tone.g*light,tone.b*light);
 }
 return (axis,n,paint,profile,shape,open=false)=>{
  const base=target.position.length/3;
  tone.set(paint);
  for(let i=0;i<profile.length;i++){
   const [a,b,d,r,h,value=1]=profile[i];
   for(let j=0;j<n;j++){
    const t=tau*j/n,u=Math.sin(t),v=Math.cos(t);
    const p=axis==='y'?[a+r*u,b,d+h*v]:axis==='z'?[a+r*u,b-h*v,d]:[a,b-r*u,d+h*v];
    const light=shape?.(p,u,v,t,i)??1;
    const variation=.98+.081*Math.sin(27*p[0]+41*p[1])*Math.cos(p[2]*32-i*.31)+.052*Math.sin(81*p[1]+109*p[2]);
    vertex(p,value*variation*light);
    if(i){
     const previous=base+(i-1)*n,lo=previous+j,hi=previous+(j+1)%n;
     target.index.push(lo,hi,lo+n,lo+n,hi,hi+n);
    }
   }
  }
  if(open)return;
  for(const top of [false,true]){
   const offset=top?base+(profile.length-1)*n:base;
   const center=target.position.length/3,row=profile[top?profile.length-1:0];
   vertex(row,row[5]??1);
   for(let i=0;i<n;i++){
    const a=offset+i,b=offset+(i+1)%n;target.index.push(center,top?a:b,top?b:a);
   }
  }
 };
}

function seatedFox(body,turn){
 body('y',14,bronze,[
  [0,.001,-.246,.136,.168,.52],[0,.092,-.241,.177,.195,.68],
  [0,.187,-.22,.181,.208,.83],[0,.285,-.179,.169,.237,.92],
  [0,.373,-.117,.165,.262,.76],[0,.441,-.09,.187,.301,.83],
  [0,.512,-.044,.198,.328],[0,.591,.026,.196,.291],
  [0,.686,.093,.18,.232],[0,.774,.144,.162,.175,.76],
  [0,.87,.169,.138,.15,.72],[0,1.027,.171,.112,.125,.68],
  [0,1.163,.18,.11,.108,.77]
 ],(p,u,v,t,i)=>{
  if(i>=5&&i<=8)p[2]+=.011*Math.cos(4*t);
  return .93+.09*Math.cos(t*3);
 });

 // Broad, folded hind legs, with the back feet flat against the plinth.
 for(const side of [-1,1]){
  body('y',10,bronze,[
   [.142*side,.016,-.217,.054,.158,.55],[.154*side,.087,-.215,.071,.175,.81],
   [.158*side,.169,-.204,.065,.161],[.161*side,.235,-.166,.079,.174],
   [.153*side,.309,-.143,.083,.157],[.142*side,.391,-.158,.065,.126,1.08],
   [.098*side,.467,-.158,.058,.087]
  ],(p,u,v,t,i)=>{
   const flute=Math.cos(5*t+i*.46);
   p[0]+=u*flute*.004;p[2]+=v*flute*.004;return .94+.17*flute;
  });
  paw(body,.158*side,-.07,.078);
  body('y',9,bronze,[
   [.117*side,.034,.269,.053,.056,.63],[.119*side,.114,.219,.044,.055,1.12],
   [.131*side,.212,.185,.046,.059],[.144*side,.325,.166,.051,.061,1.17],
   [.157*side,.428,.157,.061,.078],[.161*side,.541,.135,.076,.108],
   [.154*side,.622,.13,.081,.106,1.09],[.113*side,.71,.146,.059,.077,.84]
  ]);
  paw(body,.117*side,.286,.064);
 }

 // Raised, fluted brush. The centre line reverses slightly at the tip.
 body('y',16,bronze,[
  [0,.018,-.329,.053,.072,.65],[0,.071,-.391,.069,.066,.84],
  [0,.176,-.458,.073,.071],[0,.332,-.486,.084,.083],
  [-turn*.013,.484,-.505,.107,.103],[-turn*.064,.621,-.512,.145,.136],
  [-turn*.092,.731,-.501,.158,.152,1.06],[-turn*.105,.846,-.482,.142,.135],
  [-turn*.09,.947,-.46,.109,.11],[-turn*.074,1.011,-.446,.064,.067],
  [-turn*.054,1.09,-.412,.007,.009,1.32]
 ],(p,u,v,t,i)=>{
  const line=Math.cos(7*t-i*.56);
  if(i>1&&i<10){p[0]+=u*line*.009;p[2]+=v*line*.009;}
  return .96+.26*line;
 });
}

function paw(body,x,z,width){
 body('y',9,bronze,[
  [x,0,z,width,.101,.45],[x,.031,z,width*1.04,.104],
  [x,.057,z-.017,width*.84,.081,1.2],[x,.076,z-.038,width*.61,.042,.82]
 ]);
 for(const toe of [-1,0,1]){
  const px=x+toe*.036,pz=z+.106-Math.abs(toe)*.01;
  body('z',5,bronze,[[px,.03,z+.039,.018,.022],[px,.024,pz-.009,.018,.023,1.22],[px,.016,pz,.012,.011,.82]]);
 }
}

function headProfile(head){
 head('z',16,bronze,[
  [0,.012,-.142,.042,.057,.86],[0,.006,-.106,.105,.118],
  [0,.004,-.05,.143,.135],[0,.006,.007,.148,.136,1.12],
  [0,.003,.056,.131,.118,1.07],[0,-.008,.099,.106,.089,1.1],
  [0,-.024,.127,.071,.068,1.13],[0,-.049,.188,.056,.053],
  [0,-.063,.237,.037,.033]
 ],(p,u,v,t,i)=>{
  if(i===4||i===5)p[2]-=.012*Math.exp(-((v+.22)**2)*20);
  if(i>1&&i<6&&v>.14)p[0]*=1.095;
 });
 for(const side of [-1,1]){
  // Cupped ears with a raised rim and a dark cast inside.
  head('y',12,bronze,[
   [.083*side,.061,-.002,.067,.058,.84],[.097*side,.103,-.009,.065,.051],
   [.106*side,.141,-.013,.055,.043],[.117*side,.195,-.02,.036,.025],
   [.119*side,.237,-.028,.013,.012],[.119*side,.243,-.032,.004,.004,1.15]
  ],(p,u,v,t,i)=>{
   if(v<=0||i<1||i>3)return 1;
   p[2]-=.034*v**3;
   return v>.84 ? .38 : 1.17;
  });
  // An incised almond, the eyeball and the overhanging bronze lid.
  const arc=[[.036,.004,.151],[.052,.008,.132],[.068,.014,.116],[.088,.021,.099],[.107,.033,.073],[.129,.055,.015]];
  const lid=(color,radii,dz,dy)=>{
   const profile=arc.map(([x,y,z],i)=>[x*side,y+dy,z+dz,radii[i],radii[i]+.007]);
   head('x',5,color,side<0?profile.reverse():profile);
  };
  lid(recess,[.002,.011,.016,.013,.007,.002],-.005,0);
  head('z',8,'#405454',[[side*.072,.016,.105,.018,.013],[side*.072,.016,.134,.011,.008]]);
  lid(ridge,[.006,.017,.022,.019,.014,.004],-.011,.022);
  lid(bronze,[.001,.01,.009,.011,.006,.001],-.002,-.01);
  // Cheeks broaden towards the ears. The upper lip wraps the key or jewel.
  for(let k=0;k<2;k++){
   const curve=[
    [.057*side,-.078+k*.012,.172-k*.018,.005,.007],
    [.09*side,-.062+k*.016,.122-k*.007,.005,.008],
    [.132*side,-.037+k*.02,.066-k*.002,.004,.007],
    [.144*side,-.025+k*.021,.038-k*.001,.001,.002]
   ];
   head('x',4,ridge,side<0?curve.reverse():curve);
  }
  head('z',8,bronze,[
   [side*.043,-.064,.066,.066,.046,.79],[side*.045,-.067,.116,.057,.046],
   [side*.037,-.076,.169,.045,.034],[side*.031,-.082,.201,.032,.021],
   [side*.021,-.084,.221,.021,.013,1.09]
  ]);
 }
 head('z',9,'#253536',[[0,-.064,.22,.041,.029],[0,-.064,.244,.043,.027],[0,-.065,.254,.03,.018,1.1]],(p,u,v)=>{
  if(v>0)p[0]*=1-.5*v;
 });
}

function mouth(head,key){
 const y=key?-.135:-.182;
 head('z',10,bronze,[
  [0,-.081,-.017,.088,.05,.64],[0,-.099,.067,.083,.044,.78],
  [0,key?-.121:-.139,.126,.068,.04,.77],[0,y,.181,.062,.024,.88],[0,y+.004,.216,.038,.014]
 ]);
 head('z',8,recess,[[0,-.096,.076,.076,.026],[0,key?-.107:-.127,.164,.056,key ? .017 : .043],[0,key?-.107:-.114,.197,.042,.014]]);
 if(!key){
  head('y',12,brass,[
   [0,-.175,.199,.017,.017,.6],[0,-.158,.199,.042,.042,.83],
   [0,-.124,.199,.056,.056],[0,-.091,.199,.042,.042,1.15],[0,-.071,.199,.018,.018]
  ]);
  return;
 }
 const metal='#7b755e';
 head('x',8,metal,[
  [-.224,-.108,.198,.01,.012],[-.206,-.108,.198,.017,.019],[-.19,-.108,.198,.011,.012],
  [.134,-.108,.198,.011,.012],[.156,-.108,.198,.016,.017],[.284,-.108,.198,.014,.017],
  [.307,-.095,.198,.005,.014]
 ]);
 head('x',4,ridge,[[.129,-.104,.199,.009,.013],[.156,-.076,.199,.009,.013],[.257,-.076,.199,.011,.013],[.288,-.098,.199,.009,.012]]);
 head('x',4,recess,[[.15,-.107,.213,.004,.003],[.264,-.107,.213,.004,.003],[.309,-.094,.213,.002,.002]]);
 // A short chain and a small hanging tassel on the opposite end.
 head('y',6,metal,[[-.206,-.182,.206,.004,.005],[-.206,-.119,.199,.004,.005]]);
 head('y',8,metal,[[-.206,-.201,.207,.012,.011],[-.206,-.191,.207,.018,.017,1.25],[-.206,-.18,.207,.012,.011]]);
 for(let k=0;k<6;k++){
  const x=.022*Math.sin(k*tau/6),z=.022*Math.cos(k*tau/6);
  head('y',5,'#665640',[
   [-.214+x,-.312+.008*Math.sin(k*2),.217+z,.009,.009,.64],[-.21+x*.74,-.237,.21+z*.74,.009,.009],
   [-.206+x*.34,-.193,.207+z*.34,.007,.007,1.23]
  ]);
 }
}

function pleatedBib(cloth){
 cloth('y',40,'#cf2d22',[
  [0,.772,.166,.207,.22,.54],[0,.783,.166,.207,.22,1.23],
  [0,.809,.166,.192,.212,1.03],[0,.88,.17,.166,.18],
  [0,.963,.173,.143,.16],[0,1.023,.173,.126,.139,.78]
 ],(p,u,v,t,i)=>{
  const fold=.73*Math.cos(9*t+.28*i)+.27*Math.sin(6*t-i*.08),depth=.026-i*.004;
  p[0]+=u*depth*fold;p[2]+=v*depth*fold;
  p[1]+=(1-i/5)*(-.041*v+.013*fold);
  return .92+.32*fold;
 },true);
 cloth('y',20,'#f0d8b7',[[0,1.015,.173,.141,.151,.77],[0,1.029,.173,.139,.148],[0,1.074,.176,.128,.136],[0,1.078,.176,.125,.133,.75]],null,true);
 // Cinch at the back. Two loose ties fall over different folds.
 cloth('y',8,'#c8281c',[
  [0,.974,.018,.032,.015,.7],[0,.997,.021,.044,.026,1.13],[0,1.019,.026,.028,.018]
 ]);
 for(const side of [-1,1]){
  cloth('y',5,'#c8281c',[
   [.058*side,.81+side*.022,-.061,.023,.006,.73],
   [.051*side,.85,-.053,.022,.009],[.031*side,.939,-.022,.019,.011],
   [.014*side,.992,.018,.013,.008,.81]
  ]);
 }
}

// One tiling, linear-space weathering map, shared by both sculptures.
// Diagonal projection in local metres crosses seams between limbs.
function patina(geometry){
 const p=geometry.attributes.position,uv=new THREE.BufferAttribute(new Float32Array(p.count*2),2);
 for(let i=0;i<p.count;i++)uv.setXY(i,(p.getX(i)+.43*p.getZ(i))*1.57,(p.getY(i)+.34*p.getZ(i))*1.57);
 geometry.setAttribute('uv',uv);
 const size=128,data=new Uint8Array(size*size*4);
 let seed=1869;
 for(let i=0;i<size*size;i++){
  seed=(Math.imul(seed,1664525)+1013904223)>>>0;
  const noise=seed/4294967296;
  const x=i%size*tau/size,y=Math.floor(i/size)*tau/size;
  const streak=Math.sin(x*11+Math.sin(y*5))*.15+Math.cos(x*4+y*3)*.12;
  const oxide=Math.sin(3*x+streak+Math.cos(5*y-x+streak))*Math.sin(y*4+Math.sin(x*4));
  const tone=(noise<.04 ? 161 : 206)+34*(noise-.5)+24*oxide+36*streak;
  data[i*4]=Math.min(255,tone-18*oxide);data[i*4+1]=Math.min(255,tone+8*oxide);
  data[i*4+2]=Math.min(255,tone+12*oxide);data[i*4+3]=255;
 }
 const texture=new THREE.DataTexture(data,size,size);
 texture.wrapS=texture.wrapT=THREE.RepeatWrapping;
 texture.generateMipmaps=true;texture.minFilter=THREE.LinearMipmapLinearFilter;
 texture.magFilter=THREE.LinearFilter;texture.needsUpdate=true;
 return texture;
}

function sculpture(){
 const metal=batch(),cloth=batch();
 for(const side of [-1,1]){
  const x=side*4.95,turn=-side,yaw=turn*(side<0 ? 1.18 : 1.21);
  const body=sculpt(metal,x,3.37,3.30,yaw);
  seatedFox(body,turn);
  pleatedBib(sculpt(cloth,x,3.37,3.30,yaw));
  const head=sculpt(metal,x+.192*Math.sin(yaw),4.553,3.30+.192*Math.cos(yaw),turn*(side<0 ? .28 : .384),.139);
  headProfile(head);mouth(head,side<0);
 }
 return {metal:finish(metal),cloth:finish(cloth)};
}

export function replaceRomonKitsune(scene){
 if(scene?.userData?.romonKitsune)return scene.userData.romonKitsune;
 const mesh=name=>scene?.getObjectByName?.('MAT_'+name);
 const oldBib=mesh('Kitsune_Red_Bib'),bronzeMesh=mesh('Dark_Bronze_Kitsune');
 // Validate all four source batches before cutting any of them. Both bronze
 // plinths, the alcove figures and all adjacent gilt hardware must survive.
 const bibCount=oldBib?.geometry?.index?.count??oldBib?.geometry?.attributes?.position?.count;
 const bib=bibCount===408&&withoutPart(oldBib,(x,y,z)=>x>4.65&&x<5.20&&y>3.88&&y<4.24&&z>3.19&&z<3.73,136);
 const body=withoutPart(bronzeMesh,(x,y,z)=>x>4.65&&x<5.30&&y>3.369&&y<4.78&&z>2.50&&z<3.86,1312);
 const collars=withoutPart(mesh('White_Shikku_Plaster'),(x,y,z)=>x>4.69&&x<5.16&&y>4.18&&y<4.3&&z>3.21&&z<3.66,136);
 const offerings=withoutPart(mesh('Gold_Kanagu_Leaf'),(x,y,z)=>x>4.62&&x<5.12&&y>4.25&&y<4.5&&z>3.63&&z<3.84,160);
 if(!body||!collars||!offerings||!bib)return {built:false,reason:'Original Rōmon fox signatures unavailable'};
 const {metal,cloth}=sculpture();
 const foxes=new THREE.Mesh(metal,new THREE.MeshStandardMaterial({
  name:'Rōmon · aged bronze',vertexColors:true,map:patina(metal),metalness:.31,roughness:.66
 }));
 foxes.name='Rōmon · bronze foxes';foxes.castShadow=bronzeMesh.castShadow;foxes.receiveShadow=bronzeMesh.receiveShadow;
 body();collars();offerings();
 oldBib.geometry=cloth;
 oldBib.material=new THREE.MeshStandardMaterial({name:'Rōmon · folded bibs',vertexColors:true,roughness:.91,side:THREE.DoubleSide});
 scene.add(foxes);
 const report={built:true,removed:1744,triangles:(metal.index.count+cloth.index.count)/3,extraMeshes:1,collidersAdded:0};
 scene.userData.romonKitsune=report;return report;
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
