import * as T from "three";
import {group,mesh,oval,cyl,pipe,box,shade,cream,dark,teal,bake} from "./shapes.js";
import {bowlX} from "./raid.js";

const porcelain=0xf9faf8, steel=0xa7b7bf;

function dispenser(root,x,food) {
  const p=group(root,x,0,0.82);
  const h=food?2:0.87;
  shade(p,0,0,0.28,1.96,2);
  box(p,porcelain,0,h/2,0,1.18,h,1.03,0.16);
  box(p,steel,0,h-0.09,0,1.182,0.04,1.033,0.019);
  box(p,dark,0,h*0.68,0.516,0.076,h*0.32,0.024,0.012);
  const indicator=new T.MeshBasicMaterial({color:0x45dafa});
  if(food) {
    oval(p,0x151f29,0,0.67,0.518,0.153,0.153,0.02);
    for(let i=-1;i<=1;i++) oval(p,indicator,i*0.061,0.67,0.544,0.018,0.018,0.01);
    box(p,dark,0,0.22,0.51,0.83,0.42,0.081,0.04);
    box(p,porcelain,0,0.135,0.88,1.13,0.27,0.91,0.129);
    box(p,steel,0,0.266,0.88,1,0.038,0.76,0.018);
  } else {
    box(p,steel,0,h,0,1.19,0.123,1.04,0.061);
    box(p,0x6ad6f1,0,h+0.065,0,1.04,0.025,0.86);
    box(p,steel,0,0.95,-0.36,1.02,0.21,0.22,0.103);
    for(let i=0;i<3;i++) oval(p,indicator,i*0.089-0.089,0.16,0.518,0.023,0.022,0.012);
    pipe(p,0x7ae6ff,0.038,[[0,1,-0.36],[0,1.195,-0.1],[0,0.92,0.21]]);
  }
  bake(p);
  const nibs=group(p);
  if(food) for(let i=0;i<18;i++) oval(nibs, i%2?0xa4643b:0x86412d,Math.cos(i*2.4)*0.32,0,i%5*0.1+0.68,0.065,0.046,0.061);
  else mesh(nibs,new T.TorusGeometry(0.189,0.013,5,20),porcelain,0,0.955,0.18).rotation.x=Math.PI/2;
  return s=>{
    if(food) {
      nibs.visible=s.task?.type==="meal";
      nibs.position.y=0.31+(s.task?.ready?0:Math.abs(Math.sin(s.time*9))*0.095);
      indicator.color.set(nibs.visible?0xff9632:0x45dafa);
    } else nibs.scale.x=0.88+Math.sin(s.time*5)*0.27;
  };
}

function post(root,x) {
  const p=group(root,x,0,0.38);
  box(p,0xbe9355,0,0.08,0,1.34,0.16,1.2,0.076);
  cyl(p,0xbe9355,0,1.13,0,0.219,0.219,2.1);
  for(let i=0;i<22;i++) cyl(p,0xd3ac68,0,i*0.091+0.18,0,0.229,0.231,0.063,16);
  oval(p,0xedd19b,0,2.14,0,0.226,0.124,0.226);
  pipe(p,cream,0.015,[[0,2.23,0],[0.44,2.23,0],[0.47,1.49,0]]);
  oval(p,0xd45440,0.47,1.45,0,0.129,0.129,0.129);
  bake(p);
  const marks=group(p);
  for(let i=0;i<3;i++) {
    pipe(marks,0x79462a,0.018,[[-0.14,1.4-i*0.12,0.183],[0,1.26-i*0.12,0.245],[0.12,1.13-i*0.12,0.19]]);
  }
  return s=>{
    const active=s.task?.object==="post";
    marks.visible=active || s.scratched.includes("post");
    p.rotation.z=active?0.052*Math.sin(26*s.time):0;
    p.position.z=active?1.69:0.38;
  };
}

