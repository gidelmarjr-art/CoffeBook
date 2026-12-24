// Primeira cena da abertura: xícara de vidro sobre uma pilha de livros, café caindo, mergulho na crema,
// respingo em coroa e redemoinho. Tudo modelado aqui, sem vídeo nem arquivo de modelo.
//   update({ q, out, ... })
//     q    0 → 1  rolagem da cena
//            0.00–0.18  xícara ao lado do título; o texto sai e o café começa a cair
//            0.16–0.42  a câmera entra na xícara
//            0.38–0.56  o café para e o respingo sobe em coroa
//            0.50–1.00  a crema vira um redemoinho, com gotas no ar
//     out  0 → 1  o redemoinho desce e sai da tela (os grãos seguem para o copo do preparo)
import * as THREE from 'three'

const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v))
const seg = (v, a, b) => clamp((v - a) / (b - a))
const lerp = (a, b, k) => a + (b - a) * k
const smooth = (t) => t * t * (3 - 2 * t)
const easeOut = (t) => 1 - Math.pow(1 - t, 3)
const TAU = Math.PI * 2

// números sempre iguais: a cena fica idêntica a cada visita
function seeded(seed) {
  let s = seed
  return (a = 0, b = 1) => { s = (s * 16807) % 2147483647; return a + ((s - 1) / 2147483646) * (b - a) }
}

/* ---------- desenho da crema ----------
   Um campo de ruído gravado uma vez numa textura em coordenadas (ângulo, log do raio). Nesse espaço uma
   espiral é só uma inclinação, então girar o café custa quase nada por quadro, mesmo no celular. */
function bakeCrema(renderer, size) {
  const rt = new THREE.WebGLRenderTarget(size, size, {
    type: THREE.HalfFloatType, format: THREE.RGBAFormat, wrapS: THREE.RepeatWrapping, wrapT: THREE.RepeatWrapping,
    minFilter: THREE.LinearMipmapLinearFilter, magFilter: THREE.LinearFilter, generateMipmaps: true, depthBuffer: false,
  })
  rt.texture.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy())
  const mat = new THREE.ShaderMaterial({
    depthTest: false, depthWrite: false,
    vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0., 1.); }',
    fragmentShader: /* glsl */`
      varying vec2 vUv;
      vec2 h2(vec2 p){ p = vec2(dot(p, vec2(127.1, 311.7)), dot(p, vec2(269.5, 183.3))); return -1. + 2. * fract(sin(p) * 43758.5453); }
      // ruído de gradiente que se repete a cada "per" células (sem emenda)
      float n(vec2 p, vec2 per){
        vec2 i = floor(p), f = fract(p), u = f*f*f*(f*(f*6.-15.)+10.);
        vec2 a = mod(i, per), b = mod(i + 1., per);
        return mix(mix(dot(h2(a), f), dot(h2(vec2(b.x, a.y)), f - vec2(1,0)), u.x),
                   mix(dot(h2(vec2(a.x, b.y)), f - vec2(0,1)), dot(h2(b), f - vec2(1,1)), u.x), u.y);
      }
      float fb(vec2 uv, vec2 per){ float s = 0., a = 1.; for (int i = 0; i < 4; i++){ s += a * n(uv * per + float(i) * 7.3 * 0., per); per *= 2.; a *= .48; } return s; }
      void main(){
        vec2 uv = vUv;
        vec2 w = vec2(fb(uv + .13, vec2(5., 6.)), fb(uv + vec2(.37, .71), vec2(6., 5.)));
        vec2 w2 = vec2(fb(uv + w * .05 + .5, vec2(11., 9.)), fb(uv + w * .05 + .2, vec2(9., 11.)));
        vec2 q = uv + w * vec2(.05, .12) + w2 * vec2(.012, .03);
        float big = fb(q, vec2(9., 3.));      // línguas largas que saem do centro
        float fine = fb(q + .21, vec2(26., 7.)); // fios finos entre elas
        float micro = fb(uv + w2 * .02, vec2(64., 64.)); // bolhinhas
        gl_FragColor = vec4(big, fine, micro, 1.);
      }`,
  })
  const quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), mat)
  const sc = new THREE.Scene()
  sc.add(quad)
  const prev = renderer.getRenderTarget()
  renderer.setRenderTarget(rt)
  renderer.render(sc, new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1))
  renderer.setRenderTarget(prev)
  quad.geometry.dispose()
  mat.dispose()
  return rt
}

const CROWN_N = 11 // pontas da coroa

