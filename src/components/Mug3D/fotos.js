// Abertura da página: fotos em camadas, com movimento feito no shader e conduzido pela rolagem (q: 0 → 1).
//   0.00–0.34  xicara      a câmera se aproxima da xícara; o jorro desce e encontra a crema (foto jorro)
//   0.34–0.46  jorro       mergulho no ponto onde o café cai
//   0.42–0.64  superficie  ondas se abrindo; a coroa (foto coroa) sobe e desaba
//   0.62–1.00  redemoinho  a câmera sobe e a superfície vira o redemoinho; gotas soltas no ar
//   out 0 → 1  o redemoinho desce e sai da tela, já na seção do preparo
// As fotos têm fundo transparente. As medidas em px abaixo são das fotos originais (1536 px de largura),
// e "crop" diz de onde o recorte salvo em src/assets/abertura foi tirado.
// O enquadramento inicial (start) é o mesmo de .mug3d-poster em Hero.css: mudou aqui, mude lá.
import * as THREE from 'three'
import xicara from '../../assets/abertura/xicara.webp'
import jorro from '../../assets/abertura/jorro.webp'
import superficie from '../../assets/abertura/superficie.webp'
import coroa from '../../assets/abertura/coroa.webp'
import redemoinho from '../../assets/abertura/redemoinho.webp'
import gotas from '../../assets/abertura/gotas.webp'

const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v))
const seg = (v, a, b) => clamp((v - a) / (b - a))
const smooth = (t) => t * t * (3 - 2 * t)
const lerp = (a, b, k) => a + (b - a) * k
const easeOut = (t) => 1 - Math.pow(1 - t, 3)
const easeOutBack = (t) => { const c = 1.3; return 1 + (c + 1) * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2) }

// xícara: borda do copo na foto de longe e na de perto (é por ela que uma encaixa na outra)
const RIM_A = { x: 1094, y: 193, w: 355 }
const RIM_B = { x: 766, y: 536, w: 1475 }
const A_TO_B = RIM_B.w / RIM_A.w
const HIT = { x: 773, y: 655 } // onde o jorro toca a crema, na foto de perto

const VERT = /* glsl */`
  uniform vec2 uX, uRes; uniform vec3 uY; uniform float uB; varying vec2 v;
  void main() {
    // três linhas de vértices: topo, linha de base e pé (a parte de cima pode achatar sozinha)
    float r = position.y;
    v = vec2(position.x, r < .5 ? 0. : r < 1.5 ? uB : 1.);
    vec2 p = vec2(uX.x + position.x * uX.y, r < .5 ? uY.x : r < 1.5 ? uY.y : uY.z);
    gl_Position = vec4(p.x / uRes.x * 2. - 1., 1. - p.y / uRes.y * 2., 0., 1.);
  }`

const HEAD = /* glsl */`
  precision highp float;
  uniform sampler2D map; uniform float uA, uT, uZoom; uniform vec2 uSize, uCrop, uC; varying vec2 v;
  vec2 toUv(vec2 p) { return (p - uCrop) / uSize; }
  // desfoque de aproximação, só durante o mergulho
  vec4 pick(vec2 uv) {
    vec4 s = texture2D(map, uv);
    if (uZoom > .002) {
      vec2 c = toUv(uC);
      for (int i = 1; i < 9; i++) s += texture2D(map, c + (uv - c) * (1. - uZoom * float(i) / 8.));
      s /= 9.;
    }
    return s;
  }
  // plano do líquido: px da foto <-> coordenadas no chão, com h = altura do horizonte e d = distância
  vec2 toGround(vec2 p, float h, float d) { float z = d * ((uC.y - h) / max(p.y - h, 1.) - 1.); return vec2((p.x - uC.x) * (1. + z / d), z); }
  vec2 toPhoto(vec2 g, float h, float d) { float k = 1. + g.y / d; return vec2(uC.x + g.x / k, h + (uC.y - h) / k); }
  vec2 spin(vec2 g, float a) { float c = cos(a), s = sin(a); return vec2(g.x * c - g.y * s, g.x * s + g.y * c); }
`

