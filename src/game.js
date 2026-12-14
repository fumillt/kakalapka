import {createIcons, ArrowLeft, ArrowRight, Blinds, ChevronsUp, Droplet, Droplets, Gem, Pause, Volume2, VolumeX, createElement} from "lucide";
import {act, bowlX, chapters, cost, createRaid, curtainAt, exitX, names, nearby, step} from "./raid.js";
import {makeView} from "./view.js";

const el = id => document.getElementById(id);
createIcons({nameAttr:"data-icon",icons:{ArrowLeft,ArrowRight,Blinds,ChevronsUp,Droplet,Droplets,Gem,Pause,Volume2}});
const menu = el("menu");
const actions = document.querySelectorAll("[data-key]");
const jump = el("jump").querySelector("span");
const action = el("action").querySelector("span");
const keymap = {ArrowLeft:"left",KeyA:"left",ArrowRight:"right",KeyD:"right",ArrowUp:"jump",Space:"jump",KeyW:"jump",KeyE:"action"};
const inputs = new Map();
const held = name => [...inputs.values()].includes(name);
const saveKey = "kakalapka-3d";
let save = {index:0,unlocked:0,gold:[],sound:true};
try {
  const data = JSON.parse(localStorage.getItem(saveKey));
  if (data && chapters[data.index] && chapters[data.unlocked] && Array.isArray(data.gold)) save=data;
} catch {}
function persist() {
  try { localStorage.setItem(saveKey,JSON.stringify(save)); } catch {}
}

let s, view, audio, dialogMode, telegram;
let jumpTap=false, lastTime=0, feedback="", until=0;
function connect() {
  telegram=window.Telegram?.WebApp;
  if (!telegram?.initData && !location.hash.includes("tgWebApp")) return;
  const sync=()=>{
    if(telegram.viewportHeight) document.documentElement.style.setProperty("--app-height",telegram.viewportHeight+"px");
  };
  telegram.ready();
  telegram.expand();
  telegram.disableVerticalSwipes?.();
  telegram.onEvent?.("viewportChanged",sync);
  sync();
}
if(window.Telegram) connect();
else document.querySelector("script[async]").addEventListener("load",connect);

function soundIcon() {
  el("sound").replaceChildren(createElement(save.sound?Volume2:VolumeX));
  el("sound").title=save.sound?"Выключить звук":"Включить звук";
  el("sound").setAttribute("aria-label",el("sound").title);
}
function tone(hz,end,duration=0.15) {
  if(!save.sound || !window.AudioContext) return;
  audio ??= new AudioContext();
  if(audio.state==="suspended") audio.resume().catch(()=>{});
  const t=audio.currentTime;
  const note=audio.createOscillator(), gain=audio.createGain();
  note.frequency.setValueAtTime(hz,t);
  note.frequency.exponentialRampToValueAtTime(end,t+duration);
  gain.gain.setValueAtTime(0.06,t);
  gain.gain.exponentialRampToValueAtTime(0.0001,t+duration);
  note.connect(gain).connect(audio.destination);
  note.start(t);
  note.stop(t+duration);
}
el("sound").onclick=()=>{
  save.sound=!save.sound;
  soundIcon();
  persist();
  tone(480,720);
};

function say(text, duration=1.1) {
  feedback=text;
  until=s.time+duration;
}
function label(element,text) {
  if(element.textContent!==text) element.textContent=text;
}

function guide(target) {
  if(s.finish) return s.chapter.doctor?"Ой.":"Поехали!";
  if(target==="exit") return s.chapter.doctor?"Врач ждёт":s.chapter.carrier?"А вдруг там сыр?":"Дверь открыта";
  if(s.time<until) return feedback;
  if(target==="water") return s.water===100?"Полный бак!":"Миска с водой";
  if(target?.kind==="curtain") return s.water<6?"За водой ←":"Бонус · штора";
  if(s.score===s.targets.length) return s.chapter.doctor?"К врачу →":s.chapter.carrier?"В переноску →":"К выходу →";
  if(s.water<cost) return "К миске за водой ←";
  if(target) return names[target.kind];
  const next = s.targets.filter(item=>!item.marked).sort((a,b)=>Math.abs(a.x-s.x)-Math.abs(b.x-s.x))[0];
  const name=names[next.kind];
  if(Math.abs(next.x-s.x)<1.25 && s.y<next.y) return next.y>2?"Двойной прыжок ↑":name+" ↑";
  return next.x>s.x ? name+" →" : "← "+name;
}
function hud() {
  const target=nearby(s);
  label(el("score"),s.score+" / "+s.targets.length);
  label(el("bonus"),s.bonus+" / 2");
  label(el("water"),s.water+"%");
  el("fill").style.width=s.water+"%";
  label(jump,curtainAt(s)?"Ползти":!s.grounded && s.jumps?"Ещё!":"Прыг");
  const exitLabel=s.chapter.doctor?"Фокус":s.chapter.carrier?"Залезть":"Выйти";
  label(action,target==="water"?"Пить":target==="exit"?exitLabel:"Обоссать");
  el("action").classList.toggle("drink",target==="water");
  label(el("message"),guide(target));
}
function doAction() {
  const event=act(s);
  if (!event) return;
  if(event==="empty") {
    say("Сухо. К миске ←");
    tone(155,76);
  } else if(event==="drink") {
    say("Буль-буль!");
    tone(300,811,0.27);
  } else if(event==="finish") {
    resetInput();
    tone(390,980,0.5);
  } else if(event==="bonus") {
    if(s.bonus===2) {
      if(!save.gold.includes(s.index)) save.gold.push(s.index);
      persist();
      say("Золотой ошейник!",1.6);
    } else say("Осталась вторая штора!");
    tone(628,1256,0.3);
  } else {
    tone(530,210);
    say(event==="mark"?["Моё!","Так и было.","Тут я была.","Теперь пахнет домом."][s.score%4]:"Мимо. Зато от души.",0.72);
  }
  hud();
}

