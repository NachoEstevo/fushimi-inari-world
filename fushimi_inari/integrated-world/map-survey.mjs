// Both maps share the source survey and the same 10 m elevation grid. Build
// these lazily. Panning the map never fetches terrain or samples walk physics.
import {cityGrids,surveyKey,northGrid} from './kyoto-sector-stream.mjs';
import {mapLinks} from './map-levels.mjs';
import {isRestricted} from '../geography/geo-core.mjs';

const plans=new WeakMap(),raster=new WeakMap();
const areas=[['kyotoSurvey',northGrid],...Object.entries(cityGrids).map(([id,grid])=>[surveyKey(id),grid])];
export const mapSources=areas.map(([key])=>key);

export function mapBounds({points,tags}){
  let left=Infinity,right=-Infinity,top=Infinity,bottom=-Infinity;
  for(const p of points){
    left=Math.min(left,p[0]);right=Math.max(right,p[0]);
    top=Math.min(top,p[2]);bottom=Math.max(bottom,p[2]);
  }
  return {left,right,top,bottom,points,tags};
}

function layers(features){
  if(plans.has(features))return plans.get(features);
  const list={rail:[],water:[],streams:[],building:[],shrine:[],road:[],path:[],steps:[],restricted:[],bridge:[]};
  for(const item of features.rail??[])if(item.tags.railway==='rail')list.rail.push(mapBounds(item));
  for(const item of features.water)list[item.tags.natural==='water'?'water':'streams'].push(mapBounds(item));
  for(const item of features.riverbeds??[])list.water.push(mapBounds(item));
  for(const item of features.buildings){
    const t=item.tags;
    list[t.religion==='shinto'||t.building==='shrine'||t.building==='temple'?'shrine':'building'].push(mapBounds(item));
  }
  for(const item of features.paths){
    const t=item.tags;
    if(features.links&&Number(t.level)<0)continue;
    const kind=isRestricted(t)||t.tunnel==='yes'?'restricted':t.bridge==='yes'?'bridge':
      t.highway==='steps'?'steps':/^(footway|track|path|pedestrian|corridor|cycleway)$/.test(t.highway)?'path':'road';
    list[kind].push(mapBounds(item));
  }
  plans.set(features,list);
  return list;
}

// A single texel per DEM sample. Tint reflects height, with hillshade from
// the northwest. Draw the contour strokes separately so they remain crisp
// when walking. The image for each palette is about 250 KiB.
function relief(terrain,ink){
  let images=raster.get(terrain);
  if(!images){images={};raster.set(terrain,images);}
  if(images[ink])return images[ink];
  const {cols,rows,heights:H,step}=terrain;
  const canvas=document.createElement('canvas');
  canvas.width=cols;canvas.height=rows;
  const ctx=canvas.getContext('2d'),im=ctx.createImageData(cols,rows);
  const low=ink?[42,55,53]:[246,240,222],high=ink?[36,74,60]:[176,206,170];
  for(let i=0;i<H.length;i++){
    const x=i%cols;
    const dx=(H[x===cols-1?i:i+1]-H[x?i-1:i])/(2*step);
    const dz=(H[i+cols]??H[i])-(H[i-cols]??H[i]);
    const t=Math.min(1,Math.max(0,(H[i]-34)/122));
    const slope=Math.max(-1,Math.min(1,dx+dz/(2*step)));
    const shade=slope*(ink?15:23);
    for(let j=0;j<3;j++)im.data[i*4+j]=low[j]+(high[j]-low[j])*t+shade;
    im.data[i*4+3]=255;
  }
  ctx.putImageData(im,0,0);images[ink]=canvas;
  return canvas;
}

// Intersect a contour with each edge of a visible terrain cell. At a saddle
// pair adjacent crossings so no contours intersect inside the cell.
function contours(ctx,{xmin,zmin,cols,rows,step,heights:H},px,pz,scale,ink,width,height){
  const x0=Math.max(0,Math.floor(-px(xmin)/(step*scale)));
  const z0=Math.max(0,Math.floor(-pz(zmin)/(step*scale)));
  const x1=Math.min(cols-1,Math.ceil((width-px(xmin))/(step*scale)));
  const z1=Math.min(rows-1,Math.ceil((height-pz(zmin))/(step*scale)));
  const interval=scale>.72?10:scale>.32?20:40,unit=step*scale;
  ctx.beginPath();
  for(let z=z0;z<z1;z++)for(let x=x0;x<x1;x++){
    const i=z*cols+x,a=H[i],b=H[i+1],c=H[i+cols+1],d=H[i+cols];
    const high=Math.max(a,b,c,d);
    const first=Math.max(1,Math.ceil(Math.min(a,b,c,d)/interval))*interval;
    for(let level=first;level<high;level+=interval){
      const u=px(xmin+x*step),v=pz(zmin+z*step);
      let start=true;
      const plot=(sx,sy)=>{
        if(start)ctx.moveTo(sx,sy);else ctx.lineTo(sx,sy);
        start=!start;
      };
      if((a>level)!==(b>level))plot(u+unit*(level-a)/(b-a),v);
      if((b>level)!==(c>level))plot(u+unit,v+unit*(level-b)/(c-b));
      if((d>level)!==(c>level))plot(u+unit*(level-d)/(c-d),v+unit);
      if((a>level)!==(d>level))plot(u,v+unit*(level-a)/(d-a));
    }
  }
  ctx.strokeStyle=ink?'#97c5943b':'#50785744';ctx.lineWidth=.9;ctx.stroke();
}

