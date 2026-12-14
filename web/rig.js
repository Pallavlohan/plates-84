/* Plates 84 — animated exercise figures.
   Side view: figure faces right. Angles: 0 = up, clockwise positive, dir(a) = (sin a, -cos a). */
(function (G) {
  'use strict';
  const L = { tor: 48, sho: 44, neck: 6.5, head: 9.5, ua: 27, fa: 25, th: 38, sh: 36, ft: 13 };
  const W = { tor: 15, chest: 17.5, neck: 7, ua: 8.5, fa: 7.5, th: 12, sh: 9.5, ft: 5.5, hand: 4.2, pel: 8 };
  const R = Math.PI / 180;
  const dir = a => [Math.sin(a * R), -Math.cos(a * R)];
  const add = (p, v, s) => { s = s === undefined ? 1 : s; return [p[0] + v[0] * s, p[1] + v[1] * s]; };
  const sub = (a, b) => [a[0] - b[0], a[1] - b[1]];
  const hyp = v => Math.hypot(v[0], v[1]);
  const angOf = v => Math.atan2(v[0], -v[1]) / R;
  const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
  const lerpP = (a, b, u) => [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u];
  const f1 = n => Math.round(n * 10) / 10;

  /* ---------- solvers ---------- */
  function ik(A, T, L1, L2, s) {
    const v = sub(T, A), d = hyp(v), a0 = angOf(v);
    const dd = clamp(d, Math.abs(L1 - L2) + 0.01, L1 + L2 - 0.01);
    const c = clamp((L1 * L1 + dd * dd - L2 * L2) / (2 * L1 * dd), -1, 1);
    const phi = Math.acos(c) / R;
    const M = add(A, dir(a0 + s * phi), L1);
    const E = add(M, dir(angOf(sub(T, M))), L2);
    return [M, E];
  }
  const EASE = {
    io: u => 0.5 - 0.5 * Math.cos(Math.PI * u),
    in: u => 1 - Math.cos(0.5 * Math.PI * u),
    out: u => Math.sin(0.5 * Math.PI * u),
    lin: u => u,
  };
  function mix(a, b, u) {
    if (typeof a === 'number') return typeof b === 'number' ? a + (b - a) * u : a;
    if (Array.isArray(a)) return a.map((x, i) => mix(x, b ? b[i] : x, u));
    if (a && typeof a === 'object') { const o = {}; for (const k in a) o[k] = mix(a[k], b ? b[k] : undefined, u); return o; }
    return (u < 0.5 || b === undefined) ? a : b;
  }
  function clone(x) { return x === undefined ? x : JSON.parse(JSON.stringify(x)); }
  function merge(base, o) {
    if (o === undefined) return clone(base);
    if (o === null || typeof o !== 'object' || Array.isArray(o) || typeof base !== 'object' || base === null || Array.isArray(base)) return clone(o);
    const r = {};
    for (const k in base) r[k] = (k in o) ? merge(base[k], o[k]) : clone(base[k]);
    for (const k in o) if (!(k in base)) r[k] = clone(o[k]);
    return r;
  }
  function sample(kf, t) {
    let i = 0;
    while (i < kf.length - 2 && t >= kf[i + 1].t) i++;
    const a = kf[i], b = kf[i + 1];
    const span = (b.t - a.t) || 1;
    const u = clamp((t - a.t) / span, 0, 1);
    return mix(a, b, EASE[a.e || 'io'](u));
  }
  function shift(o, d) {
    const r = {};
    for (const k in o) r[k] = Array.isArray(o[k]) && o[k].length === 2 && typeof o[k][0] === 'number' ? add(o[k], d) : o[k];
    return r;
  }
  function arm(S, a) {
    const ua = L.ua * (a.su === undefined ? 1 : a.su), fa = L.fa * (a.sf === undefined ? 1 : a.sf);
    let E, H;
    if (a.e) { E = a.e; H = a.h; }
    else if (a.h) { const r = ik(S, a.h, ua, fa, a.b === undefined ? 1 : a.b); E = r[0]; H = r[1]; }
    else { E = add(S, dir(a.u), ua); H = add(E, dir(a.f), fa); }
    return { S, E, H };
  }
  function leg(Hp, l) {
    const th = L.th * (l.st === undefined ? 1 : l.st), sh = L.sh * (l.ss === undefined ? 1 : l.ss);
    let K, A, fa = l.fa;
    if (l.a || l.ball) {
      if (fa === undefined) fa = 90;
      const tgt = l.a ? l.a : add(l.ball, dir(fa), -L.ft);
      const r = ik(Hp, tgt, th, sh, l.b === undefined ? -1 : l.b); K = r[0]; A = r[1];
    } else {
      K = add(Hp, dir(l.t), th); A = add(K, dir(l.s), sh);
      if (fa === undefined) fa = l.s - 90;
    }
    return { H: Hp, K, A, T: add(A, dir(fa), L.ft), He: add(A, dir(fa), -3.5), fa };
  }
  function solveSide(P, ex) {
    const hip = P.hip, tor = P.tor;
    const nb = add(hip, dir(tor), L.tor);
    const S = add(hip, dir(tor), L.sho);
    const hd = P.hd === undefined ? tor : P.hd;
    const head = add(nb, dir(hd), L.neck + L.head);
    const fo = ex.farOff || [-2.5, -2];
    const J = { hip, nb, S, head, tor, hd };
    if (P.aN) J.aN = arm(S, P.aN);
    if (P.aF) J.aF = shift(arm(S, P.aF), fo);
    if (P.lN) J.lN = leg(hip, P.lN);
    if (P.lF) J.lF = shift(leg(hip, P.lF), fo);
    return J;
  }
  /* front view: person faces the viewer; R = person's right = screen left */
  function farm(S, a, side) {
    if (a.h) {
      const H = a.h, v = sub(H, S), d = hyp(v) || 1, half = (L.ua + L.fa) / 2;
      const m = add(S, v, 0.5);
      const k = Math.sqrt(Math.max(0, half * half - (d / 2) * (d / 2))) * (a.k === undefined ? 0.7 : a.k);
      let pr = [-v[1] / d, v[0] / d];
      if (pr[0] * side < 0 || (Math.abs(pr[0]) < 0.2 && pr[1] < 0)) pr = [-pr[0], -pr[1]];
      return { S, E: add(m, pr, k), H };
    }
    const E = add(S, dir(a.u), L.ua * (a.su === undefined ? 1 : a.su));
    return { S, E, H: add(E, dir(a.f), L.fa * (a.sf === undefined ? 1 : a.sf)) };
  }
  function fleg(Hp, l, side) {
    const A = l.a, v = sub(A, Hp), d = hyp(v) || 1;
    const m = add(Hp, v, L.th / (L.th + L.sh));
    const k = Math.sqrt(Math.max(0, (L.th + L.sh) * (L.th + L.sh) - d * d)) * 0.24 * (l.k === undefined ? 1 : l.k);
    let pr = [-v[1] / d, v[0] / d];
    if (pr[0] * side < 0) pr = [-pr[0], -pr[1]];
    return { H: Hp, K: add(m, pr, k), A, side, lift: l.lift || 0 };
  }
  function solveFront(P) {
    const c = P.c, tilt = P.tilt || 0, sw = P.sw === undefined ? 15 : P.sw;
    const up = dir(tilt), right = dir(tilt + 90);
    const nb = add(c, up, L.tor), sc = add(c, up, L.sho - 2);
    const rot = P.rot || 0;
    const SR = add(sc, right, -sw + rot), SL = add(sc, right, sw + rot);
    const HR = add(c, right, -8.5), HL = add(c, right, 8.5);
    const head = add(nb, dir(P.hd === undefined ? tilt : P.hd), L.neck + L.head);
    const aL = P.aL, aR = P.aR || mirrorArm(aL, c);
    return { c, nb, sc, SR, SL, HR, HL, head, tilt, up, right,
      aR: farm(SR, aR, -1), aL: farm(SL, aL, 1), lR: fleg(HR, P.lR, -1), lL: fleg(HL, P.lL, 1) };
  }
  function mirrorArm(a, c) {
    if (!a) return a;
    const m = Object.assign({}, a);
    if (a.u !== undefined) { m.u = -a.u; m.f = -a.f; }
    if (a.h) m.h = [2 * c[0] - a.h[0], a.h[1]];
    return m;
  }

  /* ---------- svg helpers ---------- */
  const ln = (p, q, w, c) => `<line x1="${f1(p[0])}" y1="${f1(p[1])}" x2="${f1(q[0])}" y2="${f1(q[1])}" stroke-width="${w}" class="${c}"/>`;
  const ci = (p, r, c) => `<circle cx="${f1(p[0])}" cy="${f1(p[1])}" r="${f1(r)}" class="${c}"/>`;
  const pg = (pts, c) => `<polygon points="${pts.map(p => f1(p[0]) + ',' + f1(p[1])).join(' ')}" class="${c}"/>`;
  const rc = (x, y, w, h, r, c) => `<rect x="${f1(x)}" y="${f1(y)}" width="${f1(w)}" height="${f1(h)}" rx="${r}" class="${c}"/>`;
  const pa = (d, c, w) => `<path d="${d}" class="${c}"${w ? ` stroke-width="${w}"` : ''}/>`;
  const tx = (p, s, c, a) => `<text x="${f1(p[0])}" y="${f1(p[1])}" class="${c || 'pt'}"${a ? ` text-anchor="${a}"` : ''}>${s}</text>`;
  const part = (p, q, a, b) => [lerpP(p, q, a), lerpP(p, q, b)];
  /* props */
  const steel = (p, q, w) => ln(p, q, w || 4, 'p1');
  const pad = (p, q, w) => ln(p, q, w || 9, 'p2');
  const cable = (p, q) => ln(p, q, 1.4, 'pc');
  const pulley = p => ci(p, 4, 'p1f') + ci(p, 1.5, 'p0f');
  const dbEnd = (p, r) => ci(p, r || 7, 'p3f') + ci(p, (r || 7) * 0.38, 'p1f');
  function dbSide(p, a) { // dumbbell seen from the side: axis along angle a
    const v = dir(a);
    const e1 = add(p, v, -7), e2 = add(p, v, 7), n = dir(a + 90);
    return ln(e1, e2, 3, 'p1') + ln(add(e1, n, -6.5), add(e1, n, 6.5), 4.5, 'p3') + ln(add(e2, n, -6.5), add(e2, n, 6.5), 4.5, 'p3');
  }
  function stack(x, y, w, n, lift) {
    let s = '';
    for (let i = 0; i < n; i++) s += rc(x, y + i * 5.2 - (i < 4 ? lift : 0), w, 4.2, 1, 'p3f');
    return s;
  }
  const ground = (x1, x2, y) => ln([x1, y], [x2, y], 1.5, 'pfl');

  /* ---------- body shapes ---------- */
  /* a limb from p to q: width wa at p, wb at q, plus muscle bellies on either side.
     fr / bk = extra half-width on the front (normal dir(a-90)) and back side, peaking at pk along the segment. */
  function limb(p, q, wa, wb, fr, bk, pk, cls) {
    const v = sub(q, p), d = hyp(v) || 1, a = angOf(v);
    const nF = dir(a - 90), nB = dir(a + 90), N = 9, F = [], B = [];
    pk = pk === undefined ? 0.4 : pk;
    for (let i = 0; i <= N; i++) {
      const u = i / N, c = add(p, v, u), base = (wa + (wb - wa) * u) / 2;
      const bell = Math.pow(Math.sin(Math.PI * Math.min(1, u < pk ? u / pk * 0.5 : 0.5 + (u - pk) / (1 - pk) * 0.5)), 1.6);
      F.push(add(c, nF, base + (fr || 0) * bell));
      B.push(add(c, nB, base + (bk || 0) * bell));
    }
    void d;
    return pg(F.concat(B.reverse()), cls + 'f') + ci(p, wa / 2, cls + 'f') + ci(q, wb / 2, cls + 'f');
  }
  /* torso from hip to neck base, facing right of its own axis */
  function torso(hip, nb, cls, chest) {
    const v = sub(nb, hip), a = angOf(v), nF = dir(a + 90), nB = dir(a - 90), F = [], B = [];
    const fp = [[0, 6.5], [0.2, 6], [0.4, 6.6], [0.6, 8.6], [0.76, 9.6], [0.9, 8.2], [1, 4.5]];
    const bp = [[0, 7.8], [0.25, 6.6], [0.5, 7], [0.72, 8.2], [0.9, 7.6], [1, 4]];
    fp.forEach(([u, w]) => F.push(add(add(hip, v, u), nF, u > 0.5 ? w + (chest || 0) : w)));
    bp.forEach(([u, w]) => B.push(add(add(hip, v, u), nB, w)));
    return pg(F.concat(B.reverse()), cls + 'f');
  }
  /* head: skull, face profile toward dir(hd + 90), hair on the back */
  function head(c, hd, cls, front) {
    const r = L.head;
    let s = ci(c, r, cls + 'f');
    if (front) return s + pa(`M${f1(c[0] - r)} ${f1(c[1] - 1)}A${r} ${r} 0 0 1 ${f1(c[0] + r)} ${f1(c[1] - 1)}Q${f1(c[0])} ${f1(c[1] - r * 0.55)} ${f1(c[0] - r)} ${f1(c[1] - 1)}Z`, 'rhair');
    const fw = dir(hd + 90), up = dir(hd);
    const nose = add(add(c, fw, r + 1.5), up, -1), n1 = add(add(c, fw, r - 1), up, 1.6), n2 = add(add(c, fw, r - 1), up, -2.8);
    const chin = add(add(c, fw, r * 0.5), up, -r - 0.8), jaw = add(add(c, fw, -r * 0.15), up, -r + 1);
    s += pg([n1, nose, n2], cls + 'f') + pg([add(c, fw, r * 0.7), chin, jaw], cls + 'f');
    const at = (th, rr) => add(c, dir(hd + th), rr);
    const hair = [];
    for (let th = 50; th >= -150; th -= 20) hair.push(at(th, r + 0.7));
    [[-150, r - 0.5], [-115, r - 2.6], [-60, r - 3.4], [0, r - 3.2], [35, r - 2.4], [50, r - 0.8]].forEach(([th, rr]) => hair.push(at(th, rr)));
    s += pg(hair, 'rhair');
    return s + ci(add(add(c, fw, -1.5), up, -0.5), 1.6, 'rear');
  }
  /* limb profiles: [w at start, w at end, front belly, back belly, peak] */
  const PRO = { th: [13, 9.5, 2.2, 1.6, 0.38], sh: [9.5, 5.5, 0.6, 2.6, 0.28], ua: [8.5, 7, 1.4, 1.2, 0.45], fa: [7.6, 5.2, 1.2, 0.6, 0.3] };
  const seg = (p, q, k, cls) => { const r = PRO[k]; return limb(p, q, r[0], r[1], r[2], r[3], r[4], cls); };
  function foot(He, T, cls) {
    const v = sub(T, He), a = angOf(v), up = dir(a - 90);
    return pg([add(He, up, 2.6), add(add(He, v, 0.55), up, 3.4), add(T, up, 1.3), add(T, up, -2.2), add(He, up, -2.6)], cls + 'f') + ci(He, 2.6, cls + 'f') + ci(T, 2, cls + 'f');
  }

  /* ---------- drawing ---------- */
  function hlSeg(p, q, nrm, off, w, a0, a1, cls) {
    const s = part(p, q, a0, a1), o = [nrm[0] * off, nrm[1] * off];
    return ln(add(s[0], o), add(s[1], o), w, cls || 'rh');
  }
  function legHi(G, hi, cls) {
    let s = '';
    const ta = angOf(sub(G.K, G.H)), sa = angOf(sub(G.A, G.K));
    if (hi.quad) s += hlSeg(G.H, G.K, dir(ta - 90), 3, 5.2, 0.22, 0.82, cls);
    if (hi.ham) s += hlSeg(G.H, G.K, dir(ta + 90), 3, 5.2, 0.22, 0.82, cls);
    if (hi.calf) s += hlSeg(G.K, G.A, dir(sa + 90), 1.6, 5.5, 0.12, 0.58, cls);
    return s;
  }
  function armHi(A, hi, cls) {
    let s = '';
    const ua = angOf(sub(A.E, A.S));
    if (hyp(sub(A.E, A.S)) < 6) return hi.delt ? '' : s;
    if (hi.bi) s += hlSeg(A.S, A.E, dir(ua - 90), 1.6, 4.5, 0.25, 0.85, cls);
    if (hi.tri) s += hlSeg(A.S, A.E, dir(ua + 90), 1.6, 4.5, 0.18, 0.85, cls);
    return s;
  }
  function drawSide(J, ex, P) {
    const hi = ex._hi, pr = ex.pr ? ex.pr(J, P) : {};
    const op = P.op === undefined ? 1 : P.op;
    let s = `<g opacity="${f1(op)}">` + (pr.b || '');
    if (J.aF) s += seg(J.aF.S, J.aF.E, 'ua', 'rf') + seg(J.aF.E, J.aF.H, 'fa', 'rf') + ci(J.aF.H, W.hand, 'rff') + (pr.af || '');
    if (J.lF) s += seg(J.lF.H, J.lF.K, 'th', 'rf') + seg(J.lF.K, J.lF.A, 'sh', 'rf') + foot(J.lF.He, J.lF.T, 'rf') + (ex.farHi === false ? '' : legHi(J.lF, hi, 'rh2'));
    s += pr.m0 || '';
    s += ci(add(J.hip, dir(J.tor - 90), 2), W.pel, 'rnf');
    s += limb(J.nb, add(J.nb, dir(J.hd), 8), 7.5, 6.5, 0, 0, 0.5, 'rn');
    s += torso(J.hip, J.nb, 'rn');
    s += head(J.head, J.hd, 'rn');
    if (hi.chest) s += hlSeg(J.hip, J.nb, dir(J.tor + 90), 5.2, 8, 0.6, 0.88);
    if (hi.back) s += hlSeg(J.hip, J.nb, dir(J.tor - 90), 4.6, 8, 0.45, 0.86);
    if (hi.abs) s += hlSeg(J.hip, J.nb, dir(J.tor + 90), 3.8, 7, 0.15, 0.5);
    if (hi.glute) s += ci(add(J.hip, dir(J.tor - 90), 4.2), 6.4, 'rhf');
    if (J.lN) s += seg(J.lN.H, J.lN.K, 'th', 'rn') + seg(J.lN.K, J.lN.A, 'sh', 'rn') + foot(J.lN.He, J.lN.T, 'rn') + legHi(J.lN, hi);
    s += pr.m || '';
    if (J.aN) {
      s += seg(J.aN.S, J.aN.E, 'ua', 'rn') + seg(J.aN.E, J.aN.H, 'fa', 'rn') + armHi(J.aN, hi);
      if (hi.delt) s += ci(J.aN.S, 5.6, 'rhf');
      s += ci(J.aN.H, W.hand, 'rnf');
    }
    s += (pr.f || '') + '</g>';
    return s;
  }
  function drawFront(J, ex, P) {
    const hi = ex._hi, pr = ex.pr ? ex.pr(J, P) : {};
    let s = pr.b || '';
    const fleg = (G, cls) => {
      const foot = add(G.A, [G.side * 4.5, 2.5]);
      return limb(G.H, G.K, 13, 9.5, 1.8, 1.8, 0.35, cls) + limb(G.K, G.A, 9, 5.5, 1.6, 1.6, 0.3, cls) + ln(add(G.A, [-G.side * 1.5, 2]), foot, W.ft + 0.5, cls) +
        (hi.quad ? hlSeg(G.H, G.K, [0, 0], 0, 5.5, 0.2, 0.8) : '') + (hi.calf ? hlSeg(G.K, G.A, [0, 0], 0, 5, 0.12, 0.5) : '');
    };
    s += fleg(J.lR, 'rn') + fleg(J.lL, 'rn');
    const r = J.right, u = J.up;
    const waist = add(J.c, u, 20), sc = J.sc;
    const sw = hyp(sub(J.SL, J.SR)) / 2 + 3, mid = lerpP(J.SR, J.SL, 0.5);
    s += pg([add(J.c, r, -11), add(J.c, r, 11), add(waist, r, 10.5), add(add(mid, r, sw), u, -2), add(add(mid, r, sw - 3), u, 4), add(add(mid, r, -sw + 3), u, 4), add(add(mid, r, -sw), u, -2), add(waist, r, -10.5)], 'rnf');
    s += ln(J.SR, J.SL, 8, 'rn');
    s += ln(J.nb, add(J.nb, u, 6), W.neck, 'rn') + head(J.head, 0, 'rn', true);
    if (hi.chest) s += ln(add(mid, u, -9), add(mid, u, -9), 0, 'rh') + ln(add(add(mid, r, -9), u, -10), add(add(mid, r, 9), u, -10), 9, 'rh');
    if (hi.delt) s += ci(J.SR, 5.6, 'rhf') + ci(J.SL, 5.6, 'rhf');
    s += pr.m || '';
    const farmD = A => seg(A.S, A.E, 'ua', 'rn') + seg(A.E, A.H, 'fa', 'rn') + ci(A.H, W.hand, 'rnf');
    s += farmD(J.aR) + farmD(J.aL);
    if (hi.delt) s += ci(J.SR, 5.2, 'rhf') + ci(J.SL, 5.2, 'rhf');
    s += pr.f || '';
    void sc;
    return s;
  }

  /* ---------- exercise library ---------- */
  const EX = {};
  const HI = s => { const o = {}; (s || []).forEach(k => { o[k] = 1; }); return o; };
  function def(id, o) {
    o.id = id; o.vb = o.vb || [0, 0, 240, 170]; o.view = o.view || 'side';
    o._hi = HI(o.hi);
    const base = o.base || {};
    o._kf = (o.kf || [{ t: 0 }, { t: 1 }]).map(k => merge(base, k));
    if (o.tracks) for (const k in o.tracks) o.tracks[k]._kf = o.tracks[k].kf;
    EX[id] = o;
  }
  const shoAt = (hip, tor) => add(hip, dir(tor), L.sho);
  const both = (spec) => ({ lN: spec, lF: spec });
  const arms = (spec) => ({ aN: spec, aF: spec });

  /* --- 45° leg press --- */
  (function () {
    const hip = [62, 128], u = dir(46), pl = dir(-44);
    const F = d => add(hip, u, d);
    const sled = A => {
      const P0 = add(A, u, 5.5), a = add(P0, pl, 25), b = add(P0, pl, -21);
      const back = add(P0, u, 11);
      return ln(add(a, u, 7), add(b, u, 7), 9, 'p1') + ln(a, b, 6, 'p2') +
        ci(add(add(back, pl, 9), u, 9), 11, 'p3f') + ci(add(add(back, pl, 9), u, 9), 3.5, 'p1f');
    };
    const rail = [add(add(hip, u, 30), [0.72, 0.69], 12), add(add(hip, u, 132), [0.72, 0.69], 12)];
    def('legpress', {
      name: '45° leg press', dur: 4, hi: ['quad', 'glute'],
      base: { hip, tor: -52, hd: -34, ...arms({ h: [64, 131], b: 1 }), ...both({ a: F(72), fa: -44, b: -1 }) },
      kf: [{ t: 0, ...both({ a: F(72) }) }, { t: 0.08, ...both({ a: F(72) }) }, { t: 0.55, ...both({ a: F(46) }) },
        { t: 0.62, ...both({ a: F(46) }) }, { t: 0.84, ...both({ a: F(72) }) }, { t: 1, ...both({ a: F(72) }) }],
      st: ground(4, 236, 160) + steel(rail[0], rail[1], 5) + steel(rail[1], [rail[1][0], 160], 5) + steel(add(rail[0], [24, -24]), [rail[0][0] + 24, 160], 4) +
        pad([20, 108], [58, 138], 11) + pad([46, 136], [84, 136], 10) + steel([62, 142], [62, 160], 5) + steel([30, 120], [24, 160], 4),
      pr: J => ({ b: sled(J.lN.A) }),
    });
    def('lpcalf', {
      name: 'Calf raise on the leg press', dur: 3.6, hi: ['calf'],
      base: { hip, tor: -52, hd: -34, ...arms({ h: [64, 131], b: 1 }), ...both({ a: F(71), fa: -44, b: -1 }) },
      kf: [{ t: 0, ...both({ fa: -44 }) }, { t: 0.32, ...both({ fa: -68 }) }, { t: 0.46, ...both({ fa: -68 }) },
        { t: 0.66, ...both({ fa: -12 }) }, { t: 0.8, ...both({ fa: -12 }) }, { t: 1, ...both({ fa: -44 }) }],
      st: ground(4, 236, 160) + steel(rail[0], rail[1], 5) + steel(rail[1], [rail[1][0], 160], 5) +
        pad([20, 108], [58, 138], 11) + pad([46, 136], [84, 136], 10) + steel([62, 142], [62, 160], 5) + steel([30, 120], [24, 160], 4),
      pr: J => {
        const s = (J.lN.T[0] - hip[0]) * u[0] + (J.lN.T[1] - hip[1]) * u[1];
        const P0 = add(hip, u, s + 2), a = add(P0, pl, 25), b = add(P0, pl, -21), back = add(P0, u, 11);
        return { b: ln(add(a, u, 7), add(b, u, 7), 9, 'p1') + ln(a, b, 6, 'p2') + ci(add(add(back, pl, 9), u, 9), 11, 'p3f') + ci(add(add(back, pl, 9), u, 9), 3.5, 'p1f') };
      },
    });
  })();

  /* --- 30° incline dumbbell press --- */
  (function () {
    const hip = [140, 120], tor = -60;
    const top = { aN: { u: 2, f: 0, su: 1 }, aF: { u: 2, f: 0, su: 1 } };
    const mid = { aN: { u: 95, f: 4, su: 0.12 }, aF: { u: 95, f: 4, su: 0.12 } };
    const bot = { aN: { u: 172, f: 8, su: 0.42 }, aF: { u: 172, f: 8, su: 0.42 } };
    const bk = dir(tor - 90), td = dir(tor);
    def('inclinedb', {
      name: '30° incline dumbbell press', dur: 4.2, hi: ['chest', 'tri', 'delt'], farOff: [-3, -3],
      base: { hip, tor, hd: -48, ...top, lN: { a: [176, 157], b: -1 }, lF: { a: [171, 157], b: -1 } },
      kf: [{ t: 0, ...top }, { t: 0.06, e: 'in', ...top }, { t: 0.3, e: 'out', ...mid }, { t: 0.5, ...bot }, { t: 0.6, e: 'in', ...bot },
        { t: 0.7, e: 'out', ...mid }, { t: 0.82, ...top }, { t: 1, ...top }],
      st: ground(4, 236, 160) + pad(add(add(hip, bk, 10), td, -4), add(add(hip, bk, 10), td, 64), 10) +
        pad([128, 130], [162, 130], 9) + steel([142, 134], [142, 160], 5) + steel([110, 116], [104, 160], 4) + steel([122, 160], [162, 160], 4),
      pr: J => ({ af: dbEnd(J.aF.H, 7), f: dbEnd(J.aN.H, 7.5) }),
    });
  })();

  /* --- neutral-grip lat pulldown --- */
  (function () {
    const hip = [100, 118], tor = -14;
    const topH = [94, 26], botH = [108, 66];
    const top = arms({ h: topH, b: 1, su: 1 }), bot = arms({ h: botH, b: 1, su: 0.85 });
    def('pulldown', {
      name: 'Neutral-grip lat pulldown', dur: 4, hi: ['back', 'bi'],
      base: { hip, tor, hd: -4, ...top, lN: { a: [141, 157], b: -1 }, lF: { a: [137, 157], b: -1 } },
      kf: [{ t: 0, ...top }, { t: 0.06, ...top }, { t: 0.3, ...bot }, { t: 0.38, ...bot }, { t: 0.86, ...top }, { t: 1, ...top }],
      st: ground(4, 236, 160) + steel([196, 160], [196, 8], 7) + steel([196, 9], [100, 9], 5) + pulley([100, 14]) + pulley([196, 14]) +
        pad([84, 128], [120, 128], 9) + steel([102, 132], [102, 160], 5) + steel([102, 105], [134, 105], 4) +
        ci([135, 108], 6.5, 'p2f') + pad([80, 124], [72, 84], 7) + cable([196, 14], [100, 14]) + rc(187, 120, 18, 40, 2, 'p1f'),
      pr: (J) => {
        const lift = clamp((J.aN.H[1] - topH[1]) * 0.55, 0, 40);
        const h = J.aN.H;
        return {
          b: cable([196, 14], [196, 98 - lift]) + stack(188, 98, 16, 8, lift),
          m: cable([100, 18], h),
          f: ln([h[0] - 8, h[1] + 1], [h[0] + 7, h[1] - 1], 4, 'p1'),
        };
      },
    });
  })();

  /* --- seated leg curl --- */
  (function () {
    const hip = [78, 108], tor = -12;
    const ext = both({ t: 90, s: 82 }), cur = both({ t: 90, s: 200 });
    def('legcurl', {
      name: 'Seated leg curl', dur: 3.8, hi: ['ham'],
      base: { hip, tor, hd: -6, ...arms({ h: [92, 112], b: 1 }), ...ext },
      kf: [{ t: 0, ...ext }, { t: 0.14, ...ext }, { t: 0.38, ...cur }, { t: 0.46, ...cur }, { t: 0.94, ...ext }, { t: 1, ...ext }],
      st: ground(4, 236, 160) + pad([62, 116], [122, 116], 10) + pad([60, 108], [50, 60], 9) + steel([88, 122], [88, 160], 6) +
        steel([48, 160], [150, 160], 4) + steel([128, 160], [124, 118], 5) + rc(92, 91, 30, 8, 4, 'p2f') + steel([108, 91], [128, 88], 3) + steel([128, 88], [126, 112], 3),
      pr: J => {
        const K = J.lN.K, sa = angOf(sub(J.lN.A, J.lN.K));
        const padC = add(add(K, dir(sa), 31), dir(sa + 90), 6.5);
        return { b: steel(add(K, dir(sa + 90), 3), padC, 4), m: ci(K, 3.2, 'p1f'), f: ci(padC, 5.8, 'p2f') };
      },
    });
  })();

  /* --- overhead cable triceps extension --- */
  (function () {
    const hip = [105, 94], tor = 32;
    const ext = arms({ u: 28, f: 388 }), bent = arms({ u: 24, f: 212 });
    def('ohtri', {
      name: 'Overhead cable triceps extension', dur: 3.8, hi: ['tri'],
      base: { hip, tor, hd: 44, ...ext, lN: { a: [131, 157], b: -1 }, lF: { ball: [79, 157], fa: 122, b: -1 } },
      kf: [{ t: 0, ...ext }, { t: 0.1, ...ext }, { t: 0.6, ...bent }, { t: 0.66, ...bent }, { t: 0.86, ...ext }, { t: 1, ...ext }],
      st: ground(4, 236, 160) + steel([20, 160], [20, 10], 7) + pulley([28, 62]) + rc(12, 120, 16, 40, 2, 'p1f'),
      pr: J => ({ m: cable([28, 62], J.aN.H), f: ci(J.aN.H, 3, 'p3f') }),
    });
  })();

  /* --- lateral raise (front view) --- */
  (function () {
    const c = [120, 86];
    const dn = { aL: { u: 168, f: 172 } }, upA = { aL: { u: 96, f: 100, su: 0.9, sf: 0.9 } };
    const legs = { lR: { a: [112, 157] }, lL: { a: [128, 157] } };
    def('latraise', {
      name: 'Lateral raise', view: 'front', dur: 3.6, hi: ['delt'],
      base: { c, ...dn, ...legs },
      kf: [{ t: 0, ...dn }, { t: 0.06, ...dn }, { t: 0.32, ...upA }, { t: 0.38, ...upA }, { t: 0.92, ...dn }, { t: 1, ...dn }],
      st: ground(30, 210, 160),
      pr: J => ({ f: dbEnd(J.aR.H, 6) + dbEnd(J.aL.H, 6) }),
    });
  })();

  /* --- cable face pull --- */
  (function () {
    const hip = [96, 86], tor = -4, S = shoAt(hip, tor);
    const out = arms({ h: add(S, dir(84), 50), b: -1, su: 1 }), inn = arms({ h: [S[0] - 3, S[1] - 21], b: -1, su: 0.3 });
    def('facepull', {
      name: 'Cable face pull', dur: 3.8, hi: ['back', 'delt'],
      base: { hip, tor, hd: 2, ...out, lN: { a: [100, 157] }, lF: { a: [95, 157] } },
      kf: [{ t: 0, ...out }, { t: 0.08, ...out }, { t: 0.32, ...inn }, { t: 0.56, ...inn }, { t: 0.95, ...out }, { t: 1, ...out }],
      st: ground(4, 236, 160) + steel([224, 160], [224, 10], 7) + pulley([216, 38]) + rc(216, 120, 16, 40, 2, 'p1f'),
      pr: J => {
        const k = add(J.aN.H, [5, 0]);
        return { b: cable([216, 38], k), f: ln(J.aN.H, k, 2.5, 'p3') };
      },
    });
  })();

  /* --- dumbbell Romanian deadlift --- */
  (function () {
    const top = { hip: [108, 86], tor: 0, ...arms({ h: [111, 96], b: 1 }) };
    const bot = { hip: [80, 93], tor: 70, ...arms({ h: [113, 125], b: 1 }) };
    def('rdl', {
      name: 'Dumbbell Romanian deadlift', dur: 4.8, hi: ['ham', 'glute'],
      base: { ...top, hd: 0, lN: { a: [110, 157] }, lF: { a: [106, 157] } },
      kf: [{ t: 0, ...top, hd: 0 }, { t: 0.1, ...top, hd: 0 }, { t: 0.72, ...bot, hd: 78 }, { t: 0.76, ...bot, hd: 78 }, { t: 0.9, ...top, hd: 0 }, { t: 1, ...top, hd: 0 }],
      st: ground(4, 236, 160),
      pr: J => ({ af: dbEnd(J.aF.H, 7), f: dbEnd(J.aN.H, 7.5) }),
    });
  })();

  /* --- incline machine press --- */
  (function () {
    const hip = [92, 118], tor = -22, S = shoAt(hip, tor);
    const st0 = arms({ h: [96, 73], b: 1, su: 0.55 }), end = arms({ h: add(S, dir(68), 50), b: 1, su: 1 });
    const bk = dir(tor - 90), td = dir(tor);
    def('inclinemach', {
      name: 'Incline machine press', dur: 3.8, hi: ['chest', 'tri'],
      base: { hip, tor, hd: -10, ...st0, lN: { a: [130, 157], b: -1 }, lF: { a: [125, 157], b: -1 } },
      kf: [{ t: 0, ...st0 }, { t: 0.14, ...st0 }, { t: 0.36, ...end }, { t: 0.44, ...end }, { t: 0.94, ...st0 }, { t: 1, ...st0 }],
      st: ground(4, 236, 160) + pad(add(add(hip, bk, 10), td, -4), add(add(hip, bk, 10), td, 60), 10) + pad([80, 128], [114, 128], 9) +
        steel([94, 132], [94, 160], 6) + steel([60, 160], [52, 12], 6) + pulley([54, 16]),
      pr: J => {
        const h = J.aN.H, mid = lerpP([54, 16], h, 0.62);
        return { b: steel([54, 16], h, 5) + ci(mid, 9.5, 'p3f') + ci(mid, 3, 'p1f'), f: ln([h[0] - 2, h[1] - 6], [h[0] + 2, h[1] + 6], 4.5, 'p1') };
      },
    });
  })();

  /* --- chest-supported machine row --- */
  (function () {
    const hip = [88, 118], tor = 28, S = shoAt(hip, tor);
    const reach = arms({ h: add(S, dir(110), 50), b: 1 }), pull = arms({ h: [S[0] + 4, S[1] + 20], b: 1 });
    const an = dir(tor + 90), td = dir(tor);
    def('row', {
      name: 'Chest-supported machine row', dur: 3.8, hi: ['back', 'bi'],
      base: { hip, tor, hd: 40, ...reach, lN: { a: [128, 155], b: -1 }, lF: { a: [124, 155], b: -1 } },
      kf: [{ t: 0, ...reach }, { t: 0.06, ...reach }, { t: 0.28, ...pull }, { t: 0.46, ...pull }, { t: 0.95, ...reach }, { t: 1, ...reach }],
      st: ground(4, 236, 160) + pad([70, 127], [104, 127], 9) + steel([88, 131], [88, 160], 6) +
        steel([150, 160], add(add(hip, an, 13), td, 30), 5) + steel([118, 158], [140, 158], 4),
      pr: J => {
        const h = J.aN.H;
        return {
          m0: pad(add(add(hip, an, 13), td, 18), add(add(hip, an, 13), td, 44), 9),
          b: steel([176, 150], h, 5) + ci(lerpP([176, 150], h, 0.4), 9, 'p3f') + ci(lerpP([176, 150], h, 0.4), 3, 'p1f') + ci([176, 150], 3.5, 'p1f'),
          f: ln([h[0], h[1] - 6], [h[0], h[1] + 6], 4.5, 'p1'),
        };
      },
    });
  })();

  /* --- goblet squat --- */
  (function () {
    const tp = { hip: [108, 86], tor: 4 }, bt = { hip: [97, 125], tor: 24 };
    const hand = p => { const S = shoAt(p.hip, p.tor); return add(add(S, dir(p.tor + 90), 12), dir(p.tor), -8); };
    const T = { ...tp, hd: 4, ...arms({ h: hand(tp), b: 1 }) }, B = { ...bt, hd: 14, ...arms({ h: hand(bt), b: 1 }) };
    def('goblet', {
      name: 'Goblet squat', dur: 4.2, hi: ['quad', 'glute'],
      base: { ...T, lN: { a: [114, 157] }, lF: { a: [109, 157] } },
      kf: [{ t: 0, ...T }, { t: 0.08, ...T }, { t: 0.55, ...B }, { t: 0.62, ...B }, { t: 0.84, ...T }, { t: 1, ...T }],
      st: ground(4, 236, 160),
      pr: J => {
        const h = J.aN.H;
        return { f: ln(h, add(h, [0, 15]), 3.5, 'p1') + ln(add(h, [-7, -1]), add(h, [7, -1]), 5, 'p3') + ln(add(h, [-7, 16]), add(h, [7, 16]), 5, 'p3') };
      },
    });
  })();

  /* --- dumbbell split squat --- */
  (function () {
    const tp = { hip: [104, 91], tor: 3 }, bt = { hip: [104, 116], tor: 4 };
    def('splitsq', {
      name: 'Dumbbell split squat', dur: 4.2, hi: ['quad', 'glute'],
      base: { ...tp, ...arms({ u: 180, f: 180 }), lN: { a: [137, 157], b: -1 }, lF: { ball: [70, 157], fa: 120, b: -1 } },
      kf: [{ t: 0, ...tp }, { t: 0.08, ...tp }, { t: 0.55, ...bt }, { t: 0.62, ...bt }, { t: 0.84, ...tp }, { t: 1, ...tp }],
      st: ground(4, 236, 160),
      pr: J => ({ af: dbSide(J.aF.H, 90), f: dbSide(J.aN.H, 90) }),
    });
  })();

  /* --- incline dumbbell curl --- */
  (function () {
    const hip = [128, 120], tor = -45;
    const dn = arms({ u: 184, f: 184 }), upA = arms({ u: 176, f: 22 });
    const bk = dir(tor - 90), td = dir(tor);
    def('inclinecurl', {
      name: 'Incline dumbbell curl', dur: 3.8, hi: ['bi'], farOff: [-3, -2],
      base: { hip, tor, hd: -36, ...dn, lN: { a: [166, 157], b: -1 }, lF: { a: [161, 157], b: -1 } },
      kf: [{ t: 0, ...dn }, { t: 0.06, ...dn }, { t: 0.3, ...upA }, { t: 0.38, ...upA }, { t: 0.92, ...dn }, { t: 1, ...dn }],
      st: ground(4, 236, 160) + pad(add(add(hip, bk, 10), td, -4), add(add(hip, bk, 10), td, 62), 10) + pad([116, 130], [150, 130], 9) +
        steel([130, 134], [130, 160], 5) + steel([96, 112], [92, 160], 4),
      pr: J => ({ af: dbEnd(J.aF.H, 6.5), f: dbEnd(J.aN.H, 7) }),
    });
  })();

  /* --- single-leg calf raise off a step --- */
  (function () {
    const ball = [116, 143];
    const pose = fa => {
      const A = add(ball, dir(fa), -L.ft), hip = [A[0] + 1, A[1] - 72.5], S = shoAt(hip, 0);
      return { hip, tor: 0, hd: 0, lN: { a: A, fa, b: -1 }, aN: { h: add(S, [33, 30]), b: 1 } };
    };
    const up = pose(128), dn = pose(56);
    def('slcalf', {
      name: 'Single-leg calf raise off a step', dur: 3.8, hi: ['calf'], farHi: false, vb: [-6, -18, 252, 178.5],
      base: { ...up, aF: { u: 172, f: 168 }, lF: { t: 168, s: 248, fa: 160 } },
      kf: [{ t: 0, ...up }, { t: 0.06, ...up }, { t: 0.5, ...dn }, { t: 0.64, ...dn }, { t: 0.84, ...up }, { t: 1, ...up }],
      st: ground(-6, 246, 160) + rc(108, 145, 70, 15, 2, 'p2f') + steel([150, 160], [150, 8], 5),
    });
  })();

  /* --- warm-up: incline treadmill walk --- */
  (function () {
    const legK = [
      { t: 0, v: { t: 160, s: 170, fa: 80 } }, { t: 0.25, v: { t: 180, s: 182, fa: 92 } }, { t: 0.5, v: { t: 203, s: 214, fa: 128 } },
      { t: 0.72, v: { t: 186, s: 238, fa: 150 } }, { t: 1, v: { t: 160, s: 170, fa: 80 } }];
    const armK = [{ t: 0, v: { u: 158, f: 118 } }, { t: 0.5, v: { u: 202, f: 160 } }, { t: 1, v: { u: 158, f: 118 } }];
    def('walk', {
      name: 'Brisk incline walk', dur: 1.15, hi: ['quad', 'calf'],
      base: { hip: [112, 83], tor: 6, hd: 4 },
      kf: [{ t: 0, hip: [112, 84], e: 'io' }, { t: 0.25, hip: [112, 82] }, { t: 0.5, hip: [112, 84] }, { t: 0.75, hip: [112, 82] }, { t: 1, hip: [112, 84] }],
      tracks: { lN: { kf: legK }, lF: { kf: legK, ph: 0.5 }, aN: { kf: armK, ph: 0.5 }, aF: { kf: armK } },
      st: pg([[34, 162], [206, 151], [206, 157], [34, 168]], 'p2f') + steel([200, 152], [214, 58], 5) + rc(204, 50, 22, 12, 3, 'p1f') + steel([150, 154], [196, 96], 3),
    });
  })();

  /* --- warm-up: knee-to-wall ankle rocks --- */
  (function () {
    const back = { hip: [121, 95], tor: 14 }, fwd = { hip: [135, 103], tor: 22 };
    def('anklerock', {
      name: 'Knee-to-wall ankle rocks', dur: 2.8, hi: ['calf'],
      base: { ...back, hd: 20, ...arms({ h: [165, 52], b: 1 }), lN: { a: [147, 157], fa: 90, b: -1 }, lF: { ball: [97, 157], fa: 112, b: -1 } },
      kf: [{ t: 0, ...back }, { t: 0.1, ...back }, { t: 0.45, ...fwd }, { t: 0.6, ...fwd }, { t: 0.95, ...back }, { t: 1, ...back }],
      st: ground(4, 236, 160) + rc(170, 0, 70, 160, 0, 'pw') + ln([170, 0], [170, 160], 2, 'p1'),
    });
  })();

  /* --- warm-up: one-leg balance --- */
  def('balance', {
    name: 'One-leg balance', dur: 3.2, hi: ['calf'], farHi: false,
    base: { hip: [110, 85], tor: 0, hd: 0, aN: { u: 140, f: 120 }, aF: { u: 150, f: 130 }, lN: { a: [111, 157] }, lF: { t: 96, s: 182, fa: 96 } },
    kf: [{ t: 0, hip: [109, 85], tor: -2 }, { t: 0.5, hip: [112, 85.5], tor: 2.5 }, { t: 1, hip: [109, 85], tor: -2 }],
    st: ground(4, 236, 160),
  });

  /* --- warm-up: band pull-aparts (front view) --- */
  (function () {
    const c = [120, 86], legs = { lR: { a: [112, 157] }, lL: { a: [128, 157] } };
    const fr = { aL: { u: 178, f: 182, su: 0.1, sf: 0.12 } }, md = { aL: { u: 128, f: 130, su: 0.62, sf: 0.62 } }, tt = { aL: { u: 92, f: 92 } };
    def('pullapart', {
      name: 'Band pull-aparts', view: 'front', dur: 3, hi: ['delt'],
      base: { c, ...fr, ...legs },
      kf: [{ t: 0, ...fr }, { t: 0.08, e: 'in', ...fr }, { t: 0.2, e: 'out', ...md }, { t: 0.34, ...tt }, { t: 0.55, e: 'in', ...tt }, { t: 0.72, e: 'out', ...md }, { t: 0.9, ...fr }, { t: 1, ...fr }],
      st: ground(30, 210, 160),
      pr: J => ({ f: ln(J.aR.H, J.aL.H, 2.6, 'pband') }),
    });
  })();

  /* --- power: med-ball chest pass --- */
  (function () {
    const hip = [100, 92], tor = 14, S = shoAt(hip, tor);
    const chest = add(add(S, dir(tor + 90), 17), dir(tor), -6);
    const reach = add(S, dir(86), 48);
    const ready = add(S, dir(90), 34);
    const H = p => arms({ h: p, b: 1 });
    def('chestpass', {
      name: 'Med-ball chest pass', dur: 1.9, hi: ['chest', 'tri'],
      base: { hip, tor, hd: 16, ...H(chest), lN: { a: [112, 157], b: -1 }, lF: { a: [96, 157], b: -1 }, ball: chest },
      kf: [{ t: 0, ...H(chest), ball: chest }, { t: 0.12, e: 'out', ...H(reach), ball: add(reach, [9, 0]) },
        { t: 0.34, e: 'lin', ...H(ready), ball: [202, reach[1] - 2] }, { t: 0.6, e: 'out', ...H(ready), ball: add(ready, [9, 0]) },
        { t: 0.76, ...H(chest), ball: chest }, { t: 1, ...H(chest), ball: chest }],
      st: ground(4, 236, 160) + rc(212, 0, 30, 160, 0, 'pw') + ln([212, 0], [212, 160], 2, 'p1'),
      pr: (J, P) => ({ m: ci(P.ball, 9, 'pball') + pa(`M${f1(P.ball[0] - 6)} ${f1(P.ball[1] - 5)}q6 5 12 0`, 'pseam') }),
    });
  })();

  /* --- power: rotational toss (front view, wall on the right) --- */
  (function () {
    const legs = { lR: { a: [98, 157] }, lL: { a: [142, 157] } };
    const load = { c: [114, 94], tilt: -8, rot: -7, sw: 11, aL: { h: [86, 98], k: 0.5 }, aR: { h: [84, 100], k: 0.5 }, ball: [80, 98] };
    const thr = { c: [124, 90], tilt: 6, rot: 6, sw: 12, aL: { h: [170, 62], k: 0.3 }, aR: { h: [166, 66], k: 0.3 }, ball: [178, 62] };
    const rec = { c: [120, 91], tilt: 0, rot: 0, sw: 15, aL: { h: [150, 70], k: 0.6 }, aR: { h: [96, 74], k: 0.6 }, ball: [212, 58] };
    def('rottoss', {
      name: 'Med-ball rotational toss', view: 'front', dur: 2.4, hi: ['abs'],
      base: { ...load, ...legs },
      kf: [{ t: 0, ...load }, { t: 0.18, ...load }, { t: 0.32, e: 'out', ...thr }, { t: 0.42, e: 'lin', ...rec },
        { t: 0.66, e: 'out', ...rec, ball: [146, 72] }, { t: 0.82, ...load }, { t: 1, ...load }],
      st: ground(20, 236, 160) + rc(214, 0, 30, 160, 0, 'pw') + ln([214, 0], [214, 160], 2, 'p1'),
      pr: (J, P) => ({ f: ci(P.ball, 9, 'pball') + pa(`M${f1(P.ball[0] - 6)} ${f1(P.ball[1] - 5)}q6 5 12 0`, 'pseam') }),
    });
  })();

  /* --- power: pogo hops --- */
  (function () {
    const down = { hip: [110, 87], ...both({ fa: 92 }), lN: { a: [112, 157], fa: 92 }, lF: { a: [108, 157], fa: 92 } };
    const up = { hip: [110, 73], lN: { a: [112, 145], fa: 118 }, lF: { a: [108, 145], fa: 118 } };
    def('pogo', {
      name: 'Pogo hops', dur: 0.6, hi: ['calf'],
      base: { ...down, tor: 4, hd: 2, aN: { u: 168, f: 88 }, aF: { u: 172, f: 92 } },
      kf: [{ t: 0, ...down }, { t: 0.18, e: 'out', ...down, hip: [110, 85] }, { t: 0.5, e: 'in', ...up }, { t: 0.82, e: 'out', ...down, hip: [110, 85] }, { t: 1, ...down }],
      st: ground(4, 236, 160),
    });
  })();

  /* --- power: box jump (zoomed out) --- */
  (function () {
    const ft = (x, y, fa) => ({ lN: { a: [x + 2, y], fa: fa || 90 }, lF: { a: [x - 2, y], fa: fa || 90 } });
    const stand = { hip: [72, 86], tor: 3, hd: 3, aN: { u: 182, f: 176 }, aF: { u: 182, f: 176 }, ...ft(74, 157), op: 1 };
    const load = { hip: [62, 106], tor: 40, hd: 30, aN: { u: 238, f: 228 }, aF: { u: 238, f: 228 }, ...ft(74, 157) };
    const take = { hip: [88, 80], tor: 14, hd: 10, aN: { u: 30, f: 22 }, aF: { u: 30, f: 22 }, ...ft(90, 152, 132) };
    const tuck = { hip: [124, 60], tor: 24, hd: 14, aN: { u: 76, f: 66 }, aF: { u: 76, f: 66 }, ...ft(132, 98, 110) };
    const land = { hip: [168, 80], tor: 32, hd: 22, aN: { u: 86, f: 76 }, aF: { u: 86, f: 76 }, ...ft(178, 113) };
    const tall = { hip: [174, 42], tor: 3, hd: 3, aN: { u: 182, f: 176 }, aF: { u: 182, f: 176 }, ...ft(178, 113) };
    def('boxjump', {
      name: 'Box jump', dur: 3.4, hi: ['quad', 'glute', 'calf'], vb: [-14, -40, 268, 190],
      base: stand,
      kf: [{ t: 0, ...stand }, { t: 0.14, ...load }, { t: 0.24, ...load }, { t: 0.32, e: 'out', ...take }, { t: 0.42, e: 'in', ...tuck },
        { t: 0.5, e: 'out', ...land }, { t: 0.62, ...tall }, { t: 0.86, ...tall, op: 1 }, { t: 0.91, ...tall, op: 0 }, { t: 0.94, ...stand, op: 0 }, { t: 1, ...stand, op: 1 }],
      st: ground(-14, 254, 160) + rc(152, 116, 70, 44, 3, 'pbox') + tx([187, 142], '50 cm', 'ptb', 'middle'),
    });
  })();

  /* --- power: standing long jump (zoomed out) --- */
  (function () {
    const ft = (x, y, fa) => ({ lN: { a: [x + 2, y], fa: fa || 90 }, lF: { a: [x - 2, y], fa: fa || 90 } });
    const stand = { hip: [34, 86], tor: 3, hd: 3, aN: { u: 182, f: 176 }, aF: { u: 182, f: 176 }, ...ft(36, 157), op: 1 };
    const load = { hip: [24, 106], tor: 42, hd: 32, aN: { u: 240, f: 230 }, aF: { u: 240, f: 230 }, ...ft(36, 157) };
    const take = { hip: [58, 82], tor: 30, hd: 22, aN: { u: 40, f: 30 }, aF: { u: 40, f: 30 }, ...ft(46, 150, 140) };
    const fly = { hip: [104, 62], tor: 28, hd: 20, aN: { u: 70, f: 60 }, aF: { u: 70, f: 60 }, ...ft(126, 96, 100) };
    const land = { hip: [150, 112], tor: 38, hd: 26, aN: { u: 92, f: 84 }, aF: { u: 92, f: 84 }, ...ft(164, 157) };
    def('longjump', {
      name: 'Standing long jump', dur: 3.2, hi: ['quad', 'glute'], vb: [-14, -30, 268, 190],
      base: stand,
      kf: [{ t: 0, ...stand }, { t: 0.14, ...load }, { t: 0.24, ...load }, { t: 0.32, e: 'out', ...take }, { t: 0.42, e: 'in', ...fly },
        { t: 0.52, e: 'out', ...land }, { t: 0.84, ...land, op: 1 }, { t: 0.9, ...land, op: 0 }, { t: 0.94, ...stand, op: 0 }, { t: 1, ...stand, op: 1 }],
      st: ground(-14, 254, 160) + ln([42, 160], [42, 166], 3, 'pmark') + ln([172, 160], [172, 166], 3, 'pmark'),
    });
  })();

  /* --- power: skater hop (front view) --- */
  (function () {
    const L1 = { c: [74, 108], tilt: 14, aL: { u: 150, f: 160 }, aR: { u: 120, f: 110 }, lR: { a: [66, 157] }, lL: { a: [96, 128], k: 1.6 } };
    const air = { c: [120, 78], tilt: 0, aL: { u: 140, f: 150 }, aR: { u: -140, f: -150 }, lR: { a: [112, 140] }, lL: { a: [128, 140] } };
    const R1 = { c: [166, 108], tilt: -14, aL: { u: -120, f: -110 }, aR: { u: -150, f: -160 }, lR: { a: [144, 128], k: 1.6 }, lL: { a: [174, 157] } };
    def('skater', {
      name: 'Skater hop', view: 'front', dur: 5.6, hi: ['quad', 'glute'],
      base: L1,
      kf: [{ t: 0, ...L1 }, { t: 0.36, ...L1 }, { t: 0.44, e: 'out', ...air }, { t: 0.52, e: 'in', ...R1 }, { t: 0.86, ...R1 }, { t: 0.93, e: 'out', ...air }, { t: 1, ...L1 }],
      st: ground(10, 230, 160),
    });
  })();

  /* --- power: line hops --- */
  (function () {
    const g = (x, y, fa) => ({ hip: [x, y], lN: { a: [x + 2, y > 80 ? 157 : 147], fa }, lF: { a: [x - 2, y > 80 ? 157 : 147], fa } });
    def('linehops', {
      name: 'Line hops', dur: 0.9, hi: ['calf'],
      base: { ...g(104, 87, 92), tor: 6, hd: 4, aN: { u: 160, f: 80 }, aF: { u: 165, f: 85 } },
      kf: [{ t: 0, ...g(104, 87, 92) }, { t: 0.25, ...g(120, 76, 120) }, { t: 0.5, ...g(136, 87, 92) }, { t: 0.75, ...g(120, 76, 120) }, { t: 1, ...g(104, 87, 92) }],
      st: ground(4, 236, 160) + ln([120, 159], [120, 162], 4, 'pmark'),
    });
  })();

  /* --- run cycle: sprint and jog --- */
  function runner(id, name, dur, lean, amp, hi) {
    const a = amp;
    const legK = [
      { t: 0, v: { t: 180 - 32 * a, s: 176 - 8 * a, fa: 86 } }, { t: 0.2, v: { t: 182, s: 196 * 1, fa: 100 } },
      { t: 0.4, v: { t: 180 + 36 * a, s: 200 + 34 * a, fa: 140 } }, { t: 0.6, v: { t: 180 + 12 * a, s: 220 + 72 * a, fa: 200 } },
      { t: 0.8, v: { t: 180 - 56 * a, s: 200 + 10 * a, fa: 120 } }, { t: 1, v: { t: 180 - 32 * a, s: 176 - 8 * a, fa: 86 } }];
    const armK = [{ t: 0, v: { u: 180 - 48 * a, f: 90 - 40 * a } }, { t: 0.5, v: { u: 180 + 40 * a, f: 130 } }, { t: 1, v: { u: 180 - 48 * a, f: 90 - 40 * a } }];
    def(id, {
      name, dur, hi,
      base: { hip: [110, 84], tor: lean, hd: lean * 0.5, dash: 0 },
      kf: [{ t: 0, e: 'lin', hip: [110, 85], dash: 0 }, { t: 0.25, e: 'lin', hip: [110, 82] }, { t: 0.5, e: 'lin', hip: [110, 85] }, { t: 0.75, e: 'lin', hip: [110, 82] }, { t: 1, hip: [110, 85], dash: 1 }],
      tracks: { lN: { kf: legK }, lF: { kf: legK, ph: 0.5 }, aN: { kf: armK, ph: 0.5 }, aF: { kf: armK } },
      st: ground(4, 236, 160),
      pr: (J, P) => {
        let s = '';
        for (let i = 0; i < 4; i++) { const x = 236 - (((P.dash + i / 4) % 1) * 240); s += ln([x, 164], [x + 16 * a, 164], 2, 'pdash'); }
        return { b: s };
      },
    });
  }
  runner('sprint', '15 m sprint', 0.62, 14, 1, ['quad', 'ham', 'glute']);
  runner('jog', 'Easy jog', 0.85, 6, 0.62, ['calf']);

  /* --- power: vertical jump (hands on hips) --- */
  (function () {
    const ft = (y, fa) => ({ lN: { a: [112, y], fa: fa || 90 }, lF: { a: [108, y], fa: fa || 90 } });
    const hipsH = hip => ({ aN: { h: add(hip, [6, -3]), b: 1, su: 0.62 }, aF: { h: add(hip, [6, -3]), b: 1, su: 0.62 } });
    const st = { hip: [110, 86], tor: 3, hd: 3, ...hipsH([110, 86]), ...ft(157) };
    const ld = { hip: [100, 110], tor: 36, hd: 26, ...hipsH([100, 110]), ...ft(157) };
    const ap = { hip: [110, 52], tor: 2, hd: 2, ...hipsH([110, 52]), ...ft(127, 128) };
    def('vjump', {
      name: 'Vertical jump', dur: 2.4, hi: ['quad', 'glute', 'calf'], vb: [-14, -30, 268, 190],
      base: st,
      kf: [{ t: 0, ...st }, { t: 0.22, ...ld }, { t: 0.3, ...ld }, { t: 0.46, e: 'out', ...ap }, { t: 0.62, e: 'in', ...st }, { t: 0.7, ...ld, hip: [104, 100] }, { t: 0.82, ...st }, { t: 1, ...st }],
      st: ground(-14, 254, 160) + ln([140, 12], [140, 60], 2, 'pmark'),
    });
  })();

  /* --- mobility: doorway chest stretch --- */
  (function () {
    const a = { hip: [114, 92], tor: 2 }, b = { hip: [132, 96], tor: 8 };
    def('doorway', {
      name: 'Doorway chest stretch', dur: 4.4, hi: ['chest', 'delt'],
      base: { ...a, hd: 6, aN: { e: [124, 50], h: [124, 26] }, aF: { u: 176, f: 168 }, lN: { a: [156, 157], b: -1 }, lF: { ball: [98, 157], fa: 112, b: -1 } },
      kf: [{ t: 0, ...a }, { t: 0.1, ...a }, { t: 0.46, ...b }, { t: 0.82, ...b }, { t: 1, ...a }],
      st: ground(4, 236, 160) + rc(119, 4, 9, 156, 1, 'pdoor'),
      pr: () => ({ f: '' }),
    });
  })();

  /* --- swim: freestyle --- */
  (function () {
    const armK = [
      { t: 0, e: 'lin', v: { u: 90, f: 90 } }, { t: 0.25, e: 'lin', v: { u: 160, f: 188 } }, { t: 0.5, e: 'lin', v: { u: 250, f: 262 } },
      { t: 0.68, e: 'lin', v: { u: 322, f: 205 } }, { t: 0.86, e: 'lin', v: { u: 398, f: 150 } }, { t: 1, v: { u: 450, f: 90 } }];
    const legK = [{ t: 0, v: { t: 262, s: 258, fa: 258 } }, { t: 0.5, v: { t: 276, s: 290, fa: 280 } }, { t: 1, v: { t: 262, s: 258, fa: 258 } }];
    def('swim', {
      name: 'Freestyle', dur: 1.7, hi: ['back'],
      base: { hip: [92, 92], tor: 93, hd: 98, wave: 0 },
      kf: [{ t: 0, e: 'lin', hip: [92, 92], wave: 0 }, { t: 0.5, e: 'lin', hip: [92, 93.5], tor: 94 }, { t: 1, hip: [92, 92], wave: 1 }],
      tracks: { aN: { kf: armK }, aF: { kf: armK, ph: 0.5 }, lN: { kf: [{ t: 0, v: { t: 262, s: 258, fa: 258 } }, { t: 0.25, v: { t: 276, s: 290, fa: 280 } }, { t: 0.5, v: { t: 262, s: 258, fa: 258 } }, { t: 0.75, v: { t: 276, s: 290, fa: 280 } }, { t: 1, v: { t: 262, s: 258, fa: 258 } }] }, lF: { kf: legK, ph: 0.25 } },
      farOff: [-1, -3],
      st: rc(0, 80, 240, 90, 0, 'pwater') + ln([0, 160], [240, 160], 1.5, 'plane'),
      pr: (J, P) => {
        let d = 'M0 80';
        for (let x = 0; x <= 240; x += 20) { const y = 80 + Math.sin((x / 40 + P.wave * 2) * Math.PI) * 1.6; d += ` L${x} ${f1(y)}`; }
        return { f: pa(d, 'psurf') };
      },
    });
  })();

  /* --- schematic (top view): Pallof press --- */
  def('pallof', {
    name: 'Cable Pallof press', view: 'top', dur: 5.2, hi: ['abs'],
    base: { r: 0 },
    kf: [{ t: 0, r: 0 }, { t: 0.06, r: 0 }, { t: 0.2, r: 1 }, { t: 0.62, r: 1 }, { t: 0.84, r: 0 }, { t: 1, r: 0 }],
    draw: P => {
      const hy = 80 - 36 * P.r, hand = [120, hy];
      const SR = [100, 92], SL = [140, 92];
      let s = rc(8, 62, 22, 56, 3, 'p1f') + tx([19, 132], 'cable', 'pt', 'middle') + pulley([30, 80]);
      s += pa('M106 124 h-0', 'pc') + `<ellipse cx="110" cy="112" rx="7" ry="11" class="rff"/><ellipse cx="130" cy="112" rx="7" ry="11" class="rff"/>`;
      s += cable([30, 80], hand);
      s += `<ellipse cx="120" cy="92" rx="24" ry="9" class="rnf"/>`;
      s += ln(SR, lerpP(SR, hand, 0.5), 8, 'rn') + ln(lerpP(SR, hand, 0.5), hand, 7, 'rn');
      s += ln(SL, lerpP(SL, hand, 0.5), 8, 'rn') + ln(lerpP(SL, hand, 0.5), hand, 7, 'rn');
      s += ci([120, 92], 9, 'rnf') + ci([120, 98], 6, 'rhf');
      s += ci(hand, 5, 'p3f');
      s += pa('M152 78 A 34 34 0 0 1 154 108', 'parrow') + pa('M150 103 l4 6 l5 -5', 'parrow');
      s += tx([166, 96], 'stay square', 'pt') + tx([120, 160], 'seen from above', 'pt2', 'middle');
      return s;
    },
  });

  /* --- schematic (top view): 5-10-5 shuttle --- */
  def('shuttle', {
    name: '5-10-5 shuttle', view: 'top', dur: 4.6,
    base: { x: 120, y: 86, tr: 0 },
    kf: [{ t: 0, x: 120, e: 'in' }, { t: 0.04, x: 120, e: 'lin' }, { t: 0.22, x: 170, e: 'lin' }, { t: 0.25, x: 170, e: 'lin' }, { t: 0.62, x: 70, e: 'lin' }, { t: 0.65, x: 70, e: 'lin' }, { t: 0.82, x: 120 }, { t: 1, x: 120 }],
    draw: (P, t) => {
      let s = '';
      [[70, '10 m'], [120, 'start'], [170, '5 m']].forEach(([x, lab]) => { s += ln([x, 50], [x, 122], 3, 'pline') + tx([x, 140], lab, 'pt', 'middle'); });
      s += pa('M120 40 H170', 'parrow') + pa('M170 34 H70', 'parrow') + pa('M70 28 H120', 'parrow');
      s += tx([145, 30], '5', 'pt2', 'middle') + tx([120, 24], '10', 'pt2', 'middle') + tx([95, 22], '5', 'pt2', 'middle');
      const goingLeft = t > 0.25 && t < 0.65;
      const y = goingLeft ? 92 : 80;
      s += ci([P.x, y], 8, 'rnf') + ci([P.x + (goingLeft ? -4 : 4), y], 3, 'rhf');
      const touch = (t > 0.2 && t < 0.3) || (t > 0.6 && t < 0.7);
      if (touch) s += ci([P.x, y], 13, 'ptouch');
      return s;
    },
  });

  /* ---------- rendering + animation ---------- */
  function frame(ex, t) {
    let P = sample(ex._kf, t);
    if (ex.tracks) for (const k in ex.tracks) {
      const tr = ex.tracks[k];
      P[k] = sample(tr._kf, (t + (tr.ph || 0)) % 1).v;
    }
    if (ex.view === 'top') return ex.draw(P, t);
    if (ex.view === 'front') return drawFront(solveFront(P), ex, P);
    return drawSide(solveSide(P, ex), ex, P);
  }
  const COL = { a: '#F0503C', b: '#5B95F9', warm: '#33C47A', power: '#F5C518', swim: '#36C2D9', mob: '#C7A6FF' };
  function svg(id, t, col, cls) {
    const ex = EX[id];
    if (!ex) return '';
    const st = typeof ex.st === 'function' ? ex.st() : (ex.st || '');
    return `<svg class="rig ${cls || ''}" viewBox="${ex.vb.join(' ')}" style="--hl:${COL[col] || col || COL.a}" role="img" aria-label="${ex.name}"><g>${st}</g><g class="dy">${frame(ex, t || 0)}</g></svg>`;
  }
  const live = new Set();
  let raf = 0;
  let activeRoot = null;
  const io = typeof IntersectionObserver !== 'undefined' ? new IntersectionObserver(es => {
    es.forEach(e => { const i = e.target._rig; if (i) i.vis = e.isIntersecting; });
    kick();
  }) : null;
  const reduce = typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches;
  function mount(el, id, opt) {
    opt = opt || {};
    const ex = EX[id];
    if (!ex) { el.innerHTML = ''; return null; }
    if (el._rig) unmount(el);
    const play = opt.play !== undefined ? opt.play !== false : !reduce;
    const initT = opt.t !== undefined ? opt.t : (play ? 0 : 0.35);
    el.innerHTML = svg(id, initT, opt.col, opt.cls);
    const inst = { el, ex, g: el.querySelector('.dy'), t0: -(opt.phase || 0) * ex.dur * 1000, pausedAt: initT * ex.dur * 1000, vis: !io, playing: play,
      step: 1000 / (opt.fps || 30), last: 0, speed: opt.speed || 1 };
    el._rig = inst;
    live.add(inst);
    if (io) io.observe(el);
    if (play) kick();
    return inst;
  }
  function unmount(el) {
    const i = el._rig;
    if (!i) return;
    live.delete(i);
    if (io) io.unobserve(el);
    el._rig = null;
  }
  function unmountAll(root) {
    if (!root) return;
    root.querySelectorAll('[data-rig]').forEach(unmount);
  }
  function setActiveRoot(root) {
    activeRoot = root || null;
    kick();
  }
  function kick() { if (!raf) raf = requestAnimationFrame(loop); }
  function loop(now) {
    raf = 0;
    let any = false;
    live.forEach(i => {
      if (!i.el.isConnected) { live.delete(i); if (io) io.unobserve(i.el); return; }
      if (!i.vis || !i.playing || document.hidden) return;
      if (activeRoot && !activeRoot.contains(i.el)) return;
      any = true;
      if (now - i.last < i.step - 1) return;
      i.last = now;
      const t = (((now - i.t0) / 1000) * i.speed / i.ex.dur) % 1;
      i.g.innerHTML = frame(i.ex, t);
    });
    if (any) kick();
  }
  document.addEventListener('visibilitychange', kick);
  function toggle(el) { const i = el && el._rig; if (!i) return; i.playing = !i.playing; if (i.playing) { i.t0 = performance.now() - (i.pausedAt || 0); kick(); } else i.pausedAt = performance.now() - i.t0; return i.playing; }
  G.Rig = { EX, svg, mount, unmount, unmountAll, setActiveRoot, toggle, frame, COL };
})(window);
