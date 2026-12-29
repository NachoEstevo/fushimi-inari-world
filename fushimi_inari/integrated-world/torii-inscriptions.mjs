import * as THREE from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {spatialMeshes} from './spatial-mesh.mjs';
import {toriiInscriptionRecords} from './torii-inscription-records.mjs';

let material;
const frontTileStart=toriiInscriptionRecords.length*2;
// Two reverse tiles per source record, plus eight paired front treatments.
// The existing 8 MiB atlas accommodates 24 records without extra materials.
export const toriiInkAtlas=Object.freeze({width:2048,height:1024,columns:16,rows:4,tileWidth:128,tileHeight:256});
if(frontTileStart+16>toriiInkAtlas.columns*toriiInkAtlas.rows)throw new RangeError('Torii inscription atlas supports at most 24 records');
// The vacant donor cells of date-only records hold explicitly generic group
// labels for the inferred initial tunnel. They are not names of actual donors.
const initialLabels=['奉納者有志一同','氏子有志一同','稲荷講中有志','参拝者有志一同','信者有志一同'];
const initialRecords=toriiInscriptionRecords.flatMap((record,index)=>!record.donorLines.length&&record.date?[index]:[]);
export function initialToriiInscriptionProfile(index){
  const i=((index%initialRecords.length)+initialRecords.length)%initialRecords.length;
  return {recordIndex:initialRecords[i],inkStyle:((index*7)%8+8)%8,initial:true};
}
export const toriiInkTiles=Object.freeze([
  ...toriiInscriptionRecords.flatMap((record,index)=>[record.donorLines.join('\n')||initialLabels[initialRecords.indexOf(index)%initialLabels.length]||'',record.date??'']),
  ...Array.from({length:8},()=>['奉','納']).flat(),
]);
const styles=[
  {font:'"Yu Mincho", "MS Mincho", serif',weight:600,ink:'#181511',alpha:.96,size:1,align:.16,x:0},
  {font:'"Yu Mincho", "MS Mincho", serif',weight:700,ink:'#24201a',alpha:.91,size:.94,align:.25,x:1},
  {font:'"Yu Mincho", "MS Mincho", serif',weight:500,ink:'#211914',alpha:.94,size:.97,align:.12,x:-1},
  {font:'"Yu Gothic", "Meiryo", sans-serif',weight:600,ink:'#161715',alpha:.88,size:.91,align:.21,x:0},
  {font:'"Yu Mincho", "MS Mincho", serif',weight:700,ink:'#1d1814',alpha:.93,size:.96,align:.10,x:1},
  {font:'"Yu Mincho", "MS Mincho", serif',weight:400,ink:'#25211c',alpha:.90,size:.90,align:.29,x:-2},
  {font:'"Yu Gothic", "Meiryo", sans-serif',weight:500,ink:'#211d18',alpha:.95,size:.93,align:.18,x:2},
  {font:'"Yu Mincho", "MS Mincho", serif',weight:600,ink:'#151614',alpha:.89,size:.98,align:.23,x:-1},
];
// The atlas contains a single ink per tile. Sample its coverage only and
// carry the ink in each post patch. Red and green have the same value since
// node materials read the first component and legacy WebGL reads green.
// Rows are reversed here because DataTexture does not flip on upload.
export function inkCoverage(pixels,w,h){
  const pair=new Uint8Array(w*h*2);
  for(let y=0;y<h;y++)for(let x=0,i=(h-1-y)*w*4+3,j=y*w*2;x<w;x++,i+=4,j+=2){
    pair[j]=pair[j+1]=pixels[i];
  }
  const tex=new THREE.DataTexture(pair,w,h,THREE.RGFormat);
  tex.name='Senbon · inscription coverage';
  tex.magFilter=THREE.LinearFilter;tex.minFilter=THREE.LinearMipmapLinearFilter;
  tex.generateMipmaps=true;tex.anisotropy=4;tex.needsUpdate=true;
  return tex;
}
function inkStyleIndex(tile){
  return tile>=frontTileStart?Math.floor((tile-frontTileStart)/2):Math.floor(tile/2)%styles.length;
}
const inkColors=styles.map(style=>new THREE.Color(style.ink));
const modulo=(value,length)=>((value%length)+length)%length;
// Photographed legal-form abbreviations occupy one upright square. Keep the
// source transcription literal; only painting uses the equivalent Unicode form.
function verticalGlyphs(text){return [...text.replaceAll('（有）','㈲').replaceAll('（株）','㈱')];}
function recordIndex(entry){return modulo(Number.isInteger(entry.recordIndex)?entry.recordIndex:Number.isInteger(entry.inscription)?entry.inscription:0,toriiInscriptionRecords.length);}
export function toriiInkTile(entry,side,front){
  const record=recordIndex(entry),column=side===1?1:0;
  // The fork portals carry the paired dedication on approach. Inside
  // the tunnel both directions retain the original tall collective labels.
  if(front&&entry.initial&&!entry.portal)return record*2+column;
  if(front){const style=Number.isInteger(entry.inkStyle)?modulo(entry.inkStyle,styles.length):record%styles.length;return frontTileStart+style*2+column;}
  // A date is always taken from this same source record. Legacy independently
  // selected dateInscription values cannot create an invented donor/date pair.
  const tile=record*2+column,source=toriiInscriptionRecords[record];
  // Date-only source records stay date-only in all established usages. The
  // initial tunnel may use the synthetic collective label in the vacant cell.
  if(!column&&!source.donorLines.length&&!entry.initial)return -1;
  return toriiInkTiles[tile]?tile:-1;
}
export function toriiInkUvBounds(tile){
  if(!Number.isInteger(tile)||tile<0||tile>=toriiInkTiles.length)throw new RangeError('Unknown torii ink tile');
  const {width,height,columns,tileWidth,tileHeight}=toriiInkAtlas,column=tile%columns,row=Math.floor(tile/columns),inset=2;
  return {uMin:(column*tileWidth+inset)/width,uMax:((column+1)*tileWidth-inset)/width,
    vMin:1-((row+1)*tileHeight-inset)/height,vMax:1-(row*tileHeight+inset)/height};
}