const FRAG = {
  // xícara sobre os livros: a crema gira bem devagar; uMask apaga o copo quando a foto de perto assume
  xicara: /* glsl */`
    uniform float uMask;
    vec4 at(vec2 p, vec2 e, float a) { vec2 g = spin((p - e) * vec2(1., 5.), a); return texture2D(map, toUv(e + g * vec2(1., .2))); }
    void main() {
      vec2 p = v * uSize + uCrop, e = vec2(1093., 208.);
      // na emenda com a foto de perto, o copo mostra só café: a faixa de crema daqui fica escondida
      float body = smoothstep(938., 985., p.x) * (1. - smoothstep(1195., 1242., p.x)) * smoothstep(240., 262., p.y);
      vec4 c = texture2D(map, toUv(p + vec2(0., uMask * body * 62. * (1. - smoothstep(300., 440., p.y)))));
      float in1 = 1. - smoothstep(.72, 1., length((p - e) / vec2(136., 25.)));
      if (in1 > 0.) {
        float f = fract(uT * .09), g = fract(uT * .09 + .5);
        vec4 m = mix(at(p, e, (g - .5) * 1.1), at(p, e, (f - .5) * 1.1), 1. - abs(f * 2. - 1.));
        c = mix(c, m, in1);
      }
      float cup = smoothstep(910., 916., p.x) * (1. - smoothstep(1266., 1271., p.x)) * (1. - smoothstep(284., 294., p.y));
      gl_FragColor = c * uA * (1. - uMask * cup);
    }`,
  // de perto: a crema se afasta do ponto onde o café cai, em ondas
  jorro: /* glsl */`
    void main() {
      vec2 p = v * uSize + uCrop, d = (p - uC) * vec2(1., 3.1); float r = length(d) + 1.;
      float m = 1. - smoothstep(.8, 1., length((p - vec2(766., 566.)) / vec2(630., 172.)));
      m *= 1. - (1. - smoothstep(34., 60., abs(p.x - 771.))) * (1. - smoothstep(620., 668., p.y));
      vec2 u = d / r * vec2(1., 1. / 3.1);
      float f = fract(uT * .55), g = fract(uT * .55 + .5), amp = 34. * exp(-r / 420.);
      vec2 ring = u * sin(r * .052 - uT * 7.) * 4.5 * exp(-r / 330.);
      vec4 a = pick(toUv(p - (u * (f - .5) * amp + ring) * m)), b = pick(toUv(p - (u * (g - .5) * amp + ring) * m));
      gl_FragColor = mix(b, a, 1. - abs(f * 2. - 1.)) * uA * (1. - smoothstep(950., 1016., p.y));
    }`,
  // fio de café: um trecho do jorro da foto, espelhado sem fim e correndo para baixo; uTip é a ponta
  fio: /* glsl */`
    uniform float uTip, uFade, uK, uTop;
    void main() {
      float y = uTop + v.y * uSize.y; // px da foto de perto; negativo acima dela
      float left = (uTip - y), w = left > 46. ? 1. : sqrt(max(0., 1. - pow(1. - left / 46., 2.)));
      float x = (v.x - .5) * 150. + sin(y * .017 - uT * 8.) * 1.4;
      float s = mod(y - uT * 760., 560.); s = s > 280. ? 560. - s : s;
      vec4 c = texture2D(map, vec2((771. + x / max(w, .05)) / 1536., (4. + s) / 1024.));
      gl_FragColor = c * uA * step(0., left) * step(abs(x), 60.) * (1. - uFade * smoothstep(470., 570., y));
    }`,
  // superfície: ondas correndo do centro para fora
  superficie: /* glsl */`
    void main() {
      vec2 p = v * uSize + uCrop, g = toGround(p, -136., 2633.); float r = length(g) + 1.; vec2 u = g / r;
      float edge = smoothstep(318., 372., p.y), f = fract(uT * .4), h = fract(uT * .4 + .5);
      float ring = sin(r * .034 - uT * 5.) * 7. * exp(-r / 900.);
      vec2 a = toPhoto(g - u * ((f - .5) * 66. + ring) * edge, -136., 2633.), b = toPhoto(g - u * ((h - .5) * 66. + ring) * edge, -136., 2633.);
      vec4 c = mix(pick(toUv(b)), pick(toUv(a)), 1. - abs(f * 2. - 1.));
      c.rgb = c.rgb / max(c.a, .001) * texture2D(map, v).a; c.a = texture2D(map, v).a; // a borda de cima fica parada
      gl_FragColor = c * uA;
    }`,
  coroa: /* glsl */`
    void main() {
      vec2 p = v; p.x += sin(v.y * 9. + uT * 2.4) * .0022 * (1. - v.y);
      gl_FragColor = texture2D(map, p) * uA;
    }`,
  // redemoinho: o líquido gira mais rápido perto do olho e escorre para dentro
  redemoinho: /* glsl */`
    uniform float uTurn;
    vec4 at(vec2 g, float r, float k, float edge) {
      float w = 1.05 / (1. + r / 330.) * smoothstep(10., 130., r);
      return texture2D(map, toUv(toPhoto(spin(g, -w * k * edge) * (1. + .07 * k * edge), -700., 2780.)));
    }
    void main() {
      vec2 p = v * uSize + uCrop, g = toGround(p, -700., 2780.); float r = length(g);
      vec4 s = texture2D(map, v);
      float far = 150. + pow(abs(p.x - 768.) / 768., 2.) * 74., edge = smoothstep(far + 6., far + 110., p.y);
      float f = fract(uTurn), h = fract(uTurn + .5);
      vec4 c = mix(at(g, r, h - .5, edge), at(g, r, f - .5, edge), 1. - abs(f * 2. - 1.));
      gl_FragColor = vec4(c.rgb / max(c.a, .001) * s.a, s.a) * uA;
    }`,
}

