import * as THREE from "three";

/**
 * Aurora Sea Nettle — Reference-Matched 3D Bioluminescent Jellyfish
 * ------------------------------------------------------------------------------
 * - Bell: Amethyst-violet crown -> deep translucent petrol-teal mid-wall with
 *         bright cyan side refraction -> glowing amber-orange scalloped lower rim
 *         -> 14 crisp golden-orange to pale-lavender radial ribs
 * - Oral Arms: 4 translucent ruffled silk/chiffon ribbons shifting from warm
 *              peach root -> icy aqua-cyan folds -> periwinkle -> deep violet tips
 * - Tentacles: 36 ultra-fine hair-like ice-blue threads fading gently toward tips
 * - Material: Backlit velvet-gelatinous translucency with gentle subsurface bloom
 *             and restrained atmospheric violet-teal halo for seamless backdrop blend
 */

const VERTEX_SHADER = /* glsl */ `
uniform float t, burst;
uniform vec4 spine[21], stroke; // phase, smoothWaveFreq, amplitude, steering
uniform vec2 pose; // cosine of pitch and axial roll in radians
varying vec2 st;
varying vec3 P;
const float tau = 6.2831853;

vec2 dir(float a) { return vec2(cos(a), sin(a)); }

float squeeze(float phase) {
  float f = fract(phase);
  return smoothstep(.0, .28, f) * (1. - smoothstep(.28, .90, f));
}

float pulse(float x) {
  return stroke.z * squeeze(stroke.x + (x - t) * stroke.y);
}

// Two nested surfaces define the mesoglea: plush wide mushroom dome + 14-lobe scalloped rim.
vec3 bell(float a, float v, float inner) {
  float side = cos(a - pose.y) * stroke.w * v * v;
  float c = stroke.z * squeeze(stroke.x - .11 * stroke.y * v * v + .048 * side);
  c *= 1. + .15 * side;
  float edge = pow(v, 7.);
  float lobe = 14. * a + .18 * sin(3. * a + .45 * t);
  float fold = cos(lobe);
  float lip = cos(2. * lobe + .35 * sin(lobe));
  float r = 1.28 * pow(max(0.0001, sin(v * 1.72)), 0.86) * (1. - .135 * c * v * v - .065 * inner);
  r += smoothstep(.28, 1., v) * (.022 * fold) + edge * (.024 * lip - .062 * c);
  float y = (0.96 + .095 * c) * cos(1.72 * v) - inner * (.22 - .19 * v * v)
    + edge * (.062 * fold + .018 * lip + .018 * sin(3. * a + t));
  return vec3(r * cos(a), y, r * sin(a));
}

// Four closed, folded chiffon oral arms billowing richly down the central axis.
vec3 arm(float a, float v, float i) {
  float b = i * tau * .25 + .46;
  float len = 3.55 + .55 * cos(i * 4.15 + .3);
  float h = v * len;
  float lag = h * 2.15 - .68 * t;
  float phase = lag + i * 3.7;
  float spread = (.045 + .135 * smoothstep(.20, 1.85, h) + .19 * v * v);
  vec2 axis = dir(b + .26 * sin(phase));
  vec2 q = axis * spread + v * vec2(.20 * sin(lag), .13 * cos(lag));
  q += v * .09 * dir(phase * 1.92 + i);
  float curl = h * 9.2 - 1.18 * t + i * 4. + .55 * sin(phase);
  q += dir(curl) * (.012 + .062 * v * v);
  float y = .36 - h + .30 * exp(-4. * h) - .065 * v * pulse(t - h * .24) + .024 * v * cos(curl);
  float roll = b + .82 * h + .82 * sin(phase * 1.25) + .18 * sin(curl);
  vec2 across = dir(roll), depth = dir(roll + tau * .25);
  float w = cos(a), side = sin(a);
  float nearLip = pow(abs(w), 1.68) * smoothstep(.01, .19, v);
  float gather = h * 30. + 1.56 * sin(h * 5.0 + i) - 1.22 * t + i * 2.3 + 1.38 * w;
  float crimp = 2.24 * gather + 1.32 * sin(h * 10.5 + i) + w;
  float taper = (.84 + .16 * smoothstep(0., .25, v)) * (1. - .52 * v) * sqrt(max(0., 1. - pow(v, 18.)));
  float base = .205 + .042 * sin(curl) + .018 * sin(h * 15. - t);
  float width = base + nearLip * (.048 * cos(gather) + .018 * sin(crimp));
  float fold = nearLip * (.105 * sin(gather) + .022 * cos(crimp));
  q += taper * (across * w * width + depth * (.082 * side + fold + .055 * w * w));
  y += taper * nearLip * (.016 * cos(gather) + .005 * sin(crimp));
  return vec3(q.x, y, q.y);
}

varying float indexF;
varying vec3 smoothN;

void main() {
  st = uv;
  float u = uv.x, v = uv.y, a = tau * u;
  float i = float(gl_InstanceID);
  indexF = i;
  vec3 p;

  #if KIND < 2
    float layer = float(KIND);
    p = bell(a, v, layer);
    float s = max(.001, v);
    vec3 da = bell(a + .001, s, layer) - bell(a - .001, s, layer);
    vec3 dv = bell(a, s + .001, layer) - bell(a, s - .001, layer);
    smoothN = normalMatrix * normalize(cross(da, dv));
  #elif KIND == 2
    p = arm(a, v, i);
  #elif KIND == 3
    // 36 ultra-fine hair-like marginal filaments (12 groups of 3) anchored beneath the scalloped margin.
    float b = (floor(i / 3.) * 3. + mod(i, 3.) + 0.5) * tau / 36. + 0.04 * sin(i * 9.3);
    float h = v * (3.15 + .62 * sin(i * 13.71) + .28 * cos(i * 2.3));
    p = bell(b, 0.96, 0.0);
    float wave = h * 2.05 - t * .68 + i * 1.84;
    vec2 q = dir(b) * (.055 * sin(2.8 * h - .9 * t + i) - .26 + .12 * sin(wave * .58));
    q += vec2(.20 * sin(h * 1.55 - .9 * t) + .09 * sin(wave), .14 * cos(wave * .78));
    q += .012 * dir(5.5 * h + i - .9 * t) + .040 * dir(7.2 * h + i - .9 * t) * pow(v, 5.5);
    p.xz += q * (1. - exp(-h * 1.35)) + .14 * dir(b) * (pulse(t - .16) - pulse(t - .16 - h * .28));
    p.y += -h + .09 * v * sin(wave * .68);
    p.xz += dir(a) * (.0044 + .0018 * cos(i * 6.7)) * (1. - .68 * v);
  #else
    // Softly glowing under-bell core illuminating the lower subumbrella cavity & arm roots.
    float r = (.24 + .065 * cos(4. * a)) * (.68 + .48 * cos(v * 3.14)) * (.93 + .07 * pulse(t));
    p = vec3(r * cos(a), .54 - .58 * v, r * sin(a));
  #endif

  P = (modelViewMatrix * vec4(p, 1.)).xyz;

  #if KIND == 2 || KIND == 3
    // Bend the 3D geometry smoothly around the 21-station path of the bell.
    float lengthDown = clamp(-p.y - .46, 0., 4.15);
    float waveDelay = lengthDown * .19;
    float stretch = .082 * smoothstep(.0, 2.9, lengthDown) * (pulse(t) - pulse(t - waveDelay));
    float station = clamp(lengthDown * 4.8, 0., 19.99);
    int j = int(floor(station));
    vec4 frame = mix(spine[j], spine[j + 1], fract(station));
    vec2 tangent = normalize(frame.zw);
    vec2 head = spine[0].zw;
    vec2 origin = modelViewMatrix[3].xy;
    vec2 d = P.xy - origin;
    vec2 local = vec2(dot(d, vec2(head.y, -head.x)), dot(d, head) + lengthDown * pose.x);
    P.xy = origin + frame.xy * pose.x + local.x * vec2(tangent.y, -tangent.x) + (local.y - stretch) * tangent;
  #endif

  gl_Position = projectionMatrix * vec4(P, 1.);
}
`;

