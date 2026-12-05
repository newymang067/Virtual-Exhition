import * as THREE from "https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js";

const canvas = document.querySelector("#world");
const scene = new THREE.Scene();

scene.background = new THREE.Color(0xaaa8a4);
scene.fog = new THREE.Fog(0xaaa8a4, 28, 65);

const camera = new THREE.PerspectiveCamera(
  72,
  innerWidth / innerHeight,
  0.1,
  100
);

camera.position.set(0, 1.65, 5.8);
camera.rotation.order = "YXZ";

const renderer = new THREE.WebGLRenderer({
  canvas,
  antialias: true
});

renderer.setPixelRatio(Math.min(devicePixelRatio, 1.6));
renderer.setSize(innerWidth, innerHeight);
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.05;

/* MATERIALS */

const M = {
  white: new THREE.MeshStandardMaterial({
    color: 0xe8e5df,
    roughness: 0.88
  }),

  floor: new THREE.MeshStandardMaterial({
    color: 0x777572,
    roughness: 0.72
  }),

  black: new THREE.MeshStandardMaterial({
    color: 0x111111,
    roughness: 0.72
  }),

  red: new THREE.MeshStandardMaterial({
    color: 0x9e2028,
    roughness: 0.65
  }),

  metal: new THREE.MeshStandardMaterial({
    color: 0x333333,
    metalness: 0.55,
    roughness: 0.4
  })
};

const interactables = [];
const keys = {};

let yaw = 0;
let pitch = 0;
let started = false;
let modalOpen = false;
let nearest = null;

const touch =
  matchMedia("(pointer:coarse)").matches ||
  ("ontouchstart" in window);

/* BASIC OBJECT FUNCTIONS */

function box(w, h, d, mat, x, y, z) {
  const o = new THREE.Mesh(
    new THREE.BoxGeometry(w, h, d),
    mat
  );

  o.position.set(x, y, z);
  o.receiveShadow = true;

  scene.add(o);
  return o;
}

function floorRoom(cx, w, d) {
  box(w, 0.25, d, M.floor, cx, -0.125, 0);
  box(w, 0.2, d, M.white, cx, 5.5, 0);
}

function wallZ(cx, z, w) {
  box(w, 5.5, 0.25, M.white, cx, 2.75, z);
}

function wallX(x, z, d) {
  box(0.25, 5.5, d, M.white, x, 2.75, z);
}

function texture(draw, w = 1400, h = 900) {
  const c = document.createElement("canvas");

  c.width = w;
  c.height = h;

  const ctx = c.getContext("2d");
  draw(ctx, w, h);

  const t = new THREE.CanvasTexture(c);

  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = renderer.capabilities.getMaxAnisotropy();

  return t;
}

function graphic(tex, w, h, x, y, z, ry = 0) {
  const o = new THREE.Mesh(
    new THREE.PlaneGeometry(w, h),
    new THREE.MeshBasicMaterial({
      map: tex,
      side: THREE.DoubleSide
    })
  );

  o.position.set(x, y, z);
  o.rotation.y = ry;

  scene.add(o);
  return o;
}

function addInfo(mesh, title, description) {
  interactables.push({
    mesh,
    title,
    description
  });
}

function spot(x, y, z, tx, ty, tz, power = 55) {
  const l = new THREE.SpotLight(
    0xfff1df,
    power,
    19,
    Math.PI / 5,
    0.65
  );

  l.position.set(x, y, z);
  l.target.position.set(tx, ty, tz);

  scene.add(l, l.target);
}

/* LIGHTING */

scene.add(
  new THREE.HemisphereLight(
    0xffffff,
    0x57514c,
    2
  )
);

scene.add(
  new THREE.AmbientLight(
    0xffffff,
    0.4
  )
);

/* ==================================
   ROOM 01 — HATE SPEECH
================================== */

floorRoom(0, 14, 18);

wallZ(0, -9, 14);
wallZ(0, 9, 14);

/* ผนังด้านซ้ายเว้นช่องประตูเชื่อมห้อง 2 */

wallX(-7, -3.1, 11.8);
wallX(-7, 7.8, 2.4);

box(
  0.25, 2.3, 2.8,
  M.white,
  -7, 4.35, 5.2
);

wallX(7, 0, 18);

/* POSTER ด้านหลังห้อง 1 */

