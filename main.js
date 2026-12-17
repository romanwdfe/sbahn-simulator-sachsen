
import * as THREE from "three";

// ==========================================
// S-BAHN SIMULATOR SACHSEN
// PHASE 1 - KOMPLETT ÜBERARBEITET
// ==========================================

// ---------- GRUNDEINSTELLUNGEN ----------

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x9bc7e8);
scene.fog = new THREE.Fog(0x9bc7e8, 120, 1100);

const camera = new THREE.PerspectiveCamera(
  70,
  window.innerWidth / window.innerHeight,
  0.1,
  2500
);

const renderer = new THREE.WebGLRenderer({
  antialias: true,
  powerPreference: "high-performance"
});

renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.outputColorSpace = THREE.SRGBColorSpace;

document.getElementById("game").appendChild(renderer.domElement);

// ---------- LICHT ----------

scene.add(new THREE.HemisphereLight(0xffffff, 0x617454, 2));

const sun = new THREE.DirectionalLight(0xffffff, 2);
sun.position.set(-80, 120, 100);
sun.castShadow = true;
sun.shadow.mapSize.set(1024, 1024);
scene.add(sun);

// ---------- MATERIALIEN ----------

const mat = {
  ground: new THREE.MeshStandardMaterial({ color: 0x66865b }),
  rail: new THREE.MeshStandardMaterial({
    color: 0x9da6ac,
    metalness: 0.8,
    roughness: 0.3
  }),
  sleeper: new THREE.MeshStandardMaterial({ color: 0x41464a }),
  white: new THREE.MeshStandardMaterial({ color: 0xe9edf0 }),
  red: new THREE.MeshStandardMaterial({ color: 0xd71936 }),
  dark: new THREE.MeshStandardMaterial({ color: 0x171b20 }),
  window: new THREE.MeshStandardMaterial({
    color: 0x18354a,
    metalness: 0.3,
    roughness: 0.15
  }),
  platform: new THREE.MeshStandardMaterial({ color: 0x777e85 }),
  yellow: new THREE.MeshStandardMaterial({ color: 0xe5c33b }),
  tree: new THREE.MeshStandardMaterial({ color: 0x315d37 }),
  trunk: new THREE.MeshStandardMaterial({ color: 0x60432d }),
  lamp: new THREE.MeshBasicMaterial({ color: 0xffffff })
};

// ---------- HILFSFUNKTIONEN ----------

function box(parent, x, y, z, sx, sy, sz, material) {
  const mesh = new THREE.Mesh(
    new THREE.BoxGeometry(sx, sy, sz),
    material
  );

  mesh.position.set(x, y, z);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  parent.add(mesh);

  return mesh;
}

// ---------- BODEN ----------

const ground = new THREE.Mesh(
  new THREE.PlaneGeometry(2500, 2500),
  mat.ground
);

ground.rotation.x = -Math.PI / 2;
ground.position.y = -0.15;
ground.receiveShadow = true;
scene.add(ground);

// ---------- GLEISE ----------

function createTrack() {
  const length = 1400;
  const center = -600;

  box(scene, -0.85, 0.12, center, 0.14, 0.18, length, mat.rail);
  box(scene, 0.85, 0.12, center, 0.14, 0.18, length, mat.rail);

  for (let z = 90; z > -1300; z -= 2.5) {
    box(scene, 0, 0.02, z, 2.4, 0.12, 0.35, mat.sleeper);
  }

  // Schotterbett
  box(scene, 0, -0.01, center, 3.5, 0.12, length, mat.sleeper);
}

createTrack();

// ---------- TALENT 2 ----------

const train = new THREE.Group();
scene.add(train);

