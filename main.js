
import * as THREE from "three";

// =====================================
// S-BAHN SIMULATOR SACHSEN
// PHASE 1 - 3D GRUNDSYSTEM
// =====================================

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x9bc7e8);
scene.fog = new THREE.Fog(0x9bc7e8, 100, 650);

const camera = new THREE.PerspectiveCamera(
  70,
  window.innerWidth / window.innerHeight,
  0.1,
  1500
);

const renderer = new THREE.WebGLRenderer({
  antialias: true
});

renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
document.getElementById("game").appendChild(renderer.domElement);

// =====================================
// LICHT
// =====================================

const ambient = new THREE.HemisphereLight(
  0xffffff,
  0x667766,
  2
);
scene.add(ambient);

const sun = new THREE.DirectionalLight(0xffffff, 2.2);
sun.position.set(80, 120, 60);
sun.castShadow = true;
scene.add(sun);

// =====================================
// MATERIALIEN
// =====================================

const materials = {
  ground: new THREE.MeshStandardMaterial({ color: 0x66865b }),
  rail: new THREE.MeshStandardMaterial({
    color: 0x89949c,
    metalness: 0.8,
    roughness: 0.25
  }),
  sleeper: new THREE.MeshStandardMaterial({ color: 0x41464a }),
  trainWhite: new THREE.MeshStandardMaterial({ color: 0xe9edf0 }),
  trainRed: new THREE.MeshStandardMaterial({ color: 0xd71936 }),
  window: new THREE.MeshStandardMaterial({
    color: 0x142d42,
    metalness: 0.4,
    roughness: 0.15
  }),
  black: new THREE.MeshStandardMaterial({ color: 0x171b20 }),
  glass: new THREE.MeshStandardMaterial({
    color: 0x81b8d5,
    transparent: true,
    opacity: 0.7
  }),
  platform: new THREE.MeshStandardMaterial({ color: 0x777e85 }),
  yellow: new THREE.MeshStandardMaterial({ color: 0xe5c33b }),
  grass: new THREE.MeshStandardMaterial({ color: 0x66865b }),
  tree: new THREE.MeshStandardMaterial({ color: 0x315d37 }),
  trunk: new THREE.MeshStandardMaterial({ color: 0x60432d })
};

// =====================================
// BODEN
// =====================================

const ground = new THREE.Mesh(
  new THREE.PlaneGeometry(2000, 2000),
  materials.ground
);

ground.rotation.x = -Math.PI / 2;
ground.position.y = -0.15;
ground.receiveShadow = true;
scene.add(ground);

// =====================================
// HILFSFUNKTIONEN
// =====================================