function resetInput() {
  inputs.clear();
  jumpTap=false;
  actions.forEach(button=>button.classList.remove("held"));
}
function start(index) {
  resetInput();
  menu.close();
  s=createRaid(index);
  save.index=index;
  persist();
  view.load(s);
  label(el("level"),(index+1)+" / "+chapters.length+" · "+s.chapter.title);
  say(s.chapter.line,4.6);
  hud();
  lastTime=performance.now();
}
function show(mode) {
  resetInput();
  dialogMode=mode;
  const won=mode==="won", map=mode==="map", last=s.index===chapters.length-1;
  el("heading").textContent=map?"Уровни":won?(last?"Когти при мне!":s.chapter.title):"Перерыв на сон";
  el("story").textContent=map?"Золотые ошейники · "+save.gold.length+" / "+chapters.length:
    won?s.chapter.end:s.chapter.line;
  el("tips").hidden=mode!=="pause";
  el("levels").hidden=!map;
  el("choose").hidden=map;
  el("restart").hidden=map;
  if(map) {
    el("levels").replaceChildren();
    chapters.forEach((c,i)=>{
      const button=document.createElement("button");
      button.classList.toggle("current",s.index===i);
      button.textContent=(i+1)+". "+c.title;
      if(save.gold.includes(i)) button.append(" ★");
      button.disabled=i>save.unlocked;
      button.onclick=()=>start(i);
      el("levels").append(button);
    });
  }
  el("primary").textContent=won?(last?"Ещё один рейд":"Дальше"):map?"Назад":"Продолжить";
  if(!menu.open) menu.showModal();
}
function resume() {
  if(dialogMode==="map") show(s.finish?"won":"pause");
  else if(dialogMode==="won") start((s.index+1)%chapters.length);
  else {
    menu.close();
    lastTime=performance.now();
  }
}
function pause(mode) {
  if(s && !s.finish && !menu.open) show(mode);
}
el("pause").onclick=()=>pause("pause");
el("map").onclick=()=>pause("map");
el("primary").onclick=resume;
el("choose").onclick=()=>show("map");
el("restart").onclick=()=>start(s.index);
menu.oncancel=e=>{e.preventDefault(); if(dialogMode!=="won") resume();};

function press(id,key) {
  if(!s || menu.open || s.finish || inputs.has(id)) return;
  inputs.set(id,key);
  if(key==="action" || s.time>1.8) until=0;
  if(key==="jump") {
    jumpTap=true;
    tone(225,542);
  }
  if(key==="action") doAction();
  actions.forEach(b=>b.classList.toggle("held",held(b.dataset.key)));
}
function release(id) {
  inputs.delete(id);
  actions.forEach(b=>b.classList.toggle("held",held(b.dataset.key)));
}
for(const button of actions) {
  button.onpointerdown=e=>{
    e.preventDefault();
    button.setPointerCapture(e.pointerId);
    press(e.pointerId,button.dataset.key);
    try {
      if(telegram?.HapticFeedback && telegram.initData) telegram.HapticFeedback.impactOccurred("light");
      else navigator.vibrate?.(16);
    } catch {}
  };
  button.onpointerup=button.onpointercancel=button.onlostpointercapture=e=>release(e.pointerId);
  button.onclick=e=>{
    if(e.detail===0) {
      press("assist",button.dataset.key);
      release("assist");
    }
  };
}
window.addEventListener("keydown",e=>{
  if(menu.open || e.ctrlKey || e.metaKey || e.altKey) return;
  if(e.code==="Escape") pause("pause");
  const key=keymap[e.code];
  if(!key) return;
  e.preventDefault();
  if(!e.repeat) press(e.code,key);
});
window.addEventListener("keyup",e=>release(e.code));
window.addEventListener("blur",resetInput);
document.addEventListener("visibilitychange",()=>{if(document.hidden)pause("pause");});
document.addEventListener("contextmenu",e=>e.preventDefault());

function loop(now) {
  if(!menu.open) {
    const dt=Math.max(0,Math.min((now-lastTime)/1000,0.08));
    const direction=Number(held("right"))-Number(held("left"));
    const steps=Math.max(1,Math.ceil(dt*120));
    for(let n=0;n<steps;n++) {
      step(s,dt/steps,direction,jumpTap,held("jump"));
      jumpTap=false;
    }
    hud();
    view.draw(dt,save.gold.includes(s.index));
    if(s.finish>(s.chapter.carrier?2.65:s.chapter.doctor?1.74:0.66)) {
      save.unlocked=Math.max(save.unlocked,Math.min(s.index+1,chapters.length-1));
      save.index=Math.min(s.index+1,chapters.length-1);
      persist();
      show("won");
    }
  }
  lastTime=now;
  requestAnimationFrame(loop);
}

const canvas=el("game");
canvas.addEventListener("webglcontextlost",e=>{e.preventDefault();resetInput();label(el("message"),"Возвращаем картинку…");});
canvas.addEventListener("webglcontextrestored",()=>view.resize());
soundIcon();
try {
  view=makeView(canvas);
  start(save.index);
  requestAnimationFrame(loop);
} catch(error) {
  label(el("message"),"Для 3D нужен браузер с WebGL 2");
  throw error;
}