const LAYERS = {
  // ordem de desenho, de trás para a frente
  xicara: { src: xicara, size: [876, 764], crop: [660, 100], base: 0.5, extra: { uMask: 0 } },
  jorro: { src: jorro, size: [1536, 1024], crop: [0, 0], c: [HIT.x, HIT.y], base: 0.5 },
  fio: { size: [150, 1], crop: [0, 0], base: 0.5, extra: { uTip: 0, uFade: 0, uK: 1, uTop: 0 } },
  superficie: { src: superficie, size: [1536, 724], crop: [0, 300], c: [800, 580], base: 280 / 724 },
  redemoinho: { src: redemoinho, size: [1536, 900], crop: [0, 124], c: [790, 690], base: 566 / 900, extra: { uTurn: 0 } },
  coroa: { src: coroa, size: [900, 660], crop: [340, 100], base: 0.5 },
}

// textura pronta para a placa: decodificada fora da rolagem e enviada na hora (não estreia no meio dela)
export function loadTexture(renderer, src) {
  const img = new Image()
  img.src = src
  return img.decode()
    // o navegador já entrega os pontos prontos (alfa multiplicado) fora da linha principal
    .then(() => createImageBitmap(img, { premultiplyAlpha: 'premultiply', colorSpaceConversion: 'none' }).catch(() => img))
    .then((source) => {
    const t = new THREE.Texture(source)
    t.colorSpace = THREE.NoColorSpace // as cores da foto vão direto para a tela
    t.flipY = false
    t.premultiplyAlpha = source === img // o bitmap já vem multiplicado
    t.generateMipmaps = true
    t.minFilter = THREE.LinearMipmapLinearFilter
    t.anisotropy = 4
    t.needsUpdate = true
    renderer.initTexture(t)
    source.close?.() // já está na placa
    return t
    })
}

