import {Box2, Vector2, MathUtils} from "three";

// Width and height of the loose objects in the same side view as the platforms.
const sizes={
  shoe:[1.05,0.51], yarn:[0.72,0.71], books:[1.14,0.57], pot:[0.58,1.18],
  cup:[0.62,0.61], laptop:[1.23,0.89], screen:[1.23,0.89], ball:[0.68,0.68],
  towel:[1.27,0.66], firstaid:[1.02,0.77], bag:[1.02,0.77], teddy:[0.74,1.2],
  jar:[0.56,0.83], bottle:[0.58,1], roll:[0.62,0.58], pillow:[0.84,0.84],
  box:[1.06,0.83], scope:[0.92,1.42]
};
const gravity=19;
const point=new Vector2();
export const saturation=12;

export function footprint(t) {
  const [w,h]=sizes[t.kind] || [t.w,t.h || 0.08];
  const bottom=t.kind==="ledge" ? t.h-0.15 : t.y;
  return new Box2(new Vector2(t.x-w/2,bottom),new Vector2(t.x+w/2,t.y+h));
}

export function emit(s,target,amount) {
  const cloth=target?.kind==="curtain";
  const startX=s.x-s.facing*0.56;
  const startY=s.y+(s.hidden?0.31:0.43);
  const endX=target?.w?MathUtils.clamp(s.x-s.facing*0.81,target.x-target.w*0.43,target.x+target.w*0.43):target?.x;
  const endY=cloth?Math.min(5.12,s.y+1.28):target?target.y+Math.min(s.y+0.22,target.h):0;
  const duration=0.29;
  const vx=target?(endX-startX)/duration:0.64*s.vx-2.55*s.facing;
  const vy=target?(endY-startY)/duration+gravity*duration/2:1.56;
  const scatter=Math.sin(s.time*27);
  const z=s.hidden?.kind==="pod"?0.24:s.y>0.4?0.72:1.72;
  s.drops.push({
    x:startX,y:startY,vx:vx+scatter*0.32,vy:vy+scatter*0.28,
    age:0,volume:amount,cloth:cloth?target:null,inside:s.hidden?.kind==="pod",
    z,z0:z,stream:s.streamId,aim:target
  });
}

// Keep a small number of local wet patches per model, including partial curtain hits.
function wet(s,t,x,y,amount,mark) {
  const patch=t.spots.find(p=>Math.hypot(p.x-x,p.y-y)<0.36);
  if(patch) patch.volume+=amount;
  else {
    if(t.spots.length===4) t.spots.shift();
    t.spots.push({x,y,volume:amount});
  }
  t.wet+=amount;
  if(t.kind!=="curtain" || t.wet+1e-6>=saturation) mark(s,t);
}

function deposit(s,d,surface,target) {
  const inside=d.inside && target?.kind==="pod";
  if(inside) surface=target;
  const y=inside?0.218:surface?.h || 0;
  const half=surface?surface.w/2-(inside?0.21:0):0;
  const min=surface?surface.x-half:0;
  const max=surface?surface.x+half:s.exitX+1.5;
  const x=MathUtils.clamp(d.x,min,max);
  // Split off a small rebound on impact. It uses the same collision rules
  // as the stream and takes its volume from the incoming drop.
  if(d.stream && !inside && d.y<=y+0.08 && d.vy<-1 && Math.cos(s.time*59)>0.42) {
    const side=Math.sin(s.time*41);
    const volume=d.volume*0.19;
    d.volume-=volume;
    s.drops.push({x,y:y+0.025,z:surface?0.57:1.75,age:0,volume,
      vx:side*2.15,vy:Math.min(-d.vy*0.42,2.1)});
  }
  let p=s.puddles.find(p=>p.y===y && Math.abs(p.x-x)<0.42 && p.surface===surface);
  if(!p) {
    if(s.puddles.length>=48) s.puddles.shift();
    p={x,y,min,max,surface,inside,r:0.05,volume:0,left:x,right:x,vx:0,open:true,targets:new Set()};
    s.puddles.push(p);
  }
  p.vx=(p.vx*p.volume+d.vx*d.volume*0.28)/(p.volume+d.volume);
  p.volume+=d.volume;
  p.open=true;
  if(target) p.targets.add(target);
}

