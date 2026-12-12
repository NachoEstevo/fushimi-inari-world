// Local metres in the preserved GLB. Counts and dimensions describe the
// adapted podium, not a measured OSM step_count.
export const entryFlights=[
  {count:11,width:9.2,start:6.5,end:3.4,bottom:0,rise:2.1},
  {count:4,width:3.6,start:-5,end:-3.4,bottom:1.6,rise:.5}
];
export function entryHeight(x,z,base){
  for(const f of entryFlights){
    const t=(z-f.start)/(f.end-f.start);
    if(Math.abs(x)<=f.width/2&&t>=0&&t<=1)return f.bottom+f.rise*t;
  }
  if(Math.abs(x)<=1.85&&z>=-3.4&&z<=3.4)return 2.1;
  return base;
}
