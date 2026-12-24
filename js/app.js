{
  const S = window.SITE, $ = id => document.getElementById(id), panel = $('panel'), menu = $('menu'), pins = $('pins'), canvas = $('scene');
  const esc = s => String(s).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
  // Videos play inside the page on any real web address. The claude.ai preview blocks YouTube, so there they are links.
  const EMBED = /^http/.test(location.protocol) && window.top === window.self && !/claude|anthropic/.test(location.hostname);
  const ja = s => `<span lang="ja">${esc(s)}</span>`;
  const watch = id => 'https://www.youtube.com/watch?v=' + id;
  const listen = id => 'https://open.spotify.com/track/' + id;
  const video = (o, label) => {
    if (o.apple && !o.video) { const [al, tr] = o.apple, u = `https://music.apple.com/jp/album/${al}?i=${tr}`; return EMBED ? `<button class="video" type="button" data-apple="${al}?i=${tr}" data-title="${esc(o.jp)}">Open the song player</button><p class="note"><a href="${u}" target="_blank" rel="noopener">Open in Apple Music</a>. Without a subscription you hear a short preview.</p>` : `<p><a class="video" href="${u}" target="_blank" rel="noopener">Play the song on Apple Music</a></p><p class="note">Without a subscription you hear a short preview.</p>`; }
    if (!o.video && !o.spotify) return '';
    if (o.spotify && !o.video) return (EMBED ? `<button class="video" type="button" data-spotify="${o.spotify}" data-title="${esc(o.jp)}">Open the song player</button>` : '') + `<p class="note">${EMBED ? '' : `<a class="video" href="${listen(o.spotify)}" target="_blank" rel="noopener">Play the song on Spotify</a></p><p class="note">`}${EMBED ? `<a href="${listen(o.spotify)}" target="_blank" rel="noopener">Open in Spotify</a>. ` : ''}Without signing in to Spotify, you may only hear a short preview.</p>`;
    const a = `<a class="video" href="${watch(o.video)}" target="_blank" rel="noopener">${esc(label)}</a>`;
    return (EMBED ? `<button class="video" type="button" data-play="${o.video}" data-title="${esc(o.jp)}">${esc(label.replace(' on YouTube', ''))}</button><p class="note"><a href="${watch(o.video)}" target="_blank" rel="noopener">Watch on YouTube</a></p>` : a) + (o.videoNote ? `<p class="note">${esc(o.videoNote)}</p>` : '');
  };
  const frame = (src, title) => { const f = document.createElement('iframe'); f.src = src; f.title = title; f.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen'; f.referrerPolicy = 'strict-origin-when-cross-origin'; return f; };
  // For songs with no confirmed source: one quoted line, then what the song says, retold.
  const essence = o => `${o.line ? `<blockquote><p lang="ja">${esc(o.line)}</p><p>${esc(o.lineEn)}</p></blockquote>` : ''}<p>${esc(o.essence)}</p>${o.line ? `<p class="note">One line of the lyric, words by n-buna, translated for this site. The rest is a summary in new words${o.lyrics ? `: <a href="${o.lyrics}" target="_blank" rel="noopener">read the full lyrics</a>` : ''}.</p>` : o.lyrics ? `<p class="note">A summary in new words: <a href="${o.lyrics}" target="_blank" rel="noopener">read the full lyrics</a>.</p>` : ''}`;
  const words = o => o.words ? `<h3>Notes on the song</h3><div class="words">${esc(o.words)}</div>` : '';
  const turn = (list, i, pre) => `<nav class="turn" aria-label="Turn"><a href="#${pre}${list[(i + list.length - 1) % list.length].id}">Previous</a><span>${i + 1} of ${list.length}</span><a href="#${pre}${list[(i + 1) % list.length].id}">Next</a></nav>`;
  const back = (to, t) => `<a class="back" href="#${to}">${t}</a>`;
  const link = id => ({ book: 'book', sky: 'sky', 'letter-box': 'letters', 'elma-diary': 'elma' })[id] || 'shelf-' + id;
  /* Where the visitor has been: the desk first, then each place they went on to. Leaving a place goes back one step,
     so whoever enters the room from the cassette returns to the cassette, and whoever enters from the sky returns to the sky. */
  const inner = h => /^(sky-|letter-|star-)/.test(h); // a page inside a place that also has a page of its own
  const area = h => { const m = h.match(/^star-(.+)-\d+$/), w = m && S.worlds[m[1]]; return w ? w.world : m || /^sky/.test(h) ? 'sky' : /^letter/.test(h) ? 'letters' : /^elma/.test(h) ? 'elma' : /^book/.test(h) ? 'book' : /^shelf-/.test(h) ? 'shelf' : 'desk'; };
  const step = (tr, h) => {
    const g = area(h), i = tr.findIndex(q => q.g === g); if (h === 'contents') return tr; if (g === 'desk') return [{ g, h: 'desk' }];
    return i < 0 ? [...tr, { g, h, deep: inner(h) }] : [...tr.slice(0, i), { g, h, deep: tr[i].deep && inner(h) }];
  };
  let trail = [{ g: 'desk', h: 'desk' }]; const left = {}; // left: the song each world was left at
  const before = () => trail[trail.length - 2] || trail[0];
  const enter = id => { const h = left[S.worlds[id].world]; return h && h.startsWith(`star-${id}-`) ? h : `star-${id}-1`; };
  const named = ({ g, h }) => { const o = g === 'shelf' && S.things.find(q => 'shelf-' + q.id === h), w = Object.values(S.worlds).find(q => q.world === g); return '<span>Back to ' + (o ? o.loose ? 'the radio' : ja(o.jp) : w ? esc(w.name[0].toLowerCase() + w.name.slice(1)) : { sky: 'the sky', letters: 'the letters', elma: 'the diary', book: 'the picture book' }[g] || 'the desk') + '</span>'; };
  const leave = t => { const q = before(); return back(q.h, q.g !== 'desk' && !t ? named(q) : t || 'Back to the desk'); };
  // The way out of a page inside a place: up to the place itself, or straight back for someone who came to this page from elsewhere.
  const astray = () => trail[trail.length - 1].deep && before().g !== 'desk';
  const up = (to, t) => astray() ? leave() : back(to, t);
  const also = (to, t) => astray() ? `<p><a class="back in" href="#${to}">${t}</a></p>` : '';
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

  // The sky. A release is one constellation, and a song is one star in it.
  const rel = id => { const r = S.sky.releases.find(q => q.id === id), t = S.things.find(q => q.id === id), n = S.sky.names[id]; return r && { ...r, jp: n ? '' : t.jp, name: n ? n[0] : t.jp, en: n ? n[1] : t.en, kind: n ? '' : t.kind + ', ' + t.date }; };
  const starLink = (r, i) => r.pages[i] || `star-${r.id}-${i + 1}`;
  const starRows = r => `<ul class="songs">${r.songs.map((q, i) => `<li><a href="#${starLink(r, i)}" data-s="${i}" class="${seen.has(starLink(r, i)) ? 'seen' : ''}"><b lang="ja">${esc(q[0])}</b><small>${q[1] === q[0] ? '' : esc(q[1])}</small></a></li>`).join('')}</ul>`;
  const lane = w => S.sky.releases.filter(r => S.worlds[r.id]?.world === w).flatMap(r => r.songs.map((q, i) => [`star-${r.id}-${i + 1}`, q])); // every song in one world, in order
  const places = () => { const seen = {}; for (const [id, w] of Object.entries(S.worlds)) seen[w.world] ??= `<li><a href="#star-${id}-1"><b>${esc(w.name)}</b><small>${esc(w.en)}</small></a></li>`; return Object.values(seen).join(''); };
  /* The songs somebody has visited, kept in their own browser. Those stars shine brighter. */
  let seen = new Set(); try { seen = new Set(JSON.parse(localStorage.getItem('seen') || '[]')); } catch (e) { }
  const songs = S.sky.releases.flatMap(q => { const r = rel(q.id); return r.songs.map((g, i) => ({ h: starLink(r, i), id: r.id, i, jp: g[0], en: g[1], on: r.name, also: S.tales[r.id]?.[i][4] })); });
  seen = new Set([...seen].filter(h => songs.some(q => q.h === h)));
  const visit = h => { for (const q of songs) if ((q.h === h || q.also === h) && !seen.has(q.h)) { seen.add(q.h); Desk.seen(q.id, q.i); try { localStorage.setItem('seen', JSON.stringify([...seen])); } catch (e) { } } };
  /* Search. Kana, long vowels, accents and punctuation are evened out, so "bakudanma", "ばくだんま" and "爆弾魔" all work. */
  const plain = t => t.normalize('NFKC').toLowerCase().replace(/∀/g, 'a').normalize('NFD').replace(/[\u0300-\u036f]/g, '').normalize('NFC').replace(/[ァ-ヶ]/g, c => String.fromCharCode(c.charCodeAt(0) - 96)).replace(/[^\p{L}\p{N} ]/gu, '').replace(/ou|oo/g, 'o').replace(/uu/g, 'u').replace(/\bwo\b/g, 'o');
  const tight = t => plain(t).replace(/ /g, '');
  for (const q of songs) q.keys = [q.jp, q.en, ...S.sky.romaji[q.id][q.i].split(' / ')].map(tight).filter(Boolean);
  // Kana is also read as romaji, because most titles are written with kanji.
  const ROMA = 'あa いi うu えe おo かka きki くku けke こko がga ぎgi ぐgu げge ごgo さsa しshi すsu せse そso ざza じji ずzu ぜze ぞzo たta ちchi つtsu てte とto だda ぢji づzu でde どdo なna にni ぬnu ねne のno はha ひhi ふfu へhe ほho ばba びbi ぶbu べbe ぼbo ぱpa ぴpi ぷpu ぺpe ぽpo まma みmi むmu めme もmo やya ゆyu よyo らra りri るru れre ろro わwa をo んn ゔvu'.split(' ').reduce((o, q) => (o[q[0]] = q.slice(1), o), {});
  const roma = t => t.replace(/(.)([ゃゅょ])/g, (m, a, b) => { const c = ROMA[a]; return c && c.endsWith('i') ? c.slice(0, -1) + (/^(sh|ch|j)/.test(c) ? '' : 'y') + { ゃ: 'a', ゅ: 'u', ょ: 'o' }[b] : m; }).replace(/[ぁ-ゔ]/g, c => ROMA[c] || c).replace(/っ([a-z])/g, '$1$1').replace(/っ/g, '');
  const search = t => { const a = tight(t); if (!a) return []; const as = /^[ぁ-ゔー]{2,}$/.test(a) ? [a, tight(roma(a))] : [a], rank = q => Math.min(...as.map(a => near(q, a))); return songs.map(q => [rank(q), q]).filter(q => q[0] < 9).sort((x, y) => x[0] - y[0]).map(q => q[1]); };
  const near = (q, a) => Math.min(...q.keys.map(k => k === a ? 0 : k.startsWith(a) ? 1 : k.includes(a) ? 2 : 9));
  const wander = () => { const now = left.last, pool = songs.filter(q => q.h !== now), fresh = pool.filter(q => !seen.has(q.h)), list = fresh.length ? fresh : pool; to(list[Math.floor(Math.random() * list.length)].h); };
  const count = S.sky.releases.reduce((n, r) => n + r.songs.length, 0);
  const elmaRows = () => S.elma.map(o => row('elma-' + o.id, o, o.date + (o.date === 'No date' ? '' : ', ' + o.place))).join('');

  const pages = {
    sky: () => `${leave()}<h2>The sky</h2><p>One star for each of ${count} songs.</p>${S.sky.releases.map(r => rel(r.id)).map(r => `<h3><a href="#sky-${r.id}" lang="ja">${esc(r.name)}</a></h3>${starRows(r)}`).join('')}`,
    constellation: r => { const L = S.sky.releases, i = L.findIndex(q => q.id === r.id), t = !S.sky.names[r.id] || r.id === 'radio'; return `${up('sky', 'The whole sky')}<h2${r.jp ? ' lang="ja"' : ''}>${esc(r.name)}</h2><p>${esc(r.en)}</p>${r.kind ? `<p>${esc(r.kind)}</p>` : ''}${t && before().h !== link(r.id) ? `<p><a class="back in" href="#${link(r.id)}">Find it on the desk</a></p>` : ''}${S.worlds[r.id] ? `<p><a class="back in" href="#${enter(r.id)}">${S.worlds[r.id].go}</a></p>` : ''}${also('sky', 'See the whole sky')}${r.id === 'radio' ? '<p class="note">The English titles here are this site’s own.</p>' : ''}${starRows(r)}${turn(L, i, 'sky-')}`; },
    tale: (r, i) => { const [jp, en, at, more] = r.songs[i], w = S.worlds[r.id], [here, say, line, lineEn, page] = S.tales[r.id][i], b = typeof page === 'string' && S.book.find(q => 'book-' + q.id === page), all = lane(w.world), n = all.findIndex(q => q[0] === `star-${r.id}-${i + 1}`), o = b || { jp, line, lineEn, essence: say, lyrics: page > 0 ? `https://yorushika.com/lyrics/detail/${page}/` : page || '', [Array.isArray(at) ? 'apple' : 'spotify']: at }; return `${leave(w.back)}<h2 lang="ja">${esc(jp)}</h2>${en === jp ? '' : `<p>${esc(en)}</p>`}<p class="by">${r.jp ? `Song ${i + 1} of ${r.songs.length} on ${ja(r.jp)}, ${esc(r.kind.split(', ').pop())}` : esc(more || '')}</p><p class="hand">${esc(here)}</p>${b ? (b.sure ? `<h3>${esc(b.work)}</h3><p class="by">${esc(b.by)}</p><p>${esc(b.about)}</p>` : `<h3>What the song says</h3>${essence(b)}`) + `<p><a class="back in" href="#${page}">See it in the picture book</a></p>` : say ? `<h3>What the song says</h3>${essence(o)}` : ''}${r.jp && more ? `<p>${esc(more)}.</p>` : ''}${video(o, b && b.videoLabel || (b ? 'Play the official video' : 'Play the song on YouTube'))}<nav class="turn" aria-label="Turn"><a href="#${all[(n + all.length - 1) % all.length][0]}">Previous</a><span>${n + 1} of ${all.length}</span><a href="#${all[(n + 1) % all.length][0]}">Next</a></nav><details><summary>${esc(w.name)}: every stop</summary><ul class="songs">${all.map(([h, q]) => `<li><a href="#${h}"><b lang="ja">${esc(q[0])}</b><small>${q[1] === q[0] ? '' : esc(q[1])}</small></a></li>`).join('')}</ul></details>`; },
    star: (r, i) => { const [jp, en, at, more] = r.songs[i], o = S.loose.find(q => r.id === 'letter-box' && q.jp === jp), n = r.songs.length; return `${back('sky-' + r.id, 'Its constellation')}<h2 lang="ja">${esc(jp)}</h2>${en === jp ? '' : `<p>${esc(en)}</p>`}<p>${r.jp ? `Song ${i + 1} of ${n} on ${ja(r.jp)}, ${esc(r.kind.split(', ').pop())}` : esc(more || '')}</p>${r.jp && more ? `<p>${esc(more)}.</p>` : ''}${o ? `<h3>What the song says</h3>${essence(o)}` : ''}${video(o || { jp, [Array.isArray(at) ? 'apple' : 'spotify']: at }, 'Play the song on YouTube')}<nav class="turn" aria-label="Turn"><a href="#${starLink(r, (i + n - 1) % n)}">Previous</a><span>${i + 1} of ${n}</span><a href="#${starLink(r, (i + 1) % n)}">Next</a></nav>`; },
    elma: (o, i) => `${leave('Close the diary')}<h2 lang="ja">${esc(o.jp)}</h2><p>${esc(o.en)}</p><h3>${o.date === 'No date' ? 'After the diary' : o.date}</h3><p class="by">${esc(o.place)}</p><p class="hand">${esc(o.told)}</p>${o.answers ? `<p>It answers Amy’s song <a href="#${o.answers[1] ? 'letter-' + o.answers[1] : 'star-letter-box-' + (S.sky.releases[2].songs.findIndex(q => q[0] === o.answers[0]) + 1)}">${ja(o.answers[0])}</a>.</p>` : ''}<h3>What the song says</h3>${essence(o)}${video(o, 'Play the official video')}${turn(S.elma, i, 'elma-')}<details><summary>All fourteen songs</summary><ul>${elmaRows()}</ul></details><p class="note">The diary came with the first edition of ${ja('エルマ')}. It is retold here in new words, from listeners’ write-ups of it, which also worked out some of the dates: ${S.elmaSources.map(([t, u]) => `<a href="${u}" target="_blank" rel="noopener">${esc(t)}</a>`).join('; ')}.</p>`,
    letters: () => `${leave()}<h2>Letters</h2><p>Amy, who has given up music, writes to Elma while travelling through Sweden. Pick an envelope to open it, or follow the route.</p>${map()}<ul>${lrows()}</ul><h3>Songs without a letter</h3><p class="note">Three more songs came in the box. No source found so far ties them to a letter of their own.</p><ul>${S.loose.map(o => `<li><a href="${o.spotify ? listen(o.spotify) : watch(o.video)}" target="_blank" rel="noopener"><b lang="ja">${esc(o.jp)}</b><small>${esc(o.en)}, on ${o.spotify ? 'Spotify' : 'YouTube'}</small></a><details><summary>What the song says</summary>${essence(o)}</details></li>`).join('')}</ul>${about}`,
    letter: (l, i) => `${up('letters', 'Back to the box')}${mark(l)}<h2>${l.date}</h2><p>${esc(l.place)}</p>${l.quote ? `<blockquote><p lang="ja">${esc(l.quote)}</p><p>${esc(l.quoteEn)}</p></blockquote><p class="note">From Amy’s letter, words by n-buna. English translation made for this site.</p>` : ''}<details${innerWidth < 760 || !has3d ? ' open' : ''}><summary>The letter, retold</summary><p class="hand" style="color:${Desk.ink(i)}">${esc(l.retold)}</p></details><h3>Its song: ${ja(l.jp)}</h3><p class="by">${esc(l.en === 'instrumental' ? 'Instrumental' : l.en)}</p><p>${esc(l.match)}</p>${l.essence ? `<h3>What the song says</h3>${essence(l)}` : ''}${video(l, 'Play the song on YouTube')}${also('letters', 'See all the letters')}${turn(S.letters, i, 'letter-')}`,
    book: (b, i) => `${leave()}<h2 lang="ja">${esc(b.jp)}</h2><p>${b.en === b.jp ? 'From ' + ja('幻燈') : esc(b.en) + ', from ' + ja('幻燈')}</p>${b.sure ? `<h3>${esc(b.work)}</h3><p class="by">${esc(b.by)}</p><p>${esc(b.about)}</p><p class="note"><a href="${S.source}" target="_blank" rel="noopener">Shinchosha</a>, which published the Yorushika edition of the book, names it as this song’s motif.</p>` : `<h3>What the song says</h3>${essence(b)}`}${video(b, b.videoLabel || 'Play the official video')}${words(b)}${turn(S.book, i, 'book-')}`,
    thing: (o, i) => `${leave()}<h2 lang="ja">${esc(o.jp)}</h2><p>${esc(o.en)}</p>${o.kind ? `<p>${esc(o.kind)}, ${esc(o.date)}</p>` : ''}<p>${esc(o.about)}</p><p class="go">${{ box: '<a class="back in" href="#letters">Open the letter box</a>', book: '<a class="back in" href="#book">Open the picture book</a>', elma: '<a class="back in" href="#elma">Open the diary</a>' }[o.to] || ''}${S.worlds[o.id] ? `<a class="back in" href="#${enter(o.id)}">${S.worlds[o.id].go}</a>` : ''}<a class="back in" href="#sky-${o.id}">See its songs in the sky</a></p>${o.loose ? starRows(rel(o.id)) : ''}${video(o, 'Play the official trailer')}${turn(S.things, i, 'shelf-')}`,
    contents: () => `<h2>Contents</h2><div class="find"><input id="q" type="search" enterkeyhint="go" autocomplete="off" autocapitalize="off" spellcheck="false" aria-label="Search the songs" placeholder="Search ${count} songs"><button class="back in" type="button" data-random>Take me somewhere</button></div><p id="none" class="note" role="status"></p><ul id="found" class="songs"></ul><div id="rest"><ul><li><a href="#sky"><b>The sky</b><small>${seen.size ? `${seen.size} of ${count} songs visited` : count + ' songs'}</small></a></li></ul><h3>Places to go</h3><ul>${places()}</ul><h3>Letter box</h3><ul>${lrows()}</ul><h3>Picture book</h3><ul>${S.book.map(b => row('book-' + b.id, b, b.work || 'In its own words')).join('')}</ul><h3>Elma’s diary</h3><ul>${elmaRows()}</ul><h3>Albums and EPs</h3><ul>${S.things.filter(o => !o.loose).map(o => row('shelf-' + o.id, o, o.kind + ', ' + o.date.slice(-4))).join('')}</ul><h3>Outside the albums</h3><ul><li><a href="#shelf-radio"><b>The radio</b><small>Tribute covers and guest songs</small></a></li></ul><p class="note">Unofficial fan site. All music and videos belong to Yorushika and their labels, and play from their official YouTube, Spotify and Apple Music pages. The background music is an original piano piece made for this site, using the Salamander Grand Piano samples by Alexander Holm (<a href="https://creativecommons.org/licenses/by/3.0/" target="_blank" rel="noopener">CC BY 3.0</a>). The 3D artwork here is original, and the oil lantern is modelled after Katō Ryū’s cover painting for ${ja('幻燈')}. The tab icon is not this site’s own drawing.</p><p class="note"><a href="https://yorushika.com/" target="_blank" rel="noopener">Yorushika’s official site</a></p></div>`
  };

  let has3d = false, shown = '', last = '', page = 0, day = 0; // page and day: where the picture book and the diary were left open
  // On a phone the panel is a sheet over the lower half. Lowered, it keeps only the title and the way to the next song.
  const phone = () => innerWidth < 760, player = $('player'), dock = () => player.hidden ? 0 : player.offsetHeight;
  const inset = open => phone() ? { right: 0, bottom: dock() + (open ? panel.offsetHeight : 0) } : { right: open ? panel.offsetWidth : 0, bottom: 0 };
  const fit = () => { const st = document.body.style; st.setProperty('--dock', dock() + 'px'); st.setProperty('--sheet', dock() + (panel.hidden ? 0 : panel.offsetHeight) + 'px'); };
  const reframe = () => { fit(); if (Desk.ok) Desk.frame(inset(!panel.hidden)); };
  function lower(on) {
    if (on === document.body.classList.contains('low') || (on && !phone())) return; const h = panel.offsetHeight; document.body.classList.toggle('low', on); panel.scrollTop = 0;
    const g = panel.querySelector('.grip'); if (g) { g.setAttribute('aria-expanded', !on); g.setAttribute('aria-label', on ? 'Show the text' : 'Show more of the scene'); }
    if (!on && !matchMedia('(prefers-reduced-motion:reduce)').matches) panel.animate([{ transform: `translateY(${panel.offsetHeight - h}px)` }, { transform: 'none' }], { duration: 280, easing: 'ease-out' }); reframe();
  }
  function show(html, cls = '') {
    const was = !panel.hidden; panel.hidden = !html; panel.className = cls; document.body.classList.toggle('away', !!html);
    if (html && html !== shown) {
      const low = document.body.classList.contains('low'); panel.innerHTML = (cls === 'list' || !has3d ? '' : `<button class="grip" type="button" aria-expanded="${!low}" aria-label="${low ? 'Show the text' : 'Show more of the scene'}"></button>`) + html;
      const t = panel.querySelector('.turn'); if (t) panel.append(t); panel.classList.toggle('turns', !!t); panel.scrollTop = 0; marks(); if (was || last) panel.focus({ preventScroll: true });
    } shown = html; fit();
  }
  function route() {
    let h = location.hash.slice(1) || 'desk', m, i; if (h === 'desk' && !has3d) h = 'contents'; if (h === last) return;
    let html = '', cls = '', view = 'home', letter = -1, o = {}; if (/^star-/.test(h)) left[area(h)] = h;
    if (h === 'contents') { html = pages.contents(); cls = 'list'; }
    else if (h === 'letters') { html = pages.letters(); view = 'box'; }
    else if ((m = h.match(/^letter-(.+)/)) && (i = S.letters.findIndex(l => l.id === m[1])) >= 0) { html = pages.letter(S.letters[i], i); cls = 'letter'; view = 'box'; letter = i; }
    else if (h === 'book' || (m = h.match(/^book-(.+)/))) { i = m ? Math.max(0, S.book.findIndex(b => b.id === m[1])) : page; page = i; html = pages.book(S.book[i], i); view = 'book'; Desk.setSpread(i); }
    else if (h === 'sky') { view = 'sky'; if (!has3d) html = pages.sky(); }
    else if ((m = h.match(/^sky-(.+)/)) && (i = rel(m[1]))) { html = pages.constellation(i); view = 'sky'; o = { sky: m[1] }; }
    else if ((m = h.match(/^star-(.+)-(\d+)$/)) && (i = rel(m[1])) && i.songs[m[2] - 1]) { const w = S.worlds[m[1]]; html = pages[w ? 'tale' : 'star'](i, m[2] - 1); view = w ? 'world' : 'sky'; o = w ? { world: w.world, stop: w.from + +m[2] - 1 } : { sky: m[1], star: m[2] - 1 }; }
    else if (h === 'elma' || (m = h.match(/^elma-(.+)/))) { i = m ? Math.max(0, S.elma.findIndex(q => q.id === m[1])) : day; day = i; html = pages.elma(S.elma[i], i); view = 'world'; o = { world: 'elma', stop: i }; }
    else if ((m = h.match(/^shelf-(.+)/)) && (i = S.things.findIndex(o => o.id === m[1])) >= 0) { html = pages.thing(S.things[i], i); view = S.things[i].id; }
    if (h === 'contents' || !html || area(h) !== area(last || 'desk')) document.body.classList.remove('low');
    visit(h === 'book' ? 'book-' + S.book[page].id : h === 'elma' ? 'elma-' + S.elma[day].id : h); if (html && h !== 'contents') left.last = h;
    show(html, cls); menu.textContent = h === 'contents' ? 'Close' : 'Contents'; menu.setAttribute('aria-expanded', h === 'contents'); menu.hidden = !has3d && h === 'contents';
    if (h === 'sky') { $('skynote').firstElementChild.outerHTML = leave().replace('class="back"', 'class="back in"'); $('skynote').lastElementChild.textContent = (seen.size ? `${seen.size} of ${count} songs visited.` : 'Songs you visit shine brighter.') + ' Drag to look around.'; }
    document.body.classList.toggle('sky', h === 'sky' && has3d); if (view !== 'sky' || o.sky !== drawn) draw(view === 'sky' ? o.sky || '' : null); mark1(o.star ?? -1);
    Desk.go(view, { letter, inset: inset(!!html), ...o }); last = h;
  }
  // Labels on the stars: the names of the constellations, or the songs of the one being looked at.
  const stars = $('stars'); let drawn = null, spots = [];
  // A song's name goes to the outer side of its star, or above or below it where a line runs along that side.
  function side(id, i) {
    const [P, L] = S.sky.shapes[id], [x, y] = P[i], out = x < 0 ? -1 : 1;
    const busy = L.some(q => q.includes(i) && (([a, b]) => Math.abs(b) < Math.abs(a) * .45 && a * out > 0)(P[q[0] === i ? q[1] : q[0]].map((v, n) => v - [x, y][n])));
    const above = P.some(([a, b]) => Math.abs(a - x) < .2 && b > y && b - y < .35);
    return busy ? (y > 0 && !above ? 'up' : 'down') + (i % 2 ? ' far' : '') : out < 0 ? 'left' : '';
  }
  function draw(id) {
    drawn = id === null ? null : id || undefined; spots = [];
    if (id === null) { stars.innerHTML = ''; stars.className = ''; return; }
    stars.className = id ? 'near' : 'all';
    stars.innerHTML = id ? rel(id).songs.map((q, i) => `<a href="#${starLink(rel(id), i)}" data-s="${i}" class="${side(id, i)}${seen.has(starLink(rel(id), i)) ? ' seen' : ''}"><span lang="ja">${esc(q[0])}</span></a>`).join('') : S.sky.releases.map(r => rel(r.id)).map(r => `<a href="#sky-${r.id}"><span${r.jp ? ' lang="ja"' : ''}>${esc(r.name)}<small>${r.kind ? r.kind.slice(-4) : { singles: '2023 to 2026', radio: '2019 to 2026' }[r.id]}</small></span></a>`).join('');
    spots = [...stars.children].map((a, i) => [a, id || S.sky.releases[i].id, id ? i : -1]);
  }
  const mark1 = i => { stars.querySelectorAll('a').forEach((a, n) => a.classList.toggle('on', drawn !== undefined && n === i)); };
  const placeStars = () => { for (const [a, id, i] of spots) { const p = Desk.star(id, i); a.style.transform = `translate(${p.x.toFixed(1)}px,${p.y.toFixed(1)}px)`; a.classList.toggle('off', p.off); } };
  const point = e => { const a = e.target.closest && e.target.closest('[data-s]'); if (drawn === undefined || drawn === null) return; const m = last.match(/^star-.+-(\d+)$/), i = a ? +a.dataset.s : m ? m[1] - 1 : -1; mark1(i); Desk.pickStar(i); };
  for (const p of [panel, stars]) { p.addEventListener('pointerover', point); p.addEventListener('focusin', point); p.addEventListener('pointerleave', point); }
  /* Looking around the sky: drag it, scroll it, use the arrow keys, or move through the names with Tab. */
  let drag = null, coast = 0; const inSky = () => last === 'sky' && has3d, dir = e => Desk.slide.wide ? e.clientX : e.clientY;
  const glide = () => { if (Math.abs(coast) < .3 || drag || !inSky()) return; Desk.slide.by(coast); coast *= .94; requestAnimationFrame(glide); };
  for (const el of [canvas, stars]) el.addEventListener('pointerdown', e => { if (inSky() && !e.button) { drag = { p: dir(e), from: dir(e), v: 0, t: e.timeStamp }; coast = 0; } });
  addEventListener('pointermove', e => { if (!drag) return; const p = dir(e), d = p - drag.p; drag.p = p; if (Math.abs(p - drag.from) > 8) { drag.moved = true; } if (drag.moved) { Desk.slide.by(d); drag.v = drag.v * .6 + d * .4; drag.t = e.timeStamp; } });
  const drop = e => { if (!drag) return; const g = drag; drag = null; if (g.moved) { coast = e.timeStamp - g.t < 90 && !matchMedia('(prefers-reduced-motion:reduce)').matches ? g.v : 0; glide(); stars.dataset.moved = 1; setTimeout(() => delete stars.dataset.moved, 60); } };
  addEventListener('pointerup', drop); addEventListener('pointercancel', drop);
  stars.addEventListener('click', e => { if (stars.dataset.moved) e.preventDefault(); }, true); stars.addEventListener('dragstart', e => e.preventDefault());
  addEventListener('wheel', e => { if (inSky()) { coast = 0; Desk.slide.by(-(Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY) * (e.deltaMode ? 24 : .8)); } }, { passive: true });
  stars.addEventListener('focusin', e => { const i = [...stars.children].indexOf(e.target.closest('a')); if (inSky() && i >= 0 && e.target.matches(':focus-visible')) Desk.slide.to(i); });
  /* Moving between pages. Turning from song to song inside one place does not fill up the browser's history,
     so the phone's back button leaves the place, as the button on the page does. */
  const here = () => location.hash.slice(1) || 'desk';
  const to = h => {
    const a = here(), was = history.state || {}; if (h === a) return; if (was.prev === h) return history.back();
    const same = a === 'contents' || (h !== 'contents' && area(a) === area(h) && inner(a) === inner(h)); trail = step(trail, h);
    try { history[same ? 'replaceState' : 'pushState']({ prev: same ? was.prev : a, trail }, '', '#' + h); } catch (e) { location.hash = h; } route();
  };
  const arrive = () => { trail = history.state?.trail || step(trail, here()); route(); };
  document.addEventListener('click', e => { const a = e.target.closest?.('a[href^="#"]'); if (!a || e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return; e.preventDefault(); to(a.getAttribute('href').slice(1)); });
  const shut = () => to(history.state?.prev || trail[trail.length - 1].h); // closing the contents goes back to the page below
  // Pointing at a letter in the list or on the map lifts its envelope.
  const lift = e => { const a = e.target.closest && e.target.closest('[data-l]'); Desk.hover(a ? S.letters.findIndex(l => l.id === a.dataset.l) : -1); };
  panel.addEventListener('pointerover', lift); panel.addEventListener('focusin', lift); panel.addEventListener('pointerleave', () => Desk.hover(-1));

  /* Background music: an original piano piece on repeat. It tries to start by itself; browsers that block sound
     until the visitor does something get it on their first tap, click or key press. */
  const music = $('music'), song = new Audio(S.music.file); song.loop = true; song.volume = S.music.volume / 100;
  let want = true; try { want = localStorage.getItem('loop') !== 'off'; } catch (e) { }
  music.innerHTML = '<button type="button"></button>'; const button = music.firstChild;
  const play = () => song.play().catch(() => { });
  let held = false; // the piano is waiting for a song to finish
  function setMusic(on, save) {
    if (save !== undefined) want = on; const t = on ? 'Pause music' : 'Play music'; button.setAttribute('aria-label', t); button.title = t; music.className = on ? 'on' : '';
    if (save) try { localStorage.setItem('loop', on ? 'on' : 'off'); } catch (e) { }
    on ? play() : song.pause();
  }
  setMusic(want); button.onclick = () => { const on = held || !want; held = false; setMusic(on, true); };
  const nudge = e => { if (want && !held && song.paused && !e.target.closest?.('#music,[data-play],[data-spotify],[data-apple],[target=_blank]')) play(); };
  for (const t of ['pointerup', 'keydown']) addEventListener(t, nudge);
  /* The song player. It stays at the edge of the screen while the visitor walks on, until they close it. */
  const KINDS = { play: id => 'https://www.youtube-nocookie.com/embed/' + id + '?autoplay=1', spotify: id => 'https://open.spotify.com/embed/track/' + id, apple: id => 'https://embed.music.apple.com/jp/album/' + id };
  let now = '';
  const kind = b => Object.keys(KINDS).find(k => b.dataset[k]);
  function marks() { for (const b of panel.querySelectorAll('button.video')) { const k = kind(b), on = now === k + b.dataset[k]; b.dataset.t ??= b.textContent; b.disabled = on; b.textContent = on ? 'In the player below' : b.dataset.t; } }
  function start1(b) {
    const k = kind(b), id = b.dataset[k], from = here(); now = k + id; held = true; setMusic(false);
    player.className = k; player.innerHTML = `<div><button type="button" data-shut aria-label="Close the player" title="Close the player">✕</button><a href="#${esc(from)}" aria-label="Go to the page of ${esc(b.dataset.title)}" title="Go to this song">♪</a></div>`;
    player.prepend(frame(KINDS[k](id), b.dataset.title)); player.hidden = false; marks(); reframe();
  }
  function stop1() { player.innerHTML = ''; player.hidden = true; now = ''; marks(); reframe(); if (held) { held = false; setMusic(want); } if (!panel.hidden) panel.focus({ preventScroll: true }); }
  document.addEventListener('click', e => {
    const q = s => e.target.closest?.(s), b = q('button.video'); if (b && kind(b)) start1(b); if (q('[data-shut]')) stop1(); if (q('[data-random]')) wander();
    if (q('.grip')) lower(!document.body.classList.contains('low')); else if (document.body.classList.contains('low') && q('#panel h2')) lower(false);
  });
  // Searching in the contents.
  const seek = e => {
    if (e.target.id !== 'q') return; const t = e.target.value.trim(), L = t ? search(t) : []; panel.classList.toggle('finding', !!t || e.type === 'focusin'); fit(); if (e.type === 'focusin') return;
    $('rest').hidden = !!t; $('none').textContent = !t ? '' : L.length ? `${L.length} ${L.length === 1 ? 'song' : 'songs'}` : 'No song found. Try its Japanese, romaji or English title.';
    $('found').innerHTML = L.map(q => `<li><a href="#${q.h}" class="${seen.has(q.h) ? 'seen' : ''}"><b lang="ja">${esc(q.jp)}</b><small>${q.en === q.jp ? '' : esc(q.en) + ', '}<span lang="ja">${esc(q.on)}</span></small></a></li>`).join('');
  };
  panel.addEventListener('input', seek); panel.addEventListener('focusin', seek);
  panel.addEventListener('keydown', e => { if (e.target.id === 'q' && e.key === 'Enter') { const a = $('found').querySelector('a'); if (a) { e.preventDefault(); e.target.blur(); to(a.hash.slice(1)); } } });
  /* Swiping on a phone: sideways turns to the next song, down lowers the text, up brings it back. */
  let sw = null; const quiet = () => !has3d || !phone() || panel.hidden || last === 'contents';
  for (const el of [panel, canvas]) {
    el.addEventListener('touchstart', e => { sw = e.touches.length > 1 || quiet() ? null : { x: e.touches[0].clientX, y: e.touches[0].clientY, top: el === canvas || panel.scrollTop <= 0, way: '' }; }, { passive: true });
    el.addEventListener('touchmove', e => {
      if (!sw) return; const x = e.touches[0].clientX - sw.x, y = e.touches[0].clientY - sw.y, low = document.body.classList.contains('low');
      if (!sw.way && Math.hypot(x, y) > 9) sw.way = Math.abs(x) > Math.abs(y) * 1.3 ? (panel.querySelector('.turn') ? 'side' : 'no') : (y > 0 ? sw.top && !low : low) ? 'up' : 'no';
      if (sw.way === 'side' || sw.way === 'up') { if (e.cancelable) e.preventDefault(); sw.dx = x; sw.dy = y; panel.style.transform = sw.way === 'side' ? `translateX(${(x * .3).toFixed(1)}px)` : `translateY(${Math.max(0, y).toFixed(1)}px)`; }
    }, { passive: false });
    const end = e => {
      if (!sw) return; const { way, dx, dy } = sw; sw = null; if (way !== 'side' && way !== 'up') return; panel.style.transform = ''; if (e.type === 'touchcancel') return;
      if (way === 'side' && Math.abs(dx) > 55) to(panel.querySelectorAll('.turn a')[dx < 0 ? 1 : 0].hash.slice(1)); else if (way === 'up' && Math.abs(dy) > 45) lower(dy > 0);
    };
    el.addEventListener('touchend', end); el.addEventListener('touchcancel', end);
  }
  menu.onclick = () => here() === 'contents' ? shut() : to('contents');
  addEventListener('popstate', arrive); addEventListener('hashchange', arrive);
  addEventListener('resize', () => { if (!phone()) document.body.classList.remove('low'); fit(); if (Desk.ok) Desk.setInset(inset(!panel.hidden)); });
  addEventListener('keydown', e => {
    if (e.metaKey || e.ctrlKey || e.altKey || (e.target.id === 'q' && e.key !== 'Escape')) return;
    if (inSky()) { const n = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key]; if (n) { e.preventDefault(); coast = 0; return Desk.slide.next(n); } }
    if (e.key === 'Escape' && last !== 'desk') { const b = last === 'sky' ? $('skynote').firstElementChild : panel.querySelector('a.back'); return last === 'contents' ? shut() : to(b ? b.hash.slice(1) : 'desk'); }
    const n = panel.querySelectorAll('.turn a'); if (!panel.hidden && n.length && (e.key === 'ArrowRight' || e.key === 'ArrowLeft')) to(n[e.key === 'ArrowRight' ? 1 : 0].hash.slice(1));
  });

  const all = [...S.things, { id: 'book', jp: '幻燈', en: 'Picture book' }, { id: 'sky' }];
  const label = { 'letter-box': 'Letter box', book: 'Picture book', 'elma-diary': 'Elma’s diary', radio: 'Radio', sky: 'The sky: every song' };
  pins.innerHTML = all.map(o => `<a href="#${link(o.id)}" data-id="${o.id}"><span>${label[o.id] || ja(o.jp)}</span></a>`).join('');
  const pin = [...pins.children];
  const place = () => { if (panel.hidden) for (const a of pin) { const p = Desk.anchor(a.dataset.id); a.style.transform = `translate(${p.x.toFixed(1)}px,${p.y.toFixed(1)}px)`; } placeStars(); };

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
    has3d = Desk.init(canvas, place); if (has3d) for (const q of songs) if (seen.has(q.h)) Desk.seen(q.id, q.i); document.body.classList.toggle('flat', !has3d); arrive(); $('wait').classList.add('gone');
  };
  // Wait briefly for the lettering, because it is painted onto the envelopes and pages.
  const jp = S.sky.releases.flatMap(r => r.songs.map(q => q[0])).join('') + 'エルマ月光ソナタ';
  Promise.race([Promise.all([document.fonts.load('600 40px "Shippori Mincho"', jp), document.fonts.load('500 24px "Shippori Mincho"', 'Abc'), document.fonts.load('400 40px "Klee One"', 'Abc’')]).catch(() => { }), new Promise(r => setTimeout(r, 3500))]).then(start);
}
