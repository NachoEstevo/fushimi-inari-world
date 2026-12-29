// Original commemorative illustrations, not reproductions of official goshuin.
// Static SVG strokes need no image download, canvas upload or animated filter.
const motifs=[
 `<path d="M47 96V67q0-15 15-15h36q15 0 15 15v29H47Zm4-21h58M80 54v22M56 86h9m30 0h9M58 97l-9 13m52-13 10 13M46 112h68M54 103h52"/><path d="M66 47h28M73 42h14M38 71V55m0 5h5m77 11V55m0 5h-5"/>`,
 `<path d="M36 56q44 10 88 0m-84 4 3 7h74l3-7M43 73h74M51 68l-5 43m63-43 5 43M79 68v10M44 111h15m42 0h15M61 77h38m-32 0-2 29m28-29 2 29M70 84h20m-17 4-1 16m16-16 1 16M62 113l36-7m-35 12 35-6"/>`,
 `<path d="M34 111q19-8 34-3t27-2 30 3M40 99l12-20 11 20m-18-8h13M104 101l12-25 11 25m-18-11h13M54 106V91m62 15V91M76 110V61q-20 1-20 18 15 2 20-9m0 9q21-17 29-2-4 18-27 18M76 66q-9-22 5-27 15 14-2 27M70 119l20-8m-24 13 32-8"/>`,
 `<path d="M32 95q18-16 32-9t28-5 36 8M35 106h91M43 103V88h5v15m6 0V81h6v22m6 0V92h5v11m6 0V74h6v29m5 0V87h4v16m6 0V79h6v24m6 0V91h7v12M35 114q44-10 90-1M47 119q30-6 65-1"/><circle cx="105" cy="57" r="10"/><path d="m33 78 19-16 19 15 14-9 21 12"/>`,
 `<path d="m31 110 30-43 15 16 19-35 34 62H31Zm21-13 10-16 9 11m11-14 13-17 10 20M43 116h72M53 122h54M78 109V94m-9 4h20M91 92l-2 17m-17-17-2 17M64 93q15 4 32 0"/><path d="m101 42 5-5m5 13 8-2m-26-9v-7"/>`
];
const labels=['DEPARTURE','THE GATES','FOREST','KYOTO','SUMMIT'];
export function journeySeal(index){
 if(!Number.isInteger(index)||index<0||index>=motifs.length)throw new RangeError('Unknown journal seal');
 const round=index===4;
 const border=round?'<path d="M80 12c36 0 66 30 66 67s-29 68-66 68S13 117 13 80 43 12 80 12Z"/><circle cx="80" cy="80" r="60"/>':'<path d="m17 15 126 2 2 126-128 2-2-122m8 3 115-2 1 113-114 2Z"/>';
 const wear=Array.from({length:13},(_,i)=>{const x=25+(i*31)%109,y=24+(i*47)%111;return `<path d="m${x} ${y} 2 -1" opacity=".28"/>`;}).join('');
 return `<svg viewBox="0 0 160 160" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">${border}<g stroke-width="2.4">${motifs[index]}</g>${wear}<text x="80" y="36" text-anchor="middle" fill="currentColor" stroke="none" style="font:9px Georgia,serif;letter-spacing:2px">INARIYAMA</text><text x="80" y="135" text-anchor="middle" fill="currentColor" stroke="none" style="font:8px Georgia,serif;letter-spacing:1.6px">${labels[index]}</text></svg>`;
}

