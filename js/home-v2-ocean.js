import { createCavern } from "./cavern.js?v=20261223l";
import { makeGlyphCanvas, glyphScaleForView } from "./ocean-details.js?v=20261220h";
import * as THREE from "three";
import { createAuroraJellyfishEmbedded } from "./aurora-jellyfish.js?v=20261221a";

/**
 * Home v2 — Continuous 3D Underwater World (Based on Ocean.html, Enhanced for TTC)
 * --------------------------------------------------------------------------------
 * - Full-360° singularity-free WebGL2 volumetric ocean shader supporting real
 *   90° and 180° 3D camera rotations:
 *     * 0°   (Hero Beat 1 -> Beat 2): Dark ocean -> Volumetric sunlight column,
 *            39 boid-flocking 3D fish gathering smoothly on the right, and a very
 *            subtle TTC Outline Glyph fading in physically BEHIND the fishes
 *     * 90°  (The Idea): Smooth 90° camera rotation into darker tranquil water
 *     * 180° (Three Audiences): Second 90° rotation into illuminated cyan water
 *            framed for our bioluminescent TTC 3D Jellyfish
 * - Fine-tuned gentle, organic mouse interaction with the fishes (calm wake &
 *   soft curiosity without erratic fast darting)
 */

const T = THREE;
const { sin, cos, sqrt, pow, PI } = Math;

// 360°-safe volumetric ocean ray shader (supports real 0° -> 90° -> 180° camera yaw!)
const OCEAN_BEAM_FRAG = /* glsl */ `
uniform float time, sun, sun2, ambientOcean, face1, face2, aspect, v2Floor, v3Cave, camTurn;
uniform vec3 jellyGlow;
uniform sampler2D field, cavernFloorTex;
uniform mat4 eye, invP;
varying vec2 v;

float rand2(vec2 p) {
  return fract(52.982 * fract(dot(p, vec2(0.06711056, 0.00583715))));
}

vec2 N(vec2 p) {
  return texture2D(field, p * 0.0625).rg - 0.5;
}

float surface(vec2 x) {
  float t = time * 0.54;
  vec2 q = x * vec2(0.76, 0.91);
  vec2 a = N(q - 0.44 * t) + 0.47 * N(q * 2.17 + 0.56 * t);
  return a.x + 0.31 * N(q * 3.95 + a * 0.96 - t).y + 0.095 * N(q * 8.87 + a * 1.8 + t).x + 0.045 * N(q * 16.4 - t).y;
}

float lace(vec2 p) {
  float t = time * 0.18;
  vec2 warp = N(p * 0.86 + 0.44 * t) * 0.72 + 0.22 * N(p * 2.79 - 0.32 * t);
  vec2 a = N(p * 1.93 + warp + t * 0.34) + 0.29 * N(p * 3.71 - t * 0.67 + warp);
  vec2 b = N(p * 1.54 - warp - t * 0.48) + 0.23 * N(p * 4.15 + t * 0.53 - warp);
  vec2 g = abs(a + b * 0.69);
  return 0.13 + 0.87 * exp(-9.8 * g.x) + 0.68 * exp(-10.1 * g.y) + 0.64 * exp(-14.0 * abs(a.x - a.y + b.y));
}

// Compute volumetric shaft contribution for a world-space column at targetXZ (singularity-free in 360°)
vec3 evalShaft(vec3 o, vec3 d, vec2 targetXZ, float shaftSun, float depth, float uvY, float t, out float outRoom, out float outBeam, out float outX) {
  vec2 toShaft = targetXZ - o.xz;
  float shaftDist = length(toShaft);
  vec2 fwdXZ = toShaft / max(0.001, shaftDist);
  vec2 rightXZ = vec2(-fwdXZ.y, fwdXZ.x);

  float align = dot(d.xz, fwdXZ);
  float facing = smoothstep(0.18, 0.72, align);

  // Lateral offset along ray at shaft distance (safe even when ray points 90° away!)
  float projDist = shaftDist / max(0.35, align);
  vec2 hitXZ = o.xz + d.xz * projDist;
  float lat = dot(hitXZ - targetXZ, rightXZ);

  float X = lat - 0.32 + 0.17 * (depth - 0.25) * 8.0;
  float room = exp(-0.067 * X * X) * facing;
  float beam = exp(-0.095 * X * X) * facing;
  outRoom = room;
  outBeam = beam;
  outX = X;

  float axis = X / (1.0 + depth * 0.62);
  float r = N(vec2(axis * 1.31 + t * 0.34, t + 0.6)).x;
  float s = N(vec2(axis * 3.9 - t * 0.24 + r * 0.29, t * 1.6)).y;
  float n = N(vec2(axis * 9.5 + t * 0.5 + r * 0.31, 3.0 + t * 0.68)).x;
  float l = N(vec2(axis * 26.0 + s * 0.4 - t * 0.39, t * 0.84)).y;
  float shafts = pow(max(0.04, 0.71 + r * 0.71 + s * 0.49 + n * 0.33 + l * 0.13), 1.73);

  float halo = exp(-0.115 * axis * axis - 2.67 * depth) * facing;
  float cone = exp(-0.32 * axis * axis - 1.47 * depth) * facing;
  float thin = exp(-1.9 * axis * axis) * facing;
  float entry = smoothstep(0.015, 0.16, depth);
  float strength = entry * cone * (0.21 + shafts) * (0.37 + 0.58 * thin);

  vec3 col = vec3(0.063, 0.39, 0.49) * (strength * (0.16 + 1.42 * shaftSun) + halo * shaftSun * 1.02);
  col += vec3(0.23, 0.49, 0.52) * exp(-X * X * 0.54 - 39.0 * depth * depth) * shaftSun * facing;
  return col;
}

void main() {
  vec2 uv = v;
  vec3 o = eye[3].xyz;
  vec3 d = normalize(mat3(eye) * (invP * vec4(2.0 * uv - 1.0, 1.0, 1.0)).xyz);

  float depth = 1.0 - uv.y;
  float t = time * 0.145;
  float sky = uv.y * uv.y;

  // Shaft 1 (at 0° Hero: world z = 0, x = 0) — NO external light shaft on Scene 3 (180° dark abyssal sea!)
  float room1, beam1, X1;
  vec3 shaftCol1 = evalShaft(o, d, vec2(0.0, 0.0), sun, depth, uv.y, t, room1, beam1, X1);

  float shaftLit = clamp(sun * face1, 0.0, 1.0);
  float envLit = clamp(max(shaftLit, ambientOcean * (1.0 - face2 * 0.88)), 0.0, 1.0);
  float room = clamp(room1, 0.0, 1.0);
  float beam = clamp(beam1, 0.0, 1.0);

  // Stage-2-matched James Cameron cinematic ocean volume (in V3 Cave mode, darkened cleanly on Beat 0/1 AND Beat 2 right-top!)
  vec2 panNoiseCoord = vec2((d.x + 0.18 * d.z) * 3.8, d.y * 5.2);
  float worldAz = atan(d.x, -d.z);
  float beat2Cav = (1.0 - smoothstep(0.16, 0.68, abs(camTurn - 1.0))) * v3Cave;
  float cavMood = max(v3Cave * face1, beat2Cav);
  vec3 cavernInk = vec3(0.006, 0.043, 0.134);
  float deepScale = mix(1.0, 0.78, face2);
  float openSkyScale = 1.0 - cavMood * 0.80;
  vec3 c = vec3(0.003, 0.016, 0.050)
         + cavernInk * (0.48 + 0.78 * ambientOcean) * deepScale * mix(1.0, 0.30, cavMood)
         + vec3(0.006, 0.088, 0.195) * sky * (0.46 + 0.62 * ambientOcean) * mix(1.0, 0.72, face2) * openSkyScale
         + vec3(0.006, 0.106, 0.172) * room * (0.35 + 0.65 * sky) * (1.0 - v3Cave * 0.82 * face1);

  // Subtle 360° volumetric underwater shimmer rays & living deep-sea current strata (softened inside V3 mood & Beat 2 cavern!)
  float panRayA = N(vec2((d.x + 0.25 * d.z) * 7.5 + t * 0.22, t * 0.18)).x;
  float panRayB = N(vec2((d.x - 0.30 * d.z) * 14.0 - t * 0.16, t * 0.24 + 2.1)).y;
  float panRays = smoothstep(0.02, 0.65, uv.y) * max(0.0, 0.62 + panRayA * 0.95 + panRayB * 0.6);
  c += vec3(0.012, 0.095, 0.198) * panRays * max(ambientOcean, 0.34) * mix(0.62, 0.38, face2) * (1.0 - cavMood * 0.86);
  c += vec3(0.009, 0.072, 0.148) * N(panNoiseCoord + t * 0.14).x * (0.32 + 0.68 * max(room, ambientOcean * 0.72)) * mix(1.0, 0.80, face2) * (1.0 - cavMood * 0.76);

  // 360° Distant Submerged Seamount & Reef Ridges (soft deep cobalt silhouettes — no harsh black blobs!)
  float ridgeFar = -0.15 + 0.048 * sin(worldAz * 3.0 + 0.8) + 0.026 * cos(worldAz * 7.0 - 0.4) + 0.015 * N(vec2(worldAz * 4.2, 0.3)).x;
  float ridgeMid = -0.24 + 0.040 * sin(worldAz * 5.0 - 1.2) + 0.022 * cos(worldAz * 11.0 + 0.9) + 0.012 * N(vec2(worldAz * 6.8, 1.4)).y;
  float farMask = smoothstep(ridgeFar + 0.065, ridgeFar - 0.025, d.y) * (1.0 - face2 * 0.65);
  float midMask = smoothstep(ridgeMid + 0.055, ridgeMid - 0.020, d.y) * (1.0 - face2 * 0.72);
  vec3 farRidgeCol = mix(vec3(0.005, 0.022, 0.068), vec3(0.009, 0.040, 0.118), envLit * 0.72);
  vec3 midRidgeCol = mix(vec3(0.004, 0.016, 0.048), vec3(0.007, 0.030, 0.088), envLit * 0.62);
  c = mix(c, farRidgeCol, farMask * 0.38);
  c = mix(c, midRidgeCol, midMask * 0.44);

  // Real 360° overhead wind-driven water surface (active on Original, V2 Floor, AND V3 top-bleed!)
  if (d.y > 0.033) {
    float dist = (4.6 - o.y) / d.y;
    vec2 a = (o + d * dist).xz;
    dist += surface(a) * 0.22 / d.y;
    a = (o + d * dist).xz;
    float h = surface(a);
    vec2 slope = vec2(h - surface(a + vec2(0.035, 0.0)), h - surface(a + vec2(0.0, 0.035)));
    float rough = clamp(2.9 * slope.y + 0.84 * slope.x + 0.42 * h, -0.86, 0.92);
    float pattern = clamp(0.31 + rough, 0.0, 1.0);
    float spec = pow(pattern, 4.0);
    float waterStart = mix(0.58, 0.79, v3Cave);
    float waterEdge = mix(0.052, 0.026, v3Cave);
    float water = smoothstep(waterStart, 1.00, uv.y + waterEdge * h) * mix(1.0, 0.72, face2) * (1.0 - beat2Cav);
    float backOrig = clamp(exp(-0.22 * (X1 - 0.62) * (X1 - 0.62)) * smoothstep(0.0, 0.4, room1), 0.0, 1.0);
    float backV3 = exp(-pow(worldAz / 0.16, 2.0)) * face1;
    float back = mix(backOrig, backV3, v3Cave);
    vec3 base = vec3(0.007, 0.090, 0.215) + vec3(0.028, 0.265, 0.420) * pattern;
    vec3 shine = vec3(0.52, 0.88, 1.0) * spec + vec3(0.09, 0.44, 0.65) * max(h + 0.08, 0.0);
    float surfBase = mix(0.24 + 0.44 * beam + 0.30 * ambientOcean, 0.14 + 0.22 * ambientOcean + 0.38 * backV3 * sun, v3Cave);
    float surfEnergy = mix(surfBase + 0.92 * shaftLit * back, 0.34 + 0.20 * pattern, face2);
    vec3 gloss = (base + shine) * surfEnergy;
    gloss += vec3(0.84, 0.96, 1.0) * shaftLit * back * pow(max(uv.y, 0.0), 8.0) * (0.52 + spec + 0.62 * rough);
    c = mix(c, gloss, water);
  }

  // Real 360° rippled sandy seafloor with caustics & abyssal depth texture (visible across all 360°!)
  vec3 beat1FloorCaustic = vec3(0.0);
  if (d.y < 0.03) {
    float floorY = aspect <= 0.8 ? max(4.92, 4.36 / aspect) : 4.45 * max(1.0, 1.38 / aspect);
    float safeDy = min(d.y, -0.055);
    float dist = (-floorY - o.y) / safeDy;
    vec2 a = (o + d * dist).xz;
    vec2 stone = N(a * 8.0);
    float grain = rand2(floor(a * 153.0));
    float floorLight = lace(a * 0.84 + 0.042 * stone);
    float focus1 = exp(-0.085 * dot(a + vec2(0.62, 0.0), a + vec2(0.62, 0.0))) * sun;
    // Calm deep seafloor on Stage 3 (remove glittering water caustics!)
    float floorEnv = mix(ambientOcean, 0.28, face2);
    float causticMask = 1.0 - face2;

    // Original procedural seabed (used when v2Floor == 0)
    if (d.y < -0.085 && v2Floor < 0.995) {
      float fade = exp(-0.0080 * dot(a - o.xz, a - o.xz)) * smoothstep(0.60, 0.86, depth) * mix(1.0, 0.88, face2);
      vec3 sand = vec3(0.007, 0.052, 0.128) * (0.86 + 0.18 * stone.y + 0.08 * grain) * (0.76 + 0.52 * floorEnv);
      sand += vec3(0.06, 0.44, 0.68) * (0.055 + 0.14 * floorEnv + focus1 * 1.25) * floorLight * (0.7 + 0.31 * grain) * causticMask;
      sand += vec3(0.24, 0.56, 0.64) * focus1 * smoothstep(0.96, 1.68, floorLight) * causticMask;
      c = mix(c, sand, fade * (1.0 - v2Floor));
    }

    // V2 Floor: seamless 360° extension of Beat 2's photorealistic rippled-sand & rocky seabed (cavern.webp)
    if (v2Floor > 0.005) {
      // Map vertical ray pitch cleanly across full Beat 1 & Beat 2 FOV to cavern.webp's floor band (zero bottom clamp smear!)
      float lowPitch = aspect <= 0.8 ? -0.50 : -0.46;
      float pitchSpan = aspect <= 0.8 ? 0.52 : 0.48;
      float vNorm = clamp((d.y - lowPitch) / pitchSpan, 0.0, 1.0);
      float floorV = vNorm * 0.405;

      // Dual-phase sin^2 / cos^2 azimuthal wrap across cavern.webp's clean open seabed [0.02..0.67] (zero mirror seams!)
      float azPhase = worldAz / 1.18 + 0.34;
      float tA = fract(azPhase);
      float tB = fract(azPhase + 0.5);
      float wA = sin(tA * 3.14159265); wA *= wA;
      float wB = sin(tB * 3.14159265); wB *= wB;
      // Subtle underwater refractive shimmer over the sand ripples
      vec2 waveShift = N(a * 0.45 + vec2(0.11 * t, -0.09 * t)) * 0.006 * (1.0 - vNorm * 0.65);
      vec3 fA = texture2D(cavernFloorTex, vec2(clamp(mix(0.02, 0.67, tA) + waveShift.x, 0.01, 0.68), clamp(floorV + waveShift.y, 0.002, 0.415))).rgb;
      vec3 fB = texture2D(cavernFloorTex, vec2(clamp(mix(0.02, 0.67, tB) + waveShift.x, 0.01, 0.68), clamp(floorV + waveShift.y, 0.002, 0.415))).rgb;
      vec3 cavFloor = (fA * wA + fB * wB) / max(0.001, wA + wB);

      // Underwater cerulean-turquoise grade matching cavern.js + dynamic live caustic modulation
      cavFloor *= vec3(0.68, 0.89, 0.95);
      float luma = dot(cavFloor, vec3(0.21, 0.72, 0.07));
      float litSand = smoothstep(0.08, 0.55, luma);
      // Dynamic illumination: in V3 Cave, focus a crisp high-contrast turquoise caustic pool (never blown out!)
      float v3Spot = exp(-pow(worldAz / 0.25, 2.0)) * sun * face1;
      float sideGlow = smoothstep(0.20, 0.85, clamp(d.x, 0.0, 1.0)) * ambientOcean * 0.95;
      float v2Sun = clamp(max(focus1 * 1.18, max(sideGlow, ambientOcean * 0.62)), 0.0, 1.25);
      float v3Sun = clamp(max(v3Spot * 1.05, max(sideGlow, ambientOcean * 0.22)), 0.0, 1.04);
      float localSun = mix(v2Sun, v3Sun, v3Cave);
      float floorBright = mix(0.24 + 0.88 * localSun, 0.13 + 0.78 * localSun, v3Cave);
      vec3 v2Sand = cavFloor * floorBright;
      // Live animated underwater caustic web draping over rippled sand crests (keeps dark troughs deep & crisp!)
      float liveCaustic = smoothstep(0.86, 1.72, floorLight) * litSand * causticMask;
      v2Sand *= 1.0 + (floorLight - 0.88) * 0.26 * litSand * (0.35 + 0.65 * localSun);
      v2Sand += vec3(0.14, 0.54, 0.64) * liveCaustic * (0.08 + 0.34 * localSun);
      // Soft highlight compression in V3 so bright sand ribbons stay crisp turquoise-gold instead of clipping solid cyan
      if (v3Cave > 0.005) {
        vec3 rolled = v2Sand / (1.0 + v2Sand * 0.68);
        v2Sand = mix(v2Sand, rolled * 1.12, v3Cave);

        // Beat 1 animated underwater floor caustic web (drapes over sand ripple crests under & around the sunbeam)
        float beat1Mask = smoothstep(0.06, 0.58, sun) * face1 * v3Cave * causticMask;
        if (beat1Mask > 0.004) {
          float cWebA = lace(a * 0.34 + 0.09 * stone + vec2(t * 0.14, -t * 0.09));
          float cWebB = lace(a * 0.62 - 0.07 * stone + vec2(-t * 0.11, t * 0.15));
          float cRibbons = smoothstep(0.92, 1.82, cWebA) * 0.78 + smoothstep(1.02, 1.92, cWebB) * 0.48;
          float cNodes   = pow(smoothstep(1.18, 2.04, cWebA * 0.60 + cWebB * 0.50), 1.75);
          float sandCrest = mix(0.28, 1.0, smoothstep(0.06, 0.44, luma));
          float poolCore = exp(-pow(worldAz / 0.27, 2.0));
          float poolWide = exp(-pow(worldAz / 0.62, 2.0));
          float poolDepth = smoothstep(-0.02, -0.15, d.y) * (0.45 + 0.55 * smoothstep(-0.46, -0.26, d.y));
          float poolEnv = (poolCore * 1.05 + poolWide * 0.34) * poolDepth * (1.0 - smoothstep(0.56, 0.96, vNorm) * 0.85);
          vec3 causticCol = vec3(0.14, 0.76, 0.88) * cRibbons * 0.44
                          + vec3(0.74, 0.98, 0.96) * cNodes * 0.58;
          beat1FloorCaustic = causticCol * sandCrest * poolEnv * beat1Mask;
        }
      }
      // Soft atmospheric blue haze near the distant rock mounds so horizon dissolves smoothly into cave water
      vec3 horizonBlue = mix(vec3(0.012, 0.095, 0.225), vec3(0.003, 0.020, 0.056), v3Cave * face1) * (0.48 + 0.68 * max(envLit, ambientOcean));
      float farHaze = smoothstep(0.50, 0.98, vNorm);
      v2Sand = mix(v2Sand, horizonBlue, farHaze * 0.64);
      // Smooth foreground bottom depth vignette + gentle horizon feather into water
      float v2Mask = smoothstep(0.99, 0.62, vNorm) * smoothstep(0.03, -0.04, d.y);
      beat1FloorCaustic *= v2Mask * v2Floor;
      c = mix(c, v2Sand, v2Mask * v2Floor * 0.97);
    }
  }

  // Add Stage-2-tinted volumetric shaft ONLY on Scene 1 (disabled in V3 Cave — V3 renders its own tight skylight cone!)
  c += shaftCol1 * vec3(0.76, 0.92, 1.08) * (1.0 - v3Cave);
  c *= 0.88 + 0.12 * uv.y;

  // Unified James Cameron Stage-2-matched cool cerulean/cobalt color grade (continuous across 0° -> 90° -> 180°)
  float exposure = dot(c, vec3(0.09, 0.60, 0.31)) * (1.0 + 0.52 * beam * smoothstep(0.15, 0.52, depth));
  vec3 grade = mix(vec3(0.003, 0.016, 0.058), vec3(0.008, 0.058, 0.158), smoothstep(0.014, 0.145, exposure));
  grade += vec3(0.006, 0.140, 0.400) * smoothstep(0.091, 0.34, exposure);
  grade += vec3(0.045, 0.310, 0.420) * smoothstep(0.245, 0.615, exposure);
  grade += vec3(0.140, 0.310, 0.245) * smoothstep(0.53, 0.94, exposure);
  grade += vec3(0.320, 0.380, 0.340) * smoothstep(0.83, 1.52, exposure);
  c = mix(c, grade, max(envLit, 0.45 * face2) * 0.58);

  // Dark ocean depth attenuation on Beat 0 AND clearly visible deep ocean side on Stage 3 (180°)
  vec3 night = vec3(0.004, 0.016, 0.056) + c * vec3(0.24, 0.34, 0.58) / (1.0 + 1.25 * c);
  float litMask = mix(envLit, 0.76, face2);
  c = mix(night, c, litMask);
  c *= 1.0 - 0.38 * smoothstep(0.70, 1.0, uv.y) * shaftLit;

  // Scene 1 ONLY: Stage-2-matched filmic cerulean/cobalt volumetric scatter (suppressed in V3 Cave so cave interior stays dramatic & dark!)
  float day = sun * face1 * (1.0 - v3Cave);
  if (day > 0.002) {
    float tall = 1.0 - smoothstep(0.79, 1.12, aspect);
    float lat = X1 - 0.14 + sin(time * 0.41) * 0.09;
    float deep = depth - mix(0.318, 0.22, tall);
    float height = mix(1.0, 1.54, tall);
    vec2 q = vec2(lat * 0.217, deep * height * 2.58);
    float radius = dot(q, q);
    float clarity = exp(-radius * 0.52);
    float lagoon = exp(-radius * 1.65);
    float shimmer = surface(vec2(lat * 0.37, deep * 6.0)) * 0.08;
    float glint = exp(-radius * 11.0) * (0.16 + shimmer);
    vec3 scatter = vec3(0.008, 0.072, 0.285) * (0.53 + 0.47 * sky)
                 + vec3(0.018, 0.275, 0.495) * clarity
                 + vec3(0.055, 0.375, 0.545) * lagoon
                 + vec3(0.280, 0.720, 0.840) * glint;
    scatter *= 0.90 + 0.12 * panRays + shimmer;
    c = 1.0 - (1.0 - c) * exp(-scatter * day * 0.88);
    vec3 excess = max(c - 0.58, 0.0);
    c = min(c, vec3(0.58)) + 0.39 * (1.0 - exp(-excess / 0.43));
  }

  // V3: Dramatic moody dark ocean + original rippled water ceiling on Beat 0 & Beat 1 +
  // tight striated volumetric sunbeam bleeding cleanly from the very top water surface down onto the caustic floor!
  if (v3Cave > 0.005) {
    float holeAz = worldAz;
    float topRefY = aspect <= 0.8 ? 0.39 : 0.35;
    float holeRx = aspect <= 0.8 ? 0.064 : 0.056;
    // Completely dark on Beat 0, illuminating smoothly on Beat 1
    float beamReveal = smoothstep(0.06, 0.58, sun) * face1;

    // Radial-perspective striated god-rays bleeding smoothly from the top rippled water surface all the way down
    float dropT = clamp((topRefY - d.y) / 0.68, 0.0, 1.0);
    float apexY = topRefY + 0.26;
    float fanCoord = holeAz / max(0.09, apexY - d.y);
    float coneHalfW = mix(holeRx * 0.95, holeRx * 2.55, dropT);
    float coneDist = abs(holeAz) / coneHalfW;
    float coneCore = exp(-coneDist * coneDist * 1.55);
    float coneSoft = exp(-coneDist * coneDist * 0.34);

    float r1 = N(vec2(fanCoord * 7.2 + t * 0.16, t * 0.22)).x;
    float r2 = N(vec2(fanCoord * 19.5 - t * 0.14 + r1 * 0.2, t * 0.36 + 1.7)).y;
    float r3 = N(vec2(fanCoord * 41.0 + r2 * 0.28 + t * 0.24, t * 0.30)).x;
    float streak = clamp(0.42 + r1 * 0.68 + r2 * 0.62 + r3 * 0.42, 0.04, 1.55);
    float filaments = pow(streak, 1.85);

    // Smooth vertical taper at seabed so beam lands softly into the turquoise caustic pool (full strength right up to top bleed!)
    float verticalFade = smoothstep(-0.34, -0.07, d.y) * (0.28 + 0.72 * exp(-dropT * 1.35));
    float beamEnergy = verticalFade * beamReveal;

    vec3 shaftHalo = vec3(0.012, 0.108, 0.215) * coneSoft * exp(-dropT * 0.95) * beamReveal * 0.41;
    vec3 shaftRays = vec3(0.075, 0.40, 0.54) * coneCore * (0.22 + 0.78 * filaments) * beamEnergy * 0.82;
    vec3 shaftHot  = vec3(0.38, 0.78, 0.90) * pow(coneCore, 2.2) * filaments * exp(-dropT * 2.2) * beamEnergy * 0.55;

    // Soft top-edge surface refraction crown where the sunbeam enters the rippling water surface
    float topCrown = exp(-coneDist * coneDist * 1.4) * smoothstep(0.22, topRefY, d.y) * beamReveal;
    vec3 crownGlow = vec3(0.28, 0.72, 0.86) * topCrown * 0.50;

    c += (shaftHalo + shaftRays + shaftHot + crownGlow) * v3Cave + beat1FloorCaustic;
  }

  // Stage 3 (180°): NO torchlight flare — just a whisper-soft tint right inside the water next to the jellyfish
  if (face2 > 0.005 && jellyGlow.z > 0.005) {
    vec2 jDelta = (uv - jellyGlow.xy) * vec2(aspect, 1.0);
    float jDist2 = dot(jDelta, jDelta);
    vec3 localBio = vec3(0.005, 0.038, 0.105) * exp(-jDist2 * 24.0);
    c += localBio * jellyGlow.z * face2;
  }

  c += (rand2(gl_FragCoord.xy) - 0.5) * 0.008;
  gl_FragColor = vec4(c, 1.0);
}
`;