// forma da superfície: raio e ângulo → posição (a coroa, o buraco e o redemoinho são relevo da mesma malha)
const SURF_GLSL = /* glsl */`
  uniform float uTime, uDimple, uCrown, uCrownR, uVortex, uWide, uTwist, uSpin;
  attribute vec2 aPolar;
  varying vec2 vPolar;
  varying float vH;
  float crownLobe(float th){
    float c = .5 + .5 * cos(th * ${CROWN_N}.);
    return .58 + .42 * smoothstep(0., 1., c) * (.8 + .2 * sin(th * 3. + 1.));
  }
  vec3 surf(float r0, float th){
    float r = r0 * (1. + uWide * smoothstep(.45, 1., r0));
    float y = 0.;
    // onde o fio de café bate
    y -= uDimple * .05 * exp(-r * r / .006);
    y += uDimple * .007 * sin(r * 46. - uTime * 7.) * exp(-r * 4.5);
    // coroa: parede fina, base larga, inclinada para fora
    float d = r - uCrownR;
    float wall = d < 0. ? exp(-d * d / .0012) : exp(-d * d / .0016) * .74 + exp(-d / .06) * .26;
    float hc = uCrown * wall * crownLobe(th);
    y += hc;
    y -= uCrown * .42 * (1. - smoothstep(uCrownR * .25, uCrownR, r));
    // redemoinho: funil no centro e braços em espiral levemente altos
    float lr = log(max(r, .012));
    y -= uVortex * (.2 / (1. + pow(r / .11, 1.6)));
    y += uVortex * .014 * sin(3. * (th + uTwist * lr * 1.1 + uSpin)) * smoothstep(.04, .3, r) * (1. + uWide * .8 * smoothstep(.6, 1.6, r));
    float rr = r + hc * .34;
    return vec3(cos(th) * rr, y, sin(th) * rr);
  }`