// Inari from the approach. Opaque layers of ink leave the paper showing
// through the valley. The two impressions share one small inline drawing.
export function journeyLandscape(raining=false){
 const ink=raining?'#253e3b':'#203f36',near=raining?'#466365':'#466755';
 function cedar(x,y,h,tone){
  return `<path fill="${tone}" transform="translate(${x} ${y}) scale(${h/100})" d="M-1 0v-10l-22 1 10-9-8 1 12-13-8 3 10-15-8 3 9-16-6 3 8-17-4 2 6-14-3 1 5-20 5 21-3-2 7 15-6-3 9 16-6-1 9 14-8-2 10 15-8-3 12 12-9-1 11 10-22-2V0Z"/>`;
 }
 const grove=(x,y,n,h,tone)=>Array.from({length:n},(_,i)=>cedar(x+i*11,y+Math.sin(i)*4,h*(.65+.36*Math.cos(i*23+x)),tone)).join('');
 return `<svg viewBox="0 0 400 184" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
  <path fill="${raining?'#d2d7cd':'#f4e6c6'}" d="M0 0h400v184H0z"/>
  ${raining?`<path fill="#a2b5b5" d="M0 0h400v24l-33 6-21-2-38 8-43-6-13 3-52-9-84 7-33-6-28 6-55-4Z"/>
    <path fill="#889fa3" d="M0 0h280l-21 6-39-2-53 13-36-3-37 6-58-7-36 3Z"/>
    <path fill="#edf1df" d="M189 45h46l15-2 33 1 30-6h45l-48 5 12 2-44 3Z"/>`:
    `<circle cx="254" cy="54" r="36" fill="#dc6945"/>
    <path fill="#fff6db" d="M60 38h58l11-4 64 4h-29l26 3H82Zm146 6h49l-13 3h68l-11 3h-81l15-3h-39Z"/>`}
  <path fill="${raining?'#94afaf':'#b0bbb0'}" d="M0 50l53-11 20 8 40 5 21 10 25-9 15 5 18-9 12 7 18 4 16 7 42-18 20 6 23-9 44 13 33-3v86H0z"/>
  <path fill="#e5dfc6" d="M86 70h116l-33 4h-47Zm135 1h118l-4 3-129 3Z"/>
  <path fill="${raining?'#738f8a':'#839d86'}" d="m0 65 74-3 41 15 19-4 32 14 58-7 29-8 38-3 37-20 30 7 42-14v104H0z"/>
  <path fill="#f9ecd3" d="M165 99q86-9 126-7l-38 7 22 2-50 8z"/>
  <path fill="${near}" d="M0 54q68 3 134 44l42 10 48 7 56-23 120-19v111H0Z"/>
  ${grove(-10,105,14,45,near)}${grove(270,115,14,63,near)}
  <path fill="${ink}" d="M0 100q94 17 189 43l70-13 92-35 49 3v86H0Z"/>
  ${grove(-5,147,14,78,ink)}${grove(252,150,16,94,ink)}${cedar(25,148,164,ink)}${cedar(72,139,122,ink)}${cedar(362,150,159,ink)}
  <path fill="#cfbf99" d="m173 131 57 2 49 51H115Z"/>
  <path stroke="#64594b" stroke-width="2" d="M165 140h73m-79 6h86m-94 6h102m-111 8h120m-130 10h140m-151 11h156"/>
  ${[.38,.53,.76,1.14].map(k=>`<g transform="translate(201 ${130+19*k*k}) scale(${k})">
   <path fill="#8e281e" d="M-50 -80h10v82h-15zm90 0h10l5 82H40Z"/>
   <path fill="#cd4225" d="M-51 -80h7l-4 82h-8zm91 0h6l4 82h-8ZM-57 -65H58v6H-57ZM-5 -80H5v16H-5Z"/>
   <path fill="#ec6735" d="M-68 -90q64 10 136 0l-4 8q-63 6-128 0ZM-56 -65H58v2H-56Z"/>
   <path fill="#702a20" d="M-64 -82q62 6 128 0l-4 5H-60Z"/>
   <path fill="#24352f" d="M-71 -95q71 10 142 0l-2 6q-70 10-138 0ZM-56 -10h11V2h-12Zm97 0h11l1 12H41ZM-4 -76h8v13h-8Z"/>
  </g>`).join('')}
  <path fill="#18332d" d="M0 115l32 13v-6l22 8 8-3 41 19 32 9-18 17 17-5-25 17H0Zm400 8-38 17-8-6-44 12-5 6-34 12 24 7-13 3 13 10h105Z"/>
  ${raining?`<path stroke="#e1efe7" opacity=".56" d="${Array.from({length:83},(_,i)=>'M'+(i*177%403)+' '+(i*83%179)+'l-3 12').join(' ')}"/>`:'<path d="m150 27 6 2 6-4m13 5 5 2 4-3m-57 5 4 2 5-3" stroke="#304038" fill="none"/>'}
 </svg>`;
}

const marks={
 story:'M12 6Q7 3 2 5v15q5-2 10 1 5-3 10-1V5q-5-2-10 1v15',
 photos:'M3 7h4l2-3h6l2 3h4v13H3ZM16 13a4 4 0 1 1-8 0 4 4 0 1 1 8 0',
 sketches:'m4 16 12-12 4 4L8 20l-5 1Zm9-9 4 4M12 21h9',
 seals:'M3 17h18v3H3ZM5 17v-5h5L9 6a3 3 0 1 1 6 0l-1 6h5v5',
 ending:'M2 5h20v14H2Zm0 0 10 9L22 5',
 train:'M5 14V6q0-3 3-3h8q3 0 3 3v8q0 3-3 3H8q-3 0-3-3ZM5 10h14M12 3v7m-4 4h1m6 0h1M8 17l-3 4m11-4 3 4M7 20h10',
 gates:'M2 4Q12 6 22 4M4 7h16M3 11h18M7 7 6 21m11-14 1 14m-6-14v4',
 sprout:'M12 22V8c0-3 2-5 6-6 0 4-2 6-6 6Zm0 6Q4 14 3 7q7 0 9 7Zm0 4q8 0 9-7-7 0-9 7Z',
 city:'M2 19h20M4 19v-8h4v8m3 0V6h4v13m2 0v-6h3v6M2 7l3-3 3 3m10-2h3',
 mountain:'m2 19 6-10 4 5 4-10 6 15Zm12-10 2 2 2-2',
 pond:'M3 13q5-2 9 0t9 0M5 17q4-2 7 0t7 0M4 9l3-6 3 6H4m3 0v3m6-4 4-4 5 6'
};
export function journalMark(name){
 return `<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round"><path d="${marks[name]}"/></svg>`;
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
