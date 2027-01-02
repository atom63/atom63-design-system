import {
  AmbientLight,
  type BufferGeometry,
  CanvasTexture,
  CircleGeometry,
  Color,
  DirectionalLight,
  DoubleSide,
  ExtrudeGeometry,
  Group,
  LatheGeometry,
  type Material,
  Mesh,
  MeshBasicMaterial,
  MeshLambertMaterial,
  MeshPhysicalMaterial,
  type MeshPhysicalMaterialParameters,
  NeutralToneMapping,
  Path,
  PerspectiveCamera,
  PlaneGeometry,
  PMREMGenerator,
  RepeatWrapping,
  RingGeometry,
  Scene,
  ShaderMaterial,
  ShadowMaterial,
  Shape,
  SRGBColorSpace,
  type Texture,
  Vector2,
  VSMShadowMap,
  WebGLRenderer,
} from 'three'
import type { KnobLook } from './looks'

/**
 * The homepage's two controls, modelled once per look and drawn by one shared WebGL renderer onto
 * each control's own canvas. Loaded after the page is up: until then, and where WebGL is missing,
 * the control shows a picture made from this same file (scripts/landing-posters.mjs).
 *
 * The colours are artwork, not interface: each is the real material the look takes after.
 */

/** The square the renderer draws, before it is copied to a control's canvas. */
const SIZE = 640
/** How much of that square's height the switch keeps. */
export const SWITCH_RATIO = 0.64

let renderer: WebGLRenderer | null | undefined
let studio: Texture

function softbox(
  [x, y, z]: [number, number, number],
  width: number,
  height: number,
  strength: number
): Mesh {
  const light = new Mesh(
    new PlaneGeometry(width, height),
    new MeshBasicMaterial({
      color: new Color(0xffffff).multiplyScalar(strength),
      side: DoubleSide,
    })
  )
  light.position.set(x, y, z)
  light.lookAt(0, 0, 0)
  return light
}

function createRenderer(): WebGLRenderer {
  const created = new WebGLRenderer({ alpha: true, antialias: true })
  created.setPixelRatio(1)
  created.setSize(SIZE, SIZE, false)
  created.toneMapping = NeutralToneMapping
  created.shadowMap.enabled = true
  created.shadowMap.type = VSMShadowMap
  // What the metal and the gel reflect: a grey room with a few softboxes.
  const room = new Scene()
  room.background = new Color(0x6d7076)
  room.add(
    softbox([-5, 8, 7], 9, 4, 9),
    softbox([7, 1, 5], 2, 9, 5),
    softbox([-8, -2, 3], 1.4, 8, 3),
    softbox([0, -7, 4], 9, 1.4, 1.6),
    softbox([0, 0, -9], 30, 30, 0.25)
  )
  studio = new PMREMGenerator(created).fromScene(room, 0.03).texture
  return created
}

/** The shared renderer, or null where the browser has no WebGL. */
function getRenderer(): WebGLRenderer | null {
  if (renderer === undefined) {
    try {
      renderer = createRenderer()
    } catch {
      renderer = null
    }
  }
  return renderer
}

type ProfilePoint = readonly [radius: number, height: number, round?: number]

/** A turned part: the profile spun around the axis, its corners rounded by `round`. */
function turned(points: readonly ProfilePoint[], round = 0.05, segments = 160): LatheGeometry {
  const outline: Vector2[] = []
  points.forEach((point, index) => {
    const before = points[index - 1]
    const after = points[index + 1]
    const [x, y] = point
    if (!before || !after || point[2] === 0) {
      outline.push(new Vector2(x, y))
      return
    }
    const size = point[2] ?? round
    const towards = ([toX, toY]: ProfilePoint) => {
      const length = Math.hypot(toX - x, toY - y)
      return [(toX - x) / length, (toY - y) / length] as const
    }
    const from = towards(before)
    const to = towards(after)
    for (let step = 0; step <= 8; step++) {
      const t = step / 8
      outline.push(
        new Vector2(
          x + from[0] * size * (1 - t) ** 2 + to[0] * size * t ** 2,
          y + from[1] * size * (1 - t) ** 2 + to[1] * size * t ** 2
        )
      )
    }
  })
  return new LatheGeometry(outline, segments).rotateX(Math.PI / 2)
}

