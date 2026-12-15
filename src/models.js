import * as T from "three";
import {group,mesh,box,oval,cyl,pipe,shade,bake,cream,dark,oak,brass,teal} from "./shapes.js";
const red = 0xd95342, paper = 0xfff9ed, blue = 0x5084ae;
const pair = [-1,1];

export function plant(root,x,y,z,scale = 1) {
  const p = group(root,x,y,z);
  p.scale.setScalar(scale);
  cyl(p,0xc46142,0,0.28,0,0.36,0.26,0.56);
  cyl(p,0xe68860,0,0.52,0,0.39,0.39,0.105);
  cyl(p,0x523332,0,0.573,0,0.332,0.332,0.025);
  for (let i=0;i<11;i++) {
    const stem = group(p,0,0.55,0);
    stem.rotation.y = i*2.4;
    stem.rotation.z = 0.13+i*0.115;
    const length = 1.28-i*0.062;
    cyl(stem,0x416945,0,length/2,0,0.014,0.024,length,6);
    const leaf = oval(stem,[0x326e50,0x50965c,0x72a957][i%3],0,length,0,0.225,0.47,0.055);
    leaf.rotation.z = 0.42;
    leaf.rotation.x = 0.25;
  }
}

function shoe(root,color) {
  const p = group(root,0,0,0);
  p.rotation.y = -0.3;
  box(p,paper,0,0.09,0,1.04,0.17,0.49,0.08);
  box(p,color,-0.05,0.228,0,0.96,0.24,0.47,0.12);
  box(p,color,-0.28,0.356,0,0.5,0.34,0.454,0.113);
  oval(p,dark,-0.29,0.52,0,0.162,0.023,0.163);
  for(let i=0;i<3;i++) {
    const x = -0.11+i*0.104;
    pipe(p,cream,0.021,[[x,0.314,0.215],[x,0.505-i*0.064,0],[x,0.308,-0.214]]);
    box(p,paper,x-0.18,0.262,0.236,0.049,0.148,0.014).rotation.z = -0.48;
  }
}

function cushion(p,x,y,z,color) {
  const pad = box(p,color,x,y,z,0.89,0.84,0.33,0.16);
  pad.rotation.x = -0.22;
  pad.rotation.z = x>0?-0.25:0.22;
  oval(p,cream,x,y,z+0.173,0.049,0.049,0.017);
}

function legs(p,w,h,depth,color = oak) {
  for(const x of pair) for(const z of pair) {
    cyl(p,color,x*(w/2-0.18),h/2,z*depth,0.09,0.059,h,12).rotation.z = -x*0.05;
  }
}

function cross(p,y,z,size) {
  box(p,red,0,y,z,size,size*0.33,0.036);
  box(p,red,0,y,z,size*0.33,size,0.036);
}

export function luggage(p,w,h,color) {
  box(p,color,0,h/2,0,w,h,0.87,0.14);
  box(p,dark,0,h*0.6,0,w+0.012,0.035,0.886,0.017);
  for(const side of pair) {
    box(p,0x7d4835,side*w*0.32,h/2,0,0.1,h+0.03,0.894,0.04);
    box(p,brass,side*w*0.32,h*0.6,0.458,0.137,0.14,0.028,0.012);
  }
  pipe(p,dark,0.039,[[-0.2,h,0],[-0.17,h+0.14,0],[0.17,h+0.14,0],[0.2,h,0]]);
}

