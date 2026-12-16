import * as THREE from "three";

/**
 * Procedural 3D Sea Nettle Jellyfish Factory (Three.js r170, Zero External Assets)
 * ---------------------------------------------------------------------------------
 * Anatomically modeled after real Pacific Sea Nettle photography with dual-tone
 * bioluminescent glass & fiber-optic tentacle glow shaders:
 *   1. Compact, plump double-walled blown-glass bell dome (electric cyan/orchid
 *      exumbrella + warm luminous inner sub-umbrella cavity)
 *   2. Slender translucent fluted central stalk (manubrium) inside the bell cavity
 *   3. 4 lush 3D hyperbolic coral-ruffled oral arms (112x16 sculpted lacy folds
 *      with real normal-shaded volume & chromatic core-to-edge bioluminescence)
 *   4. 28 hair-fine arching, sweeping S-curved marginal tentacles — including
 *      5 dual-layer hero fiber-optic glow filaments (blazing core + soft bloom sheath)
 *      and 23 gossamer background wisps with traveling bioluminescent pulses
 *   5. Asymmetric biological medusa jet-propulsion cycle with delayed trail inertia
 */

export const JELLYFISH_PRESETS = {
  "biolum-cyan-pink": {
    bellDeep: 0x052468,
    bellMid: 0x0c8cf5,
    bellBright: 0x56e4ff,
    bellRim: 0xe2fbff,
    bellInnerGlow: 0xff7ae0,
    stalkColor: 0xffa8ec,
    stalkRim: 0x8ef2ff,
    armDeep: 0x123299,
    armMid: 0x7b72ff,
    armEdge: 0x48f5ff,
    armWarm: 0xff7ad9,
    tentacleRoot: 0x9ec8ff,
    tentacleTip: 0x3b6ef5,
    tentacleAlt: 0xd858c8,
    heroCyanCore: 0xc8ffff,
    heroCyanGlow: 0x1cf5ff,
    heroPinkCore: 0xffd0f2,
    heroPinkGlow: 0xff28a2,
  },
  "ttc-purple": {
    bellDeep: 0x2c0e52,
    bellMid: 0x7c3e96,
    bellBright: 0xc878ff,
    bellRim: 0xf4d6ff,
    bellInnerGlow: 0xffcf70,
    stalkColor: 0xffe09c,
    stalkRim: 0xf4d6ff,
    armDeep: 0x5c2186,
    armMid: 0xb972ff,
    armEdge: 0xf8e2ff,
    armWarm: 0xffcf70,
    tentacleRoot: 0xf0ccff,
    tentacleTip: 0x9b5de5,
    tentacleAlt: 0xd494ff,
    heroCyanCore: 0xf8e6ff,
    heroCyanGlow: 0xc878ff,
    heroPinkCore: 0xfff0c8,
    heroPinkGlow: 0xfab515,
  },
  "noomo-magenta": {
    bellDeep: 0x3b085e,
    bellMid: 0xa620b8,
    bellBright: 0xe66ef7,
    bellRim: 0xffc4fa,
    bellInnerGlow: 0xff85e0,
    stalkColor: 0xff94e2,
    stalkRim: 0xffd0fc,
    armDeep: 0x6f1288,
    armMid: 0xd64ce8,
    armEdge: 0xffd2fc,
    armWarm: 0xff7ae0,
    tentacleRoot: 0xffbdf8,
    tentacleTip: 0xa832d4,
    tentacleAlt: 0xf270e6,
    heroCyanCore: 0xffe2ff,
    heroCyanGlow: 0xe66ef7,
    heroPinkCore: 0xffd4f6,
    heroPinkGlow: 0xff42c8,
  },
  "ttc-blue": {
    bellDeep: 0x061f52,
    bellMid: 0x1a6be0,
    bellBright: 0x7cc8ff,
    bellRim: 0xe4f5ff,
    bellInnerGlow: 0x9be2ff,
    stalkColor: 0xd8f0ff,
    stalkRim: 0xe4f5ff,
    armDeep: 0x16449e,
    armMid: 0x6cb8ff,
    armEdge: 0xebf7ff,
    armWarm: 0xbbe6ff,
    tentacleRoot: 0xdcf2ff,
    tentacleTip: 0x4b96f5,
    tentacleAlt: 0x70d4ff,
    heroCyanCore: 0xe8fbff,
    heroCyanGlow: 0x38d8ff,
    heroPinkCore: 0xd8f0ff,
    heroPinkGlow: 0x1a8cff,
  },
  "ttc-prism": {
    bellDeep: 0x1b1558,
    bellMid: 0x7c3e96,
    bellBright: 0x9b72ff,
    bellRim: 0xb8e4ff,
    bellInnerGlow: 0xffcb5c,
    stalkColor: 0xfab515,
    stalkRim: 0xb8e4ff,
    armDeep: 0x45228a,
    armMid: 0xa464f2,
    armEdge: 0x78dcff,
    armWarm: 0xffcb5c,
    tentacleRoot: 0xd2c4ff,
    tentacleTip: 0x5cb8ff,
    tentacleAlt: 0xc278ff,
    heroCyanCore: 0xdcf6ff,
    heroCyanGlow: 0x38d4ff,
    heroPinkCore: 0xffe2fa,
    heroPinkGlow: 0xe856c8,
  },
};

function seededRand(seed) {
  const x = Math.sin(seed * 127.1 + 311.7) * 43758.5453123;
  return x - Math.floor(x);
}

/* --------------------------------------------------------------------------
   1. Compact, Plump Sea Nettle Bell Profile (Smooth Inward-Tucked Blown-Glass Lip)
   -------------------------------------------------------------------------- */
