import { useEffect, useRef, type CSSProperties } from 'react'

// Glowing green particle sphere, rendered once with WebGL. It is static: no idle motion and no
// pointer response; it is redrawn only when its size changes or the GPU context is restored.
//
// Layers, back to front:
//   1. a shaded luminous body with a vertical highlight (painted once per size with Canvas 2D,
//      softly blurred at the edge, then used as a texture),
//   2. dark and light specks filling the sphere's volume (the grainy texture),
//   3. a fuzzy shell of bright particles that breaks up the silhouette.
//
// Without WebGL the body alone is shown.

const MAX_SPECKS = 46000
const DARK_SHARE = 0.55
const MAX_RIM = 16000
const SPECK_DENSITY = 0.065 // per CSS px² of orb disc
const RIM_DENSITY = 0.022

const POINT_VERT = `
attribute vec3 a_pos;
uniform float u_kind; // 0 dark speck, 1 light speck, 2 rim
uniform vec2 u_res;
uniform vec2 u_center;
uniform float u_R;
uniform float u_size;
uniform vec3 u_light;
varying vec4 v_color;

float lit(vec2 p) {
  float nz = sqrt(max(0.0, 1.0 - dot(p, p)));
  return max(0.0, dot(vec3(p, nz), u_light));
}

void main() {
  float x = a_pos.x;
  float y = a_pos.y;
  vec2 p = u_center + vec2(x, y) * u_R;

  // Colour from the sphere's surface normal under a top-front light (premultiplied alpha).
  vec3 col;
  float al;
  if (u_kind < 0.5) {
    float s = lit(vec2(x, y));
    float t = clamp(s * s * 1.1, 0.0, 1.0); // dark specks fade in the highlight
    col = mix(vec3(4.0, 48.0, 22.0), vec3(16.0, 96.0, 44.0), t) / 255.0;
    al = mix(0.55, 0.32, t);
  } else if (u_kind < 1.5) {
    float t = clamp(pow(lit(vec2(x, y)), 1.4), 0.0, 1.0);
    col = mix(vec3(70.0, 200.0, 110.0), vec3(245.0, 255.0, 247.0), t) / 255.0;
    al = mix(0.55, 0.75, t);
  } else {
    float t = clamp(lit(vec2(x, y) / 1.1) * 1.3, 0.0, 1.0);
    col = mix(vec3(40.0, 170.0, 85.0), vec3(150.0, 250.0, 180.0), t) / 255.0;
    al = mix(0.7, 0.8, t);
  }
  v_color = vec4(col * al, al);

  vec2 clip = p / u_res * 2.0 - 1.0;
  gl_Position = vec4(clip.x, -clip.y, 0.0, 1.0);
  gl_PointSize = u_size;
}
`

const POINT_FRAG = `
precision mediump float;
varying vec4 v_color;
void main() { gl_FragColor = v_color; }
`

// Full-screen triangle for the body pass.
const QUAD_VERT = `
attribute vec2 a_quad;
void main() { gl_Position = vec4(a_quad, 0.0, 1.0); }
`

const BODY_FRAG = `
precision mediump float;
uniform sampler2D u_tex;
uniform vec2 u_res;
void main() {
  gl_FragColor = texture2D(u_tex, gl_FragCoord.xy / u_res);
}
`

// Light direction (top-front), normalised.
const LIGHT_DIR = (() => {
  const v = [0, -0.6, 0.8]
  const n = Math.hypot(...v)
  return v.map((c) => c / n)
})()

/** Particle buffer: dark specks, then light specks, then rim; each as x, y, z, phase. */
function makeParticles() {
  const nDark = Math.round(MAX_SPECKS * DARK_SHARE)
  const data = new Float32Array((MAX_SPECKS + MAX_RIM) * 4)
  for (let i = 0; i < MAX_SPECKS; i++) {
    // Uniform in the ball, so the projected texture is densest at the centre.
    let x, y, z
    do {
      x = Math.random() * 2 - 1
      y = Math.random() * 2 - 1
      z = Math.random() * 2 - 1
    } while (x * x + y * y + z * z > 0.97)
    data.set([x, y, z, Math.random() * Math.PI * 2], i * 4)
  }
  for (let i = 0; i < MAX_RIM; i++) {
    const u = Math.random() * 2 - 1
    const t = Math.random() * Math.PI * 2
    const s = Math.sqrt(1 - u * u)
    const r = 0.9 + Math.random() ** 1.8 * 0.18
    data.set([s * Math.cos(t) * r, u * r, s * Math.sin(t) * r, Math.random() * Math.PI * 2], (MAX_SPECKS + i) * 4)
  }
  return { data, nDark, nLight: MAX_SPECKS - nDark }
}