function drawSurvey(ctx,{features,surveys,terrain,canal,stations,px,pz,scale,tone,ink,level},width,height){
  const regions=Object.values(surveys).filter(Boolean);
  const strokes=[layers(features),...regions.map(layers)];
  ctx.fillStyle=tone.ground;ctx.fillRect(0,0,width,height);
  for(const grid of [terrain,...regions.map(region=>region.terrain)]){
    if(!grid)continue;
    const {xmin,zmin,cols,rows,step}=grid;
    ctx.drawImage(relief(grid,ink),px(xmin-step/2),pz(zmin-step/2),cols*scale*step,rows*scale*step);
    contours(ctx,grid,px,pz,scale,ink,width,height);
  }
  const near=scale>.7,wide=scale<.28;
  function path(points,k=2){
    if(!points.length)return;
    ctx.moveTo(px(points[0][0]),pz(points[0][k]));
    for(let i=1;i<points.length;i++)ctx.lineTo(px(points[i][0]),pz(points[i][k]));
  }
  // One stroke or fill per layer, including on the whole-mountain map.
  function begin(kind){
    ctx.beginPath();
    for(const area of strokes)append(area[kind]);
  }
  function append(layer){
    for(const b of layer){
      if(px(b.left)>width+3||px(b.right)<-3||pz(b.top)>height+3||pz(b.bottom)<-3)continue;
      path(b.points);
    }
  }
  function line(color,width,dash=[]){
    ctx.strokeStyle=color;ctx.lineWidth=width;ctx.setLineDash(dash);ctx.stroke();
  }
  begin('water');
  if(canal)path(canal.ring,1);
  ctx.fillStyle=tone.water;ctx.fill();
  const pond=surveys.kyotoCentralSurvey?.shosei?.pond;
  if(pond){
    ctx.beginPath();path(pond.outer,1);for(const island of pond.inner)path(island,1);
    ctx.fill('evenodd');
  }
  begin('streams');line(tone.water,near?3.6:1.8);
  if(!wide){
    begin('building');ctx.fillStyle=tone.building;ctx.fill();
  }
  begin('shrine');ctx.fillStyle=tone.shrine;ctx.fill();
  begin('road');line(tone.road,near?3.8:wide?.8:1.8);
  if(!wide)line(tone.street,near?2.4:.8);
  if(regions.length){
    begin('rail');line(tone.path,near?2:1.3);line(tone.halo,near?1.2:.7,[5,4]);
  }
  // Use the same platform outlines and rail axes as the arrival meshes.
  // Centre a single railway symbol between the two tracks at street scale.
  if(!wide)for(const {platform1,platform2,track} of stations){
    const {direction,origin,local,trackSpacing}=track;
    let start=Infinity,end=-Infinity;
    ctx.beginPath();
    for(const {points} of [platform1,platform2]){
      path(points,1);
      for(const [x,z] of points){
        const s=(x-origin[0])*direction[0]+(z-origin[1])*direction[1];
        start=Math.min(start,s);end=Math.max(end,s);
      }
    }
    ctx.fillStyle=tone.road;ctx.fill();
    ctx.beginPath();path([local(-trackSpacing/2,start),local(-trackSpacing/2,end)],1);
    ctx.lineCap='butt';
    line(tone.path,near?4:2.6);
    line(tone.halo,near?2.2:1.4,[6,5]);
    ctx.lineCap='round';
  }
  begin('path');line(tone.path,near?2.3:1.35);
  begin('steps');line(tone.steps,near?3.2:1.7,near?[1,3]:[]);
  if(!wide){
    begin('restricted');line(tone.restricted,1.05,[2,3]);
  }
  begin('bridge');line(tone.street,near?4.4:2.5);line(tone.path,near?2.1:1.1);
  for(const region of regions)mapLinks(ctx,region.links,level,px,pz,scale,tone);
}

// A 40 px bleed gives the walker 32 m of travel on the closest scale
// before the survey needs repainting. Crop at device pixels to avoid
// softening the strokes. The stationary planner needs no backing canvas.
export function createMapSurvey({features,terrain,assembly,tone,ink}){
  const stations=[assembly.keihanStation?.spec,assembly.inariStation?.spec].filter(s=>s?.track?.local);
  const source={features,terrain,stations,surveys:{},canal:assembly.keihanApproach?.canal,tone,ink};
  let sheet,lastScale,startX,startY;
  return (ctx,px,pz,scale,ratio,moving,level)=>{
    if(source.level!==level){lastScale=null;source.level=level;}
    for(const [key,{west,south,size,rows,cols}]of areas){
      const visible=px(west)<444&&px(west+cols*size)>-44&&pz(south)>-44&&pz(south-size*rows)<284;
      const data=visible?assembly[key]:undefined;
      if(source.surveys[key]!==data){source.surveys[key]=data;lastScale=null;}
    }
    if(!moving||!terrain){
      drawSurvey(ctx,{...source,px,pz,scale},400,240);
      return;
    }
    sheet??=document.createElement('canvas');
    const x=px(0),y=pz(0);
    if(scale!==lastScale||sheet.width!==480*ratio||Math.abs(x-startX)>40||Math.abs(y-startY)>40){
      lastScale=scale;startX=x;startY=y;
      if(sheet.width!==480*ratio){sheet.width=480*ratio;sheet.height=320*ratio;}
      const layer=sheet.getContext('2d');
      layer.setTransform(ratio,0,0,ratio,0,0);
      layer.lineJoin='round';layer.lineCap='round';layer.setLineDash([]);
      drawSurvey(layer,{...source,px:u=>px(u)+40,pz:v=>pz(v)+40,scale},480,320);
    }
    ctx.drawImage(sheet,Math.round((40+startX-x)*ratio),Math.round((40+startY-y)*ratio),
      400*ratio,240*ratio,0,0,400,240);
  };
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
