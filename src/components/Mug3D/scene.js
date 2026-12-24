// Cena da abertura (three.js): fotos em camadas na entrada (fotos.js) e, por cima, os grãos e o copo em 3D.
// Sem React aqui: o componente Mug3D só chama a API devolvida.
//   setProgress(p, q)
//     q: 0 → 1, a primeira cena (fotos.js): xícara, café caindo, coroa e redemoinho.
//        Os grãos nascem no centro do redemoinho a partir de q = 0.68.
//     p: 0 → 1, a cena do preparo, que começa quando q termina:
//                     0.00–0.08  grãos soltos flutuando sobre o redemoinho, que desce e sai da tela
//                     0.06–0.50  os grãos voam em espiral e se encaixam, de baixo para cima, no formato do copo
//                     0.47–0.57  o copo fica sólido (os grãos afundam na superfície)
//                     0.57–0.80  copo pronto, girando devagar ao lado do texto do preparo
//                     0.80–1.00  o copo volta a ser grãos, que se soltam e voam para fora da tela
//   setMethod(m)    { sleeve } cor da cinta do copo; trocar de preparo desmonta e remonta o copo
//   setPointer(x,y) -1 → 1, inclina o copo e desloca os grãos soltos (paralaxe)
//   setActive(bool) liga/desliga o laço de quadros (fora da tela não desenha)
import * as THREE from 'three'
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js'
import { createFotos } from './fotos.js'

const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v))
const seg = (v, a, b) => clamp((v - a) / (b - a))
const lerp = (a, b, k) => a + (b - a) * k
const damp = (a, b, k, dt) => a + (b - a) * (1 - Math.exp(-k * dt))
const easeOut = (t) => 1 - Math.pow(1 - t, 3)
const easeIn = (t) => t * t * t
const easeInOut = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2)
const easeOutBack = (t) => { const c = 1.5; return 1 + (c + 1) * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2) }
const rand = (a, b) => a + Math.random() * (b - a)

const FOV = 32
const CAM = new THREE.Vector3(0, 0.5, 10)
const LOOK = new THREE.Vector3(0, 0, 0)

// copo de viagem: corpo cônico, cinta e tampa (medidas no espaço do copo, centro na altura 0)
const H = 2.6, R0 = 0.74, R1 = 0.98, Y0 = -H / 2, Y1 = H / 2
const radiusAt = (y) => lerp(R0, R1, (y - Y0) / H)
const SLEEVE = [-0.42, 0.5]
const BEAN = 0.125 // meio comprimento do grão, no tamanho do copo

// faixa do cabeçalho e centro do redemoinho, em coordenadas de tela aproximadas (-1 → 1): sem grãos ali
function isBusy(fx, fy, fz) {
  const k = CAM.z / (CAM.z - fz)
  const x = fx * k, y = fy * 0.9 * k
  return y > 0.72 || (Math.abs(x) < 0.3 && Math.abs(y) < 0.3)
}

function softDot(size) {
  const c = document.createElement('canvas')
  c.width = c.height = size
  const g = c.getContext('2d')
  const r = g.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2)
  r.addColorStop(0, 'rgba(255,255,255,0.85)')
  r.addColorStop(1, 'rgba(255,255,255,0)')
  g.fillStyle = r
  g.fillRect(0, 0, size, size)
  const t = new THREE.CanvasTexture(c)
  t.colorSpace = THREE.SRGBColorSpace
  return t
}

// cinta do copo: papel na cor do preparo, com a marca impressa duas vezes em volta
function drawSleeve(canvas, hex) {
  const g = canvas.getContext('2d')
  const w = canvas.width, h = canvas.height
  g.fillStyle = hex
  g.fillRect(0, 0, w, h)
  for (let i = 0; i < 2600; i++) { // fibra do papel
    g.fillStyle = `rgba(${Math.random() < 0.5 ? '255,255,255' : '0,0,0'},${Math.random() * 0.05})`
    g.fillRect(Math.random() * w, Math.random() * h, rand(1, 4), 1)
  }
  g.fillStyle = 'rgba(0,0,0,.12)'
  for (let x = 0; x < w; x += 10) g.fillRect(x, 0, 2, h) // vincos do papelão ondulado
  g.fillStyle = '#fbf1e6'
  g.textAlign = 'center'
  g.textBaseline = 'middle'
  for (const cx of [w * 0.25, w * 0.75]) {
    g.font = `600 ${h * 0.25}px Outfit, system-ui, sans-serif`
    g.fillText('CoffeBook', cx, h * 0.47)
    g.font = `400 ${h * 0.09}px Outfit, system-ui, sans-serif`
    g.fillText('CAFÉ  ·  LIVROS  ·  DESDE 2020', cx, h * 0.74)
    g.fillRect(cx - w * 0.07, h * 0.22, w * 0.14, 3)
  }
}

