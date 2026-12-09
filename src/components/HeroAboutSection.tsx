import React, { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ArrowUpRight } from 'lucide-react';
import {
  computePendulumGeometry,
  wrapCodeLinesForCanvas,
} from '../utils/portfolioLogic';
import { HERO_RETURN_EVENT, WaveText } from './WaveElements';
import TextHighlight from '@/components/ui/text-highlight';

const HERO_CODE_SNIPPET = `const pranit = {
  name: "Pranit Sandeep Deore",
  role: "AI & Data Science Engineer",
  location: "Nashik, Maharashtra",
  focus: ["Machine Learning", "Data Analytics", "AI & IoT Systems"],
  education: {
    degree: "B.E. in AI and Data Science Engineering",
    college: "SNJB Late Sau. College of Engineering",
    years: "2023 - 2027",
    cgpa: 8.45
  },
  internship: {
    role: "Python and ML Intern",
    company: "R3 Systems India Pvt. Ltd.",
    city: "Nashik, Maharashtra",
    period: "Jan 2026 - Feb 2026"
  },
  projects: {
    MultiAgenticWebNavigator: "Planner & Navigator multi-agent browser automation",
    SiteLens: "Smart Website Analyzer (SEO, stack, fonts & performance)",
    EmailSpamDetection: "NLTK & Scikit-learn NLP classification pipeline"
  },
  skills: {
    "Languages & Core": ["Python", "SQL", "Machine Learning", "Data Analytics"],
    "ML & NLP": ["Pandas", "NumPy", "Scikit-learn", "NLTK", "Matplotlib", "Seaborn"],
    "Tools & Platforms": ["Git", "GitHub", "Vercel", "React", "Next.js", "TypeScript"]
  },
  certifications: [
    "Software Intern - Python & Machine Learning (R3 Systems)",
    "Salesforce Certified Agentforce Specialist",
    "Data Analytics Job Simulation (Deloitte)"
  ],
  achievements: [
    "Core Team Member - Kumbh Mela Nashik Student Innovation",
    "Prize Winner, Project-Based Learning (First Year)",
    "Smart India Hackathon (SIH) - 3 consecutive years"
  ],
  email: "pranitdeore09@gmail.com",
  phone: "+91-7821832426",
  github: "https://github.com/pranitdeore",
  linkedin: "https://www.linkedin.com/in/pranit-deore-a5687a322/"
};

export default function Portfolio() {
  return <main>
    <header><h1>{pranit.name}</h1><p>{pranit.role}</p></header>
    <section><h2>Education</h2>
      <article>
        <h3>{pranit.education.degree}</h3>
        <p>{pranit.education.college}</p>
        <small>{pranit.education.years} / CGPA {pranit.education.cgpa}</small>
      </article>
    </section>
    <section><h2>Tech Stack</h2>
      {Object.entries(pranit.skills).map(([category, tools]) =>
        <div key={category}><h3>{category}</h3><p>{tools.join(", ")}</p></div>)}
    </section>
    <footer><a href={"mailto:" + pranit.email}>Let's talk.</a></footer>
  </main>;
}`;

const VERTEX_SHADER = `
attribute vec2 position;
void main() {
  gl_Position = vec4(position, 0.0, 1.0);
}
`;

const FRAGMENT_SHADER = `
precision highp float;
uniform sampler2D atlas;
uniform vec2 size;
uniform vec2 cell;
uniform float dpr;
uniform float count;
uniform float time;
uniform float rest;
uniform float haze;
uniform float hoverInk;
uniform vec3 pointer;
uniform float activity;
uniform vec2 drift;
uniform vec3 color;
uniform vec3 accent;
uniform vec4 waves[12];
uniform vec4 trail[8];

float hash(vec2 p) {
  return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
}

float smoothNoise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(
    mix(hash(i), hash(i + vec2(1.0, 0.0)), u.x),
    mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x),
    u.y
  );
}

float outline(float kind, float angle, float phase) {
  if (kind < 0.5) return 1.0;
  if (kind < 1.5) {
    float s = sin(angle);
    float c = cos(angle);
    return (2.0 - 2.0 * s + s * sqrt(abs(c)) / (s + 1.4)) * 0.42;
  }
  return 1.0 + 0.14 * sin(3.0 * angle + phase) + 0.08 * sin(5.0 * angle - phase * 1.3);
}

void main() {
  vec2 pixel = vec2(gl_FragCoord.x, size.y - gl_FragCoord.y);
  vec2 index = floor(pixel / cell);
  vec2 point = (index + 0.5) * cell / dpr;

  float ring = 0.0;
  for (int i = 0; i < 6; i++) {
    vec4 a = waves[i * 2];
    vec4 b = waves[i * 2 + 1];
    if (a.w <= 0.0) continue;
    vec2 v = point - a.xy;
    float angle = atan(-v.y, v.x);
    float shape = mix(1.0, outline(b.x, angle, b.z), b.y);
    shape *= 1.0 + 0.07 * sin(3.0 * angle + b.z + b.w) + 0.05 * sin(5.0 * angle - b.z * 1.7 - b.w * 1.3) + 0.03 * sin(9.0 * angle + b.w * 2.1);
    float d = length(v) - a.z * shape;
    float k = d > 0.0 ? d / 14.0 : d / 42.0;
    ring = max(ring, exp(-k * k) * a.w);
  }

  float focus = length((point - pointer.xy) / vec2(86.0, 48.0));
  float hover = pointer.z * (1.0 - smoothstep(0.12, 1.0, focus));
  for (int i = 0; i < 8; i++) {
    vec4 t = trail[i];
    if (t.w <= 0.0) continue;
    vec2 v = point - t.xy;
    hover += t.w * exp(-dot(v, v) / (2.0 * t.z * t.z));
  }
  hover = min(hover, 1.0);

  mat2 turn = mat2(0.82, 0.57, -0.57, 0.82);
  vec2 q = turn * (point - drift);
  float blob = smoothNoise(vec2(q.x / 140.0, q.y / 80.0) + vec2(time * 0.04, 0.0)) * 0.62
    + smoothNoise(vec2(q.x / 62.0, q.y / 36.0) + vec2(3.7, time * 0.06)) * 0.38;
  float grain = smoothNoise(vec2(q.x / 30.0, q.y / 14.0) + vec2(time * 0.2, 7.3));
  float cloud = blob * (0.82 + 0.24 * grain);
  float mask = pow(smoothstep(0.47 - 0.2 * activity, 0.84, cloud), 2.6);

  float ink = texture2D(atlas, pixel / size).a;

  vec2 viewport = size / dpr;
  vec2 patchSize = vec2(min(110.0, viewport.x * 0.23), 38.0);
  vec2 a = (point - viewport * vec2(0.16, 0.22)) / patchSize;
  vec2 b = (point - viewport * vec2(0.83, 0.36)) / patchSize;
  vec2 c = (point - viewport * vec2(0.22, 0.77)) / patchSize;
  vec2 d = (point - viewport * vec2(0.84, 0.82)) / patchSize;
  float idle = max(
    max(exp(-dot(a, a)) * (0.8 + 0.15 * sin(time * 0.18)),
        exp(-dot(b, b)) * (0.8 + 0.15 * sin(time * 0.18 + 1.6))),
    max(exp(-dot(c, c)) * (0.8 + 0.15 * sin(time * 0.18 + 3.2)),
        exp(-dot(d, d)) * (0.8 + 0.15 * sin(time * 0.18 + 4.8)))
  );
  float grey = ink * clamp(rest + 0.075 * idle + haze * mask * (1.0 + 0.3 * activity) + hoverInk * hover * (0.9 + 0.1 * mask), 0.0, 1.0);
  float blue = ink * ring * 0.10;
  float alpha = grey + blue - grey * blue;
  vec3 tint = color * grey * (1.0 - blue) + accent * blue;
  gl_FragColor = vec4(tint, alpha);
}
`;