const FRAGMENT_SHADER = /* glsl */ `
varying vec2 st;
varying vec3 P;
varying float indexF;
varying vec3 smoothN;
uniform float opacityGain, burst, uHueShift, uGlowScale;

float sq(float x) { return x * x; }

vec3 rotateHue(vec3 col, float angle) {
  const vec3 k = vec3(0.57735, 0.57735, 0.57735);
  float c = cos(angle);
  return col * c + cross(k, col) * sin(angle) + k * dot(k, col) * (1.0 - c);
}

void main() {
  #if KIND < 2
    vec3 n = normalize(smoothN) * (gl_FrontFacing ? 1. : -1.);
  #else
    vec3 n = normalize(cross(dFdx(P), dFdy(P)));
  #endif

  float rim = sq(1. - abs(n.z));
  float keyLight = max(0., dot(n, normalize(vec3(.45, .72, .52))));
  float warmBounce = max(0., dot(n, normalize(vec3(-.36, -.64, .38))));
  // Soft velvet-gelatinous sheen instead of hard glass pinpoint highlights
  float gleam = pow(max(0., dot(n, normalize(vec3(.44, .66, .68)))), 18.) * 0.14;

  float u = st.x, v = st.y, a = u * 6.2831853;
  float grain = fract(sin(dot(floor(st * vec2(1600., 600.)), vec2(12.9898, 78.233))) * 43758.54);

  // Reference-Matched Palette
  vec3 crownViolet   = vec3(0.420, 0.280, 0.780);
  vec3 crownLavender = vec3(0.660, 0.520, 0.980);
  vec3 midTealDeep   = vec3(0.015, 0.140, 0.220);
  vec3 midTealMid    = vec3(0.035, 0.360, 0.500);
  vec3 sideCyan      = vec3(0.140, 0.700, 0.860);
  vec3 rimOrange     = vec3(1.000, 0.420, 0.030);
  vec3 rimGold       = vec3(1.000, 0.680, 0.100);
  vec3 ribPeach      = vec3(1.000, 0.640, 0.360);
  vec3 ribLavender   = vec3(0.780, 0.740, 0.980);

  float bioPulse = 1.0 + burst * 0.75;

  vec3 col;
  float alpha;

  #if KIND < 2
    // 14 crisp slender radial ribs fanning from crown violet -> peach -> fiery gold margin
    float ribPhase = 14. * a + 0.16 * sin(v * 4.5 + a * 2.) + 0.08 * sin(3. * a);
    float ribCos   = 0.5 + 0.5 * cos(ribPhase);
    float ribCore  = pow(ribCos, 36.) * smoothstep(0.12, 0.28, v);
    float ribGlow  = pow(ribCos, 8.)  * smoothstep(0.16, 0.40, v);
    float ribFlare = pow(ribCos, 10.) * smoothstep(0.60, 0.93, v);

    float crownMask = 1.0 - smoothstep(0.16, 0.46, v);
    float rimWave   = v + 0.045 * cos(14. * a + 0.35 * sin(3. * a));
    float rimBand   = smoothstep(0.66, 0.94, rimWave);
    float border    = smoothstep(0.89, 1.00, v);

    #if KIND == 1
      // Inner subumbrella surface: muted deep teal-violet interior, warm orange underside glow at lower margin
      col = mix(midTealDeep * 0.75, crownViolet * 0.65, crownMask * 0.80);
      col = mix(col, mix(rimOrange, rimGold, 0.35), smoothstep(0.58, 0.96, v) * (0.72 + 0.28 * bioPulse));
      col += ribCore * mix(ribPeach, rimGold, smoothstep(0.45, 0.92, v)) * 0.42 * bioPulse;
      col += gleam * sideCyan * 0.4;
      alpha = opacityGain * (0.20 + 0.24 * rim + 0.28 * rimBand + 0.22 * crownMask) * smoothstep(0.0, 0.62, abs(n.z));
    #else
      // Outer dome: translucent dark petrol-teal center panels, bright cyan side refraction, amethyst crown, fiery orange scalloped margin
      vec3 midTeal = mix(midTealDeep, midTealMid, 0.35 + 0.45 * keyLight + 0.35 * rim);
      midTeal = mix(midTeal, sideCyan, 0.62 * rim * smoothstep(0.22, 0.78, v));

      vec3 topCrown = mix(crownViolet, crownLavender, 0.45 * rim + 0.30 * keyLight);
      col = mix(midTeal, topCrown, crownMask);

      // Fiery amber-orange scalloped lower margin bleeding smoothly up into the petrol-teal dome
      vec3 lowerFlame = mix(rimOrange, rimGold, 0.42 * border + 0.28 * warmBounce + 0.16 * bioPulse);
      col = mix(col, lowerFlame, rimBand * 0.94);

      // 14 luminous slender radial canals arching over the dark teal body
      vec3 ribCol = mix(ribLavender, ribPeach, smoothstep(0.22, 0.64, v));
      ribCol = mix(ribCol, rimGold, smoothstep(0.62, 0.94, v));
      col = mix(col, ribCol, clamp(ribCore * 0.92 + ribGlow * 0.24, 0., 1.));
      col += ribCore * ribCol * 0.36 * bioPulse + ribFlare * rimGold * 0.45 * bioPulse;

      // Soft subsurface velvet glow & faint cellular grain
      col += 0.018 * grain
           + gleam * mix(crownLavender, sideCyan, smoothstep(0.25, 0.65, v))
           + 0.14 * rim * mix(sideCyan, crownLavender, crownMask);

      float tissue = 0.48 * ribCore + 0.20 * ribGlow + 0.92 * border + 0.56 * rimBand;
      alpha = opacityGain * (0.26 + 0.46 * rim + 0.44 * tissue + 0.30 * crownMask + 0.04 * grain);
    #endif

  #elif KIND == 2
    // Four ruffled chiffon oral arms:
    // Warm peach root spill -> luminous icy turquoise-aqua folds -> periwinkle lavender -> deep violet tips
    float lip = pow(abs(cos(a)), 3.6);
    float edgeHighlight = pow(abs(cos(a)), 6.5);

    vec3 peachRoot     = vec3(1.000, 0.540, 0.200);
    vec3 foldDeepAqua  = vec3(0.080, 0.520, 0.720);
    vec3 bodyIceAqua   = vec3(0.520, 0.910, 0.980);
    vec3 crestIceCyan  = vec3(0.840, 0.970, 1.000);
    vec3 midPeriwinkle = vec3(0.560, 0.480, 0.960);
    vec3 lowerViolet   = vec3(0.320, 0.160, 0.680);
    vec3 tipShadow     = vec3(0.140, 0.060, 0.380);

    vec3 aquaCol = mix(foldDeepAqua, bodyIceAqua, 0.34 + 0.42 * keyLight + 0.34 * rim);
    aquaCol = mix(aquaCol, crestIceCyan, edgeHighlight * 0.68);

    vec3 lavCol = mix(lowerViolet, midPeriwinkle, 0.48 + 0.36 * keyLight + 0.32 * rim);
    lavCol = mix(lavCol, vec3(0.80, 0.74, 1.00), edgeHighlight * 0.46);

    vec3 tipCol = mix(tipShadow, lowerViolet, 0.45 * rim + 0.35 * keyLight + 0.42 * edgeHighlight);

    col = mix(aquaCol, lavCol, smoothstep(0.36, 0.68, v));
    col = mix(col, tipCol, smoothstep(0.68, 0.96, v));
    col = mix(mix(peachRoot, vec3(1.00, 0.78, 0.50), 0.38 * edgeHighlight), col, smoothstep(0.03, 0.20, v));

    col *= 0.84 + 0.26 * keyLight + 0.16 * warmBounce;
    col += 0.16 * lip * mix(crestIceCyan, vec3(0.76, 0.70, 1.00), smoothstep(0.42, 0.82, v)) * (1. - 0.45 * smoothstep(0.76, 1., v));
    col += 0.14 * peachRoot * exp(-v * 6.5) * bioPulse;
    col += gleam * 0.65 * crestIceCyan + 0.024 * grain;

    float armRoot = smoothstep(0.0, 0.08, v);
    float armTailFade = pow(clamp(1.0 - smoothstep(0.80, 1.00, v), 0.0, 1.0), 1.35);
    alpha = (0.28 + 0.42 * lip + 0.24 * rim + 0.12 * edgeHighlight) * armRoot * armTailFade;

  #elif KIND == 3
    // 36 ultra-fine hair-like ice-blue threads (peach kiss at bell attachment, feathering into mist)
    float tint = 0.5 + 0.5 * cos(indexF * 2.1);
    vec3 threadPeach = vec3(0.980, 0.640, 0.380);
    vec3 threadIce   = mix(vec3(0.420, 0.800, 0.940), vec3(0.620, 0.920, 1.000), tint);
    vec3 threadPeri  = vec3(0.400, 0.340, 0.760);

    col = mix(threadPeach, threadIce, smoothstep(0.01, 0.09, v));
    col = mix(col, threadPeri, smoothstep(0.42, 0.88, v));
    col *= 0.78 + 0.22 * keyLight;
    col += 0.14 * rim * threadIce;

    float rootBlend = smoothstep(0.0, 0.03, v);
    float tailFade = pow(clamp(1.0 - smoothstep(0.56, 1.00, v), 0.0, 1.0), 1.32);
    alpha = (0.34 + 0.12 * keyLight + 0.08 * rim) * rootBlend * tailFade;

  #else
    // Softly lit amber-orange under-bell core
    col = mix(rimOrange, rimGold, 0.45 * keyLight + 0.35 * warmBounce) * (0.95 + 0.35 * bioPulse);
    alpha = (0.14 + 0.26 * smoothstep(0.0, 0.30, v)) * (1. - smoothstep(0.32, 0.96, v)) * smoothstep(0.0, 0.72, abs(n.z));
  #endif

  #if KIND < 2
    col += burst * vec3(0.24, 0.15, 0.06) * (0.35 + 0.65 * border);
  #endif

  if (abs(uHueShift) > 0.001) {
    col = max(vec3(0.0), rotateHue(col, uHueShift * 6.2831853));
  }
  col *= uGlowScale;
  gl_FragColor = vec4(col, clamp(alpha * mix(0.75, 1.0, uGlowScale), 0., 1.));
}
`;

