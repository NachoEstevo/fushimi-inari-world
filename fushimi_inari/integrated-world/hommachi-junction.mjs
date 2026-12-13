// Urasando and the three asphalt ribbons meet on OSM node 717498947.
// Match both observed centreline gradients across their overlap. A transverse
// grade here closes a 13 cm gap on the north edge of the Keihan approach.
const roads=['way/79699849','way/79699850','way/57832384','way/1057050892'];
const walks=['way/1057050893','way/1057050894','way/1057050895'];

export function hommachiJunction(paths,ground){
 const corner=roads.map(id=>{
  const p=paths.find(p=>p.id===id);
  return p?.points[p.nodeIds?.indexOf(717498947)];
 });
 if(!corner.every(q=>q&&Math.hypot(q[0]+157.252,q[2]+85.95)<.01))return null;
 return ground(corner[0][0],corner[0][2])+.14;
}

export function cornerSegment(s){
 return Math.abs(s.a[0]+157.252)<10&&Math.abs(s.a[2]+85.95)<10&&
  !s.stair&&(roads.includes(s.id)||walks.includes(s.id));
}

export function cornerGrade(x,z,original,level){
 const a=x+157.252,b=z+85.95;
 const plane=level+a*.0248-b*.0171;
 const t=Math.max(0,Math.min(1,(Math.max(Math.abs(a),Math.abs(b))-4.63)/3.38));
 return plane+(original-plane)*t;
}
