/**
 * Nocturne II — Procedural WebGL 2 Owl (Zero-Dependency ES Module)
 * --------------------------------------------------------------------------
 * Adapted directly from nocturne-ii.html:
 * - Procedural 1720x1120 feathered facial disc luminance map
 * - Real-time WebGL 2 spherical cornea refraction, amber-gold stroma irises,
 *   translucent nictitating membrane blink, and corneal catchlights
 * - Pointer-tracking head/eye orientation + click/tap pupil constriction
 * - Automatically pauses rendering when scrolled out of viewport or hidden
 */

const VERT_SRC = `#version 300 es
out vec2 uv;
void main(){
  vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2);
  uv=p;
  gl_Position=vec4(p*2.-1.,0.,1.);
}`;

const FRAG_SRC = `#version 300 es
precision highp float;
in vec2 uv;
out vec4 color;
uniform vec4 look; // common gaze, pupil dilation, upper lid tension
uniform vec2 shut, veil, head, viewSpan, viewCenterUV, camFocus;
uniform float irisOffset, camZoom, zoomProgress;
uniform sampler2D feathers;
uniform sampler2D noiseMap;
uniform float pixel;
float noiseField(vec2 p){return textureLod(noiseMap,(p+.5)/256.,0.).x;}
float sq(float x){return x*x;}
float gauss(float x){return exp(-x*x);}
float box(vec2 p,vec2 b,float r){
  vec2 q=abs(p)-b+r;
  return length(max(q,vec2(0)))+min(max(q.x,q.y),0.)-r;
}
float edge(float a,float b,float x){return 1.-smoothstep(a,b,x);}
vec3 stroma(vec2 q,float r,float pupil,float seed){
  float a=atan(q.y,q.x)/6.2831853+.5;
  float v=clamp((r-pupil)/(1.-pupil),0.,1.4);
  float k=a*256.;
  float r0=seed+v;
  float coarse=noiseField(vec2(cos(a*6.2831853),sin(a*6.2831853))*10.7+vec2(r0*3.,seed));
  float grain=noiseField(vec2(k,r0*32.));
  float wav=noiseField(vec2(k,r0*4.));
  float fold=noiseField(vec2(k*2.,r0*7.));
  float coll=.245+.19*(coarse-.5)+.096*(wav-.5)+.052*(fold-.5);
  float warp=k+4.2*(coarse-.5)+.65*(wav-.5)+.11*(grain-.5);
  float strands=noiseField(vec2(warp*2.,r0*2.5));
  float threads=noiseField(vec2(warp*4.,r0*4.));
  float hair=noiseField(vec2(warp*8.,r0*7.));
  float fleck=noiseField(vec2(k*4.,r0*92.));
  float band=gauss((v-coll)/.064);
  float valley=smoothstep(.56,.92,.41*wav+.4*fold+.19*coarse)*gauss((v-coll)*5.);
  float root=gauss((v-.12)*7.);
  float detail=(coarse-.5)*.22+(wav-.5)*.23+(strands-.5)*.16+
    (threads-.5)*.12+(hair-.5)*.09+(grain-.5)*.084+(fleck-.5)*.075;
  float ditch=gauss((v-.83-.046*coarse-.014*wav)*80.)*.07;
  float ray=gauss((strands-.27)*8.)*max(0.,.62-v)*.19;
  float pits=smoothstep(.66,.96,.48*noiseField(q*35.)+.52*noiseField(vec2(k,r0*15.)));
  float ripple=sin(135.*v+5.*wav+3.*fold)*smoothstep(.58,.89,v);
  float value=.69-.31*pits-.065*ripple+detail*(.95+root*.55)+band*.107-valley*.42-ditch-ray;
  value+=.082*sin(v*3.14)+.065*gauss((v-.92)*26.);
  value-=.15*root+.23*gauss(v*29.)+.43*smoothstep(.92,1.29,r);
  vec3 dark=vec3(.29,.064,.009),amber=vec3(1.,.545,.024),gold=vec3(1.,.905,.15);
  vec3 iris=mix(dark,amber,smoothstep(.04,.61,value));
  iris=mix(iris,gold,smoothstep(.52,.99,value));
  iris+=vec3(.10,.14,.23)*smoothstep(.85,1.13,value);
  return iris;
}
void main(){
  vec2 screen=camFocus+((uv-viewCenterUV)*vec2(viewSpan.x,-viewSpan.y))/camZoom;
  if(abs(screen.x)>5.||abs(screen.y)>3.4){color=vec4(0.,0.,0.,1.);return;}
  float roll=-.22*head.x-.16*head.y;
  vec2 ray=mat2(cos(roll),sin(roll),-sin(roll),cos(roll))*screen;
  vec2 pt=ray;
  for(int j=0;j<3;j++){
    float depth=1.98-.075*sq(pt.x)-.06*sq(pt.y)+.65*gauss(pt.x/.49)*gauss((pt.y-1.)/1.46);
    pt=(ray-depth*head)/sqrt(1.-head*head);
  }
  float side=pt.x<0.?-1.:1.;
  vec2 p=pt-vec2(2.08*side,0.);
  float d=length(p);

  float x=side*p.x;
  float lid=side<0.?shut.x:shut.y;
  float line=-.745-.563*x+.156*x*x+.089*x*x*x+look.w;
  float base=-.745-.563*x+.156*x*x+.089*x*x*x;
  vec2 tex=pt/vec2(8.6,5.6)+.5;
  float plume=texture(feathers,tex).r;
  float angle=atan(p.y,x);
  float under=p.y-base;
  float lower=1.032-.20*x*x;
  float upper=mix(line+.016*(plume-.2),lower+.08,lid)-.83*lid*(1.-lid)*(1.-x*x);
  float clearance=min(p.y-upper,lower-p.y);
  float aperture=edge(.994-pixel,1.+pixel,d)*smoothstep(-pixel,pixel,clearance);
  float seed=side<0.?8.53:26.74;
  vec3 result=vec3(0.);
  if(aperture>.0001){
    vec2 g=look.xy+head*.61-vec2(.018*side,.012);
    vec3 front=normalize(vec3(g,1.));
    vec3 right=normalize(vec3(1.,0.,-g.x));
    vec3 down=cross(front,right);
    vec3 globe=vec3(p,sqrt(2.89-dot(p,p)));
    vec2 q=vec2(dot(globe,right),dot(globe,down));
    float r=length(q);
    float pupil=look.z+irisOffset*side+.005*(noiseField(q*38.)-.5);
    vec3 iris=stroma(q,r,pupil,seed);
    float shadow=smoothstep(-.025,.72,p.y-upper-.035*x);
    vec3 light=mix(vec3(.095,.047,.029),vec3(1.1,1.04,.92),pow(shadow,.91));
    light*=.91+.155*smoothstep(-.56,.93,p.y);
    iris*=light;
    iris*=mix(vec3(1.,.81,.65),vec3(1.,1.07,1.06),smoothstep(-.42,.67,p.y));
    iris*=1.-.44*smoothstep(.922,1.,d);
    iris+=vec3(.29,.24,.088)*gauss((d-.97)/.014)*shadow;
    iris*=1.-.82*gauss((r-pupil)/.018);
    iris*=1.-.14*gauss((r-pupil-.035)/.013)*noiseField(q*73.);
    iris+=vec3(.13,.072,.021)*gauss((d-.941)/.018)*shadow;
    vec3 black=vec3(.004,.003,.009)+vec3(.014,.01,.012)*gauss((p.y+.245)/.21);
    result=mix(black,iris,smoothstep(pupil-.003-pixel*.55,pupil+.003+pixel*.55,r));
    vec2 c=p-vec2(-.098,-.338)-g*.29;
    c.x+=.24*c.y;
    c.y-=.19*c.x+.95*c.x*c.x+.003*noiseField(c*98.);
    float catchlight=edge(-pixel,pixel,box(c,vec2(.077,.044),.022));
    float glint=gauss(length(c-vec2(.115,-.045))/.014);
    float window=gauss(length(c*vec2(.83,1.2))/.132);
    vec3 reflection=vec3(.83,.91,1.)*(.046*window+.088*pow(window,3.)+.62*glint);
    reflection+=vec3(.97,.99,1.)*catchlight*(.87+.10*noiseField(c*60.));
    reflection+=vec3(.079,.062,.04)*gauss((p.y+.235+.23*p.x*p.x)/.049)*gauss((p.x+.15)/.32);
    reflection+=vec3(.105,.084,.053)*gauss((d-.985)/.008)*smoothstep(.06,.72,p.y);
    float sweep=side<0.?veil.x:veil.y;
    float border=-1.42+2.97*sweep-.29*p.y-.22*p.y*p.y;
    float cover=edge(-.014,.014,x-border);
    result=mix(result,result*.45+vec3(.155,.17,.167),cover);
    result*=1.-.55*gauss((x-border+.014)/.024);
    result+=vec3(.24,.245,.24)*gauss((x-border)/.008);
    reflection*=1.-smoothstep(.54,.84,zoomProgress);
    result=(result+reflection)*aperture*mix(.04,1.,smoothstep(.0,.14,clearance));
  }
  float waterline=gauss((d-1.035)/.009)*smoothstep(.25,.86,p.y)*smoothstep(-.05,.25,clearance);
  result+=vec3(.51,.346,.126)*waterline*(.2+.8*noiseField(p*8.));
  float fade=edge(1.46,2.19,d)*edge(3.54,4.25,abs(pt.x))*edge(1.87,2.54,abs(pt.y));
  float socket=smoothstep(1.031,1.14,d+.098*(plume-.18));
  float cheek=.64+.29*sin(angle)+.11*sin(angle*7.+.4);
  float brow=edge(-.085,.01,under-.09*plume)*edge(.06,1.05,-under);
  float strands=plume*1.20+plume*plume*.41;
  float ridge=gauss((under+.065)/.19);
  float lightmask=.67+.29*gauss((d-1.32)/.38)+.065*side;
  float bridge=gauss((abs(pt.x)-.48)/.34)*gauss((pt.y-.88)/.69);
  float intensity=max(socket*cheek*lightmask,brow*(.77+.35*ridge))*fade+.46*bridge;
  intensity*=1.+.10*side-.43*side*head.x;
  intensity*=1.-.71*gauss(pt.x/.21);
  vec3 featherLight=mix(vec3(.64,.62,.61),vec3(1.,.735,.45),gauss((d-1.13)/.52));
  result+=featherLight*(strands+.011)*intensity;
  float rim=gauss((d-1.058)/.017)*smoothstep(.04,.6,under);
  result+=vec3(.19,.14,.089)*rim*(.42+plume);
  float blinkSkin=smoothstep(-.05,.08,under)*edge(-.01,.012,p.y-upper)*edge(.99,1.03,d);
  result+=vec3(.123,.09,.058)*blinkSkin*(.37+1.05*plume+.38*noiseField(p*90.)+.11*cos(91.*(upper-p.y)+noiseField(p*22.)*3.));
  result+=vec3(.27,.19,.115)*gauss((p.y-upper)/.012)*edge(.94,1.,d)*lid;
  float h=pt.y-1.36;
  float shaft=pt.x+.014+.016*h;
  float bill=gauss(shaft/.105)*gauss(h/.57);
  result*=1.-.84*bill;
  result+=vec3(.65,.61,.55)*(.15*bill+.27*gauss(shaft/.046)*gauss((h-.19)/.39)
    +.5*gauss(shaft/.013)*gauss((h-.28)/.23));
  color=vec4(result,1.);
}`;