const HALO_VERTEX_SHADER = /* glsl */ `
varying vec2 vUv;
void main() {
  vUv = uv;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}
`;

const HALO_FRAGMENT_SHADER = /* glsl */ `
varying vec2 vUv;
uniform float burst;

void main() {
  vec2 p = (vUv - 0.5) * 2.0;
  float r2 = dot(p, p);
  if (r2 > 1.0) discard;

  // Restrained atmospheric violet-teal halo + faint warm rim spill (preserves deep dark teal bell contrast)
  float outerMist = exp(-r2 * 4.2);
  float midAura   = exp(-r2 * 10.5);
  float innerCore = exp(-r2 * 22.0);
  float edgeMask  = smoothstep(1.0, 0.38, sqrt(r2));

  float upperMix = clamp(0.5 + 0.5 * p.y, 0.0, 1.0);
  vec3 outerTint = mix(vec3(0.04, 0.24, 0.42), vec3(0.32, 0.18, 0.64), upperMix);
  vec3 midTint   = mix(vec3(0.10, 0.52, 0.68), vec3(0.48, 0.28, 0.78), upperMix);
  vec3 coreTint  = mix(vec3(0.98, 0.44, 0.08), vec3(0.98, 0.66, 0.18), 0.45);

  float pulseBoost = 1.0 + burst * 0.65;
  vec3 col = outerTint * outerMist * 0.34
           + midTint   * midAura   * 0.28 * pulseBoost
           + coreTint  * innerCore * 0.32 * pulseBoost;

  float alpha = (outerMist * 0.11 + midAura * 0.08 * pulseBoost + innerCore * 0.09 * pulseBoost) * edgeMask;
  col *= edgeMask;

  gl_FragColor = vec4(col, clamp(alpha, 0.0, 0.24));
}
`;

