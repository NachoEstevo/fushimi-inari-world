// Journal illustrations are fetched only when an earned sketch is opened.
// Keep the original observational titles available to assistive technology.
const artwork=(id,title,description,file)=>`<svg viewBox="0 0 640 400" role="img" aria-labelledby="zen-ink-${id}-title zen-ink-${id}-desc" xmlns="http://www.w3.org/2000/svg"><title id="zen-ink-${id}-title">${title}</title><desc id="zen-ink-${id}-desc">An authored ink drawing: ${description}</desc><image href="${new URL('../assets/illustrations/sketches/'+file+'.webp',import.meta.url).href}" x="0" y="0" width="640" height="400" preserveAspectRatio="xMidYMid meet"/></svg>`;
export const ZEN_SKETCH_ART=Object.freeze({
 'sketch-canal':artwork('canal','Two banks, one ribbon','a narrow Kyoto canal, weathered stone retaining walls, modest railings, tiled eaves and pale reflections, observed in ink and translucent watercolor.','canal'),
 'sketch-gates':artwork('gates','The space between','curved vermilion torii, black bases and a stone passage receding through forest light, with broken ink lines and warm watercolor washes.','gates'),
 'sketch-city':artwork('city','A city in layers','Kyoto rooftops fading into layers of hills from a wooded mountain lookout, with a weathered foreground railing and open luminous sky.','city')
});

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
