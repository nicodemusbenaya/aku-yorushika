/* The 3D desk. All shapes are built here from code; there are no model files. */
window.Desk = (() => {
  const T = window.THREE, S = window.SITE;
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const V = (x, y, z) => new T.Vector3(x, y, z);
  let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const mats = {};
  const M = (color, o = {}) => mats[color + JSON.stringify(o)] ??= new T.MeshStandardMaterial({ color, roughness: .82, flatShading: !o.smooth, ...(({ smooth, ...r }) => r)(o) });
  const box = (w, h, d) => new T.BoxGeometry(w, h, d);
  const cyl = (a, b, h, n = 12) => new T.CylinderGeometry(a, b, h, n);
  const ball = (r, n = 14) => new T.SphereGeometry(r, n, Math.ceil(n * .7));
  const cone = (r, h, n = 8) => new T.ConeGeometry(r, h, n);
  function add(g, geo, mat, p = [0, 0, 0], r = [0, 0, 0], s = [1, 1, 1]) {
    const m = new T.Mesh(geo, typeof mat === 'string' ? M(mat) : mat);
    m.position.set(...p); m.rotation.set(...r); m.scale.set(...(Array.isArray(s) ? s : [s, s, s]));
    m.castShadow = m.receiveShadow = true; g.add(m); return m;
  }
  const G = (parent, p = [0, 0, 0], ry = 0) => { const g = new T.Group(); g.position.set(...p); g.rotation.y = ry; parent.add(g); return g; };
  function paint(w, h, fn) {
    const c = document.createElement('canvas'); c.width = w; c.height = h; fn(c.getContext('2d'), w, h);
    const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; return t;
  }
  const mincho = '"Shippori Mincho","Hiragino Mincho ProN","Yu Mincho",serif';

  /* a petal or leaf: curved, optionally ruffled, coloured from base to edge */
  function petal(len, wid, { curl = .2, cup = .1, ruffle = 0, a = '#fff', b = '#fff', pow = .75 } = {}) {
    const nu = 12, nv = 8, pos = [], col = [], idx = [], A = new T.Color(a), B = new T.Color(b);
    for (let i = 0; i <= nu; i++) for (let j = 0; j <= nv; j++) {
      const u = i / nu, v = j / nv * 2 - 1, w = wid * Math.pow(Math.sin(Math.PI * Math.min(.985, Math.pow(u, pow) * .97 + .015)), .75);
      pos.push(v * w, u * len, cup * v * v - curl * u * u * len + ruffle * Math.sin(v * 8 + u * 9) * Math.abs(v) * u);
      const c = A.clone().lerp(B, Math.min(1, u * 1.1 + Math.abs(v) * .15)); col.push(c.r, c.g, c.b);
      if (i < nu && j < nv) { const k = i * (nv + 1) + j; idx.push(k, k + 1, k + nv + 1, k + 1, k + nv + 2, k + nv + 1); }
    }
    const g = new T.BufferGeometry(); g.setIndex(idx);
    g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new T.Float32BufferAttribute(col, 3));
    g.computeVertexNormals(); return g;
  }
  const petalMat = new T.MeshStandardMaterial({ vertexColors: true, side: T.DoubleSide, roughness: .6, emissive: '#3a1230', emissiveIntensity: .35 });
  function cattleya(parent, p, size, rx = 0, ry = 0) {
    const f = G(parent, p); f.rotation.set(rx, ry, 0); f.scale.setScalar(size);
    const sep = petal(1, .2, { curl: .12, cup: .06, a: '#f3d3ea', b: '#d889c4' }), wide = petal(1, .46, { curl: .18, cup: .1, ruffle: .07, a: '#f7dcef', b: '#d076ba', pow: 1.05 });
    for (const a of [0, 2.2, -2.2]) add(f, sep, petalMat, [0, 0, -.04], [0, 0, a]);
    for (const a of [1.2, -1.2]) add(f, wide, petalMat, [0, 0, .02], [0, 0, a]);
    add(f, petal(.82, .4, { curl: -.5, cup: .34, ruffle: .1, a: '#f5c84c', b: '#a3207f', pow: 1.2 }), petalMat, [0, 0, .05], [0, 0, Math.PI]);
    add(f, cyl(.05, .07, .28, 8), '#fbe9f4', [0, -.08, .16], [1.1, 0, 0]);
    return f;
  }
  const tube = (pts, r, mat, g, n = 20) => add(g, new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(q => V(...q))), n, r, 6), mat);

  let ren, scene, cam, W = 1, H = 1, pick = {}, ticks = [], anims = [], need = true, uT = { value: 0 }, moon, book, lbox, ready = false;
  const cur = { pos: V(0, 3, 9), look: V(0, 1.9, 0), sx: 0, sy: 0 };
  let view = 'home', inset = { right: 0, bottom: 0 }, letter = -1, mouse = { x: 0, y: 0 }, m2 = { x: 0, y: 0 };

  const ease = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
  const back = t => 1 + 2.2 * Math.pow(t - 1, 3) + 1.2 * Math.pow(t - 1, 2);
  function anim(ms, fn, done) { const a = { t0: performance.now(), ms: still ? 0 : ms, fn, done }; anims.push(a); need = true; return a; }
  function finish(a) { if (!a || a.dead) return; a.dead = true; a.fn(1); a.done && a.done(); }

  /* ---------- the night ---------- */
  function world() {
    scene.fog = new T.Fog('#41718a', 16, 95);
    const sky = new T.Mesh(new T.SphereGeometry(300, 32, 20), new T.ShaderMaterial({ side: T.BackSide, depthWrite: false, fog: false,
      vertexShader: 'varying vec3 p;void main(){p=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader: 'varying vec3 p;void main(){float h=clamp(p.y*2.1,0.,1.);vec3 a=vec3(.44,.66,.72),b=vec3(.13,.31,.43),c=vec3(.035,.085,.15);vec3 k=mix(a,b,smoothstep(0.,.32,h));k=mix(k,c,smoothstep(.2,1.,h));gl_FragColor=vec4(k,1.);}' }));
    scene.add(sky);
    const sp = []; for (let i = 0; i < 700; i++) { const a = rnd() * 6.28, y = .06 + rnd() * .9, r = Math.sqrt(1 - y * y); sp.push(Math.cos(a) * r * 260, y * 260, Math.sin(a) * r * 260); }
    const sg = new T.BufferGeometry(); sg.setAttribute('position', new T.Float32BufferAttribute(sp, 3));
    scene.add(new T.Points(sg, new T.PointsMaterial({ color: '#eaf4f2', size: 1.7, sizeAttenuation: false, transparent: true, opacity: .75, fog: false })));

    const face = paint(512, 512, (c, w) => {
      const g = c.createRadialGradient(w * .46, w * .4, 20, w / 2, w / 2, w / 2); g.addColorStop(0, '#fffdf0'); g.addColorStop(1, '#e6e7d2'); c.fillStyle = g; c.fillRect(0, 0, w, w);
            for (const [x, y, r, q] of [[170, 170, 74, .8], [260, 140, 52, 1], [300, 250, 80, .7], [190, 290, 56, 1.1], [350, 350, 44, .8], [140, 380, 30, 1], [390, 190, 34, 1.2]]) { c.save(); c.translate(x, y); c.rotate(.5); c.scale(1.25, q * 1.25); const m = c.createRadialGradient(0, 0, 0, 0, 0, r); m.addColorStop(0, 'rgba(138,164,162,.42)'); m.addColorStop(.6, 'rgba(146,170,166,.3)'); m.addColorStop(1, 'rgba(150,170,165,0)'); c.fillStyle = m; c.beginPath(); c.arc(0, 0, r, 0, 7); c.fill(); c.restore(); }
    });
    moon = new T.Group(); scene.add(moon);
    const glow = paint(256, 256, (c, w) => { const g = c.createRadialGradient(w / 2, w / 2, 30, w / 2, w / 2, w / 2); g.addColorStop(0, 'rgba(240,246,226,.75)'); g.addColorStop(.35, 'rgba(200,226,220,.25)'); g.addColorStop(1, 'rgba(160,205,210,0)'); c.fillStyle = g; c.fillRect(0, 0, w, w); });
    const halo = new T.Mesh(new T.PlaneGeometry(62, 62), new T.MeshBasicMaterial({ map: glow, transparent: true, depthWrite: false, fog: false })); halo.position.z = -1; moon.add(halo);
    const disc = new T.Mesh(new T.CircleGeometry(10, 72), new T.MeshBasicMaterial({ map: face, fog: false })); disc.userData.id = 'sky'; pick.sky = disc; moon.add(disc);

    const sea = new T.Mesh(new T.PlaneGeometry(400, 170), new T.MeshBasicMaterial({ color: '#2f6379' })); sea.rotation.x = -Math.PI / 2; sea.position.set(0, -5, -100); scene.add(sea);
    const glint = new T.Group(); scene.add(glint); world.glint = glint;
    const gm = new T.MeshBasicMaterial({ color: '#f2f3dc', transparent: true, opacity: .62, fog: false });
    for (let i = 0; i < 46; i++) { const z = -20 - i * 1.55, w = (1.2 + rnd() * 5) * (.45 + i / 46); const q = new T.Mesh(new T.PlaneGeometry(w, .16 + i * .012), gm); q.rotation.x = -Math.PI / 2; q.position.set((rnd() - .5) * 7, -4.95, z); q.userData.p = rnd() * 6; glint.add(q); }
    ticks.push(t => glint.children.forEach(q => q.scale.x = .75 + .35 * Math.sin(t * .9 + q.userData.p)));

    const land = new T.Mesh(new T.PlaneGeometry(90, 34, 30, 12), M('#20423d')); land.rotation.x = -Math.PI / 2; land.position.set(0, -2.35, 3); scene.add(land);
    const bg = new T.PlaneGeometry(.075, 1, 1, 4); bg.translate(0, .5, 0);
    { const p = bg.attributes.position; for (let i = 0; i < p.count; i++) { const y = p.getY(i); p.setX(i, p.getX(i) * (1 - y * .92)); p.setZ(i, y * y * .3); } }
    const gmat = new T.MeshLambertMaterial({ side: T.DoubleSide });
    gmat.onBeforeCompile = s => { s.uniforms.uT = uT; s.vertexShader = 'uniform float uT;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nfloat q=instanceMatrix[3][0]*.5+instanceMatrix[3][2]*.35;float b=position.y*position.y;transformed.x+=b*(sin(uT*1.1+q)*.16+sin(uT*2.3+q*2.7)*.05);'); };
    const N = 9500, grass = new T.InstancedMesh(bg, gmat, N), o = new T.Object3D(), c = new T.Color();
    for (let i = 0; i < N; i++) {
      let x, z; do { x = (rnd() - .5) * 38; z = -13 + rnd() * 31; } while (Math.abs(x) < 4.5 && z > -2.1 && z < 2.1);
      const front = z > 1.4, h = front ? .5 + rnd() * .75 : (Math.abs(x) < 5 ? 1 + rnd() * 1.25 : 1.1 + rnd() * 1.9);
      o.position.set(x, -2.4, z); o.rotation.set(0, (rnd() - .5) * 2.4, (rnd() - .5) * .3); o.scale.set(1 + rnd() * .7, h, 1); o.updateMatrix(); grass.setMatrixAt(i, o.matrix);
      grass.setColorAt(i, c.set(['#2f6a58', '#3f7f63', '#5b9a72', '#28594f', '#79ac7d'][Math.floor(rnd() * 5)]));
    }
    scene.add(grass);

    const fp = [], fg = new T.BufferGeometry(); for (let i = 0; i < 36; i++) fp.push((rnd() - .5) * 18, -1.2 + rnd() * 3, -8 + rnd() * 8);
    fg.setAttribute('position', new T.Float32BufferAttribute(fp, 3));
    const dot = paint(32, 32, (c, w) => { const g = c.createRadialGradient(16, 16, 0, 16, 16, 16); g.addColorStop(0, 'rgba(240,255,200,1)'); g.addColorStop(1, 'rgba(220,255,170,0)'); c.fillStyle = g; c.fillRect(0, 0, w, w); });
    const flies = new T.Points(fg, new T.PointsMaterial({ map: dot, size: .15, transparent: true, depthWrite: false, fog: false })); scene.add(flies);
    ticks.push(t => { flies.position.set(Math.sin(t * .23) * .5, Math.sin(t * .4) * .25, 0); flies.material.opacity = .6 + .35 * Math.sin(t * 1.3); });

    scene.add(new T.HemisphereLight('#a9d2e0', '#2b3c46', 1.55));
    const key = new T.DirectionalLight('#eaf3ea', 2.9); key.position.set(5, 8.5, -5.5); key.target.position.set(0, 0, 0); key.castShadow = true;
    key.shadow.mapSize.set(2048, 2048); Object.assign(key.shadow.camera, { left: -6, right: 6, top: 5, bottom: -5, near: 1, far: 22 }); key.shadow.bias = -.0006; key.shadow.normalBias = .02; key.shadow.radius = 5;
    scene.add(key, key.target);
    const fill = new T.DirectionalLight('#f3dfcb', 1.75); fill.position.set(-4, 4, 9); scene.add(fill);
  }

  /* ---------- the desk ---------- */
  function desk() {
    const g = G(scene);
    const wood = paint(1024, 512, (c, w, h) => {
      c.fillStyle = '#6d5648'; c.fillRect(0, 0, w, h);
      for (let i = 0; i < 260; i++) { const y = rnd() * h; c.strokeStyle = `rgba(${rnd() > .5 ? '40,28,28' : '165,135,112'},${.05 + rnd() * .13})`; c.lineWidth = .6 + rnd() * 2.2; c.beginPath(); c.moveTo(0, y); c.bezierCurveTo(w * .3, y + rnd() * 18 - 9, w * .6, y + rnd() * 18 - 9, w, y + rnd() * 10 - 5); c.stroke(); }
      c.fillStyle = 'rgba(28,18,22,.5)'; for (const y of [170, 341]) c.fillRect(0, y, w, 3);
    });
    const wm = new T.MeshStandardMaterial({ map: wood, roughness: .72 });
    add(g, box(8.8, .16, 3.7), wm, [0, -.08, 0]); add(g, box(8.3, .42, .08), '#574338', [0, -.36, 1.62]); add(g, box(8.3, .42, .08), '#574338', [0, -.36, -1.62]);
    for (const x of [-4.05, 4.05]) for (const z of [-1.55, 1.55]) add(g, box(.2, 2.4, .2), '#4c3a32', [x, -1.35, z]);
    for (const x of [-1.6, 1.6]) { add(g, box(2.4, .3, .03), '#64503f', [x, -.36, 1.67]); add(g, ball(.05), '#c9b98a', [x, -.36, 1.72]); }
  }

  /* ---------- one object for every release ---------- */
  const spots = {
    'summer-grass': [-.95, 0, -1.02], 'loser-dog': [-3.5, 0, -.75], 'letter-box': [-2.25, 0, .4], 'elma-diary': [3.35, 0, .85],
    cassette: [2.2, 0, 1.12], 'cherry-branch': [3.45, 0, -.85], 'magic-lantern': [2.05, 0, -.72], 'second-person': [-3.65, 0, 1.12],
    radio: [1.22, 0, -1.3]
  };
  const heights = { 'summer-grass': 2.05, 'loser-dog': 1.15, 'letter-box': 1.1, 'elma-diary': .4, cassette: .62, 'cherry-branch': 1.55, 'magic-lantern': 1.7, 'second-person': .45, radio: .78 };
  const things = {};
  function objects() {
    for (const k in spots) { things[k] = G(scene, spots[k]); things[k].userData.id = k; pick[k] = things[k]; }
    const glass = new T.MeshStandardMaterial({ color: '#cfeaf0', transparent: true, opacity: .26, roughness: .08, metalness: .1, side: T.DoubleSide, depthWrite: false });

    { // 2017: cattleya and summer grass in a jar
      const g = things['summer-grass'];
      const jar = add(g, new T.LatheGeometry([[.0, .01], [.27, .01], [.3, .06], [.3, .46], [.2, .58], [.2, .68], [.23, .7]].map(q => new T.Vector2(...q)), 28), glass); jar.castShadow = false; jar.renderOrder = 3;
      const water = add(g, cyl(.27, .27, .34, 24), new T.MeshStandardMaterial({ color: '#8fc6d2', transparent: true, opacity: .4, roughness: .1, depthWrite: false }), [0, .2, 0]); water.castShadow = false;
      tube([[0, .06, 0], [.02, .7, 0], [.0, 1.2, .04], [.03, 1.5, .12]], .025, '#5e9160', g); tube([[-.04, .06, 0], [-.12, .6, .04], [-.25, .98, .1], [-.36, 1.16, .18]], .02, '#5e9160', g);
      cattleya(g, [.03, 1.55, .17], .46, -.12, .1); cattleya(g, [-.38, 1.16, .24], .33, -.05, -.35);
      const leaf = petal(1, .07, { curl: .35, cup: .02, a: '#4f8b66', b: '#93bd7c' }), lm = new T.MeshStandardMaterial({ vertexColors: true, side: T.DoubleSide, roughness: .8 });
      for (let i = 0; i < 17; i++) { const a = i * 2.4; add(g, leaf, lm, [Math.cos(a) * .1, .12, Math.sin(a) * .1 - .05], [.12 + rnd() * .3, Math.PI - a * 1.7, 0], [1, 1 + rnd() * .75, 1]); }
    }
    { // everything outside the albums: an old radio
      const g = things.radio; g.rotation.y = -.12; g.scale.setScalar(.92); const w = M('#8c4f3d', { smooth: 1, roughness: .5 }), br = M('#d9bd7c', { metalness: .3, roughness: .4 }), F = [Math.PI / 2, 0, 0];
      add(g, box(1.02, .56, .34), w, [0, .33, 0]); add(g, cyl(.17, .17, 1.02, 24), w, [0, .56, 0], [0, 0, Math.PI / 2]); for (const x of [-.4, .4]) add(g, box(.12, .06, .3), '#4a332c', [x, .03, 0]);
      add(g, box(.92, .48, .02), '#e9dfc8', [0, .34, .172]); add(g, cyl(.19, .19, .02, 32), '#8d7358', [-.24, .34, .185], F); for (let i = 0; i < 6; i++) add(g, box(.34 - Math.abs(i - 2.5) * .035, .012, .012), '#5c4636', [-.24, .22 + i * .048, .2]);
      add(g, new T.PlaneGeometry(.4, .17), new T.MeshBasicMaterial({ map: paint(256, 108, (c, W, H) => { c.fillStyle = '#ffdf9e'; c.fillRect(0, 0, W, H); c.strokeStyle = '#6b4636'; c.lineWidth = 3; for (let i = 0; i < 21; i++) { c.beginPath(); c.moveTo(18 + i * 11, 60); c.lineTo(18 + i * 11, i % 5 ? 74 : 86); c.stroke(); } c.fillStyle = '#6b4636'; c.font = `600 24px ${mincho}`; c.fillText('88   95   104', 34, 44); }) }), [.2, .45, .184]);
      const nd = add(g, box(.01, .15, .008), '#c23f52', [.2, .45, .19]); for (const x of [.09, .31]) add(g, cyl(.055, .06, .06, 20), br, [x, .22, .2], F); ticks.push(t => { nd.position.x = .2 + Math.sin(t * .35) * .13 + Math.sin(t * 1.9) * .006; });
      add(g, cyl(.008, .01, .5, 6), br, [.36, .9, -.06], [0, 0, -.55]); add(g, ball(.02, 8), br, [.49, 1.11, -.06]);
    }
    { // 2018: the dog that lost, with its microphone
      const g = things['loser-dog']; g.rotation.y = .35; const c = M('#e9e3d6', { smooth: 1, roughness: .35 }), d = M('#8c6f63', { smooth: 1, roughness: .4 });
      add(g, ball(.3, 24), c, [0, .3, -.02], [-.25, 0, 0], [.92, 1.25, .95]); add(g, ball(.17, 18), c, [-.17, .13, .12], [0, 0, 0], [.9, .75, 1.25]); add(g, ball(.17, 18), c, [.17, .13, .12], [0, 0, 0], [.9, .75, 1.25]);
      for (const x of [-.11, .11]) { add(g, ball(.06, 12), c, [x, .4, .23]); add(g, cyl(.06, .055, .4, 12), c, [x, .2, .23]); add(g, ball(.075), c, [x, .04, .27], [0, 0, 0], [1, .6, 1.3]); }
      const h = G(g, [0, .77, .1]); h.rotation.x = .28; h.rotation.z = -.08;
      add(h, ball(.24, 24), c, [0, 0, 0], [0, 0, 0], [1, .92, .95]); add(h, ball(.12, 16), c, [0, -.07, .2], [0, 0, 0], [1, .75, 1.15]); add(h, ball(.042), '#2a2a33', [0, -.03, .335]);
      for (const x of [-1, 1]) { add(h, ball(.13, 16), d, [x * .23, -.03, -.01], [0, 0, x * .3], [.42, 1.3, .8]); add(h, ball(.026), '#23262e', [x * .09, .035, .215]); add(h, box(.07, .012, .02), d, [x * .09, .092, .205], [0, 0, x * -.35]); }
      add(g, new T.TorusGeometry(.17, .025, 8, 24), '#c65aa6', [0, .6, .05], [1.35, 0, 0]);
      tube([[0, .15, -.25], [.15, .1, -.42], [.32, .08, -.36]], .045, c, g);
      const k = G(g, [.52, 0, .2]); add(k, cyl(.15, .17, .04, 20), '#39424c'); add(k, cyl(.013, .013, .72, 8), M('#aab4b8', { metalness: .15, roughness: .4 }), [0, .37, 0]); add(k, cyl(.035, .028, .16, 12), '#39424c', [-.05, .77, .02], [0, 0, .9]); add(k, ball(.06), M('#c7ced0', { metalness: .5, roughness: .4 }), [-.13, .83, .02]);
    }
    { // 2019: Elma's diary, a pen, an ink bottle
      const g = things['elma-diary']; g.rotation.y = -.25;
      add(g, box(.92, .03, 1.18), '#31566b', [0, .025, 0]); add(g, box(.86, .13, 1.12), '#ece7d8', [.01, .1, 0]); add(g, box(.92, .03, 1.18), '#31566b', [0, .18, 0]); add(g, box(.03, .185, 1.18), '#294a5d', [-.46, .1, 0]);
      const lab = paint(256, 160, (c, w, h) => { c.fillStyle = '#efeadb'; c.fillRect(0, 0, w, h); c.strokeStyle = '#6d8390'; c.lineWidth = 4; c.strokeRect(12, 12, w - 24, h - 24); c.fillStyle = '#2c4353'; c.font = `600 64px ${mincho}`; c.textAlign = 'center'; c.fillText('エルマ', w / 2, 102); });
      add(g, new T.PlaneGeometry(.5, .31), new T.MeshStandardMaterial({ map: lab, roughness: .9 }), [.02, .197, -.2], [-Math.PI / 2, 0, 0]);
      add(g, box(.035, .2, 1.2), '#c9a7bf', [.33, .1, 0]);
      const p = G(g, [.02, .235, .3]); p.rotation.y = .5; const lay = [0, 0, Math.PI / 2], nk = M('#d9c98f', { metalness: .15, roughness: .4 });
      add(p, cyl(.04, .04, .46, 16), M('#20303c', { smooth: 1, roughness: .25 }), [0, 0, 0], lay); add(p, cyl(.042, .042, .03, 16), nk, [.02, 0, 0], lay); add(p, cone(.03, .13, 10), nk, [-.29, 0, 0], lay);
    }
    { // 2020: the Moonlight Sonata cassette
      const g = things.cassette; const k = G(g, [0, .3, 0]); k.rotation.set(-.42, .12, 0);
      add(k, box(1, .64, .12), M('#d8dcd9', { roughness: .4 }));
      const lab = paint(512, 300, (c, w, h) => { c.fillStyle = '#f0ece0'; c.fillRect(0, 0, w, h); c.fillStyle = '#35566c'; c.fillRect(0, 0, w, 104); c.fillStyle = '#f5f1dd'; c.beginPath(); c.arc(446, 52, 32, 0, 7); c.fill(); c.font = `600 58px ${mincho}`; c.fillText('月光ソナタ', 28, 74); c.fillStyle = '#b8477f'; c.fillRect(0, 270, w, 12); });
      add(k, new T.PlaneGeometry(.86, .46), new T.MeshStandardMaterial({ map: lab, roughness: .9 }), [0, .05, .062]);
      add(k, box(.5, .17, .02), '#2b3740', [0, -.02, .062]);
      const reels = [-.16, .16].map(x => { const r = G(k, [x, -.02, .076]); add(r, new T.TorusGeometry(.052, .017, 8, 18), '#eef0ea'); for (let i = 0; i < 3; i++) add(r, box(.03, .014, .012), '#eef0ea', [Math.cos(i * 2.09) * .035, Math.sin(i * 2.09) * .035, 0], [0, 0, i * 2.09]); return r; });
      ticks.push(t => reels.forEach(r => r.rotation.z = -t * .8));
      add(k, box(.62, .1, .03), '#c3c9c6', [0, -.26, .06]); add(g, box(.8, .12, .3), '#4b5a63', [0, .06, -.16]);
    }
    { // 2021: cherry branch in an ink bottle
      const g = things['cherry-branch'];
      const b = add(g, new T.LatheGeometry([[0, .01], [.24, .01], [.27, .05], [.27, .28], [.13, .36], [.13, .45], [.16, .46]].map(q => new T.Vector2(...q)), 26), glass); b.renderOrder = 3; b.castShadow = false;
      add(g, cyl(.24, .24, .2, 22), M('#243a63', { smooth: 1, roughness: .2 }), [0, .12, 0]);
      const bark = '#5b4444'; tube([[0, .08, 0], [.05, .55, 0], [-.08, .95, .05], [.1, 1.42, .0]], .032, bark, g); tube([[-.03, .75, .02], [-.28, 1.0, .1], [-.42, 1.25, .08]], .02, bark, g); tube([[-.05, 1.0, .05], [.22, 1.16, .12], [.42, 1.18, .1]], .02, bark, g);
      const pg = petal(.1, .05, { curl: -.15, cup: .015, a: '#e08bb2', b: '#fbe1ec' }), at = [[.1, 1.44, 0], [.02, 1.28, .07], [-.42, 1.27, .08], [-.31, 1.08, .13], [.42, 1.2, .11], [.27, 1.2, .15], [-.1, .97, .09], [.13, 1.15, .09], [-.2, .92, .1], [.05, 1.5, .06], [-.37, 1.17, .02], [.34, 1.1, .16], [-.02, 1.12, .02]];
      at.forEach(p => { const f = G(g, p); f.rotation.set(rnd() * .8 - .3, rnd() * 1.4 - .7, rnd() * 6); f.scale.setScalar(1.1 + rnd() * .4); for (let i = 0; i < 5; i++) add(f, pg, petalMat, [0, 0, 0], [0, 0, i * 1.2566]); add(f, ball(.016, 6), '#f0cf66', [0, 0, .012]); });
      for (let i = 0; i < 9; i++) add(g, pg, petalMat, [(rnd() - .6) * 1.1, .012, (rnd() - .2) * .8], [-1.5, 0, rnd() * 6]);
      const fall = []; for (let i = 0; i < 7; i++) { const m = add(g, pg, petalMat, [0, 0, 0]); m.castShadow = false; m.userData.o = rnd(); fall.push(m); }
      ticks.push(t => fall.forEach((m, i) => { const q = (t * .07 + m.userData.o) % 1; m.position.set(-q * 1.8 + Math.sin(q * 9 + i) * .15 + .2, 1.35 * (1 - q) + .02, .15 + Math.sin(i * 3) * .3); m.rotation.set(t + i, t * .7 + i, 0); }));
    }
    { // 2023: the copper oil lantern from the cover painting of 幻燈
      const g = things['magic-lantern'];
      const lathe = (q, n = 40) => new T.LatheGeometry(new T.SplineCurve(q.map(v => new T.Vector2(...v))).getPoints(q.length * 6), n);
      // painted copper: brown ground with short strokes of orange, ochre and plum
      const strokes = paint(1024, 256, (k, w, h) => { k.fillStyle = '#93522f'; k.fillRect(0, 0, w, h); const c = ['rgba(206,122,52,.34)', 'rgba(92,44,52,.34)', 'rgba(232,164,72,.26)', 'rgba(120,62,40,.4)', 'rgba(74,44,66,.26)'];
        for (let n = 0; n < 620; n++) { k.fillStyle = c[n % 5]; k.beginPath(); k.ellipse(rnd() * w, rnd() * h, 10 + rnd() * 46, 2 + rnd() * 6, (rnd() - .5) * .5, 0, 7); k.fill(); } });
      strokes.wrapS = strokes.wrapT = T.RepeatWrapping;
      const copper = new T.MeshStandardMaterial({ map: strokes, color: '#c4aaa2', metalness: .22, roughness: .5, side: T.DoubleSide }), dim = M('#4a2c34', { metalness: .2, roughness: .6, smooth: 1 }), wire = M('#3a3b46', { metalness: .3, roughness: .5, smooth: 1 });
      const turned = (q, n) => add(g, new T.LatheGeometry(q.map(v => new T.Vector2(...v)), n || 44), copper);
      turned([[0, .0], [.235, 0], [.25, .012], [.258, .05], [.255, .13], [.24, .15], [.232, .165], [.19, .185], [.186, .19], [.19, .27], [.196, .282], [.19, .295], [.15, .3]]); for (const [r, y] of [[.257, .052], [.236, .163], [.191, .196], [.194, .284]]) add(g, new T.TorusGeometry(r, .006, 8, 44), dim, [0, y, 0], [Math.PI / 2, 0, 0]);
      turned([[.15, .895], [.182, .9], [.186, .925], [.182, .965], [.166, .985], [.16, 1.0], [.164, 1.085], [.178, 1.1], [.18, 1.12], [.166, 1.14], [.13, 1.165], [.12, 1.165], [.115, 1.13]]); add(g, cyl(.118, .118, .01, 28), dim, [0, 1.135, 0]); for (const [r, y] of [[.184, .9], [.169, .984], [.171, 1.09]]) add(g, new T.TorusGeometry(r, .006, 8, 44), dim, [0, y, 0], [Math.PI / 2, 0, 0]);
      // the two thick side tubes that carry air down to the burner
      for (const x of [-1, 1]) { const m = tube([[.15, .945, 0], [.215, .935, 0], [.262, .85, 0], [.3, .68, 0], [.33, .48, 0], [.338, .34, 0], [.31, .25, 0], [.25, .225, 0], [.17, .232, 0]].map(q => [q[0] * x, q[1], 0]), .034, copper, g, 60); m.scale.z = 1.15; add(g, ball(.045, 14), copper, [x * .175, .942, 0], [0, 0, 0], [1, .85, 1]); }
      // the glass: warm where the flame is, cool and clearer near the top
      const tint = paint(64, 256, (k, w, h) => { const q = k.createLinearGradient(0, 0, 0, h); [[0, '#8f8fae'], [.16, '#c79a86'], [.34, '#f2b768'], [.62, '#f6b03e'], [.86, '#e39a3c'], [1, '#93647a']].forEach(v => q.addColorStop(...v)); k.fillStyle = q; k.fillRect(0, 0, w, h); });
      const glass2 = new T.MeshStandardMaterial({ map: tint, emissive: '#ffffff', emissiveMap: tint, emissiveIntensity: .42, transparent: true, opacity: .62, roughness: .12, side: T.DoubleSide, depthWrite: false });
      const GL = [[.165, .29], [.205, .34], [.228, .43], [.222, .54], [.194, .66], [.16, .78], [.142, .9]], c = add(g, lathe(GL, 48), glass2); c.castShadow = false; c.renderOrder = 3;
      const at = y => { let n = 1; while (n < GL.length - 1 && GL[n][1] < y) n++; const [a, b] = [GL[n - 1], GL[n]], u = (y - a[1]) / (b[1] - a[1]); return a[0] + (b[0] - a[0]) * u; };
      add(g, cyl(.06, .085, .06, 24), dim, [0, .32, 0]);
      const mat = (color, opacity) => new T.MeshBasicMaterial({ color, opacity, transparent: true, depthWrite: false }), f = G(g, [0, .35, 0]);
      for (const [r, y, z, m, o] of [[.165, .2, 0, mat('#ff9d3a', .42), 4], [.118, .17, .02, mat('#ffab3a', .62), 5], [.074, .13, .05, mat('#ffd069', .95), 6], [.043, .11, .1, mat('#fff7da', 1), 7]]) { const b = add(f, ball(r, 22), m, [0, y, z], [0, 0, 0], [.95, 1.5, .8]); b.castShadow = false; b.renderOrder = o; }
      // the guard wires crossing in front of and behind the glass
      for (const side of [1, -1]) for (const dir of [1, -1]) tube(Array.from({ length: 13 }, (_, n) => { const u = n / 12, a = (-.5 + u) * Math.PI, y = .47 + dir * .085 * Math.sin((u - .5) * Math.PI), r = at(y) + .008; return [Math.sin(a) * r, y, Math.cos(a) * r * side]; }), .0055, wire, g, 48);
      tube([[-.165, 1.1, 0], [-.205, 1.075, 0], [-.225, 1.13, 0], [-.19, 1.24, 0], [-.195, 1.42, 0], [-.165, 1.6, 0], [-.08, 1.69, 0], [0, 1.7, 0], [.08, 1.69, 0], [.165, 1.6, 0], [.195, 1.42, 0], [.19, 1.24, 0], [.225, 1.13, 0], [.205, 1.075, 0], [.165, 1.1, 0]], .0105, wire, g, 90);
      ticks.push(t => { f.scale.set(1 + Math.sin(t * 5.3) * .03, 1 + Math.sin(t * 7) * .05 + Math.sin(t * 12.7) * .03, 1); glow.intensity = 2.3 + Math.sin(t * 7) * .18; });
      const glow = new T.PointLight('#ffb050', 2.3, 3, 1.6); glow.position.set(0, .62, .5); g.add(glow);
      const lamp = new T.SpotLight('#ffdb9a', 13, 5, .72, .8, 1.6); lamp.position.set(1.75, 1.25, -.35); lamp.target.position.set(.2, .25, .6); scene.add(lamp, lamp.target);
    }
    { // 2026: a bundle of envelopes on manuscript paper
      const g = things['second-person']; g.rotation.y = .28;
      const gen = paint(512, 360, (c, w, h) => { c.fillStyle = '#f2efe4'; c.fillRect(0, 0, w, h); c.strokeStyle = 'rgba(178,84,120,.75)'; c.lineWidth = 1.5; for (let x = 0; x < 20; x++) { if (x === 10) continue; for (let y = 0; y < 13; y++) c.strokeRect(20 + x * 23.6, 24 + y * 24, 20, 23); } });
      add(g, box(1.12, .01, .78), new T.MeshStandardMaterial({ map: gen, roughness: .95 }), [.05, .008, .02], [0, -.22, 0]);
      const ec = ['#e9e4d4', '#cfdde0', '#e6d5df', '#ddd9c4', '#c9d6d8', '#efeadc'];
      for (let i = 0; i < 9; i++) add(g, box(.82, .028, .5), ec[i % 6], [(rnd() - .5) * .05, .035 + i * .031, (rnd() - .5) * .05], [0, (rnd() - .5) * .16, 0]);
      add(g, box(.02, .3, .57), '#a34d86', [0, .165, 0]); add(g, box(.9, .3, .02), '#a34d86', [0, .165, 0]); add(g, ball(.04), '#a34d86', [0, .33, 0]);
      for (const s of [-1, 1]) add(g, new T.TorusGeometry(.075, .012, 6, 18), '#a34d86', [s * .085, .335, 0], [1.4, 0, 0]);
    }
  }

  /* ---------- the letter box ----------
     Two dials drive everything, so any move can be interrupted and reversed:
     open: 0 the box is packed, 1 the lid is off and the envelopes lie on the desk
     k:    0 the chosen envelope lies with the others, 1 its letter is unfolded and the place stands on it */
  const LW = 1.46, LD = .86, LF = .8, LB = .96, ES = .55, PAPER = '#f4f0e2';
  const seg = (x, a, b) => Math.max(0, Math.min(1, (x - a) / (b - a)));
  const ink = i => { const q = i / (S.letters.length - 1), a = [27, 42, 62], b = [72, 90, 102]; return `rgb(${a.map((v, n) => Math.round(v + (b[n] - v) * q)).join(',')})`; };
  const Q = (x, y, z) => new T.Quaternion().setFromEuler(new T.Euler(x, y, z));
  function letterbox() {
    const g = things['letter-box']; g.rotation.y = .1; const w = '#8a6149', d = '#6f4b3a', br = M('#e3c178', { metalness: .15, roughness: .4 });
    add(g, box(1.6, .06, 1.02), d, [0, .03, 0]); add(g, box(1.6, .62, .06), w, [0, .34, .48]); add(g, box(1.6, .62, .06), w, [0, .34, -.48]); add(g, box(.06, .62, 1.02), d, [-.77, .34, 0]); add(g, box(.06, .62, 1.02), d, [.77, .34, 0]);
    const lid = G(g, [0, .66, -.5]); add(lid, box(1.68, .07, 1.08), w, [0, .035, .52]); add(lid, box(1.6, .03, .05), d, [0, -.01, 1]);
    const cr = cattleya(lid, [0, .085, .54], .26, -Math.PI / 2 + .1, 0); cr.scale.z = .12;
    add(g, box(.22, .16, .03), br, [0, .56, .52]); add(g, ball(.03), br, [0, .55, .545]);
    for (const x of [-.74, .74]) for (const y of [.1, .58]) add(g, box(.14, .1, .025), br, [x * .93, y, .515]);
    const pot = G(g, [1.0, 0, .36]); add(pot, box(.25, .2, .25), new T.MeshStandardMaterial({ color: '#d8edf0', transparent: true, opacity: .32, roughness: .1, depthWrite: false }), [0, .1, 0]).castShadow = false;
    const well = add(pot, box(.21, .17, .21), '#1f3157', [0, .1, 0]); add(pot, cyl(.065, .065, .06, 14), '#d8edf0', [0, .23, 0]); add(pot, cyl(.075, .075, .05, 14), '#26323b', [.02, .025, -.24]);

    const all = G(scene); all.userData.id = 'letter-box'; pick.letters = all;
    const cols = ['#ecd9e8', '#e8ecd9', '#d3e0e4', '#eee6d2', '#d9d6e8', '#f1dbe2', '#d8e8df'];
    const flapS = new T.Shape(); flapS.moveTo(-.66, 0); flapS.lineTo(.66, 0); flapS.lineTo(.05, -.49); flapS.quadraticCurveTo(0, -.53, -.05, -.49); flapS.closePath();
    const flapG = new T.ExtrudeGeometry(flapS, { depth: .006, bevelEnabled: false }); flapG.translate(0, 0, -.003);
    const env = S.letters.map((l, i) => {
      const e = G(all), col = cols[i % 7]; e.userData.letter = i;
      const front = paint(640, 400, (c, W, H) => {
        c.fillStyle = col; c.fillRect(0, 0, W, H); c.fillStyle = '#8f2f73'; c.font = `600 104px ${mincho}`; c.fillText(l.date, 34, 118);
        const t = l.jp === l.date ? 'エルマへ' : l.jp; let f = 58; c.fillStyle = '#2b3a47'; c.font = `600 ${f}px ${mincho}`; while (c.measureText(t).width > 570) c.font = `600 ${--f}px ${mincho}`; c.fillText(t, 36, 206);
        c.strokeStyle = 'rgba(43,58,71,.3)'; c.lineWidth = 3; for (const y of [270, 326]) { c.beginPath(); c.moveTo(36, y); c.lineTo(430, y); c.stroke(); }
        c.fillStyle = '#b85a9c'; c.fillRect(524, 30, 84, 102); c.fillStyle = '#f7eef4'; c.beginPath(); c.arc(566, 81, 26, 0, 7); c.fill();
      });
      const rear = paint(640, 400, (c, W, H) => { c.fillStyle = col; c.fillRect(0, 0, W, H); c.strokeStyle = 'rgba(43,58,71,.28)'; c.lineWidth = 3; c.beginPath(); c.moveTo(0, H); c.lineTo(W / 2, H * .5); c.lineTo(W, H); c.moveTo(0, 0); c.lineTo(W / 2, H * .5); c.lineTo(W, 0); c.stroke(); });
      const fm = m => new T.MeshStandardMaterial({ map: m, roughness: .92, emissive: '#ffffff', emissiveMap: m, emissiveIntensity: .16 });
      add(e, box(1.32, .82, .022), [M(col), M(col), M(col), M(col), fm(front), fm(rear)]);
      const flap = G(e, [0, .41, -.016]); add(flap, flapG, M(col, { emissive: col, emissiveIntensity: .1 })); add(flap, cyl(.065, .07, .014, 18), M('#a3357f', { smooth: 1, roughness: .35 }), [0, -.45, -.011], [Math.PI / 2, 0, 0]);
      const c = i < 9 ? i % 3 - 1 : i - 9.5, r = Math.floor(i / 3); // four loose rows, read left to right
      return { e, flap, home: [i % 2 ? .365 : -.365, .3 + .225, .36 - Math.floor(i / 2) * .125], lie: V(-2.03 + c * .74 + (rnd() - .5) * .07, .016 + i * .003, -.03 + r * .5 + (rnd() - .5) * .07), turn: (rnd() - .5) * .38 };
    });

    // the letter: one sheet in three panels. The far one stands up as sky, the middle carries the place, the near one carries the words.
    const sheet = G(all); sheet.visible = false; const slab = (p, D, z) => add(p, box(LW, .006, D), PAPER, [0, 0, z]);
    slab(sheet, LD, 0); const near = G(sheet, [0, .004, LD / 2]), far = G(sheet, [0, .008, -LD / 2]); slab(near, LF, LF / 2); slab(far, LB, -LB / 2);
    const face = (p, D, z) => { const m = add(p, new T.PlaneGeometry(LW, D), new T.MeshStandardMaterial({ color: '#ffffff', roughness: .95 }), [0, .0042, z], [-Math.PI / 2, 0, 0]); m.castShadow = false; return m; };
    const text = face(near, LF, LF / 2), sky = face(far, LB, -LB / 2); sky.material = new T.MeshBasicMaterial({ color: '#ffffff' }); sky.receiveShadow = false; Object.assign(text.material, { emissive: new T.Color('#ffffff'), emissiveIntensity: .3 });
    lbox = { g, lid, well, env, sheet, near, far, text, sky, place: null, made: {}, cur: -1, k: 0, open: 0, lvl: 1, hov: env.map(() => 0), over: -1, at: performance.now(), seen: '' }; poseBox();
    ticks.push(runBox);
  }

  function runBox(t) {
    const b = lbox, now = performance.now(), dt = still ? 99 : Math.min(.12, Math.max(0, now - b.at) / 1000); b.at = now;
    const wantOpen = view === 'box' ? 1 : 0, want = view === 'box' ? letter : -1, to = (x, y, step) => x < y ? Math.min(y, x + step) : Math.max(y, x - step);
    if (b.cur !== want) { if (b.k > 0) b.k = to(b.k, 0, dt / .95); if (b.k === 0) { b.cur = want; if (want >= 0) setPlace(want); } }
    if (b.cur === want && want >= 0 && b.open === 1) b.k = to(b.k, 1, dt / 3.1);
    if (wantOpen || b.k < .25) b.open = to(b.open, wantOpen, dt / (wantOpen ? 1.9 : 1.3));
    b.hov.forEach((h, i) => { const w = i === b.over && want < 0 && b.open === 1 ? 1 : 0; b.hov[i] = still || Math.abs(w - h) < .01 ? w : h + (w - h) * .2; });
    const l = letter < 0 ? 1 : 1 - letter / (b.env.length - 1) * .94; b.lvl = still || Math.abs(l - b.lvl) < .004 ? l : b.lvl + (l - b.lvl) * .06; b.well.scale.y = b.lvl; b.well.position.y = .015 + .085 * b.lvl;
    const sig = [b.cur, b.k, b.open, ...b.hov].join(); if (sig !== b.seen) { b.seen = sig; poseBox(); }
    if (b.k === 1 && !still) b.sheet.position.y = REST.y + Math.sin(t * .8) * .012;
  }
  const HOLD = new T.Vector3(-2.03, .98, .95), REST = new T.Vector3(-2.03, .98, .5);
  function poseBox() {
    const b = lbox, { g, lid, env, open, k, cur, hov, sheet } = b;
    const s = ease(seg(open, .12, .45)); g.position.set(-2.25 + .13 * s, 0, .4 - 1.14 * s); g.rotation.y = .1 * (1 - s);
    const l1 = ease(seg(open, 0, .24)), l2 = ease(seg(open, .2, .5)); // straight up, then down behind the box
    lid.position.set(0, .66 + l1 * .75 - l2 * .3, -.5 - l2 * .16); lid.rotation.x = -.16 * (1 - l1) + l2 * (Math.PI / 2 - .16);
    g.updateMatrixWorld(true); const upright = Q(-.06, g.rotation.y, 0), hold = Q(-.32, Math.PI, 0);
    const kq = [ease(seg(k, 0, .25)), ease(seg(k, .23, .36)), ease(seg(k, .34, .52)), ease(seg(k, .46, .66)), ease(seg(k, .52, .8)), seg(k, .76, 1)];
    const up = V(0, 1, 0).applyQuaternion(hold);
    env.forEach((v, i) => {
      const { e, flap } = v, u = ease(seg(open, .3 + i * .026, .7 + i * .03)), A = V(...v.home).applyMatrix4(g.matrixWorld), lie = Q(-Math.PI / 2, 0, 0).premultiply(Q(0, v.turn, 0));
      e.position.lerpVectors(A, v.lie, u); e.position.y += Math.sin(u * Math.PI) * (.75 + (i % 3) * .12); e.quaternion.copy(upright).slerp(lie, u); let z = ES * (1 + hov[i] * .08); e.position.y += hov[i] * .09; let f = 0;
      if (i === cur && k > 0) {
        const [a, op, , down] = kq, back = Q(Math.PI / 2, 0, 0).premultiply(Q(0, v.turn, 0)).multiply(Q(0, 0, Math.PI));
        e.position.lerp(HOLD, a); e.position.y += Math.sin(a * Math.PI) * .25; e.quaternion.slerp(hold, a); z += (.95 - z) * a; f = op;
        if (down > 0) { e.position.lerp(v.lie, down); e.position.y += .03 * down; e.quaternion.slerp(back, down); z += (ES - z) * down; }
      }
      e.scale.setScalar(z); flap.rotation.x = f * 3.35; flap.position.z = -.016 + f * .03;
    });
    const [, , out, , un, pop] = kq; sheet.visible = cur >= 0 && k > .3;
    if (sheet.visible) {
      const start = HOLD.clone().addScaledVector(up, out * .8); sheet.position.lerpVectors(start, REST, un); sheet.position.y += Math.sin(un * Math.PI) * .12;
      sheet.quaternion.copy(Q(Math.PI / 2 - .32, 0, 0)).slerp(Q(.04, 0, 0), un); sheet.scale.setScalar(.76 + .24 * un);
      const n = ease(seg(un, .05, .8)), m = ease(seg(un, .25, 1)); b.near.rotation.x = -Math.PI + n * (Math.PI + .78); b.far.rotation.x = Math.PI - m * (Math.PI - 1.3);
      if (b.place) { b.place.g.visible = pop > 0; b.place.g.scale.y = Math.max(.001, back(pop)); }
    }
    need = true;
  }
  function skyTex(id) {
    const [a, b, d, o] = PLACES.sky[id];
    return paint(780, 512, (c, w, h) => {
      const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, a); g.addColorStop(.5, b); g.addColorStop(.86, d); c.fillStyle = g; c.fillRect(0, 0, w, h);
      if (o.sun) { const q = c.createRadialGradient(w * .4, h * .9, 10, w * .4, h * .9, 340); q.addColorStop(0, 'rgba(255,214,150,.75)'); q.addColorStop(1, 'rgba(255,190,140,0)'); c.fillStyle = q; c.fillRect(0, 0, w, h); }
      for (let i = 0; i < (o.stars || 0); i++) { c.fillStyle = `rgba(245,244,225,${.3 + rnd() * .6})`; c.beginPath(); c.arc(rnd() * w, rnd() * h * .75, .8 + rnd() * 1.6, 0, 7); c.fill(); }
      for (let i = 0; i < (o.clouds || 0) * 46; i++) { const x = rnd() * w, y = h * (.12 + rnd() * .6), r = 40 + rnd() * 90, q = c.createRadialGradient(0, 0, 0, 0, 0, r), t = o.clouds > 1 ? (i % 2 ? '70,86,96' : '178,190,192') : '252,250,240'; q.addColorStop(0, `rgba(${t},.3)`); q.addColorStop(1, `rgba(${t},0)`); c.save(); c.translate(x, y); c.scale(1.7, .42); c.fillStyle = q; c.fillRect(-r, -r, r * 2, r * 2); c.restore(); }
      if (o.moon) { const [x, y, r] = o.moon, q = c.createRadialGradient(x * w, y * h, r * .8, x * w, y * h, r * 3.4); q.addColorStop(0, 'rgba(240,244,216,.55)'); q.addColorStop(1, 'rgba(200,226,220,0)'); c.fillStyle = q; c.fillRect(0, 0, w, h); c.fillStyle = '#fbf8e4'; c.beginPath(); c.arc(x * w, y * h, r, 0, 7); c.fill(); }
      c.strokeStyle = PAPER; c.lineWidth = 26; c.strokeRect(0, 0, w, h);
    });
  }
  function wordsTex(i) {
    const l = S.letters[i], hand = '"Klee One","Hiragino Maru Gothic ProN",cursive';
    return paint(1460, 800, (c, w, h) => {
      c.fillStyle = PAPER; c.fillRect(0, 0, w, h); c.fillStyle = '#8f2f73'; c.font = `600 54px ${mincho}`; c.fillText(l.date, 84, 92); c.textAlign = 'right'; c.font = `500 36px ${mincho}`; c.fillText(l.place, w - 84, 90); c.textAlign = 'left';
      let f = 64, L; do { c.font = `400 ${f}px ${hand}`; L = ['']; for (const q of l.retold.split(' ')) { const t = L[L.length - 1] ? L[L.length - 1] + ' ' + q : q; if (c.measureText(t).width > w - 168) L.push(q); else L[L.length - 1] = t; } } while (L.length * f * 1.5 > h - 190 && --f);
      L.forEach((t, n) => { const y = 176 + n * f * 1.5; c.fillStyle = 'rgba(80,110,130,.22)'; c.fillRect(84, y + f * .3, w - 168, 2); c.fillStyle = ink(i); c.fillText(t, 84, y); });
    });
  }
  let makers = null;
  function setPlace(i) {
    const b = lbox, id = S.letters[i].id; if (b.place) b.place.g.visible = false;
    makers ??= PLACES.make({ T, V, M, add, G, box, cyl, ball, cone, tube, tree, cattleya, rnd, tick: (g, f) => ticks.push(t => { if (g.visible) f(t); }) });
    if (!b.made[id]) { const g = G(b.sheet, [0, .004, 0]); g.userData.letter = i; g.visible = false; makers[id](g); b.made[id] = { g, sky: skyTex(id), words: wordsTex(i) }; }
    b.place = b.made[id]; for (const [m, x] of [[b.sky, b.place.sky], [b.text, b.place.words]]) { m.material.map = x; if (m === b.text) m.material.emissiveMap = x; m.material.needsUpdate = true; }
  }

  /* ---------- the pop-up book ---------- */
  const PW = 1.25, PD = 1.62;
  function pageTex(s, side) {
    return paint(512, 664, (c, w, h) => {
      c.fillStyle = '#efece0'; c.fillRect(0, 0, w, h); c.save(); c.beginPath(); side ? c.rect(0, 26, w - 26, h - 52) : c.rect(26, 26, w - 26, h - 52); c.clip(); c.fillStyle = s.ground; c.fillRect(0, 0, w, h);
      for (let i = 0; i < 60; i++) { c.fillStyle = rnd() > .5 ? 'rgba(255,255,240,.05)' : 'rgba(10,25,45,.06)'; c.beginPath(); c.ellipse(rnd() * w, rnd() * h, 30 + rnd() * 130, 10 + rnd() * 36, rnd() * .6 - .3, 0, 7); c.fill(); }
      c.fillStyle = '#f6f3e4';
      if (!side) { let f = 46; c.font = `600 ${f}px ${mincho}`; while (c.measureText(s.jp).width > 380) c.font = `600 ${--f}px ${mincho}`; c.fillText(s.jp, 52, h - 58); }
      else { c.textAlign = 'right'; c.font = `500 25px ${mincho}`; c.fillText(s.by || 'words by n-buna', w - 52, h - 58); }
      c.restore();
    });
  }
  function bookObj() {
    const g = G(scene, [.32, 0, .62]); g.userData.id = 'book'; pick.book = g;
    add(g, box(PW * 2 + .14, .035, PD + .12), '#37405f', [0, .018, 0]);
    for (const s of [-1, 1]) add(g, box(PW, .07, PD), '#e4e0d2', [s * PW / 2, .07, 0]);
    const tex = S.book.map(s => [pageTex(s, 0), pageTex(s, 1)]);
    const pm = side => new T.MeshStandardMaterial({ map: tex[0][side], roughness: .95 });
    const L = add(g, new T.PlaneGeometry(PW, PD), pm(0), [-PW / 2, .108, 0], [-Math.PI / 2, 0, 0]), R = add(g, new T.PlaneGeometry(PW, PD), pm(1), [PW / 2, .108, 0], [-Math.PI / 2, 0, 0]);
    L.castShadow = R.castShadow = false;
    const pg = new T.PlaneGeometry(PW, PD, 18, 1), flip = G(g, [0, .112, 0]); flip.visible = false;
    const fm = new T.MeshStandardMaterial({ side: T.FrontSide, roughness: .95 }), bm = new T.MeshStandardMaterial({ side: T.BackSide, roughness: .95 }); add(flip, pg, fm); add(flip, pg, bm);
    const pops = S.book.map((s, i) => { const p = G(g, [0, .11, 0]); POP[s.id] && POP[s.id](p); p.visible = i === 0; return p; });
    book = { g, L, R, tex, pg, flip, fm, bm, pops, i: 0, a: null, base: pg.attributes.uv.array.slice() };
  }
  function bend(th, curl) { // th: 0 lies on the right page, PI lies on the left
    const p = book.pg.attributes.position, n = 19, xs = [0], ys = [0];
    for (let i = 1; i < n; i++) { const u = (i - .5) / (n - 1), a = th + curl * (u - .35); xs.push(xs[i - 1] + Math.cos(a) * PW / (n - 1)); ys.push(ys[i - 1] + Math.sin(a) * PW / (n - 1)); }
    for (let r = 0; r < 2; r++) for (let i = 0; i < n; i++) p.setXYZ(r * n + i, xs[i], Math.max(.002, ys[i]), (r ? 1 : -1) * PD / 2);
    p.needsUpdate = true; book.pg.computeVertexNormals();
  }
  function setSpread(to) {
    if (!ready || to === book.i) return; finish(book.a); const from = book.i; if (to === from) return; book.i = to;
    const fwd = to > from, A = book.pops[from], B = book.pops[to], tx = book.tex, uv = book.pg.attributes.uv;
    // the turning leaf: right side of the earlier spread on its front, left side of the later one on its back
    const lo = fwd ? from : to, hi = fwd ? to : from; book.fm.map = tx[lo][1]; book.fm.needsUpdate = true;
    const mir = tx[hi][0].clone(); mir.wrapS = T.RepeatWrapping; mir.repeat.x = -1; mir.needsUpdate = true; book.bm.map = mir; book.bm.needsUpdate = true; void uv;
    if (fwd) book.R.material.map = tx[to][1]; else book.L.material.map = tx[to][0];
    book.flip.visible = true; B.visible = true; B.scale.y = .001;
    book.a = anim(1500, t => {
      const f = Math.min(1, t / .25), q = ease(Math.max(0, Math.min(1, (t - .14) / .56))), r = Math.max(0, Math.min(1, (t - .6) / .4));
      A.scale.y = Math.max(.001, 1 - ease(f)); A.visible = f < 1; bend((fwd ? q : 1 - q) * Math.PI, Math.sin(q * Math.PI) * (fwd ? -1.1 : 1.1)); B.scale.y = Math.max(.001, back(r)); B.visible = r > 0;
    }, () => { book.flip.visible = false; book.L.material.map = tx[to][0]; book.R.material.map = tx[to][1]; A.visible = false; B.visible = true; B.scale.y = 1; need = true; });
  }

  const tree = (g, x, z, h, c = '#4c7a62') => { add(g, cyl(.02, .03, h * .4, 6), '#5d4638', [x, h * .2, z]); add(g, cone(h * .28, h * .6, 7), c, [x, h * .55, z]); add(g, cone(h * .2, h * .45, 7), c, [x, h * .82, z]); };
  const bookProp = (g, p, c, ry = 0, s = 1) => { const b = G(g, p, ry); b.scale.setScalar(s); add(b, box(.34, .02, .46), c, [0, .01, 0]); add(b, box(.32, .06, .43), '#efe9d8', [.005, .05, 0]); add(b, box(.34, .02, .46), c, [0, .09, 0]); return b; };
  const POP = {
    bremen(g) {
      const quad = (y, s, body, head, o) => { const q = G(g, [-.12, y, .12]); q.scale.setScalar(s); add(q, box(.5, .22, .2), body, [0, .36, 0]); for (const x of [-.19, .19]) for (const z of [-.06, .06]) add(q, box(.055, .27, .055), head, [x, .13, z]); o(q); return q; };
      quad(0, 1.12, '#8b8f98', '#6f737e', q => { add(q, box(.13, .3, .14), '#8b8f98', [.27, .54, 0], [0, 0, -.5]); add(q, box(.25, .13, .14), '#9ea2aa', [.41, .67, 0], [0, 0, -.25]); add(q, box(.07, .08, .145), '#e4e0d6', [.51, .64, 0], [0, 0, -.25]); for (const z of [-.05, .05]) add(q, box(.04, .19, .03), '#6f737e', [.3, .82, z], [0, 0, .2]); add(q, box(.02, .22, .02), '#5a5e68', [-.27, .32, 0], [0, 0, -.2]); });
      quad(.53, .72, '#a9774f', '#8a5d3d', q => { add(q, box(.18, .18, .17), '#a9774f', [.3, .55, 0]); add(q, box(.12, .08, .1), '#c89b70', [.43, .52, 0]); for (const z of [-.1, .1]) add(q, box(.07, .15, .03), '#8a5d3d', [.27, .53, z]); add(q, box(.03, .2, .03), '#8a5d3d', [-.28, .5, 0], [0, 0, .6]); });
      quad(.87, .5, '#3a3d4b', '#3a3d4b', q => { add(q, box(.18, .17, .18), '#3a3d4b', [.29, .55, 0]); for (const z of [-.05, .05]) add(q, cone(.04, .1, 4), '#3a3d4b', [.29, .68, z]); add(q, box(.03, .3, .03), '#3a3d4b', [-.27, .56, 0], [0, 0, .25]); });
      const r = G(g, [-.12, 1.11, .12]); add(r, ball(.08, 8), '#efe6d2', [0, .09, 0], [0, 0, 0], [1.25, 1, .8]); add(r, cone(.05, .15, 6), '#efe6d2', [.08, .18, 0]); add(r, box(.04, .05, .02), '#cc4a56', [.08, .28, 0]); add(r, cone(.017, .05, 4), '#e8b84d', [.14, .2, 0], [0, 0, -1.5]); for (let i = 0; i < 3; i++) add(r, box(.13, .03, .02), ['#2f6b6b', '#3d8580', '#255455'][i], [-.12, .13 + i * .035, 0], [0, 0, -.5 - i * .25]);
      add(g, box(.5, .34, .36), '#d9cfb8', [.72, .17, -.38]); add(g, new T.CylinderGeometry(.01, .4, .28, 4), '#7b4b48', [.72, .47, -.38], [0, Math.PI / 4, 0], [1.05, 1, .85]); const wn = M('#ffd783', { emissive: '#ffb94d', emissiveIntensity: .9 }); add(g, box(.11, .13, .02), wn, [.6, .19, -.195]); add(g, box(.11, .13, .02), wn, [.84, .19, -.195]);
      tree(g, -.85, -.4, .8); tree(g, -.6, -.55, .58, '#5b8b6c'); tree(g, .28, -.58, .66); tree(g, 1.05, -.05, .42, '#5b8b6c');
      ticks.push(t => r.rotation.z = Math.max(0, Math.sin(t * 1.4)) * .22);
    },
    chinokate(g) {
      const f = '#e9dfc9', D = G(g, [.05, 0, -.36]); add(D, box(.09, 1.08, .12), f, [-.36, .54, 0]); add(D, box(.09, 1.08, .12), f, [.36, .54, 0]); add(D, box(.81, .1, .14), f, [0, 1.1, 0]);
      add(D, new T.PlaneGeometry(.64, 1.05), new T.MeshBasicMaterial({ map: paint(64, 128, (c, w, h) => { const q = c.createLinearGradient(0, 0, 0, h); q.addColorStop(0, '#7fb9cc'); q.addColorStop(.62, '#f7e6b4'); q.addColorStop(.63, '#8fb573'); q.addColorStop(1, '#6d9a5f'); c.fillStyle = q; c.fillRect(0, 0, w, h); }) }), [0, .53, -.02]).castShadow = false;
      const h = G(D, [-.32, 0, .05], -1.05); add(h, box(.62, 1.04, .04), '#477487', [.31, .53, 0]); add(h, ball(.03), '#e0c374', [.55, .5, .035]);
      for (let i = 0; i < 6; i++) add(g, cyl(.13 + i * .012, .13 + i * .012, .02, 7), '#d8cdb4', [.08 + Math.sin(i * 1.3) * .1, .01, -.16 + i * .145], [0, i, 0], [1.2, 1, .7]);
      const o = G(g, [-.62, .06, .32], .4); for (const s of [-1, 1]) for (let i = 0; i < 4; i++) add(o, box(.3, .008, .4), '#f3eedf', [s * .145, .02 + i * .022, 0], [0, 0, s * (.12 + i * .1)]); add(o, box(.62, .015, .42), '#a4475f');
      const fr = (x, z, r, c) => { add(g, ball(r, 12), M(c, { smooth: 1, roughness: .5 }), [x, r * .95, z]); add(g, cone(r * .3, r * .5, 5), '#5f7f4c', [x, r * 2, z]); };
      fr(.62, .3, .13, '#d4574f'); fr(.86, .2, .11, '#e39b45'); fr(.76, .47, .1, '#e2b54e'); fr(.98, .42, .085, '#8f3f63');
      tree(g, .82, -.36, .75, '#779a5b'); tree(g, -.95, -.42, .6, '#779a5b');
      const pp = []; for (let i = 0; i < 5; i++) { const m = add(g, new T.PlaneGeometry(.12, .16), M('#f6f1e2', { side: T.DoubleSide }), [0, 0, 0]); m.castShadow = false; pp.push(m); }
      ticks.push(t => pp.forEach((m, i) => { const q = (t * .1 + i / 5) % 1; m.position.set(-.55 + q * .62, .2 + q * .75 + Math.sin(q * 8 + i) * .06, .3 - q * .6); m.rotation.set(t + i, t * .8, i); m.scale.setScalar(Math.sin(q * Math.PI)); }));
    },
    'howl-at-the-moon'(g) {
      add(g, ball(.62, 14), '#33505f', [-.25, -.12, .05], [0, 0, 0], [1.25, .62, .85]); add(g, ball(.5, 12), '#2b4554', [.65, -.15, -.15], [0, 0, 0], [1.2, .6, .9]);
      const m = add(g, new T.CircleGeometry(.36, 40), new T.MeshBasicMaterial({ color: '#fbf5d3' }), [.42, 1.0, -.42]); m.castShadow = false; add(g, cyl(.01, .01, .75, 6), '#d9d6c4', [.42, .33, -.44]);
      const c = '#e6e2d6', d = G(g, [-.3, .25, .12]); add(d, box(.19, .34, .18), c, [-.05, .17, 0], [0, 0, -.45]); add(d, box(.06, .26, .06), c, [.09, .12, .05]); add(d, box(.06, .26, .06), c, [.09, .12, -.05]); add(d, box(.2, .1, .22), c, [-.13, .05, 0]); add(d, box(.12, .24, .13), c, [.09, .37, 0], [0, 0, -.25]);
      const h = G(d, [.13, .48, 0]); h.rotation.z = .85; add(h, box(.17, .14, .14), c, [.03, .02, 0]); add(h, box(.15, .05, .08), c, [.16, .04, 0]); add(h, box(.12, .025, .07), '#c0808f', [.145, -.03, 0], [0, 0, -.35]); add(h, box(.02, .03, .05), '#2b2f38', [.24, .05, 0]); for (const z of [-.05, .05]) add(h, cone(.035, .11, 4), '#b5ae9f', [-.06, .1, z], [0, 0, .7]);
      add(d, box(.05, .24, .05), c, [-.26, .07, 0], [0, 0, 1.1]); ticks.push(t => h.rotation.z = .85 + Math.sin(t * 1.1) * .07);
      for (const [x, z, k] of [[-1.05, -.3, 1.15], [-.9, -.45, 1.35], [-1.1, .2, .85], [-.74, -.5, 1], [1.02, .15, 1], [1.12, -.25, 1.25], [.92, -.5, .9]]) { for (let i = 0; i < 5; i++) add(g, cyl(.026, .03, k / 5 - .012, 7), i % 2 ? '#7fa37b' : '#6a9170', [x + i * .006, k * (i + .5) / 5, z]); for (let i = 0; i < 4; i++) add(g, cone(.025, .2, 3), '#8db385', [x + (i % 2 ? .09 : -.08), k * (.6 + i * .12), z], [0, 0, i % 2 ? -1.9 : 1.9]); }
    },
    451(g) {
      const cs = ['#8c3b4a', '#3e5f73', '#a87a48', '#5b6a52', '#6e4a6a', '#b0584a']; [[-.1, 0, .1, .2], [.28, 0, .14, -.4], [-.42, 0, .02, .7], [-.05, .1, .08, -.3], [.2, .1, .1, .5], [-.25, .1, .05, 1.1], [.05, .2, .07, .1], [0, .3, .06, .8]].forEach((q, i) => bookProp(g, q.slice(0, 3), cs[i % 6], q[3], .95));
      bookProp(g, [.78, 0, .3], cs[1], -.5, .8); bookProp(g, [-.88, 0, .34], cs[4], .3, .8);
      const fl = (c, e) => new T.MeshBasicMaterial({ color: c, transparent: true, opacity: e, depthWrite: false }), F = [];
      for (let i = 0; i < 11; i++) { const k = 1 - Math.abs(i - 5) / 7, a = i * 2.3; for (const [c, s, o] of [['#e2563c', 1, .85], ['#f7a63f', .66, .9], ['#fff0b0', .34, .95]]) { const m = add(g, cone(.15 * s, .95 * k * s, 6), fl(c, o), [Math.cos(a) * .22, .34 + .47 * k * s, .04 + Math.sin(a) * .14]); m.castShadow = false; m.renderOrder = s === 1 ? 1 : s > .5 ? 2 : 3; m.userData = { y: .34, h: .47 * k * s, p: i }; F.push(m); } }
      const L = new T.PointLight('#ff9a4a', 3, 3, 1.6); L.position.set(0, .8, .3); g.add(L);
      const ash = []; for (let i = 0; i < 9; i++) { const m = add(g, new T.PlaneGeometry(.09, .12), new T.MeshBasicMaterial({ color: i % 3 ? '#f3d9a8' : '#4a3a40', side: T.DoubleSide })); m.castShadow = false; ash.push(m); }
      ticks.push(t => { F.forEach(m => { const s = .88 + .2 * Math.sin(t * 6 + m.userData.p * 1.9); m.scale.y = s; m.position.y = m.userData.y + m.userData.h * s; }); L.intensity = 3 + Math.sin(t * 9) * .4; ash.forEach((m, i) => { const q = (t * .16 + i / 9) % 1; m.position.set(Math.sin(i * 2 + q * 3) * (.2 + q * .5), .5 + q * 1.1, Math.cos(i * 3) * .25); m.rotation.set(t * 1.3 + i, t + i, 0); m.scale.setScalar(1.1 - q); }); });
    },
    matasaburo(g) {
      add(g, ball(.7, 14), '#5f8a55', [-.2, -.2, .05], [0, 0, 0], [1.3, .62, .8]); add(g, ball(.5, 12), '#6d9a5f', [.7, -.2, -.1], [0, 0, 0], [1.1, .7, .9]);
      const b = G(g, [-.22, .24, .1]); for (const x of [-.045, .045]) { add(b, box(.055, .2, .06), '#3b4a5a', [x, .1, 0]); add(b, box(.07, .04, .1), '#c0535c', [x, .015, .015]); } add(b, box(.2, .24, .13), '#6a7f8f', [0, .31, 0]); add(b, ball(.105, 12), M('#f0d4bd', { smooth: 1 }), [0, .54, 0]); add(b, ball(.115, 12), '#a8433f', [0, .57, -.02], [-.2, 0, 0], [1.03, .85, 1]);
      add(b, box(.05, .2, .06), '#6a7f8f', [.15, .37, 0], [0, 0, 2.1]); add(b, box(.05, .2, .06), '#6a7f8f', [-.13, .32, 0], [0, 0, -.45]);
      const cg = new T.PlaneGeometry(.62, .5, 10, 6); cg.translate(-.31, 0, 0); const cape = add(b, cg, new T.MeshStandardMaterial({ color: '#cfe9ee', transparent: true, opacity: .62, side: T.DoubleSide, roughness: .15 }), [-.02, .32, -.085]); const cp = cg.attributes.position, c0 = cp.array.slice();
      const rib = []; for (const [y, r, h] of [[.45, .72, 0], [.75, .55, 1.6], [1.02, .38, 3]]) { const pts = []; for (let i = 0; i <= 24; i++) { const a = h + i / 24 * 4.6; pts.push(V(Math.cos(a) * r, y + i * .009, Math.sin(a) * r * .62)); } const m = add(g, new T.TubeGeometry(new T.CatmullRomCurve3(pts), 50, .012, 5), new T.MeshBasicMaterial({ color: '#e4f3ee', transparent: true, opacity: .8 }), [-.1, 0, 0]); m.castShadow = false; rib.push(m); }
      add(g, box(.42, .22, .26), '#c9b594', [.76, .22, -.3]); add(g, new T.CylinderGeometry(.01, .34, .2, 4), '#6f5a52', [.76, .43, -.3], [0, Math.PI / 4, 0], [1, 1, .7]); for (const x of [.64, .76, .88]) add(g, box(.06, .08, .02), M('#ffd783', { emissive: '#ffb94d', emissiveIntensity: .7 }), [x, .23, -.165]);
      const bl = new T.ConeGeometry(.016, .32, 3); for (let i = 0; i < 46; i++) { const x = rnd() * 2.2 - 1.1, z = rnd() * .95 - .5; add(g, bl, i % 3 ? '#86b36c' : '#c5cf83', [x, .15 + (Math.abs(x + .2) < .7 ? .12 : 0), z], [0, 0, -.45 - rnd() * .3]).castShadow = false; }
      const lf = []; for (let i = 0; i < 8; i++) { const m = add(g, new T.PlaneGeometry(.07, .05), M(i % 2 ? '#d99a4c' : '#a9c274', { side: T.DoubleSide })); m.castShadow = false; lf.push(m); }
      ticks.push(t => { for (let i = 0; i < cp.count; i++) { const x = c0[i * 3], u = -x / .62; cp.setY(i, c0[i * 3 + 1] * (.45 + u * .75) + u * .1 + Math.sin(t * 5 - u * 5) * u * .06); cp.setZ(i, Math.sin(t * 6 - u * 6 + c0[i * 3 + 1] * 3) * u * .08); } cp.needsUpdate = true; rib.forEach((m, i) => m.rotation.y = t * (.5 + i * .2)); lf.forEach((m, i) => { const a = t * 1.1 + i * .8; m.position.set(-.1 + Math.cos(a) * (.5 + i * .04), .4 + i * .1, Math.sin(a) * .4); m.rotation.set(a * 2, a, 0); }); });
    },
    'old-man-and-the-sea'(g) {
      const wave = (z, h, c, amp, ph) => { const s = new T.Shape(); s.moveTo(-1.17, 0); for (let i = 0; i <= 40; i++) { const x = -1.17 + i / 40 * 2.34; s.lineTo(x, h + Math.sin(x * 5 + ph) * amp + Math.sin(x * 11 + ph * 2) * amp * .3); } s.lineTo(1.17, 0); return add(g, new T.ExtrudeGeometry(s, { depth: .05, bevelEnabled: false }), c, [0, 0, z]); };
      const w = [wave(-.6, .36, '#2a5d78', .06, 0), wave(-.36, .3, '#36728c', .06, 1.4), wave(-.1, .24, '#4588a0', .055, 2.9), wave(.24, .14, '#64a7b8', .04, 4.2), wave(.4, .07, '#9ccbd0', .025, 5.6)];
      const b = G(g, [-.42, .2, .14]); const hull = new T.CylinderGeometry(.17, .1, .8, 4, 1); hull.rotateY(Math.PI / 4); hull.rotateZ(Math.PI / 2);
      add(b, new T.SphereGeometry(.42, 14, 8, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), M('#8a5a42', { side: T.DoubleSide }), [0, .16, 0], [0, 0, 0], [1.05, .45, .4]); add(b, box(.6, .02, .1), '#b98b62', [0, .12, 0]);
      add(b, cyl(.013, .016, .85, 6), '#c9b18a', [-.1, .52, 0]); const sail = new T.Shape(); sail.moveTo(0, 0); sail.quadraticCurveTo(.3, .15, 0, .68); add(b, new T.ShapeGeometry(sail), M('#efe8d4', { side: T.DoubleSide }), [-.1, .24, 0], [0, Math.PI, 0]);
      add(b, box(.12, .2, .1), '#dcd6c4', [.14, .24, 0], [0, 0, -.15]); add(b, ball(.062, 10), '#d3a07c', [.17, .4, 0]); add(b, cyl(.05, .1, .02, 12), '#e3cf94', [.17, .445, 0]); add(b, cyl(.04, .05, .05, 10), '#e3cf94', [.17, .47, 0]); add(b, box(.18, .035, .035), '#dcd6c4', [.24, .3, 0], [0, 0, .15]);
      const f = G(g, [.52, .62, -.02]); f.rotation.z = .75; const bl = M('#2d5f91', { smooth: 1, roughness: .35 }), sv = M('#dfe8ea', { smooth: 1, roughness: .35 });
      add(f, ball(.16, 18), bl, [0, 0, 0], [0, 0, 0], [2.4, .82, .62]); add(f, ball(.15, 18), sv, [.02, -.035, 0], [0, 0, 0], [2.2, .7, .6]); add(f, cone(.028, .42, 8), bl, [.52, .015, 0], [0, 0, -Math.PI / 2]);
      const fin = (pts, p) => { const s = new T.Shape(); pts.forEach((q, i) => i ? s.lineTo(...q) : s.moveTo(...q)); add(f, new T.ShapeGeometry(s), M('#24507f', { side: T.DoubleSide }), p); }; fin([[0, 0], [.42, 0], [.36, .17], [.16, .07]], [-.16, .1, 0]); fin([[0, 0], [-.2, .24], [-.1, 0], [-.2, -.24]], [-.34, 0, 0]); fin([[0, 0], [.12, 0], [-.04, -.16]], [.1, -.1, .06]); add(f, ball(.018, 8), '#14202b', [.29, .03, .085]);
      const line = new T.BufferGeometry(); scene.updateMatrixWorld(); line.setFromPoints([V(-.1, .5, .14), V(.3, .75, .1), V(.72, .98, 0)]); g.add(new T.Line(line, new T.LineBasicMaterial({ color: '#f4f0df' })));
      for (let i = 0; i < 10; i++) add(g, ball(.02 + rnd() * .025, 6), '#e6f2f0', [.3 + rnd() * .35, .3 + rnd() * .22, .05 + rnd() * .15]);
      ticks.push(t => { b.rotation.z = Math.sin(t * 1.1) * .05; b.position.y = .2 + Math.sin(t * 1.4) * .015; w.forEach((m, i) => m.position.x = Math.sin(t * .8 + i * 1.3) * .02); f.rotation.z = .75 + Math.sin(t * 1.6) * .05; });
    },
    'left-right-confusion'(g) {
      const st = '#d5d3c9', gold = M('#e2b84f', { metalness: .45, roughness: .32, emissive: '#5b3d06', emissiveIntensity: .5 });
      add(g, box(.46, .08, .46), st, [0, .04, 0]); add(g, box(.36, .06, .36), st, [0, .11, 0]); add(g, cyl(.1, .13, .52, 14), st, [0, .39, 0]); add(g, box(.32, .06, .32), st, [0, .67, 0]);
      const p = G(g, [0, .7, 0]); for (const x of [-.045, .045]) add(p, box(.055, .22, .065), gold, [x, .11, 0]); add(p, cone(.15, .27, 10), gold, [0, .29, 0]); add(p, box(.17, .17, .11), gold, [0, .35, 0]); add(p, ball(.085, 14), gold, [0, .52, 0]);
      for (let i = 0; i < 5; i++) add(p, cone(.016, .06, 4), gold, [Math.cos(i * 1.257) * .05, .615, Math.sin(i * 1.257) * .05]); add(p, box(.045, .2, .05), gold, [-.12, .32, .02], [0, 0, -.35]); add(p, box(.045, .2, .05), gold, [.12, .32, .03], [0, 0, .3]);
      add(p, box(.018, .42, .018), M('#e8edf0', { metalness: .5, roughness: .3 }), [.17, .16, .06]); add(p, box(.09, .02, .025), gold, [.17, .34, .06]); add(p, ball(.024), M('#d02f55', { emissive: '#8c1030', emissiveIntensity: .8 }), [.17, .39, .06]); for (const x of [-.03, .03]) add(p, ball(.013, 6), M('#3f8fe0', { emissive: '#1b5fb0', emissiveIntensity: .8 }), [x, .53, .08]);
      add(p, box(.24, .34, .02), M('#c99a35', { metalness: .4, roughness: .4 }), [0, .23, -.09], [.14, 0, 0]);
      const hs = ['#4f5372', '#5f6484', '#454963', '#6f7494']; [[-1.0, -.4, .5], [-.74, -.5, .7], [-.48, -.55, .45], [.5, -.55, .55], [.75, -.45, .75], [1.02, -.38, .48], [-.95, .1, .32], [.98, .12, .34]].forEach(([x, z, h], i) => { add(g, box(.23, h, .22), hs[i % 4], [x, h / 2, z]); add(g, new T.CylinderGeometry(.005, .18, .17, 4), '#3a3d57', [x, h + .08, z], [0, Math.PI / 4, 0]); if (i % 3 !== 1) add(g, box(.05, .07, .01), M('#ffd783', { emissive: '#ffb94d', emissiveIntensity: .9 }), [x - .03, h * .62, z + .112]); });
      const s = G(g), dk = M('#26304a', { side: T.DoubleSide }); add(s, ball(.05, 10), dk, [0, 0, 0], [0, 0, 0], [1.7, .85, .85]); add(s, ball(.036, 8), '#f1ede2', [.015, -.018, 0], [0, 0, 0], [1.6, .7, .8]); add(s, cone(.012, .05, 5), '#d9a24d', [.1, 0, 0], [0, 0, -1.57]);
      const wg = new T.BufferGeometry(); wg.setAttribute('position', new T.Float32BufferAttribute([.05, 0, 0, -.05, 0, 0, -.12, 0, .26], 3)); wg.computeVertexNormals(); const A = add(s, wg, dk), B = add(s, wg, dk, [0, 0, 0], [0, 0, 0], [1, 1, -1]); for (const z of [-.025, .025]) add(s, box(.15, .006, .014), dk, [-.13, 0, z], [0, z * 6, 0]);
      add(s, box(.045, .003, .035), gold, [.13, -.015, 0]); s.scale.setScalar(1.35);
      ticks.push(t => { const a = t * .7; s.position.set(Math.cos(a) * .52, 1.05 + Math.sin(a * 2) * .1, Math.sin(a) * .4); s.rotation.y = -a - Math.PI / 2; const k = Math.sin(t * 9) * .6; A.rotation.x = -k; B.rotation.x = k; });
    },
    algernon(g) {
      const w = '#dcd9e2'; [[0, -.55, 2, 0], [0, .55, 1.5, 0], [-1, 0, 1.1, 1], [1, 0, 1.1, 1], [-.6, -.2, .72, 1], [-.38, .16, .44, 0], [-.18, -.12, .56, 1], [.2, -.24, .4, 0], [.36, .12, .7, 1], [.68, -.2, .5, 1], [.1, .3, .34, 0]].forEach(([x, z, l, v]) => add(g, box(v ? .045 : l, .24, v ? l : .045), w, [x, .12, z]));
      const c = M('#f6f3ee', { smooth: 1 }), pk = M('#e2a0b0', { smooth: 1 }), m = G(g); m.scale.setScalar(1.15); add(m, ball(.1, 16), c, [-.03, .085, 0], [0, 0, 0], [1.4, .9, .9]); add(m, ball(.065, 14), c, [.12, .11, 0], [0, 0, 0], [1.25, .95, .95]); add(m, ball(.013, 6), pk, [.2, .105, 0]);
      for (const z of [-.05, .05]) { add(m, ball(.042, 12), pk, [.09, .175, z], [0, 0, 0], [.35, 1, 1]); add(m, ball(.01, 6), '#23262e', [.165, .13, z * .75]); add(m, ball(.022, 6), pk, [.05, .015, z * 1.2]); add(m, ball(.022, 6), pk, [-.1, .015, z * 1.2]); } tube([[-.15, .06, 0], [-.27, .05, .05], [-.36, .1, -.02], [-.45, .07, .03]], .009, pk, m);
      const pg = petal(.17, .06, { curl: .15, cup: .02, a: '#f8edf5', b: '#c98bd0' }), py = petal(.15, .06, { curl: .1, cup: .02, a: '#e7b64a', b: '#fff2c4' });
      [[-.92, .46, .85, 0], [-.42, -.38, 1.1, 1], [.05, .02, .75, 0], [.52, -.38, 1.2, 0], [.84, .3, .8, 1], [-.02, -.4, .62, 1], [.55, .36, .6, 0], [-.92, -.46, .7, 0]].forEach(([x, z, h, k]) => { tube([[x, 0, z], [x + .04, h * .5, z], [x, h, z + .03]], .012, '#6a9a66', g, 10); const f = G(g, [x, h, z + .04]); f.rotation.x = -.35; f.scale.setScalar(1.15); for (let i = 0; i < 7; i++) add(f, k ? py : pg, petalMat, [0, 0, 0], [0, 0, i * .8976]); add(f, ball(.034, 8), k ? '#b5703b' : '#f0cf66', [0, 0, .015]); add(g, ball(.06, 6), '#6a9a66', [x + .06, h * .4, z], [0, 0, .6], [1.4, .3, .6]); });
      const path = new T.CatmullRomCurve3([[-.78, 0, -.38], [-.8, 0, 0], [-.74, 0, .3], [-.5, 0, .37], [-.22, 0, .37]].map(q => V(...q)));
      ticks.push(t => { const u = .5 - .5 * Math.cos(t * .45), p = path.getPointAt(u), d = path.getTangentAt(u).multiplyScalar(Math.sin(t * .45) < 0 ? -1 : 1); m.position.copy(p); m.position.y = .005 + Math.abs(Math.sin(t * 8)) * .008; m.rotation.y = Math.atan2(-d.z, d.x); });
    }
  };

  /* ---------- the sky: one star for every song ----------
     The chart stands high above the sea. Its layout is worked out again for every screen shape. */
  const CH = { c: V(0, 118, -150), D: 178, at: {}, cell: 1, half: [80, 50], pan: 0, step: 1 };
  function chart() {
    const g = CH.g = G(scene), n = V(0, 4, 8).sub(CH.c).normalize(); CH.n = n; g.position.copy(CH.c); g.lookAt(CH.c.clone().add(n)); g.visible = false; CH.in = G(g);
    const dot = paint(64, 64, (c, w) => { const q = c.createRadialGradient(32, 32, 0, 32, 32, 32); q.addColorStop(0, '#fff'); q.addColorStop(.16, 'rgba(255,255,255,.95)'); q.addColorStop(.3, 'rgba(255,255,255,.28)'); q.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = q; c.fillRect(0, 0, w, w); });
    for (const rel of S.sky.releases) {
      const k = G(CH.in), [P, L, X = []] = S.sky.shapes[rel.id]; const lg = new T.BufferGeometry(); lg.setAttribute('position', new T.Float32BufferAttribute([...L.map(([a, b]) => [P[a], P[b]]), ...X.flatMap(q => q.slice(1).map((e, i) => [q[i], e]))].flatMap(([a, b]) => [...a, 0, ...b, 0]), 3));
      const line = new T.LineSegments(lg, new T.LineBasicMaterial({ color: '#a9cdd8', transparent: true, opacity: .4, fog: false, depthWrite: false })); k.add(line);
      const stars = P.map(([x, y], i) => { const m = new T.Sprite(new T.SpriteMaterial({ map: dot, color: '#b9a5c4', transparent: true, fog: false, depthWrite: false })); m.position.set(x, y, .01); m.userData = { b: .23, p: i * 1.7 + x * 3 }; k.add(m); return m; });
      CH.at[rel.id] = { k, stars, line, P };
    }
    const rg = new T.BufferGeometry(); rg.setAttribute('position', new T.Float32BufferAttribute(new Float32Array(126 * 3), 3)); CH.road = new T.Points(rg, new T.PointsMaterial({ color: '#a9cdd8', size: 2, sizeAttenuation: false, transparent: true, opacity: .4, fog: false, depthWrite: false })); CH.road.frustumCulled = false; CH.in.add(CH.road);
    ticks.push(t => { if (!g.visible) return; CH.road.material.opacity = CH.id ? .12 : .4; for (const id in CH.at) { const o = CH.at[id], me = CH.id === id, away = CH.id && !me; o.line.material.opacity = away ? .1 : me ? .55 : .38; o.stars.forEach((m, i) => { const on = me && CH.star === i; m.scale.setScalar(m.userData.b * (on ? 1.9 : 1) * (1 + .13 * Math.sin(t * 1.6 + m.userData.p))); m.material.opacity = away ? .25 : 1; }); } });
  }
  const ORDER = ['summer-grass', 'loser-dog', 'letter-box', 'elma-diary', 'cassette', 'cherry-branch', 'magic-lantern', 'second-person', 'singles', 'radio'];
  /* The sky is wider than the screen: the constellations follow each other in order of release, high and low by turns.
     On a wide screen it runs left to right, on a tall one from top to bottom. pan says which one is in the middle. */
  function layChart() {
    const wide = CH.wide = W > H * .9, th = Math.tan(cam.fov * Math.PI / 360), hy = CH.D * th, hx = hy * W / H; CH.half = [hx, hy];
    const s = CH.cell = wide ? Math.min(hy * .36, hx * .23) : Math.min(hx * .46, hy * .235); CH.step = wide ? s * 2.75 : s * 2.62;
    ORDER.forEach((id, i) => { const u = i % 2 ? 1 : -1, w = [.9, 1.1, .8, 1][i % 4]; CH.at[id].k.position.set(wide ? i * CH.step : u * hx * .27 * w, wide ? hy * .09 - u * hy * .3 * w : -i * CH.step, 0); CH.at[id].k.scale.setScalar(s); });
    const q = ORDER.map(id => CH.at[id].k.position), road = CH.road.geometry.attributes.position; let n = 0;
    for (let i = 0; i < 9; i++) for (let m = 0; m < 14; m++) { const k = (m + .5) / 14, e = k * k * (3 - 2 * k), a = q[i], b = q[i + 1], z = Math.sin(m * 5.1 + i * 3) * s * .05; road.setXYZ(n++, a.x + (b.x - a.x) * (wide ? k : e) + (wide ? 0 : z), a.y + (b.y - a.y) * (wide ? e : k) + (wide ? z : 0), -.5); }
    road.needsUpdate = true; setPan(CH.pan);
  }
  const clampPan = v => Math.max(CH.wide ? .55 : .8, Math.min(9 - (CH.wide ? .55 : .8 - inset.bottom * 2 * CH.half[1] / H / CH.step), v)), panTo = v => (v = clampPan(v), V(CH.wide ? -v * CH.step : 0, CH.wide ? 0 : v * CH.step, 0));
  function setPan(v) { CH.pan = clampPan(v); CH.in.position.copy(panTo(v)); CH.g.updateMatrixWorld(true); }
  function pan(v, ms = 700) { if (CH.fly) CH.fly.dead = true; const a = CH.pan; if (!ms || still) { CH.fly = null; return setPan(v); } CH.fly = anim(ms, t => setPan(a + (v - a) * ease(t))); }
  const starAt = (id, i) => { const o = CH.at[id], p = i < 0 ? V(0, -1.3, 0) : V(o.P[i][0], o.P[i][1], 0); return o.k.localToWorld(p); };

  /* ---------- worlds ---------- */
  let realm = null, wv = 0, stop = 0; const made = {};
  const enter = id => made[id] ??= WORLDS[id]({ T, V, M, add, G, box, cyl, ball, cone, tube, paint, petal, petalMat, rnd, mincho, still, cattleya });

  /* ---------- camera ---------- */
  function target() {
    let t, d, hx, hy;
    if (view === 'world') { const w = made[realm], v = w.view[stop]; t = w.at(stop).add(V(...v.look)); d = V(...v.dir); hx = v.hx; hy = v.hy; }
    else if (view === 'sky') { if (CH.id) { t = CH.g.localToWorld(CH.at[CH.id].k.position.clone().add(panTo(ORDER.indexOf(CH.id)))); hx = hy = CH.cell * 1.32; hx *= W > 760 ? 1.3 : 1.05; } else { t = CH.c.clone(); [hx, hy] = CH.half; } d = CH.n.clone(); }
    else if (view === 'home') { t = V(0, 1.75, 0); d = V(0, .14, 1); hx = W > H ? 4.75 : 4.3; hy = 2.75; }
    else if (view === 'book') { t = V(.32, .62, .6); d = V(0, .62, 1); hx = 1.42; hy = 1.12; }
else if (view === 'box') { if (letter < 0) { t = V(-2.03, .1, .5); d = V(0, 1.15, 1); hx = 1.24; hy = 1.34; } else { t = V(-2.03, 1.05, .6); d = V(0, .42, 1); hx = .93; hy = 1.1; } }
    else { const p = spots[view], h = heights[view]; t = V(p[0], h * .5, p[2]); d = V(p[0] > 2 ? -.25 : .15, .42, 1); hx = Math.max(.75, h * .55); hy = Math.max(.62, h * .66); if (view === 'magic-lantern') { t.y = .84; d = V(-.32, .27, 1); hx = .7; hy = 1; } }
    const th = Math.tan(cam.fov * Math.PI / 360), low = view === 'sky' && !CH.id ? 0 : inset.bottom, D = Math.max(hx / (th * (W - inset.right) / H), hy / (th * (H - low) / H)); // the whole sky fills the screen, and the player lies over its lower edge
    return { look: t, pos: t.clone().addScaledVector(view === 'home' ? d : d.normalize(), D), sx: inset.right / 2, sy: low / 2 };
  }
  let fly = null;
  function move(ms = 1500) {
    if (!ready) return; const a = { pos: cur.pos.clone(), look: cur.look.clone(), sx: cur.sx, sy: cur.sy }, b = target(), f0 = wv, f1 = stop, w = realm, sky = view === 'sky', lift = w && f0 !== f1 ? made[w].lift ?? 1.4 : .25; if (fly) fly.dead = true;
    fly = anim(ms, t => { const k = ease(t); cur.pos.lerpVectors(a.pos, b.pos, k); cur.pos.y += Math.sin(k * Math.PI) * lift; if (w) { wv = f0 + (f1 - f0) * k; made[w].set(wv); } cur.look.lerpVectors(a.look, b.look, k); cur.sx = a.sx + (b.sx - a.sx) * k; cur.sy = a.sy + (b.sy - a.sy) * k; }, () => { if (CH.g && !sky && view !== 'sky') CH.g.visible = false; });
  }
  function go(v, o = {}) {
    if (!ready) return; const was = view, l0 = letter, s0 = stop, w0 = realm, id0 = CH.id; if (o.inset) inset = o.inset; letter = o.letter ?? -1;
    const next = v === 'world' ? o.world : null, far = next !== w0 || (next && Math.abs((o.stop || 0) - s0) > 2);
    const set = () => { view = v; stop = o.stop || 0; CH.id = v === 'sky' ? o.sky || '' : ''; CH.star = o.star ?? -1; if (v === 'sky') { CH.g.visible = true; if (CH.id) pan(ORDER.indexOf(CH.id), far ? 0 : 2000); } realm = next; if (next) enter(next); };
    clearTimeout(go.w);
    if (far) { // a different scene, or a long way off: go dark, move, and come back
      const jump = () => { set(); if (fly) fly.dead = true; const b = target(); Object.assign(cur, { sx: b.sx, sy: b.sy }); cur.pos.copy(b.pos).addScaledVector(b.pos.clone().sub(b.look), .16); cur.look.copy(b.look); if (next) { wv = stop; made[next].set(wv); } need = true; ren.domElement.style.opacity = 1; move(1900); };
      if (still || !go.once) { jump(); } else { ren.domElement.style.opacity = 0; go.w = setTimeout(jump, 480); } go.once = true; return;
    }
    go.once = true; ren.domElement.style.opacity = 1; set();
    move(next ? (s0 === stop ? 600 : 2600) : was === v && l0 === letter && id0 === CH.id ? 600 : v === 'sky' || was === 'sky' ? 2300 : was === v ? 1300 : 1800);
  }
  function size() {
    if (!ren) return; W = innerWidth; H = innerHeight; ren.setPixelRatio(Math.min(devicePixelRatio || 1, 1.75)); ren.setSize(W, H, false); cam.aspect = W / H;
    moon.position.set(W > H ? 32 : 12, W > H ? 21 : 9, -186); moon.scale.setScalar(W > H ? 2.05 : 1.5); world.glint.position.x = W > H ? 12 : 4; layChart(); if (ready) { const b = target(); if (fly) fly.dead = true; if (realm) { wv = stop; made[realm].set(wv); } Object.assign(cur, { sx: b.sx, sy: b.sy }); cur.pos.copy(b.pos); cur.look.copy(b.look); }
  }
  const ray = () => new T.Raycaster();
  function hit(x, y) {
    if (!ready || realm || view === 'sky') return null; const r = ray(); r.setFromCamera(new T.Vector2(x / W * 2 - 1, 1 - y / H * 2), cam);
    for (const h of r.intersectObjects(Object.values(pick), true)) { let o = h.object, L; if (!o.visible) continue; let vis = true; for (let q = o; q; q = q.parent) if (!q.visible) vis = false; if (!vis) continue; while (o && !o.userData.id) { if (o.userData.letter !== undefined) L = o.userData.letter; o = o.parent; } if (o) return { id: o.userData.id, letter: L }; }
    return null;
  }
  function anchor(id) { if (id === 'sky') { const v = moon.position.clone().add(V(0, -12 * moon.scale.x, 0)).project(cam); return { x: (v.x + 1) / 2 * W, y: (1 - v.y) / 2 * H }; } const p = id === 'book' ? [.32, 0, .62] : spots[id], h = id === 'book' ? 1.55 : heights[id], v = V(p[0], h + .12, p[2]).project(cam); return { x: (v.x + 1) / 2 * W, y: (1 - v.y) / 2 * H }; }

  let onFrame = () => { };
  function frame(now) {
    requestAnimationFrame(frame); if (document.hidden) return; draw(now);
  }
  function draw(now) {
    const t = still ? 2 : now / 1000; uT.value = t;
    for (const a of anims) if (!a.dead) { const k = a.ms ? Math.min(1, (performance.now() - a.t0) / a.ms) : 1; if (k >= 1) finish(a); else a.fn(k); need = true; }
    anims = anims.filter(a => !a.dead); if (!realm) ticks.forEach(f => f(t));
    m2.x += (mouse.x - m2.x) * .05; m2.y += (mouse.y - m2.y) * .05; const k = still ? 0 : view === 'home' ? .55 : view === 'sky' ? 1.6 : .22;
    cam.position.set(cur.pos.x + m2.x * k, cur.pos.y - m2.y * k * .5, cur.pos.z); cam.lookAt(cur.look); cam.setViewOffset(W, H, cur.sx, cur.sy, W, H);
    if (realm) made[realm].tick(t, cam);
    ren.shadowMap.needsUpdate = need; need = false; ren.render(realm ? made[realm].scene : scene, cam); onFrame();
  }
  function init(canvas, frameCb) {
    if (!T) return false;
    try { ren = new T.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' }); } catch (e) { return false; }
    onFrame = frameCb; ren.shadowMap.enabled = true; ren.shadowMap.type = T.PCFSoftShadowMap; ren.shadowMap.autoUpdate = false;
    scene = new T.Scene(); cam = new T.PerspectiveCamera(36, 1, .1, 400);
    world(); desk(); objects(); letterbox(); bookObj(); chart(); size(); ready = true; size(); addEventListener('resize', size);
    addEventListener('pointermove', e => { if (e.pointerType === 'mouse') { mouse.x = e.clientX / W * 2 - 1; mouse.y = e.clientY / H * 2 - 1; } });
    requestAnimationFrame(frame); return true;
  }
  // Where a star (or the foot of a constellation, for i < 0) is on the screen. off: it is outside the picture or behind the panel.
  function star(id, i) { const v = starAt(id, i).project(cam), x = (v.x + 1) / 2 * W, y = (1 - v.y) / 2 * H; return { x, y, off: v.z > 1 || x < 4 || y < 4 || x > W - inset.right - 4 || y > H - inset.bottom - 4 }; }
  // Dragging or scrolling the sky. d is in screen pixels along the way the sky runs.
  const slide = { by(d) { if (CH.fly) CH.fly.dead = true; setPan(CH.pan - d * 2 * CH.half[1] / H / CH.step); }, to: v => pan(v), next(n) { pan(Math.round(CH.pan + n * .51 + n * .01)); }, get at() { return CH.pan; }, get wide() { return CH.wide; }, get rest() { return !CH.fly || CH.fly.dead; } };
  return { star, slide, pickStar(i) { CH.star = i ?? -1; }, seen(id, i) { const m = CH.at[id]?.stars[i]; if (m) { m.userData.b = .36; m.material.color.set('#ffe3f4'); } }, ink, hover(i) { if (lbox) lbox.over = i ?? -1; }, init, go, setSpread, hit, anchor, setInset(i) { inset = i; size(); }, frame(i) { inset = i; move(500); }, get ok() { return ready; } };
})();
