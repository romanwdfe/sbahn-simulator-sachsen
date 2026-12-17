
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

// PHASE 4: BEWEGLICHE ZUGTUEREN
const trainDoors = [];

function createTrainDoors() {
  const doorMaterial = new THREE.MeshStandardMaterial({
    color: 0x252b32,
    metalness: 0.45,
    roughness: 0.35
  });

  const glassMaterial = new THREE.MeshStandardMaterial({
    color: 0x142d42,
    metalness: 0.25,
    roughness: 0.2
  });

  // Türen auf beiden Seiten des Zuges
  for (const side of [-1, 1]) {
    for (const z of [-5.5, -2.7, 2.7, 5.5]) {
      const door = new THREE.Group();

      const panel1 = new THREE.Mesh(
        new THREE.BoxGeometry(0.06, 2.1, 0.65),
        doorMaterial
      );

      const panel2 = new THREE.Mesh(
        new THREE.BoxGeometry(0.06, 2.1, 0.65),
        doorMaterial
      );

      panel1.position.z = -0.34;
      panel2.position.z = 0.34;

      door.add(panel1, panel2);

      const window1 = new THREE.Mesh(
        new THREE.BoxGeometry(0.025, 0.8, 0.42),
        glassMaterial
      );

      const window2 = window1.clone();

      window1.position.set(side * 0.04, 0.35, -0.34);
      window2.position.set(side * 0.04, 0.35, 0.34);

      door.add(window1, window2);

      door.position.set(side * 1.65, 1.45, z);
      train.add(door);

      trainDoors.push({
        group: door,
        side,
        closed: 0
      });
    }
  }
}

createTrainDoors();

let doorsOpen = false;
let doorAnimation = 0;

function updateTrainDoors(delta) {
  const shouldOpen = speed < 0.5;

  doorsOpen = shouldOpen;

  const target = shouldOpen ? 1 : 0;
  doorAnimation = THREE.MathUtils.damp(
    doorAnimation,
    target,
    2.5,
    delta
  );

  for (const door of trainDoors) {
    const distance = doorAnimation * 0.42;

    door.group.children[0].position.z = -0.34 - distance;
    door.group.children[1].position.z = 0.34 + distance;
  }
}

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

// ==========================================
// PHASE 2 - REALISTISCHERE BAHNHÖFE
// ==========================================

const stations = [
  { name: "Zwickau (Sachs) Hbf", z: 0, type: "main" },
  { name: "Werdau", z: -130, type: "normal" },
  { name: "Crimmitschau", z: -260, type: "normal" },
  { name: "Gößnitz", z: -390, type: "normal" },
  { name: "Altenburg", z: -520, type: "main" },
  { name: "Böhlen", z: -650, type: "normal" },
  { name: "Markkleeberg", z: -780, type: "normal" },
  { name: "Leipzig-Connewitz", z: -910, type: "normal" },
  { name: "Leipzig MDR", z: -1040, type: "normal" },
  { name: "Leipzig Hbf", z: -1170, type: "main" }
];

// ---------- SCHILDER ERSTELLEN ----------

function createStationSign(text, width = 512, height = 128) {
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;

  const ctx = canvas.getContext("2d");

  ctx.fillStyle = "#12334c";
  ctx.fillRect(0, 0, width, height);

  ctx.fillStyle = "#ffffff";
  ctx.font = "bold 34px Arial";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(text, width / 2, height / 2);

  const texture = new THREE.CanvasTexture(canvas);

  return new THREE.Sprite(
    new THREE.SpriteMaterial({ map: texture })
  );
}

// ---------- BANK ----------

function createBench(parent, x, z) {
  const wood = new THREE.MeshStandardMaterial({
    color: 0x80552f
  });

  box(parent, x, 0.75, z, 2, 0.12, 0.55, wood);
  box(parent, x, 1.15, z + 0.22, 2, 0.8, 0.12, wood);

  for (const side of [-0.75, 0.75]) {
    box(parent, x + side, 0.38, z, 0.12, 0.75, 0.12, mat.dark);
  }
}