function createTrain() {
  // Wagenkasten
  box(train, 0, 2.05, 0, 3.1, 3.1, 18, mat.white);

  // Roter Seitenstreifen
  box(train, 0, 1.42, 0, 3.14, 0.65, 18.05, mat.red);

  // Unterboden
  box(train, 0, 0.48, 0, 2.8, 0.55, 17.5, mat.dark);

  // Fenster
  for (let z = -7.2; z <= 7.2; z += 2.4) {
    if (Math.abs(z) < 1) continue;

    box(train, -1.565, 2.55, z, 0.035, 0.95, 1.65, mat.window);
    box(train, 1.565, 2.55, z, 0.035, 0.95, 1.65, mat.window);
  }

  // Frontscheibe
  box(train, 0, 2.75, -9.02, 2.25, 1.25, 0.06, mat.window);

  // Heckscheibe
  box(train, 0, 2.75, 9.02, 2.25, 1.25, 0.06, mat.window);

  // Front- und Heckverkleidung
  box(train, 0, 0.85, -9.08, 2.5, 0.65, 0.12, mat.red);
  box(train, 0, 0.85, 9.08, 2.5, 0.65, 0.12, mat.red);

  // Türen
  for (const z of [-5.5, -2.7, 2.7, 5.5]) {
    box(train, -1.575, 1.9, z, 0.05, 2.1, 0.9, mat.red);
    box(train, 1.575, 1.9, z, 0.05, 2.1, 0.9, mat.red);
  }

  // Scheinwerfer
  for (const x of [-0.85, 0.85]) {
    box(train, x, 0.95, -9.15, 0.4, 0.28, 0.08, mat.lamp);
  }

  // Dach
  box(train, 0, 3.65, 0, 2.9, 0.25, 17.8, mat.white);

  // Dachaufbau
  box(train, 0, 3.88, 1, 1.1, 0.2, 3, mat.dark);

  // Drehgestelle und Räder
  for (const z of [-6, 6]) {
    box(train, 0, 0.55, z, 2.5, 0.35, 2.2, mat.dark);

    for (const x of [-1.25, 1.25]) {
      const wheel = new THREE.Mesh(
        new THREE.CylinderGeometry(0.42, 0.42, 0.22, 16),
        mat.dark
      );

      wheel.rotation.z = Math.PI / 2;
      wheel.position.set(x, 0.48, z);
      train.add(wheel);
    }
  }
}

createTrain();

// ---------- FÜHRERSTAND ----------

const cab = new THREE.Group();
train.add(cab);

box(cab, 0, 1.35, -7.7, 2.6, 0.12, 1.2, mat.dark);
box(cab, -0.75, 0.9, -7.65, 0.12, 0.7, 0.3, mat.dark);
box(cab, 0.75, 0.9, -7.65, 0.12, 0.7, 0.3, mat.dark);

// ---------- BÄUME ----------

function createTree(x, z, scale = 1) {
  const group = new THREE.Group();

  const trunk = new THREE.Mesh(
    new THREE.CylinderGeometry(0.2, 0.3, 2, 8),
    mat.trunk
  );
  trunk.position.y = 1;
  group.add(trunk);

  const leaves = new THREE.Mesh(
    new THREE.ConeGeometry(1.5, 4, 8),
    mat.tree
  );
  leaves.position.y = 3.4;
  group.add(leaves);

  group.position.set(x, 0, z);
  group.scale.setScalar(scale);

  scene.add(group);
}

for (let z = 70; z > -1280; z -= 22) {
  createTree(-15 - Math.random() * 9, z, 0.8 + Math.random() * 0.5);
  createTree(15 + Math.random() * 9, z - 10, 0.8 + Math.random() * 0.5);
}

// ---------- BAHNHÖFE ----------

const stations = [
  { name: "Zwickau (Sachs) Hbf", z: 0 },
  { name: "Werdau", z: -130 },
  { name: "Crimmitschau", z: -260 },
  { name: "Gößnitz", z: -390 },
  { name: "Altenburg", z: -520 },
  { name: "Böhlen", z: -650 },
  { name: "Markkleeberg", z: -780 },
  { name: "Leipzig-Connewitz", z: -910 },
  { name: "Leipzig MDR", z: -1040 },
  { name: "Leipzig Hbf", z: -1170 }
];

function createStation(station) {
  const group = new THREE.Group();
  group.position.z = station.z;

  // Bahnsteig
  box(group, 4, 0.25, 0, 5, 0.5, 36, mat.platform);

  // Sicherheitslinie
  box(group, 1.85, 0.52, 0, 0.12, 0.04, 35, mat.yellow);

  // Dach
  box(group, 4, 5, 0, 5.5, 0.2, 22, mat.white);

  // Stützen
  for (let z = -9; z <= 9; z += 6) {
    box(group, 4, 2.6, z, 0.18, 5, 0.18, mat.dark);
  }

  // Bahnhofsschild
  box(group, 4, 3.8, -14, 4, 1.2, 0.15, mat.window);

  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 128;

  const ctx = canvas.getContext("2d");
  ctx.fillStyle = "#102b42";
  ctx.fillRect(0, 0, 512, 128);
  ctx.fillStyle = "#ffffff";
  ctx.font = "bold 35px Arial";
  ctx.textAlign = "center";
  ctx.fillText(station.name, 256, 78);

  const texture = new THREE.CanvasTexture(canvas);

  const sign = new THREE.Sprite(
    new THREE.SpriteMaterial({ map: texture })
  );

  sign.position.set(4, 7, -14);
  sign.scale.set(12, 3, 1);

  group.add(sign);
  scene.add(group);
}

stations.forEach(createStation);

// ---------- KAMERA ----------

let exteriorCamera = true;