export function createAuroraJellyfish({
  container,
  heroTrack = null,
  interactionHost = null,
  reducedMotion = false,
  animalScale = 1.0,
  homeXFactor = 0.47,
  homeYFactor = 0.22,
  beat1XFactor = 0.54,
  beat1YFactor = 0.48,
  baseHeading = 0.22,
  beat1Heading = 0.44,
  showHalo = true,
} = {}) {
  if (!container) {
    return { setBeatTarget: () => {}, destroy: () => {} };
  }

  const canvas = document.createElement("canvas");
  canvas.setAttribute("aria-hidden", "true");
  container.appendChild(canvas);

  const renderer = new THREE.WebGLRenderer({
    canvas,
    alpha: true,
    antialias: true,
    powerPreference: "high-performance",
  });
  renderer.setClearColor(0x000000, 0);

  const scene = new THREE.Scene();
  const camera = new THREE.OrthographicCamera(-2, 2, 3, -3, 0.1, 30);
  camera.position.z = 10;

  const animal = new THREE.Group();
  animal.scale.setScalar(animalScale);
  const steering = new THREE.Group();
  scene.add(steering);
  steering.add(animal);

  // Each station stores the spine position and a unit tangent in camera space.
  const stations = Array.from({ length: 21 }, () => new THREE.Vector4());
  const cycle = new THREE.Vector4();
  const pose = new THREE.Vector2();
  const impulse = { value: 0 };
  const time = { value: 0 };
  const domeOpacityGain = 0.96;

  const disposables = [];

  // Two-layer volumetric bioluminescent halo behind the bell — tracks position & pulses with each stroke
  const haloGeo = new THREE.PlaneGeometry(8.2, 8.2, 1, 1);
  const haloMat = new THREE.ShaderMaterial({
    vertexShader: HALO_VERTEX_SHADER,
    fragmentShader: HALO_FRAGMENT_SHADER,
    uniforms: { burst: impulse },
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
  const haloMesh = new THREE.Mesh(haloGeo, haloMat);
  haloMesh.position.set(0, 0.18, -2.6);
  haloMesh.renderOrder = -2;
  haloMesh.frustumCulled = false;
  haloMesh.visible = Boolean(showHalo);
  steering.add(haloMesh);
  disposables.push(haloGeo, haloMat);

  function surface(kind, x, y, count, order, side = THREE.DoubleSide) {
    const geometry = new THREE.PlaneGeometry(1, 1, x, y);
    const material = new THREE.ShaderMaterial({
      vertexShader: VERTEX_SHADER,
      fragmentShader: FRAGMENT_SHADER,
      defines: { KIND: kind },
      uniforms: {
        t: time,
        burst: impulse,
        spine: { value: stations },
        stroke: { value: cycle },
        pose: { value: pose },
        opacityGain: { value: domeOpacityGain },
        uHueShift: { value: hueShift },
        uGlowScale: { value: glowScale },
      },
      side,
      transparent: true,
      depthWrite: false,
    });
    material.forceSinglePass = true;
    const mesh = new THREE.InstancedMesh(geometry, material, count);
    mesh.frustumCulled = false;
    mesh.renderOrder = order;
    animal.add(mesh);
    disposables.push(geometry, material);
  }

  // Reference-matched mesh passes (translucent chiffon arms depth-sorted + 36 fine tentacles)
  surface(0, 168, 46, 1, 0, THREE.BackSide);
  surface(1, 116, 32, 1, 1, THREE.BackSide);
  surface(4, 52, 24, 1, 3);
  surface(2, 22, 210, 4, 2);
  surface(3, 6, 100, 36, 4);
  surface(1, 116, 32, 1, 5, THREE.FrontSide);
  surface(0, 168, 46, 1, 6, THREE.FrontSide);

  const V = THREE.Vector2;
  const { clamp, smoothstep } = THREE.MathUtils;
  const wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a));
  const relax = (rate, dt) => 1 - Math.exp(-rate * dt);

  const home = new V(2.9, 0.95);
  const pos = home.clone();
  const target = home.clone();
  const velocity = new V();
  const delta = new V();
  const axis = new V();
  const pointer = new V();
  const angles = new Float64Array(stations.length).fill(baseHeading);

  let currentBeat = 0;
  let restBaseHeading = baseHeading;
  let activePointerId = null;
  let mode = "rest";
  let last = performance.now();
  let linger = 0;
  let heading = baseHeading;
  let spin = 0;
  let phase = 0.78;
  let rate = 0.40;
  let waveFreqSmooth = 0.40;
  let strength = 0.74;
  let cue = 0;
  let restingHeading = heading;
  let reaction = 0;
  let turnDirection = 1;
  let settling = 0;
  let isOffscreen = false;
  let isActive = true;
  let destroyed = false;

  /* Compute Beat-Specific Sanctuary Coordinates Matched to Experience Studio Layout */
  function computeHomeForBeat(beatIdx) {
    const w = window.innerWidth;
    const right = camera.right;
    const top = camera.top;

    if (w <= 860) {
      return beatIdx === 1
        ? new V(right * 0.22, top * 0.46)
        : new V(right * 0.16, top * 0.24);
    }

    if (beatIdx === 1) {
      // Beat 2: Swim gracefully into the open upper-right quadrant, tilted cleanly clear of the 2-column narrative
      restBaseHeading = beat1Heading;
      return new V(right * beat1XFactor, top * beat1YFactor);
    }

    // Beat 1: Centerpiece in the right-hand open space framed over the subtle TTC outline glyph
    restBaseHeading = baseHeading;
    return new V(right * homeXFactor, top * homeYFactor);
  }

  function confine(p, insetX = 1.35, insetY = 1.35) {
    const x = Math.max(0.4, camera.right - insetX);
    const y = Math.max(0.4, camera.top - insetY);
    p.set(clamp(p.x, -x, x), clamp(p.y, -y, y));
  }

  function aim(p) {
    target.copy(p);
    confine(target, 1.45, 1.45);
    if (reducedMotion) {
      pos.copy(target);
      draw();
      return;
    }
    if (mode !== "swim") {
      reaction = mode === "coast" ? 0.06 : 0.12;
      cue = 0.65;
    }
    mode = "swim";
  }

  function goHome(urgent = false) {
    if (reducedMotion) {
      pos.copy(home);
      draw();
      return;
    }
    mode = "return";
    target.copy(home);
    reaction = urgent ? 0.02 : 0.08;
    if (urgent) cue = 0.65;
  }

  function setBeatTarget(beatIdx) {
    const nextBeat = beatIdx === 1 ? 1 : 0;
    if (nextBeat === currentBeat) return;
    currentBeat = nextBeat;
    home.copy(computeHomeForBeat(currentBeat));
    confine(home, 1.42, 1.35);

    if (reducedMotion) {
      pos.copy(home);
      target.copy(home);
      heading = restBaseHeading;
      angles.fill(heading);
      draw();
      return;
    }

    if (activePointerId === null) {
      goHome(true);
    }
  }

  function locate(e) {
    const r = canvas.getBoundingClientRect();
    return pointer.set(
      (2 * ((e.clientX - r.left) / Math.max(1, r.width)) - 1) * camera.right,
      (1 - 2 * ((e.clientY - r.top) / Math.max(1, r.height))) * camera.top
    );
  }

  /* Gentle Click/Drag Guidance on Open Hero Space (Never Blocks Nav, Buttons, or Text) */
  const hostEl = interactionHost || heroTrack;

  function isInteractiveTarget(el) {
    if (!el || typeof el.closest !== "function") return false;
    return Boolean(
      el.closest("button, a, input, select, textarea, .site-header, .es-hero-bottom-bar, .nav-dropdown")
    );
  }

  function onPointerDown(e) {
    if (activePointerId !== null || !e.isPrimary || e.button !== 0) return;
    if (isInteractiveTarget(e.target)) return;
    activePointerId = e.pointerId;
    cue = 0.65;
    aim(locate(e));
  }

  function onPointerMove(e) {
    if (activePointerId === e.pointerId) {
      aim(locate(e));
    }
  }

  function onPointerEnd(e) {
    if (e.pointerId !== activePointerId) return;
    if (e.type === "pointerup" && !isInteractiveTarget(e.target)) {
      aim(locate(e));
    }
    activePointerId = null;
  }

  function onBlur() {
    activePointerId = null;
  }

  if (hostEl) {
    hostEl.addEventListener("pointerdown", onPointerDown, { passive: true });
    window.addEventListener("pointermove", onPointerMove, { passive: true });
    window.addEventListener("pointerup", onPointerEnd, { passive: true });
    window.addEventListener("pointercancel", onPointerEnd, { passive: true });
    window.addEventListener("blur", onBlur);
  }

  function settle() {
    restingHeading = heading;
    settling = 0;
    if (mode === "return") {
      mode = "rest";
    } else {
      mode = "coast";
      linger = 3.2;
    }
  }

  function advance(dt) {
    time.value += dt;
    const t = time.value;
    reaction = Math.max(0, reaction - dt);
    cue = Math.max(0, cue - dt);

    if (mode === "coast" && activePointerId === null && (linger -= dt) <= 0) {
      goHome(false);
    }

    const navigating = mode === "swim" || mode === "return";
    delta.subVectors(target, pos);
    const dist = delta.length();
    const near = mode === "return" ? 0.34 : 0.30;
    if (navigating && dist < near) settle();

    const swimming = (mode === "swim" || mode === "return") && reaction === 0;
    settling += dt;

    let desired = heading;
    if (swimming) {
      desired = Math.atan2(delta.x, delta.y);
    } else if (mode === "rest") {
      desired = restBaseHeading + 0.075 * Math.sin(0.56 * t);
    } else if (mode === "coast") {
      desired = restingHeading + 0.08 * Math.sin(settling * 1.15);
    }

    let error = wrap(desired - heading);
    if (Math.abs(error) > 2.99) error = Math.abs(error) * turnDirection;
    else if (Math.abs(error) > 0.09) turnDirection = Math.sign(error);

    const old = heading;
    // Unhurried, fluid underwater steering (no abrupt whip-snapping on turns)
    const torque = 0.78 + 0.28 * smoothstep(phase, 0.04, 0.34) * (1 - smoothstep(phase, 0.34, 0.86));
    const limit = (swimming ? 1.28 : 0.76) * torque;
    const desiredSpin = clamp(1.85 * error, -limit, limit);
    spin += (desiredSpin - spin) * relax(3.4, dt);
    heading += spin * dt;
    axis.set(Math.sin(heading), Math.cos(heading));

    // Smooth continuous stroke frequency (NO sudden prepare frequency spike that causes tentacle snap!)
    const alignment = swimming ? smoothstep(Math.cos(wrap(desired - heading)), 0.08, 0.96) : 0;
    const closing = velocity.dot(axis);
    const remaining = dist - 0.65 * Math.max(0, closing);
    const power = alignment * smoothstep(remaining, 0.03, 1.35);
    const effort = swimming ? Math.max(power, Math.min(0.65, Math.abs(error) * 0.45)) : 0;

    const targetRate = 0.39 + 0.19 * effort + (cue > 0 ? 0.05 : 0);
    rate += (targetRate - rate) * relax(1.8, dt);
    waveFreqSmooth += (rate - waveFreqSmooth) * relax(1.1, dt);
    phase = (phase + rate * dt) % 1;

    strength += (0.76 + 0.28 * effort + (cue > 0 ? 0.08 : 0) - strength) * relax(3.2, dt);

    // Buoyant, fluid propulsion with gentle continuous glide (eliminates staccato start-stop stagger)
    const squeeze = smoothstep(phase, 0, 0.28) * (1 - smoothstep(phase, 0.28, 0.90));
    const jet = Math.sin(Math.PI * clamp((phase - 0.05) / 0.36, 0, 1)) ** 2;
    const recovery = 0.22 * Math.sin(Math.PI * clamp((phase - 0.38) / 0.44, 0, 1)) ** 2;
    const glideBias = 0.28 * power;
    const push = (jet + recovery + glideBias) * (5.8 * power + 0.68 * strength);

    velocity.addScaledVector(axis, (push - 0.14 * strength) * dt);
    velocity.multiplyScalar(Math.exp(-(1.28 + 0.26 * velocity.length()) * dt));
    pos.addScaledVector(velocity, dt);

    const pivot = swimming ? 0.24 * smoothstep(dist, 0.3, 1.08) : 0.12;
    pos.x += pivot * (axis.x - Math.sin(old));
    pos.y += pivot * (axis.y - Math.cos(old));

    if (mode === "rest") {
      // Gentle living figure-eight drift around the current Beat sanctuary
      const driftX = 0.20 * Math.sin(0.42 * t);
      const driftY = 0.15 * Math.cos(0.36 * t);
      pos.x += (home.x - pos.x + driftX) * dt * 0.62;
      pos.y += (home.y - pos.y + driftY) * dt * 0.62;
    }

    // Soft elastic boundary cushion instead of hard wall clipping
    const boundX = Math.max(0.4, camera.right - 1.32);
    const boundY = Math.max(0.4, camera.top - 1.24);
    if (Math.abs(pos.x) > boundX) {
      pos.x = Math.sign(pos.x) * boundX;
      velocity.x *= 0.4;
    }
    if (Math.abs(pos.y) > boundY) {
      pos.y = Math.sign(pos.y) * boundY;
      velocity.y *= 0.4;
    }

    cycle.set(phase, waveFreqSmooth, strength, spin * 0.52);
    impulse.value = squeeze * (0.14 + 0.26 * effort);

    // Silky fluid-drag 21-station spine propagation with soft-tanh curvature (zero tentacle snap!)
    angles[0] = heading;
    const maxBend = 0.138;
    for (let i = 1; i < angles.length; i++) {
      const lag = wrap(angles[i - 1] - angles[i]);
      const follow = Math.max(1.8, 5.4 + velocity.length() * 1.15 - 0.16 * i);
      const damped = lag * Math.exp(-follow * dt);
      const softLag = maxBend * Math.tanh(damped / maxBend);
      angles[i] = angles[i - 1] - softLag;
    }
  }

  function draw() {
    const t = time.value;
    const pitch = -0.23 + 0.06 * Math.sin(0.70 * t) - 0.06 * Math.abs(spin);
    const roll = 0.115 * t;
    pose.set(Math.cos(pitch), roll);
    animal.rotation.set(pitch, roll, 0);
    steering.rotation.z = -heading;
    steering.position.set(pos.x, pos.y, 0);

    let x = 0;
    let y = 0;
    for (let i = 0; i < angles.length; i++) {
      const sx = Math.sin(angles[i]);
      const sy = Math.cos(angles[i]);
      if (i) {
        x -= 0.1 * (sx + stations[i - 1].z);
        y -= 0.1 * (sy + stations[i - 1].w);
      }
      stations[i].set(x, y, sx, sy);
    }

    renderer.render(scene, camera);
  }

  function resize(initial = false) {
    const w = window.innerWidth;
    const hPx = Math.max(1, window.innerHeight);
    const aspect = w / hPx;

    const halfH = w <= 860 ? Math.max(4.85, 3.85 / aspect) : Math.max(4.55, 3.70 / aspect);
    Object.assign(camera, {
      left: -halfH * aspect,
      right: halfH * aspect,
      top: halfH,
      bottom: -halfH,
    });
    camera.updateProjectionMatrix();
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(w, hPx, false);

    home.copy(computeHomeForBeat(currentBeat));
    confine(home, 1.42, 1.35);

    if (initial) {
      pos.copy(home);
      target.copy(home);
      heading = restBaseHeading;
      angles.fill(heading);
    } else {
      confine(pos, 1.32, 1.24);
      confine(target, 1.45, 1.45);
      if (mode === "rest" || mode === "return") {
        target.copy(home);
      }
    }

    draw();
  }

  function animate(now) {
    if (destroyed || !isActive) return;

    if (heroTrack) {
      const rect = heroTrack.getBoundingClientRect();
      const off = rect.bottom < -40 || rect.top > window.innerHeight + 40;
      if (off) {
        isOffscreen = true;
        return;
      }
      if (isOffscreen) {
        isOffscreen = false;
        last = now;
      }
    }

    let dt = clamp((now - last) * 0.001, 0, 0.05);
    last = now;
    while (dt > 0) {
      const step = Math.min(dt, 1 / 120);
      advance(step);
      dt -= step;
    }
    draw();
  }

  cycle.set(phase, waveFreqSmooth, strength, 0);
  const onResize = () => resize(false);
  window.addEventListener("resize", onResize, { passive: true });
  resize(true);

  if (reducedMotion) {
    draw();
  } else {
    last = performance.now();
    renderer.setAnimationLoop(animate);
  }

  function setActive(active) {
    const next = Boolean(active);
    if (next === isActive || destroyed) return;
    isActive = next;
    if (!isActive) {
      renderer.setAnimationLoop(null);
    } else if (reducedMotion) {
      draw();
    } else {
      last = performance.now();
      renderer.setAnimationLoop(animate);
    }
  }

  function destroy() {
    destroyed = true;
    renderer.setAnimationLoop(null);
    window.removeEventListener("resize", onResize);
    if (hostEl) {
      hostEl.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerup", onPointerEnd);
      window.removeEventListener("pointercancel", onPointerEnd);
      window.removeEventListener("blur", onBlur);
    }
    disposables.forEach((d) => d.dispose());
    renderer.dispose();
    canvas.remove();
  }

  return { setBeatTarget, setActive, destroy };
}

