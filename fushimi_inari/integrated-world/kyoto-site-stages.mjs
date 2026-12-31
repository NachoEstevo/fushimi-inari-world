// A batch owns its instance attributes separately from the shared
// geometry. Both must be released when a streamed district unloads.
export function releaseGeometry(group){
 group.removeFromParent();
 group.traverse(o=>{
  if(o.isInstancedMesh)o.dispose();
  o.geometry?.dispose();
 });
 group.clear();
}

// Site geometry is local to the visit. Keep its reduced and full meshes
// until the district unloads, with separate thresholds on the way out.
// Upload one section per frame, nearest first, even during fast travel.
export function siteStages(root,sections,build,setLight,release){
 let remaining=sections.length;
 return {
  get remaining(){return remaining;},
  setLight,
  update(camera){
   if(!root.parent)return;
   const {x,z}=camera.position;
   let next,nearest=Infinity;
   remaining=0;
   for(const site of sections){
    const dx=Math.max(0,Math.abs(x-site.x)-site.w),dz=Math.max(0,Math.abs(z-site.z)-site.d);
    const dist=dx*dx+dz*dz;
    if(dist>(site.r+(site.active?.visible?9:0))**2){
     if(site.active)site.active.visible=false;
     continue;
    }
    const key=!site.lod||dist<(site.lod+(site.full?.visible?7:0))**2?'full':'far';
    if(site[key]){
     if(site.active&&site.active!==site[key])site.active.visible=false;
     site.active=site[key];site.active.visible=true;
    }else{
     remaining++;
     if(dist<nearest){nearest=dist;next={site,key};}
    }
   }
   if(next){
    const {site,key}=next;
    if(site.active)site.active.visible=false;
    site.active=site[key]=build(site,key==='full');
    remaining--;
   }
  },
  dispose(){
   if(!root.parent)return;
   remaining=0;
   release();
   releaseGeometry(root);
  }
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
