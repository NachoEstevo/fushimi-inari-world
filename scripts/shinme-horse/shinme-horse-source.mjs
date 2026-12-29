import * as THREE from 'three';

// Editable sculpture source. Run shinme-horse-bake.mjs to regenerate the
// unified runtime surface; no remeshing or extra batches run in the world.
// Rows run along the pavilion's Z axis. Each carries height, depth in the
// silhouette, breadth and an optional lateral shift for a turn of the head.
function loft(parts,material,z,sections,segments,sides){
  const center=new THREE.CatmullRomCurve3(sections.map(([x,y])=>new THREE.Vector3(x,y,0)));
  const radius=new THREE.CatmullRomCurve3(sections.map(([,,a,b,x=0])=>new THREE.Vector3(a,b,x)));
  const positions=[],indices=[];
  for(let i=0;i<=segments;i++){
    const t=i/segments,p=center.getPoint(t),tangent=center.getTangent(t),r=radius.getPoint(t);
    const length=Math.hypot(tangent.x,tangent.y),nx=-tangent.y/length,ny=tangent.x/length;
    for(let j=0;j<sides;j++){
      const angle=2*Math.PI*j/sides,c=Math.cos(angle),s=Math.sin(angle);
      positions.push(r.z-Math.max(.002,r.y)*s,p.y+ny*Math.max(.002,r.x)*c,z+p.x+nx*Math.max(.002,r.x)*c);
    }
  }
  for(let i=0;i<segments;i++)for(let j=0;j<sides;j++){
    const a=i*sides+j,b=i*sides+(j+1)%sides,c=(i+1)*sides+j,d=(i+1)*sides+(j+1)%sides;
    indices.push(a,b,c,b,d,c);
  }
  for(const [ring,t,reverse] of [[0,0,true],[segments,1,false]]){
    const p=center.getPoint(t),cap=positions.length/3;positions.push(radius.getPoint(t).z,p.y,z+p.x);
    for(let j=0;j<sides;j++){
      const a=ring*sides+j,b=ring*sides+(j+1)%sides;
      indices.push(cap,...(reverse?[b,a]:[a,b]));
    }
  }
  const geometry=new THREE.BufferGeometry();
  geometry.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));
  geometry.setIndex(indices);geometry.computeVertexNormals();parts.put(geometry,material);
}

// South pavilion. The frontal photograph in nabesan.cloudfree.jp/
// sk18fushimiinari.html (IMG_1481) shows the broad breast, lifted head
// and white flanks visible behind the green lattice. The pose beyond the
// window and the hidden hindquarters are an interpretation.
export function addShinmeHorseSource(parts,p,z){
  const form=(rows,segments=18,sides=14)=>loft(parts,p.paper,z,rows,segments,sides);
  form([
    [-.80,1.51,.013,.018,-.058],[-.747,1.518,.197,.18,-.057],[-.604,1.515,.329,.279,-.05],
    [-.405,1.515,.374,.321,-.044],[-.21,1.496,.386,.333,-.028],[.06,1.464,.365,.312],
    [.296,1.492,.322,.279,.032],[.503,1.533,.35,.298,.051],[.681,1.551,.307,.28,.068],
    [.795,1.553,.195,.213,.074],[.833,1.55,.021,.028,.076]
  ],32,24);
  // Lift from the withers to the poll. Between them the neck curves to
  // the animal's left, the muzzle returning slightly toward the viewer.
  form([
    [-.413,1.43,.06,.08,-.04],[-.493,1.58,.335,.258,-.062],
    [-.581,1.748,.342,.228,-.098],[-.697,1.935,.264,.183,-.152],
    [-.767,2.109,.21,.139,-.185],[-.839,2.251,.16,.12,-.202],
    [-.92,2.33,.098,.097,-.204]
  ],22,20);
  form([
    [-.835,2.37,.049,.088,-.207],[-.922,2.34,.159,.127,-.202],
    [-1.016,2.234,.173,.156,-.185],[-1.097,2.139,.149,.13,-.172],
    [-1.172,2.018,.111,.101,-.153],[-1.235,1.929,.114,.114,-.135],
    [-1.272,1.858,.093,.105,-.125],[-1.278,1.82,.047,.069,-.119],
    [-1.26,1.804,.014,.024,-.119]
  ],27,18);
  for(const side of [-1,1]){
    const x=side*.157-.057,d=side*.049;
    // Shoulder, narrowing forearm, carpus, cannon and pastern.
    form([
      [-.456,1.728,.133,.095,x],[-.523,1.557,.227,.154,x],[-.552,1.382,.201,.162,x],
      [-.504,1.194,.133,.105,x],[-.514,1.068,.089,.078,x],
      [-.563+d,.902,.061,.058,x],[-.562+d,.856,.071,.065,x],
      [-.555+d,.793,.054,.051,x],[-.543+d,.63,.042,.044,x],
      [-.536+d,.581,.058,.058,x],[-.587+d,.472,.054,.059,x],[-.613+d,.435,.048,.054,x]
    ],32,14);
    const rear=.067+side*.167,shift=side*.072;
    // Thigh, high hock, straight cannon, rounded fetlock.
    form([
      [.502,1.773,.064,.058,rear],[.567,1.564,.251,.148,rear],
      [.527,1.325,.238,.139,rear],[.504,1.197,.166,.116,rear],
      [.611+shift,.994,.113,.086,rear],[.687+shift,.882,.089,.071,rear],
      [.665+shift,.796,.062,.051,rear],[.651+shift,.629,.049,.046,rear],
      [.65+shift,.57,.059,.056,rear],[.604+shift,.468,.05,.057,rear],[.585+shift,.431,.046,.057,rear]
    ],31,14);
    const cheek=-.191+side*.088,ear=-.203+side*.094;
    form([[-.901,2.249,.05,.05,cheek],[-.989,2.147,.108,.059,cheek],
      [-1.112,2.045,.08,.05,cheek+.02],[-1.194,1.956,.03,.029,cheek+.035]],12);
    form([[-1.023,2.33,.04,.049,cheek+.04*side],[-1.092,2.288,.045,.048,cheek+.044*side],
      [-1.145,2.237,.018,.015,cheek+.043*side]],8);
    form([[-.905,2.395,.056,.042,ear],[-.907,2.489,.048,.061,ear+side*.018],
      [-.932,2.573,.035,.045,ear+side*.04],[-.964,2.667,.005,.007,ear+side*.048]],14);
  }
  // Carved locks at the crest and forelock.
  form([[-.985,2.461,.055,.067,-.21],[-.827,2.449,.082,.086,-.207],
    [-.624,2.296,.086,.086,-.179],[-.483,2.094,.085,.082,-.138],
    [-.346,1.936,.084,.076,-.059],[-.228,1.818,.039,.052,-.052]]);
  form([[-.954,2.451,.062,.061,-.218],[-1.05,2.423,.054,.086,-.196],
    [-1.135,2.355,.052,.075,-.186],[-1.177,2.288,.021,.035,-.212]],12);
  // The carved tail sweeps to one side, clear of both hocks.
  form([[.724,1.775,.047,.077,.065],[.878,1.669,.091,.099,.104],
    [.959,1.424,.096,.126,.128],[.967,1.113,.088,.108,.132],
    [1.018,.836,.068,.098,.195],[1.117,.704,.041,.076,.297],[1.152,.671,.008,.016,.338]]);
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