/**
 * Abyssal Bioluminescent Electric-Blue & Royal-Violet Shaders
 * Matched 1:1 to user reference (self-lit glowing cyan/cobalt bell + velvety electric violet veil in dark sea)
 */
// Dedicated smooth glassy dome + soft wispy oral-arm veil geometry for Reference-Matched Abyssal Jellyfish
const ABYSSAL_VERTEX_SHADER = /* glsl */ `
uniform float t, burst;
uniform vec4 spine[21], stroke;
uniform vec2 pose;
varying vec2 st;
varying vec3 P;
const float tau = 6.2831853;

vec2 dir(float a) { return vec2(cos(a), sin(a)); }

float squeeze(float phase) {
  float f = fract(phase);
  return smoothstep(.0, .28, f) * (1. - smoothstep(.28, .90, f));
}

float pulse(float x) {
  return stroke.z * squeeze(stroke.x + (x - t) * stroke.y);
}

// Smooth glassy hemisphere dome with 20 delicate micro-flutes (matches real bioluminescent jellyfish photo!)
vec3 bell(float a, float v, float inner) {
  float side = cos(a - pose.y) * stroke.w * v * v;
  float c = stroke.z * squeeze(stroke.x - .11 * stroke.y * v * v + .045 * side);
  c *= 1. + .14 * side;
  float flute = cos(20. * a + .06 * sin(3. * a));
  float margin = pow(v, 5.5);
  // Smooth hemispherical dome that gently tucks inward at the rim
  float theta = v * 1.66;
  float r = 1.24 * pow(max(0.0001, sin(theta)), 0.84) * (1. - .13 * c * v * v - .062 * inner);
  r += smoothstep(.30, .96, v) * (.0075 * flute) - margin * (.052 * c + .028);
  float y = (0.94 + .088 * c) * cos(theta) - inner * (.20 - .17 * v * v)
    + margin * (.008 * flute + .010 * sin(2. * a + t * .6));
  return vec3(r * cos(a), y, r * sin(a));
}

// Soft, organic, wispy translucent central oral arms (velvety cloud veil, zero jagged zig-zags!)
vec3 arm(float a, float v, float i) {
  float b = i * tau * .25 + .42;
  float len = 3.25 + .45 * cos(i * 4.15 + .3);
  float h = v * len;
  float lag = h * 1.65 - .58 * t;
  float phase = lag + i * 3.1;
  float spread = (.035 + .105 * smoothstep(.18, 1.75, h) + .14 * v * v);
  vec2 axis = dir(b + .22 * sin(phase));
  vec2 q = axis * spread + v * vec2(.16 * sin(lag), .11 * cos(lag));
  q += v * .07 * dir(phase * 1.45 + i);
  float curl = h * 4.8 - .82 * t + i * 3.2 + .42 * sin(phase);
  q += dir(curl) * (.010 + .046 * v * v);
  float y = .34 - h + .28 * exp(-3.8 * h) - .055 * v * pulse(t - h * .24);
  float roll = b + .52 * h + .48 * sin(phase * 1.1);
  vec2 across = dir(roll), depth = dir(roll + tau * .25);
  float w = cos(a), side = sin(a);
  float softWave = sin(h * 11. + i * 2.1 - .85 * t + .9 * w);
  float taper = (.92 + .18 * smoothstep(0., .22, v)) * (1. - .58 * v) * sqrt(max(0., 1. - pow(v, 14.)));
  float width = .245 + .035 * softWave;
  q += taper * (across * w * width + depth * (.115 * side + .038 * softWave * abs(w)));
  return vec3(q.x, y, q.y);
}

varying float indexF;
varying vec3 smoothN;

void main() {
  st = uv;
  float u = uv.x, v = uv.y, a = tau * u;
  float i = float(gl_InstanceID);
  indexF = i;
  vec3 p;

  #if KIND < 2
    float layer = float(KIND);
    p = bell(a, v, layer);
    float s = max(.001, v);
    vec3 da = bell(a + .001, s, layer) - bell(a - .001, s, layer);
    vec3 dv = bell(a, s + .001, layer) - bell(a, s - .001, layer);
    smoothN = normalMatrix * normalize(cross(da, dv));
  #elif KIND == 2
    p = arm(a, v, i);
  #elif KIND == 3
    // 32 graceful, long, hair-thin trailing marginal filaments curving smoothly from the smooth bell rim
    float b = (i + 0.5) * tau / 32. + 0.03 * sin(i * 7.7);
    float h = v * (3.35 + .75 * sin(i * 11.31) + .35 * cos(i * 2.7));
    p = bell(b, 0.96, 0.0);
    float wave = h * 1.55 - t * .56 + i * 1.72;
    vec2 q = dir(b) * (.055 * sin(1.9 * h - .72 * t + i) - .14 + .10 * sin(wave * .52));
    q += vec2(.18 * sin(h * 1.25 - .75 * t) + .11 * sin(wave), .14 * cos(wave * .74));
    // Graceful organic tip curls like the reference photograph
    q += dir(3.6 * h + i * 2.3 - .65 * t) * (.014 + .095 * pow(v, 3.2));
    p.xz += q * (1. - exp(-h * 1.15)) + .12 * dir(b) * (pulse(t - .16) - pulse(t - .16 - h * .28));
    p.y += -h + .10 * v * sin(wave * .62);
    p.xz += dir(a) * (.0048 + .0016 * cos(i * 5.9)) * (1. - .64 * v);
  #else
    // Soft luminous glowing bell core under the crown
    float r = (.32 + .04 * cos(4. * a)) * (.72 + .42 * cos(v * 3.14)) * (.94 + .06 * pulse(t));
    p = vec3(r * cos(a), .46 - .56 * v, r * sin(a));
  #endif

  P = (modelViewMatrix * vec4(p, 1.)).xyz;

  #if KIND == 2 || KIND == 3
    float lengthDown = clamp(-p.y - .46, 0., 4.25);
    float waveDelay = lengthDown * .19;
    float stretch = .078 * smoothstep(.0, 2.9, lengthDown) * (pulse(t) - pulse(t - waveDelay));
    float station = clamp(lengthDown * 4.8, 0., 19.99);
    int j = int(floor(station));
    vec4 frame = mix(spine[j], spine[j + 1], fract(station));
    vec2 tangent = normalize(frame.zw);
    vec2 head = spine[0].zw;
    vec2 origin = modelViewMatrix[3].xy;
    vec2 d = P.xy - origin;
    vec2 local = vec2(dot(d, vec2(head.y, -head.x)), dot(d, head) + lengthDown * pose.x);
    P.xy = origin + frame.xy * pose.x + local.x * vec2(tangent.y, -tangent.x) + (local.y - stretch) * tangent;
  #endif

  gl_Position = projectionMatrix * vec4(P, 1.);
}
`;

