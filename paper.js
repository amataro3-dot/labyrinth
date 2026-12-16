/* ノート風の見た目の部品(ペーパーゲームシリーズ)。main.js が読む(import)。
   - 線・丸・コマ・盤面は、ペンで描いたように少しゆらした SVG を作る。
   - ゆれ方は「種」(seed)で決まるので、描きなおしても形は変わらない(試合中に線が動かない)。
   - 決まったことは、メモ(muddys-notes)の labyrinth_spec.md「8. 見た目」。 */

export const INK = "#26324d", BLUE = "#2f6fd6", RED = "#e0483d", GREEN = "#2f9d58", ORANGE = "#e08a1e", GRAY = "#8a93a6";

/* ---- 乱数(種が同じなら、いつも同じ形) ---- */
let seed = 7;
const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647, j = a => (rnd() - .5) * 2 * a;
const hash = s => { let h = 7; for (const c of String(s)) h = (h * 31 + c.codePointAt(0)) % 2147480000; return h + 11; };
const setSeed = s => { seed = typeof s === "number" ? s : hash(s); if (typeof s !== "number") { rnd(); rnd(); rnd(); } };

/* ---- 色 ---- */
/* 色 c を p(0〜1)だけ残して、紙の色にまぜる */
export const tint = (c, p = .22, base = [255, 253, 243]) => {
  const n = parseInt(c.slice(1), 16);
  return "#" + [16, 8, 0].map((s, i) => Math.round(((n >> s) & 255) * p + base[i] * (1 - p)).toString(16).padStart(2, "0")).join("");
};
const WHITE = [255, 255, 255];
/* 進めるマスのマーカー・「▶ 〇〇の番」のふせん(青と赤は見本で決めた色) */
export const marker = c => ({ [BLUE]: "#8fc3ff", [RED]: "#ff9e96" }[c] || tint(c, .5, WHITE));
export const fusen = c => ({ [BLUE]: "#a9d3ff", [RED]: "#ffb3ac" }[c] || tint(c, .4, WHITE));

/* ---- 線と丸 ---- */
/* 手描きの線(少しゆれる。n 回なぞる)。an = 線がのびるように描くアニメ(開始のミリ秒) */
function pen(x1, y1, x2, y2, col, w, n = 2, a = 1.2, an = null) {
  let s = "";
  for (let i = 0; i < n; i++) {
    const mx = (x1 + x2) / 2 + j(a * 1.5), my = (y1 + y2) / 2 + j(a * 1.5);
    s += `<path d="M${(x1 + j(a)).toFixed(1)},${(y1 + j(a)).toFixed(1)} Q${mx.toFixed(1)},${my.toFixed(1)} ${(x2 + j(a)).toFixed(1)},${(y2 + j(a)).toFixed(1)}" stroke="${col}" stroke-width="${w * (i ? .7 : 1)}" fill="none" stroke-linecap="round" opacity="${i ? .6 : .95}"${an === null ? "" : drawIn(an + i * 60, 220)}/>`;
  }
  return s;
}
/* ペンで描いている動き(style.css の @keyframes pen)。時間がすぎていれば、描き終わった形になる */
const drawIn = (delay, dur) => ` pathLength="1" class="dr" style="animation-delay:${Math.round(delay)}ms;animation-duration:${dur}ms"`;
/* ヘンテコ丸(手で描いた、ゆがんだ丸。描き終わりが少し重なる) */
function loop(cx, cy, rx, ry, wob = .06, n = 26) {
  let d = ""; const st = rnd() * 6;
  for (let k = 0; k <= n; k++) { const t = st + k / 24 * Math.PI * 2, f = 1 + j(wob); d += (k ? "L" : "M") + (cx + Math.cos(t) * rx * f).toFixed(1) + "," + (cy + Math.sin(t) * ry * f).toFixed(1); }
  return d;
}
const circ = (cx, cy, rx, ry, col, w) => `<path d="${loop(cx, cy, rx, ry)}" stroke="${col}" stroke-width="${w}" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`;

