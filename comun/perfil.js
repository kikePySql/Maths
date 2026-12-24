/* Perfil general: lo comparten la biblioteca y cada guía (mismo sitio, mismo almacenamiento). No sale del equipo.
   mates-perfil-v1  { v, nombre, polvo, guias: { <id>: { pts, dias, cartas, total, sobres, ultimo, modulos, flojos, fecha } },
                      aj: { son, vib, mov, letra } — los ajustes, iguales para todas las guías,
                      pruebas: { <curso-uNN>: { ok, mejor, n, dias, vistas, fallas: [{ tema, m, b }] } } }
   mates-album-<id> { cartas: [carta ganada, con su dibujo y texto], faltan: [{ id, r, s, tipo, como, fija, titulo, html }], logros }
   mates-guia-<id>  el avance de la guía; lo maneja el motor */
window.PERFIL = (function () {
  const K = 'mates-perfil-v1', ALB = 'mates-album-';
  const lee = (k, d) => { try { return JSON.parse(localStorage.getItem(k) || 'null') || d; } catch (e) { return d; } };
  const pon = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch (e) { return false; } };
  const NIV = ['Primer trazo', 'Cuenta con los dedos', 'Tiza nueva', 'Despejador', 'Cazador de signos', 'Mano firme', 'Trazador de ángulos', 'Domador de fracciones', 'Lector de gráficas', 'Mente de triángulo',
    'Maestro del despeje', 'Navegante del plano', 'Amigo de pi', 'Explorador de curvas', 'Constructor de pruebas', 'Dueño de la pizarra', 'Arquitecto de funciones', 'Vigía del infinito', 'Gran teorema', 'Leyenda de la tiza'];
  const piso = i => 100 * i * (i + 1);   // puntos para llegar al nivel i (0, 200, 600, 1200, 2000…)
  function nivel(p) { let i = 0; while (i < NIV.length - 1 && p >= piso(i + 1)) i++; return { n: NIV[i], i, desde: piso(i), sig: i < NIV.length - 1 ? piso(i + 1) : null }; }
  const perfil = () => { const p = lee(K, {}); return Object.assign({ v: 1, nombre: '', polvo: 0 }, p, { guias: p.guias || {}, pruebas: p.pruebas || {} }); };
  const ptsPrueba = q => q.mejor + (q.ok ? 100 : 0);   // la prueba da su porcentaje en puntos y 100 más al pasarla
  const total = (p, menos) => Object.entries(p.guias).reduce((s, [id, g]) => s + (id === menos ? 0 : g.pts || 0), 0) + Object.values(p.pruebas || {}).reduce((s, q) => s + ptsPrueba(q), 0);
  const clave = d => `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`;   // igual que el motor: sin ceros
  function racha(p) {   // días seguidos con estudio en cualquier guía o prueba; si hoy no se ha estudiado, cuenta hasta ayer
    const dias = new Set([...Object.values(p.guias), ...Object.values(p.pruebas || {})].flatMap(g => g.dias || [])), d = new Date(); d.setHours(12, 0, 0, 0);
    const hoy = dias.has(clave(d)); if (!hoy) d.setDate(d.getDate() - 1);
    let n = 0; while (dias.has(clave(d))) { n++; d.setDate(d.getDate() - 1); }
    return { n, hoy, dias };
  }
  return { K, ALB, lee, pon, nivel, perfil, total, racha, clave, guarda: p => pon(K, p), album: id => lee(ALB + id, { cartas: [], faltan: [] }) };
})();

