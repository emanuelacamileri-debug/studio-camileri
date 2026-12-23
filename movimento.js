/* Studio Camileri: foto a linguetta, titoli che si ribaltano, casa che si smonta. Tutto segue lo scorrimento. */
(() => {
  const $ = (s, r = document) => [...r.querySelectorAll(s)];
  const fermo = matchMedia('(prefers-reduced-motion: reduce)');
  const lim = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const dolce = (t) => t * t * (3 - 2 * t);

  /* Rettangolo con un angolo tagliato e tutti gli spigoli arrotondati */
  const sagoma = (w, h, angolo, nw, nh, r) => {
    nh = Math.min(nh, h * 0.6); r = Math.min(r, h / 4, nh / 2);
    const p = { tl: [[nw, 0], [w, 0], [w, h], [0, h], [0, nh], [nw, nh]], tr: [[0, 0], [nw, 0], [nw, nh], [w, nh], [w, h], [0, h]], bl: [[0, 0], [w, 0], [w, h], [nw, h], [nw, h - nh], [0, h - nh]] }[angolo];
    let d = '';
    p.forEach((c, i) => {
      const a = p[(i + 5) % 6], b = p[(i + 1) % 6];
      const verso = (q) => { const l = Math.hypot(q[0] - c[0], q[1] - c[1]) || 1, k = Math.min(r, l / 2) / l; return `${(c[0] + (q[0] - c[0]) * k).toFixed(1)} ${(c[1] + (q[1] - c[1]) * k).toFixed(1)}`; };
      d += `${i ? 'L' : 'M'}${verso(a)}Q${c[0].toFixed(1)} ${c[1].toFixed(1)} ${verso(b)}`;
    });
    return `path("${d}Z")`;
  };

  const testata = document.querySelector('.testata');
  const tagli = $('.taglio').map((el) => ({ el, forma: el.querySelector('.forma'), angolo: el.dataset.taglio, nome: el.parentElement.querySelector('.nome'), lato: el.matches('.da-sx') ? -1 : el.matches('.da-dx') ? 1 : 0, scheda: el.matches('.scheda') }));
  const righe = $('.r').map((el) => ({ el, dentro: el.firstElementChild }));
  const nomi = $('.nome').map((el) => ({ el, lettere: $('.lt', el) }));
  const casa = document.querySelector('.smontata'), scena = casa.querySelector('.scena'), svg = casa.querySelector('.casa');
  const pezzi = $('.pezzo'), chiavi = ['architettura', 'edilizia', 'ambiente', 'sostenibilita'];
  const filo = casa.querySelector('.filo');
  const parole = $('.parola');
  let attivo = -2, scelto = -1;

  const accendi = (n) => {
    if (n === attivo) return; attivo = n;
    pezzi.forEach((p, i) => { p.classList.toggle('on', i === n); p.firstElementChild.setAttribute('aria-pressed', i === n); });
    chiavi.forEach((k, i) => $('.p-' + k, svg).forEach((g) => g.classList.toggle('on', i === n)));
  };
  const tira = () => {
    const visibile = attivo >= 0 && innerWidth > 960; filo.style.opacity = visibile ? 1 : 0; if (!visibile) return;
    const s = scena.getBoundingClientRect(), b = pezzi[attivo].getBoundingClientRect();
    const g = { architettura: $('.p-architettura', svg)[1], edilizia: $('.p-edilizia', svg)[1], ambiente: $('.p-ambiente', svg)[0], sostenibilita: $('.p-sostenibilita', svg)[0] }[chiavi[attivo]].getBoundingClientRect();
    const x1 = b.right - s.left + 12, y1 = b.bottom - s.top, x2 = g.left - s.left + g.width * (attivo === 2 ? 0.12 : 0.3), y2 = g.top - s.top + g.height * 0.5;
    const xm = Math.max(x1 + 24, x2 - Math.abs(y2 - y1) * 0.8);
    filo.firstElementChild.setAttribute('d', `M${x1} ${y1}H${xm}L${x2} ${y2}`);
    filo.lastElementChild.setAttribute('cx', x2); filo.lastElementChild.setAttribute('cy', y2);
  };

  const disegna = () => {
    const vh = innerHeight, muovi = !fermo.matches, linea = testata.offsetHeight + 4;
    tagli.forEach((t) => {
      const b = t.el.getBoundingClientRect(); if (b.bottom < -vh || b.top > vh * 2) return;
      const w = b.width, h = b.height;
      const d = muovi ? lim(linea - b.top, 0, h - 3) : 0;
      let nw, nh;
      if (t.nome) { nw = t.nome.offsetWidth; nh = t.nome.offsetHeight; }
      else { nh = lim(h * 0.13, 32, 72); nw = t.angolo === 'tr' ? w * (t.scheda ? 0.3 : 0.5) : w * (t.scheda ? 0.7 : 0.6); }
      const x = muovi && t.lato && innerWidth > 640 ? (1 - dolce(lim((vh * 0.95 - b.top) / (vh * 0.55)))) * w * 1.05 * t.lato : 0;
      t.forma.style.transform = d || x ? `translate(${x.toFixed(1)}px, ${d.toFixed(1)}px)` : '';
      t.forma.style.clipPath = sagoma(w, h - d, t.angolo, nw, t.nome ? Math.max(0.1, nh - d) : nh, 12);
      t.forma.style.visibility = d >= h - 3 ? 'hidden' : '';
    });
    righe.forEach((r) => {
      const b = r.el.getBoundingClientRect(); if (b.bottom < -200 || b.top > vh + 200) return;
      const k = muovi ? lim((linea + b.height * 1.5 - b.top) / (b.height * 1.5)) : 0;
      r.dentro.style.transform = k ? `rotateX(${(k * 90).toFixed(1)}deg)` : ''; r.dentro.style.opacity = k ? 1 - k * k : '';
    });
    nomi.forEach((n) => {
      const b = n.el.getBoundingClientRect(); if (b.bottom < -200 || b.top > vh) return;
      const q = muovi ? lim((linea - b.top + 8) / b.height) : 0;
      n.lettere.forEach((l, i) => { const k = lim(q * 2.2 - i * 0.14); l.style.transform = k ? `rotateX(${(k * 90).toFixed(1)}deg)` : ''; l.style.opacity = k ? 1 - k * k : ''; });
    });
    const c = casa.getBoundingClientRect();
    if (c.top < vh && c.bottom > 0) {
      const corsa = c.height - vh, q = lim(-c.top / corsa);
      const e = muovi ? dolce(lim((q + 0.06) / 0.2)) * (1 - dolce(lim((q - 0.86) / 0.14))) : 1;
      svg.style.setProperty('--e', e.toFixed(4));
      accendi(scelto >= 0 ? scelto : e < 0.6 ? -1 : lim(Math.floor((q - 0.12) / 0.185), 0, 3));
      tira();
    }
    let vicino = 0, dist = 1e9;
    parole.forEach((p, i) => { const b = p.getBoundingClientRect(), k = Math.abs((b.top + b.bottom) / 2 - vh * 0.52); if (k < dist) { dist = k; vicino = i; } });
    parole.forEach((p, i) => p.classList.toggle('on', i === vicino));
  };
  let attesa = 0; const chiedi = () => { if (!attesa) attesa = requestAnimationFrame(() => { attesa = 0; disegna(); }); };
  addEventListener('scroll', chiedi, { passive: true }); addEventListener('resize', chiedi); addEventListener('load', chiedi); fermo.addEventListener('change', chiedi);
  pezzi.forEach((p, i) => {
    const b = p.firstElementChild;
    p.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') { scelto = i; chiedi(); } });
    p.addEventListener('pointerleave', (e) => { if (e.pointerType === 'mouse') { scelto = -1; chiedi(); } });
    b.addEventListener('focus', () => { if (b.matches(':focus-visible')) { scelto = i; chiedi(); } });
    b.addEventListener('blur', () => { scelto = -1; chiedi(); });
    b.addEventListener('click', () => { scelto = i; chiedi(); });
  });
  ['wheel', 'touchmove'].forEach((t) => addEventListener(t, () => { scelto = -1; }, { passive: true }));
  document.fonts.ready.then(chiedi); disegna();
})();
