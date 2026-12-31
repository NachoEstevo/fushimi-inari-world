import {currentFloor} from './map-levels.mjs';
import {createMapSurvey,mapSources} from './map-survey.mjs';
export {mapBounds} from './map-survey.mjs';

const titles={
  pontocho:'Ponto-chō',kiyamachi:'Kiyamachi',
  gion:'Hanamikoji',kenninji:'Kennin-ji',
  maruyama:'Maruyama',maruyama_pond:'Pond',
  shirakawa:'Shirakawa',
  ipponbashi:'Ipponbashi',
  minamiza:'Minamiza',
  kodaiji:'Kōdai-ji',chionin:'Chion-in',mieido:'Mieidō',seishido:'Seishidō',
  kyoto_museum:'Kyoto Museum',meitengai:'Meitengai',sanjo:'Sanjō Bridge',
  chidori:'Nijō stones',kojin:'Kōjin stones',demachi:'Demachiyanagi',delta:'Delta',
  castle:'Nijō Castle',keep:'Keep terrace',castle_garden:'Seiryū-en',nijo_station:'JR Nijō',omiya:'Ōmiya',
  heian_torii:'Ōtorii',heian:'Heian Jingū',heian_court:'Daigokuden',keage:'Keage',nanzenji:'Nanzen-ji',suirokaku:'Suirokaku',
  manga_museum:'Manga Museum',seiganji:'Seigan-ji',funairi:'Ichi-no-Funairi',
  fan:'Kyoto fan',yasaka:'Yasaka Shrine',nishiki:'Nishiki',dashimaki:'Dashimaki',tenmangu:'Tenmangū',
  kiyomizu:'Kiyomizu-dera',okunoin:'Okunoin',otowa:'Otowa Falls',sannenzaka:'Sannenzaka',
  ninenzaka:'Ninenzaka',hokanji:'Yasaka Pagoda',seiryuen:'Seiryūen',shijo:'Shijō Bridge',kamo_north:'Kamo',gojo:'Gojō',
  ekiben:'Ekiben · 2F',kyoto_passage:'Passage · 2F',hachijo:'Hachijō Exit',kamo_walk:'Kamo Riverside',
  umekoji_station:'Umekōji Sta.',toji:'Tō-ji',nishi:'Nishi Hongan-ji',umekoji:'Umekōji',railway_museum:'Railway Museum',
  toji_station:'Tōji Sta.',imakumano:'Imakumano',underground:'Gallery · B1',museum:'National Museum',shosei:'Shōsei-en',honganji:'Higashi Hongan-ji',sanjusangendo:'Sanjūsangen-dō',uji_tea:'Uji tea',ramen:'Ramen',
  kyoto_station:'Kyoto Sta.',kyoto_steps:'Grand Staircase',kyoto_tower:'Kyoto Tower',shichijo:'Shichijō Sta.',kamo:'Shichijō Bridge',sujin:'Sujin Float',
  tofukuji:'Tōfukuji Sta.',hommachi_north:'Hommachi North',
  keihan_platform:'Keihan',keihan_gate:'East exit',keihan_food:'Stalls',inari_bridge:'Inari Bridge',
  jr_crossing:'Crossing',hommachi_turn:'Hommachi',futaba:'Futaba',otani:'Tea shop',haneikai:'Market end',tanka:'Tanka',inari_platform:'JR Inari',urasando:'Urasandō',
  omotesando_entry:'First torii',romon:'Rōmon',senbon:'Senbon Torii',yotsu:'Yotsutsuji',
  summit:'Summit',okusha:'Okusha',keihan_drinks:'Drinks',kumataka:'Shin-ike',mitsu:'Mitsutsuji'
};
const featured=['keihan_platform','summit','romon','yotsu','okusha','senbon','kumataka','mitsu','inari_platform','inari_bridge'];
const rank=id=>featured.includes(id)?featured.indexOf(id):titles[id]?20:30;
const w=400,h=240;
const THEMES={
  paper:{ground:'#f6f0de',water:'#79b6bf',building:'#d5cfba',shrine:'#ba8d6b',road:'#c5bda7',street:'#fffaf0',
    restricted:'#b2ab94',steps:'#9f7750',path:'#948f70',routeEdge:'#fff9e6',route:'#c13e21',stop:'#b1361e',minor:'#586c58',
    halo:'#fffbee',label:'#173a31',minorLabel:'#334d3a',plate:'#fffdf6',sight:'#1369703b',viewer:'#125266'},
  ink:{ground:'#2a3735',water:'#5b9aa3',building:'#465652',shrine:'#977159',road:'#384744',street:'#849088',
    restricted:'#647269',steps:'#c6a77e',path:'#9dad94',routeEdge:'#14251f',route:'#ff825a',stop:'#ff9469',minor:'#cfdbb9',
    halo:'#192a25',label:'#fff8e6',minorLabel:'#e2e8c9',plate:'#112620',sight:'#ffd2875e',viewer:'#ffcc7e'}
};

