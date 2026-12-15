import test from "node:test";
import assert from "node:assert/strict";
import {act, chapters, createRaid, hide, step, extras, stopSpray} from "../src/raid.js";
import {emit} from "../src/fluid.js";

function advance(s,seconds,held=false) {
  for(let i=0;i<120*seconds;i++) step(s,1/120,0,false,false,held);
}

test("all primary props can take an actual hit from either direction",()=>{
  for(const [index] of chapters.entries()) {
    for(const [n] of createRaid(index).targets.entries()) for(const facing of [-1,1]) {
      const s=createRaid(index);
      s.owner=s.trip=null;
      const t=s.targets[n];
      s.x=t.x;
      s.facing=facing;
      if(t.kind==="pod") hide(s);
      else s.y=t.y+t.h;
      assert.equal(act(s),"spray");
      assert.ok(!t.marked && !t.spots.length);
      advance(s,0.5);
      assert.ok(t.marked && t.spots.length,chapters[index].title+": "+t.kind+" "+facing);
    }
  }
});

test("a free drop can hit an object in flight without aiming at it",()=>{
  const s=createRaid(0);
  s.x=6.36;
  emit(s,null,0.24);
  advance(s,0.25);
  assert.equal(s.score,1);
  assert.equal(s.targets[0].kind,"yarn");
  assert.ok(s.targets[0].marked && s.targets[0].spots[0].y>0);
});

test("a spreading pool reaches a previously dry item and cannot score twice",()=>{
  const s=createRaid(0);
  s.x=7.23;
  emit(s,null,5);
  advance(s,0.32);
  assert.equal(s.score,0);
  const p=s.puddles[0];
  const firstRadius=p.r;
  advance(s,1);
  assert.ok(p.r>firstRadius);
  assert.equal(s.score,1);
  assert.ok(p.targets.has(s.targets[0]));
  emit(s,null,1);
  advance(s,0.8);
  assert.equal(s.score,1);
});

test("a sofa spill flows over the edge with no extra volume or ongoing drain",()=>{
  const s=createRaid(0);
  s.owner=null;
  s.x=10.62;
  s.y=0.94;
  s.facing=-1;
  act(s);
  advance(s,1.1,true);
  stopSpray(s);
  const remaining=s.water;
  advance(s,2.4);
  assert.equal(s.water,remaining);
  assert.ok(!s.drops.length && !s.streaming);
  assert.ok(s.puddles.some(p=>p.y===0.94));
  assert.ok(s.puddles.some(p=>p.y===0 && p.x>10.95));
  assert.ok(Math.abs(s.puddles.reduce((n,p)=>n+p.volume,0)-s.spent)<1e-6);
});

test("a wet extra scores nothing until the liquid reaches a primary object",()=>{
  const s=createRaid(0);
  s.x=19.55;
  s.y=1.58;
  act(s);
  advance(s,0.4,true);
  const cup=s.props.find(p=>p.kind==="cup");
  assert.ok(cup.marked && cup.spots.length && cup.spots.length<=4);
  assert.equal(s.score,0);
  assert.ok(extras(s)>0);
  advance(s,0.8,true);
  assert.ok(s.targets.find(t=>t.kind==="laptop").marked);
  assert.equal(s.score,1);
});

test("inside the taxi carrier a small puddle stays in the tray",()=>{
  const s=createRaid(3);
  s.trip=null;
  s.x=3.14;
  assert.equal(act(s),"hide");
  act(s);
  advance(s,0.4,true);
  advance(s,2);
  assert.equal(s.score,1);
  assert.ok(s.puddles.length && s.puddles.every(p=>p.inside && p.y>0));
});
