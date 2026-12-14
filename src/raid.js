// Coordinates are in the same units as the 3D models. All play takes place at z = 0.
const furniture = {
  sofa: [4.1, 0.94], bed: [4.5, 1.05], cabinet: [2.65, 1.46], bench: [2.9, 0.78],
  table: [3.3, 1.58], rug: [3.6, 0], case: [1.85, 0.85], scale: [1.8, 0.24],
  seat: [3, 1.13], desk: [3.7, 1.65], exam: [3.85, 1.32], shelf: [2.55, 2.45]
};

export const names = {
  shoe: "Кроссовок", bag: "Сумка", pillow: "Подушка", kettle: "Чайник",
  box: "Посылка", laptop: "Ноутбук", roll: "Бумага", teddy: "Мишка", ball: "Мяч",
  pot: "Фикус", boot: "Ботинок", jar: "Банка с кормом", towel: "Полотенца",
  sofa: "Диван", bed: "Кровать", rug: "Ковёр", case: "Чемодан", seat: "Сиденье",
  scale: "Весы", exam: "Стол осмотра", desk: "Стойка", bench: "Банкетка",
  bottle: "Шампунь", scope: "Микроскоп", screen: "Монитор", firstaid: "Аптечка",
  curtain: "Штора", cup: "Кружка", glove: "Перчатка"
};

// Each row is a piece of furniture or a loose prop. A string on furniture
// places a prop on its top, true makes the furniture itself the target.
export const chapters = [
  {
    title: "Гостиная", line: "«Мы только когти подстрижём». Ага.",
    end: "Он полез за ключами. Я полезла в его кроссовки.",
    food: 11.46, post: 14.87,
    colors: [0x9dcac0, 0xde7351, 0xefa942], window: 5.2,
    layout: [["shoe", 5], ["sofa", 8.9, true], ["rug", 8.9], ["cabinet", 13, "pot"],
      ["ball", 16], ["table", 19, "laptop"]]
  },
  {
    title: "Прихожая", line: "Босиком далеко не уйдёшь.",
    end: "Он надел тапки. И взял швабру.",
    laser: 5, post: 3.14,
    colors: [0xe8c5ac, 0x318e93, 0x57839b], window: 10,
    layout: [["shoe", 4.7], ["bench", 7, "shoe"], ["shoe", 10],
      ["cabinet", 13.5, "shoe"], ["shoe", 16], ["shelf", 19.5, "shoe"]]
  },
  {
    title: "Спальня", line: "Хозяин со шваброй! Придётся метить заново.",
    end: "В переноске пахло сыром. Ключевое слово «пахло».",
    food: 11.97, post: 14.93,
    colors: [0xbdb6d2, 0x83598a, 0xec8b7b], window: 5.2, carrier: true,
    layout: [["rug", 5, true], ["bed", 9.5, true], ["teddy", 13.2],
      ["case", 16.8, true], ["bench", 20, "pillow"]]
  },
  {
    title: "Такси", line: "За руль пустили. На сиденье нельзя?!",
    end: "Водитель высадил нас у зоомагазина. Одну звезду дал за вождение.",
    colors: [0x7696ae, 0xb95141, 0x375979], window: 9.6, car: true,
    layout: [["seat", 5.7, true], ["case", 10.1, true],
      ["seat", 14.1, "cup"], ["seat", 19.5, "teddy"]]
  },
  {
    title: "Зоомагазин", line: "Он купил вторую швабру. А я нашла сосиску.",
    end: "Сосиска во мне. Хозяин на кассе. Клиника за стеной.",
    food: 14.2, laser: 14,
    colors: [0xf8d891, 0x4e9e83, 0xde7556], window: 10.05,
    layout: [["box", 4.5], ["bench", 7.3, "ball"], ["shelf", 10, "jar"],
      ["bag", 13], ["table", 16.4, "teddy"], ["pot", 20]]
  },
  {
    title: "Приёмная", line: "Сначала на весы. А если с разбегу?",
    post: 3.18,
    end: "Очередь расступилась. Как вежливо.",
    colors: [0x9dd6d6, 0x4487ae, 0x479c98], window: 13, clinic: true,
    layout: [["scale", 4.7, true], ["sofa", 8.8, "bag"], ["rug", 8.8],
      ["pot", 12.5], ["desk", 16, true], ["bench", 20, "firstaid"]]
  },
  {
    title: "Грумерская", line: "Ванна? У меня язык есть. Ой, точка!",
    laser: 4,
    end: "Грумер ушёл сушить фен. Я свернула налево.",
    colors: [0xe6b8bf, 0xd35471, 0x8c74ae], window: 18.4, clinic: true,
    layout: [["towel", 4.5], ["exam", 8, "bottle"], ["roll", 11.6],
      ["cabinet", 14.3, "towel"], ["rug", 18.9, true]]
  },
  {
    title: "Лаборатория", line: "Сначала баночка. Потом анализы.",
    first: "jar",
    end: "«Вы точно натощак?» Я промолчала.",
    colors: [0xb7d8b8, 0x347e83, 0x5ca7ac], window: 11.84, clinic: true,
    layout: [["cabinet", 5, "firstaid"], ["table", 8.6, "scope"], ["box", 12],
      ["bench", 14.6, "cup"], ["shelf", 17.3, "jar"], ["roll", 20]]
  },
  {
    title: "Рентген", line: "Главное не двигаться. Ой, красная точка!",
    laser: 3,
    end: "Сосиску нашли. Про когти пока не вспомнили.",
    colors: [0x819bb9, 0x626098, 0x407993], window: 7.6, clinic: true,
    layout: [["bag", 4.6], ["scale", 7.3, true], ["exam", 11, true],
      ["desk", 15.5, "screen"], ["case", 19.3, "firstaid"]]
  },
  {
    title: "Кабинет врача", line: "«Ну, показывай лапки». А можно фокус?",
    laser: 6,
    end: "Я обкакалась. Врач записал «стул в норме».",
    colors: [0x99cecb, 0x288899, 0xe9a94c], window: 12.12, clinic: true, doctor: true,
    layout: [["rug", 5, true], ["desk", 8.9, "laptop"], ["shoe", 12.3],
      ["cabinet", 15.3, "firstaid"], ["exam", 19.3, true]]
  }
];

