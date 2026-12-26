/* Fire-Work Safety Kft. — a telephely makettje (three.js)
   Everything is an unpainted white model; only the parts that belong to a service are painted.
   window.createStage(canvas, opts) -> Promise<{ setProgress(p), resize(), destroy() }>
   Progress: 0 = whole site, 1..9 = the nine services in menu order. */
(() => {
  const THREE_URL = 'https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.min.js';

  const PAINT = 0xf2500f, LEAF = 0x5f9a6b, PLAIN = 0xe9ecec;
  const FOG = 0xd9dfe2, STORM = 0x1b2935, MOON = 0x9fc0dd;

  // target x,y,z · azimuth (0 = front, + = from the right) · elevation · distance
  const VIEWS = [
    [1.6, 2.5, 0, 33, 23, 62],
    [7.9, 1.25, 2.5, 38, 17, 15],
    [3.7, 0.95, 3.1, 14, 13, 10.5],
    [13.5, 1.5, 0.6, 30, 15, 17],
    [-0.5, 1.45, 2.5, 62, 13, 11],
    [5.6, 7.2, -3, 24, 9, 27],
    [1.0, 4.75, -2, 16, 15, 12.5],
    [5.0, 4.75, -2, 12, 17, 13],
    [-5.4, 2.1, 0, 20, 15, 21],
    [9.0, 4.75, -2, 26, 15, 12.5]
  ];

  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const smooth = (a, b, v) => { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
  const lerp = (a, b, t) => a + (b - a) * t;
  const outExpo = t => (t >= 1 ? 1 : 1 - Math.pow(2, -10 * t));

  window.createStage = async (canvas, { reduced = false, start = 0, assemble = true } = {}) => {
    const T = await import(THREE_URL);
    const small = Math.min(innerWidth, screen.width) < 760;

    const renderer = new T.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
    renderer.setPixelRatio(Math.min(devicePixelRatio || 1, small ? 1.5 : 1.75));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = T.PCFSoftShadowMap;

    const scene = new T.Scene();
    const bg = new T.Color(FOG), cFog = new T.Color(FOG), cStorm = new T.Color(STORM);
    scene.background = bg;
    const cSun = new T.Color(0xfff6ea), cMoon = new T.Color(MOON), cDay = new T.Color(0xffffff);
    const camera = new T.PerspectiveCamera(28, 1, 1, 200);

    const hemi = new T.HemisphereLight(0xffffff, 0xc6d0d6, 2.3);
    const sun = new T.DirectionalLight(0xfff6ea, 1.7);
    sun.position.set(-9, 24, 17);
    sun.castShadow = true;
    sun.shadow.mapSize.setScalar(small ? 1024 : 2048);
    Object.assign(sun.shadow.camera, { left: -21, right: 21, top: 19, bottom: -19, near: 4, far: 60 });
    sun.shadow.bias = -0.0006; sun.shadow.normalBias = 0.03; sun.shadow.radius = 4;
    const flash = new T.PointLight(0xcfe2ff, 0, 60, 1.2);
    flash.position.set(6, 13, 2);
    const fireLight = new T.PointLight(0xff7a2a, 0, 9, 1.6);
    fireLight.position.set(4.7, 1.7, 3.9);
    scene.add(hemi, sun, flash, fireLight);

    /* ---------- materials ---------- */
    const mat = (c, o) => new T.MeshStandardMaterial({ color: c, roughness: .92, ...o });
    const white = mat(0xeff1f0), shade = mat(PLAIN), mid = mat(0xcbd3d6), dark = mat(0x55636e);
    const paint = VIEWS.map(() => mat(PAINT, { roughness: .6 }));
    const leaf = mat(LEAF, { roughness: .9, flatShading: true });
    const edgeMat = new T.LineBasicMaterial({ color: 0x14202b, transparent: true, opacity: .17 });
    const cPlain = new T.Color(PLAIN), cPaint = new T.Color(PAINT), cLeaf = new T.Color(LEAF), cLeafOff = new T.Color(0xdbe4dc);

    /* ---------- helpers ---------- */
    const unit = new T.BoxGeometry(1, 1, 1), unitEdges = new T.EdgesGeometry(unit);
    const root = new T.Group(); scene.add(root);
    const parts = []; // things that fly in when the model assembles

    const box = (p, m, w, h, d, x, y, z, ry = 0, edges = true) => {
      const b = new T.Mesh(unit, m);
      b.scale.set(w, h, d); b.position.set(x, y + h / 2, z); b.rotation.y = ry;
      b.castShadow = b.receiveShadow = true;
      if (edges && !small) b.add(new T.LineSegments(unitEdges, edgeMat));
      p.add(b); return b;
    };
    const cyl = (p, m, rt, rb, h, x, y, z, seg = 24) => {
      const c = new T.Mesh(new T.CylinderGeometry(rt, rb, h, seg), m);
      c.position.set(x, y + h / 2, z); c.castShadow = c.receiveShadow = true;
      p.add(c); return c;
    };
    const ball = (p, m, r, x, y, z, half = false) => {
      const s = new T.Mesh(new T.SphereGeometry(r, 22, 14, 0, Math.PI * 2, 0, half ? Math.PI / 2 : Math.PI), m);
      s.position.set(x, y, z); s.castShadow = true; p.add(s); return s;
    };
    const rod = (p, m, a, b, r) => {
      const A = new T.Vector3(...a), B = new T.Vector3(...b), d = B.clone().sub(A);
      const c = new T.Mesh(new T.CylinderGeometry(r, r, d.length(), 8), m);
      c.position.copy(A).addScaledVector(d, .5);
      c.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), d.normalize());
      c.castShadow = true; p.add(c); return c;
    };
    const group = (x = 0, y = 0, z = 0, p = root) => { const g = new T.Group(); g.position.set(x, y, z); p.add(g); return g; };
    const fly = (o, delay, from = 7) => { parts.push({ o, delay, from, y: o.position.y }); return o; };
    const person = (p, x, y, z, helmet, sit = false) => {
      const g = group(x, y, z, p), h = sit ? .62 : 1.08;
      cyl(g, white, .15, sit ? .24 : .23, h, 0, 0, 0);
      ball(g, white, .17, 0, h + .2, 0);
      if (helmet) { ball(g, helmet, .205, 0, h + .23, 0, true); cyl(g, helmet, .25, .25, .025, 0, h + .22, .03); }
      return g;
    };

    /* ---------- the building ---------- */
    const ground = new T.Mesh(new T.PlaneGeometry(240, 240), new T.ShadowMaterial({ opacity: .16 }));
    ground.rotation.x = -Math.PI / 2; ground.position.y = -.62; ground.receiveShadow = true; scene.add(ground);

    box(root, white, 29.5, .6, 17, 2.4, -.62, .6);
    fly(box(root, shade, 21.3, .14, 10.3, .5, 0, 0), .05, 2);

    // back + left walls, panel by panel
    for (let i = 0; i < 6; i++) fly(box(root, white, 1.46, 6.8, .22, -9.25 + i * 1.5, .14, -5), .25 + i * .05);
    for (let i = 0; i < 4; i++) fly(box(root, white, .22, 6.8, 2.4, -10, .14, -3.7 + i * 2.45), .2 + i * .05);
    for (let i = 0; i < 8; i++) {
      const x = -.25 + i * 1.5;
      fly(box(root, white, 1.46, 3.3, .22, x, .14, -5), .4 + i * .04);
      const w = group(x, 3.7, -5); // window panel
      if (i % 2) { box(w, white, 1.46, .95, .22, 0, 0, 0); box(w, white, 1.46, .55, .22, 0, 2.65, 0); box(w, shade, .07, 1.7, .1, 0, .95, 0); }
      else box(w, white, 1.46, 3.2, .22, 0, 0, 0);
      fly(w, .9 + i * .04);
    }
    // first-floor slab, columns, partitions
    [-1, 3, 7, 11].forEach((x, i) => fly(box(root, white, .24, 3.3, .24, x, .14, .9), .55 + i * .04));
    fly(box(root, white, 12.3, .26, 6.25, 5, 3.44, -1.98), .75);
    [-1, 3, 7].forEach((x, i) => fly(box(root, white, .14, 3.2, 3.9, x, 3.7, -3), 1.05 + i * .06));
    fly(box(root, white, .14, .9, 5.9, 11, 3.7, -2), 1.2);
    fly(box(root, white, .16, 3.3, 4.2, -1, .14, -2.9), .6);
    // roofs
    fly(box(root, white, 12.6, .2, 2.5, 5, 6.95, -3.95), 1.45);
    [-4.9, -2.4, .1, 2.6].forEach((z, i) => {
      const t = group(-5.5, 6.95, z);
      box(t, white, 9.2, .16, .16, 0, 0, 0); box(t, white, 9.2, .1, .1, 0, -.75, 0);
      for (let k = 0; k < 9; k++) rod(t, white, [-4.5 + k, -.68, 0], [-4 + k, 0, 0], .035);
      fly(t, 1.3 + i * .07);
    });
    [-9, -6.6, -4.2, -1.8].forEach((x, i) => fly(box(root, white, .1, .1, 7.7, x, 7.12, -1.15), 1.6 + i * .04));
    [-10, -1].forEach(x => fly(box(root, white, .26, 6.8, .26, x, .14, 2.6), .7));
    // steps up to the first floor
    const stairs = group(-.05, .14, -4.3);
    for (let i = 0; i < 9; i++) box(stairs, shade, .42, .36 * (i + 1), 1, 3.4 - i * .38, 0, 0);
    fly(stairs, .8);

    /* ---------- 1 · Munkavédelem: press with guard, worker, guard rail ---------- */
    {
      const p = paint[1], g = group(8.2, .14, 2.5);
      box(g, white, 1.7, .85, 1.3, 0, 0, 0); box(g, shade, 1.3, .1, 1, 0, .85, .05);
      box(g, white, 1.1, 2.1, .45, 0, .85, -.45); box(g, white, 1.2, .7, 1.15, 0, 2.3, -.05);
      const ram = group(0, 1.75, .12, g); cyl(ram, dark, .16, .16, .7, 0, -.1, 0); box(ram, mid, .6, .14, .5, 0, -.2, 0);
      g.userData.ram = ram;
      // guard cage around the press
      [[-.75, .6], [.75, .6], [-.75, -.2], [.75, -.2]].forEach(([x, z]) => box(g, p, .06, 1.36, .06, x, .93, z, 0, false));
      [1.5, 2.23].forEach(y => { box(g, p, 1.56, .05, .05, 0, y, .6, 0, false); box(g, p, .05, .05, .82, -.75, y, .2, 0, false); box(g, p, .05, .05, .82, .75, y, .2, 0, false); });
      ball(g, p, .1, .5, 3.1, .3);
      // painted keep-clear line on the floor
      [[0, 1.55, 3.3, .09], [0, -1.05, 3.3, .09]].forEach(([x, z, w, d]) => box(g, p, w, .02, d, x, .005, z, 0, false));
      [-1.65, 1.65].forEach(x => box(g, p, .09, .02, 2.69, x, .005, .25, 0, false));
      person(g, -.45, 0, 1.95, p); person(g, 2.05, 0, 1.2, p);
      root.userData.press = g; fly(g, 1.35);
      const rail = group(5, 3.7, 1.02);
      for (let i = 0; i <= 10; i++) box(rail, p, .05, 1, .05, -5.95 + i * 1.19, 0, 0, 0, false);
      [.5, .97].forEach(y => box(rail, p, 11.95, .05, .05, 0, y, 0, 0, false));
      fly(rail, 1.75);
    }

    /* ---------- 2 · Tűzvédelem: extinguisher and a bin that caught fire ---------- */
    const flames = [];
    {
      const p = paint[2], g = group(3.1, .14, 3.2), e = group(0, .12, 0, g);
      box(g, white, .9, .12, .7, 0, 0, 0);
      cyl(e, p, .3, .3, 1.05, 0, 0, 0, 32); const dome = ball(e, p, .3, 0, 1.05, 0, true); dome.scale.y = .7;
      cyl(e, dark, .09, .11, .2, 0, 1.22, 0); box(e, dark, .5, .06, .1, .14, 1.42, 0, 0, false);
      const lever = box(e, dark, .46, .05, .09, .14, 1.52, 0, 0, false); lever.rotation.z = .22;
      cyl(e, white, .305, .305, .36, 0, .42, 0, 32);
      const curve = new T.CatmullRomCurve3([[-.08, 1.34, 0], [-.42, 1.3, .05], [-.52, .9, .12], [-.42, .42, .16], [-.4, .2, .16]].map(v => new T.Vector3(...v)));
      const hose = new T.Mesh(new T.TubeGeometry(curve, 30, .042, 10), dark); hose.castShadow = true; e.add(hose);
      const noz = cyl(e, dark, .05, .1, .28, -.4, 0, .16);
      noz.castShadow = true;
      fly(g, 1.45);
      const b = group(4.7, .14, 3.3);
      cyl(b, white, .36, .28, .72, 0, 0, 0, 20); cyl(b, shade, .39, .39, .06, 0, .7, 0, 20);
      const fm = [0xff5a14, 0xff8a2b, 0xffc861].map(c => new T.MeshBasicMaterial({ color: c }));
      for (let i = 0; i < 9; i++) {
        const r = .24 - (i % 3) * .06, f = new T.Mesh(new T.ConeGeometry(r, .9 - (i % 3) * .2, 7), fm[i % 3]);
        const a = i * 2.4, q = .16 * (1 - (i % 3) * .3);
        f.userData = { x: Math.cos(a) * q, z: Math.sin(a) * q + (i % 3) * .13, k: i * 1.7, h: .9 - (i % 3) * .2 };
        b.add(f); flames.push(f);
      }
      fly(b, 1.5);
    }

    /* ---------- 3 · Környezetvédelem: trees, pond, drums on a spill tray ---------- */
    const trees = [];
    {
      const p = paint[3], g = group(13.6, -.02, .4);
      const tree = (x, z, s) => {
        const t = group(x, 0, z, g); cyl(t, white, .09 * s, .13 * s, 1.1 * s, 0, 0, 0, 10);
        [[0, 1.9, 0, .85], [.45, 1.5, .2, .55], [-.4, 1.6, -.2, .6]].forEach(([a, b, c, r]) => {
          const f = new T.Mesh(new T.IcosahedronGeometry(r * s, 1), leaf); f.position.set(a * s, b * s, c * s); f.castShadow = f.receiveShadow = true; t.add(f);
        });
        trees.push(t);
      };
      tree(1.6, -3.4, 1.25); tree(-.7, -4.7, 1); tree(2, .1, .95); tree(-.6, -2, .8);
      const pond = cyl(g, mat(0xb9d0da, { roughness: .25 }), 1.5, 1.5, .03, .3, .005, -.2, 40); pond.scale.z = .62;
      box(g, white, 2.3, .22, 1.35, .3, 0, 2.6); box(g, shade, 2.1, .04, 1.15, .3, .22, 2.6);
      [[-.35, 2.4], [.35, 2.75], [.98, 2.4]].forEach(([x, z]) => { cyl(g, p, .29, .29, .84, x, .26, z, 26); [.5, .82].forEach(y => cyl(g, p, .31, .31, .04, x, y, z, 26)); cyl(g, white, .25, .25, .02, x, 1.1, z, 26); });
      fly(g, 1.55);
    }

    /* ---------- 4 · Érintésvédelem: distribution board and tester ---------- */
    {
      const p = paint[4], g = group(-1, .14, 2.5);
      box(g, white, .16, 2.9, 3.4, 0, 0, 0);
      box(g, shade, .34, 1.9, 1.35, .25, .55, 0); box(g, white, .03, 1.7, 1.16, .425, .65, 0);
      for (let r = 0; r < 3; r++) for (let i = 0; i < 7; i++) {
        box(g, r === 1 || i % 3 === 0 ? p : mid, .09, .26, .11, .47, 1.88 - r * .5, -.45 + i * .15, 0, false);
        box(g, dark, .05, .07, .05, .53, 1.98 - r * .5 - (i % 4 === 1 ? .08 : 0), -.45 + i * .15, 0, false);
      }
      const door = group(.42, .55, -.68, g); door.rotation.y = -.35; box(door, shade, 1.3, 1.9, .05, .65, 0, 0);
      [-.3, 0, .3].forEach(z => rod(g, p, [.22, 2.45, z], [.22, 2.9, z], .035));
      person(g, 1.55, 0, 1.15, null);
      box(g, white, .5, .8, .5, 1.2, 0, .3); box(g, p, .42, .26, .3, 1.2, .8, .3); box(g, white, .02, .14, .2, 1.42, .87, .3, 0, false);
      const lead = new T.CatmullRomCurve3([[1.1, 1.06, .3], [.95, 1.45, .25], [.75, 1.2, .1], [.56, 1.45, 0]].map(v => new T.Vector3(...v)));
      g.add(new T.Mesh(new T.TubeGeometry(lead, 24, .02, 8), dark));
      fly(g, 1.3);
    }

    /* ---------- 5 · Villámvédelem: air terminal, down conductor, bolt ---------- */
    const bolts = [];
    {
      const p = paint[5], g = group(0, 7.15, -4);
      cyl(g, p, .16, .22, .18, 5, 0, 0); cyl(g, p, .035, .06, 3, 5, .15, 0, 10); ball(g, p, .09, 5, 3.2, 0);
      [-1, 11].forEach(x => { cyl(g, p, .03, .045, 1.1, x, 0, 0, 8); });
      rod(g, p, [-1, .08, 0], [11.1, .08, 0], .035);
      rod(g, p, [11.1, .08, 0], [11.42, -.1, .4], .035); rod(g, p, [11.42, -.1, .4], [11.42, -7.1, .4], .035);
      rod(g, p, [11.42, -7.1, .4], [12.1, -7.1, .4], .035);
      fly(g, 1.9);
      const bm = new T.MeshBasicMaterial({ color: 0xf4f9ff });
      const tip = [5, 10.4, -4];
      [[[9, 24, -9], [7.7, 20.5, -8], [8.3, 18.2, -7], [6.5, 15.6, -6], [7, 13.6, -5.3], [5.4, 11.9, -4.4], tip],
       [[1.5, 24, -9], [3.4, 20.8, -8], [2.5, 18, -7.2], [4.5, 15.2, -6], [3.8, 13.2, -5], [5.2, 11.6, -4.3], tip]].forEach(pts => {
        const b = new T.Group();
        for (let i = 0; i < pts.length - 1; i++) { const r = rod(b, bm, pts[i], pts[i + 1], .06); r.castShadow = false; }
        const k = pts[3], s = Math.sign(k[0] - 5) || 1;
        const twig = [[k[0], k[1], k[2]], [k[0] + s * 1.5, k[1] - 1.7, k[2]], [k[0] + s * 1.2, k[1] - 2.9, k[2]], [k[0] + s * 2.4, k[1] - 4.4, k[2]]];
        for (let i = 0; i < 3; i++) rod(b, bm, twig[i], twig[i + 1], .03).castShadow = false;
        b.visible = false; root.add(b); bolts.push(b);
      });
    }

    /* ---------- 6 · Munkaegészségügy: surgery ---------- */
    {
      const p = paint[6], g = group(1, 3.7, -2);
      box(g, white, 2.3, .5, .85, -.35, .1, -1.1); box(g, p, 2.3, .12, .85, -.35, .6, -1.1); box(g, white, .5, .1, .7, -1.2, .72, -1.1);
      box(g, p, .22, .74, .06, 0, 1.55, -2.86, 0, false); box(g, p, .74, .22, .06, 0, 1.81, -2.86, 0, false);
      box(g, white, .9, .75, .55, 1.2, 0, .4); box(g, dark, .4, .28, .03, 1.2, .8, .3, 0, false);
      person(g, .1, 0, 0, null); person(g, -.75, .1, -.45, null);
      box(g, white, .7, 1.6, .4, 1.45, 0, -2.5); [.45, .95].forEach(y => box(g, p, .5, .06, .03, 1.45, y, -2.28, 0, false));
      box(g, white, .32, .42, .02, 1.45, 1.05, -2.28, 0, false);
      fly(g, 1.6);
    }

    /* ---------- 7 · Oktatás: training room ---------- */
    {
      const p = paint[7], g = group(5, 3.7, -2);
      box(g, p, 2.3, 1.35, .06, 0, 1.05, -2.6); box(g, white, 2.14, 1.19, .03, 0, 1.13, -2.555, 0, false);
      [[-.7, 1.95, .7], [-.55, 1.72, 1], [-.75, 1.49, .6]].forEach(([x, y, w]) => box(g, dark, w, .06, .02, x, y, -2.53, 0, false));
      box(g, p, .5, .5, .02, .65, 1.5, -2.53, 0, false);
      person(g, 1.35, 0, -2, p);
      [-.95, .45].forEach(z => { box(g, white, 2.9, .07, .55, -.1, .68, z); [-1.4, 1.2].forEach(x => box(g, white, .06, .68, .45, x, 0, z, 0, false)); });
      [[-1, -.4], [0, -.4], [.9, -.4], [-.6, 1], [.5, 1]].forEach(([x, z]) => { box(g, shade, .42, .4, .4, x, 0, z, 0, false); person(g, x, .3, z, null, true); });
      [[-1, -.95], [0, -.95], [.9, -.95], [-.6, .45], [.5, .45]].forEach(([x, z]) => box(g, p, .24, .02, .32, x, .75, z, 0, false));
      fly(g, 1.68);
    }

    /* ---------- 8 · Tanfolyamok: forklift among the racks ---------- */
    let truck, forks;
    {
      const p = paint[8];
      [-7.6, -3.7].forEach((x, k) => {
        const r = group(x, .14, -4);
        [-1.65, 1.65].forEach(a => [-.5, .5].forEach(b => box(r, white, .1, 5.2, .1, a, 0, b, 0, false)));
        [.15, 1.8, 3.45].forEach((y, j) => {
          box(r, white, 3.4, .1, 1.1, 0, y, 0);
          [-1.05, 0, 1.05].forEach((a, i) => { if ((i + j + k) % 4 !== 3) box(r, (i + j) % 2 ? shade : white, .85, .6 + ((i * 7 + j * 3 + k) % 4) * .16, .8, a, y + .1, 0); });
        });
        fly(r, 1.1 + k * .1);
      });
      const lane = group(-5.5, .15, 1);
      [-1.35, 1.35].forEach(z => box(lane, p, 7.6, .015, .09, 0, 0, z, 0, false));
      fly(lane, 1.4, 1);
      const holder = group(-5.6, .14, 1); fly(holder, 1.7);
      truck = group(0, 0, 0, holder);
      box(truck, p, 1.35, .62, 1, .35, .22, 0); box(truck, p, .55, .5, 1, .78, .84, 0); box(truck, dark, .5, .14, .6, .3, .84, 0);
      [[.8, .5], [.8, -.5], [-.25, .5], [-.25, -.5]].forEach(([x, z]) => { const w = cyl(truck, dark, .25, .25, .2, x, 0, z, 20); w.rotation.x = Math.PI / 2; w.position.y = .25; });
      [[-.28, .44], [-.28, -.44], [.95, .44], [.95, -.44]].forEach(([x, z]) => box(truck, dark, .06, 1.25, .06, x, .84, z, 0, false));
      box(truck, p, 1.4, .06, 1.02, .33, 2.08, 0);
      person(truck, .28, .9, 0, p, true).scale.setScalar(.82);
      [.3, -.3].forEach(z => box(truck, mid, .1, 2.5, .09, -.5, .1, z, 0, false)); box(truck, mid, .1, .1, .7, -.5, 2.5, 0, 0, false);
      forks = group(-.56, .12, 0, truck);
      [.24, -.24].forEach(z => box(forks, dark, 1, .05, .1, -.5, 0, z, 0, false)); box(forks, dark, .06, .5, .7, 0, 0, 0, 0, false);
      box(forks, shade, 1, .12, 1, -.58, .05, 0); box(forks, white, .9, .72, .9, -.58, .17, 0);
    }

    /* ---------- 9 · Engedélyek: files, desk, stamp ---------- */
    let stamp;
    {
      const p = paint[9], g = group(9, 3.7, -2);
      box(g, white, 3, 2.3, .4, 0, 0, -2.6);
      [.35, 1.05, 1.75].forEach((y, j) => { for (let i = 0; i < 12; i++) if ((i * 5 + j * 3) % 7) box(g, (i + j * 2) % 5 < 2 ? p : mid, .17, .46, .06, -1.28 + i * .23, y - .14, -2.375, 0, false); });
      box(g, white, 2.4, .08, 1.1, 0, .78, -.3); [-1.1, 1.1].forEach(x => box(g, white, .08, .78, 1, x, 0, -.3));
      box(g, dark, .6, .03, .42, -.65, .86, -.25, .15, false); const scr = box(g, dark, .6, .42, .03, -.62, .88, -.48, .15, false); scr.rotation.x = -.2;
      for (let i = 0; i < 5; i++) box(g, i % 2 ? shade : white, .62, .025, .84, .55, .86 + i * .025, -.28, (i - 2) * .05, false);
      box(g, p, .3, .012, .2, .62, .985, -.12, 0, false);
      stamp = group(.62, 1, -.12, g); box(stamp, p, .36, .1, .24, 0, 0, 0, 0, false); cyl(stamp, dark, .05, .07, .26, 0, .1, 0, 14); ball(stamp, dark, .1, 0, .42, 0);
      person(g, -.3, 0, -1.3, null);
      fly(g, 1.76);
    }

    /* ---------- state ---------- */
    let target = start, P = start, W = 1, H = 1, running = false, raf = 0, dead = false, seen = true;
    let mx = 0, my = 0, cx = 0, cy = 0, orbit = 0;
    const doAssemble = assemble && !reduced;
    let t0 = null, settled = !doAssemble, nextBolt = 0, boltUntil = 0;
    const weight = (i, p) => smooth(.75, .2, Math.abs(p - i));

    if (doAssemble) parts.forEach(q => { q.o.visible = false; });

    const view = new Array(6);
    function place(p) {
      const i = clamp(Math.floor(p), 0, 8), f = smooth(.12, .88, p - i);
      const a = VIEWS[i], b = VIEWS[i + 1];
      for (let k = 0; k < 6; k++) view[k] = lerp(a[k], b[k], f);
      const portrait = W / H < .9;
      let dist = view[5] + Math.sin(Math.PI * f) * (i === 0 ? 0 : 7);
      const squat = clamp((W / H - .5) * 2.6, 0, .3);
      dist *= portrait ? lerp(1.42 + squat, 1.3 + squat, clamp(p, 0, 1)) : clamp(1.62 / (W / H), 1, 1.35);
      // the home page has the service list on the right: step back and move the model left of it
      const list = !portrait && W > 960 && !!document.querySelector('.rail');
      if (list) dist *= lerp(1.2, 1.16, clamp(p, 0, 1));
      const az = (view[3] + cx * 5 + orbit) * Math.PI / 180, el = (view[4] - cy * 3) * Math.PI / 180;
      camera.position.set(view[0] + Math.sin(az) * Math.cos(el) * dist, view[1] + Math.sin(el) * dist, view[2] + Math.cos(az) * Math.cos(el) * dist);
      camera.lookAt(view[0], view[1], view[2]);
      // keep the text side free: model to the right on wide screens, to the top on tall ones
      if (portrait) camera.setViewOffset(W, H, 0, H * (.23 + clamp((W / H - .5) * .5, 0, .05)), W, H);
      else camera.setViewOffset(W, H, -W * (list ? lerp(.165, .115, clamp(p, 0, 1)) : lerp(.2, .19, clamp(p, 0, 1))), 0, W, H);
    }

    function draw(ms) {
      const t = ms / 1000;
      P = reduced ? Math.round(target) : lerp(P, target, .12);
      if (Math.abs(P - target) < .0005) P = target;
      cx = lerp(cx, mx, .05); cy = lerp(cy, my, .05);

      if (!settled) {
        if (t0 === null) t0 = t;
        let done = true;
        for (const q of parts) {
          const k = clamp((t - t0 - q.delay * .95) / 1.25, 0, 1), e = outExpo(k);
          q.o.visible = k > 0;
          q.o.position.y = q.y + (1 - e) * q.from;
          if (k < 1) done = false;
        }
        settled = done;
      }

      const overview = 1 - smooth(.15, .7, P);
      for (let i = 1; i <= 9; i++) {
        const w = Math.max(overview, weight(i, P));
        paint[i].color.lerpColors(cPlain, cPaint, w);
        paint[i].emissive.copy(cPaint).multiplyScalar(w * .22);
      }
      leaf.color.lerpColors(cLeafOff, cLeaf, Math.max(overview * .8, weight(3, P)));

      const storm = weight(5, P);
      bg.lerpColors(cFog, cStorm, storm);
      hemi.intensity = lerp(2.3, .62, storm); sun.intensity = lerp(1.7, .5, storm); sun.color.lerpColors(cSun, cMoon, storm); hemi.color.lerpColors(cDay, cMoon, storm);
      ground.material.opacity = lerp(.16, .3, storm);
      edgeMat.opacity = lerp(.17, .3, storm);

      const fire = weight(2, P);
      flames.forEach(f => {
        const u = f.userData, n = reduced ? 1 : .75 + .3 * Math.sin(t * 9 + u.k) + .15 * Math.sin(t * 17 + u.k * 2);
        f.visible = fire > .02; f.scale.set(1, n * fire + .001, 1);
        f.position.set(u.x, .62 + u.h * n * fire / 2, u.z); f.rotation.y = t * 2 + u.k;
      });
      fireLight.intensity = fire * (7 + (reduced ? 0 : Math.sin(t * 13) * 2));

      if (reduced) { bolts[0].visible = storm > .5; flash.intensity = storm * 60; }
      else {
        if (storm > .6 && t > nextBolt) { boltUntil = t + .34; nextBolt = t + 1.9 + Math.random() * 2.4; bolts.idx = (bolts.idx || 0) ^ 1; }
        const on = t < boltUntil && storm > .4, left = boltUntil - t;
        bolts.forEach((b, i) => { b.visible = on && i === (bolts.idx || 0) && !(left > .2 && left < .24); });
        flash.intensity = on ? 420 * Math.max(0, left / .34) : 0;
        if (on) bg.lerp(new T.Color(0x3a5166), left * 1.6);
      }

      if (!reduced) {
        const press = root.userData.press.userData.ram; press.position.y = 1.72 - Math.pow(Math.max(0, Math.sin(t * 1.6)), 6) * .32;
        const s = Math.sin(t * .42); truck.position.x = s * 1.6 + .3; forks.position.y = .12 + smooth(-.2, -1, s) * 1.35;
        const st = (t * .8) % 1; stamp.position.y = 1 + (st < .5 ? Math.sin(st * 2 * Math.PI) * .42 : 0);
        trees.forEach((tr, i) => { tr.rotation.z = Math.sin(t * .9 + i) * (.012 + storm * .05); });
      }
      place(P);
      renderer.render(scene, camera);
    }

    function loop(ms) { if (!running) return; draw(ms); raf = requestAnimationFrame(loop); }
    const wake = () => {
      const should = seen && !document.hidden && !dead;
      if (reduced) { if (should) requestAnimationFrame(draw); return; }
      if (should && !running) { running = true; raf = requestAnimationFrame(loop); }
      if (!should) { running = false; cancelAnimationFrame(raf); }
    };
    function resize() {
      W = canvas.clientWidth || 1; H = canvas.clientHeight || 1;
      renderer.setSize(W, H, false); camera.aspect = W / H; camera.updateProjectionMatrix(); wake();
    }

    new ResizeObserver(resize).observe(canvas);
    new IntersectionObserver(([e]) => { seen = e.isIntersecting; wake(); }).observe(canvas);
    document.addEventListener('visibilitychange', wake);
    if (matchMedia('(hover: hover) and (pointer: fine)').matches && !reduced)
      addEventListener('pointermove', e => { mx = e.clientX / innerWidth * 2 - 1; my = e.clientY / innerHeight * 2 - 1; }, { passive: true });
    resize();

    return {
      setProgress(p) { target = clamp(p, 0, 9); if (reduced) wake(); },
      jump(p) { target = P = clamp(p, 0, 9); wake(); },
      setOrbit(deg) { orbit = deg; },
      finish() { settled = true; parts.forEach(q => { q.o.visible = true; q.o.position.y = q.y; }); }
    };
  };
})();