/** A grip: a disc with `teeth` cut into its edge. */
function fluted(
  radius: number,
  teeth: number,
  cut: number,
  depth: number,
  bevel: number,
  sharpness: number
): ExtrudeGeometry {
  const shape = new Shape()
  const steps = teeth * 24
  for (let step = 0; step <= steps; step++) {
    const angle = (step / steps) * Math.PI * 2
    const r = radius - cut * (1 - Math.abs(Math.cos((angle * teeth) / 2)) ** sharpness)
    shape[step ? 'lineTo' : 'moveTo'](Math.cos(angle) * r, Math.sin(angle) * r)
  }
  return new ExtrudeGeometry(shape, {
    bevelEnabled: true,
    bevelOffset: -bevel,
    bevelSegments: 6,
    bevelSize: bevel,
    bevelThickness: bevel,
    depth,
  })
}

function part(geometry: BufferGeometry, material: Material | Material[], z = 0): Mesh {
  const mesh = new Mesh(geometry, material)
  mesh.position.z = z
  mesh.castShadow = true
  mesh.receiveShadow = true
  return mesh
}

const surface = (options: MeshPhysicalMaterialParameters) => new MeshPhysicalMaterial(options)
const flat = (color: number) => new MeshLambertMaterial({ color })
const glow = (color: number) => new MeshBasicMaterial({ color, toneMapped: false })

/** The line that shows where the knob points. */
function pointer(
  width: number,
  length: number,
  depth: number,
  material: Material,
  y: number,
  z: number
): Mesh {
  const shape = new Shape()
  const radius = width / 2
  shape.absarc(0, length / 2 - radius, radius, 0, Math.PI)
  shape.absarc(0, -length / 2 + radius, radius, Math.PI, Math.PI * 2)
  const mesh = part(
    new ExtrudeGeometry(shape, {
      bevelEnabled: true,
      bevelSegments: 3,
      bevelSize: 0.008,
      bevelThickness: 0.008,
      depth,
    }),
    material,
    z
  )
  mesh.position.y = y
  return mesh
}

function drawn(size: number, paint: (context: CanvasRenderingContext2D) => void): CanvasTexture {
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = size
  const context = canvas.getContext('2d')
  if (context) paint(context)
  return new CanvasTexture(canvas)
}

/** Fine rings, as on a turned metal face. */
function brushed(): CanvasTexture {
  const texture = drawn(1024, context => {
    context.fillStyle = '#808080'
    context.fillRect(0, 0, 1024, 1024)
    for (let radius = 4; radius < 720; radius += 1.5) {
      const grey = 112 + Math.random() * 32
      context.strokeStyle = `rgb(${grey},${grey},${grey})`
      context.beginPath()
      context.arc(512, 512, radius, 0, 7)
      context.stroke()
    }
  })
  texture.anisotropy = 8
  return texture
}

/** Grain, for moulded plastic and blasted metal. */
function grain(repeat = 2.4): CanvasTexture {
  const texture = drawn(256, context => {
    const image = context.createImageData(256, 256)
    for (let index = 0; index < image.data.length; index += 4) {
      image.data.fill(100 + Math.random() * 56, index, index + 3)
      image.data[index + 3] = 255
    }
    context.putImageData(image, 0, 0)
  })
  texture.wrapS = texture.wrapT = RepeatWrapping
  texture.repeat.set(repeat, repeat)
  return texture
}

/** The swept highlight of a spun aluminium cap. It is painted, so it stays put while the cap turns. */
function spunHighlight(): CanvasTexture {
  const stops: readonly [number, string][] = [
    [0, '#a9acb3'],
    [0.1, '#f7f8fa'],
    [0.2, '#b4b7be'],
    [0.34, '#8f9299'],
    [0.46, '#c3c6cc'],
    [0.6, '#ffffff'],
    [0.72, '#b9bcc3'],
    [0.86, '#94979e'],
    [1, '#a9acb3'],
  ]
  const texture = drawn(1024, context => {
    const gradient = context.createConicGradient(-0.5, 512, 512)
    for (const [offset, color] of stops) gradient.addColorStop(offset, color)
    context.fillStyle = gradient
    context.fillRect(0, 0, 1024, 1024)
  })
  texture.colorSpace = SRGBColorSpace
  return texture
}

