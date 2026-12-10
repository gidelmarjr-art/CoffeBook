// Cena 3D da caneca (three.js). Sem React aqui: o componente Mug3D só chama a API devolvida.
//   setTarget(fill)  0 → 1, quanto da caneca deve estar cheio (o líquido segue com suavização)
//   setMethod(m)     { color, crema } cor do café do preparo escolhido
//   setView(p)       0 → 1, progresso da rolagem: gira a caneca e abaixa a câmera
//   setActive(bool)  liga/desliga o laço de quadros (fora da tela não desenha)
import * as THREE from 'three'
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js'

const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v))
const damp = (a, b, k, dt) => a + (b - a) * (1 - Math.exp(-k * dt))

// perfil do vidro (raio, altura). Fechado: sobe por fora, passa pela borda, desce por dentro.
const GLASS = [
  [0, 0], [0.84, 0], [0.9, 0.035], [0.925, 0.12], [1.0, 2.2],
  [0.985, 2.235], [0.955, 2.2], [0.868, 0.25], [0.83, 0.2], [0, 0.2],
]
const FLOOR = 0.205           // fundo interno
const FULL = 2.08             // nível com a caneca cheia
const innerR = (y) => 0.868 + ((y - 0.25) / 1.95) * 0.087 - 0.006

function softDot(size = 128, inner = 'rgba(255,255,255,1)') {
  const c = document.createElement('canvas')
  c.width = c.height = size
  const g = c.getContext('2d')
  const r = g.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2)
  r.addColorStop(0, inner)
  r.addColorStop(1, 'rgba(255,255,255,0)')
  g.fillStyle = r
  g.fillRect(0, 0, size, size)
  const t = new THREE.CanvasTexture(c)
  t.colorSpace = THREE.SRGBColorSpace
  return t
}

