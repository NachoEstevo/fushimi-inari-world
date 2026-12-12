import * as THREE from 'three';
import {avenueSlabs} from './omotesando-finishes.mjs';

export function omotesandoPaving(){
 return new THREE.MeshStandardMaterial({map:avenueSlabs(),roughness:.94});
}
