import {merchantDisplay} from './keihan-merchant-display.mjs';

// The grass in the DEM should not rise into the storefront threshold.
// Stop at the OUTER curb. Its road, gutter and paving remain independent.
export function urasandoApron(s,surfaces){
 if(typeof surfaces.sample!=='function')return null;
 const width=s.width,tea=s.kind==='sando-chaya',count=Math.ceil(width/1.42),step=width/count;
 const d=merchantDisplay([0,0],[0,1],0),rows=[];
 for(let i=0;i<=count;i++){
  const u=i*step;
  let lo=0,hi=0,road;
  for(;hi<=4.8;hi+=.2){
   road=surfaces.sample(...s.at(u,hi));
   if(road)break;
   lo=hi;
  }
  if(!road||hi<.2){rows.push(null);continue;}
  for(let j=0;j<9;j++){
   const v=(lo+hi)*.5;
   if(surfaces.sample(...s.at(u,v)))hi=v;else lo=v;
  }
  const point=(v,y)=>{const [x,z]=s.at(u,v);return [x,y,z];};
  // The stone curb extends 13cm from the ribbon and path admission 8cm.
  // Only the short tea-shop ramp joins on top of this narrow curb lip.
  const reach=hi+(tea?.012:-.064),atRoad=surfaces.height(...s.at(u,hi))+(tea?.03:.017);
  const threshold=Math.max(s.floor-(tea?0:.054),surfaces.height(...s.at(u,.01))+.033);
  rows.push({inner:point(0,threshold),outer:point(reach,atRoad),reach});
 }
 for(let j=0;j<count;j++){
  const a=rows[j],b=rows[j+1];if(!a||!b)continue;
  d.quad(b.outer,a.outer,a.inner,b.inner,'#b5b5ae','paving',1,.77);
  const foot=p=>[p[0],p[1]-.39,p[2]];
  d.quad(foot(b.outer),foot(a.outer),a.outer,b.outer,'#777772');
  if(j===0)d.quad(foot(a.outer),foot(a.inner),a.inner,a.outer,'#777772');
  if(j===count-1)d.quad(foot(b.inner),foot(b.outer),b.outer,b.inner,'#777772');
 }
 function teaRamp(u,v){
  if(!tea||u<=.16||u>=width-.16||v<0||v>4.9)return null;
  const i=Math.floor(u/step),a=rows[i],b=rows[i+1];if(!a||!b)return null;
  const t=u/step-i;
  if(v>a.reach*(1-t)+b.reach*t)return null;
  // The diagonal in the quad runs from a.inner to b.outer. Interpolate the
  // same two planes with no raycast or per-step triangle search.
  if(v<=t*b.reach)return a.inner[1]+(b.inner[1]-a.inner[1])*t+(b.outer[1]-b.inner[1])*v/b.reach;
  return a.inner[1]+(b.outer[1]-a.inner[1])*t+(a.outer[1]-a.inner[1])*(v-t*b.reach)/a.reach;
 }
 return {geometry:d.finish(),teaRamp};
}
