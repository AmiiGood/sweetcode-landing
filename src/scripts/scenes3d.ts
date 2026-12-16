// Services in 3D, in the same language as the 3D logo: solid pieces whose front face keeps the exact
// brand color, sides shaded toward navy, 45° chamfers, and a shadow cast down-right onto a wall.
// One shared canvas shows one scene at a time; each scene shows its service "in layers".
import * as THREE from 'three';
import { gsap } from 'gsap';

const C = {
  navy: '#100045', green: '#20FE98', yellow: '#F3E04E', coral: '#FF8688', lilac: '#A96DFC',
  white: '#FFFFFF', paper: '#F1EFF8', line: '#CDC9DE', soft: '#E6E2F3',
};

// ---------- materials: exact color on the front, sides shaded toward navy ----------
const cache = new Map<string, THREE.MeshBasicMaterial[]>();
function shadeOf(hex: string, k: number) {
  const col = new THREE.Color(hex);
  if (k) col.lerp(new THREE.Color(hex.toUpperCase() === C.navy ? '#000000' : C.navy), k);
  return col;
}
// Front faces receive shadows: lit, they show the exact brand color (62% emissive + the key light);
// in the shadow of a floating layer they fall to the 62% shade of that same color.
// In shadow a face keeps color × SHADE (white → the brand's lilac grey); the key light adds exactly
// the rest, so a lit face shows the exact brand color.
const SHADE = new THREE.Color('#D4CEE8');
function frontMat(hex: string) {
  const col = new THREE.Color(hex);
  return new THREE.MeshLambertMaterial({ color: col, emissive: col.clone().multiply(SHADE) });
}
const sideMats = (hex: string, ks: number[]) => ks.map((k) => new THREE.MeshBasicMaterial({ color: shadeOf(hex, k) }));
function boxMats(hex: string) {
  const key = 'b' + hex;
  if (!cache.has(key)) {
    const m = sideMats(hex, [0.42, 0.26, 0.18, 0.5, 0, 0.5]) as THREE.Material[];
    m[4] = frontMat(hex);
    cache.set(key, m as THREE.MeshBasicMaterial[]);
  }
  return cache.get(key)!;
}
function extrudeMats(hex: string) {
  const key = 'e' + hex;
  if (!cache.has(key)) cache.set(key, [frontMat(hex) as unknown as THREE.MeshBasicMaterial, ...sideMats(hex, [0.36])]);
  return cache.get(key)!;
}

