import {shade} from './sculpture.mjs';

const tau=2*Math.PI;
export function blossom({oval},bone,x,y,z,r){
 for(let i=0;i<5;i++){
  const t=tau*i/5;
  oval(bone,i%2?'#ffc4be':'#fff3d6',[x+r*.68*Math.sin(t),y+r*.68*Math.cos(t),z],[r*.47,r*.47,r*.31],5,4);
 }
 oval(bone,'#d58f41',[x,y,z+r*.25],[r*.36,r*.36,r*.29],7,4);
}

export function drawHair(pen,{male,robe,joint}){
 const {finish,grid,oval,stroke}=pen;
 finish('Hair',male?'#472f32':robe?'#342736':'#663938');
 // The lower edge tracks the hairline at the forehead, temples and nape.
 const bob=!male&&!robe;
 joint('Locks','Head',[0,bob?2.445:2.547,robe?-.12:0]);
 if(!male){
  joint('Pin','Head',[0,2.38,.012]);
  joint('Fringe','Head',[0,2.544,.19]);
 }
 const tiers=[
  [2.06,bob?.163:.113,.169,.94],[2.257,.219,.229,.85],[2.378,.237,.252,.85],[2.48,.243,.251,.93],
  [2.57,.211,.228,1],[2.642,.125,.153,.91],[2.671,.018,.018,.84],[2.673,.001,.001,.84]
 ];
 grid(tiers.length,32,(i,j,t)=>{
  const [h,w,d,shade]=tiers[i],forward=Math.cos(t),fringe=Math.min(1,Math.max(0,(forward-.12)/.58));
  const end=bob?.098:-.114;
  const y=h+(i===0?-.03-end+(.476+end)*fringe:i===1?-.035+(.337*fringe):i===2?.135*fringe:i===3?.048*fringe:0);
  const light=shade*(.89+.07*Math.cos(11*t+.3*i));
  const bone=bob&&i<2?['Head','Locks',(1-fringe)*(i?.36:1)]:'Head';
  return [[w*Math.sin(t),y,d*forward-.033],[light,.93*light,.90*light],bone];
 });
 // Front locks arc over the crown and taper to pointed tips. A lighter
 // streak and a darker edge along each section break up the large masses.
 const lock=(path,light=1,bone='Head')=>{
  const sheen=(x,y)=>shade('#ffffff',light*(.64+.51*Math.exp(-(((y-2.536)/.068)**2))+.11*Math.sin(x*21)));
  const [x,y,z]=path[0];
  stroke(bone,sheen,[[x*.79,y-.023,z-.036,.001,.001],...path],.046,.03,8);
 };
 for(const s of [-1,1]){
  const orient=points=>points.map(([x,...p])=>[s*x,...p]);
  const part=male?-.055:robe?.012:.062;
  lock(orient([[s*part,2.599,.056,.068,.063],[s*part+.025,2.59,.158,.073,.073],[.096+s*part*.48,2.545,.205,.074,.066],
   [.152,2.475,.176,.068,.057],[.181,2.408,.139,.042,.031],[.194,2.338,.09,.003,.003]]));
  const low=male?2.226:bob?2.108:2.25;
  lock(orient([[.09,2.582,.06,.062,.072],[.181,2.512,.093,.067,.087],[.201,2.408,.084,.046,.076],[.216,2.329,.048,.035,.057],[.209,low,.026,.002,.002]]),.88,bob?'Locks':'Head');
  if(bob){
   lock(orient([[.163,2.52,-.092,.063,.072],[.211,2.364,-.077,.052,.098],[.221,2.159,-.086,.045,.105],[.198,2.036,-.086,.044,.107],[.163,1.971,-.042,.006,.012]]),.92,'Locks');
   lock(orient([[.21,2.366,-.044,.05,.057],[.212,2.152,.014,.049,.06],[.198,2.05,.067,.045,.05],[.135,1.992,.123,.004,.003]]),1,'Locks');
  }
 }
 if(male){
  lock([[-.124,2.565,.092,.075,.052],[-.026,2.578,.193,.08,.071],[.04,2.524,.233,.064,.053],[.101,2.466,.224,.04,.04],[.141,2.416,.163,.001,.001]],1,'Locks');
  lock([[-.081,2.608,.095,.076,.062],[-.034,2.541,.232,.057,.034],[-.011,2.471,.237,.039,.035],[.02,2.411,.218,.001,.001]],.92,'Locks');
  lock([[-.069,2.583,.139,.068,.081],[-.099,2.522,.203,.047,.048],[-.123,2.474,.202,.034,.028],[-.146,2.39,.162,.001,.001]],.86,'Locks');
 }else if(bob){
  for(let i=0;i<4;i++){
   const x=.059-.047*i;
   lock([[x+.024,2.58,.13,.059,.047],[x,2.512,.224,.058,.036],[x-.026,2.457,.234-Math.abs(x)*.23,.037,.033],[x-.045,2.427+.012*Math.cos(i*3.8),.218-Math.abs(x-.045)*.39,.016,.012]],1-i*.045,'Fringe');
  }
 }else{
  oval('Locks',shade('#ffffff',.76),[0,2.545,-.225],[.175,.158,.15],15,8);
  lock([[.106,2.547,.162,.071,.05],[.017,2.527,.22,.076,.04],[-.076,2.497,.232,.05,.032],[-.178,2.463,.151,.03,.024],[-.193,2.416,.098,.001,.001]],1,'Fringe');
 }
 finish('Skin');
 if(robe){
  blossom(pen,'Pin',-.214,2.468,.137,.055);blossom(pen,'Pin',-.241,2.52,.073,.035);
  for(const x of [-.252,-.229])stroke('Pin','#edbe60',[[x,2.449,.126],[x,2.363,.117]],.005,.005,5);
 }else if(bob){
  stroke('Pin','#ebb857',[[.14,2.442,.219],[.168,2.43,.2],[.198,2.415,.166],[.219,2.392,.144]],.009,.009,6);
 }
 joint('Frames','Face',[0,2.324,0]);
 const frames='#543538';
 for(const s of [-1,1]){
  stroke('Frames',frames,Array.from({length:19},(_,i)=>{
   const t=tau*i/18;return [(.098+.079*Math.cos(t))*s,2.326+.065*Math.sin(t),.243-.02*Math.cos(t)];
  }),.006,.006,5);
  stroke('Frames',frames,[[s*.17,2.343,.225],[s*.216,2.342,.168],[s*.222,2.339,.127],[s*.223,2.32,-.029]],.006,.006,4,[0,1,0]);
 }
 stroke('Frames',frames,[[-.022,2.337,.262],[0,2.344,.269],[.022,2.337,.262]],.006,.006,5);
}
