// Small original menu illustrations, with silhouettes and colors from the held props.
const paths={
 'fox-senbei':`<path fill="#efb255" d="M5 5q8 1 15 8q4-1 8 0q7-7 15-8l-2 19Q39 36 24 43Q9 36 7 24Z"/>
 <path fill="#c77833" d="m9 11 8 6-7 4m29-10-8 6 7 4M14 33l6 1-2 2M34 33l-6 1 2 2"/>
 <path fill="none" d="M12 26q2 4 7 3m17-3q-2 4-7 3M15 22l4 1m14-1-4 1"/><path fill="#693f26" d="M21 33h6l-3 3z"/>`,
 coffee:`<rect x="13" y="6" width="22" height="36" rx="4" fill="#643d2f"/><path fill="#cd9457" d="M14 11h20v22H14z"/>
 <path fill="#382221" d="M24 16c-4 0-9 8-3 12s12-8 7-11z"/><path stroke="#eac68b" d="M21 28c0-9 7-4 6-12" fill="none"/>
 <path stroke="#f8dfb4" d="M16 8h16M16 40h16"/>`
};

function swirl(color,shade){
 return `<path fill="#eebd74" d="m14 24 6 19h8l6-19Z"/><path stroke="#b26a2b" d="m19 31 9 7m1-7-9 7"/>
 <path fill="${color}" d="M14 26C8 26 9 20 14 18q-3-4 4-7c4-1 6-3 7-8q8 7 6 11 7 1 4 6 6 6-3 7Z"/>
 <path stroke="${shade}" stroke-width="2.4" fill="none" d="m15 19 15-5m-10 9q10-1 14-4"/>
 <rect x="12" y="26" width="24" height="4" rx="2" fill="#f9d08a"/>`;
}
function eggRoll(green){
 const plate='<ellipse cx="24" cy="27" rx="21" ry="12" fill="#adbdcc"/>';
 const roll='<path d="M1 11 0 6 6 0 17 1 17 8 11 14Z" fill="#cd7529"/><rect y="5" width="12" height="9" rx="3" fill="#ffdb84"/>'+
  '<path d="M4 8h4q3 2 0 3H4q-3 0-2-3" fill="none" stroke="#de9832"/>'+
  (green?'<path d="m6 3 4 1m-3-3-2 2m7-1 3 2" stroke="#557b34" stroke-width="2"/>':'');
 return plate+[0,1,2].map(i=>'<g transform="translate('+(4+12*i)+' '+(13+3*i)+')">'+roll+'</g>').join('');
}
function skewer(dango){
 const chunks=[0,1,2].map(i=>`<g transform="translate(0 ${i*9})">
 ${dango?'<circle cx="24" cy="10" r="6.4" fill="#efbe70"/>':'<path fill="#c66532" d="M16 6q2-3 13-2l3 7-3 5H17l-2-5Z"/>'}
 <path d="M21 7l5-1" stroke="#ffda92" stroke-width="2.4"/><path d="M19 11q3 2 10 0" stroke="#904621" fill="none"/></g>`).join('');
 return `<g transform="rotate(24,24,24)"><path d="M24 30v15" stroke="#bd854c" stroke-width="3"/>${chunks}</g>`;
}
function bottle(color,mark){
 return `<path fill="#f7edd7" d="M19 9h10v4c0 3 5 4 5 9v18q-1 3-10 3t-10-3V22c0-6 5-6 5-9Z"/>
 <path d="M14 21h20v16H14Z" fill="${color}"/><rect x="18" y="4" width="12" height="6" rx="1.5" fill="${color}"/>
 <path fill="#fef5db" stroke="none" d="${mark}"/><path d="M17 21v14" stroke="#fff5" stroke-width="2.5"/>`;
}
function teaBowl(glaze,leaf){
 return `<path d="M18 37v4h12v-4M7 19q1 20 17 20t17-20" fill="${glaze}"/><ellipse cx="24" cy="19" rx="17" ry="7" fill="#fff8dc"/><ellipse cx="24" cy="21" rx="14" ry="4.5" fill="${leaf}"/><path d="M17 13c-5-6 3-6 0-11m8 9c-5-6 3-6 0-10m7 12c-3-4 2-5 0-8" fill="none" stroke="#af9277"/>`;
}
function fan(ink){
 return '<path fill="'+ink+'" d="M2 20Q24-4 46 20L35 32Q24 24 13 32Z"/>'+
  '<path fill="none" stroke="#bf914b" stroke-width="1.6" d="M3 21 24 43 45 21M13 12 24 43 34 12M24 10V43"/>'+
  '<path stroke="#ffdfa5" d="M4 18Q24-1 44 18" fill="none"/>'+
  '<g fill="#ffe4d4"><circle cx="16" cy="19" r="2"/><circle cx="19" cy="17" r="2"/><circle cx="19" cy="21" r="2"/><circle cx="32" cy="16" r="3"/></g>';
}
const products={
 vermilion:['Cherry blossom and gold',fan('#d24527')],
 jade:['Deep green with pale petals',fan('#236d61')],
 indigo:['Moonlit cherry blossom',fan('#284277')],
 usucha:['Whisked to a light foam',teaBowl('#4d7862','#86aa45')],
 sencha:['Fresh and grassy',teaBowl('#ebf1e9','#b4b55f')],
 roast:['Roasted and mellow',teaBowl('#947058','#ae6926')],
 shoyu:['Soy broth, pork and egg',teaBowl('#c05443','#b36527')+'<ellipse cx="31" cy="19" rx="6" ry="4" fill="#fffad9"/><circle cx="32" cy="19" r="2" fill="#ffad24"/><path d="M13 19q4-6 7 0t6 0m-12 3q4-6 7 0t6 0" fill="none" stroke="#f7d08b"/>' ],
 tamago:['Rolled egg with dashi',eggRoll(false)],negi:['Rolled egg with green onion',eggRoll(true)],
 gyoza:['Three pan-fried dumplings','<ellipse cx="24" cy="27" rx="21" ry="12" fill="#bfd4d5"/><path d="M7 29Q5 12 18 15Q19 28 7 29ZM18 32Q16 15 29 18Q30 31 18 32ZM29 29Q27 12 40 15Q41 28 29 29Z" fill="#eaba73"/>'],
 tofu:['Light and creamy',swirl('#fff6e5','#daba8f')],matcha:['Rich green tea',swirl('#b3cc75','#658647')],
 'fox-senbei':['Crisp fox cracker',paths['fox-senbei']],dango:['Glazed rice dumplings',skewer(true)],
 'beef-skewer':['Hot off the grill',skewer(false)],coffee:['Canned coffee',paths.coffee],
 'green-tea':['Bottled tea',bottle('#5d944e','M20 33Q17 26 29 24Q30 33 20 33Z')],
 water:['Still water',bottle('#58a8ca','M24 23Q15 34 24 34Q33 34 24 23Z')],
 citrus:['Sparkling citrus',bottle('#e9a334','M19 28h10a5 5 0 0 1-10 0m7-2a2 2 0 1 1 4 0a2 2 0 1 1-4 0')],
 hojicha:['Roasted green tea',bottle('#8a4a22','M20 33Q17 26 29 24Q30 33 20 33Z')],
 sports:['Light and refreshing',bottle('#3f86c4','M26 22l-7 8h4l-2 6l8-9h-4Z')],
 'milk-tea':['Sweet black tea with milk',bottle('#b98458','M18 26h10v4q0 4-5 4t-5-4Zm10 1q4 0 3 3q-1 2-4 2')],
 'corn-soup':['Hot canned soup',`<path fill="#f0c23c" d="M15 9h18v31q-9 3-18 0Z"/><path fill="#fff3cf" d="M15 17h18v15H15Z"/><path fill="#e3a91f" d="M24 18q5 4 0 13q-5-9 0-13Z"/><path fill="#6d9440" d="M20 23q0 7 4 8q4-1 4-8q-3 2-4 6q-1-4-4-6Z"/><ellipse cx="24" cy="9" rx="9" ry="2.4" fill="#d9d6cc"/>`]
};

