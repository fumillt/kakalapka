import * as T from "three";
import {group,mesh,oval,cyl,pipe,shade} from "./shapes.js";
import {groundBelow} from "./raid.js";

const seal = 0x39232a, cocoa = 0x67423b, milk = 0xfff5e3;

// The points on the face, back and legs follow the surface of each moving part.
function coat(parent,position,size,gradient) {
  const geo = new T.SphereGeometry(1,48,32);
  const pos = geo.attributes.position;
  const colors = [];
  for (let i=0;i<pos.count;i++) {
    const color = gradient(pos.getX(i), pos.getY(i), pos.getZ(i));
    colors.push(color.r,color.g,color.b);
  }
  geo.setAttribute("color",new T.Float32BufferAttribute(colors,3));
  const result = mesh(parent,geo,new T.MeshStandardMaterial({vertexColors:true,roughness:1}),...position);
  result.scale.set(...size);
  return result;
}

function ear(head,side) {
  const root = group(head,side*0.32,0.28,0);
  root.rotation.z = -side*0.28;
  root.rotation.y = side*0.22;
  const outer = cyl(root,seal,0,0.18,0,0.024,0.213,0.5);
  outer.scale.z = 0.59;
  outer.rotation.x = -0.07;
  const pink = cyl(root,0xc17a72,0,0.18,0.076,0.01,0.136,0.34);
  pink.rotation.x = -0.225;
  pink.scale.z = 0.38;
}