// Dedicated Reference-Matched Abyssal Bioluminescent Shader (for Home Ocean Stage 3 Dark Sea)
// Strictly self-lit translucent glass-cyan dome + glowing electric-blue inner cavity + velvety violet oral veil
const ABYSSAL_FRAGMENT_SHADER = /* glsl */ `
varying vec2 st;
varying vec3 P;
varying float indexF;
varying vec3 smoothN;
uniform float opacityGain, burst, uHueShift, uGlowScale;

float sq(float x) { return x * x; }

vec3 rotateHue(vec3 col, float angle) {
  const vec3 k = vec3(0.57735, 0.57735, 0.57735);
  float c = cos(angle);
  return col * c + cross(k, col) * sin(angle) + k * dot(k, col) * (1.0 - c);
}

void main() {
  #if KIND < 2
    vec3 n = normalize(smoothN) * (gl_FrontFacing ? 1. : -1.);
  #else
    vec3 n = normalize(cross(dFdx(P), dFdy(P)));
  #endif

  float rim = sq(1. - abs(n.z));
  float keyLight = max(0., dot(n, normalize(vec3(.22, .84, .50))));
  float innerGlow = max(0., dot(n, normalize(vec3(0., -.58, .82))));
  float gleam = pow(max(0., dot(n, normalize(vec3(.18, .72, .67)))), 26.) * 0.28;

  float u = st.x, v = st.y, a = u * 6.2831853;
  float grain = fract(sin(dot(floor(st * vec2(1600., 600.)), vec2(12.9898, 78.233))) * 43758.54);

  // Reference Photo Exact Palette: luminous ice-cyan crown -> glassy periwinkle-blue bell -> electric sky-cyan cavity -> velvety royal-violet veil
  vec3 crownIce      = vec3(0.760, 0.960, 1.000);
  vec3 crownCyan     = vec3(0.120, 0.780, 1.000);
  vec3 bellTranslucent = vec3(0.180, 0.380, 0.960);
  vec3 bellGlass     = vec3(0.380, 0.620, 1.000);
  vec3 cavityElectric = vec3(0.060, 0.680, 1.000);
  vec3 rimCrisp      = vec3(0.160, 0.860, 1.000);
  vec3 ribDark       = vec3(0.050, 0.140, 0.520);

  float bioPulse = 1.0 + burst * 0.65;
  vec3 col;
  float alpha;

  #if KIND < 2
    // 20 delicate radial canals running vertically down the glassy translucent dome (exact match to photo!)
    float ribPhase = 20. * a + 0.06 * sin(v * 3.5);
    float ribCos   = 0.5 + 0.5 * cos(ribPhase);
    float ribLine  = pow(ribCos, 24.) * smoothstep(0.16, 0.36, v);

    float crownBand = exp(-sq((v - 0.22) / 0.14));
    float upperGlow = 1.0 - smoothstep(0.06, 0.48, v);
    float rimBand   = smoothstep(0.76, 0.98, v);
    float border    = smoothstep(0.92, 1.00, v);

    #if KIND == 1
      // Luminous electric sky-blue glowing under-bell cavity illuminating the central column
      col = mix(vec3(0.10, 0.34, 0.96), cavityElectric * 1.18, smoothstep(0.18, 0.88, v));
      col += crownIce * (0.28 * rimBand + 0.32 * innerGlow) * bioPulse;
      col *= 1.0 - 0.28 * ribLine;
      alpha = opacityGain * (0.34 + 0.32 * rim + 0.34 * rimBand + 0.24 * upperGlow) * smoothstep(0.0, 0.55, abs(n.z));
    #else
      // Outer glassy bell: radiant ice-cyan crown band -> translucent sapphire-periwinkle panels -> electric cyan margin
      vec3 body = mix(bellTranslucent, bellGlass, 0.32 + 0.44 * keyLight + 0.38 * rim);
      body = mix(body, crownCyan, upperGlow * 0.78 + crownBand * 0.72);
      body = mix(body, crownIce, crownBand * (0.64 + 0.26 * keyLight) * bioPulse);
      body = mix(body, rimCrisp, rimBand * 0.82);
      body = mix(body, ribDark, ribLine * 0.36);
      body += rimCrisp * (0.26 * border + 0.28 * rim) * bioPulse;
      body += crownIce * (0.24 * crownBand + gleam) * bioPulse + 0.012 * grain;
      col = body;
      alpha = opacityGain * (0.32 + 0.46 * rim + 0.48 * crownBand + 0.40 * rimBand + 0.24 * border);
    #endif

  #elif KIND == 2
    // Soft, velvety, translucent electric-violet & royal-indigo central oral veil (no harsh jagged magenta stripes!)
    float veilSoft = 0.55 + 0.45 * abs(cos(a));
    float coreDensity = pow(clamp(1.0 - abs(sin(a)), 0.0, 1.0), 1.6);

    vec3 rootIceViolet = vec3(0.600, 0.780, 1.000);
    vec3 coreViolet    = vec3(0.320, 0.140, 1.000);
    vec3 innerCobalt   = vec3(0.160, 0.240, 0.980);
    vec3 deepAbyssBlue = vec3(0.090, 0.060, 0.620);

    vec3 armCol = mix(deepAbyssBlue, coreViolet, 0.45 + 0.40 * coreDensity + 0.25 * keyLight);
    armCol = mix(armCol, innerCobalt, 0.28 * rim + 0.22 * smoothstep(0.55, 0.95, v));
    armCol = mix(rootIceViolet, armCol, smoothstep(0.02, 0.26, v));
    armCol += vec3(0.24, 0.12, 0.84) * exp(-v * 2.0) * 0.32 * bioPulse;
    col = armCol;

    float armRoot = smoothstep(0.0, 0.08, v);
    float armTailFade = pow(clamp(1.0 - smoothstep(0.68, 1.00, v), 0.0, 1.0), 1.55);
    alpha = (0.22 + 0.30 * coreDensity + 0.16 * veilSoft + 0.16 * rim) * armRoot * armTailFade;

  #elif KIND == 3
    // 32 delicate, long, dark-cobalt & electric-blue trailing filaments fading softly into the dark ocean
    float tint = 0.5 + 0.5 * cos(indexF * 2.1);
    vec3 threadCyan   = vec3(0.140, 0.620, 1.000);
    vec3 threadCobalt = mix(vec3(0.100, 0.240, 0.920), vec3(0.240, 0.160, 0.900), tint);
    vec3 threadIndigo = vec3(0.120, 0.060, 0.560);

    col = mix(threadCyan, threadCobalt, smoothstep(0.01, 0.18, v));
    col = mix(col, threadIndigo, smoothstep(0.45, 0.92, v));
    col *= 0.80 + 0.26 * keyLight;
    col += 0.14 * rim * threadCyan * bioPulse;

    float rootBlend = smoothstep(0.0, 0.025, v);
    float tailFade = pow(clamp(1.0 - smoothstep(0.56, 1.00, v), 0.0, 1.0), 1.38);
    alpha = (0.44 + 0.16 * keyLight + 0.10 * rim) * rootBlend * tailFade;

  #else
    // Luminous pearlescent ice-white/lavender inner bell heart (exact glowing center seen through dome in photo!)
    col = mix(vec3(0.46, 0.42, 1.00), vec3(0.82, 0.95, 1.00), 0.58 + 0.32 * keyLight) * (1.02 + 0.28 * bioPulse);
    alpha = (0.28 + 0.38 * smoothstep(0.0, 0.32, v)) * (1. - smoothstep(0.36, 0.95, v)) * smoothstep(0.0, 0.68, abs(n.z));
  #endif

  #if KIND < 2
    col += burst * vec3(0.08, 0.24, 0.42) * (0.4 + 0.6 * border);
  #endif

  if (abs(uHueShift) > 0.001) {
    col = max(vec3(0.0), rotateHue(col, uHueShift * 6.2831853));
  }
  col *= uGlowScale;
  gl_FragColor = vec4(col, clamp(alpha * mix(0.75, 1.0, uGlowScale), 0., 1.));
}
`;

// Whisper-soft inner aura only (NO torch-light outer flare!)
const ABYSSAL_HALO_FRAG = /* glsl */ `
varying vec2 vUv;
uniform float burst, uHueShift, uGlowScale;
void main() {
  vec2 p = (vUv - 0.5) * 2.0;
  float r2 = dot(p, p);
  if (r2 > 1.0) discard;
  float edgeMask = smoothstep(1.0, 0.45, sqrt(r2));
  float core = exp(-r2 * 22.0);
  vec3 tint = vec3(0.14, 0.58, 0.96);
  if (abs(uHueShift) > 0.001) {
    const vec3 k = vec3(0.57735, 0.57735, 0.57735);
    float a = uHueShift * 6.2831853;
    tint = max(vec3(0.0), tint * cos(a) + cross(k, tint) * sin(a) + k * dot(k, tint) * (1.0 - cos(a)));
  }
  vec3 col = tint * core * (0.09 + 0.04 * burst) * uGlowScale;
  col *= edgeMask * edgeMask;
  float alpha = core * 0.055 * edgeMask * edgeMask * uGlowScale;
  gl_FragColor = vec4(col, clamp(alpha, 0.0, 0.06));
}
`;

