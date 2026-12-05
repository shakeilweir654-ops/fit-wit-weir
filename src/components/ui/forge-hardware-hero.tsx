'use client'

/**
 * Forge: a hardware-shop hero. A forged-wordmark splash, a WebGL window-light backdrop, a knolling photo of a
 * workbench whose tools lift off the board as you pick a project, and a kit dock that counts them.
 *
 * Content (brand, navigation, copy, categories, tools, projects and the bench photo) is passed as props; the demo
 * supplies the original shop. Colours, splash, intro, lamp and shader dials are props with the original values as defaults.
 *
 * Dependencies: motion (motion/react), lucide-react
 * Fonts: Archivo (variable, wdth + wght) and Geist Mono; load them in the host page, the component falls back to system sans/mono.
 *
 * Usage: <Forge brand={{ name: 'Forge', href: '#' }} projects={projects} tools={tools} categories={categories} boardImage={board} />
 */

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, useSyncExternalStore, memo } from 'react'
import type { CSSProperties, FocusEvent, FormEvent, KeyboardEvent as ReactKeyboardEvent, MouseEvent as ReactMouseEvent, PointerEvent as ReactPointerEvent, ReactNode } from 'react'
import { animate, AnimatePresence, domMax, LazyMotion, m, MotionConfig, useMotionValue, useReducedMotion } from 'motion/react'
import { ArrowRight, BadgeCheck, Drill, Glasses, Hammer, LayoutGrid, Library, PanelTop, Ruler, Scissors, Wrench, ChevronDown, Eye, Headphones, Menu, MousePointerClick, Search, ShieldCheck, ShoppingCart, User, X, Check, Plus, RotateCcw } from 'lucide-react'
import type { LucideIcon } from 'lucide-react'

// Joins the truthy class names; the block's classes are passed through untouched
const cn = (...classes: Array< string | false | null | undefined >) => classes.filter(Boolean).join(' ')

/* ------------------------------ Props ------------------------------ */

type CategoryId = string
type ToolId = string
type ProjectId = string
type ProjectType = ResolvedProject

/** Built-in icon names accepted by the icon props; any lucide-react icon component works as well */
export type ForgeIconName = 'drill' | 'hammer' | 'ruler' | 'wrench' | 'glasses' | 'layout-grid' | 'panel-top' | 'scissors' | 'library'

const ICONS: Record< ForgeIconName, LucideIcon > = {
  drill: Drill,
  hammer: Hammer,
  ruler: Ruler,
  wrench: Wrench,
  glasses: Glasses,
  'layout-grid': LayoutGrid,
  'panel-top': PanelTop,
  scissors: Scissors,
  library: Library
}

const resolveIcon = (icon: ForgeIconName | LucideIcon): LucideIcon => (typeof icon === 'string' ? ICONS[icon] : icon)

export interface ForgeCategory {
  /** Label shown in the menu and on a tool's label */
  label: string
  /** Built-in icon name, or an icon component such as one from lucide-react */
  icon: ForgeIconName | LucideIcon
  /** Link target */
  href: string
  /** One-line description in the Categories menu */
  blurb: string
}

export interface ForgeTool {
  /** Name shown on the tool's label and in the kit */
  name: string
  /** Id of the category the tool belongs to */
  category: CategoryId
  /** Link target */
  href: string
  /** Where the tool sits in the bench photo as [left, top, width, height] in percent; its cut-out is drawn exactly there */
  box: [number, number, number, number]
  /** URL of the tool's transparent cut-out, cropped to its box */
  image: string
}

export interface ForgeProject {
  /** Unique id; the id "all" is treated as browsing (no kit) */
  id: ProjectId
  /** Label of the tab */
  label: string
  /** Built-in icon name, or an icon component, for the tab */
  icon: ForgeIconName | LucideIcon
  /** Ids of the tools this job needs; they lift off the board when the project is picked */
  tools: ToolId[]
  /** The three headline lines while this job is chosen; the last is set in the accent colour */
  title: [string, string, string]
}

type ResolvedCategory = Omit< ForgeCategory, 'icon' > & { icon: LucideIcon }
type ResolvedProject = Omit< ForgeProject, 'icon' > & { icon: LucideIcon }

export interface ForgeNav {
  /** Primary links; a link with menu: true opens the Categories dropdown */
  links: Array< { label: string; href: string; menu?: boolean } >
  /** The search form's action and placeholder */
  search: { action: string; placeholder: string }
  /** Account icon link */
  account: { label: string; href: string }
  /** Cart icon link */
  cart: { label: string; href: string }
  /** Pixels scrolled before the bar picks up its frosted background */
  frostAfter: number
}

export interface ForgeCopy {
  /** Small line above the headline (also under the splash wordmark) */
  eyebrow: string
  /** Supporting paragraph under the headline */
  subtext: string
  /** Primary button */
  primary: { label: string; href: string }
  /** Secondary button */
  secondary: { label: string; href: string }
  /** Label above the project tabs */
  picker: string
  /** Hint shown over the bench photo */
  hint: string
  /** Trust row items (rendered with a check, shield and headset icon in turn) */
  trust: string[]
}

export interface ForgeBoardImage {
  /** Large bench photo URL (used from 960px up) */
  large: string
  /** Small bench photo URL (960px wide) */
  small: string
  /** Intrinsic width of the large photo in px, used for its aspect ratio */
  width: number
  /** Intrinsic height of the large photo in px */
  height: number
  /** Accessible description of the photo */
  alt: string
}

export interface ForgeTheme {
  /** Page and hero background */
  page: string
  /** Raised surfaces: the kit dock, tool labels, the board frame */
  card: string
  /** Headline and primary text */
  ink: string
  /** Supporting text */
  grey: string
  /** Brand accent: last headline line, primary button, active states */
  accent: string
  /** Primary button on hover */
  accentDeep: string
  /** Text that sits on the accent */
  onAccent: string
  /** Hairlines and outlines */
  line: string
}

export interface ForgeSplash {
  /** Show the forging splash before the hero */
  enabled: boolean
  /** Only show it on the first visit in a browser tab session */
  oncePerSession: boolean
  /** Screens narrower than this width in px skip the splash */
  skipBelow: number
  /** Seconds before the first strike */
  firstStrike: number
  /** Seconds between strikes */
  strikeEvery: number
  /** Pause on the finished wordmark before it flies to the nav, in seconds */
  hold: number
  /** Length of the wordmark's flight to the nav, in seconds */
  flight: number
  /** Sparks thrown by each strike */
  sparks: number
  /** sessionStorage key remembering the splash was seen */
  storageKey: string
}

export interface ForgeIntro {
  /** Play the bench-photo intro */
  enabled: boolean
  /** Seconds after the splash hands over before the bench starts to appear */
  delay: number
  /** Seconds the bench takes to come into focus */
  reveal: number
  /** Starting scale of the bench photo */
  scale: number
  /** Starting blur of the bench photo in px */
  blur: number
  /** Seconds the window light takes to open */
  beam: number
}

export interface ForgeBoardOptions {
  /** How dark the tools you do not need go, 0 = untouched, 1 = black */
  dim: number
  /** How far a kit tool lifts off the board, in px */
  lift: number
  /** How much a lifted tool grows */
  liftScale: number
  /** How far the lamp pushes each tool's shadow, in px at the board's edge */
  shadowReach: number
  /** Where the lamp rests when the pointer is away, in percent of the board */
  lampRest: { x: number; y: number }
}

export interface ForgeShader {
  /** Page colour behind the light, sRGB 0-1 (must match theme.page) */
  base: [number, number, number]
  /** Colour of the sunlight, sRGB 0-1 */
  light: [number, number, number]
  /** How bright the beam is */
  intensity: number
  /** How much dust shows in the beam, 0 = none */
  dust: number
  /** Film grain strength */
  grain: number
  /** How far the light leans with the cursor, 0 = off */
  cursor: number
  /** Overall animation speed, 1 = as designed */
  speed: number
  /** Render size relative to the screen; lower is cheaper and softer */
  resolution: number
}

export interface ForgeProps {
  /** Wordmark and where it links. Default: empty */
  brand?: { name: string; href: string }
  /** Navigation. Default: no links */
  nav?: ForgeNav
  /** Hero copy. Default: empty */
  copy?: ForgeCopy
  /** Categories by id, listed in the Categories dropdown in categoryOrder. Default: none */
  categories?: Record< CategoryId, ForgeCategory >
  /** The order the Categories dropdown lists them in. Default: none */
  categoryOrder?: CategoryId[]
  /** The tools lying on the bench, by id. Default: none */
  tools?: Record< ToolId, ForgeTool >
  /** The jobs offered as tabs. The hero is not rendered without at least one. Default: none */
  projects?: ForgeProject[]
  /** Id of the job the hero opens on. Default: the first project */
  defaultProject?: ProjectId
  /** The bench photo. Omit to render no photo */
  boardImage?: ForgeBoardImage
  /** Colour roles; any subset overrides the original palette */
  theme?: Partial< ForgeTheme >
  /** Splash dials; any subset overrides the originals */
  splash?: Partial< ForgeSplash >
  /** Bench intro dials; any subset overrides the originals */
  intro?: Partial< ForgeIntro >
  /** Bench lamp and lift dials; any subset overrides the originals */
  boardOptions?: Partial< ForgeBoardOptions >
  /** WebGL backdrop dials; any subset overrides the originals */
  shader?: Partial< ForgeShader >
  /** Forces reduced motion on or off; by default the visitor's prefers-reduced-motion setting is used */
  reducedMotion?: boolean
  /** Skips Forge's own nav bar (search/account/cart) — set this when the host page already renders its
   * own header, so the two don't stack. The splash and hero still render. Default: false */
  hideNav?: boolean
  /** Extra classes for the root element */
  className?: string
}