export const exitX = 23.2;
export const bowlX = 1.3;
export const startX = 2.36;
export const curtainOffset = 1.68;
export const cost = 14;
export const tripLength = 175;
export const cones = [0, -1, 1, 0, 1].map((lane,i)=>({lane,at:28+i*31}));

export function createRaid(index) {
  const chapter = chapters[index];
  const props = [], targets = [], surfaces = [];
  function add(kind, x, y, required, w = 0, h = 0) {
    const item = { kind, x, y, w, h, required, marked: false };
    props.push(item);
    if (required) targets.push(item);
    return item;
  }
  for (const [kind, x, goal] of chapter.layout) {
    if (!furniture[kind]) {
      add(kind, x, 0, true);
      continue;
    }
    const [w, h] = furniture[kind];
    const base = add(kind, x, 0, goal === true, w, h);
    if (h) surfaces.push(base);
    if (typeof goal === "string") add(goal, x, h, true);
  }
  const curtains = [-1, 1].map(side => add("curtain", chapter.window + side * curtainOffset, 0, false));
  return {
    index, chapter, props, targets, surfaces, curtains, x: startX, y: 0, vx: 0, vy: 0, facing: 1,
    jumps: 2, jumping: false, grounded: true, climbing: false, coyote: 0.09, water: 50, score: 0,
    bonus: 0, time: 0, finish: 0, action: 0, effect: null, puddles: [],
    spent:0, events:[], scratched:[], caught:0, meals:0, task:null,
    nextMeal:chapter.food ? 9 : Infinity, nextLaser:chapter.laser ?? Infinity,
    owner:index>=2 && index<=4 ? {x:6.7, left:2, next:null, target:null, wiped:0} : null,
    trip:chapter.car ? {distance:0,lane:0,x:0,speed:14,hits:0,steer:0,delay:0} : null
  };
}

export function available(s,t) {
  return !t.marked && (!s.chapter.first || s.score>0 || t.kind===s.chapter.first);
}

export function curtainAt(s) {
  return s.curtains.find(c => Math.abs(c.x - s.x) < 0.54 && s.y <= 4.35);
}