function randomSequence(seed) {
  return () => {
    seed = (Math.imul(1664525, seed) + 1013904223) >>> 0;
    return seed / 4294967296;
  };
}

function buildPlumeMap() {
  const W = 1720;
  const H = 1120;
  const R = 200;
  const a = new Uint8Array(W * H);
  const rand = randomSequence(62893);
  const jitter = () => rand() - 0.5;

  function line(x, y, X, Y, bend, ink, opacity) {
    const dx = X - x;
    const dy = Y - y;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(dx), Math.abs(dy))));
    const nx = -dy * bend;
    const ny = dx * bend;
    for (let i = 0; i < n; i++) {
      const t = i / n;
      const curve = 4 * t * (1 - t);
      const px = x + dx * t + nx * curve;
      const py = y + dy * t + ny * curve;
      if (px < 1 || py < 1 || px > W - 2 || py > H - 2) continue;
      const X0 = px | 0;
      const Y0 = py | 0;
      const u = px - X0;
      const v = py - Y0;
      const k = Y0 * W + X0;
      const b = opacity * (1 - t * t * t);
      const m = b * (1 - u);
      const r = b * u;
      a[k] += (ink - a[k]) * m * (1 - v) + 0.5;
      a[k + 1] += (ink - a[k + 1]) * r * (1 - v) + 0.5;
      a[k + W] += (ink - a[k + W]) * m * v + 0.5;
      a[k + W + 1] += (ink - a[k + W + 1]) * r * v + 0.5;
    }
  }

  for (const side of [-1, 1]) {
    function feather(x, y, angle, len, width, curve, strength, fluff) {
      const X = 860 + side * R * (2.08 + x);
      const Y = 560 + R * y;
      const dx = R * len * Math.cos(angle) * side;
      const dy = R * len * Math.sin(angle);
      const nx = -dy * side;
      const ny = dx * side;
      const bend = (t) => 4 * t * (1 - t) * curve;
      const base = 16 + rand() * 26;
      const num = Math.ceil(width * 170 + 18);
      for (const s of [-1, 1]) {
        let group = 0;
        let gain = 0;
        for (let i = 0; i < num; i++) {
          if (i % 5 === 0) {
            group = jitter() * 0.1;
            gain = 0.38 + rand() * 0.85;
          }
          const t = (i / num) * 0.92;
          const tip = Math.min(1.08, t + (0.25 + 0.28 * rand()) * (1 - t * 0.7) + group);
          const open =
            s *
            ((width * 0.66) / len) *
            (0.8 + 0.36 * rand()) *
            Math.pow(Math.sin(0.18 + 2.84 * t), 0.66);
          const end = bend(tip) + open + fluff * jitter() * 0.085;
          const start = bend(t) + open * 0.07;
          const stripe = 0.23 + 0.77 * Math.pow(Math.sin(t * 4.4 + 1.76), 2);
          const tone = (5 + strength * gain * stripe * (base + 90 * rand() ** 2)) * 1.24;
          line(
            X + dx * t + nx * start,
            Y + dy * t + ny * start,
            X + dx * tip + nx * end,
            Y + dy * tip + ny * end,
            side * (0.022 * s + jitter() * 0.058),
            Math.min(184, tone),
            0.58 + 0.34 * rand()
          );
        }
      }
      line(X, Y, X + dx, Y + dy, curve * side, strength * 85, 0.74);
    }

    for (let row = 7; row >= 0; row--) {
      const radius = 1.005 + 0.112 * row;
      for (let n = 0; n < 98; n++) {
        const u = -1.18 + (n + rand()) * 0.045;
        const r = radius + 0.072 * jitter();
        const x = Math.cos(u) * r;
        const y = Math.sin(u) * r;
        if (x < -1.86) continue;
        const angle = u - 0.4 * Math.sin(2 * u) + 0.26 * jitter();
        const light =
          (0.62 + 0.32 * Math.sin(u) + 0.16 * Math.cos(5 * u)) * (0.49 + rand() * 0.97);
        feather(
          x,
          y,
          angle,
          0.41 + 0.42 * rand(),
          0.066 + 0.064 * rand(),
          0.15 * jitter(),
          light * (1 - row * 0.055),
          0.64
        );
      }
    }

    for (let i = 0; i < 220; i++) {
      const angle = -1.45 + 4.74 * rand();
      const r = 1.003 + rand() * 0.136;
      feather(
        r * Math.cos(angle),
        r * Math.sin(angle),
        angle + 0.51 * jitter(),
        0.15 + 0.25 * rand(),
        0.035 + 0.04 * rand(),
        0.18 * jitter(),
        0.29 + rand() * 0.55,
        0.39
      );
    }

    for (let i = 0; i < 123; i++) {
      const x = -1.96 + 0.76 * rand();
      const y = 0.12 + 0.89 * rand();
      feather(
        x,
        y,
        1.72 + 0.34 * jitter(),
        0.38 + rand() * 0.63,
        0.049 + 0.056 * rand(),
        0.19 * jitter(),
        0.38 + 0.62 * rand(),
        0.45
      );
    }

    for (let row = 8; row >= 0; row--) {
      for (let n = 0; n < 64; n++) {
        const x = -2.03 + (n + rand()) * 0.049;
        const y =
          -0.745 -
          0.563 * x +
          0.156 * x * x +
          0.089 * x * x * x -
          row * 0.101 +
          0.041 * jitter();
        feather(
          x,
          y,
          -0.63 + 0.265 * jitter() + 0.09 * Math.sin(7 * x),
          0.45 + rand() * 0.61,
          0.046 + 0.08 * rand(),
          0.09 * jitter(),
          (0.39 + 0.91 * rand() ** 2) * (1 - row * 0.064),
          0.53
        );
      }
    }
  }
  return a;
}

