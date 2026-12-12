// © OpenStreetMap contributors. Ordered N → S in the viewer's local X/Z.
// Use the two crossing nodes as common anchors for the ground and rails.
// Preserve the short ground-mask envelope and its shader's segment budget.
export const railTraces=[
 {id:'way/30430501',points:[[-311.750,-128.329],[-312.406,-97.137],[-312.826,-63.775]]},
 {id:'way/335685468',points:[[-314.815,-130.322],[-315.234,-108.581],[-315.909,-80.996],[-316.028,-63.931]]}
];
const curve=[
 [[-311.996,-44.606],[-310.007,-26.260],[-307.435,-9.585],[-303.795,9.228],[-298.777,28.253]],
 [[-315.234,-43.993],[-310.646,-6.980],[-306.002,14.371],[-302.080,29.299]]
];

export function railEdgeX(nodes){
 return z=>{
  let n=1;
  while(n<nodes.length-1&&nodes[n][1]<z)n++;
  const [a,b]=nodes[n-1],[c,d]=nodes[n];
  return a+(z-b)*(c-a)/(d-b);
 };
}

export const southCurveX=railTraces.map(({points},i)=>railEdgeX([points.at(-1),...curve[i]]));

export function keihanTracks({track}){
 return railTraces.map(({id,points},i)=>{
  const u=-i*track.trackSpacing,start=track.local(u,25);
  const nodes=[start,...points,...curve[i]],xAt=railEdgeX(nodes);
  return {id,u,start,nodes,xAt,crossingZ:[points[0][1],points.at(-1)[1]]};
 });
}