function PortraitJourney() {
  const journeyRef = useRef<HTMLDivElement>(null);
  const cardRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const journeyEl = journeyRef.current;
    const cardEl = cardRef.current;
    const aboutSection = journeyEl?.closest<HTMLElement>('.about-section');
    const heroPortrait = aboutSection?.querySelector<HTMLElement>('.hero-portrait-link');
    const bioPortrait = aboutSection?.querySelector<HTMLElement>('.bio-portrait');
    if (!journeyEl || !cardEl || !aboutSection || !heroPortrait || !bioPortrait) return;

    const coarseQuery = matchMedia('(max-width: 700px) and (pointer: coarse)');
    const stageEl = journeyEl.querySelector<HTMLElement>('.portrait-sticky-stage');

    let rafId = 0;
    let progress = 0;
    let targetProgress = 0;
    let startScroll = 0;
    let distance = 1;
    let scaleX = 0.5;
    let scaleY = 0.5;
    let offsetY = 0;
    let offsetX = 0;
    let radiusStart = 9;
    let radiusEnd = 16;
    let lastTime = 0;
    let disposed = false;

    const applyTransform = () => {
      const eased =
        progress < 0.5
          ? 4 * progress * progress * progress
          : 1 - Math.pow(-2 * progress + 2, 3) / 2;
      const sx = scaleX + (1 - scaleX) * eased;
      const sy = scaleY + (1 - scaleY) * eased;
      const arcLift = Math.sin(progress * Math.PI) * 36;
      cardEl.style.transform = `perspective(1400px) translate3d(${(offsetX * (1 - eased)).toFixed(2)}px, ${(offsetY * (1 - eased)).toFixed(2)}px, ${arcLift.toFixed(2)}px) scale(${sx.toFixed(4)}, ${sy.toFixed(4)}) rotateY(${(180 * eased).toFixed(2)}deg)`;
      cardEl.style.borderRadius = `${(radiusStart + (radiusEnd - radiusStart) * eased).toFixed(2)}px`;
      cardEl.style.willChange = 'transform';
      aboutSection.classList.toggle(
        'portrait-motion-active',
        targetProgress > 0 || progress > 0.0005
      );
    };

    const tick = (now: number) => {
      const dt = lastTime ? Math.min(now - lastTime, 64) : 16.67;
      lastTime = now;
      progress +=
        (targetProgress - progress) * (1 - Math.exp(-dt / (coarseQuery.matches ? 155 : 130)));
      const settled = Math.abs(targetProgress - progress) < 1e-4;
      if (settled) progress = targetProgress;
      applyTransform();
      rafId = settled ? 0 : requestAnimationFrame(tick);
      if (settled) lastTime = 0;
    };

    const onScroll = () => {
      if (distance <= 1) measure();
      targetProgress = Math.max(0, Math.min(1, (window.scrollY - startScroll) / distance));
      aboutSection.classList.toggle('portrait-motion-active', targetProgress > 0 || progress > 0);
      if (!rafId && targetProgress !== progress) {
        rafId = requestAnimationFrame(tick);
      }
    };

    const measure = () => {
      if (disposed) return;
      cancelAnimationFrame(rafId);
      rafId = 0;
      lastTime = 0;
      aboutSection.classList.add('portrait-motion-ready');
      const aboutRect = aboutSection.getBoundingClientRect();
      const heroRect = heroPortrait.getBoundingClientRect();
      const bioRect = bioPortrait.getBoundingClientRect();
      const viewportH =
        coarseQuery.matches && stageEl
          ? stageEl.getBoundingClientRect().height
          : document.documentElement.clientHeight;
      const topPos = viewportH - 20 - bioRect.height;
      startScroll = aboutRect.top + window.scrollY;
      distance = bioRect.top + window.scrollY - startScroll - topPos;

      if (distance <= 0 || !bioRect.width) {
        aboutSection.classList.remove('portrait-motion-ready', 'portrait-motion-active');
        return;
      }

      scaleX = heroRect.width / bioRect.width;
      scaleY = heroRect.height / bioRect.height;
      offsetY =
        heroRect.top +
        window.scrollY -
        startScroll -
        topPos -
        (bioRect.height - heroRect.height) / 2;
      offsetX = heroRect.left + heroRect.width / 2 - (bioRect.left + bioRect.width / 2);
      radiusStart =
        parseFloat(getComputedStyle(heroPortrait).borderTopLeftRadius) /
        Math.min(scaleX, scaleY);
      radiusEnd = parseFloat(getComputedStyle(bioPortrait).borderTopLeftRadius);

      journeyEl.style.height = `${distance + viewportH}px`;
      cardEl.style.width = `${bioRect.width}px`;
      cardEl.style.height = `${bioRect.height}px`;
      cardEl.style.left = `${bioRect.left - aboutRect.left}px`;
      cardEl.style.top = `${topPos}px`;

      progress = targetProgress = Math.max(
        0,
        Math.min(1, (window.scrollY - startScroll) / distance)
      );
      aboutSection.classList.toggle('portrait-motion-active', targetProgress > 0);
      applyTransform();
      aboutSection.classList.add('portrait-motion-ready');
    };

    const ro = new ResizeObserver(measure);
    ro.observe(aboutSection);
    ro.observe(heroPortrait);
    ro.observe(bioPortrait);

    const imgs = Array.from(aboutSection.querySelectorAll('img'));
    imgs.forEach((img) => img.addEventListener('load', measure));

    let lastWidth = window.innerWidth;
    const onResize = () => {
      if (coarseQuery.matches && window.innerWidth === lastWidth) return;
      lastWidth = window.innerWidth;
      measure();
    };

    window.addEventListener('resize', onResize);
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('pageshow', measure);
    measure();
    document.fonts?.ready?.then(measure);

    return () => {
      disposed = true;
      cancelAnimationFrame(rafId);
      ro.disconnect();
      imgs.forEach((img) => img.removeEventListener('load', measure));
      window.removeEventListener('resize', onResize);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('pageshow', measure);
      aboutSection.classList.remove('portrait-motion-ready', 'portrait-motion-active');
    };
  }, []);

  return (
    <div ref={journeyRef} className="portrait-journey" aria-hidden="true">
      <div className="portrait-sticky-stage">
        <div ref={cardRef} className="portrait-card">
          <div className="portrait-face portrait-face-front">
            <img
              src="/assets/aistudio/phto_of_self_cd95d853.jpeg"
              alt=""
              width={757}
              height={1600}
            />
          </div>
          <div className="portrait-face portrait-face-back">
            <img
              src="/assets/aistudio/phto_of_self_cd95d853.jpeg"
              alt=""
              width={757}
              height={1600}
            />
          </div>
        </div>
      </div>
    </div>
  );
}

