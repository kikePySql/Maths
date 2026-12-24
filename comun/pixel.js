/* Pixel art de la guía: sprites dibujados con caracteres y escenas animadas en <canvas>.
   Cada sprite es una lista de filas; cada carácter es un color de la paleta ('.' = transparente). */
(function () {
  const PAL = {
    k:'#0b0d12', w:'#f4efe1', s:'#f1c27d', S:'#c98e56', h:'#5a3825', H:'#3a2416', b:'#3a7bd5', B:'#24518f',
    y:'#f2c14e', Y:'#c8902a', g:'#6cc070', G:'#3f8f4a', r:'#e5534b', R:'#a83232', c:'#58c4dc', C:'#2f8fa8',
    o:'#f08a3c', p:'#a77bd8', P:'#6d4aa3', n:'#8b8f9c', N:'#565b68', m:'#b07a4a', M:'#7a5230', l:'#cfd6e4', d:'#2a2f3d',
    // pasteles (tema claro y escuadrón de animalitos): cuerpo claro + contorno más oscuro del mismo tono
    q:'#ffd1dc', Q:'#e3809f', u:'#e4d6fc', U:'#9878dc', e:'#c9efdd', E:'#5fb68e', a:'#fff3dc', A:'#d4ad78',
    i:'#e6e8f0', I:'#959bb2', z:'#ffd9bf', Z:'#e0915e', L:'#fff0a3', K:'#ddb12f', v:'#d3e8fb', V:'#6fa6dc',
    x:'#ff9db6', T:'#3d3350', f:'#ffffff', j:'#c99a74', J:'#94694a'
  };
  const S = {};
  S.gestora = [
    '.....hhhhhh.....',
    '....hhhhhhhh....',
    '...hhhsssshhh...',
    '...hhskssksh....',
    '....hssssssh....',
    '....hssrrssh....',
    '.....ssssss.....',
    '....bbbwwbbb....',
    '...bbbbwwbbbb...',
    '..sbbbbbbbbbbs..',
    '..sbbbbyybbbbs..',
    '...bbbbbbbbbb...',
    '....BBBBBBBB....',
    '....BBB..BBB....',
    '....NNN..NNN....',
    '...kkkk..kkkk...'];
  S.gestora_parpadea = S.gestora.slice(); S.gestora_parpadea[3] = '...hhsSssSsh....';
  S.gestora_feliz = S.gestora.slice(); S.gestora_feliz[5] = '....hsrssrsh....'; S.gestora_feliz[9] = '.sbbbbbbbbbbbbs.'; S.gestora_feliz[8] = 's..bbbbwwbbbb..s';
  S.gestora_piensa = S.gestora.slice(); S.gestora_piensa[5] = '....hsssrrsh....'; S.gestora_piensa[3] = '...hhskssksh....';
  S.ciudadano = [
    '.....MMMMMM.....',
    '....MMMMMMMM....',
    '....MssssssM....',
    '....skssskss....',
    '....ssssssss....',
    '....sssRRsss....',
    '.....ssssss.....',
    '....gggggggg....',
    '...gggggggggg...',
    '..sggggggggggs..',
    '..sggggggggggs..',
    '...gggggggggg...',
    '....NNNNNNNN....',
    '....NNN..NNN....',
    '....NNN..NNN....',
    '...kkkk..kkkk...'];
  S.lupa = [
    '.NNNN...',
    'NcccwN..',
    'NcccwN..',
    'NccccN..',
    '.NNNNm..',
    '.....mm.',
    '......mm',
    '.......m'];
  S.contenedor = [
    'RRRRRRRRRRRRRRRR',
    'RrRrRrRrRrRrRrRr',
    'RrRrRrRrRrRrRrRr',
    'RrRrRrRrwwRrRrRr',
    'RrRrRrRrwwRrRrRr',
    'RrRrRrRrRrRrRrRr',
    'RrRrRrRrRrRrRrRr',
    'RRRRRRRRRRRRRRRR'];
  S.contenedor2 = S.contenedor.map(f => f.replace(/R/g,'B').replace(/r/g,'b'));
  S.barco = [
    '..........NN............',
    '..........NN............',
    '....rrrrbbbbyyyy........',
    '....rrrrbbbbyyyy........',
    '....RRRRBBBBYYYY........',
    'kkkkkkkkkkkkkkkkkkkkkkk.',
    '.kBBBBBBBBBBBBBBBBBBBk..',
    '..kBBBwBBBBBwBBBBBBBk...',
    '...kkkkkkkkkkkkkkkkkk...'];
  S.moneda = [
    '..yyyy..',
    '.yYYYYy.',
    'yYyyyyYy',
    'yYyYYyYy',
    'yYyYYyYy',
    'yYyyyyYy',
    '.yYYYYy.',
    '..yyyy..'];
  S.billete = [
    'GGGGGGGGGGGG',
    'GggggggggggG',
    'GgggGGGGgggG',
    'GgggGwwGgggG',
    'GgggGGGGgggG',
    'GggggggggggG',
    'GGGGGGGGGGGG'];
  S.globo = [
    '....cccc....',
    '..ccggcccc..',
    '.cgggggcccc.',
    '.cgggccccgc.',
    'ccggccccggcc',
    'ccccccccgggc',
    'cccgcccggggc',
    'ccgggcccggcc',
    '.cgggccccccc',
    '.ccgcccccgc.',
    '..cccccccc..',
    '....cccc....'];
  S.balanza = [
    '.....yy.....',
    '.....yy.....',
    'yyyyyyyyyyyy',
    'y....yy....y',
    'y....yy....y',
    'yy...yy...yy',
    'YYY..yy..YYY',
    '.....yy.....',
    '.....yy.....',
    '....yyyy....',
    '...YYYYYY...'];
  S.reloj = [
    '...kkkkkk...',
    '..kwwwwwwk..',
    '.kwwwkwwwwk.',
    'kwwwwkwwwwwk',
    'kwwwwkwwwwwk',
    'kwwwwkkkkwwk',
    'kwwwwwwwwwwk',
    'kwwwwwwwwwwk',
    '.kwwwwwwwwk.',
    '..kwwwwwwk..',
    '...kkkkkk...'];
  S.escudo = [
    'cccccccccc',
    'cCCCCCCCCc',
    'cCwwCCwwCc',
    'cCCwwwwCCc',
    'cCCCwwCCCc',
    'cCCCwwCCCc',
    '.cCCCCCCc.',
    '.cCCCCCCc.',
    '..cCCCCc..',
    '...cCCc...',
    '....cc....'];
  S.carpeta = [
    'yyyy........',
    'yYYYy.......',
    'yyyyyyyyyyyy',
    'yYYYYYYYYYYy',
    'yYwwwwwwwwYy',
    'yYwnnnnnnwYy',
    'yYwwwwwwwwYy',
    'yYwnnnnwwwYy',
    'yYYYYYYYYYYy',
    'yyyyyyyyyyyy'];
  S.pc = [
    'NNNNNNNNNNNNNN',
    'NddddddddddddN',
    'NdcccccccddddN',
    'NdddddddddddcN',
    'NdccccdddddddN',
    'NddddddgggdddN',
    'NdccccccdddddN',
    'NddddddddddddN',
    'NNNNNNNNNNNNNN',
    '.....NNNN.....',
    '...NNNNNNNN...'];
  S.edificio = [
    '.......yy.......',
    '......yyyy......',
    '....llllllll....',
    '...llllllllll...',
    '..llllllllllll..',
    '.llllllllllllll.',
    'nnnnnnnnnnnnnnnn',
    '.lnl.lnl.lnl.ln.',
    '.lnl.lnl.lnl.ln.',
    '.lnl.lnl.lnl.ln.',
    '.lnl.lnl.lnl.ln.',
    '.lnl.lnl.lnl.ln.',
    '.lnl.lnl.lnl.ln.',
    'nnnnnnnnnnnnnnnn',
    'NNNNNNNNNNNNNNNN'];
  S.estrella = ['...y...','..yyy..','yyyyyyy','.yyyyy.','.yy.yy.','yy...yy'];
  S.corazon = ['.rr.rr.','rrrrrrr','rrrrrrr','.rrrrr.','..rrr..','...r...'];
  S.trofeo = [
    'yyyyyyyyyy',
    'yYyyyyyyYy',
    'yYyyyyyyYy',
    '.yyyyyyyy.',
    '..yyyyyy..',
    '...yyyy...',
    '....yy....',
    '....yy....',
    '..YYYYYY..',
    '..yyyyyy..'];
  S.documento = [
    'wwwwwww..',
    'wnnnnnww.',
    'wwwwwwwww',
    'wnnnnnnnw',
    'wwwwwwwww',
    'wnnnnnwww',
    'wwwwwwwww',
    'wnnnnnnnw',
    'wwwwwwrrw',
    'wwwwwwrrw',
    'wwwwwwwww'];
  S.sello = [
    '...RRRR...',
    '..RRRRRR..',
    '...RRRR...',
    '....RR....',
    '....RR....',
    '.RRRRRRRR.',
    'RrrrrrrrrR',
    'RRRRRRRRRR'];
  S.camion = [
    '........bbbbbbbb',
    '........bbbbbbbb',
    'RRRRRRR.bccbbbbb',
    'RrRrRrR.bccbbbbb',
    'RrRrRrRbbbbbbbbb',
    'RRRRRRRbbbbbbbbb',
    '.kk...kk....kk..',
    '.kk...kk....kk..'];
  S.caja = [
    'MMMMMMMMMM',
    'MmmmmMmmmM',
    'MmmmmMmmmM',
    'MMMMMMMMMM',
    'MmmmmMmmmM',
    'MmmmmMmmmM',
    'MMMMMMMMMM'];
  S.calavera = ['.wwwww.','wwwwwww','wkwwwkw','wwwkwww','.wwwww.','.w.w.w.'];
  S.bandera = ['yyyyyyyy','yyyyyyyy','bbbbbbbb','rrrrrrrr','N.......','N.......','N.......','N.......'];
  S.lingote = ['..yyyyyy..','.yYYYYYYy.','yYYYYYYYYy','YYYYYYYYYY'];
  S.megafono = ['.....oo','...oooo','oooooo.','oooooo.','...oooo','.....oo'];
  S.ojo = ['..kkkk..','.kwwwwk.','kwwccwwk','kwwckwwk','.kwwwwk.','..kkkk..'];
  S.llave = ['.yyy.......','y...y......','y...yyyyyyy','y...y..y.y.','.yyy.......'];
  S.engrane = ['...nn...','.nnnnnn.','.nnNNnn.','nnN..Nnn','nnN..Nnn','.nnNNnn.','.nnnnnn.','...nn...'];
  S.check = ['.......g','......gg','g....gg.','gg..gg..','.gggg...','..gg....'];

  /* ——— naturaleza (guías de materias ambientales y de ciencias) ——— */
  // Mascota «ambiental»: la misma figura con camisa verde, trenzas y una hojita en el pecho.
  const verde = f => f.replace(/b/g, 'g').replace(/B/g, 'G').replace(/y/g, 'G');
  S.ambiental = S.gestora.map(verde);
  S.ambiental[6] = '...hhssssssh....'; S.ambiental[7] = '...hgggwwggg....'; S.ambiental[8] = '...hggggwwgggg..';
  S.ambiental_parpadea = S.ambiental.slice(); S.ambiental_parpadea[3] = '...hhsSssSsh....';
  S.ambiental_feliz = S.ambiental.slice(); S.ambiental_feliz[5] = '....hsrssrsh....'; S.ambiental_feliz[9] = '.sgggggggggggs..';
  S.ambiental_piensa = S.ambiental.slice(); S.ambiental_piensa[5] = '....hsssrrsh....';
  S.arbol = ['.....GGGGG......', '...GGgggggGG....', '..GgggGgggggG...', '.GgggggggGgggG..', '.GggGgggggggggG.', 'GgggggggggGgggG.',
    'GggggGggggggggG.', '.GgggggggggGgG..', '..GGgggggggGG...', '....GGGGGGG.....', '......MM........', '......Mm........',
    '......MM........', '......Mm........', '.....MMMM.......', '....MMMMMM......'];
  S.pino = ['.......G........', '......GgG.......', '.....GgggG......', '....GgggggG.....', '......GgG.......', '....GgggggG.....',
    '...GgggggggG....', '.....GgggG......', '...GgggggggG....', '..GgggggggggG...', '.GgggggggggggG..', '.......M........',
    '.......M........', '......MMM.......'];
  S.flor = ['....rr.rr....', '...rrrrrrr...', '....rryrr....', '...rrrrrrr...', '....rr.rr....', '......G......', '....G.G......',
    '.....GG......', '......G......', '......G......'];
  S.flor2 = S.flor.map(f => f.replace(/r/g, 'p'));
  S.mariposa = ['.p.......p.', 'ppp.....ppp', 'pPpp.k.ppPp', 'pppp.k.pppp', '.ppp.k.ppp.', '..pp.k.pp..', '.ppp...ppp.', '..p.....p..'];
  S.pajaro = ['.....bb...', '....bkbb..', '.bbbbbbbo.', '..bBBBbb..', '...BB.....'];
  S.conejo = ['..w...w...', '..wl..wl..', '..wl..wl..', '..wwwwww..', '.wwkwwkw..', '.wwwrrww..', '..wwwwww..', '.wwwwwwwww',
    '.wwwwwwww.', '..ww..ww..'];
  S.pez = ['....cc.....', '..cccccc.c.', '.ckcccccccc', '.ccccccc.c.', '..cCcCcc...'];
  S.sol = ['..y..y..y..', '...yyyyy...', '.yyyyyyyyy.', 'yyyyyyyyyyy', '.yyyyyyyyy.', '...yyyyy...', '..y..y..y..'];
  S.nube = ['....wwww......', '..wwwwwwwww...', '.wwwwwwwwwwww.', 'wwwwwwwwwwwwww', '.llllllllllll.'];
  S.gota = ['...b...', '..bbb..', '.bbbbb.', 'bbcbbbb', 'bbcbbbb', '.bbbbb.', '..bbb..'];
  S.hoja = ['.......GG', '.....GGgG', '...GGgggG', '..GgggGgG', '.GggGgggG', '.GgGgggG.', 'GGggggG..', 'G.GGGG...', 'G........'];
  S.tanque = ['.nnnnnnnnnn.', 'n..........n', 'n..........n', 'nbbbbbbbbbbn', 'nbbcbbbbbbbn', 'nbbbbbbcbbbn', 'nbbbbbbbbbbn',
    '.nnnnnnnnnn.', '.....bb.....', '.....b......'];

  /* ——— escuadrón de animalitos (estilo «chibi» pastel) ———
     Una sola plantilla de 16 × 16 (cabeza grande, cuerpo chiquito) y cada especie le pone orejas, color y detalles.
     Cada uno trae cuadros: base, _parpadea, _feliz, _piensa, _baila1 y _baila2 (para la fiesta de celebración). */
  function chibi(o) {
    const C = o.c, B = o.b;
    const arma = (ojos, brazos, boca) => {
      const g = Array.from({ length: 16 }, () => Array(16).fill('.'));
      const put = (x, y, c) => { if (x >= 0 && x < 16 && y >= 0 && y < 16) g[y][x] = c; };
      const span = (y, a, b, c) => { for (let k = a; k <= b; k++) put(k, y, c); };
      (o.orejas || []).forEach(([x, y, c]) => put(x, y, c || C));
      [[3, 5, 10], [4, 3, 12], [5, 2, 13], [6, 2, 13], [7, 2, 13], [8, 2, 13], [9, 3, 12], [10, 4, 11]].forEach(([y, a, b]) => span(y, a, b, C));
      [[11, 5, 10], [12, 4, 11], [13, 4, 11], [14, 5, 10]].forEach(([y, a, b]) => span(y, a, b, o.cuerpo || C));
      span(12, 6, 9, o.panza || 'f'); span(13, 6, 9, o.panza || 'f');
      span(15, 5, 6, B); span(15, 9, 10, B);
      brazos.forEach(([x, y]) => put(x, y, o.brazo || C));
      if (o.rubor !== false) { put(3, 8, 'x'); put(4, 8, 'x'); put(11, 8, 'x'); put(12, 8, 'x'); }
      ojos.forEach(([x, y]) => put(x, y, 'T'));
      (o.extra || []).forEach(([x, y, c]) => put(x, y, c));
      if (boca) boca.forEach(([x, y, c]) => put(x, y, c));
      // contorno: toda celda vacía pegada al dibujo se pinta con el tono oscuro
      const h = g.map(f => f.slice());
      for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) {
        if (g[y][x] !== '.') continue;
        if ([[1, 0], [-1, 0], [0, 1], [0, -1]].some(([dx, dy]) => g[y + dy] && g[y + dy][x + dx] && g[y + dy][x + dx] !== '.')) h[y][x] = B;
      }
      return h.map(f => f.join(''));
    };
    const ojos = [[5, 6], [5, 7], [10, 6], [10, 7]], cerrados = [[4, 7], [5, 7], [10, 7], [11, 7]];
    const felices = [[5, 6], [4, 7], [6, 7], [10, 6], [9, 7], [11, 7]], arriba = [[6, 6], [11, 6]];
    const quietos = [[3, 12], [12, 12]];
    const izqArriba = [[4, 11], [3, 10], [2, 9]], derArriba = [[11, 11], [12, 10], [13, 9]];
    const boca = o.boca || [[7, 9, 'T'], [8, 9, 'T']], bocaFeliz = o.bocaFeliz || [[7, 9, 'T'], [8, 9, 'T'], [7, 10, 'x'], [8, 10, 'x']];
    return {
      base: arma(ojos, quietos, boca), parpadea: arma(cerrados, quietos, boca), feliz: arma(felices, izqArriba.concat(derArriba), bocaFeliz),
      piensa: arma(arriba, [[3, 12], [11, 11], [12, 10]], boca.concat([[13, 3, 'V']])),
      baila1: arma(felices, izqArriba.concat([[12, 12], [12, 13]]), bocaFeliz), baila2: arma(felices, derArriba.concat([[3, 12], [3, 13]]), bocaFeliz)
    };
  }
  const ESCUADRON = {
    mochi: { c: 'q', b: 'Q', orejas: [[5, 0], [5, 1], [5, 2], [6, 0], [6, 1, 'x'], [6, 2, 'x'], [10, 0], [10, 1], [10, 2], [9, 0], [9, 1, 'x'], [9, 2, 'x']],
      extra: [[11, 3, 'U'], [12, 3, 'U'], [12, 2, 'U']] },                                        // conejita rosa con moño
    bao: { c: 'i', b: 'I', orejas: [[2, 2], [3, 2], [1, 3], [2, 3, 'q'], [3, 3, 'q'], [4, 3], [1, 4], [2, 4], [13, 2], [12, 2], [14, 3], [13, 3, 'q'], [12, 3, 'q'], [11, 3], [14, 4], [13, 4]],
      boca: [[7, 7, 'T'], [8, 7, 'T'], [7, 8, 'T'], [8, 8, 'T']], bocaFeliz: [[7, 7, 'T'], [8, 7, 'T'], [7, 8, 'T'], [8, 8, 'T'], [7, 9, 'x'], [8, 9, 'x']] },   // koala gris con nariz grande
    lana: { c: 'a', b: 'A', orejas: [[4, 2], [4, 3], [11, 2], [11, 3], [7, 0, 'f'], [8, 0, 'f'], [6, 1, 'f'], [7, 1, 'f'], [8, 1, 'f'], [9, 1, 'f'], [6, 2, 'f'], [7, 2, 'f'], [8, 2, 'f'], [9, 2, 'f']] },   // alpaca crema con copete
    toffee: { c: 'z', b: 'Z', orejas: [[3, 3, 'j'], [4, 3, 'j'], [2, 4, 'j'], [1, 5, 'j'], [1, 6, 'j'], [1, 7, 'j'], [12, 3, 'j'], [11, 3, 'j'], [13, 4, 'j'], [14, 5, 'j'], [14, 6, 'j'], [14, 7, 'j']],
      panza: 'a', boca: [[7, 8, 'T'], [8, 8, 'T'], [7, 9, 'x']], bocaFeliz: [[7, 8, 'T'], [8, 8, 'T'], [7, 9, 'x'], [8, 9, 'x'], [7, 10, 'x']] },   // perrito durazno de orejas caídas
    lila: { c: 'u', b: 'U', orejas: [[4, 1], [4, 2], [5, 2, 'q'], [11, 1], [11, 2], [10, 2, 'q']],
      extra: [[1, 8, 'U'], [0, 7, 'U'], [14, 8, 'U'], [15, 7, 'U']] },                               // gatita lavanda con bigotes
    menta: { c: 'e', b: 'E', orejas: [[3, 2], [4, 2], [3, 3], [4, 3, 'f'], [11, 2], [12, 2], [12, 3], [11, 3, 'f']],
      extra: [[6, 8, 'f'], [9, 8, 'f'], [6, 9, 'f'], [9, 9, 'f']] },                                // osito menta con hociquito
    sunny: { c: 'L', b: 'K', orejas: [[7, 1], [7, 2], [8, 2], [9, 1], [6, 0]],
      boca: [[7, 8, 'o'], [8, 8, 'o'], [7, 9, 'o']], bocaFeliz: [[7, 8, 'o'], [8, 8, 'o'], [7, 9, 'o'], [8, 9, 'o']] }   // pollito amarillo
  };
  Object.entries(ESCUADRON).forEach(([nombre, def]) => {
    const fr = chibi(def);
    S[nombre] = fr.base;
    ['parpadea', 'feliz', 'piensa', 'baila1', 'baila2'].forEach(k => { S[nombre + '_' + k] = fr[k]; });
  });

  /* ——— grupo de aventureros (piel «rpg»): misma plantilla chibi, con pelo, ropa y arma ———
     Cabeza de piel (s) con contorno oscuro (T), sin rubor; el pelo y el arma van en «extra» (encima de la cabeza). */
  const pelo = c => [[4, 2, c], [5, 1, c], [5, 2, c], [6, 2, c], [7, 1, c], [7, 2, c], [8, 2, c], [9, 2, c], [10, 1, c], [10, 2, c], [11, 2, c],
    [3, 3, c], [4, 3, c], [5, 3, c], [6, 3, c], [7, 3, c], [8, 3, c], [9, 3, c], [10, 3, c], [11, 3, c], [12, 3, c],
    [3, 4, c], [4, 4, c], [5, 4, c], [6, 4, c], [9, 4, c], [10, 4, c], [11, 4, c], [12, 4, c], [2, 5, c], [2, 6, c], [13, 5, c], [13, 6, c]];
  const espada = [[14, 4, 'l'], [14, 5, 'l'], [14, 6, 'l'], [14, 7, 'l'], [14, 8, 'l'], [14, 9, 'l'], [13, 10, 'y'], [14, 10, 'y'], [15, 10, 'y'], [14, 11, 'M']];
  const baston = [[14, 2, 'c'], [13, 3, 'c'], [14, 3, 'w'], [15, 3, 'c'], [14, 4, 'c'], [14, 5, 'm'], [14, 6, 'm'], [14, 7, 'm'], [14, 8, 'm'], [14, 9, 'm'], [14, 10, 'm'], [14, 11, 'm']];
  const arco = [[13, 4, 'm'], [14, 5, 'm'], [15, 6, 'm'], [15, 7, 'm'], [15, 8, 'm'], [14, 9, 'm'], [13, 10, 'm'], [13, 5, 'l'], [13, 6, 'l'], [13, 7, 'l'], [13, 8, 'l'], [13, 9, 'l']];
  const sombrero = [[7, 0, 'P'], [8, 0, 'P'], [6, 1, 'P'], [7, 1, 'p'], [8, 1, 'P'], [9, 1, 'P'], [5, 2, 'P'], [6, 2, 'p'], [7, 2, 'p'], [8, 2, 'p'], [9, 2, 'P'], [10, 2, 'P'],
    [2, 3, 'P'], [3, 3, 'P'], [4, 3, 'P'], [5, 3, 'y'], [6, 3, 'y'], [7, 3, 'P'], [8, 3, 'P'], [9, 3, 'P'], [10, 3, 'P'], [11, 3, 'P'], [12, 3, 'P'], [13, 3, 'P'],
    [3, 4, 'y'], [4, 4, 'y'], [11, 4, 'y'], [12, 4, 'y'], [2, 5, 'y'], [13, 5, 'y'], [2, 6, 'y'], [13, 6, 'y'], [2, 7, 'y'], [13, 7, 'y']];
  const capucha = c => [[5, 1, c], [6, 1, c], [7, 1, c], [8, 1, c], [9, 1, c], [10, 1, c], [4, 2, c], [5, 2, c], [6, 2, c], [7, 2, c], [8, 2, c], [9, 2, c], [10, 2, c], [11, 2, c],
    [3, 3, c], [4, 3, c], [5, 3, c], [6, 3, c], [7, 3, c], [8, 3, c], [9, 3, c], [10, 3, c], [11, 3, c], [12, 3, c], [2, 4, c], [3, 4, c], [12, 4, c], [13, 4, c],
    [2, 5, c], [13, 5, c], [2, 6, c], [13, 6, c], [2, 7, c], [13, 7, c], [2, 8, c], [13, 8, c]];
  const AVENTUREROS = {
    heroe: { c: 's', b: 'T', rubor: false, cuerpo: 'b', brazo: 'b', panza: 'l', extra: pelo('h').concat(espada) },          // guerrero
    maga: { c: 's', b: 'T', rubor: false, cuerpo: 'p', brazo: 'p', panza: 'P', extra: sombrero.concat(baston) },              // maga
    arquera: { c: 's', b: 'T', rubor: false, cuerpo: 'g', brazo: 'g', panza: 'G', extra: capucha('G').concat(arco) },          // arquera
    clerigo: { c: 's', b: 'T', rubor: false, cuerpo: 'w', brazo: 'w', panza: 'y', extra: capucha('w').concat([[14, 5, 'y'], [13, 6, 'y'], [14, 6, 'y'], [15, 6, 'y'], [14, 7, 'y'], [14, 8, 'm'], [14, 9, 'm'], [14, 10, 'm'], [14, 11, 'm']]) },
    picaro: { c: 's', b: 'T', rubor: false, cuerpo: 'N', brazo: 'N', panza: 'n', extra: capucha('d').concat([[13, 9, 'l'], [14, 8, 'l'], [15, 7, 'l'], [13, 10, 'M']]) }
  };
  Object.entries(AVENTUREROS).forEach(([nombre, def]) => {
    const fr = chibi(def);
    S[nombre] = fr.base;
    ['parpadea', 'feliz', 'piensa', 'baila1', 'baila2'].forEach(k => { S[nombre + '_' + k] = fr[k]; });
  });
  // enemigos y objetos de aventura
  S.slime = ['.....CCCC.....', '...CCccccCC...', '..CccwccccccC.', '.CccwwcccccccC', '.CcccccccccccC', 'CcccTccccTcccC', 'CcccTccccTcccC',
    'CccccccccccccC', 'CcccccTTcccccC', '.CccccccccccC.', '..CCCCCCCCCC..'];
  S.slime2 = S.slime.map(f => f.replace(/c/g, 'r').replace(/C/g, 'R'));
  S.murcielago = ['P............P', 'PP..........PP', 'PpP..P..P..PpP', 'PppPPPPPPPPppP', '.PppPrPPrPppP.', '..PppPPPPppP..', '...PP.PP.PP...'];
  S.fantasma = ['...wwwww...', '..wwwwwww..', '.wwwwwwwww.', '.wwTwwwTww.', '.wwTwwwTww.', '.wwwwwwwww.', '.wwwwTwwww.', '.wwwwwwwww.', '.wwwwwwwww.', '.ww.www.ww.', '.w...w...w.'];
  S.cofre = ['..MMMMMMMM..', '.MmmmmmmmmM.', 'MmmmmmmmmmmM', 'MMMMMyyMMMMM', 'MmmmmyymmmmM', 'MmmmmmmmmmmM', 'MmmmmmmmmmmM', 'MMMMMMMMMMMM'];
  S.pocion = ['...NN...', '...ll...', '..lrrl..', '.lrrwrl.', 'lrrrrrrl', 'lrrrrrrl', '.lrrrrl.', '..llll..'];
  S.espada = ['.......l', '......ll', '.....ll.', '....ll..', '.y.ll...', '..yl....', '.Mmy....', 'M..y....'];
  S.antorcha = ['..o..', '.oyo.', '.oyo.', '..o..', '.MMM.', '..M..', '..M..', '..M..'];
  S.castillo = ['N..N..N.....N..N..N', 'NNNNNNN.....NNNNNNN', 'NnnnnnN.N.N.NnnnnnN', 'NnkknnNNNNNNNnnkknN', 'NnkknnnnnnnnnnnkknN', 'NnnnnnnnkkknnnnnnnN', 'NnnnnnnkkkkknnnnnnN', 'NnnnnnnkkkkknnnnnnN'];

  /* ——— equipo del taller (piel «taller»): mecánica, científica, ingeniero y un robotito ——— */
  const coleta = c => pelo(c).concat([[13, 7, c], [14, 7, c], [14, 8, c]]);
  const gorra = [[4, 1, 'o'], [5, 1, 'o'], [6, 1, 'o'], [7, 1, 'o'], [8, 1, 'o'], [9, 1, 'o'], [10, 1, 'o'], [11, 1, 'o'], [3, 2, 'o'], [4, 2, 'o'], [5, 2, 'o'], [6, 2, 'w'], [7, 2, 'o'], [8, 2, 'o'], [9, 2, 'o'], [10, 2, 'o'], [11, 2, 'o'], [12, 2, 'o'],
    [1, 3, 'R'], [2, 3, 'R'], [3, 3, 'R'], [4, 3, 'R'], [5, 3, 'R'], [6, 3, 'R'], [7, 3, 'R']];
  const llaveInglesa = [[14, 3, 'n'], [15, 3, 'n'], [13, 4, 'n'], [15, 4, 'n'], [14, 5, 'n'], [14, 6, 'l'], [14, 7, 'l'], [14, 8, 'l'], [14, 9, 'l'], [14, 10, 'N'], [14, 11, 'N']];
  const gafas = [[4, 5, 'C'], [5, 5, 'C'], [6, 5, 'C'], [7, 5, 'C'], [8, 5, 'C'], [9, 5, 'C'], [10, 5, 'C'], [11, 5, 'C']];
  const matraz = [[14, 6, 'l'], [14, 7, 'l'], [13, 8, 'l'], [15, 8, 'l'], [12, 9, 'l'], [13, 9, 'g'], [14, 9, 'g'], [15, 9, 'l'], [12, 10, 'l'], [13, 10, 'g'], [14, 10, 'G'], [15, 10, 'l'], [13, 11, 'l'], [14, 11, 'l']];
  const casco = [[6, 0, 'y'], [7, 0, 'y'], [8, 0, 'y'], [9, 0, 'y'], [5, 1, 'y'], [6, 1, 'y'], [7, 1, 'Y'], [8, 1, 'Y'], [9, 1, 'y'], [10, 1, 'y'], [4, 2, 'y'], [5, 2, 'y'], [6, 2, 'y'], [7, 2, 'Y'], [8, 2, 'Y'], [9, 2, 'y'], [10, 2, 'y'], [11, 2, 'y'],
    [2, 3, 'Y'], [3, 3, 'Y'], [4, 3, 'Y'], [5, 3, 'Y'], [6, 3, 'Y'], [7, 3, 'Y'], [8, 3, 'Y'], [9, 3, 'Y'], [10, 3, 'Y'], [11, 3, 'Y'], [12, 3, 'Y'], [13, 3, 'Y'], [4, 4, 'M'], [11, 4, 'M']];
  const plano = [[13, 6, 'v'], [14, 6, 'V'], [13, 7, 'v'], [14, 7, 'V'], [13, 8, 'v'], [14, 8, 'V'], [13, 9, 'v'], [14, 9, 'V'], [13, 10, 'v'], [14, 10, 'V']];
  const TALLER = {
    mecanica: { c: 's', b: 'T', rubor: false, cuerpo: 'b', brazo: 'b', panza: 'B', extra: coleta('h').concat(gorra, llaveInglesa) },        // mecánica de overol con gorra
    cientifica: { c: 's', b: 'T', rubor: false, cuerpo: 'w', brazo: 'w', panza: 'v', extra: pelo('d').concat([[2, 7, 'd'], [13, 7, 'd'], [2, 8, 'd'], [13, 8, 'd']], gafas, matraz) },   // científica de bata y gafas
    ingeniero: { c: 'S', b: 'T', rubor: false, cuerpo: 'o', brazo: 'o', panza: 'y', extra: casco.concat(plano) },                         // ingeniero de casco y plano
    kelvin: { c: 'l', b: 'N', rubor: false, cuerpo: 'n', brazo: 'n', panza: 'c', orejas: [[7, 0, 'r'], [7, 1, 'n'], [8, 1, 'n']],
      extra: [[2, 6, 'N'], [2, 7, 'N'], [13, 6, 'N'], [13, 7, 'N'], [4, 4, 'c'], [5, 4, 'c'], [6, 4, 'c'], [7, 4, 'c'], [8, 4, 'c'], [9, 4, 'c'], [10, 4, 'c'], [11, 4, 'c']],
      boca: [[6, 9, 'N'], [7, 9, 'N'], [8, 9, 'N'], [9, 9, 'N']], bocaFeliz: [[6, 9, 'N'], [9, 9, 'N'], [7, 10, 'N'], [8, 10, 'N']] }   // robotito con antena
  };
  Object.entries(TALLER).forEach(([nombre, def]) => {
    const fr = chibi(def);
    S[nombre] = fr.base;
    ['parpadea', 'feliz', 'piensa', 'baila1', 'baila2'].forEach(k => { S[nombre + '_' + k] = fr[k]; });
  });
  S.termometro = ['..ll..', '.lffl.', '.lffl.', '.lrfl.', '.lrrl.', '.lrrl.', '.lrrl.', '.lrrl.', 'lrrrrl', 'lrrwrl', 'lrrrrl', '.llll.'];
  S.llama = ['...y....', '...yo...', '..yoo...', '..oyoo..', '.ooyyoo.', '.oyyyyo.', 'ooyLLyoo', 'oyyLLyyo', '.oyyyyo.', '..oooo..'];
  S.copo = ['....V....', '.V..V..V.', '..V.V.V..', '...VvV...', 'VVVvfvVVV', '...VvV...', '..V.V.V..', '.V..V..V.', '....V....'];
  S.matraz = ['..llll..', '...ll...', '...ll...', '..l..l..', '.l....l.', '.lggggl.', 'lgggGggl', 'lggwgggl', 'lggggggl', '.llllll.'];
  S.chip = ['.n.n.n.n.', 'ddddddddd', 'ndkkkkkdn', 'ddkkykkdd', 'ndkkkkkdn', 'ddddddddd', '.n.n.n.n.'];
  S.ventilador = ['...nn....', '...nnn...', '....nn..n', 'nn..N..nn', 'nnnNkNnnn', 'nn..N..nn', 'n..nn....', '...nnn...', '....nn...'];
  S.llave_inglesa = ['.nn.....', 'n..n....', 'n.nn....', '.nnll...', '....ll..', '.....ll.', '......ll', '.......l'];

  /* ——— equipo del casino (piel «casino»): crupier, estratega, un dado con vida y la gata de la suerte ——— */
  const engominado = [[4, 2, 'H'], [5, 1, 'H'], [5, 2, 'H'], [6, 1, 'H'], [6, 2, 'H'], [7, 1, 'H'], [7, 2, 'H'], [8, 1, 'H'], [8, 2, 'H'], [9, 1, 'H'], [9, 2, 'H'], [10, 1, 'H'], [10, 2, 'H'], [11, 2, 'H'], [4, 3, 'H'], [11, 3, 'H'], [9, 0, 'H'], [10, 0, 'H']];
  const corbatin = [[6, 11, 'k'], [7, 11, 'R'], [8, 11, 'R'], [9, 11, 'k'], [7, 12, 'k'], [8, 12, 'k']];
  const melena = c => pelo(c).concat([[2, 6, c], [2, 7, c], [2, 8, c], [2, 9, c], [13, 6, c], [13, 7, c], [13, 8, c], [13, 9, c], [3, 10, c], [12, 10, c]]);
  const naipe = [[13, 8, 'f'], [14, 8, 'f'], [15, 8, 'f'], [13, 9, 'f'], [14, 9, 'r'], [15, 9, 'f'], [13, 10, 'f'], [14, 10, 'f'], [15, 10, 'f']];
  const puntos = [[5, 12, 'T'], [10, 12, 'T'], [5, 14, 'T'], [10, 14, 'T']];
  const collar = [[5, 11, 'r'], [6, 11, 'r'], [7, 11, 'y'], [8, 11, 'y'], [9, 11, 'r'], [10, 11, 'r'], [7, 12, 'Y'], [8, 12, 'Y']];
  const CASINO = {
    crupier: { c: 's', b: 'T', rubor: false, cuerpo: 'R', brazo: 'w', panza: 'w', extra: engominado.concat(corbatin) },        // crupier de chaleco rojo y corbatín
    estratega: { c: 'S', b: 'T', rubor: false, cuerpo: 'P', brazo: 'p', panza: 'p', extra: melena('d').concat(naipe) },          // estratega con un naipe en la mano
    dadin: { c: 'f', b: 'T', cuerpo: 'f', panza: 'f', extra: puntos },                                                          // dado con vida (los puntos en la barriga)
    fortuna: { c: 'w', b: 'n', orejas: [[4, 1], [4, 2], [5, 2, 'x'], [11, 1], [11, 2], [10, 2, 'x']], cuerpo: 'w', panza: 'w',
      extra: collar.concat([[9, 3, 'o'], [10, 3, 'o'], [10, 4, 'o'], [1, 8, 'n'], [14, 8, 'n']]) }                              // gata de la suerte con collar y cascabel
  };
  Object.entries(CASINO).forEach(([nombre, def]) => {
    const fr = chibi(def);
    S[nombre] = fr.base;
    ['parpadea', 'feliz', 'piensa', 'baila1', 'baila2'].forEach(k => { S[nombre + '_' + k] = fr[k]; });
  });

  /* ——— grupo de la piel «abogada» (K-pop morado + derecho): Jia, la abogada de toga con su balanza, y seis idols
     propias de nombres coreanos, cada una con su color de pelo y su objeto (lightstick, micrófono, corazón…) ——— */
  const balanzaMano = [[14, 4, 'y'], [12, 5, 'y'], [13, 5, 'y'], [14, 5, 'y'], [15, 5, 'y'], [12, 6, 'Y'], [15, 6, 'Y'], [14, 6, 'y'], [14, 7, 'y'], [14, 8, 'y'], [14, 9, 'y'], [14, 10, 'y'], [13, 11, 'Y'], [14, 11, 'Y'], [15, 11, 'Y']];
  const lightstick = [[14, 3, 'u'], [13, 4, 'u'], [14, 4, 'f'], [15, 4, 'u'], [14, 5, 'u'], [14, 6, 'n'], [14, 7, 'n'], [14, 8, 'N'], [14, 9, 'N'], [14, 10, 'N'], [14, 11, 'N']];
  const micro = [[14, 5, 'l'], [13, 6, 'l'], [14, 6, 'n'], [15, 6, 'l'], [14, 7, 'l'], [14, 8, 'N'], [14, 9, 'N'], [14, 10, 'N'], [14, 11, 'N']];
  const corazonMano = [[13, 8, 'x'], [15, 8, 'x'], [12, 9, 'x'], [13, 9, 'x'], [14, 9, 'x'], [15, 9, 'x'], [13, 10, 'x'], [14, 10, 'x'], [14, 11, 'x']];
  const varitaEstrella = [[14, 3, 'y'], [13, 4, 'y'], [14, 4, 'L'], [15, 4, 'y'], [14, 5, 'y'], [14, 6, 'u'], [14, 7, 'u'], [14, 8, 'u'], [14, 9, 'u'], [14, 10, 'u'], [14, 11, 'u']];
  const audifonos = [[2, 5, 'N'], [2, 6, 'N'], [2, 7, 'N'], [13, 5, 'N'], [13, 6, 'N'], [13, 7, 'N'], [3, 2, 'n'], [12, 2, 'n']];
  const mono = c => [[11, 1, c], [12, 1, c], [12, 2, c], [13, 2, c]];
  const IDOLS = {
    jia: { c: 's', b: 'T', cuerpo: 'd', brazo: 'd', panza: 'w', extra: melena('H').concat(mono('x'), [[7, 11, 'w'], [8, 11, 'w'], [7, 13, 'y'], [8, 13, 'y']], balanzaMano) },   // abogada de toga con cuello blanco
    bora: { c: 's', b: 'T', cuerpo: 'w', brazo: 'w', panza: 'u', extra: pelo('p').concat(lightstick) },            // pelo morado y lightstick
    haneul: { c: 's', b: 'T', cuerpo: 'B', brazo: 'B', panza: 'v', extra: pelo('V').concat(micro) },               // pelo azul cielo y micrófono
    bom: { c: 's', b: 'T', cuerpo: 'q', brazo: 'q', panza: 'f', extra: melena('x').concat(corazonMano) },          // pelo rosa de primavera y corazón
    noeul: { c: 's', b: 'T', cuerpo: 'P', brazo: 'P', panza: 'y', extra: pelo('o').concat(varitaEstrella) },        // pelo atardecer y varita de estrella
    baram: { c: 's', b: 'T', cuerpo: 'e', brazo: 'e', panza: 'f', extra: pelo('E').concat(audifonos) },            // pelo menta con audífonos
    eunha: { c: 's', b: 'T', cuerpo: 'k', brazo: 'k', panza: 'p', extra: melena('l').concat([[2, 9, 'y'], [13, 9, 'y']], micro) }   // pelo plateado de galaxia
  };
  Object.entries(IDOLS).forEach(([nombre, def]) => {
    const fr = chibi(def);
    S[nombre] = fr.base;
    ['parpadea', 'feliz', 'piensa', 'baila1', 'baila2'].forEach(k => { S[nombre + '_' + k] = fr[k]; });
  });
  S.mazo = ['.MMMMM..', '.MmmmM..', '.MMMMM..', '...M....', '...M....', '...M....', 'NNNNNNN.', 'nnnnnnn.'];
  S.lightstick = ['..uuu..', '.uffu..', 'ufffuu.', '.uffu..', '..uuu..', '...n...', '...n...', '...N...', '...N...'];
  S.codigo_libro = ['PPPPPPPP', 'PuuuuuuP', 'PuyyyyuP', 'PuuuuuuP', 'PuyyyyuP', 'PuuuuuuP', 'PPPPPPPP', 'PwwwwwwP'];
  S.dado = ['TTTTTTTT', 'TffffffT', 'TfTffffT', 'TffffffT', 'TfffTffT', 'TffffffT', 'TffffTfT', 'TTTTTTTT'];
  S.dado2 = ['TTTTTTTT', 'TrrrrrrT', 'TrfrrfrT', 'TrrrrrrT', 'TrrrrrrT', 'TrfrrfrT', 'TrrrrrrT', 'TTTTTTTT'];
  S.naipe = ['nnnnnnn', 'nfffffn', 'nrfffffn'.slice(0, 7), 'nffrffn', 'nfrrrfn', 'nffrffn', 'nfffffn', 'nfffffn', 'nffffrn', 'nnnnnnn'];
  S.ficha = ['..yyyy..', '.yRRRRy.', 'yRfRRfRy', 'yRRwwRRy', 'yRRwwRRy', 'yRfRRfRy', '.yRRRRy.', '..yyyy..'];
  S.ficha2 = S.ficha.map(f => f.replace(/R/g, 'G'));
  S.urna = ['..llll..', '.l....l.', 'l.r.b..l', 'l..y.g.l', 'lb.r..yl', 'l.g.b.rl', '.l....l.', '..llll..', '..NNNN..'];
  S.ruleta = ['...yyyy...', '.yRkRkRky.', 'yRkRkRkRky', 'ykRkGGkRky', 'yRkGyyGkRy', 'ykRGyyGRky', 'yRkkGGRkRy', 'ykRkRkRkRy', '.yRkRkRky.', '...yyyy...'];
  S.trebol = ['..TT..', '.TkkT.', 'TTkkTT', 'kkkkkk', 'TkTTkT', '..kk..', '.kkkk.'];

  /* ——— equipo de la pizarra (piel «pizarra»): búho profesor, zorra, calculadora y gatito π ——— */
  const birrete = [[3, 0, 'k'], [4, 0, 'k'], [5, 0, 'k'], [6, 0, 'k'], [7, 0, 'k'], [8, 0, 'k'], [9, 0, 'k'], [10, 0, 'k'], [11, 0, 'k'], [12, 0, 'k'],
    [6, 1, 'k'], [7, 1, 'k'], [8, 1, 'k'], [9, 1, 'k'], [12, 1, 'y'], [12, 2, 'y']];
  const anteojos = [[4, 5, 'y'], [5, 5, 'y'], [6, 5, 'y'], [9, 5, 'y'], [10, 5, 'y'], [11, 5, 'y'], [7, 6, 'y'], [8, 6, 'y']];
  const pantalla = [[5, 3, 'G'], [6, 3, 'g'], [7, 3, 'G'], [8, 3, 'g'], [9, 3, 'G'], [10, 3, 'g']];
  const teclas = [[6, 12, 'y'], [8, 12, 'w'], [6, 13, 'w'], [8, 13, 'r'], [9, 12, 'w'], [9, 13, 'w']];
  const simboloPi = [[6, 12, 'y'], [7, 12, 'y'], [8, 12, 'y'], [9, 12, 'y'], [7, 13, 'y'], [9, 13, 'y']];
  const PIZARRA = {
    buho: { c: 'm', b: 'M', rubor: false, panza: 'a', orejas: [[4, 2, 'M'], [11, 2, 'M']], extra: birrete.concat(anteojos),
      boca: [[7, 8, 'o'], [8, 8, 'o']], bocaFeliz: [[7, 8, 'o'], [8, 8, 'o'], [7, 9, 'o'], [8, 9, 'o']] },                    // búho profesor con birrete y anteojos
    zara: { c: 'o', b: 'R', orejas: [[3, 1], [4, 1], [4, 2], [12, 1], [11, 1], [11, 2]], panza: 'w',
      extra: [[5, 9, 'w'], [6, 9, 'w'], [9, 9, 'w'], [10, 9, 'w'], [3, 13, 'o'], [2, 13, 'o'], [2, 14, 'w']] },                 // zorra con cachetes y cola
    calcu: { c: 'n', b: 'N', rubor: false, cuerpo: 'l', brazo: 'n', panza: 'l', orejas: [[7, 0, 'y'], [7, 1, 'n']], extra: pantalla.concat(teclas),
      boca: [[6, 9, 'N'], [7, 9, 'N'], [8, 9, 'N'], [9, 9, 'N']], bocaFeliz: [[6, 9, 'N'], [9, 9, 'N'], [7, 10, 'N'], [8, 10, 'N']] },   // calculadora con antena
    pi: { c: 'I', b: 'T', orejas: [[4, 1], [4, 2], [5, 2, 'q'], [11, 1], [11, 2], [10, 2, 'q']], panza: 'i',
      extra: simboloPi.concat([[1, 8, 'T'], [0, 7, 'T'], [14, 8, 'T'], [15, 7, 'T']]) }                                   // gatito gris con π en la panza
  };
  Object.entries(PIZARRA).forEach(([nombre, def]) => {
    const fr = chibi(def);
    S[nombre] = fr.base;
    ['parpadea', 'feliz', 'piensa', 'baila1', 'baila2'].forEach(k => { S[nombre + '_' + k] = fr[k]; });
  });
  /* ——— equipo de naturaleza (piel «naturaleza»): ardilla, tortuga y erizo ——— */
  const NATURALEZA = {
    nuez: { c: 'm', b: 'M', panza: 'a', orejas: [[4, 1], [4, 2], [11, 1], [11, 2], [4, 0, 'M'], [11, 0, 'M']],
      extra: [[13, 11, 'm'], [14, 11, 'm'], [14, 10, 'm'], [15, 10, 'm'], [15, 9, 'm'], [15, 8, 'm'], [15, 7, 'm'], [15, 6, 'm'], [15, 5, 'm'],
        [14, 4, 'm'], [15, 4, 'm'], [13, 3, 'm'], [14, 3, 'm'], [14, 9, 'a'], [14, 8, 'a'], [14, 7, 'a'], [14, 6, 'a'], [14, 5, 'a'], [13, 4, 'a']] },   // ardilla marrón con cola enroscada
    tula: { c: 'e', b: 'E', rubor: false, cuerpo: 'G', panza: 'g', orejas: [],
      extra: [[5, 11, 'g'], [7, 11, 'g'], [9, 11, 'g'], [6, 12, 'E'], [8, 12, 'E'], [6, 14, 'g'], [9, 14, 'g'], [12, 13, 'e'], [13, 13, 'e']] },   // tortuga: cabeza clara, caparazón con manchas y colita
    pinchi: { c: 'a', b: 'M', panza: 'a', orejas: [[4, 2, 'm'], [5, 1, 'm'], [6, 2, 'm'], [7, 0, 'm'], [8, 1, 'm'], [9, 0, 'm'], [10, 2, 'm'], [11, 1, 'm'], [12, 2, 'm'],
        [1, 5, 'm'], [2, 4, 'm'], [1, 7, 'm'], [14, 5, 'm'], [13, 4, 'm'], [14, 7, 'm'], [1, 9, 'm'], [14, 9, 'm']],
      extra: [[5, 3, 'm'], [6, 3, 'm'], [7, 3, 'm'], [8, 3, 'm'], [9, 3, 'm'], [10, 3, 'm'], [3, 4, 'm'], [12, 4, 'm'], [7, 8, 'T'], [8, 8, 'T']],
      boca: [[7, 9, 'x'], [8, 9, 'x']], bocaFeliz: [[7, 9, 'x'], [8, 9, 'x'], [7, 10, 'x']] }   // erizo con púas en zigzag y nariz
  };
  Object.entries(NATURALEZA).forEach(([nombre, def]) => {
    const fr = chibi(def);
    S[nombre] = fr.base;
    ['parpadea', 'feliz', 'piensa', 'baila1', 'baila2'].forEach(k => { S[nombre + '_' + k] = fr[k]; });
  });
  /* ——— equipo de datos (piel «datos»): científica de datos, panda analista, robot y arbolito representante ——— */
  const lentes = [[4, 5, 'N'], [5, 5, 'N'], [6, 5, 'N'], [9, 5, 'N'], [10, 5, 'N'], [11, 5, 'N'], [7, 6, 'N'], [8, 6, 'N']];
  const portatil = [[12, 10, 'n'], [13, 10, 'n'], [14, 10, 'n'], [15, 10, 'n'], [12, 11, 'n'], [13, 11, 'c'], [14, 11, 'c'], [15, 11, 'n'], [12, 12, 'N'], [13, 12, 'N'], [14, 12, 'N'], [15, 12, 'N']];
  const manchasPanda = [[4, 6, 'k'], [4, 7, 'k'], [6, 6, 'k'], [6, 7, 'k'], [5, 7, 'k'], [5, 6, 'f'], [9, 6, 'k'], [9, 7, 'k'], [11, 6, 'k'], [11, 7, 'k'], [10, 7, 'k'], [10, 6, 'f']];
  const barras = [[6, 13, 'c'], [7, 12, 'o'], [7, 13, 'o'], [8, 13, 'p'], [9, 12, 'y'], [9, 13, 'y']];
  const DATOS = {
    ana: { c: 's', b: 'T', rubor: false, cuerpo: 'C', brazo: 'C', panza: 'c', extra: coleta('H').concat(lentes, portatil) },        // científica de datos con lentes y portátil
    pandi: { c: 'f', b: 'T', cuerpo: 'k', brazo: 'k', panza: 'f', orejas: [[4, 1, 'k'], [4, 2, 'k'], [5, 2, 'k'], [11, 1, 'k'], [11, 2, 'k'], [10, 2, 'k']],
      extra: manchasPanda.concat(barras), boca: [[7, 9, 'k'], [8, 9, 'k']], bocaFeliz: [[7, 9, 'k'], [8, 9, 'k'], [7, 10, 'x'], [8, 10, 'x']] },   // panda con una gráfica de barras en la panza
    bit: { c: 'l', b: 'N', rubor: false, cuerpo: 'b', brazo: 'n', panza: 'B', orejas: [[7, 0, 'c'], [7, 1, 'n'], [8, 1, 'n']],
      extra: [[2, 6, 'N'], [2, 7, 'N'], [13, 6, 'N'], [13, 7, 'N'], [4, 4, 'c'], [5, 4, 'c'], [6, 4, 'c'], [7, 4, 'c'], [8, 4, 'c'], [9, 4, 'c'], [10, 4, 'c'], [11, 4, 'c'],
        [6, 12, 'y'], [8, 12, 'g'], [7, 13, 'r'], [9, 13, 'c']],
      boca: [[6, 9, 'N'], [7, 9, 'N'], [8, 9, 'N'], [9, 9, 'N']], bocaFeliz: [[6, 9, 'N'], [9, 9, 'N'], [7, 10, 'N'], [8, 10, 'N']] },   // robotito con antena y lucecitas
    raiz: { c: 'g', b: 'G', cuerpo: 'm', brazo: 'm', panza: 'M', orejas: [[6, 0, 'g'], [7, 0, 'G'], [9, 0, 'g'], [5, 1, 'g'], [6, 1, 'g'], [9, 1, 'g'], [10, 1, 'g'], [3, 2, 'g'], [12, 2, 'g']],
      extra: [[4, 3, 'r'], [11, 3, 'y'], [12, 5, 'o'], [3, 15, 'M'], [12, 15, 'M']] }                                                  // arbolito con frutos y raíces
  };
  Object.entries(DATOS).forEach(([nombre, def]) => {
    const fr = chibi(def);
    S[nombre] = fr.base;
    ['parpadea', 'feliz', 'piensa', 'baila1', 'baila2'].forEach(k => { S[nombre + '_' + k] = fr[k]; });
  });
  /* ——— cielo nocturno (piel «noche», Noche en Seúl): conejita astronauta, gatita luna, ballenita de estrellas y
     zorrito nocturno. Todos propios. ——— */
  const NOCHE = {
    byeol: { c: 'f', b: 'U', cuerpo: 'v', brazo: 'v', panza: 'f',
      orejas: [[5, 0], [5, 1], [5, 2], [6, 0], [6, 1, 'x'], [6, 2, 'x'], [9, 0], [9, 1, 'x'], [9, 2, 'x'], [10, 0], [10, 1], [10, 2]],
      extra: [[12, 1, 'L'], [11, 2, 'L'], [12, 2, 'K'], [13, 2, 'L'], [12, 3, 'L'], [7, 12, 'K'], [8, 12, 'L'], [7, 13, 'L'], [8, 13, 'K']] },   // conejita astronauta con una estrella
    dal: { c: 'L', b: 'K', panza: 'f', orejas: [[4, 1], [4, 2], [5, 2, 'q'], [11, 1], [11, 2], [10, 2, 'q']],
      extra: [[7, 3, 'Y'], [6, 4, 'Y'], [7, 4, 'f'], [1, 8, 'K'], [0, 7, 'K'], [14, 8, 'K'], [15, 7, 'K']] },                 // gatita luna con medialuna en la frente
    gorae: { c: 'v', b: 'V', panza: 'f', orejas: [[6, 0, 'c'], [9, 0, 'c'], [7, 1, 'c'], [8, 1, 'c']],
      extra: [[13, 14, 'V'], [14, 13, 'V'], [14, 15, 'V'], [4, 4, 'f']] },                                                          // ballenita con chorrito de agua
    bami: { c: 'u', b: 'P', cuerpo: 'u', panza: 'f', orejas: [[3, 1], [4, 1], [3, 2], [4, 2, 'f'], [11, 1], [12, 1], [12, 2], [11, 2, 'f']],
      extra: [[6, 9, 'f'], [9, 9, 'f'], [6, 10, 'f'], [9, 10, 'f'], [13, 13, 'u'], [14, 12, 'u'], [15, 11, 'f']] }                  // zorrito lila con hocico y cola de punta blanca
  };
  Object.entries(NOCHE).forEach(([nombre, def]) => {
    const fr = chibi(def);
    S[nombre] = fr.base;
    ['parpadea', 'feliz', 'piensa', 'baila1', 'baila2'].forEach(k => { S[nombre + '_' + k] = fr[k]; });
  });
  /* ——— café en Hongdae (piel «hongdae»): conejita fresa, cachorrito latte, pingüinito de soda y hámster de
     frijolito dulce. Todos propios (2026-11-29). ——— */
  const HONGDAE = {
    dalgi: { c: 'q', b: 'Q', panza: 'f',
      orejas: [[5, 0], [5, 1], [5, 2], [6, 0], [6, 1, 'x'], [6, 2, 'x'], [9, 0], [9, 1, 'x'], [9, 2, 'x'], [10, 0], [10, 1], [10, 2]],
      extra: [[12, 1, 'G'], [13, 1, 'g'], [11, 2, 'r'], [12, 2, 'r'], [13, 2, 'r'], [12, 3, 'r'], [11, 3, 'y'], [13, 3, 'r']] },          // conejita rosa con una fresa en la cabeza
    bori: { c: 'a', b: 'A', panza: 'f', orejas: [[3, 3, 'm'], [4, 3, 'm'], [2, 4, 'm'], [1, 5, 'm'], [1, 6, 'm'], [1, 7, 'm'], [12, 3, 'm'], [11, 3, 'm'], [13, 4, 'm'], [14, 5, 'm'], [14, 6, 'm'], [14, 7, 'm']],
      boca: [[7, 8, 'T'], [8, 8, 'T'], [7, 9, 'x']], bocaFeliz: [[7, 8, 'T'], [8, 8, 'T'], [7, 9, 'x'], [8, 9, 'x']],
      extra: [[13, 11, 'f'], [14, 11, 'f'], [13, 12, 'm'], [14, 12, 'm'], [15, 12, 'f'], [13, 13, 'm'], [14, 13, 'm']] },              // cachorrito crema de orejas café con su latte
    soda: { c: 'v', b: 'V', panza: 'f', cuerpo: 'v', orejas: [[7, 1, 'V'], [8, 0, 'V'], [8, 1, 'V']],
      boca: [[7, 9, 'o'], [8, 9, 'o']], bocaFeliz: [[7, 9, 'o'], [8, 9, 'o'], [7, 10, 'o']],
      extra: [[4, 11, 'r'], [5, 11, 'r'], [6, 11, 'r'], [7, 11, 'r'], [8, 11, 'r'], [9, 11, 'r'], [10, 11, 'r'], [11, 11, 'r'], [11, 12, 'r']] },   // pingüinito celeste con bufanda roja
    kongi: { c: 'z', b: 'Z', panza: 'a', orejas: [[4, 2], [4, 1], [3, 2, 'q'], [11, 2], [11, 1], [12, 2, 'q']],
      extra: [[2, 8, 'x'], [13, 8, 'x'], [7, 13, 'J'], [8, 13, 'j'], [7, 12, 'j']] }                                                    // hámster durazno con cachetes y su frijolito
  };
  Object.entries(HONGDAE).forEach(([nombre, def]) => {
    const fr = chibi(def);
    S[nombre] = fr.base;
    ['parpadea', 'feliz', 'piensa', 'baila1', 'baila2'].forEach(k => { S[nombre + '_' + k] = fr[k]; });
  });

  /* ——— jardín de noche (piel «bonsai»): bonsái en maceta, gatita negra, ranita con hoja y farolito de papel. Todos
     propios (2026-12-16). ——— */
  const JARDIN = {
    sol: { c: 'j', b: 'J', cuerpo: 'M', brazo: 'G', panza: 'm', rubor: true,
      orejas: [[4, 1, 'G'], [5, 0, 'G'], [6, 0, 'g'], [7, 0, 'G'], [8, 0, 'g'], [9, 0, 'G'], [10, 0, 'G'], [11, 1, 'G'], [5, 1, 'g'], [6, 1, 'G'], [7, 1, 'g'], [8, 1, 'G'], [9, 1, 'g'], [10, 1, 'G'],
        [2, 2, 'G'], [3, 2, 'g'], [4, 2, 'G'], [5, 2, 'G'], [6, 2, 'g'], [7, 2, 'G'], [8, 2, 'G'], [9, 2, 'g'], [10, 2, 'G'], [11, 2, 'G'], [12, 2, 'g'], [13, 2, 'G']],
      extra: [[2, 3, 'G'], [3, 3, 'G'], [4, 3, 'g'], [5, 3, 'G'], [10, 3, 'G'], [11, 3, 'g'], [12, 3, 'G'], [13, 3, 'G'], [2, 4, 'G'], [13, 4, 'G'], [4, 11, 'y'], [5, 11, 'y'], [6, 11, 'y'], [7, 11, 'y'], [8, 11, 'y'], [9, 11, 'y'], [10, 11, 'y'], [11, 11, 'y']] },   // bonsái: copa verde, carita de tronco y maceta
    nabi: { c: 'd', b: 'N', panza: 'N', orejas: [[3, 1], [3, 2], [4, 2, 'x'], [12, 1], [12, 2], [11, 2, 'x']],
      extra: [[4, 6, 'y'], [4, 7, 'y'], [6, 6, 'y'], [6, 7, 'y'], [5, 6, 'k'], [5, 7, 'k'], [9, 6, 'y'], [9, 7, 'y'], [11, 6, 'y'], [11, 7, 'y'], [10, 6, 'k'], [10, 7, 'k'], [7, 11, 'r'], [8, 11, 'r'], [6, 11, 'r'], [9, 11, 'r'], [8, 12, 'y']] },   // gatita negra de ojos ámbar con cascabel
    gaegu: { c: 'g', b: 'G', panza: 'a', orejas: [[3, 2], [4, 2], [5, 2], [4, 1, 'f'], [11, 2], [12, 2], [10, 2], [11, 1, 'f']],
      extra: [[13, 9, 'E'], [14, 8, 'E'], [15, 7, 'E'], [14, 9, 'E'], [15, 8, 'e'], [13, 10, 'G'], [13, 11, 'G']] },                                  // ranita con una hoja tropical
    deung: { c: 'z', b: 'Z', cuerpo: 'o', brazo: 'o', panza: 'y', orejas: [[7, 0, 'M'], [8, 0, 'M'], [6, 1, 'M'], [7, 1, 'M'], [8, 1, 'M'], [9, 1, 'M'], [5, 2, 'M'], [6, 2, 'M'], [7, 2, 'M'], [8, 2, 'M'], [9, 2, 'M'], [10, 2, 'M']],
      extra: [[3, 5, 'L'], [12, 5, 'L'], [7, 4, 'L'], [8, 4, 'L'], [7, 15, 'r'], [8, 15, 'r']] }                                                       // farolito de papel encendido
  };
  Object.entries(JARDIN).forEach(([nombre, def]) => {
    const fr = chibi(def);
    S[nombre] = fr.base;
    ['parpadea', 'feliz', 'piensa', 'baila1', 'baila2'].forEach(k => { S[nombre + '_' + k] = fr[k]; });
  });

  /* ——— el parche de la cuadra (piel «barrio», hip hop de los 90): mapache DJ, paloma con cadena, gata MC y una
     grabadora que camina. Todos propios (2026-12-16). ——— */
  const cadena = [[5, 11, 'y'], [6, 12, 'y'], [7, 13, 'y'], [8, 13, 'y'], [9, 12, 'y'], [10, 11, 'y']];
  const gorraAtras = c => [[5, 1, c], [6, 1, c], [7, 1, c], [8, 1, c], [9, 1, c], [10, 1, c], [4, 2, c], [5, 2, c], [6, 2, c], [7, 2, c], [8, 2, c], [9, 2, c], [10, 2, c], [11, 2, c],
    [3, 3, c], [4, 3, c], [5, 3, c], [6, 3, 'f'], [7, 3, 'f'], [8, 3, 'f'], [9, 3, c], [10, 3, c], [11, 3, c], [12, 3, c], [13, 4, c], [14, 4, c], [15, 4, c]];
  const BARRIO = {
    dusty: { c: 'n', b: 'd', panza: 'l', cuerpo: 'p', brazo: 'p', rubor: false, orejas: [[3, 2], [4, 2], [3, 3], [4, 3, 'l'], [11, 2], [12, 2], [12, 3], [11, 3, 'l']],
      boca: [[7, 8, 'k'], [8, 8, 'k']], bocaFeliz: [[7, 8, 'k'], [8, 8, 'k'], [7, 9, 'x'], [8, 9, 'x']],
      extra: [[4, 6, 'd'], [6, 6, 'd'], [4, 7, 'd'], [5, 7, 'd'], [6, 7, 'd'], [3, 7, 'd'], [5, 6, 'f'], [9, 6, 'd'], [11, 6, 'd'], [9, 7, 'd'], [10, 7, 'd'], [11, 7, 'd'], [12, 7, 'd'], [10, 6, 'f'],
        [6, 8, 'l'], [9, 8, 'l'], [6, 9, 'l'], [9, 9, 'l'], [2, 5, 'y'], [2, 6, 'y'], [2, 7, 'y'], [13, 5, 'y'], [13, 6, 'y'], [13, 7, 'y'], [5, 2, 'y'], [6, 2, 'y'], [7, 2, 'y'], [8, 2, 'y'], [9, 2, 'y'], [10, 2, 'y']] },   // mapache DJ de audífonos dorados
    coo: { c: 'I', b: 'N', panza: 'i', rubor: false, orejas: [[7, 2], [8, 2]], boca: [[7, 8, 'o'], [8, 8, 'o']], bocaFeliz: [[7, 8, 'o'], [8, 8, 'o'], [7, 9, 'r'], [8, 9, 'r']],
      extra: [[4, 10, 'U'], [5, 10, 'E'], [6, 10, 'U'], [7, 10, 'E'], [8, 10, 'U'], [9, 10, 'E'], [10, 10, 'U'], [11, 10, 'E']].concat(cadena) },          // paloma de cuello tornasolado con cadena
    nina: { c: 'j', b: 'J', panza: 'f', cuerpo: 'C', brazo: 'C', orejas: [[3, 2], [4, 1], [4, 2], [11, 1], [11, 2], [12, 2]],
      extra: gorraAtras('r').concat([[3, 1, 'j'], [4, 1, 'q'], [3, 0, 'j'], [3, 2, 'j'], [12, 1, 'j'], [11, 1, 'q'], [12, 0, 'j'], [12, 2, 'j'], [1, 8, 'J'], [14, 8, 'J']], micro) },                                                                            // gata MC de gorra hacia atrás
    boomer: { c: 'N', b: 'k', panza: 'y', cuerpo: 'r', brazo: 'r', rubor: false, orejas: [[12, 2, 'l'], [13, 1, 'l'], [14, 0, 'l'], [4, 2, 'n'], [5, 1, 'n'], [6, 1, 'n'], [7, 1, 'n'], [8, 1, 'n'], [9, 1, 'n'], [10, 1, 'n'], [11, 2, 'n']],
      boca: [[6, 9, 'y'], [7, 9, 'r'], [8, 9, 'c'], [9, 9, 'y']], bocaFeliz: [[5, 9, 'r'], [6, 9, 'y'], [7, 9, 'c'], [8, 9, 'r'], [9, 9, 'y'], [10, 9, 'c'], [7, 10, 'y'], [8, 10, 'y']],
      extra: [[4, 5, 'l'], [5, 5, 'l'], [6, 5, 'l'], [4, 6, 'l'], [6, 6, 'l'], [4, 7, 'l'], [6, 7, 'l'], [5, 8, 'l'], [9, 5, 'l'], [10, 5, 'l'], [11, 5, 'l'], [9, 6, 'l'], [11, 6, 'l'], [9, 7, 'l'], [11, 7, 'l'], [10, 8, 'l'], [5, 6, 'y'], [5, 7, 'y'], [10, 6, 'y'], [10, 7, 'y']] }   // grabadora con parlantes por ojos
  };
  Object.entries(BARRIO).forEach(([nombre, def]) => {
    const fr = chibi(def);
    S[nombre] = fr.base;
    ['parpadea', 'feliz', 'piensa', 'baila1', 'baila2'].forEach(k => { S[nombre + '_' + k] = fr[k]; });
  });

  /* ——— cuadrilla de obra (piel «obra», ingeniería civil de noche con baile): ingeniera civil de casco blanco,
     castor maestro de obra, ladrillo bailarín y grúa robot. Todos propios. ——— */
  const cascoBlanco = casco.map(([cx, cy, c]) => [cx, cy, c === 'y' ? 'f' : c === 'Y' ? 'l' : c]);
  const OBRA = {
    vale: { c: 's', b: 'T', rubor: false, cuerpo: 'o', brazo: 'w', panza: 'y', extra: coleta('h').concat(cascoBlanco, plano) },            // ingeniera civil con chaleco reflectivo y plano
    beto: { c: 'm', b: 'M', cuerpo: 'm', brazo: 'm', panza: 'a', orejas: [[3, 3, 'm'], [12, 3, 'm']],
      extra: casco.concat([[13, 13, 'M'], [14, 13, 'M'], [14, 14, 'M'], [15, 14, 'M'], [15, 13, 'M']]),
      boca: [[7, 9, 'f'], [8, 9, 'f']], bocaFeliz: [[7, 9, 'f'], [8, 9, 'f'], [6, 9, 'T'], [9, 9, 'T']] },                                  // castor maestro de obra con casco amarillo
    ladri: { c: 'r', b: 'R', cuerpo: 'r', brazo: 'r', panza: 'z', rubor: false,
      extra: [[4, 4, 'R'], [5, 4, 'R'], [6, 4, 'R'], [7, 4, 'R'], [8, 4, 'R'], [9, 4, 'R'], [10, 4, 'R'], [11, 4, 'R'], [8, 2, 'R'], [8, 3, 'R'], [5, 9, 'R'], [10, 9, 'R'],
        [2, 6, 'p'], [13, 6, 'p'], [3, 5, 'p'], [12, 5, 'p']] },                                                                             // ladrillo bailarín con audífonos
    grui: { c: 'y', b: 'Y', rubor: false, cuerpo: 'y', brazo: 'N', panza: 'k',
      orejas: [[7, 1, 'N'], [7, 0, 'N'], [8, 0, 'N'], [9, 0, 'N'], [10, 0, 'N'], [11, 0, 'N'], [12, 0, 'N'], [13, 0, 'N'], [13, 1, 'n'], [13, 2, 'n'], [4, 0, 'N'], [5, 0, 'N'], [6, 0, 'N']],
      extra: [[4, 4, 'c'], [5, 4, 'c'], [6, 4, 'c'], [7, 4, 'c'], [8, 4, 'c'], [9, 4, 'c'], [10, 4, 'c'], [11, 4, 'c'], [6, 12, 'y'], [8, 12, 'y'], [7, 13, 'y'], [9, 13, 'y']],
      boca: [[6, 9, 'Y'], [7, 9, 'Y'], [8, 9, 'Y'], [9, 9, 'Y']], bocaFeliz: [[6, 9, 'Y'], [9, 9, 'Y'], [7, 10, 'Y'], [8, 10, 'Y']] }       // grúa robot con pluma y gancho
  };
  Object.entries(OBRA).forEach(([nombre, def]) => {
    const fr = chibi(def);
    S[nombre] = fr.base;
    ['parpadea', 'feliz', 'piensa', 'baila1', 'baila2'].forEach(k => { S[nombre + '_' + k] = fr[k]; });
  });
  S.cono = ['...o...', '..owo..', '..ooo..', '.owwwo.', '.ooooo.', 'owwwwwo', 'NNNNNNN'];
  S.viga = ['llllllllll', 'nnnnnnnnnn', '....nn....', '....nn....', '....nn....', 'nnnnnnnnnn', 'NNNNNNNNNN'];
  S.casco = ['...yyyy...', '..yyYYyy..', '.yyyYYyyy.', '.yyyYYyyy.', 'YYYYYYYYYY'];
  S.bola = ['....N....', '....N....', '..lflfl..', '.lflflfl.', 'lflflflfl', '.lflflfl.', '..lflfl..'];

  /* ——— manada jurásica (piel «dino», selva de noche y volcanes): tiranosaurio, triceratops, plesiosaurio y
     pterosaurio, todos chibis propios. ——— */
  const DINO = {
    rexi: { c: 'g', b: 'G', panza: 'a', orejas: [[6, 2, 'G'], [8, 2, 'G'], [8, 1, 'G'], [10, 2, 'G']],
      extra: [[13, 13, 'g'], [14, 13, 'g'], [14, 14, 'g'], [15, 14, 'g']],
      boca: [[6, 9, 'f'], [7, 9, 'T'], [8, 9, 'T'], [9, 9, 'f']], bocaFeliz: [[6, 9, 'f'], [7, 9, 'T'], [8, 9, 'T'], [9, 9, 'f'], [7, 10, 'x'], [8, 10, 'x']] },   // tiranosaurio verde con dientitos y cola
    trici: { c: 'z', b: 'Z', panza: 'a', rubor: false,
      orejas: [[1, 4, 'o'], [1, 5, 'o'], [1, 6, 'o'], [2, 3, 'o'], [3, 2, 'o'], [14, 4, 'o'], [14, 5, 'o'], [14, 6, 'o'], [13, 3, 'o'], [12, 2, 'o'], [4, 1, 'f'], [4, 2, 'f'], [11, 1, 'f'], [11, 2, 'f']],
      extra: [[7, 7, 'f'], [8, 7, 'f'], [3, 8, 'x'], [12, 8, 'x']] },                                                                    // triceratops durazno con gola naranja y tres cuernos
    plesi: { c: 'c', b: 'C', panza: 'v', orejas: [[7, 2, 'c'], [8, 2, 'c'], [7, 1, 'c'], [8, 1, 'c']],
      extra: [[2, 12, 'C'], [1, 13, 'C'], [13, 12, 'C'], [14, 13, 'C'], [5, 4, 'v'], [9, 3, 'v']] },                                      // plesiosaurio turquesa con aletas
    ptera: { c: 'u', b: 'U', cuerpo: 'u', panza: 'f', orejas: [[11, 2, 'p'], [12, 1, 'p'], [13, 0, 'p'], [12, 2, 'p']],
      extra: [[1, 10, 'p'], [0, 11, 'p'], [1, 11, 'p'], [14, 10, 'p'], [15, 11, 'p'], [14, 11, 'p']],
      boca: [[7, 9, 'o'], [8, 9, 'o'], [9, 9, 'o'], [10, 9, 'o']], bocaFeliz: [[7, 9, 'o'], [8, 9, 'o'], [9, 9, 'o'], [10, 9, 'o'], [8, 10, 'o']] }   // pterosaurio lila con cresta y pico
  };
  Object.entries(DINO).forEach(([nombre, def]) => {
    const fr = chibi(def);
    S[nombre] = fr.base;
    ['parpadea', 'feliz', 'piensa', 'baila1', 'baila2'].forEach(k => { S[nombre + '_' + k] = fr[k]; });
  });
  S.huevo = ['..AAA..', '.AaaaA.', 'AaaqaaA', 'AaaaagA', 'AqaaaaA', 'AaagaaA', '.AaaaA.', '..AAA..'];
  S.helecho = ['...G...', '..GgG..', '.G.g.G.', 'G..g..G', '.G.g.G.', 'G..g..G', '...g...', '...g...'];
  S.hueso = ['ff......ff', 'fll....llf', '.ffffffff.', 'fll....llf', 'ff......ff'];
  S.volcancito = ['....rr....', '...rooy...', '...NNNN...', '..NnNNnN..', '.NNnNNNNN.', 'NNNNNnNNNN'];

  /* ——— cuadrilla del canal (piel «rio», hidráulica de canales): nutria ingeniera, gota de lluvia, patito de hule con
     casco y ranita del humedal, todos chibis propios. ——— */
  const RIO = {
    nutri: { c: 'm', b: 'M', panza: 'a', orejas: [[4, 2, 'M'], [11, 2, 'M']],
      extra: [[6, 8, 'a'], [7, 8, 'a'], [8, 8, 'a'], [9, 8, 'a'], [1, 8, 'M'], [0, 7, 'M'], [14, 8, 'M'], [15, 7, 'M'], [13, 13, 'M'], [14, 13, 'M'], [14, 14, 'M'], [15, 14, 'M']],
      boca: [[7, 9, 'T'], [8, 9, 'T']], bocaFeliz: [[7, 9, 'T'], [8, 9, 'T'], [7, 10, 'x'], [8, 10, 'x']] },   // nutria café con bigotes, hocico claro y cola gruesa
    gotita: { c: 'c', b: 'C', panza: 'v', orejas: [[7, 0, 'c'], [8, 0, 'c'], [7, 1, 'c'], [8, 1, 'c'], [6, 1, 'c'], [9, 1, 'c']],
      extra: [[5, 3, 'f'], [5, 4, 'f'], [6, 3, 'f']] },                                                                            // gota turquesa con punta y brillo
    cuac: { c: 'L', b: 'K', panza: 'f', rubor: true, orejas: [[5, 1, 'o'], [6, 1, 'o'], [7, 1, 'o'], [8, 1, 'o'], [9, 1, 'o'], [10, 1, 'o'], [4, 2, 'o'], [11, 2, 'o'], [3, 2, 'o'], [12, 2, 'o'], [7, 0, 'o'], [8, 0, 'o']],
      boca: [[7, 8, 'o'], [8, 8, 'o'], [9, 8, 'o'], [7, 9, 'o'], [8, 9, 'o']], bocaFeliz: [[7, 8, 'o'], [8, 8, 'o'], [9, 8, 'o'], [7, 9, 'o'], [8, 9, 'o'], [9, 9, 'o']] },   // patito amarillo con casco naranja de obra
    rani: { c: 'e', b: 'E', panza: 'f', orejas: [[4, 1, 'e'], [5, 1, 'e'], [4, 2, 'f'], [5, 2, 'T'], [10, 1, 'e'], [11, 1, 'e'], [10, 2, 'T'], [11, 2, 'f']],
      boca: [[6, 9, 'T'], [7, 9, 'T'], [8, 9, 'T'], [9, 9, 'T']], bocaFeliz: [[6, 9, 'T'], [7, 9, 'T'], [8, 9, 'T'], [9, 9, 'T'], [7, 10, 'x'], [8, 10, 'x']] }   // ranita menta con ojos saltones y sonrisa ancha
  };
  Object.entries(RIO).forEach(([nombre, def]) => {
    const fr = chibi(def);
    S[nombre] = fr.base;
    ['parpadea', 'feliz', 'piensa', 'baila1', 'baila2'].forEach(k => { S[nombre + '_' + k] = fr[k]; });
  });
  /* ——— cuadrilla de exploración (piel «suelo», geotecnia): topo perforador con casco, lombriz de tierra, armadillo
     geotecnista y grano de arena, todos chibis propios. ——— */
  const SUELO = {
    topi: { c: 'h', b: 'H', panza: 'S', rubor: false, orejas: [[4, 1, 'y'], [5, 1, 'y'], [6, 1, 'y'], [7, 1, 'y'], [8, 1, 'y'], [9, 1, 'y'], [10, 1, 'y'], [11, 1, 'y'], [3, 2, 'y'], [12, 2, 'y'], [7, 0, 'Y'], [8, 0, 'Y']],
      extra: [[7, 8, 'x'], [8, 8, 'x'], [2, 12, 'S'], [13, 12, 'S'], [1, 13, 'S'], [14, 13, 'S']],
      boca: [[7, 9, 'T'], [8, 9, 'T']], bocaFeliz: [[7, 9, 'T'], [8, 9, 'T'], [7, 10, 'w'], [8, 10, 'w']] },   // topo café con casco amarillo, nariz rosada y garras
    lombri: { c: 'x', b: 'Q', panza: 'q', orejas: [[7, 1, 'x'], [8, 1, 'x'], [8, 0, 'x']],
      extra: [[3, 11, 'Q'], [12, 11, 'Q'], [4, 13, 'Q'], [11, 13, 'Q'], [13, 14, 'x'], [14, 14, 'x'], [15, 13, 'x']] },                       // lombriz rosada con anillos y colita
    dillo: { c: 'n', b: 'N', panza: 'l', rubor: true, orejas: [[4, 2, 'N'], [11, 2, 'N']],
      extra: [[5, 3, 'N'], [6, 3, 'N'], [7, 3, 'N'], [8, 3, 'N'], [9, 3, 'N'], [10, 3, 'N'], [5, 5, 'N'], [6, 5, 'N'], [9, 5, 'N'], [10, 5, 'N'], [4, 11, 'N'], [5, 11, 'N'], [10, 11, 'N'], [11, 11, 'N'], [13, 14, 'N'], [14, 15, 'N']],
      boca: [[7, 9, 'T'], [8, 9, 'T']], bocaFeliz: [[7, 9, 'T'], [8, 9, 'T'], [7, 10, 'x'], [8, 10, 'x']] },                         // armadillo gris con bandas de caparazón
    arenita: { c: 'y', b: 'Y', panza: 'L', orejas: [[6, 1, 'y'], [9, 1, 'y'], [7, 1, 'L'], [8, 1, 'y']],
      extra: [[4, 4, 'Y'], [11, 5, 'Y'], [6, 3, 'L'], [12, 9, 'Y'], [3, 10, 'Y']] }                                                         // grano de arena dorado con puntitos de cuarzo
  };
  Object.entries(SUELO).forEach(([nombre, def]) => {
    const fr = chibi(def);
    S[nombre] = fr.base;
    ['parpadea', 'feliz', 'piensa', 'baila1', 'baila2'].forEach(k => { S[nombre + '_' + k] = fr[k]; });
  });
  S.piedra = ['..NNNN..', '.NnnnnN.', 'NnnlnnnN', 'NnnnnlnN', '.NNNNNN.'];

  S.patito = ['...LL....', '..LLTL...', '..LLLLoo.', 'L.LLLL...', 'LLLLLLLL.', 'LLLLLLLL.', '.LLLLLL..', 'ccccccccc'];
  S.nenufar = ['..GGGGG..', '.GgggggG.', 'GggqqgggG', 'GgqQqggg.', 'GggqqgggG', '.GgggggG.', '..GGGGG..'];

  /* ——— piel «dinero»: Moni, la cerdita alcancía con ranura y moneda, se suma a Nuez, Tula y Pinchi. ——— */
  const DINERO = {
    moni: { c: 'q', b: 'Q', panza: 'f', orejas: [[4, 2, 'Q'], [4, 3, 'x'], [11, 2, 'Q'], [11, 3, 'x']],
      extra: [[6, 3, 'T'], [7, 3, 'T'], [8, 3, 'T'], [9, 3, 'T'], [7, 2, 'y'], [8, 2, 'y'], [7, 1, 'Y'], [8, 1, 'Y'], [13, 12, 'x'], [14, 11, 'x'], [14, 13, 'x']],
      boca: [[7, 8, 'x'], [8, 8, 'x'], [7, 9, 'Q'], [8, 9, 'Q']], bocaFeliz: [[7, 8, 'x'], [8, 8, 'x'], [7, 9, 'Q'], [8, 9, 'Q'], [7, 10, 'T'], [8, 10, 'T']] }   // cerdita rosada con ranura y moneda en la cabeza, hocico y colita
  };
  Object.entries(DINERO).forEach(([nombre, def]) => {
    const fr = chibi(def);
    S[nombre] = fr.base;
    ['parpadea', 'feliz', 'piensa', 'baila1', 'baila2'].forEach(k => { S[nombre + '_' + k] = fr[k]; });
  });
  /* ——— despacho de la piel «procuraduria»: la Dra. Lex (procuradora de toga negra, cuello blanco y balanza dorada),
     Don Considerando (búho relator con gafas), Habeas (perrito notificador con el sobre de la notificación) y Folio
     (gatita archivista con su expediente cosido). Todos propios. ——— */
  const sobre = [[12, 9, 'f'], [13, 9, 'f'], [14, 9, 'f'], [15, 9, 'f'], [12, 10, 'f'], [13, 10, 'r'], [14, 10, 'r'], [15, 10, 'f'], [12, 11, 'f'], [13, 11, 'f'], [14, 11, 'f'], [15, 11, 'f']];
  const expediente = [[12, 8, 'a'], [13, 8, 'a'], [14, 8, 'a'], [15, 8, 'A'], [12, 9, 'a'], [13, 9, 'T'], [14, 9, 'T'], [15, 9, 'A'], [12, 10, 'a'], [13, 10, 'a'], [14, 10, 'a'], [15, 10, 'A'], [12, 11, 'a'], [13, 11, 'T'], [14, 11, 'T'], [15, 11, 'A']];
  const PGN = {
    lex: { c: 's', b: 'T', rubor: true, cuerpo: 'd', brazo: 'd', panza: 'w', extra: melena('H').concat([[11, 1, 'y'], [12, 1, 'y'], [7, 11, 'f'], [8, 11, 'f'], [7, 12, 'f'], [8, 12, 'f'], [6, 11, 'w'], [9, 11, 'w']], balanzaMano) },   // procuradora de toga negra con cuello blanco, pinza dorada y balanza
    considerando: { c: 'm', b: 'M', cuerpo: 'm', brazo: 'M', panza: 'a', rubor: false,
      orejas: [[4, 1, 'M'], [4, 2, 'm'], [11, 1, 'M'], [11, 2, 'm']],
      extra: [[4, 5, 'y'], [5, 5, 'Y'], [6, 5, 'y'], [9, 5, 'y'], [10, 5, 'Y'], [11, 5, 'y'], [7, 5, 'Y'], [8, 5, 'Y'], [7, 8, 'o'], [8, 8, 'o'], [5, 12, 'A'], [7, 13, 'A'], [9, 12, 'A'], [13, 9, 'f'], [13, 10, 'f'], [14, 9, 'l'], [14, 10, 'l'], [13, 11, 'f'], [14, 11, 'l']] },   // búho relator con gafas doradas y su libro
    habeas: { c: 'j', b: 'J', cuerpo: 'j', panza: 'a', orejas: [[3, 3, 'J'], [3, 4, 'J'], [3, 5, 'J'], [12, 3, 'J'], [12, 4, 'J'], [12, 5, 'J']],
      extra: [[7, 9, 'T'], [8, 9, 'T'], [5, 11, 'r'], [6, 11, 'r'], [7, 11, 'y'], [8, 11, 'r'], [9, 11, 'r'], [10, 11, 'r']].concat(sobre) },   // perrito notificador con collar y la notificación en la mano
    folio: { c: 'i', b: 'I', cuerpo: 'b', brazo: 'i', panza: 'v', orejas: [[4, 1, 'I'], [4, 2, 'x'], [11, 1, 'I'], [11, 2, 'x']],
      extra: [[1, 9, 'i'], [1, 10, 'i'], [0, 11, 'i'], [5, 10, 'y'], [10, 10, 'y']].concat(expediente) }   // gatita archivista de chaleco azul con su expediente cosido
  };
  Object.entries(PGN).forEach(([nombre, def]) => {
    const fr = chibi(def);
    S[nombre] = fr.base;
    ['parpadea', 'feliz', 'piensa', 'baila1', 'baila2'].forEach(k => { S[nombre + '_' + k] = fr[k]; });
  });
  S.balanza = ['....yyyy....', '.....yy.....', 'yyyyyyyyyyyy', '.y...yy...y.', 'yYy..yy..yYy', 'YYY..yy..YYY', '.....yy.....', '...yyyyyy...', '..YYYYYYYY..'];
  S.codigo = ['RRRRRRR.', 'RyyyyyRw', 'RRRRRRRw', 'RyRRRyRw', 'RRRRRRRw', 'RRyyyRRw', 'RRRRRRRw', 'RRRRRRR.'];
  S.sello = ['..MMMM..', '..MmmM..', '...MM...', '...MM...', '.RRRRRR.', 'RRRRRRRR', 'RrRRRRrR', '.RRRRRR.'];
  /* ——— equipo del banco térmico (piel «termico», laboratorio de ciencias térmicas de noche): técnica de bata con
     gafas y termómetro, llamita de mechero, nubecita de vapor y manómetro con termocupla. Todos propios. ——— */
  const TERMO = {
    tera: { c: 's', b: 'T', rubor: false, cuerpo: 'w', brazo: 'w', panza: 'l',
      extra: coleta('h').concat([[4, 4, 'c'], [5, 4, 'C'], [6, 4, 'c'], [7, 4, 'N'], [8, 4, 'N'], [9, 4, 'c'], [10, 4, 'C'], [11, 4, 'c'], [13, 8, 'f'], [13, 9, 'f'], [13, 10, 'r'], [13, 11, 'r']]) },   // técnica de laboratorio con gafas y termómetro
    fogo: { c: 'o', b: 'R', cuerpo: 'o', brazo: 'y', panza: 'y',
      orejas: [[5, 1, 'y'], [6, 0, 'y'], [6, 1, 'o'], [8, 0, 'r'], [8, 1, 'o'], [9, 0, 'y'], [10, 1, 'y'], [4, 2, 'r'], [11, 2, 'r'], [7, 1, 'y']] },   // llamita de mechero
    nubi: { c: 'i', b: 'I', cuerpo: 'i', panza: 'f',
      orejas: [[3, 2], [4, 1], [5, 1], [6, 1], [9, 1], [10, 1], [11, 1], [12, 2], [2, 3], [13, 3]],
      extra: [[1, 10, 'c'], [1, 11, 'C'], [14, 12, 'c'], [14, 13, 'C']] },                                      // nubecita de vapor con goticas
    mano: { c: 'l', b: 'N', rubor: false, cuerpo: 'n', brazo: 'N', panza: 'y',
      orejas: [[7, 0, 'N'], [8, 0, 'N'], [7, 1, 'n'], [8, 1, 'n']],
      extra: [[8, 4, 'r'], [9, 3, 'r'], [4, 5, 'k'], [11, 5, 'k'], [7, 3, 'k'], [13, 11, 'y'], [14, 12, 'y'], [15, 13, 'r']],
      boca: [[6, 9, 'N'], [7, 9, 'N'], [8, 9, 'N'], [9, 9, 'N']], bocaFeliz: [[6, 9, 'N'], [9, 9, 'N'], [7, 10, 'N'], [8, 10, 'N']] }   // manómetro con aguja y termocupla
  };
  Object.entries(TERMO).forEach(([nombre, def]) => {
    const fr = chibi(def);
    S[nombre] = fr.base;
    ['parpadea', 'feliz', 'piensa', 'baila1', 'baila2'].forEach(k => { S[nombre + '_' + k] = fr[k]; });
  });
  S.saco = ['...MM...', '..M..M..', '...mm...', '.mmmmmm.', 'mmmyymmm', 'mmyymmmm', 'mmmyymmm', 'mmyymmmm', '.mmmmmm.'];
  S.monedas = ['..yy..yy..', '.yYYy.yYy.', '.yyyy.yyy.', 'yyYYyyyYYy', 'yYyyYyYyyy', 'yyyyyyyyyy'];

  /* ——— equipo de mecatrónica (piel «mecatronica», oscura con neón de PCB): ingeniera con gafas de protección y
     llave, robot de servicio con pantalla, brazo robótico industrial con pinza y dron de circuito. Todos propios. ——— */
  const MECA = {
    tina: { c: 's', b: 'T', rubor: false, cuerpo: 'c', brazo: 'c', panza: 'C',
      extra: coleta('M').concat([[4, 4, 'c'], [5, 4, 'C'], [6, 4, 'c'], [7, 4, 'N'], [8, 4, 'N'], [9, 4, 'c'], [10, 4, 'C'], [11, 4, 'c'], [13, 10, 'n'], [14, 9, 'n'], [14, 11, 'n'], [13, 11, 'n']]) },   // ingeniera mecatrónica con gafas y llave
    bolt: { c: 'l', b: 'N', rubor: false, cuerpo: 'n', brazo: 'N', panza: 'c',
      orejas: [[8, 0, 'r'], [8, 1, 'N'], [7, 1, 'N']], extra: [[2, 6, 'y'], [13, 6, 'y'], [2, 8, 'y'], [13, 8, 'y']],
      boca: [[6, 9, 'c'], [7, 9, 'c'], [8, 9, 'c'], [9, 9, 'c']], bocaFeliz: [[6, 9, 'c'], [9, 9, 'c'], [7, 10, 'c'], [8, 10, 'c']] },   // robot de servicio con LEDs
    garra: { c: 'o', b: 'd', rubor: false, cuerpo: 'N', brazo: 'o', panza: 'y',
      orejas: [[5, 0, 'n'], [5, 1, 'n'], [6, 1, 'N'], [7, 1, 'N'], [8, 1, 'N'], [9, 1, 'N'], [10, 0, 'n'], [10, 1, 'n']],
      extra: [[3, 9, 'k'], [4, 9, 'y'], [11, 9, 'y'], [12, 9, 'k']] },                                                                     // brazo robótico industrial con pinza
    zumbi: { c: 'g', b: 'G', cuerpo: 'G', brazo: 'G', panza: 'd',
      orejas: [[1, 1, 'l'], [2, 1, 'l'], [3, 1, 'l'], [4, 1, 'l'], [2, 2, 'N'], [3, 2, 'N'], [11, 1, 'l'], [12, 1, 'l'], [13, 1, 'l'], [14, 1, 'l'], [12, 2, 'N'], [13, 2, 'N']],
      extra: [[4, 4, 'y'], [5, 4, 'y'], [5, 3, 'y'], [10, 4, 'y'], [11, 4, 'y'], [10, 3, 'y'], [7, 13, 'c'], [8, 13, 'c']] }            // dron de circuito con hélices
  };
  Object.entries(MECA).forEach(([nombre, def]) => {
    const fr = chibi(def);
    S[nombre] = fr.base;
    ['parpadea', 'feliz', 'piensa', 'baila1', 'baila2'].forEach(k => { S[nombre + '_' + k] = fr[k]; });
  });
  /* ——— escuadrón anime (piel «anime», shōnen de noche): protagonista de coletas con uniforme marinero, rival de pelo
     puntiagudo con cinta roja y espada de madera, estratega de gafas con su libro de hechizos de código y Tama, gato
     espíritu con cola de llama azul. Todos propios, sin parecido buscado con ninguna serie. ——— */
  const puntas = c => pelo(c).concat([[2, 2, c], [3, 1, c], [4, 0, c], [6, 1, c], [7, 0, c], [9, 1, c], [10, 0, c], [12, 1, c], [13, 2, c], [1, 4, c], [14, 4, c], [1, 5, c], [14, 5, c]]);
  const coletas = c => [[1, 5, c], [1, 6, c], [0, 7, c], [1, 7, c], [0, 8, c], [1, 8, c], [0, 9, c], [14, 5, c], [14, 6, c], [15, 7, c], [14, 7, c], [15, 8, c], [14, 8, c], [15, 9, c], [2, 4, 'r'], [13, 4, 'r']];
  const ANIME = {
    akari: { c: 's', b: 'T', cuerpo: 'w', brazo: 'w', panza: 'b',
      extra: pelo('Q').concat(coletas('Q'), [[6, 11, 'r'], [7, 11, 'r'], [8, 11, 'r'], [9, 11, 'r']]) },                       // protagonista de coletas rosadas, uniforme marinero
    ren: { c: 's', b: 'T', rubor: false, cuerpo: 'd', brazo: 'd', panza: 'o',
      extra: puntas('B').concat([[3, 3, 'r'], [4, 3, 'r'], [5, 3, 'r'], [6, 3, 'r'], [7, 3, 'r'], [8, 3, 'r'], [9, 3, 'r'], [10, 3, 'r'], [11, 3, 'r'], [12, 3, 'r'], [13, 3, 'r'], [14, 2, 'r'], [15, 2, 'R'], [15, 3, 'R'],
        [14, 4, 'm'], [14, 5, 'm'], [14, 6, 'm'], [14, 7, 'm'], [14, 8, 'm'], [14, 9, 'm'], [13, 10, 'M'], [14, 10, 'M'], [15, 10, 'M'], [14, 11, 'M']]) },   // rival de pelo puntiagudo con cinta roja y espada de madera
    yuzu: { c: 's', b: 'T', cuerpo: 'P', brazo: 'P', panza: 'p',
      extra: pelo('e').concat([[13, 7, 'e'], [13, 8, 'e'], [2, 7, 'e'], [2, 8, 'e'], [4, 6, 'N'], [6, 6, 'N'], [7, 6, 'N'], [8, 6, 'N'], [9, 6, 'N'], [11, 6, 'N'], [4, 7, 'N'], [6, 7, 'N'], [9, 7, 'N'], [11, 7, 'N'],
        [13, 10, 'y'], [14, 10, 'y'], [13, 11, 'Y'], [14, 11, 'Y'], [15, 10, 'w'], [15, 11, 'w']]) },                            // estratega de pelo menta, gafas y libro
    tama: { c: 'w', b: 'I', panza: 'f', orejas: [[4, 1], [4, 2], [5, 2, 'x'], [11, 1], [11, 2], [10, 2, 'x']],
      extra: [[7, 11, 'y'], [8, 11, 'y'], [7, 12, 'Y'], [8, 12, 'Y'], [13, 12, 'C'], [14, 11, 'c'], [14, 10, 'c'], [15, 9, 'c'], [15, 8, 'v'], [1, 8, 'I'], [0, 7, 'I'], [14, 8, 'I']] }   // gato espíritu con campanita y cola de llama azul
  };
  Object.entries(ANIME).forEach(([nombre, def]) => {
    const fr = chibi(def);
    S[nombre] = fr.base;
    ['parpadea', 'feliz', 'piensa', 'baila1', 'baila2'].forEach(k => { S[nombre + '_' + k] = fr[k]; });
  });
  S.sakurin = ['..x..x..', '.xqxxqx.', 'xqqqqqqx', '.xqyyqx.', 'xqqyyqqx', '.xqqqqx.', '..x..x..'];   // flor de cerezo
  S.onigiri = ['...ww...', '..wwww..', '.wwwwww.', 'wwwwwwww', 'wwdddwww', 'wdddddww', '.dddddd.'];
  S.farol = ['..dd..', '.rrrr.', 'rrwwrr', 'rrwwrr', 'rrrrrr', '.rrrr.', '..yy..'];
  // rivales de la piel «anime»: los errores típicos del parcial hechos yōkai
  S.oni = ['..w......w..', '..w.rrrr.w..', '.rrrrrrrrrr.', 'rrkkrrrrkkrr', 'rryrrrrrryrr', 'rrrrrrrrrrrr', 'rrwkwkwkwkrr', '.rrrrrrrrrr.', '..RR....RR..'];
  S.oni2 = S.oni.map(f => f.replace(/r/g, 'b').replace(/R/g, 'B'));
  S.yurei = ['...uuuuu...', '..uuuuuuu..', '.uuuuuuuuu.', '.uuTuuuTuu.', '.uuTuuuTuu.', '.uuuuuuuuu.', '.uuuuTuuuu.', '.uuuuuuuuu.', '.uuuuuuuuu.', '.uu.uuu.uu.', '.u...u...u.'];
  S.ojoBucle = ['...pppppp...', '..pwwwwwwp..', '.pwwccccwwp.', '.pwcckkccwp.', '.pwckwwkcwp.', '.pwcckkccwp.', '.pwwccccwwp.', '..pwwwwwwp..', '...pppppp...', '..p.p..p.p..'];
  S.serpiente = ['......gggg..', '.....gGkgGg.', '.....ggggggr', '..ggg..gg...', '.gGGgggGg...', 'gg...gGGg...', 'g.....ggg...', 'gg...ggGg...', '.ggggggg....'];

  S.servo = ['.NNNNNN.', 'NnnnnnnN', 'NnccnnnN', 'NnccnnnN', 'NnnnnnnN', '.NNNNNN.', '..o..r..', '..o..r..'];
  S.antena = ['..r..', '.rfr.', '..N..', '..N..', '..N..', '.NNN.', 'NnnnN'];
  S.mechero = ['...yy...', '..yoy...', '..ooo...', '...r....', '...NN...', '...nN...', '...nN...', '.NNnNNN.', 'NNNNNNNN'];
  S.termometro = ['.ll.', 'lffl', 'lffl', 'lffl', 'lrrl', 'lrrl', 'lrrl', 'rrrr', 'rrrr', '.rr.'];
  S.luna = ['..LLL...', '.LLff...', 'LLf.....', 'LLf.....', 'LLf.....', '.LLf....', '..LLLL..'];
  S.farolito = ['..NN..', '.rrrr.', 'rryyrr', 'rryyrr', 'rrrrrr', '.rrrr.', '..yy..'];
  S.estrellita = ['..L..', '.LfL.', 'LfffL', '.LfL.', '..L..'];
  S.portatil = ['.nnnnnnnn.', '.nccccccn.', '.ncdccdcn.', '.nccddccn.', '.nccccccn.', '.nnnnnnnn.', 'NNNNNNNNNN', '.NNNNNNNN.'];
  S.grafica = ['l.........', 'l......y..', 'l....o.y..', 'l..c.o.y..', 'l..c.o.yp.', 'l..c.o.yp.', 'llllllllll'];
  S.servidor = ['NNNNNNNN', 'NdddddgN', 'NNNNNNNN', 'NdddddyN', 'NNNNNNNN', 'NdddddcN', 'NNNNNNNN'];

  /* ——— piel «apostoles» (guías bíblicas por temas, oscura): Jesús, los Doce y Pablo para el Nuevo Testamento; Adán,
     Eva, Noé, Abraham, Sara, Moisés, Rut, David, Salomón, Elías, Isaías y Ester para el Antiguo. Cada uno lleva el
     atributo con que lo reconoce la iconografía cristiana (las llaves de Pedro, la escuadra de Tomás…), que es
     tradición y no siempre texto bíblico. En la lista de los Doce, Matías ocupa el lugar de Judas Iscariote (Hch 1,26). ——— */
  const barba = c => [[2, 8, c], [13, 8, c], [3, 9, c], [4, 9, c], [5, 9, c], [6, 9, c], [9, 9, c], [10, 9, c], [11, 9, c], [12, 9, c],
    [4, 10, c], [5, 10, c], [6, 10, c], [7, 10, c], [8, 10, c], [9, 10, c], [10, 10, c], [11, 10, c]];
  const barbaLarga = c => barba(c).concat([[6, 11, c], [7, 11, c], [8, 11, c], [9, 11, c], [7, 12, c], [8, 12, c]]);
  const barbaCorta = c => [[3, 9, c], [4, 9, c], [11, 9, c], [12, 9, c], [4, 10, c], [5, 10, c], [6, 10, c], [9, 10, c], [10, 10, c], [11, 10, c]];
  const calvo = c => [[3, 4, c], [12, 4, c], [2, 5, c], [2, 6, c], [2, 7, c], [13, 5, c], [13, 6, c], [13, 7, c]];   // Pablo: solo los lados
  const halo = [[5, 0, 'L'], [6, 0, 'L'], [7, 0, 'L'], [8, 0, 'L'], [9, 0, 'L'], [10, 0, 'L'], [4, 1, 'L'], [11, 1, 'L']];
  const corona = [[5, 2, 'y'], [6, 2, 'y'], [7, 2, 'y'], [8, 2, 'y'], [9, 2, 'y'], [10, 2, 'y'], [5, 1, 'y'], [7, 1, 'r'], [8, 1, 'y'], [10, 1, 'y'], [5, 0, 'y'], [10, 0, 'y']];
  const bordon = c => [3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13].map(y => [14, y, c]);
  const llaves = [[14, 3, 'y'], [13, 4, 'y'], [15, 4, 'y'], [14, 5, 'y'], [14, 6, 'y'], [14, 7, 'y'], [14, 8, 'y'], [15, 8, 'y'], [14, 9, 'y'], [14, 10, 'y'], [15, 10, 'Y'], [14, 11, 'Y']];
  const pez = [[12, 10, 'c'], [13, 10, 'c'], [14, 10, 'c'], [12, 11, 'C'], [13, 11, 'c'], [14, 11, 'C'], [11, 10, 'k'], [15, 9, 'c'], [15, 12, 'c'], [15, 10, 'C'], [15, 11, 'C']];
  const libro = c => [[12, 9, c], [13, 9, c], [14, 9, c], [15, 9, c], [12, 10, c], [13, 10, 'f'], [14, 10, 'f'], [15, 10, c], [12, 11, c], [13, 11, 'f'], [14, 11, 'f'], [15, 11, c], [12, 12, c], [13, 12, c], [14, 12, c], [15, 12, c]];
  const rollo = [[12, 5, 'A'], [13, 5, 'A'], [14, 5, 'A'], [15, 5, 'A'], [13, 6, 'a'], [14, 6, 'a'], [13, 7, 'a'], [14, 7, 'n'], [13, 8, 'a'], [14, 8, 'a'], [13, 9, 'n'], [14, 9, 'a'], [13, 10, 'a'], [14, 10, 'a'], [12, 11, 'A'], [13, 11, 'A'], [14, 11, 'A'], [15, 11, 'A']];
  const cruzAlta = bordon('Y').concat([[13, 5, 'Y'], [15, 5, 'Y']]);
  const escuadra = [[13, 6, 'n'], [13, 7, 'n'], [13, 8, 'n'], [13, 9, 'n'], [13, 10, 'n'], [13, 11, 'n'], [14, 11, 'n'], [15, 11, 'n']];
  const bolsa = [[13, 9, 'M'], [12, 10, 'm'], [13, 10, 'M'], [14, 10, 'm'], [12, 11, 'm'], [13, 11, 'y'], [14, 11, 'm'], [12, 12, 'm'], [13, 12, 'm'], [14, 12, 'm']];
  const sierra = [4, 5, 6, 7, 8, 9, 10, 11].map(y => [14, y, 'l']).concat([[15, 4, 'n'], [15, 6, 'n'], [15, 8, 'n'], [15, 10, 'n'], [14, 12, 'M'], [14, 13, 'M']]);
  const dado = [[13, 9, 'f'], [14, 9, 'f'], [15, 9, 'f'], [13, 10, 'f'], [14, 10, 'T'], [15, 10, 'f'], [13, 11, 'f'], [14, 11, 'f'], [15, 11, 'f']];
  const concha = [[7, 12, 'a'], [8, 12, 'a'], [6, 12, 'A'], [9, 12, 'A'], [7, 13, 'A'], [8, 13, 'A']];
  const cayado = [[12, 3, 'M'], [12, 2, 'M'], [13, 1, 'M'], [14, 1, 'M'], [15, 2, 'M']].concat([2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13].map(y => [15, y, 'M']));
  const tablas = [6, 7, 8, 9, 10, 11].flatMap(y => [[12, y, 'l'], [13, y, y % 2 ? 'n' : 'l'], [14, y, 'l'], [15, y, y % 2 ? 'n' : 'l']]).concat([[12, 5, 'l'], [15, 5, 'l']]);
  const vara = [2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13].map(y => [1, y, 'M']);
  const arpa = [[13, 5, 'y'], [14, 4, 'y'], [15, 5, 'y'], [15, 6, 'y'], [15, 7, 'y'], [15, 8, 'y'], [15, 9, 'y'], [15, 10, 'y'], [13, 6, 'y'], [13, 7, 'Y'], [13, 8, 'Y'], [13, 9, 'y'], [13, 10, 'y'],
    [13, 11, 'Y'], [14, 11, 'Y'], [15, 11, 'Y'], [14, 6, 'f'], [14, 7, 'f'], [14, 8, 'f'], [14, 9, 'f'], [14, 10, 'f']];
  const paloma = [[12, 9, 'f'], [13, 9, 'f'], [14, 9, 'f'], [13, 8, 'f'], [14, 8, 'l'], [15, 9, 'o'], [14, 10, 'l'], [15, 8, 'g'], [15, 7, 'G']];   // con la ramita de olivo (Gn 8,11)
  const fuego = [[14, 6, 'y'], [13, 7, 'o'], [14, 7, 'y'], [15, 7, 'o'], [13, 8, 'o'], [14, 8, 'L'], [15, 8, 'o'], [13, 9, 'r'], [14, 9, 'o'], [15, 9, 'r']];
  const espigas = bordon('Y').slice(0, 9).concat([[13, 3, 'y'], [15, 3, 'y'], [13, 4, 'y'], [15, 4, 'y'], [14, 2, 'y'], [13, 6, 'y'], [15, 6, 'y']]);
  const flor = [[11, 2, 'x'], [12, 2, 'x'], [11, 1, 'x'], [12, 1, 'x'], [12, 3, 'L']];
  const BIBLIA = {
    // Nuevo Testamento
    jesus: { c: 's', b: 'T', rubor: false, cuerpo: 'w', brazo: 'r', panza: 'w', extra: halo.concat(melena('h'), barbaCorta('h')) },
    pedro: { c: 's', b: 'T', rubor: false, cuerpo: 'b', brazo: 'y', panza: 'B', extra: calvo('n').concat([[5, 2, 'n'], [6, 2, 'n'], [9, 2, 'n'], [10, 2, 'n']], barba('n'), llaves) },
    andres: { c: 's', b: 'T', rubor: false, cuerpo: 'g', brazo: 'G', panza: 'G', extra: melena('l').concat(barbaLarga('l'), pez) },
    santiago: { c: 's', b: 'T', rubor: false, cuerpo: 'r', brazo: 'R', panza: 'R', extra: pelo('h').concat(barba('h'), bordon('M'), [[14, 2, 'o'], [13, 2, 'o']], concha) },
    juan: { c: 's', b: 'T', cuerpo: 'g', brazo: 'r', panza: 'G', extra: pelo('m').concat(libro('R')) },
    felipe: { c: 's', b: 'T', rubor: false, cuerpo: 'o', brazo: 'Y', panza: 'Y', extra: pelo('h').concat(barbaCorta('h'), cruzAlta) },
    bartolome: { c: 'S', b: 'T', rubor: false, cuerpo: 'B', brazo: 'b', panza: 'b', extra: pelo('k').concat(barbaLarga('k'), libro('B')) },
    tomas: { c: 's', b: 'T', rubor: false, cuerpo: 'G', brazo: 'g', panza: 'g', extra: pelo('H').concat(barbaCorta('H'), escuadra) },
    mateo: { c: 's', b: 'T', rubor: false, cuerpo: 'p', brazo: 'P', panza: 'P', extra: pelo('M').concat(barba('M'), bolsa) },
    santiagoa: { c: 's', b: 'T', rubor: false, cuerpo: 'v', brazo: 'V', panza: 'V', extra: pelo('h').concat(barbaLarga('h'), bordon('m')) },
    tadeo: { c: 'S', b: 'T', rubor: false, cuerpo: 'c', brazo: 'C', panza: 'C', extra: pelo('H').concat(barbaCorta('H'), libro('P')) },
    simon: { c: 's', b: 'T', rubor: false, cuerpo: 'R', brazo: 'r', panza: 'r', extra: pelo('n').concat(barbaLarga('n'), sierra) },
    matias: { c: 's', b: 'T', rubor: false, cuerpo: 'z', brazo: 'Z', panza: 'Z', extra: pelo('m').concat(barbaCorta('m'), dado) },
    pablo: { c: 's', b: 'T', rubor: false, cuerpo: 'g', brazo: 'R', panza: 'G', extra: calvo('k').concat(barbaLarga('k'), espada) },
    // Antiguo Testamento
    adan: { c: 'S', b: 'T', rubor: false, cuerpo: 'g', brazo: 'S', panza: 'G', extra: pelo('h').concat(barbaCorta('h')) },
    eva: { c: 'S', b: 'T', cuerpo: 'g', brazo: 'S', panza: 'G', extra: melena('H').concat(flor) },
    noe: { c: 's', b: 'T', rubor: false, cuerpo: 'm', brazo: 'M', panza: 'M', extra: pelo('l').concat(barbaLarga('l'), paloma) },
    abraham: { c: 's', b: 'T', rubor: false, cuerpo: 'b', brazo: 'B', panza: 'B', extra: capucha('A').concat(barbaLarga('l'), cayado) },
    sara: { c: 's', b: 'T', cuerpo: 'q', brazo: 'Q', panza: 'Q', extra: capucha('v') },
    moises: { c: 's', b: 'T', rubor: false, cuerpo: 'R', brazo: 'r', panza: 'r', extra: pelo('l').concat(barbaLarga('l'), vara, tablas) },
    rut: { c: 's', b: 'T', cuerpo: 'G', brazo: 'g', panza: 'g', extra: capucha('e').concat(espigas) },
    david: { c: 's', b: 'T', rubor: false, cuerpo: 'b', brazo: 'B', panza: 'B', extra: pelo('o').concat(corona, arpa) },
    salomon: { c: 'S', b: 'T', rubor: false, cuerpo: 'p', brazo: 'P', panza: 'y', extra: pelo('k').concat(corona, barbaCorta('k'), rollo) },
    elias: { c: 's', b: 'T', rubor: false, cuerpo: 'M', brazo: 'm', panza: 'm', extra: melena('n').concat(barbaLarga('n'), fuego) },
    isaias: { c: 's', b: 'T', rubor: false, cuerpo: 'c', brazo: 'C', panza: 'C', extra: pelo('H').concat(barbaLarga('H'), rollo) },
    ester: { c: 's', b: 'T', cuerpo: 'p', brazo: 'p', panza: 'P', extra: melena('k').concat(corona) },
    // un filósofo griego cualquiera (no un personaje real): toga blanca, corona de laurel, barba gris y un rollo,
    // para los módulos «Fuera de la Biblia» de las guías bíblicas
    filosofo: { c: 's', b: 'T', rubor: false, cuerpo: 'w', brazo: 'l', panza: 'l',
      extra: pelo('n').concat([[4, 2, 'g'], [5, 1, 'g'], [6, 1, 'G'], [9, 1, 'G'], [10, 1, 'g'], [11, 2, 'g']], barbaLarga('l'), rollo) },
    // rivales para el combate y la arena (1 Sm 17; Gn 3; Ap 12)
    goliat: { c: 'S', b: 'T', rubor: false, cuerpo: 'Y', brazo: 'Y', panza: 'y',
      extra: [[5, 1, 'n'], [6, 1, 'n'], [7, 1, 'n'], [8, 1, 'n'], [9, 1, 'n'], [10, 1, 'n'], [4, 2, 'n'], [5, 2, 'l'], [6, 2, 'n'], [7, 2, 'n'], [8, 2, 'n'], [9, 2, 'n'], [10, 2, 'n'], [11, 2, 'n'],
        [3, 3, 'N'], [4, 3, 'N'], [5, 3, 'N'], [6, 3, 'N'], [7, 3, 'N'], [8, 3, 'N'], [9, 3, 'N'], [10, 3, 'N'], [11, 3, 'N'], [12, 3, 'N'], [7, 4, 'N'], [8, 4, 'N'],
        [4, 5, 'T'], [5, 5, 'T'], [10, 5, 'T'], [11, 5, 'T']].concat(barbaCorta('H'), bordon('M'), [[14, 1, 'l'], [14, 2, 'l'], [13, 2, 'l'], [15, 2, 'l']]) },
    dragon: { c: 'r', b: 'R', rubor: false, panza: 'o', orejas: [[3, 0, 'y'], [4, 1, 'y'], [4, 2, 'y'], [12, 0, 'y'], [11, 1, 'y'], [11, 2, 'y']],
      extra: [[0, 8, 'R'], [0, 9, 'R'], [0, 10, 'R'], [1, 7, 'R'], [1, 8, 'R'], [1, 9, 'R'], [1, 10, 'R'], [1, 11, 'R'], [15, 8, 'R'], [15, 9, 'R'], [15, 10, 'R'], [14, 7, 'R'], [14, 8, 'R'], [14, 9, 'R'], [14, 10, 'R'], [14, 11, 'R'],
        [5, 6, 'y'], [10, 6, 'y']], boca: [[6, 9, 'f'], [7, 9, 'T'], [8, 9, 'T'], [9, 9, 'f']], bocaFeliz: [[6, 9, 'f'], [7, 9, 'T'], [8, 9, 'T'], [9, 9, 'f'], [7, 10, 'y'], [8, 10, 'o']] }
  };
  Object.entries(BIBLIA).forEach(([nombre, def]) => {
    const fr = chibi(def);
    S[nombre] = fr.base;
    ['parpadea', 'feliz', 'piensa', 'baila1', 'baila2'].forEach(k => { S[nombre + '_' + k] = fr[k]; });
  });
  S.serpiente = ['.....GGGG.......', '....GggggG......', '...GgygygG......', '...GggggggG.....', '.rrGgggggG......', 'r...GgggG.......', '.....GgggG......', '......GgggG.....',
    '....GGGgggG.....', '..GGggggggGGG...', '.GgggaaaagggggG.', 'GgggggggggggggG.', '.GGGGGGGGGGGGG..'];
  S.lampara = ['.....y..', '....yLy.', '.....o..', 'mmmmmmM.', '.mmmmmmM', '..MMMMM.'];   // lámpara de aceite (Sal 119,105)
  S.rollo = ['AAAAAAAA', '.aaaaaa.', '.annnaa.', '.aaaaaa.', '.annnna.', '.aaaaaa.', 'AAAAAAAA'];
  S.pan = ['..jjjj..', '.jaajjj.', 'jjjjjjjj', 'JjjjjjjJ', '.JJJJJJ.'];
  S.cruz = ['..YY..', '..YY..', 'YYYYYY', '..YY..', '..YY..', '..YY..', '..YY..', '..MM..'];
  S.paloma = ['......ff..', '.....fffk.', 'fff.ffffo.', '.ffffffl..', '..fflll...', '....l.....'];

  S.tiza = ['.ww.', 'wwww', 'wwww', 'wwww', 'wwww', '.ll.'];
  S.compas = ['...N...', '...n...', '..n.n..', '..n.n..', '.n...n.', '.n...y.', 'n.....y'];
  S.libro = ['VVVVVVVV', 'VffffffV', 'VfnnnnfV', 'VffffffV', 'VfnnnffV', 'VffffffV', 'BBBBBBBB'];

  // detalles para escenas pastel y de «concierto»
  S.corazon2 = ['.QQ.QQ.', 'QqqQqqQ', 'QqxqqqQ', '.QqqqQ.', '..QqQ..', '...Q...'];
  S.estrella2 = ['...K...', '..KLK..', 'KKLLLKK', '.KLLLK.', '.KL.LK.', 'KK...KK'];
  S.nota = ['...UUUU', '...UUUU', '...U..U', '...U..U', '.UUU.UU', 'UUUUUUU', '.UU.UU.'];
  S.barrita = ['.uuu.', 'uffuu', 'uffuu', 'uuuuu', '.uuu.', '..I..', '..I..', '..I..', '.III.'];
  S.globo2 = ['.uuuu.', 'uffuuu', 'ufuuuu', 'uuuuuu', '.uuuu.', '..uu..', '...I..', '..I...', '...I..'];
  S.arcoiris = ['....QQQQQQ....', '..QQqqqqqqQQ..', '.QqLLLLLLLLqQ.', 'QqLLeeeeeeLLqQ', 'QqLe......eLqQ', 'qLe........eLq'];

  function lienzo(spr) {
    const h = spr.length, w = Math.max(...spr.map(f => f.length));
    const c = document.createElement('canvas'); c.width = w; c.height = h;
    const x = c.getContext('2d');
    spr.forEach((fila, j) => { for (let i = 0; i < fila.length; i++) { const col = PAL[fila[i]]; if (col) { x.fillStyle = col; x.fillRect(i, j, 1, 1); } } });
    return c;
  }
  const CACHE = {};
  function img(nombre) { if (!CACHE[nombre]) CACHE[nombre] = lienzo(S[nombre] || S.estrella); return CACHE[nombre]; }

  /* Icono estático: dibuja un sprite centrado en un canvas cuadrado. */
  function icono(nombre, lado) {
    const c = document.createElement('canvas'); c.className = 'px';
    const im = img(nombre), L = lado || 18;
    c.width = L; c.height = L;
    const x = c.getContext('2d'); x.imageSmoothingEnabled = false;
    const esc = Math.max(1, Math.floor(L / Math.max(im.width, im.height)));
    const w = im.width * esc, h = im.height * esc;
    x.drawImage(im, Math.floor((L - w) / 2), Math.floor((L - h) / 2), w, h);
    return c;
  }

  /* Escenas animadas para la cabecera de cada módulo (192 × 52 píxeles lógicos). */
  const W = 192, H = 52;
  const estrellas = Array.from({ length: 28 }, (_, i) => [(i * 53) % W, (i * 29) % 30, i % 3]);
  function fondo(x, tipo, t) {
    const cielos = { noche: ['#151a2b', '#1f2740'], puerto: ['#162238', '#26385a'], oficina: ['#1d1a26', '#2a2436'], dorado: ['#241d10', '#3a2c12'], verde: ['#122019', '#1c3326'], violeta: ['#1c1530', '#2b2148'],
      bosque: ['#1d3a4f', '#3f6b5c'], rio: ['#1b3a50', '#2f5e6a'], atardecer: ['#3b2340', '#7a4a3a'] };
    // fondos pastel (tema claro): cielo, jardín, lago, atardecer2 y concierto (noche morada con luces del público)
    // fondos de aventura (piel rpg): pradera con camino, mazmorra de piedra con antorchas y castillo de noche
    if (tipo === 'pradera' || tipo === 'mazmorra' || tipo === 'castillo') {
      const cieloA = { pradera: ['#3d7bd9', '#9fd0f5'], mazmorra: ['#1b1a24', '#2a2733'], castillo: ['#0b1030', '#26306a'] }[tipo];
      const g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, cieloA[0]); g.addColorStop(1, cieloA[1]);
      x.fillStyle = g; x.fillRect(0, 0, W, H);
      if (tipo === 'mazmorra') {
        for (let fy = 0; fy < 44; fy += 6) for (let fx = (fy / 6) % 2 ? -6 : 0; fx < W; fx += 12) { x.fillStyle = (fx + fy) % 5 ? '#34313f' : '#3b3848'; x.fillRect(fx + 1, fy + 1, 10, 4); }
        [30, 96, 162].forEach((ax, k) => { const on = Math.sin(t / 120 + k * 2) > -0.3; x.fillStyle = '#7a5230'; x.fillRect(ax, 18, 2, 8); x.fillStyle = on ? '#f2c14e' : '#f08a3c'; x.fillRect(ax - 1, 14, 4, 4); x.fillStyle = on ? '#fff3b0' : '#f2c14e'; x.fillRect(ax, 15, 2, 2);
          x.fillStyle = 'rgba(242,193,78,.08)'; x.fillRect(ax - 10, 6, 22, 26); });
        x.fillStyle = '#4a4658'; x.fillRect(0, 44, W, 8); x.fillStyle = '#5a566a'; for (let i = 0; i < W; i += 8) x.fillRect(i, 44, 6, 1);
        return;
      }
      if (tipo === 'castillo') {
        estrellas.forEach(([ex, ey, k]) => { if (Math.sin(t / 600 + ex) > 0.2 - k * 0.3) { x.fillStyle = '#e9e2c8'; x.fillRect(ex, ey % 26, 1, 1); } });
        x.fillStyle = '#f4efe1'; x.beginPath(); x.arc(160, 10, 5, 0, 7); x.fill(); x.fillStyle = '#0b1030'; x.beginPath(); x.arc(162, 9, 4.5, 0, 7); x.fill();
        x.fillStyle = '#1a1f45'; x.fillRect(70, 18, 52, 26); [70, 86, 102, 118].forEach(cx => x.fillRect(cx, 14, 4, 4)); x.fillRect(90, 6, 12, 12); x.fillRect(92, 2, 2, 4); x.fillRect(98, 2, 2, 4);
        [[78, 26], [96, 22], [110, 30]].forEach(([wx, wy], k) => { x.fillStyle = Math.sin(t / 700 + k) > -0.5 ? '#f2c14e' : '#8a6a20'; x.fillRect(wx, wy, 2, 3); });
        x.fillStyle = '#1e3a2a'; x.fillRect(0, 44, W, 8); return;
      }
      // pradera: nubes, colinas, camino de tierra y pasto
      x.fillStyle = '#ffffff'; for (let k = 0; k < 4; k++) { const nx = ((k * 57 + t / (80 + k * 25)) % (W + 30)) - 20, ny = 4 + (k * 9) % 16; x.fillRect(nx, ny, 16, 3); x.fillRect(nx + 3, ny - 2, 9, 2); }
      x.fillStyle = '#3f8f4a'; for (let i = 0; i < W; i++) { const yy = 32 + Math.round(Math.sin(i / 17) * 3 + Math.sin(i / 7)); x.fillRect(i, yy, 1, 44 - yy); }
      x.fillStyle = '#6cc070'; x.fillRect(0, 44, W, 8); x.fillStyle = '#b07a4a'; x.fillRect(0, 47, W, 3);
      x.fillStyle = '#8fdc8a'; for (let i = 0; i < W; i += 6) x.fillRect(i, 44, 2, 1);
      return;
    }
    // fondos de la piel «pizarra» (oscuros): tablero con tiza, cielo polar con una rosa que se traza, cuaderno de noche y constelaciones (cierre)
    if (tipo === 'pizarra' || tipo === 'polar' || tipo === 'cuaderno' || tipo === 'constelacion') {
      const cieloP = { pizarra: ['#1f262e', '#171c22'], polar: ['#141a2b', '#1f2a40'], cuaderno: ['#1c2229', '#151a20'], constelacion: ['#0f1424', '#1e2440'] }[tipo];
      const g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, cieloP[0]); g.addColorStop(1, cieloP[1]);
      x.fillStyle = g; x.fillRect(0, 0, W, H);
      if (tipo === 'pizarra') {
        x.fillStyle = '#7a5230'; x.fillRect(40, 2, 150, 2); x.fillRect(40, 2, 2, 36); x.fillRect(188, 2, 2, 36);
        x.fillStyle = '#2d3a33'; x.fillRect(42, 4, 146, 34);
        x.fillStyle = 'rgba(246,243,234,.85)';
        [[56, 8], [55, 7], [54, 7], [53, 8], [53, 9], [53, 10], [53, 11], [53, 12], [53, 13], [53, 14], [53, 15], [53, 16], [53, 17], [53, 18], [53, 19], [53, 20], [53, 21], [53, 22], [53, 23], [52, 24], [51, 24], [50, 23]].forEach(([a, b]) => x.fillRect(a, b, 1, 1));   // ∫
        x.fillStyle = 'rgba(246,243,234,.7)'; [[58, 14], [59, 14], [60, 14], [62, 14], [63, 13], [63, 15], [64, 14]].forEach(([a, b]) => x.fillRect(a, b, 1, 1));   // f dx (garabato)
        const n = Math.floor((t / 60) % 90);
        x.fillStyle = 'rgba(242,208,107,.9)'; for (let i = 0; i < Math.min(n, 70); i++) { const xx = 70 + i, yy = 32 - Math.round(((i - 35) / 35) ** 2 * -18 + 18 - 18 * 0); x.fillRect(xx, 14 + Math.round(((i - 35) / 35) ** 2 * 18), 1, 1); }   // parábola que se dibuja
        x.fillStyle = 'rgba(124,196,232,.8)'; x.fillRect(150, 22, 8, 1); x.fillRect(150, 25, 8, 1); x.fillRect(162, 20, 8, 1); x.fillRect(164, 20, 1, 8); x.fillRect(168, 20, 1, 8); x.fillRect(163, 27, 1, 1);   // = π
        x.fillStyle = '#7a5230'; x.fillRect(40, 38, 152, 3); x.fillStyle = '#f6f3ea'; x.fillRect(60, 37, 4, 1); x.fillStyle = '#f2d06b'; x.fillRect(70, 37, 3, 1);
        x.fillStyle = '#2a323c'; x.fillRect(0, 44, W, 8); x.fillStyle = '#323c48'; for (let i = 0; i < W; i += 12) x.fillRect(i, 46, 8, 1);
        return;
      }
      estrellas.forEach(([ex, ey, k]) => { if (Math.sin(t / 600 + ex * 3) > 0.2) { x.fillStyle = tipo === 'cuaderno' ? 'rgba(255,255,255,0)' : '#e4e7ea'; x.fillRect(ex, ey % 40, 1, 1); } });
      if (tipo === 'polar') {
        // rosa r = cos(3θ) que se va trazando, centrada a la derecha
        const cx0 = 150, cy0 = 22, R = 18, fin = ((t / 3000) % 1) * Math.PI;
        x.fillStyle = 'rgba(124,196,232,.25)'; for (let a = 0; a < 6.3; a += 0.05) x.fillRect(cx0 + Math.cos(a) * R, cy0 + Math.sin(a) * R, 1, 1);
        x.fillStyle = '#f2d06b'; for (let a = 0; a < fin; a += 0.01) { const r = R * Math.cos(3 * a); x.fillRect(Math.round(cx0 + r * Math.cos(a)), Math.round(cy0 - r * Math.sin(a)), 1, 1); }
        x.fillStyle = '#323c48'; x.fillRect(0, 44, W, 8);
        return;
      }
      if (tipo === 'cuaderno') {
        x.fillStyle = 'rgba(124,196,232,.10)'; for (let i = 0; i < W; i += 6) x.fillRect(i, 0, 1, 44); for (let j = 0; j < 44; j += 6) x.fillRect(0, j, W, 1);
        const lleno = ((t / 2500) % 1) * 70;
        for (let i = 0; i < 70; i++) { const yy = 38 - Math.round(14 + 10 * Math.sin(i / 11)); if (i < lleno) { x.fillStyle = 'rgba(242,208,107,.28)'; x.fillRect(100 + i, yy, 1, 38 - yy); } x.fillStyle = '#f2d06b'; x.fillRect(100 + i, yy, 1, 1); }
        x.fillStyle = '#a9b2bc'; x.fillRect(96, 38, 80, 1); x.fillRect(100, 6, 1, 33);
        x.fillStyle = '#262e38'; x.fillRect(0, 44, W, 8);
        return;
      }
      // constelación: estrellas que forman ∫ y π, unidas con líneas tenues
      const pts = [[60, 8], [56, 6], [52, 9], [52, 20], [52, 30], [48, 33], [44, 31], null, [120, 12], [150, 12], null, [128, 12], [126, 30], null, [142, 12], [144, 30]];
      x.strokeStyle = 'rgba(242,208,107,.35)'; x.beginPath(); let nuevo = true;
      pts.forEach(q => { if (!q) { nuevo = true; return; } if (nuevo) x.moveTo(q[0], q[1]); else x.lineTo(q[0], q[1]); nuevo = false; }); x.stroke();
      pts.forEach((q, k) => { if (!q) return; x.fillStyle = Math.sin(t / 300 + k) > -0.3 ? '#f6f3ea' : '#f2d06b'; x.fillRect(q[0] - 1, q[1] - 1, 2, 2); });
      x.fillStyle = '#1f2433'; x.fillRect(0, 44, W, 8);
      return;
    }
    // fondos de la piel «casino» (claros con mesa de fieltro): mesa con fichas, ruleta que gira, mesa de naipes y salón (cierre)
    // fondos de la piel «datos» (oscuros): grafo que se une en vivo con Union-Find, sala de servidores, tablero de indicadores y red de nodos (cierre)
    if (tipo === 'grafo' || tipo === 'servidores' || tipo === 'tablero' || tipo === 'red') {
      const cieloD = { grafo: ['#0f1a24', '#162230'], servidores: ['#0e141c', '#18212c'], tablero: ['#111a24', '#18242f'], red: ['#0b1220', '#1a2238'] }[tipo];
      const g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, cieloD[0]); g.addColorStop(1, cieloD[1]);
      x.fillStyle = g; x.fillRect(0, 0, W, H);
      x.fillStyle = 'rgba(94,200,200,.10)'; for (let i = 4; i < W; i += 8) for (let j = 4; j < 44; j += 8) x.fillRect(i, j, 1, 1);   // rejilla de puntos
      if (tipo === 'grafo') {
        // 12 nodos; las aristas aparecen una a una y cada componente toma el color de su raíz (un Union-Find de verdad)
        const nod = [[40, 10], [58, 22], [44, 34], [70, 8], [84, 30], [100, 14], [118, 34], [128, 10], [146, 24], [160, 8], [172, 32], [184, 16]];
        const ari = [[0, 1], [3, 5], [6, 8], [1, 2], [9, 11], [4, 6], [7, 9], [0, 3], [10, 11], [5, 7], [2, 4], [8, 10]];
        const n = Math.floor((t / 900 + 4) % (ari.length + 5));
        const par = nod.map((_, i) => i), raiz = i => { while (par[i] !== i) i = par[i]; return i; };
        const cols = ['#5ec8c8', '#f2836b', '#f2c46b', '#b39cf0', '#8fd4a8', '#7aa8f0', '#e3e9ef', '#f2a46b', '#5ec8c8', '#b39cf0', '#f2c46b', '#8fd4a8'];
        x.fillStyle = 'rgba(227,233,239,.55)';
        ari.slice(0, Math.min(n, ari.length)).forEach(([a, b]) => {   // arista en píxeles (nítida al ampliar)
          const [x1, y1] = nod[a], [x2, y2] = nod[b], pasos = Math.max(Math.abs(x2 - x1), Math.abs(y2 - y1));
          for (let k = 0; k <= pasos; k++) x.fillRect(Math.round(x1 + (x2 - x1) * k / pasos), Math.round(y1 + (y2 - y1) * k / pasos), 1, 1);
          par[raiz(b)] = raiz(a);
        });
        nod.forEach(([nx, ny], i) => { x.fillStyle = cols[raiz(i)]; x.fillRect(nx - 1, ny - 1, 3, 3); });
        x.fillStyle = '#1c2835'; x.fillRect(0, 44, W, 8); x.fillStyle = '#273545'; for (let i = 0; i < W; i += 10) x.fillRect(i, 46, 6, 1);
        return;
      }
      if (tipo === 'servidores') {
        [40, 70, 100, 130, 160].forEach((rx, k) => {
          x.fillStyle = '#1c2835'; x.fillRect(rx, 6, 22, 38); x.fillStyle = '#273545'; x.fillRect(rx + 1, 7, 20, 36);
          for (let j = 0; j < 7; j++) {
            x.fillStyle = '#16202b'; x.fillRect(rx + 2, 9 + j * 5, 18, 3);
            const on = Math.sin(t / (140 + k * 37) + j * 1.7 + k) > 0;
            x.fillStyle = on ? ['#8fd4a8', '#5ec8c8', '#f2c46b'][(j + k) % 3] : '#344658'; x.fillRect(rx + 16, 10 + j * 5, 2, 1);
            x.fillStyle = '#5a6b7c'; x.fillRect(rx + 4, 10 + j * 5, 6, 1);
          }
        });
        x.fillStyle = '#1c2835'; x.fillRect(0, 44, W, 8); x.fillStyle = '#344658'; for (let i = 0; i < W; i += 12) x.fillRect(i, 44, 1, 8);
        return;
      }
      if (tipo === 'tablero') {
        // panel con barras que respiran y una línea que se dibuja
        x.fillStyle = '#16202b'; x.fillRect(36, 4, 150, 38); x.fillStyle = '#273545'; x.fillRect(36, 4, 150, 1); x.fillRect(36, 41, 150, 1);
        const bcol = ['#5ec8c8', '#f2836b', '#f2c46b', '#b39cf0', '#8fd4a8', '#7aa8f0'];
        for (let k = 0; k < 6; k++) { const h = 8 + Math.round(10 + 8 * Math.sin(t / 900 + k * 1.3)); x.fillStyle = bcol[k]; x.fillRect(44 + k * 9, 38 - h, 6, h); }
        const lleno = ((t / 3000) % 1) * 70;
        for (let i = 0; i < lleno; i++) { const yy = 30 - Math.round(12 * (i / 70) + 4 * Math.sin(i / 6)); x.fillStyle = '#f2c46b'; x.fillRect(108 + i, yy, 1, 1); }
        x.fillStyle = '#a3b1bf'; x.fillRect(106, 38, 74, 1); x.fillRect(106, 8, 1, 31);
        x.fillStyle = '#1c2835'; x.fillRect(0, 44, W, 8);
        return;
      }
      // red (cierre): nodos que laten unidos en tres comunidades
      estrellas.forEach(([ex, ey, k]) => { if (Math.sin(t / 600 + ex * 3) > 0.3) { x.fillStyle = '#a3b1bf'; x.fillRect(ex, ey % 40, 1, 1); } });
      const grupos = [[[30, 14], [46, 8], [52, 24], [36, 30]], [[90, 10], [104, 20], [92, 32], [112, 6]], [[150, 14], [166, 26], [176, 10], [158, 34]]];
      const gc = ['#5ec8c8', '#f2836b', '#b39cf0'];
      grupos.forEach((pts, gi) => {
        x.fillStyle = gc[gi] + '88';
        pts.forEach(([x2, y2], i) => { if (!i) return; const [x1, y1] = pts[0], ps = Math.max(Math.abs(x2 - x1), Math.abs(y2 - y1)); for (let k = 0; k <= ps; k++) x.fillRect(Math.round(x1 + (x2 - x1) * k / ps), Math.round(y1 + (y2 - y1) * k / ps), 1, 1); });
        pts.forEach(([px, py], i) => { const r = i === 0 ? 3 : 2; x.fillStyle = Math.sin(t / 300 + i + gi) > -0.4 ? gc[gi] : '#e3e9ef'; x.fillRect(px - r + 1, py - r + 1, r * 2 - 1, r * 2 - 1); });
      });
      x.fillStyle = '#141c2c'; x.fillRect(0, 44, W, 8);
      return;
    }
    // fondos de la piel «noche» (Noche en Seúl): ciudad junto al río, casitas hanok bajo la luna, cielo de constelaciones
    // y lluvia de estrellas fugaces con faroles que suben (cierre)
    if (tipo === 'obra' || tipo === 'puente' || tipo === 'plano' || tipo === 'pista') {
      // piel «obra»: obra de construcción de noche, puente en celosía con un camión que pasa, plano azul que se dibuja
      // solo y la pista de baile del cierre
      const cieloO = { obra: ['#0e1320', '#1d2538'], puente: ['#0d1424', '#1f2c44'], plano: ['#0c2a4a', '#103457'], pista: ['#120c22', '#24163e'] }[tipo];
      const g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, cieloO[0]); g.addColorStop(1, cieloO[1]);
      x.fillStyle = g; x.fillRect(0, 0, W, H);
      const linea = (x1, y1, x2, y2, c) => { x.fillStyle = c; const n = Math.max(Math.abs(x2 - x1), Math.abs(y2 - y1)) || 1; for (let k = 0; k <= n; k++) x.fillRect(Math.round(x1 + (x2 - x1) * k / n), Math.round(y1 + (y2 - y1) * k / n), 1, 1); };
      if (tipo === 'obra' || tipo === 'puente') estrellas.forEach(([ex, ey, k]) => { if (Math.sin(t / (600 + k * 200) + ex) > 0.3) { x.fillStyle = '#c9d2e8'; x.fillRect(ex, ey % 22, 1, 1); } });
      if (tipo === 'obra') {
        // esqueleto de edificio: columnas y vigas, con un reflector que barre
        x.fillStyle = '#39445c'; [14, 34, 54, 74, 94].forEach(cx0 => x.fillRect(cx0, 14, 2, 30)); [14, 22, 30, 38].forEach(fy => x.fillRect(14, fy, 82, 2));
        x.fillStyle = '#56637e'; [14, 22, 30, 38].forEach(fy => x.fillRect(14, fy, 82, 1));
        [[20, 24], [60, 32], [40, 16], [80, 24]].forEach(([wx, wy], k) => { if (Math.sin(t / 900 + k * 1.7) > -0.2) { x.fillStyle = 'rgba(255,214,120,.55)'; x.fillRect(wx, wy, 8, 5); } });
        const ang = Math.sin(t / 1400) * 0.5;
        x.fillStyle = 'rgba(255,230,150,.08)'; x.beginPath(); x.moveTo(104, 40); x.lineTo(104 + Math.sin(ang - 0.25) * -60, 0); x.lineTo(104 + Math.sin(ang + 0.25) * -60, 0); x.closePath(); x.fill();
        // grúa torre: mástil en celosía, pluma, contrapeso, carro que va y viene con una viga colgada y luz roja
        x.fillStyle = '#e0a82e'; x.fillRect(150, 8, 1, 36); x.fillRect(154, 8, 1, 36); for (let yy = 10; yy < 44; yy += 4) { linea(150, yy, 154, yy + 4, '#c08a1e'); }
        x.fillStyle = '#e0a82e'; x.fillRect(118, 8, 70, 1); x.fillRect(118, 6, 30, 1); linea(152, 2, 120, 7, '#c08a1e'); linea(152, 2, 186, 8, '#c08a1e'); x.fillRect(151, 2, 3, 6);
        x.fillStyle = '#565b68'; x.fillRect(120, 9, 8, 4);
        const tx = 160 + Math.round((Math.sin(t / 2200) + 1) * 11), largo = 14 + Math.round(Math.sin(t / 1700) * 4), vaiv = Math.round(Math.sin(t / 600));
        x.fillStyle = '#8b8f9c'; x.fillRect(tx - 1, 9, 4, 2); x.fillStyle = '#9aa3b5'; x.fillRect(tx, 11, 1, largo); x.fillStyle = '#cfd6e4'; x.fillRect(tx - 6 + vaiv, 11 + largo, 13, 2); x.fillStyle = '#7a8296'; x.fillRect(tx - 6 + vaiv, 13 + largo, 13, 1);
        x.fillStyle = Math.floor(t / 500) % 2 ? '#ff4d4d' : '#5a1a1a'; x.fillRect(152, 0, 2, 2);
        x.fillStyle = '#262c3a'; x.fillRect(0, 44, W, 8); x.fillStyle = '#f08a3c'; for (let i = 0; i < W; i += 10) x.fillRect(i, 44, 5, 1);
        return;
      }
      if (tipo === 'puente') {
        // río, apoyos (articulación y rodillo) y una armadura Pratt; el camión cruza: así se mueve una carga viva
        x.fillStyle = '#132038'; x.fillRect(0, 38, W, 14);
        for (let i = 0; i < W; i += 4) if (Math.sin(t / 350 + i / 6) > 0.5) { x.fillStyle = 'rgba(160,190,230,.35)'; x.fillRect(i, 41 + (i % 5), 2, 1); }
        const x0 = 16, x1 = 176, yb = 32, yt = 18, n = 8, p = (x1 - x0) / n;
        x.fillStyle = '#4a5674'; x.fillRect(x0 - 6, yb + 1, 8, 11); x.fillRect(x1 - 2, yb + 1, 8, 11);
        for (let i = 0; i <= n; i++) { const xi = Math.round(x0 + i * p); if (i > 0 && i < n) linea(xi, yb, xi, yt, '#7fa6d6'); }
        linea(x0, yb, Math.round(x0 + p), yt, '#7fa6d6'); linea(x1, yb, Math.round(x1 - p), yt, '#7fa6d6');
        for (let i = 1; i < n - 1; i++) { const a = Math.round(x0 + i * p), b = Math.round(x0 + (i + 1) * p); if (i < n / 2) linea(b, yt, a, yb, '#5d82b4'); else linea(a, yt, b, yb, '#5d82b4'); }
        x.fillStyle = '#9fc2ee'; x.fillRect(Math.round(x0 + p), yt, Math.round(p * (n - 2)) + 1, 1); x.fillStyle = '#cfe0f7'; x.fillRect(x0, yb, x1 - x0 + 1, 2);
        x.fillStyle = '#f2c14e'; x.beginPath(); x.moveTo(x0, yb + 2); x.lineTo(x0 - 3, yb + 6); x.lineTo(x0 + 3, yb + 6); x.closePath(); x.fill();
        x.beginPath(); x.arc(x1, yb + 4, 2, 0, 7); x.fill();
        const cx = x0 - 18 + ((t / 30) % (x1 - x0 + 36));
        x.fillStyle = '#e5534b'; x.fillRect(Math.round(cx), yb - 6, 12, 5); x.fillStyle = '#f4efe1'; x.fillRect(Math.round(cx) + 12, yb - 5, 4, 4); x.fillStyle = '#58c4dc'; x.fillRect(Math.round(cx) + 13, yb - 4, 2, 2);
        x.fillStyle = '#0b0d12'; x.fillRect(Math.round(cx) + 2, yb - 1, 3, 1); x.fillRect(Math.round(cx) + 11, yb - 1, 3, 1);
        x.fillStyle = '#ffe08a'; x.fillRect(Math.round(cx) + 7, yb - 12, 1, 4); x.fillRect(Math.round(cx) + 6, yb - 9, 3, 1);   // flechita: la carga unitaria
        return;
      }
      if (tipo === 'plano') {
        // plano azul: cuadrícula, una viga simple con sus apoyos y la elástica que se dibuja y se deforma
        x.fillStyle = '#18466f'; for (let i = 0; i < W; i += 8) x.fillRect(i, 0, 1, H); for (let j = 0; j < H; j += 8) x.fillRect(0, j, W, 1);
        x.fillStyle = '#2a5f8f'; for (let i = 0; i < W; i += 32) x.fillRect(i, 0, 1, H); for (let j = 0; j < H; j += 32) x.fillRect(0, j, W, 1);
        const a = 30, b = 162, y0 = 20;
        x.fillStyle = '#e8f1ff'; x.fillRect(a, y0, b - a, 2);
        x.beginPath(); x.moveTo(a, y0 + 2); x.lineTo(a - 4, y0 + 8); x.lineTo(a + 4, y0 + 8); x.closePath(); x.fill(); x.beginPath(); x.arc(b, y0 + 5, 3, 0, 7); x.fill();
        const f = Math.min(1, (t % 5000) / 3000), amp = 7 * (0.6 + 0.4 * Math.sin(t / 900));
        x.fillStyle = '#ffe08a';
        for (let i = 0; i <= (b - a) * f; i++) { const u = i / (b - a); x.fillRect(a + i, Math.round(y0 + 1 + amp * Math.sin(Math.PI * u)), 1, 1); }
        x.fillStyle = '#9fd3ff'; x.fillRect(a, 40, b - a, 1); x.fillRect(a, 37, 1, 7); x.fillRect(b, 37, 1, 7);
        const pc = 96 + Math.round(Math.sin(t / 1200) * 30); x.fillStyle = '#ff9f6b'; x.fillRect(pc, y0 - 12, 1, 10); x.fillRect(pc - 2, y0 - 4, 5, 1); x.fillRect(pc - 1, y0 - 3, 3, 1);
        return;
      }
      // pista (cierre): bola de espejos, reflectores de colores que barren, ecualizador y piso de baile que se enciende
      const cols = ['#ff5fa2', '#58c4dc', '#f2c14e', '#a77bd8'];
      cols.forEach((c, k) => { const a = Math.sin(t / (900 + k * 170) + k * 1.6) * 0.8; x.globalAlpha = 0.13; x.fillStyle = c; x.beginPath(); x.moveTo(96, 6); x.lineTo(96 + Math.tan(a - 0.12) * 46, 46); x.lineTo(96 + Math.tan(a + 0.12) * 46, 46); x.closePath(); x.fill(); x.globalAlpha = 1; });
      x.fillStyle = '#565b68'; x.fillRect(96, 0, 1, 4); const gb = Math.floor(t / 150) % 3;
      for (let j = 0; j < 7; j++) for (let i = 0; i < 7; i++) { if ((i - 3) ** 2 + (j - 3) ** 2 > 10) continue; x.fillStyle = (i + j + gb) % 3 ? '#cfd6e4' : '#ffffff'; x.fillRect(93 + i, 4 + j, 1, 1); }
      for (let k = 0; k < 10; k++) { const ex = (k * 37 + Math.floor(t / 120) * 13) % W, ey = (k * 17 + Math.floor(t / 120) * 7) % 38; x.fillStyle = cols[k % 4]; x.fillRect(ex, ey, 1, 1); }
      [[4, 0], [180, 1]].forEach(([bx, s0]) => { for (let i = 0; i < 3; i++) { const h = 4 + Math.round((Math.sin(t / 160 + i * 1.3 + s0 * 2) + 1) * 8); x.fillStyle = i === 1 ? '#f2c14e' : '#58c4dc'; x.fillRect(bx + i * 3, 42 - h, 2, h); } });
      for (let i = 0; i < W; i += 12) for (let j = 0; j < 2; j++) { const on = (Math.floor(t / 400) + i / 12 + j) % 4; x.fillStyle = on === 0 ? '#ff5fa2' : on === 1 ? '#58c4dc' : on === 2 ? '#3a2a5c' : '#f2c14e'; x.globalAlpha = on === 2 ? 1 : 0.7; x.fillRect(i + (j ? 6 : 0), 42 + j * 5, 6, 5); x.globalAlpha = 1; }
      return;
    }
    if (tipo === 'boveda' || tipo === 'bolsa' || tipo === 'avenida' || tipo === 'tesoro') {
      // piel «dinero»: bóveda del banco con la puerta redonda que gira y pilas de monedas, tablero de la bolsa con velas
      // que suben, avenida de día con billetes que caen y, de cierre, el tesoro con lluvia de monedas
      const cieloM = { boveda: ['#c9d3cf', '#a9b8b2'], bolsa: ['#173a2c', '#0f2a1f'], avenida: ['#bfe6f2', '#e9f6ea'], tesoro: ['#ffe9a8', '#ffd7a0'] }[tipo];
      const g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, cieloM[0]); g.addColorStop(1, cieloM[1]);
      x.fillStyle = g; x.fillRect(0, 0, W, H);
      const pila = (px, n, k) => { for (let i = 0; i < n; i++) { x.fillStyle = i % 2 ? '#e0a800' : '#f2c14e'; x.fillRect(px, 44 - i * 2, 8, 2); } if (Math.sin(t / 300 + k * 2) > 0.7) { x.fillStyle = '#fffbe0'; x.fillRect(px + 2, 43 - n * 2, 1, 1); x.fillRect(px + 1, 44 - n * 2, 3, 1); } };
      const billete = (bx, by, a) => { x.save(); x.translate(bx, by); x.rotate(a); x.fillStyle = '#5fb07a'; x.fillRect(-5, -3, 10, 6); x.fillStyle = '#2e7d4f'; x.fillRect(-5, -3, 10, 1); x.fillRect(-1, -1, 2, 2); x.restore(); };
      if (tipo === 'boveda') {
        x.fillStyle = '#8fa39b'; for (let i = 0; i < W; i += 16) x.fillRect(i, 0, 1, 44);
        const cx = 140, cy = 22, r = 17, ang = t / 3000;
        x.fillStyle = '#7d8c86'; x.beginPath(); x.arc(cx, cy, r + 3, 0, 7); x.fill();
        x.fillStyle = '#b8c4c0'; x.beginPath(); x.arc(cx, cy, r, 0, 7); x.fill();
        x.strokeStyle = '#6b7a74'; x.lineWidth = 2; for (let i = 0; i < 6; i++) { const a = ang + i * Math.PI / 3; x.beginPath(); x.moveTo(cx, cy); x.lineTo(cx + Math.cos(a) * (r - 3), cy + Math.sin(a) * (r - 3)); x.stroke(); }
        x.fillStyle = '#e0a800'; x.beginPath(); x.arc(cx, cy, 4, 0, 7); x.fill();
        pila(14, 6, 0); pila(26, 9, 1); pila(38, 4, 2); pila(60, 7, 3); pila(170, 5, 4);
        x.fillStyle = '#d99a00'; [[80, 40], [92, 40], [86, 36]].forEach(([lx, ly]) => { x.fillRect(lx, ly, 11, 4); x.fillStyle = '#f2c14e'; x.fillRect(lx + 1, ly, 9, 1); x.fillStyle = '#d99a00'; });   // lingotes
        x.fillStyle = '#6b7a74'; x.fillRect(0, 46, W, 6);
        return;
      }
      if (tipo === 'bolsa') {
        x.fillStyle = 'rgba(120,220,160,.10)'; for (let i = 0; i < W; i += 12) x.fillRect(i, 0, 1, 40); for (let j = 4; j < 40; j += 9) x.fillRect(0, j, W, 1);
        for (let i = 0; i < 16; i++) {   // velas: la tendencia sube como una función creciente
          const vx = 6 + i * 11, base = 34 - i * 1.4 + Math.sin(i * 1.7 + Math.floor(t / 1500)) * 4, alto = 3 + Math.abs(Math.sin(i * 2.3)) * 6, sube = Math.sin(i * 2.9 + Math.floor(t / 1500)) > -0.4;
          x.fillStyle = sube ? '#5fe08a' : '#ff7a7a'; x.fillRect(vx + 2, base - alto - 2, 1, alto + 4); x.fillRect(vx, base - alto, 5, alto);
        }
        x.fillStyle = '#0a1d15'; x.fillRect(0, 42, W, 10); x.fillStyle = '#ffd36b'; x.font = '7px monospace';
        x.fillText('MATE +5,2 %  ▲  √2 1,41  ▲  π 3,14  ▲  e 2,72  ▲  log 100 = 2  ▲  ', 4 - ((t / 40) % 220), 49); x.fillText('MATE +5,2 %  ▲  √2 1,41  ▲  π 3,14  ▲  e 2,72  ▲  log 100 = 2  ▲  ', 224 - ((t / 40) % 220), 49);
        return;
      }
      if (tipo === 'avenida') {
        x.fillStyle = '#fff6c8'; x.beginPath(); x.arc(170, 10, 6, 0, 7); x.fill();
        [[0, 20, 22], [24, 12, 18], [44, 24, 16], [64, 8, 24], [92, 18, 20], [114, 14, 18], [136, 22, 22], [160, 16, 32]].forEach(([bx, by, bw], k) => {
          x.fillStyle = ['#9fb8c8', '#b9c7d4', '#8fb0a8', '#a9b6cf'][k % 4]; x.fillRect(bx, by, bw, 44 - by);
          x.fillStyle = 'rgba(255,255,255,.55)'; for (let yy = by + 3; yy < 40; yy += 5) for (let xx = bx + 2; xx < bx + bw - 2; xx += 5) x.fillRect(xx, yy, 2, 2);
        });
        x.fillStyle = '#7c8a8f'; x.fillRect(0, 44, W, 8); x.fillStyle = '#f2f2e8'; for (let i = 0; i < W; i += 14) x.fillRect(i + ((t / 60) % 14), 47, 7, 1);
        for (let k = 0; k < 7; k++) { const u = ((t / 4000) + k / 7) % 1; billete(((k * 31 + 10) % W) + Math.sin(u * 9 + k) * 6, -4 + u * 50, Math.sin(u * 8 + k) * 0.8); }
        return;
      }
      // tesoro (cierre): cofre abierto que brilla, montones de monedas y lluvia de monedas que giran
      x.fillStyle = 'rgba(255,255,255,.35)'; for (let k = 0; k < 6; k++) { const a = k * Math.PI / 3 + t / 4000; x.beginPath(); x.moveTo(96, 34); x.lineTo(96 + Math.cos(a) * 120, 34 + Math.sin(a) * 120); x.lineTo(96 + Math.cos(a + 0.18) * 120, 34 + Math.sin(a + 0.18) * 120); x.closePath(); x.fill(); }
      x.fillStyle = '#7a5230'; x.fillRect(80, 30, 32, 14); x.fillStyle = '#b07a4a'; x.fillRect(81, 31, 30, 5); x.fillStyle = '#e0a800'; x.fillRect(94, 33, 4, 4);
      x.fillStyle = '#5c3c22'; x.fillRect(80, 22, 32, 6); x.fillStyle = '#f2c14e'; for (let i = 0; i < 9; i++) { x.beginPath(); x.arc(84 + i * 3.2, 30, 2.2, 0, 7); x.fill(); }
      pila(20, 5, 1); pila(32, 8, 2); pila(150, 7, 3); pila(162, 4, 4);
      for (let k = 0; k < 14; k++) { const u = ((t / 2500) + k / 14) % 1, mx = (k * 47) % W, my = -4 + u * 50, s = Math.abs(Math.cos(t / 200 + k)); x.fillStyle = '#f2c14e'; x.fillRect(Math.round(mx + 2 - 2 * s), Math.round(my), Math.max(1, Math.round(4 * s)), 4); }
      x.fillStyle = '#d9b26a'; x.fillRect(0, 44, W, 8);
      return;
    }
    if (tipo === 'selva' || tipo === 'volcan' || tipo === 'fosiles' || tipo === 'amanecer') {
      // piel «dino»: selva de noche con un volcán que humea y luciérnagas, volcán en erupción con bombas de lava en
      // parábola, corte de estratos con fósiles y, de cierre, el amanecer de la remontada con pterosaurios
      const cieloD = { selva: ['#0c1a16', '#1d3326'], volcan: ['#1a0e0c', '#3a1a12'], fosiles: ['#1a1410', '#2a2016'], amanecer: ['#2a1a3a', '#f08a5a'] }[tipo];
      const g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, cieloD[0]); g.addColorStop(1, cieloD[1]);
      x.fillStyle = g; x.fillRect(0, 0, W, H);
      const monte = (x0, x1, cima, base, c) => { x.fillStyle = c; x.beginPath(); x.moveTo(x0, base); x.lineTo((x0 + x1) / 2 - 6, cima); x.lineTo((x0 + x1) / 2 + 6, cima); x.lineTo(x1, base); x.closePath(); x.fill(); };
      const palma = (px, py, c) => { x.fillStyle = '#3a2a1c'; x.fillRect(px, py, 2, 44 - py); x.fillStyle = c; [[-8, 1], [-5, -1], [0, -2], [5, -1], [8, 1]].forEach(([dx, dy]) => { x.fillRect(px + Math.min(0, dx), py + dy, Math.abs(dx) + 2, 1); x.fillRect(px + dx, py + dy + 1, 2, 1); }); };
      if (tipo === 'selva') {
        estrellas.forEach(([ex, ey, k]) => { if (Math.sin(t / (700 + k * 200) + ex) > 0.4) { x.fillStyle = '#cfe8d8'; x.fillRect(ex, ey % 20, 1, 1); } });
        monte(110, 190, 12, 44, '#1f2a24'); x.fillStyle = '#e5534b'; x.fillRect(146, 12, 12, 1);
        for (let k = 0; k < 5; k++) { const u = ((t / 2600 + k / 5) % 1), r = 2 + u * 5; x.fillStyle = `rgba(150,150,140,${0.35 * (1 - u)})`; x.beginPath(); x.arc(152 + Math.sin(u * 6 + k) * 4, 10 - u * 12, r, 0, 7); x.fill(); }
        palma(20, 18, '#2f6b3e'); palma(70, 22, '#3a7a48'); palma(100, 16, '#2f6b3e');
        x.fillStyle = '#16301f'; x.fillRect(0, 44, W, 8); x.fillStyle = '#2f6b3e'; for (let i = 0; i < W; i += 6) x.fillRect(i, 43, 3, 1);
        for (let k = 0; k < 9; k++) { const fx = (k * 41 + Math.sin(t / 900 + k) * 8) % W, fy = 20 + (k * 13) % 20 + Math.sin(t / 700 + k * 2) * 3; if (Math.sin(t / 300 + k * 1.7) > 0) { x.fillStyle = '#d8ff7a'; x.fillRect(Math.round(fx), Math.round(fy), 1, 1); } }
        return;
      }
      if (tipo === 'volcan') {
        monte(40, 152, 10, 46, '#2a1a16'); monte(56, 136, 14, 46, '#3a2620');
        x.fillStyle = '#ff6b2a'; x.fillRect(90, 10, 12, 2);
        for (let i = 0; i < 4; i++) { x.fillStyle = i % 2 ? '#ff9f4a' : '#e5534b'; x.fillRect(93 + i * 2 - Math.round(i * 1.5), 12 + i * 8, 2, 8); }   // lava que baja
        for (let k = 0; k < 6; k++) {   // bombas de lava: cada una sigue una parábola (y = v t − g t²/2)
          const T = 1800 + k * 230, u = ((t + k * 400) % T) / T, vx = (k % 2 ? 1 : -1) * (12 + k * 5), bx = 96 + vx * u * 2, by = 10 - 34 * u + 40 * u * u;
          x.fillStyle = u < 0.5 ? '#ffe08a' : '#ff6b2a'; x.fillRect(Math.round(bx), Math.round(by), 2, 2);
        }
        x.fillStyle = '#1a100c'; x.fillRect(0, 46, W, 6); x.fillStyle = `rgba(255,120,40,${0.5 + 0.3 * Math.sin(t / 300)})`; for (let i = 0; i < W; i += 9) x.fillRect(i, 47 + (i % 3), 5, 1);
        return;
      }
      if (tipo === 'fosiles') {
        const capas = ['#4a3a2a', '#5a4632', '#6a5238', '#57442f', '#463626'];
        capas.forEach((c, k) => { x.fillStyle = c; for (let i = 0; i < W; i++) { const yy = 8 + k * 9 + Math.round(Math.sin(i / 19 + k) * 1.5); x.fillRect(i, yy, 1, 10); } });
        // esqueleto de un dino en la capa del medio: columna, costillas, cráneo y cola
        x.fillStyle = '#efe6d2'; for (let i = 0; i < 46; i++) x.fillRect(60 + i, 27 - Math.round(Math.sin(i / 14) * 3), 1, 1);
        for (let i = 0; i < 6; i++) x.fillRect(74 + i * 4, 27 - Math.round(Math.sin((14 + i * 4) / 14) * 3), 1, 6);
        x.fillRect(106, 22, 7, 4); x.fillRect(110, 26, 4, 2); x.fillStyle = '#463626'; x.fillRect(108, 23, 1, 1);
        x.fillStyle = '#efe6d2'; for (let k = 0; k < 2; k++) x.fillRect(80 + k * 16, 30, 1, 6);
        [[24, 18], [150, 36], [170, 14]].forEach(([ax, ay]) => { x.strokeStyle = '#d6c4a0'; x.lineWidth = 1; x.beginPath(); for (let a = 0; a < 12; a += 0.4) x.lineTo(ax + Math.cos(a) * a * 0.45, ay + Math.sin(a) * a * 0.45); x.stroke(); });   // amonitas
        const bx = 120 + Math.sin(t / 500) * 6; x.fillStyle = '#c8902a'; x.fillRect(Math.round(bx), 14, 2, 6); x.fillStyle = '#f2c14e'; x.fillRect(Math.round(bx) - 1, 20, 4, 2);   // brocha que limpia
        for (let k = 0; k < 4; k++) { const u = (t / 600 + k / 4) % 1; x.fillStyle = `rgba(230,210,170,${0.6 * (1 - u)})`; x.fillRect(Math.round(bx + (k - 1.5) * 3 * u * 3), Math.round(22 - u * 6), 1, 1); }
        return;
      }
      // amanecer (cierre): el sol sube detrás del valle y los pterosaurios cruzan; la manada celebra la remontada
      const sy = 40 - ((t / 120) % 22); x.fillStyle = '#ffd36b'; x.beginPath(); x.arc(96, sy, 10, 0, 7); x.fill();
      x.fillStyle = 'rgba(255,211,107,.18)'; x.beginPath(); x.arc(96, sy, 18, 0, 7); x.fill();
      monte(0, 90, 24, 46, '#5a2e4a'); monte(100, 192, 20, 46, '#4a2440');
      for (let k = 0; k < 3; k++) { const px = ((t / 30 + k * 70) % (W + 30)) - 15, py = 10 + k * 6 + Math.sin(t / 400 + k) * 2, al = Math.floor(t / 200 + k) % 2; x.fillStyle = '#2a1a3a'; x.fillRect(Math.round(px), Math.round(py), 2, 1); x.fillRect(Math.round(px) - 3, Math.round(py) - al, 3, 1); x.fillRect(Math.round(px) + 2, Math.round(py) - al, 3, 1); }
      x.fillStyle = '#2a3a22'; x.fillRect(0, 44, W, 8); x.fillStyle = '#3e5a30'; for (let i = 0; i < W; i += 6) x.fillRect(i, 44, 3, 1);
      return;
    }
    if (tipo === 'sondeo' || tipo === 'zapata' || tipo === 'talud' || tipo === 'edificio') {
      // piel «suelo»: sondeo con trípode y el martillo del SPT que cae y cuenta golpes, zapata cuyo bulbo de presiones
      // (isóbaras de Boussinesq) se dibuja de afuera hacia adentro, talud con estratos y piedritas que ruedan y, de
      // cierre, el edificio terminado al atardecer sobre el perfil de suelo
      const cieloS = { sondeo: ['#141a26', '#2a2a3a'], zapata: ['#141a26', '#2a2a3a'], talud: ['#1a1622', '#3a2a30'], edificio: ['#2a1a3a', '#f0965a'] }[tipo];
      const g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, cieloS[0]); g.addColorStop(1, cieloS[1]);
      x.fillStyle = g; x.fillRect(0, 0, W, H);
      const capas = (y0, cols) => cols.forEach((c, k) => { x.fillStyle = c; for (let i = 0; i < W; i++) x.fillRect(i, y0 + k * 4 + Math.round(Math.sin(i / 17 + k) * 0.8), 1, 5); });
      const suelo = ['#4f8a3a', '#7a5230', '#8a6a42', '#a0784a', '#6a5a4a', '#565b68'];
      if (tipo === 'sondeo') {
        estrellas.forEach(([ex, ey, k]) => { if (Math.sin(t / (700 + k * 200) + ex) > 0.4) { x.fillStyle = '#e8e0d0'; x.fillRect(ex, ey % 18, 1, 1); } });
        capas(26, suelo);
        x.fillStyle = '#c8902a'; for (let i = 0; i < 20; i++) { x.fillRect(84 + Math.round(i * 0.6), 6 + i, 1, 1); x.fillRect(108 - Math.round(i * 0.6), 6 + i, 1, 1); }   // trípode
        x.fillRect(95, 4, 3, 2);
        x.fillStyle = '#cfd6e4'; x.fillRect(95, 6, 2, 46);   // varilla de perforación
        const ciclo = (t / 700) % 1, ym = 8 + Math.round(12 * Math.min(1, ciclo * ciclo * 4));   // martillo de 63,5 kg que cae
        x.fillStyle = '#e5534b'; x.fillRect(92, ym, 8, 5);
        if (ciclo > 0.5 && ciclo < 0.6) { x.fillStyle = '#ffe08a'; x.fillRect(90, 25, 12, 1); }
        const golpes = Math.floor(t / 700) % 30 + 1; x.fillStyle = '#f2c14e'; x.font = '6px monospace'; x.fillText('N=' + golpes, 112, 14);
        return;
      }
      if (tipo === 'zapata') {
        capas(24, suelo);
        x.fillStyle = '#9a9ea8'; x.fillRect(86, 20, 20, 5); x.fillRect(93, 2, 6, 18);   // zapata y columna
        const u = (t / 3000) % 1;
        [0.9, 0.6, 0.4, 0.2, 0.1].forEach((iso, k) => {   // isóbaras: bulbos cada vez más grandes para σz/q menores
          if (u * 5 < k) return;
          x.strokeStyle = `rgba(255,${180 + k * 15},90,${0.9 - k * 0.12})`; x.lineWidth = 1;
          x.beginPath(); x.ellipse(96, 25, 6 + k * 7, 4 + k * 5.5, 0, 0, Math.PI); x.stroke();
        });
        x.fillStyle = '#f2c14e'; x.font = '5px monospace'; x.fillText('σz', 132, 40);
        return;
      }
      if (tipo === 'talud') {
        x.fillStyle = '#2a2230'; x.beginPath(); x.moveTo(0, 14); x.lineTo(60, 14); x.lineTo(130, 46); x.lineTo(0, 46); x.closePath(); x.fill();
        ['#7a5230', '#8a6a42', '#a0784a', '#6a5a4a'].forEach((c, k) => { x.fillStyle = c; x.beginPath(); x.moveTo(0, 14 + k * 8); x.lineTo(60 + k * 17.5, 14 + k * 8); x.lineTo(60 + (k + 1) * 17.5, 22 + k * 8); x.lineTo(0, 22 + k * 8); x.closePath(); x.fill(); });
        x.fillStyle = '#4f8a3a'; x.fillRect(0, 13, 60, 2);
        for (let k = 0; k < 3; k++) { const v = ((t / 1800) + k / 3) % 1, px = 60 + v * 70, py = 14 + v * 32 - Math.abs(Math.sin(v * 18)) * 2; x.fillStyle = '#8b8f9c'; x.fillRect(Math.round(px), Math.round(py) - 2, 3, 2); }
        x.fillStyle = '#3a2e22'; x.fillRect(0, 46, W, 6);
        return;
      }
      // edificio (cierre): la obra terminada sobre los estratos, con ventanas que se encienden al atardecer
      x.fillStyle = '#ffd36b'; x.beginPath(); x.arc(150, 20, 9, 0, 7); x.fill();
      capas(36, suelo.slice(0, 4));
      x.fillStyle = '#3a3048'; x.fillRect(70, 6, 36, 30); x.fillRect(110, 16, 20, 20);
      for (let i = 0; i < 5; i++) for (let j = 0; j < 6; j++) { x.fillStyle = Math.sin(t / 900 + i * 3 + j) > 0 ? '#ffe08a' : '#5a4a68'; x.fillRect(74 + i * 6, 9 + j * 4, 3, 2); }
      x.fillStyle = '#9a9ea8'; x.fillRect(72, 36, 6, 6); x.fillRect(98, 36, 6, 6);   // pilotes
      return;
    }
    if (tipo === 'canal' || tipo === 'rio' || tipo === 'vertedero' || tipo === 'cascada') {
      // piel «rio»: canal trapezoidal de concreto con compuerta y agua que corre (las líneas de flujo van más rápido en
      // el centro, como el perfil de velocidad), río de montaña con piedras y remolinos, vertedero con resalto hidráulico
      // (flujo rápido que salta a lento) y, de cierre, una cascada con arcoíris al atardecer
      const cieloR = { canal: ['#0c1a2a', '#2a3a5a'], rio: ['#0a1622', '#1c3248'], vertedero: ['#101626', '#2a2440'], cascada: ['#2a2048', '#f0a070'] }[tipo];
      const g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, cieloR[0]); g.addColorStop(1, cieloR[1]);
      x.fillStyle = g; x.fillRect(0, 0, W, H);
      const monte = (x0, x1, cima, base, c) => { x.fillStyle = c; x.beginPath(); x.moveTo(x0, base); x.lineTo((x0 + x1) / 2 - 8, cima); x.lineTo((x0 + x1) / 2 + 8, cima); x.lineTo(x1, base); x.closePath(); x.fill(); };
      const flujo = (y0, y1, vel, c) => { for (let k = 0; k < 14; k++) { const yy = y0 + (k % 4) * (y1 - y0) / 4, cen = 1 - Math.abs((yy - (y0 + y1) / 2) / ((y1 - y0) / 2 + 1)), v = vel * (0.4 + 0.6 * cen), px = ((t / 1000) * v + k * 37) % (W + 12) - 6; x.fillStyle = c; x.fillRect(Math.round(px), Math.round(yy), 4 + Math.round(3 * cen), 1); } };
      if (tipo === 'canal') {
        estrellas.forEach(([ex, ey, k]) => { if (Math.sin(t / (700 + k * 200) + ex) > 0.4) { x.fillStyle = '#d8ecff'; x.fillRect(ex, ey % 16, 1, 1); } });
        monte(0, 80, 14, 30, '#18283a'); monte(110, 192, 10, 30, '#1c2e42');
        x.fillStyle = '#8b8f9c'; x.beginPath(); x.moveTo(0, 30); x.lineTo(W, 30); x.lineTo(W, 52); x.lineTo(0, 52); x.closePath(); x.fill();   // taludes de concreto
        x.fillStyle = '#2f6fa8'; x.beginPath(); x.moveTo(0, 34); x.lineTo(W, 34); x.lineTo(W, 50); x.lineTo(0, 50); x.closePath(); x.fill();   // lámina de agua
        x.fillStyle = '#3f8fc8'; x.fillRect(0, 34, W, 2);
        flujo(37, 48, 60, '#bfe8ff');
        x.fillStyle = '#565b68'; x.fillRect(140, 18, 3, 32); x.fillRect(158, 18, 3, 32); x.fillStyle = '#c8902a'; x.fillRect(143, 20 + Math.round(Math.sin(t / 1500) * 2), 15, 22);   // compuerta que sube y baja
        x.fillStyle = '#e5534b'; x.fillRect(148, 14, 5, 3);
        return;
      }
      if (tipo === 'rio') {
        monte(0, 100, 6, 30, '#1a2c3e'); monte(80, 192, 10, 30, '#22384e'); x.fillStyle = '#e8f2ff'; x.fillRect(44, 6, 16, 2); x.fillRect(132, 10, 12, 2);
        x.fillStyle = '#2a4a3a'; x.fillRect(0, 28, W, 6); for (let i = 0; i < W; i += 7) { x.fillStyle = '#3f7a4a'; x.fillRect(i, 27, 2, 2); }
        x.fillStyle = '#245f8a'; x.fillRect(0, 34, W, 18); flujo(36, 50, 80, '#a8dcff');
        [[40, 42], [96, 46], [150, 40]].forEach(([rx, ry], k) => { x.fillStyle = '#6a6f7c'; x.fillRect(rx, ry, 8, 4); x.fillStyle = '#e8f6ff'; const a = t / 300 + k; x.fillRect(rx + 9 + Math.round(Math.cos(a) * 3), ry + 1 + Math.round(Math.sin(a) * 2), 1, 1); x.fillRect(rx + 9 + Math.round(Math.cos(a + 3) * 3), ry + 1 + Math.round(Math.sin(a + 3) * 2), 1, 1); });   // remolinos detrás de las piedras
        return;
      }
      if (tipo === 'vertedero') {
        x.fillStyle = '#5a5f6c'; x.fillRect(60, 22, 8, 30);   // muro del vertedero
        x.fillStyle = '#2f6fa8'; x.fillRect(0, 22, 60, 30); x.fillStyle = '#3f8fc8'; x.fillRect(0, 22, 60, 1);   // embalse arriba
        x.fillStyle = '#3f8fc8'; for (let i = 0; i < 20; i++) x.fillRect(68 + i, 22 + Math.round(i * i * 0.07), 1, 30);   // lámina que cae
        x.fillStyle = '#2f6fa8'; x.fillRect(88, 46, 30, 6);   // flujo rápido y poco profundo (supercrítico)
        for (let i = 0; i < 16; i++) { const yy = 46 - Math.round(12 * (1 - Math.exp(-i / 4))); x.fillStyle = '#2f6fa8'; x.fillRect(118 + i, yy, 1, 52 - yy); }   // el resalto
        x.fillStyle = '#2f6fa8'; x.fillRect(134, 34, W - 134, 18);   // flujo lento y profundo (subcrítico)
        for (let k = 0; k < 10; k++) { const u = (t / 400 + k / 10) % 1; x.fillStyle = `rgba(240,250,255,${0.8 * (1 - u)})`; x.fillRect(118 + (k * 5) % 16, 34 - Math.round(u * 6) + (k % 3), 2, 1); }   // espuma del resalto
        flujo(47, 51, 140, '#bfe8ff'); x.save(); x.beginPath(); x.rect(134, 34, W - 134, 18); x.clip(); flujo(36, 50, 35, '#a8dcff'); x.restore();
        return;
      }
      // cascada (cierre): el sol baja, el agua cae y el arcoíris aparece en la neblina
      x.fillStyle = '#ffd36b'; x.beginPath(); x.arc(150, 30, 9, 0, 7); x.fill();
      monte(0, 110, 8, 46, '#3a2a4a'); x.fillStyle = '#4a3a5a'; x.fillRect(70, 8, 20, 38);
      x.fillStyle = '#9fd8ff'; for (let i = 0; i < 12; i++) { const yy = (t / 25 + i * 4) % 38; x.fillRect(74 + (i % 3) * 4, 8 + yy, 2, 4); }
      ['#ff6b6b', '#ffb36b', '#ffe36b', '#7fe0a6', '#6bb8ff', '#a98bff'].forEach((c, k) => { x.strokeStyle = c; x.globalAlpha = 0.45 + 0.15 * Math.sin(t / 600); x.lineWidth = 1; x.beginPath(); x.arc(80, 52, 30 - k, Math.PI * 1.1, Math.PI * 1.9); x.stroke(); });
      x.globalAlpha = 1;
      x.fillStyle = '#245f8a'; x.fillRect(0, 46, W, 6); for (let k = 0; k < 8; k++) { const u = (t / 500 + k / 8) % 1; x.fillStyle = `rgba(230,245,255,${0.7 * (1 - u)})`; x.fillRect(70 + k * 3, 46 - Math.round(u * 5), 2, 1); }
      return;
    }
    if (tipo === 'fabrica' || tipo === 'pcb' || tipo === 'engranes' || tipo === 'neon') {
      // piel «mecatronica»: celda robótica con banda transportadora, placa de circuito con pulsos que viajan, tren de
      // engranes que giran engranados (ω₁r₁ = ω₂r₂) con una polea de Atwood, y escenario de neón con osciloscopio (cierre)
      const cieloM = { fabrica: ['#0a1016', '#14202a'], pcb: ['#06140e', '#0b2418'], engranes: ['#0b0f18', '#18202e'], neon: ['#0c0820', '#1d1240'] }[tipo];
      const g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, cieloM[0]); g.addColorStop(1, cieloM[1]);
      x.fillStyle = g; x.fillRect(0, 0, W, H);
      const linea = (x1, y1, x2, y2, c, gr) => { x.fillStyle = c; const n = Math.max(Math.abs(x2 - x1), Math.abs(y2 - y1)) || 1; for (let k = 0; k <= n; k++) x.fillRect(Math.round(x1 + (x2 - x1) * k / n), Math.round(y1 + (y2 - y1) * k / n), gr || 1, gr || 1); };
      const rueda = (cx, cy, r, n, ang, c, c2) => {
        x.fillStyle = c; x.beginPath();
        for (let i = 0; i < n * 2; i++) { const a = ang + i * Math.PI / n, rr = i % 2 ? r - 2 : r; x.lineTo(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr); }
        x.closePath(); x.fill(); x.fillStyle = c2; x.beginPath(); x.arc(cx, cy, Math.max(2, r * 0.35), 0, 7); x.fill();
        x.fillStyle = '#3ee8ff'; x.fillRect(Math.round(cx + Math.cos(ang) * (r - 4)), Math.round(cy + Math.sin(ang) * (r - 4)), 2, 2);   // marca en el borde
      };
      if (tipo === 'fabrica') {
        x.fillStyle = '#16222e'; for (let i = 0; i < W; i += 24) x.fillRect(i, 0, 1, 40);
        // banda transportadora con cajas
        x.fillStyle = '#26323e'; x.fillRect(0, 38, W, 6); x.fillStyle = '#3a4858'; for (let i = -(Math.floor(t / 40) % 8); i < W; i += 8) x.fillRect(i, 39, 4, 1);
        x.fillStyle = '#1a222c'; for (let i = 6; i < W; i += 16) { x.beginPath(); x.arc(i, 44, 2, 0, 7); x.fill(); }
        for (let k = 0; k < 4; k++) { const bx = ((t / 40 + k * 52) % (W + 20)) - 20; x.fillStyle = '#c98e56'; x.fillRect(Math.round(bx), 31, 10, 7); x.fillStyle = '#a06a3a'; x.fillRect(Math.round(bx), 33, 10, 1); }
        // brazo robótico de dos eslabones (base fija, hombro y codo que giran)
        const bx0 = 96, by0 = 30, a1 = -1.2 + Math.sin(t / 900) * 0.6, a2 = 0.9 + Math.sin(t / 650) * 0.7;
        const ex1 = bx0 + Math.cos(a1) * 14, ey1 = by0 + Math.sin(a1) * 14, ex2 = ex1 + Math.cos(a1 + a2) * 12, ey2 = ey1 + Math.sin(a1 + a2) * 12;
        x.fillStyle = '#565b68'; x.fillRect(bx0 - 5, by0, 10, 8); x.fillStyle = '#f08a3c'; x.fillRect(bx0 - 3, by0 - 2, 6, 3);
        linea(bx0, by0, ex1, ey1, '#f08a3c', 2); linea(ex1, ey1, ex2, ey2, '#f2a65e', 2);
        x.fillStyle = '#cfd6e4'; x.fillRect(Math.round(ex1) - 1, Math.round(ey1) - 1, 3, 3); x.fillRect(Math.round(ex2) - 2, Math.round(ey2), 2, 3); x.fillRect(Math.round(ex2) + 1, Math.round(ey2), 2, 3);
        // torreta de señal y sensores que parpadean
        x.fillStyle = '#565b68'; x.fillRect(176, 10, 2, 28); const on = Math.floor(t / 400) % 3;
        ['#39ff9f', '#ffb347', '#ff4d6d'].forEach((c, k) => { x.fillStyle = on === k ? c : '#2a2f3d'; x.fillRect(174, 4 + k * 3, 6, 3); });
        [[20, 12], [40, 18], [150, 14]].forEach(([sx, sy], k) => { x.fillStyle = Math.sin(t / 300 + k * 2) > 0 ? '#3ee8ff' : '#1a4a56'; x.fillRect(sx, sy, 2, 2); });
        x.fillStyle = '#121a22'; x.fillRect(0, 46, W, 6);
        return;
      }
      if (tipo === 'pcb') {
        // placa verde: pistas, pads, chips y pulsos de corriente que recorren las pistas
        const pistas = [[[0, 10], [40, 10], [52, 22], [120, 22]], [[0, 36], [30, 36], [44, 26], [44, 18]], [[120, 22], [150, 22], [162, 10], [W, 10]], [[80, 52], [80, 40], [130, 40], [140, 30], [W, 30]], [[60, 0], [60, 14], [100, 14]]];
        pistas.forEach(p => { for (let i = 0; i < p.length - 1; i++) linea(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], '#1f6b45'); });
        pistas.forEach((p, k) => {
          const segs = []; let L = 0; for (let i = 0; i < p.length - 1; i++) { const d = Math.hypot(p[i + 1][0] - p[i][0], p[i + 1][1] - p[i][1]); segs.push([p[i], p[i + 1], d]); L += d; }
          let s = ((t / 25 + k * 37) % L);
          for (const [a, b, d] of segs) { if (s <= d) { const u = s / d; x.fillStyle = '#3ee8ff'; x.fillRect(Math.round(a[0] + (b[0] - a[0]) * u) - 1, Math.round(a[1] + (b[1] - a[1]) * u) - 1, 3, 3); break; } s -= d; }
        });
        [[56, 16, 22, 12], [124, 26, 14, 10]].forEach(([cx, cy, w, h]) => { x.fillStyle = '#10141a'; x.fillRect(cx, cy, w, h); x.fillStyle = '#cfd6e4'; for (let i = cx + 2; i < cx + w - 1; i += 3) { x.fillRect(i, cy - 2, 1, 2); x.fillRect(i, cy + h, 1, 2); } x.fillStyle = '#2a2f3d'; x.fillRect(cx + 1, cy + 1, 3, 1); });
        [[40, 10], [120, 22], [44, 18], [130, 40], [100, 14]].forEach(([px, py]) => { x.fillStyle = '#d9b44a'; x.fillRect(px - 1, py - 1, 3, 3); });
        // resistencia y LED que parpadea
        x.fillStyle = '#d8c39a'; x.fillRect(150, 40, 10, 4); x.fillStyle = '#a83232'; x.fillRect(152, 40, 1, 4); x.fillStyle = '#6d4aa3'; x.fillRect(155, 40, 1, 4); x.fillStyle = '#f2c14e'; x.fillRect(157, 40, 1, 4);
        const led = Math.sin(t / 250) > 0; x.fillStyle = led ? '#39ff9f' : '#1a5a3a'; x.fillRect(20, 44, 4, 4); if (led) { x.fillStyle = 'rgba(57,255,159,.18)'; x.fillRect(16, 40, 12, 12); }
        return;
      }
      if (tipo === 'engranes') {
        // tren de engranes: el grande gira lento y el pequeño rápido (misma rapidez en el borde)
        x.fillStyle = '#141b28'; for (let i = 0; i < W; i += 8) for (let j = 0; j < H; j += 8) x.fillRect(i, j, 1, 1);
        const w1 = t / 1400;
        rueda(60, 28, 18, 12, w1, '#8b8f9c', '#2a2f3d');
        rueda(60 + 18 + 9, 28, 9, 6, -w1 * 2 + Math.PI / 6, '#f08a3c', '#2a2f3d');
        rueda(60 + 27 + 12, 15, 6, 4, w1 * 3, '#3ee8ff', '#0b0f18');
        // polea con cuerda y dos bloques que suben y bajan (máquina de Atwood)
        const py = 14 + Math.round((Math.sin(t / 1100) + 1) * 8);
        x.fillStyle = '#cfd6e4'; x.beginPath(); x.arc(150, 8, 6, 0, 7); x.fill(); x.fillStyle = '#2a2f3d'; x.beginPath(); x.arc(150, 8, 2, 0, 7); x.fill();
        x.fillStyle = '#9aa3b5'; x.fillRect(144, 8, 1, py); x.fillRect(156, 8, 1, 38 - py);
        x.fillStyle = '#39ff9f'; x.fillRect(140, 8 + py, 9, 7); x.fillStyle = '#ff5fd2'; x.fillRect(152, 46 - py, 9, 7);
        x.fillStyle = '#565b68'; x.fillRect(130, 0, 40, 2);
        return;
      }
      // neon (cierre): reflectores, osciloscopio con onda que corre y ecualizador
      const cols = ['#3ee8ff', '#39ff9f', '#ff5fd2', '#ffb347'];
      cols.forEach((c, k) => { const a = Math.sin(t / (900 + k * 170) + k * 1.6) * 0.8; x.globalAlpha = 0.13; x.fillStyle = c; x.beginPath(); x.moveTo(30 + k * 44, 0); x.lineTo(30 + k * 44 + Math.tan(a - 0.12) * 46, 46); x.lineTo(30 + k * 44 + Math.tan(a + 0.12) * 46, 46); x.closePath(); x.fill(); x.globalAlpha = 1; });
      x.fillStyle = '#0a1a14'; x.fillRect(62, 8, 68, 26); x.fillStyle = '#1f6b45'; for (let i = 62; i < 130; i += 8) x.fillRect(i, 8, 1, 26); for (let j = 8; j < 34; j += 6) x.fillRect(62, j, 68, 1);
      for (let i = 0; i < 68; i++) { x.fillStyle = '#39ff9f'; x.fillRect(62 + i, Math.round(21 + 9 * Math.sin(i / 6 - t / 200) * Math.cos(i / 23)), 1, 1); }
      x.strokeStyle = '#565b68'; x.strokeRect(61.5, 7.5, 69, 27);
      [[4, 0], [176, 1]].forEach(([bx, s0]) => { for (let i = 0; i < 4; i++) { const h = 4 + Math.round((Math.sin(t / 160 + i * 1.3 + s0 * 2) + 1) * 9); x.fillStyle = cols[i]; x.fillRect(bx + i * 3, 44 - h, 2, h); } });
      for (let i = 0; i < W; i += 12) { const on = (Math.floor(t / 400) + i / 12) % 4; x.fillStyle = cols[on]; x.globalAlpha = 0.6; x.fillRect(i, 44, 11, 8); x.globalAlpha = 1; }
      return;
    }
    if (tipo === 'banco' || tipo === 'pluma' || tipo === 'tuberia' || tipo === 'termografia') {
      // piel «termico»: banco de pruebas con tubo aleteado, aire en flujo cruzado, gas caliente por dentro, manómetro y
      // pantalla de lectura; placa vertical y cilindro calientes con la pluma de convección libre; tubo transparente con
      // el perfil parabólico de velocidad y el fluido que se calienta a lo largo; cierre en la cámara termográfica
      const cieloT = { banco: ['#0e1116', '#1a1f27'], pluma: ['#120d10', '#24161a'], tuberia: ['#0b1118', '#142030'], termografia: ['#05060a', '#0d0f16'] }[tipo];
      const g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, cieloT[0]); g.addColorStop(1, cieloT[1]);
      x.fillStyle = g; x.fillRect(0, 0, W, H);
      const calor = v => { v = Math.max(0, Math.min(1, v)); const c = [[20, 30, 90], [40, 120, 230], [60, 220, 200], [120, 240, 90], [255, 220, 60], [255, 130, 40], [230, 40, 40], [255, 245, 235]];
        const f = v * (c.length - 1), i = Math.min(c.length - 2, Math.floor(f)), u = f - i; return `rgb(${c[i].map((a, k) => Math.round(a + (c[i + 1][k] - a) * u)).join(',')})`; };
      if (tipo === 'banco') {
        x.fillStyle = '#161b22'; for (let i = 0; i < W; i += 10) x.fillRect(i, 0, 1, 46); for (let j = 0; j < 46; j += 10) x.fillRect(0, j, W, 1);
        // aire frío en flujo cruzado (rayitas azules que pasan por encima y por debajo del tubo)
        for (let k = 0; k < 14; k++) { const yy = [6, 11, 41, 44][k % 4], xx = ((t / 18 + k * 29) % (W + 20)) - 10; x.fillStyle = 'rgba(94,200,255,.55)'; x.fillRect(Math.round(xx), yy, 6, 1); }
        // tubo aleteado: aletas de aluminio y el gas caliente que corre por dentro y se enfría
        for (let ax = 30; ax <= 160; ax += 6) { x.fillStyle = '#9aa3b5'; x.fillRect(ax, 16, 2, 20); x.fillStyle = '#6f7787'; x.fillRect(ax + 1, 16, 1, 20); }
        x.fillStyle = '#565b68'; x.fillRect(20, 22, 150, 8);
        for (let ax = 20; ax < 170; ax += 2) { x.fillStyle = calor(0.9 - 0.35 * (ax - 20) / 150); x.globalAlpha = 0.85; x.fillRect(ax, 24, 2, 4); } x.globalAlpha = 1;
        for (let k = 0; k < 8; k++) { const px = 20 + ((t / 14 + k * 19) % 150); x.fillStyle = '#fff1c8'; x.fillRect(Math.round(px), 25 + (k % 2), 2, 1); }
        // manómetro con aguja que tiembla y pantalla con la lectura de la termocupla
        x.fillStyle = '#cfd6e4'; x.beginPath(); x.arc(10, 12, 7, 0, 7); x.fill(); x.fillStyle = '#0b0d12'; x.beginPath(); x.arc(10, 12, 6, 0, 7); x.fill();
        const an = -0.8 + Math.sin(t / 300) * 0.15; x.strokeStyle = '#ff5a4a'; x.lineWidth = 1; x.beginPath(); x.moveTo(10, 12); x.lineTo(10 + Math.cos(an) * 5, 12 + Math.sin(an) * 5); x.stroke();
        x.fillStyle = '#565b68'; x.fillRect(9, 19, 2, 4);
        x.fillStyle = '#0a140e'; x.fillRect(150, 2, 38, 12); x.strokeStyle = '#3d4552'; x.strokeRect(149.5, 1.5, 39, 13);
        x.fillStyle = '#5cf29a'; x.font = '8px monospace'; x.textAlign = 'left'; x.fillText((170 - 2 * Math.abs(Math.sin(t / 1500))).toFixed(1) + '°C', 152, 11);
        x.fillStyle = '#ffbf47'; x.fillRect(168, 14, 1, 10); x.fillRect(168, 23, 4, 1);
        x.fillStyle = '#1b2029'; x.fillRect(0, 46, W, 6);
        return;
      }
      if (tipo === 'pluma') {
        // placa vertical caliente: la capa límite crece hacia arriba (δ ∝ x^¼) y el aire sube pegado a ella
        const brillo = 0.75 + 0.1 * Math.sin(t / 400);
        for (let yy = 4; yy < 46; yy++) { x.fillStyle = calor(brillo - 0.1 * (46 - yy) / 42); x.fillRect(36, yy, 4, 1); }
        for (let k = 0; k < 26; k++) { const u = ((t / 2600 + k / 26) % 1), yy = 46 - u * 46, d = 2 + 7 * Math.pow(Math.max(0.01, 46 - yy) / 46, 0.25);
          x.fillStyle = calor(0.75 - 0.5 * ((k % 5) / 5) - 0.2 * u); x.globalAlpha = 0.9 - 0.5 * u; x.fillRect(Math.round(40 + d * ((k % 5) + 1) / 5), Math.round(yy), 1, 2); }
        x.globalAlpha = 1;
        // cilindro horizontal caliente y su pluma que se balancea
        x.fillStyle = calor(0.8 + 0.08 * Math.sin(t / 350)); x.beginPath(); x.arc(128, 36, 7, 0, 7); x.fill(); x.fillStyle = 'rgba(255,255,255,.25)'; x.beginPath(); x.arc(126, 34, 2, 0, 7); x.fill();
        for (let k = 0; k < 30; k++) { const u = ((t / 2200 + k / 30) % 1), yy = 28 - u * 30, sw = Math.sin(t / 700 + u * 5) * 4 * u, ancho = 2 + u * 10;
          x.fillStyle = calor(0.7 - 0.5 * u); x.globalAlpha = 0.85 - 0.7 * u; x.fillRect(Math.round(128 + sw + ((k % 7) - 3) / 3 * ancho), Math.round(yy), 2, 1); }
        x.globalAlpha = 1;
        // aire frío que baja lejos (la recirculación) y el piso del laboratorio
        for (let k = 0; k < 10; k++) { const u = ((t / 4000 + k / 10) % 1); x.fillStyle = 'rgba(94,200,255,.5)'; x.fillRect(176 + (k % 3) * 4, Math.round(4 + u * 40), 1, 2); x.fillRect(84 + (k % 2) * 4, Math.round(4 + u * 40), 1, 2); }
        x.fillStyle = '#21181a'; x.fillRect(0, 46, W, 6); x.fillStyle = '#ffbf47'; x.font = '7px monospace'; x.textAlign = 'left'; x.fillText('Ra', 150, 12); x.fillText('Gr·Pr', 150, 20);
        return;
      }
      if (tipo === 'tuberia') {
        // tubo con resistencia enrollada: el fluido entra frío (azul) y sale caliente (rojo); perfil u(r) = 2u_m(1 − r²/R²)
        const y0 = 14, y1 = 38, yc = (y0 + y1) / 2, R = (y1 - y0) / 2;
        for (let xx = 0; xx < W; xx += 2) { x.fillStyle = calor(0.2 + 0.55 * xx / W); x.globalAlpha = 0.35; x.fillRect(xx, y0, 2, y1 - y0); } x.globalAlpha = 1;
        x.fillStyle = '#cfd6e4'; x.fillRect(0, y0 - 2, W, 2); x.fillRect(0, y1, W, 2);
        for (let xx = 0; xx < W; xx += 6) { x.fillStyle = Math.sin(t / 200 + xx / 9) > 0 ? '#ff8a33' : '#a8501c'; x.fillRect(xx, y0 - 5, 4, 2); x.fillRect(xx + 3, y1 + 3, 4, 2); }
        for (let k = 0; k < 36; k++) { const r = ((k * 7) % 11) / 10 * 2 - 1, v = 1 - r * r, xx = ((t / 10 * (0.25 + v) + k * 37) % (W + 4)) - 2;
          x.fillStyle = calor(0.2 + 0.6 * xx / W); x.fillRect(Math.round(xx), Math.round(yc + r * (R - 1)), 2, 1); }
        [40, 140].forEach(px => { x.fillStyle = '#f1ede6'; x.fillRect(px, y0, 1, y1 - y0); for (let j = y0 + 1; j < y1; j += 2) { const r = (j - yc) / R, L = Math.round(14 * (1 - r * r)); x.fillStyle = 'rgba(241,237,230,.75)'; x.fillRect(px, j, L, 1); } });
        x.fillStyle = '#5ec8ff'; x.font = '7px monospace'; x.textAlign = 'left'; x.fillText('T_m,i', 4, 9); x.fillStyle = '#ff5a4a'; x.fillText('T_m,o', 160, 9);
        x.fillStyle = '#121a26'; x.fillRect(0, 46, W, 6);
        return;
      }
      // termografía (cierre): mapa de calor que respira, mira de la cámara que barre y escala de colores
      for (let i = 0; i < W; i += 4) for (let j = 0; j < 46; j += 4) {
        const v = 0.5 + 0.18 * Math.sin(i / 11 + t / 700) + 0.16 * Math.cos(j / 6 - t / 900) + 0.14 * Math.sin((i + j) / 13 + t / 500) - 0.12 * Math.abs(i - 96) / 96;
        x.fillStyle = calor(v); x.fillRect(i, j, 4, 4); }
      const mx = 96 + Math.sin(t / 1300) * 70, my = 22 + Math.cos(t / 1100) * 12;
      x.strokeStyle = '#ffffff'; x.lineWidth = 1; x.strokeRect(Math.round(mx) - 5.5, Math.round(my) - 5.5, 11, 11); x.fillStyle = '#ffffff'; x.fillRect(Math.round(mx) - 9, Math.round(my), 4, 1); x.fillRect(Math.round(mx) + 6, Math.round(my), 4, 1);
      for (let i = 0; i < W; i++) { x.fillStyle = calor(i / W); x.fillRect(i, 46, 1, 6); }
      return;
    }
    if (tipo === 'sakura' || tipo === 'azotea' || tipo === 'ciudad' || tipo === 'torneo') {
      // piel «anime»: camino de cerezos de noche con un portal rojo y pétalos que caen, azotea del colegio al atardecer
      // con nubes que pasan, ciudad de noche con letreros de neón y un tren sobre el puente; de cierre (y arena de los
      // jefes), el estadio del torneo con aura, rayos y el público con luces
      const cieloN = { sakura: ['#140f2a', '#3a2350'], azotea: ['#2a1f5a', '#ff8a5c'], ciudad: ['#070a1c', '#1c1640'], torneo: ['#12061e', '#3a0f2e'] }[tipo];
      const g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, cieloN[0]); g.addColorStop(1, cieloN[1]);
      x.fillStyle = g; x.fillRect(0, 0, W, H);
      const petalos = (n, c) => { for (let k = 0; k < n; k++) { const px = ((k * 37 + t / (28 + (k % 5) * 6) + Math.sin(t / 700 + k) * 6) % (W + 10)) - 5, py = ((k * 19 + t / (40 + (k % 3) * 10)) % 50);
        x.fillStyle = c || (k % 3 ? '#ffb7cf' : '#ffd6e4'); x.fillRect(Math.round(px), Math.round(py), 2, 1); x.fillRect(Math.round(px) + 1, Math.round(py) + 1, 1, 1); } };
      if (tipo === 'sakura') {
        estrellas.forEach(([ex, ey, k]) => { if (Math.sin(t / 600 + ex) > 0.3 - k * 0.3) { x.fillStyle = '#e9e2f8'; x.fillRect(ex, ey % 20, 1, 1); } });
        x.fillStyle = '#fff3d6'; x.beginPath(); x.arc(30, 10, 6, 0, 7); x.fill();
        // portal rojo al fondo, al final del camino
        x.fillStyle = '#c0392b'; x.fillRect(84, 18, 3, 26); x.fillRect(105, 18, 3, 26); x.fillRect(80, 16, 32, 3); x.fillRect(83, 21, 26, 2); x.fillStyle = '#7a1f17'; x.fillRect(80, 15, 32, 1);
        // cerezos a los lados: tronco y copa de flores
        [[22, 26], [150, 22], [178, 30]].forEach(([cx, cy]) => { x.fillStyle = '#4a2a2a'; x.fillRect(cx - 1, cy, 3, 44 - cy);
          [[0, 0, 11], [-8, 3, 8], [8, 4, 8], [0, -6, 7]].forEach(([dx, dy, r]) => { x.fillStyle = '#e88aaa'; x.beginPath(); x.arc(cx + dx, cy + dy, r, 0, 7); x.fill(); x.fillStyle = '#ffb7cf'; x.beginPath(); x.arc(cx + dx - 2, cy + dy - 2, r * 0.6, 0, 7); x.fill(); }); });
        // camino de piedra
        x.fillStyle = '#2a2140'; x.fillRect(0, 44, W, 8); x.fillStyle = '#3d3258'; for (let i = 0; i < W; i += 10) x.fillRect(i, 45, 8, 2);
        petalos(18); return;
      }
      if (tipo === 'azotea') {
        x.fillStyle = '#ffd27a'; x.beginPath(); x.arc(150, 34, 9, 0, 7); x.fill();
        x.fillStyle = 'rgba(255,255,255,.75)'; for (let k = 0; k < 4; k++) { const nx = ((k * 61 + t / (70 + k * 30)) % (W + 40)) - 30, ny = 5 + (k * 7) % 16; x.fillRect(nx, ny, 22, 3); x.fillRect(nx + 4, ny - 2, 12, 2); }
        // ciudad lejana en silueta y tanque de agua del colegio
        x.fillStyle = '#3a2a5a'; [[0, 30, 14], [16, 26, 10], [28, 32, 12], [120, 28, 10], [132, 24, 8], [166, 30, 14], [182, 27, 10]].forEach(([bx, by, bw]) => x.fillRect(bx, by, bw, 44 - by));
        x.fillStyle = '#5a4a7a'; x.fillRect(56, 18, 16, 14); x.fillRect(58, 32, 2, 8); x.fillRect(68, 32, 2, 8); x.fillStyle = '#6e5e90'; x.fillRect(56, 18, 16, 2);
        // valla de la azotea
        x.fillStyle = '#9a8ab8'; x.fillRect(0, 34, W, 1); for (let i = 0; i < W; i += 6) x.fillRect(i, 34, 1, 10);
        x.fillStyle = '#5c5070'; x.fillRect(0, 44, W, 8); x.fillStyle = '#6c6084'; for (let i = 0; i < W; i += 16) x.fillRect(i, 44, 1, 8);
        petalos(6, '#ffd6e4'); return;
      }
      if (tipo === 'ciudad') {
        estrellas.forEach(([ex, ey, k]) => { if (Math.sin(t / 500 + ex) > 0.4 - k * 0.3) { x.fillStyle = '#c8c8ff'; x.fillRect(ex, ey % 14, 1, 1); } });
        const edif = [[0, 14, 18], [20, 22, 14], [36, 10, 20], [58, 18, 16], [76, 26, 12], [110, 12, 18], [130, 20, 16], [148, 8, 20], [170, 16, 22]];
        edif.forEach(([bx, by, bw], k) => { x.fillStyle = k % 2 ? '#141a38' : '#1a2046'; x.fillRect(bx, by, bw, 44 - by);
          for (let wy = by + 3; wy < 40; wy += 4) for (let wx = bx + 2; wx < bx + bw - 2; wx += 4) { x.fillStyle = Math.sin(wx * 7 + wy * 3 + Math.floor(t / 1500)) > 0.3 ? '#ffe08a' : '#262c52'; x.fillRect(wx, wy, 2, 2); } });
        // letreros de neón que parpadean (solo formas, sin letras)
        [[38, 14, '#ff5fa2'], [112, 16, '#3ee8ff'], [150, 12, '#c39bff']].forEach(([lx, ly, c], k) => { if (Math.sin(t / 300 + k * 2) > -0.6) { x.fillStyle = c; x.fillRect(lx, ly, 3, 10); x.fillRect(lx + 4, ly + 2, 3, 3); x.fillRect(lx + 4, ly + 7, 3, 3); x.globalAlpha = 0.15; x.fillRect(lx - 3, ly - 3, 13, 16); x.globalAlpha = 1; } });
        // puente con un tren que cruza
        x.fillStyle = '#2a2f4a'; x.fillRect(0, 36, W, 2); for (let i = 8; i < W; i += 30) x.fillRect(i, 38, 3, 6);
        const tx = ((t / 12) % (W + 90)) - 90; for (let c = 0; c < 3; c++) { x.fillStyle = '#d8dcf0'; x.fillRect(Math.round(tx + c * 28), 30, 26, 6); x.fillStyle = '#ffe08a'; for (let wv = 3; wv < 24; wv += 5) x.fillRect(Math.round(tx + c * 28 + wv), 31, 3, 2); x.fillStyle = '#ff5fa2'; x.fillRect(Math.round(tx + c * 28), 35, 26, 1); }
        x.fillStyle = '#0e1024'; x.fillRect(0, 44, W, 8); return;
      }
      // torneo (cierre y arena de jefes): rayos de aura que giran, público con luces y relámpagos de vez en cuando
      const cx = W / 2, cy = 30;
      for (let k = 0; k < 12; k++) { const a = k * Math.PI / 6 + t / 2400; x.globalAlpha = 0.09; x.fillStyle = k % 2 ? '#ff5fa2' : '#ffb347'; x.beginPath(); x.moveTo(cx, cy); x.lineTo(cx + Math.cos(a - 0.12) * 120, cy + Math.sin(a - 0.12) * 120); x.lineTo(cx + Math.cos(a + 0.12) * 120, cy + Math.sin(a + 0.12) * 120); x.closePath(); x.fill(); }
      x.globalAlpha = 1;
      if (Math.floor(t / 90) % 41 === 0) { x.fillStyle = 'rgba(200,220,255,.35)'; x.fillRect(0, 0, W, H); x.fillStyle = '#e8f0ff'; let lx = 30 + (Math.floor(t / 3700) * 47) % 130, ly = 0; while (ly < 26) { const nx = lx + Math.round(Math.sin(ly * 3 + t) * 4); x.fillRect(Math.min(lx, nx), ly, Math.abs(nx - lx) + 1, 3); lx = nx; ly += 3; } }
      // gradas con el público y sus luces
      for (let fila = 0; fila < 3; fila++) { x.fillStyle = ['#2a0f2e', '#220c26', '#1a081e'][fila]; x.fillRect(0, 26 + fila * 6, W, 6);
        for (let i = (fila * 3) % 6; i < W; i += 6) { x.fillStyle = '#3a1a3e'; x.fillRect(i, 27 + fila * 6, 3, 3); if (Math.sin(t / 200 + i * 1.7 + fila) > 0.6) { x.fillStyle = ['#ff5fa2', '#3ee8ff', '#ffb347', '#c39bff'][(i + fila) % 4]; x.fillRect(i + 1, 25 + fila * 6, 1, 2); } } }
      x.fillStyle = '#4a2a1a'; x.fillRect(0, 44, W, 8); x.fillStyle = '#6a3e24'; for (let i = 0; i < W; i += 12) x.fillRect(i, 44, 10, 1);
      petalos(10); return;
    }
    if (tipo === 'atenas') {
      // piel «apostoles», módulos de filosofía: Atenas de noche desde el Areópago (Hch 17,22), con el templo de
      // columnas en la colina, olivos, una lechuza que parpadea y el altar «al Dios no conocido» (Hch 17,23)
      const g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#0e1226'); g.addColorStop(1, '#2a2a46');
      x.fillStyle = g; x.fillRect(0, 0, W, H);
      for (let k = 0; k < 30; k++) { const ex = (k * 61) % W, ey = (k * 23) % 22, b = Math.sin(t / (500 + (k % 3) * 200) + k * 5); if (b > -0.2) { x.fillStyle = b > 0.7 ? '#fff4cf' : '#c9cbe6'; x.fillRect(ex, ey, 1, 1); } }
      x.fillStyle = '#f3e6bd'; x.beginPath(); x.arc(28, 10, 5, 0, 7); x.fill();
      x.fillStyle = '#2a2638'; for (let i = 60; i < 170; i++) { const yy = 30 - Math.round(10 * Math.exp(-(((i - 115) / 34) ** 2))); x.fillRect(i, yy, 1, H - yy); }   // la colina
      x.fillStyle = '#d8ccb0'; x.fillRect(92, 12, 46, 3); x.fillRect(90, 15, 50, 1);                                                               // frontón
      x.fillStyle = '#c4b896'; for (let i = 0; i < 9; i++) x.fillRect(93 + i * 5, 16, 2, 10);                                                       // columnas
      x.fillStyle = '#b0a482'; x.fillRect(90, 26, 50, 2);
      x.fillStyle = `rgba(255,214,120,${(0.08 + 0.05 * Math.sin(t / 800)).toFixed(2)})`; x.fillRect(86, 8, 58, 22);
      [[18, 30], [176, 31]].forEach(([ox, oy]) => { x.fillStyle = '#3a2a1e'; x.fillRect(ox, oy, 2, 44 - oy); x.fillStyle = '#2e4a34'; x.beginPath(); x.ellipse(ox + 1, oy - 2, 8, 5, 0, 0, 7); x.fill(); });
      // lechuza en el olivo de la derecha, parpadea de vez en cuando
      x.fillStyle = '#8a7a62'; x.fillRect(172, 24, 4, 4); x.fillStyle = Math.floor(t / 250) % 14 === 0 ? '#8a7a62' : '#ffd56a'; x.fillRect(172, 25, 1, 1); x.fillRect(175, 25, 1, 1);
      // altar con su inscripción y una llamita
      x.fillStyle = '#9a8e74'; x.fillRect(46, 34, 14, 10); x.fillStyle = '#7a6e56'; x.fillRect(47, 37, 12, 1); x.fillRect(47, 39, 9, 1);
      x.fillStyle = Math.sin(t / 120) > 0 ? '#ffb347' : '#ffd56a'; x.fillRect(52, 31 - Math.round(Math.abs(Math.sin(t / 200))), 2, 3);
      x.fillStyle = '#2e2a3a'; x.fillRect(0, 44, W, 8); x.fillStyle = '#3a3548'; for (let i = 0; i < W; i += 10) x.fillRect(i, 45, 6, 1);   // gradas de piedra
      return;
    }
    if (tipo === 'galilea' || tipo === 'desierto' || tipo === 'jerusalen' || tipo === 'eden' || tipo === 'arca' || tipo === 'tumba' || tipo === 'ela') {
      // piel «apostoles»: mar de Galilea de noche con la barca, el cielo de Abraham lleno de estrellas (Gn 15,5),
      // Jerusalén con el templo, el jardín del Edén con el árbol de la vida, el arca entre la lluvia y el arcoíris
      // (Gn 9,13); de cierre, la tumba vacía al amanecer (Mc 16,2-4), y para la arena el valle de Elá (1 Sm 17)
      const cieloB = { galilea: ['#0c1424', '#1d2a42'], desierto: ['#070a1a', '#1f1a34'], jerusalen: ['#16122a', '#3a2638'], eden: ['#0a1814', '#16302a'],
        arca: ['#10161f', '#26303c'], tumba: ['#2a1a3a', '#f0a060'], ela: ['#1a1428', '#4a2e2e'] }[tipo];
      const g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, cieloB[0]); g.addColorStop(1, cieloB[1]);
      x.fillStyle = g; x.fillRect(0, 0, W, H);
      const cielo = (alto, n) => { for (let k = 0; k < (n || 28); k++) { const ex = (k * 53 + (k >> 2) * 17) % W, ey = (k * 29 + (k >> 1) * 7) % alto, b = Math.sin(t / (500 + (k % 4) * 230) + k * 7);
        if (b > -0.2) { x.fillStyle = b > 0.7 ? '#fff4cf' : '#c9cbe6'; x.fillRect(ex, ey, 1, 1); if (b > 0.94) { x.fillRect(ex - 1, ey, 3, 1); x.fillRect(ex, ey - 1, 1, 3); } } } };
      const colinas = (y0, amp, f, c, fase) => { x.fillStyle = c; for (let i = 0; i < W; i++) { const yy = y0 + Math.round(Math.sin(i / f + (fase || 0)) * amp + Math.sin(i / (f / 2.7)) * 1.2); x.fillRect(i, yy, 1, H - yy); } };
      const olivo = (ox, oy, c) => { x.fillStyle = '#3a2a1e'; x.fillRect(ox, oy, 2, 44 - oy); x.fillRect(ox - 2, oy + 3, 2, 1); x.fillStyle = c; x.beginPath(); x.ellipse(ox + 1, oy - 2, 8, 5, 0, 0, 7); x.fill(); x.fillStyle = 'rgba(200,220,170,.18)'; x.fillRect(ox - 4, oy - 5, 5, 2); };
      if (tipo === 'galilea') {
        cielo(26);
        x.fillStyle = '#f3e6bd'; x.beginPath(); x.arc(160, 9, 5, 0, 7); x.fill(); x.fillStyle = cieloB[0]; x.beginPath(); x.arc(162, 8, 4.4, 0, 7); x.fill();
        colinas(28, 3, 24, '#17223a'); colinas(31, 2, 15, '#1c2a44', 2);
        x.fillStyle = '#12203a'; x.fillRect(0, 34, W, 18);
        for (let i = 0; i < W; i += 4) { const v = Math.sin(t / 380 + i / 6); if (v > 0.45) { x.fillStyle = i > 140 && i < 180 ? 'rgba(243,230,189,.75)' : 'rgba(120,160,210,.45)'; x.fillRect(i, 36 + (i * 7) % 15, 2, 1); } }
        // la barca de los pescadores se mece; un farol en la popa y la red que cuelga
        const bx = 40 + ((t / 90) % 120), by = 33 + Math.round(Math.sin(t / 500) * 1.2);
        x.fillStyle = '#4a3020'; x.fillRect(bx, by, 26, 3); x.fillRect(bx + 2, by + 3, 22, 2); x.fillStyle = '#6a4a30'; x.fillRect(bx, by, 26, 1);
        x.fillStyle = '#8a6a4a'; x.fillRect(bx + 12, by - 16, 1, 16);
        x.fillStyle = '#e9dcc0'; for (let k = 0; k < 13; k++) x.fillRect(bx + 13, by - 15 + k, Math.round(k * 0.75), 1);
        x.fillStyle = Math.sin(t / 200) > -0.4 ? '#ffd56a' : '#d09a40'; x.fillRect(bx + 1, by - 3, 2, 2);
        x.fillStyle = 'rgba(200,190,160,.5)'; for (let k = 0; k < 4; k++) x.fillRect(bx + 22 + k, by + 3 + k, 1, 1);
        return;
      }
      if (tipo === 'desierto') {
        // «Mira ahora a los cielos y cuenta las estrellas» (Gn 15,5): muchas estrellas y una estrella fugaz
        for (let k = 0; k < 90; k++) { const ex = (k * 97 + (k * k) % 13) % W, ey = (k * 41 + (k >> 3) * 5) % 34, b = Math.sin(t / (400 + (k % 5) * 170) + k * 3.3); if (b > -0.4) { x.fillStyle = b > 0.6 ? '#fff4cf' : (k % 3 ? '#9fa6d8' : '#e9c9a8'); x.fillRect(ex, ey, 1, 1); } }
        const fug = (t / 3000) % 1; if (fug < 0.2) { const fx = 150 - fug * 5 * 110, fy = 4 + fug * 5 * 14; for (let k = 0; k < 9; k++) { x.fillStyle = `rgba(255,244,207,${0.9 - k * 0.1})`; x.fillRect(Math.round(fx + k * 2), Math.round(fy - k * 0.5), 1, 1); } }
        colinas(36, 3, 30, '#2a2030'); colinas(41, 2, 18, '#3a2c26', 1);
        // tiendas de pelo de cabra y una fogata que chisporrotea
        [[110, 0], [138, 1]].forEach(([tx, k]) => { x.fillStyle = k ? '#4a3428' : '#5a3e2c'; for (let j = 0; j < 12; j++) x.fillRect(tx + 11 - j, 30 + j, 2 * j + 2, 1); x.fillStyle = '#2a1a14'; x.fillRect(tx + 10, 36, 4, 6); x.fillStyle = '#6a4a34'; x.fillRect(tx, 40, 26, 1); });
        const ll = Math.sin(t / 90) * 1.2; x.fillStyle = 'rgba(255,170,80,.16)'; x.beginPath(); x.arc(98, 40, 9, 0, 7); x.fill();
        x.fillStyle = '#ff8a3a'; x.fillRect(96, 38 - Math.round(ll), 4, 4); x.fillStyle = '#ffd56a'; x.fillRect(97, 39 - Math.round(ll), 2, 3); x.fillStyle = '#5a3a24'; x.fillRect(94, 42, 8, 1);
        // camello echado
        x.fillStyle = '#7a5a3a'; x.fillRect(40, 38, 14, 4); x.fillRect(43, 35, 6, 3); x.fillRect(54, 34, 2, 6); x.fillRect(55, 33, 4, 2);
        x.fillStyle = '#2e2224'; x.fillRect(0, 44, W, 8);
        return;
      }
      if (tipo === 'jerusalen') {
        cielo(22);
        olivo(14, 30, '#2e4a34'); olivo(176, 32, '#2a4430');
        // muralla con almenas y el templo al fondo con su brillo dorado
        x.fillStyle = '#4a3a2c'; x.fillRect(80, 12, 32, 20); x.fillStyle = '#5a4834'; for (let k = 0; k < 4; k++) x.fillRect(83 + k * 7, 15, 3, 15);
        x.fillStyle = '#d4a84a'; x.fillRect(78, 10, 36, 2); x.fillStyle = `rgba(255,214,120,${(0.10 + 0.07 * Math.sin(t / 700)).toFixed(2)})`; x.fillRect(72, 4, 48, 30);
        x.fillStyle = '#5a4632'; x.fillRect(24, 30, 144, 14); x.fillStyle = '#6a5440'; for (let i = 24; i < 168; i += 6) x.fillRect(i, 27, 4, 3);
        x.fillStyle = '#4a3a2a'; for (let i = 28; i < 168; i += 8) x.fillRect(i, 33 + (i % 3), 6, 1);
        x.fillStyle = '#2a1e18'; x.beginPath(); x.arc(96, 44, 5, Math.PI, 0); x.fill(); x.fillRect(91, 39, 10, 5);   // puerta
        [[40, 35], [60, 36], [130, 35], [150, 36]].forEach(([wx, wy], k) => { x.fillStyle = Math.sin(t / 800 + k * 1.9) > -0.5 ? '#ffd56a' : '#9a7030'; x.fillRect(wx, wy, 2, 2); });
        x.fillStyle = '#2a2228'; x.fillRect(0, 44, W, 8); x.fillStyle = '#3a2e30'; for (let i = 0; i < W; i += 9) x.fillRect(i, 46, 5, 1);
        return;
      }
      if (tipo === 'eden') {
        cielo(20, 18);
        colinas(32, 2, 20, '#123024');
        // el río que sale del jardín (Gn 2,10) y el árbol de la vida con frutos que laten
        x.fillStyle = '#0f2a22'; x.fillRect(0, 40, W, 12);
        x.fillStyle = '#1c4a5a'; x.fillRect(0, 45, W, 4); x.fillStyle = '#7fc6d8'; for (let i = 0; i < W; i += 11) x.fillRect((i + Math.floor(t / 60)) % W, 46 + (i % 2), 4, 1);
        x.fillStyle = '#4a3222'; x.fillRect(95, 18, 4, 24); x.fillRect(91, 26, 4, 2); x.fillRect(99, 22, 4, 2);
        x.fillStyle = '#1f5a38'; x.beginPath(); x.ellipse(97, 15, 22, 11, 0, 0, 7); x.fill(); x.fillStyle = '#2c7048'; x.beginPath(); x.ellipse(92, 12, 12, 6, 0, 0, 7); x.fill();
        [[84, 14], [92, 9], [104, 12], [110, 17], [98, 19], [88, 20]].forEach(([fx, fy], k) => { const b = 0.5 + 0.5 * Math.sin(t / 400 + k); x.fillStyle = `rgba(255,214,106,${(0.25 * b).toFixed(2)})`; x.fillRect(fx - 2, fy - 2, 5, 5); x.fillStyle = '#ffd56a'; x.fillRect(fx, fy, 2, 2); });
        olivo(30, 30, '#245a3a'); olivo(160, 28, '#205236');
        for (let i = 6; i < W; i += 14) { x.fillStyle = ['#ff9db6', '#c9a8ff', '#fff0a3'][i % 3]; x.fillRect(i, 42 + (i % 2), 1, 1); }
        for (let k = 0; k < 8; k++) { if (Math.sin(t / 280 + k * 1.9) > 0.1) { x.fillStyle = '#d8ff9a'; x.fillRect(Math.round((k * 37 + Math.sin(t / 900 + k) * 9) % W), Math.round(22 + (k * 11) % 16 + Math.sin(t / 600 + k) * 2), 1, 1); } }
        return;
      }
      if (tipo === 'arca') {
        // ciclo: llueve sobre el agua y luego escampa y aparece el arcoíris (Gn 9,13)
        const fase = (t / 7000) % 1, llueve = fase < 0.55, arco = llueve ? 0 : Math.min(1, (fase - 0.55) * 5) * (fase > 0.9 ? (1 - fase) * 10 : 1);
        if (arco > 0) ['#e5534b', '#f08a3c', '#f2c14e', '#6cc070', '#58c4dc', '#a77bd8'].forEach((c, k) => { x.strokeStyle = c; x.globalAlpha = 0.35 * arco; x.lineWidth = 2; x.beginPath(); x.arc(96, 52, 46 - k * 2, Math.PI, 0); x.stroke(); });
        x.globalAlpha = 1;
        x.fillStyle = '#16283a'; x.fillRect(0, 38, W, 14);
        for (let i = 0; i < W; i += 6) { x.fillStyle = 'rgba(120,170,210,.5)'; x.fillRect((i + Math.floor(t / 70)) % W, 40 + Math.round(Math.sin(t / 400 + i / 7) * 1.5) + (i % 3) * 3, 3, 1); }
        // el arca: casco largo, la casa con su ventana (Gn 6,16) y una paloma que sale y vuelve
        const ay = 27 + Math.round(Math.sin(t / 700) * 1.5);
        x.fillStyle = '#4a2e1c'; x.fillRect(56, ay + 6, 80, 7); x.fillRect(60, ay + 13, 72, 2); x.fillStyle = '#6a4228'; x.fillRect(56, ay + 6, 80, 1); for (let i = 60; i < 134; i += 10) x.fillRect(i, ay + 8, 1, 5);
        x.fillStyle = '#5a3a24'; x.fillRect(72, ay - 2, 48, 8); x.fillStyle = '#3a2416'; for (let i = 0; i < 26; i++) x.fillRect(70 + i, ay - 3 - Math.floor(i / 4), 52 - 2 * i, 1);
        x.fillStyle = '#ffd56a'; x.fillRect(93, ay + 1, 5, 3);
        if (!llueve) { const u = (fase - 0.55) / 0.45, px = 96 + Math.sin(u * Math.PI) * 60, py = ay - 4 - Math.sin(u * Math.PI) * 16, al = Math.floor(t / 160) % 2; x.fillStyle = '#f4efe1'; x.fillRect(Math.round(px), Math.round(py), 3, 2); x.fillRect(Math.round(px) - 2, Math.round(py) - al, 2, 1); x.fillRect(Math.round(px) + 3, Math.round(py) - al, 2, 1); }
        if (llueve) { x.fillStyle = 'rgba(170,200,230,.55)'; for (let k = 0; k < 60; k++) { const rx = (k * 37 + t / 6) % W, ry = (k * 23 + t / 3) % 44; x.fillRect(Math.round(rx), Math.round(ry), 1, 3); } }
        return;
      }
      if (tipo === 'ela') {
        // valle de Elá (1 Sm 17,2-3): dos lomas, una a cada lado, y el arroyo con sus piedras lisas en medio (17,40)
        cielo(18, 16);
        x.fillStyle = '#4e363a'; for (let i = 0; i < 80; i++) { const yy = 24 + Math.round(((i - 10) / 70) ** 2 * 16); x.fillRect(i, yy, 1, H - yy); }
        for (let i = 112; i < W; i++) { const yy = 24 + Math.round(((182 - i) / 70) ** 2 * 16); x.fillRect(i, yy, 1, H - yy); }
        x.fillStyle = '#2a2026'; x.fillRect(0, 42, W, 10);
        x.fillStyle = '#1e3a4a'; x.fillRect(70, 44, 52, 3); x.fillStyle = '#7fb0c8'; for (let i = 72; i < 120; i += 7) x.fillRect(i + Math.floor(t / 90) % 5, 45, 3, 1);
        [[78, 47], [88, 48], [97, 47], [106, 48], [114, 47]].forEach(([sx, sy]) => { x.fillStyle = '#b8b0a4'; x.fillRect(sx, sy, 3, 2); x.fillStyle = '#ddd6c8'; x.fillRect(sx, sy, 1, 1); });
        [[20, 22], [30, 20], [166, 21], [176, 23]].forEach(([tx, ty], k) => { x.fillStyle = '#5a3a3a'; x.fillRect(tx, ty, 1, 6); x.fillStyle = k < 2 ? '#c8a050' : '#8a8a96'; x.fillRect(tx + 1, ty, 3, 2); });   // estandartes de los dos campamentos
        return;
      }
      // tumba (cierre): amanece el primer día de la semana; la piedra está corrida y la tumba, vacía (Mc 16,2-4)
      const sy = 44 - ((t / 140) % 26); x.fillStyle = 'rgba(255,214,120,.22)'; x.beginPath(); x.arc(56, sy, 16, 0, 7); x.fill(); x.fillStyle = '#ffd56a'; x.beginPath(); x.arc(56, sy, 8, 0, 7); x.fill();
      colinas(34, 2, 26, '#5a3a4a');
      x.fillStyle = '#3a2434'; [[20, 22], [30, 24], [10, 25]].forEach(([cx0, cy0]) => { x.fillRect(cx0, cy0, 1, 10); x.fillRect(cx0 - 2, cy0 + 2, 5, 1); });   // tres cruces lejanas, vacías
      x.fillStyle = '#5e4a46'; x.beginPath(); x.ellipse(136, 44, 34, 24, 0, Math.PI, 0); x.fill(); x.fillStyle = '#6e5a54'; x.beginPath(); x.ellipse(128, 34, 14, 8, -0.3, 0, 7); x.fill();
      x.fillStyle = '#140e10'; x.beginPath(); x.arc(132, 40, 6, Math.PI, 0); x.fill(); x.fillRect(126, 40, 12, 4);
      x.fillStyle = `rgba(255,236,170,${(0.25 + 0.15 * Math.sin(t / 500)).toFixed(2)})`; x.fillRect(128, 36, 9, 8); x.fillRect(130, 35, 5, 1);   // luz que sale de dentro
      x.fillStyle = '#7a6a62'; x.beginPath(); x.arc(152, 38, 6, 0, 7); x.fill(); x.fillStyle = '#8e7e74'; x.fillRect(149, 34, 3, 2);   // la piedra corrida
      x.fillStyle = '#3a4a30'; x.fillRect(0, 44, W, 8); for (let i = 4; i < W; i += 9) { x.fillStyle = ['#ff9db6', '#fff0a3', '#f4efe1'][i % 3]; x.fillRect(i, 45 + (i % 3), 1, 1); }
      for (let k = 0; k < 3; k++) { const px = ((t / 35 + k * 64) % (W + 30)) - 15, py = 8 + k * 5 + Math.sin(t / 400 + k) * 2, al = Math.floor(t / 220 + k) % 2; x.fillStyle = '#3a2434'; x.fillRect(Math.round(px), Math.round(py), 2, 1); x.fillRect(Math.round(px) - 2, Math.round(py) - al, 2, 1); x.fillRect(Math.round(px) + 2, Math.round(py) - al, 2, 1); }
      return;
    }
    if (tipo === 'capitolio' || tipo === 'biblioteca' || tipo === 'despacho' || tipo === 'posesion') {
      // piel «procuraduria» (clara, seria): fachada neoclásica de día con la bandera que ondea, biblioteca jurídica de
      // lomos rojos y dorados con lámpara de banquero, despacho con expedientes, sello que golpea y reloj de términos;
      // cierre en el acto de posesión con birretes que vuelan y papelitos dorados
      if (tipo === 'capitolio') {
        const g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#9cc4e8'); g.addColorStop(1, '#e8f1f8'); x.fillStyle = g; x.fillRect(0, 0, W, H);
        [[20, 8], [150, 5]].forEach(([nx, ny], k) => { const d = ((t / 90 + k * 60) % (W + 40)) - 20; x.fillStyle = '#ffffff'; x.fillRect(Math.round(nx + d) % (W + 40) - 20, ny, 18, 3); x.fillRect(Math.round(nx + d) % (W + 40) - 16, ny - 2, 10, 2); });
        x.fillStyle = '#e9e3d2'; x.fillRect(40, 18, 112, 26);   // cuerpo del edificio
        x.fillStyle = '#d8d0ba'; x.beginPath(); x.moveTo(36, 18); x.lineTo(96, 4); x.lineTo(156, 18); x.closePath(); x.fill();   // frontón
        x.fillStyle = '#c9a227'; x.fillRect(92, 10, 8, 4); x.fillStyle = '#1b2f5a'; x.fillRect(94, 11, 4, 2);   // escudo del frontón
        x.fillStyle = '#cfc6ae'; x.fillRect(36, 18, 120, 2);
        for (let c = 46; c < 150; c += 12) { x.fillStyle = '#f7f3e8'; x.fillRect(c, 21, 5, 21); x.fillStyle = '#d6cdb5'; x.fillRect(c + 4, 21, 1, 21); x.fillRect(c - 1, 20, 7, 1); x.fillRect(c - 1, 41, 7, 1); }
        x.fillStyle = '#bdb39a'; for (let e = 0; e < 3; e++) x.fillRect(32 - e * 3, 44 + e * 2, 128 + e * 6, 2);   // escalinata
        x.fillStyle = '#6b6b6b'; x.fillRect(170, 6, 1, 38);   // asta
        const ond = k => Math.round(Math.sin(t / 250 + k * 0.6) * 1.2);
        for (let k = 0; k < 14; k++) { x.fillStyle = '#f2c14e'; x.fillRect(171 + k, 7 + ond(k), 1, 4); x.fillStyle = '#24518f'; x.fillRect(171 + k, 11 + ond(k), 1, 2); x.fillStyle = '#c0392b'; x.fillRect(171 + k, 13 + ond(k), 1, 2); }
        x.fillStyle = '#8fb873'; x.fillRect(0, 48, W, 4);
        for (let p = 0; p < 4; p++) { const px = ((t / 60 + p * 50) % (W + 10)) - 5, py = 30 + (p % 2) * 3 + Math.round(Math.sin(t / 200 + p) * 1); x.fillStyle = '#5a5a66'; x.fillRect(Math.round(px), Math.round(py), 2, 1); }   // palomas de la plaza
        return;
      }
      if (tipo === 'biblioteca') {
        x.fillStyle = '#efe6d0'; x.fillRect(0, 0, W, H);
        x.fillStyle = '#6b4a2e'; x.fillRect(0, 0, W, 2);
        const lomos = ['#8e2a22', '#1b2f5a', '#2f5b3a', '#7a1f1a', '#3a3f6b', '#5a3a24'];
        for (let r = 0; r < 4; r++) {
          const y0 = 3 + r * 11; x.fillStyle = '#7a5230'; x.fillRect(0, y0 + 9, W, 2);
          for (let b = 2, i = 0; b < W - 4; i++) { const w = 3 + ((i * 7 + r * 3) % 3), h = 7 + ((i * 5 + r) % 3); x.fillStyle = lomos[(i + r * 2) % lomos.length]; x.fillRect(b, y0 + 9 - h, w, h); x.fillStyle = '#d9b44a'; x.fillRect(b, y0 + 9 - h + 2, w, 1); if ((i + r) % 4 === 0) x.fillRect(b, y0 + 7, w, 1); b += w + 1; }
        }
        x.fillStyle = 'rgba(255,236,170,.35)'; x.beginPath(); x.arc(150, 40, 16 + Math.sin(t / 600), 0, 7); x.fill();   // lámpara de banquero
        x.fillStyle = '#3f8f4a'; x.fillRect(142, 34, 16, 4); x.fillStyle = '#c9a227'; x.fillRect(149, 38, 2, 6); x.fillRect(145, 44, 10, 2);
        x.fillStyle = '#5a3a24'; x.fillRect(110, 46, 82, 6); x.fillStyle = '#f7f3e8'; x.fillRect(118, 43, 14, 3); x.fillStyle = '#8e2a22'; x.fillRect(118, 42, 14, 1);
        return;
      }
      if (tipo === 'despacho') {
        x.fillStyle = '#e8dfc8'; x.fillRect(0, 0, W, H);
        x.fillStyle = '#dcd1b4'; for (let i = 0; i < W; i += 16) x.fillRect(i, 0, 1, 40);
        x.fillStyle = '#1b2f5a'; x.fillRect(14, 6, 26, 18); x.fillStyle = '#c9a227'; x.fillRect(16, 8, 22, 14); x.fillStyle = '#1b2f5a'; x.fillRect(22, 11, 10, 8); x.fillStyle = '#f7f3e8'; x.fillRect(26, 12, 2, 6);   // cuadro con el escudo
        // reloj de términos: la aguja da la vuelta (los términos corren)
        x.fillStyle = '#f7f3e8'; x.beginPath(); x.arc(160, 14, 9, 0, 7); x.fill(); x.strokeStyle = '#5a3a24'; x.lineWidth = 1.5; x.beginPath(); x.arc(160, 14, 9, 0, 7); x.stroke();
        const a = t / 900; x.strokeStyle = '#a3312a'; x.beginPath(); x.moveTo(160, 14); x.lineTo(160 + Math.cos(a) * 7, 14 + Math.sin(a) * 7); x.stroke(); x.strokeStyle = '#1b2f5a'; x.beginPath(); x.moveTo(160, 14); x.lineTo(160 + Math.cos(a / 12) * 5, 14 + Math.sin(a / 12) * 5); x.stroke();
        x.fillStyle = '#6b4a2e'; x.fillRect(0, 38, W, 14); x.fillStyle = '#7f5a38'; x.fillRect(0, 38, W, 2);   // escritorio
        for (let p = 0; p < 3; p++) for (let h = 0; h < 6 + p * 2; h++) { x.fillStyle = h % 2 ? '#f7f3e8' : '#e3d6b0'; x.fillRect(60 + p * 14, 37 - h * 2, 11, 2); }   // pilas de expedientes
        const golpe = Math.max(0, Math.sin(t / 380)); const sy = 26 - Math.round(golpe * 6);   // el sello baja y golpea
        x.fillStyle = '#7a5230'; x.fillRect(122, sy, 4, 6); x.fillStyle = '#a3312a'; x.fillRect(119, sy + 6, 10, 4);
        if (golpe < 0.15) { x.fillStyle = 'rgba(163,49,42,.85)'; x.fillRect(118, 36, 12, 2); }
        x.fillStyle = '#f7f3e8'; x.fillRect(134, 34, 18, 4); x.fillStyle = '#1b2f5a'; for (let l = 0; l < 3; l++) x.fillRect(136, 35 + l, 10 - l * 3, 1);
        return;
      }
      // posesion: el acto de posesión, telón azul con flecos dorados, atril con el escudo, birretes y papelitos que vuelan
      const g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#13244a'); g.addColorStop(1, '#24427c'); x.fillStyle = g; x.fillRect(0, 0, W, H);
      x.fillStyle = '#c9a227'; x.fillRect(0, 0, W, 3); for (let i = 0; i < W; i += 4) x.fillRect(i, 3, 2, 2);
      x.fillStyle = 'rgba(255,230,150,.18)'; x.beginPath(); x.moveTo(80, 0); x.lineTo(112, 0); x.lineTo(130, 52); x.lineTo(62, 52); x.closePath(); x.fill();
      x.fillStyle = '#6b4a2e'; x.fillRect(86, 30, 20, 16); x.fillStyle = '#c9a227'; x.fillRect(92, 33, 8, 6); x.fillStyle = '#1b2f5a'; x.fillRect(94, 34, 4, 4);
      for (let k = 0; k < 7; k++) { const fase = ((t / 1400 + k / 7) % 1), bx = 14 + k * 26 + Math.sin(t / 500 + k) * 4, by = 48 - Math.sin(fase * Math.PI) * 42; x.fillStyle = '#0b0d12'; x.fillRect(Math.round(bx) - 3, Math.round(by), 7, 2); x.fillRect(Math.round(bx) - 1, Math.round(by) + 2, 3, 2); x.fillStyle = '#f2c14e'; x.fillRect(Math.round(bx) + 3, Math.round(by) + 1, 1, 3); }
      for (let k = 0; k < 16; k++) { const px = (k * 37 + t / 30) % W, py = (k * 23 + t / 18) % H; x.fillStyle = k % 3 ? '#f2c14e' : '#f7f3e8'; x.fillRect(Math.round(px), Math.round(py), 2, 1); }
      x.fillStyle = '#0f1d3c'; x.fillRect(0, 46, W, 6);
      return;
    }
    if (tipo === 'tribunal') {
      // sala de audiencias de noche (piel «abogada»): cortinas moradas, columnas, el escudo de la balanza que brilla,
      // el estrado de madera y luces lavanda que titilan como lightsticks en las bancas
      const g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#1a1030'); g.addColorStop(1, '#2c1a48');
      x.fillStyle = g; x.fillRect(0, 0, W, H);
      for (let i = 0; i < 2; i++) { const cx0 = i ? 168 : 0; x.fillStyle = '#4a2a6e'; x.fillRect(cx0, 0, 24, 40); x.fillStyle = '#5c3684'; for (let k = 2; k < 24; k += 5) x.fillRect(cx0 + k, 0, 2, 40); x.fillStyle = '#e8bf5a'; x.fillRect(cx0, 0, 24, 2); }
      [[40, 0], [148, 0]].forEach(([cx0]) => { x.fillStyle = '#3a2a58'; x.fillRect(cx0, 4, 6, 34); x.fillStyle = '#4c3a70'; x.fillRect(cx0 + 1, 4, 1, 34); x.fillStyle = '#5a4680'; x.fillRect(cx0 - 1, 3, 8, 2); x.fillRect(cx0 - 1, 37, 8, 2); });
      const brillo = 0.18 + 0.12 * Math.sin(t / 700);
      x.fillStyle = `rgba(255,224,138,${brillo.toFixed(2)})`; x.beginPath(); x.arc(96, 12, 11, 0, 7); x.fill();
      x.strokeStyle = '#e8bf5a'; x.lineWidth = 1; x.beginPath(); x.arc(96, 12, 8, 0, 7); x.stroke();
      x.fillStyle = '#ffe08a'; x.fillRect(95, 6, 2, 11); x.fillRect(89, 8, 14, 1); x.fillRect(88, 11, 4, 1); x.fillRect(100, 11, 4, 1); x.fillRect(93, 17, 6, 1);
      x.fillStyle = '#5a3a24'; x.fillRect(62, 26, 68, 12); x.fillStyle = '#7a5230'; x.fillRect(62, 26, 68, 2); x.fillStyle = '#4a2e1c'; for (let k = 66; k < 130; k += 10) x.fillRect(k, 29, 1, 9);
      x.fillStyle = '#24183c'; x.fillRect(0, 38, W, 6);
      for (let i = 3; i < W; i += 7) { const on = Math.sin(t / 300 + i * 0.9) > -0.1; x.fillStyle = on ? '#c9a8ff' : '#7f5fc4'; x.fillRect(i, 39 + (i % 3), 2, 2); }
      x.fillStyle = '#2e1f4a'; x.fillRect(0, 44, W, 8); x.fillStyle = '#3a2a5c'; for (let i = 0; i < W; i += 12) x.fillRect(i, 45, 7, 1);
      return;
    }
    if (tipo === 'seul' || tipo === 'hanok' || tipo === 'galaxia' || tipo === 'fugaz') {
      const cieloN = { seul: ['#0d1033', '#232a5c'], hanok: ['#100e30', '#2b2458'], galaxia: ['#080a24', '#1c1848'], fugaz: ['#0b0c2a', '#2a2160'] }[tipo];
      const g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, cieloN[0]); g.addColorStop(1, cieloN[1]);
      x.fillStyle = g; x.fillRect(0, 0, W, H);
      estrellas.forEach(([ex, ey, k]) => { const b = Math.sin(t / (500 + k * 230) + ex * 7); if (b > -0.2) { x.fillStyle = b > 0.7 ? '#fff6c8' : '#cfd3f5'; x.fillRect(ex, ey % 34, 1, 1); if (b > 0.93) { x.fillRect(ex - 1, ey % 34, 3, 1); x.fillRect(ex, ey % 34 - 1, 1, 3); } } });
      const fug = (t / 2600) % 1;   // una estrella fugaz cada tanto
      if (fug < 0.25) { const fx = 30 + fug * 4 * 120, fy = 4 + fug * 4 * 16; for (let k = 0; k < 10; k++) { x.fillStyle = `rgba(255,246,200,${0.9 - k * 0.09})`; x.fillRect(Math.round(fx - k * 2), Math.round(fy - k * 0.6), 1, 1); } }
      if (tipo === 'seul') {
        x.fillStyle = '#fff3c4'; x.beginPath(); x.arc(30, 10, 5, 0, 7); x.fill(); x.fillStyle = 'rgba(255,243,196,.10)'; x.beginPath(); x.arc(30, 10, 10, 0, 7); x.fill();
        // colina con una torre de mirador, edificios con ventanas que se encienden
        x.fillStyle = '#1a1f48'; for (let i = 120; i < 192; i++) { const yy = 30 - Math.round(8 * Math.exp(-(((i - 156) / 22) ** 2))); x.fillRect(i, yy, 1, 36 - yy); }
        x.fillStyle = '#2a3168'; x.fillRect(155, 8, 2, 16); x.fillRect(152, 12, 8, 2); x.fillStyle = Math.sin(t / 400) > 0 ? '#ffb3c8' : '#c9a8ff'; x.fillRect(155, 6, 2, 2);
        [[4, 14], [16, 20], [28, 12], [44, 18], [58, 10], [72, 16], [88, 13], [104, 19], [118, 15]].forEach(([bx, bh], k) => {
          x.fillStyle = k % 2 ? '#1c2252' : '#232a60'; x.fillRect(bx, 36 - bh, 11, bh);
          for (let wy = 38 - bh; wy < 34; wy += 3) for (let wx = bx + 2; wx < bx + 10; wx += 3) if (Math.sin(wx * 3.1 + wy * 1.7 + Math.floor(t / 1500) * (k + 1)) > 0.1) { x.fillStyle = (wx + wy) % 4 ? '#ffd98a' : '#a9c8ff'; x.fillRect(wx, wy, 1, 1); }
        });
        // río con el reflejo de las luces que tiembla
        x.fillStyle = '#151a44'; x.fillRect(0, 36, W, 16);
        for (let i = 0; i < W; i += 3) { const v = Math.sin(t / 300 + i / 5); if (v > 0.3) { x.fillStyle = i % 9 ? 'rgba(255,217,138,.55)' : 'rgba(169,200,255,.5)'; x.fillRect(i, 38 + (i % 7), 2, 1); } }
        x.fillStyle = '#2a2f63'; x.fillRect(0, 44, W, 1); x.fillStyle = '#1f2456'; x.fillRect(0, 45, W, 7);
        return;
      }
      if (tipo === 'hanok') {
        x.fillStyle = '#fff3c4'; x.beginPath(); x.arc(160, 12, 7, 0, 7); x.fill(); x.fillStyle = 'rgba(255,243,196,.12)'; x.beginPath(); x.arc(160, 12, 13, 0, 7); x.fill();
        // tres casitas con techo curvo y ventanas de papel iluminadas
        [[20, 0], [80, 1], [130, 0]].forEach(([hx, k]) => {
          x.fillStyle = '#3a2b4a'; x.fillRect(hx + 4, 30, 34, 14);
          x.fillStyle = '#1b1636'; for (let i = 0; i <= 42; i++) { const yy = 26 + Math.round(3 - 3 * (((i - 21) / 21) ** 2)); x.fillRect(hx + i, yy - 2, 1, 4); }
          x.fillStyle = '#2a2350'; x.fillRect(hx + 2, 23, 38, 1);
          [[hx + 9, 33], [hx + 25, 33]].forEach(([wx, wy], j) => { x.fillStyle = Math.sin(t / 900 + j + k) > -0.6 ? '#ffd98a' : '#c9a35a'; x.fillRect(wx, wy, 7, 6); x.fillStyle = '#7a5a2e'; x.fillRect(wx + 3, wy, 1, 6); x.fillRect(wx, wy + 3, 7, 1); });
        });
        // faroles que se mecen
        [[64, 18], [116, 16]].forEach(([fx, fy], k) => { const d = Math.round(Math.sin(t / 500 + k) * 1.2); x.fillStyle = '#5a4a3a'; x.fillRect(fx + d, fy - 4, 1, 4); x.fillStyle = '#e5534b'; x.fillRect(fx - 2 + d, fy, 5, 5); x.fillStyle = '#ffd98a'; x.fillRect(fx - 1 + d, fy + 1, 3, 3); });
        x.fillStyle = '#231d44'; x.fillRect(0, 44, W, 8); x.fillStyle = '#2e2756'; for (let i = 0; i < W; i += 7) x.fillRect(i, 46, 4, 1);
        return;
      }
      if (tipo === 'galaxia') {
        // franja de vía láctea y constelaciones que se unen
        for (let i = 0; i < W; i++) { const yy = 30 - i * 0.12 + Math.sin(i / 9) * 2; x.fillStyle = 'rgba(201,168,255,.07)'; x.fillRect(i, yy - 6, 1, 12); x.fillStyle = 'rgba(255,179,200,.05)'; x.fillRect(i, yy - 3, 1, 6); }
        const cons = [[[40, 10], [52, 6], [64, 12], [58, 22], [44, 20]], [[120, 8], [132, 16], [146, 10], [158, 20], [170, 12]]];
        cons.forEach((pts, ci) => {
          const n = Math.floor((t / 700 + ci * 3) % (pts.length + 3));
          x.fillStyle = 'rgba(255,246,200,.45)';
          for (let i = 1; i < Math.min(n, pts.length); i++) { const [x1, y1] = pts[i - 1], [x2, y2] = pts[i], ps = Math.max(Math.abs(x2 - x1), Math.abs(y2 - y1)); for (let k = 0; k <= ps; k++) x.fillRect(Math.round(x1 + (x2 - x1) * k / ps), Math.round(y1 + (y2 - y1) * k / ps), 1, 1); }
          pts.forEach(([px, py], i) => { x.fillStyle = i < n ? '#fff6c8' : '#9aa0d8'; x.fillRect(px - 1, py, 3, 1); x.fillRect(px, py - 1, 1, 3); });
        });
        x.fillStyle = '#c9a8ff'; x.beginPath(); x.arc(96, 30, 4, 0, 7); x.fill(); x.strokeStyle = '#ffb3c8'; x.beginPath(); x.ellipse(96, 30, 8, 2, -0.3, 0, 7); x.stroke();   // planetita con anillo
        x.fillStyle = '#16133a'; x.fillRect(0, 44, W, 8);
        return;
      }
      // fugaz (cierre): lluvia de estrellas fugaces y faroles de papel que suben
      for (let k = 0; k < 4; k++) { const f = ((t / 1800) + k * 0.27) % 1; if (f < 0.4) { const fx = 20 + k * 45 + f * 100, fy = 2 + f * 40; for (let j = 0; j < 8; j++) { x.fillStyle = `rgba(255,246,200,${0.9 - j * 0.11})`; x.fillRect(Math.round(fx - j * 2), Math.round(fy - j), 1, 1); } } }
      for (let k = 0; k < 7; k++) { const fy = 44 - ((t / 60 + k * 23) % 56), fx = 12 + k * 27 + Math.sin(t / 700 + k) * 3; x.fillStyle = 'rgba(255,217,138,.20)'; x.fillRect(Math.round(fx) - 2, Math.round(fy) - 2, 7, 8); x.fillStyle = k % 2 ? '#ffb38a' : '#ffd98a'; x.fillRect(Math.round(fx), Math.round(fy), 3, 4); }
      x.fillStyle = '#1d1846'; x.fillRect(0, 44, W, 8);
      return;
    }
    // fondos de la piel «bonsai»: jardín con bonsái y luna, terraza de té con lluvia, playa de palmas y faroles en el agua
    if (tipo === 'bonsai' || tipo === 'teLluvia' || tipo === 'palmas' || tipo === 'farolesAgua') {
      const r = (c, a, b, w, h) => { x.fillStyle = c; x.fillRect(Math.round(a), Math.round(b), w, h); };
      const g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#030506'); g.addColorStop(1, tipo === 'palmas' ? '#0c1a1f' : '#0a1210'); x.fillStyle = g; x.fillRect(0, 0, W, H);
      const luna = (a, b, s) => { x.fillStyle = 'rgba(240,226,190,.07)'; x.beginPath(); x.arc(a, b, s * 2, 0, 7); x.fill(); x.fillStyle = '#efe0bb'; x.beginPath(); x.arc(a, b, s, 0, 7); x.fill(); r('#dcc998', a - s / 2, b - 1, 2, 2); r('#dcc998', a + 1, b + s / 3, 3, 1); };
      const luz = (a, b, s, c) => { for (let k = 3; k > 0; k--) { x.fillStyle = `rgba(${c},${0.05 * (4 - k)})`; x.beginPath(); x.arc(a, b, s * k, 0, 7); x.fill(); } };
      const farol = (a, b, k) => { const d = Math.round(Math.sin(t / 1100 + k) * 1); luz(a + d, b + 3, 5, '233,180,110'); r('#4a3a2a', a + d, b - 5, 1, 5); r('#2a2018', a - 2 + d, b, 5, 1); r('#e2a860', a - 3 + d, b + 1, 7, 5); r('#f4d08c', a - 1 + d, b + 2, 3, 3); r('#2a2018', a - 2 + d, b + 6, 5, 1); };
      const palma = (a, b, alto, k, c) => { const v = Math.sin(t / 1500 + k); for (let i = 0; i < alto; i++) r('#1c1a14', a + Math.round(2 * Math.sin(i / alto * 1.5)), b - i, 2, 1); const cx = a + 2, cy = b - alto; [[-1, 0.3], [-0.9, -0.5], [-0.2, -0.9], [0.5, -0.8], [1, -0.3], [1, 0.4]].forEach(([dx, dy], j) => { for (let i = 0; i < 13; i++) { const px = cx + dx * i, py = cy + dy * i * 0.6 + i * i * 0.045 + v * i * 0.05; r(c[j % 2], px, py, 2, 1); if (i % 2) r(c[j % 2], px, py + 1, 1, 2); } }); };
      const luciernagas = n => { for (let k = 0; k < n; k++) { const b = Math.sin(t / 700 + k * 2.3); if (b > 0) r(`rgba(236,214,140,${(b * 0.9).toFixed(2)})`, (k * 37 + Math.sin(t / 2300 + k) * 9 + W) % W, 14 + (k * 13) % 26 + Math.cos(t / 1900 + k) * 3, 1, 1); } };
      if (tipo === 'bonsai') {
        luna(150, 14, 8);
        for (let i = 0; i < W; i++) r('#0b1512', i, 32 - 5 * Math.sin(i / 27) - 2 * Math.sin(i / 9), 1, 20);              // monte lejano
        r('#12100d', 0, 42, W, 10); r('#1d1913', 0, 42, W, 1);
        for (let i = 0; i < W; i += 5) r('#17140f', i, 46 + (i % 3), 3, 1);                                                // arena rastrillada
        r('#4a3226', 76, 36, 34, 6); r('#6a4a36', 74, 35, 38, 2); r('#33221a', 79, 42, 4, 2); r('#33221a', 103, 42, 4, 2);  // maceta
        [[93, 34], [92, 32], [91, 30], [90, 28], [91, 26], [93, 24], [95, 22], [96, 20], [96, 18]].forEach(([a, b]) => r('#6b4a32', a, b, 4, 2)); [[88, 27], [85, 26], [82, 25], [99, 22], [102, 21], [105, 20]].forEach(([a, b]) => r('#6b4a32', a, b, 3, 1));
        [[80, 22, 10, 4], [97, 12, 13, 5], [108, 18, 9, 3]].forEach(([a, b, rw, rh], k) => { const v = Math.sin(t / 1600 + k) * 0.6; x.fillStyle = '#2f5a41'; x.beginPath(); x.ellipse(a + v, b, rw, rh, 0, 0, 7); x.fill(); x.fillStyle = '#4d8460'; x.beginPath(); x.ellipse(a - 1 + v, b - 1, rw * 0.7, rh * 0.55, 0, 0, 7); x.fill(); for (let i = 0; i < 5; i++) r('#8fc7a6', a - rw * 0.6 + i * rw * 0.3 + v, b - 2 + (i % 2), 1, 1); });
        r('#1d2422', 30, 34, 10, 8); r('#2b3431', 27, 31, 16, 3); r('#2b3431', 32, 28, 6, 3); luz(35, 37, 5, '233,180,110'); r('#e9c07a', 33, 35, 4, 4);   // linterna de piedra
        const hoja = (t / 5200) % 1; r('#c98a94', 100 + Math.sin(hoja * 9) * 6, 16 + hoja * 27, 2, 1);                      // un pétalo que cae despacio
        luciernagas(6); return;
      }
      if (tipo === 'teLluvia') {
        r('#0d0b08', 0, 0, W, 6); for (let i = 0; i < W; i += 7) r('#171310', i, 5, 5, 2);                                  // alero de teja
        palma(22, 44, 22, 1, ['#173a2c', '#22513c']); palma(176, 44, 20, 3, ['#173a2c', '#22513c']);
        for (let k = 0; k < 46; k++) { const a = (k * 41) % W, b = (t / 9 + k * 23) % 40; r('rgba(150,180,185,.28)', a, 6 + b, 1, 3); }   // lluvia suave
        r('#1a130d', 0, 42, W, 10); for (let i = 0; i < W; i += 16) r('#100b07', i, 42, 1, 10); r('#2a1f15', 0, 42, W, 1);   // tablas
        r('#3a281b', 72, 34, 48, 3); r('#2a1c12', 76, 37, 3, 6); r('#2a1c12', 113, 37, 3, 6);                                // mesita
        r('#5e7f70', 84, 28, 10, 6); r('#5e7f70', 94, 29, 3, 2); r('#476356', 87, 26, 4, 2); r('#d8cdb8', 104, 31, 6, 3);      // tetera y taza
        for (let k = 0; k < 3; k++) { const v = (t / 70 + k * 6) % 16; r(`rgba(230,225,210,${(0.5 - v / 34).toFixed(2)})`, 106 + Math.sin(t / 500 + k) * 2, 29 - v, 1, 2); }
        [50, 140].forEach((a, k) => farol(a, 11, k)); return;
      }
      if (tipo === 'palmas') {
        luna(96, 13, 7); for (let k = 0; k < 16; k++) if (Math.sin(t / 900 + k * 5) > -0.2) r('#8f9a9a', (k * 53) % W, (k * 7) % 22, 1, 1);
        r('#0a181d', 0, 30, W, 14); for (let j = 0; j < 12; j++) { const w = 3 + j * 1.6 + Math.sin(t / 600 + j) * 2; r(`rgba(239,224,187,${(0.34 - j * 0.022).toFixed(2)})`, 96 - w / 2 + Math.sin(t / 800 + j * 1.3) * 2, 31 + j, Math.max(1, Math.round(w)), 1); }   // luna en el mar
        for (let i = 0; i < W; i += 9) if (Math.sin(t / 1000 + i) > 0.4) r('#17323a', i, 34 + (i % 8), 5, 1);
        r('#15130e', 0, 44, W, 8); for (let i = 0; i < W; i += 6) r('#1f1b14', i, 46 + (i % 4), 3, 1);
        palma(20, 46, 28, 0, ['#12352a', '#1d4c3a']); palma(44, 48, 20, 2, ['#102e25', '#194233']); palma(168, 47, 27, 4, ['#12352a', '#1d4c3a']);
        r('#4a3a2a', 120, 36, 1, 10); farol(120, 32, 2); return;
      }
      // farolesAgua (cierre): faroles que flotan en el estanque y suben despacio
      luna(30, 11, 6); r('#081512', 0, 28, W, 24);
      for (let i = 0; i < W; i += 7) if (Math.sin(t / 900 + i * 1.7) > 0.2) r('#12271f', i, 31 + (i % 19), 5, 1);
      for (let k = 0; k < 7; k++) { const a = (k * 31 + t / 160) % (W + 20) - 10, b = 34 + (k % 3) * 5 + Math.sin(t / 900 + k); luz(a + 2, b, 4, '233,180,110'); r('#e2a860', a, b - 3, 5, 4); r('#f4d08c', a + 1, b - 2, 3, 2); r('#3a2a1c', a - 1, b + 1, 7, 1); r('rgba(226,168,96,.28)', a + 1, b + 3, 3, 3); }
      for (let k = 0; k < 5; k++) { const b = 30 - (t / 190 + k * 11) % 40, a = 62 + k * 28 + Math.sin(t / 1200 + k) * 4; r('rgba(226,168,96,.22)', a - 1, b - 1, 5, 6); r('#e2a860', a, b, 3, 4); }
      [[118, 46], [150, 49], [70, 50]].forEach(([a, b], k) => { x.fillStyle = '#1f4a36'; x.beginPath(); x.ellipse(a, b, 7, 2, 0, 0, 7); x.fill(); if (k < 2) { r('#e8b4bc', a - 1, b - 3, 3, 2); r('#f6d9dd', a, b - 4, 1, 1); } });   // lotos
      luciernagas(5); return;
    }
    // fondos de la piel «barrio»: cuadra de ladrillo con el tren elevado, cancha, mural con grabadora y fiesta de la cuadra
    if (tipo === 'cuadra' || tipo === 'cancha' || tipo === 'mural' || tipo === 'fiestaCuadra') {
      const r = (c, a, b, w, h) => { x.fillStyle = c; x.fillRect(Math.round(a), Math.round(b), w, h); };
      const cielo = (a, b, c) => { const g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, a); g.addColorStop(0.6, b); g.addColorStop(1, c); x.fillStyle = g; x.fillRect(0, 0, W, H); };
      const ladrillo = (a, b, w, h, c, j) => { r(c, a, b, w, h); for (let fy = 0; fy < h; fy += 3) { r(j, a, b + fy, w, 1); for (let fx = (fy / 3) % 2 ? 3 : 0; fx < w; fx += 6) r(j, a + fx, b + fy, 1, Math.min(3, h - fy)); } };
      const compas = t / 320;   // el pulso: ~94 golpes por minuto, como un beat de los 90
      const golpe = Math.max(0, 1 - (compas % 2));
      if (tipo === 'cuadra') {
        cielo('#2b1b4a', '#8a3f63', '#f08a4b');
        x.fillStyle = '#ffd27a'; x.beginPath(); x.arc(126, 36, 9, 0, 7); x.fill();                                // sol bajo, entre las columnas del tren
        [[0, 30, 34, '#8e4034', '#6f2f27'], [36, 36, 30, '#a5523a', '#82402d'], [74, 28, 36, '#7a3a44', '#5e2b34'], [150, 34, 42, '#96483a', '#75372c']].forEach(([bx, bw0, bh, c, j], k) => {
          const bw = k === 3 ? 42 : bw0; ladrillo(bx, 44 - bh, bw, bh, c, j); r('#3a2230', bx - 1, 43 - bh, bw + 2, 2);
          for (let wy = 48 - bh; wy < 34; wy += 9) for (let wx = bx + 4; wx < bx + bw - 5; wx += 9) { const luz = Math.sin(wx * 3.1 + wy * 1.7 + Math.floor(t / 2600) * 0.6) > -0.1; r('#2a1a2a', wx - 1, wy - 1, 6, 7); r(luz ? '#ffd27a' : '#4a3350', wx, wy, 4, 5); r('#2a1a2a', wx, wy + 2, 4, 1); }
        });
        for (let k = 0; k < 3; k++) { const ey = 15 + k * 9; r('#1f1522', 42, ey, 22, 1); r('#1f1522', 42, ey - 3, 22, 1); r('#1f1522', 42, ey - 3, 1, 3); r('#1f1522', 63, ey - 3, 1, 3); } r('#1f1522', 57, 12, 1, 28); r('#1f1522', 61, 12, 1, 28); for (let i = 13; i < 40; i += 2) r('#1f1522', 58, i, 3, 1);   // escalera de incendios
        r('#2a1f33', 104, 18, 46, 3); [108, 126, 144].forEach(px => r('#2a1f33', px, 21, 3, 23));                // vía elevada
        const tx = (t / 22) % 260 - 60; x.save(); x.beginPath(); x.rect(102, 8, 48, 10); x.clip();
        for (let k = 0; k < 3; k++) { r('#cfd6e4', tx + k * 23 + 60, 9, 22, 8); r('#e5534b', tx + k * 23 + 60, 14, 22, 2); for (let i = 3; i < 20; i += 6) r('#ffe9a8', tx + k * 23 + 60 + i, 10, 4, 3); } x.restore();
        r('#4a4452', 0, 44, W, 8); r('#6a6272', 0, 44, W, 1); for (let i = 4; i < W; i += 22) r('#ffc53d', i, 48, 10, 1);
        r('#e5534b', 94, 37, 5, 7); r('#e5534b', 93, 39, 7, 2); r('#ff8a7a', 95, 35, 3, 2);                      // hidrante
        return;
      }
      if (tipo === 'cancha') {
        cielo('#3a1f5c', '#c04f5e', '#ffb35c');
        for (let i = 0; i < W; i += 16) { const bh = 8 + ((i * 11) % 13); r('#3b2146', i, 34 - bh, 13, bh); for (let wy = 36 - bh; wy < 32; wy += 4) r(Math.sin(i + wy) > 0 ? '#ffd27a' : '#5a3560', i + 3 + (wy % 3) * 2, wy, 2, 2); }
        x.fillStyle = 'rgba(230,220,240,.28)'; for (let i = 0; i < W; i += 5) for (let j = 14; j < 36; j += 5) { x.fillRect(i + ((j / 5) | 0) % 2 * 2, j, 1, 1); x.fillRect(i + 1 + ((j / 5) | 0) % 2 * 2, j + 1, 1, 1); x.fillRect(i + 2, j + 3, 1, 1); }   // malla
        r('#b6583f', 0, 36, W, 16); r('#e8c9a8', 0, 40, W, 1); for (let a = 0; a < 40; a++) r('#e8c9a8', 112 + a * 1.4, 50 - 7 * Math.sin(Math.PI * a / 40), 1, 1);
        r('#8b8f9c', 168, 10, 3, 32); r('#f4efe1', 150, 6, 20, 14); r('#e5534b', 155, 11, 9, 6); r('#f4efe1', 156, 12, 7, 4); r('#f08a3c', 146, 19, 11, 1); for (let i = 0; i < 5; i++) { r('#ffffff', 147 + i * 2, 20, 1, 5 - Math.abs(i - 2)); }   // tablero y red
        const f = (t / 2400) % 1, bx = 60 + f * 91, by = f < 0.85 ? 34 - Math.sin(Math.PI * f / 0.92) * 30 : 18 + (f - 0.85) * 140;       // un tiro que siempre entra
        r('#f08a3c', bx - 2, by - 2, 5, 5); r('#b3561c', bx, by - 2, 1, 5); r('#b3561c', bx - 2, by, 5, 1);
        return;
      }
      if (tipo === 'mural') {
        ladrillo(0, 0, W, 44, '#8a4036', '#6d3029');
        // mural de formas: flecha, corona, estrella y burbujas (sin letras)
        x.lineWidth = 2; x.strokeStyle = '#1d1420';
        const forma = (pts, c) => { x.beginPath(); pts.forEach(([a, b], i) => (i ? x.lineTo(a, b) : x.moveTo(a, b))); x.closePath(); x.fillStyle = c; x.fill(); x.stroke(); };
        [[22, 24, 10, '#2fb9b3'], [36, 18, 8, '#a77bd8'], [48, 27, 9, '#ff6f5e']].forEach(([a, b, s, c]) => { x.beginPath(); x.arc(a, b, s, 0, 7); x.fillStyle = c; x.fill(); x.stroke(); x.fillStyle = 'rgba(255,255,255,.55)'; x.fillRect(a - s / 2, b - s / 2, 3, 2); });
        forma([[60, 20], [84, 14], [82, 8], [98, 18], [86, 30], [85, 23], [62, 29]], '#ffc53d');
        forma([[20, 12], [23, 3], [28, 8], [33, 1], [38, 8], [43, 3], [46, 12]], '#ffc53d');
        x.save(); x.translate(170, 18); x.rotate(Math.sin(t / 900) * 0.12); x.lineWidth = 2; x.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, q = i % 2 ? 5 : 12; x.lineTo(Math.cos(a) * q, Math.sin(a) * q); } x.closePath(); x.fillStyle = '#ff6f5e'; x.fill(); x.stroke(); x.restore();
        // goteo de pintura fresca
        for (let k = 0; k < 4; k++) r(['#2fb9b3', '#ff6f5e', '#ffc53d', '#a77bd8'][k], 24 + k * 19, 30, 1, 2 + ((t / 260 + k * 5) % 10));
        // grabadora que late con el beat
        const p = Math.round(golpe * 2); r('#1d1420', 112, 25, 40, 19); r('#3d4250', 113, 26, 38, 17); r('#1d1420', 120, 20, 24, 1); r('#1d1420', 119, 20, 2, 6); r('#1d1420', 143, 20, 2, 6);
        [121, 143].forEach(a => { x.fillStyle = '#12141c'; x.beginPath(); x.arc(a, 36, 6, 0, 7); x.fill(); x.fillStyle = '#ffc53d'; x.beginPath(); x.arc(a, 36, 2 + p, 0, 7); x.fill(); });
        r('#cfd6e4', 128, 31, 8, 6); r('#e5534b', 129, 33, 6, 2); for (let i = 0; i < 6; i++) { const h = 1 + Math.round(Math.abs(Math.sin(compas * 1.6 + i)) * 3); r('#2fd0c0', 126 + i * 2, 30 - h, 1, h); }
        r('#4a4452', 0, 44, W, 8); r('#6a6272', 0, 44, W, 1);
        return;
      }
      // fiestaCuadra (cierre): noche, bombillos, DJ con dos tornamesas y el parche con las manos arriba
      cielo('#140f2a', '#3a1f5c', '#7a3060');
      [[0, 40, 26], [44, 34, 32], [112, 38, 30], [154, 40, 24]].forEach(([a, w, h], k) => { ladrillo(a, 44 - h, w, h, ['#5a2b34', '#6b3336', '#532a3c', '#643038'][k], '#42202a'); for (let wy = 48 - h; wy < 32; wy += 8) for (let wx = a + 4; wx < a + w - 5; wx += 8) r(Math.sin(wx + wy * 2) > 0 ? '#ffd27a' : '#3a2240', wx, wy, 4, 4); });
      for (let i = 0; i < W; i += 1) if (i % 2 === 0) r('#20162c', i, 7 + 5 * Math.sin(Math.PI * ((i % 64) / 64)), 1, 1);
      for (let i = 4; i < W; i += 10) { const on = Math.floor(compas + i / 10) % 3; r(['#ffc53d', '#ff6f5e', '#2fd0c0'][on], i, 8 + 5 * Math.sin(Math.PI * ((i % 64) / 64)), 2, 3); }   // bombillos
      r('#1d1420', 72, 27, 48, 17); r('#3d4250', 73, 28, 46, 3);
      [82, 110].forEach((a, k) => { x.fillStyle = '#0d0d14'; x.beginPath(); x.ellipse(a, 27, 8, 3, 0, 0, 7); x.fill(); const g0 = t / 260 + k; r('#ffc53d', a - 1 + Math.cos(g0) * 5, 26 + Math.sin(g0) * 2, 2, 1); r('#e5534b', a - 1, 26, 2, 2); });
      [58, 122].forEach(a => { r('#12141c', a, 18, 12, 26); x.fillStyle = '#3d4250'; x.beginPath(); x.arc(a + 6, 25, 3, 0, 7); x.arc(a + 6, 36, 4 + golpe, 0, 7); x.fill(); });
      r('#2a1f33', 0, 44, W, 8);
      for (let k = 0; k < 13; k++) { const a = 6 + k * 15, y0 = 46 - Math.round(Math.abs(Math.sin(compas * Math.PI / 2 + k * 0.4)) * 2); r('#0f0b18', a, y0, 6, 6); r('#0f0b18', a + 1, y0 - 4, 4, 4); r('#0f0b18', a - 1 + (k % 2) * 7, y0 - 7, 1, 8); }   // el público
      return;
    }
    // fondos de la piel «hongdae» (Café en Hongdae): café con bubble tea, calle de Hongdae, cabina de fotos y picnic en el Han
    if (tipo === 'cafe') {
      const g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#fbeee0'); g.addColorStop(1, '#f6e1cc'); x.fillStyle = g; x.fillRect(0, 0, W, H);
      x.fillStyle = '#f3dcc4'; for (let i = 0; i < W; i += 8) x.fillRect(i, 0, 4, 30);                                 // papel de rayas
      x.fillStyle = '#c99a74'; x.fillRect(14, 4, 44, 24); x.fillStyle = '#cfe8f7'; x.fillRect(16, 6, 40, 20);           // ventana con cielo
      for (let k = 0; k < 2; k++) { const nx = 16 + ((t / 90 + k * 22) % 48) - 6; x.fillStyle = '#ffffff'; x.fillRect(Math.round(nx), 10 + k * 7, 7, 2); x.fillRect(Math.round(nx) + 2, 9 + k * 7, 3, 1); }
      x.fillStyle = '#c99a74'; x.fillRect(35, 6, 2, 20); x.fillRect(16, 15, 40, 1);
      x.fillStyle = '#ffb3c8'; x.fillRect(12, 3, 48, 2); for (let i = 12; i < 60; i += 4) x.fillRect(i, 5, 2, 2);        // cortina rosa
      x.fillStyle = '#a8734f'; x.fillRect(76, 12, 60, 2);                                                              // repisa con tazas
      [[80, '#ff9db6'], [92, '#9fe0c8'], [104, '#fff3dc'], [116, '#a9d3f5'], [128, '#f5c08a']].forEach(([cx, c]) => { x.fillStyle = c; x.fillRect(cx, 7, 6, 5); x.fillStyle = '#a8734f'; x.fillRect(cx + 6, 8, 1, 3); });
      x.fillStyle = '#a8734f'; x.fillRect(0, 34, W, 3); x.fillStyle = '#c99a74'; x.fillRect(0, 37, W, 7);               // barra del café
      // bubble tea con perlas que suben y bajan, y una taza humeando
      x.fillStyle = '#f7d6b0'; x.fillRect(150, 20, 10, 14); x.fillStyle = '#ffffff'; x.fillRect(150, 19, 10, 1); x.fillStyle = '#ff6f91'; x.fillRect(156, 12, 2, 9);
      for (let k = 0; k < 6; k++) { const by = 31 - Math.abs(Math.sin(t / 500 + k)) * 3; x.fillStyle = '#4a2c1c'; x.fillRect(151 + (k % 3) * 3, Math.round(by) - Math.floor(k / 3) * 2, 2, 2); }
      x.fillStyle = '#ffffff'; x.fillRect(170, 27, 9, 7); x.fillRect(179, 29, 2, 3); x.fillStyle = '#a8734f'; x.fillRect(171, 28, 7, 2);
      for (let k = 0; k < 3; k++) { const v = ((t / 40 + k * 7) % 20); x.fillStyle = `rgba(255,255,255,${0.8 - v / 25})`; x.fillRect(172 + k * 2 + Math.round(Math.sin(t / 300 + k) * 1), 25 - Math.round(v / 2), 1, 2); }
      x.fillStyle = '#e8cdb0'; x.fillRect(0, 44, W, 8); x.fillStyle = '#dcbd9c'; for (let i = 0; i < W; i += 10) x.fillRect(i, 44, 1, 8);
      return;
    }
    if (tipo === 'hongdae') {
      const g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#cdeafc'); g.addColorStop(1, '#fde7ef'); x.fillStyle = g; x.fillRect(0, 0, W, H);
      for (let k = 0; k < 3; k++) { const nx = ((t / 120 + k * 70) % (W + 30)) - 20; x.fillStyle = '#ffffff'; x.fillRect(Math.round(nx), 4 + k * 3, 14, 3); x.fillRect(Math.round(nx) + 3, 2 + k * 3, 7, 2); }
      // edificios de colores con toldos y letreros sin letras que se encienden
      [[0, 24, '#ffd1dc', '#e3809f'], [30, 28, '#fff3dc', '#d4ad78'], [62, 22, '#c9efdd', '#5fb68e'], [92, 30, '#e4d6fc', '#9878dc'], [126, 26, '#ffd9bf', '#e0915e'], [158, 24, '#d3e8fb', '#6fa6dc']].forEach(([bx, bh, c, o], k) => {
        x.fillStyle = c; x.fillRect(bx, 40 - bh, 30, bh); x.fillStyle = o; x.fillRect(bx, 40 - bh, 30, 1);
        for (let wy = 44 - bh; wy < 30; wy += 5) for (let wx = bx + 3; wx < bx + 27; wx += 6) { x.fillStyle = '#ffffff'; x.fillRect(wx, wy, 3, 3); }
        for (let i = 0; i < 30; i += 2) { x.fillStyle = i % 4 ? o : '#ffffff'; x.fillRect(bx + i, 31, 2, 3); }
        x.fillStyle = Math.sin(t / 400 + k * 1.7) > 0 ? '#ff6f91' : '#ffd36e'; x.fillRect(bx + 8, 42 - bh, 12, 3);
      });
      x.fillStyle = '#f0e4d8'; x.fillRect(0, 40, W, 4); x.fillStyle = '#d9c7b6'; x.fillRect(0, 44, W, 8); for (let i = 0; i < W; i += 6) { x.fillStyle = '#cdb8a6'; x.fillRect(i, 46, 3, 1); }
      // notas musicales de un músico callejero
      for (let k = 0; k < 3; k++) { const v = (t / 50 + k * 13) % 30; x.fillStyle = `rgba(217,88,122,${1 - v / 30})`; const nx = 100 + k * 4 + Math.round(Math.sin(t / 300 + k) * 2), ny = 36 - Math.round(v); x.fillRect(nx, ny, 2, 2); x.fillRect(nx + 1, ny - 3, 1, 3); }
      return;
    }
    if (tipo === 'photobooth') {
      const g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#ffe4ec'); g.addColorStop(1, '#fbd3de'); x.fillStyle = g; x.fillRect(0, 0, W, H);
      for (let i = 0; i < W; i += 12) for (let j = 2; j < 34; j += 12) { x.fillStyle = (i + j) % 24 ? '#ffffff' : '#ffc2d2'; x.fillRect(i + (j % 24 ? 6 : 0), j, 2, 2); }
      // cordel con photocards colgadas que se mecen
      x.fillStyle = '#c99a74'; for (let i = 0; i < W; i++) x.fillRect(i, 6 + Math.round(2 * Math.sin(i / 30)), 1, 1);
      [12, 40, 68, 120, 148, 176].forEach((px, k) => { const d = Math.round(Math.sin(t / 600 + k) * 1); const py = 7 + Math.round(2 * Math.sin(px / 30)); x.fillStyle = '#ffffff'; x.fillRect(px + d, py, 9, 12); x.fillStyle = ['#ffd1dc', '#c9efdd', '#e4d6fc', '#ffd9bf', '#d3e8fb', '#fff0a3'][k]; x.fillRect(px + 1 + d, py + 1, 7, 7); x.fillStyle = '#f29bb0'; x.fillRect(px + 3 + d, py + 4, 3, 2); });
      // la cabina con su cortina y el flash
      x.fillStyle = '#f29bb0'; x.fillRect(84, 14, 28, 30); x.fillStyle = '#ffffff'; x.fillRect(86, 16, 24, 6); x.fillStyle = '#d9587a'; for (let i = 0; i < 24; i += 3) x.fillRect(86 + i, 24, 2, 20);
      const flash = (t / 2200) % 1; if (flash < 0.08) { x.fillStyle = `rgba(255,255,255,${0.75 - flash * 9})`; x.fillRect(0, 0, W, H); }
      x.fillStyle = '#f7c5d2'; x.fillRect(0, 44, W, 8); x.fillStyle = '#efb3c3'; for (let i = 0; i < W; i += 8) x.fillRect(i, 44, 4, 8);
      return;
    }
    // fondos de la piel «debut»: estudio de baile por la mañana y festival en el prado al atardecer
    if (tipo === 'salaBaile') {
      const g = x.createLinearGradient(0, 0, 0, 38); g.addColorStop(0, '#f6cfa8'); g.addColorStop(1, '#ffe6c9'); x.fillStyle = g; x.fillRect(0, 0, W, H);
      for (let i = 0; i < 3; i++) { const vx = 8 + i * 25; x.fillStyle = '#b9785a'; x.fillRect(vx, 4, 22, 26); const v = x.createLinearGradient(0, 5, 0, 29); v.addColorStop(0, '#8fd0f0'); v.addColorStop(1, '#ffe9a8'); x.fillStyle = v; x.fillRect(vx + 2, 6, 18, 22); x.fillStyle = '#b9785a'; x.fillRect(vx + 10, 6, 1, 22); x.fillRect(vx + 2, 16, 18, 1); }   // ventanales
      x.fillStyle = '#c98f6b'; x.fillRect(88, 3, 98, 33); x.fillStyle = '#cfe3ea'; x.fillRect(90, 5, 94, 31); x.fillStyle = 'rgba(255,255,255,.55)'; for (let k = 0; k < 4; k++) { const mx = 94 + ((k * 26 + t / 220) % 84); for (let j = 0; j < 30; j++) x.fillRect(Math.round(Math.min(182, mx + j * 0.4)), 35 - j, 2, 1); }   // espejo
      x.fillStyle = '#e9c39f'; x.fillRect(90, 30, 94, 6);
      x.fillStyle = '#8a5a44'; x.fillRect(88, 25, 98, 2); [96, 136, 176].forEach(b => x.fillRect(b, 25, 2, 13));   // barra
      x.fillStyle = '#c98a5c'; x.fillRect(0, 38, W, 14); x.fillStyle = '#b87a4e'; for (let j = 0; j < 3; j++) { x.fillRect(0, 42 + j * 4, W, 1); for (let i = (j * 13) % 26; i < W; i += 26) x.fillRect(i, 39 + j * 4, 1, 4); }   // piso de madera
      x.fillStyle = 'rgba(255,244,200,.35)'; for (let i = 0; i < 3; i++) for (let j = 0; j < 13; j++) x.fillRect(16 + i * 25 + j, 39 + j, 16, 1);   // sol en el piso
      const n = Math.sin(t / 180) > 0; x.fillStyle = '#4a2b3a'; x.fillRect(80, 24, 9, 16); x.fillStyle = n ? '#ff9a76' : '#c06a5a'; x.fillRect(82, 32, 5, 5); x.fillStyle = '#ffd36e'; x.fillRect(83, 27, 3, 3);   // parlante que late
      return;
    }
    if (tipo === 'festival') {
      const g = x.createLinearGradient(0, 0, 0, 40); g.addColorStop(0, '#5b3a86'); g.addColorStop(0.5, '#e8757a'); g.addColorStop(1, '#ffd08a'); x.fillStyle = g; x.fillRect(0, 0, W, H);
      x.fillStyle = '#fff0b8'; x.beginPath(); x.arc(38, 31, 9, 0, 7); x.fill();
      x.fillStyle = '#a4577e'; for (let i = 0; i < W; i++) { const y = 30 + Math.round(Math.sin(i / 19) * 3 + Math.sin(i / 7)); x.fillRect(i, y, 1, 44 - y); } x.fillStyle = '#5f8f62'; x.fillRect(0, 40, W, 12); x.fillStyle = '#7fb070'; for (let i = 0; i < W; i += 5) x.fillRect(i, 40 + (i % 3), 2, 1);
      x.fillStyle = '#3a2140'; x.fillRect(84, 8, 4, 34); x.fillRect(152, 8, 4, 34); x.fillRect(80, 6, 80, 4); x.fillStyle = '#4d2c52'; x.fillRect(88, 10, 64, 26); x.fillStyle = '#6e4066'; x.fillRect(78, 36, 84, 6);   // tarima
      for (let k = 0; k < 4; k++) { const a = Math.sin(t / 800 + k * 1.7) * 9; x.fillStyle = ['rgba(255,211,110,.28)', 'rgba(127,224,207,.25)', 'rgba(255,143,179,.28)', 'rgba(214,176,255,.28)'][k]; x.beginPath(); x.moveTo(96 + k * 16, 10); x.lineTo(90 + k * 16 + a, 36); x.lineTo(102 + k * 16 + a, 36); x.fill(); }
      for (let i = 0; i < W; i += 7) { const y = 5 + Math.round(3 * Math.sin((i % 42) / 42 * Math.PI)); x.fillStyle = Math.sin(t / 300 + i) > 0 ? '#ffe9a8' : '#d9935f'; x.fillRect(i, y, 2, 2); }   // guirnalda de luces
      for (let i = 2; i < W; i += 8) { const y = 45 + (i % 3), s = Math.round(Math.sin(t / 240 + i / 9) * 1.4); x.fillStyle = '#3a2140'; x.fillRect(i, y, 4, 7); x.fillRect(i + 1, y - 2, 2, 2); x.fillStyle = ['#ff9a76', '#ffd36e', '#7fe0cf', '#ff8fb3'][(i >> 3) % 4]; x.fillRect(i + 3 + s, y - 5, 2, 3); }
      return;
    }
    if (tipo === 'hanpicnic') {
      const g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#ffb3a7'); g.addColorStop(0.55, '#ffd9a8'); g.addColorStop(1, '#ffe9c9'); x.fillStyle = g; x.fillRect(0, 0, W, H);
      x.fillStyle = '#fff3c4'; x.beginPath(); x.arc(150, 26, 8, 0, 7); x.fill();
      x.fillStyle = '#b07a8f'; for (let i = 0; i < W; i += 14) { const bh = 6 + ((i * 7) % 9); x.fillRect(i, 28 - bh, 10, bh); }     // ciudad a contraluz
      // puente con arcos y luces de colores que corren
      x.fillStyle = '#8a5a72'; x.fillRect(0, 26, W, 2); for (let i = 0; i < W; i += 24) for (let a = 0; a < 20; a++) x.fillRect(i + a, 28 + Math.round(4 * Math.sin(Math.PI * a / 20)), 1, 1);
      for (let i = 0; i < W; i += 4) { const on = Math.sin(t / 250 - i / 10) > 0.4; x.fillStyle = on ? ['#ff6f91', '#ffd36e', '#7fd3ad', '#8fc6ff'][(i / 4) % 4] : '#c99aa8'; x.fillRect(i, 25, 2, 1); }
      x.fillStyle = '#e9a7a0'; x.fillRect(0, 33, W, 8); for (let i = 0; i < W; i += 5) { if (Math.sin(t / 300 + i) > 0.5) { x.fillStyle = '#fff3c4'; x.fillRect(i, 35 + (i % 5), 3, 1); } }   // río Han
      // mantel de picnic a cuadros y lightsticks que se mueven
      x.fillStyle = '#9fd8a8'; x.fillRect(0, 41, W, 11);
      for (let i = 40; i < 152; i += 4) for (let j = 43; j < 52; j += 4) { x.fillStyle = ((i + j) / 4) % 2 ? '#ff9db6' : '#ffffff'; x.fillRect(i, j, 4, 4); }
      for (let k = 0; k < 6; k++) { const lx = 18 + k * 32, ang = Math.sin(t / 260 + k) * 3; x.fillStyle = '#ffffff'; x.fillRect(lx + Math.round(ang / 2), 30, 1, 6); x.fillStyle = ['#ff6f91', '#c9a8ff', '#ffd36e'][k % 3]; x.fillRect(lx - 1 + Math.round(ang), 27, 3, 3); x.fillStyle = 'rgba(255,255,255,.5)'; x.fillRect(lx + Math.round(ang), 26, 1, 1); }
      return;
    }
    if (tipo === 'mesa' || tipo === 'ruleta' || tipo === 'naipes' || tipo === 'salon') {
      const g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, tipo === 'salon' ? '#2b1d12' : '#f6efdc'); g.addColorStop(1, tipo === 'salon' ? '#4a2f1a' : '#efe4c6');
      x.fillStyle = g; x.fillRect(0, 0, W, H);
      if (tipo !== 'salon') {
        x.fillStyle = '#e6d7ae'; for (let fx = 0; fx < W; fx += 16) for (let fy = 0; fy < 34; fy += 16) { x.fillRect(fx + 7, fy + 3, 2, 2); x.fillRect(fx + 6, fy + 4, 4, 1); }   // papel tapiz
        x.fillStyle = '#b8860b'; x.fillRect(0, 34, W, 2);                                                                                      // borde dorado de la mesa
        x.fillStyle = '#1f7a4d'; x.fillRect(0, 36, W, 16); x.fillStyle = '#26905b'; for (let i = 0; i < W; i += 5) x.fillRect(i, 38 + (i % 3), 2, 1);   // fieltro
        x.fillStyle = '#f6efdc'; x.fillRect(0, 50, W, 2);
      }
      if (tipo === 'mesa') {
        // pilas de fichas y un dado que rueda por el fieltro
        [[132, '#b3261e'], [140, '#1d2632'], [148, '#3a7bd5']].forEach(([fx, c], k) => { for (let j = 0; j < 3 + k; j++) { x.fillStyle = c; x.fillRect(fx, 44 - j * 2, 7, 2); x.fillStyle = '#fffaf0'; x.fillRect(fx + 3, 44 - j * 2, 1, 1); } });
        const dx = (t / 25) % (W + 20) - 10, cara = Math.floor(t / 300) % 6;
        x.fillStyle = '#fffaf0'; x.fillRect(Math.round(dx), 40, 6, 6); x.fillStyle = '#1d2632';
        [[0, 0], [1, 1], [2, 2], [0, 2], [2, 0], [1, 0]].slice(0, cara + 1).forEach(([a, b]) => x.fillRect(Math.round(dx) + 1 + a * 2, 41 + b * 2, 1, 1));
        return;
      }
      if (tipo === 'ruleta') {
        // la ruleta vista de frente: sectores que giran y la bolita que da vueltas
        const cx0 = 150, cy0 = 22, R = 14;
        for (let k = 0; k < 18; k++) { const a0 = k * Math.PI / 9 + t / 900, a1 = a0 + Math.PI / 9; x.fillStyle = k === 0 ? '#1f7a4d' : k % 2 ? '#b3261e' : '#1d2632'; x.beginPath(); x.moveTo(cx0, cy0); x.arc(cx0, cy0, R, a0, a1); x.fill(); }
        x.strokeStyle = '#b8860b'; x.lineWidth = 2; x.beginPath(); x.arc(cx0, cy0, R + 1, 0, 7); x.stroke();
        x.fillStyle = '#d4af37'; x.beginPath(); x.arc(cx0, cy0, 4, 0, 7); x.fill();
        const ab = -t / 400; x.fillStyle = '#ffffff'; x.fillRect(Math.round(cx0 + Math.cos(ab) * (R - 3)) - 1, Math.round(cy0 + Math.sin(ab) * (R - 3)) - 1, 2, 2);
        return;
      }
      if (tipo === 'naipes') {
        // abanico de naipes sobre la mesa y uno que se voltea
        [[120, '#b3261e'], [130, '#1d2632'], [140, '#b3261e'], [150, '#1d2632']].forEach(([fx, c]) => { x.fillStyle = '#d6cdb4'; x.fillRect(fx, 38, 9, 12); x.fillStyle = '#fffaf0'; x.fillRect(fx + 1, 39, 7, 10); x.fillStyle = c; x.fillRect(fx + 3, 42, 3, 3); });
        const giro = Math.abs(Math.sin(t / 700)), ancho = Math.max(1, Math.round(9 * giro));
        x.fillStyle = Math.sin(t / 700) > 0 ? '#1f5c8f' : '#fffaf0'; x.fillRect(170 - Math.floor(ancho / 2), 38, ancho, 12);
        return;
      }
      // salón: luces doradas que titilan sobre un letrero y la mesa al fondo
      for (let k = 0; k < 24; k++) { const lx = 8 + k * 8; x.fillStyle = Math.sin(t / 250 + k) > 0 ? '#ffd76a' : '#7a5a1e'; x.fillRect(lx, 4, 2, 2); x.fillRect(lx, 30, 2, 2); }
      x.fillStyle = '#5e1712'; x.fillRect(40, 9, 112, 18); x.fillStyle = '#d4af37'; x.fillRect(40, 9, 112, 1); x.fillRect(40, 26, 112, 1);
      [[52, '#b3261e'], [70, '#1d2632'], [88, '#1f7a4d'], [106, '#d4af37'], [124, '#b3261e'], [142, '#1d2632']].forEach(([fx, c], k) => { x.fillStyle = '#fffaf0'; x.beginPath(); x.arc(fx, 18, 5, 0, 7); x.fill(); x.fillStyle = c; x.beginPath(); x.arc(fx, 18, 3.5 + Math.sin(t / 300 + k) * 0.6, 0, 7); x.fill(); });
      x.fillStyle = '#1f7a4d'; x.fillRect(0, 40, W, 12); x.fillStyle = '#b8860b'; x.fillRect(0, 39, W, 1);
      return;
    }
    // fondos de la piel «taller» (claros): taller con tablero de herramientas, laboratorio, túnel de viento y planta
    if (tipo === 'taller' || tipo === 'laboratorio' || tipo === 'tunel' || tipo === 'planta') {
      const cieloT = { taller: ['#e9eef3', '#dfe6ee'], laboratorio: ['#f3f6f9', '#e7eef5'], tunel: ['#e3edf6', '#f1f5f9'], planta: ['#cfe3f5', '#fbe8d8'] }[tipo];
      const g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, cieloT[0]); g.addColorStop(1, cieloT[1]);
      x.fillStyle = g; x.fillRect(0, 0, W, H);
      if (tipo === 'taller') {
        x.fillStyle = '#d3dce6'; for (let fy = 4; fy < 36; fy += 4) for (let fx = 3 + (fy % 8 ? 2 : 0); fx < W; fx += 4) x.fillRect(fx, fy, 1, 1);   // tablero perforado
        x.fillStyle = '#8b8f9c'; [[60, 8], [100, 10], [140, 7]].forEach(([hx, hy]) => { x.fillRect(hx, hy, 2, 14); x.fillRect(hx - 2, hy, 6, 3); });   // herramientas colgadas
        x.fillStyle = '#e0702a'; x.fillRect(80, 9, 8, 3); x.fillRect(83, 12, 2, 10);
        x.fillStyle = '#b07a4a'; x.fillRect(0, 40, W, 4); x.fillStyle = '#7a5230'; x.fillRect(0, 44, W, 8);   // mesa de trabajo
        x.fillStyle = '#9aa5b3'; x.fillRect(0, 50, W, 2);
        return;
      }
      if (tipo === 'laboratorio') {
        x.fillStyle = '#dde5ee'; for (let fy = 0; fy < 40; fy += 8) for (let fx = (fy / 8) % 2 ? -6 : 0; fx < W; fx += 12) x.fillRect(fx, fy, 11, 7);   // baldosas
        x.fillStyle = '#f7f9fb'; for (let fy = 0; fy < 40; fy += 8) for (let fx = (fy / 8) % 2 ? -6 : 0; fx < W; fx += 12) x.fillRect(fx + 1, fy + 1, 9, 5);
        x.fillStyle = '#9aa5b3'; x.fillRect(50, 16, 92, 2);   // repisa
        [[56, '#6cc070'], [70, '#58c4dc'], [86, '#e5534b'], [104, '#f2c14e'], [122, '#a77bd8']].forEach(([fx, c], k) => {
          x.fillStyle = '#cfd6e4'; x.fillRect(fx, 8, 6, 8); x.fillStyle = c; x.fillRect(fx + 1, 12 + (k % 2), 4, 4 - (k % 2));
          if (Math.sin(t / 300 + k) > 0.6) { x.fillStyle = 'rgba(255,255,255,.9)'; x.fillRect(fx + 2, 6 - Math.floor((t / 120 + k) % 4), 1, 1); } });
        x.fillStyle = '#5b6878'; x.fillRect(0, 42, W, 2); x.fillStyle = '#cdd7e2'; x.fillRect(0, 44, W, 8);
        return;
      }
      if (tipo === 'tunel') {
        // líneas de corriente que pasan de izquierda a derecha y se curvan alrededor de un cilindro (flujo cruzado)
        const cx0 = 120, cy0 = 24, R = 6;
        for (let k = 0; k < 8; k++) {
          const y0 = 5 + k * 5, d = y0 - cy0;
          for (let i = 0; i < W; i += 2) {
            const dx = i - cx0, rr = dx * dx + d * d, def = rr > R * R ? (R * R * d) / rr : 0;
            const yy = y0 + def * 1.2;
            const on = ((i - t / 15 + k * 7) % 16 + 16) % 16 < 8;
            x.fillStyle = on ? '#2f7bbf' : '#a9c9e8'; x.fillRect(i, Math.round(yy), 1, 1);
          }
        }
        x.fillStyle = '#e0702a'; x.beginPath(); x.arc(cx0, cy0, R, 0, 7); x.fill(); x.fillStyle = '#f4b183'; x.fillRect(cx0 - 3, cy0 - 3, 2, 2);
        x.fillStyle = '#8b8f9c'; x.fillRect(0, 0, W, 2); x.fillRect(0, 44, W, 8); x.fillStyle = '#cfd6e4'; for (let i = 0; i < W; i += 12) x.fillRect(i, 46, 8, 1);
        return;
      }
      // planta: naves industriales, chimenea con vapor y tuberías
      x.fillStyle = '#b8c6d6'; x.fillRect(20, 22, 60, 22); x.fillRect(110, 26, 70, 18);
      for (let k = 0; k < 4; k++) { x.fillStyle = '#a3b3c6'; x.fillRect(22 + k * 15, 18, 12, 4); }
      x.fillStyle = '#8b9bb0'; x.fillRect(86, 8, 8, 36); x.fillStyle = '#e0702a'; x.fillRect(86, 12, 8, 2);
      for (let k = 0; k < 5; k++) { const f = ((t / 900 + k / 5) % 1), r = 2 + f * 6; x.fillStyle = 'rgba(255,255,255,' + (0.85 - f * 0.8).toFixed(2) + ')'; x.beginPath(); x.arc(90 + f * 18, 6 - f * 6, r, 0, 7); x.fill(); }
      x.fillStyle = '#7f8fa3'; x.fillRect(0, 36, W, 2); x.fillStyle = '#e0702a'; x.fillRect(0, 39, W, 2);
      x.fillStyle = '#9aa5b3'; x.fillRect(0, 44, W, 8); x.fillStyle = '#b8c3cf'; for (let i = 0; i < W; i += 10) x.fillRect(i, 45, 6, 1);
      return;
    }
    const pastel = { prado: ['#dceef6', '#eef6e2'], arroyo: ['#d4ebf3', '#e8f3e6'], claro: ['#e4f1e0', '#f7f2e3'], cielo: ['#cfe6fb', '#fbe3ef'], jardin: ['#d9ecfb', '#f5e6fb'], lago: ['#cbe4f7', '#e7f1fb'], atardecer2: ['#e9d9fb', '#ffd9cf'], concierto: ['#2a1f4f', '#5b3f8f'] };
    if (pastel[tipo]) {
      const [a, b] = pastel[tipo];
      const g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, a); g.addColorStop(1, b);
      x.fillStyle = g; x.fillRect(0, 0, W, H);
      if (tipo === 'concierto') {
        // reflectores que barren el escenario y un público de luces moradas que titilan
        for (let k = 0; k < 3; k++) {
          const ang = Math.sin(t / 900 + k * 2.1) * 0.5, cx0 = 40 + k * 56;
          x.fillStyle = 'rgba(255,240,200,.10)'; x.beginPath(); x.moveTo(cx0, 0); x.lineTo(cx0 + Math.tan(ang - 0.18) * 52, 52); x.lineTo(cx0 + Math.tan(ang + 0.18) * 52, 52); x.fill();
        }
        estrellas.forEach(([ex, ey, k]) => { if (Math.sin(t / 500 + ex) > 0.3) { x.fillStyle = '#efe3ff'; x.fillRect(ex, ey % 18, 1, 1); } });
        x.fillStyle = '#3b2b68'; x.fillRect(0, 44, W, 8);
        for (let i = 2; i < W; i += 6) { const on = Math.sin(t / 260 + i * 0.7) > -0.2; x.fillStyle = on ? '#c9a8ff' : '#7f5fc4'; x.fillRect(i, 46 + (i % 3), 2, 2); }
        return;
      }
      // nubes suaves, colinas menta y pasto con flores pastel; en «lago», agua que brilla
      x.fillStyle = 'rgba(255,255,255,.75)';
      for (let k = 0; k < 4; k++) { const nx = ((k * 61 + t / (90 + k * 30)) % (W + 30)) - 20, ny = 5 + (k * 7) % 14; x.fillRect(nx, ny, 14, 3); x.fillRect(nx + 3, ny - 2, 8, 2); }
      x.fillStyle = tipo === 'atardecer2' ? '#cdb3ea' : '#bfe6d2';
      for (let i = 0; i < W; i++) { const yy = 34 + Math.round(Math.sin(i / 21) * 3 + Math.sin(i / 8)); x.fillRect(i, yy, 1, 44 - yy); }
      x.fillStyle = tipo === 'atardecer2' ? '#a8d9be' : '#a5dcc0'; x.fillRect(0, 44, W, 8);
      x.fillStyle = '#8ccfad'; for (let i = 0; i < W; i += 7) x.fillRect(i, 44, 3, 1);
      if (tipo === 'prado' || tipo === 'claro' || tipo === 'arroyo') {
        for (const [ax, h] of [[18, 14], [150, 18], [176, 12]]) { x.fillStyle = '#9b7a55'; x.fillRect(ax, 44 - h + 6, 2, h - 6); x.fillStyle = '#8fc7a0'; x.beginPath(); x.arc(ax + 1, 44 - h + 4, 6, 0, 7); x.fill(); x.fillStyle = '#a9d6b4'; x.beginPath(); x.arc(ax - 1, 44 - h + 2, 3, 0, 7); x.fill(); }
      }
      const flores = ['#ff9db6', '#c9a8ff', '#fff0a3', '#ffffff'];
      for (let i = 4; i < W; i += 13) { x.fillStyle = flores[i % 4]; x.fillRect(i, 46 + (i % 3), 1, 1); }
      if (tipo === 'lago' || tipo === 'arroyo') {
        x.fillStyle = '#9fcbef'; x.fillRect(0, 47, W, 5);
        x.fillStyle = '#e6f3ff'; for (let i = 0; i < W; i += 9) x.fillRect((i + Math.floor(t / 80)) % W, 48 + (i % 2), 4, 1);
      }
      return;
    }
    const [a, b] = cielos[tipo] || cielos.noche;
    const g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, a); g.addColorStop(1, b);
    x.fillStyle = g; x.fillRect(0, 0, W, H);
    const deDia = tipo === 'bosque' || tipo === 'rio' || tipo === 'atardecer';
    if (!deDia) estrellas.forEach(([ex, ey, k]) => { const on = Math.sin(t / 600 + ex) > 0.2 - k * 0.3; if (on) { x.fillStyle = k ? '#8fa3c8' : '#e9e2c8'; x.fillRect(ex, ey, 1, 1); } });
    if (deDia) {
      // colinas al fondo y pasto con florecitas; en «rio», una franja de agua que corre
      x.fillStyle = '#2f5a45';
      for (let i = 0; i < W; i++) { const yy = 36 + Math.round(Math.sin(i / 23) * 3 + Math.sin(i / 9)); x.fillRect(i, yy, 1, 44 - yy); }
      x.fillStyle = '#3e7a4f'; x.fillRect(0, 44, W, 8);
      x.fillStyle = '#5aa364'; for (let i = 0; i < W; i += 7) x.fillRect(i, 44, 3, 1);
      for (let i = 5; i < W; i += 23) { x.fillStyle = i % 2 ? '#f2c14e' : '#e5534b'; x.fillRect(i, 46, 1, 1); }
      if (tipo === 'rio') {
        x.fillStyle = '#2d6f9a'; x.fillRect(0, 47, W, 5);
        x.fillStyle = '#58c4dc';
        for (let i = 0; i < W; i += 9) x.fillRect((i + Math.floor(t / 70)) % W, 48 + (i % 2), 4, 1);
      }
      return;
    }
    if (tipo === 'puerto') {
      x.fillStyle = '#1b3b63'; x.fillRect(0, 40, W, 12);
      x.fillStyle = '#2d5a8c';
      for (let i = 0; i < W; i += 8) { const o = Math.round(Math.sin(t / 400 + i / 9) * 1.5); x.fillRect((i + Math.floor(t / 90)) % W, 42 + o, 4, 1); }
    } else {
      x.fillStyle = tipo === 'oficina' ? '#3a2f45' : '#262c3d'; x.fillRect(0, 44, W, 8);
      x.fillStyle = tipo === 'oficina' ? '#4a3d58' : '#323a50';
      for (let i = 0; i < W; i += 12) x.fillRect(i, 44, 6, 1);
    }
  }
  function pinta(x, nombre, px, py, esc) { const im = img(nombre); x.drawImage(im, Math.round(px), Math.round(py), im.width * (esc || 1), im.height * (esc || 1)); }
  function escena(canvas, def) {
    canvas.width = W; canvas.height = H; canvas.classList.add('px');
    const x = canvas.getContext('2d'); x.imageSmoothingEnabled = false;
    let vivo = true;
    function cuadro(t) {
      if (!vivo || !document.body.contains(canvas)) return;
      fondo(x, def.fondo, t);
      (def.items || []).forEach((it, k) => {
        let px = it.x, py = it.y, nombre = it.s;
        const fase = t / 1000 + k * 0.7;
        if (it.a === 'bob') py += Math.round(Math.sin(fase * 2.2) * 1.5);
        if (it.a === 'flota') py += Math.round(Math.sin(fase * 1.4) * 1.2);
        if (it.a === 'camina') { const rango = it.r || 40; px += Math.round(((t / 45) % (rango * 2)) < rango ? ((t / 45) % rango) : rango - ((t / 45) % rango)); }
        if (it.a === 'cruza') { px = ((it.x + t / (it.v || 40)) % (W + 40)) - 30; }
        if (it.a === 'parpadea' && S[nombre + '_parpadea'] && Math.floor(t / 180) % 17 === 0) nombre = nombre + '_parpadea';
        if (it.a === 'baila' && S[nombre + '_baila1']) {   // pasito de baile: alterna los brazos y rebota
          const paso = Math.floor(t / 260 + k) % 4;
          nombre = paso === 1 ? nombre + '_baila1' : paso === 3 ? nombre + '_baila2' : nombre + '_feliz';
          py -= paso % 2 ? 2 : 0;
        }
        if (it.a === 'brilla' && Math.floor(t / 300 + k) % 4 === 0) return;
        if (it.a === 'gira') {
          const im = img(nombre), s = Math.abs(Math.cos(fase * 2.5)), w = Math.max(1, Math.round(im.width * s * (it.e || 1)));
          x.drawImage(im, Math.round(px + (im.width * (it.e || 1) - w) / 2), py, w, im.height * (it.e || 1)); return;
        }
        pinta(x, nombre, px, py, it.e);
      });
      if (def.texto) { x.fillStyle = 'rgba(0,0,0,.0)'; }
      requestAnimationFrame(cuadro);
    }
    requestAnimationFrame(cuadro);
    return () => { vivo = false; };
  }
  /* Cara de la mascota para reacciones (acierto / error). */
  function cara(nombre, lado) { return icono(nombre, lado || 40); }

  window.PX = { icono, escena, cara, img, fondo, W, H, sprites: S, escuadron: Object.keys(ESCUADRON) };   // fondo(x, tipo, t): escena de 192 × 52 (la usa la arena del jefe)
})();