function createBellDomeGeometry(radiusScale = 1.0, heightScale = 1.0, innerCavity = false) {
  const profile = [];
  const steps = 46;

  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    let r;
    let y;

    if (t < 0.72) {
      const a = (t / 0.72) * (Math.PI * 0.5);
      const plump = 1.0 + Math.sin(a * 2.0) * 0.04;
      r = Math.pow(Math.sin(a), 0.92) * 0.76 * plump;
      y = Math.cos(a) * 0.56 + 0.06;
    } else if (t < 0.92) {
      const u = (t - 0.72) / 0.20;
      const a = u * (Math.PI * 0.48);
      r = 0.76 - (1.0 - Math.cos(a)) * 0.11;
      y = 0.06 - Math.sin(a) * 0.16;
    } else {
      const u = (t - 0.92) / 0.08;
      r = 0.65 - u * 0.055;
      y = -0.10 + u * 0.032;
    }

    if (innerCavity) {
      r *= 0.89;
      y = y * 0.88 - 0.01;
    }

    profile.push(new THREE.Vector2(Math.max(0.003, r * radiusScale), y * heightScale));
  }

  const geo = new THREE.LatheGeometry(profile, 88);
  geo.computeVertexNormals();
  return geo;
}

/* --------------------------------------------------------------------------
   2. Slender Translucent Fluted Central Stalk (Manubrium)
   -------------------------------------------------------------------------- */
function createManubriumGeometry() {
  const segY = 28;
  const segR = 32;
  const height = 0.62;
  const geo = new THREE.CylinderGeometry(0.115, 0.155, height, segR, segY, true);
  geo.translate(0, 0.03, 0);

  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const z = pos.getZ(i);
    const angle = Math.atan2(z, x);
    const r = Math.hypot(x, z);
    const v = Math.min(1, Math.max(0, (0.34 - y) / height));

    const waist = 0.76 + 0.34 * Math.pow(v, 1.4) + 0.18 * Math.pow(1 - v, 2.0);
    const flute = 1.0 + Math.cos(angle * 4.0 + v * 1.4) * (0.14 + 0.18 * v);
    const nr = r * waist * flute;
    pos.setX(i, Math.cos(angle) * nr);
    pos.setZ(i, Math.sin(angle) * nr);
  }
  geo.computeVertexNormals();
  return geo;
}

/* --------------------------------------------------------------------------
   3. Lush 3D Hyperbolic Coral-Ruffled Oral Arm Geometry (112x16 Sculpted Lace)
   -------------------------------------------------------------------------- */