function updateCamera() {
  if (exteriorCamera) {
    camera.position.set(
      train.position.x + 10,
      7,
      train.position.z + 17
    );

    camera.lookAt(
      train.position.x,
      train.position.y + 1.7,
      train.position.z
    );
  } else {
    camera.position.set(
      train.position.x,
      2.8,
      train.position.z - 7.5
    );

    camera.rotation.set(0, 0, 0);
  }
}

function toggleCamera() {
  exteriorCamera = !exteriorCamera;

  document.getElementById("cameraBtn").textContent =
    exteriorCamera ? "Führerstand [C]" : "Außenansicht [C]";
}

document.getElementById("cameraBtn").onclick = toggleCamera;

// ---------- STEUERUNG ----------

let speed = 0;
let throttle = false;
let braking = false;
let emergencyBrake = false;

const maxSpeed = 140;
const keys = {};

window.addEventListener("keydown", (e) => {
  keys[e.key.toLowerCase()] = true;

  if (e.key.toLowerCase() === "c" && !e.repeat) {
    toggleCamera();
  }

  if (e.code === "Space") {
    emergencyBrake = true;
    e.preventDefault();
  }
});

window.addEventListener("keyup", (e) => {
  keys[e.key.toLowerCase()] = false;

  if (e.code === "Space") {
    emergencyBrake = false;
  }
});

const driveBtn = document.getElementById("driveBtn");
const brakeBtn = document.getElementById("brakeBtn");

driveBtn.addEventListener("pointerdown", (e) => {
  e.preventDefault();
  throttle = true;
});

driveBtn.addEventListener("pointerup", () => {
  throttle = false;
});

driveBtn.addEventListener("pointerleave", () => {
  throttle = false;
});

driveBtn.addEventListener("pointercancel", () => {
  throttle = false;
});

brakeBtn.addEventListener("pointerdown", (e) => {
  e.preventDefault();
  braking = true;
});

brakeBtn.addEventListener("pointerup", () => {
  braking = false;
});

brakeBtn.addEventListener("pointerleave", () => {
  braking = false;
});

brakeBtn.addEventListener("pointercancel", () => {
  braking = false;
});

// ---------- FAHRPLAN UND HUD ----------

const speedDisplay = document.getElementById("speed");
const stationDisplay = document.getElementById("station");
const message = document.getElementById("message");

let lastStationIndex = 0;

function updateStations() {
  let nextStation = null;
  let nextIndex = -1;

  for (let i = 0; i < stations.length; i++) {
    if (stations[i].z < train.position.z - 12) {
      nextStation = stations[i];
      nextIndex = i;
      break;
    }
  }

  if (!nextStation) {
    stationDisplay.textContent = "Streckenende";
    message.textContent = "Leipzig Hbf erreicht!";
    return;
  }

  stationDisplay.textContent = nextStation.name;

  const distance = Math.max(
    0,
    Math.round(train.position.z - nextStation.z)
  );

  if (distance < 150 && nextIndex !== lastStationIndex) {
    message.textContent =
      "Nächster Halt: " + nextStation.name + " · " + distance + " m";

    if (distance < 10 && speed < 2) {
      message.textContent = "Sie haben " + nextStation.name + " erreicht.";
      lastStationIndex = nextIndex;
    }
  } else if (speed > 5) {
    message.textContent =
      "Fahrt läuft · " + Math.round(speed) + " km/h";
  }
}

// ---------- FAHRPHYSIK ----------

function updateDriving(delta) {
  const accelerating =
    throttle || keys["w"] || keys["arrowup"];

  const brakingInput =
    braking || keys["s"] || keys["arrowdown"];

  if (accelerating && !emergencyBrake) {
    speed += 10 * delta;
  }

  if (brakingInput) {
    speed -= 25 * delta;
  }

  if (emergencyBrake) {
    speed -= 50 * delta;
  }

  if (!accelerating && !brakingInput && !emergencyBrake) {
    speed -= 1.5 * delta;
  }

  speed = THREE.MathUtils.clamp(speed, 0, maxSpeed);

  train.position.z -= (speed / 3.6) * delta;

  speedDisplay.textContent = Math.round(speed);

  updateStations();
}

// ---------- ANIMATION ----------

const clock = new THREE.Clock();

function animate() {
  requestAnimationFrame(animate);

  const delta = Math.min(clock.getDelta(), 0.05);

  updateDriving(delta);
  updateCamera();

  renderer.render(scene, camera);
}

animate();

// ---------- FENSTERGRÖSSE ----------

window.addEventListener("resize", () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();

  renderer.setSize(window.innerWidth, window.innerHeight);
});

// ---------- START ----------

document.getElementById("loading").style.display = "none";

message.textContent = "Bereit zur Abfahrt in Zwickau!";
stationDisplay.textContent = "Zwickau (Sachs) Hbf";
speedDisplay.textContent = "0";
