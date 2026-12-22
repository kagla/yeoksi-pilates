// 첫 화면의 3D 필라테스 스튜디오. 도심 건물 4층의 방 하나를 앞쪽 벽을 걷고 들여다본 모습이다.
// 고친 뒤에는 src 폴더에서 npm install, npm run build 를 실행한다. 결과는 www/scene.js 이다.
import { Fog, HemisphereLight, DirectionalLight, Mesh, PlaneGeometry, SphereGeometry, BoxGeometry, CylinderGeometry, TorusGeometry, TubeGeometry, CapsuleGeometry, Curve, Vector3, MeshBasicMaterial, MeshStandardMaterial, RepeatWrapping, DoubleSide } from 'three';
import { kit, V } from './kit.src.js';

const X90 = Math.PI / 2, COCOA = 0x43261b, APRICOT = 0xf0936a;
const SPRING = [0xe23d32, 0x2f66d0, 0xf2b72c, 0x3f9b5a];   // 빨강, 파랑, 노랑, 초록 순서로 건다
const LIE = { f: [0, 1, 0], look: [0, 1, 0.15], h: [0, 0.12, -1] }, HIP = { hl: [0.21, 0.98, 0.02], el: [1, 0, -0.35] };
// 기구마다 세 동작. a 와 b 사이를 오간다. s 는 거는 스프링 수, m 은 움직이는 판이나 발판의 위치, arc 는 다리를 편 채 둥글게 움직이는 동작
const MOVES = {
  reformer: {
    first: { s: 4, a: { ...LIE, p: [0, 0.55, 0.62], n: [0, 0.53, 0.12], fl: [0.1, 0.8, 1.09], kl: [0.2, 1, 0.3], tl: [0, 0.8, 0.6], hl: [0.24, 0.47, 0.55] }, b: { ...LIE, p: [0, 0.55, 0.3], n: [0, 0.53, -0.2], fl: [0.1, 0.8, 1.09], kl: [0, 1, 0.3], tl: [0, 0.8, 0.6], hl: [0.24, 0.47, 0.23] }, m: [0.32, 0] },
    again: { s: 3, a: { ...LIE, p: [0, 0.55, 0.34], n: [0, 0.53, -0.16], fl: [0.07, 1.37, 0.5], kl: [0, 0.2, -1], tl: [0, 1, 0.3], hl: [0.24, 0.47, 0.27] }, b: { ...LIE, p: [0, 0.55, 0.12], n: [0, 0.53, -0.38], fl: [0.09, 0.95, 0.86], kl: [0, 1, -0.55], tl: [0, 0.4, 1], hl: [0.24, 0.47, 0.05] }, m: [0.04, -0.18], rope: 1, arc: 1 },
    used: { s: 2, a: { p: [0, 0.79, 0.52], n: [0, 1.01, 0.97], f: [0, -1, 0.3], h: [0, 0.5, 1], look: [0, -0.8, 0.8], hl: [0.2, 0.78, 1.11], el: [0.5, -0.2, -1], fl: [0.08, 0.5, -0.26], kl: [0, -1, 0], tl: [0, -1, 0.35] }, b: { p: [0, 0.73, 0.17], n: [0, 0.92, 0.63], f: [0, -1, 0.3], h: [0, 0.45, 1], look: [0, -0.8, 0.8], hl: [0.2, 0.78, 1.11], el: [0.5, -0.2, -1], fl: [0.08, 0.5, -0.62], kl: [0, -1, 0], tl: [0, -1, 0.35] }, m: [0.2, -0.16] },
  },
  cadillac: {
    first: { s: 2, a: { p: [0, 0.74, 0.2], n: [0, 1.23, 0.22], fl: [0.1, 0.72, 1.02], kl: [0, 1, 0], tl: [0, 1, 0.2], hl: [0.2, 1.13, 0.68], el: [0.6, -0.4, 0] }, b: { p: [0, 0.74, 0.2], n: [0, 0.99, -0.16], b: [0, -0.04, -0.09], h: [0, 0.75, 0.7], look: [0, -0.4, 1], fl: [0.1, 0.72, 1.02], kl: [0, 1, 0], tl: [0, 1, 0.2], hl: [0.2, 1.06, 0.3], el: [0.6, -0.4, 0] }, bar: 1 },
    again: { s: 2, a: { ...LIE, p: [0, 0.72, 0.1], n: [0, 0.7, -0.4], fl: [0.08, 1.46, 0.44], kl: [0, 0.2, -1], tl: [0, 1, 0.3], hl: [0.24, 0.65, 0.05] }, b: { ...LIE, p: [0, 0.72, 0.1], n: [0, 0.7, -0.4], fl: [0.1, 0.98, 0.88], kl: [0, 1, -0.4], tl: [0, 0.4, 1], hl: [0.24, 0.65, 0.05] }, leg: 1, arc: 1 },
    used: { s: 1, a: { ...LIE, p: [0, 0.73, 0], n: [0, 0.71, -0.5], fl: [0.06, 0.8, 0.83], kl: [0, 1, 0], tl: [0, 0.5, 1], hl: [0.2, 1.1, -0.5], el: [1, 0, 0] }, b: { p: [0, 0.75, -0.04], n: [0, 1.12, -0.36], f: [0, 0.6, 1], h: [0, 1, -0.35], look: [0, 0.2, 1], fl: [0.06, 1.22, 0.65], kl: [0, 1, 0], tl: [0, 0.7, 1], hl: [0.2, 1.34, 0.05], el: [1, -0.4, 0] }, bar: 1, arc: 1 },
  },
  chair: {
    first: { s: 2, a: { p: [0, 0.75, 0.02], n: [0, 1.25, 0.04], hl: [0.27, 0.68, -0.05], el: [0.6, 0, -1], fl: [0.09, 0.5, 0.55], kl: [0.1, 1, 1], tl: [0, 0.15, 1] }, b: { p: [0, 0.75, 0.02], n: [0, 1.25, 0.04], hl: [0.27, 0.68, -0.05], el: [0.6, 0, -1], fl: [0.09, 0.24, 0.55], kl: [0.1, 1, 1], tl: [0, -0.1, 1] }, m: [0.42, 0.16] },
    again: { s: 1, a: { p: [-0.02, 0.94, 0.98], n: [-0.02, 1.44, 1.0], f: [0, 0, -1], look: [0, -0.25, -1], ...{ hl: [-0.21, 0.98, 0.98], hr: [0.21, 0.98, 0.98], el: [-1, 0, 0.3], er: [1, 0, 0.3] }, fl: [-0.1, 0.09, 1], fr: [0.1, 0.5, 0.55], kl: [0, 0, -1], kr: [0, 1, -0.6], tl: [0, 0, -1], tr: [0, 0.1, -1] }, b: { p: [-0.02, 0.94, 0.98], n: [-0.02, 1.44, 1.0], f: [0, 0, -1], look: [0, -0.25, -1], hl: [-0.21, 0.98, 0.98], hr: [0.21, 0.98, 0.98], el: [-1, 0, 0.3], er: [1, 0, 0.3], fl: [-0.1, 0.09, 1], fr: [0.1, 0.24, 0.55], kl: [0, 0, -1], kr: [0, 1, -0.6], tl: [0, 0, -1], tr: [0, -0.1, -1] }, m: [0.42, 0.16] },
    used: { s: 3, a: { p: [0, 0.98, 0.42], n: [0, 1.46, 0.28], f: [0, 0, -1], look: [0, 0, -1], hl: [-0.62, 1.38, 0.24], hr: [0.62, 1.38, 0.24], el: [0, -0.4, 1], er: [0, -0.4, 1], fl: [-0.1, 0.72, 0.02], fr: [0.1, 0.24, 0.53], kl: [0, 0.4, -1], kr: [0, 0, -1], tl: [0, 0, -1], tr: [0, 0, -1] }, b: { p: [0, 1.3, 0.24], n: [0, 1.8, 0.2], f: [0, 0, -1], look: [0, 0, -1], hl: [-0.62, 1.74, 0.18], hr: [0.62, 1.74, 0.18], el: [0, -0.4, 1], er: [0, -0.4, 1], fl: [-0.1, 0.72, 0.02], fr: [0.1, 0.5, 0.53], kl: [0, 0.4, -1], kr: [0, 0, -1], tl: [0, 0, -1], tr: [0, 0, -1] }, m: [0.16, 0.42] },
  },
};
const PLACE = { reformer: [-1.5, 1.35, X90], cadillac: [2.05, -1.6, X90], chair: [4.35, 1.5, 0.12] }, SIDE = { reformer: [0.62, 0.95, -1.15], cadillac: [0.3, -0.55, 0.95], chair: [2.95, 1.25, 1.25] };

