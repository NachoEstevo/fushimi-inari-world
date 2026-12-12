// Local +Z is the public face. The first two sets of measurements share
// their original sill and post origins with the animated stamp interaction.
export function receptionCounters(levels){
 return [
  {left:0,right:11.6,back:0,z:11.69,eave:4.48,sill:1.2575,rise:0,
   bays:[.4,1.4,3.1,5.89,8.56,11.21],signs:[null,'books','lots','catalogue','corridor']},
  {left:11.6,right:29.32,back:0,z:7.84,eave:3.69,sill:1.2575,rise:levels.rise,upper:true,
   bays:[12,14.39,17.3,20.2,23.09,25.98,28.94],signs:[null,'prayers','corridor','paperCatalogue','catalogue','goshuin']}
 ];
}
export const westCounter={left:-4.4,right:4.4,back:-2.4,z:2.4,eave:3.55,sill:1.108,rise:0,legacy:true,
 bays:[-4.09,-2.04,0,2.04,4.09],signs:[null,'charms',null,null]};
