import * as THREE from 'three';
import {thresholdFittings} from './okumiya-threshold.mjs';
import {timberLantern} from './standing-lanterns.mjs';

// Names and readings follow the Agency for Cultural Affairs. These are
// original sign faces, not facsimiles. Boards, low lecterns and the
// removable bamboo rail are visible in 2601658_179 and IMG_6628_20210309.
function courtLabels(){
  if(typeof document==='undefined')return null;
  const canvas=document.createElement('canvas');
  canvas.width=512;canvas.height=256;
  const c=canvas.getContext('2d');
  c.textAlign='center';c.textBaseline='middle';
  function line(text,x,y,px,color,step){
    c.fillStyle=color;
    c.font='600 '+px+'px "Hiragino Mincho ProN","Yu Mincho","Noto Serif CJK JP",serif';
    if(step)for(const glyph of text){c.fillText(glyph,x,y);y+=step;}
    else c.fillText(text,x,y);
  }
  for(let i=0;i<2;i++){
    const x=i*160,ink='#4b3223';
    const wash=c.createLinearGradient(0,0,0,256);
    for(const [t,color] of [[0,'#85674a'],[.14,'#b99765'],[.56,'#d7b984'],[1,'#bca26c']])wash.addColorStop(t,color);
    c.fillStyle=wash;c.fillRect(x,0,160,256);
    for(let j=0;j<108;j++){
      c.beginPath();const u=x+(j*53%103)*1.51;
      c.moveTo(u,0);c.bezierCurveTo(u+6,j*1.3,u-4,191,u+3,256);
      c.strokeStyle=j%3?'#7c482011':'#fff6da29';c.lineWidth=.4+j%6*.19;c.stroke();
    }
    line('重要文化財',x+126,49,17,ink,21);
    line(i?'奥宮':'白狐社',x+78,i?80:56,41,ink,i?82:61);
    line(i?'おくみや':'びゃっこしゃ',x+35,89,14,ink,17);
    c.strokeStyle='#9d3929';c.lineWidth=2;c.strokeRect(x+22,204,26,25);
    line('稲',x+35,218,19,'#9d3929');
    const y=i*128;
    c.fillStyle='#f9efdb';c.fillRect(320,y,192,128);
    c.fillStyle='#b32e22';c.fillRect(320,y,192,40);
    line(i?'奥　宮':'白 狐 社',416,y+22,25,'#fffbe6');
    line(i?'三間社流造':'一間社春日造',416,y+65,22,ink);
    line('檜 皮 葺',416,y+97,19,'#725239');
    c.lineWidth=1.5;c.strokeStyle='#b32e22';c.strokeRect(327,y+6,178,114);
  }
  const map=new THREE.CanvasTexture(canvas);map.colorSpace=THREE.SRGBColorSpace;map.anisotropy=4;
  return new THREE.MeshStandardMaterial({map,roughness:.91});
}

