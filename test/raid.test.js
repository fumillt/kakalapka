import test from "node:test";
import assert from "node:assert/strict";
import {act, available, chapters, createRaid, exitX, names, nearby, step} from "../src/raid.js";

const dt = 1/120;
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
    const s=createRaid(i);
    if(s.trip) wait(s,15);
    assert.equal(s.water,50);
    assert.equal(s.y,0);
    assert.equal(act(s),"drink");
    assert.equal(s.water,100);
    wait(s,0.5);
    walkTo(s,exitX);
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
      if(top && s.y<top) jump(s,top>2);
      if(s.task || Math.abs(target.x-s.x)>0.33) continue;
      assert.equal(s.y,top);
      assert.equal(nearby(s),target);
      assert.equal(act(s),"mark");
      assert.equal(s.puddles.at(-1).y,top);
      assert.equal(act(s),undefined);
      wait(s,0.5);
    }
    assert.equal(s.bonus,0);
    assert.equal(s.score,s.targets.length);
    walkTo(s,exitX);
    assert.equal(nearby(s),"exit");
    if (s.chapter.carrier) jump(s,false);
    else assert.equal(act(s),"finish");
    assert.ok(s.finish>0);
  });

  test(chapter.title+" has two optional curtains",()=>{
    const s=createRaid(i);
    if(s.trip) wait(s,15);
    assert.equal(s.curtains.length,2);
    for(const curtain of s.curtains) {
      walkTo(s,curtain.x);
      assert.equal(nearby(s),curtain);
      for(let j=0;j<90;j++) step(s,dt,0,false,true);
      assert.ok(s.climbing && s.y>2);
      assert.equal(act(s),"bonus");
      assert.notEqual(nearby(s),curtain);
      wait(s,1.1);
    }
    assert.equal(s.score,0);
    assert.equal(s.bonus,2);
    assert.equal(s.water,38);
  });
}

test("water only refills at the bowl, waste costs water, an empty attempt leaves no puddle",()=>{
  const s=createRaid(0);
  walkTo(s,2.77);
  for(let i=0;i<8;i++){
    assert.equal(act(s),"splash");
    wait(s,0.5);
  }
  wait(s,20);
  assert.equal(s.water,2);
  assert.equal(act(s),"empty");
  assert.equal(s.puddles.length,8);
  walkTo(s,1.3);
  assert.equal(act(s),"drink");
  assert.equal(s.water,100);
});

test("a high shelf needs a second jump",()=>{
  const s=createRaid(1);
  wait(s,8);
  const shelf=s.surfaces.find(t=>t.kind==="shelf");
  walkTo(s,shelf.x);
  jump(s,false);
  assert.equal(s.y,0);
  jump(s,true);
  assert.equal(s.y,shelf.h);
});
