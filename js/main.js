
import * as THREE from "https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js";

/* =========================================
   SETUP
========================================= */

const canvas = document.querySelector("#world");
const scene = new THREE.Scene();

scene.background = new THREE.Color(0xaaa8a4);
scene.fog = new THREE.Fog(0xaaa8a4, 35, 75);

const camera = new THREE.PerspectiveCamera(
  72, innerWidth / innerHeight, 0.1, 100
);

camera.position.set(0, 1.65, 5.8);
camera.rotation.order = "YXZ";

const renderer = new THREE.WebGLRenderer({
  canvas,
  antialias: true
});

renderer.setPixelRatio(Math.min(devicePixelRatio, 1.5));
renderer.setSize(innerWidth, innerHeight);
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.05;

const isTouch =
  matchMedia("(pointer: coarse)").matches ||
  "ontouchstart" in window;

const materials = {
  white: new THREE.MeshStandardMaterial({ color: 0xe8e5df, roughness: 0.9 }),
  floor: new THREE.MeshStandardMaterial({ color: 0x777572, roughness: 0.8 }),
  black: new THREE.MeshStandardMaterial({ color: 0x111111, roughness: 0.8 }),
  red: new THREE.MeshStandardMaterial({ color: 0x9e2028, roughness: 0.7 }),
  metal: new THREE.MeshStandardMaterial({ color: 0x333333, metalness: 0.5 })
};

const interactables = [];
const keys = {};

let started = false;
let modalOpen = false;
let yaw = 0;
let pitch = 0;
let nearest = null;

/* =========================================
   HELPERS
========================================= */

function addBox(w, h, d, material, x, y, z) {
  const mesh = new THREE.Mesh(
    new THREE.BoxGeometry(w, h, d),
    material
  );

  mesh.position.set(x, y, z);
  scene.add(mesh);
  return mesh;
}

function addWallX(x, z, depth) {
  return addBox(0.25, 5.5, depth, materials.white, x, 2.75, z);
}

function addWallZ(x, z, width) {
  return addBox(width, 5.5, 0.25, materials.white, x, 2.75, z);
}

function addFloor(x, width, depth) {
  addBox(width, 0.25, depth, materials.floor, x, -0.125, 0);
  addBox(width, 0.2, depth, materials.white, x, 5.5, 0);
}

function makeTexture(draw, width = 1400, height = 900) {
  const c = document.createElement("canvas");
  c.width = width;
  c.height = height;

  const ctx = c.getContext("2d");
  draw(ctx, width, height);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = renderer.capabilities.getMaxAnisotropy();

  return tex;
}

function addGraphic(tex, width, height, x, y, z, rotationY = 0) {
  const mesh = new THREE.Mesh(
    new THREE.PlaneGeometry(width, height),
    new THREE.MeshBasicMaterial({
      map: tex,
      side: THREE.DoubleSide
    })
  );

  mesh.position.set(x, y, z);
  mesh.rotation.y = rotationY;
  scene.add(mesh);

  return mesh;
}

function addInfo(mesh, title, description) {
  interactables.push({ mesh, title, description });
}

function addSpot(x, y, z, tx, ty, tz, intensity = 45) {
  const light = new THREE.SpotLight(
    0xfff1df, intensity, 20, Math.PI / 5, 0.65
  );

  light.position.set(x, y, z);
  light.target.position.set(tx, ty, tz);

  scene.add(light, light.target);
}

/* =========================================
   LIGHTS
========================================= */

scene.add(new THREE.HemisphereLight(0xffffff, 0x57514c, 2));
scene.add(new THREE.AmbientLight(0xffffff, 0.45));

/* =========================================
   ROOM 1
   HATE SPEECH
========================================= */

addFloor(0, 14, 18);

// Front and back walls
addWallZ(0, -9, 14);
addWallZ(0, 9, 14);

// Right wall
addWallX(7, 0, 18);

// Left wall: leave doorway open between z = 2.8 and 6.6
addWallX(-7, -3.1, 11.8);
addWallX(-7, 7.8, 2.4);

// Door frame: only side pillars and top beam
addBox(0.25, 5.5, 0.25, materials.black, -7, 2.75, 2.8);
addBox(0.25, 5.5, 0.25, materials.black, -7, 2.75, 6.6);
addBox(0.25, 0.25, 3.8, materials.black, -7, 5.38, 4.7);