// grão de café: costas redondas, face +z quase plana com o sulco em S; a película clara fica no fundo do sulco
function beanGeometry() {
  const g = new THREE.SphereGeometry(1, 34, 26)
  g.rotateZ(Math.PI / 2) // os polos nas pontas do grão
  const p = g.attributes.position
  const v = new THREE.Vector3()
  const color = new Float32Array(p.count * 3)
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i)
    v.y *= 0.72
    const front = Math.max(0, v.z)
    v.z *= v.z > 0 ? 0.4 : 0.62
    const line = v.y - 0.07 * Math.sin(v.x * 2.9)
    const groove = Math.exp(-(line * line) / 0.0085) * Math.min(1, front * 1.8)
    v.z -= 0.24 * groove
    v.z += 0.012 * Math.sin(v.x * 9 + v.y * 5) * Math.sin(v.y * 11 - v.x * 3) // casca irregular
    p.setXYZ(i, v.x, v.y, v.z)
    const skin = Math.exp(-(line * line) / 0.0016) * Math.min(1, front * 1.8)
    const shade = 1 - 0.62 * (groove - skin * 0.9) + 0.1 * Math.sin(v.x * 13 + v.y * 7)
    color[i * 3] = shade * (1 + skin * 0.9); color[i * 3 + 1] = shade * (1 + skin * 1.0); color[i * 3 + 2] = shade * (1 + skin * 0.9)
  }
  g.setAttribute('color', new THREE.BufferAttribute(color, 3))
  g.computeVertexNormals()
  return g
}

// pontos na superfície do copo (corpo + tampa), com normal e orientação do grão
function cupTargets() {
  const out = []
  const slope = (R1 - R0) / H
  const up = new THREE.Vector3(0, 1, 0)
  const rows = Math.round(H / (BEAN * 1.38))
  for (let r = 0; r < rows; r++) {
    const y = Y0 + (r + 0.5) * (H / rows)
    const rad = radiusAt(y)
    const n = Math.max(6, Math.round((Math.PI * 2 * rad) / (BEAN * 1.86)))
    for (let i = 0; i < n; i++) {
      const a = ((i + (r % 2) * 0.5) / n) * Math.PI * 2 + rand(-0.04, 0.04)
      out.push({
        p: new THREE.Vector3(Math.cos(a) * rad, y, Math.sin(a) * rad),
        n: new THREE.Vector3(Math.cos(a), -slope, Math.sin(a)).normalize(),
        tilt: rand(-0.3, 0.3) + (r % 2 ? 0.25 : -0.25),
        h: (y - Y0) / (H + 0.4),
      })
    }
  }
  // tampa: dois anéis e o centro
  for (const [rad, n, ly] of [[0.88, 18, 0.2], [0.52, 11, 0.32], [0.15, 3, 0.34]]) {
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2 + rand(-0.05, 0.05)
      out.push({ p: new THREE.Vector3(Math.cos(a) * rad, Y1 + ly, Math.sin(a) * rad), n: up.clone(), tilt: -a + rand(-0.3, 0.3), h: 0.92 + rand(0, 0.08) })
    }
  }
  // orientação: face do sulco para fora, comprimento quase na horizontal
  const m = new THREE.Matrix4(), x = new THREE.Vector3(), y = new THREE.Vector3()
  for (const t of out) {
    const ref = Math.abs(t.n.y) > 0.9 ? new THREE.Vector3(0, 0, 1) : up
    x.crossVectors(ref, t.n).normalize().applyAxisAngle(t.n, t.tilt)
    y.crossVectors(t.n, x)
    m.makeBasis(x, y, t.n)
    t.q = new THREE.Quaternion().setFromRotationMatrix(m)
    t.p.addScaledVector(t.n, BEAN * 0.42)
  }
  return out
}

