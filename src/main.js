import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import "./style.css";

const scene = new THREE.Scene();
scene.background = new THREE.Color("#101e39");
scene.fog = new THREE.FogExp2("#101e39", 0.012);

const camera = new THREE.PerspectiveCamera(
  55,
  window.innerWidth / window.innerHeight,
  0.1,
  250
);

camera.position.set(12, 6, 18);

const renderer = new THREE.WebGLRenderer({
  antialias: true,
});

renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping;

document.querySelector("#app").replaceChildren(renderer.domElement);

// Camera controls

const controls = new OrbitControls(
  camera,
  renderer.domElement
);

controls.target.set(0, 2, -3);
controls.enableDamping = true;
controls.maxDistance = 65;

// Lighting

scene.add(
  new THREE.HemisphereLight("#92b9ff", "#514030", 1.1)
);

const moonLight = new THREE.DirectionalLight(
  "#a8caff",
  1.5
);

moonLight.position.set(12, 18, 8);
scene.add(moonLight);

// Ground

const ground = new THREE.Mesh(
  new THREE.PlaneGeometry(240, 240),
  new THREE.MeshStandardMaterial({
    color: "#aab9c9",
    roughness: 1,
  })
);

ground.rotation.x = -Math.PI / 2;
ground.position.y = -0.08;
ground.receiveShadow = true;
scene.add(ground);

// Cave floor

const floor = new THREE.Mesh(
  new THREE.CircleGeometry(8, 70),
  new THREE.MeshStandardMaterial({
    color: "#67513c",
    roughness: 1,
  })
);

floor.rotation.x = -Math.PI / 2;
floor.position.set(0, 0.01, -3);
floor.scale.y = 1.25;
floor.receiveShadow = true;

scene.add(floor);

// Seeded random — permanent world layout

let seed = 5249;

function random() {
  seed = (seed * 1664525 + 1013904223) >>> 0;
  return seed / 4294967296;
}

// Rock generator

const rockMaterial = new THREE.MeshStandardMaterial({
  color: "#514941",
  roughness: 0.95,
  flatShading: true,
});

function rock(x, y, z, sx, sy, sz) {
  const mesh = new THREE.Mesh(
    new THREE.IcosahedronGeometry(1, 1),
    rockMaterial
  );

  mesh.position.set(x, y, z);
  mesh.scale.set(sx, sy, sz);
  mesh.rotation.set(random(), random(), random());

  mesh.castShadow = true;
  mesh.receiveShadow = true;

  scene.add(mesh);

  return mesh;
}

// Cave arches

for (let z = 0; z >= -10; z -= 2) {
  for (let i = 0; i <= 12; i++) {
    const angle = (i / 12) * Math.PI;

    const x = Math.cos(angle) * 5.8;
    const y = Math.sin(angle) * 4.7;

    rock(
      x,
      y,
      z,
      1.5 + random() * 0.6,
      1.5 + random() * 0.5,
      1.8
    );
  }
}

// Cave back wall

for (let x = -5; x <= 5; x += 1.8) {
  for (let y = 0; y <= 4; y += 1.6) {
    rock(x, y, -11, 1.8, 1.7, 1.5);
  }
}

// Scattered rocks

for (let i = 0; i < 75; i++) {
  const x = (random() - 0.5) * 35;
  const z = random() * 22 + 1;

  if (Math.abs(x) < 3 && z < 10) continue;

  const size = 0.25 + random() * 0.85;

  rock(x, size * 0.3, z, size, size * 0.6, size);
}

// Mountain silhouettes

for (let i = 0; i < 26; i++) {
  const height = 12 + random() * 26;

  const mountain = new THREE.Mesh(
    new THREE.ConeGeometry(8 + random() * 9, height, 7),
    new THREE.MeshStandardMaterial({
      color: "#8294ac",
      roughness: 1,
      flatShading: true,
    })
  );

  mountain.position.set(
    (random() - 0.5) * 175,
    height / 2 - 3,
    45 + random() * 55
  );

  scene.add(mountain);
}

// Pine trees

