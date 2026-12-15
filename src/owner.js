// Patrol, notice, pursue, then mop. A clean-up is tied to the actual spill,
// so the owner cannot erase an unrelated object on the other side of the room.
function walk(o,x,speed,dt) {
  const d=x-o.x;
  if(Math.abs(d)<0.05) {
    o.speed=0;
    return true;
  }
  o.dir=Math.sign(d);
  o.speed=speed;
  o.x+=o.dir*Math.min(speed*dt,Math.abs(d));
  return false;
}

function resume(o,until) {
  o.angry=false;
  o.mode="patrol";
  o.next=until;
  o.target=null;
  o.speed=0;
  o.wipe=0;
}

export function distract(s) {
  if(s.owner) resume(s.owner,s.time+12);
}

function nearest(s) {
  const o=s.owner;
  let best=null, distance=3.85;
  for(const p of s.puddles) {
    const d=Math.abs(o.x-p.x);
    if(d>distance || p.seen || p.volume<0.18) continue;
    best=p;
    distance=d;
  }
  return best;
}

function mop(s,o) {
  const p=o.target;
  const item=[...p.targets].find(t=>t.required && t.marked);
  if(item) {
    item.marked=false;
    item.spots=[];
    item.wet=0;
    s.score--;
    o.last=item.kind;
    o.wiped++;
    o.left--;
    s.events.push("clean");
  } else s.events.push("wipe");
  s.puddles=s.puddles.filter(q=>q!==p && !(item && q.targets.has(item)));
  resume(o,s.time+8);
}

export function patrol(s,dt) {
  const o=s.owner;
  if(!o) return false;
  if(o.mode==="carry") {
    const done=walk(o,2.12,6.5,dt);
    s.x=o.x;
    s.y=1.46;
    if(done) {
      s.y=0;
      s.vx=s.vy=0;
      s.grounded=true;
      s.jumps=2;
      s.grace=3;
      o.mode="clean";
    }
    return true;
  }
  if(o.mode==="patrol") {
    if(walk(o,o.dir>0?s.exitX-0.3:1.55,1.94,dt)) o.dir*=-1;
    if(s.time<o.next) return false;
    o.target=nearest(s);
    if(!o.target) return false;
    o.target.seen=true;
    o.mode="notice";
    o.speed=0;
    o.angry=true;
    o.until=s.time+1.3;
    s.events.push("noticed");
  }
  if(o.mode==="notice" && s.time>=o.until) {
    o.mode="chase";
    o.until=s.time+4.7;
    s.events.push("chase");
  }
  if(o.mode==="chase") {
    if(s.hidden || s.time>=o.until || s.task?.type==="meal") {
      if(s.hidden) s.events.push("escape");
      o.mode="clean";
    } else {
      walk(o,s.x,s.index<2?3.15:4.05,dt);
      if(Math.abs(o.x-s.x)<0.62 && s.y<1.14 && !s.grace && !s.task) {
        o.catches++;
        o.mode="carry";
        s.vx=s.vy=0;
        s.climbing=s.jumping=s.grounded=false;
        s.events.push("caught");
        return true;
      }
    }
  }
  if(o.mode==="clean") {
    if(!o.left || !s.puddles.includes(o.target)) {
      resume(o,s.time+9);
    } else if(walk(o,o.target.x,4.4,dt)) {
      o.wipe=(o.wipe||0)+dt;
      if(o.wipe>=1.45) mop(s,o);
    }
  }
  return false;
}