/* ---- コマ(白いシールに、名前の頭文字) ---- */
const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
export const initial = n => [...String(n || "?")][0];
function pawn(col, ch, cx, cy, s = 1) {
  const d = loop(0, 0, 12.5, 11.9, .07);
  return `<g transform="translate(${cx.toFixed(1)},${cy.toFixed(1)}) scale(${s})"><path d="${d}" transform="translate(1.5,2)" fill="#0003"/><path d="${d}" fill="#fff"/>${circ(0, 0, 12.8, 12.2, "#23262e", 2.2)}<text class="ini" x="0" y="6" font-size="17" fill="${col}" stroke="${col}" stroke-width=".5">${esc(ch)}</text></g>`;
}
/* 名前の横に出すシール */
export function sticker(col, name) { setSeed("st" + name); return `<svg class="st" viewBox="-16 -16 32 32" aria-hidden="true">${pawn(col, initial(name), 0, 0)}</svg>`; }

/* ---- 小さい部品 ---- */
/* 選んだものを囲む丸 */
export function ring(col = BLUE, sd = 9) { setSeed(sd); return `<svg class="ring" viewBox="0 0 100 50" preserveAspectRatio="none" aria-hidden="true">${circ(50, 25, 46, 22, col, 2.4).replace("/>", ' vector-effect="non-scaling-stroke"/>')}</svg>`; }
/* 入力欄の下線 */
export function underline(sd = 9) { setSeed(sd); return `<svg class="ul" viewBox="0 0 300 8" preserveAspectRatio="none" aria-hidden="true">${pen(0, 5, 300, 4, INK, 1.6, 1, 1.2)}</svg>`; }
/* 正の字(n 画) */
export function tally(n, max) {
  setSeed(33); const st = [[4, 3, 20, 3], [12, 3, 12, 23], [12, 13, 19, 13], [6, 11, 6, 23], [3, 23, 21, 23]]; let t = "";
  for (let i = 0; i < n; i++) { const k = Math.floor(i / 5) * 24, [a, b, c, d] = st[i % 5]; t += pen(a + k, b, c + k, d, INK, 2, 1, .5); }
  const w = Math.max(2, Math.ceil(max / 5)) * 24;
  return `<svg class="tal" viewBox="0 0 ${w} 26" style="width:${w}px" aria-hidden="true">${t}</svg>`;
}
export const crown = `<svg class="cr" viewBox="0 0 22 18" aria-hidden="true"><path d="M3,15 L2,5 L7,10 L11,3 L15,10 L20,5 L19,15 Z" fill="#ffd54a" stroke="${INK}" stroke-width="1.1" stroke-linejoin="round"/></svg>`;
/* 最初の画面の落書き(小さい迷路) */
export function doodle() {
  setSeed(9); let s = "";
  for (const [a, b, c, d] of [[4, 4, 52, 4], [4, 4, 4, 52], [52, 4, 52, 52], [4, 52, 52, 52], [18, 4, 18, 30], [4, 40, 30, 40], [30, 18, 30, 52], [30, 18, 44, 18], [44, 30, 52, 30], [44, 30, 44, 44]]) s += pen(a, b, c, d, INK, 1.8, 1, .8);
  return `<svg class="dood" viewBox="0 0 60 60" aria-hidden="true">${s}<circle cx="11" cy="47" r="3" fill="${GREEN}"/><path d="M46,9 l2,4 4,.5 -3,3 1,4 -4,-2 -4,2 1,-4 -3,-3 4,-.5z" fill="${ORANGE}"/><path d="M11,47 Q12,34 22,34 T24,12 T46,12" fill="none" stroke="${BLUE}" stroke-width="1.6" stroke-dasharray="1 4" stroke-linecap="round"/></svg>`;
}

