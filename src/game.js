import {createIcons, ArrowLeft, ArrowRight, Blinds, ChevronsUp, Droplet, Droplets, Gem, Pause, Volume2, VolumeX, createElement,
  Music, Music2, Play, House, Trophy, LayoutGrid, PawPrint, LockKeyhole, Heart, EyeOff} from "lucide";
import {act, chapters, createRaid, curtainAt, names, nearby, step, available, tripLength,
  hide,shelter,canExit,coverage,extras,stopSpray} from "./raid.js";
import {saturation} from "./fluid.js";
import {makeView} from "./view.js";
import {record,restore,badges} from "./progress.js";
import {makeAudio} from "./audio.js";

const el=id=>document.getElementById(id);
const main=document.querySelector("main");
createIcons({nameAttr:"data-icon",icons:{ArrowLeft,ArrowRight,Blinds,ChevronsUp,Droplet,Droplets,Gem,Pause,Volume2,Play,House,Trophy,LayoutGrid,PawPrint,Heart,EyeOff}});
const menu=el("menu");
const actions=document.querySelectorAll("[data-key]");
const jump=el("jump").querySelector("span");
const action=el("action").querySelector("span");
const keymap={ArrowLeft:"left",KeyA:"left",ArrowRight:"right",KeyD:"right",ArrowUp:"jump",Space:"jump",KeyW:"jump",KeyE:"action",KeyS:"hide",ArrowDown:"hide"};
const inputs=new Map();
const held=name=>[...inputs.values()].includes(name);
const saveKey="kakalapka-3d";
let data;
try { data=JSON.parse(localStorage.getItem(saveKey)); } catch {}
const save=restore(data);
function persist() {
  try { localStorage.setItem(saveKey,JSON.stringify(save)); } catch {}
}
const audio=makeAudio(save);
let s, view, dialogMode, telegram, mode="home", resultTime=0;
let jumpTap=false,lastTime=0,feedback="",until=0,steerTap=0;
let awardText="",awardEnd=0;
function connect() {
  telegram=window.Telegram?.WebApp;
  if (!telegram || (!telegram.initData && !location.hash.includes("tgWebApp"))) return;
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


function audioButton(key,on,off,label) {
  const b=el(key);
  function refresh() {
    b.replaceChildren(createElement(save[key]?on:off));
    b.classList.toggle("off",!save[key]);
    b.title=(save[key]?"Выключить ":"Включить ")+label;
    b.setAttribute("aria-label",b.title);
  }
  refresh();
  b.onclick=()=>{
    save[key]=!save[key];
    refresh();
    audio.enable();
    audio.fx("click");
    persist();
  };
}
audioButton("sound",Volume2,VolumeX,"звук");
audioButton("music",Music,Music2,"музыку");

function say(text,duration=1.1) {feedback=text;until=s.time+duration;}
function label(element,text) {
  if(element.textContent!==text) element.textContent=text;
}
function clock(t) {
  return [Math.floor(t/60),Math.floor(t%60)].map(n=>String(n).padStart(2,"0")).join(":");
}
function guide(target) {
  if(s.finish) return s.chapter.doctor?"Ой.":"Поехали!";
  if(s.trip) return s.trip.stop?"Красный. Стоим!":s.time<until?feedback:s.time<3?"Один конус = минус жизнь":Math.ceil(tripLength-s.trip.distance)+" м до светофора";
  if(s.owner?.mode==="carry") return "Поймал. Еду на ручках.";
  if(s.hidden && !s.streaming) return s.hidden.kind==="pod"&&!s.hidden.marked?"Можно прямо здесь.":"Меня не видно!";
  if(target?.kind==="curtain" && !target.marked && s.water) return "Штора · "+Math.min(99,Math.floor(target.wet/saturation*100))+"% · Держи";
  if(s.task?.type==="meal") return s.task.ready?"Не мешать. Хрущу.":"Время кормления!";
  if(s.task?.type==="scratch") return "Маникюр…";
  if(s.task?.type==="laser") return s.task.ready?"Хватай точку!":"Красная точка!";
  if(target==="exit") return s.chapter.doctor?"Врач ждёт":s.chapter.carrier?"А вдруг там сыр?":"Дверь открыта";
  if(target==="enter") return "Залезть в переноску";
  if(s.time<until) return feedback;
  if(target==="water") return s.water===100?"Полный бак!":"Умная поилка";
  if(target==="post" || target==="sofa") return target==="post"?"Когтеточка":"Диван тоже сойдёт";
  if(canExit(s) && !target?.required) return s.chapter.doctor?"К врачу →":s.chapter.carrier?"В переноску →":"Выход открыт →";
  if(!s.water) return "К поилке за водой ←";
  if(target?.required) return names[target.kind];
  if(s.streaming) return "Моя территория!";
  const next=s.targets.filter(item=>available(s,item)).sort((a,b)=>Math.abs(a.x-s.x)-Math.abs(b.x-s.x))[0];
  const name=names[next.kind];
  if(Math.abs(next.x-s.x)<1.25 && s.y<next.y) return next.y>2?"Двойной прыжок ↑":name+" ↑";
  return next.x>s.x ? name+" →" : "← "+name;
}
function notice() {
  const o=s.owner;
  if(s.trip) return tripLength-s.trip.distance>45?Math.round(s.trip.speed*3.6)+" км/ч":"";
  if(o?.mode==="notice") return "Заметил лужу! Беги!";
  if(o?.mode==="chase") return "Погоня · "+Math.ceil(o.until-s.time)+" с";
  if(o?.mode==="clean") return "Хозяин убирает";
  if(s.task?.type==="meal") return "Время кормления!";
  if(s.time<awardEnd) return awardText;
  if(s.nextMeal>s.time && s.nextMeal-s.time<=3) return "До кормления "+Math.ceil(s.nextMeal-s.time)+" с";
  if(o?.next>s.time) return "Передышка · "+Math.ceil(o.next-s.time)+" с";
  return "";
}
function hud() {
  const target=nearby(s);
  label(el("score"),s.score+"/"+s.targets.length+" · "+coverage(s)+"%");
  el("score").classList.toggle("open",canExit(s));
  label(el("bonus"),s.bonus+" / 2");
  label(el("clock"),clock(s.time));
  label(el("water"),Math.ceil(s.water)+"%");
  el("fill").style.width=s.water+"%";
  label(jump,s.trip?"Газ":s.hidden?"Выйти":curtainAt(s)?"Ползти":!s.grounded && s.jumps?"Ещё!":"Прыг");
  const place=shelter(s);
  el("shelter").hidden=!place || !!s.hidden || target==="enter";
  label(el("shelter").querySelector("span"),place?.kind==="pod"?"В переноску":place?.kind==="bed"?"Под кровать":"За штору");
  el("lives").hidden=!s.trip;
  if(s.trip) {
    el("lives").setAttribute("aria-label","Жизни: "+s.trip.lives+" из 3");
    for(let i=0;i<3;i++) el("lives").children[i].classList.toggle("lost",i>=s.trip.lives);
  }
  main.classList.toggle("bumped",s.trip?.flash>0);
  const exitLabel=s.chapter.doctor?"Фокус":s.chapter.carrier?"Залезть":"Выйти";
  let text="Обоссать";
  if(s.trip) text="Тормоз";
  else if(s.streaming) text="Лью!";
  else if(target==="enter") text="Залезть";
  else if(s.task?.type==="laser") text="Поймать";
  else if(s.task) text=s.task.type==="meal"?"Обед":"Деру!";
  else if(target==="water") text="Пить";
  else if(target==="exit") text=exitLabel;
  else if(target==="post" || target==="sofa") text="Драть";
  label(action,text);
  el("action").classList.toggle("drink",target==="water");
  label(el("message"),guide(target));
  const alert=notice();
  el("alert").hidden=!alert;
  label(el("alert"),alert);
}
function reward(event) {
  const added=record(save,s,event);
  if(added.length) {
    awardEnd=s.time+2.6;
    awardText="Награда · "+added.at(-1);
  }
  persist();
  return added;
}
function handle(event) {
  if(!event) return;
  audio.fx(event);
  switch(event) {
    case "empty":say("Сухо. К поилке ←");break;
    case "extra":say("И это тоже моё!",0.7);break;
    case "unlock":say("Выход открыт →",2);break;
    case "escape":say("Фух. Не нашёл.");break;
    case "hide":case "leave":case "caught":resetInput();break;
    case "red":resetInput();break;
    case "crash":show("crash");break;
    case "drink":say("Буль-буль!");break;
    case "finish":resetInput();break;
    case "bonus":say(s.bonus===2?"Обе шторы мои!":"Ещё одна штора!");break;
    case "mark":say(["Моё!","Так и было.","Тут я была.","Теперь пахнет домом."][s.score%4],0.72);break;
    case "splash":say("Мимо. Зато от души.",0.72);break;
    case "post":case "sofa":say(s.owner?"Хозяин отвлёкся!":"Когти как новые.");break;
    case "clean":
      awardEnd=s.time+2.8;
      awardText="Чисто! Заново · "+names[s.owner.last];
      say("Он всё вытер!",2);
      break;
    case "meal":case "laser":resetInput();break;
    case "ready":resetInput();break;
    case "catch":say("Есть! А куда она делась?");break;
    case "miss":say("Ускользнула!");break;
    case "bump":say("Минус жизнь. Конус цел!");break;
    case "arrive":
      resetInput();
      main.classList.remove("driving");
      view.load(s);
      say(s.chapter.line,3.8);
      break;
  }
  if(["bonus","mark","catch","ate","arrive","post","sofa"].includes(event)) reward(event);
  hud();
}
function resetInput() {
  if(s) stopSpray(s);
  inputs.clear();
  jumpTap=false;steerTap=0;
  actions.forEach(button=>button.classList.remove("held"));
}
function screen(name) {
  mode=name;
  main.dataset.screen=name;
  menu.close();
  resetInput();
  main.classList.toggle("driving",name==="play" && !!s.trip);
  view.resize();
  lastTime=performance.now();
}
function home() {
  screen("home");
  view.present("home");
  label(el("play").querySelector("span"),save.started?"Продолжить":"Играть");
}
function start(index) {
  audio.enable();
  audio.fx("play");
  s=createRaid(index);
  save.started=true;
  save.index=index;
  awardEnd=0;
  persist();
  screen("play");
  view.load(s);
  label(el("level"),(index+1)+" / "+chapters.length+" · "+s.chapter.title);
  if(!s.trip) say(s.chapter.line,4.2);
  else until=0;
  hud();
  lastTime=performance.now();
}
function win() {
  const awards=reward("win");
  audio.fx("win");
  screen("result");
  view.present("result");
  resultTime=0;
  el("result-buttons").inert=true;
  label(el("percent"),"0%");
  label(el("caption"),s.chapter.doctor?"Когти при мне!":"Уровень "+(s.index+1)+" пройден");
  label(el("ending"),s.chapter.end);
  label(el("totals"),clock(s.time)+" · Цели "+s.score+"/"+s.targets.length+" · Шторы "+s.bonus+"/2 · Бонусы "+extras(s));
  label(el("next"),s.index===chapters.length-1?"Играть с начала":"Следующий уровень");
  if(awards.length && !s.chapter.doctor) label(el("caption"),"Награда · "+awards.at(-1));
}

function show(page) {
  resetInput();
  dialogMode=page;
  const map=page==="map",pause=page==="pause",crash=page==="crash";
  el("heading").textContent=map?"Уровни":pause?"Перерыв на сон":"Достижения";
  el("story").textContent=map?"Пройдено "+save.completed.length+" / "+chapters.length+" · Пары штор "+save.gold.length+" / "+chapters.length:
    pause?s.chapter.line:"Получено "+save.earned.length+" / "+badges.length;
  el("tips").hidden=!pause;
  el("levels").hidden=!map;
  el("badges").hidden=page!=="badges";
  document.querySelector(".options").hidden=!pause&&!crash;
  el("restart").hidden=crash;
  if(crash) {
    el("heading").textContent="Три конуса. Пешком?";
    el("story").textContent="Жизни закончились. Попробуем ещё раз?";
  }
  if(pause) {
    el("special").textContent=s.trip?"Стрелки меняют полосу. Газ и тормоз меняют скорость.":
      s.chapter.laser?"Когда точка остановится, нажми «Поймать».":s.chapter.food?"Какалапочка сама прибежит к кормушке.":"";
  }
  if(map) {
    el("levels").replaceChildren();
    chapters.forEach((c,i)=>{
      const button=document.createElement("button");
      button.classList.toggle("current",save.index===i);
      button.textContent=(i+1)+". "+c.title;
      const best=document.createElement("span");
      best.textContent=(save.gold.includes(i)?"★ ":"")+(save.best[i]?clock(save.best[i]):save.completed.includes(i)?"✓":"");
      button.append(best);
      button.onclick=()=>start(i);
      el("levels").append(button);
    });
  }
  if(page==="badges") {
    el("badges").replaceChildren();
    for(const [id,title,copy] of badges) {
      const row=document.createElement("section");
      const ok=save.earned.includes(id);
      row.classList.toggle("earned",ok);
      const desc=document.createElement("div");
      const detail=document.createElement("small");
      detail.textContent=copy;
      desc.append(title,detail);
      row.append(createElement(ok?Trophy:LockKeyhole),desc);
      el("badges").append(row);
    }
  }
  el("primary").textContent=crash?"Новый заезд":pause?"Продолжить":"Назад";
  if(!menu.open) menu.showModal();
  menu.scrollTop=0;
}
function resume() {
  if(dialogMode==="crash") return start(s.index);
  if(dialogMode==="map" && mode==="play") return show(s.trip?.failed?"crash":"pause");
  menu.close();
  lastTime=performance.now();
  audio.enable();
}
function pause() {
  if(mode==="play" && !s.finish && !menu.open) show("pause");
}
el("pause").onclick=pause;
el("map").onclick=()=>{if(!s.finish) show("map");};
el("primary").onclick=resume;
for(const id of ["choose","browse","routes"]) el(id).onclick=()=>show("map");
for(const id of ["restart","again"]) el(id).onclick=()=>start(s.index);
for(const id of ["play","next"]) el(id).onclick=()=>start(save.index);
for(const id of ["quit","backHome"]) el(id).onclick=home;
el("trophies").onclick=()=>show("badges");
menu.oncancel=e=>{e.preventDefault();resume();};
document.addEventListener("pointerdown",()=>audio.enable(),{once:true});

function press(id,key) {
  if(mode!=="play" || menu.open || s.finish || inputs.has(id)) return;
  inputs.set(id,key);
  if(key==="action" || s.time>1.8) until=0;
  if(s.trip) {
    if(key==="left" || key==="right") steerTap=key==="left"?-1:1;
  } else if(key==="hide" || (key==="jump" && s.hidden)) {
    handle(hide(s));
  } else if(key==="jump" && !s.task) {
    jumpTap=true;
    audio.fx("jump");
  }
  if(!s.trip && key==="action") handle(act(s));
  actions.forEach(b=>b.classList.toggle("held",held(b.dataset.key)));
}
function release(id) {
  inputs.delete(id);
  if(s?.streaming && !held("action")) stopSpray(s);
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
  if(mode!=="play" || menu.open || e.ctrlKey || e.metaKey || e.altKey) return;
  if(e.code==="Escape") pause();
  const key=keymap[e.code];
  if(!key) return;
  e.preventDefault();
  if(!e.repeat) press(e.code,key);
});
window.addEventListener("keyup",e=>release(e.code));
window.addEventListener("blur",resetInput);
document.addEventListener("visibilitychange",()=>{
  if(document.hidden) {
    pause();
    audio.suspend();
  } else if(!menu.open) audio.enable();
});
document.addEventListener("contextmenu",e=>e.preventDefault());


