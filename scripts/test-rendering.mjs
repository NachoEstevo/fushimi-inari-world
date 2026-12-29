import {readdirSync} from 'node:fs';
import {spawnSync} from 'node:child_process';

// Historical WebGL shader hooks are still checked on their matching runtime.
// The shipped WebGPU viewer and geometry contracts run on its pinned Three.
const legacyOnly=new Set(['water-appearance.test.mjs','shinike-reflections.test.mjs']);
const files=['fushimi_inari/integrated-world','fushimi_inari/geography'].flatMap(dir=>
 readdirSync(dir).filter(name=>name.endsWith('.test.mjs')).sort().map(name=>`${dir}/${name}`));
const runs=[
 ['WebGPU viewer · three@0.187.0',['--loader','./scripts/webgpu-test-loader.mjs','--test',...files.filter(file=>!legacyOnly.has(file.split('/').at(-1)))]],
 ['Historical WebGL compatibility',['--test',...files.filter(file=>legacyOnly.has(file.split('/').at(-1)))]],
 ['Geographic data and static release packaging',['--test','scripts/kyoto-plateau.test.mjs','scripts/kyoto-central.test.mjs','scripts/build-static.test.mjs']]
];
for(const [label,args]of runs){
 console.log(label);
 const result=spawnSync(process.execPath,args,{stdio:'inherit'});
 if(result.error)throw result.error;
 if(result.status!==0)process.exit(result.status??1);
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
