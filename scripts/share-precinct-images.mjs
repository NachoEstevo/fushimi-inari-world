import {readFile,writeFile,mkdir} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {gzipSync} from 'node:zlib';
const root=new URL('../fushimi_inari/',import.meta.url), images=new Map();let oldBytes=0,newBytes=0,imageCount=0;
for(const id of ['romon','gehaiden','naihaiden','honden']){
 const file=new URL(`integrated-world/${id}.glb`,root),original=await readFile(file),length=original.readUInt32LE(12),json=JSON.parse(original.subarray(20,20+length)),bin=original.subarray(28+length);
 const imageViews=new Set();
 for(const image of json.images??[]){
  if(image.bufferView===undefined)throw Error('Expected embedded image');
  const view=json.bufferViews[image.bufferView],data=bin.subarray(view.byteOffset??0,(view.byteOffset??0)+view.byteLength);
  if(image.mimeType!=='image/png')throw Error('Expected lossless PNG');
  const hash=createHash('sha256').update(data).digest('hex');images.set(hash,data);imageViews.add(image.bufferView);imageCount++;
  delete image.bufferView;image.uri=`../assets/textures/precinct-shared/${hash}.png`;
 }
 const chunks=[];let offset=0;
 for(let i=0;i<json.bufferViews.length;i++){
  const view=json.bufferViews[i],data=imageViews.has(i)?Buffer.alloc(4):bin.subarray(view.byteOffset??0,(view.byteOffset??0)+view.byteLength);
  view.byteOffset=offset;view.byteLength=data.length;chunks.push(data);offset+=data.length;
  const padding=(4-offset%4)%4;if(padding){chunks.push(Buffer.alloc(padding));offset+=padding;}
 }
 json.buffers[0].byteLength=offset;
 const encoded=Buffer.from(JSON.stringify(json)),padded=Buffer.concat([encoded,Buffer.alloc((4-encoded.length%4)%4,32)]),body=Buffer.concat(chunks);
 const header=Buffer.alloc(20);header.writeUInt32LE(0x46546c67);header.writeUInt32LE(2,4);header.writeUInt32LE(28+padded.length+body.length,8);header.writeUInt32LE(padded.length,12);header.writeUInt32LE(0x4e4f534a,16);
 const binaryHeader=Buffer.alloc(8);binaryHeader.writeUInt32LE(body.length);binaryHeader.writeUInt32LE(0x004e4942,4);
 const compressed=gzipSync(Buffer.concat([header,padded,binaryHeader,body]),{level:9});oldBytes+=gzipSync(original,{level:9}).length;newBytes+=compressed.length;
 await writeFile(new URL(`integrated-world/${id}.glb.gz`,root),compressed);
}
await mkdir(new URL('assets/textures/precinct-shared/',root),{recursive:true});
for(const [hash,data] of images)await writeFile(new URL(`assets/textures/precinct-shared/${hash}.png`,root),data);
const sharedBytes=[...images.values()].reduce((sum,data)=>sum+data.length,0);
console.log(JSON.stringify({imageCount,uniqueImages:images.size,originalGzipBytes:oldBytes,sharedGzipBytes:newBytes,sharedPNGBytes:sharedBytes,totalBytes:newBytes+sharedBytes,savedBytes:oldBytes-newBytes-sharedBytes},null,2));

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