/* ----------------------------- Defaults ----------------------------- */

// The house curve for every entrance and hover
const EASE_OUT = [0.22, 1, 0.36, 1] as const

const DEFAULT_THEME: ForgeTheme = {
  page: '#141414',
  card: '#1D1C1B',
  ink: '#F5F3EF',
  grey: '#AAA7A3',
  accent: '#FF814D',
  accentDeep: '#F26A33',
  onAccent: '#141414',
  line: 'rgba(255, 255, 255, 0.18)'
}

const DEFAULT_SPLASH: ForgeSplash = {
  enabled: true,
  oncePerSession: false,
  skipBelow: 1024,
  firstStrike: 0.3,
  strikeEvery: 0.17,
  hold: 0.5,
  flight: 0.9,
  sparks: 9,
  storageKey: 'forge-splash-seen'
}

const DEFAULT_INTRO: ForgeIntro = { enabled: true, delay: 0.05, reveal: 1.4, scale: 1.08, blur: 14, beam: 1.8 }

const DEFAULT_BOARD: ForgeBoardOptions = { dim: 0.8, lift: 6, liftScale: 1.018, shadowReach: 30, lampRest: { x: 22, y: 12 } }

const DEFAULT_SHADER: ForgeShader = {
  base: [0.078, 0.078, 0.078],
  light: [1, 0.74, 0.52],
  intensity: 0.17,
  dust: 0.55,
  grain: 0.025,
  cursor: 0.35,
  speed: 1,
  resolution: 0.75
}

interface ForgeContextValue {
  BRAND: { name: string; href: string }
  NAV: ForgeNav
  COPY: ForgeCopy
  CATEGORIES: Record< CategoryId, ResolvedCategory >
  CATEGORY_ORDER: CategoryId[]
  TOOLS: Record< ToolId, ForgeTool >
  TOOL_IDS: ToolId[]
  toolImage: (id: ToolId) => string
  PROJECTS: ResolvedProject[]
  DEFAULT_PROJECT: ProjectId
  ASSETS: { board: ForgeBoardImage | undefined }
  BOARD: ForgeBoardOptions
  INTRO: ForgeIntro
  SPLASH: ForgeSplash
  SHADER: ForgeShader
  REDUCED: boolean | undefined
}

const ForgeContext = createContext< ForgeContextValue | null >(null)

const useForge = () => {
  const value = useContext(ForgeContext)

  if (!value) throw new Error('Forge parts must render inside <Forge>')

  return value
}

/* ----------------------------- Parts ----------------------------- */



// Server render and first paint assume the query fails; the real value lands on hydration
const useMediaQuery = (query: string) => {
  const subscribe = useCallback(
    (onChange: () => void) => {
      const list = window.matchMedia(query)

      list.addEventListener('change', onChange)

      return () => list.removeEventListener('change', onChange)
    },
    [query]
  )

  return useSyncExternalStore(
    subscribe,
    () => window.matchMedia(query).matches,
    () => false
  )
}




type OpeningType = {
  // False while the splash is forging the logo; the hero holds its entrances until it turns true
  opened: boolean
  open: () => void
}

const OpeningContext = createContext< OpeningType >({ opened: true, open: () => {} })

/**
 * The splash sits at the root, above the sticky nav, while the hero it opens lives inside main;
 * this is the one flag they share
 */
const OpeningProvider = ({ children }: { children: ReactNode }) => {
  const { SPLASH } = useForge()

  // States
  const [opened, setOpened] = useState(!SPLASH.enabled)

  // Hooks
  const open = useCallback(() => setOpened(true), [])
  const value = useMemo(() => ({ opened, open }), [opened, open])

  return <OpeningContext.Provider value={value}>{children}</OpeningContext.Provider>
}

const useOpening = () => useContext(OpeningContext)




/**
 * Loads Motion's animation, gesture, drag and layout features for the block's m
 * components. Under reduced motion, Motion drops every movement and keeps only the fades
 */
const MotionProvider = ({ children }: { children: ReactNode }) => {
  const { REDUCED } = useForge()
  const reduced = REDUCED === true

  return (
    <LazyMotion features={domMax}>
      <MotionConfig reducedMotion={reduced ? 'always' : 'user'}>{children}</MotionConfig>
    </LazyMotion>
  )
}





type WorkshopLightProps = {
  reduceMotion: boolean
  finePointer: boolean

  // The window stays shut until this turns true, then the beam opens
  lit: boolean
}

// One triangle that covers the screen, built from the vertex index, so no buffers are needed
const VERTEX = `#version 300 es
void main() {
  vec2 p = vec2((gl_VertexID << 1) & 2, gl_VertexID & 2);
  gl_Position = vec4(p * 2.0 - 1.0, 0.0, 1.0);
}`

/**
 * Window light in a dark workshop. Coordinates are scaled by the shorter side, so the beam keeps its
 * shape on a wide desktop and a tall phone alike; the beam always enters from above the top-left
 */
const FRAGMENT = `#version 300 es
precision highp float;

uniform vec2 uRes;
uniform float uTime;
uniform vec2 uMouse;
uniform vec3 uBase;
uniform vec3 uLight;
uniform float uIntensity;
uniform float uDust;
uniform float uGrain;
uniform float uCursor;
uniform float uReveal;

out vec4 fragColor;

float hash(vec2 p) {
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}

float noise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), u.x), mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x), u.y);
}

float fbm(vec2 p) {
  float v = 0.0;
  float a = 0.5;
  for (int i = 0; i < 4; i++) {
    v += a * noise(p);
    p = p * 2.03 + vec2(1.7, 9.2);
    a *= 0.5;
  }
  return v;
}

void main() {
  vec2 frag = gl_FragCoord.xy;
  vec2 uv = frag / uRes;
  float unit = min(uRes.x, uRes.y);
  vec2 p = frag / unit;
  vec2 size = uRes / unit;
  vec2 mouse = uMouse * size;
  float t = uTime;

  // The beam: from a window above the top-left, falling down and to the right, swaying very slowly
  float sway = sin(t * 0.07) * 0.035 + (uMouse.x - 0.5) * 0.08 * uCursor;
  vec2 dir = normalize(vec2(0.62 + sway, -1.0));
  vec2 origin = vec2(size.x * 0.08, size.y + 0.32);
  vec2 d = p - origin;
  float along = dot(d, dir);
  float across = dot(d, vec2(-dir.y, dir.x));
  float width = 0.2 + along * 0.24;
  // On load the shutters open: the beam starts as a sliver and widens to full, brightening as it goes
  float open = smoothstep(0.0, 1.0, uReveal);
  float reach = width * mix(0.04, 1.0, open);
  float shape = smoothstep(reach, reach * 0.3, abs(across)) * smoothstep(0.0, 0.35, along) * exp(-along * 0.5) * open;

  // The window's mullion and transom leave soft shadow bars inside the light
  float a = across / width;
  shape *= 1.0 - 0.5 * smoothstep(0.07, 0.0, abs(a));
  shape *= 1.0 - 0.35 * smoothstep(0.05, 0.0, abs(along - 0.85));

  // Haze, shafts and dust only exist inside the light, so pixels outside it skip that work entirely
  float beam = 0.0;
  float dust = 0.0;

  if (shape > 0.001) {
  // Drifting haze and long shafts give the light some body
  float haze = fbm(p * vec2(2.2, 3.0) + vec2(t * 0.03, -t * 0.045));
  float shafts = noise(vec2(across * 13.0, t * 0.12));
  beam = shape * (0.5 + 0.9 * haze) * (0.72 + 0.5 * shafts);

  // Dust motes, seen only where the light catches them
  for (int l = 0; l < 2; l++) {
    float fl = float(l);
    float scale = 22.0 + fl * 16.0;
    vec2 q = p * scale;
    q.y -= t * (0.35 + fl * 0.2);
    q.x += sin(t * 0.25 + fl * 2.0 + q.y * 0.08) * 0.6;
    vec2 id = floor(q);
    vec2 f = fract(q) - 0.5;
    float h = hash(id + fl * 13.1);
    vec2 offset = vec2(hash(id + 3.1), hash(id + 7.7)) - 0.5;
    float r = length(f - offset * 0.7);
    float twinkle = 0.55 + 0.45 * sin(t * (0.8 + h * 2.0) + h * 30.0);
    dust += step(0.86, h) * smoothstep(mix(0.05, 0.12, h), 0.0, r) * twinkle * (1.0 - fl * 0.35);
  }
  dust *= smoothstep(0.02, 0.35, shape);
  }

  // A faint warm glow follows the pointer, like a work lamp being moved
  vec2 m = p - mouse;
  float glow = exp(-dot(m, m) * 7.0) * uCursor;

  vec3 col = uBase + uLight * (beam * uIntensity + dust * uDust * 0.5 + glow * 0.05);

  // Corners fall off, and grain breaks up banding in the near-black
  col *= mix(0.72, 1.0, smoothstep(1.25, 0.35, length((uv - 0.5) * vec2(1.2, 1.0))));
  col += (hash(frag + fract(t * 7.3) * 91.0) - 0.5) * uGrain;

  fragColor = vec4(col, 1.0);
}`