/** Maps a texture straight down onto a part. */
function topDown<G extends BufferGeometry>(geometry: G, scale = 0.5): G {
  const { position, uv } = geometry.attributes
  if (position && uv) {
    for (let index = 0; index < position.count; index++) {
      uv.setXY(index, position.getX(index) * scale + 0.5, position.getY(index) * scale + 0.5)
    }
  }
  return geometry
}

/** Aqua's blue gel: lit from inside, brighter at the bottom. `stretch` is half a pill's straight run. */
function gel(radius: number, stretch: number, fixedLight: boolean): MeshPhysicalMaterial {
  const material = surface({
    clearcoat: 1,
    clearcoatRoughness: 0.02,
    color: 0x1d55c4,
    envMapIntensity: 0.55,
    roughness: 0.16,
  })
  material.onBeforeCompile = shader => {
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vW;')
      .replace(
        '#include <begin_vertex>',
        `#include <begin_vertex>\nvW=${fixedLight ? '(modelMatrix*vec4(position,1.)).xyz' : 'position'};`
      )
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vW;')
      .replace(
        '#include <emissivemap_fragment>',
        `
      vec2 q=vec2(sign(vW.x)*max(abs(vW.x)-${stretch.toFixed(3)},0.),vW.y)/${radius.toFixed(3)};
      float r=length(q); float low=smoothstep(.6,-1.03,q.y);
      totalEmissiveRadiance+=vec3(.16,.42,.95)*pow(low,1.7)*smoothstep(1.02,.55,r)*1.05;
      totalEmissiveRadiance+=vec3(.35,.62,1.)*exp(-pow(length((q-vec2(0.,-.61))/vec2(.67,.29)),2.))*.75;
      diffuseColor.rgb*=mix(1.,.28,smoothstep(.72,1.,r));`
      )
  }
  material.customProgramCacheKey = () => `gel${radius}/${stretch}/${fixedLight}`
  return material
}

