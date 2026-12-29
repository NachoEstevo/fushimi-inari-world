// Two small paper souvenirs. Shown in the dialog, outside the 3D scene.
const ridge=`
 <circle cx="272" cy="58" r="33" fill="#dc6442"/>
 <path fill="#faf0d6" d="M218 55h70v3h-70zm43 7h69v2h-69zM6 70h89v2H6zm30-4h86v2H36z"/>
 <path fill="#a6b3a0" d="M0 98 29 81 50 90 92 61 116 70 131 64 170 83 206 55 221 58 246 40 304 71 339 52 360 64V194H0Z"/>
 <path fill="#7f9e8d" d="M0 107Q23 87 52 92T113 86Q152 63 202 89L236 66 252 72 275 63 322 94 360 82V194H0Z"/>
 <path fill="#426e63" d="M0 99Q51 132 97 108T203 107Q233 104 282 97T360 77V194H0Z"/>
 <path fill="#f7e9c9" opacity=".7" d="m43 95 128-4-57 5 75 2zm145-14 61-2-17 3 49 1z"/>
 <path fill="#224f4a" d="M0 140Q91 121 149 144T279 135L360 107V200H0Z"/>`;

const grove=`<g fill="#224f4a">${[[5,145,2],[31,139,1.28],[58,144,.9],[75,134,1.2],[98,140,1],[127,152,.9],[223,156,1],[252,146,1.24],[273,144,.84],[316,135,1],[334,131,1.43],[349,155,2.5]].map(([x,y,s])=>
 `<path transform="translate(${x} ${y}) scale(${s})" d="M0-42 6-23 3-24 8-13 5-14 10-3 1-4 1 0H-1V-4L-10-3-5-15-8-14-3-24-6-23Z"/>`).join('')}</g>`;

const gate=`<g transform="translate(143 49)">
 <path fill="#762e22" d="M-63 19h15l-7 116h-16zm112 0h15l7 116H55z"/>
 <path fill="#ce4724" d="M-64 18h12l-7 117h-13zm110 0h12l7 117H53zM-78 13H78v11H-78zM-70 38H70v8H-70z"/>
 <path fill="#1e302e" d="M-70 110h15l-1 24h-16zm121 0h15l2 24H53zM-93-3Q0 11 93-3l-5 9Q0 20-88 6Z"/>
 <path fill="#d9542d" d="M-87 6Q0 19 87 6l-7 10Q0 27-80 16Z"/>
 <path fill="#62472d" stroke="#d8a561" stroke-width="2" d="M-9 22H9V48H-9Z"/>
 <path fill="#efad70" d="M-77 24H77v2H-77zM-73 37H73v2H-73z"/>
 </g>`;

const route='M34 155Q64 158 91 137C112 120 138 137 159 110S200 114 231 83Q282 87 303 50';
const stops=[[34,155,38,176,'Keihan'],[91,137,87,121,'Rōmon'],[159,110,161,132,'Okusha'],[231,83,236,107,'Yotsutsuji'],[303,50,299,34,'Ichinomine']];
const trail=`<path fill="none" d="${route}" stroke="#f7e8c9" stroke-width="6"/>
 <path fill="none" d="${route}" stroke="#a83a29" stroke-width="2.8" stroke-dasharray="5 3"/>
 <g fill="#b43e23" stroke="#fbebc9" stroke-width="2">${stops.map(([x,y])=>`<circle cx="${x}" cy="${y}" r="5"/>`).join('')}</g>
 <g class="zen-route-names" stroke-width="3" stroke="#f5e9cc" fill="#172f2d" paint-order="stroke" text-anchor="middle">
 ${stops.map(([,,x,y,name])=>`<text x="${x}" y="${y}">${name}</text>`).join('')}</g>`;

const label=`<g fill="#29453b" font-family="serif"><text x="15" y="25" font-size="15" letter-spacing="3">稲荷山</text>
 <text x="15" y="39" font-size="9" letter-spacing="1.75">INARIYAMA</text></g>`;
export const paperArt=`
 <svg class="zen-paper-route" viewBox="0 0 360 200" role="img" aria-label="Walking route from Keihan to Ichinomine via Rōmon, Okusha and Yotsutsuji">
 <g opacity=".87">${ridge}${grove}</g>${label}${trail}</svg>
 <svg class="zen-paper-torii" viewBox="0 0 360 200" role="img" aria-label="A vermilion torii among cedars on Inariyama">
 ${ridge}${grove}
 <path fill="#b59f75" d="M0 183 149 159 360 171V200H0Z"/>
 <path fill="#e9d3a4" d="m145 151 13 3-32 8 47 13-94 25H12l127-25-30-11Z"/>
 ${gate}${label}</svg>
 <svg class="zen-map-cover" viewBox="0 0 180 200" aria-hidden="true" preserveAspectRatio="xMidYMid slice">
 <path fill="#eee0bc" d="M0 0H180V200H0Z"/>
 <g transform="translate(-91 14)">${ridge}${grove}</g>
 <g transform="translate(5 67) scale(.58)">${gate}</g>
 <g text-anchor="middle" fill="#29453b">
 <text x="90" y="38" font-size="24" font-family="serif" letter-spacing="6">稲荷山</text>
 <text x="90" y="55" font-size="11" font-weight="600" letter-spacing="2">TRAIL MAP</text></g></svg>
 <span class="zen-paper-seal" data-paper-seal><b lang="ja">一歩</b>INARIYAMA</span>`;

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
