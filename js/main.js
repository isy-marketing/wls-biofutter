(() => {
  const $ = (s, w = document) => w.querySelector(s), $$ = (s, w = document) => [...w.querySelectorAll(s)];

  /* Kopf, Menü, Leiste am Handy */
  const kopf = $('#kopf'), leiste = $('#anrufen'), kontakt = $('#kontakt');
  const rollen = () => {
    kopf.classList.toggle('fest', scrollY > 60);
    leiste.classList.toggle('da', scrollY > innerHeight * .8 && kontakt.getBoundingClientRect().top > innerHeight * .7);
  };
  addEventListener('scroll', rollen, { passive: true }); rollen();
  const menue = $('#menue');
  $('#menue-auf').onclick = () => menue.showModal();
  $('#menue-zu').onclick = () => menue.close();
  $$('a', menue).forEach(a => a.addEventListener('click', () => menue.close()));
  const links = $$('.kopf nav a');
  const blick = new IntersectionObserver(e => e.forEach(x => { if (x.isIntersecting) links.forEach(a => a.hash === '#' + x.target.id ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current')); }), { rootMargin: '-45% 0px -54%' });
  $$('main > section').forEach(s => blick.observe(s));

  /* Herde: 20 bis 50 Kühe auf der Weide */
  const NAMEN = 'Resi Alma Bella Zenzi Cilli Dora Liesl Flora Gretl Heidi Irmi Jule Kathi Mirl Nanni Olga Paula Vroni Sissi Toni Ulla Wally Anni Burgi Lotte Emma Fanny Gusti Hanni Ida Josefa Klara Lena Moni Nelli Perle Rosl Stella Tilda Ursel Veilchen Wanda Zita Blüml Bruna Falka Linda Rika Selma Edel'.split(' ');
  const FELL = ['#8C6A4E', '#7A5A41', '#9B7A5C', '#6B4E39', '#A58668'];
  const herde = $('#herde'), weide = $('#weide'), regler = $('#regler'), schild = $('#name');
  herde.hidden = false;
  let breit = null;
  const malen = () => {
    const b = innerWidth > 800; if (b === breit) return; breit = b;
    let s = 11; const z = () => (s = s * 16807 % 2147483647) / 2147483647;
    const W = b ? 1600 : 760, H = b ? 700 : 1010, oben = b ? 330 : 270, reihen = b ? [.62, .78, .98, 1.2] : [.62, .66, .72, .78, .86, .94, 1.02, 1.1];
    weide.setAttribute('viewBox', `0 0 ${W} ${H}`);
    const plaetze = [];
    reihen.forEach((g, r) => {
      const n = Math.floor((W - 60) / (116 * g * (b ? 1.16 : 1.06))), y = oben + 46 + (H - oben - 110) * (r / (reihen.length - 1)) ** 1.1;
      for (let i = 0; i < n; i++) plaetze.push({ x: 30 + (W - 60) / n * (i + .04 + z() * .1), y: y + (z() - .5) * 22, g, o: z() });
    });
    const wahl = [...plaetze].sort((a, c) => a.o - c.o).slice(0, 50); wahl.forEach((p, i) => p.i = i);
    wahl.sort((a, c) => a.y - c.y);
    weide.innerHTML = `<g class="pano-klein"><use href="#panorama" x="${b ? 0 : -120}" y="0" width="${b ? 1600 : 1300}" height="${b ? 400 : 325}"/></g>
      <path fill="#6FA350" d="M0 ${oben + 14}C${W * .25} ${oben - 34} ${W * .45} ${oben + 30} ${W * .7} ${oben - 4}S${W * .95} ${oben - 20} ${W} ${oben + 4}V${H}H0Z"/>
      <path fill="#5D9541" d="M0 ${H * .72}C${W * .3} ${H * .62} ${W * .6} ${H * .8} ${W} ${H * .68}V${H}H0Z"/>` +
      wahl.map(p => `<g class="k" data-i="${p.i}" color="${FELL[p.i % 5]}"><use href="#k${p.i % 7 === 3 ? 3 : p.i % 2 + 1}" width="${116 * p.g}" height="${80 * p.g}" x="0" y="0" transform="translate(${(p.x + (p.i % 3 ? 0 : 116 * p.g)).toFixed(0)} ${(p.y - 74 * p.g + 30).toFixed(0)})${p.i % 3 ? '' : ' scale(-1 1)'}"/></g>`).join('');
    zeigen();
  };
  const feld = $('#f-kuehe');
  const zeigen = () => { const n = +regler.value; $$('.k', weide).forEach(k => k.classList.toggle('weg', +k.dataset.i >= n)); $('#zahl').textContent = $('#regler-zahl').textContent = $('#ohr').textContent = n; };
  regler.addEventListener('input', () => { zeigen(); feld.value = regler.value; });
  $('.herde-steuer .knopf').addEventListener('click', () => { feld.value = regler.value; });
  feld.addEventListener('input', () => { const n = parseInt(feld.value, 10); if (n > 0 && n < 1000) $('#ohr').textContent = n; });
  addEventListener('resize', malen); malen();
  const nennen = e => {
    const k = e.target.closest && e.target.closest('.k'); schild.classList.toggle('da', !!k); if (!k) return;
    schild.textContent = NAMEN[k.dataset.i];
    const r = k.getBoundingClientRect(), h = herde.getBoundingClientRect(), b = schild.offsetWidth;
    schild.style.transform = `translate(${Math.max(8, Math.min(h.width - b - 8, r.left - h.left + r.width / 2 - b / 2))}px,${r.top - h.top - schild.offsetHeight - 4}px)`;
  };
  weide.addEventListener('pointerover', nennen); weide.addEventListener('pointerdown', nennen);
  weide.addEventListener('pointerleave', () => schild.classList.remove('da'));

  /* Ohrmarken: Sorten für die Anfrage merken */
  const sorten = new Set(), merk = $('#merk'), liste = $('#sorten-liste');
  const merken = () => {
    const n = sorten.size; merk.hidden = !n; $('#sorten').hidden = !n;
    $('#merk-text').textContent = n ? `${n} ${n === 1 ? 'Sorte' : 'Sorten'} ausgewählt` : '';
    $('#f-sorten').value = [...sorten].join(', ');
    $$('.produkte [data-sorte]').forEach(b => b.setAttribute('aria-pressed', sorten.has(b.dataset.sorte)));
    liste.replaceChildren(...[...sorten].map(s => { const b = document.createElement('button'); b.type = 'button'; b.className = 'marke'; b.textContent = s.replace('WLS ', ''); b.setAttribute('aria-label', s + ' entfernen'); b.onclick = () => { sorten.delete(s); merken(); }; return b; }));
  };
  $$('.produkte [data-sorte]').forEach(b => b.addEventListener('click', () => { const s = b.dataset.sorte; sorten.has(s) ? sorten.delete(s) : sorten.add(s); merken(); }));
  const oeffnen = () => { const d = location.hash && document.getElementById(decodeURIComponent(location.hash.slice(1))); if (d && d.tagName === 'DETAILS') d.open = true; };
  addEventListener('hashchange', oeffnen); oeffnen();
  $$('.hof a').forEach(a => a.addEventListener('click', () => { $(a.hash).open = true; }));

  /* Formular */
  const form = $('#formular'), meldung = $('#meldung');
  const pruefen = {
    'f-name': v => v.trim() ? '' : 'Bitte tragen Sie Ihren Namen ein.',
    'f-kontakt': v => /^\S+@\S+\.\S{2,}$/.test(v.trim()) || v.replace(/\D/g, '').length >= 6 ? '' : 'Bitte tragen Sie eine Telefonnummer oder E-Mail-Adresse ein.'
  };
  const test = id => { const f = $('#' + id), t = pruefen[id](f.value); $('#' + f.getAttribute('aria-describedby')).textContent = t; t ? f.setAttribute('aria-invalid', 'true') : f.removeAttribute('aria-invalid'); return !t; };
  Object.keys(pruefen).forEach(id => $('#' + id).addEventListener('input', e => { if (e.target.hasAttribute('aria-invalid')) test(id); }));
  form.addEventListener('submit', async e => {
    e.preventDefault(); meldung.textContent = ''; meldung.classList.remove('schlecht');
    const schlecht = Object.keys(pruefen).filter(id => !test(id)); if (schlecht.length) return $('#' + schlecht[0]).focus();
    const knopf = $('[type=submit]', form); knopf.disabled = true; knopf.textContent = 'Wird gesendet';
    try {
      const r = await fetch(form.action, { method: 'POST', body: new FormData(form), headers: { Accept: 'application/json' } });
      const j = await r.json(); if (!r.ok || !j.ok) throw 0;
      form.reset(); sorten.clear(); merken(); meldung.textContent = 'Ihre Anfrage ist gesendet. Wir melden uns bei Ihnen.';
    } catch { meldung.classList.add('schlecht'); meldung.textContent = 'Die Anfrage wurde nicht gesendet. Bitte rufen Sie an: 08261 7646-0.'; }
    knopf.disabled = false; knopf.textContent = 'Anfrage senden';
  });

  /* Bewerbung */
  const bw = $('#bewerbung');
  if (bw) {
    const bm = $('#b-meldung'), dateien = $('#b-dateien');
    const regeln = {
      'b-name': f => f.value.trim() ? '' : 'Bitte trag deinen Namen ein.',
      'b-email': f => /^\S+@\S+\.\S{2,}$/.test(f.value.trim()) ? '' : 'Bitte trag deine E-Mail-Adresse ein.',
      'b-dateien': f => { const l = [...f.files]; if (l.length > 3) return 'Bitte höchstens 3 Dateien anhängen.'; if (l.some(d => !/\.(pdf|jpe?g|png)$/i.test(d.name))) return 'Bitte nur PDF, JPG oder PNG anhängen.'; return l.reduce((a, d) => a + d.size, 0) > 10485760 ? 'Die Dateien sind zusammen größer als 10 MB.' : ''; }
    };
    const pruef = id => { const f = $('#' + id), t = regeln[id](f); $('#e' + id).textContent = t; t ? f.setAttribute('aria-invalid', 'true') : f.removeAttribute('aria-invalid'); return !t; };
    Object.keys(regeln).forEach(id => $('#' + id).addEventListener(id === 'b-dateien' ? 'change' : 'input', e => { if (id === 'b-dateien' || e.target.hasAttribute('aria-invalid')) pruef(id); }));
    bw.addEventListener('submit', async e => {
      e.preventDefault(); bm.textContent = ''; bm.classList.remove('schlecht');
      const falsch = Object.keys(regeln).filter(id => !pruef(id)); if (falsch.length) return $('#' + falsch[0]).focus();
      const knopf = $('[type=submit]', bw); knopf.disabled = true; knopf.textContent = 'Wird gesendet';
      try {
        const r = await fetch(bw.action, { method: 'POST', body: new FormData(bw), headers: { Accept: 'application/json' } });
        const j = await r.json(); if (!r.ok || !j.ok) throw j;
        bw.reset(); bm.textContent = 'Deine Bewerbung ist gesendet. Wir melden uns bei dir.';
      } catch (j) { bm.classList.add('schlecht'); bm.textContent = j && j.fehler === 'dateien' ? 'Bitte prüf die Anhänge: höchstens 3 Dateien (PDF, JPG, PNG) mit zusammen 10 MB.' : 'Die Bewerbung wurde nicht gesendet. Bitte ruf uns an: 08261 7646-0.'; }
      knopf.disabled = false; knopf.textContent = 'Bewerbung senden';
    });
  }
})();