// Pure layout keeps tategaki columns readable: the first column is on the
// right; characters proceed downwards. Glyph scale compensates the physical
// post patch rather than squeezing a long donor name into a fixed-width mark.
export function toriiInkTileLayout(tile){
  const front=tile>=frontTileStart,text=toriiInkTiles[tile];
  if(typeof text!=='string')throw new RangeError('Unknown torii ink tile');
  const styleIndex=inkStyleIndex(tile),style=styles[styleIndex],columns=text?text.split('\n'):[],maxLength=Math.max(1,...columns.map(line=>verticalGlyphs(line).length));
  const scaleY=front?1.17:.216;
  const fontSize=Math.min(112,104/Math.max(1,columns.length),224/(maxLength*scaleY*1.04))*style.size;
  const columnWidth=104/Math.max(1,columns.length),glyphs=[];
  columns.forEach((line,column)=>{
    const chars=verticalGlyphs(line),size=fontSize*(column? .84:1),advance=size*scaleY*1.04;
    const top=front?128-advance/2:12+(232-chars.length*advance)*style.align;
    chars.forEach((char,index)=>glyphs.push({char,x:64+(columns.length-1)*columnWidth/2-column*columnWidth+style.x,
      y:top+(index+.5)*advance,size,rotate:/[ー（）()]/u.test(char)}));
  });
  return {front,role:front?'dedication':tile%2?'date':'donor',styleIndex,style,scaleY,glyphs};
}

// Stable, subtle hand-painting differences on the actual post. The content
// remains a whole observed record; no donor is paired with an invented date.
export function toriiInkPlacement(entry,side,front,small){
  const e=entry.m?.elements,px=Math.round((e?.[12]??0)*10),pz=Math.round((e?.[14]??0)*10);
  let n=Math.imul(px^Math.imul(pz,31)^Math.imul(recordIndex(entry)+1,8191)^Math.imul((entry.inkStyle??0)+1,131)^side,1597334677);
  n=(n^(n>>>16))>>>0;
  const shortFront=front&&(!entry.initial||entry.portal);
  const size=.94+(n%13)*.01,shift=(((n>>>8)%9)-4)*(shortFront?.007:.014);
  const tunnel=small&&entry.initial;
  const nominalLow=shortFront?(tunnel?1.57:small?1.42:1.97):(small?.63:.86);
  const nominalHigh=shortFront?nominalLow+(tunnel?.23:small?.30:.40):tunnel?1.78:small?1.55:2.12;
  const center=(nominalLow+nominalHigh)/2+shift,half=(nominalHigh-nominalLow)*size/2;
  return {low:center-half,high:center+half,size};
}