const r1tex = texture((c, w, h) => {
  c.fillStyle = "#e8e5df";
  c.fillRect(0, 0, w, h);

  c.fillStyle = "#9e2028";
  c.font = "bold 105px Georgia";
  c.fillText("Hate Speech", 70, 170);

  c.fillStyle = "#171717";
  c.font = "bold 66px Arial,Tahoma";
  c.fillText("คืออะไร?", 75, 275);

  c.font = "36px Arial,Tahoma";
  c.fillText(
    "คำพูดที่สร้างความเกลียดชัง ดูถูก หรือแบ่งแยกผู้อื่น",
    75, 370
  );

  c.fillStyle = "#9e2028";
  c.fillRect(75, 430, 1050, 8);

  c.fillStyle = "#171717";
  c.font = "42px Arial,Tahoma";
  c.fillText(
    "คำพูดมีผลกระทบมากกว่าที่คิด",
    75, 535
  );

  c.font = "30px Arial,Tahoma";
  c.fillText(
    "หยุดคิดก่อนพูด และเคารพศักดิ์ศรีของกันและกัน",
    75, 600
  );
});

const r1 = graphic(
  r1tex,
  10, 4.8,
  0, 2.8, -8.82
);

addInfo(
  r1,
  "Hate Speech คืออะไร?",
  "Hate Speech คือถ้อยคำหรือการสื่อสารที่โจมตี ดูถูก ลดทอนคุณค่าหรือสร้างความเกลียดชังต่อบุคคลหรือกลุ่มบุคคล โดยอาจเกี่ยวข้องกับอัตลักษณ์หรือคุณลักษณะของบุคคล"
);

/* POSTER ด้านข้างห้อง 1 */

const r1sideTex = texture((c, w, h) => {
  c.fillStyle = "#111";
  c.fillRect(0, 0, w, h);

  c.fillStyle = "#fff";
  c.font = "bold 76px Georgia";
  c.fillText("Hate Speech", 50, 145);

  c.fillStyle = "#d43b45";
  c.fillRect(50, 180, 600, 8);

  c.fillStyle = "#fff";
  c.font = "40px Arial,Tahoma";

  [
    "คำพูดที่สร้างความเกลียดชัง",
    "ดูถูก หรือแบ่งแยกผู้อื่น",
    "พบได้ทั้งในโลกออนไลน์",
    "และในชีวิตจริง"
  ].forEach((s, i) => {
    c.fillText(s, 50, 300 + i * 90);
  });
});

const r1side = graphic(
  r1sideTex,
  4.8, 4.8,
  -6.82, 2.8, 0,
  Math.PI / 2
);

addInfo(
  r1side,
  "คำพูดมีผลกระทบ",
  "ถ้อยคำที่ดูเหมือนเป็นเรื่องเล็ก อาจส่งผลต่อความรู้สึก ความสัมพันธ์ และบรรยากาศในสังคมได้"
);

/* แท่นจัดแสดงกลางห้อง */

box(1.7, 1.1, 1.4, M.black, 0, 0.55, 1);
box(1.74, 0.05, 1.44, M.red, 0, 1.12, 1);

const r1top = graphic(
  texture((c, w, h) => {
    c.fillStyle = "#111";
    c.fillRect(0, 0, w, h);

    c.textAlign = "center";

    c.fillStyle = "#fff";
    c.font = "bold 65px Arial";
    c.fillText("THINK", w / 2, 145);

    c.fillStyle = "#d33";
    c.fillText("BEFORE", w / 2, 245);

    c.fillStyle = "#fff";
    c.fillText("YOU SPEAK", w / 2, 345);
  }, 600, 420),
  1.1, 0.75,
  0, 1.85, 1
);

addInfo(
  r1top,
  "Think before you speak",
  "ก่อนส่งต่อหรือพูดข้อความใด ลองพิจารณาความหมาย เจตนา และผลกระทบต่อผู้อื่น"
);

spot(-3, 5, 3, 0, 1, -3, 48);
spot(3, 5, -3, 0, 1, -5, 48);


/* ==================================
   ROOM 02 — RECOGNIZING HATE SPEECH
================================== */

const c2 = -14;

floorRoom(c2, 14, 20);

wallZ(c2, 10, 14);
wallZ(c2, -10, 14);

/* ผนังซ้ายเว้นทางเข้า */

wallX(-7, -3.1, 11.8);
wallX(-7, 7.8, 2.4);

box(
  0.25, 2.3, 2.8,
  M.white,
  -7, 4.35, 5.2
);

/* ผนังปลายห้อง เตรียมไว้สำหรับห้อง 3 */

wallX(-21, 0, 20);


