import {isRestricted} from '../geography/geo-core.mjs';

// The map is north up. Bounds include long street segments whose endpoints
// can both be outside the minimap. Build these once, when the map is opened.
export function mapBounds({points,tags}){
  let left=Infinity,right=-Infinity,top=Infinity,bottom=-Infinity;
  for(const p of points){
    left=Math.min(left,p[0]);right=Math.max(right,p[0]);
    top=Math.min(top,p[2]);bottom=Math.max(bottom,p[2]);
  }
  return {left,right,top,bottom,points,tags};
}
const titles={
  keihan_platform:'Keihan',keihan_gate:'Exit',keihan_food:'Stalls',inari_bridge:'Inari Bridge',
  jr_crossing:'Crossing',hommachi_turn:'Hommachi',futaba:'Futaba',otani:'Tea shop',haneikai:'Market end',tanka:'Tanka',inari_platform:'JR Inari',urasando:'Urasandō',
  omotesando_entry:'First torii',romon:'Rōmon',senbon:'Senbon Torii',yotsu:'Yotsutsuji',
  summit:'Summit',okusha:'Okusha',keihan_drinks:'Drinks'
};

// Paper belongs to the route planner. Ink is the same survey on the walking
// HUD, dark enough not to glow in the corner of a night scene.
const THEMES={
  paper:{ground:'#f3f1e5',water:'#78a9ac',building:'#c6c9b9',restricted:'#b69c85',steps:'#947553',path:'#998c79',
    routeEdge:'#fff7e2',route:'#c24428',stop:'#a43d24',minor:'#647768',halo:'#fffdf2',label:'#25463c',minorLabel:'#526653',
    plate:'#fffdf2',scale:'#fffdf2ed',sight:'#0e4c5c27',viewer:'#0d4757'},
  ink:{ground:'#22312c',water:'#4d7f88',building:'#3b4b44',restricted:'#8d7762',steps:'#c2a27a',path:'#8b9486',
    routeEdge:'#16211d',route:'#f27a55',stop:'#f0805c',minor:'#a9b8a6',halo:'#16211d',label:'#fff6e4',minorLabel:'#cbd3c3',
    plate:'#16211d',scale:'#16211de0',sight:'#ffe9c238',viewer:'#fff4dc'}
};

