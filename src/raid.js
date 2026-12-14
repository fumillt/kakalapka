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
    end: "Ключи звенят. Где её кроссовки?",
    colors: [0x9dcac0, 0xde7351, 0xefa942], window: 5.2,
    layout: [["shoe", 5], ["sofa", 8.9, true], ["rug", 8.9], ["cabinet", 13, "pot"],
      ["ball", 16], ["table", 19, "laptop"]]
  },
  {
    title: "Прихожая", line: "Босиком далеко не уйдёшь.",
    end: "Она надела тапки. Так нечестно!",
    colors: [0xe8c5ac, 0x318e93, 0x57839b], window: 10,
    layout: [["shoe", 4.7], ["bench", 7, "shoe"], ["shoe", 10],
      ["cabinet", 13.5, "shoe"], ["shoe", 16], ["shelf", 19.5, "shoe"]]
  },
  {
    title: "Спальня", line: "А в переноске что, сыр?",
    end: "Сыра там не было. Дверца щёлкнула.",
    colors: [0xbdb6d2, 0x83598a, 0xec8b7b], window: 5.2, carrier: true,
    layout: [["rug", 5, true], ["bed", 9.5, true], ["teddy", 13.2],
      ["case", 16.8, true], ["bench", 20, "pillow"]]
  },
  {
    title: "Такси", line: "Щёлк. Я тоже так умею.",
    end: "Водитель высадил нас у зоомагазина. Сервис!",
    colors: [0x7696ae, 0xb95141, 0x375979], window: 9.6, car: true,
    layout: [["bag", 4.5], ["seat", 7, true], ["case", 10.1, true],
      ["seat", 13, "cup"], ["ball", 16], ["seat", 19.5, "teddy"]]
  },
  {
    title: "Зоомагазин", line: "О, сосиска! Никто не видит?",
    end: "Улика съедена. А клиника за соседней дверью.",
    colors: [0xf8d891, 0x4e9e83, 0xde7556], window: 10.05,
    layout: [["box", 4.5], ["bench", 7.3, "ball"], ["shelf", 10, "jar"],
      ["bag", 13], ["table", 16.4, "teddy"], ["pot", 20]]
  },
  {
    title: "Приёмная", line: "Кто последний на коготочки?",
    end: "Очередь расступилась. Как вежливо.",
    colors: [0x9dd6d6, 0x4487ae, 0x479c98], window: 13, clinic: true,
    layout: [["scale", 4.7, true], ["sofa", 8.8, "bag"], ["rug", 8.8],
      ["pot", 12.5], ["desk", 16, true], ["bench", 20, "firstaid"]]
  },
  {
    title: "Грумерская", line: "Ванна? У меня язык есть.",
    end: "Грумер ушёл сушить фен. Я свернула налево.",
    colors: [0xe6b8bf, 0xd35471, 0x8c74ae], window: 18.4, clinic: true,
    layout: [["towel", 4.5], ["exam", 8, "bottle"], ["roll", 11.6],
      ["cabinet", 14.3, "towel"], ["rug", 18.9, true]]
  },
  {
    title: "Лаборатория", line: "Вам анализы? А баночка где?",
    end: "«Вы точно натощак?» Я промолчала.",
    colors: [0xb7d8b8, 0x347e83, 0x5ca7ac], window: 11.84, clinic: true,
    layout: [["cabinet", 5, "firstaid"], ["table", 8.6, "scope"], ["box", 12],
      ["bench", 14.6, "cup"], ["shelf", 17.3, "jar"], ["roll", 20]]
  },
  {
    title: "Рентген", line: "А это фото обязательно делать?",
    end: "Сосиску нашли. Про когти пока не вспомнили.",
    colors: [0x819bb9, 0x626098, 0x407993], window: 7.6, clinic: true,
    layout: [["bag", 4.6], ["scale", 7.3, true], ["exam", 11, true],
      ["desk", 15.5, "screen"], ["case", 19.3, "firstaid"]]
  },
  {
    title: "Кабинет врача", line: "«Ну, показывай лапки». А можно фокус?",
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
    bonus: 0, time: 0, finish: 0, action: 0, effect: null, puddles: []
  };
}

export function curtainAt(s) {
  return s.curtains.find(c => Math.abs(c.x - s.x) < 0.54 && s.y <= 4.35);
}

export function nearby(s) {
  if (s.y < 0.45 && Math.abs(s.x - bowlX) < 1.2) return "water";
  if (s.score === s.targets.length && s.x > exitX - 1.15 && s.y < 0.8) return "exit";
  const cloth = curtainAt(s);
  if (cloth && !cloth.marked) return cloth;
  let nearest = null, distance = Infinity;
  for (const t of s.targets) {
    if (t.marked || s.y < t.y - 0.18 || s.y > t.y + t.h + 0.7) continue;
    const d = Math.abs(t.x - s.x) - t.w / 2;
    if (d < 0.93 && d < distance) {
      nearest = t;
      distance = d;
    }
  }
  return nearest;
}

export function act(s) {
  if (s.finish || s.action > 0) return;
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
  const amount = target?.required ? cost : 6;
  if (s.water < amount) return "empty";
  s.water -= amount;
  s.action = 0.36;
  if (target) {
    target.marked = true;
    if (target.required) s.score++;
    else s.bonus++;
  }
  const x = target?.w ? Math.max(target.x-target.w*0.34, Math.min(target.x+target.w*0.34,s.x)) : target?.x ?? s.x;
  const y = target?.required ? target.y + target.h : groundBelow(s,x);
  if (s.puddles.length === 48) s.puddles.shift();
  s.puddles.push({ x, y, start: s.time });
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

// A tap gives a full jump. Passing through furniture from below keeps the return to water open.
export function step(s, dt, direction, tapped, held) {
  s.time += dt;
  if (s.finish) {
    s.finish += dt;
    return;
  }
  s.action = Math.max(0, s.action - dt);
  if (!s.action) s.effect = null;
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
      s.vy = 9.4;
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