function loop(now) {
  const dt=Math.max(0,Math.min((now-lastTime)/1000,0.1));
  lastTime=now;
  if(!menu.open) {
    audio.tick(mode==="play"?s:null,dt);
    if(mode==="home") view.home(dt);
    if(mode==="result") {
      resultTime+=dt;
      const u=Math.min(1,resultTime/1.62);
      const pct=coverage(s)*u*u*(3-2*u);
      label(el("percent"),Math.round(pct)+"%");
      view.result(pct,resultTime);
      if(u===1) el("result-buttons").inert=false;
    }
    if(mode==="play") {
      const direction=steerTap || Number(held("right"))-Number(held("left"));
      steerTap=0;
      const steps=Math.max(1,Math.ceil(dt*120));
      for(let n=0;n<steps;n++) {
        step(s,dt/steps,direction,jumpTap,held("jump"),held("action"));
        jumpTap=false;
      }
      while(s.events.length) handle(s.events.shift());
      hud();
      view.draw(dt);
      if(s.finish>(s.chapter.carrier?2.65:s.chapter.doctor?1.74:0.66)) win();
    }
  }
  requestAnimationFrame(loop);
}

const canvas=el("game");
canvas.addEventListener("webglcontextlost",e=>{e.preventDefault();pause();});
canvas.addEventListener("webglcontextrestored",()=>view.resize());
try {
  view=makeView(canvas);
  home();
  requestAnimationFrame(loop);
} catch(error) {
  el("home").textContent="Для игры нужен браузер с WebGL 2";
  throw error;
}