function TerminalText({ text, wave = false }: { text: string; wave?: boolean }) {
  const ref = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    let visible = false;
    const update = () => {
      el.dataset.running = String(visible && !document.hidden);
    };
    const io = new IntersectionObserver((entries) => {
      visible = entries[0].isIntersecting;
      update();
    });
    io.observe(el);
    document.addEventListener('visibilitychange', update);
    return () => {
      io.disconnect();
      document.removeEventListener('visibilitychange', update);
    };
  }, []);

  return (
    <span className="terminal-text" ref={ref}>
      <span aria-hidden="true">{'{{\u00A0'}</span>
      {wave ? <WaveText>{text}</WaveText> : <span>{text}</span>}
      <span className="terminal-caret" aria-hidden="true" />
      <span aria-hidden="true">{'\u00A0}}'}</span>
    </span>
  );
}

function GlyphBackground({
  code,
  fontSize = 12,
  interactive = true,
  className = '',
}: {
  code: string;
  fontSize?: number;
  interactive?: boolean;
  className?: string;
}) {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const container = containerRef.current;
    const canvas = canvasRef.current;
    if (!container || !canvas) return;

    const gl = canvas.getContext('webgl', {
      alpha: true,
      premultipliedAlpha: true,
      antialias: false,
    });
    if (!gl) return;

    const shaders: WebGLShader[] = [];
    const compileShader = (type: number, source: string) => {
      const shader = gl.createShader(type);
      if (!shader) return null;
      shaders.push(shader);
      gl.shaderSource(shader, source);
      gl.compileShader(shader);
      return gl.getShaderParameter(shader, gl.COMPILE_STATUS) ? shader : null;
    };

    const vs = compileShader(gl.VERTEX_SHADER, VERTEX_SHADER);
    const fs = compileShader(gl.FRAGMENT_SHADER, FRAGMENT_SHADER);
    const program = gl.createProgram();
    if (!vs || !fs || !program) {
      shaders.forEach((s) => gl.deleteShader(s));
      if (program) gl.deleteProgram(program);
      return;
    }

    gl.attachShader(program, vs);
    gl.attachShader(program, fs);
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      shaders.forEach((s) => gl.deleteShader(s));
      gl.deleteProgram(program);
      return;
    }
    gl.useProgram(program);

    const buffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(
      gl.ARRAY_BUFFER,
      new Float32Array([-1, -1, 3, -1, -1, 3]),
      gl.STATIC_DRAW
    );

    const posLoc = gl.getAttribLocation(program, 'position');
    gl.enableVertexAttribArray(posLoc);
    gl.vertexAttribPointer(posLoc, 2, gl.FLOAT, false, 0, 0);

    const texture = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, texture);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);

    const uniformNames = [
      'atlas',
      'size',
      'cell',
      'dpr',
      'time',
      'rest',
      'haze',
      'hoverInk',
      'pointer',
      'activity',
      'drift',
      'color',
      'accent',
      'waves[0]',
      'trail[0]',
    ] as const;

    const uniforms = Object.fromEntries(
      uniformNames.map((name) => [name, gl.getUniformLocation(program, name)])
    );

    gl.uniform1i(uniforms.atlas, 0);
    gl.uniform1f(uniforms.rest, 0.036);
    gl.uniform1f(uniforms.haze, 0.115);
    gl.uniform1f(uniforms.hoverInk, 0.45);

    const textCanvas = document.createElement('canvas');
    const textCtx = textCanvas.getContext('2d');
    const colorProbeCanvas = document.createElement('canvas');
    const colorProbeCtx = colorProbeCanvas.getContext('2d', { willReadFrequently: true });

    let width = 0;
    let height = 0;
    let dpr = 1;
    let simTime = 0;
    let rafId = 0;
    let lastFrameTime = 0;
    let isVisible = false;
    let disposed = false;
    let contextLost = false;
    let pointerPos: { x: number; y: number } | null = null;
    let rawClientPointer: { x: number; y: number } | null = null;
    let waves: { x: number; y: number; at: number }[] = [];
    let trail: { x: number; y: number; at: number }[] = [];
    const wavesBuf = new Float32Array(48);
    const trailBuf = new Float32Array(32);

    const syncColors = () => {
      if (!colorProbeCtx) return;
      colorProbeCtx.fillStyle = getComputedStyle(container).color;
      colorProbeCtx.fillRect(0, 0, 1, 1);
      const data = colorProbeCtx.getImageData(0, 0, 1, 1).data;
      gl.uniform3f(uniforms.color, data[0] / 255, data[1] / 255, data[2] / 255);
      gl.uniform3f(uniforms.accent, data[0] / 255, data[1] / 255, data[2] / 255);
    };

    const draw = () => {
      if (disposed || contextLost || !width || !height) return;
      wavesBuf.fill(0);
      waves = waves.filter((w) => simTime - w.at < 4);
      waves.forEach((w, idx) => {
        const dt = simTime - w.at;
        const amp =
          Math.min(1, dt / 0.08) * Math.exp(-dt / 1.3) * Math.min(1, (4 - dt) / 0.5);
        wavesBuf.set(
          [w.x, w.y, (420 * dt) / (1 + 0.4 * dt), amp, 0, 0, 0, 0],
          8 * idx
        );
      });

      trailBuf.fill(0);
      trail = trail.filter((t) => simTime - t.at < 0.45);
      trail.forEach((t, idx) => {
        const norm = (simTime - t.at) / 0.45;
        trailBuf.set([t.x, t.y, 28, 0.18 * (1 - norm) ** 2], 4 * idx);
      });

      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.uniform2f(uniforms.size, canvas.width, canvas.height);
      gl.uniform2f(uniforms.cell, 8 * dpr, 18 * dpr);
      gl.uniform1f(uniforms.dpr, dpr);
      gl.uniform1f(uniforms.time, simTime);
      gl.uniform3f(
        uniforms.pointer,
        pointerPos?.x ?? -1000,
        pointerPos?.y ?? -1000,
        pointerPos ? 1 : 0
      );
      gl.uniform1f(uniforms.activity, trail.length / 8);
      gl.uniform2f(
        uniforms.drift,
        -8 * simTime,
        4 * simTime - window.scrollY * 0.22
      );
      gl.uniform4fv(uniforms['waves[0]'], wavesBuf);
      gl.uniform4fv(uniforms['trail[0]'], trailBuf);
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    };

    const rebuildAtlas = () => {
      if (disposed || contextLost || !textCtx) return;
      const rect = container.getBoundingClientRect();
      width = rect.width;
      height = rect.height;
      dpr = Math.min(
        window.devicePixelRatio || 1,
        1.5,
        Math.sqrt(1500000 / Math.max(1, width * height))
      );
      canvas.width = textCanvas.width = Math.max(1, Math.round(width * dpr));
      canvas.height = textCanvas.height = Math.max(1, Math.round(height * dpr));
      textCtx.scale(dpr, dpr);
      textCtx.fillStyle = 'white';
      textCtx.font = `400 ${fontSize}px "JetBrains Mono", ${getComputedStyle(container).fontFamily}`;
      textCtx.textBaseline = 'top';

      const lineHeight = 1.7 * fontSize;
      const rows = Math.ceil(height / lineHeight);
      const cols = Math.max(1, Math.floor(width / 370));
      const colWidth = width / cols;
      const wrapped = wrapCodeLinesForCanvas(
        code,
        Math.max(1, colWidth - 40),
        (str) => textCtx.measureText(str).width
      );

      if (wrapped.length > 0) {
        for (let c = 0; c < cols; c++) {
          textCtx.save();
          textCtx.beginPath();
          textCtx.rect(c * colWidth + 20, 0, colWidth - 40, height);
          textCtx.clip();
          const topPad = width <= 700 ? 112 : 12;
          for (let r = 0; r < rows; r++) {
            textCtx.fillText(
              wrapped[(r + c * rows) % wrapped.length],
              c * colWidth + 20,
              topPad + r * lineHeight
            );
          }
          textCtx.restore();
        }
      }

      gl.bindTexture(gl.TEXTURE_2D, texture);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, textCanvas);
      syncColors();
      draw();
      container.dataset.renderer = 'webgl';
    };

    const loop = (now: number) => {
      if (now - lastFrameTime >= 1000 / 30) {
        simTime += lastFrameTime ? Math.min((now - lastFrameTime) / 1000, 0.064) : 0;
        lastFrameTime = now;
        draw();
      }
      rafId = requestAnimationFrame(loop);
    };

    const updateLoopState = () => {
      cancelAnimationFrame(rafId);
      rafId = 0;
      lastFrameTime = 0;
      const shouldAnimate = isVisible && !document.hidden && !contextLost;
      container.dataset.animated = String(shouldAnimate);
      if (shouldAnimate) {
        rafId = requestAnimationFrame(loop);
      } else {
        waves = [];
        trail = [];
        if (!isVisible || document.hidden) pointerPos = null;
        if (isVisible && !document.hidden) draw();
      }
    };

    const getLocalPoint = (e: PointerEvent) => {
      const rect = container.getBoundingClientRect();
      return { x: e.clientX - rect.left, y: e.clientY - rect.top, at: simTime };
    };

    const syncPointerFromClient = () => {
      const rect = container.getBoundingClientRect();
      const x = (rawClientPointer?.x ?? -1000) - rect.left;
      const y = (rawClientPointer?.y ?? -1000) - rect.top;
      pointerPos =
        rawClientPointer && x >= 0 && x <= rect.width && y >= 0 && y <= rect.height
          ? { x, y }
          : null;
    };

    const onPointerMove = (e: PointerEvent) => {
      if (!interactive || !isVisible) return;
      rawClientPointer =
        e.pointerType === 'touch' ? null : { x: e.clientX, y: e.clientY };
      syncPointerFromClient();
      const pt = getLocalPoint(e);
      const last = trail[trail.length - 1];
      if (
        pt.x >= 0 &&
        pt.x <= width &&
        pt.y >= 0 &&
        pt.y <= height &&
        (!last || Math.hypot(pt.x - last.x, pt.y - last.y) >= 14)
      ) {
        trail = [...trail.slice(-7), pt];
      }
    };

    const onPointerDown = (e: PointerEvent) => {
      if (!interactive || !isVisible) return;
      const pt = getLocalPoint(e);
      if (pt.x >= 0 && pt.x <= width && pt.y >= 0 && pt.y <= height) {
        waves = [...waves.slice(-5), pt];
      }
    };

    const clearPointer = () => {
      rawClientPointer = null;
      pointerPos = null;
    };

    const onContextLost = () => {
      contextLost = true;
      container.dataset.renderer = 'fallback';
      updateLoopState();
    };

    const ro = new ResizeObserver(rebuildAtlas);
    ro.observe(container);
    const io = new IntersectionObserver(([entry]) => {
      isVisible = entry.isIntersecting;
      updateLoopState();
    });
    io.observe(container);
    const mo = new MutationObserver(() => {
      syncColors();
      draw();
    });
    mo.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['data-theme'],
    });

    const onWindowScroll = () => {
      syncPointerFromClient();
      draw();
    };

    window.addEventListener('pointermove', onPointerMove, {
      passive: true,
      capture: true,
    });
    window.addEventListener('pointerdown', onPointerDown, {
      passive: true,
      capture: true,
    });
    window.addEventListener('scroll', onWindowScroll, { passive: true });
    window.addEventListener('blur', clearPointer);
    document.documentElement.addEventListener('pointerleave', clearPointer);
    canvas.addEventListener('webglcontextlost', onContextLost);
    document.addEventListener('visibilitychange', updateLoopState);

    rebuildAtlas();
    document.fonts?.ready?.then(() => {
      if (!disposed) rebuildAtlas();
    });

    return () => {
      disposed = true;
      cancelAnimationFrame(rafId);
      ro.disconnect();
      io.disconnect();
      mo.disconnect();
      window.removeEventListener('pointermove', onPointerMove, true);
      window.removeEventListener('pointerdown', onPointerDown, true);
      window.removeEventListener('scroll', onWindowScroll);
      window.removeEventListener('blur', clearPointer);
      document.documentElement.removeEventListener('pointerleave', clearPointer);
      canvas.removeEventListener('webglcontextlost', onContextLost);
      document.removeEventListener('visibilitychange', updateLoopState);
      gl.deleteTexture(texture);
      gl.deleteBuffer(buffer);
      gl.deleteProgram(program);
      shaders.forEach((s) => gl.deleteShader(s));
    };
  }, [code, fontSize, interactive]);

  return (
    <div
      ref={containerRef}
      className={`glyph-background ${className}`}
      data-slot="glyph-background"
      aria-hidden="true"
    >
      <pre className="glyph-code-fallback">{code}</pre>
      <canvas ref={canvasRef} />
    </div>
  );
}

