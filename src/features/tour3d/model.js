// @ts-check

/**
 * Builds the 3D architectural model of Grand Montis Hotel, terraced gardens,
 * glass lift tower, surrounding pines, and instanced details.
 * @param {any} THREE
 * @param {any} scene
 * @param {Record<string, any>} M
 * @param {{ rnd: () => number, range: (min: number, max: number) => number }} prng
 */
export function buildHotelModel(THREE, scene, M, prng) {
  const { rnd, range: rr } = prng;
  const lerp = (a, b, t) => a + (b - a) * t;

  const world = new THREE.Group();
  scene.add(world);

  const roofs = [];
  const winList = [];
  const balList = [];
  const postList = [];
  const lightList = [];
  const flowerList = [];
  const shrubList = [];
  const pineList = [];

  let gableGlass = null;
  let cabGlass = null;
  let liftCab = null;
  let liftCap = null;

  function box(w, h, d, x, y, z, mat, parent, shadow = true) {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
    m.position.set(x, y, z);
    if (shadow !== false) {
      m.castShadow = true;
      m.receiveShadow = true;
    }
    (parent || world).add(m);
    return m;
  }

  function buildRoofGeometry(verts, faces, w, d) {
    const hw = w / 2;
    const hd = d / 2;
    const pos = [];
    const uv = [];
    faces.forEach((tri) => {
      tri.forEach((i) => {
        pos.push(verts[i][0], verts[i][1], verts[i][2]);
        uv.push(((verts[i][0] + hw) / w) * 3, ((verts[i][2] + hd) / d) * 2);
      });
    });
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
    geo.computeVertexNormals();
    return geo;
  }

  function hipRoof(w, d, h, x, y, z, mat) {
    const hw = w / 2;
    const hd = d / 2;
    const ridge = Math.max(0.4, hw - hd * 0.82);
    const v = [
      [-hw, 0, -hd],
      [hw, 0, -hd],
      [hw, 0, hd],
      [-hw, 0, hd],
      [-ridge, h, 0],
      [ridge, h, 0],
    ];
    const f = [
      [3, 2, 5],
      [3, 5, 4],
      [1, 0, 4],
      [1, 4, 5],
      [0, 3, 4],
      [2, 1, 5],
    ];
    const m = new THREE.Mesh(buildRoofGeometry(v, f, w, d), mat || M.roof);
    m.position.set(x, y, z);
    m.castShadow = true;
    m.receiveShadow = true;
    m.userData.baseY = y;
    world.add(m);
    roofs.push(m);
    return m;
  }

  function gableRoof(w, d, h, x, y, z, mat, openFront = false) {
    const hw = w / 2;
    const hd = d / 2;
    const v = [
      [-hw, 0, -hd],
      [hw, 0, -hd],
      [hw, 0, hd],
      [-hw, 0, hd],
      [0, h, -hd],
      [0, h, hd],
    ];
    const f = [
      [3, 5, 4],
      [3, 4, 0],
      [1, 4, 5],
      [1, 5, 2],
      ...(openFront ? [] : [[3, 2, 5]]),
      [1, 0, 4],
    ];
    const m = new THREE.Mesh(buildRoofGeometry(v, f, w, d), mat || M.roof);
    m.position.set(x, y, z);
    m.castShadow = true;
    m.receiveShadow = true;
    m.userData.baseY = y;
    world.add(m);
    roofs.push(m);
    return m;
  }

  function addWindow(x, y, z, ry = 0, w = 1.3, h = 1.75) {
    winList.push({
      x,
      y,
      z,
      ry,
      w,
      h,
      lit: rnd() < 0.86,
      warm: rr(0.85, 1.18),
    });
  }

  function balcony(x, y, z, w, ry = 0) {
    const g = new THREE.Group();
    g.position.set(x, y, z);
    g.rotation.y = ry;
    world.add(g);
    box(w, 0.22, 1.5, 0, -0.11, 0.75, M.trim, g);
    box(w, 0.09, 0.09, 0, 1.02, 1.46, M.trim, g);
    box(w, 0.07, 0.07, 0, 0.12, 1.46, M.trim, g);
    const n = Math.max(3, Math.round(w / 0.42));
    const c = Math.cos(ry);
    const s = Math.sin(ry);
    for (let i = 0; i <= n; i++) {
      const lx = -w / 2 + (w * i) / n;
      balList.push({ x: x + lx * c + 1.46 * s, y: y + 0.57, z: z - lx * s + 1.46 * c });
    }
    box(0.09, 0.09, 1.5, -w / 2, 1.02, 0.75, M.trim, g);
    box(0.09, 0.09, 1.5, w / 2, 1.02, 0.75, M.trim, g);
    return g;
  }

  function railingRun(x1, z1, x2, z2, y) {
    const dx = x2 - x1;
    const dz = z2 - z1;
    const len = Math.hypot(dx, dz);
    const ang = Math.atan2(dx, dz);
    const g = new THREE.Group();
    g.position.set((x1 + x2) / 2, y, (z1 + z2) / 2);
    g.rotation.y = ang;
    world.add(g);
    box(0.09, 0.09, len, 0, 1, 0, M.trim, g);
    const n = Math.max(2, Math.round(len / 0.5));
    for (let i = 0; i <= n; i++) {
      const t = i / n;
      balList.push({ x: lerp(x1, x2, t), y: y + 0.5, z: lerp(z1, z2, t) });
      if (i % 4 === 0) {
        postList.push({ x: lerp(x1, x2, t), y: y + 0.52, z: lerp(z1, z2, t) });
      }
    }
  }

  function block(o) {
    const fh = o.fh || 3.15;
    const H = o.floors * fh;
    const top = o.base + H;
    box(o.w, H, o.d, o.x, o.base + H / 2, o.z, M.wall);
    box(o.w + 0.35, 0.5, o.d + 0.35, o.x, o.base + 0.25, o.z, M.stone);
    for (let f = 1; f < o.floors; f++) {
      box(o.w + 0.28, 0.2, o.d + 0.28, o.x, o.base + f * fh, o.z, M.trim);
    }
    box(o.w + 0.5, 0.34, o.d + 0.5, o.x, top + 0.1, o.z, M.trim);

    const cols = o.cols || Math.max(2, Math.round(o.w / 3.1));
    const frontZ = o.z + o.d / 2;
    for (let f = 0; f < o.floors; f++) {
      const wy = o.base + f * fh + fh * 0.56;
      for (let c = 0; c < cols; c++) {
        const wx = o.x - o.w / 2 + (c + 0.5) * (o.w / cols);
        if (o.skipWin && o.skipWin(f, c)) continue;
        addWindow(wx, wy, frontZ + 0.04, 0, o.winW, o.winH);
      }
      if (o.sideWins) {
        const sc = Math.max(1, Math.round(o.d / 3.2));
        for (let c = 0; c < sc; c++) {
          const wz = o.z - o.d / 2 + (c + 0.5) * (o.d / sc);
          addWindow(o.x - o.w / 2 - 0.04, wy, wz, -Math.PI / 2);
          addWindow(o.x + o.w / 2 + 0.04, wy, wz, Math.PI / 2);
        }
      }
      if (o.balconies && o.balconies.indexOf(f) >= 0) {
        balcony(o.x, o.base + f * fh + 0.12, frontZ, o.w - 0.6, 0);
      }
    }

    if (o.roof === 'hip') hipRoof(o.w + 1.1, o.d + 1.1, o.roofH || 2.2, o.x, top + 0.24, o.z);
    else if (o.roof === 'gable') gableRoof(o.w + 1, o.d + 1, o.roofH || 2.6, o.x, top + 0.24, o.z);
    else if (o.roof === 'flat') {
      const slab = box(o.w + 0.7, 0.3, o.d + 0.7, o.x, top + 0.32, o.z, M.trim);
      slab.userData.baseY = top + 0.32;
      roofs.push(slab);
      railingRun(o.x - o.w / 2, frontZ + 0.2, o.x + o.w / 2, frontZ + 0.2, top + 0.45);
    }
    return top;
  }

  // Main hotel blocks
  block({ x: -15.5, z: -9.5, w: 17, d: 8, base: 11, floors: 3, fh: 2.9, cols: 6, balconies: [1, 2], roof: 'hip', roofH: 0.6, sideWins: true });
  for (let upx = -23; upx <= -8; upx += 3) box(0.22, 2.7, 0.22, upx, 18.35, -5.35, M.trim);

  block({ x: 1.5, z: -8, w: 11, d: 7.5, base: 10, floors: 3, fh: 2.9, cols: 4, balconies: [1, 2], roof: 'hip', roofH: 1.1 });
  [0.2, 3.6].forEach((cx) => {
    box(3.1, 0.22, 2.6, cx, 15.95, -4.1, M.trim);
    [[-1.35, -1.05], [1.35, -1.05], [-1.35, 1.05], [1.35, 1.05]].forEach((p) => {
      box(0.14, 1.9, 0.14, cx + p[0], 16.95, -4.1 + p[1], M.trim);
    });
    const can = new THREE.Mesh(new THREE.ConeGeometry(2.15, 1.05, 4), M.roofPlain);
    can.position.set(cx, 18.4, -4.1);
    can.rotation.y = Math.PI / 4;
    can.castShadow = true;
    can.userData.baseY = 18.4;
    world.add(can);
    roofs.push(can);
  });

  block({ x: -9, z: -1, w: 22, d: 9, base: 5.5, floors: 2, fh: 3.4, cols: 7, balconies: [1], roof: 'hip', roofH: 3.2, winW: 1.4, winH: 1.95, sideWins: true });

  // Dormer + turret
  box(3.4, 2.6, 0.6, -9, 13.6, 3.55, M.wallPlain);
  box(1.5, 2.2, 0.14, -9, 13.55, 3.9, new THREE.MeshStandardMaterial({ color: 0xb07a3e, roughness: 0.7 }));
  addWindow(-9, 14.35, 3.92, 0, 1.5, 0.7);
  gableRoof(4.1, 1.5, 1.5, -9, 14.9, 3.35, null, true);

  box(4.6, 4.4, 4.6, -18.2, 11.5, 2.2, M.wall);
  addWindow(-18.2, 12.1, 4.55, 0, 2.3, 2.1);
  addWindow(-20.55, 12.1, 2.2, -Math.PI / 2, 1.6, 2.0);
  const turret = new THREE.Mesh(new THREE.ConeGeometry(3.55, 1.9, 4), M.roofPlain);
  turret.position.set(-18.2, 14.65, 2.2);
  turret.rotation.y = Math.PI / 4;
  turret.castShadow = true;
  turret.userData.baseY = 14.65;
  world.add(turret);
  roofs.push(turret);

  // Right wing + timber shutters
  block({ x: 18, z: -5, w: 21, d: 9, base: 6.5, floors: 4, cols: 7, balconies: [1, 2], roof: 'hip', roofH: 0.95, sideWins: true, skipWin: (f, c) => c >= 5 && f < 3 });
  const shutterMat = new THREE.MeshStandardMaterial({ color: 0xa8743c, roughness: 0.8 });
  [11.41, 14.56, 17.71].forEach((wy) => {
    box(0.75, 2.0, 0.12, 11.05, wy, -0.42, shutterMat);
    box(0.75, 2.0, 0.12, 12.95, wy, -0.42, shutterMat);
  });

  // Right glass-gable annex
  {
    const x = 24.7;
    const z = 0.6;
    const w = 8.4;
    const d = 4.4;
    const base = 6.5;
    const floors = 3;
    const fh = 3.15;
    const top = base + floors * fh;
    box(w, floors * fh, d, x, base + (floors * fh) / 2, z, M.wall);
    for (let f = 0; f < floors; f++) {
      const wy = base + f * fh + fh * 0.56;
      for (let c = 0; c < 3; c++) {
        addWindow(x - w / 2 + (c + 0.5) * (w / 3), wy, z + d / 2 + 0.04, 0, 1.9, 2.1);
      }
      if (f > 0) balcony(x, base + f * fh + 0.12, z + d / 2, w - 0.6, 0);
    }
    const shape = new THREE.Shape();
    shape.moveTo(-w / 2, 0);
    shape.lineTo(w / 2, 0);
    shape.lineTo(0, 3.1);
    shape.closePath();
    gableGlass = new THREE.Mesh(
      new THREE.ShapeGeometry(shape),
      new THREE.MeshStandardMaterial({ color: 0x39525c, roughness: 0.15, metalness: 0.25, emissive: 0xffb45e, emissiveIntensity: 0 })
    );
    gableGlass.position.set(x, top + 0.2, z + d / 2 + 0.58);
    world.add(gableGlass);
    for (let i = -2; i <= 2; i++) {
      box(0.12, 3.0 - Math.abs(i) * 0.62, 0.1, x + i * 1.55, top + 1.55 - Math.abs(i) * 0.3, z + d / 2 + 0.66, M.dark);
    }
    box(w, 0.14, 0.1, x, top + 1.15, z + d / 2 + 0.66, M.dark);
    gableRoof(w + 1.1, d + 1.2, 3.35, x, top + 0.2, z, null, true);
  }

  block({ x: 20, z: 11.5, w: 25, d: 7, base: -2.6, floors: 1, fh: 5.6, cols: 8, roof: 'flat', sideWins: true, winW: 1.35, winH: 2.4 });
  block({ x: -23.5, z: -2, w: 7, d: 6, base: 7.5, floors: 2, cols: 2, balconies: [1], roof: 'hip', roofH: 1.6 });

  // Freestanding glass lift tower
  {
    const x = 5.8;
    const z = 1.6;
    const w = 2.7;
    const topY = 21.6;
    const shaft = box(w, topY, w, x, topY / 2, z, M.glass);
    shaft.castShadow = false;
    [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach((s) => {
      box(0.2, topY, 0.2, x + (s[0] * w) / 2, topY / 2, z + (s[1] * w) / 2, M.dark);
    });
    for (let y = 0; y <= topY; y += 3.17) {
      box(w + 0.24, 0.16, 0.16, x, y, z + w / 2, M.dark);
      box(w + 0.24, 0.16, 0.16, x, y, z - w / 2, M.dark);
      box(0.16, 0.16, w + 0.24, x + w / 2, y, z, M.dark);
      box(0.16, 0.16, w + 0.24, x - w / 2, y, z, M.dark);
    }
    box(0.13, topY, 0.13, x, topY / 2, z + w / 2, M.dark);
    box(0.13, topY, 0.13, x + w / 2, topY / 2, z, M.dark);
    box(0.13, topY, 0.13, x - w / 2, topY / 2, z, M.dark);

    liftCab = new THREE.Group();
    liftCab.position.set(x, 8, z);
    world.add(liftCab);
    cabGlass = new THREE.Mesh(
      new THREE.BoxGeometry(2.1, 2.5, 2.1),
      new THREE.MeshStandardMaterial({ color: 0x8fb6bd, roughness: 0.2, metalness: 0.2, emissive: 0xffc37a, emissiveIntensity: 0.25, transparent: true, opacity: 0.92 })
    );
    cabGlass.castShadow = true;
    liftCab.add(cabGlass);
    box(2.3, 0.22, 2.3, 0, 1.36, 0, M.dark, liftCab);
    box(2.3, 0.22, 2.3, 0, -1.36, 0, M.dark, liftCab);

    liftCap = new THREE.Group();
    liftCap.position.set(x, topY, z);
    world.add(liftCap);
    const band = new THREE.Mesh(new THREE.CylinderGeometry(1.95, 1.95, 1.1, 8), M.roofPlain);
    band.position.y = 0.55;
    band.castShadow = true;
    liftCap.add(band);
    const cap = new THREE.Mesh(
      new THREE.ConeGeometry(2.15, 1.7, 8),
      new THREE.MeshStandardMaterial({ color: 0x1d3a5f, roughness: 0.4, metalness: 0.3 })
    );
    cap.position.y = 1.95;
    cap.castShadow = true;
    liftCap.add(cap);
    liftCap.userData.baseY = topY;
    roofs.push(liftCap);

    box(4.2, 0.7, 4.2, x, 0.35, z, M.stone);
    addWindow(x, 1.9, z + w / 2 + 0.05, 0, 1.7, 2.6);
  }

  // Terraces & stairs
  function terrace(x1, x2, zBack, zFront, y, opts = {}) {
    const w = x2 - x1;
    const d = zFront - zBack;
    const cx = (x1 + x2) / 2;
    const cz = (zBack + zFront) / 2;
    const lawn = box(w, 0.5, d, cx, y - 0.25, cz, M.grass);
    lawn.castShadow = false;
    const drop = opts.drop || 2;
    box(w, drop + 0.6, 0.9, cx, y - drop / 2 - 0.1, zFront + 0.2, M.stone);
    box(0.9, drop + 0.6, d, x1 + 0.2, y - drop / 2 - 0.1, cz, M.stone);
    box(0.9, drop + 0.6, d, x2 - 0.2, y - drop / 2 - 0.1, cz, M.stone);
    if (opts.rail !== false) railingRun(x1 + 0.6, zFront - 0.5, x2 - 0.6, zFront - 0.5, y);

    const n = Math.round(w * 1.5);
    const flowerColors = [0xe75480, 0xd63a4e, 0xf2c14e, 0xf6f0e6, 0xe88bb0];
    for (let i = 0; i < n; i++) {
      const fx = rr(x1 + 1, x2 - 1);
      if (rnd() < 0.62) {
        flowerList.push({
          x: fx,
          y: y + 0.28,
          z: zFront - rr(0.9, 1.7),
          s: rr(0.16, 0.3),
          c: flowerColors[Math.floor(rnd() * flowerColors.length)],
        });
      } else {
        shrubList.push({ x: fx, y: y + 0.42, z: zFront - rr(0.9, 1.8), s: rr(0.45, 0.8) });
      }
    }
    const ln = Math.max(3, Math.round(w / 4.2));
    for (let i = 0; i <= ln; i++) {
      lightList.push({ x: lerp(x1 + 1.2, x2 - 1.2, i / ln), y: y + 0.55, z: zFront - 0.45 });
    }
  }

  function stairs(x, zTop, yTop, steps, drop, run, w) {
    for (let i = 0; i < steps; i++) {
      box(w, 0.32, run, x, yTop - (drop * (i + 0.5)) / steps, zTop + run * (i + 0.5), M.path);
    }
    railingRun(x - w / 2, zTop, x - w / 2, zTop + run * steps, yTop - drop * 0.45);
    railingRun(x + w / 2, zTop, x + w / 2, zTop + run * steps, yTop - drop * 0.45);
    lightList.push({ x: x - w / 2, y: yTop + 0.5, z: zTop + 0.4 });
    lightList.push({ x: x + w / 2, y: yTop - drop + 0.5, z: zTop + run * steps - 0.4 });
  }

  terrace(-27, 7, 3.4, 11, 5.2, { drop: 2 });
  terrace(7.5, 29, 1.5, 7.6, 6.2, { drop: 1.6 });
  terrace(-29, 10, 11, 18.5, 3.2, { drop: 2 });
  terrace(-31, 12, 18.5, 26, 1.2, { drop: 2 });
  terrace(-34, 16, 26, 35, -0.8, { drop: 2.2, rail: false });

  box(3, 0.12, 8, -10, 5.28, 7, M.path).castShadow = false;
  box(26, 0.12, 2.2, -10, 3.28, 14.6, M.path).castShadow = false;
  box(30, 0.12, 2.2, -9, 1.28, 22.2, M.path).castShadow = false;
  stairs(-10, 11, 5.2, 7, 2, 1.05, 3.4);
  stairs(-16, 18.5, 3.2, 7, 2, 1.05, 3.4);
  stairs(6, 26, 1.2, 7, 2, 1.25, 3.6);

  for (let di = 0; di < 9; di++) {
    const dt2 = di / 8;
    const da = lerp(-0.5, 0.62, dt2);
    const seg = box(5.4, 0.14, 4.4, -27 - Math.sin(da) * 17, lerp(4.9, 1.4, dt2), 8.5 + Math.cos(da) * 10.5, M.path);
    seg.rotation.y = da + 0.5;
    seg.castShadow = false;
  }

  stairs(-24.5, 4.5, 7.4, 6, 2.2, 0.95, 2.6);
  stairs(-27.5, -1.5, 9.6, 6, 2.2, 0.95, 2.6);
  stairs(-24.5, -7.5, 11.8, 6, 2.2, 0.95, 2.6);

  // Gazebos
  function gazebo(x, y, z) {
    const g = new THREE.Group();
    g.position.set(x, y, z);
    world.add(g);
    const base = new THREE.Mesh(new THREE.CylinderGeometry(2.5, 2.7, 0.55, 8), M.stone);
    base.position.y = 0.2;
    base.receiveShadow = true;
    g.add(base);
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      const post = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 2.6, 6), M.trim);
      post.position.set(Math.cos(a) * 2.15, 1.7, Math.sin(a) * 2.15);
      post.castShadow = true;
      g.add(post);
    }
    const roof = new THREE.Mesh(new THREE.ConeGeometry(2.95, 1.65, 8), M.checkerRoof);
    roof.position.y = 3.82;
    roof.castShadow = true;
    g.add(roof);
    roof.userData.baseY = 3.82;
    roofs.push(roof);
    const finial = new THREE.Mesh(new THREE.SphereGeometry(0.22, 10, 8), M.bronze);
    finial.position.y = 4.8;
    g.add(finial);
    lightList.push({ x, y: y + 2.7, z });
  }
  gazebo(-21, 5.2, 7.6);
  gazebo(29.3, 3.45, 11.5);

  // Deer statue
  {
    const g = new THREE.Group();
    g.position.set(-16.5, 5.2, 8.6);
    g.rotation.y = 0.7;
    world.add(g);
    const tan = new THREE.MeshStandardMaterial({ color: 0xb98a63, roughness: 0.8 });
    const mane = new THREE.MeshStandardMaterial({ color: 0x2a211c, roughness: 0.95 });
    const plinth = new THREE.Mesh(new THREE.CylinderGeometry(2.05, 2.2, 0.42, 24), M.trim);
    plinth.scale.set(1.4, 1, 1);
    plinth.position.y = 0.21;
    plinth.receiveShadow = true;
    g.add(plinth);
    const rail = new THREE.Mesh(new THREE.TorusGeometry(1.95, 0.055, 8, 44), M.trim);
    rail.scale.set(1.4, 1, 1);
    rail.rotation.x = Math.PI / 2;
    rail.position.y = 1.02;
    g.add(rail);
    for (let bi = 0; bi < 26; bi++) {
      const ba = (bi / 26) * Math.PI * 2;
      balList.push({
        x: -16.5 + Math.cos(ba) * 2.73 * Math.cos(0.7) - Math.sin(ba) * 1.95 * Math.sin(0.7),
        y: 5.2 + 0.68,
        z: 8.6 - Math.cos(ba) * 2.73 * Math.sin(0.7) - Math.sin(ba) * 1.95 * Math.cos(0.7),
      });
    }
    const body = new THREE.Mesh(new THREE.SphereGeometry(0.62, 14, 10), tan);
    body.scale.set(1.45, 0.85, 0.7);
    body.position.y = 1.85;
    body.castShadow = true;
    g.add(body);
    [[-0.55, -0.25], [0.55, -0.25], [-0.55, 0.25], [0.55, 0.25]].forEach((p) => {
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.05, 1.15, 6), tan);
      leg.position.set(p[0], 1.25, p[1]);
      g.add(leg);
    });
    const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.24, 1.05, 8), mane);
    neck.position.set(0.95, 2.45, 0);
    neck.rotation.z = -0.6;
    g.add(neck);
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.26, 12, 9), tan);
    head.scale.set(1.5, 0.8, 0.7);
    head.position.set(1.35, 2.9, 0);
    g.add(head);
    [-1, 1].forEach((s) => {
      const antler = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.04, 0.85, 5), mane);
      antler.position.set(1.22, 3.45, s * 0.16);
      antler.rotation.x = s * 0.45;
      antler.rotation.z = 0.35;
      g.add(antler);
    });
  }

  // Terrain & pine forest
  const ground = new THREE.Mesh(new THREE.CircleGeometry(240, 40), new THREE.MeshStandardMaterial({ color: 0x47683a, roughness: 1 }));
  ground.rotation.x = -Math.PI / 2;
  ground.position.y = -3.6;
  ground.receiveShadow = true;
  scene.add(ground);

  function hillSlope(w, d, x, y, z, rx, ry = 0) {
    const geo = new THREE.PlaneGeometry(w, d, 36, 18);
    const p = geo.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const px = p.getX(i);
      const py = p.getY(i);
      p.setZ(i, Math.sin(px * 0.045) * 2.2 + Math.cos(py * 0.09 + px * 0.02) * 1.6 + rnd() * 0.5);
    }
    geo.computeVertexNormals();
    const m = new THREE.Mesh(geo, M.hill);
    m.position.set(x, y, z);
    m.rotation.set(rx, ry, 0);
    m.receiveShadow = true;
    scene.add(m);
  }

  hillSlope(280, 120, 0, 26, -62, -0.98, 0);
  hillSlope(170, 115, -104, 16, -30, -0.9, 0.7);
  hillSlope(170, 115, 108, 14, -26, -0.9, -0.7);

  const hillY = (x, z) => 8 + Math.max(0, -z - 14) * 0.72 + Math.sin(x * 0.045) * 2;
  for (let i = 0; i < 520; i++) {
    const px = rr(-105, 105);
    const pz = rr(-95, -13);
    if (Math.abs(px) < 34 && pz > -26) continue;
    pineList.push({ x: px, y: hillY(px, pz) - 0.4, z: pz, s: rr(0.34, 0.72) });
  }
  for (let i = 0; i < 46; i++) {
    const side = rnd() < 0.5 ? -1 : 1;
    const px = side * rr(36, 74);
    const pz = rr(-16, 26);
    pineList.push({ x: px, y: Math.max(-3.4, 4 - Math.abs(pz) * 0.12) + rr(0, 2.5), z: pz, s: rr(0.7, 1.4) });
  }
  [[-25, 5.2, 5], [-4, 5.2, 9.6], [12, 6.2, 3], [-27, 3.2, 16], [8, 1.2, 24], [-29, 1.2, 21]].forEach((p) => {
    pineList.push({ x: p[0], y: p[1], z: p[2], s: rr(0.55, 0.8) });
  });

  for (let i = 0; i < 70; i++) {
    const lvl = [[5.2, -26, 6, 4, 10], [3.2, -28, 9, 12, 17.5], [1.2, -30, 11, 19.5, 25], [-0.8, -33, 15, 27, 34]][Math.floor(rnd() * 4)];
    shrubList.push({ x: rr(lvl[1], lvl[2]), y: lvl[0] + 0.45, z: rr(lvl[3], lvl[4]), s: rr(0.5, 1.05) });
  }
  const fgColors = [0xe75480, 0xd63a4e, 0xf2c14e, 0xf6f0e6, 0xe88bb0];
  for (let i = 0; i < 260; i++) {
    flowerList.push({ x: rr(-33, 38), y: -0.45, z: rr(27, 34.5), s: rr(0.2, 0.4), c: fgColors[Math.floor(rnd() * fgColors.length)] });
  }

  // Neighbouring houses & foreground details
  function neighbour(x, y, z, w, h, d, color, roofColor) {
    const g = new THREE.Group();
    g.position.set(x, y, z);
    world.add(g);
    box(w, h, d, 0, h / 2, 0, new THREE.MeshStandardMaterial({ color, roughness: 0.9 }), g);
    box(w + 0.5, 0.35, d + 0.5, 0, h + 0.15, 0, new THREE.MeshStandardMaterial({ color: roofColor, roughness: 0.85 }), g);
    addWindow(x - w * 0.22, y + h * 0.55, z + d / 2 + 0.05, 0, 0.8, 1);
    addWindow(x + w * 0.22, y + h * 0.55, z + d / 2 + 0.05, 0, 0.8, 1);
    if (h > 4) addWindow(x, y + h * 0.28, z + d / 2 + 0.05, 0, 0.8, 1);
  }
  neighbour(-52, 20, -20, 9, 5.5, 7, 0xe8ded2, 0x8a7a68);
  neighbour(-63, 26, -26, 10, 6, 7, 0xd9b8a6, 0x7d6a58);
  neighbour(-44, 15.5, -14, 7, 4.2, 6, 0xf0e9dc, 0x9e3a2a);
  neighbour(46, 16, -16, 6, 3.6, 5, 0xe8ded2, 0x9e3a2a);

  terrace(-52, -8, 30, 39, -2.7, { drop: 2.2 });
  terrace(-56, -14, 39, 48, -4.7, { drop: 2.2, rail: false });
  terrace(14, 44, 30, 39, -2.7, { drop: 2.2 });

  function leafyTree(x, y, z, sc) {
    const g = new THREE.Group();
    g.position.set(x, y, z);
    world.add(g);
    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.22 * sc, 0.34 * sc, 3.4 * sc, 7), M.trunk);
    trunk.position.y = 1.7 * sc;
    trunk.castShadow = true;
    g.add(trunk);
    for (let i = 0; i < 4; i++) {
      const blob = new THREE.Mesh(new THREE.SphereGeometry(rr(1.5, 2.2) * sc, 12, 9), i % 2 ? M.shrub : M.pine2);
      blob.position.set(rr(-1.1, 1.1) * sc, (3.8 + i * 0.75) * sc, rr(-1, 1) * sc);
      blob.castShadow = true;
      g.add(blob);
    }
  }
  leafyTree(12, -1, 32, 1.12);
  leafyTree(-30, 0.2, 29, 1.15);
  leafyTree(-42, -2.6, 35, 1.3);
  leafyTree(36, -2.6, 34, 1.1);
  leafyTree(-24, 3.2, 15.5, 0.8);
  leafyTree(33, 1.2, 22, 0.9);

  // Shed
  {
    const g = new THREE.Group();
    g.position.set(27, -3.4, 37);
    g.rotation.y = -0.18;
    world.add(g);
    box(8.5, 3.4, 5.5, 0, 1.7, 0, M.stone, g);
    const roof = box(9.3, 0.28, 6.4, 0, 3.75, 0, M.corrugated, g);
    roof.rotation.x = 0.16;
    addWindow(25.2, -1.6, 39.9, 0, 0.9, 1.1);
  }

  // Lift cladding, colonnade, entrance pavilion, horse, playground, cars
  const clad = new THREE.Mesh(new THREE.PlaneGeometry(2.7, 21.6), M.checker);
  clad.position.set(5.8 - 1.38, 10.8, 1.6);
  clad.rotation.y = -Math.PI / 2;
  clad.castShadow = true;
  world.add(clad);
  box(2.2, 2.6, 6.4, 5.8, 18.6, -1.5, M.wall);
  box(2.3, 0.8, 6.4, 5.8, 19.3, -1.5, M.glass);
  box(2.6, 0.25, 6.8, 5.8, 20.05, -1.5, M.roofPlain);

  for (let i = 0; i < 26; i++) {
    const a = -0.4 + i * (3.9 / 25);
    const sy = 6.4 + i * 0.44;
    const step = box(1.5, 0.18, 0.62, 5.8 + Math.cos(a) * 3.15, sy, 1.6 + Math.sin(a) * 3.15, M.path);
    step.rotation.y = -a;
    balList.push({ x: 5.8 + Math.cos(a) * 3.85, y: sy + 0.55, z: 1.6 + Math.sin(a) * 3.85 });
  }

  for (let px = -18; px <= 0.1; px += 3) box(0.48, 3.4, 0.48, px, 7.2, 4.65, M.brick);
  for (let px = 9; px <= 27.1; px += 3) box(0.48, 3.1, 0.48, px, 8.05, 0.65, M.brick);
  box(21, 3, 0.2, 18, 17.55, -0.32, M.corrugated);
  box(22.6, 0.3, 10.6, 18, 19.18, -5, M.roofPlain);
  for (let px = 9.5; px <= 26.6; px += 2.85) {
    [10.1, 13.25, 16.4].forEach((ay) => box(0.95, 0.68, 0.38, px, ay, -0.18, M.greyMetal));
  }
  for (let px = -18; px <= 0.1; px += 2.25) box(0.85, 0.4, 0.4, px, 9.75, 5.05, M.shrub);
  [9.5, 12.65].forEach((py) => {
    for (let px = 9; px <= 27.1; px += 2.25) box(0.85, 0.4, 0.4, px, py, 1.05, M.shrub);
  });

  // Entrance pavilion
  {
    const x = -34;
    const y = 3.0;
    const z = 16.5;
    const w = 8.5;
    const h = 3.7;
    const d = 5.4;
    box(w, h, d, x, y + h / 2, z, M.wallPlain);
    box(w + 0.15, 0.85, d + 0.15, x, y + 0.42, z, M.maroon);
    box(w, 0.18, 3.4, x, y + h - 0.4, z + d / 2 - 1.55, M.brick);
    box(1.15, h, 0.22, x - w / 2 + 0.58, y + h / 2, z + d / 2 + 0.05, M.brick);
    box(1.15, h, 0.22, x + w / 2 - 0.58, y + h / 2, z + d / 2 + 0.05, M.brick);
    addWindow(x - 1.15, y + 1.75, z + d / 2 + 0.08, 0, 1.9, 2.7);
    addWindow(x + 1.15, y + 1.75, z + d / 2 + 0.08, 0, 1.9, 2.7);
    addWindow(x - 2.9, y + 2, z + d / 2 + 0.08, 0, 1.2, 1.5);
    addWindow(x + 2.9, y + 2, z + d / 2 + 0.08, 0, 1.2, 1.5);

    const shape = new THREE.Shape();
    shape.moveTo(-w / 2 + 1, 0);
    shape.lineTo(w / 2 - 1, 0);
    shape.lineTo(0, 2.5);
    shape.closePath();
    const gable = new THREE.Mesh(
      new THREE.ShapeGeometry(shape),
      new THREE.MeshStandardMaterial({ color: 0x39525c, roughness: 0.15, metalness: 0.25, emissive: 0xffb45e, emissiveIntensity: 0.12 })
    );
    gable.position.set(x, y + h, z + d / 2 + 0.32);
    world.add(gable);
    gableRoof(w + 1.1, d + 1.2, 2.85, x, y + h, z, null, true);
    box(5.6, 0.35, 2.1, x, y + 0.18, z + d / 2 + 1.15, M.stone);
    box(4.6, 0.3, 1.1, x, y - 0.02, z + d / 2 + 2.35, M.stone);

    const sc = document.createElement('canvas');
    sc.width = 512;
    sc.height = 92;
    const sg = sc.getContext('2d');
    if (sg) {
      sg.fillStyle = '#17352a';
      sg.fillRect(0, 0, 512, 92);
      sg.fillStyle = '#f3ead6';
      sg.font = '600 44px Georgia,serif';
      sg.textAlign = 'center';
      sg.textBaseline = 'middle';
      sg.fillText('GRAND MONTIS', 256, 48);
    }
    const signTex = new THREE.CanvasTexture(sc);
    signTex.colorSpace = THREE.SRGBColorSpace;
    const sign = new THREE.Mesh(new THREE.PlaneGeometry(4.6, 0.83), new THREE.MeshBasicMaterial({ map: signTex, toneMapped: false }));
    sign.position.set(x, y + h + 0.62, z + d / 2 + 0.42);
    world.add(sign);
  }

  box(11, 0.14, 3.4, -4, 5.27, 5.6, M.checkerTile).castShadow = false;
  box(20, 0.14, 5.2, 18, 6.27, 5.1, M.tileDeck).castShadow = false;
  [12, 16, 21].forEach((px) => box(2.2, 0.55, 0.8, px, 3.75, 13.9, M.shrub));

  // Horse statue
  {
    const g = new THREE.Group();
    g.position.set(11.5, 6.2, 4.4);
    g.rotation.y = -0.5;
    world.add(g);
    const plinth = new THREE.Mesh(new THREE.CylinderGeometry(1.7, 1.85, 0.6, 18), M.trim);
    plinth.position.y = 0.3;
    plinth.castShadow = true;
    g.add(plinth);
    const coat = new THREE.MeshStandardMaterial({ color: 0x6b4426, roughness: 0.8 });
    const body = new THREE.Mesh(new THREE.SphereGeometry(0.72, 14, 10), coat);
    body.scale.set(1.55, 0.9, 0.72);
    body.position.y = 2.05;
    body.castShadow = true;
    g.add(body);
    [[-0.68, -0.28], [0.68, -0.28], [-0.68, 0.28], [0.68, 0.28]].forEach((p) => {
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.06, 1.35, 6), coat);
      leg.position.set(p[0], 1.25, p[1]);
      g.add(leg);
    });
    const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.27, 1.15, 8), coat);
    neck.position.set(1.12, 2.75, 0);
    neck.rotation.z = -0.65;
    g.add(neck);
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.3, 12, 9), coat);
    head.scale.set(1.6, 0.75, 0.65);
    head.position.set(1.62, 3.25, 0);
    g.add(head);
    const tail = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.11, 1.1, 6), M.dark);
    tail.position.set(-1.18, 2.2, 0);
    tail.rotation.z = 0.5;
    g.add(tail);
    box(0.85, 0.16, 0.8, -0.05, 2.72, 0, M.roofPlain, g);
  }

  // Playground
  {
    const g = new THREE.Group();
    g.position.set(-25, 3.2, 14.6);
    g.rotation.y = 0.35;
    world.add(g);
    box(1.3, 0.18, 1.3, 0, 1.9, 0, M.roofPlain, g);
    [[-0.55, -0.55], [0.55, -0.55], [-0.55, 0.55], [0.55, 0.55]].forEach((p) => {
      box(0.12, 1.9, 0.12, p[0], 0.95, p[1], M.greyMetal, g);
    });
    const chute = box(3.6, 0.14, 0.85, 2.15, 1.05, 0, M.roofPlain, g);
    chute.rotation.z = -0.48;
    const chute2 = box(3.6, 0.14, 0.85, -2.15, 1.05, 0.9, M.trim, g);
    chute2.rotation.z = 0.48;
    for (let i = 0; i < 4; i++) box(0.9, 0.1, 0.3, -0.85, 0.45 + i * 0.45, 0, M.greyMetal, g);

    const s = new THREE.Group();
    s.position.set(-18.6, 3.2, 16.4);
    s.rotation.y = -0.25;
    world.add(s);
    [-1.9, 1.9].forEach((sx) => {
      [-0.55, 0.55].forEach((sz) => {
        const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 2.7, 6), M.greyMetal);
        leg.position.set(sx, 1.3, sz * 0.55);
        leg.rotation.x = sz * 0.42;
        s.add(leg);
      });
    });
    const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 4.3, 6), M.greyMetal);
    bar.rotation.z = Math.PI / 2;
    bar.position.y = 2.62;
    s.add(bar);
    [-1, 1].forEach((sx) => {
      box(0.05, 1.5, 0.05, sx - 0.28, 1.85, 0, M.dark, s);
      box(0.05, 1.5, 0.05, sx + 0.28, 1.85, 0, M.dark, s);
      box(0.85, 0.09, 0.42, sx, 1.08, 0, M.roofPlain, s);
    });
  }

  function bench(x, y, z, ry) {
    const g = new THREE.Group();
    g.position.set(x, y, z);
    g.rotation.y = ry;
    world.add(g);
    box(1.9, 0.12, 0.55, 0, 0.55, 0, M.trunk, g);
    box(1.9, 0.5, 0.1, 0, 0.95, -0.26, M.trunk, g);
    box(0.12, 0.55, 0.5, -0.8, 0.27, 0, M.dark, g);
    box(0.12, 0.55, 0.5, 0.8, 0.27, 0, M.dark, g);
  }
  bench(-19, 5.2, 10.2, 0.2);
  bench(22, 6.2, 6.9, -0.15);
  bench(-8, 3.2, 17, 0.4);
  [[-14, 3.28, 15, 0.7, 13], [2, 1.28, 22.5, -0.55, 15], [-22, 1.28, 22, 0.6, 11]].forEach((p) => {
    const path = box(p[4], 0.1, 1.5, p[0], p[1], p[2], M.stone);
    path.rotation.y = p[3];
    path.castShadow = false;
  });

  function car(x, y, z, ry, color) {
    const g = new THREE.Group();
    g.position.set(x, y, z);
    g.rotation.y = ry;
    world.add(g);
    const paint = new THREE.MeshStandardMaterial({ color, roughness: 0.35, metalness: 0.5 });
    box(3.9, 0.75, 1.75, 0, 0.62, 0, paint, g);
    box(2.1, 0.68, 1.6, -0.15, 1.28, 0, M.glass, g);
    [[-1.3, -0.82], [1.3, -0.82], [-1.3, 0.82], [1.3, 0.82]].forEach((p) => {
      const wheel = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.36, 0.24, 12), M.dark);
      wheel.rotation.x = Math.PI / 2;
      wheel.position.set(p[0], 0.36, p[1]);
      g.add(wheel);
    });
  }
  car(-31.5, 4.35, 13.2, 0.55, 0xe8e8e8);
  car(-36.5, 3.15, 16.8, 0.7, 0x2c3e57);
  car(-41.5, 2.0, 19.2, 0.8, 0x7a7f84);

  {
    const g = new THREE.Group();
    g.position.set(-46, 1.1, 20.5);
    g.rotation.y = 0.8;
    world.add(g);
    [[-2.6, -1.8], [2.6, -1.8], [-2.6, 1.8], [2.6, 1.8]].forEach((p) => {
      box(0.16, 2.7, 0.16, p[0], 1.35, p[1], M.dark, g);
    });
    const roof = new THREE.Mesh(new THREE.ConeGeometry(4.1, 1.3, 4), M.blueCanopy);
    roof.position.y = 3.35;
    roof.rotation.y = Math.PI / 4;
    roof.castShadow = true;
    g.add(roof);
  }

  const road2 = box(170, 0.22, 3.2, 4, 31, -47, M.path);
  road2.rotation.z = -0.024;
  road2.castShadow = false;
  road2.receiveShadow = false;
  railingRun(-72, -45.2, -26, -45.2, 30.4);
  car(30, 31.35, -47, 0, 0xf2f2f2);

  // Instanced meshes
  const dummy = new THREE.Object3D();
  const tmpColor = new THREE.Color();

  const frameMesh = new THREE.InstancedMesh(
    new THREE.BoxGeometry(1, 1, 0.09),
    new THREE.MeshStandardMaterial({ color: 0x8e3324, roughness: 0.7 }),
    winList.length
  );
  const winMesh = new THREE.InstancedMesh(
    new THREE.PlaneGeometry(1, 1),
    new THREE.MeshBasicMaterial({ color: 0xffffff }),
    winList.length
  );
  winList.forEach((w, i) => {
    dummy.position.set(w.x, w.y, w.z);
    dummy.rotation.set(0, w.ry, 0);
    dummy.scale.set(w.w + 0.22, w.h + 0.22, 1);
    dummy.updateMatrix();
    frameMesh.setMatrixAt(i, dummy.matrix);
    dummy.position.set(w.x + Math.sin(w.ry) * 0.06, w.y, w.z + Math.cos(w.ry) * 0.06);
    dummy.scale.set(w.w, w.h, 1);
    dummy.updateMatrix();
    winMesh.setMatrixAt(i, dummy.matrix);
    winMesh.setColorAt(i, tmpColor.setHex(0x33454e));
  });
  world.add(frameMesh);
  world.add(winMesh);

  const balMesh = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.035, 0.045, 0.92, 5), M.trim, balList.length);
  balList.forEach((b, i) => {
    dummy.position.set(b.x, b.y, b.z);
    dummy.rotation.set(0, 0, 0);
    dummy.scale.set(1, 1, 1);
    dummy.updateMatrix();
    balMesh.setMatrixAt(i, dummy.matrix);
  });
  world.add(balMesh);

  const postMesh = new THREE.InstancedMesh(
    new THREE.BoxGeometry(0.17, 1.08, 0.17),
    new THREE.MeshStandardMaterial({ color: 0x9e3a2a, roughness: 0.8 }),
    postList.length
  );
  postList.forEach((b, i) => {
    dummy.position.set(b.x, b.y, b.z);
    dummy.rotation.set(0, 0, 0);
    dummy.scale.set(1, 1, 1);
    dummy.updateMatrix();
    postMesh.setMatrixAt(i, dummy.matrix);
  });
  world.add(postMesh);

  const lightMesh = new THREE.InstancedMesh(
    new THREE.SphereGeometry(0.14, 10, 8),
    new THREE.MeshBasicMaterial({ color: 0x554a38 }),
    lightList.length
  );
  lightList.forEach((l, i) => {
    dummy.position.set(l.x, l.y, l.z);
    dummy.rotation.set(0, 0, 0);
    dummy.scale.set(1, 1, 1);
    dummy.updateMatrix();
    lightMesh.setMatrixAt(i, dummy.matrix);
  });
  world.add(lightMesh);

  const flowerMesh = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 8, 6), new THREE.MeshStandardMaterial({ roughness: 0.9 }), flowerList.length);
  flowerList.forEach((f, i) => {
    dummy.position.set(f.x, f.y, f.z);
    dummy.rotation.set(0, 0, 0);
    dummy.scale.set(f.s, f.s * 0.75, f.s);
    dummy.updateMatrix();
    flowerMesh.setMatrixAt(i, dummy.matrix);
    flowerMesh.setColorAt(i, tmpColor.setHex(f.c));
  });
  world.add(flowerMesh);

  const shrubMesh = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 10, 8), M.shrub, shrubList.length);
  shrubList.forEach((s, i) => {
    dummy.position.set(s.x, s.y, s.z);
    dummy.rotation.set(0, rnd() * 3, 0);
    dummy.scale.set(s.s, s.s * 0.78, s.s);
    dummy.updateMatrix();
    shrubMesh.setMatrixAt(i, dummy.matrix);
  });
  shrubMesh.castShadow = true;
  world.add(shrubMesh);

  const trunkMesh = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.14, 0.22, 2.4, 6), M.trunk, pineList.length);
  const coneMesh = new THREE.InstancedMesh(new THREE.ConeGeometry(1.5, 4.6, 8), M.pine, pineList.length);
  const cone2Mesh = new THREE.InstancedMesh(new THREE.ConeGeometry(1.05, 3.4, 8), M.pine2, pineList.length);
  pineList.forEach((p, i) => {
    dummy.rotation.set(0, rnd() * 3, 0);
    dummy.position.set(p.x, p.y + 1.2 * p.s, p.z);
    dummy.scale.set(p.s, p.s, p.s);
    dummy.updateMatrix();
    trunkMesh.setMatrixAt(i, dummy.matrix);
    dummy.position.set(p.x, p.y + 4.1 * p.s, p.z);
    dummy.updateMatrix();
    coneMesh.setMatrixAt(i, dummy.matrix);
    dummy.position.set(p.x, p.y + 6.1 * p.s, p.z);
    dummy.updateMatrix();
    cone2Mesh.setMatrixAt(i, dummy.matrix);
  });
  coneMesh.castShadow = true;
  cone2Mesh.castShadow = true;
  world.add(trunkMesh);
  world.add(coneMesh);
  world.add(cone2Mesh);

  return {
    world,
    roofs,
    liftCab,
    liftCap,
    gableGlass,
    cabGlass,
    winMesh,
    winList,
    lightMesh,
    pineList,
    shrubList,
  };
}