// Main information panel at the back wall
const room1MainTex = makeTexture((c, w, h) => {
  c.fillStyle = "#e8e5df";
  c.fillRect(0, 0, w, h);

  c.fillStyle = "#9e2028";
  c.font = "bold 105px Georgia";
  c.fillText("Hate Speech", 70, 170);

  c.fillStyle = "#171717";
  c.font = "bold 66px Arial,Tahoma";
  c.fillText("คืออะไร?", 75, 275);

  c.font = "36px Arial,Tahoma";
  c.fillText("คำพูดที่สร้างความเกลียดชัง ดูถูก หรือแบ่งแยกผู้อื่น", 75, 370);

  c.fillStyle = "#9e2028";
  c.fillRect(75, 430, 1050, 8);

  c.fillStyle = "#171717";
  c.font = "42px Arial,Tahoma";
  c.fillText("คำพูดมีผลกระทบมากกว่าที่คิด", 75, 535);
  c.font = "30px Arial,Tahoma";
  c.fillText("หยุดคิดก่อนพูด และเคารพศักดิ์ศรีของกันและกัน", 75, 600);
});

const room1Main = addGraphic(
  room1MainTex, 10, 4.8, 0, 2.8, -8.82
);

addInfo(
  room1Main,
  "Hate Speech คืออะไร?",
  "Hate Speech คือถ้อยคำหรือการสื่อสารที่โจมตี ดูถูก ลดทอนคุณค่าหรือสร้างความเกลียดชังต่อบุคคลหรือกลุ่มบุคคล โดยอาจเกี่ยวข้องกับอัตลักษณ์หรือคุณลักษณะของบุคคล"
);

// Side information panel
const room1SideTex = makeTexture((c, w, h) => {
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
  ].forEach((s, i) => c.fillText(s, 50, 300 + i * 90));
});

const room1Side = addGraphic(
  room1SideTex, 4.8, 4.8, -6.82, 2.8, -3.1, Math.PI / 2
);

addInfo(
  room1Side,
  "คำพูดมีผลกระทบ",
  "ถ้อยคำที่ดูเหมือนเป็นเรื่องเล็ก อาจส่งผลต่อความรู้สึก ความสัมพันธ์ และบรรยากาศในสังคมได้"
);

// Central display pedestal
addBox(1.7, 1.1, 1.4, materials.black, 0, 0.55, 1);
addBox(1.74, 0.05, 1.44, materials.red, 0, 1.12, 1);

const room1PedestalTex = makeTexture((c, w, h) => {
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
}, 600, 420);

const pedestalGraphic = addGraphic(
  room1PedestalTex, 1.1, 0.75, 0, 1.85, 1
);

addInfo(
  pedestalGraphic,
  "Think before you speak",
  "ก่อนส่งต่อหรือพูดข้อความใด ลองพิจารณาความหมาย เจตนา และผลกระทบต่อผู้อื่น"
);

addSpot(-3, 5, 3, 0, 1, -3);
addSpot(3, 5, -3, 0, 1, -5);

/* =========================================
   ROOM 2
   RECOGNIZING HATE SPEECH
========================================= */

const room2Center = -14;

addFloor(room2Center, 14, 20);

// Front and back walls
addWallZ(room2Center, -10, 14);
addWallZ(room2Center, 10, 14);

// Far end wall
addWallX(-21, 0, 20);

// Entry wall at x = -7, with open doorway
addWallX(-7, -3.1, 11.8);
addWallX(-7, 7.8, 2.4);

// Door frame
addBox(0.25, 5.5, 0.25, materials.black, -7, 2.75, 2.8);
addBox(0.25, 5.5, 0.25, materials.black, -7, 2.75, 6.6);
addBox(0.25, 0.25, 3.8, materials.black, -7, 5.38, 4.7);

/* SECTION 1: PROJECTION WALL */