/* SECTION 01 — PROJECTION WALL */

const projectionTex = texture((c, w, h) => {
  c.fillStyle = "#e9e6e0";
  c.fillRect(0, 0, w, h);

  c.fillStyle = "#9e2028";
  c.font = "bold 58px Arial,Tahoma";

  c.fillText(
    "คุณเคยเห็นข้อความเหล่านี้หรือไม่?",
    55, 105
  );

  const a = [
    ["ไอสลิ่ม", 55, 245, 62],
    ["ไอสามกีบ", 490, 230, 54],
    ["ไอกะเทยประยุกต์", 930, 255, 42],
    ["ดำตับเป็ด", 180, 385, 58],
    ["อีบ้านนอก", 680, 390, 52],
    ["ต่างด้าว", 1110, 440, 47],
    ["ไออ้วน", 70, 550, 52],
    ["มนุษย์ป้า", 430, 540, 48],
    ["มนุษย์ลุง", 850, 570, 50],
    ["พวกขยะเปียก", 1060, 680, 46],
    ["อีแก่หัวโบราณ", 180, 700, 43],
    ["เสนียด", 650, 750, 60],
    ["คำพูดดูถูก", 970, 850, 44],
    ["คำพูดแบ่งแยก", 80, 910, 47],
    ["เหมารวมคนทั้งกลุ่ม", 540, 980, 42],
    ["พวกเขาก็เป็นคนเหมือนเรา", 950, 1050, 37]
  ];

  a.forEach(([s, x, y, size], i) => {
    c.save();

    c.translate(x, y);
    c.rotate((i % 5 - 2) * 0.035);

    c.font = `bold ${size}px Arial,Tahoma`;
    c.fillStyle = i % 4 === 0
      ? "#9e2028"
      : "#171717";

    c.fillText(s, 0, 0);
    c.restore();
  });

  c.fillStyle = "#9e2028";
  c.font = "26px Arial";

  c.fillText(
    "WORDS • IDENTITY • RESPECT",
    55, 1140
  );
}, 1500, 1200);

const projection = graphic(
  projectionTex,
  12.4, 4.9,
  c2, 2.8, 9.82
);

addInfo(
  projection,
  "คุณเคยเห็นข้อความเหล่านี้หรือไม่?",
  "ตัวอย่างถ้อยคำในพื้นที่นี้เป็นข้อความที่ใช้ดูถูก เหยียดหยาม หรือแบ่งแยกบุคคลและกลุ่มคน จัดแสดงเพื่อให้ผู้ชมพิจารณาความหมายและผลกระทบ ไม่ใช่เพื่อสนับสนุนการใช้ถ้อยคำเหล่านั้น"
);

box(
  0.85, 0.32, 0.7,
  M.black,
  c2, 5.05, 6.8
);

box(
  3, 0.035, 0.12,
  M.red,
  c2, 0.02, 7.8
);


/* SECTION 02 — QUESTION WALL */

const questionTex = texture((c, w, h) => {
  c.fillStyle = "#e9e6e0";
  c.fillRect(0, 0, w, h);

  c.textAlign = "center";

  c.fillStyle = "#a01e29";
  c.font = "bold 76px Arial,Tahoma";

  c.fillText(
    "คุณรู้หรือไม่ว่า",
    w / 2, 310
  );

  c.font = "bold 100px Arial,Tahoma";

  c.fillText(
    "มันคือ",
    w / 2, 455
  );

  c.font = "bold 100px Georgia";

  c.fillText(
    "HATE SPEECH?",
    w / 2, 620
  );

  c.fillStyle = "#171717";
  c.fillRect(240, 690, w - 480, 8);
});

const question = graphic(
  questionTex,
  11.7, 4.7,
  -7.18, 2.8, 0,
  -Math.PI / 2
);

addInfo(
  question,
  "คุณรู้หรือไม่ว่ามันคือ Hate Speech?",
  "ข้อความบางอย่างอาจถูกมองว่าเป็นเรื่องปกติ แต่เราควรพิจารณาว่าข้อความนั้นกำลังโจมตีใคร เหมารวมคนหรือไม่ และส่งผลต่อผู้ถูกกล่าวถึงอย่างไร"
);

spot(-10, 5, 0, -14, 1, 0, 60);


/* SECTION 03 — HOW TO RECOGNIZE HATE SPEECH */