// A drop and its visible bead share the same position. Test every short physics
// step before settling it, including drops aimed at empty space.
function moveDrop(s,d,dt,mark) {
  d.age+=dt;
  if(d.age<0) return true;
  const prevY=d.y;
  d.x+=d.vx*dt;
  d.y+=d.vy*dt-gravity*dt*dt/2;
  d.vy-=gravity*dt;
  if(d.cloth) {
    d.z=MathUtils.lerp(d.z0,-1.82,Math.min(1,d.age/0.29));
    if(d.age<0.29) return true;
    if(Math.abs(d.x-d.cloth.x)<0.52 && d.y>0 && d.y<5.78) {
      wet(s,d.cloth,d.x,d.y,d.volume,mark);
      if(d.cloth.wet<saturation) return false;
      d.cloth.runoff=(d.cloth.runoff||0)+d.volume;
      if(d.cloth.runoff<1.18) return false;
      d.volume=d.cloth.runoff;
      d.cloth.runoff=0;
      d.vx=0;
      d.vy=-0.65;
      d.stream=null;
      d.cloth=null;
      d.runoff=true;
    } else d.cloth=null;
    return true;
  }
  if(d.runoff) {
    if(d.y>0) return true;
    deposit(s,d,null,null);
    return false;
  }
  if(d.aim && !d.inside) d.z=MathUtils.lerp(d.z0,d.aim.y>0?0.27:0.94,Math.min(1,d.age/0.29));
  let support=null;
  for(const shelf of s.surfaces) {
    if(prevY>=shelf.h && d.y<=shelf.h && Math.abs(d.x-shelf.x)<=shelf.w/2 &&
      (!support || shelf.h>support.h)) support=shelf;
  }
  for(const t of s.props) {
    if(t.kind==="curtain") continue;
    if(t.kind==="pod" && !d.inside && support!==t) continue;
    // The stream starts in front of the props, not inside the neighbour behind the cat.
    if(d.aim && !support && d.age<0.17) continue;
    if(t.w && support!==t && t.h && d.z>1.2) continue;
    if(t.kind==="bed" && d.y<0.78 && !s.hidden) continue;
    if(!t.bounds.containsPoint(point.set(d.x,d.y)) && support!==t) continue;
    wet(s,t,d.x,Math.max(d.y,t.y),d.volume,mark);
    const base=support===t?t:s.surfaces.find(b=>b.h===t.y && Math.abs(t.x-b.x)<b.w/2);
    deposit(s,d,base||null,t);
    if(base && base!==t) wet(s,base,d.x,base.h,d.volume,mark);
    return false;
  }
  if(support || d.y<=0) {
    deposit(s,d,support,null);
    return false;
  }
  return d.age<2;
}

function spread(s,p,dt,mark) {
  // A thin film grows with volume. Friction arrests the horizontal impulse.
  const radius=Math.min(1.52,0.328*Math.sqrt(p.volume));
  p.vx*=Math.exp(-6*dt);
  p.x=MathUtils.clamp(p.x+p.vx*dt,p.min,p.max);
  p.r=MathUtils.damp(p.r,radius,3.9,dt);
  p.left=Math.max(p.min,p.x-p.r);
  p.right=Math.min(p.max,p.x+p.r);
  for(const t of s.props) {
    if(t.kind==="pod" || t.kind==="curtain" || t.kind==="ledge" || p.targets.has(t) ||
       p.right<t.bounds.min.x || p.left>t.bounds.max.x) continue;
    if(t.y!==p.y && t!==p.surface) continue;
    wet(s,t,MathUtils.clamp(p.x,t.bounds.min.x,t.bounds.max.x),p.y,p.volume,mark);
    p.targets.add(t);
  }
  if(Math.abs(p.r-radius)>0.01 || Math.abs(p.vx)>0.025) return;
  p.open=false;
  if(!p.surface || p.volume<(p.inside?9:1.3)) return;
  for(const side of [-1,1]) {
    const edge=side<0?p.min:p.max;
    if(Math.abs(p.x-edge)>=p.r-0.08) continue;
    const volume=p.volume*0.18;
    p.volume-=volume;
    p.r*=Math.sqrt(0.82);
    s.drops.push({x:edge+side*0.035,y:p.y,vx:side*0.56,vy:0,volume,age:0,z:0.86});
  }
}

export function flow(s,dt,mark) {
  // Keep newborn splashes for the next step without advancing them twice.
  if(s.drops.length) {
    const falling=s.drops;
    s.drops=[];
    for(const d of falling) if(moveDrop(s,d,dt,mark)) s.drops.push(d);
  }
  for(const p of s.puddles) if(p.open) spread(s,p,dt,mark);
}
