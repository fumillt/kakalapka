import {emit,flow,footprint} from "./fluid.js";
import {patrol,distract} from "./owner.js";

// Coordinates are shared by the physical surfaces and their visible models.
const furniture = {
  sofa: [4.1, 0.94], bed: [4.5, 1.52], cabinet: [2.65, 1.46], bench: [2.9, 0.78],
  table: [3.3, 1.58], rug: [3.6, 0], case: [1.85, 0.85], scale: [1.8, 0.24],
  seat: [2.54, 1.13], desk: [3.7, 1.65], exam: [3.85, 1.32], shelf: [2.55, 2.45],
  ledge: [2.92, 2.57], rack: [3.2, 1.22], mat: [3.4, 0], pod: [2,1.44]
};

export const names = {
  shoe: "Кроссовок", bag: "Сумка", pillow: "Подушка", kettle: "Чайник",
  box: "Посылка", laptop: "Ноутбук", roll: "Бумага", teddy: "Мишка", ball: "Мяч",
  pot: "Фикус", boot: "Ботинок", jar: "Банка с кормом", towel: "Полотенца",
  sofa: "Диван", bed: "Кровать", rug: "Ковёр", case: "Чемодан", seat: "Сиденье",
  scale: "Весы", exam: "Стол осмотра", desk: "Стойка", bench: "Банкетка",
  bottle: "Шампунь", scope: "Микроскоп", screen: "Монитор", firstaid: "Аптечка",
  curtain: "Штора", cup: "Кружка", books: "Книги", pod: "Переноска", yarn: "Клубок",
  rack:"Обувница", mat:"Коврик", shelf:"Стеллаж", ledge:"Полка", cabinet:"Тумба", table:"Стол"
};