export function mapHeading(q){
  return Math.atan2(-2*(q.x*q.z+q.w*q.y),1-2*(q.x*q.x+q.y*q.y));
}

// The two arrow wings give the direction of travel even when the start
// and end overlap on a round trip. Space them in screen units, not metres.
function itinerary(ctx,points,px,pz,tone){
  const arrows=[],trace=[];
  let x=px(points[0][0]),y=pz(points[0][2]),next=39,sample=0;
  ctx.beginPath();ctx.moveTo(x,y);
  for(let i=1;i<points.length;i++){
    const u=px(points[i][0]),v=pz(points[i][2]),a=u-x,b=v-y;
    const span=Math.hypot(a,b);
    ctx.lineTo(u,v);
    if(span&&Math.max(x,u)>0&&Math.min(x,u)<w&&Math.max(y,v)>0&&Math.min(y,v)<h){
      while(sample<span){
        trace.push(x+a*sample/span,y+b*sample/span);
        sample+=8;
      }
      sample-=span;
    }
    while(next<=span){
      const sx=x+a*next/span,sy=y+b*next/span;
      if(sx>6&&sx<w-6&&sy>6&&sy<h-6&&!arrows.some(([x,y])=>Math.abs(x-sx)<22&&Math.abs(y-sy)<22)){
        arrows.push([sx,sy,a/span,b/span]);
      }
      next+=83;
    }
    next-=span;x=u;y=v;
  }
  ctx.strokeStyle=tone.routeEdge;ctx.lineWidth=7.7;ctx.stroke();
  ctx.strokeStyle=tone.route;ctx.lineWidth=4.9;ctx.stroke();
  ctx.beginPath();
  for(const [x,y,u,v] of arrows){
    ctx.moveTo(x-3*u-3*v,y-3*v+3*u);ctx.lineTo(x+u,y+v);ctx.lineTo(x-3*u+3*v,y-3*v-3*u);
  }
  ctx.strokeStyle=tone===THEMES.ink?'#562b1d':'#fff7e6';ctx.lineWidth=1.9;ctx.stroke();
  return trace;
}

function viewer(ctx,x,y,heading,tone){
  ctx.save();ctx.translate(x,y);ctx.rotate(heading);
  ctx.fillStyle=tone.sight;ctx.beginPath();ctx.moveTo(0,0);ctx.arc(0,0,56,-2.13,-1.01);ctx.fill();
  ctx.fillStyle=tone.halo;ctx.strokeStyle=tone.viewer;ctx.lineWidth=1.5;
  ctx.beginPath();ctx.arc(0,0,17.5,0,Math.PI*2);ctx.fill();ctx.stroke();
  ctx.fillStyle=tone.viewer;
  ctx.beginPath();ctx.moveTo(0,-13);ctx.lineTo(10,10);ctx.lineTo(0,5);ctx.lineTo(-10,10);
  ctx.closePath();ctx.fill();ctx.restore();
}