export function createMugScene(canvas, { reduced = false } = {}) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' })
  let ratio = Math.min(window.devicePixelRatio || 1, 1.6)
  renderer.setPixelRatio(ratio)
  renderer.outputColorSpace = THREE.SRGBColorSpace
  renderer.toneMapping = THREE.ACESFilmicToneMapping
  renderer.toneMappingExposure = 1.05
  renderer.autoClear = false

  const scene = new THREE.Scene()
  const pmrem = new THREE.PMREMGenerator(renderer)
  const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture
  scene.environment = envTex

  const camera = new THREE.PerspectiveCamera(FOV, 1, 0.1, 100)
  camera.position.copy(CAM)
  camera.lookAt(LOOK)

  const key = new THREE.DirectionalLight(0xffe6cc, 2.2)
  key.position.set(-4, 6, 6)
  const rim = new THREE.DirectionalLight(0xffd9b8, 2.4)
  rim.position.set(5, 2, -5)
  scene.add(key, rim, new THREE.AmbientLight(0xffffff, 0.35))

  // ---------- o copo ----------
  const rig = new THREE.Group()
  scene.add(rig)
  const cup = new THREE.Group()
  rig.add(cup)

  // papel fosco cor de café no corpo; plástico com brilho na tampa
  const bodyMat = new THREE.MeshPhysicalMaterial({ color: 0x2b1912, roughness: 0.5, sheen: 0.4, sheenColor: 0x7a4a32, sheenRoughness: 0.6, clearcoat: 0.25, clearcoatRoughness: 0.5, envMapIntensity: 1, side: THREE.DoubleSide, transparent: true })
  const lidMat = new THREE.MeshPhysicalMaterial({ color: 0x1a110c, roughness: 0.28, clearcoat: 1, clearcoatRoughness: 0.12, envMapIntensity: 1.35, side: THREE.DoubleSide, transparent: true })
  const sleeveCanvas = document.createElement('canvas')
  sleeveCanvas.width = 1024
  sleeveCanvas.height = 256
  drawSleeve(sleeveCanvas, '#a0441c')
  const sleeveTex = new THREE.CanvasTexture(sleeveCanvas)
  sleeveTex.colorSpace = THREE.SRGBColorSpace
  sleeveTex.anisotropy = 4
  const sleeveMat = new THREE.MeshStandardMaterial({ map: sleeveTex, roughness: 0.85, envMapIntensity: 0.8, transparent: true })
  const holeMat = new THREE.MeshBasicMaterial({ color: 0x050302, transparent: true })
  const cupMats = [bodyMat, lidMat, sleeveMat, holeMat]

  const v2 = (pts) => pts.map(([x, y]) => new THREE.Vector2(x, y))
  const body = new THREE.Mesh(new THREE.LatheGeometry(v2([[0, Y0 + 0.06], [R0 - 0.05, Y0 + 0.06], [R0 - 0.04, Y0], [R0, Y0 + 0.02], [R1, Y1 - 0.02], [R1 + 0.01, Y1]]), 96), bodyMat)
  // fundo com a borda enrolada do papel
  const foot = new THREE.Mesh(new THREE.TorusGeometry(R0 - 0.01, 0.028, 12, 96), bodyMat)
  foot.rotation.x = Math.PI / 2
  foot.position.y = Y0 + 0.03
  const sleeve = new THREE.Mesh(new THREE.CylinderGeometry(radiusAt(SLEEVE[1]) + 0.025, radiusAt(SLEEVE[0]) + 0.025, SLEEVE[1] - SLEEVE[0], 72, 1, true), sleeveMat)
  sleeve.position.y = (SLEEVE[0] + SLEEVE[1]) / 2
  // tampa: aba que abraça a borda, friso, canaleta e cúpula no meio (de fora para dentro)
  const lid = new THREE.Mesh(new THREE.LatheGeometry(v2([
    [1.0, Y1 - 0.1], [1.05, Y1 - 0.09], [1.065, Y1 - 0.04], [1.065, Y1 + 0.13], [1.045, Y1 + 0.2],
    [0.99, Y1 + 0.225], [0.94, Y1 + 0.2], [0.9, Y1 + 0.165], [0.84, Y1 + 0.17], [0.78, Y1 + 0.215],
    [0.66, Y1 + 0.29], [0.48, Y1 + 0.325], [0.24, Y1 + 0.34], [0, Y1 + 0.345],
  ]), 96), lidMat)
  // anel de brilho no friso da tampa
  const bead = new THREE.Mesh(new THREE.TorusGeometry(0.995, 0.022, 10, 96), lidMat)
  bead.rotation.x = Math.PI / 2
  bead.position.y = Y1 + 0.21
  // bico: abertura oval na canaleta, de frente para quem olha
  const spout = new THREE.Mesh(new THREE.CapsuleGeometry(0.055, 0.14, 6, 12), holeMat)
  spout.rotation.set(-Math.PI / 2 + 0.35, 0, Math.PI / 2)
  spout.position.set(0, Y1 + 0.2, 0.79)
  spout.scale.set(1, 1, 0.35)
  cup.add(body, foot, sleeve, lid, bead, spout)

  // sombra suave embaixo do copo
  const shadow = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: softDot(128), color: 0x2a140c, transparent: true, opacity: 0, depthWrite: false }))
  shadow.rotation.x = -Math.PI / 2
  shadow.position.y = Y0 - 0.02
  shadow.scale.set(3.2, 3.2, 1)
  rig.add(shadow)

  // ---------- os grãos ----------
  const targets = cupTargets()
  const fotos = createFotos(renderer)
  const FREE = 26 // grãos que nunca pousam: ficam no ar e dão profundidade
  const COUNT = targets.length + FREE
  const beanMat = new THREE.MeshPhysicalMaterial({ color: 0xffffff, vertexColors: true, roughness: 0.5, specularIntensity: 0.7, clearcoat: 0.22, clearcoatRoughness: 0.36, envMapIntensity: 0.38 })
  const beans = new THREE.InstancedMesh(beanGeometry(), beanMat, COUNT)
  beans.frustumCulled = false
  beans.instanceMatrix.setUsage(THREE.DynamicDrawUsage)
  scene.add(beans)
  // cada grão um pouco mais ou menos torrado
  const tint = new THREE.Color()
  for (let i = 0; i < COUNT; i++) beans.setColorAt(i, tint.setHSL(0.055 + rand(-0.012, 0.012), rand(0.58, 0.74), rand(0.115, 0.185), THREE.SRGBColorSpace))

  const beanData = Array.from({ length: COUNT }, (_, i) => {
    const t = targets[i]
    // só uma parte dos grãos do copo começa na tela; o resto vem de fora conforme a rolagem
    const outside = t && Math.random() < 0.93
    let fx, fy, fz
    if (outside) {
      const ang = rand(0, Math.PI * 2)
      fx = Math.cos(ang) * rand(1.25, 1.7); fy = Math.sin(ang) * rand(1.3, 1.9); fz = rand(-2.5, 1.5)
    } else {
      // na tela, em volta do redemoinho
      for (let k = 0; k < 40; k++) {
        fx = rand(-1, 1); fy = rand(-1, 1); fz = rand(-2.5, 3)
        if (!isBusy(fx, fy, fz)) break
      }
    }
    return {
      t, outside,
      fx, fy, fz,
      axis: new THREE.Vector3(rand(-1, 1), rand(-1, 1), rand(-1, 1)).normalize(),
      spin: rand(0.3, 1.1), phase: rand(0, 6.28), bob: rand(0.5, 1.2),
      s: t ? rand(0.95, 1.25) : rand(0.9, 1.6),
      d: t ? clamp(t.h * 0.75 + rand(0, 0.25)) : 0,
      keep: Math.random() < 0.4, out: rand(0, 1), swirl: rand(1.4, 2.8) * (Math.random() < 0.5 ? -1 : 1),
      delay: rand(0, 0.6),
    }
  })

  const state = { p: 0, pS: 0, q: 0, qS: 0, px: 0, py: 0, pxS: 0, pyS: 0, swap: 1, pending: null, sleeve: new THREE.Color(0xa0441c), sleeveT: new THREE.Color(0xa0441c), methodSet: false }
  const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), qFree = new THREE.Quaternion(), qT = new THREE.Quaternion()
  const pos = new THREE.Vector3(), scl = new THREE.Vector3(), free = new THREE.Vector3(), tgt = new THREE.Vector3()
  const nW = new THREE.Vector3(), center = new THREE.Vector3(), rel = new THREE.Vector3(), toCam = new THREE.Vector3()
  const rigQ = new THREE.Quaternion(), yAxis = new THREE.Vector3(0, 1, 0)
  let active = false, raf = 0, last = 0, t = 0
  let visW = 1, visH = 1, sleeveWait = 0

  function resize() {
    const w = canvas.clientWidth, h = canvas.clientHeight
    if (!w || !h) return
    renderer.setSize(w, h, false)
    camera.aspect = w / h
    camera.updateProjectionMatrix()
    visH = 2 * CAM.distanceTo(LOOK) * Math.tan((FOV * Math.PI) / 360)
    visW = visH * camera.aspect
  }
  const ro = new ResizeObserver(resize)
  ro.observe(canvas)
  resize()

  // placa fraca: se a média passa de 22 ms por quadro, desenha com menos pontos (nunca abaixo de 0.8)
  let slowSum = 0, slowN = 0
  function adapt(ms) {
    if (ms > 120) return // pausa da aba ou da página, não da placa
    slowSum += ms
    if (++slowN < 45) return
    if (slowSum / slowN > 22 && ratio > 0.8) {
      ratio = Math.max(0.8, ratio * 0.84)
      renderer.setPixelRatio(ratio)
    }
    slowSum = slowN = 0
  }

  let first = true
  function frame(now) {
    if (last) adapt(now - last)
    const dt = Math.min(0.05, last ? (now - last) / 1000 : 0.016)
    last = now
    t += dt
    const wide = camera.aspect > 1
    const tt = reduced ? 0 : t

    state.pS = reduced ? state.p : damp(state.pS, state.p, 7, dt)
    state.qS = reduced ? state.q : damp(state.qS, state.q, 7, dt)
    state.pxS = damp(state.pxS, state.px, 3, dt)
    state.pyS = damp(state.pyS, state.py, 3, dt)
    // troca de preparo (swap 0 → 1 em 2,4 s): o copo se desmonta em grãos, a cinta troca de cor
    // enquanto ele está desmontado e os grãos montam o copo novo, de baixo para cima
    if (state.swap < 1) {
      const before = state.swap
      state.swap = Math.min(1, state.swap + dt / 2.4)
      if (before < 0.5 && state.swap >= 0.5 && state.pending) {
        state.sleeve.copy(state.pending); state.sleeveT.copy(state.pending); state.pending = null
        drawSleeve(sleeveCanvas, '#' + state.sleeve.getHexString()); sleeveTex.needsUpdate = true
      }
    }
    const p = state.pS

    // cor da cinta: redesenha a textura enquanto a cor muda
    if (!state.sleeve.equals(state.sleeveT)) {
      state.sleeve.lerp(state.sleeveT, 1 - Math.exp(-7 * dt))
      const diff = Math.abs(state.sleeve.r - state.sleeveT.r) + Math.abs(state.sleeve.g - state.sleeveT.g) + Math.abs(state.sleeve.b - state.sleeveT.b)
      if (diff < 0.004) state.sleeve.copy(state.sleeveT)
      if ((sleeveWait += dt) > 0.05 || diff < 0.004) { drawSleeve(sleeveCanvas, '#' + state.sleeve.getHexString()); sleeveTex.needsUpdate = true; sleeveWait = 0 }
    }

    // ---------- fases ----------
    const born = reduced ? 1 : seg(state.qS, 0.68, 0.94) // grãos saindo do redemoinho
    const release = reduced ? 0 : seg(p, 0.8, 1)
    const solid = reduced ? seg(p, 0.11, 0.13) : seg(p, 0.47, 0.57) * (1 - seg(p, 0.79, 0.83))
    const sw = state.swap
    const swapSolid = sw < 0.5 ? 1 - seg(sw, 0, 0.1) : seg(sw, 0.9, 1)
    const solidNow = solid * swapSolid

    // ---------- pose do copo: ao lado do texto do preparo ----------
    const s = wide ? 0.82 : 0.6
    const cx = wide ? visW * 0.2 : 0
    const cy = wide ? -0.15 : visH * 0.08
    rig.position.set(cx, cy + easeIn(release) * visH * 0.7, 0)
    rig.rotation.set(
      0.16 + state.pyS * 0.1 - release * 0.5,
      -0.6 + tt * 0.3 + p * 3.5 + state.pxS * 0.3 + easeIn(release) * 3,
      -0.06 + release * 0.6,
    )
    const sc = s * (1 - release * 0.25)
    rig.scale.setScalar(sc)
    rig.updateMatrixWorld()
    rigQ.setFromRotationMatrix(rig.matrixWorld)
    center.setFromMatrixPosition(rig.matrixWorld)

    for (const mat of cupMats) {
      mat.opacity = solidNow
      mat.transparent = solidNow < 1
      mat.depthWrite = solidNow > 0.5
    }
    cup.visible = solidNow > 0.002
    cup.scale.setScalar(lerp(0.965, 1, solidNow))
    shadow.material.opacity = 0.3 * Math.max(solidNow, seg(p, 0.25, 0.5) * 0.6) * (1 - release)


    // ---------- grãos ----------
    toCam.copy(camera.position).sub(center).normalize()
    const freeScale = wide ? 1 : 0.8
    for (let i = 0; i < COUNT; i++) {
      const b = beanData[i]
      const depth = (b.fz + 2.5) / 5.5 // 0 no fundo, 1 perto da câmera
      // posição solta: espalhada pela tela, balançando e seguindo o mouse (os da frente andam mais)
      free.set(
        b.fx * visW * 0.5 + Math.sin(tt * 0.4 * b.bob + b.phase) * 0.15 - state.pxS * (0.1 + depth * 0.5),
        b.fy * visH * 0.45 + Math.cos(tt * 0.5 * b.bob + b.phase) * 0.15 + state.pyS * (0.08 + depth * 0.35),
        b.fz,
      )
      qFree.setFromAxisAngle(b.axis, b.phase + tt * b.spin)
      // sai do centro do redemoinho girando em volta dele até o seu lugar no ar
      const g = seg(born, b.delay * 0.5, 0.7 + b.delay * 0.5)
      // os que começam fora da tela só aparecem quando o copo vai se formar
      const pop = reduced ? solid : b.outside ? seg(p, 0, 0.05) : g <= 0 ? 0 : easeOutBack(g)
      if (g < 1 && !reduced && !b.outside) {
        const e = easeOut(g)
        const a = (1 - e) * 2.6
        const x = free.x * Math.cos(a) - free.z * Math.sin(a), z = free.x * Math.sin(a) + free.z * Math.cos(a)
        free.set(x * e, lerp(-visH * 0.12, free.y, e), z * e)
      }
      const freeSize = BEAN * b.s * freeScale * 1.3
      let size

      if (!b.t) {
        // grãos livres: se afastam enquanto o copo se forma e voam na saída
        const clear = seg(p, 0.1, 0.5)
        // no preparo, sobram poucos e longe do texto: à direita no computador, no alto no celular
        pos.copy(free)
        if (wide) pos.x = lerp(pos.x, visW * 0.06 + Math.abs(pos.x) * 0.85, clear)
        else pos.y = lerp(pos.y, visH * 0.04 + Math.abs(pos.y) * 0.8, clear)
        pos.z += release * 5 * b.out
        pos.y += release * visH * 0.35 * (b.fy + 0.6)
        size = freeSize * 1.15 * pop * lerp(1, b.keep && wide ? 0.8 : 0, seg(p, 0.1, 0.4))
        q.copy(qFree)
      } else {
        // alvo no mundo: ponto do copo e normal girando junto com o copo
        tgt.copy(b.t.p).applyMatrix4(rig.matrixWorld)
        nW.copy(b.t.n).applyQuaternion(rigQ)
        // encaixe escalonado: de baixo para cima
        const a0 = 0.06 + b.d * 0.3
        const a = reduced ? 1 : easeInOut(seg(p, a0, a0 + 0.14))
        // trocar o preparo: o grão salta para fora e volta
        // troca: sai primeiro o topo, volta primeiro a base
        const off = sw >= 1 ? 0 : easeInOut(seg(sw, 0.06 + (1 - b.d) * 0.26, 0.26 + (1 - b.d) * 0.26)) * (1 - easeInOut(seg(sw, 0.5 + b.d * 0.3, 0.66 + b.d * 0.3)))
        // saída: o grão se solta pela normal e vem na direção da câmera
        const r = reduced ? 0 : easeIn(seg(release, b.out * 0.35, 0.65 + b.out * 0.35))

        // caminho: gira em volta do eixo do copo enquanto chega, com um arco
        rel.copy(tgt).sub(center).applyAxisAngle(yAxis, (1 - a) * b.swirl + off * b.swirl * 0.6)
        pos.copy(center).add(rel).lerp(free, 1 - a)
        pos.y += Math.sin(Math.PI * a) * 0.6 * (1 - b.d)
        // no celular os grãos se espalham menos, para não cobrir o texto embaixo do copo
        const spread = off * (wide ? 1 : 0.55)
        pos.addScaledVector(nW, spread * (1.4 + b.out * 2.2))
        pos.y += spread * (Math.abs(b.fy) * 0.6 + 0.4)
        pos.addScaledVector(nW, r * (2.5 + b.out * 4)).addScaledVector(toCam, r * b.out * 3.5)

        qT.copy(b.t.q).premultiply(rigQ)
        q.copy(qFree).slerp(qT, a * (1 - r * 0.8) * (1 - off * 0.85))
        // ao ficar sólido o grão afunda na parede do copo (volta a aparecer na saída)
        const sink = solidNow
        size = lerp(freeSize, BEAN * sc * b.s, a) * pop * (1 - sink) * (1 + r * 1.3)
      }

      // grão escondido: tira da cena (um grão minúsculo ainda vira um pontinho na tela)
      if (size < 0.004) { size = 0.001; pos.set(0, -500, 0) }
      scl.setScalar(size)
      m4.compose(pos, q, scl)
      beans.setMatrixAt(i, m4)
    }
    beans.instanceMatrix.needsUpdate = true

    // o copo é desenhado uma vez assim que fica pronto: não estreia na placa no meio da rolagem
    if (cupReady === 1) { cupReady = 2; cup.visible = true; renderer.render(scene, camera); renderer.clear() }
    renderer.clear()
    // as fotos por trás, os grãos e o copo por cima
    const out = seg(p, 0, 0.2)
    if (reduced ? p < 0.12 : out < 1) {
      fotos.update({ q: reduced ? 0 : state.qS, out: reduced ? 0 : out, t: tt, w: canvas.clientWidth, h: canvas.clientHeight, px: state.pxS, py: state.pyS })
      renderer.render(fotos.scene, fotos.camera)
      renderer.clearDepth()
    }
    if (born > 0 && cupReady) renderer.render(scene, camera)
    if (first) { first = false; canvas.dataset.ready = '' }
    if (active) raf = requestAnimationFrame(frame)
  }

  // compila os materiais em segundo plano, para a rolagem não travar: primeiro a xícara, que já aparece,
  // e depois os grãos e o copo (cupReady: 0 compilando, 1 pronto, 2 já desenhado uma vez)
  let ready = false, gone = false, cupReady = 0
  const cupOpaque = (on) => { for (const mat of cupMats) mat.transparent = !on }
  const compiling = Promise.all([renderer.compileAsync(fotos.scene, fotos.camera), fotos.first]).catch(() => {})
    .then(() => {
      if (gone) return
      ready = true
      if (active) start()
      cupOpaque(true)
      const solid = renderer.compileAsync(scene, camera)
      cupOpaque(false)
      return Promise.all([solid, renderer.compileAsync(scene, camera)])
    })
    .catch(() => {})
    .then(() => { if (!gone) cupReady = 1 })

  function start() { if (ready && !raf) { last = 0; raf = requestAnimationFrame(frame) } }

  return {
    setProgress(v, q = 1) { state.p = clamp(v); state.q = clamp(q) },
    setTarget() {},
    setPointer(x, y) { state.px = x; state.py = y },
    setMethod({ sleeve: hex } = {}) {
      if (!hex) return
      const animate = state.methodSet && !reduced && state.p > 0.4 && state.p < 0.8
      if (animate) {
        state.pending = new THREE.Color(hex)
        // já montando o copo anterior? volta para a fase de desmontar, no ponto equivalente
        if (state.swap >= 0.5) state.swap = state.swap >= 1 ? 0 : Math.max(0.1, 1 - state.swap)
      } else {
        state.pending = null
        state.sleeveT.set(hex)
        if (!state.methodSet || reduced) { state.sleeve.set(hex); drawSleeve(sleeveCanvas, hex); sleeveTex.needsUpdate = true }
      }
      state.methodSet = true
    },
    setActive(on) {
      active = on
      if (on) start()
      else { cancelAnimationFrame(raf); raf = 0 }
    },
    dispose() {
      active = false
      gone = true
      cancelAnimationFrame(raf)
      ro.disconnect()
      // saiu da página com materiais ainda compilando: espera terminar para depois apagar
      compiling.then(() => {
        fotos.dispose()
        scene.traverse((o) => { o.geometry?.dispose(); o.material?.map?.dispose(); o.material?.dispose?.() })
        envTex.dispose()
        pmrem.dispose()
        renderer.dispose()
      })
    },
  }
}