export function createFotos(renderer) {
  const scene = new THREE.Scene()
  const camera = new THREE.Camera() // o shader já entrega a posição na tela
  const res = { value: new THREE.Vector2(1, 1) }
  const time = { value: 0 }
  const blend = { transparent: true, depthTest: false, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor, blendSrcAlpha: THREE.OneFactor, blendDstAlpha: THREE.OneMinusSrcAlphaFactor }

  const quad = new THREE.BufferGeometry()
  quad.setAttribute('position', new THREE.Float32BufferAttribute([0, 0, 0, 1, 0, 0, 0, 1, 0, 1, 1, 0, 0, 2, 0, 1, 2, 0], 3))
  quad.setIndex([0, 2, 1, 1, 2, 3, 2, 4, 3, 3, 4, 5])

  const layer = {}
  Object.entries(LAYERS).forEach(([name, l], i) => {
    const uniforms = {
      map: { value: null }, uA: { value: 1 }, uZoom: { value: 0 }, uT: time, uRes: res,
      uX: { value: new THREE.Vector2() }, uY: { value: new THREE.Vector3() }, uB: { value: l.base },
      uSize: { value: new THREE.Vector2(...l.size) }, uCrop: { value: new THREE.Vector2(...l.crop) }, uC: { value: new THREE.Vector2(...(l.c || [0, 0])) },
    }
    for (const k in l.extra) uniforms[k] = { value: l.extra[k] }
    const mesh = new THREE.Mesh(quad, new THREE.ShaderMaterial({ uniforms, vertexShader: VERT, fragmentShader: HEAD + FRAG[name], side: THREE.DoubleSide, ...blend }))
    mesh.frustumCulled = false
    mesh.renderOrder = i
    scene.add(mesh)
    layer[name] = { mesh, u: uniforms, size: l.size, crop: l.crop, base: l.base }
  })

  // ---------- gotas: seis formatos numa foto só, em 3 × 2 ----------
  const DROPS = 30
  const dropGeo = new THREE.InstancedBufferGeometry()
  dropGeo.setAttribute('position', new THREE.Float32BufferAttribute([-0.5, -0.5, 0, 0.5, -0.5, 0, -0.5, 0.5, 0, 0.5, 0.5, 0], 3))
  dropGeo.setIndex([0, 2, 1, 1, 2, 3])
  const aPos = new THREE.InstancedBufferAttribute(new Float32Array(DROPS * 4), 4) // x, y, tamanho, giro
  const aLook = new THREE.InstancedBufferAttribute(new Float32Array(DROPS * 3), 3) // formato, opacidade, desfoque
  aPos.setUsage(THREE.DynamicDrawUsage); aLook.setUsage(THREE.DynamicDrawUsage)
  dropGeo.setAttribute('aPos', aPos); dropGeo.setAttribute('aLook', aLook)
  const dropMat = new THREE.ShaderMaterial({
    uniforms: { map: { value: null }, uRes: res },
    vertexShader: /* glsl */`
      attribute vec4 aPos; attribute vec3 aLook; uniform vec2 uRes; varying vec2 v; varying vec2 l;
      void main() {
        float c = cos(aPos.w), s = sin(aPos.w); vec2 q = position.xy; q = vec2(q.x * c - q.y * s, q.x * s + q.y * c) * aPos.z + aPos.xy;
        v = (vec2(mod(aLook.x, 3.), floor(aLook.x / 3.)) + position.xy + .5) / vec2(3., 2.); l = aLook.yz;
        gl_Position = vec4(q.x / uRes.x * 2. - 1., 1. - q.y / uRes.y * 2., 0., 1.);
      }`,
    fragmentShader: 'precision highp float; uniform sampler2D map; varying vec2 v; varying vec2 l; void main() { gl_FragColor = texture2D(map, v, l.y) * l.x; }',
    side: THREE.DoubleSide, ...blend,
  })
  const drops = new THREE.Mesh(dropGeo, dropMat)
  drops.frustumCulled = false
  drops.renderOrder = 10
  scene.add(drops)
  const rnd = (i, k) => { const s = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return s - Math.floor(s) }
  const dropData = Array.from({ length: DROPS }, (_, i) => ({
    burst: i < 15, // as primeiras saltam da coroa; as outras flutuam sobre o redemoinho
    cell: i === 18 || i === 25 ? 0 : [0, 0, 4, 1, 0, 3, 2, 0, 5, 1][i % 10],
    near: i === 18 || i === 25, // duas perto da câmera, fora de foco
    a: rnd(i, 1), b: rnd(i, 2), c: rnd(i, 3), d: rnd(i, 4), e: rnd(i, 5),
  }))

  // ---------- posição das camadas ----------
  // foto com escala uniforme: o ponto (fx, fy) da foto fica em (x, y) da tela, com k px de tela por px da foto
  const place = (l, fx, fy, x, y, k) => {
    const top = y + (l.crop[1] - fy) * k
    l.u.uX.value.set(x + (l.crop[0] - fx) * k, l.size[0] * k)
    l.u.uY.value.set(top, top + l.size[1] * l.base * k, top + l.size[1] * k)
  }
  // líquido: a parte de trás (up) e a da frente (down) têm alturas próprias, para a câmera subir e descer
  const placeLiquid = (l, x, y, kx, up, down) => {
    l.u.uX.value.set(x - l.u.uC.value.x * kx, l.size[0] * kx)
    l.u.uY.value.set(y - l.size[1] * l.base * up, y, y + l.size[1] * (1 - l.base) * down)
  }
  const show = (l, a) => { l.mesh.visible = a > 0.002 && !!l.u.map.value; l.u.uA.value = a }

  function update({ q, out, t, w, h, px, py }) {
    const L = layer
    res.value.set(w, h)
    time.value = t
    const wide = w >= h

    // ---------- 1. a xícara e a aproximação ----------
    const k0 = wide ? Math.min(0.474 * w / 782, 0.76 * h / 683) : Math.min(0.914 * w / 782, 0.42 * h / 683)
    const cx = w * (wide ? 0.26 : 0.49), cy = h * (wide ? 0.593 : h <= 720 ? 0.765 : 0.7)
    const z = smooth(seg(q, 0.02, 0.36))
    const k1 = (wide ? Math.max(1.3 * w, 1.75 * h) : Math.max(2.1 * w, 1.05 * h)) / RIM_A.w
    const kA = k0 * Math.pow(k1 / k0, z)
    // mergulho: continua do ponto em que a aproximação parou, agora mirando onde o café cai
    const dive = seg(q, 0.33, 0.47)
    const kB = (kA / A_TO_B) * Math.pow(wide ? 2.5 : 2.9, dive * dive)
    const yb = h * (wide ? 0.74 : 0.65) // linha onde a coroa nasce
    let rx = lerp(cx + (RIM_A.x - 1091) * k0, w / 2, z) - px * 7
    let ry = lerp(cy + (RIM_A.y - 484) * k0, h * (wide ? 0.44 : 0.46), z) - py * 5
    const hx = rx + (HIT.x - RIM_B.x) * (kA / A_TO_B), hy = ry + (HIT.y - RIM_B.y) * (kA / A_TO_B)
    const hitX = lerp(hx, w / 2, smooth(dive)), hitY = lerp(hy, yb, smooth(dive))
    const near = smooth(seg(q, 0.17, 0.225)) // a foto de perto assume quando o jorro toca a crema
    const toPool = smooth(seg(q, 0.4, 0.46))
    place(L.xicara, RIM_A.x, RIM_A.y, hitX - (HIT.x - RIM_B.x) * kB, hitY - (HIT.y - RIM_B.y) * kB, kB * A_TO_B)
    L.xicara.u.uMask.value = L.jorro.u.map.value ? seg(q, 0.225, 0.25) : 0 // só depois que a de perto está inteira
    show(L.xicara, q < 0.47 ? 1 : 0)
    place(L.jorro, HIT.x, HIT.y, hitX, hitY, kB)
    L.jorro.u.uZoom.value = 0.2 * smooth(seg(dive, 0.25, 0.9))
    show(L.jorro, near * (1 - seg(q, 0.45, 0.47)))

    // o fio desce do alto da tela até a crema
    const fall = seg(q, 0.09, 0.185)
    const topB = hitY - HIT.y * kB // y na tela do topo da foto de perto
    const tip = lerp(-60, hitY + 4 * kB, fall * fall)
    const f = L.fio.u
    f.map.value = L.jorro.u.map.value
    f.uX.value.set(hitX - 75 * kB - 2 * kB, 150 * kB)
    f.uY.value.set(0, Math.max(1, tip) / 2, Math.max(1, tip))
    f.uTop.value = -topB / kB
    f.uSize.value.y = Math.max(1, tip) / kB
    f.uTip.value = (tip - topB) / kB
    f.uFade.value = near
    show(L.fio, fall > 0 ? 1 - toPool : 0)

    // ---------- 2. a superfície e a coroa ----------
    const rise = smooth(seg(q, 0.6, 0.73)) // câmera sobe: da superfície rasa para o redemoinho visto de cima
    const eyeY = lerp(yb, h * (wide ? 0.64 : 0.6), rise)
    const settle = smooth(seg(q, 0.445, 0.53)) // a linha do fundo só aparece depois da troca de fotos
    const kC = Math.max(1.08 * w / 1536, (wide ? 0.9 : 0.72) * h / 1024) * lerp(1.35, 1, settle) * (1 + 0.05 * seg(q, 0.5, 0.7))
    const farPool = wide ? h * 0.2 : h * 0.17
    const far = lerp(lerp(yb * 1.25, farPool, settle), eyeY - h * (wide ? 0.15 : 0.2), rise) // distância da linha de trás até o centro
    placeLiquid(L.superficie, w / 2 - px * 10, eyeY - py * 4, kC, far / 265, Math.max(kC, (h - eyeY + 12) * 1.03 / 444))
    L.superficie.u.uZoom.value = 0.16 * (1 - seg(q, 0.41, 0.48))
    const swirl = smooth(seg(q, 0.62, 0.72))
    show(L.superficie, swirl >= 1 ? 0 : toPool)

    const up = seg(q, 0.455, 0.545), down = seg(q, 0.585, 0.655)
    const g = easeOutBack(up) * (1 + 0.05 * seg(q, 0.54, 0.6)) * (1 - down * down)
    const kX = wide ? Math.min(0.4 * w / 530, 0.6 * h / 565) : Math.min(0.78 * w / 530, 0.42 * h / 565)
    const wideK = kX * lerp(0.55, 1, easeOut(up)) * (1 + 0.16 * down)
    L.coroa.u.uX.value.set(w / 2 - px * 14 - 428 * wideK, 900 * wideK)
    L.coroa.u.uY.value.set(eyeY + 14 * kX - 590 * kX * g, eyeY + 14 * kX - 260 * kX * g, eyeY + 14 * kX + 70 * kX * Math.min(1, g * 1.6))
    show(L.coroa, g > 0.02 ? Math.min(1, g * 5) * (1 - seg(down, 0.7, 1)) : 0)

    // ---------- 3. o redemoinho ----------
    const kD = Math.max(1.05 * w / 1536, (wide ? 0.95 : 0.86) * h / 1024) * (1 + 0.08 * seg(q, 0.62, 1))
    const sink = out * out * (3 - 2 * out) * (h * 0.95)
    placeLiquid(L.redemoinho, w / 2 - px * 16, eyeY - py * 6 + sink, kD, far / 540, Math.max(kD, (h - eyeY + 14) * 1.04 / 334))
    L.redemoinho.u.uTurn.value = t * 0.16 + q * 7 + out * 2
    show(L.redemoinho, swirl)

    // ---------- 4. gotas ----------
    const S = Math.min(w, h)
    const fly = seg(q, 0.49, 0.72), air = seg(q, 0.63, 0.8)
    dropData.forEach((d, i) => {
      let x, y, size, alpha, blur = 0
      if (d.burst) {
        // salto: sobe da borda da coroa e cai de volta na superfície
        const u = clamp((fly - d.e * 0.25) / 0.75), side = (i % 2 ? 1 : -1) * (0.12 + d.a * 0.5)
        x = w / 2 + side * Math.min(w, h * 1.5) * (0.35 + u * 0.75)
        y = eyeY - (0.95 + d.b * 0.75) * h * 1.35 * (u - u * u) * (0.6 + 0.4 * d.c)
        size = S * (0.05 + 0.09 * d.c * d.c)
        alpha = u > 0 && u < 1 ? Math.min(1, u * 9, (1 - u) * 9) : 0
      } else {
        // no ar, em volta do redemoinho: as de perto são maiores, desfocadas e andam mais com o mouse
        const near = d.near ? 1 : d.c * 0.6
        // as desfocadas ficam nas laterais, longe do olho do redemoinho
        const ang = (d.near ? (i === 18 ? 2.9 : 0.1) : d.a * 6.283 + q * 1.6 + t * 0.1 * (0.5 + d.d)) + Math.sin(t * 0.2 + d.a * 6) * 0.12, rad = (d.near ? 0.34 : 0.24 + d.b * 0.34) * (0.3 + 0.7 * easeOut(air))
        x = w / 2 + Math.cos(ang) * rad * w * (1 + near * 0.35) - px * (12 + near * 46)
        y = eyeY - h * 0.1 - Math.sin(ang) * rad * h * 0.5 - (d.d * 0.3 + near * 0.1) * h * easeOut(air) + Math.sin(t * 0.7 + d.e * 6.28) * h * 0.012 - py * (8 + near * 30)
        y -= out * h * (0.5 + d.e)
        size = S * (0.045 + 0.075 * near + (d.near ? 0.09 : 0))
        blur = d.near ? 2.4 : near < 0.15 ? 1 : 0
        alpha = Math.min(1, air * 3 - d.e) * (1 - seg(out, 0.6, 1))
      }
      aPos.setXYZW(i, x, y, size * 1.6, (d.e - 0.5) * 1.6 + Math.sin(t * 0.5 + d.a * 6) * 0.25 + q * (d.b - 0.5) * 5)
      aLook.setXYZ(i, d.cell, clamp(alpha), blur)
    })
    aPos.needsUpdate = aLook.needsUpdate = true
    drops.visible = !!dropMat.uniforms.map.value && q > 0.48
  }

  // primeiro a xícara, que já aparece na entrada; as outras fotos chegam logo depois, uma de cada vez
  let gone = false
  const textures = []
  const load = (name) => loadTexture(renderer, name === 'gotas' ? gotas : LAYERS[name].src).then((t) => {
    if (gone) return t.dispose()
    textures.push(t);
    (name === 'gotas' ? dropMat.uniforms : layer[name].u).map.value = t
  })
  const first = load('xicara')
  const rest = first.then(async () => { for (const n of ['jorro', 'superficie', 'coroa', 'redemoinho', 'gotas']) if (!gone) await load(n) })

  return {
    scene, camera, update, first, rest,
    dispose() {
      gone = true
      quad.dispose(); dropGeo.dispose(); dropMat.dispose()
      for (const k in layer) layer[k].mesh.material.dispose()
      textures.forEach((t) => t.dispose())
    },
  }
}
