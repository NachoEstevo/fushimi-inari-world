import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {WALKING_MUSIC} from './walking-music.mjs';

function opusDuration(bytes){
 const head=bytes.indexOf('OpusHead');assert.ok(head>=0);assert.equal(bytes[head+9],2,'retain the authored stereo image');
 const preSkip=bytes.readUInt16LE(head+10);let offset=0,last=0n;
 while(offset<bytes.length){
  assert.equal(bytes.toString('ascii',offset,offset+4),'OggS');const segments=bytes[offset+26];let payload=0;
  for(let i=0;i<segments;i++)payload+=bytes[offset+27+i];
  const granule=bytes.readBigUInt64LE(offset+6);if(granule!==0xffffffffffffffffn)last=granule;
  offset+=27+segments+payload;
 }
 assert.equal(offset,bytes.length);return (Number(last)-preSkip)/48000;
}

test('licensed walking recordings match their provenance hashes and stay within a four-megabyte release budget',()=>{
 const folder=new URL('../assets/audio/walking-score/',import.meta.url),manifest=JSON.parse(readFileSync(new URL('manifest.json',folder),'utf8'));
 assert.equal(manifest.assets.length,3);let total=0;
 for(const asset of manifest.assets){
  assert.equal(asset.license,'CC0 1.0');assert.equal(asset.license_url,'https://creativecommons.org/publicdomain/zero/1.0/');
  assert.ok(['opengameart.org','freesound.org'].includes(new URL(asset.source).hostname));assert.match(asset.original_sha256,/^[a-f0-9]{64}$/);
  const bytes=readFileSync(new URL(asset.file,folder));total+=bytes.length;assert.equal(bytes.length,asset.bytes);assert.equal(createHash('sha256').update(bytes).digest('hex'),asset.sha256);
  const duration=opusDuration(bytes);assert.ok(Math.abs(duration-asset.duration_seconds)<.12);
  if(asset.id==='tottori-bamboo')assert.ok(Math.abs(duration-38)<.05,'use the prepared seamless excerpt, not a complete unbounded field recording');
  else assert.ok(duration>120&&duration<250,'retain complete tranquil pieces rather than short repetitive loops');
 }
 assert.ok(total<4_000_000);for(const track of WALKING_MUSIC)assert.ok(manifest.assets.some(asset=>track.url.endsWith(asset.file)));
});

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