function cremaMaterial(tex, uniforms) {
  const mat = new THREE.MeshPhysicalMaterial({ color: 0xffffff, roughness: 0.42, specularIntensity: 0.5, clearcoat: 0.16, clearcoatRoughness: 0.32, side: THREE.DoubleSide })
  mat.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, uniforms, { uTex: { value: tex } })
    sh.vertexShader = sh.vertexShader
      .replace('#include <common>', '#include <common>\n' + SURF_GLSL)
      .replace('#include <beginnormal_vertex>', /* glsl */`
        vec3 sP = surf(aPolar.x, aPolar.y);
        float sE = .0025;
        vec3 sR = surf(aPolar.x + sE, aPolar.y) - surf(max(aPolar.x - sE, 0.), aPolar.y);
        vec3 sT = surf(max(aPolar.x, .004), aPolar.y + .012) - surf(max(aPolar.x, .004), aPolar.y - .012);
        vec3 objectNormal = normalize(cross(sT, sR));
        #ifdef USE_TANGENT
          vec3 objectTangent = vec3( tangent.xyz );
        #endif`)
      .replace('#include <begin_vertex>', `vec3 transformed = sP;
        vPolar = vec2(aPolar.x * (1. + uWide * smoothstep(.45, 1., aPolar.x)), aPolar.y);
        vH = sP.y;`)
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <common>', /* glsl */`#include <common>
        uniform sampler2D uTex;
        uniform float uTwist, uSpin, uFlow, uVortex, uCrown, uCrownR, uDimple;
        varying vec2 vPolar;
        varying float vH;
        vec2 cUv;
        vec4 cGx, cF;
        vec4 crema(vec2 uv, vec4 g){ return textureGrad(uTex, uv, g.xy, g.zw); }
        float bandsOf(vec4 f){ return .5 + .5 * sin(f.x * 8.5 + f.y * 2.6 + .6); }`)
      .replace('#include <color_fragment>', /* glsl */`
        float cr = max(vPolar.x, .004), lr = log(cr);
        cUv = vec2((vPolar.y + uSpin + uTwist * lr) / 6.2831853, (lr + uFlow) / 6.2831853);
        vec4 g = vec4(dFdx(cUv), dFdy(cUv));
        g.x -= floor(g.x + .5); g.z -= floor(g.z + .5); // sem risco na volta do ângulo
        cGx = g;
        cF = crema(cUv, g);
        float band = bandsOf(cF);
        float vein = smoothstep(.34, .0, abs(cF.y * 1.5 + cF.x * .5)) ;
        vec3 cream = vec3(1., .60, .235), amber = vec3(.78, .255, .036), caramel = vec3(.36, .092, .012), dark = vec3(.085, .018, .004);
        vec3 col = mix(caramel, amber, smoothstep(.06, .42, band));
        col = mix(col, cream, smoothstep(.5, 1., band));
        col = mix(col, dark, smoothstep(.24, .0, band) * .8);
        col = mix(col, amber, vein * .42 * smoothstep(.3, .8, band));
        col *= 1. + cF.z * .22;
        // centro escuro: café puro no fundo do funil e dentro da coroa
        float hole = uVortex * smoothstep(.15, .015, cr) + uCrown * 3.6 * smoothstep(uCrownR * .98, uCrownR * .55, cr) + uDimple * .55 * smoothstep(.12, .02, cr);
        col = mix(col, dark * .55, clamp(hole, 0., 1.) * .92);
        // parede da coroa: caramelo liso, mais claro nas pontas
        float wall = clamp(vH * 9., 0., 1.) * step(.001, uCrown);
        col = mix(col, mix(vec3(.40, .125, .022), vec3(.66, .255, .055), clamp(vH * 5., 0., 1.)), wall * .86);
        diffuseColor.rgb = col;`)
      .replace('#include <normal_fragment_maps>', /* glsl */`
        { // relevo fino do creme: as veias escuras ficam um pouco mais baixas
          float e = .0016;
          float h0 = bandsOf(cF) + cF.z * .25;
          vec4 fu = crema(cUv + vec2(e, 0.), cGx), fv = crema(cUv + vec2(0., e), cGx);
          vec2 dh = vec2(bandsOf(fu) + fu.z * .25 - h0, bandsOf(fv) + fv.z * .25 - h0) / e;
          float k = .0052 * smoothstep(2.4, .5, vViewPosition.z);
          vec3 dpx = dFdx(-vViewPosition), dpy = dFdy(-vViewPosition);
          vec3 r1 = cross(dpy, normal), r2 = cross(normal, dpx);
          float det = dot(dpx, r1);
          float hx = dot(dh, cGx.xy) * k * cr * 6., hy = dot(dh, cGx.zw) * k * cr * 6.;
          vec3 grad = sign(det) * (hx * r1 + hy * r2);
          normal = normalize(abs(det) * normal - grad);
        }`)
  }
  return mat
}

// malha polar: mais anéis onde a coroa sobe
function surfaceGeometry(rings, spokes) {
  const pos = [], polar = [], idx = [], nor = []
  for (let i = 0; i <= rings; i++) {
    const t = i / rings
    const r = t < 0.72 ? (t / 0.72) * 0.42 : lerp(0.42, 1, (t - 0.72) / 0.28)
    for (let j = 0; j <= spokes; j++) {
      const a = (j / spokes) * TAU
      pos.push(Math.cos(a) * r, 0, Math.sin(a) * r); polar.push(r, a); nor.push(0, 1, 0)
    }
  }
  const w = spokes + 1
  for (let i = 0; i < rings; i++) for (let j = 0; j < spokes; j++) {
    const a = i * w + j
    idx.push(a, a + 1, a + w, a + 1, a + w + 1, a + w)
  }
  const g = new THREE.BufferGeometry()
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3))
  g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3))
  g.setAttribute('aPolar', new THREE.Float32BufferAttribute(polar, 2))
  g.setIndex(idx)
  return g
}

/* ---------- xícara ---------- */
const CUP_TOP = 0.27, CUP_BOTTOM = -1.12
// raio de dentro da xícara em cada altura
const innerR = (y) => { const t = clamp((y - CUP_BOTTOM) / (CUP_TOP - CUP_BOTTOM)); return 0.55 + 0.47 * Math.pow(t, 0.62) }

function cupProfile() {
  const pts = []
  const wall = 0.055
  pts.push([0, CUP_BOTTOM - 0.02], [0.46, CUP_BOTTOM - 0.02], [0.53, CUP_BOTTOM], [0.575, CUP_BOTTOM + 0.04])
  for (let i = 1; i <= 22; i++) { const y = lerp(CUP_BOTTOM + 0.04, CUP_TOP, i / 22); pts.push([innerR(y) + wall, y]) }
  pts.push([innerR(CUP_TOP) + wall * 0.85, CUP_TOP + 0.022], [innerR(CUP_TOP) + wall * 0.5, CUP_TOP + 0.03], [innerR(CUP_TOP) + wall * 0.12, CUP_TOP + 0.02])
  for (let i = 22; i >= 1; i--) { const y = lerp(CUP_BOTTOM + 0.17, CUP_TOP, i / 22); pts.push([innerR(y), y]) }
  pts.push([0.5, CUP_BOTTOM + 0.15], [0, CUP_BOTTOM + 0.14])
  return pts.map(([x, y]) => new THREE.Vector2(x, y))
}

function coffeeBody() {
  const pts = [[0, CUP_BOTTOM + 0.15], [0.5, CUP_BOTTOM + 0.16]]
  for (let i = 0; i <= 26; i++) { const y = lerp(CUP_BOTTOM + 0.18, 0.004, i / 26); pts.push([innerR(y) - 0.006, y]) }
  const g = new THREE.LatheGeometry(pts.map(([x, y]) => new THREE.Vector2(x, y)), 96)
  const p = g.attributes.position, col = new Float32Array(p.count * 3)
  const stops = [[-1, 0x120503], [-0.62, 0x1d0905], [-0.36, 0x3a1508], [-0.24, 0x7a3a12], [-0.17, 0xc07a34], [0, 0xdda259]].map(([y, h]) => [y, new THREE.Color(h)])
  const c = new THREE.Color()
  for (let i = 0; i < p.count; i++) {
    const y = p.getY(i) + 0.022 * Math.sin(Math.atan2(p.getZ(i), p.getX(i)) * 3)
    let k = 0
    while (k < stops.length - 2 && y > stops[k + 1][0]) k++
    c.lerpColors(stops[k][1], stops[k + 1][1], seg(y, stops[k][0], stops[k + 1][0]))
    c.toArray(col, i * 3)
  }
  g.setAttribute('color', new THREE.BufferAttribute(col, 3))
  return g
}

/* ---------- livros ---------- */
function roundedRect(w, d, r) {
  const s = new THREE.Shape(), x = -w / 2, y = -d / 2
  s.moveTo(x + r, y); s.lineTo(x + w - r, y); s.quadraticCurveTo(x + w, y, x + w, y + r)
  s.lineTo(x + w, y + d - r); s.quadraticCurveTo(x + w, y + d, x + w - r, y + d)
  s.lineTo(x + r, y + d); s.quadraticCurveTo(x, y + d, x, y + d - r)
  s.lineTo(x, y + r); s.quadraticCurveTo(x, y, x + r, y)
  return s
}

function canvasTex(w, h, draw) {
  const c = document.createElement('canvas')
  c.width = w; c.height = h
  draw(c.getContext('2d'), w, h)
  const t = new THREE.CanvasTexture(c)
  t.colorSpace = THREE.SRGBColorSpace
  t.anisotropy = 8
  return t
}

// folhas: linhas finas de papel
const pagesTexture = (rnd) => canvasTex(512, 128, (g, w, h) => {
  g.fillStyle = '#efe1c8'; g.fillRect(0, 0, w, h)
  for (let y = 0; y < h; y += 1) { g.fillStyle = `rgba(${rnd() < 0.5 ? '120,84,50' : '255,250,238'},${rnd(0.04, 0.3)})`; g.fillRect(0, y, w, rnd(0.5, 1.4)) }
})
// tecido da capa
const clothTexture = (hex, rnd) => canvasTex(512, 512, (g, w, h) => {
  g.fillStyle = hex; g.fillRect(0, 0, w, h)
  for (let i = 0; i < 512; i += 2) {
    g.fillStyle = `rgba(255,255,255,${rnd(0, 0.075)})`; g.fillRect(0, i, w, 1)
    g.fillStyle = `rgba(0,0,0,${rnd(0, 0.1)})`; g.fillRect(i, 0, 1, h)
  }
  for (let i = 0; i < 5000; i++) { g.fillStyle = `rgba(${rnd() < 0.5 ? '255,240,220' : '30,10,0'},${rnd(0, 0.1)})`; g.fillRect(rnd(0, w), rnd(0, h), 2, 1) }
})
const spineTexture = (hex, title) => canvasTex(1024, 128, (g, w, h) => {
  g.fillStyle = hex; g.fillRect(0, 0, w, h)
  g.fillStyle = '#f2d9b0'
  for (const x of [60, 74, w - 76, w - 62]) g.fillRect(x, 0, 4, h)
  g.font = `600 ${h * 0.5}px Outfit, system-ui, sans-serif`
  g.textAlign = 'center'; g.textBaseline = 'middle'
  g.fillText(title, w / 2, h * 0.53)
})

function makeBook({ w, d, h, hex, title, rnd }) {
  const book = new THREE.Group()
  const cloth = clothTexture(hex, rnd)
  cloth.wrapS = cloth.wrapT = THREE.RepeatWrapping
  cloth.repeat.set(0.5, 0.5)
  const cover = new THREE.MeshStandardMaterial({ map: cloth, roughness: 0.82, envMapIntensity: 0.7 })
  const T = 0.045
  const board = new THREE.ExtrudeGeometry(roundedRect(w, d, 0.05), { depth: T - 0.02, bevelEnabled: true, bevelSize: 0.01, bevelThickness: 0.01, bevelSegments: 2, curveSegments: 6 })
  for (const y of [-h / 2 + 0.01, h / 2 - T + 0.01]) {
    const m = new THREE.Mesh(board, cover)
    m.rotation.x = -Math.PI / 2
    m.position.y = y
    m.castShadow = m.receiveShadow = true
    book.add(m)
  }
  const pages = new THREE.Mesh(new THREE.BoxGeometry(w - 0.16, h - T * 2, d - 0.12), new THREE.MeshStandardMaterial({ map: pagesTexture(rnd), roughness: 0.9, envMapIntensity: 0.7 }))
  pages.position.z = -0.02
  pages.castShadow = pages.receiveShadow = true
  book.add(pages)
  // lombada virada para quem olha
  const spine = new THREE.Mesh(new THREE.CylinderGeometry(h * 0.62, h * 0.62, w, 20, 1, true, -0.92, 1.84), new THREE.MeshStandardMaterial({ map: spineTexture(hex, title), roughness: 0.78, envMapIntensity: 0.7, side: THREE.DoubleSide }))
  spine.geometry.rotateZ(Math.PI / 2)
  // no cilindro deitado o texto segue o comprimento do livro
  const uv = spine.geometry.attributes.uv
  for (let i = 0; i < uv.count; i++) uv.setXY(i, 1 - uv.getY(i), uv.getX(i))
  spine.position.z = d / 2 - h * 0.37
  spine.castShadow = spine.receiveShadow = true
  book.add(spine)
  return book
}

/* ---------- vidro ----------
   Vidro limpo sobre fundo claro é quase só contorno: borda mais escura onde ele fica de lado e reflexo
   de janela. Desenhado direto (sem "transmission"), não acinzenta o fundo e pesa pouco no celular. */
function glassMaterial(side) {
  return new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, side,
    uniforms: { uA: { value: 1 }, uBack: { value: side === THREE.BackSide ? 1 : 0 } },
    vertexShader: /* glsl */`
      varying vec3 vN, vV, vW;
      void main(){
        vec4 mv = modelViewMatrix * vec4(position, 1.);
        vN = normalMatrix * normal;
        vV = -mv.xyz;
        vW = position;
        gl_Position = projectionMatrix * mv;
      }`,
    fragmentShader: /* glsl */`
      uniform float uA, uBack;
      varying vec3 vN, vV, vW;
      float box(vec2 p, vec2 c, vec2 h, float s){ vec2 d = smoothstep(h + s, h - s, abs(p - c)); return d.x * d.y; }
      void main(){
        vec3 n = normalize(vN), v = normalize(vV);
        if (dot(n, v) < 0.) n = -n;
        float f = 1. - max(dot(n, v), 0.);
        float edge = pow(f, 3.2);
        vec3 r = reflect(-v, n);
        // janela à esquerda, com a travessa no meio, e uma luz fina à direita
        vec2 w = r.xy / (.35 + max(r.z + .6, 0.));
        float win = box(w, vec2(-.62, .30), vec2(.17, .34), .035) * (1. - .8 * box(w, vec2(-.62, .30), vec2(.014, 1.), .012)) * (1. - .8 * box(w, vec2(-.62, .34), vec2(1., .016), .012));
        float strip = box(w, vec2(.78, .12), vec2(.045, .42), .04);
        float streak = pow(.5 + .5 * sin(n.x * 9. + n.y * 14.), 6.) * edge;
        float light = clamp(win * .62 + strip * .5 + streak * .55, 0., 1.) * mix(1., .45, uBack);
        vec3 tint = mix(vec3(.50, .40, .32), vec3(.80, .72, .63), smoothstep(.25, .9, f));
        float a = clamp(edge * .62 + .035, 0., 1.) * mix(1., .6, uBack);
        vec3 col = mix(tint, vec3(1., .985, .96), light);
        gl_FragColor = vec4(col, max(a, light * .9) * uA);
        #include <colorspace_fragment>
      }`,
  })
}

/* ---------- gotas de café: bolas de âmbar que refratam a luz ---------- */
function dropMaterial() {
  return new THREE.ShaderMaterial({
    vertexShader: /* glsl */`
      varying vec3 vN, vV;
      void main(){
        vec4 mv = modelViewMatrix * instanceMatrix * vec4(position, 1.);
        vN = normalize(mat3(modelViewMatrix) * mat3(instanceMatrix) * normal);
        vV = normalize(-mv.xyz);
        gl_Position = projectionMatrix * mv;
      }`,
    fragmentShader: /* glsl */`
      varying vec3 vN, vV;
      void main(){
        vec3 n = normalize(vN), v = normalize(vV);
        float f = pow(1. - max(dot(n, v), 0.), 2.2);
        vec3 t = refract(-v, n, 1. / 1.33);
        // dentro da gota a cena aparece de cabeça para baixo: claro embaixo, escuro no meio
        float low = smoothstep(-.05, .42, t.y);
        float belt = exp(-pow((n.y - .02 + .09 * sin(n.x * 4. + 1.) + .05 * sin(n.x * 11.)) * 2.5, 2.));
        vec3 col = mix(vec3(.50, .155, .012), vec3(1.05, .46, .06), low);
        col = mix(col, vec3(.10, .022, .003), belt * .86 * (1. - f * .6));
        col += vec3(.9, .5, .14) * exp(-pow((n.y + .62) * 5., 2.)) * (1. - f) * .55; // luz juntada embaixo
        col = mix(col, vec3(.16, .038, .005), smoothstep(.45, 1., f) * .8);
        vec3 r = reflect(-v, n);
        col += vec3(1., .93, .82) * smoothstep(.90, .955, dot(r, normalize(vec3(-.42, .68, .6)))) * 1.1;
        col += vec3(1., .82, .55) * smoothstep(.93, .97, dot(r, normalize(vec3(.62, -.42, .66)))) * .55;
        gl_FragColor = vec4(col, 1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
  })
}