export function makeObject(root,item,chapter) {
  const {kind,x,y,w,h} = item;
  const p = group(root,x,y,w ? 0 : y ? -0.23 : 0.56);
  const accent = chapter.colors[2];
  const wood = chapter.clinic ? 0x407a83 : oak;
  let height = h || 1;
  if (!["rug","mat","shelf","ledge"].includes(kind)) shade(p,0,0,0,w?w*1.36:1.55,w?2.45:0.96);
  switch(kind) {
    case "ledge":
      box(p,wood,0,h-0.085,-0.5,w,0.17,2.38,0.048);
      for(const side of pair) {
        box(p,brass,side*1.12,h-0.42,-1.56,0.11,0.71,0.11);
        box(p,brass,side*1.12,h-0.44,-1.23,0.095,0.12,0.94).rotation.x=-0.67;
      }
      break;
    case "books":
      for(let i=0;i<3;i++) {
        const row=group(p,0,i*0.19+0.095);
        row.rotation.y=(i-1)*0.13;
        box(row,[teal,red,blue][i],0,0,0,1.08,0.185,0.64,0.034);
        box(row,cream,0,0,0.028,1.026,0.117,0.606);
      }
      height=0.57;
      break;
    case "yarn":
      oval(p,red,0,0.36,0,0.36,0.36,0.36);
      for(let i=0;i<13;i++) {
        const thread=mesh(p,new T.TorusGeometry(0.355,0.014,5,30),0xff9a78,0,0.36,0);
        thread.rotation.set(i*0.3,i*0.71,0.4);
      }
      pipe(p,red,0.019,[[0,-0.001,0.1],[0.12,0.04,0.33],[0.5,0.033,0.41],[0.71,0.034,0.04]]);
      height=0.71;
      break;
    case "rack":
      for(const side of pair) box(p,wood,side*(w/2-0.092),h/2,0,0.164,h,1.21,0.048);
      for(const y of [0.19,0.71,h]) box(p,wood,0,y-0.071,0,w,0.142,1.29,0.048);
      for(let row=0;row<2;row++) for(const side of pair) {
        const bin=group(p,side*0.696,0.36+row*0.52,0);
        box(bin,[0x548987,0xc28357][row],0,0,0,1.287,0.342,1.18,0.06);
        box(bin,cream,0,0.116,0,1.32,0.105,1.206,0.03);
        box(bin,dark,0,-0.019,0.596,0.34,0.063,0.03);
      }
      break;
    case "pod":
      box(p,dark,0,0.71,-0.61,1.96,1.37,0.108,0.043);
      box(p,teal,0,h-0.115,0,w,0.23,1.52,0.108);
      box(p,teal,0,0.107,0,w,0.214,1.52,0.097);
      for(const side of pair) box(p,teal,side*0.897,0.72,0,0.205,1.34,1.51,0.1);
      for(let i=-2;i<=2;i++) cyl(p,cream,i*0.315,0.71,0.758,0.022,0.022,1.16);
      pipe(p,dark,0.058,[[-0.32,h,0],[-0.24,h+0.27,0],[0.24,h+0.27,0],[0.32,h,0]]);
      height=1.84;
      break;
    case "seat":
    case "sofa":
      legs(p,w,0.24,0.56);
      box(p,accent,0,0.45,0,w,0.54,1.68,0.154);
      box(p,accent,0,1.21,-0.72,w-0.09,1.42,0.44,0.213).rotation.x=-0.1;
      for(const side of pair) {
        box(p,accent,side*(w/2-0.222),0.812,0,0.465,0.97,1.74,0.223);
        box(p,accent,side*(w-0.88)/4,h-0.155,0.174,(w-0.92)/2,0.31,1.42,0.125);
        for(let i=0;i<3;i++) oval(p,0x9c5e40,side*(i+0.5)*(w-0.92)/6,1.485,-0.5,0.037,0.037,0.03);
      }
      if(kind==="seat") box(p,accent,0,2.1,-0.77,1.23,0.62,0.49,0.19);
      else {
        cushion(p,-1.03,h+0.395,-0.23,teal);
        cushion(p,1.03,h+0.395,-0.23,cream);
      }
      height = 2.04;
      break;
    case "mat":
      box(p,0x376f70,0,0.024,0.35,w,0.048,1.85);
      for(let i=-6;i<=6;i++) box(p,0x65a39a,i*0.24,0.055,0.35,0.126,0.028,1.59);
      height=0.076;
      break;
    case "rug":
      box(p,0xae4a39,0,0.016,0.45,w,0.032,2.86,0.014);
      box(p,0xf6c999,0,0.038,0.45,w-0.2,0.015,2.66);
      box(p,0xc26852,0,0.049,0.45,w-0.3,0.01,2.56);
      for(let i=-4;i<=4;i++) box(p,cream,i*0.36,0.066,1.47,0.17,0.015,0.17).rotation.y=0.78;
      height=0.18;
      break;
    case "bed":
      legs(p,w,0.89,0.66);
      box(p,wood,0,0.93,0,w,0.236,1.98,0.08);
      box(p,wood,-w/2+0.07,1.18,0,0.18,2.3,2.02,0.088);
      box(p,paper,0,h-0.228,0,w-0.13,0.456,1.97,0.17);
      box(p,accent,0.56,h-0.28,0,w-1.11,0.58,2.04,0.176);
      box(p,cream,-0.827,h-0.24,0,0.4,0.55,2.09,0.09);
      box(p,cream,-1.62,h+0.153,0,0.848,0.368,1.57,0.175).rotation.z=-0.15;
      height=h+0.43;
      break;
    case "cabinet":
    case "desk":
      legs(p,w,0.18,0.47);
      box(p,wood,0,h/2+0.055,0,w-0.08,h-0.11,1.27,0.046);
      box(p,cream,0,h-0.077,0,w,0.154,1.43,0.045);
      for(const side of pair) {
        box(p,chapter.clinic?0xb0e0df:0xd2915e,side*(w-0.14)/4,h/2,0.65,w/2-0.105,h-0.38,0.072,0.035);
        cyl(p,brass,side*0.168,h/2,0.73,0.058,0.058,0.097).rotation.x=Math.PI/2;
      }
      break;
    case "table":
    case "exam":
    case "bench":
      legs(p,w,h-0.1,0.549,kind==="exam"?0x80999d:wood);
      box(p,wood,0,h-0.177,0,w-0.18,0.191,1.19,0.05);
      box(p,kind==="table"?0xe2a467:accent,0,h-0.11,0,w,0.22,1.48,0.095);
      break;
    case "shelf":
      for(const side of pair) box(p,wood,side*(w/2-0.105),h/2,-0.32,0.17,h,1.28);
      box(p,wood,0,h-0.08,0,w,0.16,1.64);
      for(let row=0;row<3;row++) {
        const base = 0.15+row*0.74;
        box(p,wood,0,base-0.076,-0.32,w,0.15,1.28);
        for(let i=0;i<9;i++) {
          const size=0.42+0.06*((row+i)%4);
          box(p,[cream,teal,red,blue,brass][(i+row)%5],i*0.225-0.91,base+size/2,-0.143,0.21,size,0.64);
        }
      }
      break;
    case "scale":
      box(p,0x648086,0,h/2,0,w,h,1.1,0.09);
      box(p,0xc6e3dd,0,h,0,w-0.08,0.035,1);
      box(p,dark,0,h+0.032,-0.31,0.64,0.036,0.24);
      break;
    case "case":
    case "firstaid":
    case "bag":
      luggage(p,w||1.02,h||0.77,kind==="firstaid"?paper:0xaf5041);
      if(kind==="firstaid") cross(p,0.36,0.468,0.41);
      break;
    case "shoe":
      if(item.side) p.rotation.y=item.side<0?0:Math.PI;
      shoe(p,[red,blue,teal,0xe7812b,0x533860][item.pair??Math.round(x)%5]);
      height=0.59;
      break;
    case "pot":
      plant(p,0,0,0,0.68);
      height=1.26;
      break;
    case "pillow":
      cushion(p,0,0.432,0,cream);
      break;
    case "towel":
      for(let i=0;i<3;i++) box(p,[cream,teal,0xec946b][i],0,0.115+i*0.224,0,1.27,0.22,0.74,0.1);
      height=0.72;
      break;
    case "jar":
    case "bottle":
      cyl(p,teal,0,0.38,0,0.263,0.288,0.75);
      cyl(p,cream,0,0.38,0,0.282,0.299,0.36);
      cyl(p,red,0,0.79,0,0.28,0.28,0.12);
      if(kind==="bottle") box(p,cream,0.063,0.94,0,0.38,0.136,0.17,0.04);
      break;
    case "ball":
      oval(p,red,0,0.34,0,0.34,0.34,0.34);
      cyl(p,cream,0,0.34,0,0.346,0.346,0.106).rotation.z=0.56;
      height=0.7;
      break;
    case "screen":
    case "laptop":
      box(p,dark,0,0.045,0,1.23,0.086,0.78,0.04);
      box(p,dark,0,0.459,-0.31,1.23,0.84,0.104,0.047);
      box(p,0x69cce3,0,0.467,-0.25,1.12,0.71,0.02);
      for(let i=0;i<3;i++) box(p,cream,-0.148,0.6-i*0.12,-0.235,0.57-i*0.092,0.041,0.01);
      break;
    case "box":
      box(p,0xbf8656,0,0.41,0,1.06,0.82,0.89,0.045);
      box(p,0xe6b980,0,0.42,0,0.185,0.83,0.9);
      box(p,paper,0.29,0.53,0.46,0.31,0.2,0.02);
      break;
    case "roll":
    case "cup":
      cyl(p,kind==="roll"?paper:red,0,0.29,0,0.312,0.282,0.58);
      cyl(p,oak,0,0.58,0,kind==="roll"?0.106:0.274,0.108,0.015);
      if(kind==="cup") pipe(p,red,0.048,[[0.27,0.47,0],[0.495,0.32,0],[0.264,0.131,0]]);
      height=0.66;
      break;
    case "teddy":
      oval(p,oak,0,0.38,0,0.354,0.366,0.234);
      oval(p,oak,0,0.843,0,0.381,0.364,0.304);
      for(const side of pair) {
        oval(p,oak,side*0.29,1.098,0,0.141,0.141,0.11);
        oval(p,dark,side*0.139,0.9,0.28,0.038,0.049,0.036);
        oval(p,oak,side*0.27,0.164,0.185,0.157,0.16,0.21);
      }
      oval(p,cream,0,0.768,0.3,0.162,0.118,0.079);
      oval(p,dark,0,0.806,0.38,0.063,0.043,0.035);
      height=1.27;
      break;
    case "scope":
      box(p,cream,0,0.075,0,0.97,0.15,0.67,0.049);
      pipe(p,cream,0.13,[[0.16,0.09,0],[0.447,0.77,0],[0.018,1.1,0]]);
      cyl(p,dark,-0.043,1.17,0,0.083,0.152,0.76).rotation.z=-0.48;
      box(p,dark,-0.11,0.54,0,0.71,0.083,0.61);
      height=1.56;
      break;
  }
  bake(p);
  return {p,height};
}
