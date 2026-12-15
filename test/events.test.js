import test from "node:test";
import assert from "node:assert/strict";
import {act, chapters, createRaid, canExit, hide, nearby, step, tripLength} from "../src/raid.js";
import {restore,record} from "../src/progress.js";

function advance(s,seconds,dir=0,gas=false,brake=false) {
  for(let i=0;i<120*seconds;i++) step(s,1/120,dir,false,gas,brake);
}

test("the owner walks the entire apartment and does not follow into the clinic",()=>{
  assert.deepEqual(chapters.map((c,i)=>createRaid(i).owner?i+1:null).filter(Boolean),[1,2,3,4,5]);
  const s=createRaid(0);
  advance(s,8.5);
  assert.ok(s.owner.x>22 && !s.owner.angry);
  advance(s,11);
  assert.ok(s.owner.x<2 && !s.owner.angry);
});

test("detection, chase, capture and cleanup; a washed rug can be marked again",()=>{
  const s=createRaid(2);
  const save=restore();
  s.x=5;
  assert.equal(act(s),"spray");
  assert.equal(s.score,0);
  advance(s,0.5);
  assert.equal(s.score,1);
  assert.ok(s.owner.angry && s.owner.mode==="notice");
  advance(s,1.14);
  assert.equal(s.owner.mode,"chase");
  advance(s,0.4);
  assert.equal(s.owner.mode,"carry");
  assert.equal(act(s),undefined);
  advance(s,2.6);
  assert.equal(nearby(s),"water");
  assert.equal(s.score,0);
  assert.equal(s.puddles.length,0);
  assert.equal(s.owner.angry,false);
  s.x=5;
  act(s);
  advance(s,0.55);
  assert.ok(record(save,s,"mark").includes("Я тут только что мыл!"));
  advance(s,23);
  assert.equal(s.owner.wiped,2);
  s.x=5;
  act(s);
  advance(s,30);
  assert.equal(s.score,1);
  assert.equal(s.owner.left,0);
});

test("dinner cannot block cleanup or consume water",()=>{
  const s=createRaid(2);
  advance(s,8.45);
  s.x=5;
  s.owner.x=7;
  act(s);
  advance(s,0.96);
  assert.equal(s.task.type,"meal");
  assert.ok(s.owner.target);
  assert.equal(act(s),undefined);
  advance(s,2.95,-1);
  assert.ok(s.task.ready);
  assert.equal(s.score,0);
  advance(s,1.2);
  assert.equal(s.task,null);
  assert.equal(s.meals,1);
  assert.equal(s.water,49.76);
});

for(const kind of ["bed","curtain"]) test("escape using "+kind,()=>{
  const s=createRaid(2);
  s.x=5;
  act(s);
  advance(s,0.65);
  assert.equal(s.owner.mode,"notice");
  s.x=s.props.find(p=>p.kind===kind).x;
  assert.equal(hide(s),"hide");
  advance(s,4.2);
  assert.ok(s.events.includes("escape"));
  assert.equal(s.owner.catches,0);
  assert.equal(s.owner.wiped,1);
  assert.equal(s.hidden.kind,kind);
  assert.equal(hide(s),"leave");
  assert.ok(!s.hidden && s.grace>0);
});

test("both curtains buy time and the owner never removes a curtain",()=>{
  const s=createRaid(2);
  s.owner.next=4;
  for(const c of s.curtains) {
    s.x=c.x;
    act(s);
    advance(s,1.16,0,false,true);
    advance(s,0.4);
  }
  assert.equal(s.bonus,2);
  assert.ok(s.owner.next>s.time+11);
  advance(s,10);
  assert.equal(s.owner.wiped,0);
  advance(s,12);
  assert.ok(s.curtains.every(c=>c.marked));
});

test("cleaning relocks the exit; after a finish time and progress are frozen",()=>{
  const s=createRaid(2);
  s.owner.next=3;
  for(const target of s.targets.slice(0,3)) {
    s.x=target.x;
    s.y=target.h+target.y;
    act(s);
    advance(s,0.55);
  }
  assert.ok(canExit(s));
  s.x=s.exitX;
  s.y=0;
  assert.equal(nearby(s),"exit");
  s.owner.x=4;
  s.owner.dir=-1;
  s.nextMeal=Infinity;
  advance(s,13);
  assert.equal(s.owner.wiped,1);
  assert.notEqual(nearby(s),"exit");
  const missing=s.targets.slice(0,3).find(t=>!t.marked);
  s.x=missing.x;
  s.y=missing.y+missing.h;
  act(s);
  advance(s,0.55);
  s.x=s.exitX;
  s.y=0;
  assert.equal(act(s),"finish");
  const t=s.time;
  advance(s,40);
  assert.equal(s.time,t);
  assert.equal(s.owner.wiped,1);
  assert.equal(s.score,3);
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
  assert.equal(s.spent,0.24);
  for(const event of s.events) record(save,s,event);
  assert.ok(restore(JSON.parse(JSON.stringify(save))).earned.includes("scratch"));
});

test("taxi steering, gas, braking and collisions affect the drive",()=>{
  const s=createRaid(3);
  advance(s,0.33,-1,true);
  assert.ok(s.trip.speed>18 && s.trip.lane===-1);
  advance(s,1,0,false,true);
  assert.ok(s.trip.speed<9);
  advance(s,3,0,true);
  assert.equal(s.trip.lives,2);
  assert.equal(s.trip.hits,1);
  advance(s,15,0,true);
  assert.ok(s.trip.failed);
  assert.equal(s.trip.lives,0);
  assert.equal(s.events.filter(e=>e==="crash").length,1);
  assert.ok(!s.events.includes("arrive"));
});

test("a successful drive stops at red before opening the short car interior",()=>{
  const s=createRaid(3);
  for(let i=0;i<120*40 && !s.trip.stop;i++) {
    // Stay right, change into the middle before each right-hand cone.
    const d=s.trip.distance;
    const lane=[95,157,281].some(x=>d>x-14 && d<x+3)?0:1;
    step(s,1/120,lane-s.trip.lane,false,false);
  }
  assert.equal(s.trip.distance,tripLength);
  assert.equal(s.trip.speed,0);
  assert.equal(s.trip.lives,3);
  assert.ok(s.events.includes("red"));
  advance(s,1.7);
  assert.ok(s.trip);
  advance(s,0.6);
  assert.equal(s.trip,null);
  assert.equal(s.hits,0);
  assert.ok(s.exitX<14 && s.events.includes("arrive"));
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
    s.score=Math.ceil(s.targets.length/2);
    record(save,s,"win");
    assert.ok(!save.earned.includes("all"));
    s.score=s.targets.length;
    record(save,s,"win");
  }
  assert.ok(save.earned.includes("all"));
  assert.equal(save.index,0);
});