/* Ajustes: los mismos en la biblioteca y en las guías. fila(): los controles; aplica(): letra y movimiento en esta página. */
window.AJUSTES = (function () {
  const P = window.PERFIL, BASE = { son: false, vib: true, mov: true, letra: 1 }, LETRA = [[1, 'Normal'], [1.15, 'Grande'], [1.3, 'Muy grande']];
  const lee = () => Object.assign({}, BASE, P.perfil().aj), pon = (k, v) => { const p = P.perfil(); p.aj = Object.assign(lee(), { [k]: v }); P.guarda(p); aplica(); };
  const mm = window.matchMedia.bind(window); window.matchMedia = q => (/reduced-motion/.test(q) && !lee().mov ? { matches: true, media: q, addEventListener() {}, removeEventListener() {} } : mm(q));   // «menos movimiento» vale igual que el ajuste del equipo
  const CSS = `html{ --letra:1; } #vista,.app .hoja{ zoom:var(--letra); } html.quieta *{ animation:none!important; transition:none!important; }
.aj-fila{ display:flex; align-items:center; justify-content:space-between; gap:16px; padding:14px 0; border-top:1px solid var(--borde); } .aj-fila:first-child{ border-top:0; } .aj-fila b{ display:block; font-weight:650; } .aj-fila small{ display:block; font-size:14px; line-height:1.4; color:var(--suave); }
.aj-sw{ flex:none; position:relative; width:58px; height:34px; padding:0; border-radius:99px; border:2px solid var(--borde); background:rgba(0,0,0,.3); cursor:pointer; } .aj-sw::after{ content:''; position:absolute; top:4px; left:4px; width:22px; height:22px; border-radius:50%; background:var(--suave); transition:left .15s; } .aj-sw[aria-checked=true]{ background:var(--oro); border-color:var(--oro); } .aj-sw[aria-checked=true]::after{ left:28px; background:#1a1608; }
.aj-let{ display:flex; flex:none; border:2px solid var(--borde); border-radius:12px; overflow:hidden; } .aj-let button{ min-width:46px; min-height:42px; border:0; background:none; color:var(--texto); font-weight:700; cursor:pointer; } .aj-let [aria-pressed=true]{ background:var(--oro); color:#1a1608; }
.aj-nom{ display:flex; flex-wrap:wrap; gap:10px; margin-top:8px; } .aj-nom input{ flex:1 1 170px; min-width:0; min-height:48px; padding:0 14px; border-radius:12px; border:2px solid var(--borde); background:rgba(0,0,0,.25); color:var(--texto); font:inherit; font-size:17px; } .aj-nom button{ min-height:48px; padding:0 20px; border:0; border-radius:12px; background:var(--oro); color:#1a1608; font:inherit; font-weight:700; cursor:pointer; }
.aj-dlg{ border:1px solid var(--borde); border-radius:18px; padding:22px; width:min(92vw,460px); background:var(--panel); color:var(--texto); } .aj-dlg::backdrop{ background:rgba(8,10,13,.78); } .aj-dlg h2{ margin:0 0 6px; padding:0; border:0; font-size:24px; } .aj-dlg>p{ margin:0; color:var(--suave); } .aj-x{ width:100%; margin-top:14px; min-height:48px; border-radius:12px; border:2px solid var(--borde); background:none; color:var(--texto); font:inherit; font-weight:650; cursor:pointer; }`;
  const est = document.createElement('style'); est.textContent = CSS; (document.head || document.documentElement).append(est);
  const h = (t, a, ...n) => { const e = document.createElement(t); Object.entries(a || {}).forEach(([k, v]) => (k.startsWith('on') ? e.addEventListener(k.slice(2), v) : e.setAttribute(k, v))); e.append(...n.filter(x => x != null)); return e; };
  function aplica() { const a = lee(), r = document.documentElement; r.style.setProperty('--letra', a.letra); r.classList.toggle('quieta', !a.mov); }
  function nombre(listo, boton) {   // el campo del nombre; lo usan la bienvenida, los ajustes y la primera hoja de cada guía
    const i = h('input', { type: 'text', maxlength: 24, autocomplete: 'off', placeholder: 'Tu nombre', 'aria-label': 'Tu nombre' }); i.value = P.perfil().nombre;
    return h('form', { class: 'aj-nom', onsubmit: e => { e.preventDefault(); const p = P.perfil(); p.nombre = i.value.trim(); P.guarda(p); listo && listo(p.nombre); } }, i, h('button', {}, boton || 'Guardar'));
  }
  function fila() {
    const sw = (k, t, d) => { const b = h('button', { class: 'aj-sw', role: 'switch', 'aria-checked': String(lee()[k]), 'aria-label': t, type: 'button', onclick: () => { const v = !lee()[k]; pon(k, v); b.setAttribute('aria-checked', String(v)); if (k === 'son' && v) suena('ok'); } }); return h('div', { class: 'aj-fila' }, h('div', {}, h('b', {}, t), h('small', {}, d)), b); };
    const let1 = h('div', { class: 'aj-let', role: 'group', 'aria-label': 'Tamaño de la letra' }); LETRA.forEach(([v, t], i) => { const b = h('button', { type: 'button', 'aria-label': t, 'aria-pressed': String(lee().letra === v), style: `font-size:${15 + i * 4}px`, onclick: () => { pon('letra', v); let1.querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', String(x === b))); } }, 'A'); let1.append(b); });
    return h('div', { class: 'aj' }, sw('son', 'Sonido', 'Tonos cortos al acertar, fallar y pelear con el jefe.'), sw('mov', 'Movimiento', 'Apágalo si las animaciones te distraen.'), 'vibrate' in navigator ? sw('vib', 'Vibración', 'Solo en celulares que la tengan.') : null, h('div', { class: 'aj-fila' }, h('div', {}, h('b', {}, 'Tamaño de la letra'), h('small', {}, 'Cambia en la biblioteca y en las guías.')), let1));
  }
  let ax = null;
  function suena(tipo) {   // sin archivos: tonos hechos por el navegador
    if (!lee().son) return;
    try { ax = ax || new (window.AudioContext || window.webkitAudioContext)(); ({ ok: [660, 880], mal: [220, 165], tiro: [990, 760, 560], golpe: [150, 90], gana: [523, 659, 784, 1047, 1319] }[tipo] || [600]).forEach((f, i) => { const o = ax.createOscillator(), g = ax.createGain(), t = ax.currentTime + i * 0.085; o.type = tipo === 'ok' || tipo === 'gana' ? 'triangle' : 'square'; o.frequency.value = f; g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(tipo === 'ok' || tipo === 'gana' ? 0.12 : 0.05, t + 0.015); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.2); o.connect(g); g.connect(ax.destination); o.start(t); o.stop(t + 0.22); }); } catch (e) {}
  }
  function abre(alCerrar) { const d = h('dialog', { class: 'aj-dlg' }, h('h2', {}, 'Ajustes'), h('p', {}, 'Cómo quieres que te llame'), nombre(() => d.close()), fila(), h('button', { class: 'aj-x', type: 'button', onclick: () => d.close() }, 'Cerrar')); d.addEventListener('close', () => { d.remove(); alCerrar && alCerrar(); }); d.addEventListener('click', e => e.target === d && d.close()); document.body.append(d); d.showModal(); }
  aplica(); return { lee, pon, aplica, fila, nombre, suena, abre, h };
})();

/* Puente entre una guía y la app: construir.py lo pone antes del motor, con window.GUIA_ID. */
window.APP = (function () {
  const P = window.PERFIL, A = window.AJUSTES, ID = window.GUIA_ID, marcada = {};
  const dentro = () => { try { return window.parent !== window && !!window.parent.CIERRA_GUIA; } catch (e) { return false; } };
  const rotula = () => { const s = document.querySelector('.top .marca small'), n = P.perfil().nombre; if (s) { s.dataset.t = s.dataset.t || s.textContent; s.textContent = n ? `${s.dataset.t} · ${n}` : s.dataset.t; } }; addEventListener('load', rotula);
  /* temas con menos de 60 % de aciertos en las últimas respuestas: la biblioteca los recomienda para repasar */
  const flojos = E => window.GUIA.modulos.filter(m => m.unidad).flatMap(m => {
    const temas = new Set([...m.bloques.flatMap(b => b.items || []), ...(m.jefe || [])].map(q => q.tema).filter(Boolean)), h = [...temas].flatMap(t => (E.dom || {})[t] || []), p = h.reduce((a, b) => a + b, 0) / h.length;
    return h.length >= 4 && p < 0.6 ? [{ m: m.id, num: m.num, t: m.corto || m.titulo, p: Math.round(p * 100) }] : [];
  });
  return {
    aprobada: () => !!(P.perfil().pruebas[ID] || {}).ok,   // con la prueba pasada, la unidad cuenta completa
    nivel: p => P.nivel(P.total(P.perfil(), ID) + p),
    polvo(E) {   // la primera vez se conserva el de la guía; después manda el del perfil
      const p = P.perfil(); if (!p.guias[ID] && E.polvo) { p.polvo += E.polvo; P.guarda(p); }
      Object.defineProperty(E, 'polvo', { enumerable: true, configurable: true, get: () => P.perfil().polvo, set: v => { const q = P.perfil(); q.polvo = Math.max(0, v); P.guarda(q); } });
    },
    guarda(d) {
      const ganadas = d.cartas.filter(c => d.E.cartas[c.id]), m = d.modulos.find(x => x.id === location.hash.slice(1)), p = P.perfil(), antes = p.guias[ID] || {};
      p.guias[ID] = { pts: d.pts, dias: Object.keys(d.E.st.dias || {}), cartas: ganadas.length, total: d.cartas.length, sobres: d.sobres, ultimo: m ? { id: m.id, num: m.num, t: m.t } : antes.ultimo || null,
        modulos: d.modulos.map(x => ({ id: x.id, u: x.unidad, num: x.num, t: x.t, av: Math.round(x.av * 1000) / 1000 })), flojos: flojos(d.E), fecha: Date.now() };
      P.guarda(p);
      const lg = (d.logros || []).map(l => ({ ic: l.ic, n: l.n, d: l.d, si: !!d.E.lg[l.id] })), firma = ganadas.map(c => c.id + d.E.cartas[c.id]).join() + lg.map(l => +l.si).join('');
      if (marcada.f === firma) return; marcada.f = firma;
      const s = c => (PX.sprites[c.s + '_feliz'] ? c.s + '_feliz' : c.s);
      P.pon(P.ALB + ID, { logros: lg, cartas: ganadas.map(c => ({ id: c.id, r: c.r, tipo: c.tipo, s: s(c), titulo: c.titulo, html: c.html, num: c.num, fija: !!d.fija(c), n: d.E.cartas[c.id] })),
        faltan: d.cartas.filter(c => !d.E.cartas[c.id]).map(c => ({ id: c.id, r: c.r, tipo: c.tipo, s: s(c), num: c.num, titulo: c.titulo, html: c.html, fija: !!d.fija(c), como: c.como || 'Sale en los sobres' })) });
    },
    ajusta(aj) { ['son', 'vib'].forEach(k => Object.defineProperty(aj, k, { enumerable: true, configurable: true, get: () => A.lee()[k], set: v => A.pon(k, v) })); },
    ajustes: () => A.h('button', { class: 'chip son', type: 'button', 'aria-label': 'Ajustes', title: 'Ajustes', onclick: () => A.abre(rotula) }, '⚙️'),
    saluda(m) {   // la primera hoja llama a la persona por su nombre; si no lo ha dicho, lo pide ahí
      if (m.num !== '0') return null; const n = P.perfil().nombre, c = A.h('div', { class: 'caja clave saludo' });
      const hola = x => { rotula(); c.replaceChildren(A.h('b', {}, x ? `Hola, ${x}` : 'Hola'), A.h('p', {}, x ? 'Esta guía es tuya: tu avance se guarda aquí y puedes parar cuando quieras.' : 'Tu avance se guarda aquí y puedes parar cuando quieras.')); };
      if (n) hola(n); else c.append(A.h('b', {}, '¿Cómo te llamas?'), A.h('p', {}, 'Así esta guía queda a tu nombre. No sale de este equipo.'), A.nombre(hola, 'Listo')); return c;
    },
    bloques: {
      jefeApp() {
        const j = JEFES[ID], cv = A.h('canvas', { class: 'arena-jefe', role: 'img', 'aria-label': j.n }), q = P.perfil().pruebas[ID] || {}, n = P.perfil().nombre; let a = null;
        const w = A.h('div', { class: 'widget cartel-jefe' }, cv, A.h('h2', {}, j.n), A.h('p', {}, `${j.r[0].toUpperCase()}${j.r.slice(1)}. ${q.ok ? `Ya lo venciste${n ? ', ' + n : ''}: tu mejor resultado es ${q.mejor} %. Puedes volver, con otras preguntas.` : 'Son 10 preguntas de toda la unidad, sin reloj. Con 8 buenas lo vences y la unidad queda completa.'}`), A.h('a', { class: 'btn prim', href: `../index.html#jefe=${ID}`, onclick: e => { if (dentro()) { e.preventDefault(); window.parent.CIERRA_GUIA(ID); } } }, q.ok ? 'Pelear otra vez' : 'Enfrentarlo'));
        setTimeout(() => { a = ARENA(cv, j); }, 0); cv.addEventListener('click', () => { if (a) { A.suena('tiro'); a.golpe(1); } }); return w;
      }
    },
    volver() {
      const a = document.createElement('a'); a.className = 'volver-app'; a.href = '../index.html'; a.textContent = '‹ Guías'; a.setAttribute('aria-label', 'Volver a la biblioteca');
      a.addEventListener('click', e => { if (dentro()) { e.preventDefault(); window.parent.CIERRA_GUIA(); } });
      return a;
    }
  };
})();
