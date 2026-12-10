/* Miftaul Amin - Evidence Board portfolio interactions */
(function () {
  "use strict";
  const $ = (s, c) => (c || document).querySelector(s);
  const $$ = (s, c) => [...(c || document).querySelectorAll(s)];
  const now = () => new Date().toTimeString().slice(0, 8);

  /* ---------- flags ---------- */
  const won = new Set();
  function awardFlag(key) {
    if (won.has(key)) return;
    won.add(key);
    const el = $(`.flag[data-flag="${key}"]`);
    if (el) el.classList.add("won");
    $("#flagCount").textContent = `${won.size} / 3`;
    if (won.size === 3) {
      const st = $("#flagStamp");
      st.classList.add("show");
      setTimeout(() => st.classList.remove("show"), 2600);
    }
  }

  /* ---------- hero evidence board ---------- */
  const BOARD = {
    hackerone: ["HACKERONE BUG HUNT 2026 - Finalist", "Placed as a finalist in HackerOne's live bug hunt, competing against a field of security researchers - real programs, real reports, real triage."],
    technonext: ["TECHNONEXT CYBER INVASION ’25 - Finalist", "Finalist at the TechnoNext Cyber Invasion 2025 national cybersecurity competition."],
    bsc: ["B.SC. CSE - IIUC (2025–2029)", "Undergraduate computer science student at International Islamic University of Chittagong, based in Chattogram."],
    labs: ["HANDS-ON LABS - where the skills were built", "Practical, repeated practice: OWASP Juice Shop web exploitation, HackTheBox and TryHackMe environments, VulnHub machines and Metasploitable 2."],
  };
  $$("#boardSvg .node, .board-mobile-card").forEach((node) => {
    const activate = () => {
      $$("#boardSvg .node, .board-mobile-card").forEach((n) => {
        n.classList.remove("active");
        if (n.classList.contains("board-mobile-card")) n.setAttribute("aria-pressed", "false");
      });
      node.classList.add("active");
      if (node.classList.contains("board-mobile-card")) node.setAttribute("aria-pressed", "true");
      const d = BOARD[node.dataset.node];
      if (d) {
        $("#boardDetailTitle").textContent = d[0];
        $("#boardDetailText").textContent = d[1];
        const bd = $("#boardDetail");
        if (bd) { bd.classList.remove("swap"); void bd.offsetWidth; bd.classList.add("swap"); }
      }
    };
    node.addEventListener("click", activate);
    if (node.classList.contains("node")) {
      node.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); activate(); } });
    }
  });

  /* ---------- lab tabs ---------- */
  function showLab(key) {
    $$(".lab-tab").forEach((t) => t.classList.toggle("on", t.dataset.lab === key));
    $$(".lab-panel").forEach((p) => p.classList.toggle("on", p.dataset.panel === key));
  }
  $$(".lab-tab").forEach((t) => t.addEventListener("click", () => showLab(t.dataset.lab)));
  $$("[data-goto-lab]").forEach((a) => a.addEventListener("click", () => showLab(a.dataset.gotoLab)));

  /* ---------- Lab: show the ORIGINAL projects ---------- */
  const ORIG_NOTES = {
    secmon: "Original desktop screens - use the thumbnails to inspect each panel, or open the repo to run it.",
    keshwood: "Live production store at keshwood.com - browse categories and products inside the frame.",
    sustota: "Live production app - use its demo-data entry inside the frame to explore without an account.",
  };
  $$("[data-load-original]").forEach((btn) => btn.addEventListener("click", () => {
    const panel = btn.closest(".lab-panel");
    const frame = panel?.querySelector("iframe.orig-iframe");
    const poster = panel?.querySelector(".orig-poster");
    const verdict = panel?.querySelector("[data-orig-verdict]");
    const key = panel?.dataset.panel;
    if (!frame) return;
    const spinner = panel?.querySelector(".orig-loading");
    btn.disabled = true;
    btn.textContent = "● Loading original…";
    frame.hidden = false; /* start loading now (poster + spinner stack above it) */
    frame.closest(".orig-frame")?.classList.add("loaded");
    if (spinner) spinner.hidden = false;
    if (verdict) verdict.textContent = "Loading the original project in the frame…";
    let settled = false;
    const finish = (ok) => {
      if (settled) return;
      settled = true;
      if (spinner) spinner.hidden = true;
      if (ok) {
        frame.hidden = false;
        if (poster) poster.style.display = "none";
        btn.textContent = "● Original loaded - interact in the frame";
        if (verdict) verdict.innerHTML = `<b class="good">✓ Original loaded.</b> ${ORIG_NOTES[key] || ""}`;
      } else {
        frame.hidden = true;
        frame.removeAttribute("src");
        if (poster) poster.style.display = "";
        btn.disabled = false;
        btn.textContent = "▶ Retry loading original";
        if (verdict) verdict.innerHTML = `<b class="bad">This site won't embed here.</b> The poster above is a real screenshot of the original - use “Open full screen ↗” to use it directly.`;
      }
      if (key) awardFlag(key);
    };
    if (frame.getAttribute("src")) { finish(true); return; }
    frame.addEventListener("load", () => {
      let blocked = false;
      try { blocked = !!frame.contentDocument && frame.contentDocument.location.href.startsWith("about:blank"); } catch (e) { blocked = false; }
      setTimeout(() => finish(!blocked), blocked ? 0 : 600);
    }, { once: true });
    /* Never abort a slow load: after 12s just update the message and keep waiting. */
    setTimeout(() => {
      if (!settled && verdict) verdict.textContent = "Still loading… slow connection - the frame will appear when ready, or use “Open full screen ↗”.";
    }, 12000);
    frame.src = frame.dataset.src;
  }));
  const smMain = $("#smGalleryMain");
  if (smMain) {
    $$(".sm-thumb").forEach((t) => t.addEventListener("click", () => {
      smMain.src = t.dataset.img;
      $$(".sm-thumb").forEach((x) => x.classList.toggle("sel", x === t));
      const v = $("#secmonVerdict");
      if (v) v.innerHTML = `<b class="good">✓ Original SecMon screen:</b> ${t.dataset.label}`;
      awardFlag("secmon");
    }));
  }
  $$("[data-award]").forEach((a) => a.addEventListener("click", () => awardFlag(a.dataset.award)));

  /* ---------- arsenal filter ---------- */
  $$("#arsenalFilters .f").forEach((f) => f.addEventListener("click", () => {
    $$("#arsenalFilters .f").forEach((x) => x.classList.remove("on"));
    f.classList.add("on");
    const cat = f.dataset.filter;
    let i = 0;
    $$("#toolGrid .tool").forEach((t) => {
      const show = cat === "all" || t.dataset.cat === cat;
      t.classList.toggle("hide", !show);
      t.classList.remove("pop");
      if (show) { t.style.animationDelay = `${i++ * 45}ms`; void t.offsetWidth; t.classList.add("pop"); }
    });
  }));

  /* ---------- GhostCursor smoke (React Bits port, hero-only, full-width) ---------- */
  const finePointer = window.matchMedia("(pointer:fine)").matches;
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const ghostCanvas = $("#ghostCanvas"), heroGridEl = $(".hero-grid");
  if (ghostCanvas && heroGridEl && finePointer && !reducedMotion) {
    const VERTEX = `#version 300 es
in vec2 aPosition;
out vec2 vUv;
void main() {
  vUv = aPosition * 0.5 + 0.5;
  gl_Position = vec4(aPosition, 0.0, 1.0);
}`;
    const NOISE = `
vec2 hash2(vec2 p) {
  vec3 p3 = fract(vec3(p.xyx) * vec3(0.1031, 0.103, 0.0973));
  p3 += dot(p3, p3.yzx + 33.33);
  return fract((p3.xx + p3.yz) * p3.zy) * 2.0 - 1.0;
}
vec3 gradientNoise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * f * (f * (f - 2.0) + 1.0);
  vec2 du = 30.0 * f * f * (f * (f - 2.0) + 1.0);
  vec2 ga = hash2(i);
  vec2 gb = hash2(i + vec2(1.0, 0.0));
  vec2 gc = hash2(i + vec2(0.0, 1.0));
  vec2 gd = hash2(i + vec2(1.0, 1.0));
  float va = dot(ga, f);
  float vb = dot(gb, f - vec2(1.0, 0.0));
  float vc = dot(gc, f - vec2(0.0, 1.0));
  float vd = dot(gd, f - vec2(1.0, 1.0));
  float k = va - vb - vc + vd;
  float value = va + u.x * (vb - va) + u.y * (vc - va) + u.x * u.y * k;
  vec2 slope = ga + u.x * (gb - ga) + u.y * (gc - ga) + u.x * u.y * (ga - gb - gc + gd) + du * (u.yx * k + vec2(vb, vc) - va);
  return vec3(value, slope);
}
`;
    const SIM = `#version 300 es
precision highp float;
in vec2 vUv;
out vec4 fragColor;
uniform sampler2D uState;
uniform vec2 uSize;
uniform float uDt;
uniform float uTime;
uniform float uDecay;
uniform float uDrag;
uniform vec2 uDrift;
uniform float uTurbulence;
uniform float uSwirl;
uniform vec2 uFrom;
uniform vec2 uTo;
uniform float uRadius;
uniform float uTrail;
uniform float uIdle;
uniform vec2 uVelocity;
uniform vec4 uPuff;
${NOISE}
float erf(float x) {
  float x2 = x * x;
  return sign(x) * sqrt(1.0 - exp(-x2 * (1.2732395 + 0.147 * x2) / (1.0 + 0.147 * x2)));
}
vec2 curl(vec2 p) {
  vec3 a = gradientNoise(p * uSwirl + vec2(uTime * 0.11, -uTime * 0.07));
  vec3 b = gradientNoise(p * uSwirl * 2.03 + vec2(-uTime * 0.13, uTime * 0.09) + 17.3);
  vec2 g = a.yz + b.yz * 0.5;
  return vec2(g.y, -g.x);
}
vec4 fetch(vec2 p) {
  if (p.x < 0.0 || p.y < 0.0 || p.x > uSize.x || p.y > uSize.y) return vec4(0.0);
  return texture(uState, p / uSize);
}
void main() {
  vec2 p = gl_FragCoord.xy;
  vec4 here = texture(uState, vUv);
  vec2 flow = here.gb + curl(p) * uTurbulence + uDrift;
  vec4 state = fetch(p - flow * uDt);
  float density = state.r * uDecay;
  vec2 velocity = state.gb * uDrag;
  float sigma = max(uRadius, 0.5);
  vec2 ab = uTo - uFrom;
  float len = length(ab);
  float trail = 0.0;
  if (len > 0.25) {
    vec2 dir = ab / len;
    vec2 ap = p - uFrom;
    float along = dot(ap, dir);
    float across = dot(ap, vec2(-dir.y, dir.x));
    float k = 1.4142136 * sigma;
    trail = exp(-across * across / (2.0 * sigma * sigma)) * 0.5 * (erf(along / k) - erf((along - len) / k));
  }
  vec2 dh = p - uTo;
  float head = exp(-dot(dh, dh) / (2.0 * sigma * sigma));
  density += uTrail * trail + uIdle * uDt * head;
  velocity += (uVelocity - velocity) * clamp(trail * 0.65, 0.0, 1.0);
  if (uPuff.w > 0.0) {
    vec2 d = p - uPuff.xy;
    float r2 = dot(d, d);
    float g = exp(-r2 / (2.0 * uPuff.z * uPuff.z));
    density += uPuff.w * g;
    velocity += (r2 > 0.0001 ? d / sqrt(r2) : vec2(0.0)) * g * uPuff.w * uPuff.z * 2.2;
  }
  fragColor = vec4(clamp(density, 0.0, 6.0), velocity, 1.0);
}`;
    const SHADE = `#version 300 es
precision highp float;
in vec2 vUv;
out vec4 fragColor;
uniform sampler2D uState;
uniform vec2 uSimSize;
uniform vec2 uView;
uniform vec2 uHead;
uniform float uHeadSize;
uniform float uHeadAmount;
uniform float uTime;
uniform vec3 uColor;
uniform float uDetail;
uniform float uNoiseScale;
uniform vec2 uFlow;
uniform float uBrightness;
uniform float uTheme;
float hash(vec2 p) {
  vec3 p3 = fract(vec3(p.xyx) * 0.1031);
  p3 += dot(p3, p3.yzx + 33.33);
  return fract((p3.x + p3.y) * p3.z);
}
float noise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x), mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), f.x), f.y);
}
float fbm(vec2 p) {
  float v = 0.0; float a = 0.5;
  mat2 m = mat2(0.8776, 0.4794, -0.4794, 0.8776);
  for (int i = 0; i < 4; i++) { v += a * noise(p); p = m * p * 2.0; a *= 0.5; }
  return v;
}
float fbm5(vec2 p) {
  float v = 0.0; float a = 0.5;
  mat2 m = mat2(0.8776, 0.4794, -0.4794, 0.8776);
  for (int i = 0; i < 5; i++) { v += a * noise(p); p = m * p * 2.0; a *= 0.52; }
  return v;
}
vec4 cubic(sampler2D tex, vec2 uv, vec2 size) {
  vec2 st = uv * size - 0.5;
  vec2 i = floor(st);
  vec2 f = st - i;
  vec2 f2 = f * f;
  vec2 f3 = f2 * f;
  vec2 w0 = (1.0 - 3.0 * f + 3.0 * f2 - f3) / 6.0;
  vec2 w1 = (4.0 - 6.0 * f2 - f3) / 6.0;
  vec2 w2 = (1.0 + 3.0 * f + 3.0 * f2 - f3) / 6.0;
  vec2 w3 = f3 / 6.0;
  vec2 g0 = w0 + w1;
  vec2 g1 = w2 + w3;
  vec2 c0 = (i + 0.5 + w1 / g0 - 1.0) / size;
  vec2 c1 = (i + 0.5 + w3 / g1 + 1.0) / size;
  vec4 a = texture(tex, c0) * g0.x + texture(tex, vec2(c1.x, c0.y)) * g1.x;
  vec4 b = texture(tex, vec2(c0.x, c1.y)) * g0.x + texture(tex, c1) * g1.x;
  return a * g0.y + b * g1.y;
}
float field(vec2 uv, vec2 p) {
  vec2 d = p - uHead;
  return cubic(uState, uv, uSimSize).r + uHeadAmount * exp(-dot(d, d) / (2.0 * uHeadSize * uHeadSize));
}
void main() {
  vec2 p = vUv * uView;
  float density = field(vUv, p);
  if (density < 0.002) { fragColor = vec4(0.0); return; }
  vec2 step = vec2(1.5) / uSimSize;
  float dx = field(vUv + vec2(step.x, 0.0), p + vec2(step.x * uView.x, 0.0)) - field(vUv - vec2(step.x, 0.0), p - vec2(step.x * uView.x, 0.0));
  float dy = field(vUv + vec2(0.0, step.y), p + vec2(0.0, step.y * uView.y)) - field(vUv - vec2(0.0, step.y), p - vec2(0.0, step.y * uView.y));
  vec2 n = (p + uFlow) * uNoiseScale;
  float t = uTime;
  vec2 q = vec2(fbm(n + t * 0.1), fbm(n + vec2(5.2, 1.3) + t * 0.1));
  vec2 r = vec2(fbm(n + q * 1.8 + vec2(1.7, 9.2) + t * 0.15), fbm(n + q * 1.8 + vec2(8.3, 2.8) + t * 0.15));
  float smoke = fbm5(n + r * 1.1);
  float wisp = pow(smoothstep(0.18, 0.82, smoke), 2.0) * 2.8;
  float body = density * mix(1.0, wisp, uDetail);
  float cloud = body * smoothstep(0.0, 0.32, body) * 1.15;
  if (cloud <= 0.0) { fragColor = vec4(0.0); return; }
  vec3 normal = normalize(vec3(-dx * 2.2, -dy * 2.2, 1.0) + vec3((q - 0.5) * 0.35 * uDetail, 0.0));
  float light = 0.7 + 0.5 * max(dot(normal, normalize(vec3(-0.35, 0.55, 0.75))), 0.0);
  float core = smoothstep(0.7, 2.2, cloud);
  vec3 tint = mix(uColor * light, mix(uColor, vec3(1.0), 0.55) * light, core);
  vec3 ink = mix(uColor, uColor * 0.78, core * 0.6) * (1.12 - 0.12 * light);
  vec3 color = mix(tint * uBrightness, ink, uTheme) * cloud;
  fragColor = vec4(color, cloud);
}`;
    const DOWN = `#version 300 es
precision highp float;
in vec2 vUv;
out vec4 fragColor;
uniform sampler2D uSource;
uniform vec2 uTexel;
uniform float uThreshold;
void main() {
  vec4 a = texture(uSource, vUv + uTexel * vec2(-0.5, -0.5));
  vec4 b = texture(uSource, vUv + uTexel * vec2(0.5, -0.5));
  vec4 c = texture(uSource, vUv + uTexel * vec2(-0.5, 0.5));
  vec4 d = texture(uSource, vUv + uTexel * vec2(0.5, 0.5));
  vec4 color = (a + b + c + d) * 0.25;
  float peak = max(color.r, max(color.g, color.b));
  float keep = peak > 0.0 ? max(peak - uThreshold, 0.0) / peak : 0.0;
  fragColor = color * keep;
}`;
    const BLUR = `#version 300 es
precision highp float;
in vec2 vUv;
out vec4 fragColor;
uniform sampler2D uSource;
uniform vec2 uDirection;
void main() {
  vec4 color = texture(uSource, vUv) * 0.181862;
  color += (texture(uSource, vUv + uDirection * 1.423135) + texture(uSource, vUv - uDirection * 1.423135)) * 0.284316;
  color += (texture(uSource, vUv + uDirection * 3.326702) + texture(uSource, vUv - uDirection * 3.326702)) * 0.106598;
  color += (texture(uSource, vUv + uDirection * 5.242989) + texture(uSource, vUv - uDirection * 5.242989)) * 0.018156;
  fragColor = color;
}`;
    const COMPOSITE = `#version 300 es
precision highp float;
in vec2 vUv;
out vec4 fragColor;
uniform sampler2D uShade;
uniform sampler2D uBloom0;
uniform sampler2D uBloom1;
uniform sampler2D uBloom2;
uniform vec2 uShadeSize;
uniform vec3 uWeights;
uniform float uBloom;
uniform float uPresence;
uniform float uGrain;
uniform float uEdge;
uniform float uTime;
uniform float uTheme;
uniform vec3 uColor;
float hash(vec2 p) {
  vec3 p3 = fract(vec3(p.xyx) * 0.1031);
  p3 += dot(p3, p3.yzx + 33.33);
  return fract((p3.x + p3.y) * p3.z);
}
vec4 cubic(sampler2D tex, vec2 uv, vec2 size) {
  vec2 st = uv * size - 0.5;
  vec2 i = floor(st);
  vec2 f = st - i;
  vec2 f2 = f * f;
  vec2 f3 = f2 * f;
  vec2 w0 = (1.0 - 3.0 * f + 3.0 * f2 - f3) / 6.0;
  vec2 w1 = (4.0 - 6.0 * f2 - f3) / 6.0;
  vec2 w2 = (1.0 + 3.0 * f + 3.0 * f2 - f3) / 6.0;
  vec2 w3 = f3 / 6.0;
  vec2 g0 = w0 + w1;
  vec2 g1 = w2 + w3;
  vec2 c0 = (i + 0.5 + w1 / g0 - 1.0) / size;
  vec2 c1 = (i + 0.5 + w3 / g1 + 1.0) / size;
  vec4 a = texture(tex, c0) * g0.x + texture(tex, vec2(c1.x, c0.y)) * g1.x;
  vec4 b = texture(tex, vec2(c0.x, c1.y)) * g0.x + texture(tex, c1) * g1.x;
  return a * g0.y + b * g1.y;
}
void main() {
  vec4 shade = cubic(uShade, vUv, uShadeSize);
  vec4 bloom = texture(uBloom0, vUv) * uWeights.x + texture(uBloom1, vUv) * uWeights.y + texture(uBloom2, vUv) * uWeights.z;
  vec2 edge = min(vUv, 1.0 - vUv);
  float vignette = mix(1.0 - uEdge, 1.0, clamp(min(edge.x, edge.y) * 2.0, 0.0, 1.0));
  float fade = uPresence * vignette;
  float grain = hash(gl_FragCoord.xy + fract(uTime * 7.13) * 91.7) - 0.5;
  if (uTheme > 0.5) {
    float coverage = 1.0 - exp(-(shade.a + bloom.a * uBloom * 0.6) * 0.95);
    coverage = clamp(coverage * fade * (1.0 + grain * uGrain * 2.0), 0.0, 1.0);
    vec3 pigment = shade.a > 0.0001 ? clamp(shade.rgb / shade.a, 0.0, 1.0) : uColor;
    fragColor = vec4(pow(pigment, vec3(1.0 / 2.2)) * coverage, coverage);
    return;
  }
  vec3 color = (shade.rgb + bloom.rgb * uBloom) * fade;
  color = pow(1.0 - exp(-color * 0.95), vec3(1.0 / 2.2));
  color += color * grain * uGrain * 2.0;
  color = clamp(color + (hash(gl_FragCoord.xy * 1.37) - 0.5) / 255.0, 0.0, 1.0);
  fragColor = vec4(color, max(color.r, max(color.g, color.b)));
}`;

    const SET = {
      color: [0.71, 0.204, 0.165].map((c) => Math.pow(c, 2.2)), /* #B5342A evidence red */
      brightness: 1, size: 80, trail: 50, inertia: 0.5, turbulence: 0.5, drift: 0.3,
      detail: 1, grain: 0.05, bloom: 0.6, bloomRadius: 1, threshold: 0.025, edge: 0.12,
      fadeDelay: 1000, fadeDuration: 1500, maxRatio: 2, budget: 600000, theme: 1,
    };
    const INTRO_MS = 1900;
    const clamp01 = (v, mn, mx) => Math.min(mx, Math.max(mn, v));
    /* smoke colour follows the page theme: deep red on paper, coral glow on dark */
    const applyGhostColor = () => {
      const dark = document.documentElement.dataset.theme === "dark";
      const rgb = dark ? [1, 0.48, 0.38] : [0.71, 0.204, 0.165];
      SET.color = rgb.map((c) => Math.pow(c, 2.2));
    };
    applyGhostColor();
    addEventListener("themechange", applyGhostColor);

    let gl = null, programs = null, sims = [], shadeT = null, downs = [], blurs = [], vao = null, buf = null;
    const compile = (type, source) => {
      const sh = gl.createShader(type);
      if (!sh) return null;
      gl.shaderSource(sh, source); gl.compileShader(sh);
      return sh;
    };
    const linkProg = (vertex, fragSource) => {
      const fragment = compile(gl.FRAGMENT_SHADER, fragSource);
      const program = vertex && fragment ? gl.createProgram() : null;
      if (!vertex || !fragment || !program) { if (fragment) gl.deleteShader(fragment); return null; }
      gl.attachShader(program, vertex); gl.attachShader(program, fragment);
      gl.bindAttribLocation(program, 0, "aPosition"); gl.linkProgram(program);
      if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return null;
      const uniforms = {};
      const count = gl.getProgramParameter(program, gl.ACTIVE_UNIFORMS);
      for (let i = 0; i < count; i++) {
        const info = gl.getActiveUniform(program, i);
        if (info) uniforms[info.name] = gl.getUniformLocation(program, info.name);
      }
      return { program, fragment, uniforms };
    };
    const createTarget = () => {
      const texture = gl.createTexture();
      gl.bindTexture(gl.TEXTURE_2D, texture);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      return { texture, framebuffer: gl.createFramebuffer(), width: 0, height: 0 };
    };
    const allocate = (target, w, h) => {
      if (target.width === w && target.height === h) return false;
      target.width = w; target.height = h;
      gl.bindTexture(gl.TEXTURE_2D, target.texture);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA16F, w, h, 0, gl.RGBA, gl.HALF_FLOAT, null);
      gl.bindFramebuffer(gl.FRAMEBUFFER, target.framebuffer);
      gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, target.texture, 0);
      gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
      return true;
    };
    function initGL() {
      gl = ghostCanvas.getContext("webgl2", { alpha: true, premultipliedAlpha: true, antialias: false, depth: false, stencil: false, powerPreference: "default" });
      if (!gl || !gl.getExtension("EXT_color_buffer_float")) return false;
      const vertex = compile(gl.VERTEX_SHADER, VERTEX);
      const sim = linkProg(vertex, SIM), shadeP = linkProg(vertex, SHADE), down = linkProg(vertex, DOWN), blur = linkProg(vertex, BLUR), comp = linkProg(vertex, COMPOSITE);
      if (!vertex || !sim || !shadeP || !down || !blur || !comp) return false;
      [sim, shadeP, down, blur, comp].forEach((p) => gl.deleteShader(p.fragment));
      programs = { sim, shade: shadeP, down, blur, composite: comp };
      vao = gl.createVertexArray(); gl.bindVertexArray(vao);
      buf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, buf);
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
      gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
      gl.disable(gl.BLEND); gl.disable(gl.DEPTH_TEST);
      sims = [createTarget(), createTarget()]; shadeT = createTarget();
      downs = [createTarget(), createTarget(), createTarget()]; blurs = [createTarget(), createTarget(), createTarget()];
      return true;
    }
    if (initGL()) {
      const view = { width: 1, height: 1, ratio: 1, sim: 0.25, shade: 1 };
      const ghost = { x: 0, y: 0, vx: 0, vy: 0, px: 0, py: 0, ready: false };
      const pointer = { x: 0, y: 0, inside: false, moved: -1e9 };
      const flow = { y: 0 };
      const puffs = [];
      let presence = 0, current = 0, raf = 0, last = 0, clock = 0, visible = true;
      let pageVisible = document.visibilityState !== "hidden", lost = false, dirty = true, disposed = false;
      let introLive = true, introStart = -1;

      const resizeGhost = () => {
        const rect = ghostCanvas.getBoundingClientRect();
        const width = Math.max(1, Math.round(rect.width)), height = Math.max(1, Math.round(rect.height));
        const ratio = Math.min(window.devicePixelRatio || 1, SET.maxRatio);
        view.width = width; view.height = height; view.ratio = ratio;
        const cw = Math.max(1, Math.round(width * ratio)), ch = Math.max(1, Math.round(height * ratio));
        if (ghostCanvas.width !== cw || ghostCanvas.height !== ch) { ghostCanvas.width = cw; ghostCanvas.height = ch; }
        view.shade = Math.min(1, Math.sqrt(SET.budget / (width * height)));
        const sw = Math.max(8, Math.round(width * view.shade)), sh = Math.max(8, Math.round(height * view.shade));
        allocate(shadeT, sw, sh);
        let w = Math.max(4, Math.round(sw / 2)), h = Math.max(4, Math.round(sh / 2));
        for (let i = 0; i < 3; i++) { allocate(downs[i], w, h); allocate(blurs[i], w, h); w = Math.max(2, Math.round(w / 2)); h = Math.max(2, Math.round(h / 2)); }
        view.sim = Math.min(0.35, 220 / Math.max(width, height));
        allocate(sims[0], Math.max(16, Math.round(width * view.sim)), Math.max(16, Math.round(height * view.sim)));
        allocate(sims[1], sims[0].width, sims[0].height);
        dirty = true;
      };
      const pass = (target, program) => {
        gl.bindFramebuffer(gl.FRAMEBUFFER, target ? target.framebuffer : null);
        gl.viewport(0, 0, target ? target.width : ghostCanvas.width, target ? target.height : ghostCanvas.height);
        gl.useProgram(program.program);
        return program.uniforms;
      };
      const bind = (unit, texture) => { gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, texture); };
      const simulate = (dt, active) => {
        const src = sims[current], dst = sims[1 - current], scale = view.sim;
        const sigma = SET.size * scale * 0.3;
        const decay = Math.exp(-dt / (0.12 + SET.trail * 0.022));
        const u = pass(dst, programs.sim);
        bind(0, src.texture);
        gl.uniform1i(u.uState, 0);
        gl.uniform2f(u.uSize, dst.width, dst.height);
        gl.uniform1f(u.uDt, dt); gl.uniform1f(u.uTime, clock);
        gl.uniform1f(u.uDecay, decay);
        gl.uniform1f(u.uDrag, Math.exp(-dt * 2.4));
        gl.uniform2f(u.uDrift, 0, SET.drift * 110 * scale);
        gl.uniform1f(u.uTurbulence, SET.turbulence * 70 * scale);
        gl.uniform1f(u.uSwirl, 1 / Math.max(1, SET.size * scale * 2.2));
        gl.uniform2f(u.uFrom, ghost.px * scale, (view.height - ghost.py) * scale);
        gl.uniform2f(u.uTo, ghost.x * scale, (view.height - ghost.y) * scale);
        gl.uniform1f(u.uRadius, sigma);
        gl.uniform1f(u.uTrail, active ? 0.42 * presence : 0);
        gl.uniform1f(u.uIdle, active ? 0.22 * presence : 0);
        gl.uniform2f(u.uVelocity, ghost.vx * scale * 0.5, -ghost.vy * scale * 0.5);
        const puff = puffs.shift();
        if (puff) gl.uniform4f(u.uPuff, puff.x * scale, (view.height - puff.y) * scale, sigma * 1.4, 0.9);
        else gl.uniform4f(u.uPuff, 0, 0, 1, 0);
        gl.drawArrays(gl.TRIANGLES, 0, 3);
        current = 1 - current;
      };
      const render = () => {
        let u = pass(shadeT, programs.shade);
        bind(0, sims[current].texture);
        gl.uniform1i(u.uState, 0);
        gl.uniform2f(u.uSimSize, sims[current].width, sims[current].height);
        gl.uniform2f(u.uView, view.width, view.height);
        gl.uniform2f(u.uHead, ghost.x, view.height - ghost.y);
        gl.uniform1f(u.uHeadSize, SET.size * 0.38);
        gl.uniform1f(u.uHeadAmount, ghost.ready ? 0.8 * presence : 0);
        gl.uniform1f(u.uTime, clock);
        gl.uniform3fv(u.uColor, SET.color);
        gl.uniform1f(u.uDetail, SET.detail);
        gl.uniform1f(u.uNoiseScale, 2.4 / Math.max(20, SET.size * 2.6));
        gl.uniform2f(u.uFlow, 0, flow.y);
        gl.uniform1f(u.uBrightness, SET.brightness);
        gl.uniform1f(u.uTheme, SET.theme);
        gl.drawArrays(gl.TRIANGLES, 0, 3);
        let source = shadeT;
        for (let i = 0; i < 3; i++) {
          u = pass(downs[i], programs.down);
          bind(0, source.texture);
          gl.uniform1i(u.uSource, 0);
          gl.uniform2f(u.uTexel, 1 / source.width, 1 / source.height);
          gl.uniform1f(u.uThreshold, i === 0 ? SET.threshold : 0);
          gl.drawArrays(gl.TRIANGLES, 0, 3);
          u = pass(blurs[i], programs.blur);
          bind(0, downs[i].texture);
          gl.uniform1i(u.uSource, 0);
          gl.uniform2f(u.uDirection, 1 / downs[i].width, 0);
          gl.drawArrays(gl.TRIANGLES, 0, 3);
          u = pass(downs[i], programs.blur);
          bind(0, blurs[i].texture);
          gl.uniform1i(u.uSource, 0);
          gl.uniform2f(u.uDirection, 0, 1 / blurs[i].height);
          gl.drawArrays(gl.TRIANGLES, 0, 3);
          source = downs[i];
        }
        u = pass(null, programs.composite);
        bind(0, shadeT.texture); bind(1, downs[0].texture); bind(2, downs[1].texture); bind(3, downs[2].texture);
        gl.uniform1i(u.uShade, 0); gl.uniform1i(u.uBloom0, 1); gl.uniform1i(u.uBloom1, 2); gl.uniform1i(u.uBloom2, 3);
        gl.uniform2f(u.uShadeSize, shadeT.width, shadeT.height);
        const spread = SET.bloomRadius;
        gl.uniform3f(u.uWeights, 1, 0.6 + 0.4 * spread, 0.25 + 0.75 * Math.min(1, spread * spread * 0.5));
        gl.uniform1f(u.uBloom, SET.bloom);
        gl.uniform1f(u.uPresence, presence);
        gl.uniform1f(u.uGrain, SET.grain);
        gl.uniform1f(u.uEdge, SET.edge);
        gl.uniform1f(u.uTime, clock);
        gl.uniform1f(u.uTheme, SET.theme);
        gl.uniform3fv(u.uColor, SET.color);
        gl.drawArrays(gl.TRIANGLES, 0, 3);
      };
      const frame = (now) => {
        raf = 0;
        if (lost) return;
        const dt = clamp01((now - last) / 1000 || 0, 0, 0.05);
        last = Math.max(last, now);
        clock += dt;
        if (dirty) { resizeGhost(); dirty = false; }
        if (introLive) {
          if (introStart < 0) introStart = now + 280;
          const t = (now - introStart) / INTRO_MS;
          if (t >= 0) {
            const e = t < 1 ? t * t * (3 - 2 * t) : 1;
            const x = view.width * (0.16 + 0.44 * e + 0.05 * Math.sin(e * Math.PI));
            const y = view.height * (0.7 - 0.24 * e - 0.1 * Math.sin(e * Math.PI * 2));
            if (!ghost.ready) { ghost.x = ghost.px = x; ghost.y = ghost.py = y; ghost.vx = ghost.vy = 0; ghost.ready = true; }
            pointer.x = x; pointer.y = y; pointer.inside = true; pointer.moved = now;
            if (t >= 1) introLive = false;
          }
        }
        const idle = now - pointer.moved;
        const target = !ghost.ready ? 0 : idle < SET.fadeDelay ? 1 : Math.max(0, 1 - (idle - SET.fadeDelay) / SET.fadeDuration);
        presence += (target - presence) * (1 - Math.exp(-dt / (target > presence ? 0.12 : 0.08)));
        if (Math.abs(target - presence) < 0.002) presence = target;
        ghost.px = ghost.x; ghost.py = ghost.y;
        if (ghost.ready) {
          if (pointer.inside) {
            const stiffness = 520 * Math.pow(1 - SET.inertia, 2) + 26;
            const damping = 2 * Math.sqrt(stiffness) * 0.92;
            const steps = Math.max(1, Math.ceil(dt / (1 / 240)));
            const h = dt / steps;
            for (let i = 0; i < steps; i++) {
              ghost.vx += (stiffness * (pointer.x - ghost.x) - damping * ghost.vx) * h;
              ghost.vy += (stiffness * (pointer.y - ghost.y) - damping * ghost.vy) * h;
              ghost.x += ghost.vx * h;
              ghost.y += ghost.vy * h;
            }
          } else {
            const glide = Math.pow(SET.inertia, dt * 60);
            ghost.vx *= glide; ghost.vy *= glide;
            ghost.x += ghost.vx * dt; ghost.y += ghost.vy * dt;
          }
        }
        flow.y -= SET.drift * 110 * dt;
        simulate(dt, presence > 0.01);
        render();
        const busy = introLive || target > 0 || presence > 0.001 || puffs.length > 0;
        if (!busy) {
          for (const t of sims) { gl.bindFramebuffer(gl.FRAMEBUFFER, t.framebuffer); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); }
          gl.bindFramebuffer(gl.FRAMEBUFFER, null);
          gl.viewport(0, 0, ghostCanvas.width, ghostCanvas.height);
          gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
          return;
        }
        if (visible && pageVisible) raf = requestAnimationFrame(frame);
      };
      const wake = () => { if (raf || lost || !visible || !pageVisible) return; last = performance.now(); raf = requestAnimationFrame(frame); };
      const locate = (event) => {
        const rect = ghostCanvas.getBoundingClientRect();
        const x = event.clientX - rect.left, y = event.clientY - rect.top;
        return { x, y, inside: x >= 0 && y >= 0 && x <= rect.width && y <= rect.height };
      };
      const onPointerMove = (event) => {
        const spot = locate(event);
        if (spot.inside) introLive = false;
        if (!spot.inside) { if (pointer.inside) onLeave(); return; }
        if (!pointer.inside && !ghost.ready) {
          ghost.x = ghost.px = spot.x; ghost.y = ghost.py = spot.y; ghost.vx = ghost.vy = 0; ghost.ready = true;
        } else if (!pointer.inside && presence < 0.05) {
          ghost.x = ghost.px = spot.x; ghost.y = ghost.py = spot.y; ghost.vx = ghost.vy = 0;
        }
        pointer.x = spot.x; pointer.y = spot.y; pointer.inside = true; pointer.moved = performance.now();
        wake();
      };
      const onPointerDown = (event) => {
        const spot = locate(event);
        if (!spot.inside) return;
        onPointerMove(event);
        puffs.push({ x: spot.x, y: spot.y });
        wake();
      };
      const onLeave = () => {
        const now = performance.now();
        if (pointer.inside && now - pointer.moved < SET.fadeDelay) pointer.moved = now;
        pointer.inside = false;
        wake();
      };
      const onLost = (event) => { event.preventDefault(); lost = true; cancelAnimationFrame(raf); raf = 0; };
      const onRestored = () => {
        lost = false;
        if (initGL()) { ghost.ready = false; presence = 0; puffs.length = 0; introLive = false; resizeGhost(); wake(); }
      };
      addEventListener("pointermove", onPointerMove, { passive: true });
      addEventListener("pointerdown", onPointerDown, { passive: true });
      document.documentElement.addEventListener("pointerleave", onLeave);
      ghostCanvas.addEventListener("webglcontextlost", onLost);
      ghostCanvas.addEventListener("webglcontextrestored", onRestored);
      const ro = new ResizeObserver(() => { dirty = true; wake(); });
      ro.observe(ghostCanvas);
      const io2 = new IntersectionObserver((es) => { visible = es.some((e) => e.isIntersecting); wake(); });
      io2.observe(ghostCanvas);
      document.addEventListener("visibilitychange", () => { pageVisible = document.visibilityState !== "hidden"; wake(); });
      resizeGhost();
      if (introLive) wake();
    }
  }

  /* ---------- light / dark theme toggle ---------- */
  const themeBtn = $("#themeToggle");
  const syncThemeBtn = () => {
    const dark = document.documentElement.dataset.theme === "dark";
    if (themeBtn) {
      themeBtn.setAttribute("aria-pressed", String(dark));
      themeBtn.setAttribute("aria-label", dark ? "Switch to light theme" : "Switch to dark theme");
    }
  };
  syncThemeBtn();
  themeBtn?.addEventListener("click", () => {
    const next = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
    document.documentElement.dataset.theme = next;
    try { localStorage.setItem("theme", next); } catch (e) { /* private mode: theme just won't persist */ }
    syncThemeBtn();
    dispatchEvent(new CustomEvent("themechange", { detail: next }));
  });

  /* ---------- contact form: sent-state + submitting feedback ---------- */
  const cfSent = $("#cfSent");
  if (cfSent && new URLSearchParams(location.search).get("sent") === "1") {
    cfSent.hidden = false;
    history.replaceState(null, "", location.pathname + "#contact");
  }
  const contactForm = $(".contact-form");
  contactForm?.addEventListener("submit", () => {
    const btn = contactForm.querySelector(".cf-submit");
    if (btn) { btn.disabled = true; btn.textContent = "Sending…"; }
  });

  /* ---------- scroll progress (red string under the header) ---------- */
  const prog = $("#scrollProgress");
  if (prog) {
    let ticking = false;
    const updProg = () => {
      const h = document.documentElement;
      const max = h.scrollHeight - window.innerHeight;
      prog.style.transform = `scaleX(${max > 0 ? h.scrollTop / max : 0})`;
      ticking = false;
    };
    addEventListener("scroll", () => { if (!ticking) { ticking = true; requestAnimationFrame(updProg); } }, { passive: true });
    updProg();
  }

  /* ---------- achievements board: pins pop when it scrolls in ---------- */
  const boardEl = $(".board");
  if (boardEl) {
    const bo = new IntersectionObserver((es) => es.forEach((e) => {
      if (e.isIntersecting) { boardEl.classList.add("drawn"); bo.disconnect(); }
    }), { threshold: 0.3 });
    bo.observe(boardEl);
  }

  /* ---------- scroll reveal ---------- */
  const io = new IntersectionObserver((entries) => {
    entries.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } });
  }, { threshold: 0.08 });
  $$(".reveal").forEach((el) => io.observe(el));

  /* ---------- pointer-reactive surfaces: spotlight + tilt + magnetic CTAs ---------- */
  if (finePointer && !reducedMotion) {
    $$(".tool, .exp-card, .cert-card, .paper-card").forEach((card) => {
      card.addEventListener("mousemove", (e) => {
        const r = card.getBoundingClientRect();
        card.style.setProperty("--mx", `${e.clientX - r.left}px`);
        card.style.setProperty("--my", `${e.clientY - r.top}px`);
        const rx = ((e.clientY - r.top) / r.height - 0.5) * -3;
        const ry = ((e.clientX - r.left) / r.width - 0.5) * 3;
        card.style.transform = `perspective(900px) rotateX(${rx}deg) rotateY(${ry}deg) translateY(-3px)`;
      });
      card.addEventListener("mouseleave", () => { card.style.transform = ""; });
    });
    /* gentle tilt on the hero photo panel */
    $$(".hero-photo-panel").forEach((panel) => {
      panel.addEventListener("mousemove", (e) => {
        const r = panel.getBoundingClientRect();
        const rx = ((e.clientY - r.top) / r.height - 0.5) * -1.6;
        const ry = ((e.clientX - r.left) / r.width - 0.5) * 1.6;
        panel.style.transform = `perspective(1200px) rotateX(${rx}deg) rotateY(${ry}deg)`;
      });
      panel.addEventListener("mouseleave", () => { panel.style.transform = ""; });
    });
    /* magnetic hero CTAs */
    $$(".hero-cta .btn").forEach((btn) => {
      btn.addEventListener("mousemove", (e) => {
        const r = btn.getBoundingClientRect();
        const dx = Math.max(-7, Math.min(7, (e.clientX - (r.left + r.width / 2)) * 0.18));
        const dy = Math.max(-6, Math.min(6, (e.clientY - (r.top + r.height / 2)) * 0.28));
        const rot = btn.classList.contains("btn-dark") ? -0.6 : 0;
        btn.style.transform = `translate(${dx}px, ${dy}px) rotate(${rot}deg)`;
      });
      btn.addEventListener("mouseleave", () => { btn.style.transform = ""; });
    });
  }
})();
