import {frame} from './kyoto-kiyomizu-timber.mjs';
import {roof,cappedWall,cedar,charcoal,plaster,ridge,iron,ash} from './kyoto-kenninji-timber.mjs';
import {tilt,position} from './kyoto-kenninji-access.mjs';

function screen(p,x,z,h,w){
 p.box(x,h/2,z,w,h,.293,charcoal);
 const n=Math.round(w/2.48);
 for(let j=0;j<n;j++){
  const a=x-w/2+w*(j+.5)/n;
  p.panel(a,h/2,z-.162,w/n,h,'lattice','#c2ac8f');
  p.panel(a,h/2,z+.162,w/n,h,'lattice','#c2ac8f');
 }
 p.box(x,h+.013,z,w+.166,.149,.586,ridge);
}

export function northGate(parts,plots,grade,full){
 const {u,v,w,d}=plots.get(356307116),[x,z]=position(u,v);
 const p=frame(parts,x,grade(u,v),z,tilt-.0776);
 for(const sign of [-1,1]){
  const x=sign*2.164;
  for(const z of [-1.49,.678,1.464]){
   p.box(x,.089,z,.663,.338,.67,ash);
   p.beam([x,.116,z],[x,3.712,z],.245,cedar,full?8:4);
   p.box(x,.372,z,.435,.516,.443,iron);
  }
  p.box(x,3.072,0,.327,.281,4.53,charcoal);
  p.box(x,3.699,0,.49,.381,4.07,cedar);
  p.box(x,1.485,-.265,.293,3.11,2.24,cedar);
  p.panel(x-.165*sign,1.441,-.265,2.27,2.961,'door','#ffe6cc',-Math.PI/2*sign);
  p.box(sign*2.929,1.212,-.871,1.537,2.741,.274,plaster);
  p.panel(sign*2.946,1.442,-1.019,1.219,2.387,'lattice');
  if(!full)continue;
  for(const z of [-1.91,1.91]){
   p.box(x,3.549,z,1.37,.213,.35,cedar);
   p.box(x,3.733,z,.507,.28,.342,plaster);
   p.beam([x,2.71,z*.772],[x,3.501,z*1.186],.086,cedar);
  }
  for(const h of [1.138,2.616])p.box(x,h,-1.728,.432,.119,.081,iron);
 }
 p.box(0,3.236,-1.498,6.233,.309,.309,charcoal);
 p.box(0,3.732,0,6.679,.527,3.694,charcoal);
 for(const s of [-1,1])p.beam([s*3.914,4.034,-2.681],[s*4.482,5.628,0],.138,ridge);
 p.panel(0,3.652,-1.878,6.578,.491,'bracket','#ddc7a7');
 roof(p,w,d,3.889,1.743,full,'gable');
 const len=4.136;
 p.beam([-2.535,3.049,-1.897],[2.535,3.049,-1.897],.058,cedar);
 for(let j=0;j<6;j++){
  const left=-len*.5+j*len/6,right=left+len/6-.027;
  const h=2.284+.055*Math.sin(j*2),bend=-1.973+.093*Math.cos(2.241*j);
  p.quad([right,h+.039,bend],[left,h,bend+.064],[left,3.056,-1.932],[right,3.056,-1.932],'#f2ede1','drape',1.081,.843);
 }
 const left=-3.334,right=3.19;
 p.box(left,1.228,-2.196,.617,2.644,.563,'#aba393');
 p.panel(left,1.487,-2.49,.568,2.023,'stele','#f6f2e8',Math.PI);
 p.box(left,.197,-2.196,.983,.499,.926,ash);
 p.box(right,1.555,-2.032,1.494,.879,.102,charcoal);
 p.panel(right,1.653,-2.101,1.36,.621,'amida','#fef6e5',Math.PI);
 for(const s of [-1,1])p.box(right+s*.631,.698,-2.021,.097,1.562,.136,cedar);
 if(full){
  for(const s of [-1,1])p.box(left+s*.337,.587,-2.098,.056,.036,.283,iron);
  p.box(right,2.061,-2.029,1.728,.119,.447,ridge);
 }
 const side=frame(parts,93.414,grade(u,v)-.136,-3738.331,tilt);
 cappedWall(side,64.493,-23.058,9.13,2.119,full);
 cappedWall(side,53.113,-22.972,5.954,2.119,full);
 cappedWall(side,81.693,-21.623,11.813,2.119,full);
 screen(side,61.346,-20.052,1.963,2.168);
 screen(side,49.661,-14.526,2.033,2.929);
}

// The small gate in the southern garden wall faces the Hattō.
// Its curved bargeboard is a separate silhouette from the north gate.
export function gardenGate(parts,plots,full){
 const {u,v,w,d}=plots.get(356056329),[x,z]=position(u,v);
 const p=frame(parts,x,39.487,z,tilt);
 p.box(0,.12,0,w-.61,.783,d-.263,'#999382');
 p.box(0,1.854,0,w-.782,2.919,.351,charcoal);
 p.panel(0,1.842,.198,3.58,2.802,'door');
 for(const s of [-1,1]){
  p.box(s*1.864,1.923,0,.369,3.273,2.704,cedar);
  p.box(s*2.394,1.47,0,.843,2.113,.358,plaster);
  p.box(s*1.757,2.991,0,.311,.241,d-.241,cedar);
 }
 const n=full?16:8;
 const at=(j,z,h=0)=>{
  const x=(j/n-.5)*w,a=x/(.5*w);
  return [x,3.94+.778*Math.cos(a*3.639)+.57*a*a+h,z];
 };
 for(let j=0;j<n;j++){
  const a=at(j,-d/2),b=at(j+1,-d/2),c=at(j+1,d/2),e=at(j,d/2);
  p.quad(a,b,c,e,'#c6bea9','kawara');
  p.quad([e[0],3.101,.193],[c[0],3.101,.193],at(j+1,.193),at(j,.193),cedar,'bracket');
  for(const s of [-1,1]){
   const z=d/2*s;
   p.quad(at(j,z,-.263),at(j+1,z,-.263),at(j+1,z),at(j,z),ridge,'grain');
   if(full)p.beam(at(j,z,-.276),at(j+1,z,-.276),.046,cedar);
  }
 }
 p.panel(0,3.354,1.494,2.182,.561,'frieze');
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
