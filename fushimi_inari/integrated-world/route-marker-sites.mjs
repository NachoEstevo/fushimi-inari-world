// Small setbacks from the sampled route markers at six fixed locations.
// Apply after thinning, so moving one stone shoe cannot move the next lamp.
// Last column is the gravel or court finish above the ground sampler.
const sites=[
  [164.369,7.665,163.947,7.789,.16],       // Myōbu torii footing
  [188.518,20.623,189.090,20.991,0],       // Senbon south guardian
  [250.209,72.341,249.764,72.855,.14],     // Okusha approach paving
  [265.004,-17.906,265.187,-18.306,0],     // Standing stone lantern
  [1203.751,-177.464,1204.191,-177.464,0], // Mitsurugi crossing
  [949.565,-213.122,949.628,-212.686,0]    // Cedar trunk
];

export function seatRouteMarkers(positions,ground){
  for(const [x,z,u,v,lift] of sites){
    const marker=positions.find(([a,,b])=>Math.abs(a-x)<.002&&Math.abs(b-z)<.002);
    if(!marker)continue;
    const y=ground(u,v);
    if(!Number.isFinite(y)||Math.abs(y+lift-marker[1])>.45)continue;
    marker[0]=u;marker[1]=y+lift;marker[2]=v;
  }
}