export function illustrateChoice(doc,button,item){
 const product=products[item.id];if(!product)return;
 const [detail,image]=product;
 const icon=doc.createElement('span');icon.className='counter-art';icon.setAttribute('aria-hidden','true');
 icon.innerHTML=`<svg viewBox="0 0 48 48" stroke="#623a22" stroke-width="1.45" stroke-linejoin="round" stroke-linecap="round">${image}</svg>`;
 const name=doc.createElement('span'),desc=doc.createElement('small');
 name.textContent=item.name;desc.textContent=detail;name.append(desc);
 button.className='product';button.textContent='';button.append(icon,name);
 button.setAttribute('aria-label',item.name);
}

/* SPDX-License-Identifier: CPAL-1.0
The contents of this file are subject to the Common Public Attribution License Version 1.0 (the
"License"); you may not use this file except in compliance with the License. You may obtain a copy
of the License at https://github.com/NachoEstevo/fushimi-inari-world/blob/main/LICENSE. The License
is based on the Mozilla Public License Version 1.1 but Sections 14 and 15 have been added to cover
use of software over a computer network and provide for limited attribution for the Original
Developer. In addition, Exhibit A has been modified to be consistent with Exhibit B.
Software distributed under the License is distributed on an "AS IS" basis, WITHOUT WARRANTY OF ANY
KIND, either express or implied. See the License for the specific language governing rights and
limitations under the License.
The Original Code is the Fushimi Inari software. The Initial Developer of the Original Code is
Ignacio Estevo. All portions of the code written by Ignacio Estevo are Copyright (c) 2026 Ignacio
Estevo. All Rights Reserved.
*/
