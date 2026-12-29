// Interpretive open shelter on the mapped rest-stop footprint. Local +Z
// faces the trail. The four eaves stay inside the 3.38 m × 3.30 m outline.
const cedar=0x98613e,heartwood=0x714228,shadow=0x462e23,metal=0x374741;
const planks=[0xa97951,0x946342,0x986e4d,0xab7854,0x916442];

function platform({box},foot){
  // A dark sleeper is visible through the seams between the deck boards.
  box(0,(foot+.079)/2,-1.65,2.87,.079-foot,2.78,shadow);
  for(let i=0;i<18;i++){
    box(0,.109,-.205-i*.17,3.06,.062,.164,planks[i%5]);
  }
  box(0,.061,-.166,3.045,.079,.078,heartwood);

  // Slatted rear bench with two rails open to the hillside.
  for(const x of [-1.1,0,1.1]){
    box(x,.33,-2.704,.094,.392,.39,heartwood);
    box(x,.492,-2.704,.146,.062,.464,cedar);
  }
  for(let i=0;i<4;i++)box(0,.551,-2.53-.12*i,2.5,.058,.113,planks[(i+3)%5]);
  for(const y of [.758,.944])box(0,y,-2.946,2.62,.152,.066,cedar);
  box(0,1.041,-2.946,2.64,.046,.097,0xb48355);
}

// Four gently swept copper pitches, folded hip seams and a timber soffit.
// The side frames run clockwise from the front, with v pointing outward.
function canopy({face,box}){
  const courses=[0,.19,.39,.60,.81,1],bays=[-1,-.72,-.39,0,.39,.72,1];
  const patina=[0x425953,0x49615a,0x455d58,0x4c655d,0x485f5a];
  for(let side=0;side<4;side++){
    const lateral=side%2?1.65:1.69,depth=side%2?1.69:1.65;
    const sign=side<2?1:-1;
    const point=(u,y,v)=>side%2?[sign*v,y,-1.65-sign*u]:[sign*u,y,-1.65+sign*v];
    const roof=(t,k,dy=0)=>{
      const u=k*(lateral*(1-t)+.087*t),v=depth*(1-t)+.087*t;
      const y=2.415+.715*t*(.66+.34*t)+.106*k**4*(1-t)**3;
      return point(u,y+dy,v);
    };
    for(let i=1;i<courses.length;i++){
      const a=courses[i-1],b=courses[i];
      for(let j=1;j<bays.length;j++){
        const l=bays[j-1],r=bays[j];
        face([roof(a,l),roof(a,r),roof(b,r),roof(b,l)],patina[i-1]);
      }
      // Each corner owns one raised copper roll connecting the pitches.
      const hip=(t,u,v,h)=>point((1-t)*lateral+.087*t-u,roof(t,1)[1]+h,(1-t)*depth+.087*t-v);
      for(const [u,v] of [[.063,0],[0,.063]]){
        const edge=t=>hip(t,u,v,.003);
        const lip=t=>hip(t,0,0,.058);
        face([edge(a),edge(b),lip(b),lip(a)],0x60766a);
      }
      if(i===1)face([hip(0,.063,0,.003),hip(0,0,0,.058),hip(0,0,.063,.003)],metal);
    }
    for(let j=1;j<bays.length;j++){
      const l=bays[j-1],r=bays[j];
      for(const [low,high,tint] of [[-.153,-.045,heartwood],[-.045,0,metal]]){
        face([roof(0,l,low),roof(0,r,low),roof(0,r,high),roof(0,l,high)],tint);
      }
      face([roof(0,l,-.153),roof(0,r,-.153),point(r*1.25,2.258,1.21),point(l*1.25,2.258,1.21)],shadow);
    }
    // Exposed rafter tails follow the lift at each corner.
    for(let i=-4;i<=4;i++){
      const u=i*.306,v=depth-.025,y=2.245+.106*(u/lateral)**4;
      const tip=(s,h)=>point(u+s*.041,y+h,v);
      const base=s=>point(u+s*.041,2.181,1.29);
      face([tip(-1,-.068),tip(1,-.068),tip(1,.026),tip(-1,.026)],0xc29868);
      face([tip(-1,-.068),tip(1,-.068),base(1),base(-1)],heartwood);
      for(const s of [-1,1])face([base(s),tip(s,-.068),tip(s,.026),point(u+s*.041,2.261,1.29)],cedar);
    }
  }
  box(0,2.277,-1.65,2.52,.04,2.44,shadow);
  for(let i=-2;i<=2;i++){
    box(i*.46,2.222,-1.65,.055,.074,2.49,heartwood);
    box(0,2.226,-1.65+i*.46,2.55,.058,.051,0x785538);
  }
  box(0,3.155,-1.65,.246,.071,.246,metal);
  box(0,3.216,-1.65,.163,.061,.163,0x657b6c);
}

export function restPavilion(panels,foot){
  const {box,face}=panels;
  platform(panels,foot);
  for(const side of [-1,1]){
    const x=side*1.34,z=-1.65+side*1.31;
    box(0,2.163,z,3.13,.176,.174,heartwood);
    box(x,2.154,-1.65,.177,.183,3.08,heartwood);
    for(const end of [-1,1]){
      const z=-1.65+end*1.31;
      box(x,.175,z,.232,.086,.232,0x898578);
      box(x,1.164,z,.16,1.9,.16,cedar);
      box(x,.279,z,.172,.127,.172,0x42342b);
      box(x,2.017,z,.237,.119,.237,heartwood);
      box(x,2.056,z,.347,.061,.347,0xa3744c);
      // Paired diagonal braces under each corner of the beam frame.
      for(const along of [true,false]){
        const p=(t,h,w)=>[x+(along?-side*t:w),1.732+t+h,z+(along?w:-end*t)];
        for(const s of [-.042,.042]){
          face([p(.064,-.073,s),p(.445,-.073,s),p(.445,.073,s),p(.064,.073,s)],cedar);
          const h=s<0?-.073:.073;
          face([p(.064,h,-.042),p(.445,h,-.042),p(.445,h,.042),p(.064,h,.042)],heartwood);
        }
      }
    }
  }
  canopy(panels);
  // Face at z=.004 leaves 6 mm for the nameplate supplied by the site.
  box(0,2.16,-.149,.678,.127,.22,shadow);
  box(0,2.16,-.026,.85,.325,.06,0x64412a);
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