const compile = (gl: WebGL2RenderingContext, type: number, source: string) => {
  const shader = gl.createShader(type)

  if (!shader) return null

  gl.shaderSource(shader, source)
  gl.compileShader(shader)

  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    gl.deleteShader(shader)

    return null
  }

  return shader
}

/**
 * Raw WebGL2 rather than three: one full-screen pass needs no scene graph. It pauses off screen and in
 * a hidden tab, draws one still frame under reduced motion, and leaves the CSS beam behind it on failure
 */
const WorkshopLight = ({ reduceMotion, finePointer, lit }: WorkshopLightProps) => {
  const { INTRO, SHADER } = useForge()

  // Refs
  const canvasRef = useRef< HTMLCanvasElement >(null)

  /**
   * Read by the render loop rather than passed to the setup effect, so a flag settling after hydration
   * or the window opening never tears down and recompiles the WebGL program
   */
  const flagsRef = useRef({ reduceMotion, finePointer, lit })
  const syncRef = useRef<() => void>(() => {})

  useEffect(() => {
    flagsRef.current = { reduceMotion, finePointer, lit }
    syncRef.current()
  }, [reduceMotion, finePointer, lit])

  useEffect(() => {
    const canvas = canvasRef.current

    if (!canvas) return

    const flags = flagsRef
    let teardown = () => {}

    // Builds everything the beam needs; run again if the browser restores a lost context
    const setup = () => {
      const gl = canvas.getContext('webgl2', { antialias: false, alpha: false, powerPreference: 'low-power' })

      if (!gl) return () => {}

      const vertex = compile(gl, gl.VERTEX_SHADER, VERTEX)
      const fragment = compile(gl, gl.FRAGMENT_SHADER, FRAGMENT)
      const program = gl.createProgram()
      const vao = gl.createVertexArray()

      if (!vertex || !fragment || !program) return () => {}

      gl.attachShader(program, vertex)
      gl.attachShader(program, fragment)
      gl.linkProgram(program)

      if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
        return () => {}
      }

      gl.useProgram(program)
      gl.bindVertexArray(vao)

      const at = (name: string) => gl.getUniformLocation(program, name)
      const uRes = at('uRes')
      const uTime = at('uTime')
      const uMouse = at('uMouse')
      const uReveal = at('uReveal')
      const uCursor = at('uCursor')

      gl.uniform3fv(at('uBase'), SHADER.base)
      gl.uniform3fv(at('uLight'), SHADER.light)
      gl.uniform1f(at('uIntensity'), SHADER.intensity)
      gl.uniform1f(at('uDust'), SHADER.dust)
      gl.uniform1f(at('uGrain'), SHADER.grain)

      // Pointer in 0–1 of the canvas, y up; eased every frame so the light moves like it has weight
      const target = { x: 0.3, y: 0.7 }
      const mouse = { ...target }
      const rect = { left: 0, top: 0, width: 1, height: 1 }
      let frame = 0
      let visible = true
      let last = performance.now()
      let time = 0
      let openedAt: number | null = null

      const resize = () => {
        const scale = Math.min(window.devicePixelRatio, 1.5) * SHADER.resolution
        const width = Math.max(1, Math.round(canvas.clientWidth * scale))
        const height = Math.max(1, Math.round(canvas.clientHeight * scale))

        if (canvas.width !== width || canvas.height !== height) {
          canvas.width = width
          canvas.height = height
          gl.viewport(0, 0, width, height)
        }

        gl.uniform2f(uRes, width, height)
      }

      // Re-read on resize, and on the next pointer move after a scroll, so scrolling itself never forces a layout read
      let stale = false

      const measure = () => {
        const box = canvas.getBoundingClientRect()

        stale = false

        rect.left = box.left
        rect.top = box.top
        rect.width = box.width || 1
        rect.height = box.height || 1
      }

      const markStale = () => {
        stale = true
      }

      const draw = (now: number) => {
        const { reduceMotion: still, finePointer: fine, lit: isLit } = flags.current

        time += Math.min(now - last, 50) * 0.001 * SHADER.speed
        last = now
        mouse.x += (target.x - mouse.x) * 0.04
        mouse.y += (target.y - mouse.y) * 0.04

        // The beam opens from the moment the hero is lit, not from page load
        if (isLit && openedAt === null) openedAt = time

        const opening = openedAt === null ? 0 : (time - openedAt) / (INTRO.beam * SHADER.speed)

        gl.uniform1f(uTime, still ? 12 : time)
        gl.uniform1f(uReveal, !INTRO.enabled || still ? 1 : Math.min(1, opening))
        gl.uniform1f(uCursor, fine && !still ? SHADER.cursor : 0)
        gl.uniform2f(uMouse, mouse.x, mouse.y)
        gl.drawArrays(gl.TRIANGLES, 0, 3)
      }

      const loop = (now: number) => {
        draw(now)
        frame = requestAnimationFrame(loop)
      }

      const stop = () => {
        cancelAnimationFrame(frame)
        frame = 0
      }

      // Runs only while the hero is lit, on screen and in a visible tab; reduced motion gets one still frame
      const sync = () => {
        const { reduceMotion: still, lit: isLit } = flags.current
        const run = isLit && !still && visible && !document.hidden

        if (run && !frame) {
          last = performance.now()
          frame = requestAnimationFrame(loop)
        } else if (!run && frame) {
          stop()
        }

        if (!run) draw(performance.now())
      }

      const handlePointer = (event: PointerEvent) => {
        if (!flags.current.finePointer || flags.current.reduceMotion) return

        if (stale) measure()

        target.x = (event.clientX - rect.left) / rect.width
        target.y = 1 - (event.clientY - rect.top) / rect.height
      }

      const resizeObserver = new ResizeObserver(() => {
        resize()
        measure()

        if (!frame) draw(performance.now())
      })

      const viewObserver = new IntersectionObserver(([entry]) => {
        visible = entry.isIntersecting
        sync()
      })

      resize()
      measure()
      draw(performance.now())
      canvas.dataset.ready = 'true'
      syncRef.current = sync
      sync()

      resizeObserver.observe(canvas)
      viewObserver.observe(canvas)
      document.addEventListener('visibilitychange', sync)
      window.addEventListener('scroll', markStale, { passive: true })
      window.addEventListener('pointermove', handlePointer, { passive: true })

      return () => {
        stop()
        syncRef.current = () => {}
        resizeObserver.disconnect()
        viewObserver.disconnect()
        document.removeEventListener('visibilitychange', sync)
        window.removeEventListener('scroll', markStale)
        window.removeEventListener('pointermove', handlePointer)
        gl.deleteVertexArray(vao)
        gl.deleteProgram(program)
        gl.deleteShader(vertex)
        gl.deleteShader(fragment)
      }
    }

    // A GPU reset or a backgrounded mobile tab can drop the context; keep it restorable and rebuild then
    const handleLost = (event: Event) => {
      event.preventDefault()
      teardown()
      teardown = () => {}
    }

    const handleRestored = () => {
      teardown = setup()
    }

    teardown = setup()
    canvas.addEventListener('webglcontextlost', handleLost)
    canvas.addEventListener('webglcontextrestored', handleRestored)

    return () => {
      teardown()
      canvas.removeEventListener('webglcontextlost', handleLost)
      canvas.removeEventListener('webglcontextrestored', handleRestored)
    }
  }, [])

  return (
    <div aria-hidden className='pointer-events-none absolute inset-0 -z-10 overflow-hidden'>
      <div className='fg-light-fallback absolute inset-0' />
      <canvas ref={canvasRef} className='fg-light-canvas absolute inset-0 size-full' />
    </div>
  )
}






// Each headline line rises out of its own mask, 0.12s after the one above
const lineReveal = (index: number, go: boolean) => ({
  initial: { y: '108%' },
  animate: { y: go ? '0%' : '108%' },
  transition: { delay: 0.2 + index * 0.12, duration: 0.8, ease: EASE_OUT }
})

const fadeUp = (delay: number, go: boolean) => ({
  initial: { opacity: 0, y: 14 },
  animate: go ? { opacity: 1, y: 0 } : { opacity: 0, y: 14 },
  transition: { delay, duration: 0.6, ease: EASE_OUT }
})

