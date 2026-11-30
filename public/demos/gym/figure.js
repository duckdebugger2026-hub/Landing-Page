/* figure.js — the animated coach on the Exercise library page.
   Each exercise has a "rig": two key poses, `top` (t = 0, end of the lift)
   and `bottom` (t = 1, end of the lowering). site.js blends between them at
   the lift's real tempo. Angles are degrees: 0 points down, 90 points forward
   (the coach faces right), 180 up, -90 back. To reuse a rig for a new
   exercise in config.js, set `animation: "<rig id>"` on that exercise. */
(() => {
  const L = { shin: 44, thigh: 42, torso: 54, neck: 7, head: 11, arm: 30, fore: 28, foot: 15 };
  const FLOOR = 226,
    ANK = 220;

  const rad = (d) => (d * Math.PI) / 180;
  const dir = (a) => [Math.sin(rad(a)), Math.cos(rad(a))];
  const add = (p, v, k = 1) => [p[0] + v[0] * k, p[1] + v[1] * k];
  const lerp = (a, b, t) => a + (b - a) * t;
  const unit = (a, b) => {
    const dx = b[0] - a[0],
      dy = b[1] - a[1],
      d = Math.hypot(dx, dy) || 1;
    return [dx / d, dy / d];
  };

  function mix(A, B, t) {
    const o = {};
    for (const k of new Set([...Object.keys(A), ...Object.keys(B)])) {
      const a = k in A ? A[k] : B[k],
        b = k in B ? B[k] : a;
      o[k] = Array.isArray(a)
        ? a.map((v, i) => (Array.isArray(v) ? v.map((w, j) => lerp(w, b[i][j], t)) : lerp(v, b[i], t)))
        : typeof a === "number"
          ? lerp(a, b, t)
          : a;
    }
    return o;
  }

  // Two-bone IK: from joint S, reach T with bones l1 then l2. Returns [middle, end].
  function ik(S, T, l1, l2, bend) {
    const dx = T[0] - S[0],
      dy = T[1] - S[1],
      d0 = Math.hypot(dx, dy);
    const d = Math.min(l1 + l2 - 0.5, Math.max(Math.abs(l1 - l2) + 0.5, d0 || 1));
    const ux = d0 ? dx / d0 : 0,
      uy = d0 ? dy / d0 : 1;
    const A = Math.acos(Math.max(-1, Math.min(1, (l1 * l1 + d * d - l2 * l2) / (2 * l1 * d)))) * bend;
    const ex = ux * Math.cos(A) - uy * Math.sin(A),
      ey = ux * Math.sin(A) + uy * Math.cos(A);
    return [[S[0] + ex * l1, S[1] + ey * l1], [S[0] + ux * d, S[1] + uy * d]];
  }

  function solve(p) {
    const J = {},
      u = dir(p.torso),
      n = [-u[1], u[0]]; // n points out of the chest
    J.u = u;
    J.n = n;
    if (p.anchor === "wrist") {
      J.wrist = p.at;
      J.elbow = add(J.wrist, dir(p.fore), -L.fore);
      J.shoulder = add(J.elbow, dir(p.arm), -L.arm);
      J.hip = add(J.shoulder, u, -L.torso);
    } else if (p.anchor === "hip") {
      J.hip = p.at;
    } else {
      J.ankle = p.at;
      J.knee = add(J.ankle, dir(p.shin), -L.shin);
      J.hip = add(J.knee, dir(p.thigh), -L.thigh);
    }
    if (!J.knee) {
      if (p.feet) [J.knee, J.ankle] = ik(J.hip, p.feet[0], L.thigh, L.shin, -1);
      else {
        J.knee = add(J.hip, dir(p.thigh), L.thigh);
        J.ankle = add(J.knee, dir(p.shin), L.shin);
      }
    }
    J.shoulder = J.shoulder || add(J.hip, u, L.torso);
    J.toe = add(J.ankle, dir(p.foot ?? 90), L.foot);

    // Far leg: its own pose if given, otherwise it mirrors the near leg.
    if (p.feet && p.feet[1]) {
      [J.knee2, J.ankle2] = ik(J.hip, p.feet[1], L.thigh, L.shin, -1);
      J.toe2 = add(J.ankle2, dir(p.foot2 ?? 90), L.foot);
    }

    const hu = dir(p.torso + (p.headTilt || 0));
    J.head = add(J.shoulder, hu, L.neck + L.head);
    J.hu = hu;
    J.hn = [-hu[1], hu[0]];

    // Arms: angles, or a hand target (world offset, torso frame, or on a joint).
    if (!J.wrist) {
      let T = null;
      if (p.hand) T = add(J.shoulder, p.hand);
      else if (p.handT) T = add(add(J.shoulder, u, p.handT[0]), n, p.handT[1]);
      else if (p.handAt) T = add(J[p.handAt], p.handOff || [0, 0]);
      if (T) [J.elbow, J.wrist] = ik(J.shoulder, T, L.arm, L.fore, p.bend ?? 1);
      else {
        J.elbow = add(J.shoulder, dir(p.arm), L.arm);
        J.wrist = add(J.elbow, dir(p.fore), L.fore);
      }
    }
    J.fdir = unit(J.elbow, J.wrist);
    return J;
  }

  /* ---------- Drawing ---------- */
  const f = (v) => v.toFixed(1);
  const line = (a, b, cls, w) =>
    `<line class="${cls}" x1="${f(a[0])}" y1="${f(a[1])}" x2="${f(b[0])}" y2="${f(b[1])}" stroke-width="${w}"/>`;
  const dot = (c, r, cls) => `<circle class="${cls}" cx="${f(c[0])}" cy="${f(c[1])}" r="${r}"/>`;

  // Closed Catmull-Rom spline through points, as an SVG path.
  function smooth(P) {
    const n = P.length;
    let d = `M${f(P[0][0])},${f(P[0][1])}`;
    for (let i = 0; i < n; i++) {
      const p0 = P[(i - 1 + n) % n],
        p1 = P[i],
        p2 = P[(i + 1) % n],
        p3 = P[(i + 2) % n];
      d +=
        `C${f(p1[0] + (p2[0] - p0[0]) / 6)},${f(p1[1] + (p2[1] - p0[1]) / 6)} ` +
        `${f(p2[0] - (p3[0] - p1[0]) / 6)},${f(p2[1] - (p3[1] - p1[1]) / 6)} ${f(p2[0])},${f(p2[1])}`;
    }
    return d + "Z";
  }
  const shape = (P, cls) => `<path class="${cls}" d="${smooth(P)}"/>`;

  // A muscled limb from A to B. Stations are [t, back radius, front radius],
  // t running 0..1 along the bone; "back" is the hamstring / calf / triceps side.
  function limb(A, B, st, cls) {
    const d = unit(A, B),
      p = [-d[1], d[0]],
      len = Math.hypot(B[0] - A[0], B[1] - A[1]);
    const at = (t) => add(A, d, len * t);
    const back = st.map(([t, rb]) => add(at(t), p, rb));
    const front = st.map(([t, , rf]) => add(at(t), p, -rf)).reverse();
    const s0 = st[0],
      s1 = st[st.length - 1];
    const tipA = add(at(s0[0]), d, -(s0[1] + s0[2]) / 2);
    const tipB = add(at(s1[0]), d, (s1[1] + s1[2]) / 2);
    return shape([tipA, ...back, tipB, ...front], cls);
  }
  // Draw overlapping same-colour parts as one silhouette: outline pass, then fill pass.
  const merged = (parts) => `<g class="ol">${parts}</g><g class="nf">${parts}</g>`;

  const THIGH = [[0, 10.5, 10], [0.4, 9.2, 9.8], [0.82, 7, 7.2], [1, 6.4, 6.4]];
  const SHIN = [[0, 6.4, 6], [0.3, 8, 5.4], [0.62, 6, 4.4], [1, 4, 3.8]];
  const UPPER = [[0, 7.6, 7.4], [0.42, 6, 6.6], [1, 4.4, 4.4]];
  const FORE = [[0, 4.4, 4.4], [0.3, 5.4, 5.2], [1, 3.5, 3.5]];

  function shoe(ankle, toe) {
    const fw = unit(ankle, toe),
      up = [fw[1], -fw[0]];
    const S = (x, y) => add(add(ankle, fw, x), up, y);
    return (
      shape([S(-5, 5), S(-7.6, 0), S(-7, -5.6), S(17, -5.6), S(20, -2.6), S(16, 1.6), S(7, 3.6), S(1.5, 6.5)], "shoe") +
      `<path class="sole" d="M${f(S(-7.4, -4)[0])},${f(S(-7.4, -4)[1])}L${f(S(19, -4)[0])},${f(S(19, -4)[1])}" stroke-width="2.2"/>`
    );
  }
  function leg(hip, knee, ankle, toe) {
    return (
      merged(limb(hip, knee, THIGH, "skin") + limb(knee, ankle, SHIN, "skin")) +
      shoe(ankle, toe)
    );
  }
  // Shorts leg: covers the top half of the thigh.
  const shortsLeg = (hip, knee) =>
    limb(hip, add(hip, unit(hip, knee), L.thigh * 0.55), [[0, 12, 11.4], [0.6, 11.4, 11.4], [1, 11, 11]], "shorts");

  function arm(S, E, W, fd) {
    const fist = limb(add(W, fd, -1), add(W, fd, 6), [[0, 4.2, 4.4], [0.6, 5, 5.2], [1, 4.2, 4]], "skin");
    return (
      merged(limb(S, E, UPPER, "skin") + limb(E, W, FORE, "skin") + fist) +
      limb(S, add(S, unit(S, E), L.arm * 0.42), [[0, 8.6, 8.4], [1, 7.6, 7.8]], "shirt")
    );
  }

  // Torso outlines in the torso frame: [along (fraction of torso), out (+chest / -back)].
  const SHIRT = [[0.04, -11.2], [0.3, -9.6], [0.55, -10.2], [0.8, -11.6], [0.97, -8.8], [1.07, -3.6], [1.05, 4.2], [0.95, 9.6], [0.78, 13], [0.6, 11.4], [0.38, 10.6], [0.16, 10.8], [0.02, 10.6], [-0.02, 0]];
  const PELVIS = [[0.2, -10.4], [0.04, -12.6], [-0.1, -11.8], [-0.2, -6.5], [-0.2, 2], [-0.08, 9.4], [0.2, 10.4]];
  const SHIRT_SHADE = [[0.06, -10.8], [0.3, -9.2], [0.55, -9.8], [0.8, -11.2], [0.96, -8.4], [0.88, -3.5], [0.62, -4.6], [0.34, -4.4], [0.1, -5]];
  const PELVIS_SHADE = [[0.18, -10], [0.04, -12.2], [-0.1, -11.4], [-0.18, -6.5], [-0.06, -5], [0.12, -5.2]];
  function torso(J, pts, cls) {
    return shape(pts.map(([a, o]) => add(add(J.hip, J.u, a * L.torso), J.n, o)), cls);
  }

  function head(J) {
    const c = J.head,
      hn = J.hn,
      hu = J.hu;
    const H = (x, y) => add(add(c, hn, x), hu, y); // x forward, y up
    const neck = limb(add(J.shoulder, J.u, -2), H(-1.5, -6), [[0, 5.6, 5.6], [1, 4.8, 5]], "skin");
    const face = shape(
      [H(-10.4, 1.5), H(-7.6, 9), H(0, 11.8), H(7, 8.6), H(9.4, 3.6), H(9.6, 1), H(12, -2.2), H(9.8, -3.6), H(10.2, -5.6), H(9, -9), H(4, -11.2), H(-1.8, -8.6), H(-7.8, -5.4)],
      "skin",
    );
    const hair = shape(
      [H(-11.2, 2), H(-8.4, 10.2), H(0, 13), H(7.2, 9.8), H(8.6, 6.4), H(3, 6.8), H(-1.4, 4.6), H(-4.6, -0.6), H(-8.4, -4.4), H(-10.4, -2)],
      "hair",
    );
    return {
      neck,
      head:
        face +
        hair +
        `<ellipse class="ear" cx="${f(H(-2.6, -0.6)[0])}" cy="${f(H(-2.6, -0.6)[1])}" rx="2.4" ry="3.6" transform="rotate(${f((Math.atan2(hu[1], hu[0]) * 180) / Math.PI + 90)} ${f(H(-2.6, -0.6)[0])} ${f(H(-2.6, -0.6)[1])})"/>` +
        dot(H(6.4, 1.6), 1.2, "eye") +
        line(H(4.6, 4.2), H(8.6, 4.6), "brow", 1.4),
    };
  }

  function plate(c) {
    return dot(c, 18, "pl") + dot(c, 13.5, "pl-ring") + dot(c, 6, "pl-in") + dot(c, 3.6, "hub");
  }
  function bell(c, up) {
    // kettlebell: handle pointing back towards the hand, flat-bottomed body
    const h = add(c, up, 10.5),
      side = [-up[1], up[0]];
    const B = (x, y) => add(add(c, side, x), up, y);
    return (
      `<circle class="kb-h" cx="${f(h[0])}" cy="${f(h[1])}" r="5.6" stroke-width="3.2"/>` +
      shape([B(-9.6, 2), B(-6.4, 7.6), B(0, 9.6), B(6.4, 7.6), B(9.6, 2), B(8, -6), B(4, -8.6), B(-4, -8.6), B(-8, -6)], "kb")
    );
  }

  function props(rig, J, where) {
    return (rig.props || [])
      .filter((p) => (p.layer || "front") === where)
      .map((p) => {
        switch (p.type) {
          case "plate":
            return plate(add(J[p.at || "wrist"], p.off || [0, 0]));
          case "kb":
            return bell(add(J.wrist, J.fdir, 13), [-J.fdir[0], -J.fdir[1]]);
          case "goblet":
            return bell(add(J.wrist, [0, 11]), [0, -1]);
          case "db":
            return dot(add(J.wrist, J.fdir, 2.5), 8, "db") + dot(add(J.wrist, J.fdir, 2.5), 3, "hub");
          case "bench":
            return (
              line([p.x + 10, p.y + 9], [p.x + 10, FLOOR], "bench-leg", 5) +
              line([p.x + p.w - 10, p.y + 9], [p.x + p.w - 10, FLOOR], "bench-leg", 5) +
              `<rect class="bench-frame" x="${p.x + 4}" y="${p.y + 7}" width="${p.w - 8}" height="4" rx="2"/>` +
              `<rect class="bench" x="${p.x}" y="${p.y}" width="${p.w}" height="9" rx="4"/>`
            );
          case "pullbar":
            return (
              line([p.x1, p.y], [p.x1, FLOOR], "post", 5) +
              line([p.x2, p.y], [p.x2, FLOOR], "post", 5) +
              line([p.x1, p.y], [p.x2, p.y], "bar", 5)
            );
          case "mat":
            return `<rect class="mat" x="${p.x}" y="${FLOOR - 4}" width="${p.w}" height="5" rx="2"/>`;
          default:
            return "";
        }
      })
      .join("");
  }

  function draw(rig, t) {
    const p = mix(rig.top, rig.bottom, Math.max(0, Math.min(1, t)));
    const J = solve(p);
    const off = [-3, -2]; // the far limbs peek out behind the near ones
    const F = (q) => add(q, off);
    const fk = J.knee2 ? [J.knee2, J.ankle2, J.toe2] : [J.knee, J.ankle, J.toe];
    const farLeg = leg(F(J.hip), F(fk[0]), F(fk[1]), F(fk[2])) + shortsLeg(F(J.hip), F(fk[0]));
    const farArm = arm(F(J.shoulder), F(J.elbow), F(J.wrist), J.fdir);
    const feetX = J.knee2 ? (J.ankle[0] + J.ankle2[0]) / 2 : J.ankle[0] + 4;
    const hd = head(J);
    return (
      (rig.floor === false
        ? ""
        : `<line class="floor-line" x1="-200" y1="${FLOOR}" x2="440" y2="${FLOOR}" stroke-width="2"/>` +
          (rig.shadow === false
            ? ""
            : `<ellipse class="shadow" cx="${f(feetX)}" cy="${FLOOR + 2}" rx="${J.knee2 ? 54 : 36}" ry="4"/>`)) +
      props(rig, J, "back") +
      `<g class="far">${farArm}${farLeg}</g>` +
      props(rig, J, "behind") +
      torso(J, PELVIS, "shorts") +
      torso(J, PELVIS_SHADE, "shade") +
      leg(J.hip, J.knee, J.ankle, J.toe) +
      shortsLeg(J.hip, J.knee) +
      hd.neck +
      torso(J, SHIRT, "shirt") +
      torso(J, SHIRT_SHADE, "shade") +
      hd.head +
      props(rig, J, "mid") +
      arm(J.shoulder, J.elbow, J.wrist, J.fdir) +
      props(rig, J, "front")
    );
  }

  /* ---------- Rigs ---------- */
  const X = 116;
  const RIGS = {
    "back-squat": {
      say: ["Sit down", "Stand up"],
      thumb: 1,
      top: { anchor: "ankle", at: [X, ANK], shin: 0, thigh: -3, torso: 172, handT: [-1, -15], bend: -1 },
      bottom: { shin: -38, thigh: 82, torso: 138 },
      props: [{ type: "plate", at: "wrist", layer: "front" }],
    },
    deadlift: {
      thumb: 1,
      top: { anchor: "ankle", at: [X, ANK], shin: 0, thigh: 0, torso: 180, hand: [-4, 56], bend: 1 },
      bottom: { shin: -30, thigh: 80, torso: 122, hand: [-10, 55] },
      props: [{ type: "plate", at: "wrist", off: [0, 4] }],
    },
    "romanian-deadlift": {
      thumb: 1,
      top: { anchor: "ankle", at: [X, ANK], shin: 0, thigh: 0, torso: 180, hand: [-3, 56], bend: 1 },
      bottom: { shin: -10, thigh: 26, torso: 102, hand: [-6, 56] },
      props: [{ type: "plate", at: "wrist", off: [0, 4] }],
    },
    "bench-press": {
      say: ["Lower", "Press"],
      thumb: 0.6,
      shadow: false,
      top: { anchor: "hip", at: [150, 182], thigh: 62, shin: -28, torso: -90, headTilt: 0, handT: [1, 56], bend: 1 },
      bottom: { handT: [-12, 17] },
      props: [
        { type: "bench", x: 60, y: 193, w: 108, layer: "back" },
        { type: "plate", at: "wrist" },
      ],
    },
    "overhead-press": {
      say: ["Lower", "Press"],
      thumb: 0.15,
      top: { anchor: "ankle", at: [X, ANK], shin: 0, thigh: 0, torso: 180, handT: [56, 3], bend: 1 },
      bottom: { torso: 182, handT: [-3, 16], headTilt: -8 },
      props: [{ type: "plate", at: "wrist" }],
    },
    "barbell-row": {
      say: ["Lower", "Row"],
      thumb: 0,
      top: { anchor: "ankle", at: [X - 8, ANK], shin: -14, thigh: 44, torso: 128, handT: [-31, 13], bend: 1 },
      bottom: { handT: [-35, 44] },
      props: [{ type: "plate", at: "wrist", off: [0, 3] }],
    },
    "pull-up": {
      say: ["Lower", "Pull up"],
      thumb: 0,
      floor: false,
      top: { anchor: "wrist", at: [126, 40], fore: 174, arm: 12, torso: 186, thigh: 12, shin: -62, foot: 35 },
      bottom: { fore: 180, arm: 180, torso: 180, thigh: 6, shin: -58 },
      props: [{ type: "pullbar", x1: 26, x2: 214, y: 40, layer: "back" }],
    },
    "goblet-squat": {
      say: ["Sit down", "Stand up"],
      thumb: 1,
      top: { anchor: "ankle", at: [X, ANK], shin: 0, thigh: 0, torso: 178, handT: [-14, 17], bend: 1 },
      bottom: { shin: -38, thigh: 86, torso: 154, handT: [-14, 18] },
      props: [{ type: "goblet", layer: "mid" }],
    },
    "hip-thrust": {
      say: ["Lower", "Drive up"],
      thumb: 0,
      top: { anchor: "ankle", at: [172, ANK], shin: 0, thigh: 90, torso: -90, handAt: "hip", handOff: [-4, -10], bend: 1 },
      bottom: { shin: -8, thigh: 128, torso: -112 },
      props: [
        { type: "bench", x: 22, y: 189, w: 66, layer: "back" },
        { type: "plate", at: "hip", off: [1, -13] },
      ],
    },
    "walking-lunge": {
      say: ["Lower", "Stand up"],
      thumb: 1,
      top: { anchor: "hip", at: [118, 139], feet: [[156, ANK], [82, ANK - 6]], foot2: 62, torso: 180, hand: [0, 56], bend: 1 },
      bottom: { at: [116, 180], torso: 176 },
      props: [{ type: "db", layer: "mid" }],
    },
    "kettlebell-swing": {
      say: ["Hinge", "Snap"],
      thumb: 0,
      top: { anchor: "ankle", at: [X - 6, ANK], shin: 0, thigh: 0, torso: 182, arm: 94, fore: 94 },
      bottom: { shin: -14, thigh: 46, torso: 116, arm: -18, fore: -28 },
      props: [{ type: "kb", layer: "mid" }],
    },
    plank: {
      shadow: false,
      thumb: 0,
      top: { anchor: "ankle", at: [46, 214], foot: 12, shin: -78, thigh: -78, torso: 102, arm: 0, fore: 90 },
      bottom: { torso: 101.5, headTilt: 2 },
      props: [{ type: "mat", x: 24, w: 210, layer: "back" }],
    },
    idle: {
      thumb: 0,
      top: { anchor: "ankle", at: [X, ANK], shin: 0, thigh: 0, torso: 180, arm: -4, fore: 4 },
      bottom: { torso: 181, arm: -2, fore: 8 },
    },
  };

  // A viewBox that frames the whole movement at the given aspect (w / h),
  // so small tiles can zoom in on the coach.
  function frame(rig, aspect) {
    const keys = ["hip", "knee", "ankle", "toe", "shoulder", "elbow", "wrist", "head", "knee2", "ankle2", "toe2"];
    let x0 = Infinity,
      y0 = Infinity,
      x1 = -Infinity,
      y1 = -Infinity;
    [0, 0.5, 1].forEach((t) => {
      const J = solve(mix(rig.top, rig.bottom, t));
      keys.forEach((k) => {
        if (!J[k]) return;
        x0 = Math.min(x0, J[k][0]);
        x1 = Math.max(x1, J[k][0]);
        y0 = Math.min(y0, J[k][1]);
        y1 = Math.max(y1, J[k][1]);
      });
    });
    const m = 26; // room for the head, plates and bells
    x0 -= m;
    x1 += m;
    y0 -= m;
    y1 = Math.max(y1 + m, rig.floor === false ? 0 : FLOOR + 10);
    let w = x1 - x0,
      h = y1 - y0;
    if (w / h < aspect) {
      const nw = h * aspect;
      x0 -= (nw - w) / 2;
      w = nw;
    } else {
      const nh = w / aspect;
      y0 -= nh - h; // keep the floor anchored at the bottom
      h = nh;
    }
    return [x0, y0, w, h].map((v) => v.toFixed(1)).join(" ");
  }

  window.ExerciseFigure = {
    rigFor: (e) => RIGS[e && e.animation] || RIGS[e && e.id] || RIGS.idle,
    draw,
    frame,
  };
})();