const unit = new THREE.BoxGeometry(1, 1, 1);
const solid = (m: THREE.Mesh) => {
  m.castShadow = true;
  m.receiveShadow = true;
  return m;
};
/** a box of w×h×d; (x, y) is its center, z is its back face */
function box(w: number, h: number, d: number, hex: string, x = 0, y = 0, z = 0) {
  const m = solid(new THREE.Mesh(unit, boxMats(hex)));
  m.scale.set(w, h, d);
  m.position.set(x, y, z + d / 2);
  return m;
}
/** a rectangle with 45° chamfers on the chosen corners, extruded d; (x, y) center, z back face */
function slab(w: number, h: number, d: number, hex: string, corners: { tl?: number; tr?: number; br?: number; bl?: number } = {}, x = 0, y = 0, z = 0) {
  const s = new THREE.Shape();
  const [l, r, b, t] = [-w / 2, w / 2, -h / 2, h / 2];
  const { tl = 0, tr = 0, br = 0, bl = 0 } = corners;
  s.moveTo(l + tl, t);
  s.lineTo(r - tr, t);
  if (tr) s.lineTo(r, t - tr);
  s.lineTo(r, b + br);
  if (br) s.lineTo(r - br, b);
  s.lineTo(l + bl, b);
  if (bl) s.lineTo(l, b + bl);
  s.lineTo(l, t - tl);
  if (tl) s.lineTo(l + tl, t);
  const g = new THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: false });
  const m = solid(new THREE.Mesh(g, extrudeMats(hex)));
  m.position.set(x, y, z);
  return m;
}
/** a diamond (the logo's dot), size = side of the square */
function diamond(size: number, d: number, hex: string, x = 0, y = 0, z = 0) {
  const m = box(size, size, d, hex, x, y, z);
  m.rotation.z = Math.PI / 4;
  return m;
}
/** a bar from A to B (any angle), thickness t, depth d */
function bar(a: [number, number], b: [number, number], t: number, d: number, hex: string, z = 0, extend = 0) {
  const L = Math.hypot(b[0] - a[0], b[1] - a[1]) + extend;
  const m = box(L, t, d, hex, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2, z);
  m.rotation.z = Math.atan2(b[1] - a[1], b[0] - a[0]);
  return m;
}
const group = (...children: THREE.Object3D[]) => {
  const g = new THREE.Group();
  children.forEach((c) => g.add(c));
  return g;
};
/** a point along a polyline at distance s */
function along(pts: [number, number][], s: number): [number, number] {
  for (let i = 0; i < pts.length - 1; i++) {
    const [a, b] = [pts[i], pts[i + 1]];
    const L = Math.hypot(b[0] - a[0], b[1] - a[1]);
    if (s <= L) return [a[0] + ((b[0] - a[0]) * s) / L, a[1] + ((b[1] - a[1]) * s) / L];
    s -= L;
  }
  return pts[pts.length - 1];
}
const plen = (pts: [number, number][]) => pts.slice(1).reduce((t, p, i) => t + Math.hypot(p[0] - pts[i][0], p[1] - pts[i][1]), 0);

type Scene = { root: THREE.Group; intro: (tl: gsap.core.Timeline) => void; ambient: () => gsap.core.Animation[] };
const pop = (o: THREE.Object3D) => o.scale.set(0.0001, 0.0001, 0.0001);

// ============================ scenes ============================

function web(): Scene {
  const back = group(slab(250, 175, 12, C.navy, { br: 18 }), box(234, 130, 4, C.white, 0, -14, 12), box(234, 18, 3, C.navy, 0, 74, 12));
  back.position.set(70, 70, -60);
  const frame = group(
    slab(320, 230, 16, C.navy, { br: 24 }),
    slab(300, 180, 5, C.white, { br: 16 }, 0, -14, 16),
    box(170, 9, 3, C.line, 30, 97, 16),
    diamond(10, 6, C.white, -134, 97, 16), diamond(10, 6, C.white, -114, 97, 16), diamond(10, 6, C.white, -94, 97, 16),
  );
  // content layers floating in front of the screen
  const lines = group(box(160, 9, 4, C.line, -55, -30, 0), box(110, 9, 4, C.line, -80, -46, 0), box(120, 9, 4, C.line, 70, -30, 0));
  lines.position.z = 34;
  const hero = group(box(150, 66, 8, C.green, -62, 28, 0), box(90, 8, 3, C.navy, -80, 40, 8), box(60, 8, 3, C.navy, -95, 24, 8));
  hero.position.z = 56;
  const image = group(box(96, 66, 8, C.white, 82, 28, 0), bar([40, -2], [124, 58], 7, 4, C.navy, 8));
  image.position.z = 76;
  const button = group(box(84, 24, 10, C.green, -98, -68, 0));
  button.position.z = 70;
  const cursor = diamond(18, 12, C.navy, 120, -110, 0);
  cursor.position.z = 140;
  const layers = [lines, hero, image, button];
  const root = group(back, frame, ...layers, cursor);
  return {
    root,
    intro(tl) {
      pop(frame); pop(cursor);
      back.position.x = 240; layers.forEach((l) => { l.userData.z = l.position.z; l.position.z += 420; l.visible = false; });
      tl.to(frame.scale, { x: 1, y: 1, z: 1, duration: 0.8, ease: 'expo.out' })
        .to(back.position, { x: 70, duration: 0.9, ease: 'expo.out' }, '<0.1');
      layers.forEach((l, i) => {
        tl.set(l, { visible: true }, i === 0 ? '-=0.3' : '<0.12');
        tl.to(l.position, { z: l.userData.z, duration: 0.8, ease: 'expo.out' }, '<');
      });
      tl.to(cursor.scale, { x: 1, y: 1, z: 1, duration: 0.3, ease: 'back.out(3)' })
        .to(cursor.position, { x: -98, y: -68, duration: 0.9, ease: 'power3.inOut' })
        .to(cursor.position, { z: 88, duration: 0.12, yoyo: true, repeat: 1 })
        .to(button.position, { z: 58, duration: 0.12, yoyo: true, repeat: 1 }, '<');
    },
    ambient: () => [
      ...layers.map((l, i) => gsap.to(l.position, { z: l.userData.z + 16, duration: 1.6 + i * 0.3, ease: 'sine.inOut', yoyo: true, repeat: -1 })),
      gsap.timeline({ repeat: -1, repeatDelay: 0.6 })
        .to(cursor.position, { x: 80, y: 26, duration: 1.2, ease: 'power3.inOut' })
        .to(cursor.position, { x: -60, y: 40, duration: 1.2, ease: 'power3.inOut' }, '+=0.5')
        .to(cursor.position, { x: -98, y: -68, duration: 1.1, ease: 'power3.inOut' }, '+=0.5')
        .to(cursor.position, { z: 88, duration: 0.12, yoyo: true, repeat: 1 })
        .to(button.position, { z: 58, duration: 0.12, yoyo: true, repeat: 1 }, '<'),
    ],
  };
}

