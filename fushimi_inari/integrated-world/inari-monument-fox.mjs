import * as THREE from 'three';
import {merchantDisplay} from './keihan-merchant-display.mjs';
import {printBounds} from './keihan-merchant-print.mjs';

// The crouching figure in IMG_6467_20210405 and 2601658_4 is separate
// from the paired, seated guardians further up the avenue. Its forepaws
// rest on the high corner of the boulder. The two rear legs extend free.
export function monumentFox(parts,x,y,z){
 const rock=merchantDisplay([x,z],[-1,0],y);
 const corners=[[-.617,-.451],[-.661,.264],[-.52,.497],[.061,.557],[.728,.465],[.913,.258],[.877,-.339],[.416,-.513]];
 const point=(i,h)=>{
  const [u,v]=corners[i%corners.length],rise=h*(1.076-.219*u);
  return [u-.179*(1-h)-h*.08,Math.max(-.073,rise),v*(1.28-.48*h)];
 };
 for(let j=0;j<corners.length;j++){
  const a=point(j,-.03),b=point(j+1,-.03),c=point(j+1,1),d=point(j,1);
  const tint=['#6b625b','#786d5a','#5d5a4c','#83756a'][j%4];
  rock.quad(a,b,c,d,tint,'board',.28,1);
  rock.triangle(d,c,[-.173,1.142,0],tint);
 }
 parts.push(rock.finish());

 const position=[],uv=[],color=[],indices=[];
 const [u0,v0,u1,v1]=printBounds('paper');
 const bronze='#385053',patina='#51716e',gold='#f0ba46',dark='#233438';
 const center=y+1.171;
 // Swept elliptical profiles retain curved silhouettes and smooth normals
 // across neck, shoulders and hips, including the bend of the raised tail.
 // Profiles read south, up, towards the camera, radius and half-depth.
 function shape(line,tint,n=9){
  const start=position.length/3,c=new THREE.Color(tint);
  for(let i=0;i<line.length;i++){
   const [u,v,w,r,s=r]=line[i],a=line[Math.max(0,i-1)],b=line[Math.min(line.length-1,i+1)];
   const length=Math.hypot(b[1]-a[1],b[0]-a[0]),du=(b[0]-a[0])/length,dv=(b[1]-a[1])/length;
   for(let j=0;j<n;j++){
    const angle=j*2*Math.PI/n,h=Math.sin(angle),d=Math.cos(angle);
    position.push(x-w-d*s,center+v+du*h*r,z+u-dv*h*r);
    const k=(.82+.47*du*h)*(.95+.063*Math.sin(i*1.39+j));
    color.push(c.r*k,c.g*k,c.b*k);
    uv.push((u0+u1)/2,(v0+v1)/2);
    if(i===0)continue;
    const m=start+(i-1)*n+j,l=start+(i-1)*n+(j+1)%n;
    indices.push(m,m+n,l,l,m+n,l+n);
   }
  }
  const end=start+(line.length-1)*n;
  for(let j=1;j<n-1;j++)indices.push(start,start+j,start+j+1,end,end+j+1,end+j);
 }
 shape([[-1.114,.236,0,.025,.037],[-1.057,.245,0,.053,.057],[-.931,.262,0,.07,.075],
  [-.836,.318,0,.109,.117],[-.726,.326,0,.149,.151],[-.636,.281,0,.139,.129],
  [-.448,.256,0,.174,.171],[-.324,.244,0,.176,.156],[-.176,.303,0,.141,.135],
  [-.041,.419,0,.142,.122],[.116,.494,0,.153,.143],[.252,.553,0,.161,.169],
  [.356,.57,0,.119,.131],[.419,.591,0,.048,.07]],bronze,12);
 for(const s of [-1,1]){
  const side=s*.115;
  shape([[-.776,.368,side*.7,.088,.047],[-.76,.478,side*.837,.053,.033],
   [-.776,.607,side*1.157,.005]],patina,6);
  shape([[-.867,.348,side*.91,.006],[-.837,.355,side,.018],[-.811,.36,side*1.07,.006]],dark,5);
  const u=s<0?-.127:0;
  shape([[-.493,.236,side*.5,.093],[-.305,.193,side,.104,.076],[-.187,.146,side,.078],
   [-.306,.124,side,.067],[-.575+u,.106,side*1.115,.063],
   [-.65+u,.054,side*1.147,.048],[-.71+u,.021,side*1.235,.034,.048],[-.74+u,.023,side*1.3,.019]],bronze,8);
  shape([[.161,.509,side*.61,.137,.097],[.353,.462,side,.105,.088],
   [.493,.492,side*1.31,.077],[.671,.583,side*1.65,.059],[.815+u,.627,side*2.21,.047],
   [.955+u,.691,side*2.52,.037],[1.031+u,.75,side*2.62,.016,.026]],bronze,8);
 }
 shape([[.227,.633,0,.079],[.392,.714,0,.044],[.518,.844,0,.046],[.589,.975,0,.064],
  [.609,1.104,0,.079],[.614,1.188,0,.068],[.614,1.228,0,.041]],bronze);
 shape([[.614,1.212,0,.024],[.614,1.239,0,.057],[.614,1.291,0,.071],
  [.614,1.339,0,.052],[.614,1.386,0,.007]],gold,11);
 shape([[-.956,.156,0,.035,.05],[-.956,.18,0,.062,.162],
  [-.956,.231,0,.055,.169],[-.956,.281,0,.022,.118]],gold,8);
 const geometry=new THREE.BufferGeometry();
 geometry.setAttribute('position',new THREE.Float32BufferAttribute(position,3));
 geometry.setAttribute('color',new THREE.Float32BufferAttribute(color,3));
 geometry.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
 geometry.setIndex(indices);geometry.computeVertexNormals();
 parts.push(geometry);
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
