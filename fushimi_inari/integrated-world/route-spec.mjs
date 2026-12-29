// Meters. OSM dimensions/counts are dated survey claims; other dimensions remain
// inferred from photographs and comparable wooden Inari torii, not a laser survey.
export const routeSpec = {
  revision: 9,
  senbon: {
    // First three gates: photographic estimates, not measured 5-go dimensions.
    entrancePillarDiameters: [.21,.195,.18],
    entranceSource:'Basile Morin, 2019-06-10, Double torii path at Fushimi Inari Taisha Shrine (Commons); diameters inferred relative to inner gates',
    pillarDiameter: .15, pillarCenters: 1.82, height: 2.55,
    crossbarUnderside: 1.98, beamWidth: 2.95, blackBaseHeight: .46,
    // Common 22 cm kasagi, 6% depth variation and up to 0.012 radians relative yaw.
    spacing:{spacing:.288,minimum:.26,margin:.65},
    paths: [
      {id:'way/260121328', smallCount:382, largeCount:0},
      {id:'way/377968455', smallCount:396, largeCount:3}
    ],
    countSource:'OSM source=survey 2014-08-16; note tags',
    diameterSource:'Hasegawa workshop interview, 8984.jp/machi/2026/10/000650.html',
    otherDimensions:'5-go manufacturer comparison: 2.55 m kasagi height, 2.95 m width; opening and feet inferred from photographs, not a site survey',
  },
  stairs: {targetRise:.15, minimumTread:.28, provenance:'OSM steps and step_count; intermediate risers inferred from GSI DEM'},
  forest: {seed:20261020, nearSpacing:6.5, farSpacing:16, provenance:'Kyoto city documents shii/kashi evergreen forest. Broadleaf-dominant mix and individual positions inferred; legacy sugi and understory preserved.'}
};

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