function apps(): Scene {
  const phone = group(
    slab(150, 300, 22, C.navy, { tl: 22, br: 22 }),
    box(128, 236, 4, C.white, 0, -6, 22),
    box(34, 5, 3, C.line, 0, 130, 22),
    diamond(9, 6, C.lilac, -42, -134, 22), diamond(9, 6, C.white, -14, -134, 22), diamond(9, 6, C.white, 14, -134, 22), diamond(9, 6, C.white, 42, -134, 22),
  );
  const feed = new THREE.Group();
  const cardBases: THREE.Mesh[] = [];
  [86, 32, -22, -76].forEach((y, k) => {
    const base = box(110, 44, 6, k === 0 ? C.lilac : C.paper, 0, y, 0);
    cardBases.push(base);
    feed.add(group(base, diamond(10, 4, C.navy, -40, y, 6), box(54, 6, 3, C.line, 8, y + 6, 6), box(36, 6, 3, C.line, -1, y - 7, 6)));
  });
  feed.position.z = 26;
  const card = group(
    box(140, 92, 8, C.white, 0, 0, 0), box(140, 24, 3, C.lilac, 0, 34, 8),
    box(46, 20, 4, C.navy, -32, -14, 8), box(50, 7, 3, C.line, 36, -10, 8), box(34, 7, 3, C.line, 28, -24, 8),
  );
  const knob = diamond(13, 6, C.white, -44, -14, 12);
  card.add(knob);
  card.position.set(150, 40, 90);
  const notif = diamond(26, 12, C.lilac, 110, 150, 50);
  const root = group(phone, feed, card, notif);
  root.userData.x = -70; // the floating card sits to the right: center the whole composition
  return {
    root,
    intro(tl) {
      phone.position.y = -420; feed.visible = false; card.position.set(0, 40, 26); card.scale.set(0.6, 0.6, 0.6); card.visible = false; pop(notif);
      tl.to(phone.position, { y: 0, duration: 0.9, ease: 'expo.out' })
        .set(feed, { visible: true })
        .fromTo(feed.position, { y: -260 }, { y: 0, duration: 0.8, ease: 'expo.out' })
        .set(card, { visible: true })
        .to(card.position, { x: 150, z: 90, duration: 0.9, ease: 'expo.out' })
        .to(card.scale, { x: 1, y: 1, z: 1, duration: 0.9, ease: 'expo.out' }, '<')
        .to(notif.scale, { x: 1, y: 1, z: 1, duration: 0.4, ease: 'back.out(3)' });
    },
    ambient: () => [
      gsap.to(feed.position, { y: 8, duration: 1.6, ease: 'sine.inOut', yoyo: true, repeat: -1 }),
      // the highlighted (lilac) card moves down the feed
      gsap.to({}, { duration: 1.1, repeat: -1, onRepeat: () => {
        const on = cardBases.findIndex((b) => b.material === boxMats(C.lilac));
        cardBases.forEach((b, k) => (b.material = boxMats(k === (on + 1) % cardBases.length ? C.lilac : C.paper)));
      } }),
      gsap.to(card.position, { y: 52, z: 104, duration: 1.8, ease: 'sine.inOut', yoyo: true, repeat: -1 }),
      gsap.to(card.rotation, { y: -0.12, duration: 2.4, ease: 'sine.inOut', yoyo: true, repeat: -1 }),
      gsap.timeline({ repeat: -1, repeatDelay: 1.2 }).to(knob.position, { x: -20, duration: 0.4, ease: 'power3.inOut' }).to(knob.position, { x: -44, duration: 0.4, ease: 'power3.inOut' }, '+=1.4'),
      gsap.to(notif.rotation, { z: Math.PI / 4 + Math.PI, duration: 3, ease: 'power1.inOut', repeat: -1 }),
    ],
  };
}