function inkMaterial(){
  if(material)return material;
  const canvas=document.createElement('canvas');canvas.width=toriiInkAtlas.width;canvas.height=toriiInkAtlas.height;
  const ctx=canvas.getContext('2d');ctx.textAlign='center';ctx.textBaseline='middle';
  toriiInkTiles.forEach((text,tile)=>{
    if(!text)return;
    const layout=toriiInkTileLayout(tile),left=tile%toriiInkAtlas.columns*toriiInkAtlas.tileWidth,top=Math.floor(tile/toriiInkAtlas.columns)*toriiInkAtlas.tileHeight;
    ctx.fillStyle=layout.style.ink;ctx.globalAlpha=layout.style.alpha;
    for(const glyph of layout.glyphs){
      ctx.font=`${layout.style.weight} ${glyph.size}px ${layout.style.font}`;
      ctx.save();ctx.translate(left+glyph.x,top+glyph.y);ctx.scale(1,layout.scaleY);
      // Minute pen-to-pen variation in the inferred collective labels.
      // Dates, observed donor text and directional marks remain literal.
      if(layout.role==='donor'&&initialRecords.includes(Math.floor(tile/2))){
        const stroke=Math.sin(glyph.y*3.24+tile*7.1);
        ctx.rotate(.023*stroke);ctx.scale(1+.024*stroke,1-.035*stroke);
      }
      if(glyph.rotate)ctx.rotate(Math.PI/2);
      ctx.fillText(glyph.char,0,0);ctx.restore();
    }
  });
  const options={alphaTest:.35,roughness:1,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1};
  const {width:w,height:h}=canvas;
  const pixels=ctx.getImageData?.(0,0,w,h)?.data;
  if(pixels?.length===4*w*h&&THREE.RGFormat){
    const alphaMap=inkCoverage(pixels,w,h);
    material=new THREE.MeshStandardMaterial({...options,alphaMap,vertexColors:true});
  }else{
    const map=new THREE.CanvasTexture(canvas);map.colorSpace=THREE.SRGBColorSpace;map.anisotropy=4;
    material=new THREE.MeshStandardMaterial({...options,map});
  }
  return material;
}

// Curved ink conforms to the tapered post; no floating rectangular labels.
export function buildToriiInscriptions(root,entries,{halfSpan,bottomRadius,topRadius,bottomY,topY,small=false,frontOnly=false}){
  const geometries=[];
  function patch(entry,side,front,tile){
    if(tile<0)return;
    const {low,high,size}=toriiInkPlacement(entry,side,front,small);
    // A thicker post should not stretch the same painted character sideways.
    const span=front&&(!entry.initial||entry.portal)?1.8:small&&entry.initial?1.424:1.05;
    const angle=span*size/Math.max(1,entry.thickness??1);
    // A six-segment curved patch's chord must remain outside the post, too:
    // moving just its vertices 2mm out lets thicker posts occlude the ink.
    const radius=y=>((bottomRadius+(topRadius-bottomRadius)*(y-bottomY)/(topY-bottomY))*(entry.thickness??1))/Math.cos(angle/12)+.001;
    // Turn the complete inscription pair together: swapping faces alone
    // would reverse the right-to-left dedication and the donor/date sides.
    const azimuth=(front?Math.PI:0)+(entry.reverseInk?Math.PI:0);
    const post=entry.reverseInk?-side:side;
    const geo=new THREE.CylinderGeometry(radius(high),radius(low),high-low,6,1,true,azimuth-angle/2,angle);
    const uv=geo.attributes.uv,bounds=toriiInkUvBounds(tile);
    for(let i=0;i<uv.count;i++)uv.setXY(i,bounds.uMin+uv.getX(i)*(bounds.uMax-bounds.uMin),bounds.vMin+uv.getY(i)*(bounds.vMax-bounds.vMin));
    if(inkMaterial().vertexColors){
      const color=inkColors[inkStyleIndex(tile)];
      const tint=new THREE.BufferAttribute(new Uint16Array(uv.count*3),3,true);
      for(let i=0;i<uv.count;i++)tint.setXYZ(i,color.r,color.g,color.b);
      geo.setAttribute('color',tint);
    }
    geo.translate(post*halfSpan,(low+high)/2,0);geo.applyMatrix4(entry.m);geometries.push(geo);
  }
  for(const entry of entries)for(const side of [-1,1]){
    patch(entry,side,true,toriiInkTile(entry,side,true));
    if(!frontOnly)patch(entry,side,false,toriiInkTile(entry,side,false));
  }
  if(!geometries.length)return;
  const merged=mergeGeometries(geometries);geometries.forEach(g=>g.dispose());
  const chunks=spatialMeshes(merged,inkMaterial(),80);chunks.name='Torii dedication ink';root.add(chunks);merged.dispose();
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
