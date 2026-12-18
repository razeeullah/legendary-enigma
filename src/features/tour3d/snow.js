// @ts-check

/**
 * Shader-based snowfall particle system, roof/pine/shrub snow accumulation,
 * and whiteout atmosphere blending.
 * @param {any} THREE
 * @param {any} scene
 * @param {any} model
 * @param {Record<string, any>} M
 * @param {{ rnd: () => number, range: (min: number, max: number) => number }} prng
 */
export function createSnowSystem(THREE, scene, model, M, prng) {
  const { rnd, range: rr } = prng;
  const lerp = (a, b, t) => a + (b - a) * t;
  const SNOW_H = 58;
  const snowCount = window.innerWidth < 760 ? 4200 : 9500;

  const snowPos = new Float32Array(snowCount * 3);
  const snowSeed = new Float32Array(snowCount);
  const snowSize = new Float32Array(snowCount);
  const snowAlpha = new Float32Array(snowCount);
  const snowStreak = new Float32Array(snowCount);

  for (let i = 0; i < snowCount; i++) {
    snowPos[i * 3] = rr(-78, 78);
    snowPos[i * 3 + 1] = rr(0, SNOW_H);
    snowPos[i * 3 + 2] = rr(-48, 58);
    snowSeed[i] = rnd();
    const st = rnd();
    let sz;
    let al;
    if (st < 0.7) {
      sz = rr(0.32, 0.78);
      al = rr(0.5, 1.0);
    } else if (st < 0.9) {
      sz = rr(0.78, 1.5);
      al = rr(0.42, 0.85);
    } else if (st < 0.965) {
      sz = rr(1.5, 2.6);
      al = rr(0.24, 0.5);
    } else {
      sz = rr(2.8, 5.6);
      al = rr(0.05, 0.13);
    }
    if (sz > 0.7 && sz < 2.2 && rnd() < 0.16) {
      snowStreak[i] = 1;
      sz *= 2.6;
      al *= 0.55;
    }
    snowSize[i] = sz;
    snowAlpha[i] = al;
  }

  const snowGeo = new THREE.BufferGeometry();
  snowGeo.setAttribute('position', new THREE.BufferAttribute(snowPos, 3));
  snowGeo.setAttribute('aSeed', new THREE.BufferAttribute(snowSeed, 1));
  snowGeo.setAttribute('aSize', new THREE.BufferAttribute(snowSize, 1));
  snowGeo.setAttribute('aAlpha', new THREE.BufferAttribute(snowAlpha, 1));
  snowGeo.setAttribute('aStreak', new THREE.BufferAttribute(snowStreak, 1));

  const snowUni = {
    uTime: { value: 0 },
    uFrac: { value: 0.7 },
    uAlpha: { value: 0.85 },
    uHeight: { value: SNOW_H },
    uPx: { value: 1 },
  };

  const snowMat = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    uniforms: snowUni,
    vertexShader:
      'attribute float aSeed;attribute float aSize;attribute float aAlpha;attribute float aStreak;' +
      'uniform float uTime;uniform float uFrac;uniform float uHeight;uniform float uPx;' +
      'varying float vA;varying float vSeed;varying float vSoft;varying float vRot;varying float vStreak;' +
      'float h1(float n){return fract(sin(n*127.1)*43758.5453);}' +
      'void main(){' +
      '  vec3 p=position;' +
      '  float r1=h1(aSeed*13.7),r2=h1(aSeed*29.3),r3=h1(aSeed*47.9);' +
      '  float speed=.95+aSize*.55+r1*.85;' +
      '  p.y=mod(p.y-uTime*speed,uHeight);' +
      '  p.y+=sin(uTime*(.8+r2*1.3)+aSeed*61.0)*.32;' +
      '  float gust=sin(uTime*.21)*1.9+sin(uTime*.067+1.7)*2.7+sin(uTime*.53+.6)*.8;' +
      '  p.x=mod(p.x+uTime*(1.1+aSize*.55+r1*.8)+gust*(.35+aSize*.30)+78.0,156.0)-78.0;' +
      '  p.x+=sin(uTime*(.35+r2*.8)+aSeed*43.0)*(0.7+r3*1.5)+sin(uTime*(1.1+r1*1.6)+aSeed*97.0)*.38;' +
      '  p.z+=cos(uTime*(.3+r3*.7)+aSeed*29.0)*(0.5+r1*1.1)+cos(uTime*(.9+r2*1.4)+aSeed*71.0)*.3;' +
      '  vec4 mv=modelViewMatrix*vec4(p,1.0);' +
      '  float dist=max(1.0,-mv.z);' +
      '  float ps=clamp(aSize*uPx*235.0/dist,1.0,38.0*uPx);' +
      '  gl_PointSize=ps;' +
      '  vSoft=clamp((ps-3.5)/17.0,0.0,1.0);' +
      '  vSoft=max(vSoft,1.0-smoothstep(3.0,17.0,dist));' +
      '  vStreak=aStreak;' +
      '  vRot=aStreak>.5?0.62+r3*.14:aSeed*6.283+uTime*(r2-.5)*.7;' +
      '  vSeed=aSeed;' +
      '  vA=(aSeed<uFrac)?aAlpha:0.0;' +
      '  vA*=mix(.30,1.0,smoothstep(2.5,15.0,dist));' +
      '  vA*=.85+.15*sin(uTime*(.6+r3*1.5)+aSeed*83.0);' +
      '  gl_Position=projectionMatrix*mv;' +
      '}',
    fragmentShader:
      'uniform float uAlpha;' +
      'varying float vA;varying float vSeed;varying float vSoft;varying float vRot;varying float vStreak;' +
      'void main(){' +
      '  vec2 q=gl_PointCoord-vec2(.5);' +
      '  float cs=cos(vRot),sn=sin(vRot);' +
      '  q=mat2(cs,-sn,sn,cs)*q;' +
      '  if(vStreak>.5){' +
      '    q.y*=4.5;float rs=length(q)*2.0;float as=exp(-rs*rs*2.2)*vA*uAlpha;' +
      '    if(as<.004)discard;gl_FragColor=vec4(vec3(.95,.97,1.0),as);return;' +
      '  }' +
      '  q.x*=0.82+0.36*fract(vSeed*7.31);' +
      '  float r=length(q)*2.0;float ang=atan(q.y,q.x);' +
      '  float edge=0.80+0.20*sin(ang*3.0+vSeed*41.0)+0.11*sin(ang*7.0-vSeed*67.0)+0.06*sin(ang*13.0+vSeed*113.0);' +
      '  float body=1.0-smoothstep(0.0,edge,r);body=pow(body,mix(2.6,1.35,vSoft));' +
      '  float halo=exp(-r*r*mix(7.0,2.6,vSoft))*.42;' +
      '  float grain=.78+.22*sin(ang*5.0+vSeed*59.0+r*16.0)*sin(r*23.0-vSeed*37.0);' +
      '  float a=(body*.82+halo)*grain*vA*uAlpha;' +
      '  if(a<.004)discard;' +
      '  vec3 col=mix(vec3(.93,.96,1.0),vec3(1.0,.99,.97),fract(vSeed*3.7));' +
      '  gl_FragColor=vec4(col,a);' +
      '}',
  });

  const snow = new THREE.Points(snowGeo, snowMat);
  snow.frustumCulled = false;
  snow.renderOrder = 5;
  scene.add(snow);

  const snowCapMat = new THREE.MeshStandardMaterial({ color: 0xf2f6f9, roughness: 0.96, transparent: true, opacity: 0 });
  const capMeshes = [];
  model.roofs.forEach((m) => {
    if (m.isGroup) {
      m.children.slice().forEach((ch) => {
        if (!ch.isMesh) return;
        const c = new THREE.Mesh(ch.geometry, snowCapMat);
        c.position.copy(ch.position);
        c.position.y += 0.15;
        c.rotation.copy(ch.rotation);
        c.scale.set(1.015, 1, 1.015);
        c.receiveShadow = true;
        m.add(c);
        capMeshes.push(c);
      });
    } else {
      const cap = new THREE.Mesh(m.geometry, snowCapMat);
      cap.position.y = 0.15;
      cap.scale.set(1.015, 1, 1.015);
      cap.receiveShadow = true;
      m.add(cap);
      capMeshes.push(cap);
    }
  });

  const pineSnowMat = new THREE.MeshStandardMaterial({ color: 0xe9f0f4, roughness: 0.96, transparent: true, opacity: 0 });
  const capDummy = new THREE.Object3D();
  function addPineSnow(geo, cy, lift, xz) {
    const im = new THREE.InstancedMesh(geo, pineSnowMat, model.pineList.length);
    model.pineList.forEach((p, i) => {
      capDummy.rotation.set(0, 0, 0);
      capDummy.position.set(p.x, p.y + (cy + lift) * p.s, p.z);
      capDummy.scale.set(p.s * xz, p.s, p.s * xz);
      capDummy.updateMatrix();
      im.setMatrixAt(i, capDummy.matrix);
    });
    im.receiveShadow = true;
    model.world.add(im);
    capMeshes.push(im);
  }
  addPineSnow(new THREE.ConeGeometry(1.5, 4.6, 8), 4.1, 0.72, 0.76);
  addPineSnow(new THREE.ConeGeometry(1.05, 3.4, 8), 6.1, 0.58, 0.74);

  const shrubSnow = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 10, 8), snowCapMat, model.shrubList.length);
  model.shrubList.forEach((sh2, i) => {
    capDummy.rotation.set(0, 0, 0);
    capDummy.position.set(sh2.x, sh2.y + sh2.s * 0.38, sh2.z);
    capDummy.scale.set(sh2.s * 0.92, sh2.s * 0.5, sh2.s * 0.92);
    capDummy.updateMatrix();
    shrubSnow.setMatrixAt(i, capDummy.matrix);
  });
  model.world.add(shrubSnow);
  capMeshes.push(shrubSnow);

  const dustMats = [M.roof, M.roofPlain, M.checkerRoof, M.grass, M.hill, M.pine, M.pine2, M.shrub, M.path];
  const dustAmt = [0.3, 0.3, 0.3, 0.34, 0.18, 0.1, 0.1, 0.24, 0.3];
  const dustCol = new THREE.Color(0xdfe9f0);

  const snowFogC = [new THREE.Color(0xc7d2da), new THREE.Color(0xb3a49c), new THREE.Color(0x3d4c5a)];
  const snowSkyTop = [new THREE.Color(0xaebbc4), new THREE.Color(0x6a6878), new THREE.Color(0x1d2836)];
  const snowSkyHor = [new THREE.Color(0xd9e1e6), new THREE.Color(0xc4b2a4), new THREE.Color(0x3a4a59)];
  const tmp1 = new THREE.Color();
  const tmp2 = new THREE.Color();

  function modeLerp(arr, m, out) {
    const i = m < 1 ? 0 : 1;
    return out.copy(arr[i]).lerp(arr[i + 1], m - i);
  }

  function updateSnow(dt, snowT, modeM, lighting) {
    snow.visible = snowT > 0.004;
    if (snow.visible) {
      snowUni.uTime.value += dt;
      const sFrac = modeM < 1 ? lerp(0.9, 0.97, modeM) : lerp(0.97, 1, modeM - 1);
      const sAlpha = modeM < 1 ? lerp(0.92, 1, modeM) : lerp(1, 1.02, modeM - 1);
      snowUni.uFrac.value = sFrac;
      snowUni.uAlpha.value = sAlpha * snowT;
    }

    const fogNear = modeM < 1 ? lerp(56, 40, modeM) : lerp(40, 34, modeM - 1);
    const fogFar = modeM < 1 ? lerp(198, 150, modeM) : lerp(150, 130, modeM - 1);
    scene.fog.near = lerp(150, fogNear, snowT);
    scene.fog.far = lerp(360, fogFar, snowT);
    scene.fog.color.lerp(modeLerp(snowFogC, modeM, tmp1), snowT * 0.92);
    lighting.skyUni.top.value.lerp(modeLerp(snowSkyTop, modeM, tmp1), snowT * 0.9);
    lighting.skyUni.hor.value.lerp(modeLerp(snowSkyHor, modeM, tmp2), snowT * 0.9);
    lighting.sun.intensity *= 1 - 0.5 * snowT * (1 - modeM * 0.32);
    lighting.hemi.intensity *= 1 + 0.18 * snowT;
    lighting.cloudMat.opacity *= 1 - 0.88 * snowT;
    lighting.cloudGroup.visible = lighting.cloudMat.opacity > 0.03;
    lighting.starMat.opacity *= 1 - snowT;

    snowCapMat.opacity = snowT * 0.97;
    pineSnowMat.opacity = snowT * 0.5;
    const capsOn = snowT > 0.02;
    for (let ci = 0; ci < capMeshes.length; ci++) capMeshes[ci].visible = capsOn;

    const dust = snowT * lerp(1, 0.45, modeM / 2);
    for (let di = 0; di < dustMats.length; di++) {
      dustMats[di].emissive.copy(dustCol);
      dustMats[di].emissiveIntensity = dust * dustAmt[di];
    }
  }

  return { snowUni, updateSnow };
}