function software(): Scene {
  const module = (x: number, y: number, inner: THREE.Object3D[]) => {
    const g = group(slab(130, 110, 12, C.navy, { br: 16 }), slab(118, 98, 4, C.white, { br: 11 }, 0, 0, 12), box(50, 6, 3, C.line, -28, 38, 16), ...inner);
    g.position.set(x, y, 0);
    return g;
  };
  // chart bars grow from their base: each bar lives in a pivot at the bottom of the chart
  const mkBar = (x: number, h: number, hex: string) => {
    const p = group(box(14, 1, 10, hex, 0, 0.5, 0));
    p.position.set(x, -41, 16);
    p.scale.y = h;
    p.userData.h = h;
    return p;
  };
  const bars = [mkBar(-36, 30, C.navy), mkBar(-14, 48, C.navy), mkBar(8, 64, C.yellow), mkBar(30, 40, C.navy)];
  const m1 = module(-75, 65, bars);
  const m2 = module(75, 65, [
    diamond(9, 6, C.navy, -40, 12, 16), box(62, 6, 3, C.line, 4, 12, 16),
    diamond(9, 6, C.yellow, -40, -8, 16), box(50, 6, 3, C.line, -2, -8, 16),
    diamond(9, 6, C.navy, -40, -28, 16), box(58, 6, 3, C.line, 2, -28, 16),
  ]);
  const m3 = module(-75, -65, [bar([-44, -30], [-20, -6], 6, 6, C.yellow, 16, 5), bar([-20, -6], [0, -26], 6, 6, C.yellow, 16, 5), bar([0, -26], [26, 0], 6, 6, C.yellow, 16, 5), bar([26, 0], [44, -18], 6, 6, C.yellow, 16, 5)]);
  const fill = box(1, 12, 5, C.yellow, 0, 0, 0);
  const fillPivot = group(fill);
  fillPivot.position.set(-44, -30, 16);
  fill.position.x = 0.5;
  const m4 = module(75, -65, [box(118, 46, 6, C.yellow, 0, 20, 16), box(88, 12, 3, C.line, 0, -30, 16), fillPivot]);
  const hub = diamond(24, 18, C.navy, 0, 0, 14);
  const cons = [box(20, 8, 8, C.navy, 0, 65, 4), box(20, 8, 8, C.navy, 0, -65, 4), box(8, 20, 8, C.navy, -75, 0, 4), box(8, 20, 8, C.navy, 75, 0, 4)];
  const mods = [m1, m2, m3, m4];
  const home = mods.map((m) => m.position.clone());
  const root = group(...cons, ...mods, hub);
  return {
    root,
    intro(tl) {
      const from = [[-260, 220], [260, 220], [-260, -220], [260, -220]];
      mods.forEach((m, i) => { m.position.set(from[i][0], from[i][1], 260); m.visible = false; });
      cons.forEach(pop); pop(hub);
      mods.forEach((m, i) => {
        tl.set(m, { visible: true }, i === 0 ? 0 : '<0.15');
        tl.to(m.position, { x: home[i].x, y: home[i].y, z: 0, duration: 0.8, ease: 'expo.out' }, '<');
      });
      tl.to(cons.map((c) => c.scale), { x: (i: number) => (i < 2 ? 20 : 8), y: (i: number) => (i < 2 ? 8 : 20), z: 8, duration: 0.4, stagger: 0.06 })
        .to(hub.scale, { x: 24, y: 24, z: 18, duration: 0.45, ease: 'back.out(3)' }, '-=0.1')
        .fromTo(fill.scale, { x: 1 }, { x: 40, duration: 0.6 }, '<');
    },
    ambient: () => [
      ...bars.map((b, i) => gsap.to(b.scale, { y: b.userData.h * (0.5 + Math.random() * 0.5), duration: 0.9 + i * 0.25, ease: 'sine.inOut', yoyo: true, repeat: -1 })),
      gsap.to(fill.scale, { x: 88, duration: 2.2, ease: 'power1.inOut', yoyo: true, repeat: -1 }),
      // the top modules lift, swap places in the air and land again
      gsap.timeline({ repeat: -1, repeatDelay: 1.8, delay: 1.2 })
        .to([m1.position, m2.position], { z: 90, duration: 0.45, ease: 'power2.out' })
        .to(m1.position, { x: 75, duration: 0.7, ease: 'power3.inOut' })
        .to(m2.position, { x: -75, duration: 0.7, ease: 'power3.inOut' }, '<')
        .to([m1.position, m2.position], { z: 0, duration: 0.45, ease: 'power2.in' })
        .to([m1.position, m2.position], { z: 90, duration: 0.45, ease: 'power2.out' }, '+=1.8')
        .to(m1.position, { x: -75, duration: 0.7, ease: 'power3.inOut' })
        .to(m2.position, { x: 75, duration: 0.7, ease: 'power3.inOut' }, '<')
        .to([m1.position, m2.position], { z: 0, duration: 0.45, ease: 'power2.in' }),
    ],
  };
}