function createBox(parent, x, y, z, sx, sy, sz, material) {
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

// =====================================
// GLEISE
// =====================================

function createTrack() {
  createBox(scene, -0.85, 0.12, -300, 0.13, 0.18, 750, materials.rail);
  createBox(scene, 0.85, 0.12, -300, 0.13, 0.18, 750, materials.rail);

  for (let z = 65; z > -680; z -= 2.5) {
    createBox(
      scene,
      0,
      0.02,
      z,
      2.4,
      0.12,
      0.35,
      materials.sleeper
    );
  }
}

createTrack();

// =====================================
// TALENT 2 ZUG
// =====================================

const train = new THREE.Group();
scene.add(train);

function createTrain() {
  // Wagenkasten
  createBox(
    train, 0, 2.05, 0,
    3.1, 3.1, 18,
    materials.trainWhite
  );

  // Roter Streifen
  createBox(
    train, 0, 1.45, 0,
    3.13, 0.65, 18.05,
    materials.trainRed
  );

  // Unterboden
  createBox(
    train, 0, 0.48, 0,
    2.8, 0.55, 17.5,
    materials.black
  );

  // Fenster auf beiden Seiten
  for (let z = -7.3; z <= 7.3; z += 2.4) {
    if (Math.abs(z) < 1) continue;

    createBox(
      train, -1.565, 2.55, z,
      0.035, 0.95, 1.65,
      materials.window
    );

    createBox(
      train, 1.565, 2.55, z,
      0.035, 0.95, 1.65,
      materials.window
    );
  }

  // Frontscheiben
  createBox(
    train, 0, 2.7, -9.02,
    2.2, 1.25, 0.05,
    materials.window
  );

  createBox(
    train, 0, 2.7, 9.02,
    2.2, 1.25, 0.05,
    materials.window
  );

  // Front und Heck
  createBox(
    train, 0, 0.85, -9.05,
    2.5, 0.65, 0.12,
    materials.trainRed
  );

  createBox(
    train, 0, 0.85, 9.05,
    2.5, 0.65, 0.12,
    materials.trainRed
  );

  // Türen
  for (let z of [-5, -2.5, 2.5, 5]) {
    createBox(
      train, -1.58, 1.9, z,
      0.06, 2.1, 0.9,
      materials.trainRed
    );

    createBox(
      train, 1.58, 1.9, z,
      0.06, 2.1, 0.9,
      materials.trainRed
    );
  }

  // Scheinwerfer
  const lampMaterial = new THREE.MeshBasicMaterial({
    color: 0xffffff
  });

  for (let x of [-0.85, 0.85]) {
    createBox(
      train, x, 0.9, -9.12,
      0.38, 0.28, 0.1,
      lampMaterial
    );
  }

  // Drehgestelle und Räder
  for (let z of [-6, 6]) {
    createBox(
      train, 0, 0.55, z,
      2.5, 0.35, 2.2,
      materials.black
    );

    for (let x of [-1.25, 1.25]) {
      const wheel = new THREE.Mesh(
        new THREE.CylinderGeometry(0.42, 0.42, 0.22, 16),
        materials.black
      );

      wheel.rotation.z = Math.PI / 2;
      wheel.position.set(x, 0.48, z);
      train.add(wheel);
    }
  }

  // Dach
  createBox(
    train, 0, 3.66, 0,
    2.9, 0.25, 17.8,
    materials.trainWhite
  );

  // Einfacher Dachaufbau
  createBox(
    train, 0, 3.9, 1,
    1.1, 0.2, 3,
    materials.black
  );
}

createTrain();

// =====================================
// FÜHRERSTAND
// =====================================

const cab = new THREE.Group();
train.add(cab);

createBox(
  cab, 0, 1.35, -7.7,
  2.6, 0.12, 1.2,
  materials.black
);

createBox(
  cab, -0.75, 0.9, -7.65,
  0.12, 0.7, 0.3,
  materials.black
);

createBox(
  cab, 0.75, 0.9, -7.65,
  0.12, 0.7, 0.3,
  materials.black
);

// =====================================
// BÄUME
// =====================================

function createTree(x, z) {
  const tree = new THREE.Group();

  const trunk = new THREE.Mesh(
    new THREE.CylinderGeometry(0.2, 0.3, 2, 8),
    materials.trunk
  );

  trunk.position.y = 1;
  tree.add(trunk);

  const leaves = new THREE.Mesh(
    new THREE.ConeGeometry(1.5, 4, 8),
    materials.tree
  );

  leaves.position.y = 3.4;
  tree.add(leaves);

  tree.position.set(x, 0, z);
  scene.add(tree);
}

for (let z = 40; z > -650; z -= 20) {
  createTree(-13 - Math.random() * 8, z);
  createTree(13 + Math.random() * 8, z - 8);
}

// =====================================
// BAHNHÖFE
// =====================================

const stations = [
  { name: "Zwickau (Sachs) Hbf", z: 0 },
  { name: "Werdau", z: -120 },
  { name: "Crimmitschau", z: -240 },
  { name: "Gößnitz", z: -360 },
  { name: "Altenburg", z: -480 },
  { name: "Böhlen", z: -600 },
  { name: "Markkleeberg", z: -720 },
  { name: "Leipzig-Connewitz", z: -840 },
  { name: "Leipzig MDR", z: -960 },
  { name: "Leipzig Hbf", z: -1080 }
];

function createStation(station) {
  const group = new THREE.Group();
  group.position.z = station.z;

  // Bahnsteig
  createBox(
    group, 4, 0.25, 0,
    5, 0.5, 35,
    materials.platform
  );

  // Sicherheitslinie
  createBox(
    group, 1.85, 0.52, 0,
    0.12, 0.04, 34,
    materials.yellow
  );

  // Bahnsteigdach
  createBox(
    group, 4, 5, 0,
    5.5, 0.2, 22,
    materials.trainWhite
  );

  // Dachstützen
  for (let z = -9; z <= 9; z += 6) {
    createBox(
      group, 4, 2.6, z,
      0.18, 5, 0.18,
      materials.black
    );
  }

  // Bahnhofsschild
  createBox(
    group, 4, 3.8, -14,
    4, 1.2, 0.15,
    materials.window
  );

  scene.add(group);

  // Stationsname als Sprite
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 128;

  const ctx = canvas.getContext("2d");
  ctx.fillStyle = "#102b42";
  ctx.fillRect(0, 0, 512, 128);
  ctx.fillStyle = "white";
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
}

stations.forEach(createStation);

// =====================================
// KAMERA
// =====================================

let exteriorCamera = true;

function updateCamera() {
  if (exteriorCamera) {
    const target = new THREE.Vector3(
      train.position.x,
      train.position.y + 1.8,
      train.position.z
    );

    camera.position.set(
      train.position.x + 10,
      7,
      train.position.z + 17
    );

    camera.lookAt(target);
  } else {
    camera.position.set(
      train.position.x,
      2.8,
      train.position.z - 7.5
    );

    camera.rotation.set(0, Math.PI, 0);
  }
}

function toggleCamera() {
  exteriorCamera = !exteriorCamera;
  document.getElementById("cameraBtn").textContent =
    exteriorCamera ? "Führerstand [C]" : "Außenansicht [C]";
}

document.getElementById("cameraBtn").onclick = toggleCamera;

// =====================================
// FAHRSTEUERUNG
// =====================================

let speed = 0;
let throttle = false;
let braking = false;
let emergencyBrake = false;

const maxSpeed = 140;

function startThrottle() {
  throttle = true;
}

function stopThrottle() {
  throttle = false;
}

function startBrake() {
  braking = true;
}

function stopBrake() {
  braking = false;
}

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

document.getElementById("driveBtn").addEventListener(
  "pointerdown",
  startThrottle
);

document.getElementById("driveBtn").addEventListener(
  "pointerup",
  stopThrottle
);

document.getElementById("driveBtn").addEventListener(
  "pointerleave",
  stopThrottle
);

document.getElementById("brakeBtn").addEventListener(
  "pointerdown",
  startBrake
);

document.getElementById("brakeBtn").addEventListener(
  "pointerup",
  stopBrake
);

document.getElementById("brakeBtn").addEventListener(
  "pointerleave",
  stopBrake
);

// =====================================
// FAHRZEUG UND HUD
// =====================================

const speedDisplay = document.getElementById("speed");
const stationDisplay = document.getElementById("station");
const message = document.getElementById("message");

let lastStationIndex = 0;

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

  // Geschwindigkeit in m/s umrechnen
  const metersPerSecond = speed / 3.6;

  train.position.z -= metersPerSecond * delta;

  speedDisplay.textContent = Math.round(speed);

  updateStations();
}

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
    message.textContent = "Streckenende erreicht!";
    return;
  }

  stationDisplay.textContent = nextStation.name;

  const distance = Math.max(
    0,
    Math.round(train.position.z - nextStation.z)
  );

  if (distance < 150 && nextIndex !== lastStationIndex) {
    message.textContent =
      "Nächster Halt: " + nextStation.name +
      " · " + distance + " m";

    if (distance < 10 && speed < 2) {
      message.textContent =
        "Sie haben " + nextStation.name + " erreicht.";
      lastStationIndex = nextIndex;
    }
  } else if (speed > 5) {
    message.textContent = "Fahrt läuft · " + Math.round(speed) + " km/h";
  }
}

// =====================================
// ANIMATION
// =====================================

const clock = new THREE.Clock();

function animate() {
  requestAnimationFrame(animate);

  const delta = Math.min(clock.getDelta(), 0.05);

  updateDriving(delta);
  updateCamera();

  renderer.render(scene, camera);
}

animate();

// =====================================
// FENSTERGRÖSSE
// =====================================

window.addEventListener("resize", () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();

  renderer.setSize(
    window.innerWidth,
    window.innerHeight
  );
});

// =====================================
// START
// =====================================

document.getElementById("loading").style.display = "none";

message.textContent = "Bereit zur Abfahrt in Zwickau!";