// ---------- LAMPEN ----------

function createPlatformLamp(parent, x, z) {
  const pole = new THREE.MeshStandardMaterial({
    color: 0x404a53
  });

  const bulb = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    emissive: 0xffe7a5,
    emissiveIntensity: 2
  });

  box(parent, x, 2.6, z, 0.13, 5.2, 0.13, pole);
  box(parent, x, 5.2, z, 1.3, 0.12, 0.3, pole);
  box(parent, x, 5.05, z, 0.9, 0.15, 0.22, bulb);
}

// ---------- WARTEHÄUSCHEN ----------

function createShelter(parent, x, z) {
  const roof = new THREE.MeshStandardMaterial({
    color: 0x344c60,
    metalness: 0.3
  });

  box(parent, x, 2.5, z, 5, 0.18, 5, roof);

  for (const dx of [-2.3, 2.3]) {
    for (const dz of [-2.3, 2.3]) {
      box(parent, x + dx, 1.25, z + dz, 0.12, 2.5, 0.12, mat.dark);
    }
  }

  const glass = new THREE.MeshStandardMaterial({
    color: 0x8dbbd0,
    transparent: true,
    opacity: 0.4
  });

  box(parent, x, 1.3, z - 2.25, 4.5, 2, 0.06, glass);
  createBench(parent, x, z);
}

// ---------- ANZEIGEN ----------

function createDepartureBoard(parent, x, z, stationName) {
  box(parent, x, 3.3, z, 2.4, 1.3, 0.16, mat.dark);

  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 256;

  const ctx = canvas.getContext("2d");

  ctx.fillStyle = "#101c28";
  ctx.fillRect(0, 0, 512, 256);

  ctx.fillStyle = "#63d6ff";
  ctx.font = "bold 34px Arial";
  ctx.fillText("ABFAHRT", 25, 50);

  ctx.fillStyle = "#ffffff";
  ctx.font = "bold 27px Arial";
  ctx.fillText("S5  Leipzig Hbf", 25, 110);

  ctx.fillStyle = "#ffd76a";
  ctx.font = "25px Arial";
  ctx.fillText("Nächster Zug", 25, 165);

  ctx.fillStyle = "#ffffff";
  ctx.font = "22px Arial";
  ctx.fillText(stationName, 25, 215);

  const texture = new THREE.CanvasTexture(canvas);

  const display = new THREE.Mesh(
    new THREE.PlaneGeometry(2.2, 1.1),
    new THREE.MeshBasicMaterial({ map: texture })
  );

  display.position.set(x, 3.3, z - 0.1);
  parent.add(display);
}

// ---------- BAHNHOFSGEBÄUDE ----------

function createStationBuilding(parent, x, z, mainStation) {
  const width = mainStation ? 13 : 9;
  const depth = mainStation ? 9 : 6;

  const buildingMaterial = new THREE.MeshStandardMaterial({
    color: mainStation ? 0xb9c2c8 : 0xc6c8c4
  });

  const building = box(
    parent,
    x,
    2.5,
    z,
    width,
    5,
    depth,
    buildingMaterial
  );

  // Dach
  box(
    parent,
    x,
    5.1,
    z,
    width + 0.6,
    0.3,
    depth + 0.6,
    mat.dark
  );

  // Fensterfront
  const glass = new THREE.MeshStandardMaterial({
    color: 0x416e89,
    metalness: 0.3,
    roughness: 0.2
  });

  box(
    parent,
    x,
    2.8,
    z - depth / 2 - 0.03,
    width - 1,
    2.2,
    0.08,
    glass
  );

  // Eingang
  box(
    parent,
    x,
    1.2,
    z - depth / 2 - 0.08,
    1.5,
    2.4,
    0.12,
    mat.dark
  );

  return building;
}

// ---------- KOMPLETTER BAHNHOF ----------