function ux(): Scene {
  // the sketch: a pale sheet with grey placeholder blocks
  const sketch = group(
    slab(260, 280, 8, C.soft, { br: 20 }),
    box(220, 20, 3, C.line, 0, 112, 8), box(100, 90, 3, C.line, -60, 40, 8), box(90, 8, 3, C.line, 60, 70, 8), box(70, 8, 3, C.line, 50, 52, 8),
    box(70, 22, 3, C.line, 50, 20, 8), box(220, 8, 3, C.line, 0, -30, 8), box(160, 8, 3, C.line, -30, -50, 8),
  );
  // the final design, in front
  const img = group(box(1, 96, 8, C.coral, 0.5, 0, 0));
  img.children[0].scale.x = 104;
  img.children[0].position.x = 52;
  img.position.set(-112, 36, 18);
  const finalSheet = group(
    slab(280, 290, 14, C.navy, { br: 24 }),
    slab(262, 272, 5, C.white, { br: 17 }, 0, 0, 14),
    box(230, 6, 3, C.navy, 0, 104, 19), diamond(9, 5, C.navy, -110, 122, 19), box(40, 6, 3, C.line, 90, 122, 19),
    img, bar([-112, -12], [-8, 84], 6, 4, C.navy, 26),
    box(96, 8, 3, C.line, 62, 74, 19), box(80, 8, 3, C.line, 54, 56, 19), box(88, 8, 3, C.line, 58, 38, 19),
    box(80, 26, 8, C.coral, 52, 2, 19),
    box(230, 8, 3, C.line, 0, -48, 19), box(160, 8, 3, C.line, -35, -66, 19),
  );
  const guides = [-80, -12, 56].map((x) => box(3, 250, 2, C.coral, x, 0, 26));
  guides.forEach((g) => { g.scale.y = 0.0001; finalSheet.add(g); });
  const tokens = [C.coral, C.yellow, C.green, C.lilac].map((c, i) => diamond(24, 14, c, -84 + i * 40, -112, 70));
  const root = group(sketch, finalSheet, ...tokens);
  return {
    root,
    intro(tl) {
      sketch.position.set(0, 0, 40); finalSheet.position.set(30, -400, 40); tokens.forEach((t) => { t.position.y = 260; t.visible = false; });
      tl.fromTo(sketch.scale, { x: 0.0001, y: 0.0001 }, { x: 1, y: 1, duration: 0.7, ease: 'expo.out' })
        .to(sketch.position, { x: -50, y: 40, z: -70, duration: 0.9, ease: 'power3.inOut' }, '+=0.4')
        .to(finalSheet.position, { y: -10, duration: 0.9, ease: 'expo.out' }, '<0.2');
      tokens.forEach((t, i) => {
        tl.set(t, { visible: true }, i === 0 ? '-=0.2' : '<0.1');
        tl.to(t.position, { y: -112, duration: 0.7, ease: 'bounce.out' }, '<');
      });
    },
    ambient: () => [
      gsap.to(guides.map((g) => g.scale), { y: 250, duration: 0.8, stagger: 0.12, ease: 'power2.out' }),
      gsap.timeline({ repeat: -1, repeatDelay: 1.2, delay: 0.6 })
        .to(img.scale, { x: 1.27, duration: 0.5, ease: 'back.out(2)' })
        .to(img.scale, { x: 1, duration: 0.5, ease: 'back.out(2)' }, '+=1.4'),
      ...tokens.map((t, i) => gsap.to(t.position, { z: 92, duration: 1.2, ease: 'sine.inOut', yoyo: true, repeat: -1, delay: i * 0.2 })),
    ],
  };
}

