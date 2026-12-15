import * as T from "three";

// Project contact points onto the actual model so seams and curtain folds stay visible.
export function stainModel(model,item) {
  const patches=Array.from({length:4},()=>new T.Vector4());
  const cloth=item.kind==="curtain";
  const paints=new Map();
  model.traverse(part=>{
    const original=part.material;
    if(!original?.isMeshStandardMaterial) return;
    if(!paints.has(original)) {
      const mat=original.clone();
      mat.onBeforeCompile=shader=>{
        shader.uniforms.patches={value:patches};
        shader.vertexShader="varying vec3 worldPoint;\n"+shader.vertexShader.replace("#include <project_vertex>",
          "#include <project_vertex>\nworldPoint=(modelMatrix*vec4(transformed,1.)).xyz;");
        shader.fragmentShader="varying vec3 worldPoint; uniform vec4 patches[4];\n"+shader.fragmentShader.replace("#include <color_fragment>",wetShader);
      };
      mat.customProgramCacheKey=()=>"wet-surface-v1";
      if(item.required) mat.emissive.set(0xffad29);
      paints.set(original,mat);
    }
    part.material=paints.get(original);
  });
  return (active,wave)=>{
    if(item.required) for(const mat of paints.values()) mat.emissiveIntensity=item.marked?0:active?0.31+wave*0.07:0.065+wave*0.024;
    for(let i=0;i<4;i++) {
      const p=item.spots[i];
      if(!p) patches[i].z=0;
      else patches[i].set(p.x,p.y,Math.min(cloth?0.46:0.36,0.12+Math.sqrt(p.volume)*0.096),cloth?1:0);
    }
  };
}

const wetShader=`
#include <color_fragment>
float wetMask=0.;
for(int i=0;i<4;i++) {
  vec4 patchData=patches[i];
  if(patchData.z<0.001) continue;
  vec2 q=(worldPoint.xy-patchData.xy)/patchData.z;
  float angle=atan(q.y,q.x);
  float edge=1.+.085*sin(7.*angle)+.109*cos(5.*angle);
  float dist=length(q*vec2(1.,.86));
  if(patchData.w>.5) {
    float runs=exp(-55.*abs(q.x+.52))+.8*exp(-48.*abs(q.x-.37))+1.4*exp(-29.*abs(q.x+.08));
    dist-=min(1.7,runs)*smoothstep(0.,.75,-q.y);
    dist=min(dist, length(q-vec2(.72,-1.23))+.77);
    dist=min(dist, length(q-vec2(-.83,.96))+.81);
  }
  wetMask=max(wetMask,1.-smoothstep(edge-.15,edge+.07,dist));
}
diffuseColor.rgb=mix(diffuseColor.rgb,vec3(1.,.64,.008),wetMask*.89);
`;

export function liquidView(root) {
  const bead=new T.SphereGeometry(1,12,8);
  const marker=new T.Object3D();
  const axis=new T.Vector3(0,1,0), dir=new T.Vector3();
  function batch(paint,capacity) {
    const mesh=new T.InstancedMesh(bead,new T.MeshStandardMaterial({color:paint,roughness:0.19}),capacity);
    mesh.frustumCulled=false;
    mesh.count=0;
    root.add(mesh);
    return mesh;
  }
  const pools=batch(0xf2b609,240), ripples=batch(0xffe664,96), jet=batch(0xffd323,128);
  function put(mesh,x,y,z,w,h,d) {
    marker.position.set(x,y,z);
    marker.scale.set(w,h,d);
    marker.updateMatrix();
    mesh.setMatrixAt(mesh.count++,marker.matrix);
  }
  return s=>{
    pools.count=ripples.count=jet.count=0;
    marker.quaternion.identity();
    for(const p of s.puddles) {
      const r=Math.max(0.02,(p.right-p.left)/2);
      const x=(p.right+p.left)/2;
      const z=p.inside?0.1:p.surface?0.44:1.75;
      const y=p.y+(p.surface?0.057:0.081);
      const depth=Math.min(0.52,0.77*r);
      put(pools,x,y,z,r,0.019,depth);
      for(let j=0;j<4;j++) {
        const a=j*1.63+0.29;
        put(pools,x+r*0.61*Math.cos(a),y,z+depth*0.68*Math.sin(a),r*0.36,0.016,depth*0.5);
      }
      const shift=p.open?0.12*Math.sin(s.time*11):0;
      put(ripples,x-r*.35,y+.018,z+depth*(.22+shift),r*.156,.005,depth*.082);
      put(ripples,x+r*.57,y+.016,z-depth*.19,r*.084,.004,depth*.1);
    }
    let prev=null;
    for(const d of s.drops) {
      if(jet.count>=128) break;
      dir.set(0,0,0);
      if(d.stream && prev?.stream===d.stream && Math.abs(prev.age-d.age)<0.032) {
        dir.set(prev.x-d.x,prev.y-d.y,prev.z-d.z);
      }
      const len=dir.length();
      const mid=len<0.4?0.5:0;
      const r=d.stream ? .033 : d.volume<0.1 ? .026 : .052;
      marker.position.set(d.x+dir.x*mid,d.y+dir.y*mid,d.z+dir.z*mid);
      if(len>0) marker.quaternion.setFromUnitVectors(axis,dir.normalize());
      put(jet,marker.position.x,marker.position.y,marker.position.z,r,r+len*mid,r);
      prev=d;
    }
    for(const mesh of [pools,ripples,jet]) mesh.instanceMatrix.needsUpdate=true;
  };
}
