// The Sweet Code symbol as real 3D: every stroke of the original logo (measured geometry in
// src/data/logo.json) becomes a solid bar with depth. Lit from the top-left, it casts its shadow
// down-right at 45° onto a wall behind it — the same offset shade used across the site.
import * as THREE from 'three';
import { gsap } from 'gsap';
import logo from '../data/logo.json';

type V2 = [number, number];
interface Seg { a: V2; b: V2; len: number; extA: number; extB: number; mesh: THREE.Mesh }
interface Piece { id: string; group: THREE.Group; segs: Seg[]; total: number; mats: THREE.MeshBasicMaterial[] }

const W = logo.stroke; // stroke width of the original (16.75)
const D = 26; // depth of the extrusion
const CENTER: V2 = [179.75, 179.75]; // rotation center of the construction frame
const SYMBOL_CENTER: V2 = [
  (logo.viewBoxSymbol[0] + logo.viewBoxSymbol[2]) / 2,
  (logo.viewBoxSymbol[1] + logo.viewBoxSymbol[3]) / 2,
];

function parse(d: string): V2[] {
  const t = d.match(/[MHV]|-?[\d.]+/g)!;
  const pts: V2[] = [];
  let cur: V2 = [0, 0];
  let cmd = '';
  for (let i = 0; i < t.length; i++) {
    if (/[MHV]/.test(t[i])) { cmd = t[i]; continue; }
    if (cmd === 'M') cur = [+t[i], +t[++i]];
    else if (cmd === 'H') cur = [+t[i], cur[1]];
    else cur = [cur[0], +t[i]];
    pts.push([...cur] as V2);
  }
  return pts;
}

export function webglAvailable() {
  try {
    const c = document.createElement('canvas');
    return !!(c.getContext('webgl2') || c.getContext('webgl'));
  } catch {
    return false;
  }
}

export interface Logo3D {
  canvas: HTMLCanvasElement;
  /** appends the assembly (dot blinks → line is written → hook → brackets) to a timeline */
  intro(tl: gsap.core.Timeline): void;
  /** click: the pieces burst apart in depth and the logo writes itself again */
  recompile(): gsap.core.Timeline;
  /** -0.5…0.5 pointer position over the window */
  pointer(nx: number, ny: number): void;
  /** 0…1 progress of leaving the hero: exploded view in layers */
  scroll(p: number): void;
  setVisible(v: boolean): void;
}