function signposts(boards,out,network,colliders){
  const {box,face}=boards,labels=courtLabels();
  const cedar=0xa6794b,edge=0x795537,light=0xd5ab6e;
  const label=(x,y,z,w,h,i,flat)=>{
    if(!labels)return;
    const g=new THREE.PlaneGeometry(w,h);
    const uv=g.attributes.uv;
    for(let k=0;k<uv.count;k++){
      const u=uv.getX(k),v=uv.getY(k);
      const px=flat?324+184*u:i*160+4+152*u,py=flat?128*i+4+120*(1-v):4+248*(1-v);
      uv.setXY(k,px/512,1-py/256);
    }
    if(flat)g.rotateX(.67-Math.PI/2);
    out.put(g.rotateY(-Math.PI/2).translate(x,y,z),labels,false);
  };
  for(const [i,[x,z]] of [[120.997,-29.65],[120.646,-20.096]].entries()){
    const y=network.height(x,z);
    box(x,y+.901,z,.085,2.031,.083,cedar);
    box(x-.058,y+1.895,z,.063,.071,.239,light);
    box(x-.051,y+1.586,z,.058,.592,.421,edge);
    box(x-.058,y+1.588,z,.061,.574,.412,light);
    label(x-.09,y+1.588,z,.392,.561,i,false);
    for(const side of [-1,1]){
      const eave=z+side*.272;
      const roof=(dx,h)=>[x+dx,y+h,z],end=(dx,h)=>[x+dx,y+h,eave];
      face([roof(-.184,1.974),roof(.112,1.974),end(.112,1.866),end(-.184,1.866)],cedar);
      face([roof(-.184,1.947),roof(-.184,1.974),end(-.184,1.866),end(-.184,1.839)],edge);
      face([end(-.184,1.839),end(-.184,1.866),end(.112,1.866),end(.112,1.839)],edge);
      face([end(-.184,1.839),end(.112,1.839),roof(.112,1.947),roof(-.184,1.947)],light);
      face([roof(.112,1.947),roof(.112,1.974),end(.112,1.866),end(.112,1.839)],edge);
    }
    box(x-.036,y+1.969,z,.301,.045,.051,edge);
    colliders.push({type:'box',args:[x-.044,z,.082,.211,0,y-.11,y+1.98,'shrine_name_post']});
    // Keep the lectern next to Okumiya's stairs tucked against their edge.
    const u=x-(i?.503:.713),v=z-(i?.022:.054),h=network.height(u,v);
    box(u,h+.396,v,.073,.979,.079,edge);
    const c=Math.cos(.67),s=Math.sin(.67);
    const vertex=(w,t,d)=>[u+c*w-s*t,h+.931+s*w+c*t,v+d];
    for(const a of [-1,1]){
      const k=a*.021;
      face([vertex(-.145,k,-.218),vertex(.145,k,-.218),vertex(.145,k,.218),vertex(-.145,k,.218)],edge);
      const p=a*.145,q=a*.218;
      face([vertex(p,k,q),vertex(-p,k,q),vertex(-p,-k,q),vertex(p,-k,q)],cedar);
      face([vertex(p,k,q),vertex(p,k,-q),vertex(p,-k,-q),vertex(p,-k,q)],cedar);
    }
    label(...vertex(0,.023,0),.414,.268,i,true);
    colliders.push({type:'box',args:[u,v,.127,.218,0,h-.085,h+1.047,'shrine_lectern']});
  }
}

function bambooRail({box},out,m,network,colliders){
  const x=120.936,z=-11.523,y=network.height(x,z)-.046;
  const bamboo=0xe7bd79,strap=0x624332;
  for(const side of [-1,1]){
    const v=z+.461*side;
    box(x,y+.018,v,.338,.096,.117,bamboo);
    box(x,y+.302,v,.068,.581,.069,bamboo);
    for(const dy of [.481,.528])box(x,y+dy,v,.079,.018,.096,strap);
  }
  out.beam([x-.057,y+.521,z-.664],[x-.057,y+.521,z+.664],.031,m.woodMat??m.timberMat??m.entryStoneMat,.029,8);
  for(let j=-2;j<=2;j++)box(x-.057,y+.52,z+j*.274,.069,.069,.011,strap);
  colliders.push({type:'box',args:[x,z,.112,.626,0,y-.056,y+.586,'okumiya_bamboo_rail']});
}

export function upperCourtFittings(boards,out,m,network,colliders,lights){
  const rear=network.byakkoCourt;
  if(!rear||!network.okumiyaTail)return;
  const x=126.851,z=-24.939,y=rear.grade(x,z);
  if(!Number.isFinite(y))return;
  lights.push([x,timberLantern(boards,out,m,x,y,z),z]);
  colliders.push({type:'box',args:[x,z,.265,.265,0,y-.08,y+3.08,'byakko_red_light']});
  signposts(boards,out,network,colliders);
  bambooRail(boards,out,m,network,colliders);
  thresholdFittings(boards,out,m,network,colliders,lights);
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