function CodeBracketMark({ side }: { side: 'open' | 'close' }) {
  if (side === 'open') {
    return (
      <span className="hero-code-open hero-code-mark" aria-hidden="true">
        <svg
          viewBox="20 0 110 160"
          fill="none"
          stroke="currentColor"
          strokeWidth="16"
          strokeLinecap="square"
          strokeLinejoin="miter"
          focusable="false"
        >
          <path
            className="hero-code-depth"
            opacity=".16"
            d="M105 30 48 80 105 130"
            transform="translate(5 6)"
          />
          <path d="M105 30 48 80 105 130" />
        </svg>
      </span>
    );
  }
  return (
    <span className="hero-code-close hero-code-mark" aria-hidden="true">
      <svg
        viewBox="0 0 180 160"
        fill="none"
        stroke="currentColor"
        strokeWidth="16"
        strokeLinecap="square"
        strokeLinejoin="miter"
        focusable="false"
      >
        <path
          className="hero-code-depth"
          opacity=".16"
          d="M65 30 25 130M100 30 157 80 100 130"
          transform="translate(5 6)"
        />
        <path d="M65 30 25 130M100 30 157 80 100 130" />
      </svg>
    </span>
  );
}

const LIGHT_HERO_WORDS: [string, string] = ['AI & DS', 'ENGINEER'];
const DARK_HERO_WORDS: [string, string] = ['ML', 'ENGINEER'];