/** The white shine over the gel. */
function shine(width: number, height: number, alpha: string): Mesh {
  const mesh = new Mesh(
    new PlaneGeometry(width, height),
    new ShaderMaterial({
      depthTest: false,
      fragmentShader: `varying vec2 u;void main(){gl_FragColor=vec4(1.,1.,1.,${alpha});}`,
      transparent: true,
      vertexShader:
        'varying vec2 u;void main(){u=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    })
  )
  mesh.renderOrder = 5
  return mesh
}

/** Builds a control: what moves goes into `moving`, its base into `fixed`. */
type Model = (moving: Group, fixed: Group) => void

const KNOBS: Record<KnobLook, Model> = {
  modern(moving, fixed) {
    const bumpMap = grain()
    const plastic = surface({
      bumpMap,
      bumpScale: 0.25,
      color: 0xff4405,
      envMapIntensity: 0.6,
      roughness: 0.55,
      specularIntensity: 0.45,
    })
    fixed.add(
      part(
        turned(
          [
            [0, 0],
            [1.06, 0],
            [1.06, 0.13],
            [0, 0.13],
          ],
          0.05
        ),
        surface({ bumpMap, bumpScale: 0.2, color: 0xe9e4d8, roughness: 0.6 })
      )
    )
    moving.add(
      part(topDown(fluted(0.9, 14, 0.07, 0.6, 0.055, 0.22)), plastic, 0.19),
      part(
        turned(
          [
            [0.79, -0.02],
            [0.79, 0.035],
            [0.74, 0.04],
            [0.66, 0.012],
            [0.4, -0.012, 0],
            [0, -0.02, 0],
          ],
          0.02
        ),
        plastic,
        0.845
      ),
      pointer(0.085, 0.42, 0.02, surface({ color: 0xfffaf0, roughness: 0.5 }), 0.58, 0.852)
    )
  },
  macos(moving, fixed) {
    fixed.add(
      part(
        turned(
          [
            [0, 0],
            [1.03, 0],
            [1.03, 0.07],
            [0, 0.07],
          ],
          0.03
        ),
        surface({ color: 0xf4f4f6, roughness: 0.35 })
      )
    )
    moving.add(
      part(
        fluted(0.96, 96, 0.03, 0.46, 0.04, 0.8),
        surface({ color: 0xd9dade, metalness: 1, roughness: 0.24 }),
        0.13
      ),
      part(
        turned(
          [
            [0.87, 0],
            [0.87, 0.07],
            [0.81, 0.085],
            [0.78, 0.02],
            [0.7, 0.02],
          ],
          0.014
        ),
        surface({ color: 0xf1f2f4, metalness: 1, roughness: 0.13 }),
        0.62
      ),
      pointer(0.05, 0.2, 0.012, glow(0x0a84ff), 0.6, 0.645)
    )
    const cap = new Mesh(
      topDown(new CircleGeometry(0.8, 96), 0.625),
      surface({
        bumpMap: brushed(),
        bumpScale: 0.12,
        map: spunHighlight(),
        metalness: 0.55,
        roughness: 0.34,
      })
    )
    cap.position.z = 0.635
    cap.receiveShadow = true
    fixed.add(cap)
  },
  aqua(moving, fixed) {
    fixed.add(
      part(
        turned(
          [
            [0, 0],
            [1.06, 0],
            [1.06, 0.2],
            [0.93, 0.2],
            [0.93, 0.05],
            [0, 0.05],
          ],
          0.05
        ),
        surface({ color: 0xc9ced6, metalness: 1, roughness: 0.26 })
      )
    )
    const dome: ProfilePoint[] = [[0.92, 0.04]]
    for (let step = 0; step <= 40; step++) {
      const angle = ((step / 40) * Math.PI) / 2
      dome.push([0.92 * Math.cos(angle) ** 0.72, 0.1 + 0.44 * Math.sin(angle) ** 0.9, 0])
    }
    moving.add(part(turned(dome), gel(0.92, 0, true), 0.02))
    const gloss = shine(
      1.5,
      0.86,
      'smoothstep(1.,.93,length(u))*mix(.12,.86,smoothstep(-1.,1.,u.y))'
    )
    gloss.position.set(0, 0.34, 0.5)
    fixed.add(gloss)
    const mark = pointer(
      0.07,
      0.3,
      0.01,
      new MeshBasicMaterial({
        color: 0xffffff,
        depthTest: false,
        toneMapped: false,
        transparent: true,
      }),
      0.52,
      0.5
    )
    mark.castShadow = false
    mark.renderOrder = 4
    moving.add(mark)
  },
  windows(moving, fixed) {
    fixed.add(
      part(
        turned(
          [
            [0, 0],
            [1.13, 0],
            [1.13, 0.05],
            [0, 0.05],
          ],
          0.02
        ),
        surface({ clearcoat: 0.5, color: 0x0e0f11, roughness: 0.42 })
      )
    )
    moving.add(
      part(
        topDown(
          turned(
            [
              [0, 0],
              [0.82, 0],
              [0.82, 0.52],
              [0, 0.52],
            ],
            0.05
          )
        ),
        surface({
          bumpMap: grain(5),
          bumpScale: 0.35,
          color: 0xa9acb2,
          envMapIntensity: 0.82,
          metalness: 0.95,
          roughness: 0.46,
        }),
        0.1
      )
    )
    const ring = new Mesh(
      new RingGeometry(0.94, 1.03, 60, 1, Math.PI / 2 - 0.55, 1.1),
      glow(0x3aa0ff)
    )
    ring.position.z = 0.056
    const dot = new Mesh(new CircleGeometry(0.035, 24), glow(0x0067c0))
    dot.position.set(0, 0.64, 0.625)
    moving.add(ring, dot)
  },
  retro(moving, fixed) {
    fixed.add(
      part(
        turned(
          [
            [0, 0],
            [1.05, 0],
            [1.05, 0.1],
            [0, 0.1],
          ],
          0.02
        ),
        flat(0x8a8a8a)
      )
    )
    moving.add(
      part(fluted(0.9, 14, 0.1, 0.55, 0.05, 0.25), flat(0xc4c4c4), 0.15),
      pointer(0.13, 0.5, 0.03, glow(0x000080), 0.5, 0.77)
    )
  },
  terminal(moving, fixed) {
    fixed.add(
      part(
        turned(
          [
            [0, 0],
            [1.05, 0],
            [1.05, 0.1],
            [0, 0.1],
          ],
          0.02
        ),
        flat(0x3a3a3a)
      )
    )
    moving.add(
      part(
        fluted(0.9, 10, 0.14, 0.6, 0.06, 0.25),
        [flat(0x6e6e6e), new MeshLambertMaterial({ color: 0xffffff, emissive: 0x3c3c3c })],
        0.15
      ),
      pointer(0.17, 0.52, 0.05, glow(0xffffff), 0.5, 0.83)
    )
  },
}

function roundedRect<S extends Path>(shape: S, width: number, height: number, radius: number): S {
  const x = width / 2
  const y = height / 2
  const r = Math.max(0.001, Math.min(radius, x, y))
  shape.moveTo(-x + r, -y)
  shape.lineTo(x - r, -y)
  shape.absarc(x - r, -y + r, r, -Math.PI / 2, 0)
  shape.lineTo(x, y - r)
  shape.absarc(x - r, y - r, r, 0, Math.PI / 2)
  shape.lineTo(-x + r, y)
  shape.absarc(-x + r, y - r, r, Math.PI / 2, Math.PI)
  shape.lineTo(-x, -y + r)
  shape.absarc(-x + r, -y + r, r, Math.PI, Math.PI * 1.5)
  return shape
}

const plate = (width: number, height: number, radius: number) =>
  roundedRect(new Shape(), width, height, radius)

const slab = (shape: Shape, depth: number, bevel: number) =>
  new ExtrudeGeometry(shape, {
    bevelEnabled: bevel > 0,
    bevelOffset: -bevel,
    bevelSegments: 5,
    bevelSize: bevel,
    bevelThickness: bevel,
    curveSegments: 32,
    depth: Math.max(0.001, depth - 2 * bevel),
  }).translate(0, 0, bevel)

interface SwitchParts {
  /** Corner radius of the track; a large one makes a pill. */
  radius: number
  plate: Material
  well: Material
  /** The part that slides. Aqua's is a gel pill of its own shape. */
  slug: Material | 'gel'
  mark: Material
  /** Ridges on the slug, the middle one in the mark's colour. None draws a single line. */
  ridges?: number
  /** How long and how wide that single line is. */
  markWidth?: number
  bevel?: number
}

const SWITCHES: Record<KnobLook, () => SwitchParts> = {
  modern: () => {
    const bumpMap = grain()
    return {
      mark: surface({ color: 0xfffaf0, roughness: 0.5 }),
      plate: surface({ bumpMap, bumpScale: 0.2, color: 0xe9e4d8, roughness: 0.6 }),
      radius: 0.2,
      ridges: 5,
      slug: surface({
        bumpMap,
        bumpScale: 0.25,
        color: 0xff4405,
        envMapIntensity: 0.6,
        roughness: 0.55,
        specularIntensity: 0.45,
      }),
      well: surface({ color: 0x8f897c, envMapIntensity: 0.5, roughness: 0.9 }),
    }
  },
  macos: () => ({
    mark: glow(0x0a84ff),
    plate: surface({ color: 0xf4f4f6, roughness: 0.35 }),
    radius: 9,
    slug: surface({
      bumpMap: brushed(),
      bumpScale: 0.06,
      color: 0xd9dade,
      metalness: 1,
      roughness: 0.3,
    }),
    well: surface({ color: 0x8d9097, envMapIntensity: 0.6, roughness: 0.7 }),
  }),
  aqua: () => ({
    mark: glow(0xffffff),
    plate: surface({ color: 0xc9ced6, metalness: 1, roughness: 0.26 }),
    radius: 9,
    slug: 'gel',
    well: surface({ color: 0x9fb4d2, envMapIntensity: 0.7, roughness: 0.35 }),
  }),
  windows: () => ({
    mark: glow(0x0067c0),
    plate: surface({ clearcoat: 0.5, color: 0x0e0f11, roughness: 0.42 }),
    radius: 0.12,
    slug: surface({
      bumpMap: grain(5),
      bumpScale: 0.35,
      color: 0xa9acb2,
      envMapIntensity: 0.82,
      metalness: 0.95,
      roughness: 0.46,
    }),
    well: surface({ color: 0x050506, roughness: 0.8 }),
  }),
  retro: () => ({
    bevel: 0.02,
    mark: glow(0x000080),
    plate: flat(0xa8a8a8),
    radius: 0,
    ridges: 3,
    slug: flat(0xc4c4c4),
    well: flat(0x505050),
  }),
  terminal: () => ({
    bevel: 0.02,
    mark: glow(0xffffff),
    markWidth: 0.16,
    plate: flat(0x4a4a4a),
    radius: 0,
    slug: new MeshLambertMaterial({ color: 0xffffff, emissive: 0x3c3c3c }),
    well: flat(0x161616),
  }),
}

const TRACK = { border: 0.13, gap: 0.06, height: 1, width: 2.3 }
const SLUG_WIDTH = 1.16
/** How far the slug sits from the middle at either end. */
const SLUG_TRAVEL = TRACK.width / 2 - TRACK.gap - SLUG_WIDTH / 2

function buildSwitch(look: KnobLook, moving: Group, fixed: Group): void {
  const {
    bevel = 0.05,
    mark,
    markWidth = 0.06,
    radius,
    ridges = 0,
    slug,
    ...base
  } = SWITCHES[look]()
  const inner = Math.min(radius, TRACK.height / 2)
  const around = (extra: number) => (inner ? inner + extra : 0.02)
  const frame = plate(
    TRACK.width + 2 * TRACK.border,
    TRACK.height + 2 * TRACK.border,
    around(TRACK.border)
  )
  frame.holes.push(roundedRect(new Path(), TRACK.width, TRACK.height, inner))
  fixed.add(
    part(slab(frame, 0.2, 0.035), base.plate),
    part(slab(plate(TRACK.width + 0.1, TRACK.height + 0.1, around(0.05)), 0.03, 0), base.well, 0.01)
  )

  const height = TRACK.height - 2 * TRACK.gap
  if (slug === 'gel') {
    const r = height / 2
    const stretch = SLUG_WIDTH / 2 - r
    const profile: ProfilePoint[] = [[r, 0]]
    for (let step = 0; step <= 40; step++) {
      const angle = ((step / 40) * Math.PI) / 2
      profile.push([r * Math.cos(angle) ** 0.6, 0.12 + 0.26 * Math.sin(angle) ** 0.9, 0])
    }
    const pill = turned(profile)
    const { position } = pill.attributes
    if (position) {
      for (let index = 0; index < position.count; index++) {
        const x = position.getX(index)
        position.setX(index, x + Math.sign(Math.abs(x) < 1e-4 ? 0 : x) * stretch)
      }
    }
    moving.add(part(pill, gel(r, stretch, false), 0.05))
    const gloss = shine(
      SLUG_WIDTH * 0.84,
      height * 0.46,
      'smoothstep(1.,.92,length(vec2(max(abs(u.x)-.56,0.)/.44,u.y)))*mix(.1,.84,smoothstep(-1.,1.,u.y))'
    )
    gloss.position.set(0, 0.17, 0.4)
    moving.add(gloss)
    return
  }

  moving.add(
    part(
      topDown(slab(plate(SLUG_WIDTH, height, inner ? inner - TRACK.gap : 0), 0.42, bevel)),
      slug,
      0.05
    )
  )
  if (!ridges) {
    moving.add(part(slab(plate(markWidth, height * 0.42, 0.03), 0.02, 0.005), mark, 0.465))
    return
  }
  const middle = (ridges - 1) / 2
  for (let index = 0; index < ridges; index++) {
    const ridge = slab(plate(0.07, height * 0.6, 0.035), 0.06, 0.02)
    ridge.translate((index - middle) * 0.15, 0, 0)
    moving.add(part(ridge, index === middle ? mark : slug, 0.455))
  }
}

interface Stage {
  camera: PerspectiveCamera
  moving: Group
  scene: Scene
}

const stages = new Map<string, Stage>()

function stageFor(control: 'knob' | 'switch', look: KnobLook): Stage {
  const key = `${control}-${look}`
  const built = stages.get(key)
  if (built) return built

  const unlit = look === 'retro' || look === 'terminal'
  const scene = new Scene()
  if (!unlit) scene.environment = studio

  const camera = new PerspectiveCamera(9.6, 1, 1, 60)
  camera.position.set(0, -7.6, 15.6)
  camera.up.set(0, 1, 0)
  camera.lookAt(0, -0.06, 0.22)

  const sun = new DirectionalLight(0xffffff, unlit ? 3.1 : 1.5)
  sun.position.set(-2.6, 4.2, 9)
  sun.castShadow = true
  sun.shadow.mapSize.set(768, 768)
  sun.shadow.radius = unlit ? 3 : 14
  sun.shadow.blurSamples = 20
  sun.shadow.bias = -6e-4
  sun.shadow.normalBias = 0.02
  Object.assign(sun.shadow.camera, { bottom: -2, far: 20, left: -2, near: 1, right: 2, top: 2 })
  scene.add(sun, new AmbientLight(0xffffff, unlit ? 0.75 : 0.12))

  if (look !== 'terminal') {
    const ground = new Mesh(new PlaneGeometry(8, 8), new ShadowMaterial({ opacity: 0.26 }))
    ground.receiveShadow = true
    scene.add(ground)
  }

  const moving = new Group()
  const fixed = new Group()
  scene.add(moving, fixed)
  if (control === 'knob') KNOBS[look](moving, fixed)
  else buildSwitch(look, moving, fixed)

  const stage = { camera, moving, scene }
  stages.set(key, stage)
  return stage
}

/** Retro's palette: greys and one navy. */
const RETRO_COLORS: readonly (readonly [number, number, number])[] = [
  [0, 0, 0],
  [64, 64, 64],
  [128, 128, 128],
  [192, 192, 192],
  [223, 223, 223],
  [255, 255, 255],
  [0, 0, 128],
]
/** A 4 by 4 ordered dither. */
const DITHER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5]

let scratch: HTMLCanvasElement | undefined

/** The last picture drawn, scaled down to `size` pixels so that it can be read. */
function sample(source: HTMLCanvasElement, size: number) {
  scratch ??= document.createElement('canvas')
  scratch.width = scratch.height = size
  const context = scratch.getContext('2d', { willReadFrequently: true })
  if (!context) return null
  context.imageSmoothingQuality = 'high'
  context.clearRect(0, 0, size, size)
  context.drawImage(source, 0, 0, size, size)
  return { canvas: scratch, context, image: context.getImageData(0, 0, size, size) }
}

function drawPixels(context: CanvasRenderingContext2D, source: HTMLCanvasElement, scale: number) {
  const { height, width } = context.canvas
  const pixel = Math.max(1, Math.round(3 * scale))
  const size = Math.ceil(width / pixel)
  const small = sample(source, size)
  if (!small) return
  const { data } = small.image
  for (let index = 0; index < data.length; index += 4) {
    const x = (index / 4) % size
    const y = Math.floor(index / 4 / size)
    const threshold = (DITHER[(x % 4) + (y % 4) * 4] ?? 0) / 16
    const alpha = data[index + 3] ?? 0
    if (alpha < 200) {
      // The shadow, as a checker of grey.
      data.fill(128, index, index + 3)
      data[index + 3] = alpha / 255 > 0.1 + (threshold * 16) / 60 ? 255 : 0
      continue
    }
    const shift = (threshold - 0.47) * 46
    let nearest = RETRO_COLORS[0]
    let best = Number.POSITIVE_INFINITY
    for (const color of RETRO_COLORS) {
      const distance = color.reduce(
        (sum, channel, at) => sum + ((data[index + at] ?? 0) + shift - channel) ** 2,
        0
      )
      if (distance < best) {
        best = distance
        nearest = color
      }
    }
    if (nearest) data.set([...nearest, 255], index)
  }
  small.context.putImageData(small.image, 0, 0)
  context.imageSmoothingEnabled = false
  context.drawImage(
    small.canvas,
    Math.floor((width - pixel * size) / 2),
    Math.floor((height - pixel * size) / 2),
    pixel * size,
    pixel * size
  )
}

const GLYPHS = ' .:-=+*#%@'

function drawText(
  context: CanvasRenderingContext2D,
  source: HTMLCanvasElement,
  cssWidth: number,
  ink: string
) {
  const { height, width } = context.canvas
  const rows = Math.round(cssWidth / 9.5)
  const small = sample(source, rows * 2)
  if (!small) return
  const { data } = small.image
  const line = width / rows
  const advance = line * 0.55
  const columns = Math.floor(width / advance)
  context.font = `600 ${line * 1.02}px "Geist Mono", ui-monospace, Menlo, monospace`
  context.textBaseline = 'top'
  context.textAlign = 'center'
  context.fillStyle = ink
  const top = Math.round((width - height) / 2 / line) * line
  for (let row = 0; row < rows; row++) {
    for (let column = 0; column < columns; column++) {
      const x = Math.min(rows * 2 - 1, Math.floor((column / columns) * rows * 2))
      const index = ((row * 2 + 1) * rows * 2 + x) * 4
      if ((data[index + 3] ?? 0) < 120) continue
      const light = (data[index] ?? 0) / 255
      const level = Math.min(9, 1 + Math.floor(Math.max(0, (light - 0.12) / 0.86) * 9))
      context.globalAlpha = 0.45 + 0.55 * light
      context.fillText(GLYPHS.charAt(level), column * advance + advance / 2, row * line - top)
    }
  }
  context.globalAlpha = 1
}

export type ControlState =
  /** `value` is the angle in degrees, clockwise. */
  | { control: 'knob'; value: number }
  /** `value` runs from -1, the first choice, to 1, the second. */
  | { control: 'switch'; value: number }

/**
 * Draws a control onto its canvas at the canvas's own size. Terminal is set in `ink`. Returns false
 * where the browser has no WebGL, and the caller keeps its picture.
 */
export function drawControl(
  canvas: HTMLCanvasElement,
  look: KnobLook,
  { control, value }: ControlState,
  ink: string
): boolean {
  const gl = getRenderer()
  const context = canvas.getContext('2d')
  if (!gl || !context) return false
  const { camera, moving, scene } = stageFor(control, look)
  if (control === 'knob') moving.rotation.z = (-value * Math.PI) / 180
  else moving.position.x = value * SLUG_TRAVEL
  gl.render(scene, camera)

  const ratio = control === 'knob' ? 1 : SWITCH_RATIO
  const cssWidth = canvas.clientWidth || 300
  const scale = Math.min(2, window.devicePixelRatio || 1)
  const width = Math.round(cssWidth * scale)
  const height = Math.round(width * ratio)
  if (canvas.width !== width || canvas.height !== height) {
    canvas.width = width
    canvas.height = height
  }
  context.clearRect(0, 0, width, height)
  if (look === 'retro') drawPixels(context, gl.domElement, scale)
  else if (look === 'terminal') drawText(context, gl.domElement, cssWidth, ink)
  else {
    context.imageSmoothingQuality = 'high'
    context.drawImage(
      gl.domElement,
      0,
      (SIZE * (1 - ratio)) / 2,
      SIZE,
      SIZE * ratio,
      0,
      0,
      width,
      height
    )
  }
  return true
}