/** Paints the luminous body and highlight streak onto a 2D canvas (device px). */
function paintBody(target: HTMLCanvasElement, R: number) {
  const ctx = target.getContext('2d')!
  const cx = target.width / 2
  const cy = target.height / 2
  ctx.clearRect(0, 0, target.width, target.height)
  ctx.filter = `blur(${Math.max(1, R * 0.018)}px)`
  const body = ctx.createRadialGradient(cx, cy - R * 0.45, 0, cx, cy - R * 0.1, R * 1.12)
  body.addColorStop(0, 'rgba(225, 255, 232, 0.97)')
  body.addColorStop(0.2, 'rgba(140, 244, 170, 0.94)')
  body.addColorStop(0.52, 'rgba(70, 212, 112, 0.9)')
  body.addColorStop(0.8, 'rgba(34, 160, 76, 0.86)')
  body.addColorStop(1, 'rgba(18, 110, 50, 0.82)')
  ctx.fillStyle = body
  ctx.beginPath()
  ctx.arc(cx, cy, R * 0.95, 0, Math.PI * 2)
  ctx.fill()

  // Narrow vertical streak from the top toward the centre.
  ctx.filter = 'none'
  ctx.globalCompositeOperation = 'lighter'
  ctx.save()
  ctx.translate(cx, cy - R * 0.28)
  ctx.scale(0.3, 1)
  const hl = ctx.createRadialGradient(0, 0, 0, 0, 0, R * 0.78)
  hl.addColorStop(0, 'rgba(240, 255, 242, 0.5)')
  hl.addColorStop(0.45, 'rgba(220, 255, 228, 0.2)')
  hl.addColorStop(1, 'rgba(220, 255, 228, 0)')
  ctx.fillStyle = hl
  ctx.fillRect(-R * 3, -R, R * 6, R * 2)
  ctx.restore()
  ctx.globalCompositeOperation = 'source-over'
}

function compile(gl: WebGLRenderingContext, vert: string, frag: string) {
  const program = gl.createProgram()!
  for (const [type, src] of [
    [gl.VERTEX_SHADER, vert],
    [gl.FRAGMENT_SHADER, frag],
  ] as const) {
    const shader = gl.createShader(type)!
    gl.shaderSource(shader, src)
    gl.compileShader(shader)
    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(shader) ?? 'shader')
    gl.attachShader(program, shader)
  }
  gl.linkProgram(program)
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(program) ?? 'link')
  const uniforms = new Map<string, WebGLUniformLocation | null>()
  const u = (name: string) => {
    if (!uniforms.has(name)) uniforms.set(name, gl.getUniformLocation(program, name))
    return uniforms.get(name)!
  }
  return { program, u }
}