function PdLogoMark() {
  return (
    <svg
      className="pendulum-logo"
      viewBox="0 0 100 104"
      fill="currentColor"
      aria-hidden="true"
      focusable="false"
    >
      <path d="M 24 14 L 62 14 C 84 14 93 26 93 42.5 C 93 59 84 71 62 71 L 50.5 71 L 58.8 57.5 L 62 57.5 C 74.5 57.5 79 51 79 42.5 C 79 34 74.5 28 62 28 L 14 28 Z" />
      <path d="M 9.5 35.5 L 62.5 35.5 L 28.5 93.5 L 28.5 54.5 Z" />
    </svg>
  );
}

function HeroTitleWords({ words }: { words: [string, string] }) {
  return (
    <>
      {words.map((word, wordIdx) => (
        <span className="title-line" aria-hidden="true" key={`${word}-${wordIdx}`}>
          <span className="hero-word">
            <CodeBracketMark side={wordIdx === 0 ? 'open' : 'close'} />
            {Array.from(word).map((char, charIdx) => (
              <span className="hero-letter-window" key={`${char}-${charIdx}`}>
                <span className="hero-letter">{char === ' ' ? '\u00A0' : char}</span>
              </span>
            ))}
          </span>
        </span>
      ))}
    </>
  );
}

