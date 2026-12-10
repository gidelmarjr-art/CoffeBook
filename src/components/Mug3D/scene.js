// Cena 3D da abertura (three.js). Sem React aqui: o componente Mug3D só chama a API devolvida.
//   setProgress(p)  0 → 1, rolagem da abertura até o fim da seção do preparo: leva a caneca
//                   do centro (na frente do título) para o lado, de pé, pronta para servir
//   setTarget(f)    0 → 1, quanto da caneca deve estar cheio (o líquido segue com suavização)
//   setMethod(m)    { color, crema } cor do café do preparo escolhido
//   setPointer(x,y) -1 → 1, inclina levemente a caneca na direção do mouse
//   setActive(bool) liga/desliga o laço de quadros (fora da tela não desenha)
import * as THREE from 'three'
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js'

const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v))
const seg = (v, a, b) => clamp((v - a) / (b - a))
const lerp = (a, b, k) => a + (b - a) * k
const damp = (a, b, k, dt) => a + (b - a) * (1 - Math.exp(-k * dt))
const easeOut = (t) => 1 - Math.pow(1 - t, 3)
const easeInOut = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2)
const easeOutBack = (t) => { const c = 1.6; return 1 + (c + 1) * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2) }

// perfil do vidro (raio, altura). Fechado: sobe por fora, passa pela borda, desce por dentro.
const GLASS = [
  [0, 0], [0.84, 0], [0.9, 0.035], [0.925, 0.12], [1.0, 2.2],
  [0.985, 2.235], [0.955, 2.2], [0.868, 0.25], [0.83, 0.2], [0, 0.2],
]
const FLOOR = 0.205
const FULL = 2.08
const innerR = (y) => 0.868 + ((y - 0.25) / 1.95) * 0.087 - 0.006

const FOV = 30
const CAM = new THREE.Vector3(0, 2.1, 9.4)
const LOOK = new THREE.Vector3(0, 0.05, 0)

function softDot(size, inner) {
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

// grão de café: esfera achatada com o sulco no meio de uma das faces
function beanGeometry() {
  const g = new THREE.SphereGeometry(1, 28, 20)
  const p = g.attributes.position
  const v = new THREE.Vector3()
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i)
    v.x *= 1.0; v.y *= 0.72; v.z *= 0.58
    if (v.z > 0) v.z -= 0.22 * Math.exp(-(v.y * v.y) / 0.012) * (v.z / 0.58)
    p.setXYZ(i, v.x, v.y, v.z)
  }
  g.computeVertexNormals()
  return g
}