const guideTex = texture((c, w, h) => {
  c.fillStyle = "#e9e6e0";
  c.fillRect(0, 0, w, h);

  c.fillStyle = "#a01e29";
  c.font = "bold 62px Arial,Tahoma";

  c.fillText(
    "ไม่รู้ไม่เป็นไร เรามีวิธีแยก Hate Speech",
    55, 105
  );

  c.fillStyle = "#171717";
  c.font = "bold 38px Arial,Tahoma";

  c.fillText(
    "1. คำพูดนั้นโจมตีสิ่งที่เขาทำ หรือสิ่งที่เขาเป็น?",
    55, 255
  );

  c.font = "29px Arial,Tahoma";

  c.fillText(
    "สิ่งที่ทำคือพฤติกรรมหรือความคิด แต่สิ่งที่เป็น เช่น เชื้อชาติ เพศ",
    95, 315
  );

  c.fillText(
    "สีผิว หรือลักษณะภายนอกอื่น ๆ",
    95, 365
  );

  c.font = "bold 38px Arial,Tahoma";

  c.fillText(
    "2. คำพูดนั้นกำลังเหมารวมคนทั้งกลุ่มอยู่หรือไม่?",
    55, 520
  );

  c.fillText(
    "3. คำพูดนั้นกำลังทำให้ผู้ถูกวิจารณ์ดูต่ำกว่ามนุษย์",
    55, 690
  );

  c.font = "29px Arial,Tahoma";

  c.fillText(
    "(Dehumanization) หรือดูน่ากลัว (Demonization) หรือทำให้ดู",
    95, 750
  );

  c.fillText(
    "แบ่งแยก เลือกปฏิบัติหรือไม่?",
    95, 800
  );

  c.fillStyle = "#a01e29";
  c.fillRect(55, 900, w - 110, 8);

  c.fillStyle = "#171717";
  c.font = "30px Arial,Tahoma";

  c.fillText(
    "สังเกต • ตั้งคำถาม • เคารพศักดิ์ศรีของทุกคน",
    55, 990
  );
});

const guide = graphic(
  guideTex,
  12.4, 4.9,
  c2, 2.8, -9.82,
  Math.PI
);

addInfo(
  guide,
  "วิธีแยก Hate Speech",
  "1. คำพูดนั้นโจมตีสิ่งที่เขาทำ หรือสิ่งที่เขาเป็น? สิ่งที่ทำคือพฤติกรรมหรือความคิด แต่สิ่งที่เป็น เช่น เชื้อชาติ เพศ สีผิว หรือลักษณะภายนอกอื่น ๆ\n\n2. คำพูดนั้นกำลังเหมารวมคนทั้งกลุ่มอยู่หรือไม่?\n\n3. คำพูดนั้นกำลังทำให้ผู้ถูกวิจารณ์ดูต่ำกว่ามนุษย์ (Dehumanization) หรือดูน่ากลัว (Demonization) หรือทำให้ดูแบ่งแยก เลือกปฏิบัติหรือไม่?"
);

spot(-18, 5, 6, -18, 0, 8, 58);
spot(-14, 5, 0, -14, 0, 0, 52);
spot(-10, 5, -6, -14, 0, -9, 58);


/* ==================================
   DECORATION AND LIGHTING
================================== */

box(
  1.25, 0.95, 1,
  M.black,
  -18, 0.475, 3.3
);

box(
  1.29, 0.045, 1.04,
  M.red,
  -18, 0.97, 3.3
);

box(
  1.25, 0.95, 1,
  M.black,
  -10, 0.475, -4.5
);

box(
  1.29, 0.045, 1.04,
  M.red,
  -10, 0.97, -4.5
);

/* รางไฟบนเพดาน */

[-6, 0, 6].forEach(z => {
  box(
    13, 0.07, 0.08,
    M.metal,
    c2, 5.32, z
  );

  [-18, -14, -10].forEach(x => {
    const lamp = new THREE.Mesh(
      new THREE.CylinderGeometry(
        0.12, 0.18, 0.22, 12
      ),
      M.black
    );

    lamp.position.set(x, 5.12, z);
    scene.add(lamp);
  });
});

/* ป้ายเตรียมห้อง 3 */

const futureTex = texture((c, w, h) => {
  c.fillStyle = "#111";
  c.fillRect(0, 0, w, h);

  c.fillStyle = "#fff";
  c.textAlign = "center";
  c.font = "bold 55px Arial";

  c.fillText("ROOM 03", w / 2, 100);

  c.fillStyle = "#c52d36";
  c.font = "30px Arial";

  c.fillText("COMING NEXT", w / 2, 155);
}, 500, 200);

