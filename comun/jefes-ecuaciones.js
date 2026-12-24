/* El jefe final de cada unidad: uno solo, dibujado en pixeles y acorde con la temática de su guía. Lo usan la biblioteca (la pelea) y la guía (el cartel del final).
   JEFES[<curso-uNN>] = { n: nombre, r: rasgo en una línea, fondo: escena de PX, heroe: sprite de PX, tiro: lo que lanza la persona, cae: lo que lanza el jefe, d(k, t, e) }.
   d dibuja en una hoja de 110 × 78 con k (caja, circ, elip, poli, linea, ojos) y el piso en y = 74. e = { at, go, hp, risa, k }: ataque y golpe van de 1 a 0; hp, de 1 a 0.
   ARENA(lienzo, jefe) anima la pelea: golpe(dano), ataca(), gana(), pierde(), para(). Nada se copia de series ni de juegos reales. */
(function () {
  const LJ = 110, HJ = 78, W = 384, H = 156, seno = Math.sin, quieto = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
  function lapiz(x) {
    const f = c => { x.fillStyle = c; }, k = {
      x, caja: (a, b, w, h, c, r) => { f(c); x.beginPath(); x.roundRect ? x.roundRect(a, b, w, h, r || 0) : x.rect(a, b, w, h); x.fill(); },
      circ: (a, b, r, c) => { f(c); x.beginPath(); x.arc(a, b, Math.max(0, r), 0, 7); x.fill(); },
      elip: (a, b, r, s, c, g) => { f(c); x.beginPath(); x.ellipse(a, b, Math.max(0, r), Math.max(0, s), g || 0, 0, 7); x.fill(); },
      /* las esquinas suaves (menos de 40°) se redondean: así una curva hecha con pocos puntos no muestra lados */
      poli: (p, c) => { f(c); x.beginPath(); const n = p.length, m = i => [(p[i][0] + p[(i + 1) % n][0]) / 2, (p[i][1] + p[(i + 1) % n][1]) / 2]; x.moveTo(...m(n - 1));
        for (let i = 0; i < n; i++) { const a = p[(i + n - 1) % n], q = p[i], b = p[(i + 1) % n], u = Math.atan2(q[1] - a[1], q[0] - a[0]), v = Math.atan2(b[1] - q[1], b[0] - q[0]), g = Math.abs(((v - u + 9.4248) % 6.2832) - 3.1416); if (g < 0.7) x.quadraticCurveTo(q[0], q[1], ...m(i)); else { x.lineTo(q[0], q[1]); x.lineTo(...m(i)); } } x.closePath(); x.fill(); },
      linea: (p, c, w) => { x.strokeStyle = c; x.lineWidth = w || 2; x.lineCap = x.lineJoin = 'round'; x.beginPath(); p.forEach(([a, b], i) => (i ? x.lineTo(a, b) : x.moveTo(a, b))); x.stroke(); },
      arco: (a, b, r, i, j, c, w) => { x.strokeStyle = c; x.lineWidth = w || 2; x.beginPath(); x.arc(a, b, r, i, j); x.stroke(); },
      /* ojos: miran a la persona (a la izquierda), parpadean, se cierran con el golpe y fruncen el ceño al atacar */
      ojos: (a, b, sep, r, t, e, o) => { o = Object.assign({ bl: '#fff', pu: '#1b1530', ce: '#1b1530' }, o); [-1, 1].forEach(s => { const q = a + s * sep;
        if (e.go > 0.35) return k.linea([[q - r * 0.8 * s, b - r * 0.7], [q + r * 0.5 * s, b], [q - r * 0.8 * s, b + r * 0.7]], o.ce, 2);
        const cierra = t % 3.4 < 0.13 ? 0.15 : e.risa ? 0.35 : 1; k.elip(q, b, r, r * 1.1 * cierra, o.bl); if (cierra > 0.3) k.circ(q - r * 0.3, b + r * 0.12, r * 0.5, o.pu);
        k.linea([[q - s * r * 1.05, b - r * (e.at > 0 ? 0.75 : 1.05)], [q + s * r * 1.05, b - r * (e.at > 0 ? 1.7 : 1.4)]], o.ce, 2); }); }
    }; return k;
  }
  const dientes = (k, x, y, w, n, h, c) => { for (let i = 0; i < n; i++) k.poli([[x + i * w / n, y], [x + (i + 1) * w / n, y], [x + (i + 0.5) * w / n, y + h]], c || '#fff'); };

  const JEFES = {
    'precalculo-u01': { n: 'Don Estruendo', r: 'el parlante que desafina las cuentas', fondo: 'festival', heroe: 'bom', tiro: 'nota', cae: 'rayo', d(k, t, e) {
      const b = Math.abs(seno(t * 4.2)) * (e.go > 0 ? 0 : 1), y = 6 - b * 2, a = seno(t * 2.6) * 5, m = 11 + b * 1.6 + e.at * 4;
      [-1, 1].forEach(s => { const mx = 57 + s * (43 - e.at * 4 * (s > 0 ? 0 : -1)), my = 34 + a * s - e.at * 16; k.linea([[57 + s * 24, 40], [57 + s * 34, 50 + a * s], [mx, my]], '#2b1d3a', 5); k.linea([[57 + s * 24, 40], [57 + s * 34, 50 + a * s], [mx, my]], '#6b4a86', 2); k.caja(mx - 5, my - 7, 10, 9, '#ffd36e', 2); k.caja(mx - 3, my - 11, 2, 5, '#cfd6e4'); k.caja(mx + 2, my - 11, 2, 5, '#cfd6e4'); });
      k.caja(38, 68, 11, 7, '#2b1d3a', 2); k.caja(65, 68, 11, 7, '#2b1d3a', 2); k.caja(31, y, 52, 68 - y, '#4a2f63', 5); k.caja(34, y + 3, 46, 62 - y, '#6b4585', 4); k.caja(34, y + 3, 46, 4, '#8a5fa8', 3);
      [[38, 10], [76, 10], [38, 60], [76, 60]].forEach(([a1, b1]) => k.circ(a1, b1 + y - 6, 1.6, '#ffd36e')); k.ojos(57, y + 17, 11, 7, t, e, { ce: '#241433' });
      k.circ(57, 47, m + 5, '#241433'); k.circ(57, 47, m + 2, '#ff8f7a'); k.circ(57, 47, m - 1, '#3a2350'); k.circ(57, 47, 5 + b + e.at * 2, e.hp < 0.4 ? '#ff5a5a' : '#ffd36e'); dientes(k, 47, 38, 20, 4, 5);
      if (e.hp < 0.6) k.linea([[36, y + 6], [42, y + 14], [39, y + 20], [45, y + 27]], '#241433', 1.5); if (e.hp < 0.35) k.linea([[79, 38], [73, 45], [77, 52]], '#241433', 1.5); } },

    'precalculo-u02': { n: 'La X Escurridiza', r: 'la poción que nunca dice cuánto vale', fondo: 'castillo', heroe: 'maga', tiro: 'estrella', cae: 'gota', d(k, t, e) {
      const s = seno(t * 3), h = 34 + s * 2 - e.go * 8 + e.at * 5, w = 25 - s * 1.5 + e.go * 5, c = e.hp < 0.35 ? '#e0607e' : '#6fd08c', o = e.hp < 0.35 ? '#a83a58' : '#3c9a68', p = [];
      for (let i = 0; i <= 26; i++) { const a = Math.PI * (1 + i / 26); p.push([57 + Math.cos(a) * w * (1 + 0.05 * seno(t * 5 + i)), 48 + seno(a) * h * (1 + 0.05 * seno(t * 4 + i * 1.3))]); } p.push([84, 56], [30, 56]);
      k.poli(p, o); k.poli(p.map(([a, b]) => [57 + (a - 57) * 0.88, 50 + (b - 50) * 0.9]), c); k.elip(46, 48 - h * 0.62, 6, 4, '#d6ffe0', -0.5);
      [-1, 1].forEach(q => { const z = 57 + q * (33 + e.at * 3), v = 40 - e.at * 14 + seno(t * 3 + q) * 4; k.linea([[57 + q * 20, 48], [57 + q * 30, 48], [z, v]], o, 7); k.circ(z, v, 5, c); });
      k.ojos(57, 40 - s, 9, 5.5, t, e); k.elip(57, 50 - s, 6 + e.at * 2, 2 + e.at * 4 + (e.risa ? 2 : 0), '#123524'); [[-1, -1, 1, 1], [1, -1, -1, 1]].forEach(([a, b, z, v]) => k.linea([[57 + a * 4, 25 - s + b * 4], [57 + z * 4, 25 - s + v * 4]], '#fff3b0', 3));
      k.elip(57, 55, 32, 5, '#23202e'); k.poli([[25, 55], [89, 55], [84, 70], [72, 75], [42, 75], [30, 70]], '#3a3548'); k.poli([[29, 58], [40, 58], [44, 72], [36, 69]], '#57506b'); k.caja(23, 52, 68, 5, '#57506b', 2);
      for (let i = 0; i < 5; i++) { const q = (t * 0.6 + i * 0.21) % 1; k.circ(34 + i * 11 + seno(t * 2 + i) * 2, 54 - q * 34, 2.4 * (1 - q), '#b6f5c6'); } } },

    'precalculo-u03': { n: 'Guardián del Igual', r: 'la balanza que no perdona un lado', fondo: 'boveda', heroe: 'moni', tiro: 'moneda', cae: 'pesa', d(k, t, e) {
      const i = seno(t * 1.6) * 0.16 + e.at * 0.3 - e.go * 0.35, X = a => 57 + Math.cos(i) * a, Y = a => 20 + seno(i) * a;
      k.caja(33, 67, 48, 8, '#7a5a1c', 2); k.caja(37, 62, 40, 6, '#c8902a', 2); k.poli([[50, 62], [64, 62], [61, 26], [53, 26]], '#c8902a'); k.poli([[52, 62], [57, 62], [57, 26], [54, 26]], '#f2c14e');
      k.linea([[X(-42), Y(-42)], [X(42), Y(42)]], '#7a5a1c', 6); k.linea([[X(-42), Y(-42)], [X(42), Y(42)]], '#ffe08a', 2.5);
      [-1, 1].forEach(s => { const a = X(s * 42), b = Y(s * 42), g = seno(t * 2.2 + s) * 1.5; k.linea([[a, b], [a - 11 + g, b + 25], [a + 11 + g, b + 25], [a, b]], '#8b8f9c', 1.3); k.elip(a + g, b + 26, 13, 4.5, '#7a5a1c'); k.elip(a + g, b + 25, 11, 3, '#ffe08a'); if (s < 0) k.caja(a + g - 5, b + 15, 10, 10, '#58c4dc', 2); else { k.circ(a + g - 3, b + 21, 4, '#ff9db6'); k.circ(a + g + 4, b + 21, 4, '#ff9db6'); } });
      k.circ(57, 27, 20, '#7a5a1c'); k.circ(57, 27, 18, e.hp < 0.35 ? '#e88a5a' : '#f2c14e'); k.elip(50, 16, 6, 3, '#fff0b8', -0.5); k.ojos(57, 23, 8, 5.5, t, e); k.caja(49, 33 - e.at * 2, 16, 2.6, '#4a3410', 1); k.caja(49, 38 + e.at * 2, 16, 2.6, '#4a3410', 1);
      k.poli([[46, 13], [43, 4], [51, 8], [57, 2], [63, 8], [71, 4], [68, 13]], '#e5534b'); if (e.hp < 0.6) k.linea([[70, 14], [65, 20], [69, 26]], '#7a5a1c', 1.5); } },

    'precalculo-u04': { n: 'Don Frontera', r: 'el tronco que pone cercas donde no van', fondo: 'claro', heroe: 'nuez', tiro: 'bellota', cae: 'letrero', d(k, t, e) {
      const v = seno(t * 1.5) * 2, c = e.hp < 0.35 ? '#8a4b3a' : '#8a6239', o = '#5f4023', m = 3 + e.at * 6 + (e.risa ? 2 : 0);
      k.poli([[36, 75], [30, 75], [40, 60], [40, 22 + v], [74, 22 + v], [74, 60], [86, 75], [66, 75], [57, 69], [48, 75]], o); k.poli([[43, 68], [43, 24 + v], [70, 24 + v], [70, 66], [57, 64]], c); [[48, 58, 63], [54, 60, 66], [64, 26, 32], [47, 27, 33]].forEach(([a, b, d1]) => k.linea([[a, b], [a, d1]], o, 1.5));
      [-1, 1].forEach(s => { const z = 57 + s * (40 - e.at * 4), y = 34 + seno(t * 2 + s) * 4 - e.at * 14; k.linea([[57 + s * 16, 44], [57 + s * 28, 48], [z, y]], o, 6); k.linea([[z, y], [z + s * 7, y - 6]], o, 3); k.linea([[z, y], [z - s * 1, y - 9]], o, 3); k.circ(z + s * 8, y - 8, 4, '#7fb069'); });
      [[42, 17, 12], [57, 11, 14], [72, 17, 12], [50, 21, 9], [66, 21, 9]].forEach(([a, b, r], i) => k.circ(a + seno(t * 1.3 + i) * 1, b + v, r, i % 2 ? '#8fbf6c' : '#6b9e54')); k.circ(46, 12 + v, 2.4, '#d9584a'); k.circ(68, 9 + v, 2.4, '#d9584a');
      k.ojos(57, 37 + v, 8, 5, t, e, { ce: '#3b2614' }); k.elip(57, 45 + v, 3, 2.4, '#6e4a29'); k.caja(47, 51, 20, m, '#3b2614', 2); k.caja(50, 51, 4, 2.6, '#f6ead0'); k.caja(60, 51, 4, 2.6, '#f6ead0');
      if (e.hp < 0.6) k.linea([[45, 40], [49, 46], [46, 52]], '#3b2614', 1.6); } },

    'precalculo-u05': { n: 'Excavadora Torcida', r: 'la máquina que dobla las rectas', fondo: 'obra', heroe: 'vale', tiro: 'casco', cae: 'ladrillo', d(k, t, e) {
      const a = seno(t * 1.8) * 0.12 - e.at * 0.5 + e.go * 0.3, c = e.hp < 0.35 ? '#d9682f' : '#f2b632', o = '#8f6512', b = Math.abs(seno(t * 9)) * 1, ang = 3.9 + a, x1 = 62 + Math.cos(ang) * 38, y1 = 38 + seno(ang) * 34, x2 = x1 - 14 - e.at * 8, y2 = y1 + 28 + e.at * 6;
      k.linea([[62, 38], [x1, y1], [x2, y2]], o, 8); k.linea([[62, 38], [x1, y1], [x2, y2]], c, 5); k.circ(x1, y1, 4, '#3d4252'); k.poli([[x2 - 9, y2 - 4], [x2 + 9, y2 - 2], [x2 + 7, y2 + 11], [x2 - 11, y2 + 9]], '#6a7080'); dientes(k, x2 - 11, y2 + 9, 18, 4, 5, '#cfd6e4');
      k.caja(42, 60, 62, 15, '#3d4252', 7); for (let i = 0; i < 5; i++) { k.circ(50 + i * 11.5, 67.5, 4.6, '#6a7080'); k.circ(50 + i * 11.5 + Math.cos(t * 3) * 1.6, 67.5 + seno(t * 3) * 1.6, 1.4, '#1d2029'); }
      k.caja(48, 38 - b, 54, 23, o, 4); k.caja(50, 40 - b, 50, 18, c, 3); k.caja(56, 12 - b, 36, 30, o, 4); k.caja(58, 14 - b, 32, 25, '#9fd3ea', 3); k.caja(54, 8 - b, 40, 6, c, 2); k.ojos(72, 25 - b, 8, 5.5, t, e, { ce: '#1d2029' });
      k.caja(60, 46 - b, 24, 4 + e.at * 4, '#1d2029', 1); dientes(k, 60, 46 - b, 24, 6, 3); for (let i = 0; i < 4; i++) k.poli([[88 + i * 3.4, 58 - b], [90 + i * 3.4, 58 - b], [93 + i * 3.4, 52 - b], [91 + i * 3.4, 52 - b]], '#1d2029');
      k.caja(96, 22, 5, 17, '#3d4252'); for (let i = 0; i < 3; i++) { const q = (t * 0.7 + i * 0.33) % 1; k.circ(99 + q * 5, 20 - q * 18, 2 + q * 3, `rgba(120,125,140,${0.9 - q * 0.7})`); } k.circ(74, 6 - b, 3, Math.floor(t * 4) % 2 ? '#ff5a4a' : '#ffb03a'); } },

    'precalculo-u06': { n: 'Sin Dominio', r: 'el robot que acepta cualquier entrada', fondo: 'fabrica', heroe: 'tina', tiro: 'tuerca', cae: 'rayo', d(k, t, e) {
      const b = seno(t * 3) * 1.5, c = e.hp < 0.35 ? '#c05a6a' : '#5f8fb8', o = '#29384a', h = e.at * 4;
      [-1, 1].forEach(s => { const y = 40 + seno(t * 2.4 + s) * 3 - e.at * 12, z = 57 + s * 42; k.linea([[57 + s * 22, 36], [57 + s * 34, 46], [z, y]], o, 7); k.linea([[57 + s * 22, 36], [57 + s * 34, 46], [z, y]], '#9db4c8', 3); k.arco(z, y - 5, 6, s > 0 ? -0.9 : 2.2, s > 0 ? 3.6 : 6.9, '#f2b632', 4); });
      k.caja(40, 62, 11, 13, o, 2); k.caja(63, 62, 11, 13, o, 2); k.caja(36, 71, 17, 4, '#9db4c8', 1); k.caja(61, 71, 17, 4, '#9db4c8', 1); k.caja(33, 28 + b, 48, 37, o, 5); k.caja(35, 30 + b, 44, 33, c, 4);
      k.poli([[43, 28 + b], [71, 28 + b], [78, 18 + b - h], [36, 18 + b - h]], '#9db4c8'); k.poli([[45, 27 + b], [69, 27 + b], [74, 20 + b - h], [40, 20 + b - h]], '#1d2836'); const q = (t * 0.8) % 1; k.circ(57 + seno(t * 5) * 4, 2 + q * 20, 3.2, q < 0.5 ? '#ffd36e' : '#8fe3bd');
      k.ojos(57, 40 + b, 10, 6, t, e, { ce: o }); k.caja(44, 51 + b, 26, 6 + h, '#1d2836', 2); for (let i = 0; i < 5; i++) k.caja(46 + i * 5, 52 + b, 3.4, 4 + h * 0.6, Math.floor(t * 6 + i) % 3 ? '#8fe3bd' : '#ff8f7a', 1); k.circ(38, 33 + b, 1.5, '#1d2836'); k.circ(76, 33 + b, 1.5, '#1d2836'); if (e.hp < 0.6) k.linea([[74, 34 + b], [68, 40 + b], [73, 46 + b]], '#1d2836', 1.6); } },

    'precalculo-u07': { n: 'Bacteria Doblona', r: 'la que se duplica mientras lo piensas', fondo: 'laboratorio', heroe: 'cientifica', tiro: 'gotaza', cae: 'espora', d(k, t, e) {
      const c = e.hp < 0.35 ? '#c65a86' : '#7cc06a', o = e.hp < 0.35 ? '#7d2f50' : '#427a3a', cu = (x, y, r, f) => { for (let i = 0; i < 10; i++) { const a = i * 0.628 + seno(t * 2 + f) * 0.2; k.linea([[x + Math.cos(a) * r, y + seno(a) * r], [x + Math.cos(a) * (r + 5 + seno(t * 6 + i) * 1.5), y + seno(a) * (r + 5)]], o, 2.4); } k.circ(x, y, r, o); k.circ(x, y, r - 2, c); k.elip(x - r * 0.35, y - r * 0.45, r * 0.28, r * 0.16, '#e6ffd8', -0.5); };
      const q = (seno(t * 1.6) + 1) / 2; cu(90 + q * 4, 24 - q * 4, 9, 1); k.circ(88 + q * 4, 24 - q * 4, 1.6, '#1d2a18'); k.circ(93 + q * 4, 24 - q * 4, 1.6, '#1d2a18'); cu(20 - q * 3, 58 + q * 2, 9, 2); k.circ(18 - q * 3, 57 + q * 2, 1.6, '#1d2a18'); k.circ(23 - q * 3, 57 + q * 2, 1.6, '#1d2a18'); cu(96 - q * 2, 62, 7, 3); k.circ(94 - q * 2, 61, 1.3, '#1d2a18'); k.circ(98 - q * 2, 61, 1.3, '#1d2a18');
      cu(57, 42 + seno(t * 2.4) * 1.5, 26 + e.at * 3, 0); k.circ(70, 58, 4, o); k.circ(44, 60, 3, o); k.circ(75, 34, 2.6, o); k.ojos(56, 36, 10, 6.5, t, e, { ce: '#1d2a18' }); k.elip(56, 50, 9 + e.at * 2, 3 + e.at * 5 + (e.risa ? 2 : 0), '#1d2a18'); dientes(k, 49, 48 - e.at * 3, 14, 4, 3.4); } },

    'precalculo-u09': { n: 'Marea Mayor', r: 'la ola que sube y baja sin parar', fondo: 'canal', heroe: 'nutri', tiro: 'pez', cae: 'burbuja', d(k, t, e) {
      const c = e.hp < 0.35 ? '#7a6fc4' : '#3f8fd0', o = e.hp < 0.35 ? '#443a86' : '#1f5688', p = [], z = [], A = e.at * 8; for (let i = 0; i <= 24; i++) { const x = 8 + i * 4, y = 60 + seno(t * 3 + i * 0.6) * 3 - (i < 21 ? Math.max(0, seno((i - 3) / 17 * Math.PI)) * 30 : 0); p.push([x, y]); z.push([x, y + 6]); }
      k.poli([[8, 76], ...p, [104, 76]], o); k.poli([[8, 76], ...z, [104, 76]], c); k.poli([[50, 34], [38 - A, 16 - A / 2], [22 - A, 18], [12 - A, 32 + A / 2], [22 - A, 29], [26 - A, 36], [34 - A, 31], [40, 44], [62, 54], [82, 40], [74, 22], [58, 13]], o); k.poli([[52, 36], [42 - A, 20 - A / 2], [28 - A, 21], [34 - A, 26], [44, 42], [60, 50], [78, 38], [70, 24], [57, 16]], c);
      [[12, 32], [22, 30], [16, 27], [28, 34], [36, 17], [24, 18]].forEach(([a, b], i) => k.circ(a - A + seno(t * 4 + i) * 1.2, b + (i < 1 ? A / 2 : 0), 3.6, '#eaf7ff')); k.ojos(61, 33, 8, 5.5, t, e, { ce: '#123' }); k.elip(59, 45, 7 + e.at * 2, 2.4 + e.at * 4 + (e.risa ? 2 : 0), '#0f2f4e');
      for (let i = 0; i < 4; i++) k.linea([[20 + i * 22, 70 + seno(t * 3 + i) * 1.5], [28 + i * 22, 68 + seno(t * 3 + i) * 1.5]], '#a9dcf7', 1.6); for (let i = 0; i < 4; i++) { const q = (t * 0.5 + i * 0.27) % 1; k.arco(84 + i * 5, 58 - q * 44, 2.4, 0, 6.3, '#cfeeff', 1.2); } } },

    'precalculo-u10': { n: 'Máscara de Mil Caras', r: 'el espíritu que se disfraza de otra fórmula', fondo: 'azotea', heroe: 'akari', tiro: 'petalo', cae: 'fuego', d(k, t, e) {
      const y = seno(t * 2) * 3, c = e.hp < 0.35 ? '#5a2a52' : '#3b2f63', cl = '#d94f5c'; k.poli([[57, 10 + y], [30, 34 + y], [22 + seno(t * 3) * 3, 74], [34, 66], [42 + seno(t * 4) * 2, 76], [54, 67], [66 + seno(t * 3.4) * 2, 76], [76, 66], [92 + seno(t * 3) * 3, 74], [84, 34 + y]], '#1f1838'); k.poli([[57, 14 + y], [34, 36 + y], [30, 64], [44, 62], [57, 64], [70, 62], [84, 64], [80, 36 + y]], c);
      [-1, 1].forEach(s => { const z = 57 + s * (40 + seno(t * 1.7 + s) * 2), b = 36 + seno(t * 2.2 + s) * 5 - e.at * 12; k.elip(z, b, 9, 11, '#1f1838'); k.elip(z, b, 7.4, 9.4, s < 0 ? '#ffe7b8' : '#bfe6d6'); k.linea([[z - 4, b - 3], [z - 1, b - 2]], '#1f1838', 1.6); k.linea([[z + 1, b - 2], [z + 4, b - 3]], '#1f1838', 1.6); if (s < 0) k.arco(z, b + 1, 4, 0.4, 2.7, '#1f1838', 1.5); else k.arco(z, b + 8, 4, 3.6, 5.8, '#1f1838', 1.5); });
      [-1, 1].forEach(s => k.poli([[57 + s * 8, 14 + y], [57 + s * 20, 1 + y], [57 + s * 17, 18 + y]], cl)); k.elip(57, 32 + y, 21, 23, '#1f1838'); k.elip(57, 32 + y, 19, 21, '#fff3ec'); k.elip(57, 15 + y, 6, 3, cl); k.ojos(57, 29 + y, 9, 5.5, t, e, { bl: '#ffe08a', pu: '#7a1626', ce: '#1f1838' }); k.linea([[40, 38 + y], [47, 40 + y]], cl, 2); k.linea([[74, 38 + y], [67, 40 + y]], cl, 2);
      k.elip(57, 44 + y, 9, 3 + e.at * 4 + (e.risa ? 2 : 0), '#7a1626'); dientes(k, 50, 42 + y - e.at * 3, 14, 4, 3.6); if (e.hp < 0.6) k.linea([[66, 13 + y], [62, 21 + y], [68, 27 + y]], '#1f1838', 1.5); } },

    'precalculo-u11': { n: 'Té del Infinito', r: 'el vaso que nunca se termina de llenar', fondo: 'cafe', heroe: 'dalgi', tiro: 'corazonp', cae: 'perla', d(k, t, e) {
      const v = seno(t * 2.2) * 1.2, c = e.hp < 0.35 ? '#d98aa8' : '#e0b48a', o = '#4a2c2a', m = 3 + e.at * 6 + (e.risa ? 2 : 0); k.linea([[66, 18 + v], [76, -4 + v]], '#e5607f', 7); k.linea([[67, 16 + v], [72, 4 + v]], '#ffc2d0', 2);
      k.poli([[30, 20 + v], [84, 20 + v], [77, 75], [37, 75]], o); k.poli([[33, 22 + v], [81, 22 + v], [75, 73], [39, 73]], '#fff4e8'); const n = 29 + seno(t * 3) * 1.5; k.poli([[34, n + v], [46, n - 2 + v], [57, n + 1 + v], [68, n - 2 + v], [80, n + v], [75, 73], [39, 73]], c); k.caja(27, 14 + v, 60, 8, o, 4); k.caja(29, 15 + v, 56, 5, '#ffc2d0', 2);
      for (let i = 0; i < 9; i++) k.circ(43 + (i % 5) * 7 + (i > 4 ? 3 : 0), 70 - (i > 4 ? 6 : 0) + seno(t * 3 + i) * 1, 3.3, '#3b2220'); k.ojos(57, 40 + v, 10, 6, t, e, { ce: o }); k.elip(44, 48 + v, 3.4, 2, '#ff9db6'); k.elip(70, 48 + v, 3.4, 2, '#ff9db6'); k.elip(57, 51 + v, 6 + e.at * 2, m, '#5c1f2a');
      [-1, 1].forEach(s => { const z = 57 + s * (38 + e.at * 4), y = 46 + seno(t * 2.6 + s) * 4 - e.at * 14; k.linea([[57 + s * 24, 48], [57 + s * 32, 52], [z, y]], o, 5); k.circ(z, y, 4.6, o); k.circ(z, y, 3, c); }); const h = 6 + seno(t * 2) * 2; k.arco(18, h + 8, 4, 0, 6.3, '#ffd36e', 2); k.arco(26, h + 8, 4, 0, 6.3, '#ffd36e', 2); } },

    'precalculo-u08': { n: 'Dragón de los Ángulos', r: 'el que da vueltas alrededor de la luna', fondo: 'galaxia', heroe: 'byeol', tiro: 'estrella', cae: 'angulo', d(k, t, e) {
      const N = 26, c1 = e.hp < 0.35 ? '#b0436b' : '#4f63c9', c2 = e.hp < 0.35 ? '#ff9db6' : '#8fa6ff', q = []; k.circ(72, 26, 19, '#fff0b8'); k.circ(66, 21, 3, '#ecd58c'); k.circ(79, 32, 4, '#ecd58c');
      for (let i = 0; i <= N; i++) { const u = i / N, a = u * 7.2 + 0.4; q.push([30 + u * 52 + seno(a + t * 1.7) * 9 * u + (1 - u) * -e.at * 6, 34 + u * 24 + Math.cos(a + t * 1.7) * 15 * u * (1 - u * 0.4)]); }
      for (let i = N; i >= 0; i--) { const u = i / N, r = 9.5 * (1 - u * 0.82); if (i % 3 === 1 && i > 2) k.poli([[q[i][0] - 3, q[i][1] - r + 1], [q[i][0] + 1, q[i][1] - r - 6 * (1 - u)], [q[i][0] + 4, q[i][1] - r + 1]], '#ffd36e'); k.circ(q[i][0], q[i][1], r, c1); k.circ(q[i][0] - 1, q[i][1] + r * 0.25, r * 0.55, c2); }
      const [a, b] = q[0], y = b - 6 + seno(t * 2) * 2, m = 3 + e.at * 8 + (e.risa ? 3 : 0); k.linea([[a + 6, y - 9], [a + 13, y - 20], [a + 20, y - 21]], '#ffd36e', 3.5); k.linea([[a - 1, y - 9], [a + 3, y - 22], [a + 9, y - 26]], '#ffd36e', 3.5);
      k.poli([[a - 24, y + m], [a - 4, y + 3 + m], [a + 8, y + 8], [a - 4, y + 9 + m], [a - 20, y + 7 + m]], c1); k.poli([[a - 22, y + 1], [a, y + 1], [a, y + 4 + m], [a - 18, y + 1 + m]], '#5c1836'); k.elip(a, y - 2, 13, 10, c1); k.poli([[a - 27, y - 1], [a - 22, y - 7], [a - 6, y - 9], [a - 2, y + 3], [a - 24, y + 3]], c1); k.elip(a - 2, y - 5, 8, 4, c2); dientes(k, a - 23, y + 3, 16, 4, 4); k.circ(a - 22, y - 3, 1.4, '#1b1636');
      if (e.go > 0.35) k.linea([[a - 6, y - 8], [a - 1, y - 5], [a - 6, y - 2]], '#1b1636', 2); else { k.elip(a - 3, y - 5, 5, t % 3.4 < 0.13 ? 0.6 : 4.5, '#fff'); k.circ(a - 4.5, y - 4.5, 2.2, '#1b1636'); k.linea([[a - 9, y - 9], [a + 3, y - 12]], '#1b1636', 2); }
      k.linea([[a - 20, y + 2], [a - 27, y + 8 + seno(t * 3) * 3], [a - 25, y + 17 + seno(t * 3) * 4]], '#ffb3c8', 1.5); } },
    'geometria-u01': { n: 'Don Veleta', r: 'el gallo que apunta para donde no es', fondo: 'cuadra', heroe: 'nina', tiro: 'flecha', cae: 'pluma', d(k, t, e) {
      const g = seno(t * 1.7) * 0.9 + e.go * 3 + e.at * 0.6, w = Math.cos(g); k.caja(54, 40, 6, 34, '#3d4252'); k.caja(55, 40, 2, 34, '#8b93a8'); k.poli([[38, 74], [76, 74], [66, 66], [48, 66]], '#6b4a3a'); k.poli([[38, 74], [48, 66], [52, 66], [46, 74]], '#8a6350');
      k.linea([[57 - 44 * w, 46], [57 + 44 * w, 46]], '#7a5a1c', 5); k.linea([[57 - 44 * w, 46], [57 + 44 * w, 46]], '#ffc53d', 2.5); const s = w < 0 ? -1 : 1; k.poli([[57 + 50 * w, 46], [57 + 38 * w, 38], [57 + 38 * w, 54]], '#ffc53d'); k.poli([[57 - 50 * w, 38], [57 - 36 * w, 46], [57 - 50 * w, 54]], '#ff6f5e');
      [[0, '#2fa99c'], [1, '#4fd6ca'], [2, '#a77bd8'], [3, '#ff6f5e']].forEach(([i, c]) => k.linea([[74, 32], [86 + i * 3, 24 - i * 5 + seno(t * 3 + i) * 1.5], [94 - i * 4, 8 + i * 2]], c, 5)); k.elip(60, 30, 20, 14, '#c14a3c'); k.elip(58, 27, 15, 8, '#ff7a6b'); k.elip(68, 32, 9, 6, '#8e3229', 0.3); k.circ(42, 20, 12, '#c14a3c'); k.circ(41, 19, 10, '#ff7a6b');
      k.poli([[33, 10], [34, 1], [39, 6], [43, 0], [46, 6], [52, 3], [50, 12]], e.hp < 0.4 ? '#ff9a9a' : '#e5352f'); k.poli([[31, 21], [20 - e.at * 4, 23 - e.at * 2], [31, 25]], '#ffc53d'); k.poli([[31, 25], [23, 26 + e.at * 6], [33, 29]], '#e09a1f'); k.elip(35, 31, 3, 5, '#e5352f'); k.ojos(41, 17, 5.5, 4.6, t, e); } },
    'geometria-u02': { n: 'Sombra Larga', r: 'la que se proyecta donde no la llaman', fondo: 'bonsai', heroe: 'nabi', tiro: 'hoja', cae: 'sombra', d(k, t, e) {
      const z = i => seno(t * 1.8 + i) * 3, h = e.at * 5; k.elip(57, 72, 44, 5, '#1b2430'); k.poli([[24, 74], [30 + z(0), 44], [34, 22 - h], [46, 8 - h], [57 + z(1) * 0.4, 3 - h], [68, 8 - h], [80, 22 - h], [86 + z(2), 46], [94, 74], [82, 66], [74, 74], [65, 66], [57, 74], [48, 66], [40, 74], [33, 66]], '#26344a');
      k.poli([[36, 62], [38, 26 - h], [57, 9 - h], [76, 26 - h], [78, 62], [57, 58]], '#354a68'); [-1, 1].forEach(s => { const a = 57 + s * (34 + z(s) * 0.4), b = 40 - e.at * 14; k.linea([[57 + s * 20, 40], [a, b + 8], [a + s * 8, b - 6]], '#26344a', 8); [-5, 0, 5].forEach(d => k.linea([[a + s * 8, b - 6], [a + s * 10 + d, b - 15]], '#26344a', 3)); });
      k.ojos(57, 28 - h, 10, 7, t, e, { bl: '#ffe3a0', pu: '#8a4a10', ce: '#121a26' }); k.poli([[46, 42 - h], [68, 42 - h], [62, 48 + e.at * 6 - h], [52, 48 + e.at * 6 - h]], '#121a26'); dientes(k, 48, 42 - h, 18, 5, 4, '#ffe3a0'); k.linea([[40, 57], [57, 52], [74, 57]], '#e0bb7c', 2); k.circ(57, 54, 4, e.hp < 0.4 ? '#dd6a70' : '#e0bb7c'); } },
    'geometria-u03': { n: 'Bicho Paralelo', r: 'el error que nunca se cruza contigo', fondo: 'servidores', heroe: 'ana', tiro: 'bit', cae: 'alerta', d(k, t, e) {
      const y = 38 + seno(t * 3) * 1.5; [-1, 1].forEach(s => [0, 1, 2].forEach(i => { const q = seno(t * 7 + i * 2 + s) * 3; k.linea([[57 + s * 22, y + i * 8 - 4], [57 + s * 38, y - 8 + i * 13 + q], [57 + s * 47, 74 - (2 - i) * 9 + q * 0.5]], '#1c3a4a', 5); k.linea([[57 + s * 22, y + i * 8 - 4], [57 + s * 38, y - 8 + i * 13 + q], [57 + s * 47, 74 - (2 - i) * 9 + q * 0.5]], '#5ec8c8', 2); }));
      [-1, 1].forEach(s => { k.linea([[57 + s * 7, 14], [57 + s * 14, 4 - e.at * 2]], '#1c3a4a', 3); k.circ(57 + s * 15, 4 - e.at * 2, 3.4, Math.floor(t * 4) % 2 ? '#f2836b' : '#f2c46b'); }); k.elip(57, y + 8, 28, 24, '#7a2f26'); k.elip(57, y + 6, 25, 21, '#f2836b'); k.linea([[57, y - 12], [57, y + 28]], '#7a2f26', 2.5); [[-13, 0], [13, 0], [-10, 14], [10, 14]].forEach(([a, b]) => k.caja(54 + a, y + b, 6, 6, '#5b2019', 1));
      k.elip(57, 21, 19, 13, '#16303e'); k.elip(57, 19, 16, 10, '#2a5468'); k.ojos(57, 19, 8, 6, t, e, { bl: e.hp < 0.4 ? '#ffc9b8' : '#d8fff8' }); k.poli([[46, 31], [52, 31], [48, 39 + e.at * 4]], '#e3e9ef'); k.poli([[62, 31], [68, 31], [66, 39 + e.at * 4]], '#e3e9ef'); } },
    'geometria-u04': { n: 'Espejo Bromista', r: 'el que todo lo voltea, lo estira y lo tuerce', fondo: 'jardin', heroe: 'mochi', tiro: 'corazonp', cae: 'rombo', d(k, t, e) {
      const s = seno(t * 1.6) * 5 + e.go * 8 - e.at * 7, X = (a, b) => a + s * (40 - b) / 40; k.poli([[38, 74], [30, 74], [44, 60], [50, 60]], '#9b6fd0'); k.poli([[76, 74], [84, 74], [70, 60], [64, 60]], '#9b6fd0'); const m = (r, c) => { const p = []; for (let i = 0; i < 26; i++) { const a = i * 0.2417, x = 57 + seno(a) * r, y = 35 - Math.cos(a) * r * 1.05; p.push([X(x, y), y]); } k.poli(p, c); };
      m(33, '#6d4aa8'); m(31, '#c9a8ff'); m(26, '#7b5bb8'); m(24.5, e.hp < 0.4 ? '#ffd0dc' : '#d6f3ff'); k.poli([[X(44, 20), 20], [X(50, 14), 14], [X(40, 50), 50], [X(36, 44), 44]], '#f3fcff'); [0, 1, 2, 3, 4, 5].forEach(i => { const a = i * 1.047 + t * 0.4; k.circ(X(57 + seno(a) * 29, 35 - Math.cos(a) * 30), 35 - Math.cos(a) * 30, 2.6, i % 2 ? '#ffd36e' : '#ff8fb3'); });
      k.ojos(X(57, 28), 28, 9, 6.5, t, e); k.elip(X(43, 38), 38, 4, 2.6, '#ffb3c8'); k.elip(X(71, 38), 38, 4, 2.6, '#ffb3c8'); k.poli([[X(46, 41), 41], [X(68, 41), 41], [X(62, 50), 49 + e.at * 5], [X(52, 50), 49 + e.at * 5]], '#5a3a8e'); k.poli([[X(52, 47), 46], [X(62, 47), 46], [X(57, 53), 51 + e.at * 5]], '#ff8fb3'); if (e.hp < 0.6) k.linea([[X(70, 18), 18], [X(64, 24), 24], [X(69, 30), 30]], '#7b5bb8', 1.5); } },
    'geometria-u05': { n: 'Caldera Singular', r: 'la que explota cuando el determinante es cero', fondo: 'banco', heroe: 'tera', tiro: 'gotaza', cae: 'fuego', d(k, t, e) {
      const v = seno(t * 9) * (0.5 + (1 - e.hp) * 1.4), f = i => 5 + Math.abs(seno(t * 6 + i)) * 4; [28, 78].forEach(x => { k.caja(x, 6, 9, 22, '#5a6475', 2); k.caja(x - 2, 4, 13, 5, '#8b95a8', 1); for (let i = 0; i < 2; i++) k.circ(x + 4 + seno(t * 2 + i) * 3, 1 - i * 2, 4 - i, 'rgba(230,236,245,.9)'); }); k.caja(34, 66, 9, 9, '#3a4352'); k.caja(72, 66, 9, 9, '#3a4352');
      k.elip(57 + v, 42, 33, 28, '#5a2a1c'); k.elip(57 + v, 40, 31, 26, '#c8562e'); k.elip(48 + v, 26, 12, 6, '#ff9a5e', -0.4); k.caja(26 + v, 38, 62, 4, '#7a3a24'); [30, 40, 50, 60, 70, 82].forEach(x => k.circ(x + v, 40, 1.5, '#ffd9a0')); k.ojos(57 + v, 26, 10, 7, t, e); k.caja(43 + v, 47, 28, 15, '#2a1612', 4); [0, 1, 2, 3].forEach(i => k.poli([[45 + i * 6.5 + v, 61], [48 + i * 6.5 + v, 61 - f(i) - e.at * 4], [51 + i * 6.5 + v, 61]], i % 2 ? '#ffd36e' : '#ff8a33')); [50, 57, 64].forEach(x => k.caja(x + v - 0.7, 47, 1.6, 15, '#5a2a1c'));
      k.circ(94, 34, 10, '#3a4352'); k.circ(94, 34, 8, '#f1ede6'); const a = -2.2 + (1 - e.hp) * 4.2; k.linea([[94, 34], [94 + seno(a) * 6, 34 - Math.cos(a) * 6]], '#e5352f', 2); k.linea([[86, 38], [82, 44]], '#3a4352', 4); } },
    'geometria-u06': { n: 'Matriz Rebelde', r: 'la que gira todo, menos dos direcciones', fondo: 'pizarra', heroe: 'zara', tiro: 'tiza', cae: 'numero', d(k, t, e) {
      const a = seno(t * 1.4) * 3, b = e.at * 8, br = (x, s) => { k.linea([[x + s * 8, 5], [x, 5], [x, 69], [x + s * 8, 69]], '#23303c', 9); k.linea([[x + s * 8, 5], [x, 5], [x, 69], [x + s * 8, 69]], e.hp < 0.4 ? '#f08a8a' : '#f2d06b', 5); }; br(20 - b + a * 0.4, 1); br(94 + b * 0.4 - a * 0.4, -1); k.caja(33, 66, 12, 9, '#23303c', 2); k.caja(69, 66, 12, 9, '#23303c', 2); k.caja(28, 8, 58, 60, '#23303c', 5);
      [[30, 10, '#7cc4e8'], [58, 10, '#c3a6f0'], [30, 39, '#c3a6f0'], [58, 39, '#9fd8a6']].forEach(([x, y, c], i) => k.caja(x + seno(t * 2 + i) * 0.8, y, 26, 27, c, 3)); k.ojos(57, 25, 14, 8, t, e); k.caja(39, 46 - e.at * 2, 36, 14 + e.at * 5, '#23303c', 3); dientes(k, 41, 46 - e.at * 2, 32, 6, 5); [0, 1, 2, 3, 4].forEach(i => k.poli([[42 + i * 6, 60 + e.at * 3], [48 + i * 6, 60 + e.at * 3], [45 + i * 6, 55 + e.at * 3]], '#fff')); } },
    'geometria-u07': { n: 'Cometa Glotón', r: 'el que cambia de órbita para no dejarse pillar', fondo: 'galaxia', heroe: 'dal', tiro: 'estrella', cae: 'meteoro', d(k, t, e) {
      const y = 38 + seno(t * 2) * 3, f = i => seno(t * 5 + i) * 3; [[0, '#4a4fb0', 26], [1, '#7a6ae0', 19], [2, '#9fd3ff', 11]].forEach(([i, c, r]) => k.poli([[46, y - r], [76, y - r * 0.9 - 4 + f(i)], [108 - i * 9, y - 26 + f(i + 1)], [88 - i * 6, y - 5 + f(i + 2)], [109 - i * 10, y + 4 + f(i + 3)], [84 - i * 5, y + 11], [100 - i * 9, y + 27 + f(i)], [70, y + r], [46, y + r]], c));
      k.circ(42, y, 28, '#3a2f7a'); k.circ(42, y, 26, '#c9b6ff'); k.circ(38, y - 5, 19, '#e4daff'); [[56, 14, 4], [60, -6, 3], [48, 20, 3]].forEach(([a, b, r]) => k.circ(a, y + b, r, '#a48fe8')); k.ojos(36, y - 7, 10, 7.5, t, e); k.elip(34, y + 11, 12, 5 + e.at * 5, '#3a2f7a'); dientes(k, 24, y + 7, 20, 5, 4); if (e.hp < 0.5) k.linea([[58, y - 18], [52, y - 12], [58, y - 7]], '#3a2f7a', 1.6);
      k.x.save(); k.x.strokeStyle = '#ffe08a'; k.x.lineWidth = 2; k.x.beginPath(); k.x.ellipse(42, y, 38, 9, -0.35, 0.35, 2.9); k.x.stroke(); k.x.restore(); const o = t * 2.2; k.circ(42 + Math.cos(o) * 36, y + seno(o) * 14, 4, '#ffe08a'); } },
    'geometria-u08': { n: 'Pulpo de Tres Ejes', r: 'el brazo mecánico que aprieta donde no toca', fondo: 'tunel', heroe: 'ingeniero', tiro: 'tuerca', cae: 'rayo', d(k, t, e) {
      const br = (p, c, i) => { k.linea(p, '#27313d', 9); k.linea(p, c, 5); p.slice(0, 2).forEach(([a, b]) => { k.circ(a, b, 4, '#27313d'); k.circ(a, b, 2, '#e8edf4'); }); const [a, b] = p[2], q = 3 + Math.abs(seno(t * 3 + i)) * 3; k.linea([[a - q, b - 8], [a - q - 1, b - 2], [a, b], [a + q + 1, b - 2], [a + q, b - 8]], '#27313d', 3.4); }, z = i => seno(t * 1.9 + i) * 5;
      br([[40, 42], [20, 48 + z(0) - e.at * 10], [14 - e.at * 4, 28 + z(1) - e.at * 6]], '#d9536a', 0); br([[74, 42], [94, 48 + z(2)], [98, 26 + z(3)]], '#3f9e6e', 1); br([[57, 26], [66 + z(4) * 0.6, 16], [58 + z(4), 11]], '#3f82c4', 2);
      k.poli([[36, 74], [78, 74], [70, 62], [44, 62]], '#4a5668'); k.caja(38, 24, 38, 42, '#27313d', 8); k.caja(40, 26, 34, 38, '#f0a93c', 7); k.caja(40, 26, 34, 8, '#ffd07a', 6); k.caja(43, 34, 28, 14, '#27313d', 5); k.ojos(57, 41, 7, 5.4, t, e, { bl: e.hp < 0.4 ? '#ffb3b3' : '#c9f5ff' }); k.caja(47, 53, 20, 7 + e.at * 3, '#27313d', 2); [49, 54, 59].forEach(x => k.caja(x, 54, 4, 5, '#fff', 1)); } },
    'geometria-u09': { n: 'Muralla Oblicua', r: 'el plano que se atraviesa en todas las rectas', fondo: 'plano', heroe: 'beto', tiro: 'casco', cae: 'ladrillo', d(k, t, e) {
      const i = seno(t * 1.5) * 3 - e.at * 9 + e.go * 6, X = (a, b) => a + i * (74 - b) / 60; k.poli([[X(30, 8), 8], [X(84, 8), 8], [X(94, 18), 18], [94, 74], [84, 74], [24, 74]], '#5a2f22'); k.poli([[X(28, 14), 14], [X(80, 14), 14], [82, 72], [26, 72]], '#c96a4a'); for (let f = 0; f < 6; f++) { const y = 14 + f * 9.7; k.linea([[X(28, y), y], [X(80, y), y]], '#7e3f2c', 1.6); for (let c = 0; c < 4; c++) { const x = 34 + c * 14 + (f % 2) * 6; if (x < 79) k.linea([[X(x, y), y], [X(x, y + 9.7), y + 9.7]], '#7e3f2c', 1.6); } } k.poli([[X(80, 14), 14], [X(92, 20), 20], [92, 72], [82, 72]], '#8e4630');
      [0, 1, 2, 3].forEach(q => k.caja(X(28 + q * 14, 6), 4, 9, 11, '#b55b3e', 1)); k.ojos(X(53, 30), 30, 11, 7.5, t, e); k.poli([[X(38, 46), 46], [X(70, 46), 46], [X(66, 57), 56 + e.at * 5], [X(42, 57), 56 + e.at * 5]], '#3a1c14'); dientes(k, X(40, 47), 46, 28, 5, 5); [-1, 1].forEach(s => { const a = 55 + s * 38, b = 44 - e.at * 12 + seno(t * 3 + s) * 2; k.linea([[55 + s * 27, 44], [a, b]], '#5a2f22', 7); k.caja(a - 7, b - 7, 14, 13, '#c96a4a', 2); }); if (e.hp < 0.5) k.linea([[X(70, 16), 16], [X(64, 24), 24], [X(70, 32), 32]], '#3a1c14', 2); } },
    'geometria-u10': { n: 'Volcán Cuádrico', r: 'el cono que escupe superficies', fondo: 'volcan', heroe: 'trici', tiro: 'huevo', cae: 'fuego', d(k, t, e) {
      const b = Math.abs(seno(t * 2.4)) * 2, l = e.hp < 0.4 ? '#ffd36e' : '#ff7a2e'; for (let i = 0; i < 5; i++) { const q = (t * 0.7 + i / 5) % 1; k.circ(57 + seno(i * 2.4) * 26 * q, 14 - q * 14 - e.at * 4, 5 * (1 - q) + 1, i % 2 ? '#ffd36e' : '#ff7a2e'); } k.poli([[8, 74], [38, 14 - b], [76, 14 - b], [106, 74]], '#3a2430'); k.poli([[13, 73], [40, 16 - b], [62, 16 - b], [56, 73]], '#7a4f5a'); k.poli([[56, 73], [62, 16 - b], [74, 16 - b], [101, 73]], '#5c3a46'); k.elip(57, 15 - b, 19, 5, '#3a2430'); k.elip(57, 15 - b, 16, 3.6, l);
      k.poli([[43, 16 - b], [50, 16 - b], [49, 27], [45, 32 + b], [42, 26]], l); k.poli([[66, 16 - b], [73, 16 - b], [80, 34 + b * 2], [76, 40 + b], [71, 28]], l); k.ojos(57, 37, 11, 8, t, e); k.poli([[38, 52], [76, 52], [68, 62 + e.at * 6], [46, 62 + e.at * 6]], '#2a1420'); k.poli([[44, 60 + e.at * 6], [70, 60 + e.at * 6], [62, 56], [52, 56]], l); dientes(k, 40, 52, 34, 6, 5); [[24, 64], [88, 60], [94, 68], [30, 56]].forEach(([a, c]) => k.circ(a, c, 2.4, '#3a2430')); } },
  };

  /* lo que se lanzan: cada uno se dibuja centrado en (0, 0) */
  const TIRO = {
    nota: (k, g) => { k.elip(-3, 5, 4.5, 3.5, '#1b1530', -0.4); k.elip(-3, 5, 3.2, 2.4, '#ffd36e', -0.4); k.linea([[0, 4], [0, -8], [6, -5]], '#ffd36e', 2.4); }, rayo: k => { k.poli([[-9, 1], [1, -8], [0, -2], [9, -3], [-1, 8], [0, 2]], '#ff5a7a'); k.poli([[-5, 1], [0, -4], [0, 0], [5, -1], [0, 4], [0, 1]], '#ffd0da'); },
    estrella: (k, g) => { const p = []; for (let i = 0; i < 10; i++) { const a = g + i * 0.628, r = i % 2 ? 3.6 : 8; p.push([seno(a) * r, Math.cos(a) * r]); } k.poli(p, '#ffe08a'); k.circ(0, 0, 2.4, '#fff'); }, gota: k => { k.circ(0, 1, 6, '#3c9a68'); k.circ(-1, 0, 4.4, '#8ff0ac'); k.circ(-2, -2, 1.5, '#fff'); },
    moneda: (k, g) => { const w = Math.abs(Math.cos(g * 2)) * 7 + 1; k.elip(0, 0, w + 1, 8, '#a86f12'); k.elip(0, 0, w, 7, '#ffd36e'); k.caja(-w * 0.2, -4, w * 0.4, 8, '#c8902a'); }, pesa: k => { k.caja(-7, -4, 14, 11, '#3d4252', 2); k.caja(-5, -2, 10, 3, '#8b8f9c', 1); k.arco(0, -5, 3.5, 3.1, 6.3, '#3d4252', 2.4); },
    bellota: (k, g) => { k.elip(0, 2, 5.5, 7, '#8a5a2b'); k.elip(-1.5, 1, 2, 4, '#c98d4e'); k.elip(0, -4, 6.5, 3.4, '#5f4023'); k.linea([[0, -7], [1, -10]], '#5f4023', 2); }, letrero: k => { k.caja(-1.5, -2, 3, 12, '#5f4023'); k.poli([[-9, -9], [6, -9], [10, -4], [6, 1], [-9, 1]], '#c98d4e'); k.linea([[4, -7], [-3, -4], [4, -1]], '#3b2614', 2); },
    casco: k => { k.elip(0, 1, 8, 7, '#f2b632'); k.caja(-11, 2, 22, 4, '#d99a1c', 2); k.caja(-2, -6, 4, 9, '#ffe08a', 1); }, ladrillo: (k, g) => { const p = (a, b) => [Math.cos(g) * a - seno(g) * b, seno(g) * a + Math.cos(g) * b]; k.poli([p(-9, -5), p(9, -5), p(9, 5), p(-9, 5)], '#b5523b'); k.poli([p(-7, -3), p(7, -3), p(7, -1), p(-7, -1)], '#e08a6a'); },
    tuerca: (k, g) => { const p = []; for (let i = 0; i < 6; i++) p.push([Math.cos(g + i * 1.047) * 8, seno(g + i * 1.047) * 8]); k.poli(p, '#9db4c8'); k.circ(0, 0, 3.6, '#29384a'); }, gotaza: k => { k.circ(0, 2, 6.5, '#2f86b8'); k.poli([[-5.4, -1], [0, -11], [5.4, -1]], '#2f86b8'); k.circ(-2, 1, 2, '#d8f1ff'); }, espora: (k, g) => { for (let i = 0; i < 7; i++) k.linea([[0, 0], [Math.cos(g + i * 0.9) * 9, seno(g + i * 0.9) * 9]], '#427a3a', 2); k.circ(0, 0, 5.4, '#7cc06a'); k.circ(-1.5, -1.5, 1.6, '#e6ffd8'); },
    pez: k => { k.elip(1, 0, 8, 4.6, '#ff9d5c'); k.poli([[-5, 0], [-12, -5], [-12, 5]], '#e0703a'); k.circ(5, -1, 1.3, '#1b1530'); }, burbuja: k => { k.circ(0, 0, 8, 'rgba(120,200,245,.55)'); k.arco(0, 0, 8, 0, 6.3, '#eaf7ff', 1.6); k.circ(-3, -3, 1.8, '#fff'); },
    petalo: (k, g) => { for (let i = 0; i < 5; i++) k.elip(Math.cos(g + i * 1.257) * 4.4, seno(g + i * 1.257) * 4.4, 4.4, 3, '#ffb3cd', g + i * 1.257); k.circ(0, 0, 2.2, '#ffe08a'); }, fuego: k => { k.poli([[-7, 4], [-5, -5], [-1, -2], [1, -11], [7, -1], [7, 5], [0, 9]], '#7a4fd0'); k.poli([[-3, 4], [-1, -1], [2, -5], [4, 3], [0, 7]], '#d6b0ff'); },
    corazonp: k => { k.circ(-3.4, -2, 4.4, '#ff6f91'); k.circ(3.4, -2, 4.4, '#ff6f91'); k.poli([[-7.4, 0], [7.4, 0], [0, 9]], '#ff6f91'); k.circ(-3.6, -3, 1.4, '#ffe1e8'); }, perla: k => { k.circ(0, 0, 6.5, '#3b2220'); k.circ(-2, -2, 2, '#a07a70'); },
    flecha: (k, g) => { const c = Math.cos(-0.15), q = seno(-0.15); k.linea([[-10 * c, -10 * q], [6 * c, 6 * q]], '#ffc53d', 3); k.poli([[12, -1.8], [4, -7], [5, 5]], '#ff6f5e'); }, pluma: (k, g) => { k.elip(0, 0, 10, 3.6, '#ff7a6b', g * 0.5); k.linea([[-9 * Math.cos(g * 0.5), -9 * seno(g * 0.5)], [9 * Math.cos(g * 0.5), 9 * seno(g * 0.5)]], '#8e3229', 1.4); },
    hoja: (k, g) => { k.elip(0, 0, 9, 4.6, '#6fbf8a', g * 0.4); k.linea([[-8 * Math.cos(g * 0.4), -8 * seno(g * 0.4)], [8 * Math.cos(g * 0.4), 8 * seno(g * 0.4)]], '#2f6b46', 1.4); }, sombra: k => { k.circ(0, 0, 8, '#26344a'); k.poli([[-8, 0], [-5, 12], [-1, 6], [3, 12], [8, 0]], '#26344a'); k.circ(-3, -1, 1.7, '#ffe3a0'); k.circ(3, -1, 1.7, '#ffe3a0'); },
    bit: k => { k.caja(-8, -8, 7, 16, '#5ec8c8', 2); k.caja(-6, -5, 3, 10, '#0f1620', 1); k.caja(2, -8, 4, 16, '#8fd4a8', 1); }, alerta: k => { k.poli([[0, -10], [10, 8], [-10, 8]], '#f2c46b'); k.caja(-1.3, -4, 2.6, 6, '#3a1c14'); k.caja(-1.3, 4, 2.6, 2.4, '#3a1c14'); },
    rombo: (k, g) => { const p = i => [Math.cos(g + i * 1.571) * (i % 2 ? 6 : 10), seno(g + i * 1.571) * (i % 2 ? 6 : 10)]; k.poli([0, 1, 2, 3].map(p), '#c9a8ff'); k.circ(0, 0, 2.6, '#fff'); }, tiza: (k, g) => { const c = Math.cos(g), q = seno(g); k.linea([[-8 * c, -8 * q], [8 * c, 8 * q]], '#fff8e0', 5); k.linea([[5 * c, 5 * q], [8 * c, 8 * q]], '#f29bb0', 5); },
    numero: k => { k.caja(-7, -8, 14, 16, '#23303c', 2); k.linea([[-3, -4], [3, -4], [3, 0], [-3, 0], [-3, 4], [3, 4]], '#f2d06b', 2); }, meteoro: (k, g) => { k.poli([[-2, -7], [14, -9], [7, 0], [14, 7], [-2, 7]], '#ff9a5e'); k.circ(-1, 0, 7.5, '#7a6a8e'); k.circ(-3, -2, 2, '#51456a'); k.circ(1, 3, 1.6, '#51456a'); },
    huevo: k => { k.elip(0, 0, 6.6, 8.6, '#f4ead0'); k.circ(-2, -2, 1.8, '#7fbf8a'); k.circ(2, 3, 2, '#7fbf8a'); k.circ(3, -3, 1.2, '#7fbf8a'); },
    angulo: (k, g) => { k.linea([[8, 6], [-8, 6], [4, -8]], '#ff9db6', 3); k.arco(-8, 6, 8, -0.85, 0, '#ffe08a', 2); }
  };

  /* la hoja del jefe: se dibuja al tamaño real de la pantalla (z puntos por unidad), con un contorno oscuro y parejo. Nada se estira: por eso se ve nítido en grande */
  const lamina = () => { const c = document.createElement('canvas'); return { c, x: c.getContext('2d') }; }, hoja = lamina(), silueta = lamina(), final = lamina(), hk = lapiz(hoja.x);
  function retrato(j, t, e, z) {
    const w = Math.round(LJ * z), h = Math.round(HJ * z); [hoja, silueta, final].forEach(l => { if (l.c.width !== w || l.c.height !== h) { l.c.width = w; l.c.height = h; } l.x.setTransform(1, 0, 0, 1, 0, 0); l.x.globalCompositeOperation = 'source-over'; l.x.clearRect(0, 0, w, h); });
    hoja.x.setTransform(z, 0, 0, z, 0, 0); hoja.x.save(); j.d(hk, t, e); hoja.x.restore(); if (e.go > 0.75) { hoja.x.globalCompositeOperation = 'source-atop'; hoja.x.fillStyle = '#fff'; hoja.x.fillRect(0, 0, LJ, HJ); }
    silueta.x.drawImage(hoja.c, 0, 0); silueta.x.globalCompositeOperation = 'source-in'; silueta.x.fillStyle = '#161020'; silueta.x.fillRect(0, 0, w, h);
    for (let i = 0; i < 12; i++) final.x.drawImage(silueta.c, Math.cos(i * 0.5236) * z * 0.9, seno(i * 0.5236) * z * 0.9); final.x.drawImage(hoja.c, 0, 0); return final.c;
  }
  /* suaviza un dibujo de pixeles: cada pasada lo duplica y redondea las esquinas en escalera (método EPX) sin emborronar los colores */
  function doble(o, w, h) {
    const r = new Uint32Array(w * h * 4), W2 = w * 2;
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const i = y * w + x, p = o[i], a = y ? o[i - w] : p, b = x < w - 1 ? o[i + 1] : p, c = x ? o[i - 1] : p, d = y < h - 1 ? o[i + w] : p, k = y * 2 * W2 + x * 2;
      r[k] = c === a && c !== d && a !== b ? a : p; r[k + 1] = a === b && a !== c && b !== d ? b : p; r[k + W2] = d === c && d !== b && c !== a ? c : p; r[k + W2 + 1] = b === d && b !== a && d !== c ? d : p; }
    return r;
  }
  function suave(im, sx, sy, w, h, veces, l) {
    const c = lamina(); c.c.width = w; c.c.height = h; c.x.drawImage(im, sx, sy, w, h, 0, 0, w, h); let o = new Uint32Array(c.x.getImageData(0, 0, w, h).data.buffer);
    for (let i = 0; i < veces; i++) { o = doble(o, w, h); w *= 2; h *= 2; } l = l || lamina(); if (l.c.width !== w || l.c.height !== h) { l.c.width = w; l.c.height = h; } l.x.putImageData(new ImageData(new Uint8ClampedArray(o.buffer), w, h), 0, 0); return l;
  }
  const HEROES = {}, heroe = n => { const im = PX.img(n); if (!im.width) return im; return (HEROES[n] = HEROES[n] || suave(im, 0, 0, im.width, im.height, 3)).c; };

  let FONDO = null, fx = null;   // el telón: la escena de PX, de 192 × 52
  function ARENA(cv, j) {
    if (!FONDO) { FONDO = document.createElement('canvas'); FONDO.width = PX.W; FONDO.height = PX.H; fx = FONDO.getContext('2d'); fx.imageSmoothingEnabled = false; }
    cv.width = W; cv.height = H; let Q = 1, turno = 0, telon = null; const x = cv.getContext('2d'), k = lapiz(x), PISO = 146, JX = 158, JY = PISO - HJ * 2 + 8, HX = 34, HY = PISO - 48;
    const e = { at: 0, go: 0, hp: 1, risa: false }, tiros = [], chispas = [], letras = [], confeti = []; let vivo = true, muere = 0, cae = 0, gano = false, salta = 0, tiembla = 0, ult = 0, reloj = 0, hp = 1, dolor = 0;
    const lanza = (de, a, n, tipo, al) => { for (let i = 0; i < n; i++) tiros.push({ de, a, tipo, u: -i * 0.28, al: i === n - 1 ? al : null, alto: 26 + (i % 2) * 16 }); };
    const revienta = (px, py, n, cs) => { for (let i = 0; i < n; i++) { const a = Math.random() * 6.3, v = 30 + Math.random() * 90; chispas.push({ x: px, y: py, vx: Math.cos(a) * v, vy: seno(a) * v - 40, v: 1, c: cs[i % cs.length], r: 1.5 + Math.random() * 2.5 }); } };
    function cuadro(ms) {
      if (!vivo || !cv.isConnected) { vivo = false; return; } const dt = Math.min(0.05, (ms - ult) / 1000 || 0); ult = ms; if (!document.hidden) { reloj += dt; pinta(dt, ms); } requestAnimationFrame(cuadro);
    }
    function pinta(dt, ms) {
      const t = reloj; e.go = Math.max(0, e.go - dt * 1.9); e.at = Math.max(0, e.at - dt * 1.3); tiembla = Math.max(0, tiembla - dt * 2.4); salta = Math.max(0, salta - dt * 1.6); dolor = Math.max(0, dolor - dt * 1.5); e.hp += (hp - e.hp) * Math.min(1, dt * 4); if (cae) muere = Math.min(1, muere + dt * 0.55);
      const q0 = Math.max(1, Math.min(4, (cv.clientWidth || W) * (window.devicePixelRatio || 1) / W)); if (Math.abs(q0 - Q) > 0.01 || cv.width !== Math.round(W * Q)) { Q = q0; cv.width = Math.round(W * Q); cv.height = Math.round(H * Q); }
      x.setTransform(Q, 0, 0, Q, 0, 0); x.imageSmoothingEnabled = true; x.imageSmoothingQuality = 'high'; if (tiembla && !quieto()) x.translate((Math.random() - 0.5) * 9 * tiembla, (Math.random() - 0.5) * 6 * tiembla);
      if (!telon || turno++ % 4 === 0) { PX.fondo(fx, j.fondo, ms); telon = suave(FONDO, 32, 0, 128, 52, 2, telon); } x.drawImage(telon.c, 0, 0, W, H); const v = x.createLinearGradient(0, H * 0.35, 0, H); v.addColorStop(0, 'rgba(12,8,24,0)'); v.addColorStop(1, 'rgba(12,8,24,.28)'); x.fillStyle = v; x.fillRect(-9, 0, W + 18, H);
      /* el jefe */
      const sube = quieto() ? 0 : seno(t * 1.8) * 3, emp = e.go * 14 - e.at * 16;
      if (muere < 1) { x.globalAlpha = 0.35 * (1 - muere); k.elip(JX + 112 + emp, PISO, 66 - sube * 2, 7, '#000'); x.globalAlpha = 1; const im = retrato(j, quieto() ? 1 : t, e, 2 * Q), corta = HJ * muere; if (corta < HJ - 0.5) x.drawImage(im, 0, 0, im.width, im.height * (1 - muere), JX + emp + (cae ? Math.round(seno(t * 60) * 4) : 0), JY + sube + corta * 2, LJ * 2, (HJ - corta) * 2); if (cae && Math.random() < 0.6) revienta(JX + 50 + Math.random() * 120, JY + 30 + corta * 2 + Math.random() * 60, 6, ['#fff', '#ffd36e', '#ff8f7a']); }
      /* la persona */
      const sp = j.heroe, baila = gano || salta > 0, p = Math.floor(t * 4) % 4, nom = dolor > 0.4 ? sp : baila ? sp + (p % 2 ? '_baila1' : '_baila2') : t % 3.1 < 0.14 ? sp + '_parpadea' : sp, im = heroe(PX.sprites[nom] ? nom : sp), al = (baila ? Math.abs(seno(t * 9)) * 12 : quieto() ? 0 : Math.abs(seno(t * 3)) * 3), hx0 = HX - Math.round(dolor * 14);
      x.globalAlpha = 0.35; k.elip(HX + 24, PISO, 22, 4, '#000'); x.globalAlpha = dolor > 0 && Math.floor(t * 16) % 2 ? 0.35 : 1; x.drawImage(im, hx0, HY - al, 48, 48); x.globalAlpha = 1;
      /* tiros */
      for (let i = tiros.length - 1; i >= 0; i--) { const q = tiros[i]; q.u += dt * 1.9; if (q.u < 0) continue; if (q.u >= 1) { tiros.splice(i, 1); if (q.al) q.al(); else revienta(q.a[0], q.a[1], 5, ['#fff', '#ffd36e']); continue; }
        const X = q.de[0] + (q.a[0] - q.de[0]) * q.u, Y = q.de[1] + (q.a[1] - q.de[1]) * q.u - seno(q.u * Math.PI) * q.alto; chispas.push({ x: X, y: Y, vx: 0, vy: 10, v: 0.5, c: '#ffffff', r: 1.6 }); x.save(); x.translate(X, Y); x.scale(1.5, 1.5); TIRO[q.tipo](k, t * 7); x.restore(); }
      for (let i = chispas.length - 1; i >= 0; i--) { const q = chispas[i]; q.v -= dt * 1.7; if (q.v <= 0) { chispas.splice(i, 1); continue; } q.x += q.vx * dt; q.y += q.vy * dt; q.vy += 140 * dt; x.globalAlpha = Math.min(1, q.v * 1.6); k.circ(q.x, q.y, q.r, q.c); } x.globalAlpha = 1;
      if (gano) { if (confeti.length < 60) confeti.push({ x: Math.random() * W, y: -6, v: 40 + Math.random() * 50, c: ['#ffd36e', '#ff9db6', '#8fdcf0', '#8fe3bd', '#d6b0ff'][confeti.length % 5], f: Math.random() * 6 }); confeti.forEach(q => { q.y += q.v * dt; if (q.y > H) q.y = -6; x.fillStyle = q.c; x.fillRect(q.x + seno(t * 3 + q.f) * 8, q.y, 5, Math.abs(seno(t * 5 + q.f)) * 5 + 1); }); }
      for (let i = letras.length - 1; i >= 0; i--) { const q = letras[i]; q.v -= dt * 0.8; if (q.v <= 0) { letras.splice(i, 1); continue; } x.globalAlpha = Math.min(1, q.v * 2); x.font = `800 ${q.t}px system-ui,sans-serif`; x.textAlign = 'center'; x.lineWidth = 5; x.strokeStyle = '#160f20'; x.strokeText(q.s, q.x, q.y - (1 - q.v) * 26); x.fillStyle = q.c; x.fillText(q.s, q.x, q.y - (1 - q.v) * 26); } x.globalAlpha = 1;
    }
    const mano = [HX + 46, HY + 22], pecho = [JX + 104, JY + 84], boca = [JX + 62, JY + 74];
    requestAnimationFrame(cuadro);
    return {
      golpe(resto, listo) { hp = resto; salta = 0.8; lanza(mano, pecho, 3, j.tiro, () => { e.go = 1; tiembla = 0.5; revienta(pecho[0], pecho[1], 26, ['#fff', '#ffd36e', '#ff8f7a', '#8fdcf0']); letras.push({ s: '¡Golpe!', x: pecho[0], y: 48, v: 1.3, c: '#ffe08a', t: 24 }); listo && listo(); }); },
      ataca(listo) { e.at = 1; setTimeout(() => lanza(boca, [HX + 24, HY + 20], 2, j.cae, () => { dolor = 1; tiembla = 0.8; revienta(HX + 24, HY + 20, 16, ['#ff5a7a', '#fff']); letras.push({ s: '¡Ay!', x: HX + 34, y: HY - 6, v: 1.2, c: '#ffb3c8', t: 20 }); listo && listo(); }), 260); },
      gana() { hp = 0; e.go = 1; cae = 1; gano = true; tiembla = 1; letras.push({ s: '¡Victoria!', x: W / 2, y: 72, v: 2.4, c: '#ffe08a', t: 38 }); }, pierde() { e.risa = true; }, sigue(resto) { hp = resto; }, para() { vivo = false; }
    };
  }
  window.JEFES = JEFES; window.JEFES_UTIL = { seno, dientes }; window.ARENA = ARENA;
})();

