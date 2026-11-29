"use client";

import { useEffect, useRef } from "react";

/**
 * AgentOrb: la presencia del agente, en WebGL puro (código propio).
 * Una esfera de luz con materia interna en movimiento (ruido fbm deformado),
 * borde fresnel y halo. `energy` (0 a 1) sube cuando el agente "habla":
 * la materia se acelera, el halo crece y el contorno vibra como una voz.
 */
export interface AgentOrbProps {
  className?: string;
  energy?: number;
  /** Colores en hex: sombra, cuerpo, brillo */
  deep?: string;
  body?: string;
  hot?: string;
  /** Radio relativo al lado menor del lienzo */
  radius?: number;
  maxDpr?: number;
  /** Escala interna de render (el orbe es suave: se puede dibujar a menor resolución) */
  resolution?: number;
  label?: string;
}

const VERT = `
attribute vec2 a_pos;
varying vec2 v_uv;
void main(){ v_uv = a_pos*0.5+0.5; gl_Position = vec4(a_pos,0.,1.); }`;

const FRAG = `
precision highp float;
varying vec2 v_uv;
uniform vec2 u_res;
uniform float u_t;
uniform float u_energy;
uniform float u_radius;
uniform vec2 u_light;
uniform vec3 u_deep;
uniform vec3 u_body;
uniform vec3 u_hot;

float hash(vec3 p){ p = fract(p*0.3183099+.1); p *= 17.0; return fract(p.x*p.y*p.z*(p.x+p.y+p.z)); }
float noise(vec3 x){
  vec3 i = floor(x); vec3 f = fract(x); f = f*f*(3.0-2.0*f);
  return mix(mix(mix(hash(i+vec3(0,0,0)),hash(i+vec3(1,0,0)),f.x),mix(hash(i+vec3(0,1,0)),hash(i+vec3(1,1,0)),f.x),f.y),
             mix(mix(hash(i+vec3(0,0,1)),hash(i+vec3(1,0,1)),f.x),mix(hash(i+vec3(0,1,1)),hash(i+vec3(1,1,1)),f.x),f.y),f.z);
}
float fbm(vec3 p){ float a=.5, s=0.; for(int i=0;i<4;i++){ s+=a*noise(p); p=p*2.03+vec3(1.7,9.2,3.1); a*=.5; } return s; }

void main(){
  vec2 p = (v_uv - 0.5) * u_res / min(u_res.x, u_res.y);
  float d = length(p);
  float ang = atan(p.y, p.x);
  float t = u_t;
  float e = u_energy;

  // contorno que "respira" y vibra con la voz
  float wob = sin(ang*3.0 + t*1.3)*0.003 + sin(ang*5.0 - t*2.6)*0.0035*e + sin(ang*9.0 + t*5.2)*0.0015*e;
  float r = u_radius * (1.0 + 0.012*sin(t*0.9) + 0.025*e) + wob;

  vec3 col = vec3(0.0);
  float alpha = 0.0;

  // halo exterior, se apaga antes del borde del lienzo
  float edge = 1.0 - smoothstep(r + 0.04, 0.5, d);
  float glow = (exp(-max(d - r, 0.0) * (10.0 - 4.0*e)) * (0.42 + 0.38*e) + exp(-max(d - r, 0.0) * 34.0) * 0.35) * edge;
  float inside = smoothstep(r + 0.003, r - 0.003, d);

  if (d < r + 0.01) {
    float z = sqrt(max(r*r - d*d, 0.0));
    vec3 n = normalize(vec3(p, z));
    vec3 q = n * 1.15;
    float sp = 0.10 + 0.32*e;
    // dominio deformado: luz líquida que se arremolina
    vec2 w = vec2(fbm(q + vec3(0.0, 0.0, t*sp)), fbm(q + vec3(5.2, 1.3, -t*sp)));
    float m = fbm(q*1.2 + vec3(w*2.4, t*0.04));
    m = smoothstep(0.22, 0.85, m);

    vec3 L = normalize(vec3(u_light, 0.85));
    float diff = clamp(dot(n, L), 0.0, 1.0);
    float fres = pow(1.0 - n.z, 2.2);
    float spec = pow(clamp(dot(reflect(-L, n), vec3(0.0, 0.0, 1.0)), 0.0, 1.0), 24.0);

    // filamentos de luz que fluyen dentro de la esfera
    float fl = abs(sin((m*1.4 + w.x) * 7.0 - t * (0.35 + 0.6*e)));
    float fil = smoothstep(0.75, 1.0, 1.0 - fl) * smoothstep(0.2, 0.7, m);

    vec3 c = mix(u_deep*0.55, u_body, smoothstep(0.05, 0.85, m*0.8 + diff*0.3));
    c = mix(c, u_hot, smoothstep(0.6, 1.0, m) * (0.3 + 0.5*diff));
    c *= 0.7 + 0.45*diff;
    c += u_hot * fil * (0.07 + 0.18*e) * (0.4 + 0.6*diff);
    c += u_hot * pow(z / r, 5.0) * 0.22;          // núcleo translúcido
    c += u_body * fres * (0.9 + 0.6*e);
    c += u_hot * pow(fres, 3.0) * 0.55;
    c += vec3(1.0, 0.92, 0.85) * spec * 0.3;
    c += u_body * exp(-d*d/(r*r)*2.5) * 0.3 * e;
    col = c;
    alpha = inside;
  }

  vec3 halo = u_body * glow;
  col = col * alpha + halo * (1.0 - alpha);
  float a = clamp(alpha + glow*(1.0-alpha), 0.0, 1.0);
  float g = (hash(vec3(gl_FragCoord.xy, floor(t*24.0))) - 0.5) * 0.02;
  gl_FragColor = vec4(col + g*a, a);
}`;

