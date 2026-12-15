import * as T from "three";
import {group,mesh,panel,box,oval,cyl,pipe,shade,texture,bake,cream,dark,oak,brass,teal} from "./shapes.js";
import {plant} from "./models.js";
import {exitX} from "./raid.js";

function randomSequence() {
  let n=7351;
  return () => (n = (n*16807)%2147483647)/2147483647;
}

function floorPaint(chapter) {
  const rand = randomSequence();
  const map = texture((ctx,size) => {
    ctx.fillStyle="#744936";
    ctx.fillRect(0,0,size,size);
    const tile = chapter.clinic || chapter.car;
    const w=tile?256:512, h=tile?256:128;
    for(let row=0; row<size/h; row++) {
      for(let x=tile?0:-(row%2)*256; x<size;x+=w) {
        const y=row*h;
        ctx.fillStyle=tile ? (chapter.car?"#666579":"#e7e6d9") :
          ["#df9964","#d28b59","#eda975","#d59663","#e3a470"][Math.floor(rand()*5)];
        ctx.fillRect(x+1,y+1,w-2,h-2);
        ctx.fillStyle="rgba(255,255,255,.25)";
        ctx.fillRect(x+1,y+1,w-2,3);
        if(tile) continue;
        for(let i=0;i<78;i++) {
          const start=rand()*w+x, v=y+rand()*(h-11)+5;
          ctx.strokeStyle=rand()<0.5?"#fff1c424":"#84341925";
          ctx.beginPath();
          ctx.moveTo(start,v);
          ctx.quadraticCurveTo(start+100,v+rand()*12-6,Math.min(x+w,start+rand()*w),v);
          ctx.stroke();
        }
      }
    }
  },1024);
  map.repeat.set(4,3);
  return new T.MeshStandardMaterial({map,roughness:0.66});
}

function wallpaper(color) {
  const map=texture((ctx,w)=>{
    ctx.fillStyle="#fff";ctx.fillRect(0,0,w,w);
    ctx.strokeStyle="#efeee7";ctx.lineWidth=2;
    for(let i=0;i<4;i++) {
      ctx.beginPath();ctx.moveTo(i*128,0);ctx.lineTo(i*128,w);ctx.stroke();
      for(let j=0;j<3;j++) {
        ctx.fillStyle="#e9e9df";
        const x=i*128+64,y=j*170+(i%2?108:35);
        for(let k=0;k<4;k++) {
          ctx.beginPath();
          ctx.ellipse(x+Math.cos(k*Math.PI/2)*10,y+Math.sin(k*Math.PI/2)*10,4,8,k*Math.PI/2+Math.PI/2,0,Math.PI*2);
          ctx.fill();
        }
      }
    }
  });
  map.repeat.set(11,5);
  return new T.MeshStandardMaterial({color,map});
}

function view(night,ride=false) {
  const rand=randomSequence();
  const map = texture((ctx,w,h)=>{
    const gradient=ctx.createLinearGradient(0,0,0,h);
    gradient.addColorStop(0,night?"#958cc9":"#6dbfec");
    gradient.addColorStop(0.65,night?"#ffb48c":"#ffeecd");
    gradient.addColorStop(1,"#e1e8ca");
    ctx.fillStyle=gradient;ctx.fillRect(0,0,w,h);
    function circle(x,y,r,c) {
      ctx.fillStyle=c;ctx.beginPath();ctx.arc(x,y,r,0,6.29);ctx.fill();
    }
    circle(346,159,44,"#fff9db");
    for(let i=0;i<8;i++){
      const x=rand()*w,y=rand()*264;
      for(let j=0;j<6;j++) circle(x+j*20,y+rand()*7,14+rand()*16,"#fffce885");
    }
    for(let layer=0;layer<2;layer++) {
      for(let x=-15;x<w;x+=69) {
        const y=275+rand()*146+layer*91;
        ctx.fillStyle=layer?"#7695a7":"#afc3cf";ctx.fillRect(x,y,68,h);
        for(let i=0;i<3;i++) for(let j=0;j<9;j++){
          ctx.fillStyle=rand()<0.55?"#ffeac4":"#e0e7e7";
          ctx.fillRect(x+9+18*i,y+15+j*25,9,13);
        }
      }
    }
    for(let i=0;i<280;i++) {
      const x=rand()*w;
      circle(x,523+rand()*156-Math.abs(x-265)*0.43,13+rand()*33,["#568d76","#92bd72","#b9d479","#6da27a"][i%4]);
    }
  },512,660);
  if(ride) map.userData.ride=true;
  return new T.MeshBasicMaterial({map});
}

