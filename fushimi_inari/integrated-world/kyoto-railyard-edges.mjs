// The long rear wall facing the tracks is visible from both sides of
// the passage. Its two lower runs stop either side of the opening.
// Upper ribbon windows pass over it on the same datum as the station.
export function rearElevation(p){
 const face=-2064.91,head=42.41;
 for(const [l,r] of [[-1536.5,-1321],[-1301,-1061.5]]){
  const n=Math.ceil((r-l)/8),step=(r-l)/n;
  for(let i=0;i<n;i++){
   const x=l+(i+.5)*step;
   p.panel(x,33.38,face,step-.22,4.07,i%5?'window':'shutter','#aeafa4');
   p.panel(x,39.51,face,step-.22,3.81,i%7?'window':'vent','#a9c0c9');
  }
  p.box((l+r)/2,36.72,face+.29,r-l,.7,.73,'#8c9090');
  p.panel((l+r)/2,36.05,face+.03,r-l,.56,'paper','#182b30');
 }
 for(let floor=0;floor<9;floor++){
  const y=head+4.53*floor;
  const offset=floor===2||floor===6;
  p.panel(-1299,y+.2,face,475,.4,'paper',offset?'#a1a9a6':'#58666b');
  if(offset)p.box(-1299,y+.44,face+.24,475,.21,.86,'#95a6aa');
  for(let j=0;j<56;j++){
   const x=-1532.25+j*8.48;
   const service=j%13===4||j%13===5;
   const tint=service?'#9b9c96':(7*floor+j)%4?'#aac1ca':'#bbc1b7';
   p.panel(x,y+2.49,face,8.27,service?3.86:3.21,service?'vent':'window',tint);
   if(!service&&(j*5+floor)%7===3){
    p.panel(x-1.33,y+2.79,face+.07,1.21,1.33,'beacon','#a39879');
   }
  }
 }
 for(let j=0;j<28;j++){
  const x=-1536.34+j*16.96;
  p.box(x,63.12,face+.15,.19,41.28,.39,j%3?'#73818a':'#a2abaa');
 }
 p.box(-1299,83.57,face+.15,475,.87,.42,'#47545a');
}

// Hachijō gate concourse behind the Shinkansen viaduct. Keep the
// central walk and its turn to the south entrances unobstructed.
export function southArcade(p){
 for(const [l,r] of [[-1434,-1322.5],[-1299.75,-1034]]){
  const n=Math.ceil((r-l)/8),step=(r-l)/n,z=-1961.73;
  p.box((l+r)/2,36.19,z+.21,r-l,12.35,.43,'#435154');
  for(let i=0;i<n;i++){
   const x=l+(i+.5)*step;
   p.panel(x,33.28,z-.08,step-.32,4.36,i%4?'shutter':'window','#908d83',Math.PI);
   p.panel(x,39.19,z-.08,step-.2,3.35,'window','#89a4a8',Math.PI);
  }
  p.box((l+r)/2,36.32,z-.26,r-l,.65,.73,'#bbb7ac');
  p.box((l+r)/2,41.63,z-.53,r-l,1,1.19,'#817d75');
 }
}

// Signals are integral to the overhead line batch. Light cues use the
// station atlas so that no extra lamps, blend passes or textures are used.
export function signal(p,x,z,aspect){
 const side=x< -1311?1:-1;
 p.box(x,32.13,z,.14,4.43,.15,'#555f5b');
 p.box(x,30.61,z,.43,.97,.45,'#867e75');
 p.box(x,34.68,z,.29,1.43,.58,'#263337');
 for(let i=0;i<3;i++){
  const y=34.22+i*.46;
  p.box(x+side*.18,y+.184,z,.38,.083,.48,'#26363c');
  const colour=aspect===i?['#fd5636','#f6af36','#39e2a1'][i]:'#15242c';
  const dot=j=>[x+side*.165,y+.152*Math.cos(j*Math.PI/4),z+.152*Math.sin(j*Math.PI/4)];
  for(let j=1;j<7;j++)p.tri(dot(0),dot(j),dot(j+1),colour,aspect===i?'beacon':'paper');
 }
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