const hex = (h: string) => {
  const v = h.replace("#", "");
  return [0, 2, 4].map((i) => parseInt(v.slice(i, i + 2), 16) / 255) as [number, number, number];
};

export default function AgentOrb({
  className = "", energy = 0, deep = "#B8320E", body = "#FF5A1F", hot = "#FFD3B5", radius = 0.3, maxDpr = 1.5, resolution = 0.6, label = "",
}: AgentOrbProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const posterRef = useRef<HTMLDivElement>(null);
  const energyRef = useRef(energy);
  useEffect(() => { energyRef.current = energy; }, [energy]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const gl = canvas.getContext("webgl", { alpha: true, premultipliedAlpha: true, antialias: false });
    if (!gl) { canvas.dataset.fallback = "1"; return; }

    const sh = (type: number, src: string) => {
      const s = gl.createShader(type)!; gl.shaderSource(s, src); gl.compileShader(s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) console.warn(gl.getShaderInfoLog(s));
      return s;
    };
    const prog = gl.createProgram()!;
    const vs = sh(gl.VERTEX_SHADER, VERT), fs = sh(gl.FRAGMENT_SHADER, FRAG);
    gl.attachShader(prog, vs); gl.attachShader(prog, fs); gl.linkProgram(prog); gl.useProgram(prog);
    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    const loc = gl.getAttribLocation(prog, "a_pos");
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
    const U = (n: string) => gl.getUniformLocation(prog, n);
    const uRes = U("u_res"), uT = U("u_t"), uE = U("u_energy"), uR = U("u_radius"), uL = U("u_light");
    gl.uniform3fv(U("u_deep"), hex(deep)); gl.uniform3fv(U("u_body"), hex(body)); gl.uniform3fv(U("u_hot"), hex(hot));
    gl.uniform1f(uR, radius);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return;
    if (posterRef.current) posterRef.current.style.opacity = "0";

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let w = 0, h = 0;
    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, maxDpr) * resolution;
      const r = canvas.getBoundingClientRect();
      w = Math.max(1, Math.round(r.width * dpr)); h = Math.max(1, Math.round(r.height * dpr));
      canvas.width = w; canvas.height = h;
      gl.viewport(0, 0, w, h);
      gl.uniform2f(uRes, w, h);
    };
    resize();
    const ro = new ResizeObserver(resize); ro.observe(canvas);

    let light = [-0.45, 0.55], target = [-0.45, 0.55];
    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      target = [(e.clientX / window.innerWidth - 0.5) * 1.6, -(e.clientY / window.innerHeight - 0.5) * 1.6 + 0.3];
    };
    window.addEventListener("pointermove", onMove, { passive: true });

    const start = performance.now();
    let raf = 0, visible = true, e = energyRef.current;
    const draw = (now: number) => {
      const t = reduce ? 12 : (now - start) / 1000;
      e += (energyRef.current - e) * 0.06;
      light = [light[0] + (target[0] - light[0]) * 0.04, light[1] + (target[1] - light[1]) * 0.04];
      gl.uniform1f(uT, t); gl.uniform1f(uE, e); gl.uniform2f(uL, light[0], light[1]);
      gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    };
    const loop = (now: number) => { draw(now); raf = requestAnimationFrame(loop); };
    const startLoop = () => { if (!raf && visible && !document.hidden && !reduce) raf = requestAnimationFrame(loop); };
    const stopLoop = () => { cancelAnimationFrame(raf); raf = 0; };

    const io = new IntersectionObserver(([en]) => { visible = en.isIntersecting; if (visible) startLoop(); else stopLoop(); }, { rootMargin: "120px" });
    io.observe(canvas);
    const onVis = () => (document.hidden ? stopLoop() : startLoop());
    document.addEventListener("visibilitychange", onVis);
    if (reduce) draw(performance.now()); else startLoop();

    const onLost = (ev: Event) => { ev.preventDefault(); stopLoop(); };
    canvas.addEventListener("webglcontextlost", onLost);

    return () => {
      stopLoop(); io.disconnect(); ro.disconnect();
      window.removeEventListener("pointermove", onMove);
      document.removeEventListener("visibilitychange", onVis);
      canvas.removeEventListener("webglcontextlost", onLost);
      gl.deleteBuffer(buf); gl.deleteProgram(prog); gl.deleteShader(vs); gl.deleteShader(fs);
    };
  }, [deep, body, hot, radius, maxDpr, resolution]);

  return (
    <div className={/(^|\s)absolute(\s|$)/.test(className) ? className : `relative ${className}`} role={label ? "img" : undefined} aria-label={label || undefined} aria-hidden={label ? undefined : true}>
      {/* Póster estático: visible si WebGL no está disponible */}
      <div
        ref={posterRef}
        className="absolute inset-0 m-auto rounded-full transition-opacity duration-700"
        style={{
          width: `${radius * 200}%`, aspectRatio: "1", maxHeight: `${radius * 200}%`,
          background: `radial-gradient(circle at 35% 30%, ${hot} 0%, ${body} 38%, ${deep} 75%, #2a0c03 100%)`,
          boxShadow: `0 0 120px 10px ${body}55`,
        }}
      />
      <canvas ref={canvasRef} className="absolute inset-0 h-full w-full" />
    </div>
  );
}