export function createMugScene(canvas, { reduced = false } = {}) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' })
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2))
  renderer.localClippingEnabled = true
  renderer.outputColorSpace = THREE.SRGBColorSpace
  renderer.toneMapping = THREE.ACESFilmicToneMapping
  renderer.toneMappingExposure = 1.05

  const scene = new THREE.Scene()
  const pmrem = new THREE.PMREMGenerator(renderer)
  const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture
  scene.environment = envTex

  const camera = new THREE.PerspectiveCamera(28, 1, 0.1, 100)

  // luzes: chave quente pela esquerda, contraluz fria para recortar o vidro
  const key = new THREE.DirectionalLight(0xffe2c4, 2.2)
  key.position.set(-4, 6, 5)
  const rim = new THREE.DirectionalLight(0xcfe0ff, 1.6)
  rim.position.set(5, 3, -6)
  scene.add(key, rim, new THREE.AmbientLight(0xffffff, 0.25))

  // ---------- caneca (gira em y) ----------
  const mug = new THREE.Group()
  mug.position.y = 0.06
  scene.add(mug)

  const glassMat = new THREE.MeshPhysicalMaterial({
    color: 0xffffff, metalness: 0, roughness: 0.04, clearcoat: 1, clearcoatRoughness: 0.05,
    transparent: true, opacity: 0.14, envMapIntensity: 3, depthWrite: false, ior: 1.5, specularIntensity: 1,
  })
  const glass = new THREE.Mesh(new THREE.LatheGeometry(GLASS.map(([x, y]) => new THREE.Vector2(x, y)), 96), glassMat)
  glass.renderOrder = 3
  mug.add(glass)

  // fundo grosso do vidro, um pouco mais visível
  const base = new THREE.Mesh(
    new THREE.CylinderGeometry(0.83, 0.86, 0.2, 64),
    new THREE.MeshPhysicalMaterial({ color: 0xffffff, roughness: 0.05, transparent: true, opacity: 0.1, envMapIntensity: 2.5, depthWrite: false }),
  )
  base.position.y = 0.1
  base.renderOrder = 2
  mug.add(base)

  const handle = new THREE.Mesh(new THREE.TorusGeometry(0.52, 0.085, 24, 64, Math.PI * 1.08), glassMat)
  handle.rotation.z = -Math.PI * 0.54
  handle.position.set(0.98, 1.2, 0)
  handle.renderOrder = 3
  mug.add(handle)

  // ---------- café ----------
  const plane = new THREE.Plane(new THREE.Vector3(0, -1, 0), 0)
  const coffeeMat = new THREE.MeshPhysicalMaterial({
    color: 0x2e170b, roughness: 0.22, clearcoat: 0.6, envMapIntensity: 0.9, clippingPlanes: [plane],
  })
  const liquidProfile = [[0, FLOOR], [0.826, FLOOR], [innerR(0.3), 0.3], [innerR(FULL + 0.05), FULL + 0.05], [0, FULL + 0.05]]
  const liquid = new THREE.Mesh(new THREE.LatheGeometry(liquidProfile.map(([x, y]) => new THREE.Vector2(x, y)), 96), coffeeMat)
  liquid.renderOrder = 1
  mug.add(liquid)

  const topMat = new THREE.MeshPhysicalMaterial({ color: 0x3a1d0e, roughness: 0.35, clearcoat: 0.8, envMapIntensity: 1 })
  const top = new THREE.Mesh(new THREE.CircleGeometry(1, 96), topMat)
  top.rotation.x = -Math.PI / 2
  top.renderOrder = 1
  mug.add(top)

  // anel de espuma colado ao vidro
  const ringMat = new THREE.MeshStandardMaterial({ color: 0xc69466, roughness: 0.8, transparent: true, opacity: 0 })
  const ring = new THREE.Mesh(new THREE.RingGeometry(0.86, 1, 96), ringMat)
  ring.rotation.x = -Math.PI / 2
  ring.renderOrder = 1
  mug.add(ring)

  // ---------- pires e sombra ----------
  const saucerProfile = [[0, 0], [1.05, 0], [1.5, 0.1], [1.62, 0.16], [1.6, 0.18], [1.48, 0.13], [1.04, 0.06], [0, 0.06]]
  const saucer = new THREE.Mesh(
    new THREE.LatheGeometry(saucerProfile.map(([x, y]) => new THREE.Vector2(x, y)), 96),
    new THREE.MeshPhysicalMaterial({ color: 0x9a8b7e, roughness: 0.5, clearcoat: 0.3, envMapIntensity: 0.45 }),
  )
  scene.add(saucer)

  const shadow = new THREE.Mesh(
    new THREE.PlaneGeometry(4.6, 4.6),
    new THREE.MeshBasicMaterial({ map: softDot(256, 'rgba(20,8,2,0.55)'), transparent: true, depthWrite: false }),
  )
  shadow.rotation.x = -Math.PI / 2
  shadow.position.y = -0.01
  scene.add(shadow)

  // ---------- bico da chaleira e fio de café (não giram com a caneca) ----------
  const TIP = new THREE.Vector3(0.05, 3.7, 0)
  const spoutCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-3.4, 4.9, 0.3), new THREE.Vector3(-1.9, 4.75, 0.15),
    new THREE.Vector3(-0.7, 4.35, 0.05), new THREE.Vector3(-0.08, 3.95, 0), TIP.clone(),
  ])
  const spout = new THREE.Mesh(
    new THREE.TubeGeometry(spoutCurve, 64, 0.075, 16, false),
    new THREE.MeshStandardMaterial({ color: 0x2b2420, metalness: 0.85, roughness: 0.28, envMapIntensity: 1.4 }),
  )
  scene.add(spout)

  const streamMat = new THREE.MeshPhysicalMaterial({ color: 0x2e170b, roughness: 0.12, clearcoat: 1, envMapIntensity: 1.1 })
  const stream = new THREE.Mesh(new THREE.CylinderGeometry(1, 1, 1, 20, 1, true), streamMat)
  scene.add(stream)

  // ---------- vapor ----------
  const steamTex = softDot(128, 'rgba(255,255,255,0.9)')
  const steam = Array.from({ length: 6 }, (_, i) => {
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: steamTex, transparent: true, opacity: 0, depthWrite: false }))
    s.userData.phase = i / 6
    scene.add(s)
    return s
  })

  // ---------- estado ----------
  const state = { target: 0, fill: 0, view: 0, viewS: 0, pour: 0, spoutIn: 0, color: new THREE.Color(0x2e170b), crema: new THREE.Color(0xc69466), colorT: new THREE.Color(0x2e170b), cremaT: new THREE.Color(0xc69466), px: 0, py: 0, pxS: 0, pyS: 0 }
  const tmpColor = new THREE.Color()
  let active = false, raf = 0, last = 0, t = 0

  function resize() {
    const w = canvas.clientWidth, h = canvas.clientHeight
    if (!w || !h) return
    renderer.setSize(w, h, false)
    camera.aspect = w / h
    camera.updateProjectionMatrix()
  }
  const ro = new ResizeObserver(resize)
  ro.observe(canvas)
  resize()

  function frame(now) {
    const dt = Math.min(0.05, last ? (now - last) / 1000 : 0.016)
    last = now
    t += dt

    // o líquido corre atrás do alvo; o fio aparece só enquanto o nível sobe
    const before = state.fill
    state.fill = reduced ? state.target : damp(state.fill, state.target, 2.6, dt)
    const rising = (state.fill - before) / dt
    state.pour = damp(state.pour, clamp(rising * 6), rising > 0.01 ? 10 : 4, dt)
    state.spoutIn = damp(state.spoutIn, state.pour > 0.05 || (state.target > 0.01 && state.target - state.fill > 0.004) ? 1 : 0, 3, dt)
    state.viewS = reduced ? state.view : damp(state.viewS, state.view, 4, dt)
    state.pxS = damp(state.pxS, state.px, 3, dt)
    state.pyS = damp(state.pyS, state.py, 3, dt)

    const ck = reduced ? 1 : 1 - Math.exp(-4 * dt)
    state.color.lerp(state.colorT, ck)
    state.crema.lerp(state.cremaT, ck)
    const fill = state.fill
    const level = FLOOR + (FULL - FLOOR) * fill
    const levelW = mug.position.y + level

    // câmera: começa de cima (vê o fundo vazio) e desce para o lado conforme enche
    const v = state.viewS
    const elev = 0.5 - v * 0.32 + state.pyS * 0.06
    const az = -0.35 + state.pxS * 0.12
    const aspect = camera.aspect
    const dist = 9.6 * (aspect < 0.9 ? 1.25 : aspect > 1.6 ? 1.12 : 1)
    camera.position.set(Math.sin(az) * Math.cos(elev) * dist, 1.6 + Math.sin(elev) * dist, Math.cos(az) * Math.cos(elev) * dist)
    camera.lookAt(0, 1.9 - v * 0.25, 0)

    mug.rotation.y = -0.9 + v * 1.7 + (reduced ? 0 : t * 0.04)

    // líquido
    plane.constant = levelW
    const visible = fill > 0.004
    liquid.visible = top.visible = ring.visible = visible
    const r = innerR(level)
    top.position.y = level
    top.scale.set(r, r, 1)
    ring.position.y = level + 0.002
    ring.scale.set(r, r, 1)
    const wob = state.pour * 0.025
    top.rotation.y = 0
    top.rotation.z = Math.sin(t * 9) * wob
    top.rotation.x = -Math.PI / 2 + Math.cos(t * 7) * wob
    ring.rotation.copy(top.rotation)

    coffeeMat.color.copy(state.color)
    tmpColor.copy(state.color).lerp(state.crema, clamp((fill - 0.5) * 2) * 0.35)
    topMat.color.copy(tmpColor)
    ringMat.color.copy(state.crema)
    ringMat.opacity = clamp((fill - 0.45) * 2.5) * 0.9

    // bico entra pela esquerda e sai quando para de servir
    const k = state.spoutIn
    spout.position.set(-(1 - k) * 2.6, (1 - k) * 1.6, 0)
    spout.visible = k > 0.01
    streamMat.color.copy(state.color).lerp(state.crema, 0.18)

    const p = state.pour
    const tipY = TIP.y + spout.position.y
    if (p > 0.02 && k > 0.6) {
      const len = Math.max(0.01, tipY - levelW)
      const rad = 0.018 + 0.05 * p
      stream.visible = true
      stream.scale.set(rad, len, rad)
      stream.position.set(TIP.x + spout.position.x + Math.sin(t * 13) * 0.006, levelW + len / 2, 0)
    } else stream.visible = false

    // vapor quando cheio e parado
    const hot = clamp((fill - 0.85) * 6) * (1 - p)
    steam.forEach((s, i) => {
      const ph = (t * 0.22 + s.userData.phase) % 1
      s.position.set(Math.sin(t * 0.7 + i * 2.1) * 0.35 * ph + (i % 3 - 1) * 0.25, levelW + 0.25 + ph * 1.9, (i % 2 ? 0.2 : -0.2))
      const sc = 0.5 + ph * 1.1
      s.scale.set(sc, sc * 1.5, 1)
      s.material.opacity = hot * Math.sin(ph * Math.PI) * 0.22
    })

    renderer.render(scene, camera)
    if (active) raf = requestAnimationFrame(frame)
  }

  function start() { if (!raf) { last = 0; raf = requestAnimationFrame(frame) } }

  return {
    setTarget(f) { state.target = clamp(f) },
    setView(p) { state.view = clamp(p) },
    setPointer(x, y) { state.px = x; state.py = y },
    setMethod({ color, crema }) { state.colorT.set(color); state.cremaT.set(crema) },
    setActive(on) {
      active = on
      if (on) start()
      else { cancelAnimationFrame(raf); raf = 0 }
    },
    renderOnce() { requestAnimationFrame(frame) },
    dispose() {
      active = false
      cancelAnimationFrame(raf)
      ro.disconnect()
      scene.traverse((o) => { o.geometry?.dispose(); o.material?.map?.dispose(); o.material?.dispose() })
      envTex.dispose()
      pmrem.dispose()
      renderer.dispose()
    },
  }
}