/* Los jefes de Ecuaciones Diferenciales. Las reglas de d(k, t, e) están en jefes.js. */
(function () {
  const { seno, dientes } = JEFES_UTIL, cos = Math.cos;
  Object.assign(JEFES, {
    'ecuaciones-u01': { n: 'Pez Remolino', r: 'la corriente hace lo que él diga', fondo: 'rio', heroe: 'nutri', tiro: 'gotaza', cae: 'burbuja', d(k, t, e) {
      const X = 58 - e.at * 9, v = seno(t * 2) * 2, h = e.hp < .35, o = '#0b2545', A = h ? '#be123c' : '#0d9488', B = h ? '#fb7185' : '#2dd4bf', V = h ? '#fecdd3' : '#fef9c3', G = h ? '#7c3aed' : '#f97316', a = seno(t * 5) * 5;
      k.poli([[X + 26, 38 + v], [X + 47, 18 + v + a], [X + 42, 38 + v + a * .4], [X + 48, 60 + v + a], [X + 26, 46 + v]], o); k.poli([[X + 28, 39 + v], [X + 43, 24 + v + a], [X + 38.5, 38 + v + a * .4], [X + 43, 54 + v + a], [X + 28, 44 + v]], G);
      k.poli([[X - 16, 17 + v], [X - 6, 1 + v], [X + 4, 8 + v], [X + 14, 3 + v], [X + 21, 20 + v]], o); k.poli([[X - 12, 17 + v], [X - 5, 5 + v], [X + 4, 12 + v], [X + 13, 7.4 + v], [X + 17, 19 + v]], G);
      k.elip(X, 40 + v, 33, 27, o); k.elip(X, 40 + v, 30, 24, A); k.elip(X - 2, 51 + v, 22, 12, V);
      [[10, 26], [17, 33], [21, 42], [11, 36]].forEach(([p, q]) => k.elip(X + p, q + v, 3.6, 2.4, B));
      k.poli([[X + 8, 48 + v], [X + 24, 53 + v + a * .7], [X + 10, 58 + v]], o); k.poli([[X + 10.5, 50 + v], [X + 19.6, 53 + v + a * .6], [X + 11.6, 55.6 + v]], G);
      k.ojos(X - 9, 31 + v, 10, 8.2, t, e, { ce: o }); const b = 6 + e.at * 6; k.elip(X - 10, 50 + v, 14, b + 1.6, o); k.elip(X - 10, 50 + v, 11.6, b - .8, seno(t * 7) > 0 ? '#0ea5e9' : '#38bdf8'); dientes(k, X - 20, 50 + v - b + 2, 20, 5, 3.2);
      [0, 1, 2].forEach(i => { const q = t * 2.4 + i * 2.1; k.circ(X + cos(q) * 43, 66 + seno(q) * 5, 2.8, '#bae6fd'); });
      if (e.hp < .55) { k.linea([[X + 14, 22 + v], [X + 9, 27 + v], [X + 16, 31 + v]], o, 1.8); } } },
    'ecuaciones-u02': { n: 'Prensa Atascada', r: 'aplasta toda ecuación mal separada', fondo: 'taller', heroe: 'mecanica', tiro: 'tuerca', cae: 'tuerca', d(k, t, e) {
      const X = 57 - e.at * 6, h = e.hp < .35, o = '#1c1917', A = h ? '#9f1239' : '#475569', B = h ? '#e11d48' : '#94a3b8', V = h ? '#fbbf24' : '#f59e0b', p = Math.max(0, seno(t * 1.8)) * 5 + e.at * 9;
      k.caja(X - 36, 4, 72, 14, o, 4); k.caja(X - 33, 6.6, 66, 8.8, V, 3); [-24, -12, 0, 12, 24].forEach(a => k.poli([[X + a - 3, 15.4], [X + a + 1, 6.6], [X + a + 5, 6.6], [X + a + 1, 15.4]], o));
      [-1, 1].forEach(z => { k.caja(X + z * 30 - 5, 14, 10, 52, o, 2); k.caja(X + z * 30 - 2.6, 16, 5.2, 48, B, 2); });
      k.caja(X - 6, 16, 12, 10 + p, o, 2); k.caja(X - 3.6, 16, 7.2, 10 + p, '#e2e8f0', 1);
      k.caja(X - 25, 21 + p, 50, 29, o, 6); k.caja(X - 22, 24 + p, 44, 23, A, 4); k.caja(X - 22, 24 + p, 44, 4, B, 2); [-18, 18].forEach(a => k.circ(X + a, 43 + p, 1.8, B));
      k.ojos(X, 35 + p, 11, 7.4, t, e, { ce: o }); dientes(k, X - 21, 50 + p, 42, 7, 5);
      k.caja(X - 38, 60, 76, 14, o, 4); k.caja(X - 35, 62.6, 70, 8.8, A, 3);
      const q = t * (1.4 + e.at * 5); [[-47, 58, 9], [46, 60, 8]].forEach(([a, b, r], i) => { for (let m = 0; m < 6; m++) { const s = q * (i ? -1 : 1) + m * Math.PI / 3; k.linea([[X + a, b], [X + a + cos(s) * (r + 2.4), b + seno(s) * (r + 2.4)]], o, 5); } k.circ(X + a, b, r, o); k.circ(X + a, b, r - 2.4, V); k.circ(X + a, b, 2.4, o); });
      const f = (t * 1.3) % 1; [-1, 1].forEach(z => k.circ(X + z * 40, 12 - f * 10, 2 + f * 3, 'rgba(226,232,240,' + (.6 - f * .6) + ')'));
      if (e.hp < .55) { k.linea([[X + 15, 28 + p], [X + 10, 33 + p], [X + 17, 38 + p], [X + 12, 43 + p]], o, 1.8); } } },
    'ecuaciones-u03': { n: 'Seta Desbordada', r: 'crece sin respetar el cupo del bosque', fondo: 'bosque', heroe: 'nuez', tiro: 'bellota', cae: 'hoja', d(k, t, e) {
      const X = 58 - e.at * 8, v = seno(t * 2.2) * 1.5, h = e.hp < .35, o = '#2a1322', A = h ? '#7e22ce' : '#dc2626', B = h ? '#c084fc' : '#f87171', V = '#fff7ed', S = h ? '#f5d0fe' : '#fde8c8', q = 1 + seno(t * 2.2) * .03;
      [[-41, 62, 7], [40, 60, 8], [-31, 69, 5]].forEach(([a, b, r], i) => { const w = seno(t * 2.6 + i) * 1.2; k.caja(X + a - r * .4, b, r * .8, 14 - (b - 60), o, 2); k.caja(X + a - r * .4 + 1.4, b, r * .8 - 2.8, 12 - (b - 60), S, 1); k.elip(X + a, b + w, r + 1.6, r * .72 + 1.4, o); k.elip(X + a, b + w, r, r * .72, i % 2 ? '#f59e0b' : A); k.circ(X + a - 2, b + w - 1, 1.3, V); });
      k.elip(X, 54, 24, 21, o); k.elip(X, 54, 21, 18, S); k.elip(X, 64, 17, 8, h ? '#e9d5ff' : '#fbd9a8');
      k.poli([...Array(21)].map((_, i) => { const a = Math.PI + i * Math.PI / 20; return [X + cos(a) * 43 * q, 37 + v + seno(a) * 35]; }).concat([[X + 40, 42 + v], [X, 46 + v], [X - 40, 42 + v]]), o); k.poli([...Array(21)].map((_, i) => { const a = Math.PI + i * Math.PI / 20; return [X + cos(a) * 39.5 * q, 36 + v + seno(a) * 31]; }).concat([[X + 36, 38.6 + v], [X, 42 + v], [X - 36, 38.6 + v]]), A);
      [[-25, 24, 6], [-7, 13, 6.4], [14, 17, 7.4], [29, 29, 5], [-34, 34, 3.4]].forEach(([a, b, r]) => { k.circ(X + a * q, b + v, r, V); }); k.elip(X - 14, 10 + v, 7, 2, B);
      k.ojos(X, 50 + v * .4, 9.5, 6.8, t, e, { ce: o }); const b = 5 + e.at * 5; k.caja(X - 12, 60, 24, b + 2, o, 4); k.caja(X - 10, 61, 20, b, '#7f1d1d', 3); dientes(k, X - 10, 61, 20, 5, 3);
      [0, 1, 2, 3].forEach(i => { const f = (t * .35 + i / 4) % 1; k.circ(X - 34 + i * 22 + seno(t + i) * 3, 40 - f * 36, 1.6, 'rgba(253,224,71,' + (1 - f) + ')'); });
      if (e.hp < .55) { k.linea([[X + 6, 22 + v], [X + 1, 27 + v], [X + 8, 31 + v], [X + 3, 36 + v]], o, 1.8); } } },
    'ecuaciones-u04': { n: 'Amplificador Rebelde', r: 'desafina todas las raíces', fondo: 'hongdae', heroe: 'dalgi', tiro: 'nota', cae: 'nota', d(k, t, e) {
      const X = 57 - e.at * 7, b = Math.abs(seno(t * 4)) * 1.8 + e.at * 3, h = e.hp < .35, o = '#160a26', A = h ? '#9d174d' : '#3b0764', B = h ? '#f472b6' : '#a855f7', V = h ? '#fde047' : '#22d3ee', G = '#e5e7eb';
      [-1, 1].forEach(z => { const s = seno(t * 3 + z) * 5; k.linea([[X + z * 32, 42], [X + z * 43, 50 - s], [X + z * 47, 38 - s]], o, 8); k.linea([[X + z * 32, 42], [X + z * 43, 50 - s], [X + z * 47, 38 - s]], B, 4); k.circ(X + z * 47, 36 - s, 5.6, o); k.circ(X + z * 47, 36 - s, 3.6, V); });
      k.linea([[X - 14, 7], [X - 22, 1]], o, 4); k.linea([[X + 14, 7], [X + 22, 1]], o, 4); k.circ(X - 22, 2, 3, V); k.circ(X + 22, 2, 3, V);
      k.caja(X - 35, 5, 70, 66, o, 7); k.caja(X - 32, 8, 64, 60, A, 5); k.caja(X - 32, 8, 64, 9, B, 3);
      [-26, -18, -10].forEach((a, i) => k.circ(X + a, 12.4, 2.4, i === (Math.floor(t * 3) % 3) ? '#fef08a' : o)); [0, 1, 2, 3, 4, 5].forEach(i => { const q = 1.5 + Math.abs(seno(t * 5 + i * 1.3)) * 4.6; k.caja(X + 2 + i * 4.6, 16 - q, 3, q, i > 3 ? '#fb7185' : V); });
      k.ojos(X, 28, 14.5, 8.4, t, e, { ce: o });
      k.circ(X, 52, 16 + b, o); k.circ(X, 52, 13.4 + b, G); k.circ(X, 52, 11 + b, '#312e81'); k.circ(X, 52, 7 + b * .6, o); dientes(k, X - 8, 46.6 - b * .3, 16, 4, 3.4);
      [-22, 22].forEach(a => { k.caja(X + a - 7, 71, 14, 4, o, 1); });
      const f = (t * 1.2) % 1; [1, 2].forEach(i => { const r = 18 + (f + i * .5) % 1 * 14; for (let m = 0; m < 5; m++) { const a = Math.PI * (.72 + m * .14); k.circ(X + cos(a) * r * 1.5, 50 + seno(a) * r * .8, 1.1, 'rgba(34,211,238,' + (1 - (f + i * .5) % 1) * .8 + ')'); } });
      if (e.hp < .55) { k.linea([[X + 27, 22], [X + 22, 28], [X + 29, 34], [X + 24, 40]], V, 1.6); } } },
    'ecuaciones-u05': { n: 'Torta Glotona', r: 'se traga todos los rellenos', fondo: 'cafe', heroe: 'mochi', tiro: 'huevo', cae: 'estrella', d(k, t, e) {
      const X = 57 - e.at * 7, b = seno(t * 3) * 1.2, h = e.hp < .35, o = '#4a1d2f', C = h ? '#7c2d12' : '#f9a8d4', M = h ? '#fbbf24' : '#fde7c8', G = h ? '#fb7185' : '#fff7fb', R = '#e11d48';
      [-1, 1].forEach(z => { const s = seno(t * 3 + z) * 4; k.linea([[X + z * 34, 52], [X + z * 44, 56 - s], [X + z * 49, 45 - s]], o, 7.4); k.linea([[X + z * 34, 52], [X + z * 44, 56 - s], [X + z * 49, 45 - s]], C, 4); });
      const fx = X - 49, fy = 40 + seno(t * 3 - 1) * -4 * -1; k.linea([[fx, fy + 6], [fx, fy - 10]], o, 3.6); k.linea([[fx, fy + 6], [fx, fy - 10]], '#e2e8f0', 1.8); [-3, 0, 3].forEach(a => k.linea([[fx + a, fy - 9], [fx + a, fy - 17]], '#e2e8f0', 1.4));
      k.elip(X, 71, 47, 4.6, o); k.elip(X, 70, 44, 3, '#e5e7eb');
      k.caja(X - 37, 38, 74, 32, o, 6); k.caja(X - 34, 41, 68, 26, M, 4); k.caja(X - 34, 52, 68, 4, R, 0);
      k.caja(X - 27, 15 + b, 54, 26, o, 6); k.caja(X - 24, 18 + b, 48, 21, C, 4);
      for (let i = 0; i < 7; i++) { const x = X - 34 + 5 + i * 9.7; k.circ(x, 41, 5.4, G); k.caja(x - 2.6, 41, 5.2, 5 + (i % 3) * 3.4 + Math.abs(seno(t + i)) * 1.6, G, 2.6); }
      for (let i = 0; i < 5; i++) { const x = X - 24 + 5 + i * 9.5; k.circ(x, 17 + b, 4.8, G); }
      k.linea([[X, 7 + b], [X + 4, 1 + b * .4]], '#3f6212', 1.8); k.circ(X, 10.4 + b, 5.4, o); k.circ(X, 10.4 + b, 4, R); k.circ(X - 1.4, 9 + b, 1.1, '#fecdd3');
      k.ojos(X, 28 + b, 10.4, 6.4, t, e, { ce: o });
      const m = 6 + e.at * 5 + Math.abs(b); k.elip(X, 60, 17, m + 1.6, o); k.elip(X, 60, 14.6, m - .4, '#831843'); dientes(k, X - 12, 60 - m + 2.2, 24, 6, 3.8); k.elip(X, 60 + m * .5, 7, m * .3, '#fb7185');
      [[-28, 62, '#38bdf8'], [27, 60, '#a3e635'], [-29, 48, '#facc15'], [29, 48, '#c084fc']].forEach(q => k.circ(X + q[0], q[1], 1.5, q[2]));
      if (e.hp < .55) { k.linea([[X + 20, 19], [X + 15, 25], [X + 22, 30], [X + 17, 37]], o, 1.6); k.linea([[X - 31, 57], [X - 25, 61], [X - 30, 66]], o, 1.6); } } },
    'ecuaciones-u06': { n: 'Resorte Desatado', r: 'rebota sin freno', fondo: 'fabrica', heroe: 'tina', tiro: 'tuerca', cae: 'rayo', d(k, t, e) {
      const X = 57 - e.at * 7, h = e.hp < .35, b = seno(t * 5) * 4.5, o = '#0b1f33', M = h ? '#fb923c' : '#94a3b8', L = h ? '#fed7aa' : '#e2e8f0', C = h ? '#dc2626' : '#0ea5e9', T = 8 + b * .5 + 3;
      k.caja(X - 30, 66, 60, 8, o, 3); k.caja(X - 27, 67.6, 54, 4.6, M, 2);
      const a = 40 + b * .5, z = 66, n = 5, p = []; for (let i = 0; i <= n * 2; i++) p.push([X + (i % 2 ? 19 : -19), a + (z - a) * i / n / 2]); k.linea(p, o, 7.4); k.linea(p, L, 4); k.linea(p, M, 1.4);
      [-1, 1].forEach(q => { const s = seno(t * 5 + q) * 6; k.linea([[X + q * 27, T + 16], [X + q * 38, T + 24 + s], [X + q * 46, T + 12 + s]], o, 8); k.linea([[X + q * 27, T + 16], [X + q * 38, T + 24 + s], [X + q * 46, T + 12 + s]], M, 4.4); k.circ(X + q * 47, T + 9 + s, 7, o); k.circ(X + q * 47, T + 9 + s, 5, C); k.circ(X + q * 47, T + 5.5 + s, 2.6, o); });
      k.caja(X - 30, T - 6, 60, 37, o, 9); k.caja(X - 27, T - 3, 54, 31, C, 7); k.caja(X - 27, T - 3, 54, 6, h ? '#f87171' : '#38bdf8', 5); [[-22, 0], [22, 0], [-22, 25], [22, 25]].forEach(q => k.circ(X + q[0], T + q[1], 1.5, L));
      k.linea([[X, T - 6], [X, T - 10]], o, 3); k.circ(X, T - 9.5, 3.4, Math.floor(t * 5) % 2 ? '#fde047' : '#f43f5e');
      k.ojos(X, T + 9, 11.5, 7, t, e, { ce: o });
      k.caja(X - 13, T + 18.5, 26, 8, o, 3); dientes(k, X - 11, T + 19.6, 22, 6, 3.6); [-6.6, 0, 6.6].forEach(q => k.linea([[X + q, T + 24.4], [X + q, T + 26]], L, 2));
      [-1, 1].forEach(q => { const f = (t * 1.6 + (q > 0 ? .5 : 0)) % 1; k.linea([[X + q * 34, 60 - f * 4], [X + q * (38 + f * 6), 56 - f * 8]], 'rgba(250,204,21,' + (1 - f) + ')', 1.8); });
      if (e.hp < .55) { k.linea([[X + 15, T - 2], [X + 20, T + 4], [X + 14, T + 9], [X + 20, T + 15]], o, 1.6); } } },
    'ecuaciones-u07': { n: 'Eclipse Voraz', r: 'se traga la luz del portal', fondo: 'galaxia', heroe: 'byeol', tiro: 'estrella', cae: 'meteoro', d(k, t, e) {
      const X = 57 - e.at * 7, Y = 38 + seno(t * 2) * 2, h = e.hp < .35, F = h ? '#ef4444' : '#f59e0b', G = h ? '#fca5a5' : '#fde68a', o = '#120826', C = h ? '#3f0d2b' : '#231046';
      for (let i = 0; i < 16; i++) { const a = i * Math.PI / 8 + t * .35, r = 33 + (i % 2) * 4 + seno(t * 4 + i) * 2, q = .13; k.poli([[X + cos(a - q) * 26, Y + seno(a - q) * 26], [X + cos(a) * r, Y + seno(a) * r], [X + cos(a + q) * 26, Y + seno(a + q) * 26]], i % 2 ? F : G); }
      k.circ(X, Y, 30, o); k.circ(X, Y, 28.4, F); k.circ(X, Y, 26.6, G); k.circ(X + 1, Y, 25.4, o); k.circ(X + 1, Y, 24, C);
      [[-13, -14, 3], [15, 8, 2.6], [-15, 10, 2.2], [12, -16, 2]].forEach(q => { k.circ(X + q[0], Y + q[1], q[2], 'rgba(255,255,255,.09)'); });
      [-1, 1].forEach(z => { const s = seno(t * 2.6 + z) * 5, hx = X + z * 46, hy = Y + 8 + s; k.circ(hx, hy, 7.4, o); k.circ(hx, hy, 5.8, C); [-1, 0, 1].forEach(i => k.linea([[hx + i * 3.6, hy - 4], [hx + i * 4.6, hy - 11 - (i ? 0 : 2)]], o, 4.6)); [-1, 0, 1].forEach(i => k.linea([[hx + i * 3.6, hy - 4], [hx + i * 4.6, hy - 10.4 - (i ? 0 : 2)]], F, 2.2)); });
      k.ojos(X, Y - 6, 10.5, 7, t, e, { ce: o });
      const m = 5.5 + e.at * 5; k.elip(X, Y + 11, 13, m + 1.2, o); k.elip(X, Y + 11, 11.4, m - .2, h ? '#7f1d1d' : '#7c3aed'); k.elip(X, Y + 12, 6.5, m * .55, o); dientes(k, X - 9, Y + 11 - m + 1, 18, 5, 3.4);
      for (let i = 0; i < 6; i++) { const f = (t * .5 + i / 6) % 1, a = i * 1.7 + f * 2.4, r = 52 * (1 - f) + 12; const px = X + cos(a) * r, py = Y + seno(a) * r * .72; if (py > 1 && py < 73 && px > 1 && px < 109) k.circ(px, py, 1.5 * (1 - f) + .5, '#e0f2fe'); }
      if (e.hp < .55) { k.linea([[X + 13, Y - 21], [X + 9, Y - 15], [X + 16, Y - 11], [X + 12, Y - 5]], G, 1.6); } } },
    'ecuaciones-u08': { n: 'Dúo Colmillón', r: 'dos cabezas, un sistema', fondo: 'volcan', heroe: 'rexi', tiro: 'huevo', cae: 'meteoro', d(k, t, e) {
      const X = 60 - e.at * 7, h = e.hp < .35, o = '#1a1a2e', A = h ? '#b91c1c' : '#15803d', B = h ? '#fca5a5' : '#86efac', C = h ? '#f97316' : '#0f766e', D2 = h ? '#fdba74' : '#5eead4', b = seno(t * 2.4) * 2;
      k.linea([[X + 20, 60], [X + 36, 64], [X + 46, 56 + seno(t * 3) * 3]], o, 10); k.linea([[X + 20, 60], [X + 36, 64], [X + 46, 56 + seno(t * 3) * 3]], A, 6);
      k.elip(X, 56, 27, 17, o); k.elip(X, 56, 24.6, 14.6, A); k.elip(X, 60, 15, 9.6, B); [-3, 0, 3].forEach(i => k.linea([[X - 11, 60 + i * 2], [X + 11, 60 + i * 2]], 'rgba(0,0,0,.14)', 1));
      [-15, 13].forEach(a => { k.caja(X + a - 6, 64, 14, 10, o, 4); k.caja(X + a - 4, 65.4, 10, 7, A, 3); [0, 3.4, 6.8].forEach(i => k.circ(X + a - 3 + i, 72.4, 1.4, '#fef3c7')); });
      for (let i = -2; i <= 2; i++) k.poli([[X + i * 8 - 4, 43 + Math.abs(i) * 2], [X + i * 8, 35 + Math.abs(i) * 2.4], [X + i * 8 + 4, 43 + Math.abs(i) * 2]], h ? '#fde047' : '#facc15');
      const cab = (x, y, c1, c2, z, f) => { k.linea([[X + z * 11, 50], [X + z * 17, 38], [x, y + 6]], o, 13); k.linea([[X + z * 11, 50], [X + z * 17, 38], [x, y + 6]], c1, 9); k.elip(x, y, 19, 14.5, o); k.elip(x, y, 17, 12.5, c1); k.elip(x, y + 7, 12.5, 6.6, c2); const m = 3 + Math.max(0, seno(t * 4 + f)) * 2 + e.at * 3; k.elip(x, y + 7, 9.4, m, '#450a0a'); dientes(k, x - 7, y + 7 - m + .8, 14, 5, 2.8); k.ojos(x, y - 4, 7.4, 5, t + f, e, { ce: o }); k.circ(x - 3, y + 2.4, .9, o); k.circ(x + 3, y + 2.4, .9, o); };
      cab(X - 23 + b * .4, 21 + b, A, B, -1, 0); cab(X + 25 - b * .4, 18 - b, C, D2, 1, 2);
      if (e.hp < .55) { k.linea([[X - 18, 50], [X - 12, 54], [X - 18, 58]], '#fef3c7', 1.8); k.caja(X + 28, 6, 9, 3, '#fef3c7', 1); } } },
    'ecuaciones-u09': { n: 'Borrador Infinito', r: 'borra término tras término', fondo: 'pizarra', heroe: 'buho', tiro: 'tiza', cae: 'numero', d(k, t, e) {
      const X = 57 - e.at * 7, b = seno(t * 3) * 1.6, h = e.hp < .35, o = '#1f1408', M = h ? '#b91c1c' : '#a16207', N2 = h ? '#ef4444' : '#d9a441', F = h ? '#7f1d1d' : '#334155', G = h ? '#fca5a5' : '#64748b';
      for (let i = 0; i < 8; i++) { const f = (t * .5 + i / 8) % 1, x = X - 34 + i * 9.8 + seno(t + i) * 4; k.circ(x, 72 - f * 22, 2.4 * (1 - f) + .6, 'rgba(241,245,249,' + (1 - f) * .55 + ')'); }
      [-1, 1].forEach(z => { const s = seno(t * 3 + z) * 5; k.linea([[X + z * 36, 36], [X + z * 45, 44 - s], [X + z * 49, 31 - s]], o, 7.6); k.linea([[X + z * 36, 36], [X + z * 45, 44 - s], [X + z * 49, 31 - s]], N2, 4); k.circ(X + z * 49, 29 - s, 5.4, o); k.circ(X + z * 49, 29 - s, 3.6, '#f1f5f9'); });
      k.caja(X - 39, 8 + b, 78, 43, o, 7); k.caja(X - 36, 11 + b, 72, 37, M, 5); k.caja(X - 36, 11 + b, 72, 8, N2, 4); [22, 41].forEach(y => k.linea([[X - 32, y + b], [X - 20, y + 1 + b]], 'rgba(0,0,0,.18)', 1.4)); [25, 38].forEach(y => k.linea([[X + 20, y + b], [X + 33, y + 1 + b]], 'rgba(0,0,0,.18)', 1.4));
      k.caja(X - 36, 48 + b, 72, 21 - b, o, 4); k.caja(X - 33.4, 49 + b, 66.8, 17 - b, F, 3); for (let i = 0; i < 7; i++) k.caja(X - 31 + i * 9.4, 50 + b, 4.6, 14.6 - b, G, 2); k.caja(X - 34, 64, 68, 5, '#e2e8f0', 2);
      k.ojos(X, 24 + b, 13.5, 7.6, t, e, { ce: o }); const m = 3.4 + e.at * 3.4; k.elip(X, 39.5 + b, 14, m + 1.2, o); k.elip(X, 39.5 + b, 12.2, m - .2, '#450a0a'); dientes(k, X - 10, 39.5 + b - m + .8, 20, 6, 3);
      if (e.hp < .55) { k.linea([[X + 26, 12 + b], [X + 21, 20 + b], [X + 28, 27 + b], [X + 23, 35 + b]], o, 1.8); } } }
  });
})();