const projectionTex = makeTexture((c, w, h) => {
  c.fillStyle = "#e9e6e0";
  c.fillRect(0, 0, w, h);

  c.fillStyle = "#9e2028";
  c.font = "bold 58px Arial,Tahoma";
  c.fillText("คุณเคยเห็นข้อความเหล่านี้หรือไม่?", 55, 105);

  const words = [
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

  words.forEach(([s, x, y, size], i) => {
    c.save();
    c.translate(x, y);
    c.rotate((i % 5 - 2) * 0.035);

    c.font = `bold ${size}px Arial,Tahoma`;
    c.fillStyle = i % 4 === 0 ? "#9e2028" : "#171717";
    c.fillText(s, 0, 0);

    c.restore();
  });

  c.fillStyle = "#9e2028";
  c.font = "26px Arial";
  c.fillText("WORDS • IDENTITY • RESPECT", 55, 1140);
}, 1500, 1200);

// This wall faces toward the room interior.
// Its normal faces +Z, so no 180-degree rotation is needed.
const projection = addGraphic(
  projectionTex, 12.4, 4.9, room2Center, 2.8, 9.82
);

addInfo(
  projection,
  "คุณเคยเห็นข้อความเหล่านี้หรือไม่?",
  "ตัวอย่างถ้อยคำในพื้นที่นี้เป็นข้อความที่ใช้ดูถูก เหยียดหยาม หรือแบ่งแยกบุคคลและกลุ่มคน จัดแสดงเพื่อให้ผู้ชมพิจารณาความหมายและผลกระทบ ไม่ใช่เพื่อสนับสนุนการใช้ถ้อยคำเหล่านั้น"
);

// Projector
addBox(0.85, 0.32, 0.7, materials.black, room2Center, 5.05, 6.8);

/* SECTION 2: QUESTION WALL */

// Put this panel on the entry-side wall segment,
// away from the doorway opening.
const questionTex = makeTexture((c, w, h) => {
  c.fillStyle = "#e9e6e0";
  c.fillRect(0, 0, w, h);

  c.textAlign = "center";
  c.fillStyle = "#a01e29";

  c.font = "bold 66px Arial,Tahoma";
  c.fillText("คุณรู้หรือไม่ว่า", w / 2, 250);

  c.font = "bold 90px Arial,Tahoma";
  c.fillText("มันคือ", w / 2, 390);

  c.font = "bold 92px Georgia";
  c.fillText("HATE SPEECH?", w / 2, 535);

  c.fillStyle = "#171717";
  c.fillRect(200, 610, w - 400, 8);
}, 1200, 720);

// The panel faces into Room 2 (-X direction).
// Width is limited so it cannot cover the doorway.
const question = addGraphic(
  questionTex, 5.4, 3.6, -7.18, 2.8, -3.1, -Math.PI / 2
);

addInfo(
  question,
  "คุณรู้หรือไม่ว่ามันคือ Hate Speech?",
  "ข้อความบางอย่างอาจถูกมองว่าเป็นเรื่องปกติ แต่เราควรพิจารณาว่าข้อความนั้นกำลังโจมตีใคร เหมารวมคนหรือไม่ และส่งผลต่อผู้ถูกกล่าวถึงอย่างไร"
);

/* SECTION 3: HOW TO RECOGNIZE HATE SPEECH */

const guideTex = makeTexture((c, w, h) => {
  c.fillStyle = "#e9e6e0";
  c.fillRect(0, 0, w, h);

  c.fillStyle = "#a01e29";
  c.font = "bold 62px Arial,Tahoma";
  c.fillText("ไม่รู้ไม่เป็นไร เรามีวิธีแยก Hate Speech", 55, 105);

  c.fillStyle = "#171717";
  c.font = "bold 38px Arial,Tahoma";
  c.fillText("1. คำพูดนั้นโจมตีสิ่งที่เขาทำ หรือสิ่งที่เขาเป็น?", 55, 255);

  c.font = "29px Arial,Tahoma";
  c.fillText("สิ่งที่ทำคือพฤติกรรมหรือความคิด แต่สิ่งที่เป็น เช่น เชื้อชาติ เพศ", 95, 315);
  c.fillText("สีผิว หรือลักษณะภายนอกอื่น ๆ", 95, 365);

  c.font = "bold 38px Arial,Tahoma";
  c.fillText("2. คำพูดนั้นกำลังเหมารวมคนทั้งกลุ่มอยู่หรือไม่?", 55, 520);

  c.fillText("3. คำพูดนั้นกำลังทำให้ผู้ถูกวิจารณ์ดูต่ำกว่ามนุษย์", 55, 690);

  c.font = "29px Arial,Tahoma";
  c.fillText("(Dehumanization) หรือดูน่ากลัว (Demonization) หรือทำให้ดู", 95, 750);
  c.fillText("แบ่งแยก เลือกปฏิบัติหรือไม่?", 95, 800);

  c.fillStyle = "#a01e29";
  c.fillRect(55, 900, w - 110, 8);

  c.fillStyle = "#171717";
  c.font = "30px Arial,Tahoma";
  c.fillText("สังเกต • ตั้งคำถาม • เคารพศักดิ์ศรีของทุกคน", 55, 990);
});

// Faces into Room 2 (+Z direction)
const guide = addGraphic(
  guideTex, 12.4, 4.9, room2Center, 2.8, -9.82
);

addInfo(
  guide,
  "วิธีแยก Hate Speech",
  "1. คำพูดนั้นโจมตีสิ่งที่เขาทำ หรือสิ่งที่เขาเป็น? สิ่งที่ทำคือพฤติกรรมหรือความคิด แต่สิ่งที่เป็น เช่น เชื้อชาติ เพศ สีผิว หรือลักษณะภายนอกอื่น ๆ\n\n2. คำพูดนั้นกำลังเหมารวมคนทั้งกลุ่มอยู่หรือไม่?\n\n3. คำพูดนั้นกำลังทำให้ผู้ถูกวิจารณ์ดูต่ำกว่ามนุษย์ (Dehumanization) หรือดูน่ากลัว (Demonization) หรือทำให้ดูแบ่งแยก เลือกปฏิบัติหรือไม่?"
);

addSpot(-18, 5, 6, -18, 0, 8, 55);
addSpot(-14, 5, 0, -14, 0, 0, 48);
addSpot(-10, 5, -6, -14, 0, -9, 55);

/* Display pedestals */
addBox(1.25, 0.95, 1, materials.black, -18, 0.475, 3.3);
addBox(1.29, 0.045, 1.04, materials.red, -18, 0.97, 3.3);

addBox(1.25, 0.95, 1, materials.black, -10, 0.475, -4.5);
addBox(1.29, 0.045, 1.04, materials.red, -10, 0.97, -4.5);

/* Ceiling light rails */
[-6, 0, 6].forEach(z => {
  addBox(13, 0.07, 0.08, materials.metal, room2Center, 5.32, z);
});

/* =========================================
   ROOM CONNECTION / WALKING
========================================= */

// Both rooms share the doorway at x = -7.
// Doorway is open between z = 2.8 and z = 6.6.

function isInsideRoom(x, z) {
  const room1 =
    x >= -6.8 && x <= 6.8 &&
    z >= -8.8 && z <= 8.8;

  const room2 =
    x >= -20.8 && x <= -7.2 &&
    z >= -9.8 && z <= 9.8;

  return room1 || room2;
}

function canMove(x, z) {
  if (!isInsideRoom(x, z)) return false;

  const crossing =
    (camera.position.x > -7 && x <= -7) ||
    (camera.position.x < -7 && x >= -7);

  if (crossing && !(z > 2.9 && z < 6.5)) {
    return false;
  }

  return true;
}

/* =========================================
   UI
========================================= */

const loading = document.querySelector("#loading");
const intro = document.querySelector("#intro");
const hud = document.querySelector("#hud");
const mobile = document.querySelector("#mobile-controls");

const roomLabel = document.querySelector("#room-label");
const hint = document.querySelector("#hint");

const modal = document.querySelector("#info-modal");
const infoTitle = document.querySelector("#info-title");
const infoDesc = document.querySelector("#info-description");

function start() {
  started = true;
  intro.classList.add("hidden");
  hud.classList.remove("hidden");

  if (isTouch) {
    mobile.classList.remove("hidden");
  } else {
    canvas.requestPointerLock?.();
  }
}

document.querySelector("#start-button").addEventListener("click", start);

document.querySelector("#exit-button").addEventListener("click", () => {
  started = false;
  modalOpen = false;

  modal.classList.add("hidden");
  mobile.classList.add("hidden");
  hud.classList.add("hidden");
  intro.classList.remove("hidden");

  document.exitPointerLock?.();
});

function showInfo(item) {
  if (!item) return;

  modalOpen = true;
  infoTitle.textContent = item.title;
  infoDesc.textContent = item.description;
  modal.classList.remove("hidden");

  document.exitPointerLock?.();
}

function closeInfo() {
  modalOpen = false;
  modal.classList.add("hidden");

  if (started && !isTouch) {
    canvas.requestPointerLock?.();
  }
}

document.querySelector("#close-info").addEventListener("click", closeInfo);
document.querySelector("#continue-button").addEventListener("click", closeInfo);

document.querySelector("#interact-button").addEventListener("click", () => {
  showInfo(nearest);
});

/* =========================================
   COMPUTER CONTROLS
========================================= */

document.addEventListener("mousemove", e => {
  if (
    !started || isTouch || modalOpen ||
    document.pointerLockElement !== canvas
  ) return;

  yaw -= e.movementX * 0.0022;

  pitch = THREE.MathUtils.clamp(
    pitch - e.movementY * 0.0022,
    -1.25, 1.25
  );
});

document.addEventListener("keydown", e => {
  keys[e.code] = true;

  if (e.code === "KeyE" && started && !modalOpen) {
    showInfo(nearest);
  }

  if (e.code === "Escape" && modalOpen) {
    closeInfo();
  }
});

document.addEventListener("keyup", e => {
  keys[e.code] = false;
});

/* =========================================
   TOUCHSCREEN CONTROLS
========================================= */

const joystick = document.querySelector("#joystick");
const stick = document.querySelector("#stick");
const lookZone = document.querySelector("#look-zone");

let joy = { x: 0, y: 0 };
let joyId = null;
let lookId = null;
let lastTouch = { x: 0, y: 0 };

function setStick(dx, dy) {
  const max = 37;
  const len = Math.hypot(dx, dy);
  const scale = len > max ? max / len : 1;

  const x = dx * scale;
  const y = dy * scale;

  stick.style.transform = `translate(${x}px, ${y}px)`;
  joy = { x: x / max, y: y / max };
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

lookZone.addEventListener("pointerdown", e => {
  lookId = e.pointerId;
  lastTouch = { x: e.clientX, y: e.clientY };
  lookZone.setPointerCapture(e.pointerId);
});

lookZone.addEventListener("pointermove", e => {
  if (e.pointerId !== lookId || !started || modalOpen) return;

  const dx = e.clientX - lastTouch.x;
  const dy = e.clientY - lastTouch.y;

  lastTouch = { x: e.clientX, y: e.clientY };

  yaw -= dx * 0.004;
  pitch = THREE.MathUtils.clamp(
    pitch - dy * 0.004,
    -1.25, 1.25
  );
});

function endLook(e) {
  if (e.pointerId === lookId) lookId = null;
}

lookZone.addEventListener("pointerup", endLook);
lookZone.addEventListener("pointercancel", endLook);

/* =========================================
   MOVEMENT
========================================= */

const clock = new THREE.Clock();

function move(dt) {
  if (!started || modalOpen) return;

  let forward = 0;
  let sideways = 0;

  if (keys.KeyW || keys.ArrowUp) forward++;
  if (keys.KeyS || keys.ArrowDown) forward--;

  if (keys.KeyD || keys.ArrowRight) sideways++;
  if (keys.KeyA || keys.ArrowLeft) sideways--;

  if (isTouch) {
    forward -= joy.y;
    sideways += joy.x;
  }

  const length = Math.hypot(forward, sideways);
  if (length < 0.01) return;

  forward /= Math.max(1, length);
  sideways /= Math.max(1, length);

  const speed = 3.4 * dt;

  // Correct forward direction:
  // W moves toward the direction the camera is facing.
  const dx = (
    -Math.sin(yaw) * forward +
    Math.cos(yaw) * sideways
  ) * speed;

  const dz = (
    -Math.cos(yaw) * forward -
    Math.sin(yaw) * sideways
  ) * speed;

  const nextX = camera.position.x + dx;
  const nextZ = camera.position.z + dz;

  if (canMove(nextX, camera.position.z)) {
    camera.position.x = nextX;
  }

  if (canMove(camera.position.x, nextZ)) {
    camera.position.z = nextZ;
  }
}

/* =========================================
   INTERACTION UPDATE
========================================= */

function updateUI() {
  roomLabel.textContent =
    camera.position.x < -7.2
      ? "ROOM 02 — RECOGNIZING HATE SPEECH"
      : "ROOM 01 — HATE SPEECH";

  nearest = null;
  let bestDistance = 3.3;

  for (const item of interactables) {
    const p = item.mesh.position;

    const distance = Math.hypot(
      camera.position.x - p.x,
      camera.position.z - p.z
    );

    if (distance < bestDistance) {
      bestDistance = distance;
      nearest = item;
    }
  }

  hint.textContent = nearest
    ? "กด E หรือปุ่มอ่าน เพื่อดูข้อมูล"
    : "เดินสำรวจนิทรรศการได้อย่างอิสระ";
}

/* =========================================
   ANIMATION
========================================= */

function animate() {
  requestAnimationFrame(animate);

  const dt = Math.min(clock.getDelta(), 0.04);

  move(dt);

  camera.rotation.set(pitch, yaw, 0, "YXZ");

  updateUI();
  renderer.render(scene, camera);
}

animate();

/* =========================================
   RESIZE
========================================= */

addEventListener("resize", () => {
  camera.aspect = innerWidth / innerHeight;
  camera.updateProjectionMatrix();

  renderer.setPixelRatio(Math.min(devicePixelRatio, 1.5));
  renderer.setSize(innerWidth, innerHeight);
});

/* =========================================
   FINISH
========================================= */

loading.classList.add("hidden");