/**
 * A headline line that rolls letter by letter when its text changes: old letters lift out, new ones rise
 * in. Each letter is also its own hover target, knocked down like a nail being driven
 */
const RollingLine = ({ text, delay }: { text: string; delay: number }) => {
  return (
    <AnimatePresence mode='wait' initial={false}>
      <m.span key={text} className='inline-block whitespace-nowrap'>
        {text.split('').map((char, index) => (
          <m.span
            key={`${char}-${index}`}
            initial={{ y: '110%' }}
            animate={{ y: '0%', transition: { delay: delay + index * 0.03, duration: 0.5, ease: EASE_OUT } }}
            exit={{ y: '-110%', transition: { delay: index * 0.02, duration: 0.26, ease: [0.55, 0, 1, 0.45] } }}
            className='inline-block'
          >
            {/* A plain space collapses to zero width when it's the sole content of an inline-block;
                a non-breaking space survives that whitespace trimming. */}
            {char === ' ' ? ' ' : <span className='fg-letter'>{char}</span>}
          </m.span>
        ))}
      </m.span>
    </AnimatePresence>
  )
}

type HeroCopyProps = {
  // The three title lines for the chosen job; the last is set in the accent
  lines: string[]

  // False while the splash is still forging the logo; the copy holds hidden until it hands over
  go: boolean
}

const HeroCopyBase = ({ lines, go }: HeroCopyProps) => {
  const { COPY } = useForge()

  // Vars
  const lastLine = lines.length - 1

  return (
    <div className='relative max-w-[600px]'>
      <m.p
        {...fadeUp(0.1, go)}
        className='font-fg-mono text-fg-grey flex items-center gap-3 text-[11.5px] tracking-[0.22em] uppercase'
      >
        <span aria-hidden className='bg-fg-accent h-px w-7' />
        {COPY.eyebrow}
      </m.p>

      <h1 className='fg-display text-fg-ink mt-6 lg:[@media(max-height:900px)]:mt-4'>
        <span className='sr-only'>{lines.join(' ')}</span>
        {lines.map((line, index) => (
          <span key={index} aria-hidden className='fg-mask block'>
            <m.span {...lineReveal(index, go)} className={cn('block', index === lastLine && 'text-fg-accent')}>
              <RollingLine text={line} delay={index * 0.09} />
            </m.span>
          </span>
        ))}
      </h1>

      <m.p
        {...fadeUp(0.9, go)}
        className='text-fg-grey mt-7 max-w-[30rem] text-[16px] leading-[1.6] text-pretty sm:text-[17px] lg:[@media(max-height:900px)]:mt-5'
      >
        {COPY.subtext}
      </m.p>

      <m.div
        {...fadeUp(1.02, go)}
        className='mt-9 flex flex-wrap items-center gap-2.5 xl:gap-3 lg:[@media(max-height:900px)]:mt-7'
      >
        <a
          href={COPY.primary.href}
          className='fg-focus fg-sheen group bg-fg-accent text-fg-on-accent hover:bg-fg-accent-deep relative inline-flex h-[52px] items-center gap-2.5 overflow-hidden rounded-[16px] pr-4 pl-5 text-[15px] font-semibold transition-[background-color,translate,box-shadow] duration-300 ease-(--fg-ease) hover:-translate-y-0.5 hover:shadow-[0_14px_30px_-14px_rgba(255,129,77,0.7)] motion-reduce:hover:translate-y-0 xl:pr-5 xl:pl-6'
        >
          <span className='relative'>{COPY.primary.label}</span>
          <ArrowRight
            aria-hidden
            className='relative size-[18px] transition-transform duration-300 ease-(--fg-ease) group-hover:translate-x-[5px]'
          />
        </a>
        <a
          href={COPY.secondary.href}
          className='fg-focus border-fg-ink/45 text-fg-ink hover:bg-fg-ink hover:text-fg-page hover:border-fg-ink inline-flex h-[52px] items-center rounded-[16px] border px-5 text-[15px] font-medium transition-colors duration-300 ease-(--fg-ease) xl:px-6'
        >
          {COPY.secondary.label}
        </a>
      </m.div>
    </div>
  )
}


const HeroCopy = memo(HeroCopyBase)




// Icons used for the trust row, in order; cycles if there are more items than icons
const TRUST_ICONS: LucideIcon[] = [BadgeCheck, ShieldCheck, Headphones]

const TrustRowBase = ({ go }: { go: boolean }) => {
  const { COPY } = useForge()

  if (COPY.trust.length === 0) return null

  return (
    <m.ul {...fadeUp(1.15, go)} className='mt-8 flex flex-wrap items-center gap-x-6 gap-y-2.5'>
      {COPY.trust.map((item, index) => {
        const Icon = TRUST_ICONS[index % TRUST_ICONS.length]

        return (
          <li key={item} className='text-fg-grey flex items-center gap-2 text-[13px]'>
            <Icon aria-hidden className='text-fg-accent size-4 shrink-0' strokeWidth={1.9} />
            {item}
          </li>
        )
      })}
    </m.ul>
  )
}

const TrustRow = memo(TrustRowBase)






type ProjectPickerProps = {
  active: ProjectId

  // The tool being pointed at on the board: every job that uses it shows a dot
  tool: ToolId | null
  onPick: (id: ProjectId) => void

  // Hovering a job previews its kit on the board without choosing it
  onPeek: (id: ProjectId | null) => void
}

// A radio group: one tab stop, arrow keys move the choice
const ProjectPicker = ({ active, tool, onPick, onPeek }: ProjectPickerProps) => {
  const { COPY, PROJECTS } = useForge()

  // Refs
  const buttonRefs = useRef<(HTMLButtonElement | null)[]>([])

  // Vars
  const activeIndex = PROJECTS.findIndex(project => project.id === active)

  // Pointing at the chosen job ends any preview; pointing at another one previews it
  const handlePointerEnter = (event: ReactPointerEvent< HTMLButtonElement >, id: ProjectId) => {
    if (event.pointerType === 'mouse') onPeek(id === active ? null : id)
  }

  const handleKeyDown = (event: ReactKeyboardEvent< HTMLDivElement >) => {
    const step = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[event.key]

    if (!step) return

    event.preventDefault()

    const next = (activeIndex + step + PROJECTS.length) % PROJECTS.length

    onPick(PROJECTS[next].id)
    buttonRefs.current[next]?.focus()
  }

  return (
    <div className='flex flex-col gap-2.5 2xl:flex-row 2xl:items-center 2xl:justify-between'>
      <p className='font-fg-mono text-fg-grey shrink-0 text-[10.5px] tracking-[0.2em] uppercase'>{COPY.picker}</p>
      <div
        role='radiogroup'
        aria-label={COPY.picker}
        onKeyDown={handleKeyDown}
        onPointerLeave={() => onPeek(null)}
        className='fg-picker flex [scrollbar-width:none] gap-1 overflow-x-auto rounded-[14px] p-1'
      >
        {PROJECTS.map((project, index) => {
          const isActive = project.id === active
          const Icon = project.icon
          const usesTool = Boolean(tool) && project.id !== 'all' && project.tools.includes(tool as ToolId)

          return (
            <button
              key={project.id}
              ref={node => {
                buttonRefs.current[index] = node
              }}
              type='button'
              role='radio'
              aria-checked={isActive}
              tabIndex={isActive ? 0 : -1}
              onClick={() => onPick(project.id)}
              onPointerEnter={event => handlePointerEnter(event, project.id)}
              className={cn(
                'fg-focus relative flex min-h-11 flex-1 shrink-0 cursor-pointer items-center justify-center gap-2 rounded-[10px] px-3.5 py-2 text-[13px] font-medium transition-colors duration-300',
                isActive ? 'text-fg-on-accent' : 'text-fg-ink/70 hover:text-fg-ink'
              )}
            >
              {isActive && (
                <m.span
                  layoutId='fg-picker-pill'
                  transition={{ type: 'spring', stiffness: 380, damping: 32 }}
                  className='bg-fg-accent absolute inset-0 rounded-[10px]'
                />
              )}
              <Icon aria-hidden className='relative size-4 shrink-0' strokeWidth={1.9} />
              <span className='relative min-w-0 text-center leading-snug'>{project.label}</span>
              <AnimatePresence>
                {usesTool && (
                  <m.span
                    aria-hidden
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    exit={{ scale: 0 }}
                    transition={{ type: 'spring', stiffness: 500, damping: 28 }}
                    className={cn(
                      'absolute top-1.5 right-1.5 size-1.5 rounded-full',
                      isActive ? 'bg-fg-on-accent' : 'bg-fg-accent'
                    )}
                  />
                )}
              </AnimatePresence>
            </button>
          )
        })}
      </div>
    </div>
  )
}







type BoardToolProps = {
  id: ToolId
  inKit: boolean
  active: boolean

  // Position in the kit, so the tools lift one after another rather than all at once
  order: number
  reduceMotion: boolean
  onToggle: (id: ToolId) => void
  onActive: (id: ToolId | null) => void
}


