import {CanvasTexture,DataTexture,LinearFilter,Matrix4,Vector3,WebGLCoordinateSystem} from 'three/webgpu';
import {Fn,If,abs,float,max,mix,perspectiveDepthToViewZ,reference,renderOutput,sin,smoothstep,texture,uniform,uv,vec2,vec3,vec4} from 'three/tsl';

// Change the light from the distant sky down to the path. View distance
// separates the lanterns, eaves and torii even where their silhouettes meet.
// Both inputs are already exposed, tone mapped and encoded for the screen.
const washes={
  day:[.09,.082,.049],gold:[.154,.074,.022],night:[.064,.041,.10],
  sakura:[.106,.038,.052],aozora:[.022,.062,.083],natural:[.045,.042,.026]
};
export function createLightSweep({camera,depth,color}){
  const empty=new DataTexture(new Uint8Array([0,0,0,255]),1,1);
  empty.needsUpdate=true;empty.magFilter=empty.minFilter=LinearFilter;
  const last=texture(empty),amount=uniform(1),wash=uniform(new Vector3());
  const vp=new Matrix4(),transform=uniform(new Matrix4()),gl=uniform(0);
  const near=reference('near','float',camera),far=reference('far','float',camera);
  const node=Fn(()=>{
    const result=renderOutput(color).toVar();
    If(amount.lessThan(1),()=>{
      const screen=uv();
      const raw=texture(depth,screen,0).r.toVar();
      const distance=perspectiveDepthToViewZ(raw,near,far).negate().max(0).toVar();
      const x=screen.x,y=screen.y;
      // Irregular banks of light, spread over different distances in a
      // short corridor and an open valley. Do not distort the view itself.
      const contour=float(.52).div(distance.mul(.13).add(1));
      const cloud=sin(x.mul(12).add(y.mul(7))).mul(.023)
        .add(sin(y.mul(29).sub(x.mul(24))).mul(.012));
      const height=contour.add(y.mul(.36)).add(x.mul(.11)).add(cloud).toVar();
      const offset=amount.mul(1.36).sub(.18).sub(height).toVar();
      const reveal=smoothstep(-.142,.142,offset);
      const edge=smoothstep(.006,.108,abs(offset)).oneMinus();
      // Reproject the one retained view when the visitor looks around.
      // Outside its frustum reveal the live scene, never stretch its edges.
      const xy=screen.mul(vec2(2,-2)).add(vec2(-1,1));
      const clipZ=raw.add(gl.mul(raw.sub(1)));
      const clip=transform.mul(vec4(xy,clipZ,1)).toVar();
      const prev=clip.xy.div(max(.001,clip.w)).mul(vec2(.5,-.5)).add(.5).toVar();
      const delta=abs(prev.sub(.5));
      const valid=smoothstep(.499,.5,max(delta.x,delta.y)).oneMinus();
      const a=last.sample(prev).level(0).rgb.toVar(),b=result.rgb.toVar();
      const light=mix(b.mul(b),a.mul(a),valid.mul(reveal.oneMinus())).max(0).sqrt().toVar();
      const rim=wash.mul(edge).mul(valid).mul(light.oneMinus()).mul(.52);
      result.assign(vec4(light.add(rim),result.a));
    });
    return result;
  })();
  let captured=null;
  function release(){
    amount.value=1;
    if(!captured)return;
    last.value=empty;
    captured.dispose();captured=null;
  }
  function capture(canvas,kind){
    release();
    captured=new CanvasTexture(canvas);
    captured.flipY=false;captured.generateMipmaps=false;
    captured.minFilter=captured.magFilter=LinearFilter;
    captured.name='Inari · last light';
    last.value=captured;
    wash.value.fromArray(washes[kind]??washes.natural);
    gl.value=camera.coordinateSystem===WebGLCoordinateSystem?1:0;
    vp.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse);
    transform.value.identity();
    amount.value=0;
  }
  function update(){
    if(!captured)return;
    camera.updateMatrixWorld();
    transform.value.multiplyMatrices(vp,camera.matrixWorld).multiply(camera.projectionMatrixInverse);
  }
  return {node,capture,update,release,
    progress(t){amount.value=t;},
    get active(){return !!captured;},
    dispose(){release();empty.dispose();}
  };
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
