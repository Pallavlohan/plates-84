/* Plates 84 — muscle map. Front and back body; muscles light up as primary (full colour) or secondary (faded).
   Shapes are drawn for one half of the body (x >= 0) and mirrored. Original drawing, no outside assets. */
(function (G) {
  'use strict';
  /* body outline, one half, centre line x = 0, head top y = 4 */
  const SIL = 'M0 32 L5 31 L9 33 L17 35 Q24 36 27 43 Q30 52 30 60 L33 76 L35 96 Q36 104 32 106 Q29 104 29 98 L25 78 Q22 70 21 62 L19 76 Q18 88 20 98 Q22 104 21 112 Q22 132 20 150 Q19 160 19 168 L18 186 Q20 192 13 193 L9 192 Q8 184 9 170 Q8 160 8 150 Q6 132 4 118 L1 112 L0 112 Z';
  const HEAD = '<ellipse cx="0" cy="16" rx="10" ry="12"/><path d="M-5 26 L5 26 L6 33 L-6 33 Z"/>';
  const FRONT = {
    traps: 'M5 31 L9 33 L16 35 L8 36 Z',
    chest: 'M1 37 Q9 35 18 39 Q21 47 16 53 Q9 56 1 53 Z',
    fdelt: 'M18 37 Q24 38 25 45 Q23 51 19 52 Q19 45 17 40 Z',
    sdelt: 'M21 36 Q28 39 29 48 Q27 51 25 50 Q25 41 21 36 Z',
    biceps: 'M21 54 Q26 53 28 60 Q29 68 26 74 Q22 70 21 62 Z',
    forearms: 'M26 77 Q31 76 33 84 L34 97 Q31 99 29 96 L25 81 Z',
    abs: 'M1 56 L8 55 Q10 70 9 86 Q8 96 1 102 Z',
    obliques: 'M10 56 Q17 56 19 64 Q18 78 19 92 Q14 92 11 88 Q12 72 10 56 Z',
    quads: 'M5 108 Q12 101 20 106 Q22 128 18 148 Q14 152 10 149 Q6 132 5 108 Z',
    adductors: 'M1 112 L5 110 Q6 128 8 140 Q4 130 1 120 Z',
    calves: 'M15 160 Q19 163 19 172 L18 182 Q16 176 15 168 Z',
  };
  const BACK = {
    traps: 'M1 30 L5 31 L16 35 Q11 40 7 46 Q3 52 1 58 Z',
    rdelt: 'M18 37 Q26 38 28 46 Q26 52 21 51 Q19 44 18 37 Z',
    sdelt: 'M21 36 Q28 39 29 48 Q28 50 27 49 Q26 41 21 36 Z',
    midback: 'M3 46 Q9 40 16 38 Q18 46 14 52 Q9 56 3 62 Z',
    lats: 'M14 53 Q19 48 21 58 Q20 74 15 86 Q10 84 6 80 Q6 68 14 53 Z',
    lowback: 'M1 64 Q5 64 6 80 Q6 92 1 98 Z',
    triceps: 'M20 52 Q26 51 28 58 Q29 68 26 75 Q22 70 21 62 Z',
    forearms: 'M26 77 Q31 76 33 84 L34 97 Q31 99 29 96 L25 81 Z',
    glutes: 'M1 98 Q10 92 18 98 Q22 108 18 116 Q9 120 1 116 Z',
    hams: 'M4 119 Q12 120 19 117 Q21 132 18 148 Q14 152 10 149 Q6 134 4 119 Z',
    calves: 'M9 156 Q15 152 19 160 Q20 170 17 180 Q13 182 11 178 Q8 166 9 156 Z',
  };
  /* names shown under the map */
  const NAME = { chest: 'Chest', fdelt: 'Front delts', sdelt: 'Side delts', rdelt: 'Rear delts', traps: 'Traps', midback: 'Upper back', lats: 'Lats',
    lowback: 'Lower back', biceps: 'Biceps', triceps: 'Triceps', forearms: 'Forearms', abs: 'Abs', obliques: 'Obliques', glutes: 'Glutes',
    quads: 'Quads', hams: 'Hamstrings', adductors: 'Inner thighs', calves: 'Calves' };
  function half(shapes, prim, sec) {
    let s = '';
    for (const k in shapes) {
      const c = prim.includes(k) ? 'mp' : sec.includes(k) ? 'ms' : 'mo';
      s += `<path d="${shapes[k]}" class="${c}"/>`;
    }
    return s;
  }
  function fig(shapes, prim, sec, x, label) {
    const h = half(shapes, prim, sec);
    return `<g transform="translate(${x} 0)"><g class="msil">${HEAD}<path d="${SIL}"/><path d="${SIL}" transform="scale(-1 1)"/></g>` +
      `<g>${h}</g><g transform="scale(-1 1)">${h}</g><text x="0" y="206" class="mlab" text-anchor="middle">${label}</text></g>`;
  }
  /* map(prim, sec, col): an svg string. prim and sec are arrays of keys from NAME. */
  function map(prim, sec, col) {
    prim = prim || []; sec = sec || [];
    return `<svg class="mmap" viewBox="-8 0 196 212" style="--mc:${col || '#F0503C'}" role="img" aria-label="Muscles worked: ${prim.map(k => NAME[k]).join(', ')}">` +
      fig(FRONT, prim, sec, 44, 'Front') + fig(BACK, prim, sec, 136, 'Back') + '</svg>';
  }
  G.Body = { map, NAME, keys: Object.keys(NAME) };
})(window);
