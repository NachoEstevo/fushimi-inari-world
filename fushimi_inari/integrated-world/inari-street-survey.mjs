import {matchesStreetSurvey} from './keihan-street-survey.mjs';

// First and opposite X/Z, number of open-ring vertices, measured roof
// height and edges visible from the walk. See docs/omotesando-approach.md.
// Kamiya's narrow lot keeps the OSM storey estimate. The corresponding
// CityGML outline spans more than one mapped property.
const street={
 'way/1325611854':[-148.148,39.107,-134.647,51.786,6,6.8,[0,5,1,4],'annex'],
 'way/305215298':[-136.782,54.335,-149.79,49.047,4,11.9,[1,2,0],'cosmo'],
 'way/305215308':[-153.43,56.016,-136.079,61.293,4,13.5,[3,0,2],'salmon'],
 'way/305215309':[-119.066,61.448,-135.605,55.637,4,8.5,[1,2]],
 'way/305215287':[-121.793,78.079,-149.927,70.087,10,12.2,[5,4,6],'matsui'],
 'way/1325603036':[-149.89,71.1,-138.433,75.096,4,null,[0,1,3],'kamiya'],
 'way/305215290':[-152.417,76.387,-136.827,79.694,4,10.5,[3,0,2],'kirin'],
 'way/305215320':[-120.644,100.321,-144.709,110.184,8,16.4,[6,7,1,2,3]],
 'way/305286270':[-139.518,133.494,-132.85,139.962,4,5,[3,0]],
 'way/305286245':[-137.037,144.493,-139.026,140.274,4,2.9,[1,2]]
};

export function inariStreetParcel(id,points){
 const spec=street[id];
 if(!matchesStreetSurvey(points,spec))return null;
 const [,,,,,measured,edges,kind]=spec;
 return {measured,edges,kind};
}