function createHyperbolicOralArmGeometry(cfg) {
  const {
    length = 2.05,
    baseWidth = 0.34,
    spreadAngle = 0,
    spreadOut = 0.22,
    curlDir = 1,
    seed = 1,
  } = cfg;

  const segU = 16;
  const segV = 112;

  const vertCount = (segU + 1) * (segV + 1);
  const positions = new Float32Array(vertCount * 3);
  const uvs = new Float32Array(vertCount * 2);
  const indices = [];

  const dirX = Math.cos(spreadAngle);
  const dirZ = Math.sin(spreadAngle);
  const p1 = seededRand(seed + 1.1) * Math.PI * 2;
  const p2 = seededRand(seed + 2.7) * Math.PI * 2;
  const p3 = seededRand(seed + 4.3) * Math.PI * 2;

  let ptr = 0;
  let uvPtr = 0;

  for (let iv = 0; iv <= segV; iv++) {
    const v = iv / segV;

    const upperCluster = Math.sin(Math.min(1, v / 0.52) * Math.PI) * 0.45;
    const widthEnv = (0.58 + upperCluster) * Math.pow(1.0 - v * 0.78, 0.85) * Math.min(1, v * 9.0 + 0.25);
    const halfW = baseWidth * 0.5 * widthEnv;

    const peel = Math.pow(v, 1.65) * spreadOut;
    const corkscrewR = (0.04 + 0.14 * Math.pow(v, 1.35)) * curlDir;
    const spineX =
      dirX * peel +
      Math.sin(v * 6.8 + p1) * corkscrewR +
      Math.cos(v * 13.2 + p2) * 0.032 * v;
    const spineZ =
      dirZ * peel +
      Math.cos(v * 6.2 + p1) * corkscrewR +
      Math.sin(v * 11.8 + p3) * 0.032 * v;
    const spineY = -v * length;

    const twist = spreadAngle + v * (3.6 * curlDir) + Math.sin(v * 7.0 + p2) * 0.65;
    const tx = Math.cos(twist);
    const tz = Math.sin(twist);
    const nx = -tz;
    const nz = tx;

    for (let iu = 0; iu <= segU; iu++) {
      const u = iu / segU;
      const s = u * 2.0 - 1.0;
      const edge = Math.abs(s);
      const edgePow = Math.pow(edge, 1.55);

      const frillDensity = 28.0 + 18.0 * (1.0 - v * 0.35);
      const foldPrimary = Math.sin(v * frillDensity + p1 + s * 2.1);
      const foldSecondary = Math.cos(v * (frillDensity * 1.92) + p2 - s * 3.4);
      const foldMicro = Math.sin(v * (frillDensity * 3.1) + p3 + s * 1.5);

      const ruffleNormal = (foldPrimary * 0.072 + foldSecondary * 0.036 + foldMicro * 0.016) * edgePow * (0.45 + 0.85 * widthEnv);
      const ruffleY = (Math.cos(v * frillDensity + p1 + s * 1.8) * 0.044 + foldSecondary * 0.020) * edgePow * (0.5 + 0.6 * widthEnv);
      const cupFold = -edge * edge * 0.038 * widthEnv;

      const localX = s * halfW * (1.0 + 0.14 * foldSecondary * edgePow);

      positions[ptr++] = spineX + tx * localX + nx * (ruffleNormal + cupFold);
      positions[ptr++] = spineY + ruffleY;
      positions[ptr++] = spineZ + tz * localX + nz * (ruffleNormal + cupFold);

      uvs[uvPtr++] = u;
      uvs[uvPtr++] = 1.0 - v;
    }
  }

  for (let iv = 0; iv < segV; iv++) {
    for (let iu = 0; iu < segU; iu++) {
      const a = iv * (segU + 1) + iu;
      const b = a + 1;
      const c = a + (segU + 1);
      const d = c + 1;
      indices.push(a, c, b, b, c, d);
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
  geo.setAttribute("uv", new THREE.BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

/* --------------------------------------------------------------------------
   4. Hair-Fine Arching & Sweeping Curved Marginal Tentacle (Cross-Ribbon 3D)
   Supports both gossamer background threads and wider soft-halo hero glow sheaths
   along the exact same organic 3D spine curve!
   -------------------------------------------------------------------------- */
function createCurvedTentacleGeometry(cfg) {
  const {
    angle = 0,
    length = 2.9,
    baseWidth = 0.013,
    archOut = 0.22,
    sweepX = -0.25,
    sweepZ = 0.10,
    curlAmp = 0.20,
    seed = 1,
    taperPower = 1.15,
  } = cfg;

  const segs = 64;
  const dirX = Math.cos(angle);
  const dirZ = Math.sin(angle);
  const tanX = -dirZ;
  const tanZ = dirX;
  const p1 = seededRand(seed + 0.7) * Math.PI * 2;
  const p2 = seededRand(seed + 3.1) * Math.PI * 2;
  const p3 = seededRand(seed + 5.9) * Math.PI * 2;

  const vertPerRibbon = (segs + 1) * 2;
  const positions = new Float32Array(vertPerRibbon * 2 * 3);
  const uvs = new Float32Array(vertPerRibbon * 2 * 2);
  const indices = [];

  for (let strip = 0; strip < 2; strip++) {
    const vOffset = strip * vertPerRibbon;
    const wx = strip === 0 ? dirX : tanX;
    const wz = strip === 0 ? dirZ : tanZ;

    for (let i = 0; i <= segs; i++) {
      const v = i / segs;

      const arch = Math.sin(Math.min(1, v * 2.1) * Math.PI * 0.5) * archOut * (1.0 - v * 0.58);
      const bottomLoop = Math.pow(Math.max(0, v - 0.35) / 0.65, 1.85) * 0.36;
      const sway1 = Math.sin(v * 4.4 + p1) * curlAmp * Math.pow(v, 1.10);
      const sway2 = Math.cos(v * 3.3 + p2) * curlAmp * 0.88 * Math.pow(v, 1.22);
      const whip = Math.sin(v * 7.2 + p3) * curlAmp * 0.24 * Math.pow(v, 1.80);

      const cx =
        dirX * (arch - bottomLoop * 0.65) +
        tanX * (bottomLoop * 0.34 * Math.sin(p1)) +
        sweepX * Math.pow(v, 1.38) +
        sway1 +
        whip;
      const cy = -v * length;
      const cz =
        dirZ * (arch - bottomLoop * 0.65) +
        tanZ * (bottomLoop * 0.34 * Math.sin(p1)) +
        sweepZ * Math.pow(v, 1.38) +
        sway2;

      const halfW = baseWidth * 0.5 * (0.24 + 0.76 * Math.pow(1.0 - v, taperPower));

      const idx0 = (vOffset + i * 2) * 3;
      const idx1 = idx0 + 3;
      positions[idx0] = cx - wx * halfW;
      positions[idx0 + 1] = cy;
      positions[idx0 + 2] = cz - wz * halfW;

      positions[idx1] = cx + wx * halfW;
      positions[idx1 + 1] = cy;
      positions[idx1 + 2] = cz + wz * halfW;

      const uv0 = (vOffset + i * 2) * 2;
      uvs[uv0] = 0;
      uvs[uv0 + 1] = 1.0 - v;
      uvs[uv0 + 2] = 1;
      uvs[uv0 + 3] = 1.0 - v;
    }

    for (let i = 0; i < segs; i++) {
      const a = vOffset + i * 2;
      const b = a + 1;
      const c = a + 2;
      const d = c + 1;
      indices.push(a, c, b, b, c, d);
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
  geo.setAttribute("uv", new THREE.BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  return geo;
}

/* --------------------------------------------------------------------------
   Main Factory: createProceduralJellyfish(options)
   -------------------------------------------------------------------------- */
export function createProceduralJellyfish(options = {}) {
  const {
    preset = "biolum-cyan-pink",
    palette: customPalette = null,
    surfaceMode = "dark", // "dark" | "light"
    scale = 1.0,
    tentacleCount = 28,
    heroFilaments = true, // Dual-layer neon fiber-optic cyan & pink hero tentacles!
    sweepBias = -0.36, // Gentle diagonal trailing current direction
    pulseSpeed = 1.24,
    pulseAmp = 1.0,
    reducedMotion = false,
  } = options;

  const pal = {
    ...(JELLYFISH_PRESETS[preset] || JELLYFISH_PRESETS["biolum-cyan-pink"]),
    ...(customPalette || {}),
  };

  const isLightBg = surfaceMode === "light";
  const group = new THREE.Group();
  const swimPivot = new THREE.Group();
  group.add(swimPivot);

  const disposables = [];
  const sharedUniforms = {
    uTime: { value: 0 },
    uPulseSpeed: { value: pulseSpeed },
    uPulseAmp: { value: reducedMotion ? 0.0 : pulseAmp },
    uDrag: { value: new THREE.Vector2(0, 0) },
    uIsLightBg: { value: isLightBg ? 1.0 : 0.0 },
  };

  const PULSE_GLSL = /* glsl */ `
    float medusaStroke(float phase) {
      return sin(phase) - 0.32 * sin(2.0 * phase) + 0.09 * sin(3.0 * phase);
    }
  `;

  /* ---------------- Part 1A: Warm Luminous Inner Sub-Umbrella Cavity ---------------- */
  const innerBellGeo = createBellDomeGeometry(1.0, 1.0, true);
  disposables.push(innerBellGeo);

  const innerBellMat = new THREE.ShaderMaterial({
    uniforms: {
      ...sharedUniforms,
      uDeepCol: { value: new THREE.Color(pal.bellDeep) },
      uMidCol: { value: new THREE.Color(pal.bellMid) },
      uInnerGlow: { value: new THREE.Color(pal.bellInnerGlow || pal.stalkColor) },
    },
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
    blending: isLightBg ? THREE.NormalBlending : THREE.AdditiveBlending,
    vertexShader: /* glsl */ `
      uniform float uTime;
      uniform float uPulseSpeed;
      uniform float uPulseAmp;
      varying vec3 vNormalView;
      varying vec3 vViewDir;
      varying float vSkirt;
      varying float vRadialAngle;
      ${PULSE_GLSL}

      void main() {
        vec3 pos = position;
        vRadialAngle = atan(pos.z, pos.x);
        float skirt = smoothstep(0.55, -0.10, pos.y);
        vSkirt = skirt;

        float cycle = uTime * uPulseSpeed;
        float stroke = medusaStroke(cycle - skirt * 1.15);
        pos.xz *= (1.0 - stroke * 0.135 * pow(skirt, 1.2) * uPulseAmp);
        pos.y += stroke * 0.058 * (1.0 - skirt * 0.45) * uPulseAmp;

        vec4 mvPos = modelViewMatrix * vec4(pos, 1.0);
        vNormalView = normalize(normalMatrix * normal);
        vViewDir = normalize(-mvPos.xyz);
        gl_Position = projectionMatrix * mvPos;
      }
    `,
    fragmentShader: /* glsl */ `
      uniform vec3 uDeepCol;
      uniform vec3 uMidCol;
      uniform vec3 uInnerGlow;
      uniform float uTime;
      uniform float uPulseSpeed;
      varying vec3 vNormalView;
      varying vec3 vViewDir;
      varying float vSkirt;
      varying float vRadialAngle;

      void main() {
        float ndotv = abs(dot(normalize(vNormalView), normalize(vViewDir)));
        float fresnel = pow(1.0 - clamp(ndotv, 0.0, 1.0), 1.8);
        // Warm rose-pink subsurface cloud glowing richly from inside the translucent dome!
        float innerCloud = smoothstep(0.85, 0.12, vSkirt) * (0.45 + 0.55 * pow(ndotv, 0.9));
        float softClover = 0.85 + 0.15 * cos(vRadialAngle * 8.0 + uTime * 0.4);
        float breathe = 0.90 + 0.10 * sin(uTime * uPulseSpeed * 0.9);

        vec3 col = mix(uDeepCol, uMidCol, fresnel * 0.55);
        col = mix(col, uInnerGlow, clamp(innerCloud * softClover * 0.92, 0.0, 1.0));
        float alpha = (0.14 + innerCloud * 0.44 + fresnel * 0.22) * breathe * (1.0 - smoothstep(0.90, 1.0, vSkirt) * 0.5);
        gl_FragColor = vec4(col, clamp(alpha, 0.0, 0.72));
      }
    `,
  });
  disposables.push(innerBellMat);

  const innerBellMesh = new THREE.Mesh(innerBellGeo, innerBellMat);
  innerBellMesh.renderOrder = 3;
  swimPivot.add(innerBellMesh);

  /* ---------------- Part 1B: Outer Iridescent Cyan Blown-Glass Bell Dome ---------------- */
  const bellGeo = createBellDomeGeometry(1.0, 1.0, false);
  disposables.push(bellGeo);

  const bellMat = new THREE.ShaderMaterial({
    uniforms: {
      ...sharedUniforms,
      uDeepCol: { value: new THREE.Color(pal.bellDeep) },
      uMidCol: { value: new THREE.Color(pal.bellMid) },
      uBrightCol: { value: new THREE.Color(pal.bellBright) },
      uRimCol: { value: new THREE.Color(pal.bellRim) },
      uInnerGlow: { value: new THREE.Color(pal.bellInnerGlow || pal.stalkColor) },
    },
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
    blending: isLightBg ? THREE.NormalBlending : THREE.AdditiveBlending,
    vertexShader: /* glsl */ `
      uniform float uTime;
      uniform float uPulseSpeed;
      uniform float uPulseAmp;
      varying vec3 vNormalView;
      varying vec3 vViewDir;
      varying float vRadialAngle;
      varying float vSkirt;
      ${PULSE_GLSL}

      void main() {
        vec3 pos = position;
        float angle = atan(pos.z, pos.x);
        vRadialAngle = angle;

        float skirt = smoothstep(0.60, -0.10, pos.y);
        vSkirt = skirt;

        float cycle = uTime * uPulseSpeed;
        float stroke = medusaStroke(cycle - skirt * 1.15);
        float radialScale = 1.0 - stroke * 0.145 * pow(skirt, 1.25) * uPulseAmp;

        float finePleat = cos(angle * 32.0) * 0.014 * pow(skirt, 2.4);
        float softLobe  = cos(angle * 16.0) * 0.012 * pow(skirt, 1.8);
        pos.xz *= (radialScale + finePleat + softLobe);

        pos.y += stroke * 0.064 * (1.0 - skirt * 0.45) * uPulseAmp;
        pos.y += sin(angle * 32.0) * 0.008 * pow(skirt, 2.8);

        vec4 mvPos = modelViewMatrix * vec4(pos, 1.0);
        vNormalView = normalize(normalMatrix * normal);
        vViewDir = normalize(-mvPos.xyz);
        gl_Position = projectionMatrix * mvPos;
      }
    `,
    fragmentShader: /* glsl */ `
      uniform vec3 uDeepCol;
      uniform vec3 uMidCol;
      uniform vec3 uBrightCol;
      uniform vec3 uRimCol;
      uniform vec3 uInnerGlow;
      uniform float uTime;
      uniform float uPulseSpeed;
      uniform float uIsLightBg;
      varying vec3 vNormalView;
      varying vec3 vViewDir;
      varying float vRadialAngle;
      varying float vSkirt;

      void main() {
        vec3 N = normalize(vNormalView);
        vec3 V = normalize(vViewDir);
        float ndotv = abs(dot(N, V));
        float fresnel = pow(1.0 - clamp(ndotv, 0.0, 1.0), 2.0);

        float canals16 = smoothstep(0.68, 0.99, 0.5 + 0.5 * cos(vRadialAngle * 16.0));
        float fine32   = smoothstep(0.55, 0.98, 0.5 + 0.5 * cos(vRadialAngle * 32.0));
        float striations = (canals16 * 0.55 + fine32 * 0.45) * smoothstep(0.18, 0.92, vSkirt);

        float marginBand = smoothstep(0.68, 0.98, vSkirt);
        float pulseGlow = 0.88 + 0.12 * sin(uTime * uPulseSpeed - vSkirt * 1.1);

        // Aquarium water-surface caustic sheen & top-shoulder specular highlight
        vec3 L1 = normalize(vec3(0.25, 0.88, 0.45));
        vec3 L2 = normalize(vec3(-0.55, 0.65, 0.52));
        float milkySheen = pow(max(abs(dot(N, normalize(L1 + V))), 0.0), 10.0);
        float crispSpec  = pow(max(abs(dot(N, normalize(L1 + V))), 0.0), 38.0);
        float sideSheen  = pow(max(abs(dot(N, normalize(L2 + V))), 0.0), 14.0);

        // Iridescent cyan glass shell with subtle rose-pink refraction peeking along mid-skirt!
        float pinkRefract = smoothstep(0.25, 0.82, vSkirt) * (1.0 - fresnel * 0.65) * (0.5 + 0.5 * sin(vRadialAngle * 3.0 + 0.6));

        vec3 baseCol = mix(uDeepCol, uMidCol, 0.34 + vSkirt * 0.40);
        baseCol = mix(baseCol, uInnerGlow, pinkRefract * 0.36);
        baseCol = mix(baseCol, uBrightCol, clamp(fresnel * 0.82 + marginBand * 0.45 + milkySheen * 0.48, 0.0, 1.0));
        baseCol = mix(baseCol, uRimCol, clamp(pow(fresnel, 1.65) * 0.84 + striations * 0.30 + crispSpec * 0.88 + sideSheen * 0.28, 0.0, 1.0));

        float alphaDark  = (0.09 + fresnel * 0.58 + milkySheen * 0.28 + crispSpec * 0.34 + striations * 0.18 + marginBand * 0.30) * pulseGlow;
        float alphaLight = (0.28 + fresnel * 0.48 + milkySheen * 0.22 + striations * 0.16 + marginBand * 0.26) * pulseGlow;
        float alpha = mix(alphaDark, alphaLight, uIsLightBg);

        gl_FragColor = vec4(baseCol, clamp(alpha, 0.0, 0.92));
      }
    `,
  });
  disposables.push(bellMat);

  const bellMesh = new THREE.Mesh(bellGeo, bellMat);
  bellMesh.renderOrder = 5;
  swimPivot.add(bellMesh);

  /* ---------------- Part 2: Glowing Rose-Pink -> Cyan Fluted Central Stalk ---------------- */
  const stalkGeo = createManubriumGeometry();
  disposables.push(stalkGeo);

  const stalkMat = new THREE.ShaderMaterial({
    uniforms: {
      ...sharedUniforms,
      uStalkCol: { value: new THREE.Color(pal.stalkColor) },
      uRimCol: { value: new THREE.Color(pal.stalkRim || pal.bellRim) },
    },
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
    blending: isLightBg ? THREE.NormalBlending : THREE.AdditiveBlending,
    vertexShader: /* glsl */ `
      uniform float uTime;
      uniform float uPulseSpeed;
      uniform float uPulseAmp;
      varying vec3 vNormalView;
      varying vec3 vViewDir;
      varying vec2 vUv;
      ${PULSE_GLSL}

      void main() {
        vUv = uv;
        vec3 pos = position;
        float stroke = medusaStroke(uTime * uPulseSpeed - 0.35);
        pos.y += stroke * 0.038 * uPulseAmp;
        pos.xz *= (1.0 - stroke * 0.05 * uPulseAmp);

        vec4 mvPos = modelViewMatrix * vec4(pos, 1.0);
        vNormalView = normalize(normalMatrix * normal);
        vViewDir = normalize(-mvPos.xyz);
        gl_Position = projectionMatrix * mvPos;
      }
    `,
    fragmentShader: /* glsl */ `
      uniform vec3 uStalkCol;
      uniform vec3 uRimCol;
      varying vec3 vNormalView;
      varying vec3 vViewDir;
      varying vec2 vUv;

      void main() {
        float ndotv = abs(dot(normalize(vNormalView), normalize(vViewDir)));
        float fresnel = pow(1.0 - clamp(ndotv, 0.0, 1.0), 1.5);
        float topFade = smoothstep(1.0, 0.78, vUv.y);
        float botFade = smoothstep(0.0, 0.14, vUv.y);
        vec3 col = mix(uStalkCol, uRimCol, fresnel * 0.65);
        float alpha = (0.26 + fresnel * 0.44 + pow(ndotv, 1.4) * 0.22) * topFade * botFade;
        gl_FragColor = vec4(col, clamp(alpha, 0.0, 0.78));
      }
    `,
  });
  disposables.push(stalkMat);

  const stalkMesh = new THREE.Mesh(stalkGeo, stalkMat);
  stalkMesh.renderOrder = 2;
  swimPivot.add(stalkMesh);

  /* ---------------- Part 3: 4 Chromatic 3D Hyperbolic Coral-Ruffled Oral Arms ---------------- */
  const oralArmConfigs = [
    { length: 2.52, baseWidth: 0.40, spreadAngle: 0.45, spreadOut: 0.24, curlDir: 1, seed: 11 },
    { length: 2.15, baseWidth: 0.38, spreadAngle: 2.15, spreadOut: 0.28, curlDir: -1, seed: 23 },
    { length: 1.88, baseWidth: 0.35, spreadAngle: 3.65, spreadOut: 0.22, curlDir: 1, seed: 37 },
    { length: 1.62, baseWidth: 0.33, spreadAngle: 5.20, spreadOut: 0.20, curlDir: -1, seed: 53 },
  ];

  oralArmConfigs.forEach((cfg, i) => {
    const armGeo = createHyperbolicOralArmGeometry(cfg);
    disposables.push(armGeo);

    const armMat = new THREE.ShaderMaterial({
      uniforms: {
        ...sharedUniforms,
        uDeepCol: { value: new THREE.Color(pal.armDeep) },
        uMidCol: { value: new THREE.Color(pal.armMid) },
        uEdgeCol: { value: new THREE.Color(pal.armEdge) },
        uWarmCol: { value: new THREE.Color(pal.armWarm) },
        uPhase: { value: i * 1.55 + 0.4 },
      },
      transparent: true,
      depthWrite: false,
      side: THREE.DoubleSide,
      blending: THREE.NormalBlending,
      vertexShader: /* glsl */ `
        uniform float uTime;
        uniform float uPulseSpeed;
        uniform float uPulseAmp;
        uniform vec2 uDrag;
        uniform float uPhase;
        varying vec3 vNormalView;
        varying vec3 vViewDir;
        varying vec2 vUv;
        ${PULSE_GLSL}

        void main() {
          vUv = uv;
          vec3 pos = position;
          float dist = 1.0 - uv.y;
          float edge = abs(uv.x - 0.5) * 2.0;

          float cycle = uTime * uPulseSpeed;
          float basePump = medusaStroke(cycle - 0.55 - dist * 2.1);

          float waveX = (sin(dist * 5.2 - cycle * 0.92 + uPhase) * 0.16 +
                         cos(dist * 9.5 - cycle * 1.35 + uPhase * 1.7) * 0.045) * pow(dist, 1.25) * uPulseAmp;
          float waveZ = (cos(dist * 4.6 - cycle * 0.85 + uPhase * 1.3) * 0.14 +
                         sin(dist * 8.8 - cycle * 1.25 + uPhase) * 0.040) * pow(dist, 1.25) * uPulseAmp;

          float frillBreath = sin(dist * 24.0 - cycle * 1.6 + uPhase + uv.x * 4.0) * 0.022 * edge * uPulseAmp;

          pos.x += waveX + frillBreath + uDrag.x * pow(dist, 1.55) * 0.48;
          pos.y += basePump * 0.042 * (1.0 - dist * 0.5) * uPulseAmp;
          pos.z += waveZ + frillBreath * 0.8 + uDrag.y * pow(dist, 1.55) * 0.48;

          vec4 mvPos = modelViewMatrix * vec4(pos, 1.0);
          vNormalView = normalize(normalMatrix * normal);
          vViewDir = normalize(-mvPos.xyz);
          gl_Position = projectionMatrix * mvPos;
        }
      `,
      fragmentShader: /* glsl */ `
        uniform vec3 uDeepCol;
        uniform vec3 uMidCol;
        uniform vec3 uEdgeCol;
        uniform vec3 uWarmCol;
        uniform float uIsLightBg;
        varying vec3 vNormalView;
        varying vec3 vViewDir;
        varying vec2 vUv;

        void main() {
          vec3 N = normalize(vNormalView);
          vec3 V = normalize(vViewDir);
          float dist = 1.0 - vUv.y;
          float edge = abs(vUv.x - 0.5) * 2.0;

          // Dual-directional chromatic bioluminescence (Cyan left/top key + Rose-Pink right/inner bounce!)
          vec3 Lcyan = normalize(vec3(-0.45, 0.72, 0.52));
          vec3 Lpink = normalize(vec3(0.58, 0.40, 0.55));
          float diffCyan = 0.28 + 0.72 * max(dot(N, Lcyan), 0.0);
          float diffPink = max(dot(N, Lpink), 0.0);

          float ndotv = abs(dot(N, V));
          float fresnel = pow(1.0 - clamp(ndotv, 0.0, 1.0), 1.55);
          float laceRim = smoothstep(0.42, 0.98, edge);

          // Upper/inner core radiates warm rose-pink; lower ruffles & lacy edges blaze electric cyan-aqua!
          float upperWarm = smoothstep(0.68, 0.04, dist);
          float lowerCyan = smoothstep(0.22, 0.88, dist);

          vec3 col = mix(uDeepCol, uMidCol, clamp(diffCyan * 0.65 + fresnel * 0.30, 0.0, 1.0));
          col = mix(col, uWarmCol, clamp(upperWarm * 0.56 + diffPink * 0.36 * (1.0 - lowerCyan * 0.4), 0.0, 0.85));
          col = mix(col, uEdgeCol, clamp((laceRim * 0.66 + fresnel * 0.55) * (0.45 + 0.55 * lowerCyan), 0.0, 1.0));

          // Subtle luminous white-aqua & rose highlight right along thin ruffled crest
          col += (uEdgeCol * lowerCyan + uWarmCol * (1.0 - lowerCyan)) * pow(laceRim * fresnel, 1.5) * 0.55;
          col *= mix(1.24, 0.96, uIsLightBg);

          float topFade = smoothstep(0.0, 0.05, dist);
          float tipFade = smoothstep(1.0, 0.82, dist);
          float alpha = (0.34 + laceRim * 0.48 + fresnel * 0.24) * topFade * tipFade;
          if (alpha < 0.01) discard;
          gl_FragColor = vec4(col, clamp(alpha, 0.0, 0.92));
        }
      `,
    });
    disposables.push(armMat);

    const armMesh = new THREE.Mesh(armGeo, armMat);
    const rAttach = 0.075;
    armMesh.position.set(
      Math.cos(cfg.spreadAngle) * rAttach,
      -0.14,
      Math.sin(cfg.spreadAngle) * rAttach
    );
    armMesh.renderOrder = 2;
    swimPivot.add(armMesh);
  });

  /* ---------------- Part 4: 28 Arching Tentacles (5 Laser-Glow Hero + 23 Wisps) ---------------- */
  const tCount = Math.max(12, Math.min(36, tentacleCount));

  // Choose 5 evenly spaced hero filament indices alternating Electric Cyan & Hot Neon Magenta
  const heroSlots = new Map([
    [2, "pink"],
    [7, "cyan"],
    [13, "pink"],
    [19, "cyan"],
    [24, "pink"],
  ]);

  function makeTentacleShader(uniformExtra, isGlowSheath = false, isHeroCore = false) {
    return new THREE.ShaderMaterial({
      uniforms: {
        ...sharedUniforms,
        ...uniformExtra,
      },
      transparent: true,
      depthWrite: false,
      side: THREE.DoubleSide,
      blending: isLightBg ? THREE.NormalBlending : THREE.AdditiveBlending,
      vertexShader: /* glsl */ `
        uniform float uTime;
        uniform float uPulseSpeed;
        uniform float uPulseAmp;
        uniform vec2 uDrag;
        uniform float uPhase;
        uniform float uAngle;
        varying vec2 vUv;
        ${PULSE_GLSL}

        void main() {
          vUv = uv;
          vec3 pos = position;
          float dist = 1.0 - uv.y;

          float cycle = uTime * uPulseSpeed;
          float rimStroke = medusaStroke(cycle - 1.15);
          float radialIn = -(1.0 - smoothstep(0.0, 0.35, dist)) * rimStroke * 0.092 * uPulseAmp;

          float waveX = (sin(dist * 4.8 - cycle * 0.95 + uPhase) * 0.18 +
                         cos(dist * 8.6 - cycle * 1.40 + uPhase * 1.5) * 0.065) * pow(dist, 1.35) * uPulseAmp;
          float waveZ = (cos(dist * 4.2 - cycle * 0.85 + uPhase * 1.3) * 0.16 +
                         sin(dist * 7.8 - cycle * 1.30 + uPhase * 0.8) * 0.055) * pow(dist, 1.35) * uPulseAmp;

          pos.x += cos(uAngle) * radialIn + waveX + uDrag.x * pow(dist, 1.65) * 0.72;
          pos.y += rimStroke * 0.036 * (1.0 - dist * 0.65) * uPulseAmp;
          pos.z += sin(uAngle) * radialIn + waveZ + uDrag.y * pow(dist, 1.65) * 0.72;

          gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
        }
      `,
      fragmentShader: /* glsl */ `
        uniform vec3 uRootCol;
        uniform vec3 uTipCol;
        uniform float uTime;
        uniform float uPhase;
        uniform float uIsLightBg;
        varying vec2 vUv;

        void main() {
          float dist = 1.0 - vUv.y;
          float radialEdge = abs(vUv.x - 0.5) * 2.0; // 0 at filament center -> 1 at outer edge
          float topFade = smoothstep(0.0, 0.03, dist);
          float tipFade = pow(smoothstep(1.0, 0.04, dist), ${isGlowSheath || isHeroCore ? "0.85" : "1.10"});

          // Living bioluminescent current pulse sliding smoothly down hero fiber-optic threads!
          float travelPulse = 0.82 + 0.34 * pow(0.5 + 0.5 * sin(dist * 7.5 - uTime * 2.1 + uPhase), 2.0);

          vec3 col = mix(uRootCol, uTipCol, smoothstep(0.0, 0.72, dist));

          ${
            isGlowSheath
              ? `
                // Soft Gaussian halo sheath around each glowing hero filament
                float haloProfile = pow(max(0.0, 1.0 - radialEdge), 2.5);
                float alpha = topFade * tipFade * haloProfile * travelPulse * (uIsLightBg > 0.5 ? 0.36 : 0.44);
              `
              : isHeroCore
                ? `
                  // Blazing laser-bright fiber-optic core thread
                  float coreProfile = pow(max(0.0, 1.0 - radialEdge), 0.75);
                  col *= (1.35 * travelPulse);
                  float alpha = topFade * tipFade * coreProfile * (uIsLightBg > 0.5 ? 0.92 : 0.96);
                `
                : `
                  float alpha = topFade * tipFade * (uIsLightBg > 0.5 ? 0.46 : 0.34);
                `
          }

          if (alpha < 0.004) discard;
          gl_FragColor = vec4(col, clamp(alpha, 0.0, 1.0));
        }
      `,
    });
  }

  for (let i = 0; i < tCount; i++) {
    const heroKind = heroFilaments ? heroSlots.get(i) : null;
    const angle = (i / tCount) * Math.PI * 2 + (seededRand(i * 3.7) - 0.5) * 0.14;
    const lenVar = seededRand(i * 7.3 + 2.0);
    const tLen = heroKind ? 2.85 + lenVar * 0.95 : 2.15 + lenVar * 1.45;
    const baseW = heroKind ? 0.0155 : 0.0082 + seededRand(i * 5.1) * 0.0052;
    const archOut = heroKind ? 0.22 + seededRand(i * 9.2) * 0.14 : 0.15 + seededRand(i * 9.2) * 0.18;
    const sweepX = sweepBias + (seededRand(i * 4.3) - 0.5) * (heroKind ? 0.48 : 0.62);
    const sweepZ = (seededRand(i * 6.7) - 0.5) * 0.46;
    const curlAmp = heroKind ? 0.22 + seededRand(i * 8.1) * 0.18 : 0.18 + seededRand(i * 8.1) * 0.22;
    const seed = i * 13.3 + 1.0;
    const phase = i * 0.91 + seededRand(i * 2.9) * 3.0;
    const rimRadius = 0.56 + (i % 3) * 0.042;
    const attachX = Math.cos(angle) * rimRadius;
    const attachZ = Math.sin(angle) * rimRadius;

    if (heroKind) {
      const isCyan = heroKind === "cyan";
      const coreCol = isCyan ? pal.heroCyanCore : pal.heroPinkCore;
      const glowCol = isCyan ? pal.heroCyanGlow : pal.heroPinkGlow;

      // 1. Soft wide additive bloom halo sheath around hero filament
      const haloGeo = createCurvedTentacleGeometry({
        angle,
        length: tLen,
        baseWidth: 0.088,
        archOut,
        sweepX,
        sweepZ,
        curlAmp,
        seed,
        taperPower: 0.85,
      });
      disposables.push(haloGeo);
      const haloMat = makeTentacleShader(
        {
          uRootCol: { value: new THREE.Color(glowCol) },
          uTipCol: { value: new THREE.Color(glowCol) },
          uPhase: { value: phase },
          uAngle: { value: angle },
        },
        true,
        false
      );
      disposables.push(haloMat);
      const haloMesh = new THREE.Mesh(haloGeo, haloMat);
      haloMesh.position.set(attachX, -0.075, attachZ);
      haloMesh.renderOrder = 3;
      swimPivot.add(haloMesh);

      // 2. Crisp blazing inner fiber-optic core along identical curve
      const coreGeo = createCurvedTentacleGeometry({
        angle,
        length: tLen,
        baseWidth: baseW,
        archOut,
        sweepX,
        sweepZ,
        curlAmp,
        seed,
        taperPower: 1.0,
      });
      disposables.push(coreGeo);
      const coreMat = makeTentacleShader(
        {
          uRootCol: { value: new THREE.Color(coreCol) },
          uTipCol: { value: new THREE.Color(glowCol) },
          uPhase: { value: phase },
          uAngle: { value: angle },
        },
        false,
        true
      );
      disposables.push(coreMat);
      const coreMesh = new THREE.Mesh(coreGeo, coreMat);
      coreMesh.position.set(attachX, -0.075, attachZ);
      coreMesh.renderOrder = 4;
      swimPivot.add(coreMesh);
    } else {
      // Whisper-thin gossamer background filament (subtle blue/violet/pink variation)
      const isAlt = i % 3 === 0;
      const tGeo = createCurvedTentacleGeometry({
        angle,
        length: tLen,
        baseWidth: baseW,
        archOut,
        sweepX,
        sweepZ,
        curlAmp,
        seed,
      });
      disposables.push(tGeo);

      const tMat = makeTentacleShader(
        {
          uRootCol: { value: new THREE.Color(isAlt ? pal.tentacleAlt : pal.tentacleRoot) },
          uTipCol: { value: new THREE.Color(pal.tentacleTip) },
          uPhase: { value: phase },
          uAngle: { value: angle },
        },
        false,
        false
      );
      disposables.push(tMat);

      const tMesh = new THREE.Mesh(tGeo, tMat);
      tMesh.position.set(attachX, -0.075, attachZ);
      tMesh.renderOrder = 1;
      swimPivot.add(tMesh);
    }
  }

  group.scale.setScalar(scale);

  /* --------------------------------------------------------------------------
     Asymmetric Living Medusa Propulsion, Buoyant Drift & Delayed Trail Inertia
     -------------------------------------------------------------------------- */
  let prevX = 0;
  let prevZ = 0;
  const smoothDrag = new THREE.Vector2(0, 0);

  function update(dt, elapsed, input = {}) {
    const { mouseX = 0, mouseY = 0, scrollProgress = 0 } = input;
    sharedUniforms.uTime.value = elapsed;

    if (!reducedMotion) {
      const cycle = elapsed * pulseSpeed;
      const surge = (Math.sin(cycle - 0.85) - 0.25 * Math.sin(2.0 * (cycle - 0.85))) * 0.13;

      const driftX = Math.sin(elapsed * 0.34) * 0.15 + mouseX * 0.28;
      const driftY = surge + Math.cos(elapsed * 0.26) * 0.09 + mouseY * 0.20;
      const driftZ = Math.sin(elapsed * 0.24) * 0.12;

      swimPivot.position.set(driftX, driftY, driftZ);

      swimPivot.rotation.set(
        0.14 + Math.cos(elapsed * 0.38) * 0.07 - mouseY * 0.22,
        elapsed * 0.12 + mouseX * 0.32 + scrollProgress * 0.95,
        -driftX * 0.26 - mouseX * 0.16
      );

      const safeDt = Math.max(0.008, dt);
      const vx = (driftX - prevX) / safeDt;
      const vz = (driftZ - prevZ) / safeDt;
      prevX = driftX;
      prevZ = driftZ;

      smoothDrag.x += (THREE.MathUtils.clamp(-vx * 0.40 - mouseX * 0.28, -1.2, 1.2) - smoothDrag.x) * Math.min(1, safeDt * 4.0);
      smoothDrag.y += (THREE.MathUtils.clamp(-vz * 0.38 - mouseY * 0.18, -0.85, 0.85) - smoothDrag.y) * Math.min(1, safeDt * 4.0);
      sharedUniforms.uDrag.value.copy(smoothDrag);
    } else {
      swimPivot.rotation.set(0.14, 0.32, -0.10);
    }
  }

  function dispose() {
    disposables.forEach((item) => item.dispose?.());
  }

  return {
    group,
    swimPivot,
    uniforms: sharedUniforms,
    update,
    dispose,
  };
}