function HeroLayerContent({
  variant,
  words,
}: {
  variant: 'light' | 'dark';
  words: [string, string];
}) {
  const isLight = variant === 'light';
  return (
    <>
      <GlyphBackground className="hero-code-layer" code={HERO_CODE_SNIPPET} />
      <div className="hero-layer-inner wrap">
      <a
        href="#biography"
        className={isLight ? 'hero-portrait-link' : 'hero-portrait-clone'}
        aria-label={isLight ? 'About Pranit Sandeep Deore' : undefined}
        aria-hidden={isLight ? undefined : true}
        tabIndex={isLight ? undefined : -1}
      >
        <img
          src="/assets/aistudio/phto_of_self_cd95d853.jpeg"
          alt={isLight ? 'Pranit Sandeep Deore in black and white' : ''}
          width={757}
          height={1600}
        />
      </a>
      <div className="hero-heading-composition">
        {isLight ? (
          <h1
            className="hero-title hero-display-title"
            aria-label="AI and Data Science Engineer — Machine Learning Engineer"
          >
            <HeroTitleWords words={words} />
          </h1>
        ) : (
          <div className="hero-title hero-display-title" aria-hidden="true">
            <HeroTitleWords words={words} />
          </div>
        )}
      </div>
      <div className="hero-footer" aria-hidden={isLight ? undefined : true}>
        <span className="hero-year">©2026</span>
        <span className="hero-focus">
          <TerminalText text="/MACHINE LEARNING & DATA ANALYTICS" />
        </span>
      </div>
      </div>
    </>
  );
}