function pineTree(x, z, height) {
  const tree = new THREE.Group();

  const trunk = new THREE.Mesh(
    new THREE.CylinderGeometry(0.13, 0.2, height, 7),
    new THREE.MeshStandardMaterial({
      color: "#483325",
    })
  );

  trunk.position.y = height / 2;
  tree.add(trunk);

  for (let i = 0; i < 3; i++) {
    const branch = new THREE.Mesh(
      new THREE.ConeGeometry(
        height * (0.23 - i * 0.045),
        height * 0.48,
        8
      ),
      new THREE.MeshStandardMaterial({
        color: i === 2 ? "#385249" : "#253f36",
        flatShading: true,
      })
    );

    branch.position.y = height * (0.45 + i * 0.2);
    tree.add(branch);
  }

  tree.position.set(x, 0, z);
  scene.add(tree);
}

for (let i = 0; i < 60; i++) {
  const x = (random() - 0.5) * 100;
  const z = 13 + random() * 42;

  if (Math.abs(x) < 5 && z < 22) continue;

  pineTree(x, z, 2.5 + random() * 5);
}

// Campfire

const fire = new THREE.Group();
fire.position.set(0, 0, -2.5);
scene.add(fire);

// Circle of stones

for (let i = 0; i < 12; i++) {
  const angle = (i / 12) * Math.PI * 2;

  rock(
    Math.cos(angle) * 1.1,
    0.18,
    -2.5 + Math.sin(angle) * 1.1,
    0.31,
    0.25,
    0.32
  );
}

// Firewood

for (let i = 0; i < 5; i++) {
  const log = new THREE.Mesh(
    new THREE.CylinderGeometry(0.12, 0.17, 1.5, 8),
    new THREE.MeshStandardMaterial({
      color: "#4b2c17",
    })
  );

  log.position.y = 0.22;
  log.rotation.set(Math.PI / 2, 0, i * Math.PI / 5);
  fire.add(log);
}

// Animated flames

const flames = [];

for (let i = 0; i < 9; i++) {
  const flame = new THREE.Mesh(
    new THREE.ConeGeometry(0.25, 1.2, 9),
    new THREE.MeshBasicMaterial({
      color: i % 2 === 0 ? "#ff8b13" : "#ffdc62",
      transparent: true,
      opacity: 0.85,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    })
  );

  flame.position.set(
    (random() - 0.5) * 0.8,
    0.6,
    (random() - 0.5) * 0.8
  );

  fire.add(flame);
  flames.push(flame);
}

// Warm cave lighting

const fireLight = new THREE.PointLight(
  "#ff8a30",
  40,
  20,
  2
);

fireLight.position.set(0, 1.3, -2.5);
fireLight.castShadow = true;

scene.add(fireLight);

// Moon

const moon = new THREE.Mesh(
  new THREE.SphereGeometry(2.3, 32, 32),
  new THREE.MeshBasicMaterial({
    color: "#e3efff",
  })
);

moon.position.set(28, 37, 35);
scene.add(moon);

// Camera presets

window.addEventListener("keydown", (event) => {
  if (event.key === "1") {
    camera.position.set(12, 6, 18);
    controls.target.set(0, 2, -3);
  }

  if (event.key === "2") {
    camera.position.set(0, 2.5, 2);
    controls.target.set(0, 1.5, -8);
  }

  if (event.key === "3") {
    camera.position.set(-2, 2, -7);
    controls.target.set(0, 2, 22);
  }

  controls.update();
});

// Animation loop

const start = performance.now();

renderer.setAnimationLoop(() => {
  const time = (performance.now() - start) / 1000;

  flames.forEach((flame, i) => {
    flame.scale.y = 0.7 + Math.sin(time * 8 + i) * 0.3;
    flame.rotation.z = Math.sin(time * 4 + i) * 0.18;
  });

  fireLight.intensity =
    40 + Math.sin(time * 11) * 5 +
    Math.sin(time * 19) * 3;

  controls.update();
  renderer.render(scene, camera);
});

// Resize

window.addEventListener("resize", () => {
  camera.aspect =
    window.innerWidth / window.innerHeight;

  camera.updateProjectionMatrix();

  renderer.setSize(
    window.innerWidth,
    window.innerHeight
  );
});