// Each row is a piece of furniture or a loose prop. A string on furniture
// places a prop on its top, true makes the furniture itself the target.
export const chapters = [
  {
    title: "Гостиная", line: "«Мы только когти подстрижём». Ага.",
    end: "Он полез за ключами. Я полезла в его кроссовки.",
    food: 12.36, post: 14.02,
    colors: [0x9dcac0, 0xde7351, 0xefa942], window: 5.2,
    layout: [["yarn", 5], ["sofa", 8.9, true], ["rug", 8.9], ["ledge", 12.36, "books"],
      ["ball", 15.24], ["cabinet",17.4,"pot"], ["table",20.67,"laptop"]]
  },
  {
    title: "Прихожая", line: "Босиком далеко не уйдёшь.",
    end: "Он надел тапки. И взял швабру.",
    laser: 5, post: 3.22,
    colors: [0xe8c5ac, 0x318e93, 0x57839b], window: 12.35,
    layout: [["mat",5.8,"pair"],["rack",8.98,"pair"],["bench",12.4,"pair"],
      ["rack",16.25,"pair"],["mat",20.3,"pair"]]
  },
  {
    title: "Спальня", line: "Если что, я под кроватью.",
    end: "В переноске пахло сыром. Ключевое слово «пахло».",
    food: 12.36, post: 15.34,
    colors: [0xbdb6d2, 0x83598a, 0xec8b7b], window: 5.2, carrier: true,
    layout: [["rug", 5, true], ["bed", 9.28, true], ["ledge",12.36,"pillow"], ["teddy", 14.36],
      ["case", 16.8, true], ["bench", 20, "pillow"]]
  },
  {
    title: "Такси", line: "В переноске лотка нет. Им же хуже.",
    end: "Водитель высадил нас у зоомагазина. Одну звезду дал за вождение.",
    colors: [0x344555, 0xbd584b, 0x346681], window: 5.78, car: true,
    exit:12.85,
    layout: [["pod", 3.14, true], ["seat", 5.9, true], ["bag", 8.43], ["seat", 10.56, "cup"]]
  },
  {
    title: "Зоомагазин", line: "Он купил вторую швабру. А я нашла сосиску.",
    end: "Сосиска во мне. Хозяин на кассе. Клиника за стеной.",
    food: 12.36, post: 14.02, laser: 14,
    colors: [0xf8d891, 0x4e9e83, 0xde7556], window: 7.32,
    layout: [["box", 4.5], ["bench", 7.3, "ball"], ["bag", 10], ["ledge",12.36,"jar"],
      ["table", 16.4, "teddy"], ["pot", 19.17],["yarn",21]]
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
    title: "Лаборатория", line: "А баночку я с верхней полки достану.",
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
const rate=12, interval=1/50;
export const tripLength = 355;
export const cones = [0,-1,1,0,1,-1,0,-1,1,0].map((lane,i)=>({lane,at:33+i*31}));
export const canExit = s=>s.score*2>=s.targets.length;
export const coverage = s=>Math.round(100*s.score/s.targets.length);
export const extras = s=>s.props.filter(t=>!t.required && t.kind!=="curtain" && t.marked).length;

export function createRaid(index) {
  const chapter = chapters[index];
  const props = [], targets = [], surfaces = [];
  function add(kind, x, y, required, w = 0, h = 0) {
    const item = { kind, x, y, w, h, required, marked:false, wet:0, spots:[] };
    item.bounds=footprint(item);
    props.push(item);
    if (required) {
      targets.push(item);
    }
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
    if (goal==="pair") {
      for(const side of [-1,1]) {
        const shoe=add("shoe",x+side*0.665,h,true);
        shoe.pair=Math.floor((targets.length-1)/2);
        shoe.side=side;
      }
    } else if (typeof goal === "string") add(goal, x, h, true);
  }
  // Unmarked extras sit on the same supports as their neighbours.
  const decor=[
    [["cup",19.55,1.58],["books",16.67,1.46]],
    [["bag",14.29,0],["box",18.41,0]],
    [["books",19.04,0.78],["yarn",18.33,0]],
    [["ball",7.58,0]],
    [["bottle",15.32,1.58],["jar",17.46,1.58]],
    [["books",19,0.78],["cup",16.84,1.65]],
    [["bottle",7.12,1.32],["roll",15.21,1.46]],
    [["bottle",5.91,1.46],["firstaid",9.64,1.58]],
    [["cup",14.31,1.65],["towel",10.05,1.32]],
    [["books",7.62,1.65],["bottle",16.24,1.46]]
  ];
  for(const [kind,x,y] of decor[index]) add(kind,x,y,false);
  const curtains = [-1, 1].map(side => add("curtain", chapter.window + side * curtainOffset, 0, false));
  return {
    index, chapter, props, targets, surfaces, curtains,exitX:chapter.exit??exitX,
    x: startX, y: 0, vx: 0, vy: 0, facing: 1,hidden:null,drops:[],grace:0,
    jumps: 2, jumping: false, grounded: true, climbing: false, coyote: 0.09, water: 50, score: 0,
    bonus: 0, time: 0, finish: 0, action: 0, effect: null, puddles: [],
    spent:0, events:[], scratched:[], caught:0, meals:0, task:null,
    streaming:false, pulse:0, streamId:0, aim:null,
    nextMeal:chapter.food ? 9 : Infinity, nextLaser:chapter.laser ?? Infinity,
    owner:index<5 ? {x:6.4,dir:1,mode:"patrol",angry:false,left:index<2?1:2,
      next:0,target:null,wiped:0,catches:0,speed:0} : null,
    trip:chapter.car ? {distance:0,lane:0,x:0,speed:14,hits:0,lives:3,steer:0,delay:0,stop:0,flash:0} : null
  };
}

export function available(s,t) {
  return !t.marked;
}

export function curtainAt(s) {
  return s.curtains.find(c => Math.abs(c.x - s.x) < 0.54 && s.y <= 4.35);
}

export function shelter(s) {
  if(s.finish || s.task || s.trip || s.owner?.mode==="carry") return null;
  if(s.hidden) return s.hidden;
  const cloth=curtainAt(s);
  if(cloth) return cloth;
  if(!s.grounded) return null;
  return s.surfaces.find(t=>(t.kind==="bed" && Math.abs(s.x-t.x)<t.w/2) ||
    (t.kind==="pod" && Math.abs(s.x-t.x)<0.63));
}

export function hide(s) {
  const place=shelter(s);
  if(!place) return;
  stopSpray(s);
  if(s.hidden) {
    s.hidden=null;
    s.grace=1.2;
  } else {
    s.hidden=place;
    s.x=place.kind==="bed"?Math.max(place.x-1.2,Math.min(place.x+1.2,s.x)):place.x;
  }
  s.y=s.vx=s.vy=0;
  s.grounded=true;
  s.climbing=s.jumping=false;
  s.jumps=2;
  return s.hidden?"hide":"leave";
}

export function nearby(s) {
  if(s.task || s.trip || s.owner?.mode==="carry") return null;
  if(s.hidden) return s.hidden;
  if (s.y < 0.45 && Math.abs(s.x - bowlX) < 1.2) return "water";
  if (canExit(s) && s.x > s.exitX - 1.15 && s.y < 0.8) return "exit";
  const cloth = curtainAt(s);
  if (cloth && !cloth.marked) return cloth;
  if(s.y<0.44 && Math.abs(s.x-s.chapter.post)<0.7) return "post";
  const place=shelter(s);
  if(place?.kind==="pod" && !place.marked) return "enter";
  let nearest = null, distance = Infinity;
  for (const t of s.targets) {
    if (t.kind==="pod" || !available(s,t) || s.y < t.y - 0.18 || s.y > t.y + t.h + 0.7) continue;
    const d = Math.abs(t.x - s.x) - t.w / 2;
    if (d < 0.93 && d < distance) {
      nearest = t;
      distance = d;
    }
  }
  if(nearest) return nearest;

  if (!s.scratched.includes("sofa") && s.surfaces.some(t=>t.kind==="sofa" && Math.abs(t.x-s.x)<t.w/2 && s.y<t.h+0.2)) return "sofa";
  return s.props.find(t=>!t.required && !t.w && !t.marked && t.kind!=="curtain" &&
    Math.abs(t.x-s.x)<0.63 && Math.abs(t.y-s.y)<0.5) ?? null;
}

export function act(s) {
  if (s.finish || s.streaming || s.action > 0 || s.trip || s.owner?.mode==="carry") return;
  if(s.task) {
    if(s.task.type==="laser" && s.task.ready) {
      s.caught++;
      s.task=null;
      return "catch";
    }
    return;
  }
  const target = nearby(s);
  if(target==="enter") return hide(s);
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
    const x=target==="post"?s.chapter.post:s.props.find(t=>t.kind==="sofa").x;
    s.facing=Math.sign(x-s.x) || s.facing;
    s.task={type:"scratch",object:target,left:1.15,x:x-0.98*s.facing};
    s.vx=0;
    return "scratch";
  }
  if(s.water<=0) return "empty";
  s.streaming=true;
  s.aim=target;
  s.streamId++;
  s.pulse=interval;
  squirt(s);
  return "spray";
}

export function stopSpray(s) {
  s.streaming=false;
  s.aim=null;
}

function squirt(s) {
  const amount=Math.min(rate*interval,s.water);
  s.water=Math.round((s.water-amount)*100)/100;
  s.spent=Math.round((s.spent+amount)*100)/100;
  const t=s.aim;
  if(!t || Math.abs(s.x-t.x)>t.w/2+1 || (t.kind!=="curtain" && (s.y<t.y-0.18 || s.y>t.y+t.h+0.72))) {
    const next=nearby(s);
    s.aim=next?.kind ? next : null;
  }
  emit(s,s.aim,amount);
  if(!s.water) {
    stopSpray(s);
    s.events.push("empty");
  }
}

function mark(s,target) {
  if(target.marked) return;
  target.marked=true;
  target.redone=target.markTime!==undefined;
  target.markTime=s.time;
  if(target.required) {
    s.score++;
    s.events.push("mark");
    if(s.score===Math.ceil(s.targets.length/2)) s.events.push("unlock");
  } else if(target.kind==="curtain") {
    s.bonus++;
    if(s.bonus===2) distract(s);
    s.events.push("bonus");
  } else s.events.push("extra");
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
  if(job.type==="scratch") {
    if(job.object==="post") {
      s.x+=Math.sign(job.x-s.x)*Math.min(Math.abs(job.x-s.x),dt*6.4);
      s.y=Math.max(0,s.y-7*dt);
      s.vy=0;
      s.grounded=s.y===0;
    }
  } else {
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
      if(!s.scratched.includes(job.object)) s.scratched.push(job.object);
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
  car.flash=Math.max(0,car.flash-dt);
  if(car.failed) return;
  if(car.stop) {
    car.stop+=dt;
    if(car.stop>=2.1) {
      s.hits=car.hits;
      s.trip=null;
      s.events.push("arrive");
    }
    return;
  }
  car.delay-=dt;
  if(direction && (direction!==car.steer || car.delay<=0)) {
    car.lane=Math.max(-1,Math.min(1,car.lane+direction));
    car.delay=0.37;
  }
  car.steer=direction;
  car.x+=(car.lane-car.x)*(1-Math.exp(-11*dt));
  car.speed+=((brake?6:gas?25:15)-car.speed)*(1-Math.exp(-3*dt));
  car.speed=Math.min(car.speed,Math.sqrt(2*8*(tripLength-car.distance))+0.18);
  const before=car.distance;
  car.distance+=dt*car.speed;
  for(const cone of cones) {
    if(before<cone.at && car.distance>=cone.at && Math.abs(car.x-cone.lane)<0.48) {
      car.hits++;
      car.speed=3;
      car.flash=0.65;
      car.lives--;
      s.events.push("bump");
      if(!car.lives) {
        car.failed=true;
        s.events.push("crash");
        return;
      }
    }
  }
  if(car.distance>=tripLength) {
    car.distance=tripLength;
    car.speed=0;
    car.stop=0.001;
    s.events.push("red");
  }
}

// A tap gives a full jump. Passing through furniture from below keeps the return to water open.
export function step(s, dt, direction, tapped, held, actionHeld=false) {
  if (s.finish) {
    s.finish += dt;
    return;
  }
  if(s.trip?.failed) return;
  s.time += dt;
  if(s.trip) return drive(s,dt,direction,held,actionHeld);
  if(!actionHeld) stopSpray(s);
  if(s.streaming) {
    s.pulse-=dt;
    while(s.streaming && s.pulse<=0) {
      squirt(s);
      s.pulse+=interval;
    }
  }
  s.action = Math.max(0, s.action - dt);
  if (!s.action) s.effect = null;
  s.grace=Math.max(0,s.grace-dt);
  flow(s,dt,mark);
  if(patrol(s,dt)) {stopSpray(s);return;}
  if(s.hidden) {
    if(!direction && !tapped) return;
    hide(s);
  }
  if(distraction(s,dt)) {stopSpray(s);return;}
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
  s.x = Math.min(s.exitX + 0.4, Math.max(0.9, s.x + s.vx * dt));
  const top = groundBelow(s, s.x);
  s.y += s.vy * dt;
  if (s.chapter.carrier && canExit(s) && Math.abs(s.x-s.exitX) < 0.88 &&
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