export default function ParticleOrb({ className = '', style }: { className?: string; style?: CSSProperties }) {
  const ref = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = ref.current
    if (!canvas) return

    const bodyCanvas = document.createElement('canvas')
    const particles = makeParticles()
    let width = 0
    let height = 0
    let dpr = 1
    const radius = () => Math.min(width, height) * 0.44

    const gl = canvas.getContext('webgl', { premultipliedAlpha: true, antialias: false, alpha: true })

    // Without WebGL, show the body only.
    if (!gl) {
      const paintStatic = () => {
        dpr = Math.min(window.devicePixelRatio || 1, 2)
        width = canvas.clientWidth
        height = canvas.clientHeight
        canvas.width = Math.round(width * dpr)
        canvas.height = Math.round(height * dpr)
        paintBody(canvas, radius() * dpr)
      }
      paintStatic()
      const ro = new ResizeObserver(paintStatic)
      ro.observe(canvas)
      return () => ro.disconnect()
    }

    let points: ReturnType<typeof compile>
    let bodyProg: ReturnType<typeof compile>
    let particleBuf: WebGLBuffer
    let quadBuf: WebGLBuffer
    let bodyTex: WebGLTexture
    let ready = false

    const setup = () => {
      points = compile(gl, POINT_VERT, POINT_FRAG)
      bodyProg = compile(gl, QUAD_VERT, BODY_FRAG)
      particleBuf = gl.createBuffer()!
      gl.bindBuffer(gl.ARRAY_BUFFER, particleBuf)
      gl.bufferData(gl.ARRAY_BUFFER, particles.data, gl.STATIC_DRAW)
      quadBuf = gl.createBuffer()!
      gl.bindBuffer(gl.ARRAY_BUFFER, quadBuf)
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW)
      bodyTex = gl.createTexture()!
      gl.bindTexture(gl.TEXTURE_2D, bodyTex)
      for (const p of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, p, gl.CLAMP_TO_EDGE)
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR)
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR)
      gl.enable(gl.BLEND)
      ready = true
    }

    const resize = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2)
      width = canvas.clientWidth
      height = canvas.clientHeight
      canvas.width = bodyCanvas.width = Math.round(width * dpr)
      canvas.height = bodyCanvas.height = Math.round(height * dpr)
      paintBody(bodyCanvas, radius() * dpr)
      if (!ready) return
      gl.bindTexture(gl.TEXTURE_2D, bodyTex)
      gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true)
      gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true)
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, bodyCanvas)
    }

    const draw = () => {
      if (!ready) return
      const W = canvas.width
      const H = canvas.height
      const area = Math.PI * radius() ** 2
      const speckShare = Math.min(1, (area * SPECK_DENSITY) / MAX_SPECKS)
      const rimShare = Math.min(1, (area * RIM_DENSITY) / MAX_RIM)

      gl.viewport(0, 0, W, H)
      gl.clearColor(0, 0, 0, 0)
      gl.clear(gl.COLOR_BUFFER_BIT)

      // 1. Body.
      gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA)
      gl.useProgram(bodyProg.program)
      const aQuad = gl.getAttribLocation(bodyProg.program, 'a_quad')
      gl.bindBuffer(gl.ARRAY_BUFFER, quadBuf)
      gl.enableVertexAttribArray(aQuad)
      gl.vertexAttribPointer(aQuad, 2, gl.FLOAT, false, 0, 0)
      gl.activeTexture(gl.TEXTURE0)
      gl.bindTexture(gl.TEXTURE_2D, bodyTex)
      gl.uniform1i(bodyProg.u('u_tex'), 0)
      gl.uniform2f(bodyProg.u('u_res'), W, H)
      gl.drawArrays(gl.TRIANGLES, 0, 3)

      // 2–3. Particles.
      gl.useProgram(points.program)
      gl.bindBuffer(gl.ARRAY_BUFFER, particleBuf)
      const aPos = gl.getAttribLocation(points.program, 'a_pos')
      gl.enableVertexAttribArray(aPos)
      gl.vertexAttribPointer(aPos, 3, gl.FLOAT, false, 16, 0)
      const u = points.u
      gl.uniform2f(u('u_res'), W, H)
      gl.uniform2f(u('u_center'), W / 2, H / 2)
      gl.uniform1f(u('u_R'), radius() * dpr)
      gl.uniform1f(u('u_size'), Math.max(1.2, radius() / 240) * dpr)
      gl.uniform3f(u('u_light'), LIGHT_DIR[0], LIGHT_DIR[1], LIGHT_DIR[2])

      gl.uniform1f(u('u_kind'), 0)
      gl.drawArrays(gl.POINTS, 0, Math.round(particles.nDark * speckShare))
      // Light specks and rim add light (alpha still accumulates normally).
      gl.blendFuncSeparate(gl.ONE, gl.ONE, gl.ONE, gl.ONE_MINUS_SRC_ALPHA)
      gl.uniform1f(u('u_kind'), 1)
      gl.drawArrays(gl.POINTS, particles.nDark, Math.round(particles.nLight * speckShare))
      gl.uniform1f(u('u_kind'), 2)
      gl.drawArrays(gl.POINTS, MAX_SPECKS, Math.round(MAX_RIM * rimShare))
    }

    setup()
    resize()
    draw()

    const ro = new ResizeObserver(() => {
      resize()
      draw()
    })
    ro.observe(canvas)

    // Recover if the GPU drops the context.
    const onLost = (e: Event) => {
      e.preventDefault()
      ready = false
    }
    const onRestored = () => {
      setup()
      resize()
      draw()
    }
    canvas.addEventListener('webglcontextlost', onLost)
    canvas.addEventListener('webglcontextrestored', onRestored)

    return () => {
      ro.disconnect()
      canvas.removeEventListener('webglcontextlost', onLost)
      canvas.removeEventListener('webglcontextrestored', onRestored)
    }
  }, [])

  return <canvas ref={ref} aria-hidden="true" className={`block h-full w-full ${className}`} style={style} />
}
