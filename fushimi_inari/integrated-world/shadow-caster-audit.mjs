// Capture the objects actually submitted by one synchronous shadow render.
// The original callbacks remain in place and are restored even on failure.
export function captureShadowCasters({scene,shadowCamera,render,label=object=>object.name||object.type}){
 const originals=[],records=[];
 const triangleCount=(geometry,group)=>{
  const available=geometry.index?.count??geometry.attributes.position?.count??0;
  const range=geometry.drawRange??{start:0,count:Infinity},start=Math.max(0,range.start,group?.start??0);
  const end=Math.min(available,range.start+range.count,group?group.start+group.count:Infinity);
  return Math.max(0,Math.floor((end-start)/3));
 };
 try{
  scene.traverse(object=>{
   if(!object.isMesh)return;
   const original=object.onBeforeRender;originals.push([object,original]);
   object.onBeforeRender=function(...args){
    if(args[2]===shadowCamera){
     const geometry=args[3],material=args[4],group=args[5],instances=object.isInstancedMesh?object.count:1;
     records.push({id:object.uuid,name:object.name||object.type,label:label(object),material:material?.name||material?.type||'',triangles:triangleCount(geometry,group)*instances,instances});
    }
    return original.apply(this,args);
   };
  });
  const result=render();
  if(result&&typeof result.then==='function')throw new TypeError('Shadow caster capture requires a synchronous render');
 }finally{for(const [object,callback] of originals)object.onBeforeRender=callback;}
 const totalTriangles=records.reduce((sum,record)=>sum+record.triangles,0);
 return {draws:records.length,top:records.sort((a,b)=>b.triangles-a.triangles).slice(0,25),totalTriangles,totalDraws:records.length};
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