function integraciones(): Scene {
  const hub = group(diamond(66, 26, C.navy, 0, 0, 0), diamond(20, 6, C.green, 0, 0, 26));
  hub.position.z = 20;
  const tile = (x: number, y: number, z: number, glyph: THREE.Object3D[]) => {
    const g = group(slab(74, 74, 14, C.navy, { br: 12 }), slab(64, 64, 4, C.white, { br: 8 }, 0, 0, 14), ...glyph);
    g.position.set(x, y, z);
    return g;
  };
  const t1 = tile(-140, 100, 10, [bar([-20, 12], [20, 12], 5, 4, C.coral, 18), bar([-20, -12], [20, -12], 5, 4, C.coral, 18), bar([-20, -12], [-20, 12], 5, 4, C.coral, 18, 5), bar([20, -12], [20, 12], 5, 4, C.coral, 18, 5), bar([-18, 10], [0, -2], 5, 4, C.coral, 18), bar([0, -2], [18, 10], 5, 4, C.coral, 18)]);
  const t2 = tile(140, 100, 40, [box(7, 14, 6, C.yellow, -16, -9, 18), box(7, 26, 6, C.yellow, -5, -3, 18), box(7, 18, 6, C.yellow, 6, -7, 18), box(7, 34, 6, C.yellow, 17, 1, 18)]);
  const t3 = tile(-140, -100, 30, [box(38, 6, 5, C.lilac, 0, 12, 18), box(38, 6, 5, C.lilac, 0, 0, 18), box(38, 6, 5, C.lilac, 0, -12, 18)]);
  const t4 = tile(140, -100, 0, [box(40, 34, 3, C.green, 0, 0, 18), box(40, 3, 4, C.white, 0, 6, 21), box(3, 34, 4, C.white, -7, 0, 21), box(3, 34, 4, C.white, 7, 0, 21)]);
  const tiles = [t1, t2, t3, t4];
  const paths: [number, number][][] = [
    [[0, 34], [0, 52], [-48, 100], [-103, 100]],
    [[0, 34], [0, 52], [48, 100], [103, 100]],
    [[0, -34], [0, -52], [-48, -100], [-103, -100]],
    [[0, -34], [0, -52], [48, -100], [103, -100]],
  ];
  const wires = paths.map((p) => group(...p.slice(1).map((b, i) => bar(p[i], b, 7, 7, C.navy, 18, 7))));
  const colors = [C.coral, C.yellow, C.lilac, C.green];
  const packets = colors.map((c) => {
    const m = box(11, 11, 11, c, 0, 0, 24);
    m.visible = false;
    return m;
  });
  const root = group(...wires, hub, ...tiles, ...packets);
  return {
    root,
    intro(tl) {
      pop(hub); tiles.forEach(pop); wires.forEach((w) => { w.scale.set(0.0001, 0.0001, 1); });
      tl.to(hub.scale, { x: 1, y: 1, z: 1, duration: 0.5, ease: 'back.out(2.5)' })
        .to(wires.map((w) => w.scale), { x: 1, y: 1, duration: 0.6, stagger: 0.1, ease: 'expo.out' })
        .to(tiles.map((t) => t.scale), { x: 1, y: 1, z: 1, duration: 0.45, stagger: 0.1, ease: 'back.out(3)' }, '-=0.4');
    },
    ambient: () =>
      packets.flatMap((pk, i) => {
        const p = paths[i];
        const L = plen(p);
        const o = { s: 0 };
        const place = () => { const [x, y] = along(p, o.s); pk.position.set(x, y, 30); };
        pk.visible = true;
        place();
        return [
          gsap.timeline({ repeat: -1, delay: i * 0.45, repeatDelay: 0.3 })
            .to(o, { s: L, duration: 1.3, ease: 'power1.inOut', onUpdate: place })
            .to(tiles[i].scale, { x: 1.1, y: 1.1, duration: 0.14, yoyo: true, repeat: 1 })
            .to(o, { s: 0, duration: 1.3, ease: 'power1.inOut', onUpdate: place })
            .to(hub.scale, { x: 1.08, y: 1.08, duration: 0.14, yoyo: true, repeat: 1 }),
          gsap.to(tiles[i].position, { z: `+=14`, duration: 1.4 + i * 0.2, ease: 'sine.inOut', yoyo: true, repeat: -1 }),
        ];
      }),
  };
}