export function createLogo3D(host: HTMLElement, colors: Record<string, string>): Logo3D {
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.NoToneMapping;
  const canvas = renderer.domElement;
  canvas.className = 'logo3d';
  host.appendChild(canvas);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(26, 1, 10, 5000);

  // a key light from the top-left-front: only casts the shadow (down-right, at 45°)
  const key = new THREE.DirectionalLight(0xffffff, 2.4);
  key.position.set(-140, 170, 320);
  key.castShadow = true;
  key.shadow.mapSize.set(2048, 2048);
  key.shadow.camera.left = -320;
  key.shadow.camera.right = 320;
  key.shadow.camera.top = 320;
  key.shadow.camera.bottom = -320;
  key.shadow.camera.near = 10;
  key.shadow.camera.far = 1200;
  key.shadow.radius = 6;
  key.shadow.bias = -0.0008;
  scene.add(key);

  // the wall that receives the shadow
  const wall = new THREE.Mesh(new THREE.PlaneGeometry(2400, 2400), new THREE.ShadowMaterial({ color: 0x100045, opacity: 0.14 }));
  wall.position.z = -70;
  wall.receiveShadow = true;
  scene.add(wall);

  // root: pointer tilt + idle float; frame: the original's 45° construction frame
  const root = new THREE.Group();
  scene.add(root);
  const frame = new THREE.Group();
  frame.rotation.z = -Math.PI / 4;
  frame.position.set(150 - SYMBOL_CENTER[0], -(104 - SYMBOL_CENTER[1]), 0);
  root.add(frame);

  const unit = new THREE.BoxGeometry(1, 1, 1);
  const pieces: Record<string, Piece> = {};
  // "illustrated 3D": the front face keeps the exact brand color, the sides are shaded toward navy
  // (flat, like the site's 2D illustrations); order of box faces: +x, -x, +y, -y, front, back
  const navy = new THREE.Color('#100045');
  const shade = [0.42, 0.25, 0.32, 0.5, 0, 0.5];
  const faceMats = (hex: string) =>
    shade.map((k) => {
      const col = new THREE.Color(hex);
      if (k) col.lerp(hex.toLowerCase() === '#100045' ? new THREE.Color('#000000') : navy, k);
      return new THREE.MeshBasicMaterial({ color: col, transparent: true });
    });
  for (const sym of logo.symbol) {
    const mats = faceMats(colors[sym.c]);
    const group = new THREE.Group();
    frame.add(group);
    let pts = parse(sym.d);
    // the S line is written backwards, out of the dot (like the 2D intro)
    if (sym.id === 'linea-s') pts = pts.reverse();
    const segs: Seg[] = [];
    let total = 0;
    for (let i = 0; i < pts.length - 1; i++) {
      const a = pts[i];
      const b = pts[i + 1];
      const len = Math.hypot(b[0] - a[0], b[1] - a[1]);
      const mesh = new THREE.Mesh(unit, mats);
      mesh.castShadow = true;
      group.add(mesh);
      segs.push({ a, b, len, extA: i > 0 ? W / 2 : 0, extB: i < pts.length - 2 ? W / 2 : 0, mesh });
      total += len;
    }
    pieces[sym.id] = { id: sym.id, group, segs, total, mats };
  }

  // draw a piece up to progress p (0…1): every bar grows along its own stroke
  function draw(piece: Piece, p: number) {
    let s = p * piece.total;
    for (const seg of piece.segs) {
      const t = Math.max(0, Math.min(1, s / seg.len));
      s -= seg.len;
      seg.mesh.visible = t > 0;
      if (!seg.mesh.visible) continue;
      const dx = (seg.b[0] - seg.a[0]) / seg.len;
      const dy = (seg.b[1] - seg.a[1]) / seg.len;
      const from = -seg.extA;
      const to = t * seg.len + (t >= 1 ? seg.extB : 0);
      const mid = (from + to) / 2;
      const L = to - from;
      const cx = seg.a[0] + dx * mid;
      const cy = seg.a[1] + dy * mid;
      seg.mesh.position.set(cx - CENTER[0], -(cy - CENTER[1]), 0);
      seg.mesh.scale.set(Math.abs(dx) > 0.5 ? L : W, Math.abs(dy) > 0.5 ? L : W, D);
    }
  }

  // ---- animated state (GSAP tweens these numbers; every frame applies them) ----
  const st = {
    line: 1, hook: 1, dot: 1, dotOn: 1,
    bl: 1, br: 1, // brackets: 0 = away and transparent, 1 = in place
    burst: 0, explode: 0,
    tx: 0, ty: 0, // pointer tilt targets
  };
  const tilt = { x: 0, y: 0 };
  // depth of each layer in the exploded view, and its sideways drift (in the 45° frame)
  const layers: Record<string, { z: number; burstZ: number }> = {
    'corchete-izq': { z: 110, burstZ: 90 },
    'corchete-der': { z: 110, burstZ: -80 },
    'linea-s': { z: -40, burstZ: 40 },
    'gancho-verde': { z: 50, burstZ: -60 },
    punto: { z: 190, burstZ: 140 },
  };
  const c = Math.SQRT1_2;
  const slide = (sx: number) => ({ x: sx * c, y: sx * c }); // screen-horizontal slide, in frame units

  // opacity for a whole piece; it only casts its shadow once it is (almost) solid
  function fade(piece: Piece, o: number) {
    piece.group.visible = o > 0.01;
    piece.mats.forEach((m) => (m.opacity = o));
    piece.segs.forEach((sg) => (sg.mesh.castShadow = o > 0.85));
  }

  function apply(time: number) {
    draw(pieces['linea-s'], st.line);
    draw(pieces['gancho-verde'], st.hook);
    draw(pieces['corchete-izq'], 1);
    draw(pieces['corchete-der'], 1);
    draw(pieces['punto'], 1);
    pieces['punto'].group.visible = st.dot > 0 && st.dotOn > 0.5;

    const sl = slide(-70 * (1 - st.bl));
    pieces['corchete-izq'].group.position.set(sl.x, sl.y, 0);
    fade(pieces['corchete-izq'], st.bl);
    const sr = slide(70 * (1 - st.br));
    pieces['corchete-der'].group.position.set(sr.x, sr.y, 0);
    fade(pieces['corchete-der'], st.br);

    for (const [id, l] of Object.entries(layers)) {
      pieces[id].group.position.z = l.z * st.explode + l.burstZ * st.burst;
    }

    // pointer tilt (eased) + idle float + exploded-view rotation toward an isometric angle
    tilt.x += (st.ty - tilt.x) * 0.06;
    tilt.y += (st.tx - tilt.y) * 0.06;
    root.rotation.x = tilt.x * 0.55 - st.explode * 0.55 + Math.sin(time * 0.8) * 0.03;
    root.rotation.y = tilt.y * 0.75 + st.explode * 0.75 + st.burst * 0.25;
    root.position.y = Math.sin(time * 1.1) * 4;
  }

  function resize() {
    const w = host.clientWidth;
    const h = host.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    // fit the symbol (≈ 294 × 208 units) with room for the tilt and the exploded view
    const vf = 2 * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
    const dist = Math.max(294 / 0.62 / (vf * camera.aspect), 208 / 0.62 / vf);
    camera.position.set(0, 0, dist);
    camera.lookAt(0, 0, 0);
    camera.updateProjectionMatrix();
  }
  new ResizeObserver(resize).observe(host);
  resize();

  let visible = true;
  const clock = new THREE.Clock();
  gsap.ticker.add(() => {
    if (!visible) return;
    apply(clock.getElapsedTime());
    renderer.render(scene, camera);
  });

  return {
    canvas,
    intro(tl) {
      Object.assign(st, { line: 0, hook: 0, dot: 1, dotOn: 0, bl: 0, br: 0 });
      tl.set(st, { dotOn: 1 })
        .to(st, { dotOn: 0, duration: 0.01, repeat: 3, yoyo: true, repeatDelay: 0.17 })
        .set(st, { dotOn: 1 })
        .to(st, { line: 1, duration: 1.25, ease: 'power2.inOut' })
        .to(st, { hook: 1, duration: 0.8, ease: 'power2.inOut' }, '-=0.45')
        .to(st, { bl: 1, br: 1, duration: 0.9, ease: 'expo.out' }, '-=0.35');
    },
    recompile() {
      return gsap.timeline()
        .to(st, { burst: 1, duration: 0.5, ease: 'power3.out' })
        .to(st, { bl: 0, br: 0, duration: 0.35, ease: 'power2.in' }, '-=0.2')
        .to(st, { hook: 0, duration: 0.4, ease: 'power2.in' }, '<')
        .to(st, { line: 0, duration: 0.55, ease: 'power2.in' }, '<0.05')
        .to(st, { burst: 0, duration: 0.6, ease: 'power3.inOut' }, '<')
        .to(st, { line: 1, duration: 0.8, ease: 'power2.inOut' })
        .to(st, { hook: 1, duration: 0.55, ease: 'power2.inOut' }, '-=0.3')
        .to(st, { bl: 1, br: 1, duration: 0.7, ease: 'expo.out' }, '-=0.25');
    },
    pointer(nx, ny) {
      st.tx = nx;
      st.ty = ny;
    },
    scroll(p) {
      st.explode = p;
    },
    setVisible(v) {
      visible = v;
    },
  };
}
