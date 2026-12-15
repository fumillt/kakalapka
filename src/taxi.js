import * as T from "three";
import {group,panel,box,oval,cyl,shade,cream,dark,teal,bake,texture} from "./shapes.js";
import {cones,tripLength} from "./raid.js";

const yellow=0xffbd19;
function cab(root) {
  const car=group(root);
  shade(car,0,0,0,4.7,6.65);
  box(car,yellow,0,0.82,0,2.4,1.05,4.52,0.31);
  box(car,0x214762,0,1.48,-0.13,2.08,1.29,2.81,0.29);
  box(car,yellow,0,2.06,-0.11,2.13,0.24,2.65,0.12);
  box(car,yellow,0,1.39,1.39,2.23,0.18,1.48,0.079);
  box(car,dark,0,0.579,2.228,2.28,0.203,0.19,0.079);
  box(car,cream,0,0.851,2.259,0.687,0.251,0.04);
  const roof=group(car,0,2.43,0);
  roof.rotation.x=-0.3;
  box(roof,dark,0,0,0,1.45,0.675,0.44,0.089);
  box(roof,0xffd534,0,0,0.232,1.34,0.585,0.051);
  // Raised lettering remains legible even when the sign is viewed at a low angle.
  box(roof,dark,-0.461,0.154,0.279,0.301,0.081,0.046);
  box(roof,dark,-0.461,-0.01,0.279,0.086,0.362,0.046);
  for(const side of [-1,1]) {
    box(roof,dark,-0.144+side*0.066,0,0.283,0.081,0.397,0.048).rotation.z=side*0.325;
    box(roof,dark,0.211,0,0.282,0.09,0.426,0.048).rotation.z=side*0.59;
  }
  box(roof,dark,-0.144,-0.065,0.276,0.174,0.064,0.046);
  box(roof,dark,0.493,0,0.282,0.094,0.392,0.048);
  for(const side of [-1,1]) {
    box(car,yellow,side*0.945,1.792,1.18,0.178,0.656,0.19,0.067);
    box(car,yellow,side*1.234,1.493,-0.99,0.413,0.24,0.344,0.09);
    box(car,0xfa3841,side*0.817,1.042,2.227,0.509,0.224,0.106,0.047);
    box(car,cream,side*0.67,1.042,2.289,0.13,0.171,0.047,0.019);
    for(const z of [-1.4,1.4]) {
      cyl(car,0x252535,1.045*side,0.485,z,0.479,0.479,0.45).rotation.z=Math.PI/2;
      cyl(car,0x829aad,1.28*side,0.485,z,0.241,0.241,0.055).rotation.z=Math.PI/2;
    }
  }
  for(let i=0;i<12;i++) box(car,dark,(i-5.5)*0.154,1.28-i%2*0.126,2.211,0.156,0.126,0.038);
  // A pair of ears peeks through the rear window.
  oval(car,0x653a2f,-0.29,1.597,1.305,0.294,0.279,0.065);
  for(const side of [-1,1]) cyl(car,dark,-0.29+side*0.196,1.852,1.308,0.012,0.107,0.252).rotation.z=-side*0.28;
  bake(car);
  return car;
}

function street(root) {
  const block=group(root);
  box(block,0x646479,0,-0.14,0,14,0.262,40.02);
  for(const side of [-1,1]) {
    box(block,0xedd3b6,side*6.86,0,0,3.54,0.25,40.02);
    box(block,cream,side*4.94,0.001,0,0.12,0.025,40.02);
    for(let i=0;i<8;i++) box(block,cream,side*1.61,0,5*i-19,0.126,0.03,2.66);
    for(let i=0;i<5;i++){
      const height=7+((i*3+side+3)%4)*2;
      const z=8*i-16;
      const front=group(block,side*10.66,0,z);
      box(front,[0xe49e76,0x6ab8b8,0xffcf78,0xcf7970,0x819dbc][(i+side+1)%5],0,height/2,0,6,height,7.88);
      box(front,cream,0,height,0,6.25,0.26,7.97);
      for(let row=0;row<height/2-1;row++) for(let col=-1;col<=1;col++) {
        box(front,0x4a6584,-side*3.018,2+2*row,col*2.35,0.1,1.27,1.18);
        box(front,cream,-side*3.033,1.34+2*row,col*2.35,0.14,0.117,1.43);
      }
      cyl(block,0x955c49,side*6.17,1.395,z,0.146,0.188,2.65,7);
      oval(block,i%2?0x5ca86b:0x9fc454,side*6.17,3.09,z,1.09,1.46,1.11);
      cyl(block,teal,side*5.42,2.24,z+4,0.048,0.091,4.48,8);
      box(block,0xffedb1,side*5.42,4.55,z+4,0.39,0.598,0.39);
    }
  }
  bake(block);
  return block;
}