const LIFT_SPRING = { type: 'spring', stiffness: 260, damping: 24, mass: 0.7 } as const

/**
 * A tool cut out of the board photo and laid exactly over its own pixels. Out of the kit it is
 * invisible and the dimmed photo shows through; in the kit it lifts off the bench under the lamp
 */
const BoardToolBase = ({ id, inKit, active, order, reduceMotion, onToggle, onActive }: BoardToolProps) => {
  const { CATEGORIES, TOOLS, TOOL_IDS, toolImage, BOARD } = useForge()

  // Largest tool first: a tool's place in this list is how far up the stack it sits
  const BY_SIZE = [...TOOL_IDS].sort((a, b) => TOOLS[b].box[2] * TOOLS[b].box[3] - TOOLS[a].box[2] * TOOLS[a].box[3])

  // Vars
  const tool = TOOLS[id]
  const [left, top, width, height] = tool.box
  const labelBelow = top < 14

  // The tool's centre feeds the lamp shadow in index.css, so each shadow falls away from the light
  const style = {
    left: `${left}%`,
    top: `${top}%`,
    width: `${width}%`,
    height: `${height}%`,
    '--tx': left + width / 2,
    '--ty': top + height / 2,

    /**
     * Smaller tools stack above larger ones, so a tool lying inside a bigger one's box still takes the
     * click; the pointed-at tool sits above all of them, so its label is never drawn under a neighbour
     */
    zIndex: active ? 40 : 11 + BY_SIZE.indexOf(id)
  } as CSSProperties

  const lifted = inKit && !reduceMotion

  // The kit lifts one tool after another rather than all at once
  const delay = inKit && !reduceMotion ? order * 0.06 : 0
  const opacity = inKit || active ? 1 : 0
  const target = { opacity: active ? 1 : opacity, y: lifted ? -BOARD.lift : 0, scale: lifted ? BOARD.liftScale : 1 }
  const transition = { opacity: { duration: 0.35, delay, ease: EASE_OUT }, default: { ...LIFT_SPRING, delay } }

  return (
    <button
      type='button'
      aria-pressed={inKit}
      aria-label={tool.name}
      onClick={() => onToggle(id)}
      onPointerEnter={() => onActive(id)}
      onPointerLeave={() => onActive(null)}
      onFocus={() => onActive(id)}
      onBlur={() => onActive(null)}
      style={style}
      className="fg-tool fg-focus absolute cursor-pointer rounded-[10px] transition-[scale] duration-150 after:absolute after:-inset-2 after:content-[''] active:scale-[0.97]"
    >
      <m.img
        src={toolImage(id)}
        alt=''
        draggable={false}
        decoding='async'
        fetchPriority='low'
        initial={false}
        animate={target}
        transition={transition}
        className={cn('pointer-events-none size-full select-none', inKit ? 'fg-lifted' : 'fg-preview')}
      />

      <AnimatePresence>
        {active && (
          <m.span
            initial={{ opacity: 0, y: labelBelow ? -4 : 4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2, ease: EASE_OUT }}
            className={cn(
              'fg-tag pointer-events-none absolute left-1/2 z-30 flex -translate-x-1/2 items-center gap-2 rounded-full py-1.5 pr-3 pl-1.5 whitespace-nowrap',
              labelBelow ? 'top-[calc(100%+8px)]' : 'bottom-[calc(100%+8px)]'
            )}
          >
            <span
              className={cn(
                'grid size-5 place-items-center rounded-full',
                inKit ? 'bg-fg-accent text-fg-on-accent' : 'text-fg-ink bg-white/12'
              )}
            >
              {inKit ? <Check className='size-3' strokeWidth={3} /> : <Plus className='size-3' strokeWidth={3} />}
            </span>
            <span className='text-fg-ink text-[12.5px] font-semibold'>{tool.name}</span>
            <span className='font-fg-mono text-fg-grey text-[9.5px] tracking-[0.14em] uppercase'>
              {inKit ? 'In kit' : CATEGORIES[tool.category].label}
            </span>
          </m.span>
        )}
      </AnimatePresence>
    </button>
  )
}


const BoardTool = memo(BoardToolBase)







type KitBoardProps = {
  project: ProjectId
  kit: ToolId[]

  // A job whose kit is shown while its tab is hovered, before it is chosen
  preview: ProjectType | null
  active: ToolId | null
  finePointer: boolean
  reduceMotion: boolean
  onToggle: (id: ToolId) => void
  onActive: (id: ToolId | null) => void

  // False while the splash is on; the bench photo comes up whole once it turns true
  opened: boolean
}

const RULER_MARKS = Array.from({ length: 11 }, (_, index) => index * 10)

const KitBoard = ({ project, kit, preview, active, finePointer, reduceMotion, onToggle, onActive, opened }: KitBoardProps) => {
  const { COPY, TOOLS, TOOL_IDS, ASSETS, BOARD, INTRO } = useForge()

  // Tools in reading order, top to bottom then left to right, so the Tab key moves across the bench naturally
  const ORDER = [...TOOL_IDS].sort((a, b) => TOOLS[a].box[1] - TOOLS[b].box[1] || TOOLS[a].box[0] - TOOLS[b].box[0])

  const BOARD_STYLE = {
    '--lx': BOARD.lampRest.x,
    '--ly': BOARD.lampRest.y,
    '--fg-reach': `${BOARD.shadowReach / 100}px`
  } as CSSProperties

  // Refs
  const boardRef = useRef< HTMLDivElement >(null)
  const frameRef = useRef(0)
  const lampRef = useRef({ x: BOARD.lampRest.x, y: BOARD.lampRest.y })

  // Vars

  // Under All tools the photo stays in full light until something is picked; then it dims like any job
  const bright = (preview ? preview.id : project) === 'all' && kit.length === 0

  useEffect(() => () => cancelAnimationFrame(frameRef.current), [])

  // The lamp is written once per frame at most, however fast the pointer events arrive
  const moveLamp = (x: number, y: number) => {
    lampRef.current = { x, y }

    if (frameRef.current) return

    frameRef.current = requestAnimationFrame(() => {
      frameRef.current = 0
      boardRef.current?.style.setProperty('--lx', String(lampRef.current.x))
      boardRef.current?.style.setProperty('--ly', String(lampRef.current.y))
    })
  }

  // The lamp follows the pointer through two CSS variables, so moving it never renders React
  const handlePointerMove = (event: ReactPointerEvent< HTMLDivElement >) => {
    if (!finePointer || reduceMotion) return

    const rect = event.currentTarget.getBoundingClientRect()

    moveLamp(((event.clientX - rect.left) / rect.width) * 100, ((event.clientY - rect.top) / rect.height) * 100)
  }

  const handlePointerLeave = () => {
    moveLamp(BOARD.lampRest.x, BOARD.lampRest.y)
  }

  return (
    <div className='fg-mat relative rounded-[22px] p-2 pt-7 pl-7 sm:p-2.5 sm:pt-8 sm:pl-8'>
      {/* Cutting-mat rulers along the top and left edge */}
      <div aria-hidden className='fg-ruler-x absolute top-2.5 right-2.5 left-8 h-5 sm:left-[42px]'>
        {RULER_MARKS.map(mark => (
          <span key={mark} className='absolute -translate-x-1/2' style={{ left: `${mark}%` }}>
            {mark / 10}
          </span>
        ))}
      </div>
      <div aria-hidden className='fg-ruler-y absolute top-8 bottom-2.5 left-2.5 w-5 sm:top-[42px]'>
        {RULER_MARKS.filter(mark => mark < 100).map(mark => (
          <span key={mark} className='absolute -translate-y-1/2' style={{ top: `${mark}%` }}>
            {mark / 10}
          </span>
        ))}
      </div>

      <div
        ref={boardRef}
        onPointerMove={handlePointerMove}
        onPointerLeave={handlePointerLeave}
        style={BOARD_STYLE}
        data-bright={bright || undefined}
        className='fg-board relative isolate aspect-[1600/1066] w-full overflow-hidden rounded-[14px]'
      >
        {/**
         * The whole bench pulls into focus at once, from a little larger and softer. It starts at a
         * sliver of opacity rather than none, so the browser can count it as the largest paint early
         */}
        {ASSETS.board && (
        <m.img
          initial={
            INTRO.enabled && !reduceMotion
              ? { opacity: 0.01, scale: INTRO.scale, filter: `blur(${INTRO.blur}px)` }
              : false
          }
          animate={
            opened || !INTRO.enabled
              ? { opacity: 1, scale: 1, filter: 'blur(0px)' }
              : { opacity: 0.01, scale: INTRO.scale, filter: `blur(${INTRO.blur}px)` }
          }
          transition={{ delay: INTRO.delay, duration: reduceMotion ? 0.4 : INTRO.reveal, ease: EASE_OUT }}
          src={ASSETS.board.large}
          srcSet={`${ASSETS.board.small} 960w, ${ASSETS.board.large} 1600w`}
          sizes='(min-width: 1024px) 55vw, calc(100vw - 104px)'
          alt={ASSETS.board.alt}
          width={ASSETS.board.width}
          height={ASSETS.board.height}
          fetchPriority='high'
          decoding='async'
          className='fg-bench-photo absolute inset-0 size-full object-cover'
        />
        )}

        {/* Everything the job doesn't need falls into shadow; the kit is drawn back on top at full light */}
        <m.div
          aria-hidden
          initial={false}
          animate={{ opacity: bright ? 0 : kit.length ? BOARD.dim : 0.12 }}
          transition={{ duration: 0.5, ease: EASE_OUT }}
          className='absolute inset-0 bg-[#0b0a09]'
        />
        <div aria-hidden className='fg-lamp pointer-events-none absolute inset-0' />

        {/* A band of light passes over the bench whenever the project changes */}
        {!reduceMotion && (
          <AnimatePresence initial={false}>
            <m.div
              key={project}
              aria-hidden
              initial={{ x: '-60%', opacity: 0.9 }}
              animate={{ x: '160%', opacity: 0 }}
              transition={{ duration: 1.1, ease: EASE_OUT }}
              className='fg-sweep pointer-events-none absolute inset-y-0 left-0 z-[24] w-1/2'
            />
          </AnimatePresence>
        )}

        {ORDER.map(id => (
          <BoardTool
            key={id}
            id={id}
            inKit={kit.includes(id)}
            active={active === id}
            order={kit.indexOf(id)}
            reduceMotion={reduceMotion}
            onToggle={onToggle}
            onActive={onActive}
          />
        ))}

        <AnimatePresence>
          {preview && (
            <m.p
              initial={{ opacity: 0, y: -6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              transition={{ duration: 0.2, ease: EASE_OUT }}
              className='font-fg-mono bg-fg-ink text-fg-page pointer-events-none absolute top-3 right-3 z-30 flex items-center gap-2 rounded-full px-3 py-1.5 text-[10px] tracking-[0.14em] uppercase'
            >
              <Eye aria-hidden className='size-3.5' />
              Preview · {preview.label} · {preview.tools.length} tools
            </m.p>
          )}
        </AnimatePresence>

        <AnimatePresence mode='wait' initial={false}>
          {opened && (
            <m.p
              key='hint'
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3, ease: EASE_OUT }}
              className='font-fg-mono pointer-events-none absolute bottom-3 left-3 z-[60] hidden items-center gap-2 rounded-full bg-black/45 px-3 py-1.5 text-[10px] tracking-[0.14em] text-white/75 uppercase backdrop-blur-sm sm:flex'
            >
              <MousePointerClick aria-hidden className='size-3.5' />
              {COPY.hint}
            </m.p>
          )}
        </AnimatePresence>
      </div>
    </div>
  )
}