function housekeeper(root) {
  const p=group(root,0,0,-1.45);
  const skin=0xf1ad91, knit=0x232136, hair=0xb47c50;
  const head=group(p,0,3.33,0);
  oval(head,skin,0,0,0,0.545,0.69,0.495);
  oval(head,hair,0,0.376,-0.097,0.6,0.41,0.574);
  for(const side of [-1,1]) {
    oval(head,skin,side*0.535,0,0,0.084,0.163,0.093);
    for(let i=0;i<4;i++) {
      const strand=oval(head,i%2?0xe0aa72:0xd19a62,side*(0.154+i*0.094),0.493-i*0.047,0.331-i*0.069,
        0.166,0.32,0.169);
      strand.rotation.z=side*0.54;
    }
    oval(head,0xfdfbfd,side*0.192,0.046,0.452,0.131,0.087,0.046);
    oval(head,0x29465e,side*0.165,0.035,0.495,0.048,0.06,0.021);
    oval(head,0xe68c79,side*0.305,-0.091,0.402,0.086,0.046,0.014);
  }
  oval(head,0xe89c7e,0,-0.085,0.477,0.072,0.099,0.074);
  box(p,knit,0,2.01,0,1.14,1.48,0.65,0.234);
  cyl(p,knit,0,2.715,0,0.36,0.41,0.215);
  for(let i=-5;i<=5;i++) box(p,0x302d46,i*0.086,1.971,0.326,0.017,1.043,0.016);
  const feet=[];
  for(const side of [-1,1]) {
    const leg=group(p,side*0.247,1.4);
    cyl(leg,0x395170,0,-0.577,0,0.225,0.175,1.226);
    box(leg,cream,0,-1.27,0.089,0.429,0.252,0.668,0.109);
    feet.push(leg);
  }
  oval(p,knit,-0.644,2.039,0.057,0.182,0.622,0.244).rotation.z=-0.16;
  oval(p,skin,-0.724,1.441,0.083,0.131,0.207,0.126);
  const arm=group(p,0.549,2.451,0.24);
  oval(arm,knit,0.179,-0.399,0.013,0.191,0.605,0.239).rotation.z=0.346;
  oval(arm,skin,0.285,-0.89,0.116,0.152,0.174,0.16);
  const mop=group(arm,0.295,-0.881,0.208);
  cyl(mop,teal,0,-0.256,0,0.048,0.049,2.54);
  box(mop,teal,0,-1.46,0,1,0.151,0.36,0.068);
  box(mop,cream,0,-1.548,0,1.09,0.105,0.4,0.051);
  shade(p,0,0,0,2.6,1.5);
  bake(head);
  const brows=[-1,1].map(side=>box(head,0x533326,side*0.191,0.18,0.505,0.301,0.059,0.042,0.02));
  const mouth=group(head,0,-0.27,0.428);
  pipe(mouth,0x743c3d,0.024,[[-0.152,0.048,0],[0,-0.048,0.037],[0.152,0.048,0]]);
  const warning=group(p,0,4.52,0);
  box(warning,0xff3d21,0,0.093,0,0.146,0.438,0.121,0.056);
  oval(warning,0xff3d21,0,-0.242,0,0.083,0.083,0.083);
  return s=>{
    const o=s.owner, t=s.time;
    const cleaning=o.target && o.wipe>0;
    const wave=Math.sin(t*15);
    const carry=o.mode==="carry";
    warning.visible=o.mode==="notice" || o.mode==="chase";
    mouth.scale.y=o.angry?-1:1;
    brows.forEach((b,i)=>b.rotation.z=(i?1:-1)*(o.angry?0.41:-0.14));
    p.position.x=o.x-(cleaning?0.8:0);
    p.position.z=carry?1:cleaning?0.46:-0.98;
    mop.visible=!carry;
    mop.position.z=cleaning?0.68:0.208;
    head.rotation.y=0.394*(o.angry?Math.sign(s.x-o.x):o.dir);
    head.rotation.z=0.054*Math.sin(t*3);
    feet.forEach((f,i)=>f.rotation.z=o.speed?Math.sin((5+o.speed)*t+i*Math.PI)*0.343:0);
    arm.rotation.z=carry?-0.66:cleaning?0.36*wave:0.052;
    mop.rotation.z=cleaning?0.19*wave:0.09;
    arm.position.y=2.451+(cleaning?Math.min(1.74,o.target.y):0);
  };
}

export function makeEvents(root,s) {
  const updates=[dispenser(root,bowlX,false)];
  if(s.chapter.food) updates.push(dispenser(root,s.chapter.food,true));
  if(s.chapter.post) updates.push(post(root,s.chapter.post));
  if(s.owner) updates.push(housekeeper(root));
  if(s.chapter.laser) {
    const dot=group(root);
    oval(dot,new T.MeshBasicMaterial({color:0xff1624}),0,0,0,0.12,0.126,0.12);
    const pulse=mesh(dot,new T.TorusGeometry(0.224,0.026,6,24),new T.MeshBasicMaterial({color:0xff3654}),0,0,0);
    updates.push(s=>{
      dot.visible=s.task?.type==="laser";
      if(!dot.visible) return;
      const offset=s.task.x-s.x;
      dot.position.set(s.x+Math.max(-2.39,Math.min(2.39,offset)),s.task.ready?2.16:0.28+0.1*Math.sin(18*s.time),1.94);
      pulse.scale.setScalar(1+0.28*Math.sin(s.time*11));
    });
  }
  return ()=>updates.forEach(update=>update(s));
}
