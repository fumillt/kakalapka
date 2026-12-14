import test from "node:test";
import assert from "node:assert/strict";
import {act, chapters, createRaid, exitX, nearby, step} from "../src/raid.js";
import {restore,record} from "../src/progress.js";

function advance(s,seconds,dir=0,gas=false,brake=false) {
  for(let i=0;i<120*seconds;i++) step(s,1/120,dir,false,gas,brake);
}

test("only rooms 3–5 have a housekeeper",()=>{
  assert.deepEqual(chapters.map((c,i)=>createRaid(i).owner?i+1:null).filter(Boolean),[3,4,5]);
});

test("dinner cannot block cleanup, a washed rug can be marked again for an award",()=>{
  const s=createRaid(2);
  const save=restore();
  advance(s,2.1);
  s.x=5;
  assert.equal(act(s),"mark");
  advance(s,7.3);
  assert.equal(s.task.type,"meal");
  assert.ok(s.owner.target);
  assert.equal(act(s),undefined);
  advance(s,1.3,-1);
  assert.ok(s.task.ready);
  assert.equal(s.score,0);
  assert.equal(s.puddles.length,0);
  assert.equal(s.water,36);
  advance(s,3);
  assert.equal(s.task,null);
  assert.equal(s.meals,1);
  s.x=5;
  assert.equal(act(s),"mark");
  assert.equal(s.water,22);
  assert.ok(record(save,s,"mark").includes("Я тут только что мыл!"));
  advance(s,20);
  assert.equal(s.owner.wiped,2);
  assert.equal(act(s),"mark");
  advance(s,30);
  assert.equal(s.score,1);
  assert.equal(s.owner.left,0);
});

test("both curtains buy time and the owner never removes a curtain",()=>{
  const s=createRaid(2);
  s.x=5;
  act(s);
  for(const c of s.curtains) {
    advance(s,0.5);
    s.x=c.x;
    assert.equal(act(s),"bonus");
  }
  advance(s,10);
  assert.equal(s.score,1);
  advance(s,8);
  assert.equal(s.score,0);
  assert.equal(s.puddles.length,2);
  assert.equal(s.bonus,2);
  assert.ok(s.curtains.every(c=>c.marked));
});

test("cleaning relocks the exit; after a finish time and progress are frozen",()=>{
  const s=createRaid(2);
  act(s);
  for(const t of s.targets) {
    advance(s,0.6);
    s.x=t.x;
    s.y=t.y;
    assert.equal(act(s),"mark");
  }
  s.x=exitX;
  advance(s,0.75);
  assert.equal(nearby(s),"exit");
  advance(s,5.1);
  assert.notEqual(nearby(s),"exit");
  advance(s,6);
  s.x=5;
  assert.equal(act(s),"mark");
  advance(s,0.5);
  s.x=exitX;
  assert.equal(act(s),"finish");
  const t=s.time;
  advance(s,40);
  assert.equal(s.time,t);
  assert.equal(s.owner.wiped,1);
  assert.equal(s.score,s.targets.length);
});

test("laser has a catch window and releases input on a miss",()=>{
  const s=createRaid(1);
  advance(s,5.25);
  assert.equal(s.task.type,"laser");
  assert.equal(act(s),undefined);
  advance(s,0.62);
  assert.equal(act(s),"catch");
  assert.equal(s.caught,1);
  advance(s,32);
  assert.equal(s.task,null);
  assert.ok(s.events.includes("miss"));
});

test("both kinds of scratch consume no water and persist as one achievement",()=>{
  const s=createRaid(0),save=restore();
  s.x=8.9;
  act(s);
  advance(s,0.4);
  assert.equal(act(s),"scratch");
  advance(s,1.3);
  s.x=s.chapter.post;
  assert.equal(act(s),"scratch");
  advance(s,1.3);
  assert.deepEqual(s.scratched,["sofa","post"]);
  assert.equal(s.spent,14);
  for(const event of s.events) record(save,s,event);
  assert.ok(restore(JSON.parse(JSON.stringify(save))).earned.includes("scratch"));
});

test("taxi steering, gas, braking and collisions affect the drive",()=>{
  const s=createRaid(3);
  advance(s,0.33,-1,true);
  assert.ok(s.trip.speed>18 && s.trip.lane===-1);
  advance(s,1,0,false,true);
  assert.ok(s.trip.speed<9);
  advance(s,13,0,true);
  assert.equal(s.trip,null);
  assert.equal(s.hits,1);
  assert.equal(act(s),"drink");
});

test("previous players retain their curtain pairs and all ten rooms give the full award",()=>{
  const save=restore({gold:[0,1,1,17],unlocked:3,index:3,sound:false});
  assert.deepEqual(save.gold,[0,1]);
  assert.equal(save.sound,false);
  for(let i=0;i<10;i++) {
    const s=createRaid(i);
    s.bonus=2;
    record(save,s,"bonus");
    assert.ok(!save.earned.includes("all"));
    record(save,s,"win");
  }
  assert.ok(save.earned.includes("all"));
  assert.equal(save.index,0);
});