// caminho da câmera: q, posição, alvo, abertura e deslocamento do quadro (x, y em meia tela)
const CAM_WIDE = [
  [0.00, [0.0, 2.05, 7.1], [0, -0.62, 0], 30, [-0.52, 0.0]],
  [0.14, [0.0, 1.95, 5.6], [0, -0.42, 0], 30, [-0.4, -0.04]],
  [0.28, [0.0, 1.35, 3.0], [0, -0.05, 0], 32, [-0.10, -0.10]],
  [0.40, [0.0, 0.74, 1.45], [0, 0.02, 0], 36, [0, -0.06]],
  [0.50, [0.0, 0.56, 1.12], [0, 0.04, 0], 38, [0, -0.02]],
  [0.66, [0.0, 0.40, 1.08], [0, 0.10, 0], 42, [0, 0]],
  [1.00, [0.0, 0.34, 0.98], [0, 0.10, 0], 42, [0, 0]],
]
const CAM_TALL = [
  [0.00, [0.0, 2.6, 8.6], [0, -0.42, 0], 34, [0, -0.52]],
  [0.14, [0.0, 2.3, 7.2], [0, -0.30, 0], 34, [0, -0.42]],
  [0.28, [0.0, 1.6, 4.4], [0, -0.05, 0], 36, [0, -0.2]],
  [0.40, [0.0, 0.95, 2.1], [0, 0.02, 0], 42, [0, -0.08]],
  [0.50, [0.0, 0.70, 1.5], [0, 0.04, 0], 46, [0, -0.02]],
  [0.66, [0.0, 0.50, 1.25], [0, 0.06, 0], 54, [0, 0]],
  [1.00, [0.0, 0.44, 1.12], [0, 0.06, 0], 54, [0, 0]],
]
// curva suave que passa por todos os pontos (Catmull-Rom), para a câmera não "engatar" entre eles
function track(keys, q, pick, i) {
  let k = 0
  while (k < keys.length - 2 && q > keys[k + 1][0]) k++
  const at = (n) => { const v = pick(keys[clamp(n, 0, keys.length - 1)]); return i === undefined ? v : v[i] }
  const t0 = keys[k][0], t1 = keys[k + 1][0], t = clamp((q - t0) / (t1 - t0)), dt = t1 - t0
  const slope = (n) => (n <= 0 || n >= keys.length - 1 ? 0 : (at(n + 1) - at(n - 1)) / (keys[n + 1][0] - keys[n - 1][0]))
  const a = at(k), b = at(k + 1), t2 = t * t, t3 = t2 * t
  return (2 * t3 - 3 * t2 + 1) * a + (t3 - 2 * t2 + t) * dt * slope(k) + (-2 * t3 + 3 * t2) * b + (t3 - t2) * dt * slope(k + 1)
}

