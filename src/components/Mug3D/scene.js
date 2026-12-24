// Cena da abertura (three.js): fotos em camadas na entrada (fotos.js), grãos em 3D e a foto da xícara do
// preparo (preparo.js). Sem React aqui: o componente Mug3D só chama a API devolvida.
//   setProgress(p, q)
//     q: 0 → 1, a primeira cena (fotos.js): xícara, café caindo, coroa e redemoinho.
//        Os grãos nascem no centro do redemoinho a partir de q = 0.68.
//     p: 0 → 1, a cena do preparo, que começa quando q termina:
//                     0.00–0.08  grãos soltos flutuando sobre o redemoinho, que desce e sai da tela
//                     0.06–0.50  os grãos voam em espiral e se encaixam, de baixo para cima, no formato da xícara
//                     0.43–0.58  a foto da xícara toma o lugar dos grãos, também de baixo para cima
//                     0.58–0.78  xícara pronta ao lado do texto do preparo
//                     0.78–1.00  a xícara volta a ser grãos, que se soltam e voam para fora da tela
//   setMethod(m)    { id } preparo escolhido; trocar desmonta a xícara em grãos e monta a outra
//   setPointer(x,y) -1 → 1, desloca os grãos soltos (paralaxe) e balança o café
//   setActive(bool) liga/desliga o laço de quadros (fora da tela não desenha)
import * as THREE from 'three'
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js'
import { createFotos } from './fotos.js'
import { createXicara } from './preparo.js'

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

// xícara de grãos, com as proporções da foto: raio da borda = 1, base na altura 0 e borda na altura H
const H = 2.08
const PROFILE = [[0, 0.56], [0.06, 0.61], [0.16, 0.7], [0.3, 0.81], [0.46, 0.9], [0.62, 0.95], [0.8, 0.98], [1, 1]]
const LEVEL = H - 0.27 // altura do café
const HANDLE = [[0.94, 1.77], [1.22, 1.78], [1.42, 1.6], [1.47, 1.3], [1.37, 0.96], [1.15, 0.68], [0.84, 0.55]]
const TILT = 0.19 // inclinação que casa com o ângulo da câmera nas fotos
const BEAN = 0.105 // meio comprimento do grão na xícara
const LOOSE = 0.125 // e solto no ar
function radiusAt(y) {
  const v = clamp(y / H)
  let i = 1
  while (i < PROFILE.length - 1 && PROFILE[i][0] < v) i++
  const [a, ra] = PROFILE[i - 1], [b, rb] = PROFILE[i]
  return lerp(ra, rb, (v - a) / (b - a))
}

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

