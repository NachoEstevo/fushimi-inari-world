// Crown centres inferred from GSI aerial photographs, not surveyed trunks.
// The 2008, 2013, 2020 and 2022 orthophotos show overlapping crowns behind
// the Denbō-ike courts. The 2020 approach photo also shows low lateral boughs.
// https://maps.gsi.go.jp/#18/34.96734/135.77634/&ls=seamlessphoto&disp=1
// https://hayabusa8823.hatenablog.com/entry/2020/12/31/160039
// Prioritize the trunks behind the two altars rather than the office
// farther east. This keeps the filtered light low in both approach views.
const crowns=[[322,-32,.39],[326,-26,.43],[338,-25,.4]];

export function locateDenboikeGrove(buckets,features,pathDistance){
  const found=[];
  if(!features.buildings.some(b=>b.id==='way/626342297'))return found;
  for(const [x,z,height] of crowns){
    let nearest=null,best=5.8;
    for(let cx=Math.floor((x-best)/80);cx<=Math.floor((x+5.8)/80);cx++){
      const trees=buckets.get(cx+',-1');
      if(!trees)continue;
      for(const tree of trees){
        if(!tree.broad||tree.denboike||Math.abs(tree.z-z)>best)continue;
        const d=Math.hypot(tree.x-x,tree.z-z);
        if(d>=best||(pathDistance(tree.x,tree.z)?.distance??0)<3.6)continue;
        nearest=tree;best=d;
      }
    }
    if(nearest){
      nearest.denboike={height,x,z};
      found.push([nearest.x,nearest.z]);
    }
  }
  return found;
}
