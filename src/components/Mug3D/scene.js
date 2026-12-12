// Cena 3D da abertura (three.js). Sem React aqui: o componente Mug3D só chama a API devolvida.
//   setProgress(p)  0 → 1, rolagem da abertura até o fim da seção do preparo: leva a caneca
//                   do centro (na frente do título) para o lado, de pé. No caminho, uma fita de
//                   café desce do alto em espiral, se endireita e vira o fio que enche a caneca.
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

// espuma: anel de bolhinhas na borda e alguns veios claros (o resto é transparente)
function foamTexture(size = 512) {
  const c = document.createElement('canvas')
  c.width = c.height = size
  const g = c.getContext('2d')
  const m = size / 2
  const rim = g.createRadialGradient(m, m, m * 0.62, m, m, m)
  rim.addColorStop(0, 'rgba(255,255,255,0)')
  rim.addColorStop(0.7, 'rgba(255,255,255,0.35)')
  rim.addColorStop(1, 'rgba(255,255,255,0.95)')
  g.fillStyle = rim
  g.fillRect(0, 0, size, size)
  for (let i = 0; i < 900; i++) {
    const a = Math.random() * Math.PI * 2
    const r = m * (0.74 + Math.pow(Math.random(), 0.45) * 0.25)
    const br = 1 + Math.random() * Math.random() * 7
    g.beginPath()
    g.arc(m + Math.cos(a) * r, m + Math.sin(a) * r, br, 0, Math.PI * 2)
    g.strokeStyle = `rgba(255,255,255,${0.25 + Math.random() * 0.5})`
    g.lineWidth = 1
    g.stroke()
    g.fillStyle = `rgba(255,255,255,${Math.random() * 0.25})`
    g.fill()
  }
  g.lineCap = 'round'
  for (let i = 0; i < 14; i++) {
    const a0 = Math.random() * Math.PI * 2, r0 = m * (0.2 + Math.random() * 0.5)
    g.beginPath()
    for (let k = 0; k <= 30; k++) {
      const a = a0 + k * 0.07, r = r0 + k * 0.9
      g[k ? 'lineTo' : 'moveTo'](m + Math.cos(a) * r, m + Math.sin(a) * r)
    }
    g.strokeStyle = `rgba(255,255,255,${0.05 + Math.random() * 0.08})`
    g.lineWidth = 2 + Math.random() * 6
    g.stroke()
  }
  const t = new THREE.CanvasTexture(c)
  t.colorSpace = THREE.SRGBColorSpace
  t.center.set(0.5, 0.5)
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

  // alça: as pontas ficam dentro da espessura da parede (não aparecem por dentro)
  const handle = new THREE.Mesh(new THREE.TorusGeometry(0.52, 0.085, 24, 64, Math.PI), glazeMat)
  handle.rotation.z = -Math.PI / 2
  handle.position.set(0.995, 1.2, 0)
  mug.add(handle)

  // café: sólido de revolução cortado por um plano no nível atual
  const plane = new THREE.Plane(new THREE.Vector3(0, -1, 0), 0)
  const coffeeMat = new THREE.MeshPhysicalMaterial({ color: 0x2e170b, roughness: 0.22, clearcoat: 0.6, envMapIntensity: 0.9, clippingPlanes: [plane], side: THREE.BackSide })
  const liquidProfile = [[0, FLOOR], [0.826, FLOOR], [innerR(0.3), 0.3], [innerR(FULL + 0.05), FULL + 0.05], [0, FULL + 0.05]]
  const liquid = new THREE.Mesh(new THREE.LatheGeometry(liquidProfile.map(([x, y]) => new THREE.Vector2(x, y)), 96), coffeeMat)
  liquid.renderOrder = 1
  mug.add(liquid)

  // superfície: disco com anéis (dá para ondular) + camada de espuma por cima, mesma malha
  const surfGeo = new THREE.RingGeometry(0.0001, 1, 96, 22)
  const surfBase = Float32Array.from(surfGeo.attributes.position.array)
  const topMat = new THREE.MeshPhysicalMaterial({ color: 0x2a1408, roughness: 0.08, clearcoat: 1, clearcoatRoughness: 0.05, envMapIntensity: 0.9 })
  const top = new THREE.Mesh(surfGeo, topMat)
  top.rotation.x = -Math.PI / 2
  top.renderOrder = 1
  mug.add(top)
  const foamTex = foamTexture()
  const foamMat = new THREE.MeshStandardMaterial({
    color: 0xc69466, map: foamTex, transparent: true, opacity: 0, roughness: 0.75, depthWrite: false,
    polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2,
  })
  const foam = new THREE.Mesh(surfGeo, foamMat)
  foam.rotation.x = -Math.PI / 2
  foam.renderOrder = 2
  mug.add(foam)

  // sombra suave embaixo da caneca (some quando ela sai do centro)
  const shadowMat = new THREE.MeshBasicMaterial({ map: softDot(256, 'rgba(30,12,4,0.5)'), transparent: true, depthWrite: false })
  const shadow = new THREE.Mesh(new THREE.PlaneGeometry(3.4, 3.4), shadowMat)
  shadow.rotation.x = -Math.PI / 2
  scene.add(shadow)

  // bico da chaleira (desce do alto à esquerda); a ponta fica na origem do grupo
  const spoutCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-3.4, 3.6, 0.4), new THREE.Vector3(-2.3, 1.7, 0.2),
    new THREE.Vector3(-1.1, 0.6, 0.05), new THREE.Vector3(-0.35, 0.16, 0), new THREE.Vector3(0, 0, 0),
  ])
  const spout = new THREE.Mesh(
    new THREE.TubeGeometry(spoutCurve, 80, 0.08, 18, false),
    new THREE.MeshPhysicalMaterial({ color: 0x2b2420, metalness: 0.9, roughness: 0.22, clearcoat: 0.6, envMapIntensity: 1.5 }),
  )
  scene.add(spout)

  // fio de café: cilindro com muitos anéis, reposicionado a cada quadro ao longo de um caminho
  // (espiral na descida, quase reto quando a caneca para). Mais grosso no alto, afina ao cair.
  const SR = 16, SH = 72
  const streamGeo = new THREE.CylinderGeometry(1, 1, 1, SR, SH, true)
  const sPos = streamGeo.attributes.position
  const sCos = new Float32Array(sPos.count), sSin = new Float32Array(sPos.count), sRow = new Float32Array(sPos.count)
  for (let i = 0; i < sPos.count; i++) {
    sSin[i] = sPos.getX(i); sCos[i] = sPos.getZ(i)
    sRow[i] = Math.floor(i / (SR + 1)) / SH
  }
  const streamMat = new THREE.MeshPhysicalMaterial({ color: 0x3a1a08, roughness: 0.04, clearcoat: 1, clearcoatRoughness: 0.03, envMapIntensity: 1.6, side: THREE.DoubleSide })
  const stream = new THREE.Mesh(streamGeo, streamMat)
  stream.frustumCulled = false
  scene.add(stream)

  // respingos onde o fio bate
  const DROPS = 48
  const drops = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 10, 8), streamMat, DROPS)
  drops.frustumCulled = false
  const dropData = Array.from({ length: DROPS }, () => ({ on: false, p: new THREE.Vector3(), v: new THREE.Vector3(), r: 0 }))
  let dropNext = 0, dropAcc = 0
  scene.add(drops)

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
    p: 0, pS: 0, target: 0, fill: 0, pour: 0, spoutIn: 0, headT: 1, tail: 1, foam: 0, swirl: 0, flow: 0,
    color: new THREE.Color(0x2e170b), crema: new THREE.Color(0xc69466),
    colorT: new THREE.Color(0x2e170b), cremaT: new THREE.Color(0xc69466),
    px: 0, py: 0, pxS: 0, pyS: 0,
  }
  const tmpColor = new THREE.Color()
  const tmpV = new THREE.Vector3()
  const entry = new THREE.Vector3(), entryL = new THREE.Vector3(), origin = new THREE.Vector3(), ray = new THREE.Vector3()
  const pathPt = new THREE.Vector3()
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
    camera.position.set(0, lerp(CAM.y, 5.6, kc), lerp(CAM.z, 8.2, kc))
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

    // a caneca sobe um pouco e desce até o lugar dela, como quem pousa na mesa
    rig.position.set(lerp(hero.x, brew.x, k), lerp(hero.y, brew.y, k) + Math.sin(Math.PI * k) * (wide ? 0.45 : 0.25) - (1 - enter) * 5, 0)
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

    // ---------- fio de café: desce com a rolagem, em espiral, e se endireita ----------
    const kk = easeInOut(seg(p, 0.42, 0.62))            // 0 = espiral, 1 = fio reto da chaleira
    const headScroll = seg(p, 0.16, 0.5)                 // até onde a fita já desceu
    const wantMore = state.target - state.fill > 0.004
    const flowing = !reduced && headScroll > 0 && (headScroll < 1 || wantMore)
    if (flowing) {
      if (state.tail >= 1) { state.tail = 0; state.headT = 0 }
      state.headT = Math.min(1, state.headT + dt * (1.4 + 5 * state.headT))
      state.tail = Math.max(0, state.tail - dt * 4)
    } else if (state.tail < 1) {
      state.tail = Math.min(1, state.tail + dt * (1.2 + 5 * state.tail))
    }
    const head = Math.min(headScroll, state.headT)
    const hit = flowing && head > 0.999 && state.tail < 0.02
    state.flow = damp(state.flow, hit ? 1 : 0, hit ? 8 : 5, dt)

    // ---------- café na caneca: só sobe quando o fio chega ----------
    const before = state.fill
    if (reduced || state.target < state.fill) state.fill = reduced ? state.target : damp(state.fill, state.target, 3, dt)
    else if (hit) state.fill = Math.min(state.target, state.fill + dt * (0.12 + (state.target - state.fill) * 1.6))
    const rising = Math.max(0, (state.fill - before) / dt)
    state.pour = damp(state.pour, hit ? 1 : 0, hit ? 8 : 3, dt)
    state.spoutIn = damp(state.spoutIn, kk > 0.6 && (flowing || state.tail < 1) ? 1 : 0, 3, dt)

    const ck = reduced ? 1 : 1 - Math.exp(-4 * dt)
    state.color.lerp(state.colorT, ck)
    state.crema.lerp(state.cremaT, ck)

    const fill = state.fill
    const level = FLOOR + (FULL - FLOOR) * fill
    mug.localToWorld(tmpV.set(0, level, 0))
    const levelW = tmpV.y
    plane.constant = levelW

    const visible = fill > 0.004
    liquid.visible = top.visible = foam.visible = visible
    const r = innerR(level)
    top.position.y = level
    top.scale.set(r, r, 1)
    foam.position.y = level
    foam.scale.set(r, r, 1)

    // onde o fio entra: um pouco fora do centro, no lado da chaleira
    entryL.set(-0.22 * r, level, 0.08 * r)
    entry.copy(entryL)
    mug.localToWorld(entry)

    // ondas: anéis saindo do ponto de entrada + um afundado sob o fio
    if (visible) {
      const pa = surfGeo.attributes.position
      const ix = entryL.x / r, iy = -entryL.z / r
      const amp = 0.05 * state.pour, idle = reduced ? 0 : 0.006
      for (let i = 0; i < pa.count; i++) {
        const x = surfBase[i * 3], y = surfBase[i * 3 + 1]
        const d = Math.hypot(x - ix, y - iy)
        const edge = 1 - Math.pow(Math.min(1, Math.hypot(x, y)), 10)
        const z = (amp * Math.sin(16 * d - t * 20) * Math.exp(-2.6 * d)
          - 0.09 * state.pour * Math.exp(-(d * d) / 0.006)
          + idle * Math.sin(x * 5 + t * 1.3) * Math.cos(y * 4 - t)) * edge
        pa.setZ(i, z)
      }
      pa.needsUpdate = true
      surfGeo.computeVertexNormals()
    }

    coffeeMat.color.copy(state.color).multiplyScalar(0.7)
    topMat.color.copy(state.color).multiplyScalar(0.62)
    state.foam = damp(state.foam, clamp(fill * 2.2) * (0.55 + 0.45 * state.pour), 1.5, dt)
    foamMat.color.copy(state.crema)
    foamMat.opacity = state.foam * 0.85
    state.swirl += dt * (0.08 + 0.9 * state.pour)
    foamTex.rotation = state.swirl
    // fio é fino: puxa para o âmbar
    streamMat.color.copy(state.color).lerp(tmpColor.set(0x8a4416), 0.28)

    // bico: desce do alto até ficar acima da caneca
    tmpV.copy(entry).project(camera)
    ray.set(tmpV.x, 1, 0.5).unproject(camera).sub(camera.position).normalize()
    const viewTop = camera.position.y + ray.y * (-camera.position.z / ray.z)
    const sk = state.spoutIn
    const tipX = entry.x - 0.22 * s
    const tipY = Math.min(levelW + 2.6 * s + 1.0, viewTop - (wide ? 0.95 : 0.7)) + (1 - sk) * 3
    spout.position.set(tipX - (1 - sk) * 1.2, tipY, 0)
    spout.scale.setScalar(0.75 + 0.35 * s)
    spout.visible = sk > 0.01

    // caminho do fio: de cima (fora da tela, ou a ponta do bico) até a entrada
    origin.set(lerp(entry.x, tipX, kk), lerp(viewTop + 0.6, tipY, kk), 0)
    const drop = Math.max(0.01, origin.y - levelW)
    const turns = 2.2, R0 = (wide ? 1.1 : 0.7) * s
    const spin = t * 2.2 + p * 9
    const thick = lerp(0.085, 0.068, kk) * s * (0.85 + 0.3 * Math.min(1, rising * 3 + state.flow * 0.5))
    const path = (u) => {
      const a = u * turns * Math.PI * 2 - spin
      const R = R0 * (1 - u) * (1 - kk)
      const xs = lerp(origin.x, entry.x, kk < 1 ? u : Math.sqrt(u))
      return pathPt.set(xs + Math.cos(a) * R, origin.y - drop * u, Math.sin(a) * R * 0.8 + entry.z * u)
    }
    const tail = state.tail
    stream.visible = head > tail + 0.002 && !reduced
    if (stream.visible) {
      const span = head - tail
      for (let i = 0; i < sPos.count; i++) {
        const u = tail + span * sRow[i]
        const c = path(u)
        const ends = Math.min(1, (u - tail) / 0.025 + (tail === 0 ? 1 : 0), (head - u) / 0.02 + (head >= 1 ? 1 : 0))
        const pulse = 1 + lerp(0.14, 0.035, kk) * Math.sin(u * 22 - t * 24) + lerp(0.035, 0.015, kk) * Math.sin(u * 61 - t * 43)
        const rad = thick * pulse * Math.pow(Math.max(0, ends), 0.5) / Math.pow(1 + 1.6 * u * kk, 0.3)
        const wob = 0.008 * s * Math.sin(u * 13 - t * 21) * u
        sPos.setXYZ(i, c.x + sSin[i] * rad + wob, c.y, c.z + sCos[i] * rad)
      }
      sPos.needsUpdate = true
      streamGeo.computeVertexNormals()
    }

    // respingos
    if (hit && !reduced) {
      dropAcc += dt * 70 * state.pour
      while (dropAcc > 1) {
        dropAcc -= 1
        const d = dropData[dropNext]
        dropNext = (dropNext + 1) % DROPS
        const a = Math.random() * Math.PI * 2, sp = (0.25 + Math.random() * 0.55) * s
        d.on = true
        d.p.copy(entry)
        d.v.set(Math.cos(a) * sp, (1.1 + Math.random() * 1.5) * s, Math.sin(a) * sp)
        d.r = (0.012 + Math.random() * 0.022) * s
      }
    }
    for (let i = 0; i < DROPS; i++) {
      const d = dropData[i]
      if (d.on) {
        d.v.y -= 9 * s * dt
        d.p.addScaledVector(d.v, dt)
        if (d.p.y < levelW && d.v.y < 0) d.on = false
      }
      const rr = d.on ? d.r : 0.00001
      m4.compose(d.p, q.identity(), scl.set(rr, rr * 1.35, rr))
      drops.setMatrixAt(i, m4)
    }
    drops.instanceMatrix.needsUpdate = true

    // vapor quando cheio e parado
    const hot = clamp((fill - 0.85) * 6) * (1 - state.pour) * k * (state.tail >= 1 ? 1 : 0)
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
