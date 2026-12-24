// Xícara do preparo: uma foto por método (src/assets/preparo), todas com a mesma xícara de vidro e o café
// na cor de cada um. A foto entra no lugar da xícara feita de grãos, de baixo para cima (reveal: 0 → 1).
// As fotos têm 900 × 790 px, fundo transparente, borda com 272 px de meia largura e o eixo em x = 310.
import * as THREE from 'three'
import { loadTexture } from './fotos.js'
import prensa from '../../assets/preparo/prensa.webp'
import v60 from '../../assets/preparo/v60.webp'
import coador from '../../assets/preparo/coador.webp'

const SIZE = [900, 790], AXIS = 310, FOOT = 643, RIM = 272 // px da foto: tamanho, eixo, centro da base e raio da borda

// rim e liquid: elipses da borda do vidro e da superfície do café (centro y e meia altura, em px da foto)
// height: altura da xícara em relação à da prensa; glow: luz que atravessa o café e dança na mesa
const CUPS = {
  prensa: { src: prensa, rim: [102, 77], liquid: [170, 75], height: 1, glow: 0 },
  v60: { src: v60, rim: [128, 76], liquid: [212, 72], height: 0.952, glow: 1 },
  coador: { src: coador, rim: [165, 88], liquid: [237, 83], height: 0.885, glow: 0.25 },
}

const VERT = /* glsl */`
  uniform vec4 uRect; uniform vec2 uRes; uniform float uZ; varying vec2 v;
  void main() { v = position.xy; vec2 p = uRect.xy + v * uRect.zw; gl_Position = vec4(p.x / uRes.x * 2. - 1., 1. - p.y / uRes.y * 2., uZ, 1.); }`

const FRAG = /* glsl */`
  precision highp float;
  uniform sampler2D map; uniform vec2 uRim, uLiquid; uniform float uReveal, uSlosh, uGlow, uT; varying vec2 v;
  void main() {
    vec2 size = vec2(${SIZE[0]}., ${SIZE[1]}.), p = v * size;
    // o café balança dentro do vidro: só a linha do líquido se mexe, a borda da xícara fica parada
    vec2 l = (p - vec2(${AXIS}., uLiquid.x)) / vec2(262., uLiquid.y), r = (p - vec2(${AXIS}., uRim.x)) / vec2(${RIM}., uRim.y);
    float inside = (1. - smoothstep(1., 1.7, length(l))) * (1. - smoothstep(.95, 1., abs(l.x))) * smoothstep(.07, .2, abs(length(r) - 1.));
    p.y -= (l.x + .3 * sin(l.x * 5. + uT * 3.)) * uSlosh * inside;
    // luz do café na mesa, à direita da base
    float table = uGlow * smoothstep(505., 590., p.x) * smoothstep(520., 590., p.y);
    p += vec2(sin(p.y * .045 + uT * 1.1) * 7., sin(p.x * .03 - uT * .9) * 3.5) * table;
    vec4 c = texture2D(map, p / size) * (1. + .1 * sin(uT * .8) * table);
    // altura na xícara: 0 na base, 1 na borda
    float h = (${FOOT}. - p.y) / (${FOOT}. - uRim.x);
    gl_FragColor = c * clamp((uReveal * 1.4 - h) / .22, 0., 1.);
  }`

export function createXicara(renderer) {
  const u = {
    map: { value: null }, uRect: { value: new THREE.Vector4() }, uRes: { value: new THREE.Vector2(1, 1) }, uZ: { value: 0 }, uT: { value: 0 },
    uRim: { value: new THREE.Vector2() }, uLiquid: { value: new THREE.Vector2() }, uReveal: { value: 0 }, uSlosh: { value: 0 }, uGlow: { value: 0 },
  }
  const geometry = new THREE.BufferGeometry()
  geometry.setAttribute('position', new THREE.Float32BufferAttribute([0, 0, 0, 1, 0, 0, 0, 1, 0, 1, 1, 0], 3))
  geometry.setIndex([0, 2, 1, 1, 2, 3])
  const material = new THREE.ShaderMaterial({
    uniforms: u, vertexShader: VERT, fragmentShader: FRAG, side: THREE.DoubleSide, transparent: true, depthWrite: false,
    blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor, blendSrcAlpha: THREE.OneFactor, blendDstAlpha: THREE.OneMinusSrcAlphaFactor,
  })
  const mesh = new THREE.Mesh(geometry, material)
  mesh.frustumCulled = false

  const textures = {}
  const foot = new THREE.Vector3()
  let gone = false, slosh = 0, speed = 0, before = 0

  return {
    mesh,
    heightOf: (id) => CUPS[id].height,
    has: (id) => !!textures[id],
    // uma de cada vez, começando pelo preparo escolhido
    async load(firstId) {
      for (const id of [firstId, ...Object.keys(CUPS).filter((k) => k !== firstId)]) {
        if (gone) return
        const t = await loadTexture(renderer, CUPS[id].src).catch(() => null)
        if (gone) return t?.dispose()
        if (t) textures[id] = t
      }
    },
    // base: centro da base no mundo; unit: px de tela por raio da borda; push: movimento do mouse
    update({ id, reveal, base, camera, unit, w, h, t, dt, push }) {
      const cup = CUPS[id], k = unit / RIM
      // o líquido é uma mola: balança quando a xícara se completa e quando o mouse a empurra
      if (before < 0.6 && reveal >= 0.6) speed += 60
      before = reveal
      speed += (push * 260 - slosh * 46 - speed * 2.1) * dt
      slosh = Math.max(-10, Math.min(10, slosh + speed * dt))
      foot.copy(base).project(camera)
      u.map.value = textures[id] || null
      u.uRes.value.set(w, h)
      u.uZ.value = foot.z
      u.uRect.value.set((foot.x + 1) / 2 * w - AXIS * k, (1 - foot.y) / 2 * h - FOOT * k, SIZE[0] * k, SIZE[1] * k)
      u.uRim.value.set(...cup.rim); u.uLiquid.value.set(...cup.liquid)
      u.uReveal.value = reveal; u.uSlosh.value = slosh; u.uGlow.value = cup.glow; u.uT.value = t
      mesh.visible = reveal > 0.002 && !!u.map.value
    },
    dispose() {
      gone = true
      geometry.dispose(); material.dispose()
      for (const id in textures) textures[id].dispose()
    },
  }
}