type KitDockProps = {
  project: ProjectType
  kit: ToolId[]
  customised: boolean
  onRemove: (id: ToolId) => void
  onReset: () => void
}

/**
 * The kit as a shopping list: what the board lifted, editable from here too, with the cart button
 * counting along. No prices, because the block has none it could vouch for
 */
const KitDockBase = ({ project, kit, customised, onRemove, onReset }: KitDockProps) => {
  const { TOOLS, toolImage } = useForge()

  // Vars
  const count = kit.length
  const label = `${count} ${count === 1 ? 'tool' : 'tools'}`

  return (
    <div className='fg-dock flex flex-col gap-4 rounded-[20px] p-3 sm:flex-row sm:items-center sm:gap-5 sm:pl-5'>
      <div className='min-w-0 shrink-0'>
        <p className='font-fg-mono text-fg-accent text-[10px] tracking-[0.18em] uppercase'>Your kit</p>
        {/* Read once per change; the rolling digits below are for the eye only */}
        <span className='sr-only' aria-live='polite'>
          {label} in your kit
        </span>
        <p aria-hidden className='text-fg-ink mt-1 flex items-center text-[15px] font-semibold'>
          {/* The count rolls like a tally counter as tools come and go */}
          <span className='relative inline-flex h-[1.25em] overflow-hidden tabular-nums'>
            <AnimatePresence mode='popLayout' initial={false}>
              <m.span
                key={count}
                initial={{ y: '100%' }}
                animate={{ y: '0%' }}
                exit={{ y: '-100%' }}
                transition={{ duration: 0.3, ease: EASE_OUT }}
                className='block'
              >
                {count}
              </m.span>
            </AnimatePresence>
          </span>
          &nbsp;{count === 1 ? 'tool' : 'tools'}&nbsp;·&nbsp;
          <span className='text-fg-grey truncate font-normal'>
            {project.id === 'all' ? 'Your picks' : customised ? 'Customised' : project.label}
          </span>
        </p>
      </div>

      <ul className='flex min-h-11 min-w-0 flex-1 [scrollbar-width:none] items-center gap-1 overflow-x-auto'>
        <AnimatePresence initial={false} mode='popLayout'>
          {kit.map(id => (
            <m.li
              key={id}
              layout
              initial={{ opacity: 0, scale: 0.6 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.6 }}
              transition={{ duration: 0.3, ease: EASE_OUT }}
              className='shrink-0'
            >
              <button
                type='button'
                onClick={() => onRemove(id)}
                aria-label={`Remove ${TOOLS[id].name} from your kit`}
                title={TOOLS[id].name}
                className="fg-focus group relative grid size-9 cursor-pointer place-items-center rounded-[10px] bg-white/[0.06] transition-colors after:absolute after:-inset-1 after:content-[''] hover:bg-white/[0.12]"
              >
                <img
                  src={toolImage(id)}
                  alt=''
                  width={24}
                  height={24}
                  loading='lazy'
                  decoding='async'
                  className='size-6 object-contain'
                />
                <span className='bg-fg-ink text-fg-page absolute -top-1 -right-1 grid size-4 scale-0 place-items-center rounded-full transition-transform duration-200 group-hover:scale-100 group-focus-visible:scale-100'>
                  <X aria-hidden className='size-2.5' strokeWidth={3} />
                </span>
              </button>
            </m.li>
          ))}
        </AnimatePresence>
        {count === 0 && <li className='text-fg-grey text-[13px]'>Tap tools on the bench to build a kit.</li>}
      </ul>

      <div className='flex shrink-0 items-center gap-2'>
        {customised && (
          <button
            type='button'
            onClick={onReset}
            aria-label={`Reset to the ${project.label} kit`}
            className='fg-focus text-fg-grey hover:text-fg-ink grid size-11 cursor-pointer place-items-center rounded-[12px] transition-colors'
          >
            <RotateCcw aria-hidden className='size-4' />
          </button>
        )}
        <button
          type='button'
          disabled={count === 0}
          className='fg-focus fg-sheen group bg-fg-accent text-fg-on-accent hover:bg-fg-accent-deep relative inline-flex h-11 flex-1 cursor-pointer items-center justify-center gap-2 overflow-hidden rounded-[12px] px-5 text-[13.5px] font-semibold whitespace-nowrap transition-colors duration-300 ease-(--fg-ease) disabled:cursor-not-allowed disabled:opacity-40 sm:flex-none'
        >
          <ShoppingCart aria-hidden className='relative size-4' />
          <span className='relative'>Add kit to cart</span>
        </button>
      </div>
    </div>
  )
}


const KitDock = memo(KitDockBase)







type TopNavProps = {
  // True once the splash has handed over; the nav wordmark fades/animates in to replace it
  wordmarkVisible: boolean
}

/**
 * Sticky bar that picks up a frosted backdrop after NAV.frostAfter px of scroll. Its wordmark shares
 * a layoutId with the splash's forged wordmark, so Motion flies the splash straight into this slot
 */