export function nearby(s) {
  if(s.task || s.trip) return null;
  if (s.y < 0.45 && Math.abs(s.x - bowlX) < 1.2) return "water";
  if (s.score === s.targets.length && s.x > exitX - 1.15 && s.y < 0.8) return "exit";
  const cloth = curtainAt(s);
  if (cloth && !cloth.marked) return cloth;
  let nearest = null, distance = Infinity;
  for (const t of s.targets) {
    if (!available(s,t) || s.y < t.y - 0.18 || s.y > t.y + t.h + 0.7) continue;
    const d = Math.abs(t.x - s.x) - t.w / 2;
    if (d < 0.93 && d < distance) {
      nearest = t;
      distance = d;
    }
  }
  if(nearest) return nearest;
  if (!s.scratched.includes("post") && s.y<0.45 && Math.abs(s.x-s.chapter.post)<0.56) return "post";
  if (!s.scratched.includes("sofa") && s.surfaces.some(t=>t.kind==="sofa" && Math.abs(t.x-s.x)<t.w/2 && s.y<t.h+0.2)) return "sofa";
  return null;
}

export function act(s) {
  if (s.finish || s.action > 0 || s.trip) return;
  if(s.task) {
    if(s.task.type==="laser" && s.task.ready) {
      s.caught++;
      s.task=null;
      return "catch";
    }
    return;
  }
  const target = nearby(s);
  if (target === "exit") {
    s.finish = 0.001;
    s.vx = s.vy = 0;
    return "finish";
  }
  if (target === "water") {
    s.water = 100;
    s.action = 0.42;
    s.facing = s.x > bowlX ? -1 : 1;
    s.effect = "drink";
    return s.effect;
  }
  if(target==="post" || target==="sofa") {
    s.task={type:"scratch",object:target,left:1.15};
    s.vx=0;
    s.facing=s.x<(target==="post"?s.chapter.post:s.props.find(t=>t.kind==="sofa").x)?1:-1;
    return "scratch";
  }
  const amount = target?.required ? cost : 6;
  if (s.water < amount) return "empty";
  s.water -= amount;
  s.spent += amount;
  s.action = 0.36;
  if (target) {
    target.marked = true;
    if (target.required) {
      s.score++;
      target.redone=target.markTime!==undefined;
      target.markTime=s.time;
      if(s.owner && s.owner.next===null) s.owner.next=s.time+6;
    } else {
      s.bonus++;
      if(s.bonus===2) distract(s);
    }
  }
  const x = target?.w ? Math.max(target.x-target.w*0.34, Math.min(target.x+target.w*0.34,s.x)) : target?.x ?? s.x;
  const y = target?.required ? target.y + target.h : groundBelow(s,x);
  if (s.puddles.length === 48) s.puddles.shift();
  s.puddles.push({ x, y, start: s.time, target });
  s.effect = target ? target.required ? "mark" : "bonus" : "splash";
  return s.effect;
}

export function groundBelow(s, x) {
  let top = 0;
  for (const surface of s.surfaces) {
    if (Math.abs(x - surface.x) <= surface.w / 2 && surface.h <= s.y + 0.05) {
      top = Math.max(top, surface.h);
    }
  }
  return top;
}

function distract(s) {
  const o=s.owner;
  if(o && o.left) {
    o.target=null;
    o.next=Math.max(o.next ?? 0,s.time+12);
  }
}

function clean(s,dt) {
  const o=s.owner;
  if(!o || !o.left || o.next===null) return;
  if(!o.target && s.time>=o.next) {
    o.target=s.targets.filter(t=>t.marked).sort((a,b)=>a.markTime-b.markTime)[0];
    if(!o.target) {
      o.next=null;
      return;
    }
    o.wipe=0;
    s.events.push("chase");
  }
  if(!o.target) return;
  const d=o.target.x-o.x;
  if(Math.abs(d)>0.08) {
    o.x+=Math.sign(d)*Math.min(Math.abs(d),dt*4.9);
    return;
  }
  o.wipe+=dt;
  if(o.wipe<1.6) return;
  o.target.marked=false;
  s.puddles=s.puddles.filter(p=>p.target!==o.target);
  s.score--;
  o.left--;
  o.wiped++;
  o.last=o.target.kind;
  o.target=null;
  o.next=o.left?s.time+15:null;
  s.events.push("clean");
}

