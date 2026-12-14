import * as T from "three";
import {group,mesh,oval,cyl,pipe,shade,bake,cream,teal} from "./shapes.js";
import {makeRoom} from "./room.js";
import {makeCat} from "./cat.js";
import {plant,makeObject} from "./models.js";
import {createRaid} from "./raid.js";

function yarnBall(root,x,z) {
  const yarn=group(root,x,0.325,z);
  shade(yarn,0,-0.312,0,1.21,1.17);
  oval(yarn,0xde424d,0,0,0,0.327,0.327,0.327);
  for(let i=0;i<17;i++) {
    const thread=mesh(yarn,new T.TorusGeometry(0.323,0.013,5,36),i%3?0xff7770:0xc83849,0,0,0);
    thread.rotation.set(i*0.237,i*0.451,0.68);
  }
  pipe(yarn,0xe1424c,0.023,[[0.17,-0.19,0.19],[0.12,-0.248,0.36],[-0.74,-0.257,0.54],
    [-1.17,-0.263,0.96],[-0.54,-0.256,1.23],[-0.56,-0.264,1.75],[-2.64,-0.264,1.59]]);
  bake(yarn);
  return yarn;
}

export function cover(scene,root) {
  const s=createRaid(0);
  s.title=true;
  s.chapter={...s.chapter,colors:[0x509f9c,0xdb5843,0xf2a633]};
  s.x=0;
  makeRoom(root,s);
  const sofa=makeObject(root,{kind:"sofa",x:1.75,y:0,w:4.1,h:0.94},s.chapter).p;
  sofa.position.z=-0.574;
  plant(root,7.92,0,-0.88,1.64);
  const rug=group(root,5.2,0.027,1.65);
  rug.scale.z=0.75;
  for(const [i,r] of [2.67,2.54,2.48,2.28,2.22,2.07,2.01].entries()){
    cyl(rug,[0x196764,cream,teal,cream,0x297979,0x69bdac,0x46aa9d][i],0,i*0.004,0,r,r,0.032,88);
  }
  for(let i=0;i<54;i++) {
    const edge=group(rug);
    edge.rotation.y=i*Math.PI/27;
    oval(edge,cream,0,0.025,2.383,0.045,0.012,0.077).rotation.y=0.53;
  }
  bake(rug);
  const pet=group(root,5.2,0.062,-0.32);
  const toy=yarnBall(root,6.53,2.57);
  const pose=makeCat(pet);
  const camera=new T.OrthographicCamera(-1,1,1,-1,0.1,70);
  scene.background.set(0x489c96);
  return (dt,aspect)=>{
    const tall=aspect<=0.95;
    const h=tall ? Math.max(7.82,3.8/aspect) : Math.max(5.5,6.46/aspect);
    const w=h*aspect;
    const x=5.2-w*(tall?0.022:0.222);
    const y=tall?h*0.134-0.59:h*0.293-0.486;
    Object.assign(camera,{left:-w/2,right:w/2,top:h/2,bottom:-h/2});
    camera.position.set(x,y+6.6,20);
    camera.lookAt(x,y,0);
    camera.updateProjectionMatrix();
    s.time+=dt;
    pet.scale.setScalar(tall?Math.min(w*0.306,1.35):Math.min(1.37,w*0.147));
    toy.position.x=tall?6.29:6.55;
    toy.position.z=tall?2.36:2.79;
    pose(s,dt);
    return camera;
  };
}

export function cylinder(scene,root) {
  scene.background.set(0x124359);
  const camera=new T.OrthographicCamera(-1,1,1,-1,0.1,65);
  camera.position.set(0,3.8,20);
  camera.lookAt(0,0,0);
  const vessel=group(root);
  const glass=new T.MeshPhongMaterial({color:0xb8efff,transparent:true,opacity:0.21,side:T.DoubleSide,depthWrite:false,shininess:85});
  mesh(vessel,new T.CylinderGeometry(1.15,1.15,4,72,1,true),glass,0,0,0);
  const water=cyl(vessel,new T.MeshStandardMaterial({color:0x1eafe7,roughness:0.21}),0,-2,0,1.095,1.095,1,72);
  const surface=cyl(vessel,0x6fe7ff,0,-2,0,1.1,1.1,0.048,72);
  for(const y of [-2,2]) {
    const ring=mesh(vessel,new T.TorusGeometry(1.157,0.068,10,64),0xb3eeef,0,y,0);
    ring.rotation.x=Math.PI/2;
  }
  cyl(vessel,0x34758c,0,-2.116,0,1.21,1.294,0.182,72);
  const white=new T.MeshBasicMaterial({color:0xeeffff});
  for(let i=0;i<=20;i++) {
    const span=i%5?0.178:0.39;
    pipe(vessel,white,0.016,Array.from({length:5},(_,k)=>{
      const a=0.82+k*span/4;
      return [1.166*Math.sin(a),i*0.18-1.8,1.166*Math.cos(a)];
    }));
  }
  for(const [x,y,h] of [[-0.94,0.19,1.53],[-0.94,-1.62,0.095],[-1.064,0.93,0.64]]) {
    oval(vessel,white,x,y,Math.sqrt(1.155**2-x*x),0.027,h,0.027);
  }
  const bubbles=Array.from({length:16},(_,i)=>oval(vessel,0xa2efff,0,0,0,0.044,0.044,0.044));
  return (pct,t,aspect)=>{
    const h=aspect>1.55?11:9;
    Object.assign(camera,{top:h/2,bottom:-h/2,left:-h*aspect/2,right:h*aspect/2});
    camera.updateProjectionMatrix();
    const depth=3.94*pct/100;
    water.scale.y=depth;
    surface.position.y=depth-1.96;
    water.position.y=depth/2-1.96;
    surface.visible=water.visible=depth>0;
    bubbles.forEach((b,i)=>{
      const a=Math.sin(i*42)*0.82;
      const rise=(t*(0.6+i%3*0.18)+i*0.79)%4;
      b.visible=rise+0.086<depth;
      b.position.set(a,rise-1.937,Math.sqrt(1.105**2-a*a));
    });
    return camera;
  };
}