graphic(
  futureTex,
  2.5, 1,
  -20.82, 3.8, -5.2,
  Math.PI / 2
);


/* ==================================
   WALKING AREA AND ROOM CONNECTION
================================== */

const bounds = [
  {
    minX: -7.55,
    maxX: 6.55,
    minZ: -8.55,
    maxZ: 8.55
  },
  {
    minX: -20.55,
    maxX: -6.45,
    minZ: -9.55,
    maxZ: 9.55
  }
];

function inRoom(x, z, b) {
  return (
    x >= b.minX &&
    x <= b.maxX &&
    z >= b.minZ &&
    z <= b.maxZ
  );
}

function canMove(x, z) {
  if (!bounds.some(b => inRoom(x, z, b))) {
    return false;
  }

  const crossedJoin =
    (camera.position.x > -7 && x <= -7) ||
    (camera.position.x < -7 && x >= -7);

  if (crossedJoin && !(z > 3.45 && z < 6.95)) {
    return false;
  }

  return true;
}


/* ==================================
   INTERFACE
================================== */

const loading = document.querySelector("#loading");
const intro = document.querySelector("#intro");
const hud = document.querySelector("#hud");
const mobile = document.querySelector("#mobile-controls");

const roomLabel = document.querySelector("#room-label");
const hint = document.querySelector("#hint");

const modal = document.querySelector("#info-modal");
const infoTitle = document.querySelector("#info-title");
const infoDesc = document.querySelector("#info-description");


/* START */

function start() {
  started = true;

  intro.classList.add("hidden");
  hud.classList.remove("hidden");

  if (touch) {
    mobile.classList.remove("hidden");
  } else {
    canvas.requestPointerLock?.();
  }
}

document
  .querySelector("#start-button")
  .addEventListener("click", start);


/* EXIT */

document
  .querySelector("#exit-button")
  .addEventListener("click", () => {
    started = false;
    modalOpen = false;

    modal.classList.add("hidden");
    mobile.classList.add("hidden");
    hud.classList.add("hidden");
    intro.classList.remove("hidden");

    document.exitPointerLock?.();
  });


/* SHOW INFORMATION */

function showInfo(item) {
  if (!item) return;

  modalOpen = true;

  infoTitle.textContent = item.title;
  infoDesc.textContent = item.description;

  modal.classList.remove("hidden");

  document.exitPointerLock?.();
}


/* CLOSE INFORMATION */

function closeInfo() {
  modalOpen = false;

  modal.classList.add("hidden");

  if (started && !touch) {
    canvas.requestPointerLock?.();
  }
}

document
  .querySelector("#close-info")
  .addEventListener("click", closeInfo);

document
  .querySelector("#continue-button")
  .addEventListener("click", closeInfo);


/* MOBILE READ BUTTON */

document
  .querySelector("#interact-button")
  .addEventListener("click", () => {
    showInfo(nearest);
  });


/* ==================================
   COMPUTER CONTROLS
================================== */

document.addEventListener("mousemove", e => {
  if (
    !started ||
    touch ||
    modalOpen ||
    document.pointerLockElement !== canvas
  ) {
    return;
  }

  yaw -= e.movementX * 0.0022;

  pitch = THREE.MathUtils.clamp(
    pitch - e.movementY * 0.0022,
    -1.25,
    1.25
  );
});

document.addEventListener("keydown", e => {
  keys[e.code] = true;

  if (
    e.code === "KeyE" &&
    started &&
    !modalOpen
  ) {
    showInfo(nearest);
  }

  if (e.code === "Escape" && modalOpen) {
    closeInfo();
  }
});

document.addEventListener("keyup", e => {
  keys[e.code] = false;
});


/* ==================================
   TOUCHSCREEN CONTROLS
================================== */

const joystick = document.querySelector("#joystick");
const stick = document.querySelector("#stick");
const look = document.querySelector("#look-zone");

let joy = { x: 0, y: 0 };
let joyId = null;
let lookId = null;
let last = { x: 0, y: 0 };


/* JOYSTICK */

function setStick(dx, dy) {
  const max = 37;
  const len = Math.hypot(dx, dy);

  const s = len > max ? max / len : 1;

  const x = dx * s;
  const y = dy * s;

  stick.style.transform =
    `translate(${x}px, ${y}px)`;

  joy = {
    x: x / max,
    y: y / max
  };
}

