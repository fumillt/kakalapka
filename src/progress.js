import {chapters} from "./raid.js";

export const badges=[
  ["first","Собственница","Пометить первый предмет"],
  ["pair","Текстильный террор","Пометить обе шторы на уровне"],
  ["all","Обоссать всё","Пометить 100% основных целей в каждом уровне и все 20 штор"],
  ["scratch","Маникюр","Поточить когти о когтеточку и диван"],
  ["laser","Скорость света","Поймать лазерную точку"],
  ["food","Обед по расписанию","Дождаться кормушки и поесть"],
  ["taxi","Пять звёзд","Проехать на такси без столкновений"],
  ["again","Я тут только что мыл!","Снова пометить убранный предмет"],
  ["fast","Метеор","Завершить уровень за 20 секунд"],
  ["vet","Стул в норме","Дойти до финала у врача"]
];

export function restore(data) {
  const valid=i=>Number.isInteger(i) && !!chapters[i];
  const saved=list=>Array.isArray(list)?[...new Set(list.filter(valid))]:[];
  const gold=saved(data?.gold);
  const completed=saved(data?.completed ?? (valid(data?.unlocked)?chapters.map((_,i)=>i).slice(0,data.unlocked):[]));
  const full=saved(data?.full ?? completed);
  const earned=Array.isArray(data?.earned)?data.earned.filter(key=>badges.some(([k])=>k===key)):[];
  if(gold.length && !earned.includes("pair")) earned.push("pair");
  if(completed.length && !earned.includes("first")) earned.push("first");
  return {
    sound:data?.sound!==false,music:data?.music!==false,index:valid(data?.index)?data.index:0,
    earned,completed,full,gold,post:!!data?.post,sofa:!!data?.sofa,started:!!data?.started || !!completed.length,
    best:{...data?.best}
  };
}

export function record(save,s,event) {
  const added=[];
  function award(key) {
    if(save.earned.includes(key)) return;
    save.earned.push(key);
    added.push(badges.find(([k])=>k===key)[1]);
  }
  if(event==="mark") {
    award("first");
    if(s.targets.some(t=>t.redone)) award("again");
  }
  if(event==="bonus" && s.bonus===2) {
    if(!save.gold.includes(s.index)) save.gold.push(s.index);
    award("pair");
  }
  if(event==="catch") award("laser");
  if(event==="ate") award("food");
  if(event==="arrive" && s.hits===0) award("taxi");
  if(event==="post" || event==="sofa") {
    save[event]=true;
    if(save.post && save.sofa) award("scratch");
  }
  if(event==="win") {
    if(s.score===s.targets.length && !save.full.includes(s.index)) save.full.push(s.index);
    if(!save.completed.includes(s.index)) save.completed.push(s.index);
    if(s.time<=20) award("fast");
    if(s.chapter.doctor) award("vet");
    save.best[s.index]=Math.min(save.best[s.index] || Infinity,Math.ceil(s.time));
    save.index=(s.index+1)%chapters.length;
  }
  if(save.full.length===chapters.length && save.gold.length===chapters.length) award("all");
  return added;
}