// pontos na superfície da xícara (parede, café e alça), com normal e orientação do grão
function cupTargets() {
  const out = []
  const up = new THREE.Vector3(0, 1, 0)
  const rows = Math.round(H / (BEAN * 1.38))
  for (let r = 0; r < rows; r++) {
    const y = (r + 0.5) * (H / rows)
    const rad = radiusAt(y) * (1 - 0.055 * (y / H)) - BEAN * 0.8 // a borda fica mais perto da câmera: desconta a perspectiva e a grossura do grão
    const slope = (radiusAt(y + 0.05) - radiusAt(y - 0.05)) / 0.1
    const n = Math.round((Math.PI * 2 * rad) / (BEAN * 1.86))
    for (let i = 0; i < n; i++) {
      const a = ((i + (r % 2) * 0.5) / n) * Math.PI * 2 + rand(-0.04, 0.04)
      out.push({
        p: new THREE.Vector3(Math.cos(a) * rad, y, Math.sin(a) * rad),
        n: new THREE.Vector3(Math.cos(a), -slope, Math.sin(a)).normalize(),
        tilt: rand(-0.3, 0.3) + (r % 2 ? 0.25 : -0.25),
      })
    }
  }
  // superfície do café: anéis até o centro
  for (const [rad, n] of [[0.78, 24], [0.56, 17], [0.34, 10], [0.12, 4]]) {
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2 + rand(-0.05, 0.05)
      out.push({ p: new THREE.Vector3(Math.cos(a) * rad, LEVEL, Math.sin(a) * rad), n: up.clone(), tilt: -a + rand(-0.3, 0.3) })
    }
  }
  // alça: duas fileiras de grãos ao longo da curva, à direita
  const curve = new THREE.CatmullRomCurve3(HANDLE.map(([x, y]) => new THREE.Vector3(x, y, 0)))
  const steps = Math.round(curve.getLength() / (BEAN * 1.25))
  for (let i = 0; i <= steps; i++) {
    const p = curve.getPointAt(i / steps)
    for (const z of [-1, 1]) {
      const side = new THREE.Vector3(p.x - 0.95, p.y - 1.2, 0).normalize().multiplyScalar(i % 2 ? 0.7 : -0.4)
      side.z = z
      out.push({ p: p.clone(), n: side.normalize(), tilt: rand(-0.4, 0.4) + 0.8 })
    }
  }
  for (const t of out) t.h = t.p.y / H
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

  // ---------- a xícara do preparo: a foto e, no mesmo lugar, a forma onde os grãos se encaixam ----------
  const rig = new THREE.Group()
  scene.add(rig)
  const xicara = createXicara(renderer)
  scene.add(xicara.mesh)

  // sombra suave embaixo da xícara de grãos (a foto já traz a dela)
  const shadow = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: softDot(128), color: 0x2a140c, transparent: true, opacity: 0, depthWrite: false }))
  shadow.rotation.x = -Math.PI / 2
  shadow.position.y = -0.02
  shadow.scale.set(2.6, 2.6, 1)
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
    // só uma parte dos grãos da xícara começa na tela; o resto vem de fora conforme a rolagem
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

  const state = { p: 0, pS: 0, q: 0, qS: 0, px: 0, py: 0, pxS: 0, pyS: 0, swap: 1, id: 'prensa', pending: null, seen: 0 }
  const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), qFree = new THREE.Quaternion(), qT = new THREE.Quaternion()
  const pos = new THREE.Vector3(), scl = new THREE.Vector3(), free = new THREE.Vector3(), tgt = new THREE.Vector3()
  const nW = new THREE.Vector3(), center = new THREE.Vector3(), rel = new THREE.Vector3(), toCam = new THREE.Vector3()
  const rigQ = new THREE.Quaternion(), yAxis = new THREE.Vector3(0, 1, 0)
  let active = false, raf = 0, last = 0, t = 0
  let visW = 1, visH = 1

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

    // abriu a página já no preparo, ou pulou para lá: não atravessa a entrada inteira para chegar
    if (first || Math.abs(state.q - state.qS) > 0.75) { state.qS = state.q; state.pS = state.p }
    state.pS = reduced ? state.p : damp(state.pS, state.p, 7, dt)
    state.qS = reduced ? state.q : damp(state.qS, state.q, 7, dt)
    state.pxS = damp(state.pxS, state.px, 3, dt)
    state.pyS = damp(state.pyS, state.py, 3, dt)
    // troca de preparo (swap 0 → 1 em 2,6 s): a xícara vira grãos e se desmonta; o preparo muda
    // enquanto ela está desmontada e os grãos montam a xícara nova, de baixo para cima
    if (state.swap < 1) {
      state.swap = Math.min(1, state.swap + dt / 2.6)
      if (state.swap >= 0.5 && state.pending) { state.id = state.pending; state.pending = null }
    }
    const p = state.pS

    // ---------- fases ----------
    const born = reduced ? 1 : seg(state.qS, 0.68, 0.94) // grãos saindo do redemoinho
    const release = reduced ? 0 : seg(p, 0.8, 1)
    const solid = reduced ? seg(p, 0.11, 0.13) : seg(p, 0.43, 0.58) * (1 - seg(p, 0.78, 0.87))
    const sw = state.swap
    const swapSolid = sw < 0.5 ? 1 - seg(sw, 0, 0.16) : seg(sw, 0.84, 1)
    // foto ainda carregando: a xícara continua de grãos até ela chegar
    state.seen = xicara.has(state.id) ? (reduced ? 1 : Math.min(1, state.seen + dt * 2.5)) : 0
    const solidNow = Math.min(solid * swapSolid, state.seen)

    // ---------- pose da xícara: ao lado do texto do preparo no computador, acima dele no celular ----------
    const w = canvas.clientWidth, h = canvas.clientHeight, unit = h / visH // px de tela por unidade da cena
    const textTop = Math.max(0.52 * h, h - 310) // o mesmo de .brewing-copy no celular (Hero.css)
    const s = wide ? Math.min(1.35, visW * 0.46 / 2.64) : Math.min(visW * 0.84 / 2.64, (textTop - 100) / unit / 2.75)
    const midY = wide ? h * 0.53 : 82 + (textTop - 82) / 2
    const leave = easeIn(release)
    rig.position.set((wide ? visW * (w > 900 ? 0.2 : 0.25) : 0) - 0.3 * s + state.pxS * 0.05, visH * (0.5 - midY / h) - 1.05 * s + leave * visH * 0.7, 0)
    rig.rotation.set(
      TILT - leave * 0.5,
      reduced ? 0 : -(1 - easeOut(seg(p, 0.06, 0.48))) * 2.6 + easeInOut(seg(sw, 0.08, 0.9)) * Math.PI * 2 + leave * 3,
      rig.position.x * 0.019 + leave * 0.6,
    )
    const sc = s * (1 - release * 0.25)
    rig.scale.setScalar(sc)
    rig.updateMatrixWorld()
    rigQ.setFromRotationMatrix(rig.matrixWorld)
    center.setFromMatrixPosition(rig.matrixWorld)
    // a xícara de cada foto tem a sua altura: a de grãos acompanha
    const tall = xicara.heightOf(state.id)
    xicara.update({ id: state.id, reveal: solidNow, base: center, camera, unit: unit * sc, w, h, t: tt, dt, push: reduced ? 0 : state.px - state.pxS })
    // onde está o texto: à esquerda no computador, embaixo no celular. Os grãos desviam dele
    const textX = -visW * 0.03, textY = visH * (0.5 - (textTop - 14) / h), avoid = reduced ? 0 : seg(p, 0.1, 0.26) * (1 - seg(release, 0, 0.3))
    const midX = rig.position.x + 0.3 * s, midCup = rig.position.y + 1.05 * s
    shadow.material.opacity = 0.26 * seg(p, 0.2, 0.45) * (1 - solidNow) * (1 - release) * (1 - 0.6 * Math.sin(Math.PI * sw))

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
      // os que começam fora da tela só aparecem quando a xícara vai se formar
      const pop = reduced ? solid : b.outside ? seg(p, 0, 0.05) : g <= 0 ? 0 : easeOutBack(g)
      if (g < 1 && !reduced && !b.outside) {
        const e = easeOut(g)
        const a = (1 - e) * 2.6
        const x = free.x * Math.cos(a) - free.z * Math.sin(a), z = free.x * Math.sin(a) + free.z * Math.cos(a)
        free.set(x * e, lerp(-visH * 0.12, free.y, e), z * e)
      }
      const freeSize = LOOSE * b.s * freeScale * 1.3
      let size

      if (!b.t) {
        // grãos livres: se afastam enquanto a xícara se forma e voam na saída
        const clear = seg(p, 0.1, 0.5)
        // no preparo, sobram poucos e longe do texto: à direita no computador, no alto no celular
        pos.copy(free)
        if (wide) pos.x = lerp(pos.x, visW * 0.06 + Math.abs(pos.x) * 0.85, clear)
        else pos.y = lerp(pos.y, visH * 0.04 + Math.abs(pos.y) * 0.8, clear)
        // e nunca atrás nem na frente da xícara: contornam por fora
        const near = 1 - pos.z / CAM.z, rx = 1.6 * s * near, ry = 1.5 * s * near
        const dx = (pos.x - midX * near) / rx, dy = (pos.y - midCup * near) / ry, dist = Math.cbrt(Math.abs(dx) ** 3 + Math.abs(dy) ** 3)
        if (dist < 1) { const push = (1 / Math.max(dist, 0.05) - 1) * clear; pos.x += dx * rx * push; pos.y += dy * ry * push }
        pos.z += release * 5 * b.out
        pos.y += release * visH * 0.35 * (b.fy + 0.6)
        size = freeSize * 1.15 * pop * lerp(1, b.keep && wide ? 0.8 : 0, seg(p, 0.1, 0.4))
        q.copy(qFree)
      } else {
        // alvo no mundo: ponto da xícara e normal girando junto com ela
        tgt.copy(b.t.p)
        tgt.y *= tall
        tgt.applyMatrix4(rig.matrixWorld)
        nW.copy(b.t.n).applyQuaternion(rigQ)
        // encaixe escalonado: de baixo para cima
        const a0 = 0.06 + b.d * 0.3
        const a = reduced ? 1 : easeInOut(seg(p, a0, a0 + 0.14))
        // trocar o preparo: o grão salta para fora e volta
        // troca: sai primeiro o topo, volta primeiro a base
        const off = sw >= 1 ? 0 : easeInOut(seg(sw, 0.06 + (1 - b.d) * 0.26, 0.26 + (1 - b.d) * 0.26)) * (1 - easeInOut(seg(sw, 0.5 + b.d * 0.3, 0.66 + b.d * 0.3)))
        // saída: o grão se solta pela normal e vem na direção da câmera
        const r = reduced ? 0 : easeIn(seg(release, b.out * 0.35, 0.65 + b.out * 0.35))

        // caminho: gira em volta do eixo da xícara enquanto chega, com um arco
        rel.copy(tgt).sub(center).applyAxisAngle(yAxis, (1 - a) * b.swirl + off * b.swirl * 0.6)
        pos.copy(center).add(rel).lerp(free, 1 - a)
        pos.y += Math.sin(Math.PI * a) * 0.6 * (1 - b.d)
        // no celular os grãos se espalham menos, para não cobrir o texto embaixo da xícara
        const spread = off * (wide ? 1 : 0.55)
        pos.addScaledVector(nW, spread * (1.4 + b.out * 2.2))
        pos.y += spread * (Math.abs(b.fy) * 0.6 + 0.4)
        pos.addScaledVector(nW, r * (2.5 + b.out * 4)).addScaledVector(toCam, r * b.out * 3.5)

        // volta como num espelho, cada um a partir de um ponto, para não formar uma parede de grãos
        const near = 1 - pos.z / CAM.z // o mesmo limite na tela, para grãos perto ou longe da câmera
        const loose = 1 - a * (1 - off), edge = wide ? textX * near + b.delay * 1.6 * loose : textY * near + b.delay * 0.7 * loose
        if (wide && pos.x < edge) pos.x = lerp(pos.x, edge + (edge - pos.x) * (0.35 + b.out * 0.8), avoid)
        else if (!wide && pos.y < edge) pos.y = lerp(pos.y, edge + (edge - pos.y) * (0.35 + b.out * 0.8), avoid)

        qT.copy(b.t.q).premultiply(rigQ)
        q.copy(qFree).slerp(qT, a * (1 - r * 0.8) * (1 - off * 0.85))
        // a foto sobe pela xícara e cada grão some quando ela passa por ele (e volta a aparecer na saída)
        const sink = clamp((solidNow * 1.4 - 0.1 - b.t.h) / 0.24)
        size = lerp(freeSize, BEAN * sc * b.s, a) * pop * (1 - sink) * (1 + r * 1.3)
      }

      // grão escondido: tira da cena (um grão minúsculo ainda vira um pontinho na tela)
      if (size < 0.004) { size = 0.001; pos.set(0, -500, 0) }
      scl.setScalar(size)
      m4.compose(pos, q, scl)
      beans.setMatrixAt(i, m4)
    }
    beans.instanceMatrix.needsUpdate = true

    // grãos e xícara são desenhados uma vez assim que ficam prontos: não estreiam na placa no meio da rolagem
    if (cupReady === 1) { cupReady = 2; const seen = xicara.mesh.visible; xicara.mesh.visible = true; renderer.render(scene, camera); xicara.mesh.visible = seen; renderer.clear() }
    renderer.clear()
    // as fotos da entrada por trás, os grãos e a xícara por cima
    const out = seg(p, 0, 0.2)
    if (reduced ? p < 0.12 : out < 1) {
      fotos.update({ q: reduced ? 0 : state.qS, out: reduced ? 0 : out, t: tt, w, h, px: state.pxS, py: state.pyS })
      renderer.render(fotos.scene, fotos.camera)
      renderer.clearDepth()
    }
    if (born > 0 && cupReady) renderer.render(scene, camera)
    if (first) { first = false; canvas.dataset.ready = '' }
    if (active) raf = requestAnimationFrame(frame)
  }

  // compila os materiais em segundo plano, para a rolagem não travar: primeiro a xícara, que já aparece,
  // e depois os grãos e a xícara do preparo (cupReady: 0 compilando, 1 pronto, 2 já desenhado uma vez)
  let ready = false, gone = false, cupReady = 0
  const compiling = Promise.all([renderer.compileAsync(fotos.scene, fotos.camera), fotos.first]).catch(() => {})
    .then(() => {
      if (gone) return
      ready = true
      if (active) start()
      fotos.rest.catch(() => {}).then(() => { if (!gone) xicara.load(state.pending || state.id) })
      return renderer.compileAsync(scene, camera)
    })
    .catch(() => {})
    .then(() => { if (!gone) cupReady = 1 })

  function start() { if (ready && !raf) { last = 0; raf = requestAnimationFrame(frame) } }

  return {
    setProgress(v, q = 1) { state.p = clamp(v); state.q = clamp(q) },
    setTarget() {},
    setPointer(x, y) { state.px = x; state.py = y },
    setMethod({ id } = {}) {
      if (!id || id === (state.pending || state.id)) return
      if (!reduced && state.p > 0.4 && state.p < 0.8) {
        state.pending = id
        // já montando a xícara anterior? volta para a fase de desmontar, no ponto equivalente
        if (state.swap >= 0.5) state.swap = state.swap >= 1 ? 0 : Math.max(0.16, 1 - state.swap)
      } else {
        state.pending = null
        state.id = id
      }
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
        xicara.dispose()
        scene.traverse((o) => { o.geometry?.dispose(); o.material?.map?.dispose(); o.material?.dispose?.() })
        envTex.dispose()
        pmrem.dispose()
        renderer.dispose()
      })
    },
  }
}
