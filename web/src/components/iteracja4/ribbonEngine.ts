import type { RibbonConfig } from "./ribbonConfig";

/** Element wstęgi pamięta, jak ją zatrzymać – po tym komponent poznaje, że wstęga już działa. */
export type RibbonElement = HTMLElement & { __ribbon?: () => void };

/**
 * Silnik wstęgi i znaku 3D: samo WebGL2, bez biblioteki (2026-12-29; wcześniej three.js – obraz jest ten sam).
 *
 * UWAGA: treść tej funkcji RibbonWide.tsx wpisuje wprost do HTML-a (`toString()`), żeby wstęga ruszała razem z tekstem,
 * zanim pobierze się i uruchomi kod strony. Dlatego funkcja musi być SAMOWYSTARCZALNA: nie wolno w niej używać niczego
 * spoza niej (importów, stałych z pliku) – wszystko dostaje w `cfg`, które musi dać się zapisać jako JSON.
 */
export function ribbonEngine(wrap: RibbonElement | null, cfg: RibbonConfig) {
  if (!wrap || wrap.__ribbon) return;
  const { layouts, motion, still: stillTime, mesh } = cfg;
  const hero = wrap.closest<HTMLElement>(".i4-hero")!;
  const button = hero.querySelector<HTMLButtonElement>(".i4-spin")!;
  const headline = hero.querySelector("h1");
  const question = hero.querySelector<HTMLElement>(".i4-row .i4-eyebrow");
  const abort = new AbortController();
  const signal = abort.signal;
  const cleanup: (() => void)[] = [];
  wrap.__ribbon = () => {
    abort.abort();
    cleanup.forEach((f) => f());
    delete wrap.__ribbon;
    delete wrap.dataset.ready;
    delete wrap.dataset.static;
  };
  // Bez WebGL: pierwsza klatka jako obraz (RibbonPoster.tsx).
  const fallback = () => {
    delete wrap.dataset.ready;
    wrap.dataset.static = "true";
  };

  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 0; // pierwszy layout() zawsze zmienia rozmiar, więc i rysuje
  const context = canvas.getContext("webgl2", {
    alpha: true, antialias: false, premultipliedAlpha: true, powerPreference: "low-power",
  });
  if (!context) return fallback();
  const gl = context;
  // Warstwa z maską wejścia (entrance.css): przesuwa się razem z płótnem w przeciwną stronę.
  const sweep = document.createElement("div");
  sweep.className = "i4-sweep";
  sweep.appendChild(canvas);
  wrap.appendChild(sweep);
  cleanup.push(() => {
    gl.getExtension("WEBGL_lose_context")?.loseContext();
    sweep.remove();
  });

  /* ---------- Macierze 4×4 (kolumnami, jak w WebGL) ---------- */
  type M = number[];
  const mul = (a: M, b: M) => {
    const o: M = [];
    for (let c = 0; c < 4; c++)
      for (let r = 0; r < 4; r++)
        o.push(a[r] * b[c * 4] + a[r + 4] * b[c * 4 + 1] + a[r + 8] * b[c * 4 + 2] + a[r + 12] * b[c * 4 + 3]);
    return o;
  };
  /** Przesunięcie · obrót (kolejność X, Y, Z) · skala. */
  const place = (p: readonly number[], r: readonly number[], s: readonly number[]): M => {
    const [a, c, e] = r.map(Math.cos);
    const [b, d, f] = r.map(Math.sin);
    return [
      c * e * s[0], (a * f + b * e * d) * s[0], (b * f - a * e * d) * s[0], 0,
      -c * f * s[1], (a * e - b * f * d) * s[1], (b * e + a * f * d) * s[1], 0,
      d * s[2], -b * c * s[2], a * c * s[2], 0,
      p[0], p[1], p[2], 1,
    ];
  };
  const ONE = [1, 1, 1];
  const ZERO = [0, 0, 0];
  // Kamera równoległa w (100, 0, 5000), patrzy na środek sceny.
  const camX = 100;
  const camZ = 5000;
  const camD = Math.hypot(camX, camZ);
  const cz = camZ / camD;
  const sz = camX / camD;
  const view: M = [cz, 0, sz, 0, 0, 1, 0, 0, -sz, 0, cz, 0, 0, 0, -camD, 1];

  /* ---------- Geometria ---------- */
  /**
   * Płaszczyzna złożona wzdłuż na pół (jak u Stripe'a): pozycje po złożeniu. Wydłużona o `extend` z obu końców – uv.y
   * oryginału zostaje 0..1, przedłużenie ma uv.y poniżej 0 i powyżej 1.
   */
  function foldedPlane() {
    const { size, segX, segY, extend } = cfg.plane;
    const length = size * (1 + 2 * extend);
    const rows = Math.round(segY * (1 + 2 * extend));
    const data = new Float32Array((segX + 1) * (rows + 1) * 5); // x, y, z, u, v
    const index = new Uint16Array(segX * rows * 6);
    let n = 0;
    let q = 0;
    for (let iy = 0; iy <= rows; iy++) {
      const py = length / 2 - (iy * length) / rows;
      const uvY = py / size + 0.5;
      const v = Math.min(1, Math.max(0, uvY));
      const r = 4 - 2 * (4 * v * (1 - v)) ** 9.5; // promień zgięcia: 2 w środku długości, 4 przy końcach
      for (let ix = 0; ix <= segX; ix++) {
        let px = (ix * size) / segX - size / 2;
        let pz = 0;
        if (px < -16) {
          pz = r;
        } else if (px < 16) {
          const s = (px + 16) / 32; // 0..1 przez zgięcie
          pz = Math.cos(s * Math.PI) * r;
          px = Math.cos(-Math.PI / 2 + s * Math.PI) * r - 16;
        } else {
          pz = -r;
          px = -px;
        }
        // Dwa obroty o −90° (wokół X i Y) to zamiana osi.
        data[n++] = py;
        data[n++] = pz;
        data[n++] = px + size / 4;
        data[n++] = ix / segX;
        data[n++] = uvY;
        if (ix < segX && iy < rows) {
          const a = ix + (segX + 1) * iy;
          const b = a + segX + 1;
          index[q++] = a;
          index[q++] = b;
          index[q++] = a + 1;
          index[q++] = b;
          index[q++] = b + 1;
          index[q++] = a + 1;
        }
      }
    }
    return { data, index };
  }

  /** Ramię znaku: kontur (flowMarkShape.ts) wyciągnięty na grubość, z zaokrąglonym brzegiem; normalne płaskie. */
  function markArm() {
    const { edge, lid, depth, bevel, bevelSize, bevelDepth } = cfg.mark;
    const count = edge.length / 4;
    const layers: [z: number, out: number][] = [];
    for (let b = 0; b <= bevel; b++) {
      const t = ((b / bevel) * Math.PI) / 2;
      layers.push([-bevelDepth * Math.cos(t), bevelSize * Math.sin(t)]);
    }
    for (let b = bevel; b >= 0; b--) layers.push([depth - layers[b][0], layers[b][1]]);
    const last = layers.length - 1;
    const data = new Float32Array((lid.length * 2 + count * last * 6) * 6); // x, y, z, normalna
    let n = 0;
    const vertex = (layer: number, point: number) => {
      const [z, out] = layers[layer];
      data[n] = edge[point * 4] + edge[point * 4 + 2] * out;
      data[n + 1] = edge[point * 4 + 1] + edge[point * 4 + 3] * out;
      data[n + 2] = z - depth / 2;
      n += 6;
    };
    /** Trójkąt: trzy pary (warstwa, punkt obrysu). */
    const face = (s0: number, i0: number, s1: number, i1: number, s2: number, i2: number) => {
      const f = n;
      vertex(s0, i0);
      vertex(s1, i1);
      vertex(s2, i2);
      const ux = data[f + 6] - data[f], uy = data[f + 7] - data[f + 1], uz = data[f + 8] - data[f + 2];
      const wx = data[f + 12] - data[f], wy = data[f + 13] - data[f + 1], wz = data[f + 14] - data[f + 2];
      const x = uy * wz - uz * wy, y = uz * wx - ux * wz, z = ux * wy - uy * wx;
      const size = Math.hypot(x, y, z) || 1;
      for (let v = f + 3; v < n; v += 6) {
        data[v] = x / size;
        data[v + 1] = y / size;
        data[v + 2] = z / size;
      }
    };
    for (let i = 0; i < lid.length; i += 3) {
      face(0, lid[i + 2], 0, lid[i + 1], 0, lid[i]);
      face(last, lid[i], last, lid[i + 1], last, lid[i + 2]);
    }
    for (let i = 0; i < count; i++) {
      const k = (i + count - 1) % count;
      for (let s = 0; s < last; s++) {
        face(s, i, s, k, s + 1, i);
        face(s, k, s + 1, k, s + 1, i);
      }
    }
    return data;
  }

  /* ---------- Programy, bufory, płótno pośrednie ---------- */
  const parallel = gl.getExtension("KHR_parallel_shader_compile");
  type Program = { id: WebGLProgram; at: Record<string, WebGLUniformLocation | null> };
  function program([vertex, fragment]: readonly string[]): Program {
    const id = gl.createProgram();
    const head = "#version 300 es\nprecision highp float;precision highp int;\n";
    const add = (type: number, source: string) => {
      const shader = gl.createShader(type)!;
      gl.shaderSource(shader, head + source);
      gl.compileShader(shader);
      gl.attachShader(id, shader);
      gl.deleteShader(shader);
    };
    add(gl.VERTEX_SHADER, `#define varying out
#define normalMatrix mat3(modelViewMatrix)
in vec3 position;in vec3 normal;in vec2 uv;
uniform mat4 modelMatrix,viewMatrix,projectionMatrix,modelViewMatrix;
${vertex}`);
    add(gl.FRAGMENT_SHADER, `#define varying in
out vec4 outColor;
#define gl_FragColor outColor
${fragment}`);
    ["position", "uv", "normal"].forEach((name, i) => gl.bindAttribLocation(id, i, name));
    gl.linkProgram(id);
    return { id, at: {} };
  }
  /** Ustawia uniform: liczba, wektor (2–4) albo macierz (16). */
  function set(p: Program, name: string, value: number | readonly number[]) {
    const at = name in p.at ? p.at[name] : (p.at[name] = gl.getUniformLocation(p.id, name));
    if (at === null) return;
    if (typeof value === "number") gl.uniform1f(at, value);
    else if (value.length === 16) gl.uniformMatrix4fv(at, false, value as number[]);
    else if (value.length === 4) gl.uniform4fv(at, value as number[]);
    else if (value.length === 3) gl.uniform3fv(at, value as number[]);
    else gl.uniform2fv(at, value as number[]);
  }
  function mesh3d(data: Float32Array, second: number, secondSize: number, index?: Uint16Array) {
    const vao = gl.createVertexArray();
    const stride = (3 + secondSize) * 4;
    gl.bindVertexArray(vao);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 3, gl.FLOAT, false, stride, 0);
    gl.enableVertexAttribArray(second);
    gl.vertexAttribPointer(second, secondSize, gl.FLOAT, false, stride, 12);
    if (index) {
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer());
      gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, index, gl.STATIC_DRAW);
    }
    gl.bindVertexArray(null);
    return { vao, count: index ? index.length : data.length / (3 + secondSize) };
  }
  // Wstęgę i znak rysujemy najpierw tu, potem na płótno z wygładzeniem krawędzi (filter).
  const frame = { width: 0, height: 0 };
  function sizeFrame(w: number, h: number) {
    if (frame.width === w && frame.height === h) return;
    frame.width = w;
    frame.height = h;
    gl.bindTexture(gl.TEXTURE_2D, res.texture);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
    gl.bindRenderbuffer(gl.RENDERBUFFER, res.depth);
    gl.renderbufferStorage(gl.RENDERBUFFER, gl.DEPTH_COMPONENT24, w, h);
  }
  function createResources() {
    // Najpierw shadery: kompilują się w tle, kiedy tu liczymy geometrię.
    const programs = { ribbon: program(cfg.shaders.ribbon), mark: program(cfg.shaders.mark), filter: program(cfg.shaders.filter) };
    const plane = foldedPlane();
    const texture = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, texture);
    for (const [name, value] of [
      [gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR],
      [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE],
    ]) gl.texParameteri(gl.TEXTURE_2D, name, value);
    const depth = gl.createRenderbuffer();
    gl.bindRenderbuffer(gl.RENDERBUFFER, depth);
    gl.renderbufferStorage(gl.RENDERBUFFER, gl.DEPTH_COMPONENT24, 1, 1);
    const target = gl.createFramebuffer();
    gl.bindFramebuffer(gl.FRAMEBUFFER, target);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, texture, 0);
    gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, depth);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    return {
      ...programs, texture, depth, target,
      plane: mesh3d(plane.data, 1, 2, plane.index),
      arm: mesh3d(markArm(), 2, 3),
      quad: mesh3d(new Float32Array([-1, -1, 0, 0, 0, 1, -1, 0, 1, 0, -1, 1, 0, 0, 1, 1, 1, 0, 1, 1]), 1, 2),
    };
  }
  /** Czeka na shadery; false – któryś się nie skompilował. */
  async function compiled() {
    const ids = [res.ribbon.id, res.mark.id, res.filter.id];
    while (parallel && !signal.aborted && !gl.isContextLost()
      && !ids.every((id) => gl.getProgramParameter(id, parallel.COMPLETION_STATUS_KHR))) {
      await new Promise((r) => setTimeout(r, 6));
    }
    return signal.aborted || gl.isContextLost() || ids.every((id) => gl.getProgramParameter(id, gl.LINK_STATUS));
  }

  /* ---------- Stan i rysowanie ---------- */
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  let still = reduced.matches;
  let time = stillTime;
  // Czas animacji (fala, odbicia, kołysanie znaku) płynie w tempie MOTION; kliknięcia i najechania – w zwykłym.
  let motionTime = stillTime;
  let lost = false;
  let spin = 0;
  let targetSpin = 0;
  let pulseStart = -10;
  let pointer = [0, 0, 0];
  let cursor = [0, 0, 0];
  let home = ZERO;
  let onScreen = true;
  let dirty = true;
  let raf = 0;
  let lastFrame = 0;
  let nextFrame = 0;
  let width = 0;
  let height = 0;
  let markX = 0;
  let markScale = 1;
  let waterline = 0;
  let travel = 0;
  let dpr = 1;
  let slim: readonly number[] = [1, 1, 0, 1];
  let projection: M = [];
  let ribbonModel: M = [];
  let res = createResources();

  // Punkt pod znakiem korzysta z tej samej fazy co wierzchołki wstęgi (shader VERTEX).
  // Próbkowanie po stronie CPU pozwala przesuwać też obszar kliknięcia bez odczytu WebGL.
  function surfaceAt(x: number, y: number, t: number) {
    const phase = motion.length * x - cfg.waveSpeed * t + .36 * Math.sin(3.8 * x + .73 * t);
    const curl = .46 * Math.sin(5 * y + 3.2 * x - .86 * t);
    return Math.sin(phase + curl) + .16 * Math.sin(2 * phase - .7);
  }

  function draw(dt: number) {
    time += dt;
    motionTime += dt * motion.speed;
    const s = still ? stillTime : time;
    const m = still ? stillTime : motionTime;
    const waveTime = m * cfg.sheenSpeed * cfg.waveRate;
    const follow = 1 - Math.exp(-dt * 7);
    cursor = cursor.map((c, i) => c + (pointer[i] - c) * follow);
    const uPulse = (s - pulseStart) * 1.05 - .25;
    spin += (targetSpin - spin) * (1 - Math.exp(-dt * 5));
    const dx = (cursor[0] / width - 0.5) * cursor[2];
    const dy = (cursor[1] / height - 0.5) * cursor[2];
    let lift = Math.sin(m * .76) * height * .009 * motion.amp;
    let roll = .06 * Math.sin(m * .65) * motion.amp;
    if (!still) {
      // Próbki po obu stronach środka znaku wygładzają ruch i dają łagodny przechył.
      const left = surfaceAt(markX - .045, waterline, waveTime);
      const right = surfaceAt(markX + .045, waterline, waveTime);
      const wave = (left + right) * .5;
      const distance = Math.hypot(cursor[0] - markX * width, cursor[1] - (waterline + .5) * height);
      const touch = cursor[2] * Math.exp(-9 * (distance / Math.min(width, height)) ** 2);
      const pulse = (markX - uPulse) * 9;
      const impulse = .45 * touch + .56 * Math.exp(-pulse * pulse);
      lift = travel * motion.amp * (wave + impulse * (.76 - .28 * wave));
      roll = .045 * motion.amp * (right - left);
    }
    button.style.transform = still ? "" : `translateY(${-lift}px)`;

    gl.bindFramebuffer(gl.FRAMEBUFFER, res.target);
    gl.viewport(0, 0, frame.width, frame.height);
    gl.depthMask(true);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.enable(gl.DEPTH_TEST);
    gl.depthFunc(gl.LEQUAL);

    // Znak: trzy ramiona, po kliknięciu na chwilę się rozsuwają.
    const markModel = place(
      [home[0], home[1] + lift, home[2]],
      [0.31 + 0.08 * Math.cos(m * .57) - dy * .64, -0.42 + 0.1 * Math.sin(m * .55) + dx * .8, 0.32 + roll - spin],
      [markScale, markScale, markScale],
    );
    const spread = 6 * Math.sin(Math.min(1, Math.max(0, (s - pulseStart) / .86)) * Math.PI) ** 2;
    gl.disable(gl.BLEND);
    gl.enable(gl.CULL_FACE);
    gl.useProgram(res.mark.id);
    set(res.mark, "projectionMatrix", projection);
    gl.bindVertexArray(res.arm.vao);
    for (let i = 0; i < 3; i++) {
      const a = (i * Math.PI * 2) / 3;
      const arm = place([Math.sin(a) * spread, -Math.cos(a) * spread, 0], [0, 0, a], ONE);
      set(res.mark, "modelViewMatrix", mul(view, mul(markModel, arm)));
      gl.drawArrays(gl.TRIANGLES, 0, res.arm.count);
    }

    gl.disable(gl.CULL_FACE);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    gl.useProgram(res.ribbon.id);
    for (const name in cfg.uniforms) set(res.ribbon, name, cfg.uniforms[name]);
    set(res.ribbon, "projectionMatrix", projection);
    set(res.ribbon, "viewMatrix", view);
    set(res.ribbon, "modelMatrix", ribbonModel);
    set(res.ribbon, "uSize", [width, height]);
    set(res.ribbon, "uDpr", dpr);
    set(res.ribbon, "uSlim", slim);
    set(res.ribbon, "uPointer", cursor);
    set(res.ribbon, "uPulse", uPulse);
    set(res.ribbon, "uSTime", (m * 1000 + cfg.timeOffset) * cfg.stripeSpeed);
    set(res.ribbon, "uTime", m * cfg.sheenSpeed);
    set(res.ribbon, "uWaveTime", waveTime);
    gl.bindVertexArray(res.plane.vao);
    gl.drawElements(gl.TRIANGLES, res.plane.count, gl.UNSIGNED_SHORT, 0);

    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.disable(gl.BLEND);
    gl.disable(gl.DEPTH_TEST);
    gl.useProgram(res.filter.id);
    gl.bindTexture(gl.TEXTURE_2D, res.texture);
    gl.bindVertexArray(res.quad.vao);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);

    if (!wrap!.dataset.ready) {
      delete wrap!.dataset.static;
      wrap!.dataset.ready = "true";
    }
  }

  function tick(now: number) {
    raf = 0;
    if (now >= nextFrame - 0.5 || dirty) {
      const elapsed = lastFrame && !still ? Math.min(1, (now - lastFrame) / 1000) : 0;
      draw(Math.min(cfg.maxStep, elapsed));
      lastFrame = now;
      nextFrame = !nextFrame || now - nextFrame >= cfg.frameMs ? now + cfg.frameMs : nextFrame + cfg.frameMs;
      dirty = false;
    }
    schedule();
  }

  function schedule() {
    if (signal.aborted || lost || !onScreen || document.hidden || !width) {
      cancelAnimationFrame(raf);
      raf = lastFrame = nextFrame = 0;
    } else if (!raf && (!still || dirty)) {
      raf = requestAnimationFrame(tick);
    }
  }

  function layout() {
    const w = wrap!.clientWidth;
    const h = wrap!.clientHeight;
    if (!w || !h || lost) return;
    const limit = Math.sqrt(cfg.maxPixels / (w * h));
    const ratio = Math.min(cfg.dprCap, window.devicePixelRatio || 1, limit);
    dpr = Math.min(Math.max(cfg.minScale, ratio), limit);
    sizeFrame(Math.round(w * dpr), Math.round(h * dpr));
    const [cw, ch] = [Math.floor(w * ratio), Math.floor(h * ratio)];
    const resized = canvas.width !== cw || canvas.height !== ch;
    if (resized) {
      canvas.width = cw;
      canvas.height = ch;
    }
    width = w;
    height = h;
    const near = 1;
    const far = 20000;
    projection = [2 / w, 0, 0, 0, 0, 2 / h, 0, 0, 0, 0, -2 / (far - near), 0, 0, 0, -(far + near) / (far - near), 1];
    const landscape = h <= 500 && w <= 1024 ? layouts.compact : layouts.wide;
    const portrait = matchMedia("(orientation: portrait)").matches;
    const l = portrait ? (w <= 600 ? layouts.phone : layouts.tall) : landscape;
    slim = l.slim ?? [1, 1, 0, 1];
    const k = Math.min(w / l.refWidth, h / l.refHeight) * l.scale;
    const t = l.shift ? Math.min(1, Math.max(0, (w - l.shift.from) / (l.shift.to - l.shift.from))) : 0;
    const e = t * t * (3 - 2 * t);
    let scale = [k, k * l.squash, k];
    if (portrait) {
      // Ten sam kadr skrętu od wąskiego telefonu po tablet w pionie.
      // Na niskich ekranach zostawiamy odstęp od tekstu pod falą.
      const clearance = Math.min(1, Math.max(.81, h / 740));
      scale = [w / l.refWidth * l.scale, h / l.refHeight * l.scale * l.squash * clearance, k];
      if (headline && question) {
        // Oba teksty mają wspólny offsetParent. Wyśrodkowujemy cały cykl,
        // żeby nie zatrzymać ruchu fali ani nie przesuwać znaku względem niej.
        const center = (headline.offsetTop + headline.offsetHeight + question.offsetTop) / 2;
        // Zmierzony środek obrysu znaku przy pełnej wysokości i po spłaszczeniu.
        const sceneCenter = h * (.488 - .07 * (1 - clearance));
        // Na obu elementach, nie na hero: silnik rusza przed Reactem, a te dwa mają suppressHydrationWarning.
        for (const el of [wrap!, button]) el.style.setProperty("--i4-scene-shift", `${Math.round(center - sceneCenter)}px`);
      }
    }
    const x = l.x + (l.shift ? l.shift.dx * e : 0);
    const y = l.y + (l.shift ? l.shift.dy * e : 0);
    ribbonModel = mul(
      mul(place([x * w, y * h, 0], ZERO, scale), place(ZERO, [0, 0, l.rotate + (l.shift ? l.shift.drot * e : 0)], ONE)),
      place(mesh.position, mesh.rotation, mesh.scale),
    );
    const xMark = button.offsetLeft;
    const yMark = button.offsetTop;
    markX = xMark / w;
    // Współrzędne jak w shaderze, Y liczone od środka płótna w górę.
    waterline = .5 - yMark / h - (h > w ? .1 : .045);
    travel = Math.min(button.offsetWidth * .095, h * (h > w ? .02 : .03));
    // Przesunięcie wynikające z nachylenia kamery wstęgi.
    const markZ = 2300;
    home = [xMark - w / 2 + (markZ * camX) / camZ, h / 2 - yMark, markZ];
    markScale = button.offsetWidth / 114;
    // Zmiana rozmiaru czyści płótno – rysujemy od razu, żeby wstęga nie mignęła (np. gdy pojawia się pasek przewijania).
    if (resized) draw(0);
    dirty = true;
    schedule();
  }

  function listen() {
    const events = { signal, passive: true };
    canvas.addEventListener("webglcontextlost", (e) => {
      e.preventDefault(); // bez tego przeglądarka nie odda kontekstu
      lost = true;
      fallback();
      schedule();
    }, { signal });
    canvas.addEventListener("webglcontextrestored", () => {
      frame.width = frame.height = canvas.width = 0;
      gl.getExtension("KHR_parallel_shader_compile");
      res = createResources();
      lost = false;
      layout();
    }, events);
    const aim = (e: PointerEvent) => {
      const box = wrap!.getBoundingClientRect();
      pointer = [e.clientX - box.left, box.bottom - e.clientY, 1];
    };
    hero.addEventListener("pointermove", (e) => {
      if (!still) aim(e);
    }, events);
    hero.addEventListener("pointerleave", () => { pointer[2] = 0; }, events);
    hero.addEventListener("pointerdown", (e) => {
      if (still || (e.target as Element).closest("a, button, header")) return;
      aim(e);
      pulseStart = time;
    }, events);
    button.addEventListener("click", () => {
      if (still) return;
      targetSpin += 2 * Math.PI / 3;
      pulseStart = time;
    }, events);
    reduced.addEventListener("change", (e) => {
      still = e.matches;
      pointer[2] = cursor[2] = 0;
      spin = targetSpin;
      pulseStart = -10;
      dirty = true;
      schedule();
    }, events);
    document.addEventListener("visibilitychange", schedule, events);
    const ro = new ResizeObserver(layout);
    for (const el of [wrap!, button, headline, question]) if (el) ro.observe(el);
    const io = new IntersectionObserver(([entry]) => {
      onScreen = entry.isIntersecting;
      schedule();
    });
    io.observe(wrap!);
    cleanup.push(() => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      button.style.removeProperty("transform");
      for (const el of [wrap!, button]) el.style.removeProperty("--i4-scene-shift");
    });
  }

  compiled().then((ok) => {
    if (signal.aborted) return;
    if (!ok) return fallback();
    listen();
    layout(); // od razu rysuje pierwszą klatkę
  });
}