// ============================ stage ============================

export interface ServiceScenes {
  show(i: number, dir: number): void;
  pointer(nx: number, ny: number): void;
  setVisible(v: boolean): void;
}

export function createServiceScenes(host: HTMLElement): ServiceScenes {
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  host.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(26, 1, 10, 6000);
  const tiltRoot = new THREE.Group();
  scene.add(tiltRoot);
  // the key light and the backplane belong to the scene: the shade always falls at 45° (down-right),
  // like the offset shade of the 2D illustrations, whatever the tilt
  const dir = new THREE.Vector3(-1, 1, 2.6).normalize();
  // light color = what SHADE is missing, per channel (lit face = color × (SHADE + light) = color)
  const missing = new THREE.Color(1 - SHADE.r, 1 - SHADE.g, 1 - SHADE.b);
  const peak = Math.max(missing.r, missing.g, missing.b);
  const key = new THREE.DirectionalLight(missing.clone().multiplyScalar(1 / peak), (peak * Math.PI) / dir.z);
  key.position.copy(dir).multiplyScalar(900);
  key.target.position.set(0, 0, 0);
  key.castShadow = true;
  key.shadow.mapSize.set(2048, 2048);
  Object.assign(key.shadow.camera, { left: -420, right: 420, top: 420, bottom: -420, near: 200, far: 1700 });
  key.shadow.radius = 5;
  key.shadow.bias = -0.0005;
  key.shadow.normalBias = 0.6;
  tiltRoot.add(key, key.target);
  const wall = new THREE.Mesh(new THREE.PlaneGeometry(3000, 3000), new THREE.ShadowMaterial({ color: 0x100045, opacity: 0.12 }));
  wall.position.z = -95;
  wall.receiveShadow = true;
  tiltRoot.add(wall);
  const scenes = [web(), apps(), software(), ux(), integraciones()];
  scenes.forEach((s) => { s.root.visible = false; tiltRoot.add(s.root); });

  // base 3/4 view, plus the pointer
  // near-frontal (like the hero logo): the shade reads clean at 45°; perspective + tilt show the depth
  const base = { x: -0.14, y: 0.24 };
  const target = { x: 0, y: 0 };
  const tilt = { x: 0, y: 0 };

  function resize() {
    const w = host.clientWidth;
    const h = host.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    const vf = 2 * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
    const dist = Math.max(470 / (vf * camera.aspect), 420 / vf);
    camera.position.set(0, 0, dist);
    camera.lookAt(0, 0, 0);
    camera.updateProjectionMatrix();
  }
  new ResizeObserver(resize).observe(host);
  resize();

  let visible = false;
  const clock = new THREE.Clock();
  gsap.ticker.add(() => {
    if (!visible) return;
    tilt.x += (target.y - tilt.x) * 0.06;
    tilt.y += (target.x - tilt.y) * 0.06;
    const t = clock.getElapsedTime();
    tiltRoot.rotation.set(base.x + tilt.x * 0.45 + Math.sin(t * 0.7) * 0.02, base.y + tilt.y * 0.65, 0);
    tiltRoot.position.y = Math.sin(t * 1.1) * 5;
    renderer.render(scene, camera);
  });

  let current = -1;
  let running: gsap.core.Animation[] = [];
  let intro: gsap.core.Timeline | null = null;
  const built = scenes.map(() => false);
  const fresh = [web, apps, software, ux, integraciones];

  return {
    show(i, dir) {
      if (i === current) return;
      const prev = current >= 0 ? scenes[current] : null;
      current = i;
      intro?.kill();
      running.forEach((a) => a.kill());
      running = [];
      if (prev) {
        const r = prev.root;
        gsap.to(r.position, { y: 260 * dir, z: -200, duration: 0.45, ease: 'power2.in', overwrite: true });
        gsap.to(r.scale, { x: 0.7, y: 0.7, z: 0.7, duration: 0.45, ease: 'power2.in', overwrite: true, onComplete: () => { r.visible = false; } });
      }
      // rebuild the scene so its intro always starts from a clean state
      if (built[i]) {
        tiltRoot.remove(scenes[i].root);
        scenes[i].root.traverse((o) => {
          const g = (o as THREE.Mesh).geometry;
          if (g && g !== unit) g.dispose();
        });
        scenes[i] = fresh[i]();
        tiltRoot.add(scenes[i].root);
      }
      built[i] = true;
      const s = scenes[i];
      s.root.visible = true;
      s.root.position.set(s.root.userData.x ?? 0, 0, 0);
      s.root.scale.set(1, 1, 1);
      intro = gsap.timeline({ delay: prev ? 0.3 : 0.05, onComplete: () => { running = s.ambient(); } });
      s.intro(intro);
    },
    pointer(nx, ny) {
      target.x = nx;
      target.y = ny;
    },
    setVisible(v) {
      visible = v;
    },
  };
}