joystick.addEventListener("pointerdown", e => {
  joyId = e.pointerId;

  joystick.setPointerCapture(e.pointerId);

  const r = joystick.getBoundingClientRect();

  setStick(
    e.clientX - r.left - r.width / 2,
    e.clientY - r.top - r.height / 2
  );
});

joystick.addEventListener("pointermove", e => {
  if (e.pointerId !== joyId) return;

  const r = joystick.getBoundingClientRect();

  setStick(
    e.clientX - r.left - r.width / 2,
    e.clientY - r.top - r.height / 2
  );
});

function endJoy(e) {
  if (e.pointerId !== joyId) return;

  joyId = null;
  joy = { x: 0, y: 0 };

  stick.style.transform = "translate(0,0)";
}

joystick.addEventListener("pointerup", endJoy);
joystick.addEventListener("pointercancel", endJoy);


/* LOOK AROUND BY SWIPING */

look.addEventListener("pointerdown", e => {
  lookId = e.pointerId;

  last = {
    x: e.clientX,
    y: e.clientY
  };

  look.setPointerCapture(e.pointerId);
});

look.addEventListener("pointermove", e => {
  if (
    e.pointerId !== lookId ||
    !started ||
    modalOpen
  ) {
    return;
  }

  const dx = e.clientX - last.x;
  const dy = e.clientY - last.y;

  last = {
    x: e.clientX,
    y: e.clientY
  };

  yaw -= dx * 0.004;

  pitch = THREE.MathUtils.clamp(
    pitch - dy * 0.004,
    -1.25,
    1.25
  );
});

function endLook(e) {
  if (e.pointerId === lookId) {
    lookId = null;
  }
}

look.addEventListener("pointerup", endLook);
look.addEventListener("pointercancel", endLook);


/* ==================================
   MOVEMENT
================================== */

const clock = new THREE.Clock();

function move(dt) {
  if (!started || modalOpen) return;

  let f = 0;
  let s = 0;

  /* COMPUTER */

  if (keys.KeyW || keys.ArrowUp) f++;
  if (keys.KeyS || keys.ArrowDown) f--;

  if (keys.KeyD || keys.ArrowRight) s++;
  if (keys.KeyA || keys.ArrowLeft) s--;

  /* TOUCHSCREEN */

  if (touch) {
    f -= joy.y;
    s += joy.x;
  }

  const len = Math.hypot(f, s);

  if (len < 0.01) return;

  f /= Math.max(1, len);
  s /= Math.max(1, len);

  const v = 3.4 * dt;

  const dx =
    (Math.sin(yaw) * f +
     Math.cos(yaw) * s) * v;

  const dz =
    (Math.cos(yaw) * f -
     Math.sin(yaw) * s) * v;

  const nx = camera.position.x + dx;
  const nz = camera.position.z + dz;

  if (canMove(nx, camera.position.z)) {
    camera.position.x = nx;
  }

  if (canMove(camera.position.x, nz)) {
    camera.position.z = nz;
  }
}


/* ==================================
   UPDATE ROOM LABEL AND INTERACTION
================================== */

function update() {
  roomLabel.textContent =
    camera.position.x < -7.2
      ? "ROOM 02 — RECOGNIZING HATE SPEECH"
      : "ROOM 01 — HATE SPEECH";

  nearest = null;

  let best = 3.3;

  for (const item of interactables) {
    const p = item.mesh.position;

    const d = Math.hypot(
      camera.position.x - p.x,
      camera.position.z - p.z
    );

    if (d < best) {
      best = d;
      nearest = item;
    }
  }

  hint.textContent = nearest
    ? "กด E หรือปุ่มอ่าน เพื่อดูข้อมูล"
    : "เดินสำรวจนิทรรศการได้อย่างอิสระ";
}


/* ==================================
   ANIMATION LOOP
================================== */

function animate() {
  requestAnimationFrame(animate);

  const dt = Math.min(
    clock.getDelta(),
    0.04
  );

  move(dt);

  camera.rotation.set(
    pitch,
    yaw,
    0,
    "YXZ"
  );

  update();

  renderer.render(scene, camera);
}

animate();


/* RESPONSIVE RESIZE */

addEventListener("resize", () => {
  camera.aspect = innerWidth / innerHeight;

  camera.updateProjectionMatrix();

  renderer.setPixelRatio(
    Math.min(devicePixelRatio, 1.6)
  );

  renderer.setSize(
    innerWidth,
    innerHeight
  );
});


/* FINISH LOADING */

loading.classList.add("hidden");
