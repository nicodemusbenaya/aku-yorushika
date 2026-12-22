{
  const S = window.SITE, $ = id => document.getElementById(id), panel = $('panel'), menu = $('menu'), pins = $('pins'), canvas = $('scene');
  const esc = s => String(s).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
  // Videos play inside the page on any real web address. The claude.ai preview blocks YouTube, so there they are links.
  const EMBED = /^http/.test(location.protocol) && window.top === window.self && !/claude|anthropic/.test(location.hostname);
  const ja = s => `<span lang="ja">${esc(s)}</span>`;
  const watch = id => 'https://www.youtube.com/watch?v=' + id;
  const listen = id => 'https://open.spotify.com/track/' + id;
  const video = (o, label) => {
    if (o.spotify) return (EMBED ? `<button class="video" type="button" data-spotify="${o.spotify}" data-title="${esc(o.jp)}">Open the song player</button>` : '') + `<p class="note">${EMBED ? '' : `<a class="video" href="${listen(o.spotify)}" target="_blank" rel="noopener">Play the song on Spotify</a></p><p class="note">`}${EMBED ? `<a href="${listen(o.spotify)}" target="_blank" rel="noopener">Open in Spotify</a>. ` : ''}Without signing in to Spotify, you may only hear a short preview.</p>`;
    const a = `<a class="video" href="${watch(o.video)}" target="_blank" rel="noopener">${esc(label)}</a>`;
    return (EMBED ? `<button class="video" type="button" data-play="${o.video}" data-title="${esc(o.jp)}">${esc(label.replace(' on YouTube', ''))}</button><p class="note"><a href="${watch(o.video)}" target="_blank" rel="noopener">Watch on YouTube</a></p>` : a) + (o.videoNote ? `<p class="note">${esc(o.videoNote)}</p>` : '');
  };
  const frame = (src, title) => { const f = document.createElement('iframe'); f.src = src; f.title = title; f.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen'; f.referrerPolicy = 'strict-origin-when-cross-origin'; return f; };
  // For songs with no confirmed source: one quoted line, then what the song says, retold.
  const essence = o => `${o.line ? `<blockquote><p lang="ja">${esc(o.line)}</p><p>${esc(o.lineEn)}</p></blockquote>` : ''}<p>${esc(o.essence)}</p>${o.line ? `<p class="note">One line of the lyric, words by n-buna, translated for this site. The rest is a summary in new words${o.lyrics ? `: <a href="${o.lyrics}" target="_blank" rel="noopener">read the full lyrics</a>` : ''}.</p>` : ''}`;
  const words = o => o.words ? `<h3>Notes on the song</h3><div class="words">${esc(o.words)}</div>` : '';
  const turn = (list, i, pre) => `<nav class="turn" aria-label="Turn"><a href="#${pre}${list[(i + list.length - 1) % list.length].id}">Previous</a><span>${i + 1} of ${list.length}</span><a href="#${pre}${list[(i + 1) % list.length].id}">Next</a></nav>`;
  const back = (to, t) => `<a class="back" href="#${to}">${t}</a>`;
  const row = (href, o, r) => `<li><a href="#${href}"><b lang="ja">${esc(o.jp)}</b><small>${esc(r)}</small></a></li>`;

  const lrows = () => S.letters.map(l => `<li><a href="#letter-${l.id}" data-l="${l.id}"><b>${l.date} <span lang="ja">${l.jp === l.date ? '' : esc(l.jp)}</span></b><small>${esc(l.place)}</small></a></li>`).join('');
  const about = `<p class="note">These are retellings in new words, with a short quoted line where one could be found. The full letters come with the first edition of ${ja('だから僕は音楽を辞めた')}. Contents, dates and quotes were checked against listeners’ write-ups: ${S.letterSources.map(([t, u]) => `<a href="${u}" target="_blank" rel="noopener">${esc(t)}</a>`).join('; ')}.</p>`;

  // The route of the letters, drawn from real coordinates with a simplified coastline.
  const xy = ([a, b]) => [(a - 10.9) * 39.5 + 6, (60.35 - b) * 74 + 6].map(n => +n.toFixed(1));
  const shape = p => 'M' + p.map(q => xy(q).join(' ')).join('L') + 'Z';
  const LAND = [
    [[10.9, 60.35], [10.9, 59.1], [11.2, 58.9], [11.3, 58.3], [11.8, 57.7], [12.2, 57.2], [12.8, 56.6], [12.5, 56.25], [12.8, 55.95], [12.95, 55.6], [12.9, 55.4], [13.6, 55.38], [14.2, 55.42], [14.35, 55.6], [14.25, 55.9], [14.7, 56.15], [15.6, 56.15], [16.05, 56.2], [16.35, 56.7], [16.5, 57.1], [16.7, 57.5], [16.75, 57.95], [16.6, 58.4], [17.0, 58.65], [17.6, 58.85], [18.1, 59.0], [18.6, 59.3], [19.0, 59.8], [18.5, 60.35]],
    [[16.4, 56.2], [16.45, 56.6], [16.85, 57.1], [17.1, 57.35], [16.95, 57.0], [16.6, 56.5]],
    [[18.15, 56.92], [18.12, 57.3], [18.25, 57.62], [18.7, 57.87], [18.98, 57.87], [18.8, 57.6], [18.75, 57.35], [18.4, 57.08]], [[19.0, 57.9], [19.1, 58.0], [19.33, 57.97], [19.2, 57.87]]
  ];
  const map = () => {
    const L = S.route.map(r => xy(r.at)), d = L.map((p, i) => { if (!i) return 'M' + p; const q = L[i - 1]; return `Q${(p[0] + q[0]) / 2 + (p[1] - q[1]) * .16} ${(p[1] + q[1]) / 2 - (p[0] - q[0]) * .16} ${p}`; }).join('');
    return `<svg class="map" viewBox="0 0 384 380" role="group" aria-label="Map of Amy’s journey through Sweden">${LAND.map(p => `<path class="land" d="${shape(p)}"/>`).join('')}<path class="route" d="${d}"/>${S.route.map((r, i) => { const [x, y] = L[i], e = r.side < 0 ? 'end' : 'start', t = x + 13 * r.side; return `<circle class="stop${r.near ? ' near' : ''}" cx="${x}" cy="${y}" r="5"/><text x="${t}" y="${y - 4}" text-anchor="${e}">${esc(r.name)}</text>` + r.letters.map((id, n) => { const l = S.letters.find(q => q.id === id), w = 38, bx = t + (r.side < 0 ? -(r.letters.length - n) * w + (r.letters.length > 1 ? 0 : 6) : n * w); return `<a href="#letter-${id}" data-l="${id}"><title>${l.date}, ${esc(l.place)}</title><rect x="${bx - 3}" y="${y}" width="${w - 3}" height="22" rx="11"/><text class="day" x="${bx + 14.5}" y="${y + 15.5}" text-anchor="middle">${l.date}</text></a>`; }).join(''); }).join('')}</svg>`;
  };
  const mark = l => `<svg class="mark" viewBox="0 0 120 120" aria-hidden="true"><circle cx="60" cy="60" r="55"/><circle cx="60" cy="60" r="39"/><path d="M22 50H98M22 71H98"/><text x="60" y="67" class="d">${l.date}</text><text x="60" y="42">エルマへ</text></svg>`;

  const pages = {
    letters: () => `${back('desk', 'Back to the desk')}<h2>Letters</h2><p>Amy, who has given up music, writes to Elma while travelling through Sweden. Pick an envelope to open it, or follow the route.</p>${map()}<ul>${lrows()}</ul><h3>Songs without a letter</h3><p class="note">Three more songs came in the box. No source found so far ties them to a letter of their own.</p><ul>${S.loose.map(o => `<li><a href="${o.spotify ? listen(o.spotify) : watch(o.video)}" target="_blank" rel="noopener"><b lang="ja">${esc(o.jp)}</b><small>${esc(o.en)}, on ${o.spotify ? 'Spotify' : 'YouTube'}</small></a><details><summary>What the song says</summary>${essence(o)}</details></li>`).join('')}</ul>${about}`,
    letter: (l, i) => `${back('letters', 'Back to the box')}${mark(l)}<h2>${l.date}</h2><p>${esc(l.place)}</p>${l.quote ? `<blockquote><p lang="ja">${esc(l.quote)}</p><p>${esc(l.quoteEn)}</p></blockquote><p class="note">From Amy’s letter, words by n-buna. English translation made for this site.</p>` : ''}<details${innerWidth < 760 || !has3d ? ' open' : ''}><summary>The letter, retold</summary><p class="hand" style="color:${Desk.ink(i)}">${esc(l.retold)}</p></details><h3>Its song: ${ja(l.jp)}</h3><p class="by">${esc(l.en === 'instrumental' ? 'Instrumental' : l.en)}</p><p>${esc(l.match)}</p>${l.essence ? `<h3>What the song says</h3>${essence(l)}` : ''}${video(l, 'Play the song on YouTube')}${turn(S.letters, i, 'letter-')}`,
    book: (b, i) => `${back('desk', 'Back to the desk')}<h2 lang="ja">${esc(b.jp)}</h2><p>${b.en === b.jp ? 'From ' + ja('幻燈') : esc(b.en) + ', from ' + ja('幻燈')}</p>${b.sure ? `<h3>${esc(b.work)}</h3><p class="by">${esc(b.by)}</p><p>${esc(b.about)}</p><p class="note"><a href="${S.source}" target="_blank" rel="noopener">Shinchosha</a>, which published the Yorushika edition of the book, names it as this song’s motif.</p>` : `<h3>What the song says</h3>${essence(b)}`}${video(b, b.videoLabel || 'Play the official video')}${words(b)}${turn(S.book, i, 'book-')}`,
    thing: (o, i) => `${back('desk', 'Back to the desk')}<h2 lang="ja">${esc(o.jp)}</h2><p>${esc(o.en)}</p><p>${esc(o.kind)}, ${esc(o.date)}</p><p>${esc(o.about)}</p>${o.to ? `<p><a class="back" style="position:static" href="#${o.to === 'box' ? 'letters' : 'book'}">${o.to === 'box' ? 'Open the letter box' : 'Open the picture book'}</a></p>` : ''}${video(o, 'Play the official trailer')}${turn(S.things, i, 'shelf-')}`,
    contents: () => `<h2>Contents</h2><h3>Letter box</h3><ul>${lrows()}</ul><h3>Picture book</h3><ul>${S.book.map(b => row('book-' + b.id, b, b.work || 'In its own words')).join('')}</ul><h3>Albums and EPs</h3><ul>${S.things.map(o => row('shelf-' + o.id, o, o.kind + ', ' + o.date.slice(-4))).join('')}</ul><p class="note">Unofficial fan site. All music and videos belong to Yorushika and their labels, and play from their official YouTube and Spotify pages. The background music is an original piano piece made for this site, using the Salamander Grand Piano samples by Alexander Holm (<a href="https://creativecommons.org/licenses/by/3.0/" target="_blank" rel="noopener">CC BY 3.0</a>). The 3D artwork here is original, and the oil lantern is modelled after Katō Ryū’s cover painting for ${ja('幻燈')}. The tab icon is not this site’s own drawing.</p><p class="note"><a href="https://yorushika.com/" target="_blank" rel="noopener">Yorushika’s official site</a></p>`
  };

  let has3d = false, shown = '', last = '', page = 0; // page: where the picture book was left open
  const inset = open => !open ? { right: 0, bottom: 0 } : innerWidth < 760 ? { right: 0, bottom: innerHeight * .52 } : { right: panel.offsetWidth || Math.min(430, innerWidth * .42), bottom: 0 };
  function show(html, cls = '') {
    const was = !panel.hidden; panel.hidden = !html; panel.className = cls; document.body.classList.toggle('away', !!html);
    if (html && html !== shown) { panel.innerHTML = html; panel.scrollTop = 0; if (was || last) panel.focus({ preventScroll: true }); } shown = html;
  }
  function route() {
    let h = location.hash.slice(1) || 'desk', m, i; if (h === 'desk' && !has3d) h = 'contents'; if (h === last) return;
    let html = '', cls = '', view = 'home', letter = -1;
    if (h === 'contents') html = pages.contents();
    else if (h === 'letters') { html = pages.letters(); view = 'box'; }
    else if ((m = h.match(/^letter-(.+)/)) && (i = S.letters.findIndex(l => l.id === m[1])) >= 0) { html = pages.letter(S.letters[i], i); cls = 'letter'; view = 'box'; letter = i; }
    else if (h === 'book' || (m = h.match(/^book-(.+)/))) { i = m ? Math.max(0, S.book.findIndex(b => b.id === m[1])) : page; page = i; html = pages.book(S.book[i], i); view = 'book'; Desk.setSpread(i); }
    else if ((m = h.match(/^shelf-(.+)/)) && (i = S.things.findIndex(o => o.id === m[1])) >= 0) { html = pages.thing(S.things[i], i); view = S.things[i].id; }
    show(html, cls); menu.textContent = h === 'contents' ? 'Close' : 'Contents'; menu.setAttribute('aria-expanded', h === 'contents'); menu.hidden = !has3d && h === 'contents';
    Desk.go(view, { letter, inset: inset(!!html) }); last = h;
  }
  const to = h => { location.hash = h; route(); };
  // Pointing at a letter in the list or on the map lifts its envelope.
  const lift = e => { const a = e.target.closest && e.target.closest('[data-l]'); Desk.hover(a ? S.letters.findIndex(l => l.id === a.dataset.l) : -1); };
  panel.addEventListener('pointerover', lift); panel.addEventListener('focusin', lift); panel.addEventListener('pointerleave', () => Desk.hover(-1));

  /* Background music: an original piano piece on repeat. It tries to start by itself; browsers that block sound
     until the visitor does something get it on their first tap, click or key press. */
  const music = $('music'), song = new Audio(S.music.file); song.loop = true; song.volume = S.music.volume / 100;
  let want = true; try { want = localStorage.getItem('loop') !== 'off'; } catch (e) { }
  music.innerHTML = '<button type="button"></button>'; const button = music.firstChild;
  const play = () => song.play().catch(() => { });
  function setMusic(on, save) {
    want = on; const t = on ? 'Pause music' : 'Play music'; button.setAttribute('aria-label', t); button.title = t; music.className = on ? 'on' : '';
    if (save) try { localStorage.setItem('loop', on ? 'on' : 'off'); } catch (e) { }
    on ? play() : song.pause();
  }
  setMusic(want); button.onclick = () => setMusic(!want, true);
  const nudge = e => { if (want && song.paused && !e.target.closest?.('#music,[data-play],[data-spotify],[target=_blank]')) play(); };
  for (const t of ['pointerup', 'keydown']) addEventListener(t, nudge);
  document.addEventListener('click', e => { const b = e.target.closest('[data-play]'); if (b) { setMusic(false); b.replaceWith(frame('https://www.youtube-nocookie.com/embed/' + b.dataset.play + '?autoplay=1', b.dataset.title)); } const s = e.target.closest('[data-spotify]'); if (s) { setMusic(false); const f = frame('https://open.spotify.com/embed/track/' + s.dataset.spotify, s.dataset.title); f.className = 'spotify'; s.replaceWith(f); } });
  menu.onclick = () => to(location.hash === '#contents' ? 'desk' : 'contents');
  addEventListener('hashchange', route);
  addEventListener('resize', () => Desk.ok && Desk.setInset(inset(!panel.hidden)));
  addEventListener('keydown', e => {
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    if (e.key === 'Escape' && !panel.hidden) to(/^letter-/.test(last) ? 'letters' : 'desk');
    const n = panel.querySelectorAll('.turn a'); if (!panel.hidden && n.length && (e.key === 'ArrowRight' || e.key === 'ArrowLeft')) to(n[e.key === 'ArrowRight' ? 1 : 0].hash.slice(1));
  });

  const all = [...S.things, { id: 'book', jp: '幻燈', en: 'Picture book' }];
  const link = id => id === 'book' ? 'book' : id === 'letter-box' ? 'letters' : 'shelf-' + id;
  pins.innerHTML = all.map(o => `<a href="#${link(o.id)}" data-id="${o.id}"><span>${o.id === 'letter-box' ? 'Letter box' : o.id === 'book' ? 'Picture book' : ja(o.jp)}</span></a>`).join('');
  const pin = [...pins.children];
  const place = () => { if (panel.hidden) for (const a of pin) { const p = Desk.anchor(a.dataset.id); a.style.transform = `translate(${p.x.toFixed(1)}px,${p.y.toFixed(1)}px)`; } };

  let down = null;
  canvas.addEventListener('pointerdown', e => { down = [e.clientX, e.clientY]; });
  canvas.addEventListener('pointerup', e => {
    if (!down || Math.hypot(e.clientX - down[0], e.clientY - down[1]) > 12) { down = null; return; } down = null;
    const h = Desk.hit(e.clientX, e.clientY); if (!h) return;
    if (h.letter !== undefined && /^letter/.test(last)) { const n = 'letter-' + S.letters[h.letter].id; return to(n === last ? 'letters' : n); }
    if (h.id === 'book' && /^book/.test(last)) { const n = panel.querySelectorAll('.turn a'); return to(n[1].hash.slice(1)); }
    to(link(h.id));
  });
  let tick = 0;
  canvas.addEventListener('pointermove', e => { if (e.pointerType !== 'mouse' || e.timeStamp - tick < 60) return; tick = e.timeStamp; const h = Desk.hit(e.clientX, e.clientY); canvas.classList.toggle('over', !!h); Desk.hover(h && h.letter); pin.forEach(a => a.classList.toggle('on', !!h && a.dataset.id === h.id)); });

  const start = () => {
    has3d = Desk.init(canvas, place); document.body.classList.toggle('flat', !has3d); route(); $('wait').classList.add('gone');
  };
  // Wait briefly for the lettering, because it is painted onto the envelopes and pages.
  const jp = S.letters.concat(S.book, S.loose).map(o => o.jp).join('') + 'エルマ月光ソナタ';
  Promise.race([Promise.all([document.fonts.load('600 40px "Shippori Mincho"', jp), document.fonts.load('500 24px "Shippori Mincho"', 'Abc'), document.fonts.load('400 40px "Klee One"', 'Abc’')]).catch(() => { }), new Promise(r => setTimeout(r, 3500))]).then(start);
}
