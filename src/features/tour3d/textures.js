// @ts-check

/**
 * Creates a deterministic Mulberry32 PRNG for consistent procedural 3D generation.
 * @param {number} [initialSeed=20261215]
 */
export function createSeededRandom(initialSeed = 20261215) {
  let seed = initialSeed | 0;
  function rnd() {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  }
  function range(min, max) {
    return min + rnd() * (max - min);
  }
  return { rnd, range };
}

/**
 * Generates procedural canvas textures and Three.js materials for the hotel model.
 * @param {any} THREE
 * @param {{ rnd: () => number }} prng
 */
export function createMaterials(THREE, prng) {
  const { rnd } = prng;

  function makeTex(size, draw, rx = 1, ry = 1) {
    const canvas = document.createElement('canvas');
    canvas.width = canvas.height = size;
    const ctx = canvas.getContext('2d');
    if (ctx) draw(ctx, size);
    const tex = new THREE.CanvasTexture(canvas);
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(rx, ry);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 4;
    return tex;
  }

  const stoneTex = makeTex(
    256,
    (g, s) => {
      g.fillStyle = '#8d8577';
      g.fillRect(0, 0, s, s);
      for (let y = 0; y < 8; y++) {
        for (let x = 0; x < 6; x++) {
          const w = s / 6;
          const h = s / 8;
          const ox = ((y % 2) * w) / 2;
          g.fillStyle = `hsl(${38 + rnd() * 14},${10 + rnd() * 12}%,${46 + rnd() * 20}%)`;
          g.beginPath();
          g.roundRect(((x * w + ox) % s) + 2, y * h + 2, w - 4, h - 4, 7);
          g.fill();
          if (x * w + ox > s - w) {
            g.beginPath();
            g.roundRect(x * w + ox - s + 2, y * h + 2, w - 4, h - 4, 7);
            g.fill();
          }
        }
      }
    },
    6,
    1.4
  );

  const grassTex = makeTex(
    256,
    (g, s) => {
      g.fillStyle = '#4d7a35';
      g.fillRect(0, 0, s, s);
      for (let i = 0; i < 5200; i++) {
        g.fillStyle = `hsl(${88 + rnd() * 36},${38 + rnd() * 30}%,${24 + rnd() * 22}%)`;
        g.fillRect(rnd() * s, rnd() * s, 2, 3 + rnd() * 4);
      }
    },
    10,
    10
  );

  const hillTex = makeTex(
    256,
    (g, s) => {
      g.fillStyle = '#46682f';
      g.fillRect(0, 0, s, s);
      for (let i = 0; i < 260; i++) {
        g.fillStyle = `hsla(${85 + rnd() * 40},${34 + rnd() * 30}%,${20 + rnd() * 24}%,.55)`;
        g.beginPath();
        g.arc(rnd() * s, rnd() * s, 6 + rnd() * 22, 0, 7);
        g.fill();
      }
      for (let r2 = 0; r2 < 150; r2++) {
        g.fillStyle = `hsla(${30 + rnd() * 16},${8 + rnd() * 12}%,${34 + rnd() * 26}%,.5)`;
        g.beginPath();
        g.arc(rnd() * s, rnd() * s, 4 + rnd() * 15, 0, 7);
        g.fill();
      }
      for (let j = 0; j < 2400; j++) {
        g.fillStyle = `hsl(${90 + rnd() * 30},42%,${22 + rnd() * 26}%)`;
        g.fillRect(rnd() * s, rnd() * s, 2, 3);
      }
    },
    14,
    8
  );

  const roofTex = makeTex(
    256,
    (g, s) => {
      g.fillStyle = '#a82c1e';
      g.fillRect(0, 0, s, s);
      for (let y = 0; y < s; y += 16) {
        g.fillStyle = 'rgba(0,0,0,.28)';
        g.fillRect(0, y, s, 2);
        g.fillStyle = 'rgba(255,255,255,.10)';
        g.fillRect(0, y + 2, s, 2);
        for (let x = ((y / 16) % 2) * 16; x < s; x += 32) {
          g.fillStyle = 'rgba(0,0,0,.18)';
          g.fillRect(x, y, 2, 16);
        }
      }
    },
    5,
    2
  );

  const wallTex = makeTex(
    256,
    (g, s) => {
      g.fillStyle = '#faf5ea';
      g.fillRect(0, 0, s, s);
      for (let i = 0; i < 1500; i++) {
        g.fillStyle = `rgba(160,145,115,${rnd() * 0.07})`;
        g.fillRect(rnd() * s, rnd() * s, 3, 3);
      }
    },
    2,
    2
  );

  const brickTex = makeTex(
    256,
    (g, s) => {
      g.fillStyle = '#8a4a38';
      g.fillRect(0, 0, s, s);
      for (let y = 0; y < 10; y++) {
        for (let x = 0; x < 5; x++) {
          g.fillStyle = `hsl(${12 + rnd() * 10},${38 + rnd() * 18}%,${30 + rnd() * 13}%)`;
          g.fillRect(x * 52 + (y % 2) * 26 - 26 + 2, y * 26 + 2, 48, 22);
        }
      }
    },
    3,
    2
  );

  const makeCheckerTex = (rx, ry) =>
    makeTex(
      256,
      (g) => {
        for (let y = 0; y < 8; y++) {
          for (let x = 0; x < 8; x++) {
            g.fillStyle = (x + y) % 2 ? '#274b7a' : '#a33224';
            g.fillRect(x * 32, y * 32, 32, 32);
          }
        }
      },
      rx,
      ry
    );

  const corrugatedTex = makeTex(
    256,
    (g, s) => {
      for (let x = 0; x < s; x += 16) {
        g.fillStyle = '#c9cfc9';
        g.fillRect(x, 0, 16, s);
        g.fillStyle = 'rgba(90,100,95,.55)';
        g.fillRect(x, 0, 4, s);
        g.fillStyle = 'rgba(255,255,255,.6)';
        g.fillRect(x + 7, 0, 3, s);
      }
    },
    8,
    1
  );

  const tileDeckTex = makeTex(
    256,
    (g, s) => {
      g.fillStyle = '#ddd5c2';
      g.fillRect(0, 0, s, s);
      g.strokeStyle = 'rgba(120,105,80,.65)';
      g.lineWidth = 3;
      for (let i = 0; i <= 4; i++) {
        g.beginPath();
        g.moveTo(i * 64, 0);
        g.lineTo(i * 64, s);
        g.stroke();
        g.beginPath();
        g.moveTo(0, i * 64);
        g.lineTo(s, i * 64);
        g.stroke();
      }
      g.strokeStyle = 'rgba(163,50,36,.5)';
      g.lineWidth = 5;
      g.beginPath();
      g.moveTo(128, 18);
      g.lineTo(128, 238);
      g.moveTo(18, 128);
      g.lineTo(238, 128);
      g.stroke();
    },
    6,
    3
  );

  const checkerTileTex = makeTex(
    256,
    (g) => {
      for (let y = 0; y < 8; y++) {
        for (let x = 0; x < 8; x++) {
          g.fillStyle = (x + y) % 2 ? '#3c4145' : '#e8e0cc';
          g.fillRect(x * 32, y * 32, 32, 32);
        }
      }
    },
    5,
    2
  );

  return {
    wall: new THREE.MeshStandardMaterial({ map: wallTex, roughness: 0.85 }),
    wallPlain: new THREE.MeshStandardMaterial({ color: 0xf6f1e6, roughness: 0.85 }),
    trim: new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.7 }),
    roof: new THREE.MeshStandardMaterial({ map: roofTex, roughness: 0.62 }),
    roofPlain: new THREE.MeshStandardMaterial({ color: 0xa33224, roughness: 0.62 }),
    stone: new THREE.MeshStandardMaterial({ map: stoneTex, roughness: 0.95 }),
    grass: new THREE.MeshStandardMaterial({ map: grassTex, roughness: 1 }),
    hill: new THREE.MeshStandardMaterial({ map: hillTex, color: 0x93a884, roughness: 1 }),
    path: new THREE.MeshStandardMaterial({ color: 0xd9cfb8, roughness: 0.95 }),
    dark: new THREE.MeshStandardMaterial({ color: 0x1d2426, roughness: 0.45, metalness: 0.55 }),
    glass: new THREE.MeshPhysicalMaterial({
      color: 0x2e4a52,
      roughness: 0.12,
      metalness: 0.1,
      transparent: true,
      opacity: 0.62,
    }),
    pine: new THREE.MeshStandardMaterial({ color: 0x2c5426, roughness: 1 }),
    pine2: new THREE.MeshStandardMaterial({ color: 0x3a6a2e, roughness: 1 }),
    trunk: new THREE.MeshStandardMaterial({ color: 0x5a4230, roughness: 1 }),
    shrub: new THREE.MeshStandardMaterial({ color: 0x3f7031, roughness: 1 }),
    bronze: new THREE.MeshStandardMaterial({ color: 0x6e5636, roughness: 0.5, metalness: 0.6 }),
    brick: new THREE.MeshStandardMaterial({ roughness: 0.92, map: brickTex }),
    checker: new THREE.MeshStandardMaterial({ roughness: 0.55, map: makeCheckerTex(2, 10) }),
    checkerRoof: new THREE.MeshStandardMaterial({ roughness: 0.55, map: makeCheckerTex(6, 2) }),
    corrugated: new THREE.MeshStandardMaterial({ roughness: 0.6, metalness: 0.35, map: corrugatedTex }),
    tileDeck: new THREE.MeshStandardMaterial({ roughness: 0.85, map: tileDeckTex }),
    checkerTile: new THREE.MeshStandardMaterial({ roughness: 0.8, map: checkerTileTex }),
    maroon: new THREE.MeshStandardMaterial({ color: 0x5e2430, roughness: 0.85 }),
    greyMetal: new THREE.MeshStandardMaterial({ color: 0x9aa1a4, roughness: 0.55, metalness: 0.45 }),
    blueCanopy: new THREE.MeshStandardMaterial({ color: 0x2456a8, roughness: 0.7 }),
  };
}