const TopNav = ({ wordmarkVisible }: TopNavProps) => {
  const { BRAND, NAV, CATEGORIES, CATEGORY_ORDER } = useForge()

  // States
  const [menuOpen, setMenuOpen] = useState(false)
  const [categoriesOpen, setCategoriesOpen] = useState(false)

  // Hooks
  const frost = useMotionValue(0)

  useEffect(() => {
    const handleScroll = () => {
      animate(frost, window.scrollY > NAV.frostAfter ? 1 : 0, { duration: 0.3, ease: EASE_OUT })
    }

    handleScroll()
    window.addEventListener('scroll', handleScroll, { passive: true })

    return () => window.removeEventListener('scroll', handleScroll)
  }, [NAV.frostAfter, frost])

  const handleSearchSubmit = (event: FormEvent< HTMLFormElement >) => {
    const input = event.currentTarget.querySelector('input[name="q"]') as HTMLInputElement | null

    if (!input?.value.trim()) event.preventDefault()
  }

  const handleCategoriesBlur = (event: FocusEvent< HTMLButtonElement >) => {
    if (!event.currentTarget.parentElement?.contains(event.relatedTarget as Node | null)) setCategoriesOpen(false)
  }

  const closeMenu = (event: ReactMouseEvent< HTMLDivElement >) => {
    event.preventDefault()
    setMenuOpen(false)
  }

  return (
    <header className='fg-nav sticky top-0 z-50'>
      <m.div aria-hidden style={{ opacity: frost }} className='fg-nav-frost absolute inset-0' />

      <div className='wrap relative flex h-16 items-center justify-between gap-4 sm:h-[72px]'>
        <a href={BRAND.href} className='fg-focus shrink-0 overflow-hidden rounded-[8px]'>
          <m.span
            layoutId='fg-wordmark'
            style={{ opacity: wordmarkVisible ? 1 : 0 }}
            transition={{ opacity: { duration: 0.2 } }}
            className='text-fg-ink inline-block text-[20px] font-bold tracking-tight'
          >
            {BRAND.name}
          </m.span>
        </a>

        <nav aria-label='Primary' className='hidden items-center gap-1 lg:flex'>
          {NAV.links.map(link =>
            link.menu ? (
              <div key={link.label} className='relative'>
                <button
                  type='button'
                  onClick={() => setCategoriesOpen(open => !open)}
                  onBlur={handleCategoriesBlur}
                  aria-expanded={categoriesOpen}
                  className='fg-focus text-fg-ink/80 hover:text-fg-ink flex cursor-pointer items-center gap-1 rounded-[8px] px-3 py-2 text-[14px] font-medium transition-colors'
                >
                  {link.label}
                  <ChevronDown
                    aria-hidden
                    className={cn('size-3.5 transition-transform duration-200', categoriesOpen && 'rotate-180')}
                  />
                </button>
                <AnimatePresence>
                  {categoriesOpen && (
                    <m.div
                      initial={{ opacity: 0, y: -6 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -6 }}
                      transition={{ duration: 0.18, ease: EASE_OUT }}
                      className='fg-menu absolute top-full left-0 z-50 mt-2 grid w-[520px] grid-cols-2 gap-1 rounded-[16px] p-2'
                    >
                      {CATEGORY_ORDER.map(id => {
                        const category = CATEGORIES[id]
                        const Icon = category.icon

                        return (
                          <a
                            key={id}
                            href={category.href}
                            className='fg-focus flex items-start gap-3 rounded-[12px] p-3 transition-colors hover:bg-white/[0.06]'
                          >
                            <Icon aria-hidden className='text-fg-accent mt-0.5 size-5 shrink-0' strokeWidth={1.8} />
                            <span>
                              <span className='text-fg-ink block text-[13.5px] font-semibold'>{category.label}</span>
                              <span className='text-fg-grey mt-0.5 block text-[12px] leading-snug'>{category.blurb}</span>
                            </span>
                          </a>
                        )
                      })}
                    </m.div>
                  )}
                </AnimatePresence>
              </div>
            ) : (
              <a
                key={link.label}
                href={link.href}
                className='fg-focus text-fg-ink/80 hover:text-fg-ink rounded-[8px] px-3 py-2 text-[14px] font-medium transition-colors'
              >
                {link.label}
              </a>
            )
          )}
        </nav>

        <div className='flex items-center gap-1.5 sm:gap-2'>
          <form
            action={NAV.search.action}
            onSubmit={handleSearchSubmit}
            role='search'
            className='fg-search hidden items-center gap-2 rounded-[10px] px-3 py-2 md:flex'
          >
            <Search aria-hidden className='text-fg-grey size-4 shrink-0' />
            <input
              type='search'
              name='q'
              placeholder={NAV.search.placeholder}
              className='text-fg-ink placeholder:text-fg-grey w-40 bg-transparent text-[13.5px] outline-none lg:w-56'
            />
          </form>

          <a
            href={NAV.account.href}
            aria-label={NAV.account.label}
            className='fg-focus text-fg-ink/80 hover:text-fg-ink hover:bg-white/[0.06] grid size-10 shrink-0 cursor-pointer place-items-center rounded-[10px] transition-colors'
          >
            <User aria-hidden className='size-[18px]' />
          </a>
          <a
            href={NAV.cart.href}
            aria-label={NAV.cart.label}
            className='fg-focus text-fg-ink/80 hover:text-fg-ink hover:bg-white/[0.06] grid size-10 shrink-0 cursor-pointer place-items-center rounded-[10px] transition-colors'
          >
            <ShoppingCart aria-hidden className='size-[18px]' />
          </a>

          <button
            type='button'
            onClick={() => setMenuOpen(open => !open)}
            aria-label='Menu'
            aria-expanded={menuOpen}
            className='fg-focus text-fg-ink hover:bg-white/[0.06] grid size-10 shrink-0 cursor-pointer place-items-center rounded-[10px] transition-colors lg:hidden'
          >
            {menuOpen ? <X aria-hidden className='size-[18px]' /> : <Menu aria-hidden className='size-[18px]' />}
          </button>
        </div>
      </div>

      {menuOpen && <div onClick={closeMenu} aria-hidden className='fixed inset-0 z-40 bg-black/40 lg:hidden' />}

      <AnimatePresence>
        {menuOpen && (
          <m.nav
            aria-label='Primary'
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.22, ease: EASE_OUT }}
            className='fg-menu relative z-50 overflow-hidden lg:hidden'
          >
            <div className='wrap flex flex-col gap-1 py-3'>
              {NAV.links.map(link => (
                <a
                  key={link.label}
                  href={link.href}
                  className='fg-focus text-fg-ink/85 hover:text-fg-ink rounded-[8px] px-2 py-2.5 text-[15px] font-medium'
                >
                  {link.label}
                </a>
              ))}
            </div>
          </m.nav>
        )}
      </AnimatePresence>
    </header>
  )
}






// Small burst of sparks thrown from the strike point; purely decorative, never read by assistive tech
const SparkBurst = ({ count }: { count: number }) => {
  const sparks = useMemo(
    () =>
      Array.from({ length: count }, (_, index) => {
        const angle = (Math.PI * 2 * index) / count + Math.random() * 0.5
        const distance = 16 + Math.random() * 20

        return { x: Math.cos(angle) * distance, y: Math.sin(angle) * distance - 8 }
      }),
    [count]
  )

  return (
    <span aria-hidden className='pointer-events-none absolute top-1/2 left-1/2 z-10'>
      {sparks.map((spark, index) => (
        <m.span
          key={index}
          initial={{ x: 0, y: 0, opacity: 1, scale: 1 }}
          animate={{ x: spark.x, y: spark.y, opacity: 0, scale: 0 }}
          transition={{ duration: 0.5, ease: EASE_OUT }}
          className='bg-fg-accent absolute size-1 rounded-full'
        />
      ))}
    </span>
  )
}

/**
 * The forging splash: the brand name is struck into place one letter at a time, holds once finished,
 * then flies up into the nav's wordmark slot (a shared layoutId) and hands the hero over via open()
 */