function furniture(ctx,tone,meters,scale){
  ctx.fillStyle=tone.plate;ctx.beginPath();ctx.arc(27,27,20,0,Math.PI*2);ctx.fill();
  ctx.fillStyle=tone.label;ctx.font='700 16px system-ui';ctx.fillText('N',20.4,40);
  ctx.fillStyle=tone.stop;ctx.beginPath();ctx.moveTo(27,10);ctx.lineTo(34,25);ctx.lineTo(27,22);ctx.lineTo(20,25);ctx.fill();
  const span=meters*scale;
  ctx.fillStyle=tone.plate;ctx.fillRect(8,h-37,Math.max(69,span+16),29);
  ctx.fillStyle=tone.label;ctx.font='650 15px system-ui';ctx.fillText(meters+' m',16,h-19);
  ctx.fillRect(16,h-15,span,2);
  for(const p of [0,.5,1])ctx.fillRect(16+(span-2)*p,h-18,2,5);
}

export function createWalkingMap({canvas,features,terrain,assembly,theme='paper'}){
  const tone=THEMES[theme],ink=theme==='ink';
  const ctx=canvas.getContext('2d');
  const survey=createMapSurvey({features,terrain,assembly,tone,ink});
  const anchors=assembly.spatial.anchors.filter(a=>!a.id.startsWith('audit_')).sort((a,b)=>rank(a.id)-rank(b.id));
  const secondary=features.pois.filter(p=>p.tags.name&&(p.tags.religion==='shinto'||p.tags.natural==='peak'||p.tags.tourism==='viewpoint')
    &&!anchors.some(a=>a.osm===p.id||Math.hypot(a.target[0]-p.point[0],a.target[2]-p.point[2])<10));
  let previous;
  const widths=new Map();
  function draw(camera,range,route,plan){
    const {x,z}=plan??camera.position,all=!plan&&range>2000;
    const heading=plan?0:mapHeading(camera.quaternion);
    const scale=plan?.scale??w/range;
    const level=plan?undefined:currentFloor(camera.position,anchors);
    if(previous&&previous.level===level&&mapSources.every((key,i)=>previous.maps[i]===assembly[key])&&range===previous.range&&previous.route===route&&previous.width===canvas.width&&Math.abs(heading-previous.heading)<.014
       &&Math.abs(x-previous.x)*scale<.25&&Math.abs(z-previous.z)*scale<.25)return;
    previous={x,z,heading,range,route,level,width:canvas.width,maps:mapSources.map(key=>assembly[key])};
    // The whole-area view is centred on the survey. Keep the arrow in
    // frame if the walker strays to an outer edge of the survey.
    const north=z< -1550;
    const west=x< -1600||x< -700&&z>=-1550;
    const east=x>=324||z< -2830&&x>0,downtown=z< -2830;
    const farNorth=z< -4622,focusX=farNorth?(x< -1724?-1920:x>=324?1110:-670):east?467:west?-1830:north?-620:580;
    const focusZ=farNorth?z< -5902?-6630:-5290:downtown?-3800:west?-2060:north?-2130:-215;
    const cx=all?Math.max(x-1160,Math.min(focusX,x+1160)):x;
    const cz=all?Math.max(z-630,Math.min(focusZ,z+630)):z;
    const px=u=>w/2+(u-cx)*scale,pz=v=>h/2+(v-cz)*scale;
    const prX=px(x),prY=pz(z);
    ctx.setTransform(canvas.width/w,0,0,canvas.height/h,0,0);
    ctx.lineJoin='round';ctx.lineCap='round';ctx.setLineDash([]);
    survey(ctx,px,pz,scale,canvas.width/w,!plan,level);
    const trace=route.length?itinerary(ctx,route,px,pz,tone):[];
    const meters=plan?.meters??(all?500:range===1000?100:50);
    const occupied=[[0,0,50,50],[0,h-39,Math.max(78,meters*scale+27),h]];
    if(!plan)occupied.push([prX-20,prY-21,prX+20,prY+21],[w-54,h-54,w,h]);
    const markers=[],names=[];
    // Reserve the dots before placing any text, including on the live map.
    // Reduce dense shrine clusters to their principal landmark at low zoom.
    function add(x,y,name,major,endpoint){
      if(x<5||x>w-5||y<5||y>h-5)return;
      if(!endpoint&&markers.some(p=>Math.abs(p.x-x)<13&&Math.abs(p.y-y)<13))return;
      const r=endpoint?10:6;
      markers.push({x,y,name,major,endpoint});
      occupied.push([x-r,y-r,x+r,y+r]);
    }
    if(plan&&route.length){
      for(const i of [0,route.length-1]){
        const p=route[i],id=i?plan.endId:plan.startId;
        const name=titles[id]??anchors.find(a=>a.id===id)?.label??(i?'Finish':'Start');
        add(px(p[0]),pz(p[2]),name,true,i?'end':'start');
      }
    }
    if(!plan&&scale>=.4)for(const e of assembly.kyotoCentralSurvey?.links?.exits??[]){
      add(px(e.x),pz(e.z),e.label,level==='B1');
    }
    for(const a of anchors){
      if(!plan&&scale>.7&&level==='B1'&&a.level!=='B1')continue;
      if(!plan&&level&&a.level&&a.level!==level)continue;
      if(plan?.stopIds&&!plan.stopIds.has(a.id))continue;
      if(!(plan&&a.routePoint)&&!['kyoto_station','kyoto_tower','shichijo','tofukuji','toji','umekoji','nishi','kiyomizu','hokanji','shijo','gojo'].includes(a.id)&&(scale<.3&&rank(a.id)>7||scale<.7&&rank(a.id)>20))continue;
      if(plan&&(a.id===plan.startId||a.id===plan.endId))continue;
      const target=plan&&a.routePoint||a.target;
      add(px(target[0]),pz(target[2]),titles[a.id]??a.label,true);
    }
    if(scale>.7)for(const p of secondary)add(px(p.point[0]),pz(p.point[2]),p.tags['name:en']??p.tags.name,false);
    const canPlace=(x,y,width,height)=>!occupied.some(r=>r[0]<x+width&&r[2]>x&&r[1]<y+height&&r[3]>y);
    function nameAt({x,y,name,major,endpoint},here=false){
      const font=major?(plan?'680 17px system-ui':'660 18px system-ui'):'550 16px system-ui';
      const key=(major?'M':'S')+name;
      if(!widths.has(key)){ctx.font=font;widths.set(key,Math.ceil(ctx.measureText(name).width));}
      const width=widths.get(key),gap=here?27:endpoint?15:11;
      const center=Math.max(7,Math.min(w-width-7,x-width/2));
      // Prefer an open patch of land over a label across the trail.
      let best,least=Infinity;
      const options=[[x+gap,y],[x-width-gap,y],[center,y-gap-12],[center,y+gap+12]];
      if(here&&Math.sin(heading)>0)options.reverse();
      for(const [left,cy] of options){
        if(left<6||left+width>w-6||cy<14||cy>h-14||!canPlace(left-4,cy-12,width+8,24))continue;
        let overlap=0;
        for(let i=0;i<trace.length;i+=2){
          if(trace[i]>left-4&&trace[i]<left+width+4&&Math.abs(trace[i+1]-cy)<12)overlap++;
        }
        if(overlap<least){best=[left,cy];least=overlap;}
        if(!overlap)break;
      }
      if(!best)return;
      const [left,cy]=best;
      occupied.push([left-4,cy-12,left+width+4,cy+12]);
      names.push([name,left,cy+6,font,major?tone.label:tone.minorLabel]);
    }
    for(const m of markers){
      const {x,y,major,endpoint}=m;
      if(!plan&&Math.abs(y-prY)<17&&Math.abs(x-prX)<17){
        if(major&&scale>.7)nameAt(m,true);
        continue;
      }
      ctx.fillStyle=endpoint?(endpoint==='start'?'#246245':'#ad361f'):major?tone.stop:tone.minor;
      ctx.lineWidth=endpoint?2.5:2;ctx.strokeStyle=tone.halo;
      ctx.beginPath();ctx.arc(x,y,endpoint?7.4:major?4.4:3,0,Math.PI*2);ctx.fill();ctx.stroke();
      nameAt(m);
    }
    ctx.strokeStyle=tone.halo;ctx.lineWidth=5.4;
    for(const [name,left,base,font,fill] of names){
      ctx.font=font;ctx.fillStyle=fill;ctx.strokeText(name,left,base);ctx.fillText(name,left,base);
    }
    if(!plan)viewer(ctx,prX,prY,heading,tone);
    furniture(ctx,tone,meters,scale);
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
