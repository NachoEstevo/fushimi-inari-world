// Clip the finite eye-to-target segment against the obstacle's vertical span,
// then test the remaining interval in XZ. These are the walking shapes at
// their actual size, without the player's clearance radius.
function crossesObstacle(c,from,dx,dy,dz,allowEndInside){
  let lo=0,hi=1;
  if(Math.abs(dy)<1e-9){
    if(from.y<c.yMin||from.y>c.yMax)return false;
  }else{
    const a=(c.yMin-from.y)/dy,b=(c.yMax-from.y)/dy;
    lo=Math.max(lo,Math.min(a,b));hi=Math.min(hi,Math.max(a,b));
    if(lo>=hi)return false;
  }
  if(c.r!==undefined){
    const x=from.x-c.x,z=from.z-c.z,length=dx*dx+dz*dz;
    if(allowEndInside&&hi===1&&(x+dx)**2+(z+dz)**2<=c.r*c.r)return false;
    const t=length?Math.max(lo,Math.min(hi,-(x*dx+z*dz)/length)):lo;
    return (x+t*dx)**2+(z+t*dz)**2<c.r*c.r;
  }
  const x=from.x-c.cx,z=from.z-c.cz;
  const u=x*c.cos-z*c.sin,du=dx*c.cos-dz*c.sin;
  const v=x*c.sin+z*c.cos,dv=dx*c.sin+dz*c.cos;
  // Some interaction points are part of the shrine, sign or marker
  // they activate. Only exempt a solid containing that exact endpoint.
  if(allowEndInside&&hi===1&&Math.abs(u+du)<=c.halfW&&Math.abs(v+dv)<=c.halfD)return false;
  if(Math.abs(du)<1e-9){
    if(Math.abs(u)>=c.halfW)return false;
  }else{
    const a=(-c.halfW-u)/du,b=(c.halfW-u)/du;
    lo=Math.max(lo,Math.min(a,b));hi=Math.min(hi,Math.max(a,b));
    if(lo>=hi)return false;
  }
  if(Math.abs(dv)<1e-9)return Math.abs(v)<c.halfD;
  const a=(-c.halfD-v)/dv,b=(c.halfD-v)/dv;
  return Math.max(lo,Math.min(a,b))<Math.min(hi,Math.max(a,b));
}

    export class SpatialCollisionWorld {
      constructor(cellSize = 4.0) {
        this.cellSize = cellSize;
        this.grid = new Map();
        this.boxes = [];
        this.boxGrid = new Map();
        this.largeBoxes = [];
      }
      _key(cx, cz) { return `${cx},${cz}`; }
      addCylinder(x, z, r, yMin = -100, yMax = 500, tag = 'col') {
        const minCx = Math.floor((x - r) / this.cellSize);
        const maxCx = Math.floor((x + r) / this.cellSize);
        const minCz = Math.floor((z - r) / this.cellSize);
        const maxCz = Math.floor((z + r) / this.cellSize);
        const col = { x, z, r, yMin, yMax, tag };
        for (let cx = minCx; cx <= maxCx; cx++) {
          for (let cz = minCz; cz <= maxCz; cz++) {
            const k = this._key(cx, cz);
            if (!this.grid.has(k)) this.grid.set(k, []);
            this.grid.get(k).push(col);
          }
        }
      }
      addBox(cx, cz, halfW, halfD, yaw = 0, yMin = -100, yMax = 500, tag = 'box') {
        const cos = Math.cos(yaw), sin = Math.sin(yaw);
        const index = this.boxes.length;
        this.boxes.push({cx, cz, halfW, halfD, cos, sin,
          cosF: Math.cos(-yaw), sinF: Math.sin(-yaw), yMin, yMax, tag});
        // The exact rotated AABB makes the broadphase conservative. Very
        // large objects stay in a small fallback list instead of filling cells.
        const extentX = Math.abs(cos * halfW) + Math.abs(sin * halfD);
        const extentZ = Math.abs(sin * halfW) + Math.abs(cos * halfD);
        const x0 = Math.floor((cx - extentX) / this.cellSize), x1 = Math.floor((cx + extentX) / this.cellSize);
        const z0 = Math.floor((cz - extentZ) / this.cellSize), z1 = Math.floor((cz + extentZ) / this.cellSize);
        if (!Number.isFinite(x0+x1+z0+z1) || (x1-x0+1)*(z1-z0+1)>4096) {
          this.largeBoxes.push(index); return;
        }
        for (let x=x0; x<=x1; x++) for (let z=z0; z<=z1; z++) {
          const key=this._key(x,z);
          if (!this.boxGrid.has(key)) this.boxGrid.set(key,[]);
          this.boxGrid.get(key).push(index);
        }
      }
      _boxCandidates(x,z,radius,start) {
        const r=Math.abs(radius),size=this.cellSize;
        const x0=Math.floor((x-r)/size),x1=Math.floor((x+r)/size);
        const z0=Math.floor((z-r)/size),z1=Math.floor((z+r)/size);
        if (!Number.isFinite(x0+x1+z0+z1) || (x1-x0+1)*(z1-z0+1)>256)
          return this.boxes.map((_,i)=>i).slice(start);
        const found=new Set(this.largeBoxes.filter(i=>i>=start));
        for(let cx=x0;cx<=x1;cx++)for(let cz=z0;cz<=z1;cz++)
          for(const i of this.boxGrid.get(this._key(cx,cz))??[])if(i>=start)found.add(i);
        return [...found].sort((a,b)=>a-b);
      }
      // A nearby interaction spans only a few cells. Reuse both grids and
      // exit on the first hit. No sorted candidate list or mesh traversal.
      blocksSight(from,to,allowEndInside=false) {
        const size=this.cellSize,dx=to.x-from.x,dy=to.y-from.y,dz=to.z-from.z;
        const x0=Math.floor(Math.min(from.x,to.x)/size),x1=Math.floor(Math.max(from.x,to.x)/size);
        const z0=Math.floor(Math.min(from.z,to.z)/size),z1=Math.floor(Math.max(from.z,to.z)/size);
        if(!Number.isFinite(x0+x1+z0+z1+dy))return true;
        for(let x=x0;x<=x1;x++)for(let z=z0;z<=z1;z++){
          const key=this._key(x,z),posts=this.grid.get(key),boxes=this.boxGrid.get(key);
          if(posts)for(const c of posts)if(crossesObstacle(c,from,dx,dy,dz,allowEndInside))return true;
          if(boxes)for(const i of boxes)if(crossesObstacle(this.boxes[i],from,dx,dy,dz,allowEndInside))return true;
        }
        for(const i of this.largeBoxes)if(crossesObstacle(this.boxes[i],from,dx,dy,dz,allowEndInside))return true;
        return false;
      }
      resolvePlayer(px, py, pz, playerRadius = 0.28) {
        let x = px, z = pz;
        const footY = py - 1.55;
        const headY = py + 0.15;

        for (let iter = 0; iter < 3; iter++) {
          const gcx = Math.floor(x / this.cellSize);
          const gcz = Math.floor(z / this.cellSize);
          for (let dx = -1; dx <= 1; dx++) {
            for (let dz = -1; dz <= 1; dz++) {
              const bucket = this.grid.get(this._key(gcx + dx, gcz + dz));
              if (!bucket) continue;
              for (let i = 0; i < bucket.length; i++) {
                const c = bucket[i];
                if (headY < c.yMin || footY > c.yMax) continue;
                const vx = x - c.x;
                const vz = z - c.z;
                const distSq = vx * vx + vz * vz;
                const minDist = playerRadius + c.r;
                if (distSq < minDist * minDist && distSq > 1e-8) {
                  const dist = Math.sqrt(distSq);
                  const push = (minDist - dist);
                  x += (vx / dist) * push;
                  z += (vz / dist) * push;
                }
              }
            }
          }

          // After a push, later boxes must be queried at the new position, but
          // earlier boxes must not be revisited until the next outer iteration.
          let cursor=0, candidates=this._boxCandidates(x,z,playerRadius,cursor);
          for (let n=0; n<candidates.length; n++) {
            const i=candidates[n], b=this.boxes[i];
            if (headY < b.yMin || footY > b.yMax) continue;
            const relX = x - b.cx;
            const relZ = z - b.cz;
            const lx = relX * b.cos - relZ * b.sin;
            const lz = relX * b.sin + relZ * b.cos;
            const clampX = Math.max(-b.halfW, Math.min(b.halfW, lx));
            const clampZ = Math.max(-b.halfD, Math.min(b.halfD, lz));
            const dx = lx - clampX;
            const dz = lz - clampZ;
            const distSq = dx * dx + dz * dz;
            if (distSq < playerRadius * playerRadius) {
              let nLx = 0, nLz = 0;
              if (distSq > 1e-7) {
                const dist = Math.sqrt(distSq);
                const push = playerRadius - dist;
                nLx = lx + (dx / dist) * push;
                nLz = lz + (dz / dist) * push;
              } else {
                const penX = b.halfW - Math.abs(lx);
                const penZ = b.halfD - Math.abs(lz);
                if (penX < penZ) {
                  nLx = (lx >= 0 ? 1 : -1) * (b.halfW + playerRadius);
                  nLz = lz;
                } else {
                  nLx = lx;
                  nLz = (lz >= 0 ? 1 : -1) * (b.halfD + playerRadius);
                }
              }
              x = b.cx + nLx * b.cosF - nLz * b.sinF;
              z = b.cz + nLx * b.sinF + nLz * b.cosF;
              cursor=i+1;
              candidates=this._boxCandidates(x,z,playerRadius,cursor);n=-1;
            }
          }
        }
        return { x, z };
      }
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