function curtain(root,x,color,side) {
  const p=group(root,x,0,-1.98);
  const height=5.78;
  const fabric = new T.PlaneGeometry(1,height,48,18);
  const verts=fabric.attributes.position;
  for(let i=0;i<verts.count;i++) {
    const u=verts.getX(i),v=verts.getY(i)/height+0.5;
    const fold=Math.sin(u*25.13);
    const gather=Math.exp(-((v-0.42)**2)*36);
    verts.setXYZ(i,u*(1.025-0.45*gather+0.2*(1-v))+side*0.15*gather,
      v*height+0.04+fold*0.045*(1-v),fold*(0.14-0.07*gather)+0.085*Math.cos(v*9));
  }
  fabric.computeVertexNormals();
  const cloth=new T.MeshStandardMaterial({color,side:T.DoubleSide});
  mesh(p,fabric,cloth,0,0,0);
  box(p,brass,side*0.15,2.46,0.07,0.65,0.114,0.29,0.052);
  cyl(p,brass,side*0.42,2.27,0.178,0.036,0.098,0.288);
  for(let i=-2;i<=2;i++) cyl(p,brass,i*0.21,5.83,0,0.044,0.044,0.19);
  return p;
}

function addWindow(p,s,panels) {
  const x = s.chapter.window;
  const frame=group(p,x,0,-2.39);
  box(frame,cream,0,3.54,0,4.22,4.57,0.17,0.055);
  panel(frame,view(s.index===2||s.index===8||s.chapter.car,s.chapter.car),0,3.53,0.093,3.96,4.28);
  box(frame,cream,0,3.55,0.14,0.088,4.35,0.089);
  box(frame,cream,0,4.35,0.14,4,0.089,0.089);
  box(frame,cream,0,1.33,0.16,4.29,0.168,0.44,0.039);
  cyl(frame,oak,0,5.938,0.411,0.05,0.05,4.99).rotation.z=Math.PI/2;
  for(const side of [-1,1]) oval(frame,brass,side*2.52,5.938,0.411,0.112,0.112,0.112);
  s.curtains.forEach((c,i)=>panels.set(c, curtain(p.parent,c.x,s.chapter.colors[1],i?1:-1)));
  const beams=texture((ctx,size)=>{
    ctx.filter="blur(7px)";
    ctx.fillStyle="#ffeda1";
    ctx.transform(1,0,0.28,1,-23,0);
    for(let i=0;i<2;i++) for(let j=0;j<2;j++) ctx.fillRect(54+166*i,23+j*237,150,221);
  });
  const sun = new T.MeshBasicMaterial({map:beams,transparent:true,opacity:0.38,depthWrite:false,blending:T.AdditiveBlending});
  panel(p,sun,x+0.71,0.018,0.92,5.67,6.24).rotation.x=-Math.PI/2;
}

function portrait(p,x,y,size,photo) {
  const frame=group(p,x,y,-2.39);
  box(frame,oak,0,0,0,size,size*1.164,0.103,0.047);
  box(frame,cream,0,0,0.055,size-0.118,size*1.164-0.118,0.03);
  const map=new T.TextureLoader().load("./assets/cat/"+photo+".jpeg");
  map.colorSpace=T.SRGBColorSpace;
  map.repeat.set(1,0.91);
  map.offset.y=0.04;
  panel(frame,new T.MeshBasicMaterial({map}),0,0,0.074,size*0.765,size*0.917);
}

function lamp(p,x) {
  const l=group(p,x,0,-1.71);
  cyl(l,brass,0,0.065,0,0.315,0.43,0.13);
  cyl(l,brass,0,1.687,0,0.034,0.034,3.35);
  cyl(l,0xffd68c,0,3.398,0,0.422,0.71,0.84,30);
  cyl(l,cream,0,3.01,0,0.692,0.703,0.046);
  oval(l,brass,0,3.846,0,0.089,0.114,0.089);
  shade(l,0,0,0,1.9,1.16);
}