export function createWalkingMap({canvas,features,assembly,theme='paper'}){
  const tone=THEMES[theme];
  const ctx=canvas.getContext('2d'),w=400,h=240;
  const anchors=assembly.spatial.anchors.filter(a=>!a.id.startsWith('audit_'));
  const secondary=features.pois.filter(p=>p.tags.name&&(p.tags.religion==='shinto'||p.tags.natural==='peak'||p.tags.tourism==='viewpoint')
    &&!anchors.some(a=>a.osm===p.id||Math.hypot(a.target[0]-p.point[0],a.target[2]-p.point[2])<10));
  let buildings,water,paths,previous;
  const widths=new Map();
  function draw(camera,range,route,plan){
    const {x,z}=plan??camera.position,q=camera?.quaternion,all=!plan&&range>2000;
    const heading=plan?0:Math.atan2(-2*(q.x*q.z+q.w*q.y),1-2*(q.x*q.x+q.y*q.y));
    const scale=plan?.scale??(all?h:w)/range;
    if(previous&&range===previous.range&&previous.route===route&&Math.abs(heading-previous.heading)<.014
       &&Math.abs(x-previous.x)*scale<.25&&Math.abs(z-previous.z)*scale<.25)return;
    previous={x,z,heading,range,route};
    buildings??=features.buildings.map(mapBounds);
    paths??=features.paths.map(mapBounds);
    water??=features.water.map(mapBounds);
    const cx=all?660:x,cz=all?-220:z;
    const px=u=>w/2+(u-cx)*scale,pz=v=>h/2+(v-cz)*scale;
    const prX=px(x),prY=pz(z);
    const halfW=(w/2+7)/scale,halfH=(h/2+7)/scale;
    const outside=b=>b.left>cx+halfW||b.right<cx-halfW||b.top>cz+halfH||b.bottom<cz-halfH;
    const path=(points,k=2)=>{
      ctx.beginPath();
      for(const p of points)ctx.lineTo(px(p[0]),pz(p[k]));
    };
    ctx.setTransform(canvas.width/w,0,0,canvas.height/h,0,0);
    ctx.fillStyle=tone.ground;ctx.fillRect(0,0,w,h);
    ctx.lineJoin='round';ctx.lineCap='round';ctx.setLineDash([]);
    ctx.fillStyle=tone.water;ctx.strokeStyle=tone.water;ctx.lineWidth=2;
    for(const b of water){
      if(outside(b))continue;
      path(b.points);
      if(b.tags.natural==='water')ctx.fill();else ctx.stroke();
    }
    const canal=assembly.keihanApproach?.canal;
    if(canal){path(canal.ring,1);ctx.fill();}
    ctx.fillStyle=tone.building;
    for(const b of buildings){if(!outside(b)){path(b.points);ctx.fill();}}
    for(const b of paths){
      if(outside(b))continue;
      const restricted=isRestricted(b.tags),steps=b.tags.highway==='steps';
      ctx.strokeStyle=restricted?tone.restricted:steps?tone.steps:tone.path;
      ctx.setLineDash(restricted||b.tags.tunnel==='yes'||b.tags.bridge==='yes'?[3,3]:[]);
      ctx.lineWidth=steps?1.8:1.05;
      path(b.points);ctx.stroke();
    }
    ctx.setLineDash([]);
    if(route.length){
      path(route);ctx.strokeStyle=tone.routeEdge;ctx.lineWidth=6;ctx.stroke();
      ctx.strokeStyle=tone.route;ctx.lineWidth=3.4;ctx.stroke();
    }
    const occupied=[[0,0,48,49],[0,h-36,103,h]];
    const visible=plan?anchors.filter(({id})=>{
      if(plan.stopIds&&!plan.stopIds.has(id))return false;
      if(scale<.3)return ['keihan_platform','romon','senbon','yotsu','summit','okusha'].includes(id);
      return scale>=.7||titles[id];
    }):anchors;
    if(plan){
      // Reserve every stop before placing labels. Stops drawn later should
      // never punch through a neighbouring name on a compact preview.
      for(const {target} of visible){
        const x=px(target[0]),y=pz(target[2]);
        occupied.push([x-7,y-7,x+7,y+7]);
      }
      for(const i of [0,route.length-1]){
        const x=px(route[i][0]),y=pz(route[i][2]);
        occupied.push([x-10,y-10,x+10,y+10]);
      }
    }else occupied.push([prX-19,prY-22,prX+19,prY+22]);
    const canPlace=(x,y,w,h)=>!occupied.some(r=>r[0]<x+w&&r[2]>x&&r[1]<y+h&&r[3]>y);
    const dark=tone.label,paper=tone.halo;
    // Names go down after every dot, so a neighbouring stop never lands on one.
    const names=[];
    function marker(x,y,name,major){
      if(x<0||x>w||y<0||y>h)return;
      ctx.fillStyle=major?tone.stop:tone.minor;
      ctx.lineWidth=1.6;ctx.strokeStyle=paper;
      ctx.beginPath();ctx.arc(x,y,major?4.4:3,0,Math.PI*2);ctx.fill();ctx.stroke();
      if(all||!plan&&Math.abs(y-prY)<18&&Math.abs(x-prX)<18)return;
      ctx.font=major?'650 18px system-ui':'550 16px system-ui';
      const key=(major?'M':'S')+name;
      if(!widths.has(key))widths.set(key,Math.ceil(ctx.measureText(name).width));
      const width=widths.get(key);
      const gap=plan?16:8;
      for(const left of [x+gap,x-width-gap]){
        if(left<6||left+width>w-6||y<15||y>h-15||!canPlace(left-4,y-12,width+8,24))continue;
        occupied.push([left-4,y-12,left+width+4,y+12]);
        names.push([name,left,y+6,ctx.font,major?dark:tone.minorLabel]);break;
      }
    }
    for(const a of visible){
      marker(px(a.target[0]),pz(a.target[2]),titles[a.id]??a.label,true);
    }
    if(!plan||scale>.85)for(const p of secondary)marker(px(p.point[0]),pz(p.point[2]),p.tags['name:en']??p.tags.name,false);
    ctx.strokeStyle=paper;ctx.lineWidth=4;
    for(const [name,left,base,font,fill] of names){
      ctx.font=font;ctx.fillStyle=fill;ctx.strokeText(name,left,base);ctx.fillText(name,left,base);
    }
    if(plan){
      for(const i of [0,route.length-1]){
        ctx.beginPath();ctx.arc(px(route[i][0]),pz(route[i][2]),i?5.7:8.4,0,Math.PI*2);
        ctx.fillStyle=i?'#a43521':'#263f35';ctx.fill();
        ctx.lineWidth=2.5;ctx.strokeStyle=paper;ctx.stroke();
      }
    }else{
      ctx.save();ctx.translate(prX,prY);ctx.rotate(heading);
      ctx.fillStyle=tone.sight;ctx.beginPath();ctx.moveTo(0,0);ctx.arc(0,0,42,-2.13,-1.01);ctx.fill();
      ctx.fillStyle=tone.viewer;ctx.strokeStyle=paper;ctx.lineWidth=3.4;
    ctx.beginPath();ctx.moveTo(0,-17);ctx.lineTo(11,11);ctx.lineTo(0,6);ctx.lineTo(-11,11);
      ctx.closePath();ctx.fill();ctx.stroke();ctx.restore();
    }
    const meters=plan?.meters??(all?500:range===1000?100:50);
    ctx.fillStyle=tone.plate;ctx.beginPath();ctx.arc(26,26,19,0,Math.PI*2);ctx.fill();
    ctx.fillStyle=dark;ctx.font='700 17px system-ui';ctx.fillText('N',19,37);
    ctx.beginPath();ctx.moveTo(26,10);ctx.lineTo(32,20);ctx.lineTo(20,20);ctx.fill();
    const span=meters*scale;
    ctx.fillStyle=tone.scale;ctx.fillRect(7,h-36,Math.max(70,span+16),30);
    ctx.fillStyle=dark;ctx.font='600 15px system-ui';ctx.fillText(meters+' m',15,h-17);
    ctx.fillRect(15,h-13,span,2);
    ctx.fillRect(15,h-16,2,5);ctx.fillRect(15+span-2,h-16,2,5);
  }
  return draw;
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