function buildSubtleTtcGlyphPlane(scene) {
  const c = makeGlyphCanvas();
  const tex = new T.CanvasTexture(c);
  tex.anisotropy = 4;
  tex.needsUpdate = true;

  const mat = new T.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: T.AdditiveBlending,
    uniforms: {
      uTex: { value: tex },
      uOpacity: { value: 0 },
      uTime: { value: 0 },
    },
    vertexShader: `varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
    fragmentShader: /* glsl */ `
      uniform sampler2D uTex;
      uniform float uOpacity;
      uniform float uTime;
      varying vec2 vUv;
      void main() {
        vec4 s = texture2D(uTex, vUv);
        // Gentle underwater light shimmer across the subtle outline glyph
        float shimmer = 0.82 + 0.18 * sin(vUv.x * 7.0 + uTime * 0.65);
        // Soft radial vignette so edges dissolve seamlessly into the light shaft
        vec2 d = (vUv - 0.5) * vec2(1.9, 1.8);
        float mask = 1.0 - smoothstep(0.22, 0.96, length(d));
        gl_FragColor = vec4(s.rgb * shimmer, s.a * uOpacity * mask);
      }
    `,
  });

  // 2x larger subtle glyph physically positioned BEHIND all 39 fish (fish swim around z = -2.8 .. +1.8)
  const mesh = new T.Mesh(new T.PlaneGeometry(11.2, 5.6), mat);
  mesh.position.set(0.05, 0.05, -3.8);
  mesh.renderOrder = -20;
  scene.add(mesh);

  return { mesh, mat, tex };
}

/**
 * 360° World-Space 3D Plankton & Depth Motes (gives tangible 3D perspective on 90°/180° pans)
 */
function build3DDepthParticles(scene, U, rand) {
  const count = 460;
  const positions = new Float32Array(count * 3);
  const seeds = new Float32Array(count * 2);

  for (let i = 0; i < count; i++) {
    const angle = rand() * PI * 2;
    const radius = 3.0 + rand() * 17.0;
    positions[i * 3] = Math.sin(angle) * radius;
    positions[i * 3 + 1] = -4.6 + rand() * 9.0;
    positions[i * 3 + 2] = 13.0 - Math.cos(angle) * radius;
    seeds[i * 2] = rand();
    seeds[i * 2 + 1] = 0.55 + rand() * 1.65;
  }

  const geo = new T.BufferGeometry();
  geo.setAttribute("position", new T.BufferAttribute(positions, 3));
  geo.setAttribute("aSeed", new T.BufferAttribute(seeds, 2));

  const mat = new T.ShaderMaterial({
    uniforms: {
      time: U.time,
      sun: U.sun,
      sun2: U.sun2,
      ambientOcean: U.ambientOcean,
    },
    transparent: true,
    depthWrite: false,
    blending: T.AdditiveBlending,
    vertexShader: /* glsl */ `
      uniform float time;
      attribute vec2 aSeed;
      varying float vTwinkle;
      varying float vAlpha;
      void main() {
        vec3 p = position;
        p.x += sin(time * 0.24 + aSeed.x * 24.0) * 0.26;
        p.y += mod(time * 0.14 * aSeed.y + aSeed.x * 8.0, 8.0) - 4.0 - p.y * 0.12;
        p.z += cos(time * 0.21 + aSeed.x * 19.0) * 0.26;
        vec4 mv = modelViewMatrix * vec4(p, 1.0);
        float dist = max(1.5, -mv.z);
        gl_PointSize = clamp((19.0 * aSeed.y) / dist, 1.5, 9.5);
        vTwinkle = 0.62 + 0.38 * sin(time * 1.1 + aSeed.x * 42.0);
        vAlpha = (1.0 - smoothstep(5.0, 22.0, dist)) * smoothstep(1.2, 3.0, dist);
        gl_Position = projectionMatrix * mv;
      }
    `,
    fragmentShader: /* glsl */ `
      uniform float sun, sun2, ambientOcean;
      varying float vTwinkle;
      varying float vAlpha;
      void main() {
        vec2 c = gl_PointCoord - 0.5;
        float r = length(c) * 2.0;
        if (r > 1.0) discard;
        float glow = exp(-r * r * 3.8) * smoothstep(1.0, 0.2, r);
        float envLit = clamp(max(max(sun, sun2), ambientOcean), 0.22, 1.0);
        vec3 col = mix(vec3(0.24, 0.60, 0.94), vec3(0.70, 0.92, 1.0), glow);
        gl_FragColor = vec4(col, glow * vTwinkle * vAlpha * (0.20 + 0.34 * envLit));
      }
    `,
  });

  const points = new T.Points(geo, mat);
  points.frustumCulled = false;
  points.renderOrder = -12;
  scene.add(points);

  return {
    points,
    dispose() {
      scene.remove(points);
      geo.dispose();
      mat.dispose();
    },
  };
}

/**
 * Shared Stage 1 high-detail 3D fish geometry & shaders (reused for both Hero shoal & 90° transition fish)
 */
function createFishGeometry() {
  const xyz = [];
  const uv = [];
  const region = [];
  const idx = [];
  function grids(m, n, kind, fn) {
    const offset = region.length;
    for (let j = 0; j <= n; j++) {
      for (let i = 0; i <= m; i++) {
        const u = i / m;
        const v = j / n;
        xyz.push(...fn(u, v));
        uv.push(u, v);
        region.push(kind);
        const k = offset + j * (m + 1) + i;
        if (i * j) idx.push(k - m - 2, k - 1, k, k - m - 2, k, k - m - 1);
      }
    }
  }
  const radius = (u) => 0.145 * pow(Math.max(0, sin(u * PI)), 0.76) * (1.25 - 0.75 * u) + 0.032 * pow(u, 6) + 0.009 * (1 - u);
  const mid = (u) => 0.018 * sin(PI * u * 1.8);
  grids(38, 22, 0, (u, v) => {
    const a = v * PI * 2;
    const b = radius(u);
    return [0.44 - 0.78 * u, mid(u) + b * sin(a), b * 0.53 * cos(a)];
  });
  grids(14, 16, 1, (u, v) => {
    const y = v * 2 - 1;
    return [-0.309 - u * (0.117 + 0.138 * pow(Math.abs(y), 1.58)), mid(1) + y * (0.032 + 0.125 * pow(u, 0.87)), 0.009 * y * y * u];
  });
  for (const side of [-1, 1]) {
    grids(20, 6, 2, (u, v) => {
      const q = (side > 0 ? 0.238 : 0.52) + u * (side > 0 ? 0.57 : 0.32);
      const l = pow(sin(PI * u), 0.68) * v;
      return [0.44 - 0.78 * q - l * 0.086, mid(q) + side * (radius(q) * 0.905 + l * (side > 0 ? 0.089 : 0.063)), 0.002 * sin(9 * u) * v];
    });
    grids(10, 6, 3, (u, v) => [0.182 - 0.21 * u, -0.002 - u * (0.053 + 0.044 * (v - 0.5)) + 0.055 * sin(PI * u) * (v - 0.5), side * (0.052 + 0.083 * u)]);
    grids(10, 6, 3, (u, v) => [0.095 - 0.119 * u, -0.099 - 0.104 * u + 0.051 * u * v, side * (0.02 + 0.041 * u)]);
  }
  const g = new T.BufferGeometry();
  g.setAttribute("position", new T.Float32BufferAttribute(xyz, 3));
  g.setAttribute("uv", new T.Float32BufferAttribute(uv, 2));
  g.setAttribute("kind", new T.Float32BufferAttribute(region, 1));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
}

const FISH_VERT_SHADER = /* glsl */ `
  attribute float kind;
  attribute vec3 traits;
  uniform float time;
  varying vec3 N, P, local, prop;
  varying float fin;
  varying vec2 st;
  void main() {
    vec3 p = position;
    float u = 1.0 - smoothstep(-0.6, 0.25, p.x);
    float a = traits.y + time * traits.x + 6.0 * p.x;
    float envelope = u * u;
    p.z += sin(a) * (0.004 + 0.112 * envelope);
    p.x += 0.020 * envelope * cos(a) * cos(a);
    p.y += 0.012 * u * cos(a * 0.5);
    if (kind > 2.5) {
      float stroke = sin(a * 1.15 + sign(position.z) * 0.46);
      p.z += sign(position.z) * stroke * 0.038 * uv.x;
      p.y += 0.024 * uv.x * cos(a * 1.15);
    }
    if (kind > 1.5 && kind < 2.5) p.z += 0.011 * uv.y * sin(a + uv.x * 3.0);
    if (kind > 0.5 && kind < 1.5) p.z += 0.016 * uv.x * sin(a + uv.y * 2.0);
    vec3 norm = normal;
    norm.x += norm.z * u * (0.4 * sin(a) - 0.52 * u * cos(a));
    N = normalize(mat3(instanceMatrix) * norm);
    vec4 world = instanceMatrix * vec4(p, 1.0);
    P = world.xyz; local = position; prop = traits; fin = kind; st = uv;
    gl_Position = projectionMatrix * viewMatrix * world;
  }
`;

const FISH_FRAG_SHADER = /* glsl */ `
  uniform float sun;
  uniform float ambientOcean;
  uniform float time;
  varying vec3 N, P, local, prop;
  varying float fin;
  varying vec2 st;
  void main() {
    vec3 V = normalize(cameraPosition - P), n = normalize(N);
    if (dot(n, V) < 0.0) n = -n;
    float side = dot(n, V);
    float x = P.x + 0.106 * (3.17 - P.y);
    float beam = exp(-0.24 * x * x - 0.16 * P.z * P.z);
    float shade = 0.68 + 0.22 * sin(7.0 * x + sin(4.0 * P.z + time)) + 0.1 * cos(17.0 * x - 1.5 * time);
    float atten = smoothstep(-3.5, 0.55, P.z) * 0.67 + 0.33;
    float z = prop.z;
    vec3 red = mix(vec3(0.88, 0.141, 0.043), vec3(1.0, 0.53, 0.043), z*1.48);
    vec3 belly = vec3(1.0, 0.61, 0.31);
    vec3 gleam = vec3(1.0, 0.73, 0.24);
    if (z > 0.71) { red = vec3(0.79, 0.43, 0.31); belly = vec3(0.92, 0.88, 0.76); gleam = vec3(1.0, 0.91, 0.71); }
    if (z > 0.85) { red = vec3(0.014, 0.46, 0.67); belly = vec3(0.66, 0.88, 0.96); gleam = vec3(0.47, 0.96, 1.0); }
    vec3 color;
    if (fin < 0.5) {
      vec3 L = normalize(vec3(-P.x*.12-.16, 1.0, -P.z*.1-.12));
      float lam = dot(n, L);
      float flank = 1.0 - smoothstep(0.15, 0.22, local.x);
      float line = 0.014 + 0.017 * sin(6.0 * local.x);
      vec2 q = vec2(local.x, local.y - line) * vec2(29.0, 37.0);
      float detail = 1.0 - smoothstep(0.48, 1.24, length(fwidth(q)));
      q.x += 0.5 * mod(floor(q.y), 2.0);
      vec2 tile = fract(q) - 0.5;
      float seam = tile.x + 0.78 * tile.y * tile.y;
      float scales = (smoothstep(0.21, 0.43, seam) - 0.29) * detail * flank;
        float scaleRidge = exp(-pow((seam-.29)*10.,2.))*detail*flank;
      float bar = exp(-abs(local.y - line) * 93.0) * flank;
      float glint = pow(max(0.0, dot(normalize(L + V), n)), 26.0);
      float edge = pow(max(0.0, 1.0 - side), 2.0);
      color = mix(red, belly, 1.0 - smoothstep(-0.151, 0.015, local.y));
      color *= 0.76 + 0.39 * lam + 0.23 * scales + 0.065 * cos(32.0 * local.y);
        color *= 1.-.12*scaleRidge;
      color *= 1.0 - 0.23 * smoothstep(0.028, 0.137, local.y);
      color += mix(gleam, vec3(0.61, 0.93, 1.0), 0.53) * (0.28 * bar + 0.085 * scales);
      color += vec3(0.031, 0.085, 0.11) * max(lam, 0.0);
      color += mix(gleam,vec3(.53,.78,.84),.48) * (0.34 * smoothstep(0.21, 0.95, lam) + 0.16 * edge);
      color += vec3(.65,.85,.91) * (glint * 0.91 + smoothstep(0.57, 1.0, lam) * .36 + .18*scaleRidge*max(lam,0.));
      color += belly * (0.10 * max(-lam, 0.0));
      float gill = length((local.xy - vec2(0.337, 0.02)) * vec2(1.23, 1.0));
      float plate = 1.0 - smoothstep(0.135, 0.154, gill);
      color += gleam * plate * (0.025 + 0.13 * glint);
      float lip = local.y + 0.003 + 0.24 * (local.x - 0.435);
      color *= 1.0 - 0.64 * (1.0 - smoothstep(0.001, 0.008, abs(lip))) * smoothstep(0.355, 0.39, local.x);
      color *= 1.0 - 0.39 * (1.0 - smoothstep(0.0, 0.012, abs(gill - 0.143))) * smoothstep(0.13, 0.23, local.x);
      vec2 e = local.xy - vec2(0.323, 0.033);
      float eye = length(e);
      color = mix(color, vec3(0.047, 0.031, 0.026), 1.0 - smoothstep(0.028, 0.034, eye));
      color = mix(color, gleam * (0.82 + 0.17 * sin(atan(e.y, e.x) * 12.0)), 1.0 - smoothstep(0.023, 0.028, eye));
      color = mix(color, vec3(0.032, 0.016, 0.014), 1.0 - smoothstep(0.015, 0.021, eye));
      color += vec3(0.9) * (1.0 - smoothstep(0.002, 0.01, length(e - vec2(0.006, 0.009))));
    } else {
      float line = fin < 1.5 ? st.y : st.x;
      float f = fin < 1.5 ? st.x : st.y;
      float ray = sin(line * 89.0 + f * 1.3);
      float rays = ray * (1.0 - smoothstep(0.03, 0.12, fwidth(line)));
      color = mix(red, gleam, 0.19 + 0.48 * f) * (0.61 + 0.28 * rays + 0.29 * f);
      color = mix(color, vec3(0.11, 0.39, 0.48), 0.21 * f * f);
      color += gleam * 0.16 * smoothstep(0.92, 1.0, f);
      if (fin > 2.5) color *= 0.83;
    }
    color *= .53 + beam * (.65 + shade * .55);
    float luminance = dot(color, vec3(.2126,.7152,.0722));
      color=max(vec3(0.),mix(vec3(luminance),color,.93)-.005);
      color *= mix(vec3(.56,.76,.92),vec3(1.,.98,.9),.22+.78*beam);
      color += vec3(.23,.6,.72)*beam*pow(max(0.,n.y),5.)*.13;
    color += vec3(0.009, 0.038, 0.064) * (0.35 + 0.65 * beam);
    // Absorption and suspended water scatter depend on the fish’s distance.
      float waterPath=length(cameraPosition-P);
      vec3 trans=exp(-vec3(.016,.010,.005)*waterPath);
      color=color*trans + vec3(.008,.085,.16)*(1.-trans)*(.45+.55*beam);
      color = mix(vec3(0.014, 0.073, 0.118), color, atten * (0.88 + 0.12 * beam));
    // Smooth highlight roll-off preserves fine fin and scale markings in the beam.
      vec3 above = max(vec3(0.),color-.6);
      color = min(color,vec3(.6))+.4*(1.-exp(-above*2.08));
      vec3 moon = color * vec3(0.105, 0.125, 0.145) + vec3(0.003, 0.026, 0.048) * (0.25 + max(n.y, 0.0));
    moon += vec3(0.008, 0.029, 0.05) * pow(1.0 - clamp(side, 0.0, 1.0), 3.0);
    float envLit = clamp(max(sun, ambientOcean * 0.72), 0.0, 1.0);
    color = mix(moon, color, envLit);
    gl_FragColor = vec4(color, 1.0);
  }
`;

/**
 * Ambient 3D transit shoal using the EXACT same Stage 1 fish model & shader along the 90° flank
 */
function buildAmbientTransitFish(scene, U, rand) {
  const count = 2;
  const g = createFishGeometry();
  const marks = [];
  const items = [
    {
      cx: 11.2,
      cz: 13.0,
      rx: 2.0,
      rz: 4.8,
      cy: 0.75,
      ry: 0.65,
      omega: 0.24,
      phase: 0.0,
      size: 0.88,
      cadence: 6.4,
      beat: 0.2,
      tint: 0.15,
    },
    {
      cx: 12.6,
      cz: 12.4,
      rx: 1.6,
      rz: 4.1,
      cy: -1.15,
      ry: 0.55,
      omega: -0.20,
      phase: 2.1,
      size: 0.68,
      cadence: 7.2,
      beat: 1.8,
      tint: 0.94,
    },
  ];
  for (let i = 0; i < count; i++) {
    marks.push(0, items[i].phase, items[i].tint);
  }

  const attr = new T.InstancedBufferAttribute(new Float32Array(marks), 3);
  g.setAttribute("traits", attr);

  const mat = new T.ShaderMaterial({
    uniforms: U,
    vertexShader: FISH_VERT_SHADER,
    fragmentShader: FISH_FRAG_SHADER,
    side: T.DoubleSide,
  });

  const mesh = new T.InstancedMesh(g, mat, count);
  mesh.frustumCulled = false;
  mesh.renderOrder = -6;
  scene.add(mesh);

  const dummy = new T.Object3D();

  function update(t, dt) {
    for (let i = 0; i < count; i++) {
      const f = items[i];
      // Smooth continuous figure-eight loop — NEVER teleports or pops in/out!
      const a = t * f.omega + f.phase;
      const aNext = a + 0.05 * Math.sign(f.omega || 1);
      const x = f.cx + Math.sin(a * 2.0) * f.rx;
      const z = f.cz + Math.cos(a) * f.rz;
      const y = f.cy + Math.sin(a * 1.5 + f.phase) * f.ry;

      const nx = f.cx + Math.sin(aNext * 2.0) * f.rx;
      const nz = f.cz + Math.cos(aNext) * f.rz;
      const yaw = Math.atan2(-(nz - z), nx - x);

      f.beat += dt * f.cadence;
      dummy.position.set(x, y, z);
      dummy.rotation.set(0, yaw, 0);
      dummy.scale.setScalar(f.size);
      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);
      attr.setY(i, f.beat);
    }
    mesh.instanceMatrix.needsUpdate = true;
    attr.needsUpdate = true;
  }

  function dispose() {
    scene.remove(mesh);
    g.dispose();
    mat.dispose();
  }

  return { update, dispose };
}

/**
 * 3D Coral Reef & Seafloor Rocks (From Ocean.html)
 */
function buildHabitat(scene, U, L) {
  const { W, H, ax, ay, phone } = L;
  const V = T.Vector3;
  const vs = /* glsl */ `
    uniform float time;
    attribute vec3 biology;
    varying vec3 bio, pos, norm;
    void main() {
      vec3 p = position;
      float w = biology.x;
      if (w > 0.0) {
        float swell = time * 0.45;
        p.x += w * (0.058 * sin(swell * 1.27 + position.x * 0.66 + position.z) + 0.032 * sin(swell * 1.79 + biology.z * 4.0));
        p.z += 0.058 * w * cos(swell * 0.88 + position.z + position.y * 0.53);
        p.y += 0.018 * w * sin(swell * 0.91 + position.x * 2.0);
      }
      pos = p; bio = biology; norm = normal;
      gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.0);
    }
  `;
  const fs = /* glsl */ `
    uniform float time, sun, sun2, ambientOcean, v2Floor;
    varying vec3 bio, pos, norm;
    float hash(vec3 p) { return fract(sin(dot(floor(p), vec3(3.17, 2.21, 1.73))) * 618.93); }
    void main() {
      // In V2 Floor mode, hide the old bulbous procedural stones so the photorealistic rippled-sand seabed shines unobstructed
      if (v2Floor > 0.5 && bio.x < 0.0) discard;
      vec3 n = normalize(norm);
      float light = clamp(0.45 + n.y * 0.55, 0.0, 1.0);
      float x = pos.x * 0.79 + pos.z * 0.49;
      float caustic = 0.63 + 0.37 * sin(x * 5.0 + time * 1.3 + 1.73 * sin(pos.z * 3.0 + time));
      float pool = exp(-0.09 * pos.x * pos.x);
      float activeLight = max(sun, sun2);
      vec3 c;
      if (bio.x < 0.0) {
        float grit = 0.53 + 0.20 * hash(pos * 59.0) + 0.19 * hash(pos * 18.0) + 0.075 * sin(pos.y*17.0+2.0*sin(pos.z*8.0));
        c = vec3(0.004, 0.012, 0.03) + vec3(0.041, 0.158, 0.207) * grit * light * light * (0.25 + 0.39 * pool + activeLight * caustic * 0.53);
      } else {
        float tips = pow(bio.y, 3.0);
        float pulse = 0.82 + 0.18 * sin(time * 0.84 + bio.z * 4.0 + pos.y * 3.0);
        vec3 hue = mix(vec3(0.002, 0.47, 0.65), vec3(0.018, 0.26, 0.53), 0.5 + 0.5 * sin(bio.z * 10.0));
        c = vec3(0.006, 0.055, 0.086) + hue * (0.14 + 0.41 * bio.y + tips * 0.65) * (0.36 + 0.65 * light + 0.14 * activeLight * caustic) * pulse;
        c += vec3(0.38, 0.87, 0.93) * tips * tips * light * 0.71;
      }
      gl_FragColor = vec4(c * (0.093 + 0.907 * max(activeLight, ambientOcean * 0.72)), 1.0);
    }
  `;

  let seed = 517;
  const rnd = () => ((seed = Math.imul(seed, 16807) >>> 0) / 4294967296);
  const vertices = [];
  const normals = [];
  const channels = [];
  const indices = [];
  const pt = (a, b, c) => new V(a, b, c);
  const add = (p, n, a, b, c) => {
    vertices.push(p.x, p.y, p.z);
    normals.push(n.x, n.y, n.z);
    channels.push(a, b, c);
  };
  const world = (u, v, z) => pt((u - ax) * W * (1 - z / 13), (ay - v) * H * (1 - z / 13), z);
  const stone = new T.SphereGeometry(1, 20, 12);

  function rock(p, w, h, d) {
    const offset = vertices.length / 3;
    const phase = rnd() * 6;
    for (let i = 0; i < stone.attributes.position.count; i++) {
      const n = new V().fromBufferAttribute(stone.attributes.position, i);
      const scale = 1 + 0.092 * sin(4 * n.x + phase) * cos(n.y * 7 + 2 * n.z) + 0.04 * cos(n.z * 11 + phase) * sin(n.x * 12);
      const v = pt(n.x * w, n.y * h, n.z * d).multiplyScalar(scale).add(p);
      const normal = pt(n.x / w + 0.16 * sin(v.y * 12), n.y / h + 0.18 * sin(v.x * 8), n.z / d + 0.15 * cos(v.y * 5)).normalize();
      add(v, normal, -1, 0, 0);
    }
    for (const i of stone.index.array) indices.push(offset + i);
  }

  function shoot(start, dir, len, r, level, max, phase, root) {
    const end = start.clone().addScaledVector(dir, len);
    const n = pt(dir.y, -dir.x, 0.05).normalize();
    const b = new V().crossVectors(dir, n).normalize();
    const leaf = level === max;
    const offset = vertices.length / 3;
    for (let j = 0; j < 3; j++) {
      const u = j * 0.5;
      const p = start.clone().lerp(end, u);
      if (j === 1) p.addScaledVector(n, len * 0.105 * sin(phase + level));
      const weight = Math.min(2, Math.max(0, p.y - root.y) ** 1.54);
      const stage = (level + u) / (max + 1);
      for (let i = 0; i < 5; i++) {
        const rad = (i * 2 * PI) / 5;
        const N = n.clone().multiplyScalar(cos(rad)).addScaledVector(b, sin(rad));
        const radius = r * (1 - 0.34 * u) * (j === 2 && leaf ? 0.15 : 1);
        add(p.clone().addScaledVector(N, radius), N, weight, stage, phase);
        const k = offset + j * 5 + i;
        const l = offset + j * 5 + ((i + 1) % 5);
        if (j > 0) indices.push(k - 5, l - 5, k, l - 5, l, k);
      }
    }
    if (leaf) return;
    const m = level === 1 && rnd() > 0.52 ? 3 : 2;
    for (let j = 0; j < m; j++) {
      const q = dir
        .clone()
        .multiplyScalar(0.75)
        .add(pt((j / (m - 1) - 0.5) * (0.45 + rnd() * 0.84), 0.22 + rnd() * 0.22, (rnd() - 0.5) * 0.72))
        .normalize();
      shoot(end, q, len * (0.66 + 0.22 * rnd()), r * 0.72, level + 1, max, phase + 0.035 * (rnd() - 0.5), root);
    }
  }

  function fan(u, v, z, size, stems) {
    const p = world(u, v, z);
    const s = size * Math.min(1.18, H / 10) * (phone ? 0.75 : 1);
    rock(p.clone().add(pt(0, -0.3 * s, -0.067)), 0.86 * s, 0.38 * s, 0.56 * s);
    for (let i = 0; i < stems; i++) {
      const a = (i / (stems - 1)) * 2 - 1;
      const f = 0.8 + 0.5 * rnd();
      const src = p.clone().add(pt(a * s * 0.27, 0.018, (rnd() - 0.5) * 0.45 * s));
      const dir = pt(a * 0.88, 0.64 + 0.5 * rnd(), rnd() - 0.5).normalize();
      shoot(src, dir, (0.22 + 0.12 * rnd()) * s * f, 0.029 * s, 0, 5, rnd() * 1.8, src);
    }
  }

  for (const side of [-1, 1]) {
    for (let i = 0; i < 16; i++) {
      const a = rnd();
      const z = rnd() * 4 - 2;
      const p = world(side === 1 ? 1.025 - a * 0.265 : a * 0.238 - 0.025, 0.918 + a * 0.135 + (rnd() - 0.45) * 0.078, z);
      const w = (0.37 + rnd() * 0.93) * (phone ? 0.63 : 1);
      rock(p, w, w * (0.35 + rnd() * 0.62), w * 0.79);
    }
  }
  if (phone) {
    fan(0.936, 0.95, 1.15, 1.26, 7);
    fan(0.805, 0.962, 0.6, 0.61, 5);
  } else {
    fan(0.948, 0.874, 0.75, 1.27, 8);
    fan(0.85, 0.938, 0.16, 0.74, 5);
    fan(0.99, 0.932, 1.52, 0.91, 6);
  }
  // (90°->180° transition flank stays clean with zero floating black rock silhouettes!)

  // Swaying coral fans rooted on the lower-left side of Stage 2 (90° view: facing +X, so left is z < 13)
  function fanWorld(p, size, stems, withRock = true) {
    const s = size * Math.min(1.18, H / 10) * (phone ? 0.75 : 1);
    if (withRock) rock(p.clone().add(pt(0, -0.3 * s, 0)), 0.86 * s, 0.38 * s, 0.56 * s);
    for (let i = 0; i < stems; i++) {
      const a = (i / (stems - 1)) * 2 - 1;
      const f = 0.8 + 0.5 * rnd();
      const src = p.clone().add(pt((rnd() - 0.5) * 0.45 * s, 0.02, a * s * 0.27));
      const dir = pt((rnd() - 0.5) * 0.7, 0.64 + 0.5 * rnd(), a * 0.88).normalize();
      shoot(src, dir, (0.24 + 0.12 * rnd()) * s * f, 0.03 * s, 0, 5, rnd() * 1.8, src);
    }
  }
  if (!phone) {
    fanWorld(pt(11.4, -4.15, 7.2), 1.32, 8);
    fanWorld(pt(12.2, -4.25, 8.7), 0.92, 6);
    fanWorld(pt(10.6, -4.20, 6.2), 0.78, 5);
  }
  // Delicate deep-sea corals in Stage 3 (180° Jellyfish sea) rooted in subtle Scene 2 cavern rocks — no chunky dark stones!
  if (!phone) {
    fanWorld(pt(-3.6, -4.22, 25.8), 1.05, 7, false);
    fanWorld(pt(-5.2, -4.38, 24.4), 0.86, 6, false);
    fanWorld(pt(3.4, -4.28, 26.4), 0.96, 6, false);
    fanWorld(pt(5.4, -4.42, 25.0), 0.78, 5, false);
  } else {
    fanWorld(pt(-2.1, -4.32, 25.6), 0.82, 5, false);
    fanWorld(pt(2.2, -4.36, 25.8), 0.76, 5, false);
  }
  stone.dispose();

  const geometry = new T.BufferGeometry();
  geometry.setAttribute("position", new T.Float32BufferAttribute(vertices, 3));
  geometry.setAttribute("normal", new T.Float32BufferAttribute(normals, 3));
  geometry.setAttribute("biology", new T.Float32BufferAttribute(channels, 3));
  geometry.setIndex(indices);

  const mesh = new T.Mesh(
    geometry,
    new T.ShaderMaterial({ uniforms: U, vertexShader: vs, fragmentShader: fs, side: T.DoubleSide })
  );
  mesh.frustumCulled = false;
  scene.add(mesh);

  return {
    mesh,
    dispose() {
      scene.remove(mesh);
      mesh.geometry.dispose();
      mesh.material.dispose();
    },
  };
}

/**
 * 39 Photorealistic 3D Boid-Flocking Fish with Fine-Tuned Calm, Natural Mouse Interaction
 */
function buildShoal(scene, U, random) {
  function fishShape() {
    const xyz = [];
    const uv = [];
    const region = [];
    const idx = [];
    function grids(m, n, kind, fn) {
      const offset = region.length;
      for (let j = 0; j <= n; j++) {
        for (let i = 0; i <= m; i++) {
          const u = i / m;
          const v = j / n;
          xyz.push(...fn(u, v));
          uv.push(u, v);
          region.push(kind);
          const k = offset + j * (m + 1) + i;
          if (i * j) idx.push(k - m - 2, k - 1, k, k - m - 2, k, k - m - 1);
        }
      }
    }
    const radius = (u) => 0.145 * pow(Math.max(0, sin(u * PI)), 0.76) * (1.25 - 0.75 * u) + 0.032 * pow(u, 6) + 0.009 * (1 - u);
    const mid = (u) => 0.018 * sin(PI * u * 1.8);
    grids(38, 22, 0, (u, v) => {
      const a = v * PI * 2;
      const b = radius(u);
      return [0.44 - 0.78 * u, mid(u) + b * sin(a), b * 0.53 * cos(a)];
    });
    grids(14, 16, 1, (u, v) => {
      const y = v * 2 - 1;
      return [-0.309 - u * (0.117 + 0.138 * pow(Math.abs(y), 1.58)), mid(1) + y * (0.032 + 0.125 * pow(u, 0.87)), 0.009 * y * y * u];
    });
    for (const side of [-1, 1]) {
      grids(20, 6, 2, (u, v) => {
        const q = (side > 0 ? 0.238 : 0.52) + u * (side > 0 ? 0.57 : 0.32);
        const l = pow(sin(PI * u), 0.68) * v;
        return [0.44 - 0.78 * q - l * 0.086, mid(q) + side * (radius(q) * 0.905 + l * (side > 0 ? 0.089 : 0.063)), 0.002 * sin(9 * u) * v];
      });
      grids(10, 6, 3, (u, v) => [0.182 - 0.21 * u, -0.002 - u * (0.053 + 0.044 * (v - 0.5)) + 0.055 * sin(PI * u) * (v - 0.5), side * (0.052 + 0.083 * u)]);
      grids(10, 6, 3, (u, v) => [0.095 - 0.119 * u, -0.099 - 0.104 * u + 0.051 * u * v, side * (0.02 + 0.041 * u)]);
    }
    const g = new T.BufferGeometry();
    g.setAttribute("position", new T.Float32BufferAttribute(xyz, 3));
    g.setAttribute("uv", new T.Float32BufferAttribute(uv, 2));
    g.setAttribute("kind", new T.Float32BufferAttribute(region, 1));
    g.setIndex(idx);
    g.computeVertexNormals();
    return g;
  }

  const vert = /* glsl */ `
    attribute float kind;
    attribute vec3 traits;
    uniform float time;
    varying vec3 N, P, local, prop;
    varying float fin;
    varying vec2 st;
    void main() {
      vec3 p = position;
      float u = 1.0 - smoothstep(-0.6, 0.25, p.x);
      float a = traits.y + time * traits.x + 6.0 * p.x;
      float envelope = u * u;
      p.z += sin(a) * (0.004 + 0.112 * envelope);
      p.x += 0.020 * envelope * cos(a) * cos(a);
      p.y += 0.012 * u * cos(a * 0.5);
      if (kind > 2.5) {
        float stroke = sin(a * 1.15 + sign(position.z) * 0.46);
        p.z += sign(position.z) * stroke * 0.038 * uv.x;
        p.y += 0.024 * uv.x * cos(a * 1.15);
      }
      if (kind > 1.5 && kind < 2.5) p.z += 0.011 * uv.y * sin(a + uv.x * 3.0);
      if (kind > 0.5 && kind < 1.5) p.z += 0.016 * uv.x * sin(a + uv.y * 2.0);
      vec3 norm = normal;
      norm.x += norm.z * u * (0.4 * sin(a) - 0.52 * u * cos(a));
      N = normalize(mat3(instanceMatrix) * norm);
      vec4 world = instanceMatrix * vec4(p, 1.0);
      P = world.xyz; local = position; prop = traits; fin = kind; st = uv;
      gl_Position = projectionMatrix * viewMatrix * world;
    }
  `;

  const frag = /* glsl */ `
    uniform float sun;
    uniform float time;
    varying vec3 N, P, local, prop;
    varying float fin;
    varying vec2 st;
    void main() {
      vec3 V = normalize(cameraPosition - P), n = normalize(N);
      if (dot(n, V) < 0.0) n = -n;
      float side = dot(n, V);
      float x = P.x + 0.106 * (3.17 - P.y);
      float beam = exp(-0.24 * x * x - 0.16 * P.z * P.z);
      float shade = 0.68 + 0.22 * sin(7.0 * x + sin(4.0 * P.z + time)) + 0.1 * cos(17.0 * x - 1.5 * time);
      float atten = smoothstep(-3.5, 0.55, P.z) * 0.67 + 0.33;
      float z = prop.z;
      vec3 red = mix(vec3(0.88, 0.141, 0.043), vec3(1.0, 0.53, 0.043), z*1.48);
      vec3 belly = vec3(1.0, 0.61, 0.31);
      vec3 gleam = vec3(1.0, 0.73, 0.24);
      if (z > 0.71) { red = vec3(0.79, 0.43, 0.31); belly = vec3(0.92, 0.88, 0.76); gleam = vec3(1.0, 0.91, 0.71); }
      if (z > 0.85) { red = vec3(0.014, 0.46, 0.67); belly = vec3(0.66, 0.88, 0.96); gleam = vec3(0.47, 0.96, 1.0); }
      vec3 color;
      if (fin < 0.5) {
        vec3 L = normalize(vec3(-P.x*.12-.16, 1.0, -P.z*.1-.12));
        float lam = dot(n, L);
        float flank = 1.0 - smoothstep(0.15, 0.22, local.x);
        float line = 0.014 + 0.017 * sin(6.0 * local.x);
        vec2 q = vec2(local.x, local.y - line) * vec2(29.0, 37.0);
        float detail = 1.0 - smoothstep(0.48, 1.24, length(fwidth(q)));
        q.x += 0.5 * mod(floor(q.y), 2.0);
        vec2 tile = fract(q) - 0.5;
        float seam = tile.x + 0.78 * tile.y * tile.y;
        float scales = (smoothstep(0.21, 0.43, seam) - 0.29) * detail * flank;
        float scaleRidge = exp(-pow((seam-.29)*10.,2.))*detail*flank;
        float bar = exp(-abs(local.y - line) * 93.0) * flank;
        float glint = pow(max(0.0, dot(normalize(L + V), n)), 26.0);
        float edge = pow(max(0.0, 1.0 - side), 2.0);
        color = mix(red, belly, 1.0 - smoothstep(-0.151, 0.015, local.y));
        color *= 0.76 + 0.39 * lam + 0.23 * scales + 0.065 * cos(32.0 * local.y);
        color *= 1.-.12*scaleRidge;
        color *= 1.0 - 0.23 * smoothstep(0.028, 0.137, local.y);
        color += mix(gleam, vec3(0.61, 0.93, 1.0), 0.53) * (0.28 * bar + 0.085 * scales);
        color += vec3(0.031, 0.085, 0.11) * max(lam, 0.0);
        color += mix(gleam,vec3(.53,.78,.84),.48) * (0.34 * smoothstep(0.21, 0.95, lam) + 0.16 * edge);
        color += vec3(.65,.85,.91) * (glint * 0.91 + smoothstep(0.57, 1.0, lam) * .36 + .18*scaleRidge*max(lam,0.));
        color += belly * (0.10 * max(-lam, 0.0));
        float gill = length((local.xy - vec2(0.337, 0.02)) * vec2(1.23, 1.0));
        float plate = 1.0 - smoothstep(0.135, 0.154, gill);
        color += gleam * plate * (0.025 + 0.13 * glint);
        float lip = local.y + 0.003 + 0.24 * (local.x - 0.435);
        color *= 1.0 - 0.64 * (1.0 - smoothstep(0.001, 0.008, abs(lip))) * smoothstep(0.355, 0.39, local.x);
        color *= 1.0 - 0.39 * (1.0 - smoothstep(0.0, 0.012, abs(gill - 0.143))) * smoothstep(0.13, 0.23, local.x);
        vec2 e = local.xy - vec2(0.323, 0.033);
        float eye = length(e);
        color = mix(color, vec3(0.047, 0.031, 0.026), 1.0 - smoothstep(0.028, 0.034, eye));
        color = mix(color, gleam * (0.82 + 0.17 * sin(atan(e.y, e.x) * 12.0)), 1.0 - smoothstep(0.023, 0.028, eye));
        color = mix(color, vec3(0.032, 0.016, 0.014), 1.0 - smoothstep(0.015, 0.021, eye));
        color += vec3(0.9) * (1.0 - smoothstep(0.002, 0.01, length(e - vec2(0.006, 0.009))));
      } else {
        float line = fin < 1.5 ? st.y : st.x;
        float f = fin < 1.5 ? st.x : st.y;
        float ray = sin(line * 89.0 + f * 1.3);
        float rays = ray * (1.0 - smoothstep(0.03, 0.12, fwidth(line)));
        color = mix(red, gleam, 0.19 + 0.48 * f) * (0.61 + 0.28 * rays + 0.29 * f);
        color = mix(color, vec3(0.11, 0.39, 0.48), 0.21 * f * f);
        color += gleam * 0.16 * smoothstep(0.92, 1.0, f);
        if (fin > 2.5) color *= 0.83;
      }
      color *= .53 + beam * (.65 + shade * .55);
      float luminance = dot(color, vec3(.2126,.7152,.0722));
      color=max(vec3(0.),mix(vec3(luminance),color,.93)-.005);
      color *= mix(vec3(.56,.76,.92),vec3(1.,.98,.9),.22+.78*beam);
      color += vec3(.23,.6,.72)*beam*pow(max(0.,n.y),5.)*.13;
      color += vec3(0.009, 0.038, 0.064) * (0.35 + 0.65 * beam);
      // Absorption and suspended water scatter depend on the fish’s distance.
      float waterPath=length(cameraPosition-P);
      vec3 trans=exp(-vec3(.016,.010,.005)*waterPath);
      color=color*trans + vec3(.008,.085,.16)*(1.-trans)*(.45+.55*beam);
      color = mix(vec3(0.014, 0.073, 0.118), color, atten * (0.88 + 0.12 * beam));
      // Smooth highlight roll-off preserves fine fin and scale markings in the beam.
      vec3 above = max(vec3(0.),color-.6);
      color = min(color,vec3(.6))+.4*(1.-exp(-above*2.08));
      vec3 moon = color * vec3(0.105, 0.125, 0.145) + vec3(0.003, 0.026, 0.048) * (0.25 + max(n.y, 0.0));
      moon += vec3(0.008, 0.029, 0.05) * pow(1.0 - clamp(side, 0.0, 1.0), 3.0);
      color = mix(moon, color, sun);
      gl_FragColor = vec4(color, 1.0);
    }
  `;

  const V = T.Vector3;
  const clamp = T.MathUtils.clamp;
  const lerp = T.MathUtils.lerp;
  const ease = (x) => {
    const c = clamp(x, 0, 1);
    return c * c * (3 - 2 * c);
  };

  const g = fishShape();
  const N = 39;
  const fish = [];
  const marks = [];
  const mesh = new T.InstancedMesh(
    g,
    new T.ShaderMaterial({ uniforms: U, vertexShader: vert, fragmentShader: frag, side: T.DoubleSide }),
    N
  );
  const dummy = new T.Object3D();

  for (let i = 0; i < N; i++) {
    const a = random() * 6.283;
    const depth = (random() - 0.62) * 4.2;
    const size = (i % 12 === 2 ? 0.64 : 0.36 + 0.22 * random()) * (i > 28 ? 0.68 : 1);
    const tint = i % 7 === 0 ? 0.98 : i % 6 === 1 ? 0.78 : random() * 0.61;
    const cadence = 6.2 + random() * 2.4;
    const yaw = random() < 0.46 ? 0.25 : PI - 0.25;
    fish.push({
      i,
      a,
      size,
      tint,
      cadence,
      p: new V(),
      v: new V(cos(yaw), 0.08 * sin(a), -sin(yaw)),
      force: new V(),
      yaw,
      pitch: 0,
      cruise: 0.5 + 0.38 * random(), // Calm, graceful cruise speed
      depth,
      home: random(),
      lane: random(),
      orbit: i % 8 === 0 ? -1 : 1,
      radius: 0.65 + 0.48 * random(),
      beat: a,
      roll: 0,
      speed: 0.75,
    });
    marks.push(0, a, tint);
  }
  const attr = new T.InstancedBufferAttribute(new Float32Array(marks), 3);
  g.setAttribute("traits", attr);
  mesh.frustumCulled = false;
  scene.add(mesh);

  let old = null;
  let clock = 0;

  function adapt(L) {
    const { W, H, ax, ay } = L;
    for (const d of fish) {
      if (!old) {
        d.p.set((0.075 + d.home * 0.85 - ax) * W, (ay - 0.19 - 0.56 * d.lane) * H * (1 - d.depth / 13), d.depth);
        d.v.multiplyScalar(d.cruise);
      } else {
        d.p.x *= W / old.W;
        d.p.y *= H / old.H;
      }
    }
    old = { W, H };
  }

  const sep = new V();
  const ali = new V();
  const com = new V();
  const delta = new V();
  const des = new V();
  const cur = new V();

  function step(dt, L, light, input) {
    clock += dt;
    const { W, H, ax, ay, phone } = L;
    const R = Math.min(2.15, W * (phone ? 0.30 : 0.115));
    const ry = phone ? 1.54 : 1.62;

    for (const d of fish) {
      const p = d.p;
      const v = d.v;
      const A = d.a;
      const t = clock;
      const join = ease((light - 0.025 - 0.055 * d.home) / 0.42);
      const force = d.force.set(0, 0, 0);
      sep.set(0, 0, 0);
      ali.set(0, 0, 0);
      com.set(0, 0, 0);
      let total = 0;

      for (const b of fish) {
        if (b === d) continue;
        delta.subVectors(p, b.p);
        const q = delta.lengthSq();
        if (q > 4.84) continue;
        const dist = sqrt(q) + 0.00001;
        const r = (d.size + b.size) * 0.48 + 0.16;
        if (dist < r) sep.addScaledVector(delta, (r - dist) / (r * dist));
        const weight = 1 - dist / 2.2;
        ali.addScaledVector(b.v, weight);
        com.addScaledVector(b.p, weight);
        total += weight;
      }
      if (total > 0.001) {
        ali.multiplyScalar(1 / total).sub(v);
        com.multiplyScalar(1 / total).sub(p);
        force.addScaledVector(ali, 0.38).addScaledVector(com, 0.16);
      }

      const xpos = p.x / R;
      const zpos = p.z / 1.64;
      const rho = Math.hypot(xpos, zpos) + 0.001;
      const wandering = 0.14 * sin(0.68 * t + A) + 0.09 * sin(t * 0.36 + d.i);
      const layer = (0.5 - d.lane) * ry * 1.72 + 0.30 * sin(t * 0.52 + A) + 0.13 * sin(1.0 * t + d.i);
      const driftX = 0.19 * sin(t * 0.45) + 0.14 * sin(t * 0.78 + A);
      const outside = Math.max(0, Math.hypot(p.x - driftX, p.z) - R);
      const chase = Math.min(1, outside / 2.8);
      const cruise = d.cruise * (0.94 + 0.11 * sin(0.65 * t + A));

      const radial = clamp((d.radius - rho) * 1.05, -1.15, 1.15);
      const relaxForMouse = 1 - 0.72 * (input.calmInfluence || 0);
      const pull =
        (outside > 0.25 && join > 0.1
          ? clamp((outside - 0.15) * 1.45, 0, Math.max(3.1, W * 0.24))
          : clamp((outside - 0.32) * 0.82, 0, Math.max(1.9, W * 0.16))) * relaxForMouse;
      const tangent = d.orbit * cruise * (1 - 0.55 * chase);
      des.set(
        (zpos * tangent + xpos * radial) / rho + driftX * 0.55,
        (layer - p.y) * 0.85 + 0.1 * cos(0.48 * t + A),
        (-xpos * tangent + zpos * radial) / rho + wandering
      );
      if (outside > 0.12) {
        cur.set(driftX - p.x, (layer - p.y) * 0.18, -p.z).normalize();
        des.addScaledVector(cur, pull);
      }

      // Free moonlit swim before reveal (Hero Beat 1)
      const limit = 1 - p.z / 13;
      const left = (-ax + 0.065) * W * limit;
      const right = (0.935 - ax) * W * limit;
      const upper = (ay - 0.16) * H * limit;
      const lower = (ay - 0.77) * H * limit;
      const dir = d.v.x >= 0 ? 1 : -1;
      cur.set(
        dir * cruise + 0.2 * sin(0.28 * t + A),
        0.22 * cos(0.48 * t + A) + 0.09 * ((ay - 0.445 + 0.52 * (0.5 - d.lane)) * H - p.y),
        0.38 * sin(0.48 * t + A) - p.z * 0.28
      );
      if (p.x < left + 1.25) cur.x += 1.45 * (left + 1.25 - p.x);
      if (p.x > right - 1.25) cur.x -= 1.45 * (p.x - right + 1.25);
      if (p.y < lower + 0.51) cur.y += lower + 0.51 - p.y;
      if (p.y > upper - 0.51) cur.y -= p.y - upper + 0.51;
      des.lerp(cur, 1 - join);

      // LIVELY, STRONG MOUSE ATTRACTION (strictly inside the lighted column):
      // Fishes eagerly turn, swim TOWARD the cursor only while mouse is in the illuminated zone
      d.cursorWake = 0;
      if (input.calmInfluence > 0.01 && Math.abs(p.x) < 3.8) {
        delta.subVectors(input.target, p);
        delta.z *= 0.35;
        const dist = delta.length();
        if (dist < 6.8 && dist > 0.4) {
          const attract = ease(1 - dist / 6.8) * input.calmInfluence;
          d.cursorWake = attract;
          const pullStrength = 4.6 * attract * Math.min(1, (dist - 0.3) / 0.9);
          const dirX = delta.x + -delta.y * 0.14;
          const dirY = delta.y + delta.x * 0.14;
          cur.set(dirX, dirY, delta.z * 0.35).normalize().multiplyScalar(pullStrength);
          cur.x += clamp(input.vx * 0.26, -0.75, 0.75) * attract;
          cur.y += clamp(input.vy * 0.26, -0.75, 0.75) * attract;
          des.add(cur);
        }
      }

      // Preserve clean water behind the left-side Hero typography only when cursor isn't pulling them
      if (join > 0.2 && outside < 1.8 && input.calmInfluence < 0.25) {
        if (phone) des.y += join * Math.max(0, -H * 0.122 - p.y) * 1.1;
        else des.x += join * Math.max(0, -W * 0.115 * limit - p.x) * 1.15;
      }

      d.chaseNow = chase;
      d.joinNow = join;
      force.addScaledVector(des.sub(v), join > 0 ? 2.4 : 1.55).addScaledVector(sep, 4.4);
      force.clampLength(0, 2.25 + chase * join * 2.8 + d.cursorWake * 3.8);
    }

    for (const d of fish) {
      d.v.addScaledVector(d.force, dt);
      const yaw = Math.atan2(-d.v.z, d.v.x);
      let turn = Math.atan2(sin(yaw - d.yaw), cos(yaw - d.yaw));
      const wake = d.cursorWake || 0;
      const gatherBoost = (d.chaseNow || 0) * (d.joinNow || 0) * 1.15;
      const speedCap = 1.55 + Math.max(gatherBoost, 1.85 * wake);
      const speed = clamp(d.v.length(), 0.24, speedCap);
      if (speed < 0.25) {
        d.v.z += 0.1 * dt;
        turn = 0.09;
      }
      // Smooth angular rate limits for serene, responsive underwater turns
      const maxTurn = 1.65 + 3.2 * wake;
      d.yaw += clamp(turn, -maxTurn * dt, maxTurn * dt);
      d.pitch += clamp(Math.atan2(d.v.y, Math.hypot(d.v.x, d.v.z)) - d.pitch, -1.05 * dt, 1.05 * dt);
      d.pitch = clamp(d.pitch, -0.52, 0.52);
      d.roll = lerp(d.roll, clamp(turn * 1.25, -0.28, 0.28), 1 - Math.exp(-3.8 * dt));
      d.speed = lerp(d.speed, speed, 1 - Math.exp(-4.5 * dt));

      const move = dt * d.speed;
      d.p.x += move * cos(d.yaw) * cos(d.pitch);
      d.p.z -= move * sin(d.yaw) * cos(d.pitch);
      d.p.y += move * sin(d.pitch);
      d.beat += dt * (d.cadence + Math.min(3.2, 1.5 * d.speed));
    }
  }

  function update(t, dt, L, light, input) {
    if (!old || L.W !== old.W || L.H !== old.H) adapt(L);
    if (dt > 0) {
      const scaledDt = dt * 0.78; // Slightly calmer, luxurious underwater time feel
      const steps = Math.ceil(scaledDt * 60);
      for (let i = 0; i < steps; i++) step(scaledDt / steps, L, light, input);
    }
    for (const d of fish) {
      dummy.position.copy(d.p);
      dummy.rotation.set(0, d.yaw, d.pitch, "YZX");
      dummy.rotateX(d.roll + 0.042 * sin(t * 1.5 + d.a));
      dummy.scale.setScalar(d.size);
      dummy.updateMatrix();
      mesh.setMatrixAt(d.i, dummy.matrix);
      attr.setY(d.i, d.beat);
    }
    mesh.instanceMatrix.needsUpdate = true;
    attr.needsUpdate = true;
  }

  function getGatheredRatio(L) {
    const threshold = Math.min(2.8, L.W * 0.17);
    let inside = 0;
    for (const d of fish) {
      if (Math.hypot(d.p.x, d.p.z) < threshold) inside++;
    }
    return inside / fish.length;
  }

  return { fish, mesh, update, getGatheredRatio };
}

/**
 * Main Continuous 3D Ocean Stage Controller
 */
export function createOceanStage({
  oceanCanvas,
  effectsCanvas,
  hostEl,
  guide,
  onHeroCopyReady = null,
  onStage2Ready = null,
  onStage3Ready = null,
}) {
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const fxCtx = effectsCanvas.getContext("2d");

  const camera = new T.PerspectiveCamera(47, 1, 0.05, 80);
  const scene = new T.Scene();
  const U = {
    time: { value: 0 },
    sun: { value: 0 },
    sun2: { value: 0 },
    ambientOcean: { value: 0 },
    face1: { value: 1 },
    face2: { value: 0 },
    aspect: { value: 1 },
    v2Floor: { value: 1 },
    v3Cave: { value: 1 },
    camTurn: { value: 0 },
    jellyGlow: { value: new T.Vector3(0.74, 0.54, 0) },
    eye: { value: camera.matrixWorld },
    invP: { value: camera.projectionMatrixInverse },
    field: { value: null },
    cavernFloorTex: { value: null },
  };

  let seed = 742322;
  const rand = () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  };

  // Noise texture for ray-marched water/caustics/god-rays
  function makeNoiseTex() {
    const s = 512;
    const a = new Uint8Array(s * s * 4);
    for (let ch = 0; ch < 2; ch++) {
      const r = Array.from({ length: 256 }, rand);
      const val = (x, y) => r[(x & 15) + (y & 15) * 16];
      const sm = (x) => x * x * (3 - 2 * x);
      for (let i = 0; i < s * s; i++) {
        const x = (i % s) / 32;
        const y = Math.floor(i / s) / 32;
        const u = x | 0;
        const v = y | 0;
        const fx = sm(x - u);
        const fy = sm(y - v);
        a[i * 4 + ch] =
          255 * ((1 - fy) * (val(u, v) * (1 - fx) + val(u + 1, v) * fx) + fy * (val(u, v + 1) * (1 - fx) + val(u + 1, v + 1) * fx));
      }
    }
    const tex = new T.DataTexture(a, s, s);
    tex.wrapS = tex.wrapT = T.RepeatWrapping;
    tex.magFilter = tex.minFilter = T.LinearFilter;
    tex.needsUpdate = true;
    return tex;
  }

  U.field.value = makeNoiseTex();

  const gl = oceanCanvas.getContext("webgl2", {
    alpha: false,
    antialias: true,
    powerPreference: "high-performance",
  });

  if (!gl) throw new Error("WebGL2 unavailable");
  const renderer = new T.WebGLRenderer({
    canvas: oceanCanvas,
    context: gl || undefined,
    alpha: false,
    antialias: true,
    powerPreference: "high-performance",
  });

  // Fullscreen ray-marched ocean backdrop quad
  const quadGeo = new T.PlaneGeometry(2, 2);
  const screenQuad = (frag, uniforms = U) => {
    const q = new T.Mesh(
      quadGeo,
      new T.ShaderMaterial({
        uniforms,
        vertexShader: "varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}",
        fragmentShader: frag,
        depthTest: false,
        depthWrite: false,
      })
    );
    q.frustumCulled = false;
    return q;
  };

  const oceanBackdrop = screenQuad(OCEAN_BEAM_FRAG, U);
  oceanBackdrop.renderOrder = -100;
  scene.add(oceanBackdrop);

  // Bloom render targets (matching Ocean.html's luminous sunlit glow)
  const maxSamples = gl ? Math.min(hostEl.clientWidth<850?0:2, gl.getParameter(gl.MAX_SAMPLES) || 0) : 0;
  const rt = new T.WebGLRenderTarget(1, 1, { samples: maxSamples });
  const lit = new T.WebGLRenderTarget(1, 1, { depthBuffer: false });
  const temp = lit.clone();

  const blurScene = new T.Scene();
  const orthoCam = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  const blurMesh = screenQuad(
    `varying vec2 v;uniform sampler2D tex;uniform vec2 stepUV;uniform bool bright;
    void main(){vec3 sum=vec3(0.);for(int i=-6;i<=6;i++){
    float f=float(i);vec3 c=texture2D(tex,v+stepUV*f).rgb;
    if(bright)c*=smoothstep(.30,.98,max(max(c.r,c.g),c.b));
    sum+=c*exp(-f*f*.085);}
    gl_FragColor=vec4(sum*.166,1.);}`,
    { tex: { value: rt.texture }, stepUV: { value: new T.Vector2() }, bright: { value: true } }
  );
  blurScene.add(blurMesh);

  const blitScene = new T.Scene();
  const blitMesh = screenQuad(
    `varying vec2 v;uniform sampler2D tex,light;void main(){
    vec3 c=texture2D(tex,v).rgb;
    c+=texture2D(light,v).rgb*.037;
    gl_FragColor=vec4(c,1.);}`,
    { tex: { value: rt.texture }, light: { value: lit.texture } }
  );
  blitScene.add(blitMesh);

  // 2x larger 3D TTC Outline Glyph physically behind the fish (Stage 1, 0°)
  const ttcGlyph = buildSubtleTtcGlyphPlane(scene);
  // The two facing planes share a single texture, geometry and shader.
  const cave=createCavern(renderer,U.field.value,ttcGlyph.tex,reducedMotion,hostEl,scene);
  // (Stage 3 removed — jellyfish now lives interactively inside Section 2 #hv2-split-water)

  // Subtle Stage 3 seabed rocks sampled directly from Scene 2's cavern.webp lower rock shelf
  const cavernRockTex = new T.TextureLoader().load(new URL("../assets/cavern.webp", import.meta.url).href);
  cavernRockTex.anisotropy = 4;
  cavernRockTex.wrapS = T.ClampToEdgeWrapping;
  cavernRockTex.wrapT = T.ClampToEdgeWrapping;
  U.cavernFloorTex.value = cavernRockTex;
  const stage3RocksMat = new T.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    uniforms: {
      uTex: { value: cavernRockTex },
      uOpacity: { value: 0 },
      uTime: U.time,
      uField: U.field,
    },
    vertexShader: `varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
    fragmentShader: /* glsl */ `
      uniform sampler2D uTex, uField;
      uniform float uOpacity, uTime;
      varying vec2 vUv;
      void main() {
        // Sample the lower rock & caustic shelf from Scene 2's cavern.webp
        vec2 sampleUv = vec2(vUv.x * 0.72 + 0.06, vUv.y * 0.36 + 0.01);
        vec3 col = texture2D(uTex, sampleUv).rgb;
        // Cool deep-ocean tint to harmonize seamlessly with Stage 3 (no glittering caustics)
        col *= vec3(0.28, 0.48, 0.72);
        // Softly feather top, left, right, and bottom edges into the deep sea
        float topFade = 1.0 - smoothstep(0.28, 0.94, vUv.y);
        float sideFade = smoothstep(0.0, 0.20, vUv.x) * (1.0 - smoothstep(0.80, 1.0, vUv.x));
        float botFade = smoothstep(0.0, 0.14, vUv.y);
        float lumaFade = smoothstep(0.02, 0.22, dot(col, vec3(0.21, 0.72, 0.07)));
        float alpha = uOpacity * topFade * sideFade * (0.65 + 0.35 * botFade) * (0.35 + 0.65 * lumaFade);
        gl_FragColor = vec4(col, alpha);
      }
    `,
  });
  const stage3RocksGeo = new T.PlaneGeometry(24, 5.2);
  const stage3RocksMesh = new T.Mesh(stage3RocksGeo, stage3RocksMat);
  stage3RocksMesh.position.set(0, -4.65, 29.1);
  stage3RocksMesh.rotation.y = PI;
  stage3RocksMesh.renderOrder = -18;
  stage3RocksMesh.visible = false;
  scene.add(stage3RocksMesh);


  // 360° world-space 3D depth particles for real perspective on camera pans
  const depthParticles = build3DDepthParticles(scene, U, rand);

  // Ambient drifting 3D fish silhouettes along the 90° camera rotation flank (continuous loop)
  const transitFish = buildAmbientTransitFish(scene, U, rand);

  // Stage 3 Hero Jellyfish: Sized to match user's layout reference (single constructor scale — avoid double-multiplying group scale!)
  // Camera at 180° has optical center x=0 at 74% screen width (+X = left, -X = right; +Y = up, -Y = down).
  const stage3Jelly = createAuroraJellyfishEmbedded({
    scale: 0.88,
    position: [-0.68, 0.72, 25.8],
    rotationY: PI,
    baseHeading: 0.08,
    theme: "abyssal-blue",
    hueShift: 0.0,
    glowScale: 1.0,
    phaseOffset: 0.78,
  });
  const jellyScene = new T.Scene();
  jellyScene.add(stage3Jelly.group);
  const jellyWorldPos = new T.Vector3();

  // Original aurora-jellyfish.js biological heading + bell-pulse propulsion (turns smoothly into the click & swims forward along bell axis!)
  function createJellySwimmer(x, y, restHeading, phaseOffset, freq) {
    return {
      x, y,
      vx: 0, vy: 0,
      heading: restHeading,
      restHeading,
      restingHeading: restHeading,
      turnDirection: 1,
      mode: "rest", // "rest" | "swim" | "coast"
      spin: 0,
      phase: phaseOffset,
      freq,
      rate: freq,
      waveFreqSmooth: freq,
      effort: 0,
      squeeze: 0,
      strength: 0.76,
      speed: 0,
      settling: 0,
    };
  }
  const wrapAngle = (a) => Math.atan2(Math.sin(a), Math.cos(a));
  const relax = (rate, dt) => 1 - Math.exp(-rate * dt);
  function stepJellySwimmer(s, tx, ty, t, dt, bobSeed) {
    const stepDt = Math.min(0.05, Math.max(0.001, dt));
    const dx = tx - s.x;
    const dy = ty - s.y;
    const dist = Math.hypot(dx, dy);

    if (s.mode === "swim" && dist < 0.36) {
      s.mode = "coast";
      s.restingHeading = s.heading;
      s.settling = 0;
    }

    const swimming = s.mode === "swim";
    s.settling += stepDt;

    // group.rotation.y = PI flips local X, so local +X = world -X (screen right):
    // world forward axis = (-sin(heading), cos(heading)), desired heading = atan2(-dx, dy)
    let desired = s.heading;
    if (swimming) {
      desired = Math.atan2(-dx, dy);
    } else if (s.mode === "rest") {
      desired = s.restHeading + 0.075 * Math.sin(0.56 * t + bobSeed);
    } else {
      // Gently return to serene upright hover once arrived at the clicked point
      desired = s.restHeading + 0.08 * Math.sin(s.settling * 0.95 + bobSeed);
    }

    let error = wrapAngle(desired - s.heading);
    if (Math.abs(error) > 2.99) error = Math.abs(error) * s.turnDirection;
    else if (Math.abs(error) > 0.09) s.turnDirection = Math.sign(error);

    const old = s.heading;
    const torque = 0.78 + 0.28 * T.MathUtils.smoothstep(s.phase, 0.04, 0.34) * (1 - T.MathUtils.smoothstep(s.phase, 0.34, 0.86));
    const limit = (swimming ? 1.45 : 0.76) * torque;
    const desiredSpin = T.MathUtils.clamp(1.95 * error, -limit, limit);
    s.spin += (desiredSpin - s.spin) * relax(3.4, stepDt);
    s.heading = wrapAngle(s.heading + s.spin * stepDt);

    const ax = -Math.sin(s.heading);
    const ay = Math.cos(s.heading);

    // Wait briefly to curve around before firing full forward thrust (zero sideways sliding!)
    const alignment = swimming ? T.MathUtils.smoothstep(Math.cos(wrapAngle(desired - s.heading)), 0.08, 0.96) : 0;
    const closing = s.vx * ax + s.vy * ay;
    const remaining = dist - 0.65 * Math.max(0, closing);
    const power = alignment * T.MathUtils.smoothstep(remaining, 0.03, 1.35);
    const effort = swimming ? Math.max(power, Math.min(0.65, Math.abs(error) * 0.45)) : 0;
    s.effort = effort;

    const targetRate = s.freq + 0.20 * effort;
    s.rate += (targetRate - s.rate) * relax(1.8, stepDt);
    s.waveFreqSmooth += (s.rate - s.waveFreqSmooth) * relax(1.1, stepDt);
    s.phase = (s.phase + s.rate * stepDt) % 1;
    s.strength += (0.76 + 0.28 * effort - s.strength) * relax(3.2, stepDt);

    // Biological pulsed propulsion along the bell's own forward axis + hydrodynamic drag
    const squeeze = T.MathUtils.smoothstep(s.phase, 0, 0.28) * (1 - T.MathUtils.smoothstep(s.phase, 0.28, 0.90));
    s.squeeze = squeeze;
    const jet = Math.sin(PI * T.MathUtils.clamp((s.phase - 0.05) / 0.36, 0, 1)) ** 2;
    const recovery = 0.22 * Math.sin(PI * T.MathUtils.clamp((s.phase - 0.38) / 0.44, 0, 1)) ** 2;
    const glideBias = 0.28 * power;
    const push = (jet + recovery + glideBias) * (5.8 * power + 0.68 * s.strength);

    s.vx += ax * (push - 0.14 * s.strength) * stepDt;
    s.vy += ay * (push - 0.14 * s.strength) * stepDt;
    const curSpd = Math.hypot(s.vx, s.vy);
    const drag = Math.exp(-(1.28 + 0.26 * curSpd) * stepDt);
    s.vx *= drag;
    s.vy *= drag;
    s.x += s.vx * stepDt;
    s.y += s.vy * stepDt;

    // Head pivot offset so the bell leads every turn and tentacles trail fluidly behind
    const pivot = swimming ? 0.24 * T.MathUtils.smoothstep(dist, 0.3, 1.08) : 0.12;
    s.x += pivot * (ax - -Math.sin(old));
    s.y += pivot * (ay - Math.cos(old));

    if (!swimming) {
      // Gentle living figure-eight float around the resting or clicked sanctuary
      const driftX = 0.18 * Math.sin(0.42 * t + bobSeed);
      const driftY = 0.15 * Math.cos(0.36 * t + bobSeed * 1.3);
      s.x += (tx - s.x + driftX) * stepDt * 0.68;
      s.y += (ty - s.y + driftY) * stepDt * 0.68;
    }

    // Soft elastic viewport cushion so the jellyfish stays inside Stage 3 frame
    const maxLeftX = L.ax * L.W - 1.35;
    const minRightX = -(1 - L.ax) * L.W + 1.35;
    const maxTopY = L.ay * L.H - 1.3;
    const minBotY = -(1 - L.ay) * L.H + 1.4;
    if (s.x > maxLeftX) { s.x = maxLeftX; s.vx *= 0.4; }
    if (s.x < minRightX) { s.x = minRightX; s.vx *= 0.4; }
    if (s.y > maxTopY) { s.y = maxTopY; s.vy *= 0.4; }
    if (s.y < minBotY) { s.y = minBotY; s.vy *= 0.4; }

    s.speed = Math.hypot(s.vx, s.vy);

    return {
      x: 0,
      y: 0,
      heading: s.heading,
      spin: s.spin,
      effort: s.effort,
      speed: s.speed,
      phase: s.phase,
      waveFreq: s.waveFreqSmooth,
      squeeze: s.squeeze,
      strength: s.strength,
    };
  }

  const swimmer1 = createJellySwimmer(-0.68, 0.72, 0.08, 0.78, 0.39);
  const jellyTarget = new T.Vector2(-0.68, 0.72);
  let jellyUserMoved = false;
  const jellyRaycaster = new T.Raycaster();
  const jellyPlane = new T.Plane().setFromNormalAndCoplanarPoint(
    new T.Vector3(0, 0, -1),
    new T.Vector3(0, 0, 25.8)
  );
  const clickNdc = new T.Vector2();
  const clickHit = new T.Vector3();

  // 39 Boid-flocking fish
  const school = buildShoal(scene, U, rand);

  // Floating underwater motes (sweep naturally with 90° camera yaw!)
  const motes = Array.from({ length: 420 }, () => [rand(), rand(), rand(), rand()]);
  // Velocity-driven micro-bubbles (only visible during Stage 1<->2 and 2<->3 camera pans)
  const panBubbles = Array.from({ length: 116 }, () => {
    const depth = rand();
    const r = 1.15 + Math.pow(rand(), 1.85) * 3.6;
    return [rand(), rand(), depth, r, rand() * PI * 2, 0.7 + rand() * 0.6];
  });

  const L = { w: 1280, h: 800, k: 80, W: 16, H: 10, phone: false, ax: 0.74, ay: 0.48, reef: null };

  // Target & smoothed choreographed story parameters
  const curV2Floor = 1.0;
  const curV3Cave = 1.0;
  let targetSun1 = 0; // Hero shaft (0°): 0 = dark ocean, 1 = illuminated fish
  let targetSun2 = 0; // Audiences shaft (180°): 0 = off, 0.58 = illuminated jellyfish water
  let targetAmbient = 0; // 360° deep ocean ambient light (keeps 90° Stage 3 rich ocean blue, never black)
  let targetYawRad = 0; // 0° -> 90° (The Idea darker water) -> 180° (Three Audiences illuminated water)
  let targetFishPhase = 0; // 0 = free moonlit swim, 1 = gathered in light column

  let curSun1 = 0;
  let curSun2 = 0;
  let curAmbient = 0;
  let curYawRad = 0;
  let curYawVel = 0, smoothYawVel = 0, bubbleDriftX = 0, bubbleRiseY = 0, yawStart = 0, yawGoal = 0, turnTime = 0;
  let curFishPhase = 0;

  let currentBeat = 0;
  let beat1Elapsed = 0;
  let beat1StartAt = 0;
  let heroCopySignaled = false;
  let stage2Signaled = false;
  let stage3Signaled = false;

  // Smooth calm pointer tracking (listens on window so overlay layers never swallow events)
  const pointer = {
    x: 0,
    y: 0,
    vx: 0,
    vy: 0,
    active: false,
    target: new T.Vector3(),
    calmInfluence: 0,
  };
  let prevPtrX = null;
  let prevPtrY = null;
  let pxSmooth = 0;
  let pySmooth = 0;

  function onPointerMove(e) {
    const rect = hostEl.getBoundingClientRect();
    const inside =
      e.clientX >= rect.left &&
      e.clientX <= rect.right &&
      e.clientY >= rect.top &&
      e.clientY <= rect.bottom;
    if (!inside) {
      pointer.active = false;
      prevPtrX = null;
      prevPtrY = null;
      return;
    }
    const localX = e.clientX - rect.left;
    const localY = e.clientY - rect.top;
    if (prevPtrX !== null && prevPtrY !== null) {
      const dx = (localX - prevPtrX) / Math.max(1, L.w) * L.W;
      const dy = -(localY - prevPtrY) / Math.max(1, L.h) * L.H;
      pointer.vx = pointer.vx * 0.65 + dx * 12.0;
      pointer.vy = pointer.vy * 0.65 + dy * 12.0;
    }
    prevPtrX = localX;
    prevPtrY = localY;
    pointer.x = localX;
    pointer.y = localY;
    pointer.active = true;
  }
  function onPointerLeave() {
    pointer.active = false;
    prevPtrX = null;
    prevPtrY = null;
  }
  function onStageClick(e) {
    // Disable hero Stage 3 jellyfish click handler (jellyfish is now in Section 2)
    return;
    const targetEl = e.target;
    if (
      targetEl &&
      typeof targetEl.closest === "function" &&
      targetEl.closest("a, button, input, select, textarea, nav, header, .site-header, .hv2-progress-dots, .hv2-scroll-cue")
    ) {
      return;
    }
    const rect = hostEl.getBoundingClientRect();
    if (
      e.clientX < rect.left ||
      e.clientX > rect.right ||
      e.clientY < rect.top ||
      e.clientY > rect.bottom
    ) {
      return;
    }
    clickNdc.set(
      ((e.clientX - rect.left) / Math.max(1, rect.width)) * 2 - 1,
      -(((e.clientY - rect.top) / Math.max(1, rect.height)) * 2 - 1)
    );
    camera.updateMatrixWorld();
    jellyRaycaster.setFromCamera(clickNdc, camera);
    if (!jellyRaycaster.ray.intersectPlane(jellyPlane, clickHit)) return;

    const maxLeftX = L.ax * L.W - 1.5;
    const minRightX = -(1 - L.ax) * L.W + 1.5;
    const maxTopY = L.ay * L.H - 1.6;
    const minBotY = -(1 - L.ay) * L.H + 1.8;

    jellyTarget.set(
      T.MathUtils.clamp(clickHit.x, minRightX, maxLeftX),
      T.MathUtils.clamp(clickHit.y, minBotY, maxTopY)
    );
    jellyUserMoved = true;
    swimmer1.mode = "swim";
    swimmer1.effort = Math.max(swimmer1.effort, 0.55);
    if (stage3Jelly.impulse) {
      stage3Jelly.impulse.value = Math.max(stage3Jelly.impulse.value, 0.72);
    }
  }
  window.addEventListener("pointermove", onPointerMove, { passive: true });
  window.addEventListener("pointerleave", onPointerLeave, { passive: true });
  window.addEventListener("click", onStageClick);

  let rw = 0;
  let rh = 0;

  function resize() {
    const w = Math.max(320, hostEl.clientWidth || window.innerWidth);
    const h = Math.max(320, hostEl.clientHeight || window.innerHeight);
    const a = w / h;
    const phone = a <= 0.95;
    const k = Math.min(h / 10, w / (phone ? 8 : 13.8));
    L.w = w;
    L.h = h;
    L.k = k;
    L.W = w / k;
    L.H = h / k;
    L.phone = phone;
    L.ax = phone ? 0.5 : 0.74;
    L.ay = phone ? 0.29 : 0.48;
    stage3Jelly.group.position.y = phone ? L.H * 0.085 : 0.72;
    ttcGlyph.mesh.scale.setScalar(glyphScaleForView(L));
    stage3Jelly.group.scale.setScalar(phone ? Math.min(0.95, L.H * 0.056) : 1);

    L.reef?.dispose();
    L.reef = buildHabitat(scene, U, L);

    const d = Math.min(window.devicePixelRatio || 1, 1.5);
    effectsCanvas.width = Math.round(w * d);
    effectsCanvas.height = Math.round(h * d);
    fxCtx.setTransform(d, 0, 0, d, 0, 0);

    camera.aspect = a;
    camera.fov = (2 * Math.atan(h / k / 26) * 180) / PI;
    camera.setViewOffset(w, h, w * (0.5 - L.ax), h * (0.5 - L.ay), w, h);
    camera.updateProjectionMatrix();

    const ratio = Math.min(window.devicePixelRatio || 1, 1.65, Math.sqrt(2500000 / (w * h)));
    rw = Math.round(w * ratio);
    rh = Math.round(h * ratio);
    renderer.setSize(rw, rh, false);
    rt.setSize(rw, rh);
    lit.setSize(Math.ceil(rw / 4), Math.ceil(rh / 4));
    temp.setSize(lit.width, lit.height);
  }

  resize();
  const ro = new ResizeObserver(() => resize());
  ro.observe(hostEl);

  function drawMotes(activeSun, t) {
    const { w, h, phone } = L;
    fxCtx.clearRect(0, 0, w, h);
    fxCtx.globalCompositeOperation = "lighter";
    const count = phone ? 220 : 380;
    const absVel = Math.abs(smoothYawVel);
    const panSpeed = reducedMotion ? 0 : T.MathUtils.smoothstep(absVel, 0.06, 1.15);
    // Lateral parallax shift synced directly to 3D camera yaw rotation!
    const yawShift = (curYawRad / (PI * 0.5)) * 0.85;
    for (let i = 0; i < count; i++) {
      const [a, b, z, r] = motes[i];
      const u = (((a - yawShift * (0.45 + z * 0.75) + 10) % 1) + 0.007 * sin(12 * b + t * 0.28) - 0.011 * z * pxSmooth + 1) % 1;
      const v = (b + 1 - ((t * (0.002 + 0.006 * r)) % 1)) % 1 + 0.01 * z * pySmooth;
      const energy = Math.exp(-Math.pow((u - L.ax) / (phone ? 0.31 : 0.16), 2));
      const intensity = (0.042 + activeSun * (0.16 + 0.54 * energy)) * (0.65 + 0.35 * sin(t * 0.85 + a * 91)) * (0.35 + z * 0.65);
      fxCtx.fillStyle = `rgba(142,222,255,${intensity.toFixed(3)})`;
      const sz = 0.85 + 1.15 * r * r;
      fxCtx.fillRect(u * w, v * h, sz, sz);
    }

    // Velocity-driven micro-bubbles during Stage 1<->2 and 2<->3 pans
    if (panSpeed > 0.008) {
      const bCount = phone ? 60 : panBubbles.length;
      for (let i = 0; i < bCount; i++) {
        const [x0, y0, depth, r, wob, riseMul] = panBubbles[i];
        const parallax = 0.52 + depth * 1.05;
        const bx = ((((x0 + bubbleDriftX * parallax) % 1) + 1) % 1) * w;
        const by = ((((y0 - bubbleRiseY * riseMul * (0.7 + depth * 0.6)) % 1) + 1) % 1) * h + sin(t * 2.4 + wob) * (2.5 + depth * 3.5);
        const edgeFade = Math.min(1, Math.min(bx / 65, (w - bx) / 65));
        const bAlpha = panSpeed * edgeFade * (0.16 + depth * 0.34);
        if (bAlpha <= 0.01) continue;

        // Translucent glassy bubble body
        fxCtx.beginPath();
        fxCtx.arc(bx, by, r, 0, PI * 2);
        fxCtx.fillStyle = `rgba(130,215,255,${(bAlpha * 0.18).toFixed(3)})`;
        fxCtx.fill();
        fxCtx.lineWidth = 0.65 + depth * 0.45;
        fxCtx.strokeStyle = `rgba(182,238,255,${(bAlpha * 0.72).toFixed(3)})`;
        fxCtx.stroke();

        // Crisp upper-left specular highlight
        if (r >= 1.8) {
          fxCtx.beginPath();
          fxCtx.arc(bx - r * 0.32, by - r * 0.32, Math.max(0.55, r * 0.24), 0, PI * 2);
          fxCtx.fillStyle = `rgba(235,250,255,${(bAlpha * 0.85).toFixed(3)})`;
          fxCtx.fill();
        }
      }
    }
    fxCtx.globalCompositeOperation = "source-over";
  }

  let rafId = null;
  let isActive = true;
  let lastNow = performance.now();
  let t = 0;

  function frame(now) {
    if (!isActive) {
      rafId = null;
      return;
    }
    rafId = requestAnimationFrame(frame);

    const dt = Math.min(0.05, Math.max(0.001, (now - lastNow) / 1000));
    lastNow = now;
    if (!reducedMotion) t += dt;

    // Smooth critically-damped camera rotation (snappy 2x Stage 1->2 and Stage 2->3 pace)
    const lightLerp = reducedMotion ? 1 : 1 - Math.exp(-dt * 3.8);
    // As we leave a shaft its light stays attached to its world position.
    const leave = curYawRad / (PI * 0.5);
    const a = currentBeat === 2 ? 1 - 0.78 * T.MathUtils.smoothstep(leave, 0.16, 0.72) : targetSun1;
    const b = targetSun2;
    curSun1 += (a - curSun1) * lightLerp;
    curSun2 += (b - curSun2) * lightLerp;
    curAmbient += (targetAmbient - curAmbient) * lightLerp;
    curFishPhase += (targetFishPhase - curFishPhase) * (1 - Math.exp(-dt * 2.25));

    if (yawGoal !== targetYawRad) {
      yawStart = curYawRad;
      yawGoal = targetYawRad;
      turnTime = performance.now();
    }
    const turnDur = 1280 + (440 * Math.abs(yawGoal - yawStart)) / PI;
    const u = reducedMotion ? 1 : Math.min(1, Math.max(0, (performance.now() - turnTime) / turnDur));
    const lastYaw = curYawRad;
    curYawRad = yawStart + (yawGoal-yawStart)*(.5-.5*cos(PI*u));
    curYawVel = (curYawRad-lastYaw)/dt;
    smoothYawVel += (curYawVel - smoothYawVel) * (1 - Math.exp(-dt * 9.5));
    if (!reducedMotion && Math.abs(smoothYawVel) > 0.01) {
      bubbleDriftX -= smoothYawVel * dt * 0.52;
      bubbleRiseY += dt * (0.065 + Math.abs(smoothYawVel) * 0.055);
    }

    // One camera, with a smooth move from the offset hero framing to
    // the centred cave and back to the jellyfish, in either direction.
    const turn=curYawRad/(PI*.5);
    const centre=sin(curYawRad)**2;
    camera.fov=2*Math.atan(.5*((1-centre)*L.H/13+centre))*180/PI;
    camera.setViewOffset(L.w,L.h,L.w*(.5-L.ax)*(1-centre),L.h*(.5-L.ay)*(1-centre),L.w,L.h);
    const face1Val = T.MathUtils.clamp(Math.cos(curYawRad), 0, 1);
    const face2Val = T.MathUtils.clamp(-Math.cos(curYawRad), 0, 1);

    // Decay pointer wake velocity smoothly each frame
    pointer.vx *= Math.exp(-dt * 5.2);
    pointer.vy *= Math.exp(-dt * 5.2);

    // Smooth subtle pointer sway
    const nx = pointer.active && !reducedMotion ? (pointer.x / L.w) * 2 - 1 : 0;
    const ny = pointer.active && !reducedMotion ? 1 - (pointer.y / L.h) * 2 : 0;
    pxSmooth += (nx - pxSmooth) * (1 - Math.exp(-dt * 2.2));
    pySmooth += (ny - pySmooth) * (1 - Math.exp(-dt * 2.2));

    // Fish react ONLY when Stage 1 is illuminated AND the cursor is actually MOVING inside the lighted column
    const ptrWorldX = (pointer.x / L.w - L.ax) * L.W;
    const ptrWorldY = (L.ay - pointer.y / L.h) * L.H;
    const inLightColumn = curSun1 > 0.55 && curYawRad < 0.45 && Math.abs(ptrWorldX) < 3.4;
    const ptrSpeed = Math.hypot(pointer.vx, pointer.vy);
    const wantInfluence = pointer.active && inLightColumn && ptrSpeed > 0.14 ? 1 : 0;
    const rate = wantInfluence ? 5.2 : 1.8;
    pointer.calmInfluence += (wantInfluence - pointer.calmInfluence) * (1 - Math.exp(-dt * rate));
    pointer.target.set(ptrWorldX, ptrWorldY, 0.0);

    // Real 3D Panoramic Gimbal Camera positioned at (0, 0, 13):
    //   yaw = 0°   -> looks at (0, 0, 0)     [Hero Fish + Reef + 2x TTC Glyph + Shaft 1]
    //   yaw = 90°  -> looks at (+13, 0, 13)  [The Idea — Luminous Deep Ocean Blue]
    //   yaw = 180° -> looks at (0, 0, 26)    [Three Audiences — Illuminated Cyan Water + Jellyfish]
    const camX = pxSmooth * 0.26 + 0.08 * sin(t * 0.25);
    const camY = pySmooth * 0.17 + 0.05 * cos(t * 0.36);
    const camZ = 13.0 + 0.05 * sin(t * 0.32);
    camera.position.set(camX, camY, camZ);

    const bank = T.MathUtils.clamp(-curYawVel * 0.005, -0.03, 0.03);
    camera.up.set(Math.sin(bank), Math.cos(bank), 0);

    const lookYaw = curYawRad - pxSmooth * 0.013;
    const lookX = camX + Math.sin(lookYaw) * 13.0;
    const lookZ = camZ - Math.cos(lookYaw) * 13.0;
    const lookY = camY + pySmooth * 0.14;
    camera.lookAt(lookX, lookY, lookZ);
    camera.updateMatrixWorld();

    // Update 2x subtle 3D TTC Outline Glyph (Stage 1 lit by sunlight; Stage 3 softly caught in dark ocean glow)
    ttcGlyph.mesh.visible = curSun1 > 0.02 && curYawRad < 1.28;
    // Stage 3 removed: keep ocean camera cleanly in Stage 0..2 (0°..90°)
    stage3RocksMesh.visible = false;
    ttcGlyph.mat.uniforms.uTime.value = t;
    ttcGlyph.mat.uniforms.uOpacity.value = Math.max(0, curSun1 - 0.10) * 0.21 * face1Val;

    // Update ambient drifting 3D fish along the 90° rotation flank
    transitFish.update(t, reducedMotion ? 0 : dt);

    // Update 39 boid-flocking 3D fish
    school.update(t, reducedMotion ? 0 : dt, L, curFishPhase, pointer);

    // Sequenced Stage 1 reveal: wait until the maximum/majority of fish reach the lighted column
    if (currentBeat === 1) {
      beat1Elapsed = Math.max(beat1Elapsed + dt, beat1StartAt ? (performance.now() - beat1StartAt) / 1000 : 0);
      const gathered = school.getGatheredRatio(L);
      if (!heroCopySignaled && (((beat1Elapsed >= 0.70 && gathered >= 0.52) || beat1Elapsed >= 1.55) && curYawRad < 0.125 || reducedMotion)) {
        heroCopySignaled = true;
        onHeroCopyReady?.(true);
      }
    }

    // Sequenced Stage 2 reveal: start crisp reveal as 90° camera rotation arrives
    if (currentBeat === 2 && !stage2Signaled) {
      if (Math.abs(curYawRad - PI * 0.5) < 0.24 || reducedMotion) {
        stage2Signaled = true;
        onStage2Ready?.(true);
      }
    }

    // Sequenced Stage 3 reveal: start crisp reveal as 180° camera rotation arrives
    if (currentBeat >= 3 && !stage3Signaled) {
      if (Math.abs(curYawRad - PI) < 0.24 || reducedMotion) {
        stage3Signaled = true;
        onStage3Ready?.(true);
      }
    }

    // Render ocean + bloom
    U.time.value = t;
    U.sun.value = curSun1;
    U.sun2.value = curSun2;
    U.ambientOcean.value = curAmbient;
    U.face1.value = face1Val;
    U.face2.value = face2Val;
    U.aspect.value = L.w / L.h;
    U.v2Floor.value = curV2Floor;
    U.v3Cave.value = curV3Cave;
    U.camTurn.value = T.MathUtils.clamp(turn, 0, 1);

    const activeBloom = Math.max(curSun1, curSun2);
    const weight=cave.weight(turn);
    if(weight>0)cave.render(fxCtx,L.w,L.h,turn,t,pxSmooth,pySmooth,weight,curV3Cave);
    renderer.setRenderTarget(rt);
    renderer.render(scene, camera);

    if (activeBloom > 0.04) {
      const b = blurMesh.material.uniforms;
      b.tex.value = rt.texture;
      b.bright.value = true;
      b.stepUV.value.set(0.88 / lit.width, 0);
      renderer.setRenderTarget(temp);
      renderer.render(blurScene, orthoCam);

      b.tex.value = temp.texture;
      b.bright.value = false;
      b.stepUV.value.set(0, 0.88 / lit.height);
      renderer.setRenderTarget(lit);
      renderer.render(blurScene, orthoCam);
      blitMesh.material.uniforms.light.value = lit.texture;
    } else {
      blitMesh.material.uniforms.light.value = null;
    }

    renderer.setRenderTarget(null);
    renderer.render(blitScene, orthoCam);
    // Stage 3 jellyfish render pass removed (moved to Section 2)

    drawMotes(Math.max(activeBloom, face2Val * 0.48, 0.18) * (1 - 0.62 * centre), t);
    cave.particles(fxCtx,turn,weight,pxSmooth,pySmooth);
  }

  rafId = requestAnimationFrame(frame);

  return {
    /**
     * Choreograph ocean state for the 6 pinned beats:
     *   0: Hero Beat 1 — Dark Ocean (0°, unlit, free moonlit fish)
     *   1: Hero Beat 2 — Lit Ocean (0°, sunlight column + gathering fish + subtle TTC glyph + left copy)
     *   2: Section 2 "The Idea" — 90° camera rotation into darker open water
     *   3, 4, 5: Section 3 "Three Audiences" — 180° camera rotation into illuminated cyan water (+ Jellyfish)
     */
    setBeat(beatIdx, opts = null) {
      currentBeat = beatIdx;
      if(beatIdx>=1)cave.warm();
      if (beatIdx !== 1) {
        beat1Elapsed = 0;
        beat1StartAt = 0;
        if (heroCopySignaled) {
          heroCopySignaled = false;
          onHeroCopyReady?.(false);
        }
      } else if (!beat1StartAt) {
        beat1StartAt = performance.now();
      }
      if (beatIdx !== 2 && stage2Signaled) {
        stage2Signaled = false;
        onStage2Ready?.(false);
      }
      if (beatIdx < 3) {
        jellyUserMoved = false;
        swimmer1.mode = "rest";
        jellyTarget.set(-0.68, L.phone ? L.H * 0.085 : 0.72);
      }
      if (beatIdx < 3 && stage3Signaled) {
        stage3Signaled = false;
        onStage3Ready?.(false);
      }
      if (beatIdx <= 0) {
        targetYawRad = 0;
        targetSun1 = 0.0;
        targetSun2 = 0.0;
        targetAmbient = 0.16;
        targetFishPhase = 0.0;
        if (opts && opts.immediate) {
          curYawRad = yawStart = yawGoal = 0;
          curYawVel = smoothYawVel = 0;
          curSun1 = curSun2 = curFishPhase = 0;
          curAmbient = 0.16;
        }
      } else if (beatIdx === 1) {
        targetYawRad = 0;
        targetSun1 = 1.0;
        targetSun2 = 0.0;
        targetAmbient = 0.38;
        targetFishPhase = 1.0;
      } else {
        targetYawRad = PI * 0.5; // Clamp at Stage 2 (90°): Manta ray cavern with Three Audiences content
        targetSun1 = 0.22;
        targetSun2 = 0.22;
        targetAmbient = 0.78;
        targetFishPhase = 0.35;
      }
      if (yawGoal !== targetYawRad) {
        yawStart = curYawRad;
        yawGoal = targetYawRad;
        turnTime = performance.now();
      }
    },
    setActive(active) {
      isActive = Boolean(active);
      if (isActive && rafId === null) {
        lastNow = performance.now();
        rafId = requestAnimationFrame(frame);
      }
    },
    destroy() {
      isActive = false;
      if (rafId !== null) cancelAnimationFrame(rafId);
      ro.disconnect();
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerleave", onPointerLeave);
      window.removeEventListener("click", onStageClick);
      cave.dispose();
      depthParticles.dispose();
      transitFish.dispose();
      jellyScene.remove(stage3Jelly.group);
      stage3Jelly.dispose();
      scene.remove(stage3RocksMesh);
      stage3RocksGeo.dispose();
      stage3RocksMat.dispose();
      cavernRockTex.dispose();
      ttcGlyph.mesh.geometry.dispose();
      ttcGlyph.mat.dispose();
      ttcGlyph.tex.dispose();
      L.reef?.dispose();
      rt.dispose();
      lit.dispose();
      temp.dispose();
      renderer.dispose();
    },
  };
}
