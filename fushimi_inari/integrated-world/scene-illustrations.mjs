// Compact landscape studies for the style picker. Use the same vista
// and silhouette in each swatch so differences in light are easy to read.
const palettes={
  natural:['#83b9c8','#fff3ca','#fff7c5','#829b88','#587763','#324e40','#244436','#e55023'],
  sakura:['#da97ae','#ffe6ac','#fff7d3','#b27d8c','#92536b','#653d58','#4d3244','#fa633a'],
  'soft-light':['#b5babe','#fff0d2','#fff8dc','#abb5ac','#8c9c89','#647565','#464f41','#c96d4e'],
  aozora:['#208add','#aff2ff','#fffacb','#6bb8ba','#357994','#17486e','#122f51','#ff572c']
};

export function atmosphereTile(value){
  const [sky,horizon,sun,far,mid,near,cedar,lacquer]=palettes[value];
  const fill='view-'+value;
  const pink=value==='sakura',ink=value==='aozora';
  const tree=(x,y,h,tint)=>`<path fill="${tint}" transform="translate(${x} ${y}) scale(${h/32})" d="M0-32-2-23-1-24-5-17-3-18-7-10-4-12-8-4-4-5-8 0H7L4-6 7-5 4-12 6-11 3-18 5-17 2-23 3-22Z"/>`;
  return `<svg viewBox="0 0 120 72" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
    <defs><linearGradient id="${fill}" x2="0" y2="1">
      <stop stop-color="${sky}"/><stop offset=".88" stop-color="${horizon}"/>
    </linearGradient></defs>
    <path fill="url(#${fill})" d="M0 0h120v72H0z"/>
    <circle fill="${sun}" cx="85" cy="${pink?35:21}" r="${pink?13:8}"/>
    <g fill="#fffefa" opacity="${ink?1:.48}">
      <path d="M-5 18Q8 13 14 15Q14 8 23 11Q25 1 35 5Q39 7 40 12Q47 8 51 14L69 17 35 18 29 17Z"/>
      <path d="M56 30Q61 27 76 28Q84 24 91 26Q97 21 103 24Q104 17 110 18Q113 13 120 12V29ZM0 24H29L14 26Z"/>
    </g>
    <path fill="${far}" d="M0 29 15 28 33 32 46 37 56 33 61 33 72 28 89 36 99 36 120 26V72H0Z"/>
    <path fill="${mid}" d="M0 27Q14 32 24 32L52 45 58 45 64 49 71 45 80 46 101 38 120 29V72H0Z"/>
    <path fill="${horizon}" opacity=".53" d="M0 41 47 43 33 45 82 49 55 51H0ZM72 43H120L84 47Z"/>
    <path fill="${near}" d="M0 36Q21 43 33 49L65 56 98 49 120 35V72H0Z"/>
    ${tree(22,61,40,near)}${tree(9,64,67,cedar)}${tree(96,66,29,near)}${tree(108,67,46,cedar)}${tree(118,70,64,cedar)}
    <path fill="${cedar}" d="M0 44Q17 52 23 59L50 63 77 61 82 58 93 57 120 48V72H0Z"/>
    <path fill="${horizon}" d="M52 58L69 58 81 72H37Z"/>
    <path stroke="${mid}" stroke-width="1.5" d="M50 61H72M47 64H75M42 68H78"/>
    <g fill="${lacquer}" stroke="${ink?'#322c37':'none'}" stroke-width="1.2">
      <path d="M42 31H47L45 64H39ZM72 31H77L80 64H74Z"/>
      <path d="M31 24Q59 30 88 24L86 30Q60 34 33 30ZM35 38H84V42H35ZM57 31H62V39H57Z"/>
    </g>
    <path fill="#35282a" d="M28 21Q57 27 91 21L89 25Q58 30 30 25ZM39 57H46L45 64H38ZM73 57H80L81 64H74Z"/>
    ${pink?'<path fill="#ffc6c4" d="M0 0H57Q52 10 41 7Q37 15 27 13Q23 22 11 20Q10 26 0 31Z"/><path fill="#fff1ce" d="m24 33 5-2-3 6-4 1Zm71-14 4-4 1 6-5 2ZM50 12l6-2-3 5-4-1Z"/>':''}
  </svg>`;
}

const paths={
  clear:'<circle cx="9" cy="9" r="3.5"/><path d="M9 1v2m0 12v2M1 9h2m12 0h2M3.3 3.3l1.4 1.4m8.6 0 1.4-1.4M3.3 14.7l1.4-1.4M12 19h9m-7-4h8"/>',
  drizzle:'<path d="M5 14a4 4 0 0 1 0-8 6.2 6.2 0 0 1 11.7 1A3.6 3.6 0 1 1 18 14ZM8 17l-1.5 3m6-3-2 5m6-5-1.5 3"/>',
  day:'<circle cx="12" cy="12" r="4.3"/><path d="M12 2v3m0 14v3M2 12h3m14 0h3M5 5l2 2m10 10 2 2M5 19l2-2M17 7l2-2"/>',
  gold:'<path d="M2 16h20M5 20h14M7 16a5 5 0 1 1 10 0M12 4v3m7 2 2-2M3 7l2 2"/>',
  night:'<path d="M19 16a8.6 8.6 0 0 1-10-13 9.4 9.4 0 1 0 10 13ZM17 4v6m-3-3h6"/>',
  spring:'<path d="M12 21v-7M3 8q10 0 9 9Q3 17 3 8Zm18-5q0 11-9 10Q11 3 21 3Z"/>',
  autumn:'<path d="m12 3 2.2 5 3.6-1-1 4 5-1-4 5 1 3-7-2-7 2 1-3-4-5 5 1-1-4 3.6 1L12 3Zm0 10v8"/>',
  balanced:'<path d="m3 9 9-5 9 5-9 5-9-5Zm0 5 9 5 9-5"/>',
  high:'<path d="m3 7 9-5 9 5-9 5-9-5Zm0 5 9 5 9-5M3 17l9 5 9-5"/>',
  scene:'<circle cx="16.5" cy="7.5" r="2.5"/><path d="m2 19 7-12 5 9 3-4 5 7Z"/>',
  travel:'<rect x="5" y="3" width="14" height="15" rx="3"/><path d="M5 11h14M9 18l-3 3m9-3 3 3M9 14.5h.2m5.6 0h.2M9 6h6"/>',
  routes:'<path d="M7 4h9a4 4 0 0 1 0 8H8a4 4 0 0 0 0 8h9"/><circle cx="4" cy="4" r="2.4"/><circle cx="20" cy="20" r="2.4"/>',
  controls:'<path d="M3 7h4m4 0h10M3 17h10m4 0h4"/><circle cx="9" cy="7" r="2.5"/><circle cx="15" cy="17" r="2.5"/>',
  back:'<path d="M4 12h16m-7-7 7 7-7 7"/>',previous:'<path d="m15 6-6 6 6 6"/>',next:'<path d="m9 6 6 6-6 6"/>',close:'<path d="m6 6 12 12M6 18 18 6"/>',
  torii:'<path d="M2 4q10 3 20 0M4 7h16M4 12h16M7 7 6 21M17 7l1 14M12 7v5"/>'
};
export const sceneGlyph=id=>`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${paths[id]}</svg>`;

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
