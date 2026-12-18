// @ts-check

/**
 * Sky dome, clouds, stars, and day/dusk/night lighting interpolation.
 * @param {any} THREE
 * @param {any} scene
 * @param {any} renderer
 * @param {any} model
 * @param {{ rnd: () => number, range: (min: number, max: number) => number }} prng
 */
export function createLightingSystem(THREE, scene, renderer, model, prng) {
  const { rnd, range: rr } = prng;
  const lerp = (a, b, t) => a + (b - a) * t;
  const smooth = (a, b, v) => {
    const t = Math.max(0, Math.min(1, (v - a) / (b - a)));
    return t * t * (3 - 2 * t);
  };

  const skyUni = {
    top: { value: new THREE.Color(0x74aedd) },
    hor: { value: new THREE.Color(0xe2f0f2) },
  };
  const sky = new THREE.Mesh(
    new THREE.SphereGeometry(420, 24, 14),
    new THREE.ShaderMaterial({
      side: THREE.BackSide,
      depthWrite: false,
      uniforms: skyUni,
      vertexShader: 'varying vec3 vP;void main(){vP=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader:
        'uniform vec3 top;uniform vec3 hor;varying vec3 vP;' +
        'void main(){float h=clamp(normalize(vP).y*1.6+.12,0.,1.);gl_FragColor=vec4(mix(hor,top,pow(h,.75)),1.);}',
    })
  );
  scene.add(sky);

  const cloudGroup = new THREE.Group();
  scene.add(cloudGroup);
  const cloudMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    roughness: 1,
    transparent: true,
    opacity: 0.92,
    emissive: 0xffffff,
    emissiveIntensity: 0.5,
    fog: false,
  });

  for (let i = 0; i < 9; i++) {
    const cl = new THREE.Group();
    const puffs = 3 + Math.floor(rnd() * 3);
    for (let j = 0; j < puffs; j++) {
      const s = new THREE.Mesh(new THREE.SphereGeometry(rr(4, 8), 12, 9), cloudMat);
      s.position.set(j * rr(4, 6) - puffs * 2.4, rr(-1, 1.4), rr(-2, 2));
      s.scale.y = 0.45;
      cl.add(s);
    }
    cl.position.set(rr(-170, 170), rr(88, 118), rr(-200, -120));
    cl.scale.setScalar(0.75);
    cloudGroup.add(cl);
  }

  const starGeo = new THREE.BufferGeometry();
  const starPos = [];
  for (let i = 0; i < 700; i++) {
    const th = rr(0, Math.PI * 2);
    const ph = rr(0.12, 1.25);
    const rad = 390;
    starPos.push(Math.cos(th) * Math.sin(ph) * rad, Math.cos(ph) * rad, Math.sin(th) * Math.sin(ph) * rad - 60);
  }
  starGeo.setAttribute('position', new THREE.Float32BufferAttribute(starPos, 3));
  const starMat = new THREE.PointsMaterial({ color: 0xdfe9ff, size: 1.6, sizeAttenuation: false, transparent: true, opacity: 0, depthWrite: false });
  scene.add(new THREE.Points(starGeo, starMat));

  const hemi = new THREE.HemisphereLight(0xcfe6f5, 0x5a6e4a, 0.95);
  scene.add(hemi);

  const sun = new THREE.DirectionalLight(0xfff2dd, 2.6);
  sun.position.set(55, 80, 45);
  sun.castShadow = true;
  sun.shadow.mapSize.set(1024, 1024);
  sun.shadow.camera.left = -62;
  sun.shadow.camera.right = 62;
  sun.shadow.camera.top = 62;
  sun.shadow.camera.bottom = -42;
  sun.shadow.camera.near = 10;
  sun.shadow.camera.far = 260;
  sun.shadow.bias = -0.0006;
  scene.add(sun);
  scene.add(sun.target);

  const warm1 = new THREE.PointLight(0xffb45e, 0, 90, 1.6);
  warm1.position.set(-8, 14, 16);
  scene.add(warm1);
  const warm2 = new THREE.PointLight(0xffb45e, 0, 90, 1.6);
  warm2.position.set(20, 14, 14);
  scene.add(warm2);

  const PAL = [
    {
      skyTop: 0x3f8fd2, skyHor: 0xdff2f7, fog: 0xc4d9e4, sun: 0xfff2dd, sunI: 2.6,
      sunPos: [55, 80, 45], hemiSky: 0xcfe6f5, hemiGnd: 0x5a6e4a, hemiI: 0.95,
      win: 0x33454e, winLit: 0x9fc3cf, lamp: 0x6b5f49, warm: 0, cloud: 0.92, star: 0, expo: 1.05,
    },
    {
      skyTop: 0x3d4a72, skyHor: 0xf2a56b, fog: 0xc99a78, sun: 0xff9a52, sunI: 1.7,
      sunPos: [-70, 20, 38], hemiSky: 0x8a7fa8, hemiGnd: 0x4a4238, hemiI: 0.55,
      win: 0x4a3d33, winLit: 0xffb45e, lamp: 0xffc37a, warm: 110, cloud: 0.5, star: 0.25, expo: 1.0,
    },
    {
      skyTop: 0x060f22, skyHor: 0x16283e, fog: 0x0d1a26, sun: 0x9db8e8, sunI: 0.5,
      sunPos: [-40, 70, -30], hemiSky: 0x2a3d5c, hemiGnd: 0x141c16, hemiI: 0.36,
      win: 0x1c242c, winLit: 0xffc37a, lamp: 0xffd9a0, warm: 190, cloud: 0.06, star: 1, expo: 1.02,
    },
  ];
  PAL.forEach((p) => {
    ['skyTop', 'skyHor', 'fog', 'sun', 'hemiSky', 'hemiGnd', 'win', 'winLit', 'lamp'].forEach((k) => {
      p[k] = new THREE.Color(p[k]);
    });
  });

  let lastWinM = -1;
  const tmpColor = new THREE.Color();

  function applyMode(m) {
    const i = m < 1 ? 0 : 1;
    const t = m - i;
    const a = PAL[i];
    const b = PAL[i + 1];

    skyUni.top.value.copy(a.skyTop).lerp(b.skyTop, t);
    skyUni.hor.value.copy(a.skyHor).lerp(b.skyHor, t);
    scene.fog.color.copy(a.fog).lerp(b.fog, t);
    sun.color.copy(a.sun).lerp(b.sun, t);
    sun.intensity = lerp(a.sunI, b.sunI, t);
    sun.position.set(lerp(a.sunPos[0], b.sunPos[0], t), lerp(a.sunPos[1], b.sunPos[1], t), lerp(a.sunPos[2], b.sunPos[2], t));
    hemi.color.copy(a.hemiSky).lerp(b.hemiSky, t);
    hemi.groundColor.copy(a.hemiGnd).lerp(b.hemiGnd, t);
    hemi.intensity = lerp(a.hemiI, b.hemiI, t);
    warm1.intensity = warm2.intensity = lerp(a.warm, b.warm, t);
    cloudMat.opacity = lerp(a.cloud, b.cloud, t);
    cloudMat.emissiveIntensity = cloudMat.opacity * 0.45;
    cloudGroup.visible = cloudMat.opacity > 0.03;
    starMat.opacity = lerp(a.star, b.star, t) * 0.9;
    renderer.toneMappingExposure = lerp(a.expo, b.expo, t);
    model.lightMesh.material.color.copy(a.lamp).lerp(b.lamp, t);

    const glow = smooth(0.55, 1.35, m);
    if (model.gableGlass) model.gableGlass.material.emissiveIntensity = glow * 1.15;
    if (model.cabGlass) model.cabGlass.material.emissiveIntensity = 0.25 + glow * 1.2;

    if (Math.abs(m - lastWinM) > 0.012) {
      lastWinM = m;
      const dark = new THREE.Color().copy(a.win).lerp(b.win, t);
      const lit = new THREE.Color().copy(a.winLit).lerp(b.winLit, t);
      model.winList.forEach((w, k) => {
        if (w.lit) tmpColor.copy(dark).lerp(lit, glow).multiplyScalar(lerp(1, w.warm, glow));
        else tmpColor.copy(dark);
        model.winMesh.setColorAt(k, tmpColor);
      });
      if (model.winMesh.instanceColor) model.winMesh.instanceColor.needsUpdate = true;
    }
  }

  return { skyUni, sun, hemi, cloudGroup, cloudMat, starMat, applyMode };
}