function PendulumHero() {
  const heroRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const lightLayerRef = useRef<HTMLDivElement>(null);
  const assemblyRef = useRef<HTMLDivElement>(null);
  const cordRef = useRef<HTMLDivElement>(null);
  const badgeRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const heroEl = heroRef.current;
    const stageEl = stageRef.current;
    if (!heroEl || !stageEl) return;

    const titles = Array.from(heroEl.querySelectorAll<HTMLElement>('.hero-display-title'));
    const letters = heroEl.querySelectorAll('.hero-letter');
    const marks = heroEl.querySelectorAll('.hero-code-mark svg');
    const allAnimated = [...Array.from(letters), ...Array.from(marks)];

    const tl = gsap.timeline({
      paused: true,
      onStart: () => {
        heroEl.dataset.heroIntro = 'pending';
        titles.forEach((t) => (t.dataset.motion = 'entering'));
        gsap.set(allAnimated, { willChange: 'transform,opacity' });
      },
      onComplete: () => {
        heroEl.dataset.heroIntro = 'done';
        gsap.set(allAnimated, { clearProps: 'transform,opacity,willChange' });
        titles.forEach((t) => (t.dataset.motion = 'settled'));
      },
    });

    tl.addLabel('tags', 0.06).addLabel('headline', 0);
    tl.fromTo(
      marks,
      {
        rotation: (idx) => (idx % 2 === 0 ? -45 : 45),
        scale: 0.96,
        opacity: 0,
        transformOrigin: '50% 50%',
      },
      {
        rotation: 0,
        scale: 1,
        opacity: 1,
        duration: 0.95,
        stagger: 0.04,
        ease: 'power3.out',
      },
      'tags'
    );

    titles.forEach((titleEl) => {
      titleEl.querySelectorAll('.hero-word').forEach((wordEl, idx) => {
        const dir = idx === 0 ? 1 : -1;
        tl.fromTo(
          wordEl.querySelectorAll('.hero-letter'),
          {
            yPercent: 105 * dir,
            rotationX: -80 * dir,
            scaleY: 0.65,
            opacity: 0,
            transformOrigin: idx === 0 ? '50% 100%' : '50% 0%',
          },
          {
            yPercent: 0,
            rotationX: 0,
            scaleY: 1,
            opacity: 1,
            duration: 0.82,
            stagger: { each: 0.035, from: idx === 0 ? 'start' : 'end' },
            ease: 'power3.out',
          },
          `headline+=${0.1 * idx}`
        );
      });
    });

    const isEnoughVisible = () => {
      const rect = stageEl.getBoundingClientRect();
      return (
        Math.min(rect.bottom, window.innerHeight) - Math.max(rect.top, 0) >=
        0.4 * rect.height
      );
    };

    let active = isEnoughVisible();

    const resetIntro = () => {
      tl.pause(0);
      heroEl.dataset.heroIntro = 'pending';
      titles.forEach((t) => (t.dataset.motion = 'ready'));
      gsap.set(allAnimated, { opacity: 0, clearProps: 'willChange' });
    };

    const playIntro = () => {
      resetIntro();
      titles.forEach((t) => {
        t.dataset.introPlays = String(Number(t.dataset.introPlays || 0) + 1);
      });
      tl.restart();
    };

    const onReturn = () => {
      resetIntro();
      active = isEnoughVisible();
      if (active) playIntro();
    };

    const onPageShow = (e: PageTransitionEvent) => {
      if (e.persisted) onReturn();
    };

    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          if (entry.intersectionRatio >= 0.4 && !active) {
            active = true;
            playIntro();
          }
        } else {
          resetIntro();
          active = false;
        }
      },
      { threshold: [0, 0.4] }
    );

    io.observe(stageEl);
    if (active) {
      playIntro();
    } else {
      resetIntro();
    }

    window.addEventListener(HERO_RETURN_EVENT, onReturn);
    window.addEventListener('pageshow', onPageShow);

    return () => {
      io.disconnect();
      tl.kill();
      window.removeEventListener(HERO_RETURN_EVENT, onReturn);
      window.removeEventListener('pageshow', onPageShow);
      gsap.set(allAnimated, { clearProps: 'transform,opacity,willChange' });
      heroEl.dataset.heroIntro = 'done';
      titles.forEach((t) => delete t.dataset.motion);
    };
  }, []);

  useEffect(() => {
    const stageEl = stageRef.current;
    const lightLayer = lightLayerRef.current;
    const assemblyEl = assemblyRef.current;
    const cordEl = cordRef.current;
    const badgeEl = badgeRef.current;
    if (!stageEl || !lightLayer || !assemblyEl || !cordEl || !badgeEl) return;

    const SWING_OMEGA = (Math.PI * 2) / 4.6;

    let width = stageEl.clientWidth || window.innerWidth;
    let height = stageEl.clientHeight || window.innerHeight;
    let phase = 0.72;
    let angleRad = 0;
    let angularVel = 0;
    let mode: 'auto' | 'dragging' | 'coast' = 'auto';
    let coastBlend = 0;
    let dragPointerId: number | null = null;
    let lastSampleTime = 0;
    let lastFrameTime = 0;
    let isVisible = true;
    let rafId = 0;
    let disposed = false;
    let exitProgress = 0;
    let targetExit = 0;

    const updateExitTarget = () => {
      const scrollDistance = Math.max(1, height * 0.85);
      targetExit = Math.max(0, Math.min(1, window.scrollY / scrollDistance));
    };

    const applyGeometry = (theta: number) => {
      const geo = computePendulumGeometry(width, height, theta);
      const badgeSize = badgeEl.offsetWidth || 86;
      const cordLength = Math.max(0, geo.armLength - badgeSize * 0.5 - 6);

      lightLayer.style.clipPath = `polygon(0% 0%, ${geo.topPct.toFixed(3)}% 0%, ${geo.bottomPct.toFixed(3)}% 100%, 0% 100%)`;
      assemblyEl.style.left = `${geo.pivotX.toFixed(2)}px`;
      assemblyEl.style.top = `${geo.pivotY.toFixed(2)}px`;
      assemblyEl.style.transform = `rotate(${(-geo.angleDeg).toFixed(3)}deg)`;
      cordEl.style.height = `${cordLength.toFixed(2)}px`;
      badgeEl.style.top = `${geo.armLength.toFixed(2)}px`;

      const tiltNorm = Math.max(-1, Math.min(1, theta / Math.max(0.1, geo.maxAngle)));
      badgeEl.style.setProperty('--pendulum-tilt', tiltNorm.toFixed(3));
    };

    const measure = () => {
      width = stageEl.clientWidth || window.innerWidth;
      height = stageEl.clientHeight || window.innerHeight;
      if (mode === 'auto') {
        const geo = computePendulumGeometry(width, height, 0);
        angleRad = geo.maxAngle * Math.sin(phase);
      }
      updateExitTarget();
      exitProgress = targetExit;
      stageEl.style.setProperty('--hero-exit', exitProgress.toFixed(4));
      applyGeometry(angleRad);
    };

    const tick = (now: number) => {
      if (disposed) return;
      const dt = lastFrameTime ? Math.min((now - lastFrameTime) / 1000, 0.05) : 1 / 60;
      lastFrameTime = now;

      exitProgress += (targetExit - exitProgress) * (1 - Math.exp(-dt / 0.12));
      if (Math.abs(targetExit - exitProgress) < 1e-4) exitProgress = targetExit;
      stageEl.style.setProperty('--hero-exit', exitProgress.toFixed(4));

      const geo = computePendulumGeometry(width, height, angleRad);

      if (mode === 'auto') {
        phase = (phase + SWING_OMEGA * dt) % (Math.PI * 2);
        angleRad = geo.maxAngle * Math.sin(phase);
      } else if (mode === 'coast') {
        // Damped gravity pendulum physics blending smoothly back into automatic sweep
        const accel = -14.5 * Math.sin(angleRad) - 1.15 * angularVel;
        angularVel += accel * dt;
        angleRad += angularVel * dt;
        coastBlend = Math.min(1, coastBlend + dt * 0.45);
        phase = (phase + SWING_OMEGA * dt) % (Math.PI * 2);
        const autoTarget = geo.maxAngle * Math.sin(phase);
        if (Math.abs(angleRad) < geo.maxAngle * 1.1 && Math.abs(angularVel) < 0.35 && coastBlend > 0.65) {
          mode = 'auto';
          const clampedRatio = Math.max(-1, Math.min(1, angleRad / Math.max(0.05, geo.maxAngle)));
          phase = angularVel >= 0 ? Math.asin(clampedRatio) : Math.PI - Math.asin(clampedRatio);
        } else {
          angleRad = angleRad * (1 - dt * 0.6 * coastBlend) + autoTarget * (dt * 0.6 * coastBlend);
        }
      }

      applyGeometry(angleRad);
      if (isVisible && !document.hidden) {
        rafId = requestAnimationFrame(tick);
      } else {
        rafId = 0;
      }
    };

    const startLoop = () => {
      if (rafId || !isVisible || document.hidden) return;
      lastFrameTime = 0;
      rafId = requestAnimationFrame(tick);
    };

    const stopLoop = () => {
      cancelAnimationFrame(rafId);
      rafId = 0;
    };

    const pointerAngleFromEvent = (e: PointerEvent) => {
      const rect = stageEl.getBoundingClientRect();
      const geo = computePendulumGeometry(width, height, 0);
      const localX = e.clientX - rect.left;
      const localY = e.clientY - rect.top;
      const rawAngle = Math.atan2(localX - geo.pivotX, Math.max(20, localY - geo.pivotY));
      return Math.max(-0.68, Math.min(0.68, rawAngle));
    };

    const onPointerDown = (e: PointerEvent) => {
      if (e.button !== 0 && e.pointerType === 'mouse') return;
      dragPointerId = e.pointerId;
      badgeEl.setPointerCapture(e.pointerId);
      badgeEl.dataset.grabbed = 'true';
      mode = 'dragging';
      angularVel = 0;
      lastSampleTime = performance.now();
      angleRad = pointerAngleFromEvent(e);
      applyGeometry(angleRad);
      stopLoop();
    };

    const onPointerMove = (e: PointerEvent) => {
      if (mode !== 'dragging' || e.pointerId !== dragPointerId) return;
      const now = performance.now();
      const nextAngle = pointerAngleFromEvent(e);
      const dt = Math.max(0.008, (now - lastSampleTime) / 1000);
      const instVel = (nextAngle - angleRad) / dt;
      angularVel = angularVel * 0.55 + Math.max(-4.5, Math.min(4.5, instVel)) * 0.45;
      angleRad = nextAngle;
      lastSampleTime = now;
      applyGeometry(angleRad);
    };

    const releaseDrag = (e: PointerEvent) => {
      if (mode !== 'dragging' || e.pointerId !== dragPointerId) return;
      if (badgeEl.hasPointerCapture(e.pointerId)) {
        badgeEl.releasePointerCapture(e.pointerId);
      }
      delete badgeEl.dataset.grabbed;
      dragPointerId = null;
      mode = 'coast';
      coastBlend = 0;
      startLoop();
    };

    const onVisibility = () => {
      if (document.hidden) {
        stopLoop();
      } else {
        startLoop();
      }
    };

    const ro = new ResizeObserver(measure);
    ro.observe(stageEl);

    const io = new IntersectionObserver(
      ([entry]) => {
        isVisible = entry.isIntersecting;
        if (isVisible) {
          startLoop();
        } else {
          stopLoop();
        }
      },
      { rootMargin: '240px 0px' }
    );
    io.observe(stageEl);

    window.addEventListener('scroll', updateExitTarget, { passive: true });
    badgeEl.addEventListener('pointerdown', onPointerDown);
    badgeEl.addEventListener('pointermove', onPointerMove);
    badgeEl.addEventListener('pointerup', releaseDrag);
    badgeEl.addEventListener('pointercancel', releaseDrag);
    document.addEventListener('visibilitychange', onVisibility);

    measure();
    startLoop();

    return () => {
      disposed = true;
      stopLoop();
      ro.disconnect();
      io.disconnect();
      window.removeEventListener('scroll', updateExitTarget);
      badgeEl.removeEventListener('pointerdown', onPointerDown);
      badgeEl.removeEventListener('pointermove', onPointerMove);
      badgeEl.removeEventListener('pointerup', releaseDrag);
      badgeEl.removeEventListener('pointercancel', releaseDrag);
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, []);

  return (
    <div ref={heroRef} className="hero wrap" data-sc-act="flow" data-hero-intro="pending">
      <div ref={stageRef} className="hero-pendulum-stage">
        <div className="hero-layer hero-layer--dark">
          <HeroLayerContent variant="dark" words={DARK_HERO_WORDS} />
        </div>

        <div ref={lightLayerRef} className="hero-layer hero-layer--light">
          <HeroLayerContent variant="light" words={LIGHT_HERO_WORDS} />
        </div>

        <div ref={assemblyRef} className="pendulum-assembly" aria-hidden="true">
          <div ref={cordRef} className="pendulum-cord" />
          <button
            ref={badgeRef}
            type="button"
            className="pendulum-badge"
            tabIndex={-1}
            aria-label="Interactive pendulum badge"
          >
            <span className="pendulum-eyelet" aria-hidden="true" />
            <span className="pendulum-badge-gloss" aria-hidden="true" />
            <PdLogoMark />
          </button>
        </div>
      </div>
    </div>
  );
}

export function SiteCodeBackground() {
  return <GlyphBackground className="site-code-background" code={HERO_CODE_SNIPPET} />;
}

export function HeroAboutSection() {
  return (
    <section id="about" className="about-section">
      <PortraitJourney />
      <PendulumHero />

      <div id="biography" className="biography wrap measure-content" data-sc-act="flow">
        <div className="bio-introduction">
          <h2>
            Hi, I&apos;m
            <br /> Pranit.
          </h2>
          <p className="bio-role">
            AI &amp; Data Science <span>Engineering Student.</span>
          </p>
          <div className="bio-current">
            <span>Education · 2023 – 2027</span>
            <p>
              <strong>SNJB Late Sau. College of Engineering</strong>
              <br />
              B.E. in AI &amp; Data Science · CGPA: 8.45
              <br />
              <span>Nashik, Maharashtra</span>
            </p>
          </div>
        </div>

        <figure className="bio-portrait">
          <img
            src="/assets/aistudio/phto_of_self_cd95d853.jpeg"
            alt="Portrait of Pranit Sandeep Deore"
            width={757}
            height={1600}
          />
        </figure>

        <div className="bio-description">
          <p className="bio-lead">
            I build practical solutions in{' '}
            <TextHighlight>
              <strong>machine learning</strong>
            </TextHighlight>
            ,{' '}
            <TextHighlight delay={0.12}>
              <strong>data analytics</strong>
            </TextHighlight>
            , AI, and IoT systems using Python, SQL, Pandas, NumPy, and Scikit-learn.
          </p>
          <div className="bio-actions">
            <a className="bio-projects wave-target" href="#projects">
              <WaveText>Explore projects</WaveText>
              <ArrowUpRight size={20} aria-hidden="true" />
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
