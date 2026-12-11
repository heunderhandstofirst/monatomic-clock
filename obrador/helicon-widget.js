/*!
 * <helicon-art> — Zero-dependency embeddable Web Component
 * Drop-in usage:
 *   <script src="helicon-widget.js" defer></script>
 *   <helicon-art style="width: 420px;"></helicon-art>
 *
 * Optional HTML attributes (all default to your tuned Cathedral Glass preset):
 *   combos="10"          Number of dynamically joined adjacent cell combos (0-14)
 *   ripple="0"           Seconds between random corner ripples (0 = off)
 *   tempo="1"            Color drift speed multiplier (1 = slow, meditative pace)
 *   border="0"           Optional transparent padding in SVG units (0-40)
 *   radius="0"           Optional CSS border-radius (e.g. "12px")
 *   interactive="true"   Click any colored cell to trigger a ripple ("false" to disable)
 *   colors="#1B2A6B,..." Optional comma-separated custom hex palette
 */
(() => {
  if (customElements.get("helicon-art")) return;

  const SVG_NS = "http://www.w3.org/2000/svg";
  const EPS = 1e-9;
  const CX_SVG = 180;
  const CY_SVG = 180;
  const SCALE = 150;

  const DEFAULT_COLORS = [
    "#1B2A6B",
    "#9E1B32",
    "#E09F3E",
    "#1F6F54",
    "#5B2C6F",
    "#2E86AB",
    "#D95D39",
    "#F4D35E",
  ];

  // Shared exact geometry template computed once for all <helicon-art> instances
  let cachedGeometry = null;

  function toSvgX(x) { return CX_SVG + x * SCALE; }
  function toSvgY(y) { return CY_SVG + y * SCALE; }
  function fmt(n) { return Number(n.toFixed(3)); }

  function normalizeAngleInRange(ang, a0, a1) {
    while (ang < a0 - 1e-5) ang += 2 * Math.PI;
    while (ang > a1 + 1e-5) ang -= 2 * Math.PI;
    return ang;
  }

  function segSeg(s1, s2) {
    const [[x1, y1], [x2, y2]] = s1;
    const [[x3, y3], [x4, y4]] = s2;
    const den = (x1 - x2) * (y3 - y4) - (y1 - y2) * (x3 - x4);
    if (Math.abs(den) < EPS) return [];
    const t = ((x1 - x3) * (y3 - y4) - (y1 - y3) * (x3 - x4)) / den;
    const u = -((x1 - x2) * (y1 - y3) - (y1 - y2) * (x1 - x3)) / den;
    if (t >= -EPS && t <= 1 + EPS && u >= -EPS && u <= 1 + EPS) {
      return [[x1 + t * (x2 - x1), y1 + t * (y2 - y1)]];
    }
    return [];
  }

  function segArc(s, arc) {
    const [[x1, y1], [x2, y2]] = s;
    const { cx, cy, r, a0, a1 } = arc;
    const dx = x2 - x1, dy = y2 - y1;
    const fx = x1 - cx, fy = y1 - cy;
    const A = dx * dx + dy * dy;
    const B = 2 * (fx * dx + fy * dy);
    const C = fx * fx + fy * fy - r * r;
    const disc = B * B - 4 * A * C;
    if (disc < -EPS) return [];
    const sq = Math.sqrt(Math.max(0, disc));
    const pts = [];
    for (const t of [(-B - sq) / (2 * A), (-B + sq) / (2 * A)]) {
      if (t >= -EPS && t <= 1 + EPS) {
        const px = x1 + t * dx, py = y1 + t * dy;
        const ang = normalizeAngleInRange(Math.atan2(py - cy, px - cx), a0, a1);
        if (ang >= a0 - 1e-5 && ang <= a1 + 1e-5) pts.push([px, py]);
      }
    }
    return pts;
  }

  function arcArc(arc1, arc2) {
    const dx = arc2.cx - arc1.cx, dy = arc2.cy - arc1.cy;
    const d = Math.hypot(dx, dy);
    if (d < EPS || d > arc1.r + arc2.r + EPS || d < Math.abs(arc1.r - arc2.r) - EPS) return [];
    const a = (arc1.r * arc1.r - arc2.r * arc2.r + d * d) / (2 * d);
    const h = Math.sqrt(Math.max(0, arc1.r * arc1.r - a * a));
    const xm = arc1.cx + (a * dx) / d;
    const ym = arc1.cy + (a * dy) / d;
    const pts = [];
    for (const sign of [-1, 1]) {
      const px = xm + sign * h * (-dy / d);
      const py = ym + sign * h * (dx / d);
      let ok = true;
      for (const arc of [arc1, arc2]) {
        const ang = normalizeAngleInRange(Math.atan2(py - arc.cy, px - arc.cx), arc.a0, arc.a1);
        if (!(ang >= arc.a0 - 1e-5 && ang <= arc.a1 + 1e-5)) ok = false;
      }
      if (ok) pts.push([px, py]);
    }
    return pts;
  }

  function getGeometry() {
    if (cachedGeometry) return cachedGeometry;

    const segments = [
      [[-1, -1], [1, -1]],
      [[1, -1], [1, 1]],
      [[1, 1], [-1, 1]],
      [[-1, 1], [-1, -1]],
      [[0, -1], [-1, 1]],
      [[0, -1], [1, 1]],
      [[1, 0], [-1, -1]],
      [[1, 0], [-1, 1]],
      [[0, 1], [-1, -1]],
      [[0, 1], [1, -1]],
      [[-1, 0], [1, -1]],
      [[-1, 0], [1, 1]],
    ];

    const arcs = [
      { cx: 0, cy: -1, r: 1, a0: 0, a1: Math.PI },
      { cx: 1, cy: 0, r: 1, a0: Math.PI / 2, a1: (3 * Math.PI) / 2 },
      { cx: 0, cy: 1, r: 1, a0: Math.PI, a1: 2 * Math.PI },
      { cx: -1, cy: 0, r: 1, a0: -Math.PI / 2, a1: Math.PI / 2 },
    ];

    const verts = [];
    function addVert(p) {
      for (let i = 0; i < verts.length; i++) {
        if (Math.hypot(p[0] - verts[i][0], p[1] - verts[i][1]) < 1e-6) return i;
      }
      verts.push(p);
      return verts.length - 1;
    }

    const edges = [];
    for (let i = 0; i < segments.length; i++) {
      const s = segments[i];
      const isBoundary = i < 4;
      const pts = [s[0], s[1]];
      for (let j = 0; j < segments.length; j++) if (i !== j) pts.push(...segSeg(s, segments[j]));
      for (const arc of arcs) pts.push(...segArc(s, arc));
      const [[x1, y1], [x2, y2]] = s;
      const dx = x2 - x1, dy = y2 - y1, L2 = dx * dx + dy * dy;
      const ts = pts.map((p) => ((p[0] - x1) * dx + (p[1] - y1) * dy) / L2).sort((a, b) => a - b);
      const clean = [];
      for (const t of ts) if (!clean.length || t - clean[clean.length - 1] > 1e-5) clean.push(t);
      for (let k = 0; k < clean.length - 1; k++) {
        const u = addVert([x1 + clean[k] * dx, y1 + clean[k] * dy]);
        const v = addVert([x1 + clean[k + 1] * dx, y1 + clean[k + 1] * dy]);
        if (u !== v) edges.push({ type: "line", u, v, isBoundary });
      }
    }

    for (let i = 0; i < arcs.length; i++) {
      const arc = arcs[i];
      const pts = [
        [arc.cx + arc.r * Math.cos(arc.a0), arc.cy + arc.r * Math.sin(arc.a0)],
        [arc.cx + arc.r * Math.cos(arc.a1), arc.cy + arc.r * Math.sin(arc.a1)],
      ];
      for (const s of segments) pts.push(...segArc(s, arc));
      for (let j = 0; j < arcs.length; j++) if (i !== j) pts.push(...arcArc(arc, arcs[j]));
      const angs = [];
      for (const p of pts) {
        const ang = normalizeAngleInRange(Math.atan2(p[1] - arc.cy, p[0] - arc.cx), arc.a0, arc.a1);
        if (ang >= arc.a0 - 1e-5 && ang <= arc.a1 + 1e-5) angs.push(ang);
      }
      angs.sort((a, b) => a - b);
      const clean = [];
      for (const a of angs) if (!clean.length || a - clean[clean.length - 1] > 1e-5) clean.push(a);
      for (let k = 0; k < clean.length - 1; k++) {
        const au = clean[k], av = clean[k + 1];
        const u = addVert([arc.cx + arc.r * Math.cos(au), arc.cy + arc.r * Math.sin(au)]);
        const v = addVert([arc.cx + arc.r * Math.cos(av), arc.cy + arc.r * Math.sin(av)]);
        if (u !== v) edges.push({ type: "arc", u, v, cx: arc.cx, cy: arc.cy, r: arc.r, au, av, isBoundary: false });
      }
    }

    const normPi = (a) => {
      while (a <= -Math.PI) a += 2 * Math.PI;
      while (a > Math.PI) a -= 2 * Math.PI;
      return a;
    };

    const halfEdges = [];
    const adj = Array.from({ length: verts.length }, () => []);
    for (const e of edges) {
      let he1, he2;
      if (e.type === "line") {
        const [ux, uy] = verts[e.u], [vx, vy] = verts[e.v];
        he1 = halfEdges.length;
        halfEdges.push({ from: e.u, to: e.v, edge: e, dir: 1, angOut: Math.atan2(vy - uy, vx - ux), curv: 0, face: -1, isBoundary: e.isBoundary });
        he2 = halfEdges.length;
        halfEdges.push({ from: e.v, to: e.u, edge: e, dir: -1, angOut: Math.atan2(uy - vy, ux - vx), curv: 0, face: -1, isBoundary: e.isBoundary });
      } else {
        he1 = halfEdges.length;
        halfEdges.push({ from: e.u, to: e.v, edge: e, dir: 1, angOut: normPi(e.au + Math.PI / 2), curv: 1 / e.r, face: -1, isBoundary: false });
        he2 = halfEdges.length;
        halfEdges.push({ from: e.v, to: e.u, edge: e, dir: -1, angOut: normPi(e.av - Math.PI / 2), curv: -1 / e.r, face: -1, isBoundary: false });
      }
      halfEdges[he1].twin = he2;
      halfEdges[he2].twin = he1;
      adj[e.u].push(he1);
      adj[e.v].push(he2);
    }

    for (let u = 0; u < verts.length; u++) {
      adj[u].sort((a, b) => {
        const da = Math.round(halfEdges[a].angOut * 1e6) - Math.round(halfEdges[b].angOut * 1e6);
        return da !== 0 ? da : halfEdges[a].curv - halfEdges[b].curv;
      });
    }

    const sampleHalfEdge = (heId, steps = 14) => {
      const he = halfEdges[heId], e = he.edge;
      if (e.type === "line") return [verts[he.from]];
      const a0 = he.dir === 1 ? e.au : e.av;
      const a1 = he.dir === 1 ? e.av : e.au;
      const pts = [];
      for (let k = 0; k < steps; k++) {
        const a = a0 + ((a1 - a0) * k) / steps;
        pts.push([e.cx + e.r * Math.cos(a), e.cy + e.r * Math.sin(a)]);
      }
      return pts;
    };

    const visited = new Array(halfEdges.length).fill(false);
    const cells = [];
    const cornerCoords = [[-1, -1], [1, -1], [1, 1], [-1, 1]];

    for (let start = 0; start < halfEdges.length; start++) {
      if (visited[start]) continue;
      const cycle = [];
      let cur = start;
      while (!visited[cur]) {
        visited[cur] = true;
        cycle.push(cur);
        const v = halfEdges[cur].to, tw = halfEdges[cur].twin;
        cur = adj[v][(adj[v].indexOf(tw) - 1 + adj[v].length) % adj[v].length];
      }

      const poly = [];
      for (const heId of cycle) poly.push(...sampleHalfEdge(heId, 16));
      let area = 0;
      for (let k = 0; k < poly.length; k++) {
        const [x1, y1] = poly[k], [x2, y2] = poly[(k + 1) % poly.length];
        area += x1 * y2 - x2 * y1;
      }
      area *= 0.5;
      if (area <= 1e-6) continue;

      const isEdgeCell = cycle.some((heId) => halfEdges[heId].isBoundary);
      const cellVerts = cycle.map((heId) => verts[halfEdges[heId].from]);
      let cornerIndex = -1;
      if (!isEdgeCell) {
        for (let ci = 0; ci < cornerCoords.length; ci++) {
          const [kx, ky] = cornerCoords[ci];
          if (cellVerts.some(([vx, vy]) => Math.hypot(vx - kx, vy - ky) < 1e-4)) {
            cornerIndex = ci;
            break;
          }
        }
      }

      const cellIdx = cells.length;
      for (const heId of cycle) halfEdges[heId].face = cellIdx;

      const firstPt = verts[halfEdges[cycle[0]].from];
      let d = `M ${fmt(toSvgX(firstPt[0]))} ${fmt(toSvgY(firstPt[1]))}`;
      for (const heId of cycle) {
        const he = halfEdges[heId], toPt = verts[he.to];
        const tx = fmt(toSvgX(toPt[0])), ty = fmt(toSvgY(toPt[1]));
        if (he.edge.type === "line") {
          d += ` L ${tx} ${ty}`;
        } else {
          const rSvg = fmt(he.edge.r * SCALE);
          d += ` A ${rSvg} ${rSvg} 0 0 ${he.dir === 1 ? 1 : 0} ${tx} ${ty}`;
        }
      }
      d += " Z";

      cells.push({
        id: cellIdx,
        d,
        isEdgeCell,
        cornerIndex,
        cycle,
        innerNeighbors: [],
        colorGroup: 0,
      });
    }

    for (const cell of cells) {
      const nbrs = new Set();
      for (const heId of cell.cycle) {
        const nFace = halfEdges[halfEdges[heId].twin].face;
        if (nFace >= 0 && nFace !== cell.id && !cells[nFace].isEdgeCell) nbrs.add(nFace);
      }
      if (!cell.isEdgeCell) cell.innerNeighbors = [...nbrs];
      delete cell.cycle;
    }

    const innerCells = cells.filter((c) => !c.isEdgeCell);
    const order = [...innerCells].sort((a, b) => b.innerNeighbors.length - a.innerNeighbors.length);
    const assigned = new Array(cells.length).fill(-1);
    for (const cell of order) {
      const used = new Set();
      for (const n of cell.innerNeighbors) if (assigned[n] >= 0) used.add(assigned[n]);
      let g = 0;
      while (used.has(g)) g++;
      assigned[cell.id] = g;
      cell.colorGroup = g;
    }

    const maxGroup = Math.max(...innerCells.map((c) => c.colorGroup)) + 1;
    const cornerGroups = [0, 1, 2, 3].map((ci) =>
      innerCells.filter((c) => c.cornerIndex === ci).map((c) => c.id)
    );

    cachedGeometry = { cells, maxGroup, cornerGroups };
    return cachedGeometry;
  }

  function hexToRgb(hex) {
    const clean = hex.trim().replace(/^#/, "");
    const v = parseInt(clean.length === 3 ? clean.replace(/(.)/g, "$1$1") : clean, 16);
    return [(v >> 16) & 255, (v >> 8) & 255, v & 255];
  }

  function samplePaletteRgb(paletteRgb, t, glow) {
    const n = paletteRgb.length;
    const u = ((t % 1) + 1) % 1;
    const scaled = u * n;
    const i0 = Math.floor(scaled) % n;
    const i1 = (i0 + 1) % n;
    const f = scaled - Math.floor(scaled);
    const s = f * f * (3 - 2 * f);
    const c0 = paletteRgb[i0], c1 = paletteRgb[i1];
    let r = c0[0] + (c1[0] - c0[0]) * s;
    let g = c0[1] + (c1[1] - c0[1]) * s;
    let b = c0[2] + (c1[2] - c0[2]) * s;
    if (glow > 0.01) {
      const lift = Math.min(0.4, glow * 0.02);
      r += (255 - r) * lift;
      g += (255 - g) * lift;
      b += (255 - b) * lift;
    }
    return [r, g, b];
  }

  function smoothstep(x) {
    const c = Math.max(0, Math.min(1, x));
    return c * c * (3 - 2 * c);
  }

  class HeliconArtElement extends HTMLElement {
    constructor() {
      super();
      this.attachShadow({ mode: "open" });
      this._raf = null;
      this._visible = true;
      this._observer = null;
      this._onVisibility = null;
    }

    connectedCallback() {
      const geom = getGeometry();
      const targetCombos = Math.max(0, Math.min(14, parseInt(this.getAttribute("combos") ?? "10", 10) || 0));
      const rippleInterval = Math.max(0, parseFloat(this.getAttribute("ripple") ?? "0") || 0);
      const tempo = Math.max(0.1, parseFloat(this.getAttribute("tempo") ?? "1") || 1);
      const borderPad = Math.max(0, Math.min(40, parseFloat(this.getAttribute("border") ?? "0") || 0));
      const radius = this.getAttribute("radius") || "0";
      const interactive = (this.getAttribute("interactive") ?? "true") !== "false";

      const customColors = this.getAttribute("colors");
      const hexList = customColors
        ? customColors.split(",").map((s) => s.trim()).filter(Boolean)
        : DEFAULT_COLORS;
      const paletteRgb = (hexList.length ? hexList : DEFAULT_COLORS).map(hexToRgb);

      // Build Shadow DOM with SVG mask so the border & 8 edge cells are cleanly transparent
      const vbMin = 30 - borderPad;
      const vbSize = 300 + borderPad * 2;
      this.shadowRoot.innerHTML = `
        <style>
          :host {
            display: block;
            width: 100%;
            aspect-ratio: 1 / 1;
            background: transparent;
            border-radius: ${radius};
            overflow: hidden;
            line-height: 0;
          }
          svg {
            width: 100%;
            height: 100%;
            display: block;
            user-select: none;
          }
          .interactive {
            cursor: pointer;
          }
        </style>
        <svg xmlns="http://www.w3.org/2000/svg" viewBox="${vbMin} ${vbMin} ${vbSize} ${vbSize}"
             shape-rendering="geometricPrecision" role="img" aria-label="Animated Helicon geometric artwork">
          <defs>
            <mask id="helicon-cutout" maskUnits="userSpaceOnUse">
              <rect x="30" y="30" width="300" height="300" fill="#FFFFFF" />
              <g class="edge-cutouts"></g>
            </mask>
          </defs>
          <g class="interior" mask="url(#helicon-cutout)"></g>
        </svg>
      `;

      const interiorLayer = this.shadowRoot.querySelector(".interior");
      const edgeCutouts = this.shadowRoot.querySelector(".edge-cutouts");

      // Clone per-instance cell motion parameters
      const cells = geom.cells.map((c) => ({
        ...c,
        phase: 0,
        freq: 1,
        harmonic: 0,
      }));
      const interiorCells = cells.filter((c) => !c.isEdgeCell);
      const edgeCells = cells.filter((c) => c.isEdgeCell);

      for (const cell of interiorCells) {
        const groupBase = cell.colorGroup / Math.max(4, geom.maxGroup);
        cell.phase = (groupBase + (Math.random() - 0.5) * 0.14 + 1) % 1;
        cell.freq = 0.65 + Math.random() * 0.7;
        cell.harmonic = Math.random() * Math.PI * 2;
      }

      // Dynamic joined-cell combos (~10 active at once)
      let activeCombos = [];
      let simTime = 0;
      let wallTime = 0;
      let nextCornerRippleAt = rippleInterval > 0 ? 1.5 : Infinity;
      let lastCornerIdx = -1;
      const ripples = [];

      function occupiedSet() {
        const used = new Set();
        for (const cb of activeCombos) {
          used.add(cb.leader);
          for (const m of cb.members) used.add(m);
        }
        return used;
      }

      function spawnCombo(startTime) {
        const used = occupiedSet();
        const candidates = interiorCells.filter(
          (c) => !used.has(c.id) && c.innerNeighbors.some((nid) => !used.has(nid))
        );
        if (!candidates.length) return null;
        const leaderCell = candidates[Math.floor(Math.random() * candidates.length)];
        const freeNbrs = leaderCell.innerNeighbors.filter((nid) => !used.has(nid));
        const firstJoin = freeNbrs[Math.floor(Math.random() * freeNbrs.length)];
        const members = [firstJoin];
        used.add(leaderCell.id);
        used.add(firstJoin);

        if (Math.random() < 0.3) {
          const extPool = [
            ...leaderCell.innerNeighbors.filter((nid) => !used.has(nid)),
            ...cells[firstJoin].innerNeighbors.filter((nid) => !used.has(nid)),
          ];
          if (extPool.length) members.push(extPool[Math.floor(Math.random() * extPool.length)]);
        }

        const cb = {
          leader: leaderCell.id,
          members,
          startTime,
          fadeIn: 6.0,
          hold: 18 + Math.random() * 14,
          fadeOut: 6.0,
        };
        activeCombos.push(cb);
        return cb;
      }

      for (let i = 0; i < targetCombos; i++) {
        spawnCombo(-6.2 - (i / Math.max(1, targetCombos)) * 22);
      }

      function comboWeight(cb, t) {
        const age = t - cb.startTime;
        const total = cb.fadeIn + cb.hold + cb.fadeOut;
        if (age <= 0 || age >= total) return 0;
        if (age < cb.fadeIn) return smoothstep(age / cb.fadeIn);
        if (age > cb.fadeIn + cb.hold) return smoothstep((total - age) / cb.fadeOut);
        return 1;
      }

      function triggerRippleFromSources(sourceIds, strength) {
        if (!sourceIds.length) return;
        const dist = new Array(cells.length).fill(Infinity);
        const q = [];
        for (const sid of sourceIds) { dist[sid] = 0; q.push(sid); }
        while (q.length) {
          const cur = q.shift();
          for (const n of cells[cur].innerNeighbors) {
            if (dist[n] === Infinity) { dist[n] = dist[cur] + 1; q.push(n); }
          }
        }
        ripples.push({ start: wallTime, dist, strength });
        if (ripples.length > 6) ripples.shift();
      }

      function triggerRandomCornerRipple() {
        const choices = [0, 1, 2, 3].filter((ci) => ci !== lastCornerIdx);
        const picked = choices[Math.floor(Math.random() * choices.length)];
        lastCornerIdx = picked;
        triggerRippleFromSources(geom.cornerGroups[picked], 0.5);
      }

      // Mount SVG paths
      const cellEls = new Array(cells.length);
      for (const cell of interiorCells) {
        const path = document.createElementNS(SVG_NS, "path");
        path.setAttribute("d", cell.d);
        path.setAttribute("stroke-width", "0.95");
        path.setAttribute("stroke-linejoin", "round");
        if (interactive) {
          path.setAttribute("class", "interactive");
          path.addEventListener("click", () => triggerRippleFromSources([cell.id], 0.45));
        }
        interiorLayer.appendChild(path);
        cellEls[cell.id] = path;
      }

      for (const cell of edgeCells) {
        const path = document.createElementNS(SVG_NS, "path");
        path.setAttribute("d", cell.d);
        path.setAttribute("fill", "#000000");
        path.setAttribute("stroke", "none");
        edgeCutouts.appendChild(path);
      }

      const ownRgb = new Array(cells.length);
      let lastTs = performance.now();

      const tick = (now) => {
        if (!this._visible || document.hidden) {
          this._raf = null;
          return;
        }
        const dt = Math.min(0.1, (now - lastTs) / 1000);
        lastTs = now;

        wallTime += dt;
        simTime += dt * tempo;

        activeCombos = activeCombos.filter((cb) => simTime - cb.startTime < cb.fadeIn + cb.hold + cb.fadeOut);
        while (activeCombos.length < targetCombos) {
          if (!spawnCombo(simTime)) break;
        }

        if (rippleInterval > 0 && wallTime >= nextCornerRippleAt) {
          triggerRandomCornerRipple();
          nextCornerRippleAt = wallTime + rippleInterval;
        }

        // Compute independent Prismatic Drift colors + active ripples (slow, unhurried tempo)
        for (const cell of interiorCells) {
          let rippleShift = 0;
          let rippleGlow = 0;
          for (let i = ripples.length - 1; i >= 0; i--) {
            const rp = ripples[i];
            const age = wallTime - rp.start;
            if (age > 14.0) { ripples.splice(i, 1); continue; }
            const delta = rp.dist[cell.id] - age * 0.85;
            const env = Math.exp(-delta * delta * 0.55) * Math.exp(-age * 0.22);
            rippleShift += env * rp.strength;
            rippleGlow += env * 14;
          }
          const u =
            cell.phase +
            simTime * 0.005 * cell.freq +
            0.03 * Math.sin(simTime * 0.08 + cell.harmonic) +
            rippleShift;
          ownRgb[cell.id] = samplePaletteRgb(paletteRgb, u, rippleGlow);
        }

        // Apply active joined-cell combos
        const finalRgb = ownRgb.slice();
        for (const cb of activeCombos) {
          const w = comboWeight(cb, simTime);
          if (w <= 0) continue;
          const leaderCol = ownRgb[cb.leader];
          for (const mid of cb.members) {
            if (w >= 0.999) {
              finalRgb[mid] = leaderCol;
            } else {
              const mc = ownRgb[mid];
              finalRgb[mid] = [
                mc[0] + (leaderCol[0] - mc[0]) * w,
                mc[1] + (leaderCol[1] - mc[1]) * w,
                mc[2] + (leaderCol[2] - mc[2]) * w,
              ];
            }
          }
        }

        for (const cell of interiorCells) {
          const rgb = finalRgb[cell.id];
          const css = `rgb(${Math.round(rgb[0])}, ${Math.round(rgb[1])}, ${Math.round(rgb[2])})`;
          const el = cellEls[cell.id];
          el.setAttribute("fill", css);
          el.setAttribute("stroke", css);
        }

        this._raf = requestAnimationFrame(tick);
      };

      const startLoop = () => {
        if (this._raf === null && this._visible && !document.hidden) {
          lastTs = performance.now();
          this._raf = requestAnimationFrame(tick);
        }
      };

      this._onVisibility = () => {
        if (!document.hidden) startLoop();
      };
      document.addEventListener("visibilitychange", this._onVisibility);

      if ("IntersectionObserver" in window) {
        this._observer = new IntersectionObserver(
          (entries) => {
            this._visible = entries.some((e) => e.isIntersecting);
            if (this._visible) startLoop();
          },
          { threshold: 0.01 }
        );
        this._observer.observe(this);
      }

      startLoop();
    }

    disconnectedCallback() {
      if (this._raf !== null) {
        cancelAnimationFrame(this._raf);
        this._raf = null;
      }
      if (this._observer) {
        this._observer.disconnect();
        this._observer = null;
      }
      if (this._onVisibility) {
        document.removeEventListener("visibilitychange", this._onVisibility);
        this._onVisibility = null;
      }
    }
  }

  customElements.define("helicon-art", HeliconArtElement);
})();