// Dedicated Reference-Matched Photographic Translucent Jellyfish Shader (for Section 2 over 100B2B.webp)
// 1:1 match to user reference:
// - Outer dome: frosted powder-blue top -> milky pearlescent translucent center -> berry rose-pink scalloped margin
// - Inner dome & core: rich magenta-rose inner band glowing softly through the frosted dome
// - Center oral arms: milky blush-white translucent silk-jelly with warm apricot-coral folds & crisp coral-red ruffled edges
// - Tentacles: delicate hair-fine coral-rose filaments fading softly into pale blush mist
const SKY_JELLY_FRAGMENT_SHADER = /* glsl */ `
varying vec2 st;
varying vec3 P;
varying float indexF;
varying vec3 smoothN;
uniform float opacityGain, burst, uHueShift, uGlowScale;

float sq(float x) { return x * x; }

vec3 rotateHue(vec3 col, float angle) {
  const vec3 k = vec3(0.57735, 0.57735, 0.57735);
  float c = cos(angle);
  return col * c + cross(k, col) * sin(angle) + k * dot(k, col) * (1.0 - c);
}

void main() {
  #if KIND < 2
    vec3 n = normalize(smoothN) * (gl_FrontFacing ? 1. : -1.);
  #else
    vec3 n = normalize(cross(dFdx(P), dFdy(P))) * (gl_FrontFacing ? 1. : -1.);
  #endif

  vec3 viewDir = normalize(-P);
  vec3 keyDir  = normalize(vec3(0.28, 0.78, 0.56));
  vec3 fillDir = normalize(vec3(-0.38, -0.25, 0.89));
  vec3 halfKey = normalize(keyDir + viewDir);

  float rim = sq(1. - abs(n.z));
  float fresnel = pow(clamp(1.0 - abs(dot(n, viewDir)), 0.0, 1.0), 2.0);
  float keyLight = max(0., dot(n, keyDir));
  float wrapLight = clamp((dot(n, keyDir) + 0.58) / 1.58, 0.0, 1.0);
  float backScatter = pow(clamp(dot(-n, keyDir) * 0.62 + 0.38, 0.0, 1.0), 1.6);
  float fillLight = max(0., dot(n, fillDir));
  float wetSheen = pow(max(0., dot(n, halfKey)), 14.0) * 0.20;
  float wetGlint = pow(max(0., dot(n, halfKey)), 44.0) * 0.34;

  float u = st.x, v = st.y, a = u * 6.2831853;
  float grain = fract(sin(dot(floor(st * vec2(1600., 600.)), vec2(12.9898, 78.233))) * 43758.54);
  float bioPulse = 1.0 + burst * 0.35;

  // Dome Gradient: #28a8fc top -> baby blue mid -> dark purple-blue lower scalloped rim
  vec3 domeTopBlue    = vec3(0.157, 0.659, 0.988); // #28a8fc
  vec3 domeLightBlue  = vec3(0.600, 0.865, 0.990); // baby blue
  vec3 domePearlWhite = vec3(0.955, 0.975, 0.995);
  vec3 domeRibBlue    = vec3(0.095, 0.480, 0.820);
  vec3 domeLavender   = vec3(0.280, 0.240, 0.680); // dark purple-blue blend
  vec3 domeRosePink   = vec3(0.210, 0.160, 0.580); // dark purple-blue lower rim
  vec3 domeRubyEdge   = vec3(0.140, 0.100, 0.460); // deep indigo-violet edge

  vec3 innerMagenta   = vec3(0.180, 0.120, 0.520);
  vec3 innerRoseGlow  = vec3(0.290, 0.240, 0.720);
  vec3 innerPearlPink = vec3(0.680, 0.700, 0.960);

  vec3 col;
  float alpha;

  #if KIND < 2
    // 14 soft sculpted radial lobes matching the reference umbrella flutes
    float ribPhase = 14. * a + 0.10 * sin(v * 3.2);
    float ribCos   = 0.5 + 0.5 * cos(ribPhase);
    float ribGroove = pow(1.0 - ribCos, 5.5) * smoothstep(0.10, 0.32, v);
    float ribCrest  = pow(ribCos, 2.2) * smoothstep(0.14, 0.45, v);

    float topMask    = 1.0 - smoothstep(0.18, 0.62, v);
    float centerGlow = exp(-sq((v - 0.54) / 0.20)) * (1.0 - 0.55 * rim);
    float pinkZone   = smoothstep(0.70, 0.98, v);
    float rimLine    = smoothstep(0.92, 1.00, v);

    #if KIND == 1
      // Inner dome: #28a8fc upper -> baby blue mid -> lighter pink band near lower rim
      float innerBand = smoothstep(0.58, 0.94, v);
      vec3 innerCol = mix(domeTopBlue, domeLightBlue, smoothstep(0.14, 0.58, v));
      innerCol = mix(innerCol, innerRoseGlow, smoothstep(0.48, 0.86, v) * 0.62);
      innerCol = mix(innerCol, innerMagenta, innerBand * (0.48 + 0.18 * rim));
      innerCol = mix(innerCol, innerPearlPink, centerGlow * 0.34 + wetSheen * 0.45);
      innerCol *= 1.0 - 0.12 * ribGroove;
      col = innerCol * bioPulse;
      alpha = opacityGain * (0.28 + 0.28 * innerBand + 0.22 * rim + 0.16 * rimLine) * smoothstep(0.0, 0.44, abs(n.z));
    #else
      // Outer dome: #28a8fc top -> baby blue mid -> current rose-pink scalloped bottom rim
      vec3 body = mix(domeLightBlue, domeTopBlue, topMask * (0.86 + 0.14 * rim));
      // Soft pearlescent highlight through the baby-blue midsection
      body = mix(body, domePearlWhite, centerGlow * (0.42 + 0.20 * wrapLight));
      // Current rose-lavender -> soft pink band at the scalloped bottom rim
      vec3 lowerTint = mix(domeLavender, domeRosePink, smoothstep(0.72, 0.98, v));
      body = mix(body, lowerTint, pinkZone * (0.64 + 0.16 * rim));
      // Subtle sculpted flute grooves (baby-blue across most of dome, soft rose only near bottom edge)
      vec3 grooveCol = mix(domeRibBlue, domeRubyEdge, smoothstep(0.68, 0.96, v));
      body = mix(body, grooveCol, ribGroove * (0.36 + 0.16 * rim));
      // Raised frosted milky lobe highlights
      body = mix(body, domePearlWhite, ribCrest * 0.18 * (1.0 - 0.55 * rimLine));
      // Soft rose hairline along the very scalloped bottom rim
      body = mix(body, domeRubyEdge, rimLine * 0.58);
      // Frosted outer silhouette edge & soft gelatinous specular sheen
      vec3 rimEdgeCol = mix(domeRibBlue * 0.88, domeRubyEdge, smoothstep(0.72, 0.96, v));
      body = mix(body, rimEdgeCol, pow(fresnel, 2.6) * 0.38);
      body += vec3(0.98, 0.99, 1.00) * (wetSheen * 0.55 + wetGlint * 0.65) + 0.008 * grain;
      col = body;
      alpha = opacityGain * (0.36 + 0.36 * fresnel + 0.20 * pinkZone + 0.22 * ribGroove + 0.22 * rimLine);
    #endif

  #elif KIND == 2
    // Center hanging oral arms: translucent milky blush-white & soft apricot-peach ruffled silk-jelly
    // (reduced red for a softer, airier translucent jelly feel)
    float lip = pow(abs(cos(a)), 2.6);
    float edgeFine = pow(abs(cos(a)), 7.5);
    float outerLip = smoothstep(0.45, 0.95, abs(cos(a)));

    vec3 milkyBlush    = vec3(0.860, 0.945, 0.998); // airy ice baby blue
    vec3 warmCream     = vec3(0.760, 0.900, 0.995); // light baby blue
    vec3 apricotCoral  = vec3(0.600, 0.825, 0.985); // soft baby blue mid
    vec3 salmonFold    = vec3(0.450, 0.720, 0.955); // deeper baby blue fold
    vec3 rootRose      = vec3(0.320, 0.720, 0.980);
    vec3 coralRimRed   = vec3(0.157, 0.659, 0.988); // #28a8fc

    // Soft translucent milky-blush panels warming into peach-salmon in deeper folds
    vec3 bodyCol = mix(salmonFold, apricotCoral, 0.38 + 0.44 * wrapLight + 0.20 * fillLight);
    bodyCol = mix(bodyCol, warmCream, clamp(0.42 * wrapLight + 0.30 * backScatter, 0.0, 0.84));
    // Translucent milky-white sheen across thin flat ruffled lobes
    bodyCol = mix(bodyCol, milkyBlush, (1.0 - outerLip) * (0.50 + 0.32 * backScatter));
    // Gentle rose-peach flush near the top bell attachment
    bodyCol = mix(bodyCol, rootRose, exp(-v * 5.2) * (0.38 + 0.20 * lip));
    // Softer coral-blush lining on outer ruffled lips & folds (less red)
    bodyCol = mix(bodyCol, coralRimRed, clamp(edgeFine * 0.64 + lip * fresnel * 0.42, 0.0, 0.72));
    // Soft organic jelly translucency specular & fine cellular texture
    bodyCol += vec3(1.00, 0.97, 0.96) * (wetSheen * 0.44 + wetGlint * 0.42) + 0.012 * grain;
    col = bodyCol;

    float armRoot = smoothstep(0.0, 0.06, v);
    float armTailFade = pow(clamp(1.0 - smoothstep(0.78, 1.00, v), 0.0, 1.0), 1.25);
    alpha = (0.34 + 0.32 * lip + 0.20 * edgeFine + 0.20 * fresnel) * armRoot * armTailFade;

  #elif KIND == 3
    // 36 ultra-fine very light blue trailing filaments fading gently toward tips
    float tint = 0.5 + 0.5 * cos(indexF * 2.1);
    vec3 threadTop       = mix(vec3(0.720, 0.880, 0.980), vec3(0.800, 0.920, 0.995), tint);
    vec3 threadLightBlue = vec3(0.840, 0.935, 1.000);

    col = mix(threadTop, threadLightBlue, smoothstep(0.05, 0.45, v));

    float rootBlend = smoothstep(0.0, 0.025, v);
    float tailFade = pow(clamp(1.0 - smoothstep(0.58, 1.00, v), 0.0, 1.0), 1.30);
    alpha = (0.68 + 0.16 * (1.0 - v)) * rootBlend * tailFade;

  #else
    // Softer glowing rose-pink heart inside the lower-center dome
    col = mix(innerMagenta, innerRoseGlow, 0.55 + 0.35 * wrapLight) * (1.0 + 0.16 * bioPulse);
    alpha = (0.24 + 0.28 * smoothstep(0.0, 0.32, v)) * (1. - smoothstep(0.38, 0.94, v)) * smoothstep(0.0, 0.58, abs(n.z));
  #endif

  if (abs(uHueShift) > 0.001) {
    col = max(vec3(0.0), rotateHue(col, uHueShift * 6.2831853));
  }
  col *= uGlowScale;
  gl_FragColor = vec4(col, clamp(alpha * mix(0.75, 1.0, uGlowScale), 0., 1.));
}
`;

