// Bake elevation angles, without photos or a runtime request. Use the same
// z11 text-tile cache as build_kyoto_basin.py. The latter faces west only.
// Source: GSI Japan, https://maps.gsi.go.jp/development/demtile.html
import {mkdir,readFile,writeFile} from 'node:fs/promises';
import {join} from 'node:path';
import assert from 'node:assert/strict';

const cache=process.argv[2];
if(!cache||cache.startsWith('--'))throw Error('Supply a DEM cache directory, optionally followed by --fetch.');
const R=6378137,rad=Math.PI/180;
const lat=34.96714*rad+140/R,lon=135.77267*rad-167/(Math.cos(34.96714*rad)*R);
const scale=2*Math.PI*R*Math.cos(lat)/(2048*256);
const originX=(lon/Math.PI+1)*1024*256;
const originZ=(1-Math.asinh(Math.tan(lat))/Math.PI)*1024*256;
const tiles=new Map();
await mkdir(cache,{recursive:true});
for(let x=1794;x<=1797;x++)for(let z=810;z<=813;z++){
 const file=join(cache,'11-'+x+'-'+z+'.txt');
 let data;
 try{data=await readFile(file,'utf8');}catch(e){
  if(e.code!=='ENOENT'||!process.argv.includes('--fetch'))throw e;
  const source=await fetch('https://cyberjapandata.gsi.go.jp/xyz/dem/11/'+x+'/'+z+'.txt');
  if(!source.ok)throw Error('GSI returned '+source.status+' for '+file);
  data=await source.text();
  await writeFile(file,data);
 }
 const grid=Float32Array.from(data.trim().split(/[,\s]+/),Number);
 assert.equal(grid.length,65536,file);
 tiles.set(2048*z+x,grid);
}

// The equirectangular dome starts facing west, through south, east, north.
// The horizon is at row 512, and one encoded step is a quarter pixel.
function ridge(start,end){
 const bytes=Buffer.alloc(1024);
 for(let i=0;i<bytes.length;i++){
  const a=i*Math.PI*2/bytes.length,dx=-Math.cos(a)/scale,dz=Math.sin(a)/scale;
  let peak=0;
  for(let d=start;d<end;d+=48){
   const x=Math.floor(originX+dx*d),z=Math.floor(originZ+dz*d);
   const tile=tiles.get((z>>8)*2048+(x>>8));
   const h=tile[(z&255)*256+(x&255)];
   if(Number.isFinite(h))peak=Math.max(peak,(h-37)/d-d/(2*R));
  }
  const value=Math.round(Math.atan(peak)*4096/Math.PI);
  assert.ok(value<256);
  bytes[i]=value;
 }
 console.log(start,end,'metres, highest angle',Math.max(...bytes)*180/4096);
 return bytes.toString('base64').match(/.{1,100}/g).map(s=>" '"+s+"'").join('+\n');
}

const result=[
 '// Derived from GSI Japan elevation tiles. 国土地理院 標高タイルを加工して作成。',
 '// Run fushimi_inari/scripts/build-kyoto-skyline.mjs to update both ridgelines.',
 'export const farCrest=\n'+ridge(10350,21600)+';',
 'export const nearCrest=\n'+ridge(3800,10350)+';',''
];
await writeFile(new URL('../integrated-world/kyoto-skyline-data.mjs',import.meta.url),result.join('\n'));