function doctor(p) {
  const doc=group(p,exitX+0.14,0,-0.89);
  const skin=0xd99570, hair=0x5c4238;
  for(const side of [-1,1]) {
    cyl(doc,teal,side*0.202,0.559,0,0.179,0.151,1.1);
    oval(doc,dark,side*0.202,0.127,0.092,0.196,0.137,0.289);
    oval(doc,cream,side*0.527,1.61,0,0.178,0.572,0.214).rotation.z=side*0.17;
    oval(doc,skin,side*0.611,1.101,0,0.134,0.186,0.161);
    oval(doc,skin,side*0.419,2.681,0,0.102,0.142,0.113);
    oval(doc,dark,side*0.18,2.716,0.402,0.048,0.061,0.037);
    mesh(doc,new T.TorusGeometry(0.148,0.017,6,24),dark,side*0.178,2.7,0.452);
  }
  box(doc,paper,0,1.515,0,0.928,1.483,0.577,0.19);
  pipe(doc,dark,0.023,[[-0.231,2.215,0.242],[-0.19,1.73,0.329],[0,1.61,0.333],[0.2,1.8,0.329],[0.246,2.218,0.254]]);
  oval(doc,teal,0,1.599,0.355,0.101,0.101,0.041);
  oval(doc,skin,0,2.706,0,0.45,0.539,0.431);
  oval(doc,hair,-0.05,3.087,-0.04,0.466,0.22,0.433);
  oval(doc,skin,0,2.579,0.439,0.073,0.078,0.079);
  pipe(doc,hair,0.017,[[-0.114,2.447,0.371],[0,2.417,0.377],[0.11,2.447,0.371]]);
  box(doc,dark,0,2.72,0.45,0.08,0.024,0.026);
}
const paper=0xfffcf6;

function xray(room,x) {
  const film=texture((ctx,w,h)=>{
    ctx.fillStyle="#113352";
    ctx.fillRect(0,0,w,h);
    ctx.lineJoin="round";
    ctx.lineCap="round";
    ctx.strokeStyle="#99eafb";
    ctx.lineWidth=11;
    ctx.shadowColor="#4bcce9";
    ctx.shadowBlur=15;
    ctx.beginPath();
    ctx.moveTo(132,170);ctx.lineTo(119,49);ctx.lineTo(212,101);
    ctx.quadraticCurveTo(256,89,300,101);
    ctx.lineTo(393,49);ctx.lineTo(380,170);
    ctx.bezierCurveTo(418,326,94,326,132,170);
    ctx.stroke();
    for(const side of [-1,1]) {
      ctx.beginPath();
      ctx.arc(256+side*56,176,26,0,Math.PI*2);
      ctx.stroke();
      for(let i=0;i<5;i++){
        ctx.beginPath();
        ctx.moveTo(256+side*14,289+28*i);
        ctx.quadraticCurveTo(256+side*(143+i*8),305+i*26,256+side*(97+i*9),375+i*30);
        ctx.stroke();
      }
    }
    ctx.fillStyle="#9fdfeb";
    for(let i=0;i<12;i++) ctx.fillRect(244,279+i*23,24,16);
    ctx.strokeStyle="#ffcb76";
    ctx.shadowColor="#ff8e4a";
    ctx.lineWidth=35;
    ctx.beginPath();
    ctx.moveTo(188,529);ctx.quadraticCurveTo(288,596,361,490);ctx.stroke();
    ctx.lineWidth=10;
    for(const [a,b] of [[169,516],[370,470]]) {
      ctx.beginPath();ctx.moveTo(a-9,b-11);ctx.lineTo(a+9,b+11);
      ctx.moveTo(a-10,b+10);ctx.lineTo(a+10,b-10);ctx.stroke();
    }
  },512,624);
  box(room,dark,x,3.8,-2.36,2.4,2.87,0.16,0.075);
  panel(room,new T.MeshBasicMaterial({map:film}),x,3.8,-2.27,2.19,2.67);
}

function supplies(room,x,shop) {
  const rack=group(room,x,2.66,-2.19);
  const frame=shop?oak:paper;
  box(rack,shop?0xad704f:0x539998,0,0.92,-0.234,3.09,1.98,0.09);
  for(const side of [-1,1]) box(rack,frame,side*1.53,0.93,0,0.108,2.04,0.61,0.04);
  for(let i=0;i<=2;i++) box(rack,frame,0,i*0.97,0,3.14,0.103,0.61,0.042);
  for(let i=0;i<12;i++) {
    const row=Math.floor(i/6), x=i%6*0.483-1.2;
    const c=[0x287a86,0xed9d51,0xe57565,0x68bfa2][(i+row)%4];
    const y=row*0.97+0.052;
    const h=0.56+((i*5)%4)*0.064;
    if(shop){
      box(rack,c,x,y+h/2,0,0.423,h,0.34,0.07);
      box(rack,cream,x,y+h,0,0.415,0.05,0.128);
      oval(rack,cream,x,y+0.32,0.17,0.135,0.124,0.014);
    }else{
      cyl(rack,paper,x,y+h/2,0,0.165,0.165,h,12);
      cyl(rack,c,x,y+h,0,0.145,0.145,0.118,12);
      box(rack,c,x,y+0.29,0.16,0.18,0.126,0.018);
    }
  }
}