function createStation(station, index) {
  const group = new THREE.Group();
  group.position.z = station.z;

  const mainStation = station.type === "main";

  // Bahnsteig
  box(
    group,
    4,
    0.25,
    0,
    5,
    0.5,
    38,
    mat.platform
  );

  // Bahnsteigkante
  box(
    group,
    1.65,
    0.52,
    0,
    0.15,
    0.08,
    37,
    mat.yellow
  );

  // Pflasterfelder
  for (let z = -17; z <= 17; z += 4) {
    box(
      group,
      4,
      0.515,
      z,
      4.8,
      0.015,
      0.035,
      mat.dark
    );
  }

  // Bahnsteigdach
  box(
    group,
    4,
    5,
    0,
    6,
    0.22,
    mainStation ? 30 : 23,
    mat.white
  );

  // Dachstützen
  for (const z of [-12, -6, 0, 6, 12]) {
    box(
      group,
      4,
      2.6,
      z,
      0.18,
      5,
      0.18,
      mat.dark
    );
  }

  // Wartehäuschen
  createShelter(group, 4, 7);

  // Bänke
  createBench(group, 4, -10);
  createBench(group, 4, 15);

  // Lampen
  createPlatformLamp(group, 6, -16);
  createPlatformLamp(group, 6, 0);
  createPlatformLamp(group, 6, 16);

  // Stationsname
  const sign = createStationSign(station.name);
  sign.position.set(4, 7, -15);
  sign.scale.set(12, 3, 1);
  group.add(sign);

  // Abfahrtstafel
  createDepartureBoard(group, 4, -3, station.name);

  // Bahnhofsgebäude
  createStationBuilding(
    group,
    14,
    0,
    mainStation
  );

  // Zusätzliche Beschilderung
  const directionSign = createStationSign(
    "S5  Richtung Leipzig Hbf"
  );

  directionSign.position.set(4, 4, 18);
  directionSign.scale.set(9, 1.5, 1);
  group.add(directionSign);

  // Bahnhofsschild an der Gebäudefront
  const buildingSign = createStationSign(station.name);
  buildingSign.position.set(14, 5.8, -3.2);
  buildingSign.scale.set(8, 1.8, 1);
  group.add(buildingSign);

  // Bahnhof individuell etwas beleuchten
  if (mainStation) {
    const light = new THREE.PointLight(0xffe4ad, 12, 25);
    light.position.set(4, 5, 0);
    group.add(light);
  }

  scene.add(group);
}

stations.forEach(createStation);

 // ==========================================
 // PHASE 3 - NPC FAHRGÄSTE
 // ==========================================

const passengers = [];

const clothingColors = [
  0x2455a4,
  0x222222,
  0x9b3434,
  0x37805a,
  0x7955a4,
  0xb68b42,
  0xeeeeee
];

const skinColors = [
  0xf0c6a0,
  0xc98e65,
  0x986344,
  0x70452f
];