const Splash = ({ reduceMotion }: { reduceMotion: boolean }) => {
  const { BRAND, SPLASH } = useForge()
  const { opened, open } = useOpening()

  // States
  const [visible, setVisible] = useState(false)
  const [struck, setStruck] = useState(0)

  // Refs
  const wordmarkRef = useRef< HTMLDivElement >(null)

  // Vars
  const letters = useMemo(() => BRAND.name.split(''), [BRAND.name])

  // Sized per letter count rather than a fixed vw, so a longer brand name never overflows the viewport
  const letterSize = `clamp(28px, ${Math.min(15, 72 / Math.max(letters.length, 1))}vw, 160px)`

  useEffect(() => {
    if (!SPLASH.enabled || letters.length === 0) {
      open()

      return
    }

    const tooNarrow = window.innerWidth < SPLASH.skipBelow
    const alreadySeen = SPLASH.oncePerSession && sessionStorage.getItem(SPLASH.storageKey) === 'true'

    if (tooNarrow || alreadySeen || reduceMotion) {
      open()

      return
    }

    setVisible(true)

    const timers: number[] = []

    letters.forEach((_, index) => {
      timers.push(
        window.setTimeout(() => setStruck(index + 1), (SPLASH.firstStrike + index * SPLASH.strikeEvery) * 1000)
      )
    })

    const lastStrike = SPLASH.firstStrike + Math.max(0, letters.length - 1) * SPLASH.strikeEvery
    const flightStart = lastStrike + SPLASH.hold

    timers.push(
      window.setTimeout(() => {
        if (wordmarkRef.current) {
          animate(wordmarkRef.current, { scale: 0.3, y: -160, opacity: 0.6 }, { duration: SPLASH.flight, ease: EASE_OUT })
        }

        window.setTimeout(() => {
          sessionStorage.setItem(SPLASH.storageKey, 'true')
          open()
        }, SPLASH.flight * 1000)
      }, flightStart * 1000)
    )

    return () => timers.forEach(id => window.clearTimeout(id))
    // Runs once: the splash's own timeline never restarts after mount
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  return (
    <AnimatePresence>
      {visible && !opened && (
        <m.div
          aria-hidden
          initial={{ opacity: 1 }}
          exit={{ opacity: 0, transition: { duration: 0.4, ease: EASE_OUT, delay: 0.1 } }}
          className='fg-splash fixed inset-0 z-[100] grid place-items-center'
        >
          <div ref={wordmarkRef} className='relative flex flex-col items-center'>
            <div className='relative flex'>
              {letters.map((char, index) => {
                const isStruck = index < struck

                return (
                  <span key={index} className='relative'>
                    <m.span
                      initial={{ opacity: 0, y: -14, filter: 'blur(6px)' }}
                      animate={
                        isStruck
                          ? { opacity: 1, y: 0, filter: 'blur(0px)' }
                          : { opacity: 0, y: -14, filter: 'blur(6px)' }
                      }
                      transition={{ duration: 0.22, ease: [0.6, 0, 0.4, 1] }}
                      style={{ fontSize: letterSize }}
                      className='fg-splash-letter text-fg-ink inline-block font-bold'
                    >
                      {/* See RollingLine's identical fix above: a lone space collapses to
                          zero width as the sole content of an inline-block. */}
                      {char === ' ' ? ' ' : char}
                    </m.span>
                    <AnimatePresence>
                      {isStruck && index === struck - 1 && <SparkBurst count={SPLASH.sparks} />}
                    </AnimatePresence>
                  </span>
                )
              })}
            </div>
            <m.p
              initial={{ opacity: 0 }}
              animate={{ opacity: struck >= letters.length ? 1 : 0 }}
              transition={{ duration: 0.4, delay: 0.1 }}
              className='font-fg-mono text-fg-grey mt-4 text-[11px] tracking-[0.24em] uppercase'
            >
              {BRAND.name}
            </m.p>
          </div>
        </m.div>
      )}
    </AnimatePresence>
  )
}






/** Everything inside the ForgeContext/Opening providers: the nav, the splash and the hero itself */
const ForgeShell = ({ hideNav }: { hideNav: boolean }) => {
  const { PROJECTS, DEFAULT_PROJECT, ASSETS, REDUCED } = useForge()
  const { opened } = useOpening()
  const prefersReduced = useReducedMotion()
  const reduceMotion = REDUCED ?? prefersReduced ?? false
  const finePointer = useMediaQuery('(pointer: fine)')

  // States
  const [activeProjectId, setActiveProjectId] = useState< ProjectId >(DEFAULT_PROJECT)
  const [previewProjectId, setPreviewProjectId] = useState< ProjectId | null >(null)
  const [activeToolId, setActiveToolId] = useState< ToolId | null >(null)

  const activeProject = PROJECTS.find(project => project.id === activeProjectId) ?? PROJECTS[0]

  const [kit, setKit] = useState< ToolId[] >(() => activeProject?.tools ?? [])

  const previewProject = previewProjectId ? PROJECTS.find(project => project.id === previewProjectId) ?? null : null

  // The kit counts as customised once it no longer matches the active project's own tool list
  const customised = useMemo(() => {
    if (!activeProject) return false

    const base = activeProject.tools

    return base.length !== kit.length || !base.every(id => kit.includes(id))
  }, [activeProject, kit])

  const handlePick = useCallback((id: ProjectId) => {
    setActiveProjectId(id)
    setPreviewProjectId(null)
    setKit(PROJECTS.find(project => project.id === id)?.tools ?? [])
    // PROJECTS comes from context and is stable for the life of a given Forge instance
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const handleToggleTool = useCallback((id: ToolId) => {
    setKit(current => (current.includes(id) ? current.filter(tool => tool !== id) : [...current, id]))
  }, [])

  const handleReset = useCallback(() => {
    setKit(activeProject?.tools ?? [])
  }, [activeProject])

  if (PROJECTS.length === 0 || !activeProject) {
    return hideNav ? null : <TopNav wordmarkVisible={opened} />
  }

  const boardKit = previewProject ? previewProject.tools : kit

  return (
    <>
      {!hideNav && <TopNav wordmarkVisible={opened} />}
      <Splash reduceMotion={reduceMotion} />

      <section className='relative overflow-hidden'>
          <WorkshopLight reduceMotion={reduceMotion} finePointer={finePointer} lit={opened} />

          <div className='wrap relative grid gap-10 py-14 lg:grid-cols-2 lg:items-center lg:gap-8 lg:py-20'>
            <div className='flex flex-col'>
              <HeroCopy lines={activeProject.title} go={opened} />
              <m.div {...fadeUp(1.0, opened)} className='mt-10'>
                <ProjectPicker
                  active={activeProjectId}
                  tool={activeToolId}
                  onPick={handlePick}
                  onPeek={setPreviewProjectId}
                />
              </m.div>
              <TrustRow go={opened} />
            </div>

            {ASSETS.board && (
              <m.div {...fadeUp(1.0, opened)} className='flex flex-col gap-4'>
                <KitBoard
                  project={activeProjectId}
                  kit={boardKit}
                  preview={previewProject}
                  active={activeToolId}
                  finePointer={finePointer}
                  reduceMotion={reduceMotion}
                  onToggle={handleToggleTool}
                  onActive={setActiveToolId}
                  opened={opened}
                />
                <KitDock
                  project={activeProject}
                  kit={kit}
                  customised={customised}
                  onRemove={handleToggleTool}
                  onReset={handleReset}
                />
              </m.div>
            )}
          </div>
      </section>
    </>
  )
}

/** Resolves a theme override onto the CSS custom properties the fg-* utility classes read from */
const buildThemeStyle = (theme: Partial< ForgeTheme > | undefined): CSSProperties => {
  const resolved = { ...DEFAULT_THEME, ...theme }

  return {
    '--color-fg-page': resolved.page,
    '--color-fg-card': resolved.card,
    '--color-fg-ink': resolved.ink,
    '--color-fg-grey': resolved.grey,
    '--color-fg-accent': resolved.accent,
    '--color-fg-accent-deep': resolved.accentDeep,
    '--color-fg-on-accent': resolved.onAccent,
    '--color-fg-line': resolved.line
  } as CSSProperties
}

/**
 * Forge: a hardware-shop hero. See the file-level comment for the full brief; every prop below is
 * optional and falls back to an empty/disabled shape, so a bare <Forge /> renders nothing but the nav.
 */
const Forge = (props: ForgeProps) => {
  const {
    brand,
    nav,
    copy,
    categories,
    categoryOrder,
    tools,
    projects,
    defaultProject,
    boardImage,
    theme,
    splash,
    intro,
    boardOptions,
    shader,
    reducedMotion,
    hideNav = false,
    className
  } = props

  const value = useMemo< ForgeContextValue >(() => {
    const resolvedCategories: Record< CategoryId, ResolvedCategory > = {}

    for (const [id, category] of Object.entries(categories ?? {})) {
      resolvedCategories[id] = { ...category, icon: resolveIcon(category.icon) }
    }

    const resolvedProjects: ResolvedProject[] = (projects ?? []).map(project => ({
      ...project,
      icon: resolveIcon(project.icon)
    }))

    const toolRecord = tools ?? {}

    return {
      BRAND: brand ?? { name: '', href: '#' },
      NAV: nav ?? {
        links: [],
        search: { action: '#', placeholder: 'Search' },
        account: { label: 'Account', href: '#' },
        cart: { label: 'Cart', href: '#' },
        frostAfter: 24
      },
      COPY: copy ?? {
        eyebrow: '',
        subtext: '',
        primary: { label: '', href: '#' },
        secondary: { label: '', href: '#' },
        picker: '',
        hint: '',
        trust: []
      },
      CATEGORIES: resolvedCategories,
      CATEGORY_ORDER: categoryOrder ?? Object.keys(resolvedCategories),
      TOOLS: toolRecord,
      TOOL_IDS: Object.keys(toolRecord),
      toolImage: id => toolRecord[id]?.image ?? '',
      PROJECTS: resolvedProjects,
      DEFAULT_PROJECT: defaultProject ?? resolvedProjects[0]?.id ?? 'all',
      ASSETS: { board: boardImage },
      BOARD: { ...DEFAULT_BOARD, ...boardOptions },
      INTRO: { ...DEFAULT_INTRO, ...intro },
      SPLASH: { ...DEFAULT_SPLASH, ...splash },
      SHADER: { ...DEFAULT_SHADER, ...shader },
      REDUCED: reducedMotion
    }
    // Every field is rebuilt together whenever any input prop changes; cheap relative to a render
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [
    brand,
    nav,
    copy,
    categories,
    categoryOrder,
    tools,
    projects,
    defaultProject,
    boardImage,
    boardOptions,
    intro,
    splash,
    shader,
    reducedMotion
  ])

  const themeStyle = useMemo(() => buildThemeStyle(theme), [theme])

  return (
    <div style={themeStyle} className={cn('fg-root bg-fg-page text-fg-ink isolate', className)}>
      <ForgeContext.Provider value={value}>
        <MotionProvider>
          <OpeningProvider>
            <ForgeShell hideNav={hideNav} />
          </OpeningProvider>
        </MotionProvider>
      </ForgeContext.Provider>
    </div>
  )
}

export default Forge
export { Forge }