function groomingStation(room,x) {
  const station=group(room,x,0,-2.03);
  box(station,paper,0,3.69,0,2.41,2.79,0.19,0.094);
  box(station,0x95c1d5,0,3.69,0.107,2.19,2.58,0.064);
  for(const side of [-1,1]) {
    for(let i=0;i<5;i++) oval(station,0xffe6a3,side*1.169,i*0.563+2.56,0.113,0.099,0.099,0.088);
    box(station,0xd1eff0,side*0.16,3.69,0.146,side===1?0.12:0.31,2.35,0.01).rotation.z=-0.48;
  }
  box(station,teal,0,0.48,0,2.87,0.84,0.94,0.21);
  box(station,paper,0,0.97,0,3.03,0.22,1.02,0.1);
  pipe(station,dark,0.046,[[1.21,1,0],[1.21,1.64,0],[0.92,1.7,0],[0.82,1.55,0]]);
}

function clinicDecor(room,s) {
  const c=s.chapter;
  box(room,paper,23.1,4.84,-2.32,1.32,1.32,0.172,0.083);
  box(room,0xe55747,23.1,4.84,-2.189,0.961,0.315,0.112);
  box(room,0xe55747,23.1,4.84,-2.189,0.315,0.961,0.118);
  for(const x of [3.23,9.12,15.1,19.5]) {
    if(Math.abs(x-c.window)<4.03) continue;
    if(s.index===8 && x<18) xray(room,x);
    else if(s.index===6) groomingStation(room,x);
    else if(s.index===5) portrait(room,x,3.83,1.64,x<8?"towel":"sink");
    else supplies(room,x,false);
  }
  for(const x of [0.12,6.12,13,21.5]) if(Math.abs(x-c.window)>3) plant(room,x,0,-1.49,1.08);
}

function cabin(room,s,panels) {
  const yellow=0xffbd19, leather=0x354356, trim=0x82919c;
  box(room,leather,7,3.8,-2.61,36,9,0.28);
  box(room,dark,7,-0.23,1.3,36,0.46,7.8);
  for(let i=0;i<30;i++) box(room,leather,7,0,0.24*i-2.36,36,0.023,0.093);
  box(room,yellow,7,-0.69,5.2,36,1.4,0.34,0.13);
  box(room,dark,7,-0.46,5.38,36,0.13,0.05);
  // A continuous skyline behind all three panes, with the door at the same scale.
  const panorama=view(true,true);
  panorama.map.repeat.x=1.48;
  mesh(room,new T.PlaneGeometry(11.76,3.48),panorama,5.63,3.81,-2.21);
  for(const [x,w] of [[1.63,3.85],[5.78,3.55],[9.69,3.56]]) {
    box(room,dark,x,3.81,-2.39,w+0.32,3.82,0.26,0.12);
    box(room,trim,x,1.96,-2.18,w+0.22,0.12,0.32,0.05);
    pipe(room,cream,0.063,[[x-0.44,5.77,-2.23],[x-0.39,5.54,-2.04],[x+0.39,5.54,-2.04],[x+0.44,5.77,-2.23]]);
    if(x!==s.chapter.window) {
      box(room,dark,x-0.98,3.6,-2.09,0.16,4.05,0.089).rotation.z=-0.38;
      box(room,trim,x-0.27,5.4,-2.03,0.38,0.22,0.14,0.05);
    }
  }
  box(room,yellow,7,6.18,-2.28,36,0.52,0.55,0.1);
  box(room,yellow,7,1.36,-2.29,36,0.65,0.15);
  for(let i=0;i<59;i++) box(room,dark,-2+i*0.319,1.52-i%2*0.32,-2.2,0.32,0.32,0.05);
  for(const x of [3.77,7.77,11.67]) box(room,leather,x,3.82,-2.16,0.34,4.23,0.25,0.091);
  cyl(room,trim,5.78,5.89,-1.98,0.053,0.053,4.82).rotation.z=Math.PI/2;
  s.curtains.forEach((c,i)=>panels.set(c,curtain(room.parent,c.x,s.chapter.colors[1],i?1:-1)));
  const wheel=group(room,11.35,2.52,-0.92);
  wheel.rotation.y=-0.56;
  mesh(wheel,new T.TorusGeometry(0.82,0.083,8,36),dark,0,0,0);
  for(const angle of [0,1.86,-1.86]) {
    const spoke=group(wheel);
    spoke.rotation.z=angle;
    box(spoke,dark,0,-0.39,0,0.115,0.79,0.089);
  }
  oval(wheel,leather,0,0,0,0.31,0.26,0.17);
  pipe(room,dark,0.13,[[0,0,-0.3],[0.2,2,-0.4],[0.95,5.97,-0.94]]);
  bake(room);
  return panels;
}