// Automatic distractions run on the game clock. The owner keeps moving during dinner.
function distraction(s,dt) {
  if(!s.task && !s.action && s.score<s.targets.length) {
    if(s.time>=s.nextMeal) {
      s.nextMeal=s.time+36;
      s.task={type:"meal",x:s.chapter.food-0.64,left:2.6};
      s.events.push("meal");
    } else if(s.time>=s.nextLaser) {
      s.nextLaser=s.time+29;
      s.task={type:"laser",x:s.x<12?s.x+5:s.x-5,left:1.55};
      s.events.push("laser");
    }
  }
  const job=s.task;
  if(!job) return false;
  s.climbing=false;
  if(job.type!=="scratch") {
    const dx=job.x-s.x;
    s.facing=Math.sign(dx)||s.facing;
    s.vx=Math.sign(dx)*Math.min(7.7,Math.abs(dx)/Math.max(dt,0.001));
    s.x+=s.vx*dt;
    s.y=Math.max(0,s.y-7*dt);
    s.vy=0;
    s.jumping=false;
    s.grounded=s.y===0;
    if(!s.grounded || Math.abs(dx)>0.04) return true;
    if(!job.ready && job.type==="laser") s.events.push("ready");
    job.ready=true;
    s.vx=0;
    if(job.type==="meal") s.facing=1;
  }
  job.left-=dt;
  if(job.left<=0) {
    if(job.type==="scratch") {
      s.scratched.push(job.object);
      distract(s);
      s.events.push(job.object);
    } else if(job.type==="meal") {
      s.meals++;
      s.events.push("ate");
    } else s.events.push("miss");
    s.task=null;
  }
  return true;
}

function drive(s,dt,direction,gas,brake) {
  const car=s.trip;
  car.delay-=dt;
  if(direction && (direction!==car.steer || car.delay<=0)) {
    car.lane=Math.max(-1,Math.min(1,car.lane+direction));
    car.delay=0.37;
  }
  car.steer=direction;
  car.x+=(car.lane-car.x)*(1-Math.exp(-11*dt));
  car.speed+=((brake?6:gas?25:15)-car.speed)*(1-Math.exp(-3*dt));
  const before=car.distance;
  car.distance+=dt*car.speed;
  for(const cone of cones) {
    if(before<cone.at && car.distance>=cone.at && Math.abs(car.x-cone.lane)<0.48) {
      car.hits++;
      car.speed=3;
      s.events.push("bump");
    }
  }
  if(car.distance>=tripLength) {
    s.hits=car.hits;
    s.trip=null;
    s.events.push("arrive");
  }
}

// A tap gives a full jump. Passing through furniture from below keeps the return to water open.
export function step(s, dt, direction, tapped, held, brake=false) {
  if (s.finish) {
    s.finish += dt;
    return;
  }
  s.time += dt;
  if(s.trip) return drive(s,dt,direction,held,brake);
  s.action = Math.max(0, s.action - dt);
  if (!s.action) s.effect = null;
  clean(s,dt);
  if(distraction(s,dt)) return;
  const cloth = curtainAt(s);
  s.climbing = !!cloth && held;
  const speed = direction * (s.climbing ? 3.2 : 5.6);
  s.vx += Math.sign(speed - s.vx) * Math.min(Math.abs(speed - s.vx), dt * 48);
  if (direction) s.facing = direction;
  if (s.climbing) {
    s.vy = 3.55;
    s.jumps = 1;
    s.grounded = false;
  } else {
    if (tapped && (s.jumps || s.coyote > 0)) {
      s.jumps = s.grounded || s.coyote > 0 ? 1 : s.jumps - 1;
      const bounce=s.grounded && s.surfaces.some(t=>t.kind==="scale" && s.y===t.h && Math.abs(t.x-s.x)<t.w/2);
      s.vy = bounce ? 13 : 9.4;
      if(bounce) s.events.push("bounce");
      s.jumping = true;
      s.grounded = false;
      s.coyote = 0;
    }
    s.vy -= 23 * dt;
  }
  s.x = Math.min(exitX + 0.4, Math.max(0.9, s.x + s.vx * dt));
  const top = groundBelow(s, s.x);
  s.y += s.vy * dt;
  if (s.chapter.carrier && s.score === s.targets.length && Math.abs(s.x-exitX) < 0.88 &&
      s.vy < 0 && s.y <= 0.42 && s.jumping) {
    s.finish = 0.001;
    s.vx = s.vy = 0;
    return;
  }
  if (s.climbing && s.y >= 4.33) {
    s.y = 4.33;
    s.vy = 0;
  }
  if (s.y <= top && s.vy <= 0) {
    s.y = top;
    s.vy = 0;
    s.grounded = true;
    s.jumping = false;
    s.jumps = 2;
    s.coyote = 0.09;
  } else {
    s.grounded = false;
    s.coyote = Math.max(0, s.coyote - dt);
    if (!s.coyote) s.jumps = Math.min(s.jumps, 1);
  }
}