export function makeCat(scene,carrier) {
  const pivot = group(scene);
  const cat = group(pivot);
  const body = group(cat,0,0.64);
  const shadow = shade(scene,0,0,0,2.4,1.05);
  coat(body,[-0.06,0,0],[0.744,0.397,0.359],(x,y) =>
    new T.Color(0xffebc7).lerp(new T.Color(0x916144),Math.max(0,0.44*y-0.18*x+0.12)));
  oval(body,0xffebd0,0.375,0.04,0,0.367,0.426,0.347);
  const legs = [];
  for (const side of [-1,1]) {
    for (const end of [-1,1]) {
      const leg = group(cat,end*0.43,0.61,side*0.183);
      coat(leg,[0,-0.197,0],[end<0?0.192:0.124,0.342,0.126],(_,y) =>
        new T.Color(seal).lerp(new T.Color(0xf5d3a8),T.MathUtils.smoothstep(y,-0.61,0.64)));
      oval(leg,cocoa,0,-0.41,0,0.103,0.142,0.095);
      oval(leg,milk,0.038,-0.524,0,0.143,0.087,0.113);
      legs.push({leg,phase:side*end,end});
    }
  }
  const tail = group(body,-0.63,0.035,0);
  pipe(tail,seal,0.087,[[0,0,0],[-0.26,0.14,0],[-0.39,0.66,-0.05],[-0.6,0.78,0],[-0.74,0.68,0.06]]);
  oval(tail,seal,-0.74,0.68,0.06,0.087,0.087,0.087);
  const head = group(body,0.51,0.575,0);
  coat(head,[0,0,0],[0.526,0.467,0.464],(x,y,z) => {
    const mask = Math.hypot(x*1.12,(y+0.14)*0.94);
    const c = new T.Color(0x2d1d25).lerp(new T.Color(0x815442),T.MathUtils.smoothstep(mask,0.38,0.83));
    return c.lerp(new T.Color(0xf2d0aa),T.MathUtils.smoothstep(mask-z*0.24,0.55,0.84));
  });
  const eyes = [];
  const glass = new T.MeshStandardMaterial({color:0x78cfff,roughness:0.28});
  const gleam = new T.MeshBasicMaterial({color:0xffffff});
  for (const side of [-1,1]) {
    ear(head,side);
    const eye = group(head,side*0.205,0.035,0.4);
    eye.rotation.y = side*0.34;
    eyes.push(eye);
    oval(eye,0x211522,0,0,0,0.141,0.161,0.066);
    oval(eye,glass,0,0,0.018,0.127,0.145,0.067);
    oval(eye,0x101324,0,0.007,0.056,0.083,0.129,0.044);
    oval(eye,gleam,-0.036,0.068,0.096,0.032,0.034,0.013);
    oval(eye,gleam,0.035,-0.048,0.098,0.013,0.013,0.009);
    oval(head,0x553735,side*0.08,-0.149,0.426,0.12,0.085,0.078);
    pipe(head,0x211626,0.009,[[0,-0.141,0.511],[side*0.047,-0.193,0.508],[side*0.103,-0.174,0.505]]);
    for (let i=-1;i<=1;i++) {
      pipe(head,milk,0.0045,[[side*0.137,-0.128+i*0.029,0.479],
        [side*0.36,-0.134+i*0.067,0.53],[side*0.648,-0.174+i*0.115,0.51]]);
    }
  }
  oval(head,0x251823,0,-0.109,0.503,0.067,0.047,0.038);

  // Only the eyes peek through the folds, including when a chair is in front.
  const peek=group(scene);
  for(const side of [-1,1]) {
    for(const [color,x,r] of [[0x241e29,0,0.133],[0x9fe5ff,0,0.105],[0x192336,0,0.057],[0xffffff,-0.03,0.026]]) {
      const mat=new T.MeshBasicMaterial({color,transparent:true,depthTest:false,depthWrite:false});
      const bead=oval(peek,mat,side*0.154+x,x?-x:0,0,r,r*1.25,0.03);
      bead.renderOrder=10+peek.children.length;
    }
  }
  let stride = 0, depth = 1.53;
  return (s,dt) => {
    const t = s.time;
    const run = Math.min(1,Math.abs(s.vx)/5);
    const eating = s.task?.type==="meal" && s.task.ready;
    const scratch = s.task?.type==="scratch";
    const crouch = eating ? 0.9+0.12*Math.sin(t*16) : s.streaming?0.86:s.action ? Math.sin(Math.PI * Math.min(1,s.action/0.4)) : 0;
    const drink = s.effect === "drink" || eating;
    const climb = s.climbing;
    // Run in front of solid furniture, move onto its top during a jump.
    const top = groundBelow(s,s.x);
    const under=s.hidden?.kind==="bed", pod=s.hidden?.kind==="pod";
    const carry=s.owner?.mode==="carry";
    peek.visible=s.hidden?.kind==="curtain";
    peek.position.set(s.x,1.58,-1.7);
    peek.scale.y=Math.abs(t%3.8-1.6)<0.075?0.09:1;
    const onTop=top && s.y>=top-0.01;
    depth=s.title?1.53:under?0.61:pod?0.14:carry?1.77:onTop?0.49:1.97;
    pivot.scale.setScalar(under?0.41:pod?0.54:carry?0.78:1);
    pivot.position.set(s.x,s.y+(pod?0.239:0.018),depth);
    cat.rotation.y = s.title ? -2.62 : T.MathUtils.damp(cat.rotation.y, s.facing===1 ? 0 : -Math.PI,19,dt);
    stride += dt*(run*17+(climb?13:0));
    body.position.y = 0.64 + Math.sin(t*3)*0.013 + run*Math.sin(stride*2)*0.035 - crouch*0.12;
    body.rotation.z = scratch ? 0.5 : climb ? 0.85 : T.MathUtils.clamp(s.vy*0.024,-0.19,0.23) - (drink?0.64:0)*crouch;
    const inside=!!(carrier && s.finish);
    if(inside && head.parent!==carrier) {
      carrier.add(head);
      head.position.set(0,0.597,0.176);
      head.scale.setScalar(0.94);
    }
    const look = drink ? 1.48 : 0.43+run*0.86;
    head.rotation.y = inside ? Math.sin(t*5)*0.13 : Math.cos(cat.rotation.y)*look-cat.rotation.y;
    if(s.title) {
      head.rotation.y=-cat.rotation.y-0.18+0.13*Math.sin(t*1.35);
      head.scale.setScalar(1.13);
    }
    head.rotation.z = Math.sin(t*2)*0.044;
    head.rotation.x = s.title ? -0.18 : -0.04+0.5*crouch*Number(drink);
    for(const eye of eyes) eye.scale.y = Math.abs(t%4.6-3.7)<0.075 ? 0.08 : 1;
    tail.rotation.x = Math.sin(t*3.1)*0.28;
    tail.rotation.z = Math.sin(t*2)*0.16 + run*0.5;
    for(const {leg,phase,end} of legs) {
      leg.rotation.z = phase*Math.sin(stride)*0.64*(climb?1:run) + (climb?0.8:0);
      if(scratch && end===1) leg.rotation.z=1.84+phase*Math.sin(t*27)*0.64;
      leg.scale.y = s.grounded ? 1-crouch*0.12 : 0.8;
    }
    shadow.position.set(s.x,top+0.023,depth);
    shadow.scale.x = 2.4/(1+0.24*(s.y-top));
    cat.visible = !inside && !peek.visible;
    shadow.visible = cat.visible && !carry;
    return depth;
  };
}
