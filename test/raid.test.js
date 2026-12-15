import test from "node:test";
import assert from "node:assert/strict";
import {act, available, chapters, createRaid, hide, names, nearby, step, coverage, canExit} from "../src/raid.js";

const dt = 1/120;
// Test the layout independently; event tests exercise the moving owner and taxi.
function room(index) {
  const s=createRaid(index);
  s.owner=s.trip=null;
  s.nextMeal=s.nextLaser=Infinity;
  return s;
}

function spray(s,seconds) {
  assert.equal(act(s),"spray");
  for(let i=1;i<seconds/dt;i++) step(s,dt,0,false,false,true);
  wait(s,0.5);
}

function wait(s, seconds) {
  for(let i=0;i<seconds/dt;i++) step(s,dt,0,false,false);
}

// Stop a little early so that the last few frames of deceleration line up with the prop.
function walkTo(s,x) {
  for(let i=0;i<1800;i++) {
    const dir=Math.abs(s.x-x)>0.302?Math.sign(x-s.x):0;
    if(!s.task && !dir && !s.vx && s.grounded) return;
    step(s,dt,dir,false,false);
  }
  assert.fail(`missed ${x} at ${s.x}`);
}

function jump(s,twice) {
  step(s,dt,0,true,false);
  if(twice) {
    wait(s,0.36);
    step(s,dt,0,true,false);
  }
  wait(s,1.3);
}

for(const [i,chapter] of chapters.entries()) {
  test(chapter.title+" is finishable without curtains",()=>{
    const s=room(i);
    assert.equal(s.water,50);
    assert.equal(s.y,0);
    assert.equal(act(s),"drink");
    assert.equal(s.water,100);
    wait(s,0.5);
    walkTo(s,s.exitX);
    assert.notEqual(nearby(s),"exit");
    if (s.chapter.carrier) jump(s,false);
    assert.equal(s.finish,0);
    for(let n=0;n<24 && s.score<s.targets.length;n++) {
      if(s.water<14) {
        walkTo(s,1.3);
        assert.equal(act(s),"drink");
        wait(s,0.5);
      }
      const target=s.targets.find(t=>available(s,t));
      assert.ok(names[target.kind]);
      walkTo(s,target.x);
      const top=target.y+target.h;
      if(target.kind==="pod") {
        assert.equal(nearby(s),"enter");
        assert.equal(act(s),"hide");
        spray(s,0.18);
        assert.ok(target.marked);
        assert.equal(hide(s),"leave");
        continue;
      }
      if(top && s.y<top) jump(s,top>2);
      if(s.task || Math.abs(target.x-s.x)>0.33) continue;
      assert.equal(s.y,top);
      assert.equal(nearby(s),target);
      spray(s,0.18);
      assert.ok(target.marked,target.kind);
      assert.ok(s.puddles.some(p=>p.y===top && p.targets.has(target)),target.kind);
    }
    assert.equal(s.bonus,0);
    assert.equal(s.score,s.targets.length);
    assert.equal(coverage(s),100);
    walkTo(s,s.exitX);
    assert.equal(nearby(s),"exit");
    if (s.chapter.carrier) jump(s,false);
    else assert.equal(act(s),"finish");
    assert.ok(s.finish>0);
  });

  test(chapter.title+" has two optional curtains",()=>{
    const s=room(i);
    assert.equal(s.curtains.length,2);
    for(const curtain of s.curtains) {
      walkTo(s,curtain.x);
      assert.equal(nearby(s),curtain);
      for(let j=0;j<90;j++) step(s,dt,0,false,true);
      assert.ok(s.climbing && s.y>2);
      spray(s,0.3);
      assert.ok(!curtain.marked && curtain.spots.length);
      spray(s,0.81);
      assert.ok(curtain.marked);
      assert.notEqual(nearby(s),curtain);
      wait(s,1.1);
    }
    assert.equal(s.bonus,2);
    assert.ok(22<s.water && s.water<24);
  });
}

test("water only refills at the bowl, waste costs water, an empty attempt leaves no puddle",()=>{
  const s=room(0);
  walkTo(s,2.77);
  spray(s,0.5);
  assert.equal(s.spent,6);
  assert.equal(s.water,44);
  assert.ok(!s.streaming && !s.drops.length && s.puddles.length);
  wait(s,20);
  assert.equal(s.water,44);
  spray(s,6);
  assert.equal(s.water,0);
  const count=s.puddles.length;
  assert.equal(act(s),"empty");
  assert.equal(s.puddles.length,count);
  walkTo(s,1.3);
  assert.equal(act(s),"drink");
  assert.equal(s.water,100);
});

test("a high shelf needs a second jump",()=>{
  const s=room(7);
  wait(s,8);
  const shelf=s.surfaces.find(t=>t.kind==="shelf");
  walkTo(s,shelf.x);
  jump(s,false);
  assert.equal(s.y,0);
  jump(s,true);
  assert.equal(s.y,shelf.h);
});

test("exit rounds the required count up and ignores every bonus",()=>{
  for(const [i] of chapters.entries()) {
    const s=room(i);
    s.x=s.exitX;
    s.bonus=2;
    s.score=Math.ceil(s.targets.length/2)-1;
    assert.ok(!canExit(s));
    assert.notEqual(nearby(s),"exit");
    s.score++;
    assert.ok(canExit(s));
    assert.equal(nearby(s),"exit");
    assert.equal(coverage(s),Math.round(s.score*100/s.targets.length));
  }
});