export function initNocturneOwl({ stageEl, canvasEl, observeEl }) {
  if (!stageEl || !canvasEl) return { triggerPupilPulse: () => {}, setZoomProgress: () => {} };

  const gl = canvasEl.getContext("webgl2", {
    alpha: false,
    antialias: false,
    depth: false,
    stencil: false,
    powerPreference: "low-power",
  });

  if (!gl) return { triggerPupilPulse: () => {}, setZoomProgress: () => {} };

  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");

  const program = gl.createProgram();
  for (const [type, source] of [
    [gl.VERTEX_SHADER, VERT_SRC],
    [gl.FRAGMENT_SHADER, FRAG_SRC],
  ]) {
    const shader = gl.createShader(type);
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
      throw new Error(gl.getShaderInfoLog(shader));
    }
    gl.attachShader(program, shader);
    gl.deleteShader(shader);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    throw new Error(gl.getProgramInfoLog(program));
  }
  gl.useProgram(program);

  const uniform = (name) => gl.getUniformLocation(program, name);
  const U = {
    look: uniform("look"),
    shut: uniform("shut"),
    pixel: uniform("pixel"),
    head: uniform("head"),
    veil: uniform("veil"),
    offset: uniform("irisOffset"),
    viewSpan: uniform("viewSpan"),
    viewCenterUV: uniform("viewCenterUV"),
    camFocus: uniform("camFocus"),
    camZoom: uniform("camZoom"),
    zoomProgress: uniform("zoomProgress"),
  };

  const rng = randomSequence(43219);
  const lut = Uint8Array.from({ length: 256 * 256 }, () => rng() * 256);
  const map = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, map);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.R8, 256, 256, 0, gl.RED, gl.UNSIGNED_BYTE, lut);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);

  const disc = gl.createTexture();
  gl.activeTexture(gl.TEXTURE1);
  gl.bindTexture(gl.TEXTURE_2D, disc);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.R8, 1720, 1120, 0, gl.RED, gl.UNSIGNED_BYTE, buildPlumeMap());
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  gl.uniform1i(uniform("feathers"), 1);

  let tx = 0;
  let ty = 0;
  let hx = 0;
  let hy = 0;
  let vx = 0;
  let vy = 0;
  let ex = 0;
  let ey = 0;
  let clock = 0;
  let last = performance.now();
  let blinkAt = 4.2;
  let blinkBias = 0.008;
  let returnAt = Infinity;
  let notice = 0;
  let lightAt = -10;
  let source = 0;
  let left = 0.51;
  let right = 0.515;
  let visible = true;
  let frame = 0;
  let zoom = 0;
  let viewSpanX = 10.6;
  let viewSpanY = 7.8;

  function ease(p) {
    const t = clamp(p);
    return t * t * (3 - 2 * t);
  }

  function blink(t) {
    const membrane = ease(t / 0.054) * (1 - ease((t - 0.079) / 0.086));
    const upper = ease((t - 0.018) / 0.063) * (1 - ease((t - 0.098) / 0.127));
    return [upper, membrane];
  }

  function follow(e) {
    if (!e.isPrimary) return;
    const r = stageEl.getBoundingClientRect();
    if (!r.width || !r.height) return;
    const x = clamp((2 * (e.clientX - r.left)) / r.width - 1, -1, 1);
    const y = clamp((2 * (e.clientY - r.top)) / r.height - 1, -1, 1);
    const distance = Math.hypot(tx - x, ty - y);
    notice = Math.max(notice, clamp(distance * 1.2));
    if (distance > 0.99 && clock - blinkAt > 2.9) blinkAt = clock + 0.06;
    tx = x;
    ty = y;
    returnAt = e.pointerType === "touch" ? clock + 1.8 : Infinity;
    if (reduced.matches) {
      hx = 0.11 * x;
      hy = 0.08 * y;
      paint();
    }
  }

  function triggerPupilPulse() {
    lightAt = clock;
    source = tx;
    notice = 0;
    if (reduced.matches) {
      left = right = 0.37;
      paint();
    }
  }

  function rest() {
    tx = ty = 0;
    returnAt = Infinity;
    if (reduced.matches) {
      hx = hy = 0;
      left = right = 0.51;
      paint();
    }
  }

  stageEl.addEventListener("pointermove", follow, { passive: true });
  stageEl.addEventListener(
    "pointerdown",
    (e) => {
      if (e.target.closest("a, button, .site-header, .nav-dropdown")) return;
      if (e.isPrimary) {
        follow(e);
        triggerPupilPulse();
      }
    },
    { passive: true }
  );
  stageEl.addEventListener("pointerleave", (e) => {
    if (e.pointerType !== "touch") rest();
  });
  stageEl.addEventListener("pointercancel", rest);
  stageEl.addEventListener("pointerup", () => {
    if (reduced.matches) {
      left = right = 0.51;
      paint();
    }
  });
  window.addEventListener("blur", rest);

  function step(dt) {
    clock += dt;
    if (clock >= returnAt) rest();
    if (clock > blinkAt + 0.31) {
      blinkAt = clock + 5.2 + 5.6 * rng();
      blinkBias = (rng() - 0.5) * 0.026;
    }

    const speed = 14;
    const decay = Math.exp(-speed * dt);
    const dx = hx - 0.195 * tx;
    const dy = hy - 0.142 * ty;
    const ax = vx + speed * dx;
    const ay = vy + speed * dy;
    hx = 0.195 * tx + (dx + ax * dt) * decay;
    hy = 0.142 * ty + (dy + ay * dt) * decay;
    vx = (vx - speed * ax * dt) * decay;
    vy = (vy - speed * ay * dt) * decay;
    ex += (0.014 * tx - 0.055 * hx - ex) * (1 - Math.exp(-41 * dt));
    ey += (0.011 * ty - 0.052 * hy - ey) * (1 - Math.exp(-41 * dt));
    notice *= Math.exp(-1.86 * dt);

    const dark = 0.513 + 0.079 * notice + 0.008 * Math.sin(clock * 1.45);
    function pupil(radius, side) {
      const incident = source * side;
      const t = clock - lightAt - 0.076 + 0.016 * incident;
      const demand =
        dark +
        0.003 * side -
        (0.179 + 0.043 * incident) * ease(t / 0.115) * (1 - ease((t - 0.33) / 1.15));
      return radius + (demand - radius) * (1 - Math.exp(-dt * (demand < radius ? 21 : 5.9)));
    }
    left = pupil(left, -1);
    right = pupil(right, 1);
  }

  function pose() {
    const [a, b] = blink(clock - blinkAt);
    const [c, d] = blink(clock - blinkAt - blinkBias);
    const eyeZ = clamp(zoom / 0.80, 0, 1);
    const calm = Math.pow(1 - clamp(eyeZ * 1.9), 2);
    const dilation = 0.14 * ease((eyeZ - 0.16) / 0.56);
    const pupilRadius = Math.min(0.72, (left + right) * 0.5 + dilation);
    return [
      ex * calm,
      ey * calm,
      pupilRadius,
      (0.011 * Math.sin(0.86 * clock) - 0.038 * notice + 0.13 * hy) * calm,
      a * calm,
      c * calm,
      hx * calm,
      hy * calm,
      b * calm,
      d * calm,
      (right - left) * 0.5 * calm,
    ];
  }

  function paint() {
    const [x, y, r, w, lidL, lidR, xh, yh, vL, vR, offset] = pose();
    const eyeZ = clamp(zoom / 0.80, 0, 1);
    const panT = 1 - Math.pow(1 - eyeZ, 2.4);
    const focusX = 2.049 * panT;
    const focusY = -0.020 * panT;
    const baseCenterY = (stageEl.clientWidth || window.innerWidth) <= 640 ? 0.66 : 0.60;
    const centerY = baseCenterY - (baseCenterY - 0.50) * panT;
    const camZoom = Math.pow(20, Math.pow(eyeZ, 1.35));

    gl.uniform4f(U.look, x, y, r, w);
    gl.uniform2f(U.shut, lidL, lidR);
    gl.uniform2f(U.head, xh, yh);
    gl.uniform2f(U.veil, vL, vR);
    gl.uniform1f(U.offset, offset);
    gl.uniform2f(U.viewSpan, viewSpanX, viewSpanY);
    gl.uniform2f(U.viewCenterUV, 0.5, centerY);
    gl.uniform2f(U.camFocus, focusX, focusY);
    gl.uniform1f(U.camZoom, camZoom);
    gl.uniform1f(U.zoomProgress, eyeZ);
    gl.uniform1f(U.pixel, (0.65 * viewSpanX) / Math.max(1, canvasEl.width * camZoom));
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }

  function resize() {
    const r = stageEl.getBoundingClientRect();
    if (!r.width || !r.height) return;
    // Full-viewport canvas preserves exact owl framing in Stage 1 while enabling crisp 20x eye-portal dive
    const unit = Math.max(1, Math.min(r.width / 10.6, r.height / 7.8));
    viewSpanX = r.width / unit;
    viewSpanY = r.height / unit;
    const rawDensity = Math.min(Math.max(1.2, window.devicePixelRatio || 1), 1.85);
    const density = Math.min(rawDensity, 2200 / Math.max(1, Math.max(r.width, r.height)));
    canvasEl.style.width = `${r.width}px`;
    canvasEl.style.height = `${r.height}px`;
    canvasEl.width = Math.max(1, Math.round(r.width * density));
    canvasEl.height = Math.max(1, Math.round(r.height * density));
    gl.viewport(0, 0, canvasEl.width, canvasEl.height);
    paint();
  }

  function animate(now) {
    const dt = clamp((now - last) * 0.001, 0, 0.08);
    last = now;
    step(dt);
    paint();
    frame = requestAnimationFrame(animate);
  }

  function play() {
    cancelAnimationFrame(frame);
    last = performance.now();
    if (visible && !document.hidden && !reduced.matches && zoom < 0.81) {
      frame = requestAnimationFrame(animate);
    } else {
      blinkAt = clock + 5;
      paint();
    }
  }

  function setZoomProgress(nextZoom) {
    const prevPaused = zoom >= 0.81;
    zoom = clamp(nextZoom, 0, 1);
    const nextPaused = zoom >= 0.81;
    if (zoom < 0.82) {
      paint();
    }
    if (prevPaused !== nextPaused) {
      play();
    }
  }

  new ResizeObserver(resize).observe(stageEl);
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    play();
  }).observe(observeEl || stageEl);
  document.addEventListener("visibilitychange", play);
  reduced.addEventListener("change", play);

  resize();
  play();

  return { triggerPupilPulse, setZoomProgress };
}