// tamanho da cena no topo da página conforme a proporção da tela (Mug3D.jsx usa o mesmo na imagem de espera)
export const introZoom = (aspect) => clamp(aspect / 1.7, 0.55, 1)

export function createPour(renderer, envTex, { wide = true } = {}) {
  const rnd = seeded(20260)
  const scene = new THREE.Scene()
  scene.environment = envTex
  scene.environmentIntensity = 0.42
  const camera = new THREE.PerspectiveCamera(30, 1, 0.02, 60)

  const key = new THREE.DirectionalLight(0xffeedb, 1.75)
  key.position.set(-3.4, 5.2, 2.6)
  key.castShadow = true
  key.shadow.mapSize.set(wide ? 2048 : 1024, wide ? 2048 : 1024)
  Object.assign(key.shadow.camera, { left: -3.4, right: 3.4, top: 3.4, bottom: -3.4, near: 1, far: 14 })
  key.shadow.radius = 5
  key.shadow.bias = -0.0006
  key.shadow.normalBias = 0.02
  const back = new THREE.DirectionalLight(0xffd2a0, 0.9)
  back.position.set(3.5, 2.4, -4)
  scene.add(key, back)

  /* ---------- xícara e livros ---------- */
  const set = new THREE.Group()
  scene.add(set)
  const glassMats = [glassMaterial(THREE.BackSide), glassMaterial(THREE.FrontSide)]
  const glassGeo = new THREE.LatheGeometry(cupProfile(), 128)
  const hy = (y) => innerR(y) + 0.03
  const handleCurve = new THREE.CatmullRomCurve3([
    [hy(0.06), 0.06], [hy(0.06) + 0.2, 0.13], [hy(0.06) + 0.46, 0.06], [hy(0.06) + 0.56, -0.2],
    [hy(0.06) + 0.42, -0.5], [hy(0.06) + 0.12, -0.72], [hy(-0.78), -0.8],
  ].map(([x, y]) => new THREE.Vector3(x, y, 0)))
  const handleGeo = new THREE.TubeGeometry(handleCurve, 64, 0.072, 18, false)
  handleGeo.scale(1, 1, 1.25)
  handleGeo.rotateY(-0.42)
  const coffee = new THREE.Mesh(coffeeBody(), new THREE.MeshPhysicalMaterial({ vertexColors: true, roughness: 0.35, clearcoat: 0.6, clearcoatRoughness: 0.2, envMapIntensity: 0.6 }))
  coffee.castShadow = true
  const cup = new THREE.Group()
  cup.add(coffee)
  // costas do vidro antes, frente depois
  glassMats.forEach((mat, i) => [handleGeo, glassGeo].forEach((g, j) => {
    const m = new THREE.Mesh(g, mat)
    m.renderOrder = 3 + i * 2 + j
    cup.add(m)
  }))
  set.add(cup)

  const books = new THREE.Group()
  let top = CUP_BOTTOM - 0.025
  for (const b of [
    { w: 3.35, d: 2.45, h: 0.42, hex: '#a0441c', title: 'CoffeBook', ry: 0.3, x: -0.02, z: 0.05 },
    { w: 3.6, d: 2.65, h: 0.5, hex: '#2f4338', title: 'Todo capítulo', ry: 0.17, x: -0.12, z: 0 },
    { w: 3.45, d: 2.55, h: 0.46, hex: '#c79a63', title: 'Café e livros', ry: 0.38, x: 0, z: -0.05 },
  ]) {
    const m = makeBook({ ...b, rnd })
    m.position.set(b.x, top - b.h / 2, b.z)
    m.rotation.y = b.ry
    top -= b.h + 0.004
    books.add(m)
  }
  set.add(books)

  /* ---------- superfície do café ---------- */
  const tex = bakeCrema(renderer, wide ? 2048 : 1024)
  const U = {
    uTime: { value: 0 }, uDimple: { value: 0 }, uCrown: { value: 0 }, uCrownR: { value: 0.1 }, uVortex: { value: 0 },
    uWide: { value: 0 }, uTwist: { value: 0.2 }, uSpin: { value: 0 }, uFlow: { value: 0 },
  }
  const surface = new THREE.Mesh(surfaceGeometry(wide ? 230 : 150, wide ? 264 : 176), cremaMaterial(tex.texture, U))
  surface.frustumCulled = false
  surface.scale.setScalar(1)
  const R = innerR(0) - 0.004
  const pool = new THREE.Group()
  pool.scale.setScalar(R)
  pool.add(surface)
  scene.add(pool)

  /* ---------- fio de café ---------- */
  const SH = 5
  const streamGeo = new THREE.CylinderGeometry(1, 1, 1, 28, 90, true)
  streamGeo.translate(0, 0.5, 0)
  const streamU = { uTime: U.uTime, uA: { value: 0 }, uB: { value: 0 }, uK: { value: 1 } }
  const streamMat = new THREE.MeshPhysicalMaterial({ color: 0x7a330b, roughness: 0.16, clearcoat: 1, clearcoatRoughness: 0.08, envMapIntensity: 1.25 })
  streamMat.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, streamU)
    sh.vertexShader = sh.vertexShader
      .replace('#include <common>', /* glsl */`#include <common>
        uniform float uTime, uA, uB, uK;
        varying vec3 vStream;
        // raio do fio em cada altura: fino embaixo, nós que descem, ponta arredondada e pé que se abre no café
        float sr(float y){
          float r = .060 + .034 * smoothstep(0., 2.6, y);
          r *= 1. + .13 * sin(y * 3.4 + uTime * 5.) + .06 * sin(y * 8.3 + uTime * 9.);
          r += .05 * exp(-max(y, 0.) * 22.) * step(uA, .02);
          r *= sqrt(clamp((y - uA) / .10, 0., 1.)) * .999 + .001;
          r *= sqrt(clamp((uB - y) / .16, 0., 1.)) * .999 + .001;
          return r * uK;
        }
        vec3 sp(float y, float a){ float r = sr(y); return vec3(cos(a) * r + .012 * sin(y * 2.1 + uTime * 2.6) * min(y, 1.), y, sin(a) * r * .86); }`)
      .replace('#include <beginnormal_vertex>', /* glsl */`
        float sy = mix(uA, uB, position.y), sa = atan(position.z, position.x);
        vec3 s0 = sp(sy, sa);
        vec3 objectNormal = normalize(cross(sp(sy + .01, sa) - sp(sy - .01, sa), sp(sy, sa + .05) - sp(sy, sa - .05)));
        #ifdef USE_TANGENT
          vec3 objectTangent = vec3( tangent.xyz );
        #endif`)
      .replace('#include <begin_vertex>', 'vec3 transformed = s0; vStream = vec3(sa, sy, 0.);')
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <common>', '#include <common>\nuniform float uTime;\nvarying vec3 vStream;')
      .replace('#include <color_fragment>', /* glsl */`
        float edge = abs(normalize(vNormal).x);
        float streak = .5 + .5 * sin(vStream.x * 5. + sin(vStream.y * 2.2 + uTime * 4.) * 1.2);
        diffuseColor.rgb = mix(vec3(.27, .068, .008), vec3(.045, .010, .002), smoothstep(.1, .85, edge));
        diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.62, .20, .026), streak * streak * .6 * (1. - edge));`)
  }
  const stream = new THREE.Mesh(streamGeo, streamMat)
  stream.frustumCulled = false
  scene.add(stream)

  /* ---------- gotas ---------- */
  const DROPS = wide ? 46 : 30
  const drops = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 28, 20), dropMaterial(), DROPS)
  drops.frustumCulled = false
  scene.add(drops)
  const dropData = Array.from({ length: DROPS }, (_, i) => {
    const big = i < 3
    const a = big ? [2.75, 0.42, 1.15][i] : rnd(0, TAU)
    const rad = big ? [0.72, 0.85, 0.9][i] : rnd(0.16, 1.25)
    return {
      a, rad, y: big ? [0.33, 0.26, 0.13][i] : rnd(0.05, 0.42), s: big ? [0.1, 0.045, 0.04][i] : 0.006 + Math.pow(rnd(), 3) * 0.03,
      t: big ? [0.02, 0.05, 0.1][i] : rnd(0, 0.16), ph: rnd(0, TAU), sp: rnd(0.5, 1.2),
    }
  })
  // contas nas pontas da coroa
  const BEADS = CROWN_N
  const beadMat = new THREE.MeshPhysicalMaterial({ color: 0xbe6a1c, roughness: 0.34, clearcoat: 0.6, clearcoatRoughness: 0.12 })
  const beads = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 20, 14), beadMat, BEADS)
  beads.frustumCulled = false
  pool.add(beads)
  const beadRnd = Array.from({ length: BEADS }, () => ({ up: rnd(0.5, 1.5), s: rnd(0.8, 1.25), out: rnd(0.6, 1.5) }))

  const m4 = new THREE.Matrix4(), q0 = new THREE.Quaternion(), v = new THREE.Vector3(), s3 = new THREE.Vector3()
  const lobe = (th) => 0.58 + 0.42 * (0.8 + 0.2 * Math.sin(th * 3 + 1))

  function update({ q, out, t, aspect, px, py }) {
    const tall = aspect < 1
    const keys = tall ? CAM_TALL : CAM_WIDE
    const pos = (k) => k[1], look = (k) => k[2]

    // câmera
    const sink = out * out * (3 - 2 * out)
    const near = seg(q, 0.3, 0.5) // perto da superfície o mouse mexe menos a câmera
    const drift = lerp(0.22, 0.05, near)
    camera.position.set(track(keys, q, pos, 0) + px * drift, track(keys, q, pos, 1) - py * drift * 0.5 + sink * 0.5, track(keys, q, pos, 2))
    camera.fov = track(keys, q, (k) => k[3])
    camera.aspect = aspect
    camera.lookAt(track(keys, q, look, 0), track(keys, q, look, 1) + sink * 0.55, track(keys, q, look, 2))
    // telas menos largas: cena menor e apoiada embaixo, para o texto caber ao lado (volta ao normal no mergulho)
    const fit = tall ? 1 : lerp(introZoom(aspect), 1, smooth(seg(q, 0.08, 0.3)))
    camera.zoom = fit
    camera.updateProjectionMatrix()
    const shift = (k) => k[4]
    camera.projectionMatrix.elements[8] = -track(keys, q, shift, 0)
    camera.projectionMatrix.elements[9] = -track(keys, q, shift, 1) + (1 - fit)
    camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert()

    // xícara: some quando a câmera já está dentro dela
    const cupA = 1 - seg(q, 0.42, 0.5)
    set.visible = cupA > 0
    books.visible = q < 0.46
    set.rotation.y = 0.06 * Math.sin(t * 0.35) * (1 - near)
    for (const m of glassMats) m.uniforms.uA.value = cupA
    coffee.visible = q < 0.46
    // sombra só enquanto a xícara aparece (desligar a luz obrigaria a recompilar os materiais no meio da rolagem)
    renderer.shadowMap.autoUpdate = q < 0.46

    // fio: desce até o café, corre, e no fim a cauda cai
    const fall = seg(q, 0.1, 0.18), end = seg(q, 0.36, 0.43)
    const tip = lerp(SH, 0, fall * fall), tail = lerp(SH, -0.05, end * end)
    streamU.uA.value = tip
    streamU.uB.value = tail
    stream.visible = fall > 0 && tail > tip + 0.02
    const hit = seg(q, 0.175, 0.2) * (1 - seg(q, 0.41, 0.44))

    // coroa: sobe depressa, abre e volta para o café
    const c = seg(q, 0.405, 0.575)
    const rise = c < 0.36 ? easeOut(c / 0.36) : 1 - smooth(seg(c, 0.45, 1))
    const cr = lerp(0.07, 0.29, easeOut(c))
    const ch = 0.17 * rise * (c > 0 && c < 1 ? 1 : 0)
    U.uCrown.value = ch
    U.uCrownR.value = cr
    U.uDimple.value = hit
    U.uTime.value = t

    // redemoinho
    const vx = smooth(seg(q, 0.5, 0.72))
    U.uVortex.value = vx
    U.uWide.value = 2.6 * smooth(seg(q, 0.45, 0.62))
    U.uTwist.value = lerp(0.18, 1.75, smooth(seg(q, 0.1, 0.8)))
    U.uSpin.value = q * 2.2 + t * lerp(0.03, 0.22, vx) + out * 1.5
    U.uFlow.value = t * 0.03 * vx + q * 0.6
    pool.position.y = -sink * 3.4
    surface.visible = beads.visible = out < 1

    for (let i = 0; i < BEADS; i++) {
      const b = beadRnd[i], th = (i / BEADS) * TAU
      const h = ch * lobe(th)
      const fly = seg(c, 0.46, 0.95) // depois do pico as contas se soltam e caem
      const y = fly > 0 ? 0.17 * lobe(th) * (1 - fly) + 0.2 * b.up * 4 * fly * (1 - fly) : h + 0.004
      const rr = cr + h * 0.34 + fly * 0.2 * b.out
      const s = 0.03 * b.s * smooth(seg(c, 0.1, 0.32)) * (1 - seg(c, 0.88, 0.97))
      v.set(Math.cos(th) * rr, s > 0.001 ? y : -9, Math.sin(th) * rr)
      m4.compose(v, q0, s3.setScalar(Math.max(s, 0.0001)))
      beads.setMatrixAt(i, m4)
    }
    beads.instanceMatrix.needsUpdate = true

    drops.visible = q > 0.48 && out < 1
    if (drops.visible) {
      for (let i = 0; i < DROPS; i++) {
        const d = dropData[i]
        const g = easeOut(seg(q, 0.5 + d.t, 0.74 + d.t))
        const a = d.a + (1 - g) * 2.4 - (q - 0.7) * 0.9 - t * 0.05 * d.sp
        const rad = lerp(0.05, d.rad, g)
        const y = lerp(-0.12, d.y, g) + Math.sin(t * 0.7 * d.sp + d.ph) * 0.018 * g + sink * (0.25 - 2.2 * d.sp)
        v.set(Math.cos(a) * rad, y, Math.sin(a) * rad * 0.9 - 0.08)
        const s = d.s * smooth(seg(g, 0.05, 0.6)) * (1 - seg(out, 0.55, 1))
        const squash = 1 + 0.05 * Math.sin(t * 2.2 * d.sp + d.ph)
        m4.compose(v, q0, s3.set(s * squash, s * (2 - squash), s))
        drops.setMatrixAt(i, m4)
      }
      drops.instanceMatrix.needsUpdate = true
    }
  }

  return {
    scene, camera, update,
    dispose() {
      scene.traverse((o) => { o.geometry?.dispose(); o.material?.map?.dispose(); o.material?.dispose?.() })
      key.shadow.map?.dispose()
      tex.dispose()
    },
  }
}
