// Release the processed central district without shipping the source survey or
// requiring a third-party map service at runtime. See docs/kyoto-expansion.md.
import {execFileSync} from 'node:child_process';
import {mkdirSync,readFileSync,writeFileSync} from 'node:fs';
import {fileURLToPath,pathToFileURL} from 'node:url';
import {dressAvenues} from './kyoto-avenues.mjs';
import {footprint,northBuilding} from './kyoto-plateau.mjs';
import {centralGrid,westGrid,gojoGrid,higashiyamaGrid,sanjoGrid,okazakiGrid,nijoGrid,gyoenGrid,
 sectorAt,sectorFile} from '../fushimi_inari/integrated-world/kyoto-sector-stream.mjs';

export function partition(records,grid=centralGrid){
 const cells={};
 for(let k=0;k<grid.cols*grid.rows;k++){
  const name=sectorFile(k,grid);
  if(name)cells[name]=[];
 }
 for(const v of records){
  const plot=footprint(v.p);
  if(plot.area<3)continue;
  const key=sectorAt(plot.x,plot.z,grid);
  if(key===-1)continue;
  cells[sectorFile(key,grid)].push(northBuilding({...v,...plot}));
 }
 return cells;
}

const districts={
 central:[centralGrid,'Shichijō, Kyoto Station and the Kamo','kyoto_central.py'],
 west:[westGrid,'Tō-ji, Umekōji and western Kyoto Station','kyoto_west.py'],
 gojo:[gojoGrid,'Gojō, Shijō and the Kamo'],
 higashiyama:[higashiyamaGrid,'Higashiyama and Kiyomizu'],
 sanjo:[sanjoGrid,'Sanjō and the riverside'],
 okazaki:[okazakiGrid,'Okazaki and the Lake Biwa Canal'],
 nijo:[nijoGrid,'Nijō and Ōmiya'],
 gyoen:[gyoenGrid,'Kyoto Gyoen and the Kamo Delta']
};
function release(args){
 const chosen=Object.keys(districts).filter(key=>args.includes('--'+key));
 if(chosen.length>1)throw Error('Choose a single district');
 const key=chosen[0]??'central';
 const [grid,title,file,...flags]=districts[key];
 if(!file)flags.push(key);
 const python=fileURLToPath(new URL(file??'kyoto_district.py',import.meta.url));
 const source=execFileSync('python3',[python,...flags,...args.filter(a=>a!=='--check'&&a!=='--'+key)],{encoding:'utf8',maxBuffer:96*1024*1024});
 const rows=source.trim().split('\n').map(JSON.parse);
 const survey=rows.shift(),info=rows.pop();
 const cells=partition(rows,grid),buildings=Object.values(cells).flat();
 const out=new URL('../fushimi_inari/geography/kyoto/',import.meta.url);
 function save(name,data){
  const url=new URL(name+'.json',out),payload=JSON.stringify(data)+'\n';
  if(args.includes('--check')){
   if(readFileSync(url,'utf8')!==payload)throw Error('Unexpected changes in '+name);
  }else writeFileSync(url,payload);
 }
 if(!args.includes('--check'))mkdirSync(new URL(grid.prefix,out),{recursive:true});
 for(const [name,data]of Object.entries(cells))save(name,data);
 if(key==='central'){
  // Street-facing skyline for the station glass. Keep the opposite block
  // even when the most distant building sectors have not streamed in.
  survey.skyline=buildings.filter(({x,z,h})=>Math.abs(x+1217)<275&&z< -2245&&z> -2400&&h>4)
   .sort((a,b)=>a.z-b.z).map(({p,h})=>{
    const xs=p.map(v=>v[0]);
    return [Math.min(...xs),Math.max(...xs),h];
   });
  survey.avenues=dressAvenues(survey,buildings);
 }
 save(grid.prefix+'survey',survey);
 const counts={...info.counts,cells:Object.keys(cells).length,buildings:buildings.length,roofs:buildings.filter(b=>b.r).length};
 save(grid.prefix+'source',{
  title:title+' · Kyoto City, Project PLATEAU FY2025, CityGML v5',
  attribution:'© Kyoto City, MLIT Project PLATEAU FY2025. Reprojected and simplified for this viewer.',
  policy:'https://www.mlit.go.jp/plateau/site-policy/',plateauLicense:'https://creativecommons.org/licenses/by/4.0/',
  ...info,counts,heights:'LOD2 roof above median GroundSurface, otherwise LOD1 solid vertical extent. All metres.',
  processing:'node scripts/kyoto-central.mjs'+(key==='central'?'':' --'+key)
 });
 console.log(counts);
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href)release(process.argv.slice(2));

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