class Coil extends Curve { getPoint(t, out = new Vector3()) { const a = t * Math.PI * 2 * 12; return out.set(Math.cos(a) * 0.036, Math.sin(a) * 0.036, t); } }

export function start(canvas, { still = false, onLost, sign = '' } = {}) {
  const K = kit(canvas, { still, onLost, exposure: 1.0 }), { scene, mat, add, box, soft, cyl, ball, group, tube, rod, paint, puff, rnd, many, person } = K;
  const BIRCH = mat(0xe2bf92, 0.55), OAK = mat(0xc99a6b, 0.6), STEEL = mat(0xe9ecec, 0.25, { metalness: 0.75 }), PAD = mat(APRICOT, 0.75), WALL = mat(0xffeedd, 0.95), DARK = mat(COCOA, 0.7), WHITE = mat(0xffffff, 0.7), BLACK = mat(0x2a2320, 0.8);
  scene.background = paint(16, 512, (g, w, h) => { const r = g.createLinearGradient(0, 0, 0, h); r.addColorStop(0, '#86c1e6'); r.addColorStop(0.42, '#bfe0f1'); r.addColorStop(0.62, '#e6f2f6'); r.addColorStop(1, '#d9e3e6'); g.fillStyle = r; g.fillRect(0, 0, w, h); });
  scene.fog = new Fog(0xdcebf2, 26, 92);
  scene.add(new HemisphereLight(0xeaf5ff, 0xe8c0a2, 1.75)); const sun = new DirectionalLight(0xffe9c9, 3.2); sun.position.set(-8, 12, -9); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.radius = 3; sun.shadow.bias = -0.0005; sun.shadow.normalBias = 0.025; Object.assign(sun.shadow.camera, { left: -10, right: 10, top: 9, bottom: -9, far: 40 }); scene.add(sun);
  const fill = new DirectionalLight(0xfff3e6, 0.9); fill.position.set(8, 7, 12); scene.add(fill);

  /* 도시: 창밖과 건물 둘레 */
  const facade = (wall, win, lit) => { const t = paint(128, 128, (g) => { g.fillStyle = wall; g.fillRect(0, 0, 128, 128); for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) { g.fillStyle = rnd() > 0.8 ? lit : win; g.fillRect(5 + x * 32, 7 + y * 32, 22, 19); g.fillStyle = 'rgba(255,255,255,.22)'; g.fillRect(5 + x * 32, 7 + y * 32, 22, 5); } }); t.wrapS = t.wrapT = RepeatWrapping; return new MeshStandardMaterial({ map: t, roughness: 0.8 }); };
  const FACE = [facade('#f2e4d6', '#8fb6cc', '#ffe3a8'), facade('#d9b49a', '#6f97b0', '#ffdf9c'), facade('#cfdde2', '#7ba6c0', '#fff0c8'), facade('#b9806a', '#8db3c6', '#ffe3a8'), facade('#fbfaf6', '#93bcd2', '#ffe9bd')], ROOF = mat(0xcfc6bc, 1);
  const tower = (x, z, w, d, h, k) => { const g = new BoxGeometry(w, h, d), u = g.attributes.uv, n = g.attributes.normal; for (let i = 0; i < u.count; i++) { if (Math.abs(n.getY(i)) > 0.5) { u.setXY(i, 0.01, 0.99); continue; } const s = Math.abs(n.getX(i)) > 0.5 ? d : w; u.setXY(i, u.getX(i) * Math.max(1, Math.round(s / 1.5)) / 2, u.getY(i) * Math.round(h / 1.5) / 2); } const m = add(g, FACE[k % 5], x, h / 2 - 15, z, scene, false); m.receiveShadow = false; box(w + 0.3, 0.4, d + 0.3, ROOF, x, h - 14.9, z, scene, false); if (k % 3 === 0) cyl(0.7, 0.7, 1.2, 0xb8c6ca, x + w * 0.2, h - 14.1, z, scene, 14, false); else if (k % 3 === 1) box(1.3, 0.9, 1.1, 0xe8e2d9, x - w * 0.2, h - 14.3, z, scene, false); };
  let k = 0; for (let r = 0; r < 5; r++) for (let i = -11; i < 9; i++) { const x = i * 7.6 + (r % 2) * 3.2 + rnd() * 1.6, z = -23 - r * 11 - rnd() * 3; tower(x, z, 4.6 + rnd() * 2.4, 4.6 + rnd() * 2, 9 + rnd() * (7 + r * 3.4), k++); }
  for (const [x, z, h] of [[-15, -8, 14], [-23, -13, 17], [-17, 4, 11], [-26, 0, 13], [16, -9, 15], [24, -12, 18], [19, 3, 12], [28, -1, 14], [-33, -7, 20], [35, -8, 19]]) tower(x, z, 5.6, 5.4, h, k++);
  add(new PlaneGeometry(260, 200), mat(0xb9c1c0, 1), 0, -15, -40, scene, false).rotation.x = -X90;
  // 고가 철길과 지나가는 전철
  box(200, 0.7, 2.6, 0xd6cdc4, 0, -1.7, -15.4, scene, false); for (const s of [-1, 1]) box(200, 0.5, 0.12, 0xf3ede6, 0, -1.15, -15.4 + s * 1.25, scene, false); for (let i = -9; i < 10; i++) cyl(0.6, 0.7, 13.4, 0xcfc6bd, i * 10, -8.6, -15.4, scene, 10, false);
  const train = group(0, -0.35, -15.4); train.userData.live = true; const glassT = mat(0x4f7f99, 0.25); for (let i = 0; i < 6; i++) { const c = group(i * 5.7, 0, 0, 0, train); soft(5.5, 1.9, 1.9, WHITE, 0, 0, 0, c, 0.24, false); box(5.52, 0.26, 1.93, mat(APRICOT, 0.6), 0, -0.55, 0, c, false); for (let j = 0; j < 5; j++) box(0.76, 0.66, 1.94, glassT, -2.1 + j * 1.05, 0.28, 0, c, false); }
  const clouds = Array.from({ length: 5 }, (_, i) => { const g = group(-46 + i * 23, 13 + (i % 3) * 4.5, -64); g.userData.live = true; const m = new MeshBasicMaterial({ color: 0xffffff, fog: false }); for (let j = 0; j < 6; j++) ball(2 + rnd() * 1.6, m, j * 2.1 - 5, Math.sin(j * 1.2) * 0.9, rnd(), g, 12, false).scale.set(1.3, 0.72, 0.8); return g; });
  const birds = Array.from({ length: 5 }, (_, i) => { const g = group(); g.userData.live = true; g.wing = [-1, 1].map((s) => { const w = group(0, 0, 0, 0, g); box(0.5, 0.02, 0.16, BLACK, s * 0.25, 0, 0, w, false); return w; }); g.k = i; return g; });

  /* 방: 바닥, 창, 거울 벽 */
  const W = 5.9, B = -3.7, F = 3.4, H = 3.5;
  box(2 * W + 0.3, 0.42, F - B + 0.3, 0xf3e4d6, 0, -0.23, (F + B) / 2, scene); box(2 * W + 0.36, 0.1, F - B + 0.36, DARK, 0, -0.49, (F + B) / 2, scene); box(2 * W + 0.1, 14, F - B + 0.1, 0xc9764f, 0, -7.55, (F + B) / 2, scene, false);
  for (let f = 0; f < 3; f++) for (let i = 0; i < 6; i++) { box(1.35, 1.7, 0.1, 0x7fa9bf, -4.9 + i * 1.96, -2.1 - f * 3.1, F + 0.06, scene, false); box(1.5, 0.12, 0.2, 0xfff4ea, -4.9 + i * 1.96, -3 - f * 3.1, F + 0.1, scene, false); if (i < 4) box(0.1, 1.7, 1.2, 0x7fa9bf, W + 0.06, -2.1 - f * 3.1, B + 1.1 + i * 1.65, scene, false); }
  const planks = []; for (let r = 0; r < 24; r++) for (let c = -1; c < 7; c++) { const x0 = Math.max(-W, -W + c * 2 + (r % 3) * 0.66), x1 = Math.min(W, -W + c * 2 + (r % 3) * 0.66 + 1.985); if (x1 - x0 > 0.05) planks.push({ p: [(x0 + x1) / 2, 0, B + 0.15 + r * 0.296], s: [x1 - x0, 1, 1], c: [0xe2bb8a, 0xd8ae7c, 0xe8c598, 0xd2a673][Math.floor(rnd() * 4)] }); } many(new BoxGeometry(1, 0.05, 0.288), mat(0xffffff, 0.5), planks, scene, false);
  // 창은 바닥부터 천장까지. 가운데 아치 창 셋
  const N = 6, S = 2 * W / N; box(2 * W + 0.3, 0.62, 0.24, WALL, 0, H - 0.31, B, scene); box(2 * W + 0.3, 0.14, 0.34, WHITE, 0, H + 0.05, B, scene); box(2 * W, 0.2, 0.22, WALL, 0, 0.1, B, scene);
  for (let i = 0; i <= N; i++) box(i % N ? 0.14 : 0.3, H, 0.26, WALL, -W + i * S, H / 2, B, scene); for (let i = 0; i < N; i++) { box(S, 0.05, 0.08, WHITE, -W + (i + 0.5) * S, 2.2, B, scene); box(0.05, 2.7, 0.08, WHITE, -W + (i + 0.5) * S, 1.5, B, scene); }
  add(new PlaneGeometry(2 * W, 2.7), new MeshStandardMaterial({ color: 0xd8efff, transparent: true, opacity: 0.12, roughness: 0.05, depthWrite: false }), 0, 1.5, B + 0.02, scene, false);
  // 얇은 커튼
  for (const s of [-1, 1]) for (let i = 0; i < 9; i++) cyl(0.075, 0.09, 2.85, mat(0xfff7ee, 0.95), s * (W - 0.35 - i * 0.12), 1.47, B + 0.26 + (i % 2) * 0.06, scene, 8);
  rod([-W, 2.93, B + 0.28], [W, 2.93, B + 0.28], 0.025, DARK, scene);
  // 왼쪽 벽: 거울과 연습봉
  box(0.24, H, F - B, WALL, -W, H / 2, (F + B) / 2, scene); box(0.34, 0.14, F - B + 0.1, WHITE, -W, H + 0.05, (F + B) / 2, scene); box(0.06, 0.16, F - B, WHITE, -W + 0.15, 0.1, (F + B) / 2, scene);
  const mirror = add(new PlaneGeometry(3.5, 2.1), new MeshStandardMaterial({ roughness: 0.12, metalness: 0.1, map: paint(700, 420, (g, w, h) => { const r = g.createLinearGradient(0, 0, w, h); r.addColorStop(0, '#f4e7da'); r.addColorStop(0.45, '#dcebf1'); r.addColorStop(1, '#f1d9c2'); g.fillStyle = r; g.fillRect(0, 0, w, h); g.fillStyle = '#c4dfec'; for (let i = 0; i < 5; i++) g.fillRect(330 + i * 74, 46, 62, 260); g.fillStyle = '#e7c69b'; g.fillRect(0, 330, w, 90); g.fillStyle = 'rgba(255,255,255,.4)'; g.beginPath(); g.moveTo(90, 0); g.lineTo(190, 0); g.lineTo(60, h); g.lineTo(-40, h); g.fill(); }) }), -W + 0.135, 1.62, -1.6, scene, false); mirror.rotation.y = X90; for (const y of [0.55, 2.69]) box(0.05, 0.05, 3.6, OAK, -W + 0.14, y, -1.6, scene); for (const z of [-3.38, 0.18]) box(0.05, 2.18, 0.05, OAK, -W + 0.14, 1.62, z, scene);
  rod([-W + 0.42, 1.02, -3.3], [-W + 0.42, 1.02, 0.1], 0.032, OAK, scene); for (const z of [-3, -1.6, -0.2]) rod([-W + 0.12, 1.02, z], [-W + 0.42, 1.02, z], 0.02, STEEL, scene);
  // 등뼈 스물네 개 그림
  add(new PlaneGeometry(1.05, 2.1), new MeshStandardMaterial({ roughness: 1, map: paint(420, 840, (g, w, h) => { g.fillStyle = '#f0936a'; g.fillRect(0, 0, w, h); g.fillStyle = '#fff4ea'; for (let i = 0; i < 24; i++) { const t = i / 23, x = w / 2 + Math.sin(t * 6.1 + 0.5) * 40, y = 84 + t * 560, s = 24 + t * 34; g.save(); g.translate(x, y); g.rotate(Math.cos(t * 6.1 + 0.5) * -0.32); g.beginPath(); g.roundRect(-s, -8 - t * 2, s * 2, 15 + t * 5, 8); g.fill(); g.restore(); } g.font = '700 58px Sunflower,sans-serif'; g.textAlign = 'center'; g.fillText(sign, w / 2, 762, w - 50); }) }), -W + 0.135, 1.75, 1.75, scene, false).rotation.y = X90;
  // 매단 등
  for (const [x, z] of [[-3.2, -1.3], [0, -1.3], [3.2, -1.3]]) { box(0.015, 1.2, 0.015, DARK, x, H - 0.45, z, scene, false); const s = add(new SphereGeometry(0.34, 24, 12, 0, 6.3, 0, X90), mat(0xfffaf3, 0.6, { side: DoubleSide }), x, H - 1.08, z, scene, false); s.scale.y = 0.62; ball(0.09, mat(0xfff0cf, 0.5, { emissive: 0xffe2ae, emissiveIntensity: 0.9 }), x, H - 1.06, z, scene, 12, false); } for (const z of [-1.3]) { rod([-W, H + 0.12, z], [W, H + 0.12, z], 0.05, OAK, scene); }

  /* 화분, 선반, 짐볼, 곡선 배럴, 고양이 */
  const plant = (x, z, s) => { const g = group(x, 0, z); g.scale.setScalar(s); cyl(0.24, 0.17, 0.42, 0xfffaf3, 0, 0.23, 0, g, 20); for (let i = 0; i < 9; i++) { const a = i * 2.4, r = 0.25 + (i % 3) * 0.14, y = 0.95 + (i % 4) * 0.22; tube([[0, 0.4, 0], [Math.cos(a) * r * 0.4, y * 0.75, Math.sin(a) * r * 0.4], [Math.cos(a) * r, y, Math.sin(a) * r]], 0.013, 0x5c7a45, g, 8); const l = ball(0.2, i % 2 ? 0x5d8a52 : 0x74a062, Math.cos(a) * r * 1.35, y + 0.04, Math.sin(a) * r * 1.35, g, 10); l.scale.set(1, 0.12, 0.62); l.rotation.set(0.3, -a, 0.35); } }; plant(-5.2, 2.75, 1.05); plant(5.25, -3.05, 1.35); plant(-5.3, -3.1, 1.1);
  const shelf = group(-0.6, 0, -3.3); for (const y of [0.14, 0.56]) box(2, 0.05, 0.42, OAK, 0, y, 0, shelf); for (const x of [-0.97, 0.97]) box(0.05, 0.6, 0.42, OAK, x, 0.3, 0, shelf); for (let i = 0; i < 6; i++) { const m = cyl(0.08, 0.08, 0.38, [APRICOT, 0x7fa9bf, 0xf2cf7a, 0xd9c7e0][i % 4], -0.75 + i * 0.2, 0.25, 0, shelf, 14); m.rotation.x = X90; } ball(0.17, 0x7fa9bf, 0.62, 0.34, 0, shelf, 18); ball(0.12, 0xf2cf7a, 0.35, 0.29, 0.05, shelf, 16); for (let i = 0; i < 3; i++) { const t = add(new TorusGeometry(0.17, 0.018, 8, 28), [APRICOT, 0x43261b, 0x7fa9bf][i], -0.6 + i * 0.13, 0.77, -0.02 - i * 0.02, shelf); t.rotation.y = 0.12; } for (let i = 0; i < 4; i++) cyl(0.035, 0.035, 0.2, 0xffffff, 0.15 + i * 0.12, 0.68, 0, shelf, 10);
  ball(0.42, 0x8fb9cf, 0.95, 0.44, -3.02, scene, 26);
  const barrel = group(-4.1, 0, -1.5, X90 + 0.25); { const b = add(new CylinderGeometry(0.5, 0.5, 0.62, 30, 1, false, 0, Math.PI), PAD, 0, 0.5, 0.35, barrel); b.rotation.set(0, 0, X90); b.rotation.order = 'YXZ'; soft(0.6, 0.5, 0.86, BIRCH, 0, 0.28, 0.35, barrel, 0.04); for (const s of [-1, 1]) rod([s * 0.3, 0.08, -0.72], [s * 0.3, 1.02, -0.62], 0.03, BIRCH, barrel); for (let i = 0; i < 5; i++) rod([-0.3, 0.2 + i * 0.19, -0.71 + i * 0.02], [0.3, 0.2 + i * 0.19, -0.71 + i * 0.02], 0.022, OAK, barrel); for (const s of [-1, 1]) rod([s * 0.26, 0.09, -0.7], [s * 0.26, 0.09, 0.7], 0.03, BIRCH, barrel); }
  const cat = group(1.5, 0.03, 2.75, 0.55); cat.scale.setScalar(1.2); cat.userData.live = true; { const fur = mat(0xfff7ee, 0.95), dot = mat(0xe09a63, 0.95); const b = ball(0.16, fur, 0, 0.13, 0, cat, 16); b.scale.set(0.85, 0.72, 1.7); ball(0.11, dot, 0.02, 0.19, -0.1, cat, 12).scale.set(1, 0.65, 1.1); cat.head = group(0, 0.24, 0.26, 0, cat); ball(0.105, fur, 0, 0, 0, cat.head, 16).scale.set(1.08, 0.92, 0.95); for (const s of [-1, 1]) { const e = add(new CylinderGeometry(0.001, 0.045, 0.085, 4), s > 0 ? dot : fur, s * 0.065, 0.1, 0, cat.head); e.rotation.z = -s * 0.2; ball(0.012, BLACK, s * 0.04, 0.012, 0.096, cat.head, 6); const l = add(new CapsuleGeometry(0.032, 0.14, 4, 8), fur, s * 0.07, 0.035, 0.26, cat); l.rotation.x = X90; } ball(0.01, 0xd9765a, 0, -0.012, 0.104, cat.head, 6); cat.tail = group(0, 0.1, -0.25, 0, cat); tube([[0, 0, 0], [0.12, 0, -0.16], [0.28, 0, -0.13], [0.36, 0.03, 0]], 0.028, dot, cat.tail, 14); }

  /* 스프링과 줄: 두 점을 이어 늘어난다 */
  const coil = new TubeGeometry(new Coil(), 240, 0.0085, 5), stretch = (o, a, b) => { o.position.set(...a); const d = V(b[0] - a[0], b[1] - a[1], b[2] - a[2]), l = d.length(); o.quaternion.setFromUnitVectors(V(0, 0, 1), d.normalize()); o.scale.z = l; };
  const spring = (color, parent) => { const m = new Mesh(coil, mat(color, 0.35, { metalness: 0.35 })); m.castShadow = true; m.userData.live = true; parent.add(m); return m; };
  const cord = (parent, r = 0.012, c = 0xfff4ea) => { const m = new Mesh(new CylinderGeometry(r, r, 1, 8).rotateX(X90).translate(0, 0, 0.5), mat(c, 0.8)); m.userData.live = true; m.castShadow = true; parent.add(m); return m; };

  /* 리포머. 발판이 +z 끝에 있다 */
  const SC = 1.18, station = (key) => { const [x, z, r] = PLACE[key], g = group(x, 0.025, z, r); g.scale.setScalar(SC); return g; };
  const reformer = (g) => {
    for (const s of [-1, 1]) { soft(0.075, 0.15, 2.46, BIRCH, s * 0.35, 0.29, 0, g, 0.02); box(0.02, 0.02, 2.3, STEEL, s * 0.3, 0.375, 0, g); for (const z of [-1.12, 1.12]) soft(0.09, 0.24, 0.09, BIRCH, s * 0.35, 0.12, z, g, 0.02); }
    for (const z of [-1.2, 1.2]) soft(0.78, 0.17, 0.07, BIRCH, 0, 0.29, z, g, 0.02); box(0.62, 0.03, 0.05, STEEL, 0, 0.34, 1.02, g);
    for (const s of [-1, 1]) { rod([s * 0.31, 0.34, 0.98], [s * 0.31, 0.76, 1.11], 0.018, STEEL, g); rod([s * 0.35, 0.34, -1.14], [s * 0.35, 0.92, -1.14], 0.018, STEEL, g); ball(0.035, DARK, s * 0.35, 0.93, -1.14, g, 10); } const bar = add(new CapsuleGeometry(0.032, 0.58, 6, 12), PAD, 0, 0.76, 1.11, g); bar.rotation.z = X90;
    const cart = group(0, 0, 0, 0, g); cart.userData.live = true; soft(0.6, 0.05, 0.98, BIRCH, 0, 0.395, 0, cart, 0.02); soft(0.6, 0.075, 0.96, PAD, 0, 0.45, 0, cart, 0.035); soft(0.3, 0.07, 0.24, PAD, 0, 0.47, -0.62, cart, 0.03); for (const s of [-1, 1]) soft(0.09, 0.16, 0.08, DARK, s * 0.17, 0.54, -0.44, cart, 0.03); return cart;
  };
  const RG = station('reformer'), cart = reformer(RG), rSprings = SPRING.map((c, i) => { const s = spring(c, RG); s.k = -0.21 + i * 0.14; return s; }), ropes = [cord(RG), cord(RG)], loops = [-1, 1].map((s) => { const t = new Mesh(new TorusGeometry(0.06, 0.012, 8, 20), DARK); t.userData.live = true; RG.add(t); return t; });
  // 뒤에 놓인 두 번째 리포머
  const G2 = group(-1.9, 0.025, -1.05, X90); G2.scale.setScalar(SC); reformer(G2).position.z = 0.3; for (let i = 0; i < 3; i++) stretch(spring(SPRING[i], G2), [-0.14 + i * 0.14, 0.35, 0.8], [-0.14 + i * 0.14, 0.35, 1.02]);

  /* 캐딜락 */
  const CG = station('cadillac'); soft(0.86, 0.1, 2.3, BIRCH, 0, 0.5, 0, CG, 0.03); soft(0.8, 0.1, 2.24, PAD, 0, 0.6, 0, CG, 0.04); for (const s of [-1, 1]) for (const z of [-1.08, 1.08]) { soft(0.1, 0.47, 0.1, BIRCH, s * 0.37, 0.235, z, CG, 0.02); rod([s * 0.4, 0.5, z], [s * 0.4, 2.12, z], 0.022, STEEL, CG); } for (const s of [-1, 1]) for (const y of [2.12]) rod([s * 0.4, y, -1.08], [s * 0.4, y, 1.08], 0.022, STEEL, CG); for (const z of [-1.08, 1.08]) { rod([-0.4, 2.12, z], [0.4, 2.12, z], 0.022, STEEL, CG); rod([-0.4, 1.75, z], [0.4, 1.75, z], 0.016, STEEL, CG); } rod([-0.4, 2.12, -0.25], [0.4, 2.12, -0.25], 0.02, STEEL, CG);
  const trapeze = group(0, 2.12, -0.25, 0, CG); trapeze.userData.live = true; for (const s of [-1, 1]) rod([s * 0.2, 0, 0], [s * 0.2, -0.5, 0], 0.009, 0xfff4ea, trapeze); rod([-0.24, -0.5, 0], [0.24, -0.5, 0], 0.022, BIRCH, trapeze); for (const s of [-1, 1]) { const f = add(new TorusGeometry(0.075, 0.016, 8, 20), mat(0xfff4ea), s * 0.28, 1.86, -1.02, CG); f.rotation.y = 0.3; }
  const cSprings = [0, 1].map((i) => spring(SPRING[i], CG)), cBar = new Mesh(new CylinderGeometry(0.02, 0.02, 0.62, 12).rotateZ(X90), BIRCH); cBar.userData.live = true; cBar.castShadow = true; CG.add(cBar);

  /* 체어 */
  const HG = station('chair'); soft(0.72, 0.09, 0.56, PAD, 0, 0.64, 0, HG, 0.04); soft(0.74, 0.05, 0.58, BIRCH, 0, 0.58, 0, HG, 0.02); for (const s of [-1, 1]) soft(0.05, 0.56, 0.54, BIRCH, s * 0.345, 0.29, 0, HG, 0.02); soft(0.66, 0.4, 0.04, BIRCH, 0, 0.36, -0.24, HG, 0.02); for (const s of [-1, 1]) soft(0.09, 0.05, 1.24, BIRCH, s * 0.345, 0.03, 0.26, HG, 0.02); for (const s of [-1, 1]) { rod([s * 0.42, 0.5, -0.2], [s * 0.42, 1.32, -0.2], 0.018, STEEL, HG); const h = add(new CapsuleGeometry(0.026, 0.16, 6, 10), DARK, s * 0.42, 1.33, -0.14, HG); h.rotation.x = X90; }
  const pedal = group(0, 0.1, -0.12, 0, HG); pedal.userData.live = true; for (const s of [-1, 1]) rod([s * 0.24, 0, 0], [s * 0.24, 0, 0.62], 0.018, STEEL, pedal); soft(0.6, 0.06, 0.15, PAD, 0, 0.01, 0.67, pedal, 0.025); const hSprings = SPRING.slice(0, 3).map((c, i) => { const s = spring(c, HG); s.k = [-0.17, 0.17, 0][i]; return s; });

  /* 사람 */
  const guest = { reformer: person({ top: 0x7fa9bf, legs: 0x3b4a5e, bun: 1, hair: 0x3a241c }, RG), cadillac: person({ top: 0xf2cf7a, legs: 0x5b4636, hair: 0x231a18 }, CG), chair: person({ top: 0xfffaf3, legs: 0x8a4b36, bun: 1, hair: 0x5a3626 }, HG) }, teacher = person({ top: 0x43261b, legs: 0x43261b, bun: 1, hair: 0x1f1614, sleeve: 0 }, scene, SC);
  const at = V(SIDE.reformer[0], 0.025, SIDE.reformer[1]); teacher.root.position.copy(at); teacher.root.rotation.y = SIDE.reformer[2];
  const dust = Array.from({ length: 26 }, () => { const s = puff(0, 0, 0, 0.035 + rnd() * 0.03, 0xfff3d8); s.userData = [-5 + rnd() * 10, rnd() * 3, -3 + rnd() * 5, rnd() * 6]; return s; });
  K.merge();

  /* 움직임 */
  const now = { reformer: 'first', cadillac: 'first', chair: 'first' }, load = { reformer: [4, 0.32], cadillac: [2, 0], chair: [2, 0.42] }; let active = 'reformer', steps = 0; const PERIOD = 4.6, tmp = V();
  const mix = (a, b, t) => { const o = {}; for (const key of new Set([...Object.keys(a), ...Object.keys(b)])) { const p = a[key], q = b[key]; o[key] = p && q ? p.map((v, i) => v + (q[i] - v) * t) : p || q; } return o; };
  const step = (dt, time) => {
    ['reformer', 'cadillac', 'chair'].forEach((key, i) => {
      const mv = MOVES[key][now[key]], raw = still ? 0.62 : (Math.sin((time / PERIOD + i * 0.3) * Math.PI * 2 - X90) + 1) / 2, t = raw * raw * (3 - 2 * raw), pose = mix(mv.a, mv.b, t), g = guest[key]; if (mv.arc) { const d = V(pose.fl[0] - 0.085, pose.fl[1] - pose.p[1], pose.fl[2] - pose.p[2]).setLength(0.832); pose.fl = [d.x + 0.085, d.y + pose.p[1], d.z + pose.p[2]]; } if (still) g.set(pose, true); else { g.set(pose); g.step(dt, 9); }
      const st = load[key]; st[0] = mv.s; const want = mv.m ? mv.m[0] + (mv.m[1] - mv.m[0]) * t : 0; st[1] += (want - st[1]) * (still ? 1 : 1 - Math.exp(-dt * 9)); const q = g.now;
      if (key === 'reformer') { cart.position.z = st[1]; rSprings.forEach((s, j) => { s.visible = j < mv.s; stretch(s, [s.k, 0.35, st[1] + 0.47], [s.k, 0.35, 1.02]); }); ropes.forEach((c, j) => { const sg = j ? -1 : 1, foot = q[j ? 'fr' : 'fl'], end = mv.rope ? [foot.x, foot.y, foot.z] : [sg * 0.27, 0.53, st[1] - 0.42]; stretch(c, [sg * 0.35, 0.9, -1.14], end); loops[j].position.set(...end); loops[j].rotation.x = mv.rope ? 1.1 : X90; }); }
      if (key === 'cadillac') { cSprings.forEach((s, j) => { const sg = mv.s === 1 ? 0 : j ? -1 : 1; s.visible = j < mv.s; if (mv.leg) { const f = q[j ? 'fr' : 'fl']; stretch(s, [sg * 0.3, 1.75, -1.08], [f.x, f.y, f.z]); } else { const h = q[j ? 'hr' : 'hl']; stretch(s, [sg * 0.27, mv.s === 1 ? 2.12 : 1.75, 1.08], [sg * 0.28, h.y + 0.03, h.z + 0.03]); } }); cBar.visible = !mv.leg; cBar.position.set(0, (q.hl.y + q.hr.y) / 2 + 0.03, (q.hl.z + q.hr.z) / 2 + 0.03); }
      if (key === 'chair') { pedal.rotation.x = -Math.atan2(st[1] - 0.1, 0.67); hSprings.forEach((s, j) => { s.visible = j < mv.s; stretch(s, [s.k, 0.52, -0.18], [s.k, 0.1 + (st[1] - 0.1) * 0.55, 0.25]); }); }
    });
    // 선생님은 고른 기구 옆으로 걸어간다
    const [sx, sz, sr] = SIDE[active]; tmp.set(sx, 0.025, sz).sub(at); const far = tmp.length(), go = Math.min(far, dt * 1.5), walk = far > 0.04 && !still; if (still) at.set(sx, 0.025, sz); else if (far > 1e-4) at.addScaledVector(tmp.normalize(), go); teacher.root.position.copy(at); const face = walk ? Math.atan2(tmp.x, tmp.z) : sr; let d = (face - teacher.root.rotation.y) % (Math.PI * 2); if (d > Math.PI) d -= Math.PI * 2; if (d < -Math.PI) d += Math.PI * 2; teacher.root.rotation.y += d * (still ? 1 : 1 - Math.exp(-dt * 6));
    if (walk) { steps += dt * 7; const s = Math.sin(steps), c = Math.cos(steps); teacher.set({ p: [0, 0.92 + Math.abs(s) * 0.015, 0], n: [0, 1.42 + Math.abs(s) * 0.015, 0.02], fl: [0.08, 0.09 + Math.max(0, c) * 0.09, s * 0.24], fr: [-0.08, 0.09 + Math.max(0, -c) * 0.09, -s * 0.24], hl: [0.23, 0.95, -s * 0.2], hr: [-0.23, 0.95, s * 0.2] }); teacher.step(dt, 16); }
    else { teacher.set({ p: [0, 0.93, 0], n: [0, 1.42, 0.05], look: [0, -0.35, 1], h: [0, 1, 0.12], hl: [0.2, 1.12 + Math.sin(time * 1.1) * 0.05, 0.4], hr: [-0.21, 0.99, 0.04], er: [-1, 0, -0.35], el: [0.7, -0.6, -0.3] }, still); teacher.step(dt, 5); }
    train.position.x = ((time * 7.5) % 150) - 96; clouds.forEach((c, i) => { c.position.x = ((-46 + i * 23 + time * 0.35 + 60) % 120) - 60; }); birds.forEach((b) => { const t = time * 0.5 + b.k * 0.5; b.position.set(-14 + ((time * 2.2 + b.k * 1.3) % 42), 6.6 + Math.sin(t) * 0.6 + (b.k % 2) * 0.6, -13 - b.k * 0.5); b.rotation.y = 0; b.wing[0].rotation.z = Math.sin(time * 9 + b.k) * 0.6; b.wing[1].rotation.z = -Math.sin(time * 9 + b.k) * 0.6; });
    trapeze.rotation.x = Math.sin(time * 1.2) * 0.05; cat.head.rotation.y = Math.sin(time * 0.5) * 0.6; cat.head.rotation.z = Math.sin(time * 0.33) * 0.07; cat.tail.rotation.y = Math.sin(time * 1.3) * 0.35;
    dust.forEach((s) => { const [x, y, z, p] = s.userData; s.position.set(x + Math.sin(time * 0.2 + p) * 0.5, (y + time * 0.05) % 3, z + Math.cos(time * 0.17 + p) * 0.4); s.material.opacity = 0.35 + Math.sin(time + p) * 0.25; });
  };
  const VIEW = { all: { x: 0.2, y: 1.45, z: -0.3, yaw: 0.42, pitch: 0.165, r: 18.6 }, reformer: { x: -2.1, y: 1.15, z: 1.2, yaw: 0.3, pitch: 0.2, r: 11.2 }, cadillac: { x: 1.2, y: 1.45, z: -1.4, yaw: 0.12, pitch: 0.17, r: 11.8 }, chair: { x: 3.1, y: 1.45, z: 1.4, yaw: 0.62, pitch: 0.15, r: 11 } };
  const R = K.run({ step, view: VIEW.all, limit: [-0.55, 0.45], lift: [-0.12, 0.35], slow: 2.2, frame: (w, h, wide) => (wide ? { x: -0.06, y: 0.085, zoom: Math.max(1, 1.62 / (w / h)) } : { zoom: Math.max(1, 1.0 / (w / h)), y: -0.065 }) }); R.settle();
  return {
    // key: reformer, cadillac, chair. how: first(처음), again(쉬었다가 다시), used(해 봤음). near 가 참이면 그 기구로 다가간다
    set(key, how, near) { active = key; for (const k2 in now) now[k2] = 'first'; now[key] = how; R.look(near ? VIEW[key] : VIEW.all); R.settle(); },
    all() { R.look(VIEW.all); R.settle(); }, look: R.look, jump: R.jump, get info() { return R.info; },
  };
}