export function createMugScene(canvas, { reduced = false } = {}) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' })
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.6))
  renderer.localClippingEnabled = true
  renderer.outputColorSpace = THREE.SRGBColorSpace
  renderer.toneMapping = THREE.ACESFilmicToneMapping
  renderer.toneMappingExposure = 1.05

  const scene = new THREE.Scene()
  const pmrem = new THREE.PMREMGenerator(renderer)
  const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture
  scene.environment = envTex

  const camera = new THREE.PerspectiveCamera(FOV, 1, 0.1, 100)
  camera.position.copy(CAM)
  camera.lookAt(LOOK)

  const key = new THREE.DirectionalLight(0xffe2c4, 2.4)
  key.position.set(-4, 6, 5)
  const rim = new THREE.DirectionalLight(0xcfe0ff, 1.8)
  rim.position.set(5, 3, -6)
  scene.add(key, rim, new THREE.AmbientLight(0xffffff, 0.3))

  // rig = pose (posição, giro, escala); mug = a caneca centrada no rig
  const rig = new THREE.Group()
  scene.add(rig)
  const mug = new THREE.Group()
  mug.position.y = -1.12
  rig.add(mug)

  // cerâmica: esmalte cor de torra por fora, branco por dentro
  const glazeMat = new THREE.MeshPhysicalMaterial({ color: 0x9a4524, roughness: 0.28, clearcoat: 1, clearcoatRoughness: 0.12, envMapIntensity: 1.3, side: THREE.DoubleSide })
  const innerMat = new THREE.MeshPhysicalMaterial({ color: 0xf1e8de, roughness: 0.3, clearcoat: 0.8, envMapIntensity: 1, side: THREE.DoubleSide })
  const toV = (pts) => pts.map(([x, y]) => new THREE.Vector2(x, y))
  const outer = new THREE.Mesh(new THREE.LatheGeometry(toV(GLASS.slice(0, 6)), 96), glazeMat)
  const inner = new THREE.Mesh(new THREE.LatheGeometry(toV(GLASS.slice(5)), 96), innerMat)
  mug.add(outer, inner)

  const handle = new THREE.Mesh(new THREE.TorusGeometry(0.52, 0.11, 24, 64, Math.PI * 1.08), glazeMat)
  handle.rotation.z = -Math.PI * 0.54
  handle.position.set(0.98, 1.2, 0)
  mug.add(handle)

  // café: sólido de revolução cortado por um plano no nível atual
  const plane = new THREE.Plane(new THREE.Vector3(0, -1, 0), 0)
  const coffeeMat = new THREE.MeshPhysicalMaterial({ color: 0x2e170b, roughness: 0.22, clearcoat: 0.6, envMapIntensity: 0.9, clippingPlanes: [plane], side: THREE.BackSide })
  const liquidProfile = [[0, FLOOR], [0.826, FLOOR], [innerR(0.3), 0.3], [innerR(FULL + 0.05), FULL + 0.05], [0, FULL + 0.05]]
  const liquid = new THREE.Mesh(new THREE.LatheGeometry(liquidProfile.map(([x, y]) => new THREE.Vector2(x, y)), 96), coffeeMat)
  liquid.renderOrder = 1
  mug.add(liquid)

  const topMat = new THREE.MeshPhysicalMaterial({ color: 0x3a1d0e, roughness: 0.45, clearcoat: 0.35, clearcoatRoughness: 0.2, envMapIntensity: 0.3 })
  const top = new THREE.Mesh(new THREE.CircleGeometry(1, 96), topMat)
  top.rotation.x = -Math.PI / 2
  top.renderOrder = 1
  mug.add(top)

  const ringMat = new THREE.MeshStandardMaterial({ color: 0xc69466, roughness: 0.8, transparent: true, opacity: 0 })
  const ring = new THREE.Mesh(new THREE.RingGeometry(0.86, 1, 96), ringMat)
  ring.rotation.x = -Math.PI / 2
  ring.renderOrder = 1
  mug.add(ring)

  // sombra suave embaixo da caneca (some quando ela sai do centro)
  const shadowMat = new THREE.MeshBasicMaterial({ map: softDot(256, 'rgba(30,12,4,0.5)'), transparent: true, depthWrite: false })
  const shadow = new THREE.Mesh(new THREE.PlaneGeometry(3.4, 3.4), shadowMat)
  shadow.rotation.x = -Math.PI / 2
  scene.add(shadow)

  // bico da chaleira (vem de cima à esquerda) e fio de café
  const spoutCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-3.6, 1.3, 0.3), new THREE.Vector3(-2.0, 1.1, 0.15),
    new THREE.Vector3(-0.8, 0.7, 0.05), new THREE.Vector3(-0.1, 0.25, 0), new THREE.Vector3(0, 0, 0),
  ])
  const spout = new THREE.Mesh(
    new THREE.TubeGeometry(spoutCurve, 64, 0.075, 16, false),
    new THREE.MeshStandardMaterial({ color: 0x2b2420, metalness: 0.85, roughness: 0.28, envMapIntensity: 1.4 }),
  )
  scene.add(spout)
  const streamMat = new THREE.MeshPhysicalMaterial({ color: 0x2e170b, roughness: 0.12, clearcoat: 1, envMapIntensity: 1.1 })
  const stream = new THREE.Mesh(new THREE.CylinderGeometry(1, 1, 1, 20, 1, true), streamMat)
  scene.add(stream)

  // grãos de café em volta da caneca
  const BEANS = 26
  const beans = new THREE.InstancedMesh(beanGeometry(), new THREE.MeshPhysicalMaterial({ color: 0x3a1c0c, roughness: 0.38, clearcoat: 0.5, envMapIntensity: 1 }), BEANS)
  const beanData = Array.from({ length: BEANS }, (_, i) => {
    const a = (i / BEANS) * Math.PI * 2 + Math.random() * 0.4
    return {
      a,
      r: 1.9 + Math.random() * 1.9,
      h: (Math.random() - 0.45) * 3.4,
      z: (Math.random() - 0.5) * 2.4,
      s: 0.15 + Math.random() * 0.11,
      w: (Math.random() - 0.5) * 0.12,
      axis: new THREE.Vector3(Math.random() - 0.5, Math.random() - 0.5, Math.random() - 0.5).normalize(),
      spin: 0.4 + Math.random() * 1.2,
      phase: Math.random() * 6.28,
      delay: Math.random() * 0.35,
    }
  })
  const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), pos = new THREE.Vector3(), scl = new THREE.Vector3()
  scene.add(beans)

  // vapor
  const steamTex = softDot(128, 'rgba(255,255,255,0.9)')
  const steam = Array.from({ length: 6 }, (_, i) => {
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: steamTex, transparent: true, opacity: 0, depthWrite: false }))
    s.userData.phase = i / 6
    scene.add(s)
    return s
  })

  const state = {
    p: 0, pS: 0, target: 0, fill: 0, pour: 0, spoutIn: 0,
    color: new THREE.Color(0x2e170b), crema: new THREE.Color(0xc69466),
    colorT: new THREE.Color(0x2e170b), cremaT: new THREE.Color(0xc69466),
    px: 0, py: 0, pxS: 0, pyS: 0,
  }
  const tmpColor = new THREE.Color()
  const tmpV = new THREE.Vector3()
  let active = false, raf = 0, last = 0, t = 0, clock = reduced ? 10 : 0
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

  function frame(now) {
    const dt = Math.min(0.05, last ? (now - last) / 1000 : 0.016)
    last = now
    t += dt
    clock += dt
    const wide = camera.aspect > 1

    state.pS = reduced ? state.p : damp(state.pS, state.p, 6, dt)
    state.pxS = damp(state.pxS, state.px, 3, dt)
    state.pyS = damp(state.pyS, state.py, 3, dt)
    const p = state.pS
    const kc = easeInOut(seg(p, 0.04, 0.5))
    camera.position.set(0, lerp(CAM.y, 4.6, kc), lerp(CAM.z, 8.6, kc))
    camera.lookAt(LOOK)
    visH = 2 * camera.position.distanceTo(LOOK) * Math.tan((FOV * Math.PI) / 360)
    visW = visH * camera.aspect

    // ---------- pose: centro (na frente do título) → lado da seção do preparo ----------
    const k = easeInOut(seg(p, 0.04, 0.5))
    const hero = { x: 0, y: wide ? -0.7 : 0.1, rx: 0.12, rz: 0.32, s: wide ? 0.82 : 0.6 }
    const brew = { x: wide ? visW * 0.2 : 0, y: wide ? -0.35 : visH * 0.17, rx: 0, rz: 0, s: wide ? 0.85 : 0.58 }
    const enter = reduced ? 1 : easeOut(seg(clock, 0.15, 1.7))
    const pop = reduced ? 1 : easeOutBack(seg(clock, 0.15, 1.5))
    const idle = reduced ? 0 : t * 0.35 * (1 - k)

    rig.position.set(lerp(hero.x, brew.x, k), lerp(hero.y, brew.y, k) - (1 - enter) * 5, 0)
    rig.rotation.set(
      lerp(hero.rx, brew.rx, k) + state.pyS * 0.08 * (1 - k),
      -0.6 + idle - (1 - enter) * 5 + k * 1.1 + state.pxS * 0.25,
      lerp(hero.rz, brew.rz, k) * (0.4 + 0.6 * enter),
    )
    const s = lerp(hero.s, brew.s, k) * (0.55 + 0.45 * pop)
    rig.scale.setScalar(s)
    rig.updateMatrixWorld(true)

    shadow.position.set(rig.position.x, rig.position.y - 1.12 * s - 0.05, 0)
    shadow.scale.setScalar(s * (0.7 + 0.3 * k))
    shadowMat.opacity = enter * (0.45 + 0.55 * k)

    // ---------- café ----------
    const before = state.fill
    state.fill = reduced ? state.target : damp(state.fill, state.target, 2.6, dt)
    const rising = (state.fill - before) / dt
    state.pour = damp(state.pour, clamp(rising * 6), rising > 0.01 ? 10 : 4, dt)
    const ready = k > 0.97
    state.spoutIn = damp(state.spoutIn, ready && (state.pour > 0.05 || state.target - state.fill > 0.004) ? 1 : 0, 3, dt)

    const ck = reduced ? 1 : 1 - Math.exp(-4 * dt)
    state.color.lerp(state.colorT, ck)
    state.crema.lerp(state.cremaT, ck)

    const fill = state.fill
    const level = FLOOR + (FULL - FLOOR) * fill
    mug.localToWorld(tmpV.set(0, level, 0))
    const levelW = tmpV.y
    plane.constant = levelW

    const visible = fill > 0.004
    liquid.visible = top.visible = ring.visible = visible
    const r = innerR(level)
    top.position.y = level
    top.scale.set(r, r, 1)
    ring.position.y = level + 0.002
    ring.scale.set(r, r, 1)
    const wob = state.pour * 0.025
    top.rotation.z = Math.sin(t * 9) * wob
    top.rotation.x = -Math.PI / 2 + Math.cos(t * 7) * wob
    ring.rotation.copy(top.rotation)

    coffeeMat.color.copy(state.color).multiplyScalar(0.7)
    tmpColor.copy(state.color).lerp(state.crema, clamp((fill - 0.5) * 2) * 0.12)
    topMat.color.copy(tmpColor).multiplyScalar(0.5)
    ringMat.color.copy(state.crema)
    ringMat.opacity = clamp((fill - 0.45) * 2.5) * 0.75
    streamMat.color.copy(state.color).lerp(state.crema, 0.18)

    // bico: acima da caneca, entra pela esquerda
    const sk = state.spoutIn
    mug.localToWorld(tmpV.set(0.05, 2.2, 0))
    const tipX = tmpV.x - (1 - sk) * 3
    const tipY = tmpV.y + 1.25 + (1 - sk) * 2
    spout.position.set(tipX, tipY, 0)
    spout.visible = sk > 0.01
    if (state.pour > 0.02 && sk > 0.6) {
      const len = Math.max(0.01, tipY - levelW)
      const rad = (0.018 + 0.05 * state.pour) * s
      stream.visible = true
      stream.scale.set(rad, len, rad)
      stream.position.set(tipX + Math.sin(t * 13) * 0.006, levelW + len / 2, 0)
    } else stream.visible = false

    // vapor quando cheio e parado
    const hot = clamp((fill - 0.85) * 6) * (1 - state.pour) * k
    steam.forEach((sp, i) => {
      const ph = (t * 0.22 + sp.userData.phase) % 1
      sp.position.set(rig.position.x + Math.sin(t * 0.7 + i * 2.1) * 0.35 * ph + (i % 3 - 1) * 0.25 * s, levelW + 0.25 + ph * 1.9 * s, i % 2 ? 0.2 : -0.2)
      const sc = (0.5 + ph * 1.1) * s
      sp.scale.set(sc, sc * 1.5, 1)
      sp.material.opacity = hot * Math.sin(ph * Math.PI) * 0.2
    })

    // grãos: estouram na entrada, giram em volta e somem quando a caneca vai para o lado
    const away = seg(p, 0.1, 0.42)
    for (let i = 0; i < BEANS; i++) {
      const b = beanData[i]
      const burst = reduced ? 1 : easeOutBack(seg(clock, 0.35 + b.delay, 1.6 + b.delay))
      const a = b.a + (reduced ? 0 : t * b.w)
      const rr = b.r * (wide ? 1.0 : 0.55) * burst
      pos.set(
        Math.cos(a) * rr * (wide ? 1.35 : 1),
        b.h * (wide ? 0.62 : 0.55) + Math.sin(t * 0.8 + b.phase) * 0.08 + away * 3.5 * (0.6 + b.r * 0.2),
        b.z + Math.sin(a) * 0.6,
      )
      q.setFromAxisAngle(b.axis, b.phase + (reduced ? 0 : t * b.spin))
      const sc = b.s * (wide ? 0.85 : 0.5) * Math.max(0.0001, burst) * (1 - away)
      scl.set(sc, sc, sc)
      m4.compose(pos, q, scl)
      beans.setMatrixAt(i, m4)
    }
    beans.instanceMatrix.needsUpdate = true
    beans.visible = away < 1

    renderer.render(scene, camera)
    if (active) raf = requestAnimationFrame(frame)
  }

  function start() { if (!raf) { last = 0; raf = requestAnimationFrame(frame) } }

  return {
    setProgress(v) { state.p = clamp(v) },
    setTarget(f) { state.target = clamp(f) },
    setPointer(x, y) { state.px = x; state.py = y },
    setMethod({ color, crema }) { state.colorT.set(color); state.cremaT.set(crema) },
    setActive(on) {
      active = on
      if (on) start()
      else { cancelAnimationFrame(raf); raf = 0 }
    },
    dispose() {
      active = false
      cancelAnimationFrame(raf)
      ro.disconnect()
      scene.traverse((o) => { o.geometry?.dispose(); o.material?.map?.dispose(); o.material?.dispose?.() })
      envTex.dispose()
      pmrem.dispose()
      renderer.dispose()
    },
  }
}
