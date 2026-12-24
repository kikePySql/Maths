window.TRATO = "tu";
/* Motor de la guía interactiva: navegación, progreso guardado en el navegador y los juegos de estudio.
   El contenido vive en los archivos de módulos, que llenan window.GUIA.modulos y window.GUIA.simulacro. */
(function () {
  const G = window.GUIA;
  // la piel (pieles/<x>.js, la elige guia.json) pone los valores por defecto; 00-config.js puede pisarlos
  const PIEL = window.PIEL || {};
  ['mascota', 'escuadron', 'frases', 'niveles', 'resueltosAbiertos', 'confeti', 'confetiForma'].forEach(k => { if (G[k] == null && PIEL[k] != null) G[k] = PIEL[k]; });
  const CLAVE = G.claveGuardado || 'guia-concurso';
  const EXAMEN = new Date(G.fechaExamen || '2026-11-08T08:00:00');
  const $ = (s, r) => (r || document).querySelector(s);
  const el = (tag, attrs, ...hijos) => {
    const e = document.createElement(tag);
    for (const k in attrs || {}) {
      if (k === 'class') e.className = attrs[k];
      else if (k === 'html') e.innerHTML = attrs[k];
      else if (k.startsWith('on')) e.addEventListener(k.slice(2), attrs[k]);
      else e.setAttribute(k, attrs[k]);
    }
    hijos.flat().forEach(h => { if (h != null) e.append(h.nodeType ? h : document.createTextNode(h)); });
    return e;
  };
  const baraja = (a, semilla) => { const r = a.slice(); let s = semilla || Math.random() * 1e9; for (let i = r.length - 1; i > 0; i--) { s = (s * 9301 + 49297) % 233280; const j = Math.floor((s / 233280) * (i + 1)); [r[i], r[j]] = [r[j], r[i]]; } return r; };
  const LETRA = ['A', 'B', 'C', 'D'];
  const MASC = G.mascota || 'gestora';   // sprite de la mascota (con variantes _feliz, _piensa, _parpadea)
  let masc = MASC;                       // la del módulo abierto (cada módulo puede traer su propio guía: m.mascota)
  const FRASES = G.frases || ['¡Muy bien!', '¡Excelente!', '¡Lo lograste!'];
  const frase = () => FRASES[Math.floor(Math.random() * FRASES.length)];

  /* ——— estado guardado (si el navegador no deja guardar, la guía funciona igual) ——— */
  let E = { q: {}, w: {}, tj: {}, plan: {}, sim: { hist: [] }, lk: {}, visto: {} };
  try { const g = JSON.parse(localStorage.getItem(CLAVE) || 'null'); if (g) E = Object.assign(E, g); } catch (e) {}
  function guarda() { try { localStorage.setItem(CLAVE, JSON.stringify(E)); } catch (e) {} refrescaBarra(); }

  /* ——— numeración automática de preguntas ——— */
  G.modulos.forEach(m => {
    let n = 0;
    m.bloques.forEach((b, k) => {
      if (b && b.tipo === 'quiz') b.items.forEach(it => { it.id = it.id || `${m.id}-q${++n}`; it.mod = m.id; });
      if (b && b.tipo === 'anim' && !b.id) b.id = `${m.id}-anim${++n}`;
      if (b && typeof b === 'object' && !b.id) b.id = `${m.id}-w${k}`;
    });
  });
  (G.simulacro || []).forEach((it, i) => { it.id = it.id || `sim-${i + 1}`; });
  G.modulos.forEach(m => (m.jefe || []).forEach((it, i) => { it.id = it.id || `${m.id}-jefe${i + 1}`; it.mod = m.id; }));   // preguntas reservadas al jefe

  /* Con G.barajar (o la piel), las opciones de cada pregunta se revuelven al cargar, siempre igual para la misma
     pregunta (semilla = su id): así la posición de la correcta no depende de cómo se escribió. Las
     justificaciones viajan con su opción. No usar si un texto dice «la opción A». */
  if (G.barajar == null) G.barajar = PIEL.barajar != null ? PIEL.barajar : true;   // por defecto se barajan
  if (G.barajar) {
    const semilla = s => { let h = 7; for (const c of s) h = (h * 31 + c.charCodeAt(0)) % 233280; return h; };
    const todas = [];
    G.modulos.forEach(m => m.bloques.forEach(b => { if (b && b.tipo === 'quiz') todas.push(...b.items); }));
    todas.push(...(G.simulacro || []));
    todas.forEach(it => {
      const orden = baraja(it.ops.map((_, i) => i), semilla(it.id));
      it.ops = orden.map(i => it.ops[i]); if (it.j) it.j = orden.map(i => it.j[i]); it.ok = orden.indexOf(it.ok);
    });
  }

  /* ——— puntos y progreso ——— */
  function unidades(m) {
    const u = [];
    m.bloques.forEach(b => {
      if (!b || typeof b !== 'object') return;
      if (b.tipo === 'quiz') b.items.forEach(it => u.push(!!E.q[it.id]));
      else if (['ordenar', 'emparejar', 'clasificar', 'tarjetas', 'likert', 'calc', 'linea', 'resuelto', 'desarrollo', 'hueco', 'error', 'ejercicio', 'traza', 'raices', 'armayp', 'resorte', 'detective', 'lluvia', 'ruleta', 'ahorcado', 'arbol', 'escena', 'frases', 'radar', 'arma', 'dictado', 'mision', 'habla'].includes(b.tipo)) u.push(!!E.w[b.id]);
    });
    return u;
  }
  function avance(m) { if (window.APP && APP.aprobada && APP.aprobada() && regular(m)) return 1;   // unidad pasada con su prueba: cuenta completa
    const u = unidades(m); if (!u.length) return E.visto[m.id] ? 1 : 0; return u.filter(Boolean).length / u.length; }
  // en las guías de idiomas la portada (sin ejercicios) no cuenta: si no, abrirla ya daba el 50 %
  function avanceTotal() { if (window.APP && APP.aprobada && APP.aprobada()) return 1; const l = G.modulos.some(m => m.mision) ? G.modulos.filter(m => unidades(m).length) : G.modulos; return l.reduce((s, m) => s + avance(m), 0) / l.length; }
  function puntos() {
    let p = 0;
    Object.values(E.q).forEach(r => { if (r.ok) p += 10; });
    p += Object.keys(E.w).length * 15;
    Object.values(E.tj).forEach(c => { if (c >= 2) p += 2; });
    (E.sim.hist || []).forEach(h => { p += Math.round(h.pct / 2); });
    return p + (E.xp || 0);   // E.xp: jefes, memoria, verdadero o falso, cartas y logros (juego.js)
  }
  const NIVELES = G.niveles || ['Principiante', 'Aprendiz', 'Constante', 'Aplicado', 'Avanzado', 'Experto', 'Maestro', 'Leyenda'];
  function nivel(p) { if (window.APP) return APP.nivel(p); const i = Math.min(NIVELES.length - 1, Math.floor(p / 200)); return { n: NIVELES[i], i, sig: (i + 1) * 200 }; }

  let nivelPrevio = null;
  function refrescaBarra() {
    const total = avanceTotal();
    const b = $('#progreso-global i'); if (b) b.style.width = Math.round(total * 100) + '%';
    const pt = puntos(), nv = nivel(pt);
    if (nivelPrevio != null && nv.i > nivelPrevio) setTimeout(() => { subeNivel(nv); sonido('nivel'); }, 900);
    nivelPrevio = nv.i;
    const x = $('#xp'); if (x) x.innerHTML = `⭐ <b>${pt}</b> pts · ${nv.n}`;
    const pc = $('#pct'); if (pc) pc.textContent = Math.round(total * 100) + '%';
    G.modulos.forEach(m => { const i = document.querySelector(`[data-mod="${m.id}"] .mini i`); if (i) i.style.width = Math.round(avance(m) * 100) + '%'; });
    if (typeof revisaPhotocards === 'function') revisaPhotocards();
    revisaJuego();
    if (window.APP) APP.guarda({ pts: pt, E, cartas: CARTAS, modulos: G.modulos.filter(regular).map(m => ({ id: m.id, unidad: m.unidad, num: m.num, t: m.corto || m.titulo, av: avance(m) })), sobres: sobresPendientes(), masc: MASC, logros: LOGROS, fija });   // guía dentro de una app: el perfil general suma lo de todas
  }

  function toast(texto, sprite) {
    let t = $('.toast'); if (!t) { t = el('div', { class: 'toast' }); document.body.append(t); }
    const s = sprite || masc + '_feliz', base = s.replace(/_(feliz|piensa|parpadea|baila1|baila2)$/, '');
    let cv = PX.icono(s, 36);
    t.innerHTML = ''; t.append(cv, el('span', {}, texto));
    clearInterval(t._a);
    if (PX.sprites[base + '_baila1']) {   // si el sprite tiene pasos de baile, baila mientras se ve el aviso
      let k = 0;
      t._a = setInterval(() => { k++; const nuevo = PX.icono([base + '_feliz', base + '_baila1', base + '_feliz', base + '_baila2'][k % 4], 36); cv.replaceWith(nuevo); cv = nuevo; }, 240);
    }
    t.classList.add('ver'); clearTimeout(t._h); t._h = setTimeout(() => { t.classList.remove('ver'); clearInterval(t._a); }, 2200);
  }
  let racha = 0;

  /* ——— fiesta: el escuadrón sale a bailar con confeti (al completar algo, en rachas y al subir de nivel) ———
     No bloquea la página: la capa deja pasar los clics y se va sola. */
  const BAILAN = () => (G.escuadron || [masc]).filter(s => PX.sprites[s + '_baila1']);
  let fiestaViva = null;
  function corazon(x, s) { x.beginPath(); x.moveTo(0, s * 0.35); x.bezierCurveTo(-s, -s * 0.4, -s * 0.4, -s, 0, -s * 0.35); x.bezierCurveTo(s * 0.4, -s, s, -s * 0.4, 0, s * 0.35); x.fill(); }
  // la piel puede cambiar el confeti: G.confeti (colores) y G.confetiForma ('corazon' por defecto, 'engrane', 'ficha', 'simbolo', 'hoja', 'bits' o 'estrella')
  function engrane(x, s) { x.beginPath(); for (let i = 0; i < 16; i++) { const a = i * Math.PI / 8, r = i % 2 ? s * 0.62 : s; x.lineTo(Math.cos(a) * r, Math.sin(a) * r); } x.closePath(); x.fill(); x.globalCompositeOperation = 'destination-out'; x.beginPath(); x.arc(0, 0, s * 0.28, 0, 7); x.fill(); x.globalCompositeOperation = 'source-over'; }
  // 'ficha' (piel casino): fichas de apuesta con muescas blancas y algún dado
  function ficha(x, s, c) { x.beginPath(); x.arc(0, 0, s, 0, 7); x.fill(); x.fillStyle = '#fffaf0'; for (let i = 0; i < 6; i++) { x.save(); x.rotate(i * Math.PI / 3); x.fillRect(-s * 0.18, -s, s * 0.36, s * 0.32); x.restore(); } x.beginPath(); x.arc(0, 0, s * 0.5, 0, 7); x.fill(); x.fillStyle = c; x.beginPath(); x.arc(0, 0, s * 0.36, 0, 7); x.fill(); }
  // 'estrella' (piel noche): estrellitas de cinco puntas y alguna letra coreana (별 estrella, 달 luna)
  // 'fe' (piel apostoles): el pez de los primeros cristianos (ἰχθύς), estrellitas y letras (Α y Ω, ☧, cruz)
  function ichthys(x, s) { x.beginPath(); x.ellipse(s * 0.15, 0, s * 0.75, s * 0.4, 0, 0, 7); x.fill(); x.beginPath(); x.moveTo(-s * 0.45, 0); x.lineTo(-s * 1.05, -s * 0.45); x.lineTo(-s * 1.05, s * 0.45); x.closePath(); x.fill(); }
  function estrella5(x, s) { x.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? s * 0.45 : s; x.lineTo(Math.cos(a) * r, Math.sin(a) * r); } x.closePath(); x.fill(); }
  // 'barrio' (piel hip hop): discos de vinilo, estrellas de grafiti con borde negro y rayos
  function vinilo(x, s, c) { x.fillStyle = '#15131c'; x.beginPath(); x.arc(0, 0, s, 0, 7); x.fill(); x.strokeStyle = 'rgba(255,255,255,.28)'; x.lineWidth = 0.7; x.beginPath(); x.arc(0, 0, s * 0.72, 0, 7); x.stroke(); x.fillStyle = c; x.beginPath(); x.arc(0, 0, s * 0.42, 0, 7); x.fill(); x.fillStyle = '#15131c'; x.beginPath(); x.arc(0, 0, s * 0.1, 0, 7); x.fill(); }
  function piezaBarrio(x, k, c) {
    if (k === 0) { vinilo(x, 7, c); return; }
    x.lineWidth = 2; x.strokeStyle = '#15131c'; x.fillStyle = c;
    if (k === 1) { x.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? 3 : 7; x.lineTo(Math.cos(a) * r, Math.sin(a) * r); } x.closePath(); }
    else { x.beginPath(); [[2, -8], [-5, 1], [-1, 1], [-2, 8], [5, -2], [1, -2]].forEach(([a, b]) => x.lineTo(a, b)); x.closePath(); }
    x.stroke(); x.fill();
  }
  function dado(x, s) { x.fillStyle = '#fffaf0'; x.fillRect(-s, -s, 2 * s, 2 * s); x.fillStyle = '#1d2632'; [[-0.5, -0.5], [0, 0], [0.5, 0.5]].forEach(([a, b]) => { x.beginPath(); x.arc(a * s, b * s, s * 0.2, 0, 7); x.fill(); }); }
  function fiesta(titulo, sub) {
    const bailan = BAILAN();
    if (!bailan.length) { toast(titulo, 'trofeo'); return; }
    if (fiestaViva) fiestaViva();
    const quieto = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
    const cv = el('canvas'), capa = el('div', { class: 'fiesta' }, cv, el('div', { class: 'globo-fiesta' }, el('b', {}, titulo), sub ? el('span', {}, sub) : null));
    document.body.append(capa);
    const x = cv.getContext('2d'), dpr = Math.min(2, window.devicePixelRatio || 1), Wv = innerWidth, Hv = innerHeight;
    cv.width = Wv * dpr; cv.height = Hv * dpr; x.setTransform(dpr, 0, 0, dpr, 0, 0); x.imageSmoothingEnabled = false;
    const COL = G.confeti || ['#ff9db6', '#c9a8ff', '#9878dc', '#fff0a3', '#9fe0c0', '#a9d0f5', '#ffc7a6'];
    const conf = quieto ? [] : Array.from({ length: 110 }, (_, i) => ({ x: Math.random() * Wv, y: -20 - Math.random() * Hv * 0.7, vy: 1.6 + Math.random() * 2.6, vx: -0.9 + Math.random() * 1.8, r: Math.random() * 6.28, vr: -0.12 + Math.random() * 0.24, c: COL[i % COL.length], f: i % 3 }));
    const t0 = performance.now(), DUR = 3300;
    let vivo = true;
    const cierra = () => { if (!vivo) return; vivo = false; fiestaViva = null; capa.classList.add('fuera'); setTimeout(() => capa.remove(), 400); };
    fiestaViva = cierra;
    const cuadro = ahora => {
      if (!vivo) return;
      const t = ahora - t0;
      x.clearRect(0, 0, Wv, Hv);
      conf.forEach(p => {
        p.x += p.vx; p.y += p.vy; p.r += p.vr;
        x.save(); x.translate(p.x, p.y); x.rotate(p.r); x.fillStyle = p.c;
        if (G.confetiForma === 'simbolo') { x.font = 'bold 15px Georgia, serif'; x.textAlign = 'center'; x.fillText(['∫', 'π', 'Σ', '√', '∞', 'θ', 'dx'][(p.f * 3 + Math.floor(p.x)) % 7], 0, 5); }
        else if (G.confetiForma === 'bits') { x.font = 'bold 14px Consolas, monospace'; x.textAlign = 'center'; x.fillText(['0', '1', '∪', '{ }', 'Σ', 'μ', 'σ'][(p.f * 3 + Math.floor(p.x)) % 7], 0, 5); }
        else if (G.confetiForma === 'ficha') { if (p.f === 0) dado(x, 4.5); else ficha(x, 6.5, p.c); }
        else if (G.confetiForma === 'estrella') { if (p.f === 2) { x.font = 'bold 13px "Malgun Gothic", "Apple SD Gothic Neo", sans-serif'; x.textAlign = 'center'; x.fillText(['별', '♡', '✦', '달'][Math.floor(p.x) % 4], 0, 5); } else estrella5(x, p.f === 0 ? 7 : 4.5); }
        else if (G.confetiForma === 'viga') { if (p.f === 0) { x.fillRect(-5, -4, 10, 2); x.fillRect(-1, -2, 2, 4); x.fillRect(-5, 2, 10, 2); } else if (p.f === 1) { x.beginPath(); for (let i = 0; i < 6; i++) x.lineTo(Math.cos(i * Math.PI / 3) * 4.5, Math.sin(i * Math.PI / 3) * 4.5); x.closePath(); x.fill(); } else { x.font = 'bold 14px Georgia, serif'; x.textAlign = 'center'; x.fillText(['Σ', 'δ', 'kN', 'EI', '∂U', '♪', 'M'][(p.f * 3 + Math.floor(p.x)) % 7], 0, 5); } }
        else if (G.confetiForma === 'circuito') { if (p.f === 0) { x.fillRect(-7, -0.5, 14, 1); x.fillRect(-4, -2.5, 8, 5); } else if (p.f === 1) engrane(x, 6); else { x.font = 'bold 14px Georgia, serif'; x.textAlign = 'center'; x.fillText(['F', 'ω', 'Σ', '⚡', 'μ', 'N', 'a'][(p.f * 3 + Math.floor(p.x)) % 7], 0, 5); } }
        else if (G.confetiForma === 'termico') { if (p.f === 0) { x.beginPath(); x.moveTo(0, -7); x.quadraticCurveTo(5, -1, 3, 3); x.quadraticCurveTo(0, 6, -3, 3); x.quadraticCurveTo(-5, -1, 0, -7); x.fill(); } else if (p.f === 1) { x.beginPath(); x.arc(0, 2, 3.5, 0, 7); x.moveTo(-3.3, 1); x.lineTo(0, -6); x.lineTo(3.3, 1); x.fill(); } else { x.font = 'bold 13px Georgia, serif'; x.textAlign = 'center'; x.fillText(['Nu', 'Re', 'Ra', 'Pr', 'h', 'q', 'ΔT'][(p.f * 3 + Math.floor(p.x)) % 7], 0, 5); } }
        else if (G.confetiForma === 'sakura') { if (p.f === 0) { x.beginPath(); x.ellipse(0, 0, 6, 3.5, 0, 0, 7); x.fill(); x.globalCompositeOperation = 'destination-out'; x.beginPath(); x.moveTo(6.5, -1.5); x.lineTo(3.5, 0); x.lineTo(6.5, 1.5); x.fill(); x.globalCompositeOperation = 'source-over'; } else if (p.f === 1) estrella5(x, 5); else { x.font = 'bold 14px "Yu Gothic", "Meiryo", "MS Gothic", sans-serif'; x.textAlign = 'center'; x.fillText(['力', '夢', '勝', '友', '★', '{}', '技'][(p.f * 3 + Math.floor(p.x)) % 7], 0, 5); } }
        else if (G.confetiForma === 'fe') { if (p.f === 0) ichthys(x, 7); else if (p.f === 1) estrella5(x, 4.5); else { x.font = 'bold 14px Georgia, serif'; x.textAlign = 'center'; x.fillText(['Α', 'Ω', '✝', '☧', '✦', '♡', 'Ω'][Math.floor(p.x) % 7], 0, 5); } }
        else if (G.confetiForma === 'barrio') piezaBarrio(x, p.f, p.c);
        else if (G.confetiForma === 'suelo') { if (p.f === 0) { x.beginPath(); for (let i = 0; i < 7; i++) { const a = i * 0.9, r = 4 + (i % 3); x.lineTo(Math.cos(a) * r, Math.sin(a) * r * 0.8); } x.closePath(); x.fill(); } else if (p.f === 1) { x.beginPath(); x.arc(0, 0, 2.2, 0, 7); x.arc(4, 2, 1.6, 0, 7); x.arc(-3, 3, 1.4, 0, 7); x.fill(); } else { x.font = 'bold 14px Georgia, serif'; x.textAlign = 'center'; x.fillText(['σ', 'φ', 'c', 'N', 'γ', 'q', 'z'][(p.f * 3 + Math.floor(p.x)) % 7], 0, 5); } }
        else if (G.confetiForma === 'agua') { if (p.f === 0) { x.beginPath(); x.moveTo(0, -7); x.quadraticCurveTo(5, 0, 0, 5); x.quadraticCurveTo(-5, 0, 0, -7); x.fill(); } else if (p.f === 1) { x.lineWidth = 2; x.strokeStyle = p.c; x.beginPath(); x.moveTo(-7, 0); x.quadraticCurveTo(-3.5, -4, 0, 0); x.quadraticCurveTo(3.5, 4, 7, 0); x.stroke(); } else { x.font = 'bold 14px Georgia, serif'; x.textAlign = 'center'; x.fillText(['Q', 'n', 'R', 'y', '≈', 'v', 'S'][(p.f * 3 + Math.floor(p.x)) % 7], 0, 5); } }
        else if (G.confetiForma === 'ley') { if (p.f === 0) { x.fillRect(-4, -5, 8, 10); x.fillStyle = 'rgba(27,47,90,.55)'; x.fillRect(-2, -3, 4, 1); x.fillRect(-2, -1, 4, 1); x.fillRect(-2, 1, 3, 1); } else { x.font = 'bold 14px Georgia, serif'; x.textAlign = 'center'; x.fillText(['§', '⚖', 'Art.', '¶', '✓', 'Ley', '§'][(p.f * 3 + Math.floor(p.x)) % 7], 0, 5); } }
        else if (G.confetiForma === 'hoja') { x.beginPath(); x.moveTo(0, -7); x.quadraticCurveTo(6, -1, 0, 7); x.quadraticCurveTo(-6, -1, 0, -7); x.fill(); x.strokeStyle = 'rgba(255,255,255,.55)'; x.lineWidth = 1; x.beginPath(); x.moveTo(0, -5); x.lineTo(0, 6); x.stroke(); }
        else if (p.f === 0) x.fillRect(-4, -2.5, 8, 5); else if (p.f === 1) { x.beginPath(); x.arc(0, 0, 3.5, 0, 7); x.fill(); } else if (G.confetiForma === 'engrane') engrane(x, 6); else corazon(x, 7);
        x.restore();
      });
      const n = bailan.length, esc = Math.max(3, Math.min(7, Math.floor(Wv / (n * 21)))), lado = 16 * esc, hueco = esc * 3;
      const x0 = (Wv - (n * lado + (n - 1) * hueco)) / 2, base = Hv - 18 - lado, entra = Math.min(1, t / 380), sale = Math.max(0, (t - DUR + 400) / 400);
      bailan.forEach((s, k) => {
        const paso = Math.floor(t / 230 + k * 0.5) % 4;
        const nom = paso === 1 ? s + '_baila1' : paso === 3 ? s + '_baila2' : s + '_feliz';
        x.drawImage(PX.img(nom), Math.round(x0 + k * (lado + hueco)), Math.round(base + (paso % 2 ? -3 * esc : 0) + (1 - entra + sale) * (lado + 30)), lado, lado);
      });
      if (t > DUR) { cierra(); return; }
      requestAnimationFrame(cuadro);
    };
    requestAnimationFrame(cuadro);
    setTimeout(cierra, DUR + 600);   // por si la pestaña está oculta y no corre requestAnimationFrame
  }
  window.GUIA_FIESTA = fiesta;

  /* ——— pregunta tipo examen (caso + enunciado + 3 opciones) ——— */
  function pregunta(it, opciones) {
    opciones = opciones || {};
    const caja = el('div', { class: 'pjs' });
    let seguridad = null;   // seguro | dudo | adivino (opcional; ver estudio.js)
    const pinta = () => {
      caja.innerHTML = '';
      caja.className = 'pjs';
      let r = opciones.respuestas ? opciones.respuestas[it.id] : E.q[it.id];
      if (!r && opciones.bloqueada) r = { r: -1, ok: false, omitida: true };
      caja.append(el('div', { class: 'cab' }, el('span', {}, (opciones.numero ? `Pregunta ${opciones.numero}` : 'Pregunta') + (it.tema ? ' · ' + it.tema : '')), el('span', {}, it.nivel || '')));
      if (it.dib) caja.append(el('div', { class: 'dib-preg', html: it.dib }));
      if (it.caso) caja.append(el('div', { class: 'caso', html: '<small>Caso</small>' + it.caso }));
      caja.append(el('div', { class: 'enun', html: '<small>Enunciado</small>' + it.enun }));
      if (!r && !opciones.respuestas && !opciones.bloqueada) caja.append(filaSeguridad(c => { seguridad = c; }));
      const ops = el('div', { class: 'ops' });
      it.ops.forEach((o, i) => {
        const b = el('button', { class: 'op', html: `<span class="l">${LETRA[i]}</span><span>${o}</span>` });
        if (r) {
          if (opciones.ocultar) { if (i === r.r) b.classList.add('elegida'), b.style.borderColor = '#3d7488', b.style.background = '#1f3442'; }
          else { if (i === it.ok) b.classList.add('bien'); else if (i === r.r) b.classList.add('mal'); }
        }
        b.addEventListener('click', () => {
          if (opciones.bloqueada || (r && !opciones.ocultar)) return;
          const nuevo = { r: i, ok: i === it.ok, t: Date.now() };
          if (seguridad && !opciones.respuestas) { nuevo.c = seguridad; nuevo.nota = anotaSeguridad(it, seguridad, nuevo.ok); }
          anota(it, nuevo.ok, opciones.respuestas ? 'sim' : 'quiz');
          if (opciones.respuestas) { opciones.respuestas[it.id] = nuevo; opciones.alResponder && opciones.alResponder(); pinta(); return; }
          E.q[it.id] = nuevo; guarda(); pinta();
          if (nuevo.ok && opciones.alAcertar) opciones.alAcertar();
          if (nuevo.ok) {
            racha++; anotaRacha(racha); vibra(15);
            if (racha === 20) celebra('epica', '🌋 ¡Racha de 20!', frase());
            else if (racha === 10) celebra('fiesta', '☄️ ¡Racha de 10!', frase());
            else if (racha === 3 || racha === 5 || (racha > 10 && racha % 5 === 0)) celebra('salto', `🔥 ¡Racha de ${racha}!`, '+10 pts');
            else celebra('chispa', racha >= 2 ? `¡Racha de ${racha}! +10 pts` : '¡Correcto! +10 pts');
          }
          else { racha = 0; sonido('mal'); vibra([60, 40, 60]); }
          guardaSolo(); pintaChipProgreso();
        });
        ops.append(b);
      });
      caja.append(ops);
      if (r && !opciones.ocultar) {
        caja.classList.add('hecha');
        const reac = el('div', { class: 'reac ' + (r.ok ? 'ok' : 'no') }, PX.cara(r.ok ? masc + '_feliz' : masc + '_piensa', 40),
          el('span', {}, r.ok ? '¡Bien! Por qué cada opción:' : r.omitida ? `No la respondiste. La clave es la ${LETRA[it.ok]}:` : `La clave es la ${LETRA[it.ok]}. Mira por qué:`));
        caja.append(reac);
        if (r.nota) caja.append(el('div', { class: 'nota-seg', html: r.nota }));
        const larga = cuadroSolucion(it, r.r, r.ok);
        if (larga) { reac.remove(); caja.append(el('div', { class: 'just', html: larga })); }
        const j = el('div', { class: 'just' });
        const orden = [it.ok, ...[0, 1, 2, 3].filter(i => i !== it.ok && i < it.ops.length)];
        orden.forEach(i => j.append(el('div', { class: 'j' + (i === it.ok ? ' ok' : '') }, el('b', {}, `${LETRA[i]} · ${i === it.ok ? 'correcta' : 'incorrecta'}`), el('span', { html: (it.j && it.j[i]) || '' }))));
        if (!larga) caja.append(j);
        if (!opciones.respuestas) caja.append(el('div', { class: 'fila' }, el('button', { class: 'btn', onclick: () => { delete E.q[it.id]; guarda(); pinta(); } }, '↺ Intentar de nuevo')));
      }
    };
    pinta();
    return caja;
  }

  function cabWidget(sprite, tipo, titulo, instr) {
    return [el('div', { class: 'wt' }, PX.icono(sprite, 34), el('div', {}, el('b', {}, tipo), el('h4', { html: titulo }))), instr ? el('p', { class: 'instr', html: instr }) : null];
  }
  function completa(b, msg) { if (!E.w[b.id]) { E.w[b.id] = Date.now(); actividad(); guarda(); celebra(b.tipo === 'resuelto' || (BLOQUES_EXTRA[b.tipo] && b.tipo !== 'mision') ? 'chispa' : 'salto', frase(), msg || '¡Juego completado! +15 pts'); } }

  /* ——— animación con deslizadores (anim.js de las guías de estudio; el build lo incluye si hay alguna) ——— */
  function anim(b) {
    const fig = el('figure', { class: 'anim', 'data-anim': b.id },
      el('div', { class: 'vivo' }, el('canvas', { style: `height:${(innerWidth < 600 && b.altoMovil) || b.alto || 320}px` }), el('div', { class: 'controles' })),
      b.pie ? el('figcaption', { html: b.pie }) : null);
    if (b.lado) { fig.classList.add('con-lado'); fig.append(el('div', { class: 'anim-lado', html: b.lado })); }   // la explicación junto al dibujo en pantallas anchas; debajo en el celular
    const w = el('div', { class: 'widget' }, ...cabWidget(b.sprite || 'engrane', 'Animación', b.titulo || 'Muévelo y mira qué pasa', b.instr), fig);
    if (window.registrarAnim && window.AnimMontar) {
      window.registrarAnim(b.id, b.cfg);
      setTimeout(() => window.AnimMontar(fig), 30);   // ya en la página: el canvas tiene tamaño (rAF no corre si la pestaña está oculta)
    }
    return w;
  }

  /* ——— ejemplo resuelto que se destapa paso a paso (intente cada paso antes de verlo) ——— */
  /* Con G.resueltosAbiertos (o b.abierto) el ejemplo se ve completo, como en una guía de matemáticas: la cuenta a la
     izquierda y el porqué a la derecha; el botón «Tapar» lo convierte en práctica paso a paso. b.datos y b.pide
     (opcionales) arman el recuadro «Datos / Piden» antes de la solución. */
  function resuelto(b) {
    const abierto = b.abierto != null ? b.abierto : !!G.resueltosAbiertos;
    const w = el('div', { class: 'widget resuelto' }, ...cabWidget(b.sprite || (abierto ? masc + '_feliz' : 'documento'), b.etq || (abierto ? 'Ejemplo resuelto' : 'Ejemplo resuelto · paso a paso'), b.titulo,
      b.instr || (abierto ? 'A la izquierda va la cuenta; a la derecha, el porqué de cada paso.' : 'Lee el enunciado e intenta cada paso en una hoja antes de destaparlo.')));
    const dib = b.dib ? el('div', { class: 'lam', html: b.dib }) : null;   // dibujo que se va completando: lo marcado con data-p="n" aparece con el paso n
    if (b.enunciado) w.append(el('div', { class: 'enun-res', html: '<small>Enunciado</small>' + b.enunciado }));
    if (b.datos || b.pide) w.append(el('div', { class: 'datos-res' },
      b.datos ? el('div', { html: '<small>Datos</small><ul>' + b.datos.map(d => `<li>${d}</li>`).join('') + '</ul>' }) : null,
      b.pide ? el('div', { html: '<small>Piden</small><ul>' + [].concat(b.pide).map(d => `<li>${d}</li>`).join('') + '</ul>' }) : null));
    const lista = el('ol', { class: 'pasos-res' }), fin = el('div'), fila = el('div', { class: 'fila' });
    let n = abierto || E.w[b.id] ? b.pasos.length : 0, practica = !abierto;
    const btnSig = el('button', { class: 'btn prim', onclick: () => { n = Math.min(b.pasos.length, n + 1); pinta(); } }, 'Ver el siguiente paso');
    const btnTodo = el('button', { class: 'btn', onclick: () => { n = b.pasos.length; pinta(); } }, 'Ver todo');
    const btnTapar = el('button', { class: 'btn', onclick: () => { n = 0; practica = true; pinta(); } }, abierto ? '🙈 Tapar los pasos para practicar' : '↺ Tapar de nuevo');
    const btnListo = el('button', { class: 'btn prim', onclick: () => { completa(b, '¡Ejemplo entendido! +15 pts'); pinta(); } }, '✓ Ya lo entendí');
    if (dib) w.append(dib);
    const pinta = () => {
      if (dib) dib.querySelectorAll('[data-p]').forEach(x => x.classList.toggle('ver', +x.dataset.p <= n));
      lista.innerHTML = '';
      b.pasos.slice(0, n).forEach(p => lista.append(el('li', { class: p.f ? '' : 'solo' }, p.f ? el('div', { class: 'fx', html: p.f }) : null, el('div', { class: 'pq', html: p.t }))));
      if (n < b.pasos.length) lista.append(el('li', { class: 'tapado' }, el('div', { class: 'pq' }, `Paso ${n + 1} de ${b.pasos.length}: inténtalo antes de destaparlo…`)));
      fin.innerHTML = ''; fila.innerHTML = '';
      if (n < b.pasos.length) { fila.append(btnSig, btnTodo); return; }
      if (b.resultado) fin.append(el('div', { class: 'res-final', html: '<b>Resultado</b> ' + b.resultado }));
      if (practica) completa(b, '¡Ejemplo completo! +15 pts');
      if (!E.w[b.id]) fila.append(btnListo);
      fila.append(btnTapar);
    };
    pinta();
    w.append(lista, fin, fila);
    return w;
  }

  /* ——— parcial de desarrollo: puntos en papel con reloj; luego se destapa cada solución y se autocalifica ——— */
  function desarrollo(b) {
    const min = b.minutos || 90;
    const nota = E.w[b.id + '-nota'] || {};
    const w = el('div', { class: 'widget desarrollo' }, ...cabWidget(b.sprite || 'reloj', 'Parcial de desarrollo · en papel', b.titulo || `${b.puntos.length} puntos · ${min} min`,
      b.instr || 'Resuelve todos los puntos en una hoja, con el procedimiento completo y sin calculadora si el parcial no la deja. Cuando acabes (o se acabe el tiempo), destapa cada solución y califícate.'));
    const reloj = el('span', { class: 'reloj' }, `${min}:00`), resumen = el('div', { class: 'resultado' });
    let h = null;
    const arranca = () => {
      clearInterval(h); const fin = Date.now() + min * 60000;
      h = setInterval(() => { const s = Math.max(0, Math.round((fin - Date.now()) / 1000)); reloj.textContent = `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; reloj.classList.toggle('poco', s < 600); if (!s) { clearInterval(h); toast('¡Se acabó el tiempo! Destapa y califícate.', 'reloj'); } }, 1000);
    };
    const calcula = () => {
      const hechos = b.puntos.filter((_, i) => nota[i] != null);
      if (!hechos.length) { resumen.innerHTML = ''; return; }
      const sobre = b.puntos.reduce((s, p, i) => s + (p.valor || 1) * (nota[i] || 0), 0);
      const base = hechos.reduce((x, p) => x + (p.valor || 1), 0), n5 = (sobre / base * 5).toFixed(1).replace('.', ',');
      resumen.innerHTML = `<b>Nota estimada: ${n5} / 5</b> (${hechos.length} de ${b.puntos.length} puntos calificados)`;
      if (hechos.length === b.puntos.length) completa(b, `¡Parcial de desarrollo calificado: ${n5}! +15 pts`);
    };
    w.append(el('div', { class: 'fila' }, reloj, el('button', { class: 'btn oro', onclick: arranca }, `▶ Empezar (${min} min)`)));
    b.puntos.forEach((p, i) => {
      const r = resuelto(Object.assign({ id: `${b.id}-p${i + 1}`, abierto: false, etq: `Punto ${i + 1}` + (p.valor ? ` · ${p.valor} %` : '') }, p));
      const notas = el('div', { class: 'fila autonota' }, el('span', {}, '¿Cómo te fue?'),
        ...[[1, '✓ Bien'], [0.5, '½ A medias'], [0, '✗ Mal']].map(([v, t]) => el('button', { class: 'btn' + (nota[i] === v ? ' prim' : ''), onclick: e => {
          nota[i] = v; E.w[b.id + '-nota'] = nota; guarda(); [...notas.querySelectorAll('button')].forEach(x => x.classList.remove('prim')); e.target.classList.add('prim'); calcula(); } }, t)));
      r.append(notas); w.append(r);
    });
    w.append(resumen); calcula();
    return w;
  }

  /* ================================ GUÍAS DE PROGRAMACIÓN ================================
     window.CODIGO y window.TRAZAS los genera build.py desde <proyecto>/codigo/ (ver codigo.py). */
  const escH = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  const md = s => escH(s).replace(/`([^`]+)`/g, '<code>$1</code>').replace(/\*\*([^*]+)\*\*/g, '<b>$1</b>');
  const KW = new Set('def class return if elif else while for in not and or is import from pass break continue try except finally raise with as lambda yield global nonlocal'.split(' '));
  const FN = new Set('print len range int str float input list dict isinstance super type min max sum abs'.split(' '));
  function resaltar(linea) {
    let out = '', m, tras = '';
    const re = /(#.*$)|("""[^]*?"""|"(?:[^"\\]|\\.)*"?|'(?:[^'\\]|\\.)*'?)|(\b\d+(?:\.\d+)?\b)|([A-Za-z_áéíóúñÁÉÍÓÚÑ]\w*)|(\s+)|([^\s\w])/g;
    while ((m = re.exec(linea))) {
      if (m[1]) out += `<span class="c-com">${escH(m[1])}</span>`;
      else if (m[2]) out += `<span class="c-str">${escH(m[2])}</span>`;
      else if (m[3]) out += `<span class="c-num">${m[3]}</span>`;
      else if (m[4]) {
        const p = m[4];
        if (tras === 'def' || tras === 'class') out += `<span class="c-def">${p}</span>`;
        else if (p === 'self') out += '<span class="c-self">self</span>';
        else if (p === 'None' || p === 'True' || p === 'False') out += `<span class="c-con">${p}</span>`;
        else if (KW.has(p)) out += `<span class="c-kw">${p}</span>`;
        else if (FN.has(p)) out += `<span class="c-fn">${p}</span>`;
        else out += p;
        tras = p; continue;
      } else out += escH(m[0]);
      if (!m[5]) tras = '';
    }
    return out;
  }
  function descargar(nombre, texto) {
    const a = el('a', { href: URL.createObjectURL(new Blob([texto], { type: 'text/x-python' })), download: nombre });
    document.body.append(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 500);
  }
  const fuente = src => (window.CODIGO || {})[src];

  /* Editor con la explicación de cada línea al lado (en celular, se toca la línea y la nota sale debajo). */
  function editor(C, opc) {
    opc = opc || {};
    const ed = el('div', { class: 'editor' + (opc.sinNotas ? ' sin-notas' : '') });
    C.lineas.forEach((l, i) => {
      const nota = opc.sinNotas ? '' : C.notas[i];
      const fila = el('div', { class: 'ln' + (nota ? ' con-nota' : '') }, el('span', { class: 'nl' }, String(opc.reales ? C.reales[i] : i + 1)),
        el('code', { html: resaltar(l) || ' ' }), el('span', { class: 'nota', html: nota ? md(nota) : '' }));
      if (nota) fila.addEventListener('click', () => fila.classList.toggle('abierta'));
      ed.append(fila);
    });
    return ed;
  }
  function codigoW(b) {
    const C = fuente(b.src);
    if (!C) return el('div', { class: 'caja trampa', html: `<b>Falta el código</b><p>${escH(b.src)}</p>` });
    const archivo = b.src.split('#')[0];
    const w = el('div', { class: 'widget codigo-w' }, ...cabWidget(b.sprite || 'pc', 'Código · ' + archivo, b.titulo || '', b.instr || 'A la derecha, el porqué de cada línea. En el celular, toca una línea para ver su nota.'));
    w.append(editor(C, { reales: b.reales }));
    if (b.descargar !== false && fuente(archivo)) w.append(el('div', { class: 'fila' }, el('button', { class: 'btn', onclick: () => descargar(archivo, fuente(archivo).lineas.join('\n') + '\n') }, `⬇ Descargar ${archivo} (para Spyder)`)));
    return w;
  }

  /* Ejecución paso a paso con la memoria dibujada (marcos con sus variables y objetos con sus flechas). */
  function trazaW(b) {
    const T = (window.TRAZAS || {})[b.src];
    if (!T) return el('div', { class: 'caja trampa', html: `<b>Falta la traza</b><p>${escH(b.src)}</p>` });
    const w = el('div', { class: 'widget traza-w' }, ...cabWidget(b.sprite || 'engrane', 'Ejecución paso a paso', b.titulo || '', b.instr || 'Avanza paso a paso: la línea resaltada es la que está por ejecutarse; a la derecha, lo que hay en memoria en ese momento.'));
    const n = T.pasos.length;
    const rango = el('input', { type: 'range', min: '0', max: String(n - 1), value: '0' });
    const info = el('span', { class: 'marcador' });
    const cod = el('div', { class: 'editor traza-cod' }), nota = el('div', { class: 'traza-nota' });
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); svg.classList.add('memoria');
    const consola = el('pre', { class: 'consola' });
    let k = 0, archivoVisto = null;
    const ir2 = j => { k = Math.max(0, Math.min(n - 1, j)); rango.value = k; pinta(); };
    const btn = (t, f, tit) => el('button', { class: 'btn', title: tit, onclick: f }, t);
    const pinta = () => {
      const p = T.pasos[k], lineas = T.codigo[p.a] || [];
      if (archivoVisto !== p.a) {   // cambia el archivo que se ve (el programa o la clase)
        archivoVisto = p.a; cod.innerHTML = '';
        lineas.forEach((l, i) => { if (/^\s*# (>>>|<<<) /.test(l)) return; cod.append(el('div', { class: 'ln', 'data-l': String(i + 1) }, el('span', { class: 'nl' }, String(i + 1)), el('code', { html: resaltar(l) || ' ' }))); });
      }
      cod.querySelectorAll('.ln.actual').forEach(x => x.classList.remove('actual', 'devuelve'));
      const fila = cod.querySelector(`.ln[data-l="${p.l}"]`);
      if (fila) { fila.classList.add('actual'); if (p.ev === 'return') fila.classList.add('devuelve'); cod.scrollTop = Math.max(0, fila.offsetTop - cod.clientHeight / 2); }
      // la nota de esa línea, si el archivo tiene notas #:
      const C = fuente(p.a), i = C ? C.reales.indexOf(p.l) : -1, txt = i >= 0 ? C.notas[i] : '';
      const marco = p.pila[p.pila.length - 1];
      nota.innerHTML = (p.ev === 'return' ? `<b>↩ ${escH(marco ? marco.fn : '')} devuelve ${p.ret && p.ret.v != null ? escH(p.ret.v) : p.ret && p.ret.r ? 'un objeto (#' + p.ret.r + ')' : ''}</b> ` : '') + (txt ? md(txt) : '');
      info.innerHTML = `Paso <b>${k + 1}</b> de ${n} · <code>${escH(p.a)}</code> línea ${p.l}`;
      consola.textContent = p.out || ' ';
      memoria(svg, p);
      if (k === n - 1) completa(b, '¡Traza completa! +15 pts');
    };
    rango.addEventListener('input', () => ir2(+rango.value));
    w.append(el('div', { class: 'traza-controles' }, btn('⏮', () => ir2(0), 'Inicio'), btn('◀', () => ir2(k - 1), 'Paso anterior'), rango, btn('▶', () => ir2(k + 1), 'Paso siguiente'), btn('⏭', () => ir2(n - 1), 'Final')),
      info, el('div', { class: 'traza-cuerpo' }, el('div', {}, cod, nota), el('div', { class: 'traza-mem' }, svg)), el('div', { class: 'consola-t' }, 'Lo que se ha impreso'), consola);
    if (T.cortada) w.append(el('p', { class: 'instr' }, 'La traza se cortó en el paso ' + n + ' (es muy larga).'));
    w.tabIndex = 0;
    w.addEventListener('keydown', e => { if (e.key === 'ArrowRight') ir2(k + 1); if (e.key === 'ArrowLeft') ir2(k - 1); });
    setTimeout(pinta, 0);
    return w;
  }
  /* Dibujo de la memoria: marcos a la izquierda; objetos a la derecha. Una cadena de .next se acomoda en fila. */
  function memoria(svg, p) {
    const NS = 'http://www.w3.org/2000/svg', H = p.heap;
    while (svg.firstChild) svg.firstChild.remove();
    const mk = (tag, at, txt) => { const e = document.createElementNS(NS, tag); for (const k in at) e.setAttribute(k, at[k]); if (txt != null) e.textContent = txt; svg.append(e); return e; };
    const defs = mk('defs', {}); const mar = document.createElementNS(NS, 'marker');
    [['id', 'punta'], ['viewBox', '0 0 10 10'], ['refX', '9'], ['refY', '5'], ['markerWidth', '7'], ['markerHeight', '7'], ['orient', 'auto-start-reverse']].forEach(([a, v]) => mar.setAttribute(a, v));
    const pt = document.createElementNS(NS, 'path'); pt.setAttribute('d', 'M0,0 L10,5 L0,10 z'); pt.setAttribute('class', 'm-flecha-p'); mar.append(pt); defs.append(mar);
    const FW = 150, FH = 22, flechas = [];
    const texto = v => v.v != null ? v.v : '';
    let y = 8;
    p.pila.forEach((fr, fi) => {
      const vars = Object.entries(fr.vars), alto = 24 + vars.length * FH;
      mk('rect', { x: 4, y, width: FW, height: alto, rx: 6, class: 'm-marco' + (fi === p.pila.length - 1 ? ' activo' : '') });
      mk('text', { x: 12, y: y + 16, class: 'm-tit' }, fr.fn);
      vars.forEach(([nom, v], i) => {
        const yy = y + 24 + i * FH + 15;
        mk('text', { x: 14, y: yy, class: 'm-var' }, nom);
        if (v.r) { mk('circle', { cx: FW - 14, cy: yy - 4, r: 4, class: 'm-punto' }); flechas.push([FW - 14, yy - 4, v.r]); }
        else mk('text', { x: FW - 10, y: yy, class: 'm-val', 'text-anchor': 'end' }, texto(v).slice(0, 14));
      });
      y += alto + 10;
    });
    // ubicación de los objetos en una rejilla (columna, fila)
    const pos = {}, ocup = new Set();
    const libre = (c, r) => { while (ocup.has(c + ',' + r)) r++; return r; };
    const refs = o => o.items ? o.items.map((v, i) => [String(i), v]) : Object.entries(o.campos || {});
    const esNodo = o => o && o.campos && 'next' in o.campos;
    const ubicar = (id, c, r) => {
      if (pos[id] || !H[id]) return;
      r = libre(c, r); pos[id] = { c, r }; ocup.add(c + ',' + r);
      const o = H[id];
      refs(o).forEach(([k, v]) => {
        if (!v.r) return;
        if (k === 'next' || k === 'siguiente') ubicar(v.r, c + 1, r);
        else if (esNodo(o)) ubicar(v.r, c, r + 1);       // el dato de un nodo va debajo de él
        else ubicar(v.r, c + 1, r);
      });
    };
    p.pila.forEach(fr => Object.values(fr.vars).forEach(v => { if (v.r) ubicar(v.r, 0, 0); }));
    if (p.ret && p.ret.r) ubicar(p.ret.r, 0, 0);
    // tamaños: listas en celdas horizontales; objetos con un renglón por campo
    const tam = {};
    Object.keys(pos).forEach(id => { const o = H[id]; tam[id] = o.items ? { w: Math.max(80, o.items.length * 34 + 8), h: 50 } : { w: 124, h: 24 + Math.max(1, refs(o).length) * FH }; });
    const anchoCol = [], altoFila = [];
    Object.entries(pos).forEach(([id, q]) => { anchoCol[q.c] = Math.max(anchoCol[q.c] || 0, tam[id].w); altoFila[q.r] = Math.max(altoFila[q.r] || 0, tam[id].h); });
    const X = c => FW + 50 + anchoCol.slice(0, c).reduce((s, a) => s + (a || 124) + 34, 0);
    const Y = r => 8 + altoFila.slice(0, r).reduce((s, a) => s + (a || 40) + 24, 0);
    const caja = {};
    Object.entries(pos).forEach(([id, q]) => {
      const o = H[id], x = X(q.c), yy = Y(q.r), t = tam[id];
      caja[id] = { x, y: yy, w: t.w, h: t.h };
      mk('rect', { x, y: yy, width: t.w, height: t.h, rx: 6, class: 'm-obj' + (esNodo(o) ? ' nodo' : '') });
      mk('text', { x: x + 8, y: yy + 15, class: 'm-tit' }, (o.tipo || '') + '  #' + id);
      if (o.items) {
        o.items.forEach((v, i) => {
          const cx = x + 4 + i * 34;
          mk('rect', { x: cx, y: yy + 22, width: 32, height: 24, class: 'm-celda' });
          mk('text', { x: cx + 16, y: yy + 19, class: 'm-ind', 'text-anchor': 'middle' }, String(i));
          if (v.r) { mk('circle', { cx: cx + 16, cy: yy + 34, r: 4, class: 'm-punto' }); flechas.push([cx + 16, yy + 34, v.r]); }
          else mk('text', { x: cx + 16, y: yy + 39, class: 'm-val', 'text-anchor': 'middle' }, texto(v).slice(0, 4));
        });
      } else refs(o).forEach(([k, v], i) => {
        const yy2 = yy + 24 + i * FH + 15;
        mk('text', { x: x + 8, y: yy2, class: 'm-var' }, k);
        if (v.r) { mk('circle', { cx: x + t.w - 14, cy: yy2 - 4, r: 4, class: 'm-punto' }); flechas.push([x + t.w - 14, yy2 - 4, v.r]); }
        else mk('text', { x: x + t.w - 8, y: yy2, class: 'm-val' + (v.v === 'None' ? ' nada' : ''), 'text-anchor': 'end' }, texto(v).slice(0, 12));
      });
    });
    flechas.forEach(([x1, y1, id]) => {
      const c = caja[id]; if (!c) return;
      const atras = c.x < x1;   // apunta a algo que está a la izquierda o encima: curva por fuera
      const x2 = atras ? c.x + 20 : c.x, y2 = atras ? c.y : c.y + 14;
      const d = atras ? `M${x1},${y1} C${x1 + 40},${y1 - 50} ${x2},${y2 - 40} ${x2},${y2}` : `M${x1},${y1} C${x1 + 30},${y1} ${x2 - 30},${y2} ${x2},${y2}`;
      mk('path', { d, class: 'm-flecha', 'marker-end': 'url(#punta)' });
    });
    const ancho = Math.max(FW + 10, ...Object.values(caja).map(c => c.x + c.w + 10)), alto = Math.max(y, ...Object.values(caja).map(c => c.y + c.h + 10), 60);
    svg.setAttribute('viewBox', `0 0 ${ancho} ${alto}`); svg.setAttribute('width', ancho); svg.setAttribute('height', alto);
  }

  /* Juego: completar los huecos de un código ({{1}}, {{2}}… en el texto; huecos: [{ ops, ok, e }]). */
  function hueco(b) {
    const w = el('div', { class: 'widget' }, ...cabWidget('llave', 'Juego · completa el código', b.titulo, b.instr || 'Escoge lo que va en cada hueco y revisa.'));
    const ed = el('div', { class: 'editor sin-notas' }), sel = [];
    b.codigo.split('\n').forEach((l, i) => {
      const code = el('code');
      l.split(/(\{\{\d+\}\})/).forEach(tr => {
        const m = tr.match(/^\{\{(\d+)\}\}$/);
        if (!m) { code.insertAdjacentHTML('beforeend', resaltar(tr)); return; }
        const h = b.huecos[+m[1] - 1], s = el('select', { class: 'h-sel' }, el('option', { value: '' }, '¿…?'), ...h.ops.map((o, j) => el('option', { value: String(j) }, o)));
        s._h = h; sel.push(s); code.append(s);
      });
      ed.append(el('div', { class: 'ln' }, el('span', { class: 'nl' }, String(i + 1)), code));
    });
    const res = el('div');
    const revisar = () => {
      let bien = 0; res.innerHTML = '';
      sel.forEach((s, i) => {
        const ok = s.value !== '' && +s.value === s._h.ok; s.classList.toggle('ok', ok); s.classList.toggle('mal', !ok && s.value !== '');
        if (ok) bien++;
        else if (s.value !== '') res.append(el('div', { class: 'exp no', html: `✘ <b>Hueco ${i + 1}:</b> ${md(s._h.e || '')}` }));
      });
      if (bien === sel.length) { res.prepend(el('div', { class: 'caja clave', html: `<b>¡Código completo!</b><p>${md(b.cierre || 'Todos los huecos están bien.')}</p>` })); completa(b); }
      else res.prepend(el('div', { class: 'marcador', html: `Bien: <b>${bien}</b> de ${sel.length}` }));
    };
    w.append(ed, el('div', { class: 'fila' }, el('button', { class: 'btn prim', onclick: revisar }, 'Revisar')), res);
    return w;
  }

  /* Juego: encontrar la línea con el error (b.linea, desde 1). */
  function errorW(b) {
    const w = el('div', { class: 'widget' }, ...cabWidget('lupa', 'Juego · encuentra el error', b.titulo, b.instr || 'Este código tiene <b>un</b> error. Toca la línea donde está.'));
    const ed = el('div', { class: 'editor sin-notas cazar' }), res = el('div');
    let fallos = 0, listo = false;
    b.codigo.split('\n').forEach((l, i) => {
      const fila = el('div', { class: 'ln' }, el('span', { class: 'nl' }, String(i + 1)), el('code', { html: resaltar(l) || ' ' }));
      fila.addEventListener('click', () => {
        if (listo) return;
        if (i + 1 === b.linea) { listo = true; fila.classList.add('bien'); res.innerHTML = `<div class="exp ok">✔ <b>¡Ahí está!</b> ${md(b.e)}</div>` + (b.arreglo ? `<div class="editor sin-notas"><div class="ln"><span class="nl">${b.linea}</span><code>${resaltar(b.arreglo)}</code></div></div>` : ''); completa(b); }
        else { fallos++; fila.classList.remove('error'); void fila.offsetWidth; fila.classList.add('error'); res.innerHTML = fallos >= 2 && b.pista ? `<div class="exp no">Pista: ${md(b.pista)}</div>` : ''; }
      });
      ed.append(fila);
    });
    w.append(ed, res);
    return w;
  }

  /* Ejercicio de la escalera: enunciado, salida esperada, plantilla para descargar, pistas y solución probada. */
  function ejercicio(b) {
    const w = el('div', { class: 'widget ejercicio' }, ...cabWidget(b.sprite || 'trofeo', 'Ejercicio · nivel ' + (b.nivel || 1) + ' ' + '★'.repeat(b.nivel || 1), b.titulo, b.tiempo ? `Tiempo sugerido: <b>${b.tiempo} min</b>. Resuélvelo en Spyder antes de mirar la solución.` : 'Resuélvelo en Spyder antes de mirar la solución.'));
    w.append(el('div', { class: 'enun-res', html: '<small>Enunciado</small>' + b.enunciado }));
    if (b.salida) w.append(el('div', { class: 'consola-t' }, 'Salida esperada'), el('pre', { class: 'consola' }, b.salida));
    const P = b.plantilla && fuente(b.plantilla), S = b.solucion && fuente(b.solucion);
    const zona = el('div'), fila = el('div', { class: 'fila' });
    if (P) fila.append(el('button', { class: 'btn', onclick: () => descargar(b.archivo || b.plantilla.split('#')[0], P.lineas.join('\n') + '\n') }, '⬇ Descargar la plantilla .py'));
    let np = 0;
    const bp = el('button', { class: 'btn', onclick: () => { if (np < (b.pistas || []).length) { zona.append(el('div', { class: 'caja truco', html: `<b>Pista ${np + 1}</b><p>${md(b.pistas[np])}</p>` })); np++; if (np === b.pistas.length) bp.disabled = true; } } }, '💡 Ver una pista');
    if ((b.pistas || []).length) fila.append(bp);
    if (S) fila.append(el('button', { class: 'btn', onclick: e => { if (e.currentTarget.dataset.v || confirm('¿Ya lo intentaste en Spyder? La solución se aprende mejor después de pelearla.')) { e.currentTarget.dataset.v = 1; zona.append(editor(S)); e.currentTarget.disabled = true; } } }, '🗝 Ver la solución'));
    fila.append(el('button', { class: 'btn prim', onclick: () => completa(b, '¡Ejercicio resuelto! +15 pts') }, '✓ Lo resolví'));
    w.append(fila, zona);
    return w;
  }

  /* Piel con combate (RPG): un enemigo con vida = número de preguntas del bloque; cada acierto le pega. */
  function combate(b, w) {
    const en = PIEL.enemigos || [{ s: 'calavera', n: 'Bicho' }];
    const idx = G.modulos.findIndex(m => m.bloques.includes(b)), e = en[Math.max(0, idx) % en.length];
    const total = b.items.length;
    let vida = total - b.items.filter(it => E.q[it.id] && E.q[it.id].ok).length;
    const barra = el('i'), cv = PX.icono(e.s, 48), txt = el('span');
    const panel = el('div', { class: 'enemigo' }, cv, el('div', {}, el('b', {}, e.n), el('div', { class: 'vida' }, barra), txt));
    const pinta = () => { barra.style.width = (vida / total * 100) + '%'; txt.textContent = vida > 0 ? `PV ${vida}/${total}` : '¡Derrotado!'; panel.classList.toggle('vencido', vida <= 0); };
    pinta(); w.append(panel);
    return () => { if (vida <= 0) return; vida--; panel.classList.remove('golpe'); void panel.offsetWidth; panel.classList.add('golpe'); pinta(); if (vida === 0) setTimeout(() => fiesta(`¡Derrotaste a ${e.n}!`, `+${total * 10} EXP`), 400); };
  }

  /* ——— bocadillo: el animalito guía del módulo dice algo (presentación, ánimo, un consejo) ——— */
  function bicho(b) {
    const s = b.s || masc, nombre = b.nombre || (PIEL.nombres || {})[s];   // sin s ni nombre: el guía del módulo
    return el('div', { class: 'bocadillo' + (b.clase ? ' ' + b.clase : '') }, PX.icono(s + '_' + (b.cara || 'feliz'), 64),
      el('div', { class: 'dice', html: (nombre ? `<b class="quien">${nombre}</b>` : '') + b.t }));
  }

  /* ——— el escuadrón: tarjetas de los animalitos bailando; cada una lleva a su módulo ——— */
  function squad(b) {
    const w = el('div', { class: 'squad' }), cvs = [];
    b.items.forEach(it => {
      const cv = el('canvas', { width: 16, height: 16, class: 'px' });
      cvs.push([cv, it.s]);
      w.append(el('button', { class: 'miembro', onclick: () => it.m && ir(it.m) }, cv, el('b', {}, it.n), el('span', { html: it.t })));
    });
    let k = 0;
    const baila = () => cvs.forEach(([cv, s], i) => {
      const paso = (k + i) % 4, nom = paso === 1 ? s + '_baila1' : paso === 3 ? s + '_baila2' : s + '_feliz';
      const x = cv.getContext('2d'); x.clearRect(0, 0, 16, 16); x.drawImage(PX.img(PX.sprites[nom] ? nom : s), 0, 0);
    });
    baila();
    const h = setInterval(() => { if (!w.isConnected && k > 3) { clearInterval(h); return; } k++; baila(); }, 300);
    return w;
  }

  /* ——— juego: ordenar los pasos ——— */
  function ordenar(b) {
    const w = el('div', { class: 'widget' }, ...cabWidget('reloj', 'Juego · ordena', b.titulo, b.instr || 'Toca los pasos <b>en el orden correcto</b>. Si te equivocas, el paso tiembla y puedes seguir intentando.'));
    const zona = el('div', { class: 'fichas-ord' }), info = el('div', { class: 'marcador' }), fin = el('div');
    let sig = 0, errores = 0, t0 = 0;
    const iniciar = () => {
      zona.innerHTML = ''; fin.innerHTML = ''; sig = 0; errores = 0; t0 = Date.now(); info.innerHTML = 'Errores: <b>0</b>' + (E.rec[b.id] != null ? ` · Récord: <b>${E.rec[b.id]} s</b>` : '');
      baraja(b.pasos.map((p, i) => ({ p, i }))).forEach(({ p, i }) => {
        const f = el('button', { class: 'fo', html: p });
        f.addEventListener('click', () => {
          if (f.classList.contains('puesta')) return;
          if (i === sig) {
            f.classList.remove('error'); f.classList.add('puesta'); f.dataset.n = sig + 1; zona.append(f); sig++;
            const puestas = [...zona.querySelectorAll('.puesta')]; puestas.forEach(x => zona.insertBefore(x, zona.querySelector('.fo:not(.puesta)')));
            if (sig === b.pasos.length) { const seg = Math.round((Date.now() - t0) / 1000), rc = errores ? { nuevo: false } : registraRecord(b.id, seg, true); fin.innerHTML = `<div class="caja clave"><b>¡Orden correcto!</b>${errores ? `Con ${errores} error(es). ` : `Sin errores, en ${seg} s${rc.nuevo ? ' (¡nuevo récord!)' : ''}. `}${b.cierre || ''}</div>`; completa(b); }
          } else { errores++; info.innerHTML = `Errores: <b>${errores}</b>`; f.classList.remove('error'); void f.offsetWidth; f.classList.add('error'); }
        });
        zona.append(f);
      });
    };
    iniciar();
    w.append(zona, el('div', { class: 'fila' }, info, el('button', { class: 'btn', onclick: iniciar }, '↺ Barajar de nuevo')), fin);
    return w;
  }

  /* ——— juego: emparejar ——— */
  function emparejar(b) {
    const w = el('div', { class: 'widget' }, ...cabWidget('llave', 'Juego · empareja', b.titulo, b.instr || 'Toca un elemento de la izquierda y luego su pareja de la derecha.'));
    const col1 = el('div', { class: 'fichas-ord' }), col2 = el('div', { class: 'fichas-ord' }), info = el('div', { class: 'marcador' }), fin = el('div');
    let sel = null, hechos = 0, errores = 0, t0 = 0;
    const iniciar = () => {
      col1.innerHTML = ''; col2.innerHTML = ''; fin.innerHTML = ''; sel = null; hechos = 0; errores = 0; t0 = Date.now(); info.innerHTML = 'Errores: <b>0</b>' + (E.rec[b.id] != null ? ` · Récord: <b>${E.rec[b.id]} s</b>` : '');
      baraja(b.pares.map((p, i) => ({ t: p[0], i }))).forEach(({ t, i }) => {
        const f = el('button', { class: 'fo', html: t });
        f.addEventListener('click', () => { if (f.classList.contains('listo')) return; col1.querySelectorAll('.sel').forEach(x => x.classList.remove('sel')); f.classList.add('sel'); sel = { i, f }; });
        col1.append(f);
      });
      baraja(b.pares.map((p, i) => ({ t: p[1], i }))).forEach(({ t, i }) => {
        const f = el('button', { class: 'fo', html: t });
        f.addEventListener('click', () => {
          if (!sel || f.classList.contains('listo')) return;
          if (sel.i === i || b.pares[sel.i][1] === b.pares[i][1]) {
            f.classList.remove('error'); f.classList.add('listo'); sel.f.classList.add('listo'); sel.f.classList.remove('sel'); sel = null; hechos++;
            if (hechos === b.pares.length) { const seg = Math.round((Date.now() - t0) / 1000), rc = errores ? { nuevo: false } : registraRecord(b.id, seg, true); fin.innerHTML = `<div class="caja clave"><b>¡Todo emparejado!</b>${errores ? `Con ${errores} error(es). ` : `Sin errores, en ${seg} s${rc.nuevo ? ' (¡nuevo récord!)' : ''}. `}${b.cierre || ''}</div>`; completa(b); }
          } else { errores++; info.innerHTML = `Errores: <b>${errores}</b>`; f.classList.remove('error'); void f.offsetWidth; f.classList.add('error'); }
        });
        col2.append(f);
      });
    };
    iniciar();
    w.append(el('div', { class: 'dos-col' }, col1, col2), el('div', { class: 'fila' }, info, el('button', { class: 'btn', onclick: iniciar }, '↺ Empezar de nuevo')), fin);
    return w;
  }

  /* ——— juego: clasificar en cajas ——— */
  function clasificar(b) {
    const w = el('div', { class: 'widget clasif' }, ...cabWidget(b.sprite || 'balanza', 'Juego · clasifica', b.titulo, b.instr || 'Lee cada situación y elige la categoría correcta.'));
    const tarjeta = el('div', { class: 'tarjeta' }), cubos = el('div', { class: 'cubos' }), exp = el('div'), info = el('div', { class: 'marcador' }), sig = el('button', { class: 'btn prim' }, 'Siguiente →');
    let orden = [], k = 0, bien = 0, respondida = false;
    const mostrar = () => {
      exp.innerHTML = ''; exp.className = ''; respondida = false; sig.style.display = 'none';
      if (k >= orden.length) {
        const rc = registraRecord(b.id, bien, false); tarjeta.innerHTML = `<b>Terminó:</b> ${bien} de ${orden.length} correctas.${rc.nuevo ? ' ¡Nuevo récord!' : ''}`; cubos.innerHTML = '';
        if (bien / orden.length >= 0.7) completa(b);
        cubos.append(el('button', { class: 'btn', onclick: iniciar }, '↺ Jugar otra vez')); return;
      }
      const c = orden[k]; tarjeta.innerHTML = c.t; info.innerHTML = `Tarjeta <b>${k + 1}</b> de ${orden.length} · aciertos <b>${bien}</b>`;
      cubos.innerHTML = '';
      b.cubos.forEach((nombre, i) => cubos.append(el('button', { class: 'btn', onclick: () => {
        if (respondida) return; respondida = true;
        const ok = i === c.c; if (ok) bien++;
        exp.className = 'exp ' + (ok ? 'ok' : 'no');
        exp.innerHTML = (ok ? '✔ <b>Correcto.</b> ' : `✘ <b>Era: ${b.cubos[c.c]}.</b> `) + (c.e || '');
        info.innerHTML = `Tarjeta <b>${k + 1}</b> de ${orden.length} · aciertos <b>${bien}</b>`;
        sig.style.display = '';
      } }, nombre)));
    };
    const iniciar = () => { orden = baraja(b.cartas); k = 0; bien = 0; mostrar(); };
    sig.addEventListener('click', () => { k++; mostrar(); });
    iniciar();
    w.append(tarjeta, cubos, exp, el('div', { class: 'fila' }, info, sig));
    return w;
  }

  /* ——— tarjetas de memoria con cajas de Leitner ——— */
  function tarjetas(b, cartasExtra) {
    const cartas = (cartasExtra || b.cartas).map((c, i) => ({ f: c[0], r: c[1], id: c[2] || (b.id + '-' + i) }));
    const w = el('div', { class: 'widget' }, ...cabWidget('documento', 'Repaso · tarjetas', b.titulo || 'Datos exactos', b.instr || 'Lee la pregunta, piensa la respuesta y toca la tarjeta para voltearla. Las que marques <b>«Repasar»</b> vuelven a salir antes.'));
    const carta = el('div', { class: 'carta' }), cajas = el('div', { class: 'cajas-leitner' }), mazo = el('div', { class: 'mazo' });
    let cola = [], actual = null, vistas = 0;
    const caja = c => E.tj[c.id] || 0;
    const armar = () => { cola = baraja(cartas).sort((a, b2) => caja(a) - caja(b2)); };
    const resumen = () => { const n = [0, 0, 0]; cartas.forEach(c => n[Math.min(2, caja(c))]++); cajas.innerHTML = `<span>Nuevas o por repasar: <b>${n[0]}</b></span><span>Casi: <b>${n[1]}</b></span><span>Dominadas: <b>${n[2]}</b></span>`; };
    const siguiente = () => {
      if (!cola.length) armar();
      actual = cola.shift(); carta.classList.remove('vuelta');
      carta.innerHTML = ''; carta.append(el('div', { class: 'in' }, el('div', { class: 'cara fr', html: '<small>Pregunta</small><div>' + actual.f + '</div>' }), el('div', { class: 'cara re', html: '<small>Respuesta</small><div>' + actual.r + '</div>' })));
      resumen();
    };
    carta.addEventListener('click', () => carta.classList.toggle('vuelta'));
    const marcar = sabe => {
      E.tj[actual.id] = sabe ? Math.min(3, caja(actual) + 1) : 0; vistas++;
      if (!sabe) cola.splice(Math.min(3, cola.length), 0, actual);
      if (vistas >= Math.min(cartas.length, 10)) completa(b, '¡Repaso hecho! +15 pts');
      guarda(); siguiente();
    };
    armar(); siguiente();
    mazo.append(carta, el('div', { class: 'fila' }, el('button', { class: 'btn', onclick: () => marcar(false) }, '↺ Repasar'), el('button', { class: 'btn prim', onclick: () => marcar(true) }, '✔ Lo sabía')), cajas);
    w.append(mazo);
    return w;
  }

  /* ——— juego: escala Likert (competencias comportamentales) ——— */
  function likert(b) {
    const w = el('div', { class: 'widget' }, ...cabWidget('escudo', 'Entrenamiento · escala', b.titulo, b.instr));
    const OPC = ['Totalmente en desacuerdo', 'En desacuerdo', 'De acuerdo', 'Totalmente de acuerdo'];
    const lista = el('div');
    const resp = E.lk[b.id] || {};
    b.items.forEach((it, i) => {
      const caja = el('div', { class: 'lk' + (resp[i] != null ? ' vista' : '') });
      caja.append(el('div', { class: 'af', html: `<b>${i + 1}.</b> ${it.a}` }));
      const esc = el('div', { class: 'esc' });
      OPC.forEach((o, j) => {
        const bt = el('button', { class: resp[i] === j ? 'sel' : '' }, o);
        bt.addEventListener('click', () => {
          resp[i] = j; E.lk[b.id] = resp; guarda();
          esc.querySelectorAll('button').forEach(x => x.classList.remove('sel')); bt.classList.add('sel'); caja.classList.add('vista');
          if (Object.keys(resp).length === b.items.length) completa(b, '¡Entrenamiento completo! +15 pts');
        });
        esc.append(bt);
      });
      caja.append(esc, el('div', { class: 'fb', html: `<b style="color:var(--violeta)">${it.c}</b> — ${it.fb}` }));
      lista.append(caja);
    });
    w.append(lista);
    return w;
  }

  /* ——— respuestas escritas (como el examen SiDExH, donde se escribe el valor): enteros, decimales con coma o punto,
     fracciones a/b y signo menos tipográfico. r puede ser un número o una lista de números aceptados. Sin tol: exacto
     para enteros y hasta 2 decimales redondeados para los demás. ——— */
  function leeNum(s) {
    s = String(s).trim().replace(/[−–]/g, '-').replace(/[\s$%°]+/g, '');
    if (/^[+-]?[1-9]\d{0,2}(\.\d{3})+(,\d+)?$/.test(s)) s = s.replace(/\./g, '');   // 60.300 y 1.500,5: el punto separa miles
    s = s.replace(/,/g, '.');
    const f = /^([+-]?\d+(?:\.\d+)?)\/([+-]?\d+(?:\.\d+)?)$/.exec(s);
    if (f) return +f[2] === 0 ? NaN : +f[1] / +f[2];
    return /^[+-]?(\d+\.?\d*|\.\d+)$/.test(s) ? +s : NaN;
  }
  function cuadroSolucion(it, dio, ok) { return it.pasos && window.SOLU ? window.SOLU(it, dio, ok) : ''; }   // solución larga: it.pasos = [[explicación, fórmula], …], it.dsol = dibujo
  function numOk(s, r, tol) {
    const v = leeNum(s); if (isNaN(v)) return false;
    const con = String(s).trim().replace(/[−–]/g, '-'), w = /^[+-]?\d+\.\d{3}$/.test(con) ? +con : v;   // «8.485» también puede ser un decimal escrito con punto
    return [].concat(r).some(x => Math.min(Math.abs(v - x), Math.abs(w - x)) <= (tol != null ? tol : Number.isInteger(x) ? 1e-9 : 0.0051));
  }
  /* it.simple: piden la fracción simplificada. Si vale lo mismo pero se puede reducir, se avisa y no cuenta como fallo. */
  const MOLDE_SIMPLE = 'Vale lo mismo, pero todavía se puede simplificar.';
  function sinReducir(it, s) {
    const f = it.simple && /^-?(\d+)\/(\d+)$/.exec(String(s).replace(/[−–]/g, '-').replace(/\s+/g, '')); if (!f) return false;
    let a = +f[1], b = +f[2]; while (b) [a, b] = [b, a % b]; return a > 1 && numOk(s, it.r, it.tol);
  }
  /* El teclado numérico del celular no trae ni el menos ni la barra: si la respuesta los usa, se abre el completo. */
  const teclado = it => ([].concat(it.r).some(x => x < 0) || /[\/−-]/.test(it.rt || '') ? 'text' : 'decimal');
  function muestraNum(r) {
    const una = x => { if (Number.isInteger(x)) return String(x).replace('-', '−'); for (let d = 2; d <= 64; d++) if (Math.abs(x * d - Math.round(x * d)) < 1e-9) return `${Math.round(x * d)}/${d}`.replace('-', '−'); return String(Math.round(x * 100) / 100).replace('.', ',').replace('-', '−'); };
    return [].concat(r).map(una).join(' o ');
  }

  /* ——— hoja de respuesta corta tipo examen: b.puntos = [{ enun, items: [{ p, r, tol?, rt?, sol, tema? }] }], b.minutos?
     Cada inciso se revisa solo (✓) o todos con «Calificar»; al calificar da la nota sobre 5 y deja ver cada solución.
     Con minutos, el reloj califica solo al llegar a cero. ——— */
  function respuesta(b) {
    const w = el('div', { class: 'widget hoja-resp' }, ...cabWidget(b.sprite || 'documento', b.minutos ? 'Examen con reloj' : 'Escribe la respuesta', b.titulo || 'Escribe el valor', b.instr || 'Como en el examen: resuelve en tu hoja y escribe solo el valor (entero, decimal o fracción como 3/4). Revisa cada inciso con ✓ o todos con «Calificar».'));
    const todos = [], cuerpo = el('div', { class: 'resp-puntos' }), res = el('div', { class: 'resultado' });
    let n = 0, calificado = false, h = null;
    b.puntos.forEach((pt, i) => {
      const caja = el('div', { class: 'resp-punto' }, el('div', { class: 'resp-enun', html: `<b>${i + 1}.</b> ${pt.enun}` }));
      pt.items.forEach((it, j) => {
        it.id = it.id || `${b.id}-${i + 1}${'abcdefgh'[j]}`; it.tema = it.tema || pt.tema || b.tema;
        const inp = el('input', { type: 'text', inputmode: teclado(it), autocomplete: 'off', placeholder: 'valor' }), marca = el('span', { class: 'resp-marca' });
        const sol = el('div', { class: 'resp-sol', html: `<b>Respuesta: ${it.rt || muestraNum(it.r)}.</b> ${it.sol || ''}` }); sol.hidden = true;
        const ver = el('button', { class: 'btn mini', onclick: () => { sol.hidden = !sol.hidden; } }, 'Ver solución'); ver.hidden = true;
        const revisa = (cuenta) => {
          if (!inp.value.trim()) { marca.textContent = cuenta ? '— sin responder' : ''; marca.className = 'resp-marca'; ver.hidden = !cuenta; return false; }
          if (sinReducir(it, inp.value)) { marca.textContent = MOLDE_SIMPLE; marca.className = 'resp-marca'; return false; }
          const ok = numOk(inp.value, it.r, it.tol);
          marca.textContent = isNaN(leeNum(inp.value)) ? '¿número?' : ok ? '✔' : '✘'; marca.className = 'resp-marca ' + (ok ? 'bien' : 'mal');
          const larga = cuadroSolucion(it, inp.value, ok); if (larga) sol.innerHTML = larga;
          ver.hidden = false; if (cuenta && larga && !ok) sol.hidden = false;   // al fallar, la solución se abre sola
          if (cuenta && !it.contado) { it.contado = 1; if (typeof anota === 'function') anota(it, ok, 'quiz'); }
          return ok;
        };
        inp.addEventListener('keydown', e => { if (e.key === 'Enter') revisa(true); });
        const fila = el('div', { class: 'resp-item' }, el('div', { class: 'resp-p', html: `<span class="l">(${'abcdefgh'[j]})</span> ${it.p}` }),
          el('div', { class: 'resp-campo' }, inp, el('button', { class: 'btn mini', onclick: () => revisa(true) }, '✓'), marca, ver), sol);
        caja.append(fila); todos.push({ revisa, inp }); n++;
      });
      cuerpo.append(caja);
    });
    const califica = () => {
      clearInterval(h); calificado = true;
      const bien = todos.filter(x => x.revisa(true)).length, nota = 5 * bien / n;
      res.innerHTML = `<div class="grande">${bien}/${n} · nota ${nota.toFixed(1).replace('.', ',')}</div><div class="paso">${nota >= 4 ? '¡Muy bien! Repasa las ✘ con su solución.' : nota >= 3 ? 'Pasaste. Mira las ✘: cada una tiene su solución completa.' : 'Abre la solución de cada ✘, rehaz el inciso en tu hoja y vuelve a intentarlo.'}</div>`;
      if (!E.w[b.id] && bien >= Math.ceil(n * 0.6)) completa(b, '¡Hoja aprobada! +15 pts');
    };
    const reloj = el('span', { class: 'resp-reloj' });
    const fila = el('div', { class: 'fila' }, el('button', { class: 'btn prim', onclick: califica }, '📝 Calificar'),
      el('button', { class: 'btn', onclick: () => { todos.forEach(x => { x.inp.value = ''; x.inp.disabled = false; }); b.puntos.forEach(pt => pt.items.forEach(it => { delete it.contado; })); w.querySelectorAll('.resp-marca').forEach(m => { m.textContent = ''; m.className = 'resp-marca'; }); w.querySelectorAll('.resp-sol').forEach(s => { s.hidden = true; }); w.querySelectorAll('.resp-campo .btn.mini:last-child').forEach(v => { v.hidden = true; }); res.innerHTML = ''; } }, '↺ Borrar'));
    if (b.minutos) fila.prepend(el('button', { class: 'btn oro', onclick: ev => {
      ev.target.disabled = true; let s = b.minutos * 60;
      const pinta = () => { reloj.textContent = `⏱ ${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; };
      pinta(); h = setInterval(() => { if (!w.isConnected) return clearInterval(h); s--; pinta(); if (s <= 0) { califica(); reloj.textContent = '⏱ ¡Tiempo!'; } }, 1000);
    } }, `▶ Empezar (${b.minutos} min)`), reloj);
    w.append(cuerpo, fila, res);
    return w;
  }

  /* ——— calculadora de remontada: b.evals = [{ n, peso (%) }], b.meta (3,0 por defecto). Se escriben las notas que ya
     hay; con las que faltan en blanco, dice qué promedio hace falta en ellas para llegar a la meta. ——— */
  function remontada(b) {
    const meta0 = b.meta || 3, clave = (G.claveGuardado || 'guia') + '-notas';
    let gu = {}; try { gu = JSON.parse(localStorage.getItem(clave) || '{}'); } catch (e) {}
    const w = el('div', { class: 'widget' }, ...cabWidget(b.sprite || 'trofeo', 'Herramienta · calcula', b.titulo || '¿Cuánto necesito?', b.instr || 'Notas de 0 a 5; en blanco, las que faltan.'));
    const f = el('div', { class: 'calc' }), res = el('div', { class: 'resultado' });
    const ins = b.evals.map((ev, i) => { const inp = el('input', { type: 'number', min: '0', max: '5', step: '0.1', placeholder: 'falta', value: gu[i] != null ? gu[i] : (ev.v != null ? ev.v : '') }); f.append(el('label', {}, `${ev.n} (${ev.peso} %)`, inp)); return inp; });
    const meta = el('input', { type: 'number', min: '0', max: '5', step: '0.1', value: gu.meta || meta0 }); f.append(el('label', {}, 'Meta (nota final)', meta));
    const num = v => (Math.round(v * 100) / 100).toFixed(2).replace('.', ',');
    const calcula = () => {
      let hecho = 0, pesoH = 0, pesoF = 0; const faltan = [];
      ins.forEach((inp, i) => { const v = inp.value === '' ? null : Math.min(5, Math.max(0, +inp.value)); gu[i] = inp.value === '' ? null : inp.value; if (v == null) { pesoF += b.evals[i].peso; faltan.push(b.evals[i].n); } else { hecho += v * b.evals[i].peso / 100; pesoH += b.evals[i].peso; } });
      gu.meta = meta.value; try { localStorage.setItem(clave, JSON.stringify(gu)); } catch (e) {}
      const M = +meta.value || meta0, falta = M - hecho, nec = pesoF ? falta / (pesoF / 100) : null;
      let txt;
      if (!pesoF) txt = `<div class="grande">${num(hecho)}</div><div class="paso">• Nota final con todo: ${hecho >= M ? '¡meta lograda! 🎉' : 'no llega a la meta.'}</div>`;
      else if (nec <= 0) txt = `<div class="grande">¡Ya la tienes! 🎉</div><div class="paso">• Con lo que llevas (${num(hecho)} de ${num(M)}) ya llegas, aunque saques 0 en lo que falta.</div>`;
      else if (nec > 5) txt = `<div class="grande">${num(nec)} 😬</div><div class="paso">• Haría falta más de 5,0 en ${faltan.join(', ')}: con esas notas no se llega a ${num(M)}. Si hay supletorio o habilitación, esa es la vía.</div>`;
      else txt = `<div class="grande">${num(nec)}</div><div class="paso">• Es el <b>promedio ponderado</b> que necesitas en ${faltan.join(', ')} (${pesoF} % de la nota) para llegar a ${num(M)}.</div><div class="paso">• Llevas ${num(hecho)} de ${num(M)} (sobre el ${pesoH} % ya calificado); te faltan ${num(falta)} puntos.</div>`;
      res.innerHTML = txt;
    };
    [...ins, meta].forEach(i => i.addEventListener('input', calcula));
    w.append(f, res); calcula();
    return w;
  }

  /* ——— calculadora de sanciones tributarias ——— */
  function calc(b) {
    const w = el('div', { class: 'widget' }, ...cabWidget('moneda', 'Herramienta · calcule', b.titulo || 'Calculadora de sanciones tributarias', b.instr || 'Cambie los datos y vea cómo se arma la sanción paso a paso. Úsela para entender la lógica, no para memorizar cifras.'));
    const UVT = b.uvt || 52374;
    const f = el('div', { class: 'calc' });
    const campo = (et, inp) => el('label', {}, et, inp);
    const tipo = el('select', {}, ...[['ext', 'Extemporaneidad (art. 641)'], ['ext2', 'Extemporaneidad después del emplazamiento (art. 642)'], ['cor1', 'Corrección voluntaria (art. 644 num. 1)'], ['cor2', 'Corrección después del emplazamiento para corregir (art. 644 num. 2)'], ['inex', 'Inexactitud (art. 648) y sus reducciones']].map(([v, t]) => el('option', { value: v }, t)));
    const base = el('input', { type: 'number', value: '20000000', step: '100000' });
    const meses = el('input', { type: 'number', value: '3', min: '1', step: '1' });
    const red = el('select', {}, el('option', { value: '1' }, 'Sin reducción'), el('option', { value: '0.25' }, 'Acepta en la respuesta al requerimiento (art. 709: ¼)'), el('option', { value: '0.5' }, 'Acepta al recibir la liquidación de revisión (art. 713: ½)'));
    const lMeses = campo('Meses o fracción de retardo', meses), lRed = campo('¿Acepta los hechos?', red);
    f.append(campo('Tipo de sanción', tipo), campo('Base: impuesto a cargo / mayor valor / diferencia (en pesos)', base), lMeses, lRed);
    const res = el('div', { class: 'resultado' });
    const fmt = n => '$' + Math.round(n).toLocaleString('es-CO');
    const calcula = () => {
      const t = tipo.value, B = +base.value || 0, M = Math.max(1, Math.ceil(+meses.value || 1)), R = +red.value;
      lMeses.style.display = t.startsWith('ext') ? '' : 'none'; lRed.style.display = t === 'inex' ? '' : 'none';
      let v = 0, pasos = [];
      if (t === 'ext') { const tope = B; v = Math.min(B * 0.05 * M, tope); pasos = [`5 % × ${M} mes(es) × ${fmt(B)} = ${fmt(B * 0.05 * M)}`, `Tope: 100 % del impuesto = ${fmt(tope)}`]; }
      if (t === 'ext2') { const tope = B * 2; v = Math.min(B * 0.10 * M, tope); pasos = [`10 % × ${M} mes(es) × ${fmt(B)} = ${fmt(B * 0.10 * M)}`, `Tope: 200 % del impuesto = ${fmt(tope)}`]; }
      if (t === 'cor1') { v = B * 0.10; pasos = [`10 % del mayor valor a pagar: ${fmt(B)} × 10 %`]; }
      if (t === 'cor2') { v = B * 0.20; pasos = [`20 % del mayor valor a pagar: ${fmt(B)} × 20 %`]; }
      if (t === 'inex') { v = B * 1.0 * R; pasos = [`100 % de la diferencia entre lo liquidado por la DIAN y lo declarado: ${fmt(B)}`, R < 1 ? `Reducida a ${R === 0.25 ? 'la cuarta parte (art. 709)' : 'la mitad (art. 713)'}: × ${R}` : 'Sin aceptar los hechos no hay reducción.']; }
      const min = 10 * UVT;
      if (v < min) { pasos.push(`Queda por debajo de la sanción mínima: 10 UVT = ${fmt(min)} (art. 639), así que se cobra la mínima.`); v = min; }
      res.innerHTML = `<div class="grande">${fmt(v)}</div>` + pasos.map(p => `<div class="paso">• ${p}</div>`).join('') + `<div class="paso" style="margin-top:6px;color:var(--tenue)">UVT de 2026: ${fmt(UVT)}. Los intereses de mora se cobran aparte (art. 641 inc. 2).</div>`;
      if (!E.w[b.id] && +base.value !== 20000000) completa(b, '¡Calculadora usada! +15 pts');
    };
    [tipo, base, meses, red].forEach(x => x.addEventListener('input', calcula));
    calcula();
    w.append(f, res);
    return w;
  }

  /* ——— plan de estudio por días ——— */
  function plan(b) {
    const w = el('div', { class: 'widget' }, ...cabWidget('trofeo', 'Plan · marca lo hecho', b.titulo, b.instr));
    const rej = el('div', { class: 'plan' });
    const hoy = new Date(); hoy.setHours(0, 0, 0, 0);
    b.dias.forEach((d, i) => {
      const fecha = new Date(d.f + 'T00:00:00');
      const c = el('label', { class: 'dia' + (E.plan[i] ? ' hecho' : '') + (+fecha === +hoy ? ' hoy' : '') });
      const ch = el('input', { type: 'checkbox' }); ch.checked = !!E.plan[i];
      ch.addEventListener('change', () => { E.plan[i] = ch.checked; c.classList.toggle('hecho', ch.checked); guarda(); });
      c.append(ch, el('div', {}, el('div', { class: 'f' }, fecha.toLocaleDateString('es-CO', { weekday: 'short', day: 'numeric', month: 'short' })), el('div', { class: 't', html: d.t })));
      rej.append(c);
    });
    w.append(rej);
    return w;
  }

  /* ——— simulacro cronometrado ——— */
  function simulacro(b) {
    const w = el('div', { class: 'sim' });
    const items = (G.simulacro || []).filter(x => (!b.filtro || x.nivel === b.filtro) && (!b.excluir || x.nivel !== b.excluir));
    const inicio = () => {
      w.className = 'sim'; w.innerHTML = '';
      const minutos = el('select', {}, ...[[items.length * 2, `${items.length * 2} min (2 min por pregunta, ritmo real)`], [Math.round(items.length * 1.5), `${Math.round(items.length * 1.5)} min (ritmo exigente)`], [0, 'Sin reloj (modo práctica)']].map(([v, t]) => el('option', { value: v }, t)));
      const hist = (E.sim.hist || []).slice(-6).reverse();
      w.append(el('div', { class: 'widget' }, ...cabWidget('trofeo', b.titulo || 'Simulacro final', `${items.length} preguntas tipo examen`, b.instr),
        el('div', { class: 'calc' }, el('label', {}, 'Tiempo', minutos)),
        el('div', { class: 'fila' }, el('button', { class: 'btn oro', onclick: () => corre(+minutos.value) }, '▶ Empezar el simulacro')),
        hist.length ? el('div', { class: 'resultado', html: '<b>Intentos anteriores</b>' + hist.map(h => `<div class="paso">• ${new Date(h.f).toLocaleString('es-CO', { dateStyle: 'medium', timeStyle: 'short' })}: <b style="color:${h.pct >= 70 ? 'var(--verde)' : 'var(--rojo)'}">${h.pct}%</b> (${h.bien}/${h.n})</div>`).join('') }) : null));
    };
    const corre = (minutos, lista) => {
      w.innerHTML = ''; w.className = 'sim';
      const orden = baraja(lista || items), resp = {}, marcas = {};
      let k = 0, fin = minutos ? Date.now() + minutos * 60000 : 0, h = null, terminado = false;
      const reloj = el('span', { class: 'reloj' }), cuenta = el('span', { class: 'marcador' });
      const barra = el('div', { class: 'sim-barra' }, reloj, cuenta, el('button', { class: 'btn oro', onclick: () => { const bt = barra.querySelector('.btn'); if (terminado || bt.dataset.v) return cierra(); bt.dataset.v = 1; bt.textContent = 'Toca otra vez para calificar'; setTimeout(() => { delete bt.dataset.v; bt.textContent = '■ Terminar'; }, 3000); } }, '■ Terminar'));
      const mapa = el('div', { class: 'mapa' }), zona = el('div');
      const pintaMapa = () => {
        mapa.innerHTML = '';
        orden.forEach((it, i) => {
          const r = resp[it.id];
          const cls = terminado ? (r ? (r.ok ? 'bien' : 'mal') : '') : (r ? 'r' : '');
          mapa.append(el('button', { class: `${cls} ${marcas[i] ? 'm' : ''} ${i === k ? 'ac' : ''}`, onclick: () => { k = i; pinta(); } }, String(i + 1)));
        });
        cuenta.innerHTML = `Respondidas <b>${Object.keys(resp).length}</b> de ${orden.length}`;
      };
      const pinta = () => {
        zona.innerHTML = '';
        const it = orden[k];
        zona.append(pregunta(it, { respuestas: resp, numero: k + 1, ocultar: !terminado, bloqueada: terminado, alResponder: () => { pintaMapa(); } }));
        zona.append(el('div', { class: 'fila' },
          el('button', { class: 'btn', onclick: () => { if (k > 0) { k--; pinta(); } } }, '← Anterior'),
          el('button', { class: 'btn', onclick: () => { marcas[k] = !marcas[k]; pintaMapa(); } }, marcas[k] ? '★ Quitar marca' : '☆ Marcar para revisar'),
          el('button', { class: 'btn prim', onclick: () => { if (k < orden.length - 1) { k++; pinta(); } } }, 'Siguiente →')));
        pintaMapa();
        window.scrollTo({ top: w.offsetTop - 70, behavior: 'smooth' });
      };
      const tic = () => {
        if (!fin) { reloj.textContent = '∞ sin reloj'; return; }
        const s = Math.max(0, Math.round((fin - Date.now()) / 1000));
        reloj.textContent = `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
        reloj.classList.toggle('poco', s < 300);
        if (s <= 0) { toast('¡Se acabó el tiempo!', 'reloj'); cierra(); }
      };
      const cierra = () => {
        if (terminado) return; terminado = true; clearInterval(h);
        const n = orden.length, bien = orden.filter(it => resp[it.id] && resp[it.id].ok).length, pct = Math.round(bien / n * 100);
        E.sim.hist = (E.sim.hist || []).concat([{ f: Date.now(), n, bien, pct, filtro: b.filtro }]); guarda();
        const temas = {};
        orden.forEach(it => { const t = it.tema || 'General'; temas[t] = temas[t] || [0, 0]; temas[t][1]++; if (resp[it.id] && resp[it.id].ok) temas[t][0]++; });
        w.className = 'sim revision';
        const res = el('div', { class: 'widget' }, ...cabWidget(pct >= 70 ? 'trofeo' : masc + '_piensa', 'Resultado', `${pct}% · ${bien} de ${n} correctas`,
          pct >= 70 ? (G.notaSimulacro || '¡Por encima del 70 %! Es una buena señal. Abajo verás las que fallaste con su explicación.') : 'Aún por debajo de 70. No te desanimes: abajo verás cada pregunta con su explicación. Repasa los temas con la barra más corta.'));
        const bt = el('div', { class: 'barras-tema' });
        Object.entries(temas).sort((a, b2) => a[1][0] / a[1][1] - b2[1][0] / b2[1][1]).forEach(([t, [x, y]]) => {
          const p = Math.round(x / y * 100);
          bt.append(el('div', { class: 'bt' }, el('span', {}, t), el('div', { class: 'barra' }, el('i', { style: `width:${p}%;background:${p >= 70 ? 'var(--verde)' : p >= 50 ? 'var(--oro)' : 'var(--rojo)'}` })), el('b', {}, `${x}/${y}`)));
        });
        const falladas = orden.filter(it => !(resp[it.id] && resp[it.id].ok));
        res.append(bt, el('div', { class: 'fila' },
          falladas.length ? el('button', { class: 'btn prim', onclick: () => corre(minutos ? falladas.length * 2 : 0, falladas) }, `↻ Repetir solo las ${falladas.length} que fallaste`) : null,
          el('button', { class: 'btn', onclick: inicio }, '↺ Hacer otro simulacro')));
        w.prepend(res);
        if (pct >= 70) setTimeout(() => trofeo(pct), 300);
        reloj.textContent = 'Revisión'; reloj.classList.remove('poco');
        barra.querySelector('.btn').style.display = 'none';
        pinta();
      };
      w.append(barra, mapa, zona);
      pinta(); tic(); h = setInterval(tic, 1000);
    };
    inicio();
    return w;
  }

  /* ——— repaso global: todas las tarjetas de todos los módulos ——— */
  function repasoGlobal() {
    const todas = [];
    G.modulos.forEach(m => m.bloques.forEach(b => { if (b && b.tipo === 'tarjetas') b.cartas.forEach((c, i) => todas.push([c[0], c[1], b.id + '-' + i])); }));
    return tarjetas({ id: 'repaso-global', titulo: `Las ${todas.length} tarjetas de toda la guía`, instr: 'Todas las tarjetas de datos exactos juntas. Salen primero las que no domina.' }, todas);
  }

  /* ================================ JUEGOS VISUALES (2026-10-16) ================================
     raices, armayp, resorte, detective, lluvia, ruleta, ahorcado y album (photocards). Nacieron para la guía de
     Ecuaciones Diferenciales (parcial 2), pero los datos vienen del contenido y sirven en cualquier guía. */
  const fmtN = (v, d) => { const r = Math.round(v * 2) / 2; return (Number.isInteger(r) ? String(r) : r.toFixed(d == null ? 1 : d)).replace('.', ',').replace('-', '−'); };
  const lienzoHD = (cv, alto) => {   // canvas nítido al ancho de su caja
    const dpr = Math.min(2, window.devicePixelRatio || 1), Wc = cv.clientWidth || cv.parentNode.clientWidth || 600;
    cv.width = Wc * dpr; cv.height = alto * dpr; cv.style.height = alto + 'px';
    const x = cv.getContext('2d'); x.setTransform(dpr, 0, 0, dpr, 0, 0); return { x, W: Wc, H: alto };
  };
  const colorV = (n, def) => (getComputedStyle(document.documentElement).getPropertyValue(n).trim() || def);
  function retosW(retos, b, alHecho) {   // lista de retos con palomita; al cumplir todos se completa el bloque
    const ul = el('ul', { class: 'retos' }), hechos = new Set(E.w[b.id + '-retos'] || []);
    const pinta = () => { ul.innerHTML = ''; retos.forEach((r, i) => ul.append(el('li', { class: hechos.has(i) ? 'hecho' : '', html: (hechos.has(i) ? '🌟 ' : '☆ ') + r.t }))); };
    pinta();
    return { ul, prueba: (...a) => {
      let nuevo = false;
      retos.forEach((r, i) => { if (!hechos.has(i) && r.ok(...a)) { hechos.add(i); nuevo = true; toast('¡Reto cumplido! ' + r.t.replace(/<[^>]+>/g, ''), masc + '_feliz'); } });
      if (nuevo) { E.w[b.id + '-retos'] = [...hechos]; guarda(); pinta(); if (hechos.size === retos.length) { completa(b, b.msg || '¡Todos los retos! +15 pts'); alHecho && alHecho(); } }
    } };
  }

  /* ——— Constelación de raíces: dos estrellas en el plano complejo = raíces de m² + pm + q = 0. Se arrastran (con
     imán a medios enteros); si una sale del eje real la otra se vuelve su conjugada. A la derecha, y(x) con y(0)=1 y
     y′(0)=0 y el caso (reales distintas, repetida, complejas). b.retos opcional: [{ t, ok(r) }] con r = {a, b, r1, r2, tipo}. */
  function raices(b) {
    const w = el('div', { class: 'widget juego-raices' }, ...cabWidget(b.sprite || 'estrellita', 'Juego · constelación de raíces', b.titulo || 'Mueve las raíces y mira la solución',
      b.instr || 'Arrastra las estrellas (las raíces de la ecuación auxiliar). En el eje real son raíces reales; si subes una, la otra baja: son <b>complejas conjugadas</b>. Al lado (o debajo, en el celular) se dibuja la solución con <i>y</i>(0) = 1 y <i>y</i>′(0) = 0.'));
    const cv = el('canvas', { class: 'lienzo-juego' }), info = el('div', { class: 'info-raices' });
    let r1 = { re: 1, im: 0 }, r2 = { re: -1, im: 0 }, arr = null;
    const RET = b.retos || [
      { t: 'Que la solución <b>decaiga sin oscilar</b> (sobreamortiguado)', ok: r => r.tipo === 'reales' && r.r1 < 0 && r.r2 < 0 },
      { t: 'Una raíz <b>repetida</b> negativa (amortiguamiento crítico)', ok: r => r.tipo === 'repetida' && r.r1 < 0 },
      { t: 'Que <b>oscile sin crecer ni decaer</b> (raíces imaginarias puras)', ok: r => r.tipo === 'complejas' && r.a === 0 },
      { t: 'Que <b>oscile apagándose</b> (subamortiguado)', ok: r => r.tipo === 'complejas' && r.a < 0 },
      { t: 'Que <b>crezca oscilando</b>', ok: r => r.tipo === 'complejas' && r.a > 0 }];
    const R = retosW(RET, b);
    const estado = () => {
      if (Math.abs(r1.im) > 0) return { tipo: 'complejas', a: r1.re, b: Math.abs(r1.im), r1: r1.re, r2: r1.re };
      if (r1.re === r2.re) return { tipo: 'repetida', a: r1.re, b: 0, r1: r1.re, r2: r1.re };
      return { tipo: 'reales', a: 0, b: 0, r1: r1.re, r2: r2.re };
    };
    const yDe = (s, t) => {
      if (s.tipo === 'complejas') return Math.exp(s.a * t) * (Math.cos(s.b * t) - s.a / s.b * Math.sin(s.b * t));
      if (s.tipo === 'repetida') return (1 - s.r1 * t) * Math.exp(s.r1 * t);
      return (s.r2 * Math.exp(s.r1 * t) - s.r1 * Math.exp(s.r2 * t)) / (s.r2 - s.r1);
    };
    let geo = null;
    const dibuja = () => {
      const angosto = (cv.clientWidth || 600) < 520;
      const { x, W, H } = lienzoHD(cv, angosto ? 540 : 300), ancho = angosto ? Math.min(W - 20, 300) : Math.min(W * 0.46, 300), esc = (ancho - 20) / 8;
      const ox = angosto ? W / 2 : 10 + ancho / 2 - 10, oy = angosto ? 10 + ancho / 2 : H / 2;
      geo = { ox, oy, esc };
      const tx = colorV('--texto', '#eee'), tn = colorV('--tenue', '#888'), ro = colorV('--rosa', '#ffb3c8'), oro = colorV('--oro', '#ffe08a'), vi = colorV('--violeta', '#c9a8ff');
      x.clearRect(0, 0, W, H);
      // plano complejo
      x.strokeStyle = 'rgba(160,165,220,.18)'; x.lineWidth = 1;
      for (let k = -4; k <= 4; k++) { x.beginPath(); x.moveTo(ox + k * esc, oy - 4 * esc); x.lineTo(ox + k * esc, oy + 4 * esc); x.stroke(); x.beginPath(); x.moveTo(ox - 4 * esc, oy + k * esc); x.lineTo(ox + 4 * esc, oy + k * esc); x.stroke(); }
      x.fillStyle = 'rgba(159,230,200,.07)'; x.fillRect(ox - 4 * esc, oy - 4 * esc, 4 * esc, 8 * esc);   // semiplano estable
      x.strokeStyle = tn; x.beginPath(); x.moveTo(ox - 4 * esc, oy); x.lineTo(ox + 4 * esc, oy); x.moveTo(ox, oy - 4 * esc); x.lineTo(ox, oy + 4 * esc); x.stroke();
      x.fillStyle = tn; x.font = '12px sans-serif'; x.fillText('Re', ox + 4 * esc - 18, oy - 6); x.fillText('Im', ox + 5, oy - 4 * esc + 12);
      x.fillText('estable', ox - 4 * esc + 4, oy + 4 * esc - 6);
      const estrella = (p, c) => { const px = ox + p.re * esc, py = oy - p.im * esc; x.save(); x.translate(px, py); x.fillStyle = c; x.shadowColor = c; x.shadowBlur = 12; x.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? 4.5 : 10; x.lineTo(Math.cos(a) * r, Math.sin(a) * r); } x.closePath(); x.fill(); x.restore(); };
      estrella(r2, vi); estrella(r1, oro);
      // gráfica de y(x)
      const s = estado(), gx = angosto ? 34 : ancho + 30, gw = W - gx - 10, gy = angosto ? ancho + 40 : 20, gh = angosto ? H - ancho - 60 : H - 40;
      x.strokeStyle = tn; x.beginPath(); x.moveTo(gx, gy + gh / 2); x.lineTo(gx + gw, gy + gh / 2); x.moveTo(gx, gy); x.lineTo(gx, gy + gh); x.stroke();
      x.fillStyle = tn; x.fillText('y(x)', gx + 4, gy + 10); x.fillText('x', gx + gw - 10, gy + gh / 2 - 6);
      const T = 8, ymax = 2.2;
      x.save(); x.beginPath(); x.rect(gx, gy, gw, gh); x.clip();
      x.strokeStyle = ro; x.lineWidth = 2.5; x.beginPath();
      for (let i = 0; i <= 300; i++) { const t = i / 300 * T; let v = yDe(s, t); v = Math.max(-ymax * 1.4, Math.min(ymax * 1.4, v)); const px = gx + i / 300 * gw, py = gy + gh / 2 - v / ymax * gh / 2; i ? x.lineTo(px, py) : x.moveTo(px, py); }
      x.stroke(); x.restore(); x.lineWidth = 1;
      // texto
      const p = -(s.tipo === 'complejas' ? 2 * s.a : s.r1 + s.r2), q = s.tipo === 'complejas' ? s.a * s.a + s.b * s.b : s.r1 * s.r2;
      const coef = (c, v) => c === 0 ? '' : `${c > 0 ? ' + ' : ' − '}${Math.abs(c) === 1 && v ? '' : fmtN(Math.abs(c))}${v}`;
      const ecu = `y″${coef(p, 'y′')}${coef(q, 'y')} = 0`;
      const k1 = v => (v === 1 ? '' : v === -1 ? '−' : fmtN(v)), ex = v => (v === 0 ? '1' : `e<sup>${k1(v)}x</sup>`);
      const sol = s.tipo === 'complejas' ? `y<sub>h</sub> = ${s.a ? ex(s.a) : ''}(c₁ cos ${k1(s.b)}x + c₂ sen ${k1(s.b)}x)`
        : s.tipo === 'repetida' ? `y<sub>h</sub> = c₁${ex(s.r1)} + c₂ x${s.r1 ? ' ' + ex(s.r1) : ''}`
          : `y<sub>h</sub> = c₁${ex(s.r1)} + c₂${ex(s.r2)}`;
      const caso = { reales: 'Raíces reales distintas', repetida: 'Raíz repetida', complejas: 'Raíces complejas conjugadas α ± βi' }[s.tipo];
      const comp = s.tipo === 'complejas' ? (s.a < 0 ? 'oscila y se apaga' : s.a > 0 ? 'oscila y crece' : 'oscila para siempre con la misma amplitud') : (Math.max(s.r1, s.r2) < 0 ? 'decae a 0 sin oscilar' : Math.max(s.r1, s.r2) > 0 ? 'crece sin oscilar' : 'se queda en una constante');
      info.innerHTML = `<b>${caso}:</b> m₁ = ${fmtN(s.tipo === 'complejas' ? s.a : s.r1)}${s.tipo === 'complejas' ? ` + ${fmtN(s.b)}i` : ''}, m₂ = ${fmtN(s.tipo === 'complejas' ? s.a : s.r2)}${s.tipo === 'complejas' ? ` − ${fmtN(s.b)}i` : ''}<br>Ecuación: <b>${ecu}</b><br>${sol}<br>La solución <em>${comp}</em>.`;
      R.prueba(s);
    };
    const aPlano = e => { const r = cv.getBoundingClientRect(), t = e.touches ? e.touches[0] : e; return { re: (t.clientX - r.left - geo.ox) / geo.esc, im: -(t.clientY - r.top - geo.oy) / geo.esc }; };
    const iman = v => Math.max(-4, Math.min(4, Math.round(v * 2) / 2));
    const baja = e => { if (!geo) return; const p = aPlano(e), d1 = Math.hypot(p.re - r1.re, p.im - r1.im), d2 = Math.hypot(p.re - r2.re, p.im - r2.im); arr = Math.min(d1, d2) < 0.8 ? (d1 <= d2 ? 1 : 2) : null; if (arr) e.preventDefault(); };
    const mueve = e => {
      if (!arr) return; e.preventDefault();
      const p = aPlano(e), re = iman(p.re), im = Math.abs(iman(p.im)) < 0.5 ? 0 : iman(p.im);
      if (im !== 0) { r1 = { re, im: Math.abs(im) }; r2 = { re, im: -Math.abs(im) }; }
      else if (arr === 1) { r1 = { re, im: 0 }; if (r2.im !== 0) r2 = { re: re - 1, im: 0 }; } else { r2 = { re, im: 0 }; if (r1.im !== 0) r1 = { re: re + 1, im: 0 }; }
      dibuja();
    };
    cv.addEventListener('mousedown', baja); cv.addEventListener('touchstart', baja, { passive: false });
    window.addEventListener('mousemove', mueve); cv.addEventListener('touchmove', mueve, { passive: false });
    window.addEventListener('mouseup', () => { arr = null; }); cv.addEventListener('touchend', () => { arr = null; });
    w.append(cv, info, el('div', { class: 'caja dato', html: '<b>Retos de la constelación</b>' }, R.ul));
    setTimeout(dibuja, 40); window.addEventListener('resize', () => cv.isConnected && dibuja());
    return w;
  }

  /* ——— Arma tu yp: por rondas, se tocan las piezas que forman la solución particular (coeficientes
     indeterminados) y se revisa. b.rondas: [{ ecu, yh, piezas: [{ t, ok, e }], cierre }]. ——— */
  function armayp(b) {
    const w = el('div', { class: 'widget juego-armayp' }, ...cabWidget(b.sprite || 'estrellita', 'Juego · arma tu yₚ', b.titulo || 'Construye la forma de la solución particular',
      b.instr || 'Toca las piezas que van en <i>y<sub>p</sub></i> (sin calcular las constantes) y dale a <b>Revisar</b>. Ojo con las que repiten un término de <i>y<sub>h</sub></i>: hay que multiplicarlas por <i>x</i>.'));
    const cab = el('div', { class: 'ronda' }), barra = el('div', { class: 'yp-barra' }), zona = el('div', { class: 'piezas' }), fb = el('div'), fila = el('div', { class: 'fila' }), info = el('div', { class: 'marcador' });
    let k = 0, sel = new Set(), bien = 0;
    const pintaBarra = () => { const elegidas = b.rondas[k].piezas.filter((_, i) => sel.has(i)).map(p => p.t); barra.innerHTML = '<small>Tu y<sub>p</sub></small> ' + (elegidas.length ? elegidas.join(' <b>+</b> ') : '<span class="vacio">toca piezas…</span>'); };
    const ronda = () => {
      const r = b.rondas[k]; sel = new Set(); fb.innerHTML = ''; fila.innerHTML = ''; zona.innerHTML = '';
      cab.innerHTML = `<small>Ronda ${k + 1} de ${b.rondas.length}</small><div>${r.ecu}</div><div class="yh">${r.yh}</div>`;
      info.innerHTML = `Rondas perfectas: <b>${bien}</b>`;
      baraja(r.piezas.map((p, i) => ({ p, i }))).forEach(({ p, i }) => {
        const f = el('button', { class: 'pieza', html: p.t });
        f.addEventListener('click', () => { if (fila.dataset.rev) return; sel.has(i) ? sel.delete(i) : sel.add(i); f.classList.toggle('sel'); pintaBarra(); });
        zona.append(f);
      });
      pintaBarra();
      fila.append(el('button', { class: 'btn prim', onclick: revisa }, '✓ Revisar'));
    };
    const revisa = () => {
      const r = b.rondas[k]; fila.dataset.rev = 1;
      const errores = r.piezas.map((p, i) => ({ p, i })).filter(({ p, i }) => !!p.ok !== sel.has(i));
      const lista = r.piezas.map((p, i) => `<li class="${p.ok ? 'va' : 'nova'}${!!p.ok !== sel.has(i) ? ' fallo' : ''}">${p.ok ? '✔ Va' : '✘ No va'}: ${p.t} — ${p.e || ''}</li>`).join('');
      if (!errores.length) bien++;
      fb.innerHTML = `<div class="exp ${errores.length ? 'no' : 'ok'}">${errores.length ? `<b>Casi.</b> Hay ${errores.length} pieza(s) mal puesta(s):` : '<b>¡Perfecta!</b> Así queda:'}<ul class="lista-yp">${lista}</ul>${r.cierre ? `<div class="res-final"><b>Forma correcta</b> ${r.cierre}</div>` : ''}</div>`;
      info.innerHTML = `Rondas perfectas: <b>${bien}</b>`;
      fila.innerHTML = '';
      if (errores.length) fila.append(el('button', { class: 'btn', onclick: () => { delete fila.dataset.rev; ronda(); } }, '↺ Intentar de nuevo'));
      if (k < b.rondas.length - 1) fila.append(el('button', { class: 'btn prim', onclick: () => { delete fila.dataset.rev; k++; ronda(); } }, 'Siguiente ronda →'));
      else { fila.append(el('button', { class: 'btn', onclick: () => { delete fila.dataset.rev; k = 0; bien = 0; ronda(); } }, '↺ Volver a empezar')); if (bien >= Math.ceil(b.rondas.length * 0.6)) completa(b, '¡Arquitecta de y<sub>p</sub>! +15 pts'); }
      if (!errores.length && k < b.rondas.length - 1) toast('¡Ronda perfecta!', masc + '_feliz');
    };
    ronda();
    w.append(cab, barra, zona, fb, el('div', { class: 'fila' }, info), fila);
    return w;
  }

  /* ——— Laboratorio del resorte: m u″ + β u′ + k u = F₀ cos(ωt), integrado con RK4. La masa sube y baja junto a la
     gráfica u(t), que se dibuja en vivo. b.retos opcional: [{ t, ok(s) }] con s = {m, beta, k, F0, w, w0, disc, cruces}. */
  function resorte(b) {
    const w = el('div', { class: 'widget juego-resorte' }, ...cabWidget(b.sprite || 'estrellita', 'Laboratorio · masa-resorte', b.titulo || 'Juega con la masa, el resorte y la fuerza',
      b.instr || 'Mueve los deslizadores. Arriba se ve la masa colgando y la gráfica de la posición <i>u</i>(<i>t</i>) (positivo hacia abajo). Prueba poner la fuerza con <i>ω</i> igual a la frecuencia natural y sin amortiguamiento.'));
    const cv = el('canvas', { class: 'lienzo-juego' }), ctr = el('div', { class: 'controles-juego' }), info = el('div', { class: 'info-raices' });
    const P = { m: 1, beta: 0.4, k: 4, F0: 0, w: 2, u0: 1, v0: 0 };
    const def = [['m', 'masa m', 0.5, 4, 0.5], ['beta', 'amortiguamiento β', 0, 6, 0.2], ['k', 'resorte k', 1, 16, 1], ['F0', 'fuerza F₀', 0, 4, 0.5], ['w', 'frecuencia de la fuerza ω', 0.5, 6, 0.1], ['u0', 'posición inicial u(0)', -2, 2, 0.5], ['v0', 'velocidad inicial u′(0)', -4, 4, 0.5]];
    const RET = b.retos || [
      { t: 'Movimiento <b>armónico simple</b> (sin amortiguamiento ni fuerza)', ok: s => s.beta === 0 && s.F0 === 0 },
      { t: '<b>Amortiguamiento crítico</b>: β² = 4mk', ok: s => s.F0 === 0 && Math.abs(s.disc) < 1e-9 && s.beta > 0 },
      { t: '<b>Sobreamortiguado</b> que no cruza el equilibrio', ok: s => s.F0 === 0 && s.disc > 0 && s.cruces === 0 },
      { t: '<b>Resonancia pura</b>: β = 0 y ω = ω₀ con fuerza', ok: s => s.beta === 0 && s.F0 > 0 && Math.abs(s.w - s.w0) < 0.051 }];
    const R = retosW(RET, b);
    const T = 20, N = 2000, f1 = v => String(Math.round(v * 10) / 10).replace('.', ',').replace('-', '−'), cf = v => (v === 1 ? '' : f1(v));
    let serie = [], t0 = performance.now(), h = null;
    const simula = () => {
      const f = (t, u, v) => [v, (P.F0 * Math.cos(P.w * t) - P.beta * v - P.k * u) / P.m];
      serie = []; let u = P.u0, v = P.v0, dt = T / N, cruces = 0;
      for (let i = 0; i <= N; i++) {
        serie.push(u); const t = i * dt;
        const k1 = f(t, u, v), k2 = f(t + dt / 2, u + dt / 2 * k1[0], v + dt / 2 * k1[1]), k3 = f(t + dt / 2, u + dt / 2 * k2[0], v + dt / 2 * k2[1]), k4 = f(t + dt, u + dt * k3[0], v + dt * k3[1]);
        const un = u + dt / 6 * (k1[0] + 2 * k2[0] + 2 * k3[0] + k4[0]); v += dt / 6 * (k1[1] + 2 * k2[1] + 2 * k3[1] + k4[1]);
        if (i > 0 && Math.sign(un) !== Math.sign(u) && Math.abs(un) > 1e-6) cruces++; u = un;
      }
      const w0 = Math.sqrt(P.k / P.m), disc = P.beta * P.beta - 4 * P.m * P.k, s = Object.assign({}, P, { w0, disc, cruces });
      const tipo = P.beta === 0 ? 'sin amortiguamiento (armónico)' : Math.abs(disc) < 1e-9 ? 'críticamente amortiguado' : disc > 0 ? 'sobreamortiguado' : 'subamortiguado';
      const lam = P.beta / (2 * P.m);
      info.innerHTML = `Ecuación: <b>${cf(P.m)}u″${P.beta ? ' + ' + cf(P.beta) + 'u′' : ''} + ${cf(P.k)}u = ${P.F0 ? cf(P.F0) + ' cos(' + f1(P.w) + 't)' : '0'}</b><br>` +
        `ω₀ = √(k/m) = <b>${w0.toFixed(2).replace('.', ',')}</b> rad/s · β² − 4mk = <b>${f1(disc)}</b> → <em>${tipo}</em>` +
        (lam > 0 && disc < 0 ? ` · la amplitud libre decae como e<sup>−${lam.toFixed(2).replace('.', ',')}t</sup>` : '') +
        (P.beta === 0 && P.F0 > 0 && Math.abs(P.w - w0) < 0.051 ? '<br>💥 <b>¡Resonancia!</b> La amplitud crece sin límite (término t·sen ω₀t).' : '') +
        `<br>Cruces por el equilibrio en 20 s: <b>${cruces}</b>`;
      R.prueba(s); t0 = performance.now();
    };
    def.forEach(([n, etq, mn, mx, pa]) => {
      const out = el('b', {}, f1(P[n])), inp = el('input', { type: 'range', min: mn, max: mx, step: pa, value: P[n] });
      inp.addEventListener('input', () => { P[n] = Math.round(+inp.value * 100) / 100; out.textContent = f1(P[n]); simula(); });
      ctr.append(el('label', {}, el('span', {}, etq + ' '), out, inp));
    });
    ctr.append(el('button', { class: 'btn', onclick: () => { P.k = 4; P.m = 1; P.beta = 0; P.F0 = 1; P.w = 2; ctr.querySelectorAll('input').forEach((inp, i) => { inp.value = P[def[i][0]]; inp.dispatchEvent(new Event('input')); }); } }, '💥 Ver resonancia'));
    const cuadro = () => {
      if (!cv.isConnected) { clearInterval(h); return; }
      const { x, W, H } = lienzoHD(cv, 260), tx = colorV('--texto', '#eee'), tn = colorV('--tenue', '#888'), ro = colorV('--rosa', '#ffb3c8'), oro = colorV('--oro', '#ffe08a'), ci = colorV('--cian', '#9fd3ff');
      x.clearRect(0, 0, W, H);
      const t = ((performance.now() - t0) / 1000 * 2) % T, i = Math.min(N, Math.floor(t / T * N));
      const umax = Math.max(1.5, ...serie.map(Math.abs)) * 1.1, cx = 60, techo = 16, eq = H / 2, esc = (H / 2 - 30) / umax;
      // techo, resorte en zigzag y masa
      x.fillStyle = tn; x.fillRect(cx - 30, techo - 6, 60, 4);
      const yM = eq + serie[i] * esc; x.strokeStyle = ci; x.lineWidth = 2; x.beginPath(); x.moveTo(cx, techo);
      for (let k = 1; k <= 14; k++) x.lineTo(cx + (k % 2 ? -10 : 10), techo + (yM - 18 - techo) * k / 15); x.lineTo(cx, yM - 18); x.stroke();
      x.fillStyle = ro; x.shadowColor = ro; x.shadowBlur = 10; x.fillRect(cx - 18, yM - 18, 36, 36); x.shadowBlur = 0;
      x.fillStyle = '#1a1240'; x.font = 'bold 13px sans-serif'; x.textAlign = 'center'; x.fillText('m', cx, yM + 5); x.textAlign = 'left';
      x.strokeStyle = 'rgba(255,224,138,.45)'; x.setLineDash([4, 4]); x.beginPath(); x.moveTo(cx - 34, eq); x.lineTo(W - 10, eq); x.stroke(); x.setLineDash([]);
      x.fillStyle = tn; x.font = '11px sans-serif'; x.fillText('equilibrio', cx + 24, eq - 4);
      // gráfica u(t) hasta el instante actual
      const gx = 130, gw = W - gx - 10;
      x.strokeStyle = 'rgba(160,165,220,.25)'; x.beginPath(); x.moveTo(gx, 10); x.lineTo(gx, H - 10); x.stroke();
      x.strokeStyle = oro; x.lineWidth = 2; x.beginPath();
      for (let k = 0; k <= i; k += 4) { const px = gx + k / N * gw, py = eq + serie[k] * esc; k ? x.lineTo(px, py) : x.moveTo(px, py); } x.stroke(); x.lineWidth = 1;
      x.fillStyle = tn; x.fillText('u(t) · 20 s', W - 70, H - 8);
    };
    simula(); h = setInterval(cuadro, 40); setTimeout(cuadro, 30);
    w.append(cv, ctr, info, el('div', { class: 'caja dato', html: '<b>Retos del laboratorio</b>' }, R.ul));
    return w;
  }

  /* ——— Detective de errores: una solución completa con UN paso malo; se toca el paso. b.casos: [{ titulo, enunciado,
     pasos: [{ f, t }], malo (índice desde 0), e, arreglo }]. ——— */
  function detective(b) {
    const w = el('div', { class: 'widget juego-detective' }, ...cabWidget(b.sprite || 'lupa', 'Juego · detective de errores', b.titulo || '¿Dónde está el error?',
      b.instr || 'Esta solución parece buena, pero <b>un paso está mal</b>. Léela con calma y toca el paso equivocado.'));
    const zona = el('div'), info = el('div', { class: 'marcador' });
    let k = 0, aciertos = 0;
    const caso = () => {
      const c = b.casos[k]; zona.innerHTML = ''; let fallos = 0, listo = false;
      zona.append(el('div', { class: 'enun-res', html: `<small>Caso ${k + 1} de ${b.casos.length}${c.titulo ? ' · ' + c.titulo : ''}</small>` + c.enunciado }));
      const lista = el('ol', { class: 'pasos-res detective-pasos' }), res = el('div'), fila = el('div', { class: 'fila' });
      c.pasos.forEach((p, i) => {
        const li = el('li', { class: 'tocable' }, p.f ? el('div', { class: 'fx', html: p.f }) : null, el('div', { class: 'pq', html: p.t || '' }));
        li.addEventListener('click', () => {
          if (listo) return;
          if (i === c.malo) {
            listo = true; li.classList.add('culpable'); if (!fallos) aciertos++;
            res.innerHTML = `<div class="exp ok">🔎 <b>¡Atrapado!</b> ${c.e}</div>` + (c.arreglo ? `<div class="res-final"><b>Así debía ir</b> ${c.arreglo}</div>` : '');
            info.innerHTML = `Casos resueltos a la primera: <b>${aciertos}</b> de ${b.casos.length}`;
            if (k < b.casos.length - 1) fila.append(el('button', { class: 'btn prim', onclick: () => { k++; caso(); } }, 'Siguiente caso →'));
            else { fila.append(el('button', { class: 'btn', onclick: () => { k = 0; aciertos = 0; caso(); } }, '↺ Volver a empezar')); completa(b, '¡Detective, caso resuelto! +15 pts'); }
          } else { fallos++; li.classList.remove('error'); void li.offsetWidth; li.classList.add('error'); res.innerHTML = fallos >= 2 && c.pista ? `<div class="exp no">Pista: ${c.pista}</div>` : '<div class="exp no">Ese paso está bien. Sigue buscando.</div>'; }
        });
        lista.append(li);
      });
      zona.append(lista, res, fila);
    };
    caso();
    w.append(zona, info);
    return w;
  }

  /* ——— Lluvia de estrellas: cae una ecuación y hay que tocar el método antes de que llegue al suelo. 3 vidas, cada
     acierto acelera un poco. b.cubos (métodos), b.cartas: [{ t, c, e }]. ——— */
  function lluvia(b) {
    const w = el('div', { class: 'widget juego-lluvia' }, ...cabWidget(b.sprite || 'estrellita', 'Juego · lluvia de estrellas', b.titulo || '¿Qué método va?',
      b.instr || 'Cae una ecuación: toca el método correcto <b>antes de que toque el suelo</b>. Tienes 3 vidas ⭐⭐⭐ y cada acierto la hace caer más rápido.'));
    const cielo = el('div', { class: 'cielo-lluvia' }), botones = el('div', { class: 'cubos' }), info = el('div', { class: 'marcador' }), fb = el('div');
    let cola = [], vidas = 3, pts = 0, vel = 9, actual = null, cae = null, vivo = false, mejor = E.w[b.id + '-mejor'] || 0;
    const marcador = () => { info.innerHTML = `Vidas: <b>${'⭐'.repeat(vidas)}${'☆'.repeat(3 - vidas)}</b> · Puntos: <b>${pts}</b> · Récord: <b>${mejor}</b>`; };
    const fin = () => {
      vivo = false; clearTimeout(cae); cielo.innerHTML = `<div class="fin-lluvia">🌠 Fin de la lluvia · <b>${pts}</b> puntos</div>`;
      if (pts > mejor) { if (mejor > 0) { E.st.record++; celebra('chispa', '🌠 ¡Nuevo récord!', `${pts} estrellas`); } mejor = pts; E.w[b.id + '-mejor'] = pts; guarda(); }
      if (pts >= (b.meta || 8)) completa(b, `¡${pts} estrellas atrapadas! +15 pts`);
      marcador(); botones.innerHTML = ''; botones.append(el('button', { class: 'btn prim', onclick: empieza }, '↺ Otra lluvia'));
    };
    const responde = i => {
      if (!vivo || !actual) return;
      clearTimeout(cae); const c = actual; actual = null; const ok = i === c.c;
      const est = cielo.querySelector('.cae'); if (est) { est.style.animationPlayState = 'paused'; est.classList.add(ok ? 'atrapada' : 'rota'); }
      if (ok) { pts++; vel = Math.max(4, vel * 0.92); } else vidas--;
      fb.innerHTML = `<div class="exp ${ok ? 'ok' : 'no'}">${ok ? '✔ <b>¡Atrapada!</b> ' : `✘ <b>Era: ${b.cubos[c.c]}.</b> `}${c.e || ''}</div>`;
      marcador(); setTimeout(() => (vidas > 0 ? siguiente() : fin()), ok ? 650 : 1800);
    };
    const siguiente = () => {
      if (!vivo) return;
      if (!cola.length) cola = baraja(b.cartas);
      actual = cola.shift(); cielo.innerHTML = '';
      const e2 = el('div', { class: 'cae', html: actual.t }); e2.style.animationDuration = vel + 's'; e2.style.left = (8 + Math.random() * 30) + '%';
      cielo.append(e2);
      cae = setTimeout(() => { if (!actual) return; const c = actual; actual = null; vidas--; e2.classList.add('rota'); fb.innerHTML = `<div class="exp no">⌛ <b>Se te escapó. Era: ${b.cubos[c.c]}.</b> ${c.e || ''}</div>`; marcador(); setTimeout(() => (vidas > 0 ? siguiente() : fin()), 1800); }, vel * 1000);
    };
    function empieza() {
      vidas = 3; pts = 0; vel = b.velocidad || 9; vivo = true; cola = baraja(b.cartas); fb.innerHTML = ''; marcador();
      botones.innerHTML = ''; b.cubos.forEach((n, i) => botones.append(el('button', { class: 'btn', onclick: () => responde(i) }, n)));
      siguiente();
    }
    cielo.append(el('div', { class: 'fin-lluvia' }, el('button', { class: 'btn prim', onclick: empieza }, '🌠 Empezar la lluvia')));
    marcador();
    w.append(cielo, botones, fb, info);
    return w;
  }

  /* ——— Ruleta de parciales: gira y sale un punto real de un parcial viejo con su tiempo. Se resuelve en papel y
     luego se destapa la solución paso a paso. b.puntos: [{ fuente, minutos, titulo, enunciado, pasos, resultado }]. ——— */
  function ruleta(b) {
    const w = el('div', { class: 'widget juego-ruleta' }, ...cabWidget(b.sprite || 'reloj', 'Juego · ruleta de parciales', b.titulo || 'Gira y resuelve un punto de verdad',
      b.instr || 'Gira la ruleta: sale un punto <b>tal cual</b> como vino en un parcial de años anteriores, con el tiempo que te daría el examen. Resuélvelo en una hoja y luego destapa la solución.'));
    const cv = el('canvas', { class: 'lienzo-ruleta' }), zona = el('div'), info = el('div', { class: 'marcador' });
    const hechos = new Set(E.w[b.id + '-hechos'] || []);
    let ang = 0, girando = false, h = null;
    const COL = ['#ffb3c8', '#c9a8ff', '#9fd3ff', '#ffe08a', '#9fe6c8', '#ffc49f'];
    const dibuja = () => {
      const { x, W, H } = lienzoHD(cv, 230), cx = W / 2, cy = 115, R = 100, n = b.puntos.length;
      x.clearRect(0, 0, W, H);
      for (let i = 0; i < n; i++) {
        const a0 = ang + i * 2 * Math.PI / n, a1 = a0 + 2 * Math.PI / n;
        x.fillStyle = hechos.has(i) ? 'rgba(160,165,220,.35)' : COL[i % COL.length]; x.beginPath(); x.moveTo(cx, cy); x.arc(cx, cy, R, a0, a1); x.closePath(); x.fill();
        x.strokeStyle = '#0d1030'; x.lineWidth = 2; x.stroke();
        x.save(); x.translate(cx, cy); x.rotate((a0 + a1) / 2); x.fillStyle = '#1a1240'; x.font = 'bold 11px sans-serif'; x.textAlign = 'right';
        x.fillText((hechos.has(i) ? '✓ ' : '') + (b.puntos[i].fuente || '#' + (i + 1)).slice(0, 16), R - 8, 4); x.restore();
      }
      x.fillStyle = '#fff8fb'; x.beginPath(); x.arc(cx, cy, 14, 0, 7); x.fill(); x.fillStyle = '#1a1240'; x.font = '14px sans-serif'; x.textAlign = 'center'; x.fillText('★', cx, cy + 5); x.textAlign = 'left';
      x.fillStyle = colorV('--oro', '#ffe08a'); x.beginPath(); x.moveTo(cx + R + 4, cy); x.lineTo(cx + R + 20, cy - 9); x.lineTo(cx + R + 20, cy + 9); x.closePath(); x.fill();   // flecha a la derecha
    };
    const muestra = i => {
      const p = b.puntos[i]; zona.innerHTML = '';
      const r = resuelto(Object.assign({ id: `${b.id}-p${i}`, abierto: false, etq: `${p.fuente || 'Parcial'} · ${p.minutos || 15} min`, instr: `Pon un reloj de <b>${p.minutos || 15} minutos</b> y resuélvelo en papel antes de destapar.` }, p));
      zona.append(r, el('div', { class: 'fila' }, el('button', { class: 'btn prim', onclick: () => { hechos.add(i); E.w[b.id + '-hechos'] = [...hechos]; guarda(); dibuja(); pintaInfo(); toast('¡Punto de parcial hecho! 🌟', masc + '_feliz'); if (hechos.size >= Math.min(3, b.puntos.length)) completa(b, '¡Tres puntos de parcial! +15 pts'); } }, '✓ Lo resolví')));
      zona.scrollIntoView({ behavior: 'smooth', block: 'start' });
    };
    const pintaInfo = () => { info.innerHTML = `Puntos resueltos: <b>${hechos.size}</b> de ${b.puntos.length}`; };
    const gira = () => {
      if (girando) return; girando = true; const n = b.puntos.length;
      const libres = b.puntos.map((_, i) => i).filter(i => !hechos.has(i)), dest = (libres.length ? libres : b.puntos.map((_, i) => i))[Math.floor(Math.random() * (libres.length || n))];
      // la flecha está en ángulo 0: el centro del sector dest debe quedar en 0
      const objetivo = -(dest + 0.5) * 2 * Math.PI / n, vueltas = 4 * 2 * Math.PI, ini = ang;
      const meta = ini - vueltas - (((ini - objetivo) % (2 * Math.PI)) + 2 * Math.PI) % (2 * Math.PI), t0 = performance.now(), D = 2600;
      clearInterval(h); h = setInterval(() => { const u = Math.min(1, (performance.now() - t0) / D), e = 1 - Math.pow(1 - u, 3); ang = ini + (meta - ini) * e; dibuja(); if (u >= 1) { clearInterval(h); girando = false; muestra(dest); } }, 30);
    };
    w.append(cv, el('div', { class: 'fila centro' }, el('button', { class: 'btn prim', onclick: gira }, '🎡 Girar la ruleta'), info), zona);
    setTimeout(dibuja, 40); pintaInfo();
    return w;
  }

  /* ——— Ahorcado de fórmulas: a la fórmula le faltan piezas; se eligen entre opciones. Cada error apaga una de las 5
     estrellas de la noche. b.retos: [{ titulo, f: 'texto con {{1}}, {{2}}…', huecos: [{ ops, ok, e }] }]. ——— */
  function ahorcado(b) {
    const w = el('div', { class: 'widget juego-ahorcado' }, ...cabWidget(b.sprite || 'estrellita', 'Juego · completa la fórmula', b.titulo || 'A la fórmula le faltan piezas',
      b.instr || 'Toca cada hueco y elige la pieza que va. Cada error apaga una estrella: con las 5 apagadas, se reinicia la fórmula.'));
    const zona = el('div'), info = el('div', { class: 'marcador' });
    let k = 0, completas = 0;
    const reto = () => {
      const r = b.retos[k]; let vidas = 5, puestas = 0; zona.innerHTML = '';
      const cielo = el('div', { class: 'estrellas-vida' }), formula = el('div', { class: 'formula f-ahorcado' }), ops = el('div', { class: 'piezas' }), fb = el('div'), fila = el('div', { class: 'fila' });
      const pintaVidas = () => { cielo.innerHTML = '★'.repeat(vidas).split('').map(s => `<span>${s}</span>`).join('') + '☆'.repeat(5 - vidas).split('').map(s => `<span class="apagada">${s}</span>`).join(''); };
      formula.innerHTML = r.f.replace(/\{\{(\d+)\}\}/g, (_, n) => `<button class="hueco-f" data-n="${n}">?</button>`);
      let activo = null;
      const elige = (n, limpiar = true) => {
        activo = n; formula.querySelectorAll('.hueco-f').forEach(x => x.classList.toggle('activo', x.dataset.n === String(n)));
        const hq = r.huecos[n - 1]; ops.innerHTML = ''; if (limpiar) fb.innerHTML = '';
        baraja(hq.ops.map((o, i) => ({ o, i }))).forEach(({ o, i }) => ops.append(el('button', { class: 'pieza', html: o, onclick: e => {
          if (i === hq.ok) {
            const hb = formula.querySelector(`.hueco-f[data-n="${n}"]`); hb.innerHTML = o; hb.classList.add('puesto'); hb.classList.remove('activo'); hb.disabled = true; puestas++; ops.innerHTML = '';
            fb.innerHTML = hq.e ? `<div class="exp ok">✔ ${hq.e}</div>` : '';
            if (puestas === r.huecos.length) {
              completas++; info.innerHTML = `Fórmulas completas: <b>${completas}</b> de ${b.retos.length}`;
              fb.innerHTML += `<div class="caja clave"><b>¡Fórmula completa! 🌟</b>${r.cierre || ''}</div>`;
              if (k < b.retos.length - 1) fila.append(el('button', { class: 'btn prim', onclick: () => { k++; reto(); } }, 'Siguiente fórmula →'));
              else { fila.append(el('button', { class: 'btn', onclick: () => { k = 0; completas = 0; reto(); } }, '↺ Volver a empezar')); completa(b, '¡Todas las fórmulas completas! +15 pts'); }
            } else { const sig = formula.querySelector('.hueco-f:not(.puesto)'); if (sig) elige(+sig.dataset.n, false); }
          } else {
            vidas--; pintaVidas(); e.currentTarget.classList.add('error'); e.currentTarget.disabled = true;
            fb.innerHTML = `<div class="exp no">✘ Esa no. ${hq.no && hq.no[i] ? hq.no[i] : ''}</div>`;
            if (!vidas) { fb.innerHTML = '<div class="exp no">Se apagaron las estrellas 🌑. Mira la pista y vuelve a intentarlo.' + (hq.e ? ` <b>Pista:</b> ${hq.e}` : '') + '</div>'; fila.innerHTML = ''; fila.append(el('button', { class: 'btn prim', onclick: reto }, '↺ Reintentar')); ops.innerHTML = ''; }
          }
        } })));
      };
      formula.addEventListener('click', e => { const hb = e.target.closest('.hueco-f'); if (hb && !hb.disabled && vidas) elige(+hb.dataset.n); });
      pintaVidas();
      zona.append(el('div', { class: 'ronda', html: `<small>Fórmula ${k + 1} de ${b.retos.length}</small><div>${r.titulo || ''}</div>` }), cielo, formula, ops, fb, fila);
      elige(1);
    };
    reto(); info.innerHTML = `Fórmulas completas: <b>0</b> de ${b.retos.length}`;
    w.append(zona, info);
    return w;
  }

  /* ——— Photocards: G.photocards = [{ m, s, titulo, f, frase }]. Cada una se desbloquea con su módulo al 80 %. El
     bloque «album» muestra la colección; al desbloquear una nueva sale un aviso. ——— */
  const PC_UMBRAL = 0.8;
  const pcLibre = c => { const m = G.modulos.find(x => x.id === c.m); return m && avance(m) >= PC_UMBRAL; };
  function revisaPhotocards() {
    if (!G.photocards) return;
    E.pc = E.pc || {};
    G.photocards.forEach(c => { if (!E.pc[c.m] && pcLibre(c)) { E.pc[c.m] = Date.now(); try { localStorage.setItem(CLAVE, JSON.stringify(E)); } catch (e) {} setTimeout(() => fiesta('¡Photocard nueva! 💌', `${(PIEL.nombres || {})[c.s] || c.s}: ${c.titulo.replace(/<[^>]+>/g, '')}`), 1200); } });
  }
  function album(b) {
    const cartas = G.photocards || [];
    const w = el('div', { class: 'widget album' }, ...cabWidget(b.sprite || 'estrellita', 'Colección · photocards', b.titulo || `Tu álbum: ${cartas.filter(pcLibre).length} de ${cartas.length}`,
      b.instr || `Cada módulo que llevas al <b>${PC_UMBRAL * 100} %</b> desbloquea una photocard con la fórmula clave del tema. Tócala para voltearla.`));
    const rej = el('div', { class: 'rejilla-pc' });
    cartas.forEach(c => {
      const libre = pcLibre(c), m = G.modulos.find(x => x.id === c.m);
      const cv = PX.icono(c.s + (libre ? '_feliz' : ''), 96);
      const carta = el('div', { class: 'pc' + (libre ? ' libre' : ' bloqueada') },
        el('div', { class: 'pc-in' },
          el('div', { class: 'pc-cara pc-fr' }, cv, el('b', {}, libre ? c.titulo : '🔒 ' + (m ? `Tema ${m.num}` : '')), el('small', { html: libre ? ((PIEL.nombres || {})[c.s] || '') : `Lleva «${m ? m.corto || m.titulo : ''}» al ${PC_UMBRAL * 100} %` })),
          el('div', { class: 'pc-cara pc-re', html: libre ? `<div class="pc-f">${c.f}</div><p>${c.frase || ''}</p>` : '' })));
      if (libre) carta.addEventListener('click', () => carta.classList.toggle('vuelta'));
      rej.append(carta);
    });
    w.append(rej);
    return w;
  }

  /* El guía de cada módulo: m.mascota si lo fija; si no, con escuadrón, uno distinto por módulo (en orden). */
  function guiaDe(m) {
    if (m.mascota && PX.sprites[m.mascota]) return m.mascota;
    const e = G.escuadron || [];
    return e.length ? e[Math.max(0, G.modulos.indexOf(m)) % e.length] : MASC;
  }

  /* Escena de cabecera cuando el módulo no trae la suya: la arma la piel (fondo rotando por módulo, el guía del
     módulo bailando o parpadeando y los adornos de la piel). Así el contenido no depende de cómo se ve la guía. */
  function escenaPorDefecto(m) {
    const i = G.modulos.indexOf(m), fondos = PIEL.fondos || [PIEL.fondo || 'noche'];
    const cierre = m.grupo && /cierre/i.test(m.grupo) && PIEL.fondoCierre;
    const baila = PX.sprites[masc + '_baila1'] ? 'baila' : 'parpadea';
    return { fondo: cierre || fondos[i % fondos.length], items: [{ s: masc, x: 16, y: 28, a: baila }].concat(PIEL.adornos || []) };
  }

  /* ——— audio de pronunciación (guías de idiomas) ———
     Todo <span class="say"> suena con la voz del navegador al tocarlo; el segundo toque seguido va más despacio.
     data-say="…" cambia lo que se dice (nombres propios: data-say="Kee-keh"); lang="…" cambia el idioma de ese
     elemento. Idioma y velocidad de la guía: G.voz = { lang: 'en-US', rate: 0.9 } en 00-config.js. */
  const VOZ = Object.assign({ lang: 'en-US', rate: 0.9, lento: 0.6 }, G.voz || {});
  let ultimoSay = { el: null, t: 0 };
  /* Banco de audio (voces.py): window.GUIA_AUDIO = { texto: { n.º de voz: mp3 en base64 } }. Si el texto está ahí suena
     igual en todos los celulares; si no, se usa la voz que tenga instalada. `voz` escoge la toma (da la vuelta si no hay tantas). */
  const BANCO = window.GUIA_AUDIO || {}, BLOQUES_EXTRA = Object.assign({}, window.APP && APP.bloques);   // lo llenan idioma.js y la app que envuelve la guía
  let pista = null;
  const claveAudio = t => String(t).replace(/[’‘]/g, "'").replace(/\s+/g, ' ').trim().toLowerCase();
  function calla() { if (pista) pista.pause(); if ('speechSynthesis' in window) speechSynthesis.cancel(); }
  function di(texto, lang, lento, voz) {
    if (!texto) return false;
    calla();
    const tomas = (!lang || lang === VOZ.lang) && BANCO[claveAudio(texto)];
    if (tomas) {
      const n = Object.keys(tomas), v = tomas[voz || 0] || tomas[n[(voz || 0) % n.length]];
      pista = pista || new Audio(); pista.src = 'data:audio/mpeg;base64,' + v;
      pista.defaultPlaybackRate = pista.playbackRate = lento ? 0.68 : 1;
      const p = pista.play(); if (p && p.catch) p.catch(() => {});
      return true;
    }
    if (!('speechSynthesis' in window)) return false;
    const u = new SpeechSynthesisUtterance(texto);
    u.lang = lang || VOZ.lang; u.rate = lento ? VOZ.lento : VOZ.rate;
    const v = speechSynthesis.getVoices().find(x => x.lang && x.lang.replace('_', '-').toLowerCase().startsWith(u.lang.toLowerCase()));
    if (v) u.voice = v;
    speechSynthesis.speak(u);
    return true;
  }
  document.addEventListener('click', ev => {
    const s = ev.target.closest && ev.target.closest('.say');
    if (!s) return;
    const ahora = Date.now(), lento = ultimoSay.el === s && ahora - ultimoSay.t < 4000;
    ultimoSay = lento ? { el: null, t: 0 } : { el: s, t: ahora };
    s.classList.add('sonando'); setTimeout(() => s.classList.remove('sonando'), 600);
    di(s.dataset.say || s.textContent.trim(), s.getAttribute('lang') || (s.closest('[lang]:not(html)') || {}).lang, lento);
  });
  window.GUIA_DI = di;
  // tabla de vocabulario: { tipo: 'vocab', titulo?, cols?: ['Inglés', 'Suena como', 'Significa'], items: [[palabra, suena, significa, decir?]] }
  function vocab(b) {
    const cols = b.cols || ['Inglés', 'Suena como', 'Significa'];
    const fila = it => `<tr><td><span class="say"${it[3] ? ` data-say="${String(it[3]).replace(/"/g, '&quot;')}"` : ''}>${it[0]}</span></td><td>${it[1] || ''}</td><td>${it[2] || ''}</td></tr>`;
    return el('div', { class: 'tabla vocab', html: (b.titulo ? `<b>${b.titulo}</b>` : '') + `<table><thead><tr>${cols.map(c => `<th>${c}</th>`).join('')}</tr></thead><tbody>${(b.items || []).map(fila).join('')}</tbody></table>` });
  }

  /* ——— página de un módulo ——— */
  let pararEscena = null;
  function abre(id) {
    const m = G.modulos.find(x => x.id === id) || G.modulos[0];
    masc = guiaDe(m);
    E.visto[m.id] = 1; guarda();
    document.querySelectorAll('nav.lateral button').forEach(b => b.classList.toggle('activo', b.dataset.mod === m.id));
    const hoja = $('.hoja'); hoja.innerHTML = '';
    if (pararEscena) pararEscena();
    const cv = el('canvas');
    const cab = el('div', { class: 'cabeza' }, cv, el('div', { class: 'txt' }, el('div', { class: 'num' }, m.num), el('div', {}, el('h1', {}, m.titulo), el('p', { class: 'sub', html: m.sub || '' }), el('div', { class: 'etq', html: (m.etiquetas || []).map(e => `<span class="${e[1] || ''}">${e[0]}</span>`).join('') }))));
    hoja.append(cab);
    pararEscena = PX.escena(cv, m.escena || escenaPorDefecto(m));
    const saludo = window.APP && APP.saluda && APP.saluda(m); if (saludo) hoja.append(saludo);
    let nh = 0;
    m.bloques.forEach(b => {
      if (typeof b === 'string') {
        const d = el('div', { html: b });
        d.querySelectorAll('h2').forEach(h => { nh++; h.prepend(el('span', { class: 'sn' }, String(nh))); });
        hoja.append(...d.childNodes);
      } else if (b.tipo === 'quiz') {
        const w = el('div', { class: 'widget' }, ...cabWidget(masc, 'Práctica', b.titulo || 'Ponte a prueba', b.instr || 'Caso, enunciado y tres opciones: solo una resuelve el caso. Al responder verás por qué cada opción es correcta o no.'));
        const pelea = PIEL.combate ? combate(b, w) : null;   // piel con combate: cada acierto le baja vida a un enemigo
        b.items.forEach((it, i) => w.append(pregunta(it, { numero: i + 1, alAcertar: pelea })));
        hoja.append(w);
      } else if (b.tipo === 'codigo') hoja.append(codigoW(b));
      else if (b.tipo === 'traza') hoja.append(trazaW(b));
      else if (b.tipo === 'hueco') hoja.append(hueco(b));
      else if (b.tipo === 'error') hoja.append(errorW(b));
      else if (b.tipo === 'ejercicio') hoja.append(ejercicio(b));
      else if (b.tipo === 'ordenar') hoja.append(ordenar(b));
      else if (b.tipo === 'emparejar') hoja.append(emparejar(b));
      else if (b.tipo === 'clasificar') hoja.append(clasificar(b));
      else if (b.tipo === 'tarjetas') hoja.append(tarjetas(b));
      else if (b.tipo === 'likert') hoja.append(likert(b));
      else if (b.tipo === 'calc') hoja.append(calc(b));
      else if (b.tipo === 'remontada') hoja.append(remontada(b));
      else if (b.tipo === 'respuesta') hoja.append(respuesta(b));
      else if (b.tipo === 'plan') hoja.append(plan(b));
      else if (b.tipo === 'anim') hoja.append(anim(b));
      else if (b.tipo === 'resuelto') hoja.append(resuelto(b));
      else if (b.tipo === 'desarrollo') hoja.append(desarrollo(b));
      else if (b.tipo === 'bicho') hoja.append(bicho(b));
      else if (b.tipo === 'squad') hoja.append(squad(b));
      else if (b.tipo === 'simulacro') hoja.append(simulacro(b));
      else if (b.tipo === 'repaso') hoja.append(repasoGlobal());
      else if (b.tipo === 'raices') hoja.append(raices(b));
      else if (b.tipo === 'armayp') hoja.append(armayp(b));
      else if (b.tipo === 'resorte') hoja.append(resorte(b));
      else if (b.tipo === 'detective') hoja.append(detective(b));
      else if (b.tipo === 'lluvia') hoja.append(lluvia(b));
      else if (b.tipo === 'ruleta') hoja.append(ruleta(b));
      else if (b.tipo === 'ahorcado') hoja.append(ahorcado(b));
      else if (b.tipo === 'album') hoja.append(album(b));
      else if (b.tipo === 'memoria') hoja.append(juegoMemoria(b));
      else if (b.tipo === 'arbol') hoja.append(arbol(b));
      else if (b.tipo === 'vocab') hoja.append(vocab(b));
      else if (b.tipo === 'cuaderno') { const c = cornell(G.modulos.find(x => x.id === b.m) || m, true); if (c) hoja.append(c); }
      else if (b.tipo === 'apuntes') hoja.append(el('div', { class: 'fila' }, el('button', { class: 'btn prim', onclick: () => imprimeApuntes() }, b.texto || '🖨️ Imprimir todos los apuntes (PDF)')));
      else if (b.tipo === 'vof') hoja.append(vof(Object.assign({ items: preguntasDe(m) }, b)));
      else if (b.tipo === 'jefe') hoja.append(jefe(Object.assign({ items: preguntasDe(m), m }, b)));
      else if (BLOQUES_EXTRA[b.tipo]) hoja.append(BLOQUES_EXTRA[b.tipo](b, m));
      else if (b.tipo === 'progreso') hoja.append(el('div', { class: 'fila' }, el('button', { class: 'btn prim', onclick: () => panelProgreso(b.pestana) }, b.texto || '🎒 Ver mi progreso')));
    });
    if (G.cuaderno !== false && m.cuaderno !== false && regular(m) && !m.bloques.some(b => b && b.tipo === 'cuaderno')) { const c = cornell(m, true); if (c) hoja.append(c); }
    if (G.arena !== false && regular(m)) { const a = arena(m); if (a) hoja.append(a); }
    const i = G.modulos.indexOf(m), ant = G.modulos[i - 1], sig = G.modulos[i + 1];
    hoja.append(el('div', { class: 'navmod' },
      ant ? el('button', { class: 'btn', onclick: () => ir(ant.id) }, `← ${ant.num}. ${ant.corto || ant.titulo}`) : el('span'),
      sig ? el('button', { class: 'btn prim', onclick: () => ir(sig.id) }, `${sig.num}. ${sig.corto || sig.titulo} →`) : el('span')));
    if (m.mision && typeof porPasos === 'function') porPasos(hoja, m);   // idioma.js: un paso por pantalla
    window.scrollTo(0, 0);
    refrescaBarra();
  }
  function ir(id) { location.hash = id; }

  /* ================================ CAPA DE JUEGO ================================
     build.py mete este archivo dentro de motor.js (donde está la marca @@EXTRAS@@), así que comparte G, E, el, PX, guarda, toast,
     fiesta… Todo sale del contenido que ya tiene cada guía; no hay que escribir nada nuevo por guía.
     · Celebraciones por tamaño: chispa (aviso) < salto (el guía brinca) < fiesta (escuadrón) < épica (fuegos).
     · Logros con vitrina, dominio por tema, colección de cartas con rarezas y sobres, y la arena de cada módulo
       (memoria, verdadero o falso deslizando y jefe final con comodines).
     · Ajustes: sonido (apagado por defecto) y vibración. Todo se guarda en el navegador, sin internet. */
  const TU = window.TRATO === 'tu', tt = (tu, ud) => (TU ? tu : ud);
  E.xp = E.xp || 0;
  E.st = Object.assign({ aciertos: 0, rachaMax: 0, vencidos: 0, fallos: {}, dias: {}, mad: 0, noc: 0, jefes: {}, jefePerf: 0, mem: 0, vofRacha: 0, record: 0 }, E.st || {});
  E.lg = E.lg || {}; E.cartas = E.cartas || {}; E.sob = Object.assign({ ab: 0, vistos: 0 }, E.sob || {}); E.polvo = E.polvo || 0;
  if (window.APP) APP.polvo(E);   // el polvo es del perfil general: sirve para las cartas de cualquier guía
  E.dom = E.dom || {}; E.rec = E.rec || {}; E.aj = Object.assign({ son: false, vib: true }, E.aj || {}); if (window.APP && APP.ajusta) APP.ajusta(E.aj);   // en una app, sonido y vibración son un solo ajuste para todas las guías
  const ahoraDia = () => { const d = new Date(); return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`; };
  const quietoJ = () => window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  const textoPlano = h => { const d = document.createElement('div'); d.innerHTML = h || ''; return (d.textContent || '').replace(/\s+/g, ' ').trim(); };

  /* ——— sonido (WebAudio, sin archivos) y vibración ——— */
  let actx = null;
  function sonido(tipo) {
    if (!E.aj.son) return;
    try {
      actx = actx || new (window.AudioContext || window.webkitAudioContext)();
      const notas = { ok: [660, 880], mal: [220, 165], logro: [523, 659, 784, 1047], sobre: [392, 523, 659], leg: [523, 659, 784, 1047, 1319, 1568], nivel: [440, 554, 659, 880], golpe: [180], carta: [880, 1175] }[tipo] || [600];
      notas.forEach((f, i) => {
        const o = actx.createOscillator(), g = actx.createGain(), t = actx.currentTime + i * 0.09;
        o.type = tipo === 'mal' || tipo === 'golpe' ? 'square' : 'triangle'; o.frequency.value = f;
        g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.12, t + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.22);
        o.connect(g); g.connect(actx.destination); o.start(t); o.stop(t + 0.25);
      });
    } catch (e) {}
  }
  const vibra = ms => { if (E.aj.vib && navigator.vibrate) try { navigator.vibrate(ms); } catch (e) {} };

  /* ——— celebraciones por tamaño ——— */
  function pieza(x, p) {   // una pieza de confeti con la forma de la piel
    x.fillStyle = p.c;
    if (G.confetiForma === 'simbolo') { x.font = 'bold 15px Georgia, serif'; x.textAlign = 'center'; x.fillText(['∫', 'π', 'Σ', '√', '∞', 'θ', 'dx'][p.k % 7], 0, 5); }
    else if (G.confetiForma === 'bits') { x.font = 'bold 14px Consolas, monospace'; x.textAlign = 'center'; x.fillText(['0', '1', '∪', 'Σ', 'μ', 'σ'][p.k % 6], 0, 5); }
    else if (G.confetiForma === 'ley') { x.font = 'bold 14px Georgia, serif'; x.textAlign = 'center'; x.fillText(['§', '⚖', 'Art.', '¶', 'Ley'][p.k % 5], 0, 5); }
    else if (G.confetiForma === 'barrio') piezaBarrio(x, p.k % 3, p.c);
    else if (G.confetiForma === 'estrella') estrella5(x, p.f === 0 ? 7 : 4.5);
    else if (G.confetiForma === 'engrane') engrane(x, 6);
    else if (G.confetiForma === 'ficha') ficha(x, 6.5, p.c);
    else if (G.confetiForma === 'dinero') {   // monedas con $ y billetitos
      if (p.k % 3) { x.beginPath(); x.arc(0, 0, 6, 0, 7); x.fill(); x.fillStyle = 'rgba(120,80,0,.75)'; x.font = 'bold 9px Georgia, serif'; x.textAlign = 'center'; x.fillText('$', 0, 3.5); }
      else { x.fillRect(-8, -4.5, 16, 9); x.fillStyle = 'rgba(255,255,255,.55)'; x.fillRect(-2.5, -2.5, 5, 5); }
    }
    else if (G.confetiForma === 'dino') {   // huesitos y huellas de tres dedos
      if (p.k % 2) { x.fillRect(-5, -1.5, 10, 3); [[-5, -2], [-5, 2], [5, -2], [5, 2]].forEach(([a, b]) => { x.beginPath(); x.arc(a, b, 2, 0, 7); x.fill(); }); }
      else { x.beginPath(); x.ellipse(0, 2.5, 3.2, 2.6, 0, 0, 7); x.fill(); [[-3.5, -2.5], [0, -4.5], [3.5, -2.5]].forEach(([a, b]) => { x.beginPath(); x.ellipse(a, b, 1.3, 2.2, a / 8, 0, 7); x.fill(); }); }
    }
    else if (G.confetiForma === 'fe') {   // peces (ἰχθύς), estrellitas y letras
      if (p.k % 3 === 0) ichthys(x, 7); else if (p.k % 3 === 1) estrella5(x, 4.5);
      else { x.font = 'bold 14px Georgia, serif'; x.textAlign = 'center'; x.fillText(['Α', 'Ω', '✝', '☧', '✦', '♡'][p.k % 6], 0, 5); }
    }
    else if (G.confetiForma === 'hoja') { x.beginPath(); x.moveTo(0, -7); x.quadraticCurveTo(6, -1, 0, 7); x.quadraticCurveTo(-6, -1, 0, -7); x.fill(); }
    else if (p.f === 0) x.fillRect(-4, -2.5, 8, 5); else if (p.f === 1) { x.beginPath(); x.arc(0, 0, 3.5, 0, 7); x.fill(); } else corazon(x, 7);
  }
  const COLJ = () => G.confeti || ['#ff9db6', '#c9a8ff', '#9878dc', '#fff0a3', '#9fe0c0', '#a9d0f5', '#ffc7a6'];
  let capaViva = null;
  /* lienzo a pantalla completa que deja pasar los clics; dibuja(x, t, W, H) devuelve false para terminar */
  function lienzoEfecto(dur, dibuja, extra) {
    if (capaViva) capaViva();
    const cv = el('canvas'), capa = el('div', { class: 'fiesta efecto' }, cv, extra || null);
    document.body.append(capa);
    const x = cv.getContext('2d'), dpr = Math.min(2, window.devicePixelRatio || 1), W = innerWidth, H = innerHeight;
    cv.width = W * dpr; cv.height = H * dpr; x.setTransform(dpr, 0, 0, dpr, 0, 0); x.imageSmoothingEnabled = false;
    let vivo = true; const t0 = performance.now();
    const cierra = () => { if (!vivo) return; vivo = false; capaViva = null; capa.classList.add('fuera'); setTimeout(() => capa.remove(), 400); };
    capaViva = cierra;
    const cuadro = ahora => { if (!vivo) return; const t = ahora - t0; x.clearRect(0, 0, W, H); if (t > dur || dibuja(x, t, W, H) === false) { cierra(); return; } requestAnimationFrame(cuadro); };
    requestAnimationFrame(cuadro); setTimeout(cierra, dur + 700);
    return { capa, cierra };
  }
  function confetiDesde(n, x0, y0, abierto) {   // piezas que salen de un punto (o caen de arriba si x0 es null)
    const COL = COLJ();
    return Array.from({ length: quietoJ() ? 0 : n }, (_, i) => {
      const a = -Math.PI / 2 + (Math.random() - 0.5) * (abierto || 2.4), v = 4 + Math.random() * 6;
      return x0 == null ? { x: Math.random() * innerWidth, y: -20 - Math.random() * innerHeight * 0.5, vx: Math.random() * 1.6 - 0.8, vy: 1.6 + Math.random() * 2.4, g: 0, r: Math.random() * 6, vr: Math.random() * 0.24 - 0.12, c: COL[i % COL.length], f: i % 3, k: i }
        : { x: x0, y: y0, vx: Math.cos(a) * v, vy: Math.sin(a) * v, g: 0.16, r: Math.random() * 6, vr: Math.random() * 0.3 - 0.15, c: COL[i % COL.length], f: i % 3, k: i };
    });
  }
  function mueveConfeti(x, conf) { conf.forEach(p => { p.vy += p.g; p.x += p.vx; p.y += p.vy; p.r += p.vr; x.save(); x.translate(p.x, p.y); x.rotate(p.r); pieza(x, p); x.restore(); }); }

  // salto: el guía del módulo brinca desde abajo con un chorro corto de confeti
  function salto(titulo, sub) {
    const globo = el('div', { class: 'globo-fiesta chico' }, el('b', {}, titulo), sub ? el('span', {}, sub) : null);
    const conf = confetiDesde(46, innerWidth / 2, innerHeight - 90, 1.6), lado = Math.min(110, innerWidth / 4);
    const base = masc.replace(/_(feliz|piensa|parpadea|baila1|baila2)$/, '');
    lienzoEfecto(1900, (x, t, W, H) => {
      mueveConfeti(x, conf);
      const k = Math.min(1, t / 260), sale = Math.max(0, (t - 1500) / 300), brinco = Math.abs(Math.sin(t / 170)) * 26 * (t < 1300 ? 1 : 0);
      const nom = PX.sprites[base + '_baila1'] ? (Math.floor(t / 200) % 2 ? base + '_baila1' : base + '_feliz') : (PX.sprites[base + '_feliz'] ? base + '_feliz' : base);
      x.drawImage(PX.img(nom), Math.round(W / 2 - lado / 2), Math.round(H - lado - 10 + (1 - k) * lado + sale * lado - brinco), lado, lado);
    }, globo);
  }
  // fuegos artificiales: cohetes que estallan en el color de la piel, más el escuadrón si baila
  function epica(titulo, sub) {
    const globo = el('div', { class: 'globo-fiesta epico' }, el('b', {}, titulo), sub ? el('span', {}, sub) : null);
    const COL = COLJ(), chispas = [], cohetes = [];
    let proximo = 0;
    lienzoEfecto(4200, (x, t, W, H) => {
      if (!quietoJ() && t > proximo && t < 3200) { cohetes.push({ x: W * (0.15 + Math.random() * 0.7), y: H, vy: -(9 + Math.random() * 4), c: COL[Math.floor(Math.random() * COL.length)], top: H * (0.15 + Math.random() * 0.3) }); proximo = t + 320; }
      cohetes.forEach(c => { c.y += c.vy; x.fillStyle = c.c; x.fillRect(c.x - 2, c.y, 4, 10); if (c.y <= c.top && !c.listo) { c.listo = true; for (let i = 0; i < 46; i++) { const a = i / 46 * 6.283, v = 2 + Math.random() * 4; chispas.push({ x: c.x, y: c.y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, c: c.c, vida: 1 }); } } });
      for (let i = cohetes.length - 1; i >= 0; i--) if (cohetes[i].listo) cohetes.splice(i, 1);
      chispas.forEach(p => { p.vy += 0.06; p.vx *= 0.985; p.x += p.vx; p.y += p.vy; p.vida -= 0.012; x.globalAlpha = Math.max(0, p.vida); x.fillStyle = p.c; x.fillRect(p.x - 1.5, p.y - 1.5, 3, 3); });
      x.globalAlpha = 1;
      const bailan = BAILAN();
      if (bailan.length) {
        const n = bailan.length, esc = Math.max(3, Math.min(6, Math.floor(W / (n * 22)))), lado = 16 * esc, x0 = (W - n * lado * 1.2) / 2, entra = Math.min(1, t / 400);
        bailan.forEach((s, k) => { const paso = Math.floor(t / 230 + k * 0.5) % 4; x.drawImage(PX.img(paso === 1 ? s + '_baila1' : paso === 3 ? s + '_baila2' : s + '_feliz'), Math.round(x0 + k * lado * 1.2), Math.round(H - lado - 12 + (1 - entra) * lado + (paso % 2 ? -3 * esc : 0)), lado, lado); });
      }
    }, globo);
  }
  // subir de nivel: letrero con rayos y una barra que se llena
  function subeNivel(nv) {
    const barra = el('i'), cartel = el('div', { class: 'cartel-nivel' }, el('div', { class: 'rayos' }), el('small', {}, `Nivel ${nv.i + 1}`), el('b', {}, nv.n), el('div', { class: 'barra' }, barra), el('span', {}, frase()));
    const conf = confetiDesde(70, null);
    lienzoEfecto(3400, x => { mueveConfeti(x, conf); }, cartel);
    setTimeout(() => { barra.style.width = '100%'; }, 120);
  }
  // trofeo del simulacro: bronce, plata u oro según la nota
  function trofeo(pct) {
    const t = pct >= 90 ? ['🥇', 'Oro', 'oro'] : pct >= 80 ? ['🥈', 'Plata', 'plata'] : ['🥉', 'Bronce', 'bronce'];
    const cartel = el('div', { class: 'cartel-trofeo ' + t[2] }, el('div', { class: 'medalla' }, t[0]), el('b', {}, `${t[1]} · ${pct} %`), el('span', {}, pct >= 90 ? '¡Unidad dominada!' : pct >= 80 ? '¡Muy cerca de la cima!' : '¡Aprobado! Repasa las que fallaste.'));
    const conf = confetiDesde(pct >= 90 ? 120 : 70, null);
    lienzoEfecto(3800, x => { mueveConfeti(x, conf); }, cartel);
    sonido(pct >= 90 ? 'leg' : 'logro');
  }
  /* tamaño: 'chispa' | 'salto' | 'fiesta' | 'epica' */
  function celebra(tam, titulo, sub) {
    if (tam === 'chispa') { toast(sub ? `${titulo} ${sub}` : titulo, masc + '_feliz'); sonido('ok'); return; }
    if (tam === 'salto') { salto(titulo, sub); sonido('ok'); return; }
    if (tam === 'fiesta') { fiesta(titulo, sub); sonido('logro'); return; }
    epica(titulo, sub); sonido('leg');
  }

  /* ——— lo que pasa en cada respuesta: racha, dominio por tema, errores vencidos y días de estudio ——— */
  function actividad() {
    E.st.dias[ahoraDia()] = 1;
    const h = new Date().getHours(); if (h < 7) E.st.mad = 1; if (h >= 23) E.st.noc = 1;
  }
  function anota(it, ok, origen) {   // origen: 'quiz' | 'sim' | 'jefe' | 'vof'
    actividad();
    const tema = it.tema || 'General'; (E.dom[tema] = E.dom[tema] || []).push(ok ? 1 : 0); if (E.dom[tema].length > 10) E.dom[tema].shift();
    if (ok) { E.st.aciertos++; if (E.st.fallos[it.id]) { delete E.st.fallos[it.id]; E.st.vencidos++; if (origen !== 'sim') setTimeout(() => celebra('salto', '¡Venciste un error! 🛡️', tt('Esa la habías fallado antes.', 'Esa la había fallado antes.')), 300); } }
    else E.st.fallos[it.id] = 1;
  }
  function anotaRacha(r) { if (r > E.st.rachaMax) E.st.rachaMax = r; }

  /* ——— logros ——— */
  const nWidgets = tipo => G.modulos.reduce((s, m) => s + m.bloques.filter(b => b && b.tipo === tipo && E.w[b.id]).length, 0);
  const JUEGOS = ['ordenar', 'emparejar', 'clasificar', 'hueco', 'error', 'raices', 'armayp', 'resorte', 'detective', 'lluvia', 'ruleta', 'ahorcado', 'escena', 'radar', 'arma', 'dictado', 'mision', 'habla'];
  const avanceGlobal = () => avanceTotal();
  const LOGROS = [
    ['primer', '🎯', 'Primer acierto', 'Acierta tu primera pregunta.', () => E.st.aciertos >= 1],
    ['racha5', '🔥', 'En racha', '5 respuestas correctas seguidas.', () => E.st.rachaMax >= 5],
    ['racha10', '☄️', 'Imparable', '10 seguidas.', () => E.st.rachaMax >= 10],
    ['racha20', '🌋', 'Leyenda en racha', '20 seguidas.', () => E.st.rachaMax >= 20, 1],
    ['vencer', '🛡️', 'Venciste un error', 'Acierta una pregunta que habías fallado.', () => E.st.vencidos >= 1],
    ['vencer10', '⚔️', 'Cazador de errores', 'Vence 10 errores.', () => E.st.vencidos >= 10],
    ['ejemplos5', '📖', 'Paso a paso', 'Termina 5 ejemplos resueltos.', () => nWidgets('resuelto') >= 5],
    ['juegos5', '🎮', 'Jugador', 'Completa 5 juegos.', () => JUEGOS.reduce((s, t) => s + nWidgets(t), 0) >= 5],
    ['modulo', '✅', 'Módulo completo', 'Lleva un módulo al 100 %.', () => G.modulos.some(m => unidades(m).length && avance(m) >= 1)],
    ['mitad', '🧭', 'A mitad de camino', 'Avance total del 50 %.', () => avanceGlobal() >= 0.5],
    ['todo', '👑', 'Todo el temario', 'Avance total del 100 %.', () => avanceGlobal() >= 0.999, 1],
    ['tarjetas10', '🧠', 'Memoria de acero', 'Domina 10 tarjetas.', () => Object.values(E.tj).filter(c => c >= 2).length >= 10],
    ['sim', '📝', 'Ensayo general', 'Termina un simulacro.', () => (E.sim.hist || []).length >= 1],
    ['sim70', '🥈', 'Aprobado', 'Saca 70 % o más en un simulacro.', () => (E.sim.hist || []).some(h => h.pct >= 70)],
    ['sim90', '🥇', 'Sobresaliente', 'Saca 90 % o más en un simulacro.', () => (E.sim.hist || []).some(h => h.pct >= 90), 1],
    ['jefe', '🐉', 'Cazajefes', 'Derrota un jefe final.', () => Object.keys(E.st.jefes).length >= 1],
    ['jefe3', '🗡️', 'Exterminador', 'Derrota 3 jefes distintos.', () => Object.keys(E.st.jefes).length >= 3],
    ['jefePerf', '💎', 'Sin un rasguño', 'Derrota un jefe sin perder corazones.', () => E.st.jefePerf >= 1, 1],
    ['memoria', '🃏', 'Memoria fotográfica', 'Completa un juego de memoria.', () => E.st.mem >= 1],
    ['vof', '👉', 'Instinto afilado', '10 aciertos seguidos en verdadero o falso.', () => E.st.vofRacha >= 10],
    ['record', '⏱️', 'Nuevo récord', 'Mejora un récord en un juego.', () => E.st.record >= 1],
    ['sobre', '🎁', 'Coleccionista', 'Abre tu primer sobre.', () => E.sob.ab >= 1],
    ['leg', '🌟', '¡Legendaria!', 'Consigue una carta legendaria.', () => CARTAS.some(c => c.r === 3 && E.cartas[c.id]), 1],
    ['album50', '📚', 'Medio álbum', 'Completa la mitad de la colección.', () => CARTAS.length && CARTAS.filter(c => E.cartas[c.id]).length >= CARTAS.length / 2],
    ['album100', '👑', 'Álbum completo', 'Consigue todas las cartas de la guía.', () => CARTAS.length && CARTAS.every(c => E.cartas[c.id]), 1],
    ['dorada', '✦', 'Carta dorada', 'Junta 3 copias de una carta: se vuelve dorada.', () => CARTAS.some(c => E.cartas[c.id] >= 3)],
    ['hazana', '🗡️', 'Hazaña', 'Gana una carta de hazaña.', () => CARTAS.some(c => c.tipo === 'Hazaña' && E.cartas[c.id])],
    ['madrugador', '🌅', 'Madrugador', 'Estudia antes de las 7 a. m.', () => E.st.mad],
    ['noctambulo', '🦉', 'Búho nocturno', 'Estudia después de las 11 p. m.', () => E.st.noc],
    ['constancia', '📅', 'Constancia', 'Estudia 3 días distintos.', () => Object.keys(E.st.dias).length >= 3],
    ['semana', '🏆', 'Hábito de campeón', 'Estudia 7 días distintos.', () => Object.keys(E.st.dias).length >= 7, 1]
  ].filter(l => !(G.sinLogros || []).includes(l[0]) && !(G.sinJefes && /^jefe/.test(l[0]))).map(([id, ic, n, d, ok, grande]) => ({ id, ic, n, d, ok, grande }));

  /* ——— cartas coleccionables, armadas solas con el contenido de cada módulo ——— */
  const RAREZA = ['Común', 'Rara', 'Épica', 'Legendaria'], POLVO = [5, 12, 30, 60], FABRICA = [40, 100, 250, 500];
  const regular = m => !/cierre/i.test(m.grupo || '') && m.num !== '0' && m.num !== '★' && m.bloques.some(b => b && (b.tipo === 'quiz' || b.tipo === 'tarjetas' || b.tipo === 'mision'));
  const CARTAS = [];
  /* Se arman todas las candidatas y se escoge un álbum de unas 50 (G.maxCartas), con unas 15 photocards
     (G.maxPhotocards): fijas los jefes y las hazañas; el resto se reparte por turnos entre los temas
     alternando tipos (fórmula, error, ejemplo, concepto, guía, deducción) para que haya de todo. */
  const MAXC = G.maxCartas || 50, MAXPC = G.maxPhotocards || 15, romano = ['', ' · II', ' · III', ' · IV'];
  const colas = [], sobrantes = [], jefes = [];
  G.modulos.filter(regular).forEach(m => {
    const s = guiaDe(m), base = { m: m.id, num: m.num, mod: m.corto || m.titulo }, corto = m.corto || m.titulo;
    const bich = m.bloques.find(b => b && b.tipo === 'bicho');
    const nombre = (PIEL.nombres || {})[s] || corto;
    const html = m.bloques.filter(b => typeof b === 'string').join('');
    const guia = [Object.assign({ id: m.id + '-p', r: 0, tipo: 'Guía', s, titulo: nombre, html: `<p>${textoPlano(bich ? bich.t : m.sub).replace(/([.!?])\s[\s\S]*$/, '$1').slice(0, 150)}</p>` }, base)];
    const conceptos = m.bloques.filter(b => b && b.tipo === 'tarjetas').flatMap(b => b.cartas).concat((m.palabras || []).map(p => [p.t, `${p.img && p.img.length < 5 ? p.img + ' ' : ''}${p.es}`])).slice(0, 8).map((c, k) =>
      Object.assign({ id: m.id + '-c' + k, r: 0, tipo: 'Concepto', s: ['documento', 'nota', 'hoja', 'tiza'][k % 4], titulo: textoPlano(c[0]).slice(0, 60) || 'Concepto', html: `<div class="cc-f">${c[1]}</div>` }, base));
    const formulas = [...html.matchAll(/<div class="formula">([\s\S]*?)<\/div>/g)].slice(0, 3).map((fm, k) =>
      Object.assign({ id: m.id + (k ? '-f' + k : '-f'), r: 1, tipo: 'Fórmula clave', s: ['llave', 'compas', 'matraz'][k], titulo: corto + romano[k], html: `<div class="cc-f">${fm[1]}</div>` }, base));
    const resueltos = m.bloques.filter(b => b && b.tipo === 'resuelto').slice(0, 4).map((b, k) =>   // se ganan terminando el ejemplo
      Object.assign({ id: m.id + '-r' + k, r: 1, tipo: 'Ejemplo resuelto', s: 'lupa', titulo: textoPlano(b.titulo || '').slice(0, 60) || `Ejemplo ${k + 1}`, html: `<div class="cc-f">${b.resultado || ''}</div>`, gana: () => !!E.w[b.id], como: tt('Termina este ejemplo resuelto', 'Termine este ejemplo resuelto') }, base));
    const errores = [], tr = html.match(/<div class="caja trampa"><b>([\s\S]*?)<\/b>([\s\S]*?)<\/div>/);
    if (tr) {   // cada error de la lista «① … ② …»
      const trozos = tr[2].replace(/<\/?p>/g, ' ').split(/[①②③④⑤⑥]/).map(x => x.trim()).filter(x => textoPlano(x).length > 8);
      (trozos.length ? trozos : [tr[2]]).slice(0, 3).forEach((x, k) => {
        const corta = textoPlano(x).length <= 190 ? x : textoPlano(x).replace(/\.\s[\s\S]*$/, '.').slice(0, 170);   // sin lookbehind: Safari < 16.4 no lo entiende
        errores.push(Object.assign({ id: m.id + (k ? '-e' + k : '-e'), r: 2, tipo: 'Error vencido', s: ['calavera', 'fantasma', 'slime'][k], titulo: `Trampa de ${corto}${romano[k]}`, html: `<p>${corta}</p>` }, base));
      });
    }
    const deducciones = [...html.matchAll(/<h2>([^<]*)<\/h2>((?:(?!<h2>)[\s\S])*?)<div class="deriv">[\s\S]*?<div class="dp final"><div>([\s\S]*?)<\/div>/g)].slice(0, 2).map((d, k) =>
      Object.assign({ id: m.id + '-d' + k, r: 2, tipo: 'Deducción', s: 'libro', titulo: (/^(la )?idea$/i.test(textoPlano(d[1]).trim()) ? 'La idea de ' + corto : textoPlano(d[1])).slice(0, 60), html: `<div class="cc-f">${d[3]}</div>` }, base));
    const tipos = [formulas, errores, resueltos, conceptos, guia, deducciones], cola = [];
    for (let i = 0; tipos.some(t => t[i]); i++) tipos.forEach(t => { if (t[i]) cola.push(t[i]); });
    colas.push(cola);
    if (!G.sinJefes && (preguntasDe(m).length >= 3 || (m.mision && (m.jefe || []).length >= 3))) jefes.push(Object.assign({ id: m.id + '-j', r: 3, tipo: 'Jefe final', s: 'trofeo', titulo: nombreJefe(m), html: `<p>${tt('Se gana derrotando', 'Se gana derrotando')} al jefe de «${corto}».</p>`, jefe: true }, base));
  });
  if (colas.length && G.cartasPorTema) {
    /* Guía que crece por unidades (G.cartasPorTema = n): cada tema pone siempre sus primeras n cartas, así que agregar temas
       no cambia las que ya se ganaron. Las hazañas son por unidad (m.unidad) y no hay photocards automáticas. */
    colas.forEach(c => CARTAS.push(...c.slice(0, G.cartasPorTema)));
    (G.photocards || []).forEach(c => { const m = G.modulos.find(x => x.id === c.m); if (m) CARTAS.push({ id: 'pc-' + c.m, r: 2, tipo: 'Photocard', s: c.s, titulo: textoPlano(c.titulo), html: `<div class="cc-f">${c.f}</div><p>${c.frase || ''}</p>`, m: c.m, num: m.num, mod: m.corto || m.titulo }); });
    CARTAS.push(...jefes);
    [...new Set(G.modulos.filter(regular).map(m => m.unidad))].forEach(u => {
      const ms = G.modulos.filter(m => regular(m) && m.unidad === u), num = String(u || '').replace(/^u0?/, '');
      const pon = (id, t, s, d, ok) => CARTAS.push({ id: `g-${u}-${id}`, r: 3, tipo: 'Hazaña', s, titulo: t, html: `<p>${d}</p>`, gana: ok, como: d, num, mod: '' });
      pon('todo', `Unidad ${num} completa`, 'castillo', `Termina todos los temas de la unidad ${num} al 100 %.`, () => ms.every(m => avance(m) >= 1));
      if (G.sinJefes) pon('jefe', G.sinJefes.n || 'Jefe final', 'trofeo', 'Vence al jefe final de la unidad.', () => !!(window.APP && APP.aprobada && APP.aprobada()));   // G.sinJefes: un solo jefe por unidad, fuera de la guía (en la app)
      else pon('jefes', `Cazador de la unidad ${num}`, 'espada', `Derrota a todos los jefes de la unidad ${num}.`, () => conJefe(ms[0]).every(m => E.st.jefes[m.id + '-jefe']));
      if ((G.simulacro || []).some(x => x.unidad === u)) { const niv = G.simulacro.find(x => x.unidad === u).nivel; pon('sim', `Maestría de la unidad ${num}`, 'estrella', `Saca 90 % o más en la prueba de la unidad ${num}.`, () => (E.sim.hist || []).some(h => h.filtro === niv && h.n >= 8 && h.pct >= 90)); }
    });
  } else if (colas.length) {
    const regs = G.modulos.filter(regular), simMax = () => Math.max(0, ...(E.sim.hist || []).map(h => h.pct));
    const hazanas = [['sim90', 'Maestro del simulacro', 'estrella', 'Saca 90 % o más en el simulacro.', () => simMax() >= 90],
      ['todo', 'Guía completa', 'castillo', 'Termina todos los temas al 100 %.', () => regs.length && regs.every(m => avance(m) >= 1)],
      ['jefes', 'Cazador de jefes', 'espada', 'Derrota a todos los jefes finales.', () => conJefe().length > 0 && conJefe().every(m => E.st.jefes[m.id + '-jefe'])]
    ].filter(([id]) => id !== 'sim90' || !regs.some(m => m.mision) || (G.simulacro || []).length).map(([id, t, s, d, ok]) => ({ id: 'g-' + id, r: 3, tipo: 'Hazaña', s, titulo: t, html: `<p>${d}</p>`, gana: ok, como: d, num: '', mod: '' }));
    // photocards: las de la guía y, hasta completar, unas automáticas con el escuadrón y una fórmula o deducción que no entró
    const pcs = (G.photocards || []).slice(0, MAXPC).map(c => { const m = G.modulos.find(x => x.id === c.m); return { id: 'pc-' + c.m, r: 2, tipo: 'Photocard', s: c.s, titulo: textoPlano(c.titulo), html: `<div class="cc-f">${c.f}</div><p>${c.frase || ''}</p>`, m: c.m, num: m ? m.num : '', mod: m ? m.corto || m.titulo : '' }; });
    let resto = Math.max(0, MAXC - jefes.length - hazanas.length - MAXPC);
    const elegidas = [];
    for (let i = 0; resto > 0 && colas.some(c => c[i]); i++) colas.forEach(c => { if (resto > 0 && c[i]) { elegidas.push(c[i]); resto--; } });
    const sob = colas.map(c => c.filter(x => !elegidas.includes(x) && (x.tipo === 'Fórmula clave' || x.tipo === 'Deducción')));
    for (let i = 0; sob.some(c => c[i]); i++) sob.forEach(c => { if (c[i]) sobrantes.push(c[i]); });   // un tema a la vez
    const otras = colas.map(c => c.filter(x => !elegidas.includes(x) && !x.gana && (x.tipo === 'Concepto' || x.tipo === 'Error vencido')));
    for (let i = 0; otras.some(c => c[i]); i++) otras.forEach(c => { if (c[i]) sobrantes.push(c[i]); });   // si no alcanzan las fórmulas
    const equipo = (G.escuadron && G.escuadron.length ? G.escuadron : [MASC]).filter(s => PX.sprites[s]);
    while (pcs.length < MAXPC && sobrantes.length) {
      const x = sobrantes.shift();
      pcs.push({ id: 'pa-' + x.id, r: 2, tipo: 'Photocard', s: equipo[pcs.length % equipo.length] || MASC, titulo: x.titulo, html: `${x.html}<p>${FRASES[pcs.length % FRASES.length]}</p>`, m: x.m, num: x.num, mod: x.mod });
    }
    // si faltaron photocards, esas plazas vuelven a las cartas normales
    const usadas = new Set(pcs.map(p => p.id.replace(/^pa-/, ''))), libres = [];
    for (let i = 0; colas.some(c => c[i]); i++) colas.forEach(c => { if (c[i] && !elegidas.includes(c[i]) && !usadas.has(c[i].id)) libres.push(c[i]); });
    elegidas.push(...libres.slice(0, Math.max(0, MAXPC - pcs.length)));
    CARTAS.push(...elegidas, ...pcs, ...jefes, ...hazanas);
  }
  const fija = c => c.jefe || c.gana;   // las que no salen en sobres ni se fabrican

  function preguntasDe(m) { return m.bloques.filter(b => b && b.tipo === 'quiz').flatMap(b => b.items); }
  function nombreJefe(m) {
    if (m.jefeNombre) return m.jefeNombre;
    const en = PIEL.enemigos; if (en && en.length) return en[G.modulos.indexOf(m) % en.length].n;
    const cj = G.jefes || {}, { i } = etapaJefe(m);
    if (cj.nombres && cj.nombres.length) return cj.nombres[Math.min(i, cj.nombres.length - 1)];
    const N = ['La Gran Duda', 'Errorón', 'El Signo Perdido', 'La Constante Olvidada', 'Trampa Mayor', 'El Despeje Torcido', 'Doña Unidad Equivocada', 'El Cero Escondido', 'Capitán Redondeo', 'La Raíz Falsa', 'Señor Paréntesis', 'El Límite Fantasma'];
    return N[G.modulos.indexOf(m) % N.length];
  }

  /* jefes que evolucionan: el jefe de cada módulo es una etapa más del anterior. Las 5 etapas se reparten entre los
     módulos con jefe y cada una suma un rasgo al dibujo y una habilidad (2 regenera, 3 coraza, 4 furia, 5 segunda
     fase). G.jefes = { forma: 'roca' | 'monstruo', nombres: [uno por jefe, en orden] } cambia el dibujo y los nombres. */
  function conJefe(ref) { return G.modulos.filter(m => regular(m) && (!ref || m.unidad === ref.unidad) &&   // con m.unidad, los jefes evolucionan dentro de cada unidad
    (preguntasDe(m).length >= 3 || (m.jefe || []).length >= 3)); }
  function etapaJefe(m) {
    const l = conJefe(m), n = l.length, i = Math.max(0, l.indexOf(m));
    if (m.mision) return { i, n, e: Math.min(5, 1 + i) };   // cursos de idiomas: crecen de misión en misión; el primero es fácil
    return { i, n, e: n <= 1 ? 5 : 1 + Math.round(i * 4 / (n - 1)) };
  }
  function habilidades(e) {
    return [['♻️ Regenera', 'cada error tuyo le devuelve 1 de vida'], ['🛡️ Coraza', 'tiene 25 % más de vida'],
      ['🔥 Furia', 'bajo la mitad de vida se enfurece, pero tus críticos pegan triple'], ['💀 Segunda fase', 'al caer renace una vez con la mitad de la vida']].slice(0, Math.max(0, e - 1));
  }

  /* sobres ganados: uno por cada 120 puntos, por módulo completo, por jefe derrotado y por simulacro aprobado */
  function sobresGanados() {
    const base = puntos() - E.xp;   // los puntos de las cartas y logros no dan sobres (no se alimenta a sí mismo)
    return Math.floor(base / 120) + G.modulos.filter(m => unidades(m).length && avance(m) >= 1).length + Object.keys(E.st.jefes).length + Math.min(3, (E.sim.hist || []).filter(h => h.pct >= 70).length);
  }
  const sobresPendientes = () => Math.max(0, sobresGanados() - E.sob.ab);
  const guardaSolo = () => { try { localStorage.setItem(CLAVE, JSON.stringify(E)); } catch (e) {} };

  /* revisa logros y sobres nuevos; la llama refrescaBarra (después de cada guardado) */
  let revisando = false;
  function revisaJuego() {
    if (revisando || !CARTAS) return; revisando = true;
    const ganadas = CARTAS.filter(c => c.gana && !E.cartas[c.id] && c.gana());
    ganadas.forEach(c => { E.cartas[c.id] = 1; E.xp += 5; });
    const nuevos = LOGROS.filter(l => !E.lg[l.id] && l.ok());
    nuevos.forEach(l => { E.lg[l.id] = Date.now(); E.xp += 20; });
    const pend = sobresPendientes(), avisaSobre = sobresGanados() > E.sob.vistos;
    if (avisaSobre) E.sob.vistos = sobresGanados();
    if (nuevos.length || avisaSobre || ganadas.length) guardaSolo();
    ganadas.forEach((c, i) => setTimeout(() => { if (c.r === 3) celebra('epica', '🌟 ¡Carta legendaria!', c.titulo); else toast(`🃏 ¡Carta ganada: ${textoPlano(c.titulo)}! Mírala en tu álbum.`, 'trofeo'); sonido(c.r === 3 ? 'leg' : 'carta'); }, 400 + (nuevos.length * 2300) + i * 1800));
    nuevos.forEach((l, i) => setTimeout(() => { celebra(l.grande ? 'epica' : 'salto', `${l.ic} ¡Logro: ${l.n}!`, l.d + ' +20 pts'); }, 700 + i * 2300));
    if (avisaSobre) setTimeout(() => { toast(`🎁 ¡Sobre nuevo! Tienes ${pend} por abrir en tu álbum.`, 'trofeo'); sonido('sobre'); }, 600 + nuevos.length * 2300);
    pintaChipProgreso();
    revisando = false;
    if (nuevos.length) setTimeout(refrescaBarra, 0);
  }

  /* ——— carta: rareza con brillo; la legendaria es holográfica y sigue al dedo o al mouse ——— */
  function cartaEl(c, tiene, opc) {
    opc = opc || {};
    const dorada = tiene && (opc.n || 0) >= 3;
    const k = el('div', { class: `cc r${c.r}` + (tiene ? '' : ' falta') + (dorada ? ' dorada' : '') + (opc.reverso ? ' boca-abajo' : '') });
    const frente = el('div', { class: 'cc-cara cc-fr' },
      el('div', { class: 'cc-cab' }, el('span', {}, c.tipo), el('span', { class: 'cc-est' }, '★'.repeat(c.r + 1))),
      el('div', { class: 'cc-arte' }, PX.icono(tiene ? (PX.sprites[c.s + '_feliz'] ? c.s + '_feliz' : c.s) : c.s, 72)),
      el('b', { class: 'cc-tit' }, tiene ? c.titulo : '???'),
      el('div', { class: 'cc-txt', html: tiene ? c.html : `<p>${c.jefe ? 'Derrota al jefe del tema' : c.como || 'Sale en los sobres'}</p>` }),
      el('div', { class: 'cc-pie' }, el('span', {}, c.num ? `Tema ${c.num}` : ''), el('span', {}, dorada ? '✦ Dorada' : RAREZA[c.r])),
      el('div', { class: 'cc-brillo' }));
    const atras = el('div', { class: 'cc-cara cc-re' }, PX.icono(MASC, 64), el('b', {}, G.titulo || ''));
    k.append(el('div', { class: 'cc-in' }, frente, atras));
    if (tiene && c.r >= 1) {
      k.addEventListener('pointermove', e => { const r = k.getBoundingClientRect(); k.style.setProperty('--mx', ((e.clientX - r.left) / r.width * 100).toFixed(1) + '%'); k.style.setProperty('--my', ((e.clientY - r.top) / r.height * 100).toFixed(1) + '%'); k.style.setProperty('--rx', ((e.clientY - r.top) / r.height - 0.5) * -14 + 'deg'); k.style.setProperty('--ry', ((e.clientX - r.left) / r.width - 0.5) * 14 + 'deg'); });
      k.addEventListener('pointerleave', () => { ['--rx', '--ry'].forEach(v => k.style.setProperty(v, '0deg')); });
    }
    if (opc.n > 1) k.append(el('span', { class: 'cc-n' }, '×' + opc.n));
    return k;
  }

  /* abrir un sobre: tiembla, se rasga y salen cuatro cartas boca abajo que se voltean al tocarlas */
  function sacaCartas() {
    const peso = [60, 27, 10, 3], hay = [0, 1, 2, 3].map(r => CARTAS.filter(c => c.r === r && !fija(c)));
    const saca = minR => {
      let r; do { const x = Math.random() * 100; r = x < peso[0] ? 0 : x < peso[0] + peso[1] ? 1 : x < 97 ? 2 : 3; } while (r < minR);
      while (r > 0 && !hay[r].length) r--; while (!hay[r].length && r < 3) r++;
      const lista = hay[r]; if (!lista.length) return null;
      const bolsa = lista.flatMap(c => (E.cartas[c.id] ? [c] : [c, c, c, c]));   // las que faltan salen 4 veces más
      return bolsa[Math.floor(Math.random() * bolsa.length)];
    };
    return [saca(0), saca(0), saca(0), saca(1)].filter(Boolean);
  }
  function abreSobre(alCerrar) {
    if (!sobresPendientes() || !CARTAS.some(c => !fija(c))) return;
    E.sob.ab++; const sale = sacaCartas(); let polvo = 0;
    sale.forEach(c => { if (E.cartas[c.id]) polvo += POLVO[c.r]; E.cartas[c.id] = (E.cartas[c.id] || 0) + 1; E.xp += 2; });
    E.polvo += polvo; guarda();
    sonido('sobre'); vibra(30);
    const capa = el('div', { class: 'capa-sobre' }), sobre = el('div', { class: 'sobre' }, el('div', { class: 'sobre-tapa' }), PX.icono(MASC, 64), el('b', {}, 'Sobre de estudio'), el('small', {}, tt('Tócalo para abrirlo', 'Tóquelo para abrirlo')));
    const fila = el('div', { class: 'fila-cartas' }), pie = el('div', { class: 'pie-sobre' });
    capa.append(sobre, fila, pie); document.body.append(capa);
    let abierto = false, volteadas = 0;
    sobre.addEventListener('click', () => {
      if (abierto) return; abierto = true; sobre.classList.add('rasga'); vibra([20, 40, 20]);
      setTimeout(() => {
        sobre.remove();
        sale.forEach((c, i) => {
          const k = cartaEl(c, true, { reverso: true }); k.style.animationDelay = i * 0.12 + 's'; k.classList.add('vuela');
          k.addEventListener('click', () => {
            if (!k.classList.contains('boca-abajo')) return;
            k.classList.remove('boca-abajo'); volteadas++; sonido(c.r >= 2 ? 'leg' : 'carta'); vibra(c.r >= 2 ? [30, 30, 60] : 15);
            if (E.cartas[c.id] === 1) k.append(el('span', { class: 'cc-nueva' }, '¡Nueva!'));
            if (c.r === 3) setTimeout(() => celebra('epica', '🌟 ¡Carta legendaria!', c.titulo), 350);
            else if (c.r === 2) setTimeout(() => celebra('salto', '✨ ¡Carta épica!', c.titulo), 350);
            if (volteadas === sale.length) {
              pie.innerHTML = '';
              pie.append(el('p', { html: polvo ? `Las repetidas se volvieron <b>${polvo} ✨ polvo</b> para fabricar las que faltan.` : '¡Todas a tu álbum!' }),
                el('div', { class: 'fila' }, sobresPendientes() ? el('button', { class: 'btn prim', onclick: () => { capa.remove(); abreSobre(alCerrar); } }, `🎁 Abrir otro (${sobresPendientes()})`) : null,
                  el('button', { class: 'btn', onclick: () => { capa.remove(); alCerrar && alCerrar(); } }, 'Guardar en el álbum')));
            }
          });
          fila.append(k);
        });
        pie.append(el('p', {}, tt('Toca cada carta para voltearla.', 'Toque cada carta para voltearla.')));
      }, 650);
    });
  }

  /* ——— panel «Mi progreso»: colección, logros, dominio por tema y ajustes ——— */
  function pintaChipProgreso() {
    const c = $('#chip-prog'); if (!c) return pintaRacha();
    const n = sobresPendientes(); c.innerHTML = `🎒 Mi progreso${n ? ` <b class="globito">${n}</b>` : ''}`;
    pintaRacha();
  }
  function pintaRacha() { const r = $('#chip-racha'); if (r) { r.style.display = racha >= 2 ? '' : 'none'; r.innerHTML = `🔥 <b>${racha}</b>`; r.classList.toggle('grande', racha >= 5); }
  }
  function panelProgreso(pestana) {
    const capa = el('div', { class: 'capa-panel' }), caja = el('div', { class: 'panel-prog' }), cuerpo = el('div', { class: 'pp-cuerpo' });
    const tabs = el('div', { class: 'pp-tabs' });
    const cierra = () => capa.remove();
    capa.addEventListener('click', e => { if (e.target === capa) cierra(); });
    const PEST = [['col', '🃏 Colección'], ['log', '🏅 Logros'], ['dom', '📊 Dominio'], ['aj', '⚙️ Ajustes']];
    const ver = id => {
      tabs.querySelectorAll('button').forEach(b => b.classList.toggle('activo', b.dataset.p === id));
      cuerpo.innerHTML = '';
      if (id === 'col') cuerpo.append(vistaColeccion(() => ver('col')));
      if (id === 'log') cuerpo.append(vistaLogros());
      if (id === 'dom') cuerpo.append(vistaDominio(cierra));
      if (id === 'aj') cuerpo.append(vistaAjustes());
    };
    PEST.forEach(([id, t]) => tabs.append(el('button', { 'data-p': id, onclick: () => ver(id) }, t)));
    caja.append(el('div', { class: 'pp-top' }, el('b', {}, '🎒 Mi progreso'), el('span', { class: 'pp-xp' }, `⭐ ${puntos()} pts · ${nivel(puntos()).n}`), el('button', { class: 'btn', onclick: cierra }, '✕')), tabs, cuerpo);
    capa.append(caja); document.body.append(capa);
    ver(pestana || 'col');
  }
  function vistaColeccion(repinta) {
    const w = el('div'), tengo = CARTAS.filter(c => E.cartas[c.id]).length, pend = sobresPendientes();
    w.append(el('div', { class: 'pp-resumen' },
      el('span', {}, `Álbum: ${tengo} de ${CARTAS.length}`), el('span', {}, `✦ Doradas: ${CARTAS.filter(c => E.cartas[c.id] >= 3).length}`), el('span', {}, `✨ Polvo: ${E.polvo}`),
      pend ? el('button', { class: 'btn prim', onclick: () => abreSobre(repinta) }, `🎁 Abrir sobre (${pend})`) : el('span', { class: 'tenue' }, tt('Gana sobres sumando puntos, completando módulos, venciendo jefes y aprobando simulacros.', 'Gane sobres sumando puntos, completando módulos, venciendo jefes y aprobando simulacros.'))));
    const barra = el('div', { class: 'barra grande' }, el('i', { style: `width:${CARTAS.length ? tengo / CARTAS.length * 100 : 0}%` }));
    w.append(barra);
    [3, 2, 1, 0].forEach(r => {
      const lista = CARTAS.filter(c => c.r === r); if (!lista.length) return;
      w.append(el('h3', { class: 'pp-h' }, `${'★'.repeat(r + 1)} ${RAREZA[r]} · ${lista.filter(c => E.cartas[c.id]).length}/${lista.length}`));
      const rej = el('div', { class: 'rejilla-cc' });
      lista.forEach(c => {
        const tiene = !!E.cartas[c.id], k = cartaEl(c, tiene, { n: E.cartas[c.id] });
        if (tiene) { k.classList.add('ampliable'); k.addEventListener('click', () => ampliaCarta(c)); }
        if (!tiene && !fija(c)) {
          const puede = E.polvo >= FABRICA[r];
          k.append(el('button', { class: 'btn fabricar' + (puede ? ' prim' : ''), onclick: e => { e.stopPropagation(); if (!puede) return; E.polvo -= FABRICA[r]; E.cartas[c.id] = 1; guarda(); sonido('carta'); celebra(r >= 2 ? 'salto' : 'chispa', '✨ ¡Fabricada!', c.titulo); repinta(); } }, `✨ ${FABRICA[r]}`));
        }
        rej.append(k);
      });
      w.append(rej);
    });
    return w;
  }
  /* la carta en grande, con todo su texto */
  function ampliaCarta(c) {
    const capa = el('div', { class: 'capa-sobre capa-ampliada' }), k = cartaEl(c, true, { n: E.cartas[c.id] });
    k.classList.add('grande'); sonido('carta');
    capa.append(k, el('div', { class: 'pie-sobre' }, el('button', { class: 'btn', onclick: () => capa.remove() }, 'Cerrar')));
    capa.addEventListener('click', e => { if (e.target === capa) capa.remove(); });
    document.body.append(capa);
  }
  function vistaLogros() {
    const w = el('div'), hechos = LOGROS.filter(l => E.lg[l.id]).length;
    w.append(el('div', { class: 'pp-resumen' }, el('span', {}, `${hechos} de ${LOGROS.length} logros`), el('span', {}, `🔥 Mejor racha: ${E.st.rachaMax}`), el('span', {}, `📅 Días de estudio: ${Object.keys(E.st.dias).length}`)));
    const rej = el('div', { class: 'rejilla-logros' });
    LOGROS.forEach(l => rej.append(el('div', { class: 'logro' + (E.lg[l.id] ? ' hecho' : '') + (l.grande ? ' grande' : '') }, el('span', { class: 'ic' }, E.lg[l.id] ? l.ic : '🔒'), el('div', {}, el('b', {}, l.n), el('small', {}, l.d)))));
    w.append(rej);
    return w;
  }
  function vistaDominio(cierra) {
    const w = el('div'), temas = {};
    G.modulos.forEach(m => preguntasDe(m).forEach(it => { const t = it.tema || 'General'; temas[t] = temas[t] || {}; temas[t][m.id] = (temas[t][m.id] || 0) + 1; }));
    (G.simulacro || []).forEach(it => { const t = it.tema || 'General'; temas[t] = temas[t] || {}; });
    const filas = Object.keys(temas).map(t => { const h = E.dom[t] || [], p = h.length ? h.reduce((a, b) => a + b, 0) / h.length : null; const mod = Object.entries(temas[t]).sort((a, b) => b[1] - a[1])[0]; return { t, p, n: h.length, mod: mod && mod[0] }; });
    filas.sort((a, b) => (a.p == null ? 2 : a.p) - (b.p == null ? 2 : b.p));
    const flojo = filas.find(f => f.p != null && f.p < 0.7);
    w.append(el('p', { class: 'pp-consejo', html: flojo ? `💡 Lo más flojo ahora: <b>${flojo.t}</b> (${Math.round(flojo.p * 100)} %). ${tt('Repásalo y vuelve a intentar sus preguntas.', 'Repáselo y vuelva a intentar sus preguntas.')}` : filas.some(f => f.p != null) ? '💪 Vas bien en todo lo que has respondido. Responde más para medir los demás temas.' : tt('Responde preguntas y aquí verás qué temas dominas y cuáles están flojos.', 'Responda preguntas y aquí verá qué temas domina y cuáles están flojos.') }));
    filas.forEach(f => {
      const m = G.modulos.find(x => x.id === f.mod), col = f.p == null ? 'var(--borde2)' : f.p >= 0.75 ? 'var(--verde)' : f.p >= 0.5 ? 'var(--oro)' : 'var(--rojo)';
      w.append(el('div', { class: 'dom-fila' }, el('span', { class: 'dom-t' }, f.t), el('div', { class: 'barra' }, el('i', { style: `width:${f.p == null ? 0 : Math.round(f.p * 100)}%;background:${col}` })),
        el('span', { class: 'dom-p' }, f.p == null ? '—' : Math.round(f.p * 100) + ' %'),
        m ? el('button', { class: 'btn mini', onclick: () => { cierra(); ir(m.id); } }, `Tema ${m.num}`) : el('span')));
    });
    w.append(calibracion(cierra));
    w.append(el('p', { class: 'tenue', html: tt('Se calcula con tus últimas 10 respuestas de cada tema (preguntas, simulacro, jefes y verdadero o falso).', 'Se calcula con sus últimas 10 respuestas de cada tema (preguntas, simulacro, jefes y verdadero o falso).') }));
    return w;
  }
  function vistaAjustes() {
    const w = el('div', { class: 'pp-ajustes' });
    const ch = (k, t) => { const i = el('input', { type: 'checkbox' }); i.checked = !!E.aj[k]; i.addEventListener('change', () => { E.aj[k] = i.checked; guarda(); if (k === 'son' && i.checked) sonido('ok'); if (k === 'vib' && i.checked) vibra(40); pintaSonido(); }); return el('label', {}, i, ' ', t); };
    w.append(ch('son', '🔊 Sonidos'), ch('vib', '📳 Vibración en el celular'));
    return w;
  }
  function pintaSonido() { const b = $('#chip-son'); if (b) b.textContent = E.aj.son ? '🔊' : '🔇'; }

  /* ——— arena del módulo: memoria, verdadero o falso y jefe final, armados con el contenido del módulo ——— */
  function arena(m) {
    const its = preguntasDe(m), pares = m.bloques.filter(b => b && b.tipo === 'tarjetas').flatMap(b => b.cartas).map(c => [c[0], c[1]])
      .concat(m.bloques.filter(b => b && b.tipo === 'emparejar').flatMap(b => b.pares)).concat((m.palabras || []).map(p => [p.t, p.es]));   // guías de idiomas: las palabras de la misión
    const modos = [];
    if (pares.length >= 3) modos.push(['mem', '🃏 Memoria', () => juegoMemoria({ id: m.id + '-mem', pares })]);
    if (its.length >= 2) modos.push(['vof', '👉 ¿Verdadero o falso?', () => vof({ id: m.id + '-vof', items: its })]);
    const jf = (m.jefe || []).length >= 3 ? m.jefe : its;   // m.jefe: preguntas reservadas para el jefe (las más difíciles)
    if (jf.length >= 3 && !G.sinJefes) modos.push(['jefe', '🐉 Jefe final', () => jefe({ id: m.id + '-jefe', items: jf, m })]);
    if (!modos.length) return null;
    const w = el('div', { class: 'widget arena' }, ...cabWidget('trofeo', 'Arena del módulo', tt('Juega con lo que acabas de estudiar', 'Juegue con lo que acaba de estudiar'),
      G.sinJefes ? tt('Dos juegos cortos con lo de este tema. Ninguno cuenta para la prueba.', 'Dos juegos cortos con lo de este tema. Ninguno cuenta para la prueba.') : tt('Escoge un juego. El jefe final pelea con las preguntas del módulo: tienes 3 corazones y comodines.', 'Escoja un juego. El jefe final pelea con las preguntas del módulo: tiene 3 corazones y comodines.')));
    const botones = el('div', { class: 'arena-modos' }), zona = el('div', { class: 'arena-zona' });
    modos.forEach(([id, t, fn]) => botones.append(el('button', { class: 'btn' + (E.rec[m.id + '-' + id] != null || (id === 'jefe' && E.st.jefes[m.id + '-jefe']) ? ' ganado' : ''), onclick: e => { botones.querySelectorAll('.btn').forEach(b => b.classList.remove('prim')); e.currentTarget.classList.add('prim'); zona.innerHTML = ''; zona.append(fn()); } }, t)));
    w.append(botones, zona);
    return w;
  }

  // récord: menor es mejor si menor=true (tiempo, movimientos); devuelve si es nuevo
  function registraRecord(id, v, menor) {
    const ant = E.rec[id], nuevo = ant == null || (menor ? v < ant : v > ant);
    if (nuevo) { E.rec[id] = v; if (ant != null) { E.st.record++; setTimeout(() => celebra('chispa', '⏱️ ¡Nuevo récord!', ''), 200); } guarda(); }
    return { nuevo: nuevo && ant != null, mejor: E.rec[id], primero: ant == null };
  }

  /* memoria: parejas boca abajo; menos movimientos es mejor */
  function juegoMemoria(b) {
    const pares = baraja(b.pares).slice(0, 6), w = el('div', { class: 'juego-memoria' });
    const rej = el('div', { class: 'mem-rej' }), info = el('div', { class: 'marcador' }), fin = el('div');
    let abiertas = [], hechas = 0, movs = 0, bloq = false, t0 = 0;
    const marcador = () => { info.innerHTML = `Movimientos: <b>${movs}</b> · Parejas: <b>${hechas}</b>/${pares.length}${E.rec[b.id] != null ? ` · Récord: <b>${E.rec[b.id]}</b>` : ''}`; };
    const iniciar = () => {
      rej.innerHTML = ''; fin.innerHTML = ''; abiertas = []; hechas = 0; movs = 0; bloq = false; t0 = Date.now(); marcador();
      baraja(pares.flatMap((p, i) => [{ i, h: p[0], lado: 'a' }, { i, h: p[1], lado: 'b' }])).forEach(c => {
        const k = el('button', { class: 'mem-c' }, el('div', { class: 'mem-in' }, el('div', { class: 'mem-re' }, PX.icono(MASC, 40)), el('div', { class: 'mem-fr ' + c.lado, html: c.h })));
        k.addEventListener('click', () => {
          if (bloq || k.classList.contains('vuelta') || k.classList.contains('lista')) return;
          k.classList.add('vuelta'); abiertas.push({ c, k }); sonido('carta');
          if (abiertas.length === 2) {
            movs++; const [a, b2] = abiertas; abiertas = [];
            if (a.c.i === b2.c.i) { a.k.classList.add('lista'); b2.k.classList.add('lista'); hechas++; vibra(15); sonido('ok');
              if (hechas === pares.length) {
                const r = registraRecord(b.id, movs, true); E.st.mem++; if (r.primero) E.xp += 15; guarda();
                fin.innerHTML = `<div class="caja clave"><b>¡Memoria completa!</b> ${movs} movimientos en ${Math.round((Date.now() - t0) / 1000)} s.${r.nuevo ? ' ¡Nuevo récord!' : ''}</div>`;
                celebra('salto', '🃏 ¡Todas las parejas!', r.primero ? '+15 pts' : '');
              }
            } else { bloq = true; vibra(60); setTimeout(() => { a.k.classList.remove('vuelta'); b2.k.classList.remove('vuelta'); bloq = false; }, 900); }
            marcador();
          }
        });
        rej.append(k);
      });
    };
    iniciar();
    w.append(el('p', { class: 'instr', html: tt('Voltea dos cartas: si son pareja (pregunta y respuesta) se quedan arriba. Gana con menos movimientos.', 'Voltee dos cartas: si son pareja (pregunta y respuesta) se quedan arriba. Gane con menos movimientos.') }), rej, el('div', { class: 'fila' }, info, el('button', { class: 'btn', onclick: iniciar }, '↺ Otra partida')), fin);
    return w;
  }

  /* verdadero o falso: una respuesta propuesta; deslizar a la derecha = correcta, a la izquierda = incorrecta */
  function vof(b) {
    const w = el('div', { class: 'juego-vof' }), zona = el('div', { class: 'vof-zona' }), info = el('div', { class: 'marcador' }), exp = el('div'), botones = el('div', { class: 'fila vof-bot' });
    let cola = [], k = 0, bien = 0, rachaV = 0, mejorR = 0, bloq = false;
    // si el módulo trae pocas preguntas, se completa con las del simulacro de los mismos temas
    const temas = new Set(b.items.map(it => it.tema)), extra = (G.simulacro || []).filter(it => temas.has(it.tema) && !b.items.includes(it));
    const ronda = () => baraja(b.items).concat(baraja(extra)).slice(0, 8).map(it => { const ok = Math.random() < 0.5; const malas = it.ops.map((_, i) => i).filter(i => i !== it.ok); const i = ok ? it.ok : malas[Math.floor(Math.random() * malas.length)]; return { it, i, ok }; });
    const marcador = () => { info.innerHTML = `Ronda <b>${Math.min(k + 1, cola.length)}</b>/${cola.length} · aciertos <b>${bien}</b> · combo <b>${rachaV >= 3 ? '🔥×' + rachaV : rachaV}</b>`; };
    const responde = dice => {
      if (bloq || k >= cola.length) return; bloq = true;
      const c = cola[k], acierta = dice === c.ok, card = zona.querySelector('.vof-c');
      anota(c.it, acierta, 'vof');
      if (acierta) { bien++; rachaV++; mejorR = Math.max(mejorR, rachaV); if (rachaV > E.st.vofRacha) E.st.vofRacha = rachaV; sonido('ok'); vibra(15); } else { rachaV = 0; sonido('mal'); vibra([60, 40, 60]); }
      if (card) card.classList.add(dice ? 'va-der' : 'va-izq', acierta ? 'acierta' : 'falla');
      exp.innerHTML = `<div class="exp ${acierta ? 'ok' : 'no'}">${acierta ? '✔ <b>¡Bien!</b> ' : '✘ <b>No.</b> '}${c.ok ? 'Esa respuesta <b>es correcta</b>.' : `Esa respuesta <b>es incorrecta</b>; la correcta es: ${c.it.ops[c.it.ok]}`}<br>${(c.it.j && c.it.j[c.i]) || ''}</div>` + cuadroSolucion(c.it, null, null);
      guarda(); marcador();
      botones.innerHTML = ''; botones.append(el('button', { class: 'btn prim', onclick: () => { k++; muestra(); } }, k + 1 < cola.length ? 'Siguiente →' : 'Ver resultado'));
    };
    const muestra = () => {
      exp.innerHTML = ''; bloq = false; zona.innerHTML = ''; marcador();
      if (k >= cola.length) {
        const pct = Math.round(bien / cola.length * 100), r = registraRecord(b.id, pct, false);
        if (r.primero && pct >= 70) E.xp += 15; guarda();
        zona.append(el('div', { class: 'vof-fin' }, el('b', {}, `${bien} de ${cola.length} · ${pct} %`), el('span', {}, `Mejor combo: ${mejorR}${r.nuevo ? ' · ¡Nuevo récord!' : ''}`)));
        if (pct >= 70) celebra(pct === 100 ? 'fiesta' : 'salto', pct === 100 ? '👉 ¡Perfecto!' : '👉 ¡Buen instinto!', `${pct} %`);
        botones.innerHTML = ''; botones.append(el('button', { class: 'btn prim', onclick: empezar }, '↺ Otra ronda')); return;
      }
      const c = cola[k];
      const card = el('div', { class: 'vof-c' }, c.it.dib ? el('div', { class: 'dib-preg', html: c.it.dib }) : null, c.it.caso ? el('div', { class: 'caso', html: '<small>Caso</small>' + c.it.caso }) : null, el('div', { class: 'enun', html: c.it.enun }), el('div', { class: 'vof-prop', html: '<small>Respuesta propuesta</small>' + c.it.ops[c.i] }), el('div', { class: 'vof-sello si' }, 'CORRECTA'), el('div', { class: 'vof-sello no' }, 'INCORRECTA'));
      // deslizar con el dedo o el mouse
      let x0 = null, dx = 0;
      card.addEventListener('pointerdown', e => { if (bloq) return; x0 = e.clientX; dx = 0; card.setPointerCapture(e.pointerId); card.classList.add('arrastra'); });
      card.addEventListener('pointermove', e => { if (x0 == null) return; dx = e.clientX - x0; card.style.transform = `translateX(${dx}px) rotate(${dx / 18}deg)`; card.style.setProperty('--si', Math.max(0, Math.min(1, dx / 90))); card.style.setProperty('--no', Math.max(0, Math.min(1, -dx / 90))); });
      const suelta = () => { if (x0 == null) return; x0 = null; card.classList.remove('arrastra'); if (Math.abs(dx) > 80) responde(dx > 0); else { card.style.transform = ''; card.style.setProperty('--si', 0); card.style.setProperty('--no', 0); } };
      card.addEventListener('pointerup', suelta); card.addEventListener('pointercancel', suelta);
      zona.append(card);
      botones.innerHTML = '';
      botones.append(el('button', { class: 'btn vof-no', onclick: () => responde(false) }, '👈 Incorrecta'), el('button', { class: 'btn vof-si', onclick: () => responde(true) }, 'Correcta 👉'));
    };
    function empezar() { cola = ronda(); k = 0; bien = 0; rachaV = 0; mejorR = 0; muestra(); }
    w.append(el('p', { class: 'instr', html: tt('¿La respuesta propuesta es la correcta? Desliza la tarjeta: a la <b>derecha</b> si es correcta, a la <b>izquierda</b> si no (o usa los botones). Tres seguidas encienden el combo 🔥.', '¿La respuesta propuesta es la correcta? Deslice la tarjeta: a la <b>derecha</b> si es correcta, a la <b>izquierda</b> si no (o use los botones). Tres seguidas encienden el combo 🔥.') }), zona, exp, botones, info);
    empezar();
    return w;
  }

  /* jefe final: cada acierto le baja vida (con combo pega doble); cada error te quita un corazón. Comodines de un uso:
     50/50 (quita una opción mala), escudo (el próximo error no duele) y pista (explica por qué una opción está mal).
     El dibujo crece con la etapa y suma un rasgo en cada una; con la forma roca, las grietas crecen con el daño y al
     final el jefe se vuela en pedazos. */
  function azar(k) { const s = Math.sin(k * 12.9898) * 43758.5453; return s - Math.floor(s); }
  function tinte(c, a) { const h = /^#([0-9a-f]{6})$/i.exec(c); if (!h) return c; const n = parseInt(h[1], 16); return `rgba(${n >> 16},${n >> 8 & 255},${n & 255},${a})`; }
  function dibujaJefe(cv, m, est) {
    const x = cv.getContext('2d'), W = cv.width, H = cv.height, t = est.mini ? 0 : performance.now() / 1000;
    x.clearRect(0, 0, W, H);
    const pisoY = arenaJefe(x, W, H, est);
    const { e } = etapaJefe(m), roca = (G.jefes || {}).forma === 'roca', en = PIEL.enemigos;
    const css = getComputedStyle(document.documentElement), c1 = css.getPropertyValue('--violeta').trim() || '#b392f0', c2 = css.getPropertyValue('--rojo').trim() || '#ef6f6c', oro = css.getPropertyValue('--oro').trim() || '#f2c14e';
    const furia = est.furia || est.fase2, R = Math.min(W, H) * 0.34 * (0.62 + 0.095 * e);
    const cx = W / 2, cy = H / 2 + 8 + Math.sin(t * 2.4) * 4;
    if (pisoY && est.vivo) sombraPiso(x, cx, Math.min(pisoY, H / 2 + 8 + R * 1.02), R * (0.9 - Math.sin(t * 2.4) * 0.05));
    x.save();
    if (est.golpe > 0) x.translate((Math.random() - 0.5) * 10 * est.golpe, 0);
    if (furia && !est.mini) x.translate((Math.random() - 0.5) * 2.5, 0);
    if ((e >= 5 || furia) && est.vivo && !est.mini) {
      const col = furia ? c2 : c1, a = x.createRadialGradient(cx, cy, R * 0.4, cx, cy, R * 1.7);
      a.addColorStop(0, tinte(col, 0.55)); a.addColorStop(1, tinte(col, 0)); x.fillStyle = a; x.globalAlpha = 0.6 + 0.3 * Math.sin(t * 5); x.fillRect(0, 0, W, H); x.globalAlpha = 1;
    }
    if (en && en.length) {   // sprite de la piel: escala entera, sin suavizado y sin deformarlo (si no, sale borroso)
      const sp = en[G.modulos.indexOf(m) % en.length], im = PX.img(sp.s), s = Math.min(W, H) * 0.8 * (0.8 + 0.05 * e);
      const k = Math.max(1, Math.floor(s / Math.max(im.width, im.height))), w = im.width * k, h = im.height * k;
      x.imageSmoothingEnabled = false; x.globalAlpha = est.vivo ? 1 : Math.max(0, 1 - est.muere);
      x.drawImage(im, Math.round(cx - w / 2), Math.round(cy - h / 2), w, h); x.globalAlpha = 1;
    }
    else if (roca) rocaJefe(x, cx, cy, R, e, est, t, c1, oro);
    else if ((G.jefes || {}).forma === 'dino') dinoJefe(x, cx, cy, R, e, est, t, c1, c2, oro);
    else if ((G.jefes || {}).forma === 'agua') aguaJefe(x, cx, cy, R, e, est, t, c1, c2, oro);
    else monstruoJefe(x, cx, cy, R, e, est, t, c1, c2, oro);
    x.restore();
    if (est.sombra) { x.save(); x.globalCompositeOperation = 'source-atop'; x.fillStyle = 'rgba(10,12,20,.93)'; x.fillRect(0, 0, W, H); x.restore(); }
  }
  /* jefe dinosaurio (G.jefes.forma = 'dino'), de perfil y mirando a la derecha. Evoluciona por etapas: 1 sale del
     huevo; 2 le salen púas y dientes; 3 placas de estegosaurio; 4 gola y cuernos de triceratops, rayas y mazo en la
     cola; 5 corona y escupe fuego cuando ataca. Al vencerlo se vuelve fósil. */
  function dinoJefe(x, cx, cy, R, e, est, t, c1, c2, oro) {
    const furia = est.furia || est.fase2, ataca = est.ataca > 0, q = est.vivo ? 0 : est.muere;
    const piel = ['#8fe07a', '#6cc070', '#4fae7a', '#3f7a4a', '#2c3a2e'][e - 1], osc = ['#4f9a48', '#3f8f4a', '#2f7a58', '#25502f', '#161e18'][e - 1];
    const bx = cx - R * 0.15, by = cy + R * 0.2, rx = R * 0.72, ry = R * 0.5, hx = bx + rx * 0.85, hy = by - ry * 1.25;
    const cola = Math.sin(t * 3) * R * 0.12, abre = ataca ? R * 0.2 : R * 0.03;
    const elip = (ex, ey, a, b, c, rot) => { x.fillStyle = c; x.beginPath(); x.ellipse(ex, ey, Math.max(0.1, a), Math.max(0.1, b), rot || 0, 0, 7); x.fill(); };
    const tri = (p1, p2, p3, c) => { x.fillStyle = c; x.beginPath(); x.moveTo(...p1); x.lineTo(...p2); x.lineTo(...p3); x.closePath(); x.fill(); };
    x.globalAlpha = 1 - q;
    if (e >= 2) {   // púas (etapa 2) o placas (3 en adelante) sobre el lomo
      const n = e >= 3 ? 5 : 6;
      for (let i = 0; i < n; i++) {
        const a = 3.55 + i * (1.45 / (n - 1)), px = bx + rx * Math.cos(a), py = by + ry * Math.sin(a), tx = -Math.sin(a), ty = Math.cos(a);
        const alto = e >= 3 ? R * (0.2 + 0.04 * e) * (1 - Math.abs(i - (n - 1) / 2) / n) : R * 0.14, an = e >= 3 ? R * 0.11 : R * 0.06;
        tri([px - tx * an, py - ty * an], [px + tx * an, py + ty * an], [px + Math.cos(a) * alto, py + Math.sin(a) * alto], e >= 3 ? (i % 2 ? oro : c1) : osc);
      }
    }
    if (e >= 4) elip(hx - R * 0.15, hy - R * 0.05, R * 0.55, R * 0.5, c2);   // gola de triceratops
    if (e >= 4) for (let i = 0; i < 5; i++) { const a = 3.3 + i * 0.55; elip(hx - R * 0.15 + Math.cos(a) * R * 0.45, hy - R * 0.05 + Math.sin(a) * R * 0.4, R * 0.05, R * 0.05, oro); }
    const pc = [bx - rx * 0.9 - R * 0.75, by + R * 0.2 + cola];   // cola
    tri([bx - rx * 0.75, by - ry * 0.35], pc, [bx - rx * 0.55, by + ry * 0.6], osc);
    if (e >= 4) { elip(pc[0], pc[1], R * 0.13, R * 0.11, osc); [-1, 1].forEach(s => tri([pc[0] - R * 0.06, pc[1]], [pc[0] + R * 0.06, pc[1]], [pc[0], pc[1] + s * R * 0.22], '#f3eee4')); }
    [[-0.35, 0], [0.4, 0.4]].forEach(([u, fase]) => {   // patas que pisan alternadas
      const lx = bx + rx * u, ly = by + ry * 0.85 - Math.max(0, Math.sin(t * 4 + fase * 7)) * R * 0.05;
      elip(lx, ly, R * 0.2, R * 0.28, osc); elip(lx + R * 0.06, ly + R * 0.24, R * 0.2, R * 0.08, osc);
      for (let k = 0; k < 3; k++) elip(lx + R * (0.12 + k * 0.07), ly + R * 0.3, R * 0.025, R * 0.03, '#f3eee4');
    });
    const g = x.createLinearGradient(bx, by - ry, bx, by + ry); g.addColorStop(0, est.golpe > 0.5 ? '#ffffff' : piel); g.addColorStop(1, est.golpe > 0.5 ? '#ffffff' : osc);
    elip(bx, by, rx, ry, g);
    elip(bx + rx * 0.25, by + ry * 0.2, rx * 0.55, ry * 0.62, '#f3e6c4');   // panza
    if (e >= 4) { x.strokeStyle = e >= 5 || furia ? `rgba(255,${Math.round(130 + 60 * Math.sin(t * 6))},40,.9)` : osc; x.lineWidth = R * 0.06; for (let i = 0; i < 3; i++) { x.beginPath(); x.arc(bx - rx * 0.3 + i * rx * 0.35, by - ry * 0.95, ry * 0.5, 0.6, 1.4); x.stroke(); } }
    // cuello, mandíbula de abajo, boca y cabeza
    elip(bx + rx * 0.6, by - ry * 0.6, R * 0.3, R * 0.42, est.golpe > 0.5 ? '#ffffff' : piel, 0.5);
    elip(hx + R * 0.32, hy + R * 0.24 + abre, R * 0.3, R * 0.1, osc);
    elip(hx + R * 0.38, hy + R * 0.2 + abre / 2, R * 0.26, abre / 2 + R * 0.03, '#2a0f12');
    if (ataca) elip(hx + R * 0.4, hy + R * 0.24 + abre / 2, R * 0.1, abre / 3, '#e5534b');   // lengua
    elip(hx, hy, R * 0.42, R * 0.36, est.golpe > 0.5 ? '#ffffff' : piel);
    elip(hx + R * 0.35, hy + R * 0.08, R * 0.34, R * 0.2, est.golpe > 0.5 ? '#ffffff' : piel);
    elip(hx + R * 0.6, hy + R * 0.02, R * 0.03, R * 0.025, osc);   // nariz
    if (e >= 2) for (let i = 0; i < 4; i++) { const dx = hx + R * (0.2 + i * 0.12); tri([dx - R * 0.035, hy + R * 0.25], [dx + R * 0.035, hy + R * 0.25], [dx, hy + R * 0.34], '#ffffff'); }
    else { x.strokeStyle = osc; x.lineWidth = 2; x.beginPath(); x.arc(hx + R * 0.38, hy + R * 0.12, R * 0.14, 0.3, 2.6); x.stroke(); }   // sonrisa de bebé
    if (e >= 4) {   // cuernos: uno en la nariz y dos en la frente
      tri([hx + R * 0.38, hy - R * 0.08], [hx + R * 0.5, hy - R * 0.08], [hx + R * 0.5, hy - R * 0.3], '#f3eee4');
      [-0.1, 0.12].forEach(u => tri([hx + R * u - R * 0.06, hy - R * 0.28], [hx + R * u + R * 0.06, hy - R * 0.3], [hx + R * (u + 0.2), hy - R * (0.55 + 0.05 * e)], '#f3eee4'));
    }
    elip(hx + R * 0.08, hy - R * 0.08, R * 0.12, ataca ? R * 0.06 : R * 0.12, furia || e >= 5 ? '#ffcf5a' : '#ffffff');   // ojo
    elip(hx + R * 0.11 + Math.sin(t) * R * 0.02, hy - R * 0.07, R * 0.055, R * 0.055, furia ? '#b3261e' : '#1b1530');
    if (e >= 2) { x.strokeStyle = osc; x.lineWidth = 2 + e * 0.5; x.beginPath(); x.moveTo(hx - R * 0.08, hy - R * (ataca ? 0.26 : 0.22)); x.lineTo(hx + R * 0.24, hy - R * 0.16); x.stroke(); }
    x.strokeStyle = osc; x.lineWidth = R * 0.07; x.lineCap = 'round';   // bracitos de T-rex
    const brazo = ataca ? Math.sin(t * 20) * R * 0.08 : 0;
    x.beginPath(); x.moveTo(bx + rx * 0.72, by - ry * 0.15); x.lineTo(bx + rx * 0.95, by + brazo); x.stroke(); x.lineCap = 'butt';
    if (e === 1) {   // cascarón: el bebé todavía no sale del todo
      x.fillStyle = '#f3ead2'; x.beginPath(); x.moveTo(bx - rx * 1.05, by);
      for (let i = 0; i <= 8; i++) x.lineTo(bx - rx * 1.05 + i * rx * 2.1 / 8, by - (i % 2 ? R * 0.15 : 0));
      x.ellipse(bx, by, rx * 1.05, ry * 1.5, 0, 0, Math.PI, false); x.closePath(); x.fill();
      elip(bx - rx * 0.4, by + ry * 0.6, R * 0.09, R * 0.07, '#9fd38a'); elip(bx + rx * 0.35, by + ry * 0.9, R * 0.07, R * 0.06, '#e3a0b8');
    }
    if (e >= 5) {   // corona
      x.fillStyle = oro; const ky = hy - R * 0.33; x.beginPath();
      x.moveTo(hx - R * 0.2, ky); x.lineTo(hx - R * 0.24, ky - R * 0.26); x.lineTo(hx - R * 0.1, ky - R * 0.12); x.lineTo(hx, ky - R * 0.3); x.lineTo(hx + R * 0.1, ky - R * 0.12); x.lineTo(hx + R * 0.22, ky - R * 0.26); x.lineTo(hx + R * 0.2, ky); x.closePath(); x.fill();
    }
    if ((est.dano || 0) > 0.5 && est.vivo) { x.save(); x.translate(hx - R * 0.15, hy - R * 0.2); x.rotate(-0.5); x.fillStyle = '#f2d0a0'; x.fillRect(-R * 0.14, -R * 0.04, R * 0.28, R * 0.08); x.restore(); }   // curita
    if (ataca && (e >= 5 || furia)) {   // escupe fuego
      const fx = hx + R * 0.62, fy = hy + R * 0.2, fg = x.createLinearGradient(fx, fy, fx + R * 1.2, fy);
      fg.addColorStop(0, 'rgba(255,240,150,.95)'); fg.addColorStop(0.5, 'rgba(255,140,40,.8)'); fg.addColorStop(1, 'rgba(229,83,75,0)');
      x.fillStyle = fg; x.beginPath(); x.moveTo(fx, fy); x.lineTo(fx + R * 1.3, fy - R * 0.35 + Math.sin(t * 30) * 4); x.lineTo(fx + R * 1.3, fy + R * 0.35); x.closePath(); x.fill();
    }
    x.globalAlpha = 1;
    if (q > 0) {   // vencido: queda el fósil
      x.globalAlpha = Math.min(1, q * 1.6); x.strokeStyle = '#efe6d2'; x.fillStyle = '#efe6d2'; x.lineWidth = Math.max(1.5, R * 0.06); x.lineCap = 'round';
      const sy = by + R * 0.25;
      x.beginPath(); x.moveTo(pc[0], sy + R * 0.2); x.quadraticCurveTo(bx, sy - ry * 0.9, hx - R * 0.1, sy - R * 0.1); x.stroke();
      for (let i = 0; i < 5; i++) { const rxi = bx - rx * 0.45 + i * rx * 0.25; x.beginPath(); x.moveTo(rxi, sy - ry * 0.55); x.quadraticCurveTo(rxi + R * 0.12, sy - ry * 0.1, rxi, sy + ry * 0.3); x.stroke(); }
      x.lineWidth = Math.max(1, R * 0.04); x.beginPath(); x.ellipse(hx + R * 0.1, sy - R * 0.1, R * 0.38, R * 0.18, 0, 0, 7); x.stroke();
      elip(hx + R * 0.05, sy - R * 0.13, R * 0.07, R * 0.06, '#2a1a10');
      x.fillStyle = '#efe6d2'; for (let i = 0; i < 4; i++) x.fillRect(hx + R * (0.15 + i * 0.08), sy - R * 0.02, R * 0.03, R * 0.07);
      x.lineCap = 'butt'; x.globalAlpha = 1;
    }
  }
  /* jefe de agua (G.jefes.forma = 'agua'). Evoluciona por etapas: 1 gota gruñona; 2 ola con cresta de espuma;
     3 serpiente de agua con aletas; 4 hidra de dos cabezas con remolino; 5 rey de la tormenta con corona y rayos.
     Al vencerlo se evapora en burbujas. */
  function aguaJefe(x, cx, cy, R, e, est, t, c1, c2, oro) {
    const furia = est.furia || est.fase2, ataca = est.ataca > 0, q = est.vivo ? 0 : est.muere;
    const cuerpo = ['#7fd8f0', '#4fb8e0', '#2f8fc8', '#2a6aa8', '#1c3f7a'][e - 1], osc = ['#3f9ac0', '#2a7aa8', '#1f5f8f', '#183f6f', '#0e2248'][e - 1];
    const blanco = est.golpe > 0.5 ? '#ffffff' : null;
    const elip = (ex, ey, a, b, c) => { x.fillStyle = c; x.beginPath(); x.ellipse(ex, ey, Math.max(0.1, a), Math.max(0.1, b), 0, 0, 7); x.fill(); };
    const ojos = (ox, oy, s) => {
      elip(ox - s, oy, s * 0.8, ataca ? s * 0.4 : s * 0.8, furia || e >= 5 ? '#ffe08a' : '#ffffff'); elip(ox + s, oy, s * 0.8, ataca ? s * 0.4 : s * 0.8, furia || e >= 5 ? '#ffe08a' : '#ffffff');
      elip(ox - s + Math.sin(t) * s * 0.2, oy, s * 0.38, s * 0.38, furia ? '#b3261e' : '#0b1530'); elip(ox + s + Math.sin(t) * s * 0.2, oy, s * 0.38, s * 0.38, furia ? '#b3261e' : '#0b1530');
      if (e >= 2) { x.strokeStyle = osc; x.lineWidth = 2 + e * 0.4; x.beginPath(); x.moveTo(ox - s * 1.8, oy - s * (ataca ? 1.4 : 1.1)); x.lineTo(ox - s * 0.3, oy - s * 0.8); x.moveTo(ox + s * 1.8, oy - s * (ataca ? 1.4 : 1.1)); x.lineTo(ox + s * 0.3, oy - s * 0.8); x.stroke(); }
    };
    const boca = (bx, by, s) => { elip(bx, by, s, ataca ? s * 0.6 : s * 0.2, '#0a1a2e'); if (e >= 3) for (let i = -1; i <= 1; i++) { x.fillStyle = '#eaf6fb'; x.beginPath(); x.moveTo(bx + i * s * 0.5 - s * 0.15, by - s * 0.15); x.lineTo(bx + i * s * 0.5 + s * 0.15, by - s * 0.15); x.lineTo(bx + i * s * 0.5, by + s * 0.25); x.fill(); } };
    x.globalAlpha = 1 - q;
    if (e >= 4) {   // remolino a los pies
      x.strokeStyle = tinte(c1, 0.7); x.lineWidth = 2;
      for (let k = 0; k < 3; k++) { x.beginPath(); x.ellipse(cx, cy + R * 0.85, R * (1.1 - k * 0.25), R * (0.22 - k * 0.05), 0, t * (2 + k) % 7, (t * (2 + k) % 7) + 4.5); x.stroke(); }
    }
    if (e === 1) {   // gota
      const g = x.createLinearGradient(cx, cy - R, cx, cy + R); g.addColorStop(0, blanco || '#bdf0ff'); g.addColorStop(1, blanco || cuerpo);
      x.fillStyle = g; x.beginPath(); x.moveTo(cx, cy - R * 1.05); x.quadraticCurveTo(cx + R * 0.9, cy + R * 0.1, cx, cy + R * 0.8); x.quadraticCurveTo(cx - R * 0.9, cy + R * 0.1, cx, cy - R * 1.05); x.fill();
      elip(cx - R * 0.3, cy - R * 0.3, R * 0.1, R * 0.18, 'rgba(255,255,255,.6)');
      ojos(cx, cy + R * 0.1, R * 0.12); boca(cx, cy + R * 0.42, R * 0.12);
    } else {
      // cuerpo: ola (2) o columna de agua que ondula (3 en adelante)
      const alto = R * (0.9 + 0.12 * e), ancho = R * (0.8 + 0.05 * e), ond = Math.sin(t * 3) * R * 0.08;
      const g = x.createLinearGradient(cx, cy - alto, cx, cy + R); g.addColorStop(0, blanco || cuerpo); g.addColorStop(1, blanco || osc);
      x.fillStyle = g; x.beginPath(); x.moveTo(cx - ancho, cy + R * 0.85);
      x.bezierCurveTo(cx - ancho * 1.1, cy - alto * 0.3, cx - ancho * 0.4 + ond, cy - alto, cx + ond, cy - alto);
      x.bezierCurveTo(cx + ancho * 0.6 + ond, cy - alto, cx + ancho * 1.15, cy - alto * 0.4, cx + ancho * 0.9, cy - alto * 0.2);
      x.quadraticCurveTo(cx + ancho * 0.55, cy - alto * 0.35, cx + ancho * 0.7, cy + R * 0.1);
      x.lineTo(cx + ancho, cy + R * 0.85); x.closePath(); x.fill();
      for (let i = 0; i < 7; i++) elip(cx + ancho * (0.5 + i * 0.08) + ond, cy - alto * (0.85 - i * 0.1), R * 0.08, R * 0.06, '#eaf6fb');   // cresta de espuma
      if (e >= 3) for (let s = -1; s <= 1; s += 2) { x.fillStyle = osc; x.beginPath(); x.moveTo(cx + s * ancho * 0.85, cy); x.lineTo(cx + s * (ancho * 1.35), cy - R * 0.15 + Math.sin(t * 4) * R * 0.08); x.lineTo(cx + s * ancho * 0.9, cy + R * 0.3); x.fill(); }   // aletas
      ojos(cx + ond * 0.5, cy - alto * 0.45, R * 0.13); boca(cx + ond * 0.5, cy - alto * 0.1, R * 0.16);
      if (e >= 4) {   // segunda cabeza de la hidra
        const hx = cx - ancho * 0.95, hy = cy - alto * 0.55 + Math.sin(t * 3 + 1) * R * 0.06;
        x.strokeStyle = blanco || cuerpo; x.lineWidth = R * 0.22; x.lineCap = 'round'; x.beginPath(); x.moveTo(cx - ancho * 0.5, cy); x.quadraticCurveTo(cx - ancho * 1.2, cy - alto * 0.1, hx, hy); x.stroke(); x.lineCap = 'butt';
        elip(hx, hy, R * 0.26, R * 0.22, blanco || cuerpo); ojos(hx, hy - R * 0.04, R * 0.07); boca(hx, hy + R * 0.11, R * 0.08);
      }
    }
    if (e >= 5) {   // corona y nube de tormenta
      x.fillStyle = oro; const kx = cx, ky = cy - R * (0.9 + 0.12 * e) - R * 0.05; x.beginPath();
      x.moveTo(kx - R * 0.25, ky); x.lineTo(kx - R * 0.3, ky - R * 0.3); x.lineTo(kx - R * 0.12, ky - R * 0.14); x.lineTo(kx, ky - R * 0.34); x.lineTo(kx + R * 0.12, ky - R * 0.14); x.lineTo(kx + R * 0.3, ky - R * 0.3); x.lineTo(kx + R * 0.25, ky); x.closePath(); x.fill();
      elip(cx - R * 0.9, cy - R * 1.35, R * 0.35, R * 0.18, '#4a5068'); elip(cx - R * 0.6, cy - R * 1.45, R * 0.3, R * 0.2, '#5a6078');
    }
    if (ataca && (e >= 5 || furia)) {   // rayo
      x.strokeStyle = '#ffe36b'; x.lineWidth = 3; x.beginPath(); x.moveTo(cx - R * 0.7, cy - R * 1.3); x.lineTo(cx - R * 0.5, cy - R * 0.9); x.lineTo(cx - R * 0.75, cy - R * 0.7); x.lineTo(cx - R * 0.4, cy - R * 0.2); x.stroke();
    }
    if (ataca) for (let k = 0; k < 6; k++) elip(cx + R * (0.4 + k * 0.18), cy - R * 0.2 + Math.sin(t * 12 + k) * R * 0.15, R * 0.05, R * 0.05, '#bfe8ff');   // salpica
    if ((est.dano || 0) > 0.5 && est.vivo) { x.save(); x.translate(cx + R * 0.3, cy - R * 0.5); x.rotate(-0.5); x.fillStyle = '#f2d0a0'; x.fillRect(-R * 0.14, -R * 0.04, R * 0.28, R * 0.08); x.restore(); }   // curita
    x.globalAlpha = 1;
    if (q > 0) {   // vencido: se evapora en burbujas que suben
      for (let k = 0; k < 14; k++) { const u = (q + k / 14) % 1; x.globalAlpha = Math.max(0, 1 - u) * Math.min(1, q * 2); x.strokeStyle = '#bfe8ff'; x.lineWidth = 1.5; x.beginPath(); x.arc(cx + Math.sin(k * 2.3) * R * 0.7, cy + R * 0.6 - u * R * 1.8, R * (0.05 + (k % 3) * 0.03), 0, 7); x.stroke(); }
      x.globalAlpha = 1;
    }
  }
  /* escenario del jefe: la escena pixelada de la piel (G.jefes.fondo, PIEL.fondoJefe o el fondo de cierre) escalada para
     cubrir el lienzo, con un piso y una sombra para que el jefe no quede flotando. En sombra (jefes que faltan en la
     línea de evolución) no se dibuja: ahí solo va la silueta. */
  let lienzoArena = null;
  function arenaJefe(x, W, H, est) {
    const tipo = (G.jefes || {}).fondo || PIEL.fondoJefe || PIEL.fondoCierre || (PIEL.fondos || [])[0];
    if (!tipo || est.sombra || !PX.fondo) return null;
    if (!lienzoArena) { lienzoArena = document.createElement('canvas'); lienzoArena.width = PX.W; lienzoArena.height = PX.H; }
    const a = lienzoArena.getContext('2d'); a.imageSmoothingEnabled = false;
    try { PX.fondo(a, tipo, est.mini ? 0 : performance.now()); } catch (e) { return null; }
    const s = Math.max(W / PX.W, H / PX.H), w = PX.W * s, h = PX.H * s;
    x.save(); x.imageSmoothingEnabled = false; x.drawImage(lienzoArena, (W - w) / 2, H - h, w, h);
    const v = x.createRadialGradient(W / 2, H * 0.6, H * 0.2, W / 2, H * 0.6, W * 0.75);   // viñeta: el jefe resalta sobre el fondo
    v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(0,0,0,.35)'); x.fillStyle = v; x.fillRect(0, 0, W, H); x.restore();
    return H * 0.9;
  }
  function sombraPiso(x, cx, y, R) { x.save(); x.fillStyle = 'rgba(0,0,0,.32)'; x.beginPath(); x.ellipse(cx, y, R * 1.05, R * 0.16, 0, 0, 7); x.fill(); x.restore(); }
  function rocaJefe(x, cx, cy, R, e, est, t, c1, oro) {
    const N = 11, lava = e >= 4 || est.fase2, furia = est.furia || est.fase2, pts = [];
    for (let i = 0; i < N; i++) { const a = i / N * 6.283 - 1.57, rr = R * (0.8 + 0.22 * azar(i + e * 7)); pts.push([cx + Math.cos(a) * rr * 1.08, cy + Math.sin(a) * rr * 0.9]); }
    if (!est.vivo) {   // voladura: los pedazos salen volando y queda el polvo
      const q = est.muere, cae = q * q * 50; x.globalAlpha = Math.max(0, 1 - q);
      x.fillStyle = 'rgba(214,204,188,.45)'; x.beginPath(); x.arc(cx, cy, R * (0.4 + q * 1.5), 0, 7); x.fill();
      for (let i = 0; i < N; i++) {
        const [px, py] = pts[i], [qx, qy] = pts[(i + 1) % N], dx = ((px + qx) / 2 - cx) * q * 2.4, dy = ((py + qy) / 2 - cy) * q * 2.4 + cae;
        x.fillStyle = i % 2 ? '#8d8579' : '#6a6359'; x.beginPath(); x.moveTo(cx + dx, cy + dy); x.lineTo(px + dx, py + dy); x.lineTo(qx + dx, qy + dy); x.fill();
      }
      x.globalAlpha = 1; return;
    }
    if (e >= 2) {   // brazos de roca: los levanta cuando ataca
      const sube = est.ataca > 0 ? -R * 0.4 : Math.sin(t * 3) * 3;
      [-1, 1].forEach(s => { x.fillStyle = lava ? '#3d3632' : '#6f685e'; x.strokeStyle = '#2a2622'; x.lineWidth = 2; x.beginPath(); x.ellipse(cx + s * R * 1.12, cy + R * 0.2 + sube, R * (0.2 + 0.03 * e), R * (0.17 + 0.03 * e), s * 0.4, 0, 7); x.fill(); x.stroke(); });
    }
    const g = x.createLinearGradient(cx - R, cy - R, cx + R, cy + R);
    g.addColorStop(0, est.golpe > 0.5 ? '#ffffff' : lava ? '#6b625a' : e >= 3 ? '#a99f91' : '#c4bcaf'); g.addColorStop(1, lava ? '#2c2724' : '#5f584f');
    x.fillStyle = g; x.strokeStyle = '#2a2622'; x.lineWidth = 2.5; x.beginPath(); pts.forEach(([px, py], i) => i ? x.lineTo(px, py) : x.moveTo(px, py)); x.closePath(); x.fill(); x.stroke();
    x.strokeStyle = 'rgba(255,255,255,.13)'; x.lineWidth = 1.5; for (let i = 0; i < N; i += 3) { x.beginPath(); x.moveTo(cx, cy - R * 0.1); x.lineTo(pts[i][0], pts[i][1]); x.stroke(); }
    const ng = Math.round((est.dano || 0) * 7) + (lava ? 2 : 0);   // grietas: crecen con el daño; con lava brillan
    for (let j = 0; j < ng; j++) {
      const a = azar(j * 3.1 + 1) * 6.283; let px = cx + Math.cos(a) * R * 0.12, py = cy + Math.sin(a) * R * 0.12;
      x.strokeStyle = lava ? `rgba(255,${Math.round(150 + 60 * Math.sin(t * 6 + j))},40,.95)` : '#2a2622'; x.lineWidth = lava ? 2.5 : 1.8; x.beginPath(); x.moveTo(px, py);
      for (let s = 1; s <= 3; s++) { const d = a + (azar(j * 5 + s) - 0.5) * 0.7; px = cx + Math.cos(d) * R * 0.3 * s; py = cy + Math.sin(d) * R * 0.27 * s; x.lineTo(px, py); }
      x.stroke();
    }
    if (e >= 3) {   // cristales de cuarzo; en la última etapa son una corona dorada
      const nc = e >= 5 ? 5 : 3;
      for (let j = 0; j < nc; j++) {
        const u = (j - (nc - 1) / 2) * 0.3, bx = cx + u * R, by = cy - R * 0.74 + Math.abs(u) * R * 0.3, h = R * (0.5 - Math.abs(u) * 0.3);
        x.fillStyle = e >= 5 ? oro : c1; x.globalAlpha = 0.92; x.beginPath(); x.moveTo(bx - R * 0.09, by); x.lineTo(bx, by - h); x.lineTo(bx + R * 0.09, by); x.closePath(); x.fill();
        x.globalAlpha = 1; x.strokeStyle = 'rgba(255,255,255,.65)'; x.lineWidth = 1; x.stroke();
      }
    }
    const brilla = lava || furia, enojo = est.ataca > 0 || e >= 2;
    [-1, 1].forEach(s => {
      const ex = cx + s * R * 0.34, ey = cy - R * 0.1;
      x.fillStyle = brilla ? '#ffcf5a' : '#ffffff'; x.beginPath(); x.ellipse(ex, ey, R * 0.16, R * (est.ataca > 0 ? 0.09 : 0.16), 0, 0, 7); x.fill();
      x.fillStyle = brilla ? '#b3261e' : '#1b1530'; x.beginPath(); x.arc(ex + Math.sin(t) * 2, ey + 1, R * 0.07, 0, 7); x.fill();
      if (e >= 2) { x.strokeStyle = '#2a2622'; x.lineWidth = 2 + e * 0.6; x.beginPath(); x.moveTo(ex - s * R * 0.2, ey - R * 0.17); x.lineTo(ex + s * R * 0.2, ey - R * (enojo ? 0.33 : 0.27)); x.stroke(); }
    });
    if (e === 1 && !(est.ataca > 0)) { x.strokeStyle = '#1b1530'; x.lineWidth = 2.5; x.beginPath(); x.arc(cx, cy + R * 0.18, R * 0.16, 0.25, 2.9); x.stroke(); }
    else {
      x.fillStyle = '#1b1530'; x.beginPath(); x.ellipse(cx, cy + R * 0.36, R * 0.28, R * (est.ataca > 0 ? 0.17 : 0.08), 0, 0, 7); x.fill();
      x.fillStyle = '#f3eee4'; for (let i = -2; i <= 2; i++) { x.beginPath(); x.moveTo(cx + i * R * 0.1 - R * 0.04, cy + R * 0.3); x.lineTo(cx + i * R * 0.1, cy + R * 0.4); x.lineTo(cx + i * R * 0.1 + R * 0.04, cy + R * 0.3); x.fill(); }
    }
  }
  function monstruoJefe(x, cx, cy, R, e, est, t, c1, c2, oro) {
    const r = R * (est.vivo ? 1 : Math.max(0.01, 1 - est.muere)), furia = est.furia || est.fase2, enojo = est.ataca > 0;
    if (e >= 4) {   // alas
      x.fillStyle = c2; x.globalAlpha = 0.85; const al = Math.sin(t * 6) * 0.15;
      [-1, 1].forEach(s => { x.beginPath(); x.moveTo(cx + s * r * 0.6, cy - r * 0.2); x.lineTo(cx + s * r * 1.75, cy - r * (0.9 + al)); x.lineTo(cx + s * r * 1.45, cy - r * 0.1); x.lineTo(cx + s * r * 1.6, cy + r * 0.3); x.lineTo(cx + s * r * 0.7, cy + r * 0.3); x.fill(); });
      x.globalAlpha = 1;
    }
    if (e >= 2) { x.fillStyle = c2; [-1, 1].forEach(s => { x.beginPath(); x.moveTo(cx + s * r * 0.45, cy - r * 0.7); x.lineTo(cx + s * r * (0.85 + 0.08 * e), cy - r * (1.2 + 0.08 * e)); x.lineTo(cx + s * r * 0.15, cy - r * 0.85); x.fill(); }); }
    const g = x.createRadialGradient(cx - r * 0.3, cy - r * 0.4, r * 0.2, cx, cy, r * 1.1); g.addColorStop(0, '#ffffff'); g.addColorStop(0.15, furia ? c2 : c1); g.addColorStop(1, c2);
    x.fillStyle = est.golpe > 0.5 ? '#ffffff' : g; x.beginPath();
    for (let i = 0; i <= 40; i++) { const a = i / 40 * 6.283, rr = r * (1 + 0.06 * Math.sin(a * 5 + t * 4)); x.lineTo(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr * 0.92); }
    x.fill();
    if (e >= 3) {   // casco con remaches
      x.strokeStyle = '#9aa3b5'; x.lineWidth = r * 0.16; x.beginPath(); x.arc(cx, cy + r * 0.25, r * 0.92, 3.75, 5.67); x.stroke();
      x.fillStyle = '#dfe4ee'; for (let i = 0; i < 5; i++) { const a = 3.85 + i * 0.4; x.beginPath(); x.arc(cx + Math.cos(a) * r * 0.92, cy + r * 0.25 + Math.sin(a) * r * 0.92, r * 0.035, 0, 7); x.fill(); }
    }
    [-1, 1].forEach(s => {
      x.fillStyle = '#fff'; x.beginPath(); x.ellipse(cx + s * r * 0.35, cy - r * 0.15, r * 0.2, r * (enojo ? 0.12 : 0.22), 0, 0, 7); x.fill();
      x.fillStyle = furia ? '#c0392b' : '#1b1530'; x.beginPath(); x.arc(cx + s * r * 0.35 + Math.sin(t) * 3, cy - r * 0.12, r * 0.09, 0, 7); x.fill();
      x.strokeStyle = '#1b1530'; x.lineWidth = 3; x.beginPath(); x.moveTo(cx + s * r * 0.15, cy - r * (enojo ? 0.3 : 0.45)); x.lineTo(cx + s * r * 0.55, cy - r * (enojo ? 0.45 : 0.42)); x.stroke();
    });
    x.fillStyle = '#1b1530'; x.beginPath(); x.ellipse(cx, cy + r * 0.35, r * 0.3, r * (enojo ? 0.18 : 0.08), 0, 0, 7); x.fill();
    x.fillStyle = '#fff'; for (let i = -2; i <= 2; i++) { x.beginPath(); x.moveTo(cx + i * r * 0.1 - r * 0.04, cy + r * 0.3); x.lineTo(cx + i * r * 0.1, cy + r * 0.4); x.lineTo(cx + i * r * 0.1 + r * 0.04, cy + r * 0.3); x.fill(); }
    if (e >= 5) {   // corona
      x.fillStyle = oro; x.beginPath(); const by = cy - r * 0.86;
      x.moveTo(cx - r * 0.4, by); x.lineTo(cx - r * 0.45, by - r * 0.4); x.lineTo(cx - r * 0.2, by - r * 0.2); x.lineTo(cx, by - r * 0.5); x.lineTo(cx + r * 0.2, by - r * 0.2); x.lineTo(cx + r * 0.45, by - r * 0.4); x.lineTo(cx + r * 0.4, by); x.closePath(); x.fill();
    }
  }
  /* línea de evolución: los jefes ya vencidos a color, el de este módulo resaltado y los que faltan en sombra */
  function tiraEvo(m) {
    const w = el('div', { class: 'jefe-evo' });
    conJefe(m).forEach(mm => {
      const c = el('canvas', { width: 96, height: 66, style: PIEL.enemigos ? 'image-rendering:pixelated' : '', title: mm === m || E.st.jefes[mm.id + '-jefe'] ? nombreJefe(mm) : '¿?' });
      const caja = el('div', { class: 'evo' + (mm === m ? ' act' : '') + (E.st.jefes[mm.id + '-jefe'] ? ' venc' : '') }, c, el('small', {}, mm.num));
      dibujaJefe(c, mm, { vivo: true, golpe: 0, ataca: 0, muere: 0, mini: true, sombra: mm !== m && !E.st.jefes[mm.id + '-jefe'] });
      w.append(caja);
    });
    return w;
  }
  function jefe(b) {   // con PIEL.enemigos el lienzo va pixelado: los sprites salen nítidos al estirarse
    const m = b.m, nombre = nombreJefe(m), ej = etapaJefe(m), habs = habilidades(ej.e), w = el('div', { class: 'juego-jefe' });
    const cv = el('canvas', { width: 260, height: 170, class: 'jefe-cv', style: PIEL.enemigos ? 'image-rendering:pixelated' : '' }), vidaI = el('i'), vidaT = el('span'), cor = el('span', { class: 'corazones' });
    const zona = el('div'), comod = el('div', { class: 'comodines' }), log = el('div', { class: 'jefe-log' });
    let items = [], k = 0, vida = 0, total = 0, corazones = 3, combo = 0, escudo = false, usados = {}, perdio = 0, vivo = true, anim = null;
    const est = { vivo: true, golpe: 0, ataca: 0, muere: 0, dano: 0, furia: false, fase2: false };
    const pinta = () => { est.dano = total ? 1 - Math.max(0, vida) / total : 0; vidaI.style.width = Math.max(0, vida / total * 100) + '%'; vidaT.textContent = `${Math.max(0, vida)}/${total}` + (est.fase2 ? ' · 💀 fase 2' : est.furia ? ' · 🔥 furia' : ''); cor.textContent = '❤️'.repeat(corazones) + '🖤'.repeat(3 - corazones) + (escudo ? ' 🛡️' : ''); };
    const bucle = () => { est.golpe = Math.max(0, est.golpe - 0.06); est.ataca = Math.max(0, est.ataca - 0.03); if (!est.vivo) est.muere = Math.min(1, est.muere + 0.025); dibujaJefe(cv, m, est); if (w.isConnected) anim = setTimeout(bucle, 33); };
    const popTxt = (t, c) => { const p = el('div', { class: 'jefe-pop ' + c }, t); w.querySelector('.jefe-esc').append(p); setTimeout(() => p.remove(), 900); };
    const sacude = () => { w.classList.remove('sacude'); void w.offsetWidth; w.classList.add('sacude'); };
    const pintaComodines = (it, opsEl) => {
      comod.innerHTML = '';
      const btn = (id, t, fn) => { const x = el('button', { class: 'btn mini', onclick: () => { if (usados[id]) return; usados[id] = 1; fn(); pintaComodines(it, opsEl); } }, t); x.disabled = !!usados[id]; comod.append(x); };
      if (!opsEl) {   // pregunta escrita: no hay opciones que tachar
        btn('escudo', '🛡️ Escudo', () => { escudo = true; pinta(); });
        if (it.pista) btn('pista', '💡 Pista', () => { log.innerHTML = `<div class="exp">💡 ${it.pista}</div>`; });
        return;
      }
      btn('5050', '½ 50/50', () => {   // deja la mitad de las opciones: con 3 quita 1 mala, con 4 quita 2
        const malas = it.ops.map((_, i) => i).filter(i => i !== it.ok && !opsEl[i].disabled).sort(() => Math.random() - 0.5);
        malas.slice(0, Math.max(1, Math.floor(it.ops.length / 2))).forEach(q => { opsEl[q].disabled = true; opsEl[q].classList.add('tachada'); }); });
      btn('escudo', '🛡️ Escudo', () => { escudo = true; pinta(); });
      btn('pista', '💡 Pista', () => { const malas = it.ops.map((_, i) => i).filter(i => i !== it.ok && !opsEl[i].disabled); const q = malas[0]; if (q != null) { opsEl[q].disabled = true; opsEl[q].classList.add('tachada'); log.innerHTML = `<div class="exp">💡 La ${LETRA[q]} no es: ${(it.j && it.j[q] || '').replace(/^Es incorrecta\.\s*/, '')}</div>`; } });
    };
    const pregunta1 = () => {
      zona.innerHTML = ''; log.innerHTML = '';
      if (!vivo) return;
      if (k >= items.length) { k = 0; items = baraja(items); }
      const it = items[k];
      if (it.r != null) return preguntaNum(it);
      const opsEl = it.ops.map((o, i) => el('button', { class: 'op', html: `<span class="l">${LETRA[i]}</span><span>${o}</span>` }));
      const caja = el('div', { class: 'pjs' }, el('div', { class: 'cab' }, el('span', {}, `Ataque ${k + 1}` + (it.tema ? ' · ' + it.tema : '')), el('span', {}, combo >= 2 ? `🔥 combo ×${combo}` : '')), it.dib ? el('div', { class: 'dib-preg', html: it.dib }) : null, it.caso ? el('div', { class: 'caso', html: '<small>Caso</small>' + it.caso }) : null, el('div', { class: 'enun', html: '<small>Enunciado</small>' + it.enun }), el('div', { class: 'ops' }, opsEl));
      opsEl.forEach((bt, i) => bt.addEventListener('click', () => {
        if (bt.disabled || caja.classList.contains('hecha')) return; caja.classList.add('hecha');
        const ok = i === it.ok; anota(it, ok, 'jefe');
        opsEl[it.ok].classList.add('bien'); if (!ok) bt.classList.add('mal');
        golpea(ok, it, it.j && it.j[it.ok], i);
      }));
      zona.append(caja); pintaComodines(it, opsEl);
    };
    /* pregunta de respuesta escrita (it.r: número o lista de números aceptados), como las del examen SiDExH: se escribe
       el valor y se ataca; al fallar muestra la respuesta y la solución (it.sol) */
    const preguntaNum = it => {
      const inp = el('input', { type: 'text', inputmode: teclado(it), autocomplete: 'off', placeholder: 'tu respuesta', class: 'jefe-num' });
      const caja = el('div', { class: 'pjs' }, el('div', { class: 'cab' }, el('span', {}, `Ataque ${k + 1}` + (it.tema ? ' · ' + it.tema : '')), el('span', {}, combo >= 2 ? `🔥 combo ×${combo}` : '')), it.dib ? el('div', { class: 'dib-preg', html: it.dib }) : null, it.caso ? el('div', { class: 'caso', html: '<small>Caso</small>' + it.caso }) : null, el('div', { class: 'enun', html: '<small>Enunciado</small>' + it.enun }));
      const ataca = () => {
        if (caja.classList.contains('hecha') || !inp.value.trim()) return;
        if (isNaN(leeNum(inp.value))) { log.innerHTML = '<div class="exp">Escribe solo el número: entero, decimal (con coma o punto) o fracción como 3/4.</div>'; return; }
        if (sinReducir(it, inp.value)) { log.innerHTML = `<div class="exp">${MOLDE_SIMPLE}</div>`; return; }
        caja.classList.add('hecha'); inp.disabled = true;
        const ok = numOk(inp.value, it.r, it.tol); anota(it, ok, 'jefe'); inp.classList.add(ok ? 'bien' : 'mal');
        golpea(ok, it, (ok ? '' : `La respuesta es <b>${it.rt || muestraNum(it.r)}</b>. `) + (it.sol || ''), inp.value);
      };
      inp.addEventListener('keydown', e => { if (e.key === 'Enter') ataca(); });
      caja.append(el('div', { class: 'fila jefe-resp' }, inp, el('button', { class: 'btn prim', onclick: ataca }, '⚔️ Atacar')));
      zona.append(caja); pintaComodines(it, null); setTimeout(() => { try { inp.focus({ preventScroll: true }); } catch (e) {} }, 50);
    };
    function golpea(ok, it, expl, dio) {
        let extra = '';
        if (ok) {
          combo++; const dano = combo >= 3 ? (est.furia ? 3 : 2) : 1; vida -= dano; est.golpe = 1; sonido('golpe'); vibra(25);
          popTxt(dano > 1 ? `¡CRÍTICO! −${dano}` : `−${dano}`, 'dano');
          if (ej.e >= 4 && !est.furia && vida > 0 && vida <= total / 2) { est.furia = true; sacude(); setTimeout(() => popTxt('🔥 ¡FURIA!', 'regen'), 350); extra = ' <b>¡Se enfureció!</b> Desde ahora tus críticos pegan triple.'; }
          if (vida <= 0 && ej.e >= 5 && !est.fase2) { est.fase2 = true; vida = Math.ceil(total / 2); sacude(); setTimeout(() => popTxt('💀 ¡Segunda fase!', 'regen'), 350); extra = ` <b>¡${nombre} se levantó otra vez</b> con la mitad de la vida!`; }
        } else {
          combo = 0; est.ataca = 1;
          if (escudo) { escudo = false; popTxt('🛡️ ¡Bloqueado!', 'escudo'); }
          else { corazones--; perdio++; sonido('mal'); vibra([80, 40, 80]); sacude(); popTxt('−❤️', 'herida'); }
          if (ej.e >= 2 && vida < total) { vida++; setTimeout(() => popTxt('♻️ +1', 'regen'), 300); }
        }
        const larga = cuadroSolucion(it, dio, ok), pega = () => larga && zona.append(el('div', { html: larga })); if (larga) expl = '';
        log.innerHTML = `<div class="exp ${ok ? 'ok' : 'no'}">${ok ? '✔ <b>¡Golpe!</b> ' : '✘ <b>Te atacó.</b> '}${expl || ''}${extra}</div>`;
        guarda(); pinta(); k++;
        if (vida <= 0) return gana();
        if (corazones <= 0) { pierde(); return pega(); }
        pega();
        zona.append(el('div', { class: 'fila' }, el('button', { class: 'btn prim', onclick: () => { pregunta1(); if (larga) w.scrollIntoView({ block: 'start' }); } }, 'Siguiente ataque →')));
    }
    const gana = () => {
      vivo = false; est.vivo = false; comod.innerHTML = '';
      const primera = !E.st.jefes[b.id]; E.st.jefes[b.id] = Date.now(); if (!perdio) E.st.jefePerf++;
      const carta = CARTAS.find(c => c.id === m.id + '-j'); if (carta && !E.cartas[carta.id]) E.cartas[carta.id] = 1;
      if (primera) E.xp += 40 + 10 * (ej.e - 1); guarda();
      const l = conJefe(m), sig = l[l.indexOf(m) + 1];
      zona.innerHTML = ''; zona.append(el('div', { class: 'caja clave' }, el('b', {}, `¡Derrotaste a ${nombre}!`), el('span', {}, ` ${perdio ? `Perdiste ${perdio} corazón(es).` : '¡Sin un rasguño!'} ${primera ? `+${40 + 10 * (ej.e - 1)} pts y su carta legendaria para tu álbum.` : ''}`),
        sig ? el('p', { class: 'tenue' }, `Cuidado: en el módulo ${sig.num} evoluciona en ${nombreJefe(sig)}.`)
          : el('p', { class: 'tenue' }, (f => f ? `Era la última forma. Te ${f > 1 ? `faltan ${f} jefes` : 'falta 1 jefe'} de la línea de evolución.` : 'Era la última forma. ¡Venciste toda la línea de evolución!')(l.filter(mm => !E.st.jefes[mm.id + '-jefe']).length))),
        el('div', { class: 'fila' }, el('button', { class: 'btn', onclick: empieza }, '↺ Revancha'), carta ? el('button', { class: 'btn prim', onclick: () => (window.APP ? ampliaCarta(carta) : panelProgreso('col')) }, '🃏 Ver la carta') : null));
      evo.replaceWith(evo = tiraEvo(m));
      celebra(perdio ? 'fiesta' : 'epica', `🐉 ¡${nombre} derrotado!`, primera ? `+${40 + 10 * (ej.e - 1)} pts · carta legendaria` : frase());
    };
    const pierde = () => {
      vivo = false; comod.innerHTML = '';
      zona.innerHTML = ''; zona.append(el('div', { class: 'caja trampa' }, el('b', {}, `${nombre} ganó esta vez.`), el('span', {}, tt(' Repasa las explicaciones de arriba y vuelve a intentarlo: el jefe no se va a ningún lado.', ' Repase las explicaciones de arriba y vuelva a intentarlo: el jefe no se va a ningún lado.'))), el('div', { class: 'fila' }, el('button', { class: 'btn prim', onclick: empieza }, '↺ Otra vez')));
    };
    function empieza() {
      items = baraja(b.items); total = Math.max(3, Math.round(items.length * 0.8)); if (ej.e >= 3) total = Math.round(total * 1.25);
      vida = total; corazones = 3; combo = 0; escudo = false; usados = {}; perdio = 0; vivo = true; k = 0;
      Object.assign(est, { vivo: true, golpe: 0, ataca: 0, muere: 0, dano: 0, furia: false, fase2: false }); pinta(); pregunta1();
    }
    let evo = tiraEvo(m);
    const hab = el('div', { class: 'jefe-hab' }, el('span', { class: 'etapa' }, `Etapa ${ej.e}/5`), ...habs.map(([n, d]) => el('span', { title: d }, n)));
    w.append(evo, el('div', { class: 'jefe-esc' }, cv, el('div', { class: 'jefe-info' }, el('b', {}, nombre), hab, el('div', { class: 'vida' }, vidaI), vidaT, el('div', {}, cor))),
      habs.length ? el('p', { class: 'tenue jefe-reglas' }, habs.map(([n, d]) => `${n}: ${d}.`).join(' ')) : '', comod, zona, log);   // append() escribiría «null»
    clearTimeout(anim); setTimeout(bucle, 30);
    empieza();
    return w;
  }

  /* para probar las celebraciones desde la consola: GUIA_CELEBRA('epica', 'Título', 'sub'), ('trofeo', 92), ('nivel', 450) */
  window.GUIA_CELEBRA = (t, a, b) => (t === 'trofeo' ? trofeo(a) : t === 'nivel' ? subeNivel(nivel(a)) : celebra(t, a, b));

  /* ================================ CAPA DE ESTUDIO ================================
     Va dentro del motor junto con juego.js (build.py la pone a continuación). Tres cosas:
     · Resumen para el cuaderno en formato Cornell al final de cada módulo, armado solo con su contenido (idea, fórmulas,
       receta, errores, un ejemplo y tarjetas); se puede tapar la columna de respuestas para repasar, e imprimir uno o
       todos (apuntes en PDF).
     · Bloque «arbol»: árbol de decisión «¿qué método uso?» para recorrer, practicar con problemas y copiar completo.
     · Seguridad antes de responder (seguro, dudo, adivino) y, en «Mi progreso», dónde se creía saber y no. */

  /* ——— resumen Cornell ——— */
  function datosCuaderno(m) {
    const d = document.createElement('div');
    d.innerHTML = m.bloques.filter(b => typeof b === 'string').join('');
    const filas = [];
    const clave = d.querySelector('.caja.clave'), formulas = [...d.querySelectorAll('.formula')].slice(0, 3);
    const receta = d.querySelector('ol.pasos'), trampa = d.querySelector('.caja.trampa');
    const res = m.bloques.find(b => b && b.tipo === 'resuelto'), tj = m.bloques.filter(b => b && b.tipo === 'tarjetas').flatMap(b => b.cartas).slice(0, 3);
    if (clave) { const t = clave.querySelector('b'); const resto = clave.cloneNode(true); const tb = resto.querySelector('b'); if (tb) tb.remove(); filas.push(['¿De qué se trata?', `${t ? `<b>${t.innerHTML}:</b> ` : ''}${resto.innerHTML}`]); }
    else if (m.sub) filas.push(['¿De qué se trata?', m.sub]);
    if (formulas.length) filas.push([formulas.length > 1 ? '¿Qué fórmulas uso?' : '¿Qué fórmula uso?', formulas.map(f => `<div class="cu-f">${f.innerHTML}</div>`).join('')]);
    if (receta) filas.push(['¿Cómo se resuelve?', `<ol>${[...receta.children].map(li => `<li>${li.innerHTML}</li>`).join('')}</ol>`]);
    if (trampa) {
      const p = trampa.cloneNode(true), tb = p.querySelector('b'); if (tb) tb.remove();
      const items = p.innerHTML.split(/[①②③④⑤⑥⑦⑧⑨⑩]/).map(s => s.replace(/<\/?p>/g, '').trim()).filter(s => s.replace(/<[^>]+>/g, '').trim().length > 3).slice(0, 4);
      filas.push(['¿Qué error evito?', items.length > 1 ? `<ul>${items.map(i => `<li>${i}</li>`).join('')}</ul>` : p.innerHTML]);
    }
    if (res) filas.push(['Un ejemplo', `${res.enunciado || ''}${res.resultado ? `<div class="cu-res"><b>→</b> ${res.resultado}</div>` : ''}`]);
    tj.forEach(c => filas.push([c[0], c[1]]));
    return { filas, sintesis: m.sintesis || m.sub || '' };
  }
  function cornell(m, conBotones) {
    const { filas, sintesis } = datosCuaderno(m);
    if (filas.length < 2) return null;
    const hoja = el('div', { class: 'cornell' },
      el('div', { class: 'cu-cab' }, el('b', {}, `${m.num !== '★' ? m.num + '. ' : ''}${m.titulo}`), el('span', {}, 'Fecha: ________')),
      el('div', { class: 'cu-rej' }, el('div', { class: 'cu-h' }, 'Preguntas clave'), el('div', { class: 'cu-h' }, 'Notas'),
        ...filas.flatMap(([p, r]) => [el('div', { class: 'cu-p', html: p }), el('div', { class: 'cu-r', html: r })])),
      el('div', { class: 'cu-sin' }, el('small', {}, 'Síntesis (en tus palabras)'), el('div', { html: sintesis })));
    if (!conBotones) return hoja;
    const w = el('div', { class: 'widget cuaderno' }, ...cabWidget('documento', 'Para el cuaderno · formato Cornell', tt('Resumen para copiar a mano', 'Resumen para copiar a mano'),
      tt('Cópialo en tu cuaderno: a la izquierda la pregunta, a la derecha la respuesta, y abajo la síntesis <b>en tus palabras</b>. Para repasar, tapa la columna de notas y respóndete en voz alta.',
        'Cópielo en su cuaderno: a la izquierda la pregunta, a la derecha la respuesta, y abajo la síntesis <b>en sus palabras</b>. Para repasar, tape la columna de notas y respóndase en voz alta.')), hoja);
    const tapar = el('button', { class: 'btn', onclick: () => { hoja.classList.toggle('tapada'); tapar.textContent = hoja.classList.contains('tapada') ? '👀 Destapar las notas' : '🙈 Tapar las notas para repasar'; } }, '🙈 Tapar las notas para repasar');
    w.append(el('div', { class: 'fila' }, tapar, el('button', { class: 'btn', onclick: () => imprimeApuntes([m]) }, '🖨️ Imprimir este resumen'),
      el('button', { class: 'btn', onclick: () => imprimeApuntes() }, '🖨️ Todos los apuntes (PDF)')));
    return w;
  }
  /* apuntes imprimibles: los resúmenes Cornell de todos los módulos, uno tras otro; «Guardar como PDF» en el diálogo */
  function imprimeApuntes(mods) {
    const lista = (mods || G.modulos.filter(regular)).map(m => cornell(m, false)).filter(Boolean);
    if (!lista.length) return;
    const caja = el('div', { class: 'impresion' }, el('div', { class: 'imp-cab' }, el('b', {}, G.titulo || ''), el('span', {}, G.subtitulo || '')), ...lista);
    document.body.append(caja); document.body.classList.add('imprimiendo');
    let listo = false;
    const fin = () => { if (listo) return; listo = true; caja.remove(); document.body.classList.remove('imprimiendo'); };
    window.addEventListener('afterprint', fin, { once: true });
    setTimeout(() => { window.print(); setTimeout(fin, 1500); }, 60);
  }

  /* ——— árbol de decisión: b = { titulo?, inicio, nodos: { id: { p, ops: [[texto, destino]] } },
     fines: { id: { t, m?, nota? } }, practica?: [{ caso, fin, e? }] }. Un destino es un nodo o un fin. ——— */
  function arbol(b) {
    const w = el('div', { class: 'widget arbol' }, ...cabWidget(b.sprite || 'llave', 'Árbol de decisión', b.titulo || '¿Qué método uso?',
      b.instr || tt('Responde las preguntas en orden y el árbol te lleva al método. En «Practicar» sale un problema y tú decides el camino.', 'Responda las preguntas en orden y el árbol lo lleva al método. En «Practicar» sale un problema y usted decide el camino.')));
    const modos = el('div', { class: 'arena-modos' }), zona = el('div');
    const nombreFin = id => (b.fines[id] || {}).t || id;
    const linkMod = id => { const f = b.fines[id] || {}, m = f.m && G.modulos.find(x => x.id === f.m); return m ? el('button', { class: 'btn mini', onclick: () => ir(m.id) }, `Ir al módulo ${m.num} →`) : null; };
    // recorre: muestra la pregunta actual con sus opciones y el camino hecho; alFin(id, camino) al llegar a un fin
    function recorrido(alFin) {
      const caja = el('div', { class: 'ar-rec' }), camino = [];
      const pinta = id => {
        caja.innerHTML = '';
        if (camino.length) caja.append(el('div', { class: 'ar-camino' }, ...camino.map(([p, r]) => el('div', {}, el('span', { html: p }), ' → ', el('b', { html: r })))));
        if (b.fines[id]) { alFin(id, camino.slice(), caja); return; }
        const n = b.nodos[id]; if (!n) { caja.append(el('p', {}, 'Nodo sin definir: ' + id)); return; }
        caja.append(el('div', { class: 'ar-p', html: n.p }));
        const ops = el('div', { class: 'ar-ops' });
        n.ops.forEach(([t, dest]) => ops.append(el('button', { class: 'btn', html: t, onclick: () => { camino.push([n.p, t]); pinta(dest); } })));
        caja.append(ops);
        if (camino.length) caja.append(el('button', { class: 'btn mini', onclick: () => { camino.pop(); pinta(retro()); } }, '← Atrás'));
      };
      // vuelve a calcular el nodo actual rehaciendo el camino desde el inicio
      const retro = () => { let id = b.inicio; for (const [p, t] of camino) { const n = b.nodos[id]; const o = n && n.ops.find(x => x[0] === t); if (!o) break; id = o[1]; } return id; };
      pinta(b.inicio);
      return caja;
    }
    const explorar = () => recorrido((id, camino, caja) => {
      const f = b.fines[id];
      caja.append(el('div', { class: 'ar-fin' }, el('small', {}, 'Método'), el('b', { html: f.t }), f.nota ? el('div', { html: f.nota }) : null, el('div', { class: 'fila' }, linkMod(id), el('button', { class: 'btn', onclick: () => { zona.innerHTML = ''; zona.append(explorar()); } }, '↺ Empezar de nuevo'))));
    });
    function practicar() {
      const caja = el('div'), cola = baraja(b.practica); let k = 0, bien = 0;
      const sig = () => {
        caja.innerHTML = '';
        if (k >= cola.length) {
          const pct = Math.round(bien / cola.length * 100);
          caja.append(el('div', { class: 'caja clave' }, el('b', {}, `${bien} de ${cola.length} métodos bien escogidos (${pct} %)`), el('span', {}, pct >= 70 ? ' Ya sabes decidir: eso es medio parcial.' : ' Repasa el árbol en «Ver completo» y vuelve a intentarlo.')),
            el('button', { class: 'btn prim', onclick: () => { zona.innerHTML = ''; zona.append(practicar()); } }, '↺ Otra ronda'));
          if (pct >= 70) completa(b, '¡Ya sabes escoger el método! +15 pts');
          return;
        }
        const pr = cola[k];
        caja.append(el('div', { class: 'ar-caso' }, el('small', {}, `Problema ${k + 1} de ${cola.length} · aciertos ${bien}`), el('div', { html: pr.caso })));
        caja.append(recorrido((id, camino, c2) => {
          const ok = id === pr.fin; if (ok) bien++;
          sonido(ok ? 'ok' : 'mal'); vibra(ok ? 15 : [60, 40, 60]);
          c2.append(el('div', { class: 'exp ' + (ok ? 'ok' : 'no'), html: (ok ? `✔ <b>¡Bien! ${nombreFin(id)}.</b> ` : `✘ <b>Llegaste a «${nombreFin(id)}», pero era «${nombreFin(pr.fin)}».</b> `) + (pr.e || '') }),
            el('div', { class: 'fila' }, linkMod(pr.fin), el('button', { class: 'btn prim', onclick: () => { k++; sig(); } }, k + 1 < cola.length ? 'Siguiente problema →' : 'Ver resultado')));
        }));
      };
      sig();
      return caja;
    }
    // el árbol completo como lista anidada, para copiarlo al cuaderno
    function completo() {
      const vistos = new Set();
      const rama = (id, prof) => {
        if (b.fines[id]) { const f = b.fines[id], m = f.m && G.modulos.find(x => x.id === f.m); return el('span', { class: 'ar-hoja', html: `<b>${f.t}</b>${m ? ` <small>(módulo ${m.num})</small>` : ''}` }); }
        const n = b.nodos[id]; if (!n || prof > 12 || vistos.has(id)) return el('span', {}, '…');
        vistos.add(id);
        return el('div', {}, el('div', { class: 'ar-pq', html: n.p }), el('ul', {}, ...n.ops.map(([t, dest]) => el('li', {}, el('span', { class: 'ar-op', html: t + ' → ' }), rama(dest, prof + 1)))));
      };
      return el('div', { class: 'ar-completo' }, rama(b.inicio, 0));
    }
    const MODOS = [['exp', '🧭 Recorrer', explorar]].concat(b.practica && b.practica.length ? [['pr', '🎯 Practicar', practicar]] : []).concat([['ver', '📓 Ver completo', completo]]);
    MODOS.forEach(([id, t, fn], i) => modos.append(el('button', { class: 'btn' + (i === 0 ? ' prim' : ''), onclick: e => { modos.querySelectorAll('.btn').forEach(x => x.classList.remove('prim')); e.currentTarget.classList.add('prim'); zona.innerHTML = ''; zona.append(fn()); } }, t)));
    zona.append(explorar());
    w.append(modos, zona);
    return w;
  }

  /* ——— seguridad antes de responder ——— */
  const SEGURIDAD = [['seguro', '😎 Seguro'], ['dudo', '🤔 Dudo'], ['adivino', '🎲 Adivino']];
  function filaSeguridad(alElegir) {
    let elegida = null;
    const f = el('div', { class: 'seguridad' }, el('span', {}, tt('¿Qué tan seguro estás?', '¿Qué tan seguro está?')));
    SEGURIDAD.forEach(([id, t]) => f.append(el('button', { class: 'seg', onclick: e => { elegida = elegida === id ? null : id; f.querySelectorAll('.seg').forEach(x => x.classList.toggle('activa', x === e.currentTarget && elegida === id)); alElegir(elegida); } }, t)));
    return f;
  }
  function anotaSeguridad(it, c, ok) {
    if (!c) return '';
    E.st.calib = E.st.calib || {}; E.st.calib[it.id] = { c, ok, tema: it.tema || 'General', mod: it.mod || '' };
    if (c === 'seguro' && !ok) return tt('😬 <b>Estabas seguro y era otra.</b> Esta es de las que más vale repasar: anótala en el cuaderno.', '😬 <b>Estaba seguro y era otra.</b> Esta es de las que más vale repasar: anótela en el cuaderno.');
    if (c === 'adivino' && ok) return tt('🎲 <b>Acertaste adivinando.</b> Cuenta como pendiente: repasa por qué es esa.', '🎲 <b>Acertó adivinando.</b> Cuenta como pendiente: repase por qué es esa.');
    if (c === 'dudo' && ok) return '🤔 <b>Acertaste dudando.</b> Lee la justificación para que la próxima sea con seguridad.';
    return '';
  }
  function calibracion(cierra) {
    const w = el('div', { class: 'calib' }), cal = Object.entries(E.st.calib || {});
    w.append(el('h3', { class: 'pp-h' }, '🎯 Seguridad contra acierto'));
    if (!cal.length) { w.append(el('p', { class: 'tenue', html: tt('Antes de responder una pregunta marca qué tan seguro estás (😎 🤔 🎲). Aquí verás dónde creías saber y no.', 'Antes de responder una pregunta marque qué tan seguro está (😎 🤔 🎲). Aquí verá dónde creía saber y no.') })); return w; }
    SEGURIDAD.forEach(([id, t]) => {
      const de = cal.filter(([, v]) => v.c === id); if (!de.length) return;
      const ok = de.filter(([, v]) => v.ok).length;
      w.append(el('div', { class: 'dom-fila' }, el('span', { class: 'dom-t' }, t), el('div', { class: 'barra' }, el('i', { style: `width:${Math.round(ok / de.length * 100)}%;background:${id === 'seguro' ? 'var(--verde)' : id === 'dudo' ? 'var(--oro)' : 'var(--violeta)'}` })), el('span', { class: 'dom-p' }, `${ok}/${de.length}`), el('span')));
    });
    const malas = cal.filter(([, v]) => v.c === 'seguro' && !v.ok);
    if (malas.length) {
      w.append(el('p', { class: 'pp-consejo', html: tt(`😬 <b>Creías saberlas y no:</b> ${malas.length}. Son las más importantes de repasar, porque en el examen no las vas a revisar dos veces.`, `😬 <b>Creía saberlas y no:</b> ${malas.length}. Son las más importantes de repasar, porque en el examen no las va a revisar dos veces.`) }));
      const porMod = {}; malas.forEach(([, v]) => { porMod[v.mod] = porMod[v.mod] || []; porMod[v.mod].push(v.tema); });
      Object.entries(porMod).forEach(([mid, temas]) => { const m = G.modulos.find(x => x.id === mid); if (m) w.append(el('div', { class: 'fila' }, el('span', {}, `${[...new Set(temas)].join(', ')} (${temas.length})`), el('button', { class: 'btn mini', onclick: () => { cierra(); ir(m.id); } }, `Tema ${m.num} →`))); });
    } else w.append(el('p', { class: 'pp-consejo', html: '👏 Cuando marcas «seguro», aciertas. Buena calibración.' }));
    return w;
  }


  /* ——— armado inicial ——— */
  function arma() {
    document.title = G.titulo;
    const dia0 = d => new Date(d.getFullYear(), d.getMonth(), d.getDate());   // días de calendario, no bloques de 24 h
    const dias = Math.round((dia0(new Date(EXAMEN)) - dia0(new Date())) / 86400000);
    const top = el('header', { class: 'top' },
      window.APP ? APP.volver() : null,
      el('div', { class: 'marca' }, PX.icono(MASC, 32), el('div', {}, G.titulo, el('small', {}, G.subtitulo))),
      el('div', { class: 'chips' },
        G.sinFecha ? (G.fechaTexto ? el('span', { class: 'chip cuenta', html: G.fechaTexto }) : null) :   // guías sin examen (las bíblicas por temas)
        el('span', { class: 'chip cuenta', html: dias > 0 ? (dias === 1 ? `⏳ <b>¡Es mañana!</b> · ${G.fechaTexto}` : `⏳ Faltan <b>${dias}</b> días · ${G.fechaTexto}`) : dias === 0 ? '⏳ <b>¡Hoy es el examen!</b>' : '✔ Examen presentado' }),
        el('span', { class: 'chip' }, 'Avance ', el('div', { class: 'barra', id: 'progreso-global' }, el('i')), el('b', { id: 'pct' }, '0%')),
        el('span', { class: 'chip racha', id: 'chip-racha', style: 'display:none' }),
        window.APP ? null : el('span', { class: 'chip xp', id: 'xp' }),   // en una app, los puntos y el álbum viven en la biblioteca
        window.APP ? null : el('button', { class: 'chip prog', id: 'chip-prog', onclick: () => panelProgreso() }),
        window.APP && APP.ajustes ? APP.ajustes() : el('button', { class: 'chip son', id: 'chip-son', title: 'Sonido', onclick: () => { E.aj.son = !E.aj.son; guarda(); pintaSonido(); if (E.aj.son) sonido('ok'); } })));
    const nav = el('nav', { class: 'lateral' });
    let grupo = null;
    G.modulos.forEach(m => {
      if (m.grupo !== grupo) { grupo = m.grupo; nav.append(el('div', { class: 'grupo' }, grupo)); }
      nav.append(el('button', { 'data-mod': m.id, onclick: () => ir(m.id) }, PX.icono(m.icono || guiaDe(m), 30), el('div', {}, el('div', { class: 'n' }, m.num === '★' ? (m.rotulo || 'Repaso') : `Tema ${m.num}`), el('div', {}, m.corto || m.titulo), el('div', { class: 'mini' }, el('i')))));
    });
    document.body.append(top, el('div', { class: 'app' }, nav, el('main', {}, el('div', { class: 'hoja' }))));
    window.addEventListener('hashchange', () => abre(location.hash.slice(1)));
    abre(location.hash.slice(1) || G.modulos[0].id);
    pintaSonido(); pintaChipProgreso();
  }
  /* En cualquier pantalla: una fórmula que no cabe en su caja (un aligned, una suma larga) se achica hasta el 70 % en
     vez de quedar cortada con barra de desplazamiento. Se recalcula cada vez que cambia el contenido o el tamaño. */
  const CAJAS = '.fx, .formula, .deriv .dp > div:first-child, .res-final, .alin';
  const ajusta = () => {
    document.querySelectorAll(CAJAS).forEach(c => {
      if (!c.offsetParent) return;
      if (c.dataset.ajuste) { c.style.fontSize = ''; delete c.dataset.ajuste; }
      let f = 1;   // se achica por pasos: el ancho no baja en proporción exacta (márgenes y rejillas)
      while (c.scrollWidth > c.clientWidth + 1 && f > 0.7) {
        f = Math.max(0.7, f * Math.min(0.97, c.clientWidth / c.scrollWidth));
        c.style.fontSize = f.toFixed(3) + 'em'; c.dataset.ajuste = '1';
      }
    });
  };
  let pendiente = 0;
  new MutationObserver(() => { if (!pendiente) pendiente = setTimeout(() => { pendiente = 0; ajusta(); }, 60); })
    .observe(document.documentElement, { childList: true, subtree: true });
  window.addEventListener('resize', ajusta);
  window.GUIA_IR = ir;
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', arma); else arma();
})();
