// Builders tag the glazing they own; architectural-glass.mjs finds the tag and
// gives every pane the same response. The name also keeps glazing out of
// surface-grain passes, which skip materials named as glass or glazing.
//   facade: opaque pane in front of an unmodelled room.
//   clear:  transparent pane with real geometry behind it.
export function markGlazing(material,kind='facade',name=''){
 material.userData.architecturalGlass=kind;
 if(name&&!material.name)material.name=name;
 return material;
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
