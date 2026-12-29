import {REVISION,StaticDrawUsage} from 'three';

// r180/r186's default NodeBuffer_<global id> defeats shader sharing across otherwise
// identical static cells. Reserve a local name BEFORE WGSL registers bindings;
// never rewrite shader text or change a node's data, ordering or descriptors.
export function installStaticInstanceBufferNames(backend,{objects,revision=REVISION}={}){
 const enabled=['180','186'].includes(String(revision))&&backend?.isWebGPUBackend===true&&typeof backend.createNodeBuilder==='function'&&objects instanceof WeakSet;
 const original=backend?.createNodeBuilder,owned=backend&&Object.hasOwn(backend,'createNodeBuilder'),seen=new WeakSet();let disposed=false,builders=0,renamed=0;
 function create(...args){
  const builder=original.apply(this,args);
  if(!disposed&&builder&&typeof builder.getUniformFromNode==='function'&&!seen.has(builder)){
   seen.add(builder);builders++;const getUniform=builder.getUniformFromNode,names=new WeakMap(),reserved=new Map();let ordinal=0;
   const occupied=(name,node,stage)=>{
    if(reserved.has(name)&&reserved.get(name)!==node)return true;
    for(const key of [stage,builder.shaderStage])for(const property of [name,`${name}.value`]){
     const declaration=builder.declarations?.[key]?.[property];if(declaration&&declaration.node!==node)return true;
    }
    return false;
   };
   builder.getUniformFromNode=function(...uniformArgs){
    const [node,type,stage,name]=uniformArgs,object=builder.object,attribute=object?.instanceMatrix;
    if(typeof name==='string'&&name)reserved.set(name,node);
    if(!disposed&&(name==null||name==='')&&objects.has(object)&&object.isInstancedMesh&&attribute?.usage===StaticDrawUsage&&
     type==='buffer'&&node?.isBufferNode&&node.bufferType==='mat4'&&node.value===attribute.array){
     let selected=names.get(node);
     if(!selected||occupied(selected,node,stage)){
      do{selected=`fushimiStaticInstanceMatrices${ordinal++}`;}while(occupied(selected,node,stage));
      names.set(node,selected);reserved.set(selected,node);renamed++;
     }
     uniformArgs[3]=selected;
    }
    return getUniform.apply(this,uniformArgs);
   };
  }
  return builder;
 }
 if(enabled)backend.createNodeBuilder=create;
 return {enabled,get stats(){return {enabled,builders,renamed};},dispose(){if(disposed)return;disposed=true;if(enabled&&backend.createNodeBuilder===create){if(owned)backend.createNodeBuilder=original;else delete backend.createNodeBuilder;}}};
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
