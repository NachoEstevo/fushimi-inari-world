import {precinctPanels} from './precinct-timber-panels.mjs';

// The hillside, border stones and leaf litter share one opaque batch. Keep
// them separate from the walk owner so a leaf can never become a floor.
const granite=[0x8c8b75,0x6c705b,0x928672,0x70675c,0x787b6a];
const evergreen=[0x455e35,0x566d3d,0x374f36,0x3e5f41,0x5c7136];
const wave=t=>.5+.5*Math.sin(t);

function gravel(face,lane,side){
  const {point,run,count,height,half,base,south}=lane;
  const outer=t=>half+.17+.06*wave(t*6.5+side);
  const bed=(u,t)=>{
    const [x,z]=point(side*u,t);
    const f=(u-half)/(outer(t)-half);
    const soil=base(x,z),y=Math.min(height(t)-.009,soil+.085);
    return [x,y+(soil-.022-y)*f,z];
  };
  for(let i=0;i<count*2;i++){
    const a=run*i/2,b=run*(i+1)/2;
    const inner=t=>bed(half,t),edge=t=>bed(outer(t),t);
    face([inner(a),inner(b),edge(b),edge(a)],i%3?0x6d6757:0x777364,south?.71:.89);
    // Dark crease where wet earth meets the stone edge.
    const seam=t=>{
      const [x,z]=point(side*(half+.001),t);
      return [x,height(t)-.007,z];
    };
    face([seam(a),seam(b),inner(b),inner(a)],0x494034);
    for(let j=0;j<2;j++){
      const seed=2*i+j,t=a+(b-a)*(.225+j*.46),u=half+.045+.075*wave(seed*4.2+side);
      const r=.017+.029*wave(seed*6.84),p=(du,dv)=>bed(u+r*du,t+r*dv);
      const tip=p(.2,-.21);tip[1]+=r*.67;
      const ring=[p(-1,.2),p(-.2,.93),p(.94,-.2),p(.1,-1)];
      for(let k=0;k<4;k++)face([ring[k],ring[(k+1)%4],tip],granite[seed%5]);
    }
    if((i+side)%3!==0)continue;
    const t=(a+b)/2,u=half-.058-.09*wave(3.4*i);
    const leaf=(dx,dz,h)=>{
      const [x,z]=point(side*(u+dx),t+dz);
      return [x,height(t+dz)+h,z];
    };
    const start=leaf(-.042,-.036,.005),tip=leaf(.049,.041,.010),mid=leaf(.005,.003,.018);
    for(const s of [-1,1]){
      const wing=leaf(.021*s,-.018*s,.004);
      face([start,wing,mid],i%2?0x966738:0x835134);
      face([mid,wing,tip],i%2?0xb88d4b:0xa4683b);
    }
  }
}

function fronds(face,x,y,z,seed){
  for(let i=0;i<9;i++){
    const a=seed+i*2.4,c=Math.cos(a),s=Math.sin(a);
    const r=.14+.19*wave(a),h=.11+.25*wave(a*1.8);
    const p=(t,w,lift)=>[x+c*r*t+s*w,y+h*lift,z+s*r*t-c*w];
    const base=p(0,0,-.17),mid=p(.47,0,1),tip=p(1,0,.6);
    for(const side of [-1,1]){
      const wing=p(.51,side*.031,.84);
      face([base,wing,mid],evergreen[i%5],.59);
      face([mid,wing,tip],evergreen[(i+2)%5],side===1?1.24:.85);
    }
  }
}

// Low foliage between the existing cedar trunks, set behind the plinths.
// The root section sinks into the surveyed slope. Staggered ridges keep the
// upper outline broken rather than hiding the forest behind a solid wall.
function understory(face,x,y,z,size,seed){
  const ring=(i,h,r)=>{
    const a=i*Math.PI/4+seed;
    const radius=r*size*(.76+.19*Math.sin(a*3+seed));
    return [x+Math.sin(a)*radius,y+size*h,z+Math.cos(a)*radius];
  };
  const crown=i=>ring(i,.77+.29*wave(i*1.95+seed),.58);
  const foot=i=>ring(i,-.28,1);
  for(let i=0;i<8;i++){
    const j=(i+1)%8,shade=evergreen[(i+seed)%5];
    face([foot(i),foot(j),crown(j),crown(i)],shade,.59);
    face([crown(i),crown(j),[x,y+1.07*size,z]],shade,.86);
    const p=crown(i);
    for(let k=0;k<3;k++){
      const angle=i*.78+k*2.15,l=.24*size;
      const point=(t,w,h)=>[p[0]+l*(t*Math.cos(angle)+w*Math.sin(angle)),
        p[1]+l*h,p[2]+l*(t*Math.sin(angle)-w*Math.cos(angle))];
      face([point(-.5,0,-.82),point(.22,-.31,.56),point(1,0,.82),point(.41,.35,.46)],shade,1+.31*wave(i+k));
    }
  }
}

export function buildDenboikeVerges(root,lanes,materials){
  const panels=precinctPanels();
  for(const lane of lanes){
    const {base,site,south,point,half,depth}=lane;
    for(const side of [-1,1]){
      gravel(panels.face,lane,side);
      for(const [i,t] of [.36,.7,.97].entries()){
        const [x,z]=point(side*(half+.39+.24*wave(i+side)),depth*t);
        fronds(panels.face,x,base(x,z),z,i*3+side);
      }
    }
    for(let i=0;i<10;i++){
      const offset=i%5-2,row=Math.floor(i/5);
      const [x,z]=site.world(offset*1.48+row*.76,-(south?6.1:4)-1.46*row-.42*wave(i));
      understory(panels.face,x,base(x,z),z,.97+.92*row+.61*wave(i*5),i);
    }
  }
  panels.finish(root,materials,'Denboike · gravel margins and understory');
  root.children.at(-1).castShadow=false;
}