const SKY_JELLY_HALO_FRAG = /* glsl */ `
varying vec2 vUv;
uniform float burst, uHueShift, uGlowScale;
void main() {
  vec2 p = (vUv - 0.5) * 2.0;
  float r2 = dot(p, p);
  if (r2 > 1.0) discard;
  float edgeMask = smoothstep(1.0, 0.48, sqrt(r2));
  float core = exp(-r2 * 22.0);
  vec3 tint = mix(vec3(0.98, 0.72, 0.80), vec3(0.86, 0.94, 0.99), smoothstep(-0.2, 0.5, p.y));
  vec3 col = tint * core * (0.06 + 0.03 * burst) * uGlowScale;
  col *= edgeMask * edgeMask;
  float alpha = core * 0.035 * edgeMask * edgeMask * uGlowScale;
  gl_FragColor = vec4(col, clamp(alpha, 0.0, 0.04));
}
`;

/**
 * Embedded 3D Aurora Jellyfish group for mounting directly inside
 * a shared Three.js PerspectiveCamera scene (Home Ocean Stage 3).
 * Supports biological propulsion synced with createJellyGuide + Abyssal Bioluminescence.
 */
export function createAuroraJellyfishEmbedded({
  scale = 1.05,
  position = [-0.14, 1.12, 25.8],
  rotationY = Math.PI,
  baseHeading = 0.14,
  theme = "abyssal-blue",
  hueShift = 0.0,
  glowScale = 1.0,
  phaseOffset = 0.78,
} = {}) {
  const root = new THREE.Group();
  root.position.set(position[0], position[1], position[2]);
  root.rotation.y = rotationY;

  const steering = new THREE.Group();
  const animal = new THREE.Group();
  animal.scale.setScalar(scale);
  root.add(steering);
  steering.add(animal);

  const stations = Array.from({ length: 21 }, () => new THREE.Vector4());
  const cycle = new THREE.Vector4(phaseOffset, 0.39, 0.76, 0);
  const pose = new THREE.Vector2(1, 0);
  const impulse = { value: 0 };
  const time = { value: 0 };
  const domeOpacityGain = 0.98;
  const disposables = [];

  // Very subtle tight inner glow only (keeps dark sea clean with zero torch-light flare)
  const haloSize = theme === "abyssal-blue" || theme === "sky-jelly" ? 2.8 : 7.6;
  const haloFrag =
    theme === "sky-jelly"
      ? SKY_JELLY_HALO_FRAG
      : theme === "abyssal-blue"
      ? ABYSSAL_HALO_FRAG
      : HALO_FRAGMENT_SHADER;
  const haloGeo = new THREE.PlaneGeometry(haloSize, haloSize, 1, 1);
  const haloMat = new THREE.ShaderMaterial({
    vertexShader: HALO_VERTEX_SHADER,
    fragmentShader: haloFrag,
    uniforms: { burst: impulse, uHueShift: { value: hueShift }, uGlowScale: { value: glowScale } },
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
  const haloMesh = new THREE.Mesh(haloGeo, haloMat);
  haloMesh.position.set(0, 0.12, -1.6);
  haloMesh.renderOrder = 8;
  haloMesh.frustumCulled = false;
  steering.add(haloMesh);
  disposables.push(haloGeo, haloMat);

  // ALWAYS keep our original sculpted jellyfish model (VERTEX_SHADER); update materials & color only!
  const vertShader = VERTEX_SHADER;
  const fragShader =
    theme === "sky-jelly"
      ? SKY_JELLY_FRAGMENT_SHADER
      : theme === "abyssal-blue"
      ? ABYSSAL_FRAGMENT_SHADER
      : FRAGMENT_SHADER;

  function surface(kind, x, y, count, order, side = THREE.DoubleSide) {
    const geometry = new THREE.PlaneGeometry(1, 1, x, y);
    const material = new THREE.ShaderMaterial({
      vertexShader: vertShader,
      fragmentShader: fragShader,
      defines: { KIND: kind },
      uniforms: {
        t: time,
        burst: impulse,
        spine: { value: stations },
        stroke: { value: cycle },
        pose: { value: pose },
        opacityGain: { value: domeOpacityGain },
        uHueShift: { value: hueShift },
        uGlowScale: { value: glowScale },
      },
      side,
      transparent: true,
      depthWrite: false,
    });
    material.forceSinglePass = true;
    const mesh = new THREE.InstancedMesh(geometry, material, count);
    mesh.frustumCulled = false;
    mesh.renderOrder = order;
    animal.add(mesh);
    disposables.push(geometry, material);
  }

  surface(0, 168, 46, 1, 10, THREE.BackSide);
  surface(1, 116, 32, 1, 11, THREE.BackSide);
  surface(4, 52, 24, 1, 13);
  surface(2, 22, 210, 4, 12);
  surface(3, 6, 100, 36, 14);
  surface(1, 116, 32, 1, 15, THREE.FrontSide);
  surface(0, 168, 46, 1, 16, THREE.FrontSide);

  const { smoothstep } = THREE.MathUtils;
  const wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a));
  const angles = new Float64Array(stations.length).fill(baseHeading);
  let phase = 0.78;
  let heading = baseHeading;

  function update(t, dt, swim = null) {
    time.value = t;
    const effort = swim?.effort ?? 0;
    const speed = swim?.speed ?? 0;
    const spin = swim?.spin ?? 0;
    const waveFreq = swim?.waveFreq ?? 0.39;
    const strength = swim?.strength ?? 0.76;

    if (swim && typeof swim.phase === "number") {
      phase = swim.phase;
    } else {
      phase = (phase + 0.39 * dt) % 1;
    }

    const squeeze = swim?.squeeze ?? (smoothstep(phase, 0, 0.28) * (1 - smoothstep(phase, 0.28, 0.90)));
    cycle.set(phase, waveFreq, strength, spin * 0.52);
    impulse.value = squeeze * (0.16 + 0.28 * effort);

    heading = swim ? swim.heading : baseHeading + 0.075 * Math.sin(0.56 * t);
    const pitch = -0.23 + 0.06 * Math.sin(0.70 * t) - 0.06 * Math.abs(spin);
    const roll = 0.115 * t;
    pose.set(Math.cos(pitch), roll);
    animal.rotation.set(pitch, roll, 0);
    steering.rotation.z = -heading;

    if (swim) {
      steering.position.set(swim.x / Math.max(0.1, root.scale.x), swim.y / Math.max(0.1, root.scale.y), 0);
    } else {
      steering.position.set(0.22 * Math.sin(0.42 * t), 0.16 * Math.cos(0.36 * t), 0);
    }

    // Silky 21-station fluid spine lag with soft tanh bend (identical to original aurora-jellyfish.js)
    angles[0] = heading;
    const maxBend = 0.138;
    for (let i = 1; i < angles.length; i++) {
      const lag = wrap(angles[i - 1] - angles[i]);
      const follow = Math.max(1.8, 5.4 + speed * 1.15 - 0.16 * i);
      const damped = lag * Math.exp(-follow * dt);
      angles[i] = angles[i - 1] - maxBend * Math.tanh(damped / maxBend);
    }

    let x = 0;
    let y = 0;
    for (let i = 0; i < angles.length; i++) {
      const sx = Math.sin(angles[i]);
      const sy = Math.cos(angles[i]);
      if (i) {
        x -= 0.1 * (sx + stations[i - 1].z);
        y -= 0.1 * (sy + stations[i - 1].w);
      }
      stations[i].set(x, y, sx, sy);
    }
  }

  update(0, 0.016);

  function dispose() {
    disposables.forEach((d) => d.dispose());
  }

  return { group: root, steering, update, dispose, impulse };
}