/* 設定の、点線のわく */
export function frame() {
  setSeed(21); const g = "#7d879c", l = (...a) => pen(...a, g, 1.5, 1, 1);
  return `<svg class="box" viewBox="0 0 324 300" preserveAspectRatio="none" aria-hidden="true"><g stroke-dasharray="5 5">${(l(2, 2, 322, 3) + l(322, 3, 321, 298) + l(321, 298, 2, 297) + l(2, 297, 2, 2)).replace(/\/>/g, ' vector-effect="non-scaling-stroke"/>')}</g></svg>`;
}
/* ペンで描いたチェック */
export function check(on, dim) {
  setSeed(17); const c = dim ? "#a3aab8" : INK, l = (...a) => pen(...a, c, 1.5, 1, .6);
  return `<svg class="cb" viewBox="0 0 20 20" aria-hidden="true">${l(3, 4, 17, 3) + l(17, 3, 17, 17) + l(17, 17, 3, 17) + l(3, 17, 3, 4)}${on ? `<path d="M5,10 L9,15 L19,1" stroke="${dim ? c : BLUE}" stroke-width="2.6" fill="none" stroke-linecap="round" stroke-linejoin="round"/>` : ""}</svg>`;
}
/* 線の見本(前半 c1・後半 c2) */
export const sample = (c1, c2) => `<svg class="smp" viewBox="0 0 26 10" aria-hidden="true"><path d="M2,5 L13,5" stroke="${c1}" stroke-width="4" stroke-linecap="round"/><path d="M13,5 L24,5" stroke="${c2}" stroke-width="4" stroke-linecap="round"/></svg>`;
/* えんぴつの時計: 円のたった時間を灰色でぬる。中にのこり秒数 */
export function clock(left, total) {
  setSeed(12); const f = Math.min(.999, Math.max(0, 1 - left / total)), t = -Math.PI / 2 + f * 2 * Math.PI;
  return `<svg class="clk" viewBox="0 0 54 54" role="timer"><circle cx="27" cy="27" r="22" fill="#fff8"/><path d="M27,27 L27,5 A22,22 0 ${f > .5 ? 1 : 0} 1 ${(27 + 22 * Math.cos(t)).toFixed(1)},${(27 + 22 * Math.sin(t)).toFixed(1)} Z" fill="#9aa6bd" opacity=".35"/>${circ(27, 27, 23, 23, INK, 2)}<text class="cv" x="27" y="36" font-size="26" fill="${RED}">${left}</text></svg>`;
}
/* ゴールした人のシールを囲む、赤ペンの花丸(マルチの順番の列) */
export function wreath() {
  setSeed(31); let d = ""; for (let k = 0; k <= 120; k++) { const t = 1.3 + k / 120 * Math.PI * 2.3, r = 15.5 + Math.sin(t * 7) * 1.8 + j(.3); d += (k ? "L" : "M") + (Math.cos(t) * r).toFixed(1) + "," + (Math.sin(t) * r * .95).toFixed(1); }
  return `<svg class="hm" viewBox="-20 -20 40 40" aria-hidden="true"><path d="${d}" stroke="${RED}" stroke-width="1.6" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
}

/* ---- 盤面 ----
   B = {S, G, w:[壁のキー]}、o の中身:
   seed 外わくの形(上=11・下=5) / act 外わくの色(番の人の色) / can 進めるマス + hl マーカーの色
   path・pcol 通った跡 / pos・col・ch コマ / paths・pieces マルチ用(何人分も)
   all 壁を全部見せる / hit ぶつかった壁 / pend 「決定」する前の壁かマス(えんぴつ) + pt その字(S・G)
   rev 壁の公開が始まってからのミリ秒 / goal ゴールしてからのミリ秒(花丸)
   cols 壁のキー→置いた人の色(ダブルス。描き始めの半分は紺、残りはその色) / star えらんだボーナスウォール
   tap マスをタップ / edge 壁の場所をタップ */
const W = 278, M = 22, C = (W - M - 6) / 6, N = 6;
const X = c => M + c * C, Y = r => M + r * C, rc = s => s.split(",").map(Number), mid = s => { const [r, c] = rc(s); return [X(c) + C / 2, Y(r) + C / 2]; };
const wallXY = k => { const r = +k[1], c = +k[2]; return k[0] === "h" ? [X(c) + 2, Y(r + 1), X(c + 1) - 2, Y(r + 1)] : [X(c + 1), Y(r) + 2, X(c + 1), Y(r + 1) - 2]; };

/* ゴールの花丸(くるくるの輪) */
function flower(cell, ms) {
  const [gx, gy] = mid(cell), n = 8, R = 23, a = 6, T0 = -1.2, T1 = T0 + Math.PI * 2 * 1.08; let d = "";
  for (let i = 0; i <= 260; i++) { const t = T0 + (T1 - T0) * i / 260, f = 1 + .035 * i / 260; d += (i ? "L" : "M") + (gx + (R * Math.cos(t) + a * Math.cos(n * t + .3)) * f).toFixed(1) + "," + (gy + (R * Math.sin(t) + a * Math.sin(n * t + .3)) * f * .96).toFixed(1); }
  return `<path d="${d}" stroke="${RED}" stroke-width="2.6" fill="none" stroke-linecap="round" stroke-linejoin="round" opacity=".92"${drawIn(-ms, 480)}/>`;
}

export function board(el, B, o) {
  B = B || { w: [] }; const sd = o.seed || 5, hit = o.hit || []; let s = "";
  // 進めるマス(マーカー。線より下に描く)
  for (const k of o.can || []) { setSeed("c" + k); const [r, c] = rc(k); s += `<rect x="${X(c) + 4 + j(1)}" y="${Y(r) + 6 + j(1)}" width="${C - 8}" height="${C - 12}" rx="3" fill="${o.hl}" opacity=".55" transform="rotate(${j(2.5)} ${X(c) + C / 2} ${Y(r) + C / 2})"/>`; }
  // マスの線と、4本を別々に引いた外わく(この順番と種で、見本と同じ形になる)
  setSeed(sd);
  for (let i = 1; i < N; i++) s += `<g opacity=".4">${pen(X(0), Y(i), X(6), Y(i), INK, 1, 1, .8) + pen(X(i), Y(0), X(i), Y(6), INK, 1, 1, .8)}</g>`;
  const fc = o.act || INK, fw = o.act ? 3.2 : 2.6, ov = () => rnd() < .45 ? 0 : 2 + rnd() * 8, tl = () => j(2.2);
  for (const i of [0, 6]) {
    const t1 = tl(), t2 = tl(); s += pen(X(0) - ov(), Y(i) + t1, X(6) + ov(), Y(i) + t2, fc, fw, 1, 1.8);
    const t3 = tl(), t4 = tl(); s += pen(X(i) + t3, Y(0) - ov(), X(i) + t4, Y(6) + ov(), fc, fw, 1, 1.8);
  }
  for (let i = 0; i < N; i++) s += `<text class="cv" x="${X(i) + C / 2}" y="15" font-size="17" fill="${GRAY}">${i + 1}</text><text class="cv" x="10" y="${Y(i) + C / 2 + 6}" font-size="17" fill="${GRAY}">${"ABCDEF"[i]}</text>`;
  // 通った跡(その人の色の点線)
  const trail = (cells, col, dx = 0) => {
    if (!cells || cells.length < 2) return; setSeed("p" + sd);
    s += `<polyline points="${cells.map(k => { const [x, y] = mid(k); return (x + dx + j(2)).toFixed(1) + "," + (y + dx + j(2)).toFixed(1); }).join(" ")}" fill="none" stroke="${col}" stroke-width="2.6" stroke-dasharray="1 6" stroke-linecap="round" stroke-linejoin="round" opacity=".9"/>`;
  };
  trail(o.path, o.pcol);
  (o.paths || []).forEach((p, i, a) => trail(p.cells, p.col, (i - (a.length - 1) / 2) * 3.4));
  // S と G
  const sg = (k, t, col) => { setSeed("sg" + t + sd); const [x, y] = mid(k); return circ(x, y, C * .36, C * .342, col, 2.2) + `<text class="cv" x="${x}" y="${y + 9}" font-size="28" fill="${col}">${t}</text>`; };
  if (B.S) s += sg(B.S, "S", GREEN);
  if (B.G) s += sg(B.G, "G", ORANGE);
  // 壁: 紺の太いペン。ぶつかった壁は赤ペン
  const wall = (k, col, w, n, a, an) => { setSeed("w" + k); return pen(...wallXY(k), col, w, n, a, an); };
  const half = (k, c2, an) => {
    if (!c2) return wall(k, INK, 5, 2, 1.2, an);
    setSeed("w" + k); const [x1, y1, x2, y2] = wallXY(k), mx = (x1 + x2) / 2, my = (y1 + y2) / 2;
    return pen(x1, y1, mx, my, INK, 5, 2, 1, an) + pen(mx, my, x2, y2, c2, 5, 2, 1, an == null ? null : an + 130);
  };
  if (o.star) { const [x1, y1, x2, y2] = wallXY(o.star); s += `<rect x="${Math.min(x1, x2) - 7}" y="${Math.min(y1, y2) - 7}" width="${x2 - x1 + 14}" height="${y2 - y1 + 14}" rx="4" fill="#ffe36b" opacity=".85" transform="rotate(2 ${(x1 + x2) / 2} ${(y1 + y2) / 2})"/>`; }
  if (o.all) {
    const hid = (B.w || []).filter(k => !hit.includes(k)), gap = Math.min(260, 1900 / Math.max(1, hid.length));
    hid.forEach((k, i) => { s += half(k, o.cols?.[k], o.rev === undefined ? null : 350 + i * gap - o.rev); });
  }
  for (const k of new Set(hit)) s += wall(k, RED, 5.5, 3, 1.4);
  // 「決定」する前(えんぴつ)
  if (o.pend) s += o.pend.includes(",") ? sg(o.pend, o.pt || "", GRAY) : wall(o.pend, GRAY, 4.5, 2, 1.2);
  // コマ
  if (o.pos) { setSeed("k" + sd); const [x, y] = mid(o.pos); s += pawn(o.col, o.ch, x, y, 1.15); }
  // マルチのコマ: 同じマスの人は少しずらす。番の人(cur)は少し大きく、いちばん上に
  const pcs = (o.pieces || []).filter(p => p.pos), cnt = {}, at = {};
  for (const p of pcs) cnt[p.pos] = (cnt[p.pos] || 0) + 1;
  for (const p of pcs.sort((a, b) => !!a.cur - !!b.cur)) {
    setSeed("k" + p.t + p.col); const [x, y] = mid(p.pos), n = cnt[p.pos], i = at[p.pos] = (at[p.pos] ?? -1) + 1, t = i / n * Math.PI * 2 - .6, d = n > 1 ? 8 : 0;
    s += pawn(p.col, p.t, x + Math.cos(t) * d, y + Math.sin(t) * d, p.cur ? 1.1 : n > 1 ? .8 : .95);
  }
  if (o.goal !== undefined && B.G) s += flower(B.G, o.goal);
  if (o.star) { const [x1, y1] = wallXY(o.star); s += `<path transform="translate(${x1 + 12},${y1 + 6}) scale(1.1)" d="M0,-7 L2,-2 7,-2 3,1.5 4.5,7 0,3.8 -4.5,7 -3,1.5 -7,-2 -2,-2Z" fill="#ffc21a" stroke="${INK}" stroke-width="1"/>`; }
  // タップするところ(見えない四角)
  if (o.tap) for (let r = 0; r < N; r++) for (let c = 0; c < N; c++) s += `<rect class="hit" data-c="${r},${c}" x="${X(c)}" y="${Y(r)}" width="${C}" height="${C}"/>`;
  if (o.edge) for (let r = 0; r < N; r++) for (let c = 0; c < N; c++) {
    const a = 5, b = 12;   // 壁の両はしは少しあける。線の左右(上下)に12ずつ
    if (r < N - 1) s += `<rect class="hit" data-k="h${r}${c}" x="${X(c) + a}" y="${Y(r + 1) - b}" width="${C - a * 2}" height="${b * 2}"/>`;
    if (c < N - 1) s += `<rect class="hit" data-k="v${r}${c}" x="${X(c + 1) - b}" y="${Y(r) + a}" width="${b * 2}" height="${C - a * 2}"/>`;
  }
  el.setAttribute("viewBox", `0 0 ${W} ${W}`); el.innerHTML = s;
  el.onclick = e => { const d = e.target.dataset || {}; if (d.k && o.edge) o.edge(d.k); else if (d.c && o.tap) o.tap(d.c); };
}

/* ---- 演出 ---- */
const calm = () => { try { return matchMedia("(prefers-reduced-motion:reduce)").matches; } catch (e) { return false; } };
/* ふせんが左下の外から右上へすべりこむ → 少しはずむ → 止まる。hold(ミリ秒)をすぎると右上へぬけて、end で消える。
   hold なしなら止まったまま(タップで次へ、のとき) */
export function slide(el, { delay = 0, hold = null, end = null, dx = 0, dy = 0, rot = -8 } = {}) {
  const D = end ?? 360, at = (x, y, r) => `translate(calc(-50% + ${x + dx}px),${y + dy}px) rotate(${r}deg)`, q = calm();
  const k = [{ offset: 0, opacity: 0, transform: q ? at(0, 0, rot) : at(-300, 170, rot - 12), easing: "cubic-bezier(.2,.7,.3,1)" },
    { offset: 240 / D, opacity: 1, transform: at(0, 0, rot) }];
  if (!q) k.push({ offset: 300 / D, opacity: 1, transform: at(6, -4, rot - 1.5) });
  if (end) k.push({ offset: 360 / D, opacity: 1, transform: at(0, 0, rot) }, { offset: hold / D, opacity: 1, transform: at(0, 0, rot), easing: "cubic-bezier(.5,0,.9,.5)" }, { offset: 1, opacity: 0, transform: q ? at(0, 0, rot) : at(260, -150, rot + 6) });
  else k.push({ offset: 1, opacity: 1, transform: at(0, 0, rot) });
  return el.animate(k, { duration: D, delay, fill: "both" });
}
/* ふせん・紙が右上へどく */
export const leave = el => el.animate([{ opacity: 1 }, calm() ? { opacity: 0 } : { opacity: 0, transform: "translate(240px,-170px) rotate(7deg)" }], { duration: 320, easing: "cubic-bezier(.5,0,.9,.5)", fill: "forwards" });
/* 紙がふわっとかぶさる */
export const cover = (el, rot, delay = 0) => el.animate([{ opacity: 0, transform: `translateY(-24px) rotate(${rot}deg) scale(1.04)` }, { opacity: 1, transform: `rotate(${rot}deg)` }], { duration: 260, delay, easing: "cubic-bezier(.2,.7,.3,1)", fill: "both" });
/* 〇(緑のペン)と ✕(赤ペンで2本)。線がのびるように描く */
export function mark(ok) {
  setSeed(23); const CX = 100, CY = 100;
  if (ok) {
    let d = ""; for (let k = 0; k <= 29; k++) { const t = -1.9 + k / 26 * Math.PI * 2, f = 82 * (1 + j(.05)) * (1 + k * .002); d += (k ? "L" : "M") + (CX + Math.cos(t) * f).toFixed(1) + "," + (CY + Math.sin(t) * f * .96).toFixed(1); }
    return `<svg viewBox="0 0 200 200"><path d="${d}" stroke="${GREEN}" stroke-width="15" fill="none" stroke-linecap="round" stroke-linejoin="round" opacity=".92"${drawIn(0, 300)}/></svg>`;
  }
  const p = (d, a) => `<path d="${d}" stroke="${RED}" stroke-width="16" fill="none" stroke-linecap="round" opacity=".92"${drawIn(a, 190)}/>`;
  return `<svg viewBox="0 0 200 200">${p("M30,26 Q96,102 172,176", 0) + p("M170,24 Q106,96 26,172", 230)}</svg>`;
}
/* 赤ペンの下線(ラストターン・サドンデス) */
export const redline = delay => `<svg class="rl" viewBox="0 0 210 14" aria-hidden="true"><path d="M4,8 Q60,2 110,8 T206,6" stroke="${RED}" stroke-width="4.5" fill="none" stroke-linecap="round"${drawIn(delay, 230)}/></svg>`;