export function makeTaxi(scene,root) {
  scene.background=new T.Color(0x87ceeb);
  scene.fog=new T.Fog(0xffead5,17,68);
  const skyline=texture((ctx,w,h)=>{
    const sky=ctx.createLinearGradient(0,0,0,h);
    sky.addColorStop(0,"#68c9fe");
    sky.addColorStop(.58,"#ffead5");
    ctx.fillStyle=sky;
    ctx.fillRect(0,0,w,h);
    for(let i=0;i<32;i++) {
      ctx.fillStyle=i%2?"#fedfc7":"#f3d9ce";
      ctx.fillRect(i*32,217+Math.sin(i*17)*32,32,118);
    }
  },1024,512);
  panel(root,new T.MeshBasicMaterial({map:skyline,fog:false,side:T.DoubleSide}),0,0,-53,155,48);
  const car=cab(root);
  const road=street(root);
  const blocks=[road,road.clone(),road.clone()];
  root.add(blocks[1],blocks[2]);
  const hazards=cones.map(({lane})=>{
    const p=group(root,lane*3.2);
    box(p,0xe44222,0,0.087,0,1.13,0.174,1.13,0.056);
    cyl(p,0xff5b23,0,0.733,0,0.047,0.477,1.19);
    cyl(p,cream,0,0.71,0,0.245,0.323,0.212);
    return p;
  });
  const stop=group(root);
  box(stop,cream,0,0.026,2.1,9.87,0.028,0.34);
  for(let i=-5;i<=5;i++) box(stop,cream,0.89*i,0.026,-0.05,0.47,0.026,2.42);
  cyl(stop,dark,5.04,2.45,0,0.104,0.18,4.9);
  box(stop,dark,2.52,4.82,0,5.15,0.18,0.18);
  box(stop,dark,0,3.98,0.1,1.03,2.62,0.47,0.19);
  const bulbs=[0xff2411,0xffbb15,0x52ff8a].map((color,i)=>{
    oval(stop,0x272329,0,4.75-i*0.77,0.334,0.398,0.398,0.088);
    return oval(stop,new T.MeshBasicMaterial({color}),0,4.75-i*0.77,0.412,0.32,0.32,0.055);
  });
  const camera=new T.PerspectiveCamera(51,1,0.1,85);
  return (trip,aspect)=>{
    if(aspect!==camera.aspect) {
      camera.aspect=aspect;
      camera.updateProjectionMatrix();
    }
    const distance=trip.distance;
    const remaining=tripLength-distance;
    stop.position.z=-remaining-5.3;
    stop.visible=remaining<65;
    bulbs.forEach((v,i)=>v.visible=i===(remaining>43?2:remaining>31?1:0));
    blocks.forEach((b,i)=>b.position.z=distance%40-40*i);
    hazards.forEach((cone,i)=>cone.position.z=distance-cones[i].at);
    car.position.x=trip.x*3.2;
    car.position.y=trip.flash>0?Math.abs(Math.sin(trip.flash*19))*trip.flash*0.38:0;
    car.rotation.y=(trip.x-trip.lane)*0.31;
    const back=Math.max(9,8.75/aspect);
    camera.position.set(car.position.x*0.32,back*0.554,back);
    camera.lookAt(car.position.x*0.18,0,-back*0.78);
    return camera;
  };
}