function createNPC(x, z, stationIndex) {
  const npc = new THREE.Group();

  const clothes = new THREE.MeshStandardMaterial({
    color: clothingColors[
      Math.floor(Math.random() * clothingColors.length)
    ]
  });

  const skin = new THREE.MeshStandardMaterial({
    color: skinColors[
      Math.floor(Math.random() * skinColors.length)
    ]
  });

  const hair = new THREE.MeshStandardMaterial({
    color: 0x30251e
  });

  function bodyPart(geometry, material, px, py, pz) {
    const mesh = new THREE.Mesh(geometry, material);
    mesh.position.set(px, py, pz);
    npc.add(mesh);
    return mesh;
  }

  // Beine
  const leftLeg = bodyPart(
    new THREE.CylinderGeometry(0.11, 0.1, 0.65, 8),
    mat.dark,
    -0.13, 0.35, 0
  );

  const rightLeg = bodyPart(
    new THREE.CylinderGeometry(0.11, 0.1, 0.65, 8),
    mat.dark,
    0.13, 0.35, 0
  );

  // Schuhe
  bodyPart(
    new THREE.BoxGeometry(0.2, 0.12, 0.32),
    mat.dark,
    -0.13, 0.04, 0.08
  );

  bodyPart(
    new THREE.BoxGeometry(0.2, 0.12, 0.32),
    mat.dark,
    0.13, 0.04, 0.08
  );

  // Oberkörper
  bodyPart(
    new THREE.CylinderGeometry(0.25, 0.3, 0.85, 10),
    clothes,
    0, 1.05, 0
  );

  // Arme
  const leftArm = bodyPart(
    new THREE.CylinderGeometry(0.085, 0.09, 0.7, 8),
    clothes,
    -0.32, 1.05, 0
  );

  const rightArm = bodyPart(
    new THREE.CylinderGeometry(0.085, 0.09, 0.7, 8),
    clothes,
    0.32, 1.05, 0
  );

  // Hände
  bodyPart(
    new THREE.SphereGeometry(0.1, 8, 8),
    skin,
    -0.32, 0.68, 0
  );

  bodyPart(
    new THREE.SphereGeometry(0.1, 8, 8),
    skin,
    0.32, 0.68, 0
  );

  // Kopf
  bodyPart(
    new THREE.SphereGeometry(0.23, 12, 12),
    skin,
    0, 1.72, 0
  );

  // Haare
  bodyPart(
    new THREE.SphereGeometry(0.235, 10, 8, 0, Math.PI * 2, 0, 1.4),
    hair,
    0, 1.82, 0
  );

  npc.position.set(x, 0.5, z);

  scene.add(npc);

  passengers.push({
    group: npc,
    stationIndex,
    state: "waiting",
    target: null,
    leftLeg,
    rightLeg,
    leftArm,
    rightArm,
    walkTime: Math.random() * 5
  });
}

// ---------- FAHRGÄSTE AN ALLEN BAHNHÖFEN ----------

stations.forEach((station, stationIndex) => {
  const amount = station.type === "main" ? 9 : 5;

  for (let i = 0; i < amount; i++) {
    const x = 2.8 + Math.random() * 2.8;
    const z = station.z + (Math.random() - 0.5) * 28;

    createNPC(x, z, stationIndex);
  }
});

// ---------- NPC BEWEGUNG ----------

function updatePassengers(delta) {
  passengers.forEach((passenger) => {
    const station = stations[passenger.stationIndex];

    if (passenger.state === "waiting") {
      const distance = Math.abs(
        train.position.z - station.z
      );

      // Nur einsteigen, wenn der Zug am Bahnhof steht
      if (distance < 12 && speed < 1.5) {
        const doorOffsets = [-5.5, -2.7, 2.7, 5.5];

        const offset = doorOffsets[
          passenger.stationIndex % doorOffsets.length
        ];

        passenger.target = new THREE.Vector3(
          1.95,
          0.5,
          train.position.z + offset
        );

        passenger.state = "boarding";
      }
    }

    if (passenger.state === "boarding") {
      const target = passenger.target;
      const position = passenger.group.position;

      const dx = target.x - position.x;
      const dz = target.z - position.z;

      const distance = Math.sqrt(dx * dx + dz * dz);

      if (distance < 0.35) {
        passenger.group.visible = false;
        passenger.state = "boarded";
        return;
      }

      const step = Math.min(1, delta * 1.4 / Math.max(distance, 0.001));

      position.x += dx * step;
      position.z += dz * step;

      // NPC schaut in Laufrichtung
      passenger.group.rotation.y = Math.atan2(dx, dz);

      // Laufanimation
      passenger.walkTime += delta * 8;

      const swing = Math.sin(passenger.walkTime) * 0.45;

      passenger.leftLeg.rotation.x = swing;
      passenger.rightLeg.rotation.x = -swing;

      passenger.leftArm.rotation.x = -swing;
      passenger.rightArm.rotation.x = swing;
    }
  });
}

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
updatePassengers(delta);
updateTrainDoors(delta);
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