export function makeRoom(root,s) {
  const room=group(root), panels=new Map();
  const {chapter:c}=s;
  if(c.car) return cabin(room,s,panels);
  panel(room,c.clinic ? c.colors[0] : wallpaper(c.colors[0]),12,7,-2.52,40,16).castShadow=false;
  panel(room,floorPaint(c),12,0,10.4,40,28).rotation.x=-Math.PI/2;
  const trim = new T.Color(c.colors[0]).multiplyScalar(0.67).getHex();
  box(room,trim,12,0.69,-2.49,40,1.38,0.107);
  for(let i=-6;i<35;i++) box(room,trim,i,0.66,-2.427,0.041,1.31,0.059);
  for(const y of [0.102,1.36]) box(room,cream,12,y,-2.407,40,0.148,0.188);
  box(room,trim,12,6.51,-2.45,40,0.213,0.239);
  box(room,cream,12,6.39,-2.405,40,0.103,0.234);
  addWindow(room,s,panels);
  if(c.clinic) {
    clinicDecor(room,s);
  } else if(s.index===4) {
    for (const x of [2.4,5.73,14.55,18,21.4]) supplies(room,x,true);
  } else {
    for(const [x,photo] of [[1.46,"portrait"],[9.2,"floor"],[15,"towel"],[20,"sink"]]) {
      if(location.protocol==="file:" || s.title) continue;
      if(Math.abs(x-c.window)<3.35) continue;
      portrait(room,x,3.91,1.47,photo);
      if(x>3) portrait(room,x+1.49,3.59,0.91,"portrait");
    }
    for(const x of [0.04,11.44,17.41,24.7]) {
      if(Math.abs(x-c.window)>2.6) plant(room,x,0,-1.49,1.46);
    }
    for(const x of [6.8,12.41,18.42]) {
      if(Math.abs(x-c.window)>2.61 && Math.abs(x-(c.food??0))>1.8) lamp(room,x);
    }
  }
  if(c.doctor) doctor(room);
  bake(room);
  return panels;
}

export function exitModel(root,s) {
  const p=group(root,s.exitX,0,-0.91);
  const door=group(p);
  if(s.chapter.doctor) return door;
  if(s.chapter.car) {
    p.position.z=-2.04;
    box(p,dark,0,2.82,-0.22,2.46,5.78,0.26,0.11);
    door.position.set(-1.11,0,0);
    box(door,0xffbd19,1.11,2.8,0,2.28,5.55,0.23,0.11);
    box(door,dark,1.11,3.8,0.12,2.08,3.3,0.17,0.079);
    const glass=view(true,true);
    glass.map.repeat.x=0.235;
    mesh(door,new T.PlaneGeometry(1.86,3.1),glass,1.11,3.8,0.245);
    box(door,0x354356,1.11,1.02,0.14,2.08,1.83,0.21,0.1);
    box(door,cream,1.35,1.54,0.29,0.89,0.17,0.23,0.071);
    return door;
  }
  if(s.chapter.carrier) {
    p.position.z=0;
    box(p,dark,0,0.745,-0.55,1.91,1.36,0.1,0.049);
    for (const side of [-1,1]) box(p,teal,side*0.964,0.746,0,0.24,1.38,1.33,0.109);
    box(p,teal,0,0.088,0,2.17,0.165,1.35,0.08);
    box(p,teal,0,1.45,0,2.17,0.26,1.35,0.129);
    pipe(p,dark,0.064,[[-0.34,1.55,0],[-0.24,1.85,0],[0.24,1.85,0],[0.34,1.55,0]]);
    for(let i=-2;i<=2;i++) cyl(door,cream,i*0.342,0.738,0.72,0.022,0.022,1.21);
    door.position.y=1.36;
  } else {
    p.position.z=-2.15;
    box(p,cream,0,1.912,0,2.55,3.92,0.27,0.059);
    box(p,0x443446,0,1.82,0.153,2.26,3.67,0.069);
    door.position.set(-1.11,0,0.214);
    box(door,teal,1.11,1.82,0,2.22,3.64,0.168,0.058);
    for(const y of [1,2.68]) box(door,0x459e95,1.11,y,0.093,1.78,1.42,0.063,0.03);
    oval(door,brass,1.872,1.75,0.187,0.106,0.106,0.113);
  }
  return door;
}
