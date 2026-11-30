/* admin.js — demo staff panel (front end only, no backend).
   Sample members, attendance, payments and reminders are generated from
   config.js and kept in this browser's localStorage. Logins are demo
   accounts: the owner sees everything, trainers see their own classes and
   members. "Send on WhatsApp" opens wa.me with the message filled in. */
(() => {
  "use strict";
  const cfg = window.SITE_CONFIG || {};
  const GYM = (cfg.gym && cfg.gym.name) || "Our gym";
  const DOMAIN = GYM.split(/\s+/)[0].toLowerCase().replace(/[^a-z0-9]/g, "") + ".demo";
  const PASSWORD = "demo1234";
  const DATA_KEY = "staff-demo-data-v1";
  const SESSION_KEY = "staff-demo-session";

  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const esc = (v) =>
    String(v ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
  const store = {
    get(k) {
      try {
        return JSON.parse(localStorage.getItem(k));
      } catch {
        return null;
      }
    },
    set(k, v) {
      try {
        localStorage.setItem(k, JSON.stringify(v));
      } catch {
        /* private mode: the demo still works until reload */
      }
    },
    del(k) {
      try {
        localStorage.removeItem(k);
      } catch {
        /* ignore */
      }
    },
  };

  /* ---------- Dates and formatting ---------- */
  const DAY_KEYS = ["sun", "mon", "tue", "wed", "thu", "fri", "sat"];
  const pad = (n) => String(n).padStart(2, "0");
  const iso = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  const parse = (s) => {
    const [y, m, d] = s.split("-").map(Number);
    return new Date(y, m - 1, d);
  };
  const addDays = (s, n) => {
    const d = parse(s);
    d.setDate(d.getDate() + n);
    return iso(d);
  };
  const today = () => iso(new Date());
  const daysBetween = (a, b) => Math.round((parse(b) - parse(a)) / 86400000);
  const fmtDate = (s) => parse(s).toLocaleDateString("en-IN", { day: "numeric", month: "short" });
  const fmtDay = (s) => parse(s).toLocaleDateString("en-IN", { weekday: "short", day: "numeric", month: "short" });
  const money = (n) => "₹" + Math.round(n).toLocaleString("en-IN");
  const nowMinutes = () => {
    const d = new Date();
    return d.getHours() * 60 + d.getMinutes();
  };
  const toMinutes = (t) => {
    const [h, m] = t.split(":").map(Number);
    return h * 60 + m;
  };
  const fmtTime = (t) => {
    const [h, m] = t.split(":").map(Number);
    return `${((h + 11) % 12) + 1}:${pad(m)} ${h < 12 ? "am" : "pm"}`;
  };
  const initials = (n) =>
    n
      .split(/\s+/)
      .map((p) => p[0])
      .slice(0, 2)
      .join("")
      .toUpperCase();
  const digits = (p) => String(p).replace(/\D/g, "");
  const waLink = (phone, text) => `https://wa.me/${digits(phone)}?text=${encodeURIComponent(text)}`;
  const uid = () => Math.random().toString(36).slice(2, 9);

  const programs = Object.fromEntries((cfg.programs || []).map((p) => [p.id, p]));
  const plans = (cfg.plans || []).map((p, i) => ({ id: "p" + i, name: p.name, monthly: p.monthly }));
  const planOf = (m) => plans.find((p) => p.id === m.plan) || plans[0] || { name: "Membership", monthly: 0 };
  const sessionsOn = (date) =>
    ((cfg.schedule || {})[DAY_KEYS[parse(date).getDay()]] || []).map((s) => ({
      ...s,
      key: `${date}|${s.time}`,
      date,
      name: (programs[s.program] || {}).name || s.program,
      capacity: (programs[s.program] || {}).capacity || 10,
    }));

  /* ---------- Sample data ---------- */
  function seeded(seed) {
    return () => {
      seed |= 0;
      seed = (seed + 0x6d2b79f5) | 0;
      let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  const FIRST = ["Aarav", "Ananya", "Rohan", "Priyanka", "Kabir", "Sneha", "Arjun", "Ishita", "Vikram", "Neha", "Aditya", "Meghna", "Siddharth", "Riya", "Karan", "Tanvi", "Nikhil", "Pooja", "Rahul", "Shreya", "Varun", "Kavya", "Farhan", "Zoya"];
  const LAST = ["Sharma", "Iyer", "Mehta", "Das", "Singh", "Kulkarni", "Reddy", "Banerjee", "Joshi", "Kapoor", "Rao", "Pillai", "Jain", "Chatterjee", "Malhotra", "Desai", "Verma", "Nair", "Gupta", "Ghosh", "Bhat", "Menon", "Qureshi", "Khan"];
  const NAMES = Array.from({ length: 44 }, (_, i) => `${FIRST[i % 24]} ${LAST[(i * 7 + Math.floor(i / 24) * 5) % 24]}`);

  function makeData() {
    const rnd = seeded(20261130);
    const pick = (arr) => arr[Math.floor(rnd() * arr.length)];
    const t0 = today();
    const trainers = (cfg.coaches || []).map((c, i) => {
      const first = c.name.split(" ")[0];
      return {
        id: first.toLowerCase(),
        first,
        name: c.name,
        role: c.role,
        email: `${first.toLowerCase()}@${DOMAIN}`,
        password: PASSWORD,
        phone: `+91 90000 2${pad(i + 10)}${pad(i * 7 + 11)}`,
        canLogin: true,
        color: ["red", "blue", "yellow", "green"][i % 4],
      };
    });
    const members = NAMES.map((name, i) => {
      const r = rnd();
      // Spread fee dates so the demo has overdue, due-soon and paid members.
      const dueIn = i % 9 === 0 ? -Math.ceil(rnd() * 12) : i % 5 === 0 ? Math.ceil(rnd() * 6) : 8 + Math.floor(rnd() * 20);
      return {
        id: "m" + (i + 1),
        name,
        phone: `+91 90000 1${pad(i + 10)}${pad(Math.floor(rnd() * 90) + 10)}`,
        plan: plans[r < 0.25 ? 0 : r < 0.6 ? 1 : Math.min(2, plans.length - 1)]?.id || "p0",
        trainer: trainers.length ? trainers[i % trainers.length].id : "",
        joined: addDays(t0, -(30 + Math.floor(rnd() * 360))),
        due: addDays(t0, dueIn),
        status: i === 7 || i === 19 ? "paused" : "active",
      };
    });
    const payments = [];
    members.forEach((m) => {
      const n = 2 + Math.floor(rnd() * 2);
      for (let k = 1; k <= n; k++) {
        const date = addDays(m.due, -30 * k);
        if (date > t0 || date < m.joined) continue;
        payments.push({ id: uid(), member: m.id, amount: planOf(m).monthly, date, method: pick(["UPI", "UPI", "Cash", "Card"]) });
      }
    });
    // Each member trains about as often as their plan allows, mostly in
    // their own trainer's classes, and classes never go over capacity.
    const attendance = {};
    const active = members.filter((m) => m.status === "active");
    const perWeek = { p0: 2, p1: 2, p2: 4 };
    for (let back = 21; back >= 0; back--) {
      const date = addDays(t0, -back);
      const sessions = sessionsOn(date).filter((s) => !(back === 0 && toMinutes(s.time) > nowMinutes()));
      if (!sessions.length) continue;
      active.forEach((m) => {
        if (rnd() > (perWeek[m.plan] || 3) / 6) return;
        const own = sessions.filter((s) => s.coach.toLowerCase() === m.trainer);
        const shuffle = (arr) => arr.slice().sort(() => rnd() - 0.5);
        const order = shuffle(rnd() < 0.7 && own.length ? own : sessions).concat(shuffle(sessions));
        const s = order.find((x) => (attendance[x.key] || []).length < x.capacity);
        if (s) (attendance[s.key] = attendance[s.key] || []).push(m.id);
      });
    }
    // A couple of members who have gone quiet, for the "we miss you" demo.
    ["m4", "m11", "m23"].forEach((id) =>
      Object.keys(attendance).forEach((k) => {
        if (k.split("|")[0] > addDays(t0, -16)) attendance[k] = attendance[k].filter((x) => x !== id);
      }),
    );
    const reminders = [
      { id: uid(), member: members[0].id, kind: "Fee overdue", at: addDays(t0, -2), by: "Owner" },
      { id: uid(), member: members[3].id, kind: "We miss you", at: addDays(t0, -1), by: trainers[0]?.first || "Owner" },
    ];
    return { v: 2, trainers, members, payments, attendance, reminders };
  }

  let db = store.get(DATA_KEY);
  if (!db || db.v !== 2) {
    db = makeData();
    store.set(DATA_KEY, db);
  }
  const save = () => store.set(DATA_KEY, db);

  /* ---------- Derived facts ---------- */
  const memberById = (id) => db.members.find((m) => m.id === id);
  const trainerById = (id) => db.trainers.find((t) => t.id === id);
  function feeStatus(m) {
    if (m.status === "paused") return "paused";
    const d = daysBetween(today(), m.due);
    return d < 0 ? "overdue" : d <= 7 ? "due" : "paid";
  }
  const FEE_LABEL = { overdue: "Overdue", due: "Due soon", paid: "Paid", paused: "Paused" };
  function visits(m) {
    return Object.keys(db.attendance)
      .filter((k) => db.attendance[k].includes(m.id))
      .map((k) => k.split("|")[0])
      .sort();
  }
  function lastVisit(m) {
    const v = visits(m);
    return v[v.length - 1] || null;
  }
  const visitsSince = (m, days) => visits(m).filter((d) => d >= addDays(today(), -days)).length;
  // New joiners get two weeks before they count as inactive.
  const isInactive = (m) =>
    m.status === "active" && daysBetween(m.joined, today()) >= 14 && (!lastVisit(m) || daysBetween(lastVisit(m), today()) >= 14);
  // The message that fits a member best right now.
  const kindFor = (m) => {
    const fs = feeStatus(m);
    if (isOwner() && fs === "overdue") return "Fee overdue";
    if (isOwner() && fs === "due") return "Fee due";
    return isInactive(m) ? "We miss you" : "Custom";
  };
  const checkInsOn = (date) =>
    new Set(Object.keys(db.attendance).filter((k) => k.startsWith(date + "|")).flatMap((k) => db.attendance[k])).size;
  const sessionsFor = (date, trainer) => sessionsOn(date).filter((s) => !trainer || s.coach.toLowerCase() === trainer.id);
  const monthKey = (s) => s.slice(0, 7);

  /* ---------- Session ---------- */
  let user = store.get(SESSION_KEY);
  function accountFor(email, password) {
    const e = String(email).trim().toLowerCase();
    if (e === `owner@${DOMAIN}` && password === PASSWORD) return { role: "owner", name: "Owner", first: "Owner" };
    const t = db.trainers.find((x) => x.email.toLowerCase() === e);
    if (t && t.password === password) return t.canLogin ? { role: "trainer", id: t.id, name: t.name, first: t.first } : "blocked";
    return null;
  }
  const isOwner = () => user && user.role === "owner";
  const me = () => (user && user.role === "trainer" ? trainerById(user.id) : null);

  /* ---------- Icons ---------- */
  const ICON = {
    home: '<path d="M3 10.5 12 3l9 7.5V21h-6v-6H9v6H3z"/>',
    users: '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c.8-3.6 3.4-5.5 6.5-5.5s5.7 1.9 6.5 5.5"/><circle cx="17" cy="9" r="2.5"/><path d="M16.5 14.6c2.5.3 4.2 2 5 4.9"/>',
    check: '<rect x="3" y="4" width="18" height="17" rx="2"/><path d="M3 9h18M8 2v4M16 2v4M8.5 15l2.5 2.5 4.5-5"/>',
    rupee: '<path d="M6 4h12M6 9h12M14 4c3 0 3 10-6 10l8 7"/>',
    chat: '<path d="M4 20l1.3-3.9A8 8 0 1 1 8.6 19z"/><path d="M9 10h6M9 13.5h4"/>',
    coach: '<circle cx="12" cy="6.5" r="3.5"/><path d="M5 21c.8-4.5 3.5-7 7-7s6.2 2.5 7 7M8 17h8"/>',
    out: '<path d="M14 4h5v16h-5M10 8l-4 4 4 4M6 12h10"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    search: '<circle cx="11" cy="11" r="6.5"/><path d="m16 16 4.5 4.5"/>',
    wa: '<path d="M4 20l1.2-3.6A8 8 0 1 1 8.4 19L4 20z"/><path d="M9.2 8.6c.3-.6.6-.6.9-.6h.5c.2 0 .4.1.5.4l.7 1.6c.1.2 0 .5-.1.6l-.5.6c-.1.1-.1.3 0 .5.4.8 1.2 1.6 2.1 2.1.2.1.4.1.5 0l.6-.6c.2-.2.4-.2.6-.1l1.6.7c.3.1.4.3.4.5v.5c0 .3-.1.6-.6.9-.6.4-1.5.5-2.6.1-2.1-.8-3.9-2.6-4.7-4.6-.4-1.2-.3-2 .1-2.6z" fill="currentColor" stroke="none"/>',
    x: '<path d="M6 6l12 12M18 6 6 18"/>',
    menu: '<path d="M4 7h16M4 12h16M4 17h16"/>',
    reset: '<path d="M4 12a8 8 0 1 0 2.3-5.7M4 4v4h4"/>',
  };
  const icon = (n, size = 18) =>
    `<svg class="ic" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICON[n]}</svg>`;
  const badge = (status) => `<span class="badge b-${status}">${FEE_LABEL[status]}</span>`;
  const avatar = (name, color = "ink", size = "") =>
    `<span class="av av-${color} ${size}" aria-hidden="true">${esc(initials(name))}</span>`;

  /* ---------- UI helpers ---------- */
  let toastTimer;
  function toast(msg) {
    const t = $("#toast");
    t.textContent = msg;
    t.classList.add("on");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => t.classList.remove("on"), 2600);
  }
  const dlg = $("#dlg");
  function openDialog(title, body, onMount) {
    dlg.innerHTML = `<div class="dlg-top"><h2 id="dlg-h">${title}</h2><button type="button" class="icon-btn" data-close aria-label="Close">${icon("x")}</button></div><div class="dlg-in">${body}</div>`;
    if (!dlg.open) dlg.showModal();
    if (onMount) onMount(dlg);
  }
  dlg.addEventListener("click", (e) => {
    if (e.target === dlg || e.target.closest("[data-close]")) dlg.close();
  });

  /* ---------- Login ---------- */
  function renderLogin(error = "") {
    const trainer = db.trainers.find((t) => t.canLogin) || db.trainers[0];
    $("#app").innerHTML = `
      <main class="login">
        <section class="login-art dark">
          <a class="brand" href="index.html">${brandMark()}<span>${esc(GYM)}</span></a>
          <div>
            <p class="eyebrow">Staff panel</p>
            <h1>Run the gym from one screen.</h1>
            <ul class="login-points">
              <li>${icon("check")} Take attendance for every class</li>
              <li>${icon("rupee")} Track fees, dues and payments</li>
              <li>${icon("wa")} Send WhatsApp reminders in a tap</li>
              <li>${icon("coach")} Give each trainer their own login</li>
            </ul>
          </div>
          <a class="back" href="index.html">← Back to the website</a>
        </section>
        <section class="login-form">
          <form id="login" novalidate>
            <h2>Sign in</h2>
            <p class="muted">Owners see everything. Trainers see their own classes and members.</p>
            <label class="fl">Email<input name="email" type="email" autocomplete="username" required></label>
            <label class="fl">Password<input name="password" type="password" autocomplete="current-password" required></label>
            <p class="err" role="alert">${esc(error)}</p>
            <button class="btn btn-ink wide" type="submit">Sign in</button>
          </form>
          <div class="demo-acc">
            <p><b>Demo accounts</b> · password <code>${PASSWORD}</code></p>
            <button type="button" class="acc" data-acc="owner@${DOMAIN}">${avatar("Owner", "ink")}<span><b>Gym owner</b><small>owner@${DOMAIN}</small></span><em>Use</em></button>
            ${trainer ? `<button type="button" class="acc" data-acc="${esc(trainer.email)}">${avatar(trainer.name, trainer.color)}<span><b>${esc(trainer.name)} · trainer</b><small>${esc(trainer.email)}</small></span><em>Use</em></button>` : ""}
            <p class="tiny">This is a demo. Sample data stays in your browser and nothing is sent anywhere.</p>
          </div>
        </section>
      </main>`;
    const form = $("#login");
    $$("[data-acc]").forEach((b) =>
      b.addEventListener("click", () => {
        form.email.value = b.dataset.acc;
        form.password.value = PASSWORD;
        form.requestSubmit();
      }),
    );
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const acc = accountFor(form.email.value, form.password.value);
      if (acc === "blocked") return renderLogin("This trainer's login has been switched off by the owner.");
      if (!acc) return renderLogin("That email and password don't match a demo account.");
      user = acc;
      store.set(SESSION_KEY, user);
      location.hash = isOwner() ? "#/dashboard" : "#/today";
      renderApp();
    });
  }
  const brandMark = () =>
    `<svg class="brand-mark" width="28" height="28" viewBox="0 0 48 48" aria-hidden="true"><circle class="o" cx="24" cy="24" r="22.5"/><circle class="i" cx="24" cy="24" r="14"/><circle class="h" cx="24" cy="24" r="5"/></svg>`;

  /* ---------- Shell ---------- */
  const OWNER_NAV = [
    ["dashboard", "Dashboard", "home"],
    ["members", "Members", "users"],
    ["attendance", "Attendance", "check"],
    ["payments", "Payments", "rupee"],
    ["reminders", "Reminders", "chat"],
    ["trainers", "Trainers", "coach"],
  ];
  const TRAINER_NAV = [
    ["today", "My classes", "check"],
    ["members", "My members", "users"],
    ["reminders", "Reminders", "chat"],
  ];
  const route = () => {
    const [path, query] = location.hash.replace(/^#\/?/, "").split("?");
    return { path: path || (isOwner() ? "dashboard" : "today"), q: new URLSearchParams(query || "") };
  };

  function renderApp() {
    if (!user) return renderLogin();
    if (user.role === "trainer" && !me()) {
      user = null;
      store.del(SESSION_KEY);
      return renderLogin();
    }
    const nav = isOwner() ? OWNER_NAV : TRAINER_NAV;
    const { path } = route();
    const allowed = nav.some(([p]) => p === path) ? path : nav[0][0];
    const who = isOwner() ? { name: "Gym owner", color: "ink", sub: "Owner" } : { name: me().name, color: me().color, sub: me().role };
    $("#app").innerHTML = `
      <div class="shell">
        <aside class="side dark">
          <a class="brand" href="index.html">${brandMark()}<span>${esc(GYM)}</span></a>
          <nav class="snav" aria-label="Staff panel">
            ${nav.map(([p, label, ic]) => `<a href="#/${p}" ${p === allowed ? 'aria-current="page"' : ""}>${icon(ic)}<span>${label}</span></a>`).join("")}
          </nav>
          <div class="me">
            ${avatar(who.name, who.color)}
            <span><b>${esc(who.name)}</b><small>${esc(who.sub)}</small></span>
            <button type="button" class="icon-btn" data-logout aria-label="Sign out" title="Sign out">${icon("out")}</button>
          </div>
        </aside>
        <div class="main">
          <div class="demo-bar">
            <span><b>Demo</b> · sample data, saved only in this browser</span>
            <button type="button" class="text-link" data-reset>${icon("reset", 14)} Reset demo</button>
          </div>
          <div class="page" id="page"></div>
        </div>
      </div>`;
    $("[data-logout]").addEventListener("click", () => {
      user = null;
      store.del(SESSION_KEY);
      location.hash = "";
      renderLogin();
    });
    $("[data-reset]").addEventListener("click", () => {
      if (!confirm("Reset the demo? Your changes to the sample data will be lost.")) return;
      db = makeData();
      save();
      renderPage();
      toast("Demo data reset");
    });
    renderPage();
  }

  function renderPage() {
    const { path, q } = route();
    const nav = isOwner() ? OWNER_NAV : TRAINER_NAV;
    const p = nav.some(([x]) => x === path) ? path : nav[0][0];
    $$(".snav a").forEach((a) => a.toggleAttribute("aria-current", a.getAttribute("href") === "#/" + p));
    const page = $("#page");
    page.innerHTML = VIEWS[p](q);
    page.scrollTop = 0;
    (BIND[p] || (() => {}))(page, q);
  }
  addEventListener("hashchange", () => (user ? renderPage() : renderLogin()));

  /* ---------- Shared pieces ---------- */
  const head = (title, sub, actions = "") =>
    `<header class="ph"><div><h1>${title}</h1>${sub ? `<p class="muted">${sub}</p>` : ""}</div>${actions}</header>`;
  const stat = (label, value, note = "", tone = "") =>
    `<div class="stat ${tone}"><p>${label}</p><b>${value}</b>${note ? `<small>${note}</small>` : ""}</div>`;
  const waBtn = (m, kind, label = "WhatsApp") =>
    `<button type="button" class="btn-sm wa" data-remind="${m.id}" data-kind="${kind}">${icon("wa", 16)} ${label}</button>`;
  const empty = (text) => `<p class="empty">${text}</p>`;

  /* ---------- Reminder templates ---------- */
  const TEMPLATES = {
    "Fee due": "Hi {name}, a quick reminder from {gym}: your {plan} fee of {amount} is due on {due}. You can pay by UPI or at the front desk. Thank you!",
    "Fee overdue": "Hi {name}, your {plan} fee of {amount} was due on {due}. Please pay when you can so your training carries on without a break. Reply here if you need help. – {gym}",
    "We miss you": "Hi {name}, we haven't seen you at {gym} for a while! {trainer} has kept a spot for you this week. Shall we book you in?",
    "Class reminder": "Hi {name}, see you at {class} tomorrow at {time} with {coach}. Reply if you can't make it so we can give your spot to someone else. – {gym}",
    Custom: "Hi {name}, ",
  };
  function fill(text, m, extra = {}) {
    const t = trainerById(m.trainer);
    const vals = {
      name: m.name.split(" ")[0],
      gym: GYM,
      plan: planOf(m).name,
      amount: money(planOf(m).monthly),
      due: fmtDate(m.due),
      trainer: t ? t.first : "your coach",
      ...extra,
    };
    return text.replace(/\{(\w+)\}/g, (all, k) => (k in vals ? vals[k] : all));
  }
  function logReminder(m, kind) {
    db.reminders.unshift({ id: uid(), member: m.id, kind, at: today(), by: user.first });
    save();
  }
  // One-member compose box, used from every list.
  function composeFor(id, kind) {
    const m = memberById(id);
    if (!m) return;
    const text = fill(TEMPLATES[kind] || TEMPLATES.Custom, m);
    openDialog(
      `Message ${esc(m.name.split(" ")[0])}`,
      `<label class="fl">Template<select id="c-kind">${Object.keys(TEMPLATES)
        .filter((k) => isOwner() || !k.startsWith("Fee"))
        .filter((k) => k !== "Class reminder")
        .map((k) => `<option ${k === kind ? "selected" : ""}>${k}</option>`)
        .join("")}</select></label>
       <label class="fl">Message<textarea id="c-text" rows="5">${esc(text)}</textarea></label>
       <p class="tiny">To ${esc(m.name)} · ${esc(m.phone)}${m.phone.startsWith("+91 90000") ? " (demo number)" : ""}</p>
       <div class="dlg-actions"><button type="button" class="btn btn-line" data-close>Cancel</button><a class="btn btn-wa" id="c-send" target="_blank" rel="noopener noreferrer">${icon("wa")} Send on WhatsApp</a></div>`,
      (d) => {
        const sel = $("#c-kind", d),
          ta = $("#c-text", d),
          send = $("#c-send", d);
        const sync = () => (send.href = waLink(m.phone, ta.value));
        sel.addEventListener("change", () => {
          ta.value = fill(TEMPLATES[sel.value], m);
          sync();
        });
        ta.addEventListener("input", sync);
        sync();
        send.addEventListener("click", () => {
          logReminder(m, sel.value);
          dlg.close();
          toast(`WhatsApp opened for ${m.name.split(" ")[0]}`);
          if (route().path === "reminders") renderPage();
        });
      },
    );
  }

  function recordPayment(id) {
    const m = memberById(id);
    openDialog(
      "Record a payment",
      `<form id="pay" class="stack">
        <label class="fl">Member<select name="member">${db.members
          .map((x) => `<option value="${x.id}" ${x.id === (m && m.id) ? "selected" : ""}>${esc(x.name)}</option>`)
          .join("")}</select></label>
        <div class="row2">
          <label class="fl">Amount (₹)<input name="amount" type="number" min="1" step="1" required></label>
          <label class="fl">Date<input name="date" type="date" max="${today()}" value="${today()}" required></label>
        </div>
        <fieldset class="fl"><legend>Paid by</legend><div class="seg">${["UPI", "Cash", "Card"]
          .map((x, i) => `<label><input type="radio" name="method" value="${x}" ${i ? "" : "checked"}><span>${x}</span></label>`)
          .join("")}</div></fieldset>
        <p class="tiny" id="pay-note"></p>
        <div class="dlg-actions"><button type="button" class="btn btn-line" data-close>Cancel</button><button class="btn btn-ink" type="submit">Save payment</button></div>
      </form>`,
      (d) => {
        const f = $("#pay", d);
        const sync = () => {
          const x = memberById(f.member.value);
          f.amount.value = planOf(x).monthly;
          $("#pay-note", d).textContent = `${planOf(x).name} plan · fee was due ${fmtDate(x.due)}. The next due date moves forward a month.`;
        };
        f.member.addEventListener("change", sync);
        sync();
        f.addEventListener("submit", (e) => {
          e.preventDefault();
          const x = memberById(f.member.value);
          db.payments.unshift({ id: uid(), member: x.id, amount: Number(f.amount.value), date: f.date.value, method: f.method.value });
          let next = addDays(x.due, 30);
          if (next < today()) next = addDays(today(), 30);
          x.due = next;
          save();
          dlg.close();
          toast(`${money(f.amount.value)} recorded for ${x.name.split(" ")[0]}`);
          renderPage();
        });
      },
    );
  }

  function memberDialog(id) {
    const m = memberById(id);
    if (!m) return;
    const t = trainerById(m.trainer);
    const days = Array.from({ length: 28 }, (_, i) => addDays(today(), i - 27));
    const seen = new Set(visits(m));
    const pays = db.payments.filter((p) => p.member === m.id).sort((a, b) => (a.date < b.date ? 1 : -1));
    const fs = feeStatus(m);
    openDialog(
      esc(m.name),
      `<div class="mhead">${avatar(m.name, t ? t.color : "ink", "lg")}<div><p>${esc(planOf(m).name)} · ${esc(m.phone)}</p><p class="muted">Member since ${fmtDate(m.joined)} · Trainer: ${t ? esc(t.name) : "none"}</p></div>${badge(fs)}</div>
       <div class="stats3">${stat("Visits, 30 days", visitsSince(m, 30))}${stat("Last visit", lastVisit(m) ? fmtDate(lastVisit(m)) : "—")}${stat("Next fee", fmtDate(m.due), money(planOf(m).monthly))}</div>
       <h3 class="sub">Last 4 weeks</h3>
       <div class="dots" aria-label="${seen.size} visits in the last 4 weeks">${days.map((d) => `<i class="${seen.has(d) ? "on" : ""}" title="${fmtDay(d)}"></i>`).join("")}</div>
       ${isOwner() ? `<h3 class="sub">Payments</h3>${pays.length ? `<ul class="plist">${pays.slice(0, 4).map((p) => `<li><span>${fmtDate(p.date)} · ${p.method}</span><b>${money(p.amount)}</b></li>`).join("")}</ul>` : empty("No payments yet.")}` : ""}
       ${isOwner() ? `<div class="row2 mt"><label class="fl">Plan<select id="m-plan">${plans.map((p) => `<option value="${p.id}" ${p.id === m.plan ? "selected" : ""}>${esc(p.name)} · ${money(p.monthly)}</option>`).join("")}</select></label><label class="fl">Trainer<select id="m-trainer"><option value="">None</option>${db.trainers.map((x) => `<option value="${x.id}" ${x.id === m.trainer ? "selected" : ""}>${esc(x.name)}</option>`).join("")}</select></label></div>` : ""}
       <div class="dlg-actions wrap-actions">
         ${isOwner() ? `<button type="button" class="btn btn-line" data-pause>${m.status === "paused" ? "Resume membership" : "Pause membership"}</button><button type="button" class="btn btn-line" data-mpay>Record payment</button>` : ""}
         <button type="button" class="btn btn-wa" data-msg>${icon("wa")} Message</button>
       </div>`,
      (d) => {
        $("[data-msg]", d).addEventListener("click", () => composeFor(m.id, kindFor(m)));
        if (!isOwner()) return;
        $("[data-mpay]", d).addEventListener("click", () => recordPayment(m.id));
        $("[data-pause]", d).addEventListener("click", () => {
          m.status = m.status === "paused" ? "active" : "paused";
          save();
          dlg.close();
          toast(m.status === "paused" ? `${m.name} paused` : `${m.name} resumed`);
          renderPage();
        });
        $("#m-plan", d).addEventListener("change", (e) => {
          m.plan = e.target.value;
          save();
          toast("Plan updated");
          renderPage();
        });
        $("#m-trainer", d).addEventListener("change", (e) => {
          m.trainer = e.target.value;
          save();
          toast("Trainer updated");
          renderPage();
        });
      },
    );
  }

  function addMember() {
    openDialog(
      "Add a member",
      `<form id="addm" class="stack">
        <label class="fl">Full name<input name="name" required autocomplete="off"></label>
        <label class="fl">WhatsApp number<input name="phone" type="tel" placeholder="+91 98765 43210" required></label>
        <div class="row2">
          <label class="fl">Plan<select name="plan">${plans.map((p) => `<option value="${p.id}">${esc(p.name)} · ${money(p.monthly)}</option>`).join("")}</select></label>
          <label class="fl">Trainer<select name="trainer">${db.trainers.map((t) => `<option value="${t.id}">${esc(t.name)}</option>`).join("")}</select></label>
        </div>
        <label class="check"><input type="checkbox" name="paid" checked> First month paid today</label>
        <p class="err" role="alert"></p>
        <div class="dlg-actions"><button type="button" class="btn btn-line" data-close>Cancel</button><button class="btn btn-ink" type="submit">Add member</button></div>
      </form>`,
      (d) => {
        const f = $("#addm", d);
        f.addEventListener("submit", (e) => {
          e.preventDefault();
          if (f.name.value.trim().length < 2 || digits(f.phone.value).length < 10) {
            $(".err", d).textContent = "Add a name and a 10-digit phone number.";
            return;
          }
          const m = {
            id: "m" + uid(),
            name: f.name.value.trim(),
            phone: f.phone.value.trim(),
            plan: f.plan.value,
            trainer: f.trainer.value,
            joined: today(),
            due: f.paid.checked ? addDays(today(), 30) : today(),
            status: "active",
          };
          db.members.unshift(m);
          if (f.paid.checked) db.payments.unshift({ id: uid(), member: m.id, amount: planOf(m).monthly, date: today(), method: "UPI" });
          save();
          dlg.close();
          toast(`${m.name} added`);
          renderPage();
        });
      },
    );
  }

  /* ---------- Attendance roster (owner and trainer) ---------- */
  function rosterHTML(date, sessions, key) {
    if (!sessions.length) return empty("No classes on this day.");
    const s = sessions.find((x) => x.key === key) || sessions[0];
    const present = new Set(db.attendance[s.key] || []);
    const future = date === today() && toMinutes(s.time) > nowMinutes() + 30;
    // Checked-in members first, so staff can see who is here at a glance.
    const list = db.members.filter((m) => m.status === "active").sort((a, b) => present.has(b.id) - present.has(a.id) || a.name.localeCompare(b.name));
    return `
      <div class="tabs" role="tablist" aria-label="Classes">
        ${sessions.map((x) => `<button type="button" role="tab" class="tab" data-session="${x.key}" aria-selected="${x.key === s.key}"><b>${fmtTime(x.time)}</b><span>${esc(x.name)} · ${esc(x.coach)}</span><em>${(db.attendance[x.key] || []).length}/${x.capacity}</em></button>`).join("")}
      </div>
      <div class="card roster" data-key="${s.key}">
        <div class="roster-top">
          <div><h2>${esc(s.name)}</h2><p class="muted">${fmtDay(date)} · ${fmtTime(s.time)} · Coach ${esc(s.coach)}</p></div>
          <div class="count-pill ${present.size > s.capacity ? "over" : ""}"><b id="r-count">${present.size}</b> / ${s.capacity} present</div>
        </div>
        ${future ? `<p class="note">This class hasn't started yet. You can still check members in early.</p>` : ""}
        <label class="search-box">${icon("search", 16)}<input type="search" id="r-search" placeholder="Find a member" autocomplete="off"></label>
        <ul class="rlist">${list
          .map((m) => {
            const t = trainerById(m.trainer);
            return `<li data-name="${esc(m.name.toLowerCase())}"><label class="ritem"><input type="checkbox" data-mid="${m.id}" ${present.has(m.id) ? "checked" : ""}>${avatar(m.name, t ? t.color : "ink", "sm")}<span><b>${esc(m.name)}</b><small>${esc(planOf(m).name)}${feeStatus(m) === "overdue" && isOwner() ? ' · <em class="red">fee overdue</em>' : ""}</small></span><i class="tick" aria-hidden="true"></i></label></li>`;
          })
          .join("")}</ul>
        <div class="roster-foot"><button type="button" class="text-link" data-clear>Clear all</button><span class="tiny">Changes save as you tap.</span></div>
      </div>`;
  }
  function bindRoster(page, rerender) {
    $$("[data-session]", page).forEach((b) => b.addEventListener("click", () => rerender(b.dataset.session)));
    const box = $(".roster", page);
    if (!box) return;
    const key = box.dataset.key;
    const update = () => {
      db.attendance[key] = $$("[data-mid]", box)
        .filter((c) => c.checked)
        .map((c) => c.dataset.mid);
      save();
      $("#r-count", box).textContent = db.attendance[key].length;
      const tab = $(`[data-session="${key}"] em`, page);
      if (tab) tab.textContent = tab.textContent.replace(/^\d+/, db.attendance[key].length);
    };
    box.addEventListener("change", (e) => {
      if (!e.target.matches("[data-mid]")) return;
      update();
      const m = memberById(e.target.dataset.mid);
      toast(e.target.checked ? `${m.name.split(" ")[0]} checked in` : `${m.name.split(" ")[0]} removed`);
    });
    $("#r-search", box).addEventListener("input", (e) => {
      const q = e.target.value.trim().toLowerCase();
      $$(".rlist li", box).forEach((li) => (li.hidden = q && !li.dataset.name.includes(q)));
    });
    $("[data-clear]", box).addEventListener("click", () => {
      $$("[data-mid]", box).forEach((c) => (c.checked = false));
      update();
      toast("Attendance cleared");
    });
  }

  /* ---------- Views ---------- */
  const VIEWS = {};
  const BIND = {};

  VIEWS.dashboard = () => {
    const t = today();
    const active = db.members.filter((m) => m.status === "active");
    const collected = db.payments.filter((p) => monthKey(p.date) === monthKey(t)).reduce((s, p) => s + p.amount, 0);
    const owed = db.members.filter((m) => ["overdue", "due"].includes(feeStatus(m)));
    const overdue = db.members.filter((m) => feeStatus(m) === "overdue");
    const quiet = active.filter(isInactive);
    const days = Array.from({ length: 14 }, (_, i) => addDays(t, i - 13));
    const counts = days.map(checkInsOn);
    const max = Math.max(1, ...counts);
    const sessions = sessionsOn(t);
    return `${head(`Good ${new Date().getHours() < 12 ? "morning" : new Date().getHours() < 17 ? "afternoon" : "evening"}`, `${fmtDay(t)} at ${esc(GYM)}`, `<button type="button" class="btn btn-ink" data-add>${icon("plus")} Add member</button>`)}
      <div class="stats">
        ${stat("Active members", active.length, `${db.members.length - active.length} paused`)}
        ${stat("Checked in today", checkInsOn(t), `${sessions.length} classes today`)}
        ${stat("Collected this month", money(collected), `${db.payments.filter((p) => monthKey(p.date) === monthKey(t)).length} payments`, "good")}
        ${stat("Fees pending", money(owed.reduce((s, m) => s + planOf(m).monthly, 0)), `${overdue.length} overdue`, overdue.length ? "warn" : "")}
      </div>
      <div class="grid2">
        <section class="card">
          <div class="card-h"><h2>Today's classes</h2><a href="#/attendance" class="text-link">Attendance →</a></div>
          ${sessions.length ? `<ul class="clist">${sessions.map((s) => {
            const n = (db.attendance[s.key] || []).length;
            const done = toMinutes(s.time) <= nowMinutes();
            return `<li><b class="time">${fmtTime(s.time)}</b><span><b>${esc(s.name)}</b><small>Coach ${esc(s.coach)}</small></span><span class="bar" style="--p:${Math.min(100, (n / s.capacity) * 100)}%"><i></i></span><em>${done ? `${n}/${s.capacity}` : "Later"}</em><a class="btn-sm" href="#/attendance?s=${encodeURIComponent(s.key)}">Mark</a></li>`;
          }).join("")}</ul>` : empty("No classes today.")}
        </section>
        <section class="card">
          <div class="card-h"><h2>Check-ins, last 14 days</h2></div>
          <div class="chart" role="img" aria-label="Daily check-ins for the last 14 days, up to ${max} a day">
            ${days.map((d, i) => `<div class="col"><span style="--h:${(counts[i] / max) * 100}%" title="${fmtDay(d)}: ${counts[i]}"><i>${counts[i] || ""}</i></span><small>${parse(d).toLocaleDateString("en-IN", { weekday: "narrow" })}</small></div>`).join("")}
          </div>
        </section>
        <section class="card">
          <div class="card-h"><h2>Fees overdue</h2><a href="#/payments" class="text-link">Payments →</a></div>
          ${overdue.length ? `<ul class="mlist">${overdue.map((m) => `<li><button type="button" class="mrow" data-member="${m.id}">${avatar(m.name, (trainerById(m.trainer) || {}).color)}<span><b>${esc(m.name)}</b><small>${money(planOf(m).monthly)} · ${daysBetween(m.due, t)} days late</small></span></button>${waBtn(m, "Fee overdue", "Remind")}</li>`).join("")}</ul>` : empty("Everyone is paid up.")}
        </section>
        <section class="card">
          <div class="card-h"><h2>Haven't visited in 2 weeks</h2><a href="#/reminders?a=inactive" class="text-link">Message all →</a></div>
          ${quiet.length ? `<ul class="mlist">${quiet.map((m) => `<li><button type="button" class="mrow" data-member="${m.id}">${avatar(m.name, (trainerById(m.trainer) || {}).color)}<span><b>${esc(m.name)}</b><small>Last visit ${lastVisit(m) ? fmtDate(lastVisit(m)) : "never"}</small></span></button>${waBtn(m, "We miss you", "Check in")}</li>`).join("")}</ul>` : empty("Everyone has trained recently.")}
        </section>
      </div>`;
  };

  const MEMBER_FILTERS = [
    ["all", "All"],
    ["overdue", "Fee overdue"],
    ["due", "Due this week"],
    ["inactive", "Inactive"],
    ["paused", "Paused"],
  ];
  VIEWS.members = (q) => {
    const filter = q.get("f") || "all";
    const mine = me();
    let list = db.members.slice();
    if (mine) list = list.filter((m) => m.trainer === mine.id);
    const counts = Object.fromEntries(
      MEMBER_FILTERS.map(([k]) => [k, list.filter((m) => (k === "all" ? true : k === "inactive" ? isInactive(m) : feeStatus(m) === k)).length]),
    );
    const filters = mine ? MEMBER_FILTERS.filter(([k]) => ["all", "inactive"].includes(k)) : MEMBER_FILTERS;
    return `${head(mine ? "My members" : "Members", mine ? `Members who train with you · ${list.length}` : `${db.members.length} members`, isOwner() ? `<button type="button" class="btn btn-ink" data-add>${icon("plus")} Add member</button>` : "")}
      <div class="toolbar">
        <label class="search-box">${icon("search", 16)}<input type="search" id="m-search" placeholder="Search by name or number" autocomplete="off"></label>
        <div class="chips" role="group" aria-label="Filter members">${filters.map(([k, label]) => `<a class="chip" href="#/members?f=${k}" aria-pressed="${k === filter}">${label} <small>${counts[k]}</small></a>`).join("")}</div>
      </div>
      <div class="card flush">
        <table class="tbl">
          <thead><tr><th>Member</th><th>Plan</th>${isOwner() ? "<th>Trainer</th>" : "<th>Visits, 30 days</th>"}<th>Last visit</th>${isOwner() ? "<th>Fees</th>" : ""}<th><span class="vh">Actions</span></th></tr></thead>
          <tbody id="m-rows">${list
            .filter((m) => (filter === "all" ? true : filter === "inactive" ? isInactive(m) : feeStatus(m) === filter))
            .map((m) => {
              const t = trainerById(m.trainer);
              const fs = feeStatus(m);
              const lv = lastVisit(m);
              return `<tr data-search="${esc((m.name + " " + digits(m.phone)).toLowerCase())}">
                <td><button type="button" class="mrow" data-member="${m.id}">${avatar(m.name, t ? t.color : "ink")}<span><b>${esc(m.name)}</b><small>${esc(m.phone)}</small></span></button></td>
                <td data-label="Plan">${esc(planOf(m).name)}</td>
                ${isOwner() ? `<td data-label="Trainer">${t ? esc(t.first) : "—"}</td>` : `<td data-label="Visits">${visitsSince(m, 30)}</td>`}
                <td data-label="Last visit" class="${lv && daysBetween(lv, today()) >= 14 ? "red" : ""}">${lv ? fmtDate(lv) : "Never"}</td>
                ${isOwner() ? `<td data-label="Fees">${badge(fs)}<small class="block">${fs === "paused" ? "" : (fs === "paid" ? "Next " : "Due ") + fmtDate(m.due)}</small></td>` : ""}
                <td class="act">${waBtn(m, kindFor(m), "")}</td>
              </tr>`;
            })
            .join("") || `<tr><td colspan="6">${empty("No members match.")}</td></tr>`}</tbody>
        </table>
      </div>`;
  };
  BIND.members = (page) => {
    $("#m-search", page).addEventListener("input", (e) => {
      const q = e.target.value.trim().toLowerCase();
      $$("#m-rows tr[data-search]", page).forEach((tr) => (tr.hidden = q && !tr.dataset.search.includes(q.replace(/\s/g, ""))));
    });
  };

  VIEWS.attendance = (q) => {
    const date = q.get("d") || (q.get("s") || "").split("|")[0] || today();
    const sessions = sessionsOn(date);
    return `${head("Attendance", "Pick a class and tap members as they arrive.", `<label class="date-pick">Date <input type="date" id="a-date" value="${date}" max="${today()}"></label>`)}
      <div id="roster-wrap">${rosterHTML(date, sessions, q.get("s"))}</div>`;
  };
  BIND.attendance = (page, q) => {
    const date = q.get("d") || (q.get("s") || "").split("|")[0] || today();
    $("#a-date", page).addEventListener("change", (e) => {
      if (e.target.value) location.hash = `#/attendance?d=${e.target.value}`;
    });
    bindRoster(page, (key) => (location.hash = `#/attendance?s=${encodeURIComponent(key)}`));
    void date;
  };

  VIEWS.today = (q) => {
    const t = me();
    const date = today();
    const sessions = sessionsFor(date, t);
    const week = Array.from({ length: 7 }, (_, i) => addDays(date, -i));
    const weekClasses = week.flatMap((d) => sessionsFor(d, t));
    const weekVisits = weekClasses.reduce((s, x) => s + (db.attendance[x.key] || []).length, 0);
    const mine = db.members.filter((m) => m.trainer === t.id);
    return `${head(`Hi ${esc(t.first)}`, `${fmtDay(date)} · ${sessions.length ? `${sessions.length} of your classes today` : "No classes for you today"}`)}
      <div class="stats">
        ${stat("Your classes this week", weekClasses.length)}
        ${stat("Check-ins in your classes", weekVisits, "last 7 days", "good")}
        ${stat("Your members", mine.length, `${mine.filter(isInactive).length} inactive`, mine.some(isInactive) ? "warn" : "")}
      </div>
      ${sessions.length ? `<div id="roster-wrap">${rosterHTML(date, sessions, q.get("s"))}</div>` : `<div class="card">${empty("Enjoy the day off. Your next classes show up here on the day.")}</div>`}`;
  };
  BIND.today = (page) => bindRoster(page, (key) => (location.hash = `#/today?s=${encodeURIComponent(key)}`));

  VIEWS.payments = (q) => {
    const t = today();
    const filter = q.get("f") || "dues";
    const month = db.payments.filter((p) => monthKey(p.date) === monthKey(t));
    const dues = db.members.filter((m) => ["overdue", "due"].includes(feeStatus(m))).sort((a, b) => (a.due < b.due ? -1 : 1));
    const last = db.payments.filter((p) => monthKey(p.date) === monthKey(addDays(t, -parse(t).getDate())));
    const byMethod = ["UPI", "Cash", "Card"].map((k) => [k, month.filter((p) => p.method === k).reduce((s, p) => s + p.amount, 0)]);
    const total = month.reduce((s, p) => s + p.amount, 0);
    return `${head("Payments", "Fees collected, what's due and who to remind.", `<button type="button" class="btn btn-ink" data-pay>${icon("plus")} Record payment</button>`)}
      <div class="stats">
        ${stat("Collected this month", money(total), `${month.length} payments`, "good")}
        ${stat("Last month", money(last.reduce((s, p) => s + p.amount, 0)), `${last.length} payments`)}
        ${stat("Due this week", money(dues.filter((m) => feeStatus(m) === "due").reduce((s, m) => s + planOf(m).monthly, 0)), `${dues.filter((m) => feeStatus(m) === "due").length} members`)}
        ${stat("Overdue", money(dues.filter((m) => feeStatus(m) === "overdue").reduce((s, m) => s + planOf(m).monthly, 0)), `${dues.filter((m) => feeStatus(m) === "overdue").length} members`, "warn")}
      </div>
      <div class="split-bar" aria-label="This month by payment method">${byMethod.map(([k, v]) => `<span class="sb-${k.toLowerCase()}" style="--w:${total ? (v / total) * 100 : 0}%"></span>`).join("")}</div>
      <p class="legend">${byMethod.map(([k, v]) => `<span><i class="sb-${k.toLowerCase()}"></i>${k} ${money(v)}</span>`).join("")}</p>
      <div class="chips" role="group" aria-label="Show"><a class="chip" href="#/payments?f=dues" aria-pressed="${filter === "dues"}">Dues <small>${dues.length}</small></a><a class="chip" href="#/payments?f=history" aria-pressed="${filter === "history"}">Payment history <small>${db.payments.length}</small></a></div>
      <div class="card flush">${
        filter === "dues"
          ? dues.length
            ? `<table class="tbl"><thead><tr><th>Member</th><th>Plan</th><th>Amount</th><th>Due</th><th><span class="vh">Actions</span></th></tr></thead><tbody>${dues
                .map(
                  (m) => `<tr><td><button type="button" class="mrow" data-member="${m.id}">${avatar(m.name, (trainerById(m.trainer) || {}).color)}<span><b>${esc(m.name)}</b><small>${esc(m.phone)}</small></span></button></td><td data-label="Plan">${esc(planOf(m).name)}</td><td data-label="Amount"><b>${money(planOf(m).monthly)}</b></td><td data-label="Due">${badge(feeStatus(m))}<small class="block">${fmtDate(m.due)}</small></td><td class="act">${waBtn(m, feeStatus(m) === "overdue" ? "Fee overdue" : "Fee due", "Remind")}<button type="button" class="btn-sm" data-pay="${m.id}">Paid</button></td></tr>`,
                )
                .join("")}</tbody></table>`
            : empty("No dues right now.")
          : `<table class="tbl"><thead><tr><th>Date</th><th>Member</th><th>Method</th><th>Amount</th></tr></thead><tbody>${db.payments
              .slice()
              .sort((a, b) => (a.date < b.date ? 1 : -1))
              .slice(0, 40)
              .map((p) => {
                const m = memberById(p.member);
                return `<tr><td>${fmtDate(p.date)}</td><td data-label="Member">${m ? esc(m.name) : "Former member"}</td><td data-label="Method">${p.method}</td><td data-label="Amount"><b>${money(p.amount)}</b></td></tr>`;
              })
              .join("")}</tbody></table>`
      }</div>`;
  };

  VIEWS.reminders = (q) => {
    const mine = me();
    const audiences = mine
      ? [["inactive", "My inactive members"], ["class", "My class tomorrow"], ["all", "All my members"]]
      : [["overdue", "Fees overdue"], ["due", "Fees due this week"], ["inactive", "Inactive 2+ weeks"], ["class", "A class tomorrow"], ["all", "All active members"]];
    const a = audiences.some(([k]) => k === q.get("a")) ? q.get("a") : audiences[0][0];
    const tomorrow = addDays(today(), 1);
    const classes = sessionsFor(tomorrow, mine);
    const cls = classes.find((c) => c.key === q.get("c")) || classes[0];
    const kindFor = { overdue: "Fee overdue", due: "Fee due", inactive: "We miss you", class: "Class reminder", all: "Custom" };
    const kind = q.get("k") && TEMPLATES[q.get("k")] ? q.get("k") : kindFor[a];
    const recips = recipients(a, cls);
    const extra = cls ? { class: cls.name, time: fmtTime(cls.time), coach: cls.coach } : {};
    const log = db.reminders.filter((r) => !mine || r.by === mine.first).slice(0, 8);
    return `${head("WhatsApp reminders", "Pick who to message, check the text, then send each one from WhatsApp.")}
      <div class="grid2 rem">
        <section class="card">
          <h2 class="card-title">1. Who</h2>
          <div class="chips col" role="group" aria-label="Audience">${audiences.map(([k, label]) => `<a class="chip" href="#/reminders?a=${k}" aria-pressed="${k === a}">${label}</a>`).join("")}</div>
          ${a === "class" ? (classes.length ? `<label class="fl mt">Class<select id="r-class">${classes.map((c) => `<option value="${c.key}" ${cls && c.key === cls.key ? "selected" : ""}>${fmtTime(c.time)} · ${esc(c.name)} · ${esc(c.coach)}</option>`).join("")}</select></label><p class="tiny">Sends to members who came to this class last week.</p>` : `<p class="note mt">No ${mine ? "classes for you" : "classes"} tomorrow.</p>`) : ""}
          <h2 class="card-title mt">2. Message</h2>
          <label class="fl">Template<select id="r-kind">${Object.keys(TEMPLATES).filter((k) => isOwner() || !k.startsWith("Fee")).map((k) => `<option ${k === kind ? "selected" : ""}>${k}</option>`).join("")}</select></label>
          <label class="fl">Text<textarea id="r-text" rows="5">${esc(TEMPLATES[kind])}</textarea></label>
          <p class="tiny">Placeholders: {name} {plan} {amount} {due} {trainer} {gym}${a === "class" ? " {class} {time} {coach}" : ""}</p>
        </section>
        <section class="card">
          <div class="card-h"><h2 class="card-title">3. Send <small class="muted">${recips.length} ${recips.length === 1 ? "person" : "people"}</small></h2></div>
          ${recips.length ? `<p class="preview" id="r-preview"></p><ul class="send-list">${recips.map((m) => `<li data-mid="${m.id}"><span>${avatar(m.name, (trainerById(m.trainer) || {}).color, "sm")}<b>${esc(m.name)}</b></span><a class="btn-sm wa" target="_blank" rel="noopener noreferrer" data-send="${m.id}">${icon("wa", 16)} Send</a></li>`).join("")}</ul>
          <p class="tiny">Each button opens WhatsApp with the message ready, so you just press send. Fully automatic sending needs the WhatsApp Business API, which we can add.</p>` : empty("Nobody to message in this group right now.")}
          <h3 class="sub">Recently sent</h3>
          ${log.length ? `<ul class="log">${log.map((r) => { const m = memberById(r.member); return `<li><span>${m ? esc(m.name) : "Member"} · ${esc(r.kind)}</span><small>${fmtDate(r.at)} by ${esc(r.by)}</small></li>`; }).join("")}</ul>` : empty("Nothing sent yet.")}
        </section>
      </div>`;
    function recipients(aud, c) {
      let list = db.members.filter((m) => m.status === "active");
      if (mine) list = list.filter((m) => m.trainer === mine.id);
      if (aud === "overdue") return db.members.filter((m) => feeStatus(m) === "overdue");
      if (aud === "due") return db.members.filter((m) => feeStatus(m) === "due");
      if (aud === "inactive") return list.filter(isInactive);
      if (aud === "class") {
        if (!c) return [];
        const lastWeek = `${addDays(c.date, -7)}|${c.time}`;
        return (db.attendance[lastWeek] || []).map(memberById).filter((m) => m && m.status === "active");
      }
      return list;
    }
    void extra;
  };
  BIND.reminders = (page, q) => {
    const kindSel = $("#r-kind", page),
      ta = $("#r-text", page),
      clsSel = $("#r-class", page);
    const tomorrow = addDays(today(), 1);
    const cls = () => sessionsFor(tomorrow, me()).find((c) => c.key === (clsSel ? clsSel.value : "")) || sessionsFor(tomorrow, me())[0];
    const extra = () => {
      const c = cls();
      return c ? { class: c.name, time: fmtTime(c.time), coach: c.coach } : {};
    };
    const sync = () => {
      const first = $$("[data-send]", page)[0];
      const p = $("#r-preview", page);
      if (p && first) p.textContent = fill(ta.value, memberById(first.dataset.send), extra());
      $$("[data-send]", page).forEach((a) => (a.href = waLink(memberById(a.dataset.send).phone, fill(ta.value, memberById(a.dataset.send), extra()))));
    };
    kindSel.addEventListener("change", () => {
      ta.value = TEMPLATES[kindSel.value];
      sync();
    });
    ta.addEventListener("input", sync);
    if (clsSel) clsSel.addEventListener("change", () => (location.hash = `#/reminders?a=class&c=${encodeURIComponent(clsSel.value)}`));
    $$("[data-send]", page).forEach((a) =>
      a.addEventListener("click", () => {
        const m = memberById(a.dataset.send);
        logReminder(m, kindSel.value);
        a.classList.add("sent");
        a.innerHTML = `${icon("check", 16)} Sent`;
        toast(`WhatsApp opened for ${m.name.split(" ")[0]}`);
      }),
    );
    sync();
    void q;
  };

  VIEWS.trainers = () => {
    const week = Array.from({ length: 7 }, (_, i) => addDays(today(), -i));
    return `${head("Trainers", "Each trainer signs in with their own email and password.", `<button type="button" class="btn btn-ink" data-add-trainer>${icon("plus")} Add trainer</button>`)}
      <div class="tgrid">${db.trainers
        .map((t) => {
          const classes = Object.values(cfg.schedule || {}).flat().filter((s) => s.coach.toLowerCase() === t.id).length;
          const members = db.members.filter((m) => m.trainer === t.id).length;
          const checkins = week.flatMap((d) => sessionsFor(d, t)).reduce((s, x) => s + (db.attendance[x.key] || []).length, 0);
          return `<article class="card trainer">
            <div class="t-top">${avatar(t.name, t.color, "lg")}<div><h2>${esc(t.name)}</h2><p class="muted">${esc(t.role || "Trainer")}</p></div></div>
            <div class="stats3">${stat("Classes/wk", classes)}${stat("Members", members)}${stat("Check-ins/wk", checkins)}</div>
            <dl class="creds"><div><dt>Login</dt><dd>${esc(t.email)}</dd></div><div><dt>Phone</dt><dd>${esc(t.phone)}</dd></div></dl>
            <div class="t-foot">
              <label class="switch"><input type="checkbox" data-login="${t.id}" ${t.canLogin ? "checked" : ""}><span></span> Can sign in</label>
              <span class="t-btns"><a class="btn-sm wa" target="_blank" rel="noopener noreferrer" href="${waLink(t.phone, `Hi ${t.first}, `)}">${icon("wa", 16)}</a><button type="button" class="btn-sm" data-edit="${t.id}">Edit</button></span>
            </div>
          </article>`;
        })
        .join("")}</div>`;
  };
  function trainerForm(t) {
    const isNew = !t;
    openDialog(
      isNew ? "Add a trainer" : `Edit ${esc(t.first)}`,
      `<form id="tf" class="stack">
        <div class="row2"><label class="fl">Full name<input name="name" required value="${esc(t ? t.name : "")}"></label><label class="fl">Role<input name="role" value="${esc(t ? t.role : "Trainer")}"></label></div>
        <div class="row2"><label class="fl">Login email<input name="email" type="email" required value="${esc(t ? t.email : "")}"></label><label class="fl">Phone<input name="phone" type="tel" required value="${esc(t ? t.phone : "")}"></label></div>
        <label class="fl">${isNew ? "Password" : "New password (leave blank to keep)"}<input name="password" type="text" ${isNew ? `required value="${PASSWORD}"` : ""} autocomplete="off"></label>
        <p class="err" role="alert"></p>
        <div class="dlg-actions">${!isNew && !Object.values(cfg.schedule || {}).flat().some((s) => s.coach.toLowerCase() === t.id) ? '<button type="button" class="btn btn-line danger" data-remove>Remove</button>' : ""}<button type="button" class="btn btn-line" data-close>Cancel</button><button class="btn btn-ink" type="submit">${isNew ? "Add trainer" : "Save"}</button></div>
      </form>`,
      (d) => {
        const f = $("#tf", d);
        const rm = $("[data-remove]", d);
        if (rm)
          rm.addEventListener("click", () => {
            db.trainers = db.trainers.filter((x) => x.id !== t.id);
            db.members.forEach((m) => m.trainer === t.id && (m.trainer = ""));
            save();
            dlg.close();
            toast(`${t.name} removed`);
            renderPage();
          });
        f.addEventListener("submit", (e) => {
          e.preventDefault();
          const email = f.email.value.trim().toLowerCase();
          if (db.trainers.some((x) => x.email === email && x !== t) || email === `owner@${DOMAIN}`) {
            $(".err", d).textContent = "Another account already uses that email.";
            return;
          }
          const first = f.name.value.trim().split(" ")[0];
          if (isNew) {
            let id = first.toLowerCase().replace(/[^a-z]/g, "") || "trainer";
            while (trainerById(id)) id += "1";
            db.trainers.push({ id, first, name: f.name.value.trim(), role: f.role.value.trim(), email, phone: f.phone.value.trim(), password: f.password.value, canLogin: true, color: ["green", "blue", "red", "yellow"][db.trainers.length % 4] });
          } else {
            Object.assign(t, { name: f.name.value.trim(), first, role: f.role.value.trim(), email, phone: f.phone.value.trim() });
            if (f.password.value) t.password = f.password.value;
          }
          save();
          dlg.close();
          toast(isNew ? "Trainer added. They can sign in now." : "Trainer saved");
          renderPage();
        });
      },
    );
  }
  BIND.trainers = (page) => {
    $$("[data-login]", page).forEach((c) =>
      c.addEventListener("change", () => {
        const t = trainerById(c.dataset.login);
        t.canLogin = c.checked;
        save();
        toast(c.checked ? `${t.first} can sign in` : `${t.first}'s login switched off`);
      }),
    );
    $$("[data-edit]", page).forEach((b) => b.addEventListener("click", () => trainerForm(trainerById(b.dataset.edit))));
    $("[data-add-trainer]", page).addEventListener("click", () => trainerForm(null));
  };

  // Clicks shared by several views.
  document.addEventListener("click", (e) => {
    const r = e.target.closest("[data-remind]");
    if (r) return composeFor(r.dataset.remind, r.dataset.kind);
    const mem = e.target.closest("[data-member]");
    if (mem) return memberDialog(mem.dataset.member);
    const pay = e.target.closest("[data-pay]");
    if (pay && isOwner()) return recordPayment(pay.dataset.pay || null);
    if (e.target.closest("[data-add]") && isOwner()) return addMember();
  });

  renderApp();
})();
