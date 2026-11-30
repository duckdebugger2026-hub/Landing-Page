/* site.js — shared header/footer plus the Booking, Nutrition and Exercise pages */
(() => {
  "use strict";
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const get = (o, path) =>
    String(path)
      .split(".")
      .reduce((a, k) => (a == null ? undefined : a[k]), o);
  const esc = (v) =>
    String(v ?? "").replace(
      /[&<>"']/g,
      (c) =>
        ({
          "&": "&amp;",
          "<": "&lt;",
          ">": "&gt;",
          '"': "&quot;",
          "'": "&#39;",
        })[c],
    );
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  const reduceMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)",
  ).matches;
  const DAYS = ["mon", "tue", "wed", "thu", "fri", "sat", "sun"];
  const DAY_NAME = {
    mon: "Monday",
    tue: "Tuesday",
    wed: "Wednesday",
    thu: "Thursday",
    fri: "Friday",
    sat: "Saturday",
    sun: "Sunday",
  };
  const PLATES = [25, 20, 15, 10, 5];
  let cfg = {};

  /* ---------- Config ---------- */
  function merge(base, over) {
    if (over === undefined) return base;
    if (over === null || typeof over !== "object" || Array.isArray(over))
      return over;
    const out = {
      ...(base && typeof base === "object" && !Array.isArray(base) ? base : {}),
    };
    for (const k of Object.keys(over)) out[k] = merge(out[k], over[k]);
    return out;
  }
  async function loadConfig() {
    let c = JSON.parse(JSON.stringify(window.SITE_CONFIG || {}));
    const url = document.documentElement.dataset.configUrl;
    if (url) {
      try {
        const ctrl = new AbortController();
        const timer = setTimeout(() => ctrl.abort(), 5000);
        const res = await fetch(url, {
          signal: ctrl.signal,
          headers: { Accept: "application/json" },
        });
        clearTimeout(timer);
        if (!res.ok) throw new Error("HTTP " + res.status);
        c = merge(c, await res.json());
      } catch (err) {
        console.warn("[site] Remote config failed, using config.js.", err);
      }
    }
    return c;
  }
  function derive(c) {
    const digits = (s) => String(s || "").replace(/[^\d+]/g, "");
    c.links = {
      tel: c.contact?.phone ? "tel:" + digits(c.contact.phone) : "",
      whatsapp: c.contact?.whatsapp
        ? "https://wa.me/" + digits(c.contact.whatsapp).replace(/^\+/, "")
        : "",
      email: c.contact?.email ? "mailto:" + c.contact.email : "",
    };
    c.addressText = (c.contact?.addressLines || []).join(", ");
    c.year = new Date().getFullYear();
    return c;
  }
  const fill = (s) =>
    String(s ?? "").replace(/\{([\w.]+)\}/g, (_, p) => {
      const v = get(cfg, p);
      return v == null ? "" : v;
    });
  const money = (n) =>
    new Intl.NumberFormat(cfg.gym?.locale || "en-IN", {
      maximumFractionDigits: 0,
    }).format(Math.round(n));
  const read = (k) => {
    try {
      return JSON.parse(localStorage.getItem(k));
    } catch {
      return null;
    }
  };
  const write = (k, v) => {
    try {
      localStorage.setItem(k, JSON.stringify(v));
    } catch {
      /* storage blocked */
    }
  };

  /* ---------- Time ---------- */
  const toMin = (t) => {
    const [h, m] = String(t).split(":").map(Number);
    return h * 60 + (m || 0);
  };
  function fmtTime(t) {
    if (cfg.gym.timeFormat === "24h") return t;
    const [h, m] = String(t).split(":").map(Number);
    const suffix = h >= 12 && h < 24 ? "pm" : "am";
    const h12 = h % 12 || 12;
    return m
      ? `${h12}:${String(m).padStart(2, "0")} ${suffix}`
      : `${h12} ${suffix}`;
  }
  function zoned(date, opts) {
    let fmt;
    try {
      fmt = new Intl.DateTimeFormat("en-GB", {
        timeZone: cfg.gym?.timezone || undefined,
        ...opts,
      });
    } catch {
      fmt = new Intl.DateTimeFormat("en-GB", opts);
    }
    const parts = {};
    fmt.formatToParts(date).forEach((p) => {
      parts[p.type] = p.value;
    });
    return parts;
  }
  function clock() {
    const p = zoned(new Date(), {
      weekday: "short",
      hour: "2-digit",
      minute: "2-digit",
      hourCycle: "h23",
    });
    return {
      day: p.weekday.slice(0, 3).toLowerCase(),
      min: (Number(p.hour) % 24) * 60 + Number(p.minute),
    };
  }
  const isoDate = (iso, opts) =>
    new Intl.DateTimeFormat("en-GB", { timeZone: "UTC", ...opts }).format(
      new Date(iso + "T12:00:00Z"),
    );
  const longDate = (iso) =>
    isoDate(iso, { weekday: "long", day: "numeric", month: "long" });
  const shortDate = (iso) =>
    isoDate(iso, { weekday: "short", day: "numeric", month: "short" });
  const sorted = (list) =>
    [...(list || [])].sort((a, b) => toMin(a.time) - toMin(b.time));
  const progById = (id) =>
    (cfg.programs || []).find((p) => p.id === id) || {
      id,
      name: id,
      intensity: 15,
      minutes: 60,
    };

  /* ---------- Shared UI helpers ---------- */
  function plateFace(kg, size) {
    const k = PLATES.includes(Number(kg)) ? Number(kg) : 15;
    return `<svg class="pf k${k}" width="${size}" height="${size}" viewBox="0 0 48 48" aria-hidden="true" focusable="false"><circle class="rim" cx="24" cy="24" r="22.5"/><circle class="ring" cx="24" cy="24" r="15"/><text x="24" y="24" dy=".35em">${k}</text></svg>`;
  }
  function tween(el, from, to, dur, cb) {
    const id = (el._tween = (el._tween || 0) + 1);
    if (reduceMotion || dur <= 0) {
      cb(to);
      return;
    }
    const t0 = performance.now();
    const step = (now) => {
      if (el._tween !== id) return;
      const k = Math.min(1, (now - t0) / dur);
      cb(from + (to - from) * (1 - Math.pow(1 - k, 3)));
      if (k < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }
  function place(el, x, w, animate) {
    if (!animate) el.style.transition = "none";
    el.style.width = w + "px";
    el.style.transform = `translateX(${x}px)`;
    if (!animate) {
      void el.offsetWidth;
      el.style.transition = "";
    }
  }
  function staggerIn(els) {
    if (reduceMotion) return;
    els.forEach((el, i) =>
      el.animate(
        [
          { opacity: 0, transform: "translateY(10px)" },
          { opacity: getComputedStyle(el).opacity, transform: "none" },
        ],
        {
          duration: 300,
          delay: Math.min(i, 12) * 35,
          easing: "cubic-bezier(.2,.8,.2,1)",
          fill: "backwards",
        },
      ),
    );
  }
  function check(form, name, ok, msg) {
    form.elements[name].setAttribute("aria-invalid", String(!ok));
    const err = $("#err-" + name);
    if (err) err.textContent = ok ? "" : msg;
    return ok;
  }
  function clearOnInput(form) {
    form.addEventListener("input", (e) => {
      if (e.target.getAttribute("aria-invalid") !== "true") return;
      e.target.removeAttribute("aria-invalid");
      const err = $("#err-" + e.target.name);
      if (err) err.textContent = "";
    });
  }
  const scrollOpts = (block) => ({
    behavior: reduceMotion ? "auto" : "smooth",
    block,
  });

  /* ---------- Header, footer, page hero ---------- */
  function renderChrome() {
    const here = (
      location.pathname.split("/").pop() || "index.html"
    ).toLowerCase();
    const brand = cfg.gym.logo
      ? `<img src="${esc(cfg.gym.logo)}" alt="${esc(cfg.gym.name)}">`
      : `<svg class="brand-mark" width="30" height="30" viewBox="0 0 48 48" aria-hidden="true"><circle class="o" cx="24" cy="24" r="22.5"/><circle class="i" cx="24" cy="24" r="14"/><circle class="h" cx="24" cy="24" r="5"/></svg><span>${esc(cfg.gym.name)}</span>`;
    const nav = (cfg.nav || [])
      .map((n) => {
        const current =
          !n.href.includes("#") && n.href.split("?")[0].toLowerCase() === here;
        return `<a href="${esc(n.href)}"${current ? ' aria-current="page"' : ""}>${esc(n.label)}</a>`;
      })
      .join("");
    $("[data-header]").innerHTML = `<div class="wrap header-row">
      <a class="brand" href="index.html">${brand}</a>
      <nav class="nav" id="nav" aria-label="Main">${nav}</nav>
      <a class="btn btn-blue header-cta" href="index.html#free-session">${esc(cfg.hero?.primaryCta || "Try a free session")}</a>
      <button class="menu-btn" type="button" aria-expanded="false" aria-controls="nav"><span class="vh">Menu</span><i></i><i></i></button>
    </div>`;
    const names = {
      instagram: "Instagram",
      facebook: "Facebook",
      youtube: "YouTube",
      x: "X",
      linkedin: "LinkedIn",
    };
    const social = Object.entries(cfg.social || {})
      .filter(([, u]) => u)
      .map(
        ([k, u]) =>
          `<li><a href="${esc(u)}" target="_blank" rel="noopener">${esc(names[k] || k)}</a></li>`,
      )
      .join("");
    $("[data-footer]").innerHTML =
      `<div class="wrap footer-row"><a class="brand" href="index.html">${brand}</a><ul class="socials">${social}</ul><p>© ${cfg.year} ${esc(cfg.gym.name)}</p><a class="staff-link" href="admin.html">Staff login</a></div>`;
  }
  function initHeader() {
    const header = $(".site-header"),
      btn = $(".menu-btn");
    btn.addEventListener("click", () =>
      btn.setAttribute(
        "aria-expanded",
        String(header.classList.toggle("nav-open")),
      ),
    );
    $$("#nav a").forEach((a) =>
      a.addEventListener("click", () => {
        header.classList.remove("nav-open");
        btn.setAttribute("aria-expanded", "false");
      }),
    );
    const onScroll = () => header.classList.toggle("is-scrolled", scrollY > 8);
    addEventListener("scroll", onScroll, { passive: true });
    onScroll();
  }
  function renderPageHero(meta) {
    const h = $("[data-page-title]");
    if (h)
      h.innerHTML = fill(meta.title || "")
        .split("\n")
        .map((l) => `<span class="line"><span>${esc(l)}</span></span>`)
        .join("");
    const p = $("[data-page-intro]");
    if (p) p.textContent = fill(meta.intro || "");
  }
  function bindText() {
    $$("[data-text]").forEach((el) => {
      el.textContent = fill(get(cfg, el.dataset.text));
    });
    $$("[data-href]").forEach((el) => {
      const v = get(cfg, el.dataset.href);
      const holder = el.closest("[data-if]") || el;
      if (v) {
        el.setAttribute("href", v);
        holder.hidden = false;
      } else holder.hidden = true;
    });
  }

  const Pages = {};

  /* =====================================================================
     BOOKING
     ===================================================================== */
  Pages.book = ({ onReady }) => {
    const B = cfg.booking || {};
    const KEY = "bookings:" + cfg.gym.name;
    const mine = () => read(KEY) || [];
    const params = new URLSearchParams(location.search);
    const form = $("#b-form");
    const cache = {};
    let renderToken = 0;

    const dates = (() => {
      const out = [],
        t = Date.now();
      for (let i = 0; i < (B.daysAhead || 14); i++) {
        const at = new Date(t + i * 864e5);
        const p = zoned(at, {
          weekday: "short",
          day: "2-digit",
          month: "2-digit",
          year: "numeric",
        });
        out.push({
          iso: `${p.year}-${p.month}-${p.day}`,
          key: p.weekday.slice(0, 3).toLowerCase(),
          label: i === 0 ? "Today" : p.weekday.slice(0, 3),
          day: Number(p.day),
          mon: zoned(at, { month: "short" }).month,
          offset: i,
        });
      }
      return out;
    })();

    const st = { di: 0, filter: params.get("class") || "all", pick: null };
    if (
      st.filter !== "all" &&
      !(cfg.programs || []).some((p) => p.id === st.filter)
    )
      st.filter = "all";

    const slotsOn = (d) =>
      sorted(cfg.schedule?.[d.key]).map((s) => ({
        ...s,
        prog: progById(s.program),
        id: `${d.iso}|${s.time}|${s.program}`,
      }));
    const isMine = (id) => mine().some((b) => b.id === id);

    // Demo availability: a stable pseudo-random count per class, until availabilityUrl is set.
    function simTaken(id, cap) {
      let h = 2166136261;
      for (const ch of id) {
        h ^= ch.charCodeAt(0);
        h = Math.imul(h, 16777619);
      }
      return Math.min(cap, Math.floor(((h >>> 0) / 4294967295) * (cap + 2)));
    }
    function info(s, d, takenMap) {
      const cap = Number(
        s.capacity || s.prog.capacity || B.defaultCapacity || 8,
      );
      const key = `${s.time}|${s.program}`;
      const base =
        takenMap && key in takenMap
          ? Number(takenMap[key])
          : simTaken(s.id, cap);
      const own = isMine(s.id);
      const taken = Math.min(cap, base + (own ? 1 : 0));
      let kind = "open";
      if (d.offset === 0) {
        const { min } = clock(),
          start = toMin(s.time);
        if (start <= min) kind = "past";
        else if (start - min < (B.cutoffMinutes ?? 30)) kind = "closed";
      }
      if (own) kind = "booked";
      else if (kind === "open" && taken >= cap) kind = "full";
      return { cap, taken, left: cap - taken, kind, own };
    }
    async function availability(d) {
      if (!B.availabilityUrl) return null;
      if (cache[d.iso] !== undefined) return cache[d.iso];
      try {
        const res = await fetch(
          B.availabilityUrl +
            (B.availabilityUrl.includes("?") ? "&" : "?") +
            "date=" +
            d.iso,
          { headers: { Accept: "application/json" } },
        );
        if (!res.ok) throw new Error("HTTP " + res.status);
        cache[d.iso] = await res.json();
      } catch (err) {
        console.warn(
          "[booking] Availability failed, showing demo numbers.",
          err,
        );
        cache[d.iso] = null;
      }
      return cache[d.iso];
    }

    function setStep(n) {
      $$("#b-steps li").forEach((li, i) => {
        li.classList.toggle("is-on", i + 1 === n);
        li.classList.toggle("is-done", i + 1 < n);
        if (i + 1 === n) li.setAttribute("aria-current", "step");
        else li.removeAttribute("aria-current");
      });
    }

    function renderDates() {
      $("#b-dates").innerHTML = dates
        .map((d, i) => {
          const none = !slotsOn(d).length;
          return `<button type="button" class="date" data-i="${i}" aria-pressed="${i === st.di}"${none ? " disabled" : ""}><span>${esc(d.label)}</span><b>${d.day}</b><span>${none ? (cfg.hours?.[d.key] ? "No classes" : "Closed") : esc(d.mon)}</span></button>`;
        })
        .join("");
    }
    function renderFilters() {
      $("#b-filters").innerHTML =
        `<button type="button" class="filter plain" data-f="all" aria-pressed="${st.filter === "all"}">All classes</button>` +
        (cfg.programs || [])
          .map(
            (p) =>
              `<button type="button" class="filter" data-f="${esc(p.id)}" aria-pressed="${st.filter === p.id}">${plateFace(p.intensity, 26)}${esc(p.name)}</button>`,
          )
          .join("");
    }
    function slotRow(s, d, x) {
      const picked = st.pick?.id === s.id;
      const pips = Array.from(
        { length: x.cap },
        (_, i) =>
          `<i class="pip${i < x.taken ? (x.own && i === x.taken - 1 ? " mine" : " taken") : ""}"></i>`,
      ).join("");
      const capText = {
        open: x.left === 1 ? "Last spot" : `${x.left} of ${x.cap} spots left`,
        full: "Full",
        booked: "You're booked",
        past: "Finished",
        closed: "Booking closed",
      }[x.kind];
      const btn =
        x.kind === "open"
          ? `<button type="button" class="btn ${picked ? "btn-ink" : "btn-blue"} bslot-btn" data-pick="${esc(s.id)}" aria-pressed="${picked}">${picked ? "Selected" : "Select"}</button>`
          : `<button type="button" class="btn btn-line bslot-btn" disabled>${{ full: "Full", booked: "Booked", past: "Finished", closed: "Closed" }[x.kind]}</button>`;
      return `<li class="bslot is-${x.kind}${picked ? " is-picked" : ""}" data-id="${esc(s.id)}">
        <span class="slot-time">${esc(fmtTime(s.time))}</span>${plateFace(s.prog.intensity, 34)}
        <span class="bslot-main"><span class="slot-prog">${esc(s.prog.name)}</span><span class="slot-coach">with ${esc(s.coach)}, ${esc(s.prog.minutes)} min</span></span>
        <span class="cap"><span class="pips" aria-hidden="true">${pips}</span><span>${capText}</span></span>
        ${btn}</li>`;
    }
    async function renderSlots(animate, flashId) {
      const token = ++renderToken;
      const d = dates[st.di],
        list = $("#b-slots");
      const daySlots = slotsOn(d);
      const slots =
        st.filter === "all"
          ? daySlots
          : daySlots.filter((s) => s.program === st.filter);
      if (!slots.length) {
        list.innerHTML = `<li class="b-empty">${
          !daySlots.length
            ? cfg.hours?.[d.key]
              ? "No classes on this day. Open gym runs during opening hours."
              : `We're closed on ${DAY_NAME[d.key]}s.`
            : `No ${esc(progById(st.filter).name)} classes on this day. Try another day or show all classes.`
        }</li>`;
        return;
      }
      if (B.availabilityUrl && cache[d.iso] === undefined)
        list.innerHTML = '<li class="b-empty">Checking spaces…</li>';
      const taken = await availability(d);
      if (token !== renderToken) return;
      list.innerHTML = slots
        .map((s) => slotRow(s, d, info(s, d, taken)))
        .join("");
      if (animate) staggerIn($$(".bslot", list));
      if (flashId && !reduceMotion) {
        const pip = $(
          `.bslot[data-id="${CSS.escape(flashId)}"] .pip.mine`,
          list,
        );
        if (pip)
          pip.animate(
            [
              { transform: "translateX(28px)", opacity: 0 },
              { transform: "translateX(-3px)", opacity: 1, offset: 0.7 },
              { transform: "none", opacity: 1 },
            ],
            {
              duration: 560,
              delay: 300,
              easing: "ease-out",
              fill: "backwards",
            },
          );
      }
    }
    function renderSummary() {
      const el = $("#b-summary");
      if (!st.pick) {
        el.innerHTML =
          '<p class="summary-empty">Pick a day and a class. Your choice shows up here.</p>';
        return;
      }
      const p = st.pick;
      el.innerHTML = `<div class="summary-head">${plateFace(p.prog.intensity, 40)}<div><p class="slot-prog">${esc(p.prog.name)}</p><p class="muted">with ${esc(p.coach)}</p></div></div>
        <dl class="summary-dl"><div><dt>Day</dt><dd>${esc(longDate(p.iso))}</dd></div><div><dt>Time</dt><dd>${esc(fmtTime(p.time))}, ${esc(p.prog.minutes)} min</dd></div></dl>`;
      if (!reduceMotion)
        el.animate(
          [
            { opacity: 0, transform: "translateY(6px)" },
            { opacity: 1, transform: "none" },
          ],
          { duration: 260, easing: "ease-out" },
        );
    }
    function upcoming() {
      const { min } = clock(),
        today = dates[0].iso;
      return mine()
        .filter(
          (b) =>
            b.iso > today ||
            (b.iso === today && toMin(b.time) + (b.minutes || 60) > min),
        )
        .sort((a, b) => (a.iso + a.time).localeCompare(b.iso + b.time));
    }
    function renderMine() {
      const list = upcoming(),
        el = $("#b-mine");
      $("#b-mine-count").textContent = list.length ? `(${list.length})` : "";
      if (!list.length) {
        el.innerHTML =
          '<li class="summary-empty">No upcoming bookings on this device yet.</li>';
        return;
      }
      el.innerHTML = list
        .map(
          (b) => `<li data-ref="${esc(b.ref)}">
        <div class="row"><span class="slot-prog">${esc(b.programName)}</span><span class="muted small">${esc(b.ref)}</span></div>
        <span class="muted">${esc(shortDate(b.iso))}, ${esc(fmtTime(b.time))} with ${esc(b.coach)}</span>
        <div class="row-actions"><button type="button" class="text-btn" data-ics>Add to calendar</button><button type="button" class="text-btn danger" data-cancel>Cancel booking</button></div>
      </li>`,
        )
        .join("");
    }
    function showForm(scroll = true) {
      $("#b-done").hidden = true;
      form.hidden = false;
      setStep(2);
      if (scroll && form.getBoundingClientRect().top > innerHeight * 0.75)
        form.scrollIntoView(scrollOpts("start"));
    }
    function pickSlot(s, d) {
      st.pick = { ...s, iso: d.iso };
      renderSlots(false);
      renderSummary();
    }
    const makeRef = () => {
      const abc = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
      const r = new Uint32Array(5);
      crypto.getRandomValues(r);
      const pre = (cfg.gym.name.match(/\b\w/g) || ["B"])
        .join("")
        .slice(0, 3)
        .toUpperCase();
      return pre + "-" + Array.from(r, (n) => abc[n % abc.length]).join("");
    };
    function downloadIcs(b) {
      const stamp = new Date()
        .toISOString()
        .replace(/\.\d{3}/, "")
        .replace(/[-:]/g, "");
      const at = (iso, m) =>
        `${iso.replace(/-/g, "")}T${String(Math.floor(m / 60)).padStart(2, "0")}${String(m % 60).padStart(2, "0")}00`;
      const start = toMin(b.time),
        end = Math.min(start + (b.minutes || 60), 23 * 60 + 59);
      const e = (s) =>
        String(s)
          .replace(/([,;\\])/g, "\\$1")
          .replace(/\n/g, "\\n");
      const ics = [
        "BEGIN:VCALENDAR",
        "VERSION:2.0",
        `PRODID:-//${e(cfg.gym.name)}//Bookings//EN`,
        "CALSCALE:GREGORIAN",
        "BEGIN:VEVENT",
        `UID:${b.ref}@${location.hostname || "gym-site"}`,
        `DTSTAMP:${stamp}`,
        `DTSTART:${at(b.iso, start)}`,
        `DTEND:${at(b.iso, end)}`,
        `SUMMARY:${e(b.programName + " at " + cfg.gym.name)}`,
        `LOCATION:${e(cfg.addressText)}`,
        `DESCRIPTION:${e(`Booking ${b.ref}. Coach: ${b.coach}.`)}`,
        "END:VEVENT",
        "END:VCALENDAR",
      ].join("\r\n");
      const url = URL.createObjectURL(
        new Blob([ics], { type: "text/calendar" }),
      );
      const a = Object.assign(document.createElement("a"), {
        href: url,
        download: `${b.programName.replace(/\W+/g, "-").toLowerCase()}-${b.iso}.ics`,
      });
      document.body.append(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    }
    function showTicket(b) {
      form.hidden = true;
      const box = $("#b-done");
      box.innerHTML = `<div class="ticket" tabindex="-1">
        <div class="ticket-top"><p>Booking ${esc(b.ref)}</p><h2>You're booked.</h2></div>
        <dl class="ticket-dl">
          <div><dt>Class</dt><dd>${esc(b.programName)}</dd></div>
          <div><dt>Coach</dt><dd>${esc(b.coach)}</dd></div>
          <div><dt>Day</dt><dd>${esc(longDate(b.iso))}</dd></div>
          <div><dt>Time</dt><dd>${esc(fmtTime(b.time))}, ${b.minutes} min</dd></div>
          <div><dt>Name</dt><dd>${esc(b.name)}</dd></div>
          <div><dt>Where</dt><dd>${esc(cfg.contact?.addressLines?.[0] || "")}</dd></div>
        </dl>
        <p class="ticket-policy">${esc(fill(B.policy || ""))}</p>
        <div class="ticket-actions"><button type="button" class="btn btn-ink" data-ics="${esc(b.ref)}">Add to calendar</button><button type="button" class="btn btn-line" data-again>Book another class</button></div>
      </div>`;
      box.hidden = false;
      const t = $(".ticket", box);
      t.focus({ preventScroll: true });
      t.scrollIntoView(scrollOpts("center"));
      if (!reduceMotion)
        t.animate(
          [
            { opacity: 0, transform: "translateY(24px) rotate(-1.5deg)" },
            { opacity: 1, transform: "none" },
          ],
          { duration: 520, easing: "cubic-bezier(.2,.8,.2,1)" },
        );
    }

    // Events
    $("#b-dates").addEventListener("click", (e) => {
      const b = e.target.closest(".date");
      if (!b || b.disabled) return;
      st.di = Number(b.dataset.i);
      $$("#b-dates .date").forEach((x, i) =>
        x.setAttribute("aria-pressed", String(i === st.di)),
      );
      renderSlots(true);
    });
    $("#b-filters").addEventListener("click", (e) => {
      const b = e.target.closest(".filter");
      if (!b) return;
      st.filter = b.dataset.f;
      $$("#b-filters .filter").forEach((x) =>
        x.setAttribute("aria-pressed", String(x.dataset.f === st.filter)),
      );
      renderSlots(true);
    });
    $("#b-slots").addEventListener("click", (e) => {
      const b = e.target.closest("[data-pick]");
      if (!b) return;
      const d = dates[st.di];
      const s = slotsOn(d).find((x) => x.id === b.dataset.pick);
      if (!s) return;
      pickSlot(s, d);
      showForm();
    });

    const me = read(KEY + ":me");
    if (me)
      ["name", "phone", "email"].forEach((k) => {
        if (me[k]) form.elements[k].value = me[k];
      });
    clearOnInput(form);
    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      if (!st.pick) return;
      const data = Object.fromEntries(new FormData(form));
      const ok = [
        check(
          form,
          "name",
          data.name.trim().length > 1,
          "Enter your name so the coach can check you in.",
        ),
        check(
          form,
          "phone",
          data.phone.replace(/\D/g, "").length >= 7,
          "Enter a phone number in case the class changes.",
        ),
        check(
          form,
          "email",
          !data.email || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email),
          "Check the email address, or leave it blank.",
        ),
      ].every(Boolean);
      if (!ok) {
        form.querySelector('[aria-invalid="true"]').focus();
        return;
      }
      const d = dates.find((x) => x.iso === st.pick.iso);
      if (!d || info(st.pick, d, cache[d.iso] || null).kind !== "open") {
        $("#b-error").textContent =
          "That class is no longer available. Pick another time.";
        renderSlots(false);
        return;
      }
      const p = st.pick;
      const booking = {
        ref: makeRef(),
        id: p.id,
        iso: p.iso,
        time: p.time,
        program: p.program,
        programName: p.prog.name,
        minutes: Number(p.prog.minutes) || 60,
        coach: p.coach,
        name: data.name.trim(),
        phone: data.phone.trim(),
        email: data.email.trim(),
        type: data.type,
        gym: cfg.gym.name,
        createdAt: new Date().toISOString(),
      };
      const btn = $(".b-submit", form);
      btn.disabled = true;
      btn.textContent = "Booking…";
      $("#b-error").textContent = "";
      try {
        if (B.endpoint) {
          const res = await fetch(B.endpoint, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(booking),
          });
          if (!res.ok) throw new Error("HTTP " + res.status);
        } else {
          await sleep(650); // Demo mode: no booking endpoint set.
        }
        write(KEY, [...mine(), booking]);
        write(KEY + ":me", {
          name: booking.name,
          phone: booking.phone,
          email: booking.email,
        });
        st.pick = null;
        showTicket(booking);
        renderSummary();
        renderMine();
        setStep(3);
        renderSlots(false, booking.id);
      } catch (err) {
        $("#b-error").textContent = fill(
          "That booking didn't go through. Check your connection and try again, or call us on {contact.phone}.",
        );
      } finally {
        btn.disabled = false;
        btn.textContent = "Confirm booking";
      }
    });

    $("#b-done").addEventListener("click", (e) => {
      if (e.target.closest("[data-again]")) {
        $("#b-done").hidden = true;
        setStep(1);
        $("#b-day-title").scrollIntoView(scrollOpts("start"));
        return;
      }
      const ics = e.target.closest("[data-ics]");
      if (ics) {
        const b = mine().find((x) => x.ref === ics.dataset.ics);
        if (b) downloadIcs(b);
      }
    });

    $("#b-mine").addEventListener("click", async (e) => {
      const li = e.target.closest("li[data-ref]");
      if (!li) return;
      const ref = li.dataset.ref;
      const actions = $(".row-actions", li);
      if (e.target.closest("[data-ics]")) {
        const b = mine().find((x) => x.ref === ref);
        if (b) downloadIcs(b);
        return;
      }
      if (e.target.closest("[data-cancel]")) {
        actions.innerHTML =
          '<span class="small">Cancel this booking?</span><button type="button" class="text-btn danger" data-yes>Yes, cancel it</button><button type="button" class="text-btn" data-keep>Keep it</button>';
        $("[data-keep]", li).focus();
        return;
      }
      if (e.target.closest("[data-keep]")) {
        renderMine();
        return;
      }
      if (e.target.closest("[data-yes]")) {
        try {
          if (B.cancelEndpoint) {
            const res = await fetch(B.cancelEndpoint, {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ ref, gym: cfg.gym.name }),
            });
            if (!res.ok) throw new Error("HTTP " + res.status);
          }
        } catch (err) {
          actions.innerHTML =
            '<span class="small err">That didn\'t cancel. Check your connection and try again.</span>';
          return;
        }
        const done = () => {
          write(
            KEY,
            mine().filter((b) => b.ref !== ref),
          );
          renderMine();
          renderSlots(false);
        };
        if (reduceMotion) done();
        else
          li.animate(
            [
              { opacity: 1, transform: "none" },
              { opacity: 0, transform: "translateX(24px)" },
            ],
            { duration: 260, easing: "ease-in" },
          ).finished.then(done);
      }
    });

    // Initial state, including links like book.html?class=barbell&date=2026-12-01&time=18:00
    const want = params.get("date");
    const wantIndex = dates.findIndex((d) => d.iso === want);
    st.di =
      wantIndex > -1
        ? wantIndex
        : Math.max(
            0,
            dates.findIndex((d) =>
              slotsOn(d).some((s) => info(s, d, null).kind === "open"),
            ),
          );
    renderDates();
    renderFilters();
    renderSummary();
    renderMine();
    setStep(1);
    renderSlots(false).then(() => {
      const t = params.get("time");
      if (!t) return;
      const d = dates[st.di];
      const s = slotsOn(d).find(
        (x) => x.time === t && (st.filter === "all" || x.program === st.filter),
      );
      if (s && info(s, d, cache[d.iso] || null).kind === "open") {
        pickSlot(s, d);
        showForm(false);
      }
    });
    onReady(() => {
      const strip = $("#b-dates"),
        on = $('#b-dates .date[aria-pressed="true"]');
      if (on) strip.scrollLeft = on.offsetLeft - 8;
    });
    setInterval(() => {
      renderSlots(false);
      renderMine();
    }, 60000);
  };

  /* =====================================================================
     NUTRITION
     ===================================================================== */
  Pages.diet = ({ onReady }) => {
    const D = cfg.diet || {};
    const form = $("#calc"),
      result = $("#result");
    const SAVE = "diet-inputs:" + cfg.gym.name;
    const plans = D.plans || [];
    let target = null,
      planI = 0;

    const saved = read(SAVE);
    if (saved)
      Object.entries(saved).forEach(([k, v]) => {
        const el = form.elements[k];
        if (!el) return;
        if (el instanceof RadioNodeList) {
          const r = [...el].find((x) => x.value === v);
          if (r) r.checked = true;
        } else el.value = v;
      });

    function compute() {
      const f = Object.fromEntries(new FormData(form));
      const age = Number(f.age),
        h = Number(f.height),
        w = Number(f.weight),
        act = Number(f.activity) || 1.55;
      if (!f.sex || !age || !h || !w) return { state: "empty" };
      if (age < 18) return { state: "minor" };
      if (age > 100 || h < 120 || h > 230 || w < 35 || w > 250)
        return { state: "range" };
      const bmr = 10 * w + 6.25 * h - 5 * age + (f.sex === "male" ? 5 : -161);
      let kcal = bmr * act * ({ lose: 0.85, gain: 1.1 }[f.goal] || 1);
      const floor = f.sex === "male" ? 1500 : 1200;
      const floored = kcal < floor;
      if (floored) kcal = floor;
      kcal = Math.round(kcal / 10) * 10;
      const protein = Math.min(
        220,
        Math.round(w * ({ lose: 2, gain: 1.8 }[f.goal] || 1.6)),
      );
      const fat = Math.round((kcal * 0.25) / 9);
      const carbs = Math.max(0, Math.round((kcal - protein * 4 - fat * 9) / 4));
      return {
        state: "ok",
        goal: f.goal,
        kcal,
        protein,
        fat,
        carbs,
        floored,
        floor,
        water: Math.round(w * 0.035 * 10) / 10,
      };
    }
    const setNum = (el, to) => {
      const from = el._v || 0;
      el._v = to;
      tween(el, from, to, 600, (v) => {
        el.textContent = money(v);
      });
    };

    function render(r) {
      target = r.state === "ok" ? r.kcal : null;
      renderScale();
      if (r.state !== "ok") {
        const msg = {
          empty: "Add your sex, age, height and weight to see your numbers.",
          minor:
            "This calculator is built for adults. If you're under 18, a doctor or sports dietitian can give you safe numbers for training.",
          range:
            "Check your numbers: age 18 to 100, height 120 to 230 cm, weight 35 to 250 kg.",
        }[r.state];
        result.innerHTML = `<p class="result-label">Your daily target</p><p class="result-empty">${msg}</p>`;
        return;
      }
      if (!$("#r-kcal", result)) {
        result.innerHTML = `<p class="result-label">Your daily target</p>
          <p class="result-kcal"><span id="r-kcal">0</span><small>kcal</small></p>
          <div class="macro-bar" aria-hidden="true"><span class="m-p"></span><span class="m-c"></span><span class="m-f"></span></div>
          <dl class="macros">
            <div><dt><i class="dot m-p"></i>Protein</dt><dd><b id="r-p">0</b> g</dd></div>
            <div><dt><i class="dot m-c"></i>Carbs</dt><dd><b id="r-c">0</b> g</dd></div>
            <div><dt><i class="dot m-f"></i>Fat</dt><dd><b id="r-f">0</b> g</dd></div>
          </dl>
          <p class="result-water">Water: about <b id="r-water"></b> litres a day, more on training days.</p>
          <p class="result-note" id="r-note"></p>`;
      }
      setNum($("#r-kcal"), r.kcal);
      setNum($("#r-p"), r.protein);
      setNum($("#r-c"), r.carbs);
      setNum($("#r-f"), r.fat);
      $("#r-water").textContent = r.water.toFixed(1);
      const share = (v) => ((v / r.kcal) * 100).toFixed(1) + "%";
      const [bp, bc, bf] = $$(".macro-bar span", result);
      requestAnimationFrame(() => {
        bp.style.flexBasis = share(r.protein * 4);
        bc.style.flexBasis = share(r.carbs * 4);
        bf.style.flexBasis = share(r.fat * 9);
      });
      const how =
        {
          lose: "with a 15% deficit for steady fat loss",
          gain: "with a 10% surplus for building muscle",
        }[r.goal] || "at maintenance";
      $("#r-note").textContent =
        `Worked out with the Mifflin–St Jeor equation ${how}. ` +
        (r.floored
          ? `We've held it at ${money(r.floor)} kcal, the lowest we'd suggest without support from a professional.`
          : "Recheck every four to six weeks as things change.");
    }

    const seg = $("#meal-seg");
    seg.insertAdjacentHTML(
      "beforeend",
      plans
        .map(
          (p, i) =>
            `<button type="button" data-i="${i}" aria-pressed="${i === 0}">${esc(p.label)}</button>`,
        )
        .join(""),
    );
    const movePill = (animate) => {
      const b = $('button[aria-pressed="true"]', seg),
        pill = $(".seg-pill", seg);
      if (b && pill) place(pill, b.offsetLeft, b.offsetWidth, animate);
    };
    const totals = (p) =>
      p.meals.reduce(
        (t, m) => ({
          kcal: t.kcal + (Number(m.kcal) || 0),
          protein: t.protein + (Number(m.protein) || 0),
        }),
        { kcal: 0, protein: 0 },
      );

    function renderScale() {
      const p = plans[planI],
        el = $("#scale-note");
      if (!p || !el) return;
      const t = totals(p);
      if (!target) {
        el.textContent = `This sample day is about ${money(t.kcal)} kcal. Fill in the calculator above to see how to scale it to you.`;
        return;
      }
      const pct = Math.round((target / t.kcal) * 20) * 5;
      el.textContent =
        pct === 100
          ? `Your target is ${money(target)} kcal, which matches this day as written.`
          : `Your target is ${money(target)} kcal, so scale these portions to about ${pct}%.`;
    }
    function renderMeals(animate) {
      const p = plans[planI];
      if (!p) return;
      const t = totals(p);
      $("#meals").innerHTML =
        p.meals
          .map(
            (m) =>
              `<li class="meal"><span class="meal-when">${esc(m.when)}</span><span><span class="meal-name">${esc(m.name)}</span><span class="meal-detail">${esc(m.detail)}</span></span><span class="meal-num"><b>${money(m.kcal)}</b> kcal<br><b>${esc(m.protein)}</b> g protein</span></li>`,
          )
          .join("") +
        `<li class="meal meal-total"><span class="meal-when">Day total</span><span class="muted small">Approximate values</span><span class="meal-num"><b>${money(t.kcal)}</b> kcal<br><b>${t.protein}</b> g protein</span></li>`;
      if (animate) staggerIn($$(".meal", $("#meals")));
      renderScale();
    }
    seg.addEventListener("click", (e) => {
      const b = e.target.closest("button");
      if (!b) return;
      planI = Number(b.dataset.i);
      $$("button", seg).forEach((x) =>
        x.setAttribute("aria-pressed", String(x === b)),
      );
      movePill(true);
      renderMeals(true);
    });

    $("#tips").innerHTML = (D.tips || [])
      .map((t) => `<li>${esc(t)}</li>`)
      .join("");
    form.addEventListener("input", () => {
      write(SAVE, Object.fromEntries(new FormData(form)));
      render(compute());
    });
    form.addEventListener("submit", (e) => e.preventDefault());
    renderMeals(false);
    render(compute());
    onReady(() => movePill(false));
    addEventListener("resize", () => movePill(false));
  };

  /* =====================================================================
     EXERCISES
     ===================================================================== */
  Pages.exercises = () => {
    const all = cfg.exercises || [];
    const uniq = (arr) => [...new Set(arr)];
    const muscles = uniq(all.flatMap((e) => e.muscles || []));
    const equipment = uniq(all.map((e) => e.equipment).filter(Boolean));
    const levels = ["Beginner", "Intermediate", "Advanced"].filter((l) =>
      all.some((e) => e.level === l),
    );
    const st = { q: "", muscle: "All", equip: "", level: "" };
    const dlg = $("#ex-dialog");
    let shown = [],
      current = -1,
      raf = 0;

    const listText = (arr) => {
      const a = arr.map((m, i) => (i ? m.toLowerCase() : m));
      return a.length > 1
        ? a.slice(0, -1).join(", ") + " and " + a[a.length - 1]
        : a[0] || "";
    };
    const levelTag = (e) =>
      `<span class="tag lvl lvl-${esc(String(e.level).toLowerCase())}">${esc(e.level)}</span>`;

    $("#ex-muscles").innerHTML = ["All", ...muscles]
      .map(
        (m) =>
          `<button type="button" class="filter plain" data-m="${esc(m)}" aria-pressed="${m === "All"}">${m === "All" ? "All muscles" : esc(m)}</button>`,
      )
      .join("");
    $("#ex-equip").innerHTML =
      '<option value="">All equipment</option>' +
      equipment.map((x) => `<option>${esc(x)}</option>`).join("");
    $("#ex-level").innerHTML =
      '<option value="">Any level</option>' +
      levels.map((x) => `<option>${esc(x)}</option>`).join("");

    function apply(animate) {
      const q = st.q.trim().toLowerCase();
      shown = all.filter(
        (e) =>
          (st.muscle === "All" || (e.muscles || []).includes(st.muscle)) &&
          (!st.equip || e.equipment === st.equip) &&
          (!st.level || e.level === st.level) &&
          (!q ||
            [e.name, e.equipment, ...(e.muscles || [])]
              .join(" ")
              .toLowerCase()
              .includes(q)),
      );
      $("#ex-count").textContent =
        `Showing ${shown.length} of ${all.length} exercises`;
      const grid = $("#ex-grid");
      grid.innerHTML = shown.length
        ? shown
            .map(
              (e) =>
                `<li class="ex"><button type="button" class="ex-btn" data-ex="${esc(e.id)}">${thumb(e)}<span class="ex-name">${esc(e.name)}</span><span class="ex-meta">${esc(listText(e.muscles || []))}</span><span class="tags"><span class="tag">${esc(e.equipment)}</span>${levelTag(e)}<span class="tag">${esc(cardText(e))}</span></span><span class="ex-go">Watch how it's done <span aria-hidden="true">&rarr;</span></span></button></li>`,
            )
            .join("")
        : '<li class="ex-empty">No exercises match those filters. <button type="button" class="text-btn" data-reset>Clear filters</button></li>';
      if (animate) staggerIn($$(".ex", grid));
    }
    function reset() {
      Object.assign(st, { q: "", muscle: "All", equip: "", level: "" });
      $("#ex-search").value = "";
      $("#ex-equip").value = "";
      $("#ex-level").value = "";
      $$("#ex-muscles .filter").forEach((b) =>
        b.setAttribute("aria-pressed", String(b.dataset.m === "All")),
      );
      apply(true);
    }

    let qTimer;
    $("#ex-search").addEventListener("input", (e) => {
      clearTimeout(qTimer);
      qTimer = setTimeout(() => {
        st.q = e.target.value;
        apply(true);
      }, 120);
    });
    $("#ex-muscles").addEventListener("click", (e) => {
      const b = e.target.closest(".filter");
      if (!b) return;
      st.muscle = b.dataset.m;
      $$("#ex-muscles .filter").forEach((x) =>
        x.setAttribute("aria-pressed", String(x === b)),
      );
      apply(true);
    });
    $("#ex-equip").addEventListener("change", (e) => {
      st.equip = e.target.value;
      apply(true);
    });
    $("#ex-level").addEventListener("change", (e) => {
      st.level = e.target.value;
      apply(true);
    });
    $("#ex-grid").addEventListener("click", (e) => {
      if (e.target.closest("[data-reset]")) {
        reset();
        return;
      }
      const b = e.target.closest("[data-ex]");
      if (b) open(b.dataset.ex);
    });

    // Coach animation: the character performs the lift at its real tempo.
    // t = 0 is the end of the lift (top), t = 1 the end of the lowering.
    const Fig = window.ExerciseFigure;
    const ease = (k) => (k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2);
    const secs = (v) => (/x/i.test(v) ? 0.5 : Number(v) || 0);
    function phasesFor(e) {
      const say = Fig.rigFor(e).say || ["Lower", "Lift"];
      if (e.hold)
        return [{ label: "Hold", dur: Number(e.hold), from: 0, to: 0, hold: true }];
      const [ecc, p1, con, p2] = String(e.tempo || "2-0-1-0")
        .split("-")
        .map(secs);
      return [
        { label: say[0], dur: ecc, from: 0, to: 1 },
        { label: "Pause", dur: p1, from: 1, to: 1 },
        { label: say[1], dur: con, from: 1, to: 0 },
        { label: "Pause", dur: p2, from: 0, to: 0 },
      ].filter((p) => p.dur > 0);
    }
    // Where in the rep we are after `ms` of playback.
    function sample(phases, ms) {
      const total = phases.reduce((s, p) => s + p.dur, 0) * 1000;
      let t = total ? ms % total : 0,
        i = 0;
      while (i < phases.length - 1 && t >= phases[i].dur * 1000) {
        t -= phases[i].dur * 1000;
        i++;
      }
      const p = phases[i],
        k = Math.min(1, t / (p.dur * 1000 || 1));
      const pos = p.hold
        ? 0.5 - 0.5 * Math.cos((ms / 3000) * 2 * Math.PI) // slow breathing
        : p.from + (p.to - p.from) * ease(k);
      return { i, p, pos, left: Math.max(1, Math.ceil(p.dur - t / 1000)) };
    }
    const cardText = (e) => {
      if (e.hold) return `Hold ${e.hold} s`;
      const [a, , c] = String(e.tempo || "2-0-1-0").split("-");
      return `${a} s down · ${c} s up`;
    };
    function caption(e) {
      if (e.hold)
        return `Hold for ${e.hold} seconds with steady breathing, rest, then repeat.`;
      const [a, b, c, d] = String(e.tempo).split("-");
      const n = (v) => Number(v) || 0;
      return `Tempo ${e.tempo}: lower for ${a} s, ${n(b) ? `pause ${b} s at the bottom` : "no pause at the bottom"}, lift in ${c} s, ${n(d) ? `pause ${d} s at the top` : "then go straight into the next rep"}.`;
    }

    const stage = $("#fig-stage"),
      playBtn = $("#demo-play"),
      slowBtn = $("#demo-slow");
    const demo = { e: null, rig: null, phases: [], clock: 0, last: 0, playing: true, speed: 1, key: "" };
    function paint() {
      const { i, p, pos, left } = sample(demo.phases, demo.clock);
      stage.innerHTML = Fig.draw(demo.rig, pos);
      const key = i + ":" + left;
      if (key !== demo.key) {
        demo.key = key;
        $("#tempo-phase").innerHTML = `${esc(p.label)}<small>${left} s</small>`;
        $$("#tempo-track span").forEach((s, j) => s.classList.toggle("on", j === i));
      }
    }
    function tick(now) {
      if (demo.playing) demo.clock += (now - demo.last) * demo.speed;
      demo.last = now;
      paint();
      raf = demo.playing ? requestAnimationFrame(tick) : 0;
    }
    function setPlaying(on) {
      demo.playing = on;
      $("#demo-play-lbl").textContent = on ? "Pause" : "Play";
      playBtn.classList.toggle("paused", !on);
      cancelAnimationFrame(raf);
      if (on) {
        demo.last = performance.now();
        raf = requestAnimationFrame(tick);
      }
    }
    function startTempo(e) {
      cancelAnimationFrame(raf);
      demo.e = e;
      demo.rig = Fig.rigFor(e);
      demo.phases = phasesFor(e);
      demo.clock = 0;
      demo.key = "";
      $("#tempo-track").innerHTML = demo.phases
        .map(
          (p) =>
            `<span style="--w:${p.dur}"><i></i><em>${esc(p.label)} ${p.dur} s</em></span>`,
        )
        .join("");
      $("#tempo-caption").textContent = caption(e);
      $("#fig-svg").setAttribute("viewBox", Fig.frame(demo.rig, 1.15));
      $("#fig-alt").textContent = `Animated coach demonstrating the ${e.name.toLowerCase()}`;
      // With reduced motion, start paused on the most telling position.
      if (reduceMotion && !e.hold && demo.phases[0]) {
        const at = demo.rig.thumb ?? 1;
        demo.clock = demo.phases[0].dur * 1000 * Math.min(0.999, at);
      }
      paint();
      setPlaying(!reduceMotion);
    }
    playBtn.addEventListener("click", () => setPlaying(!demo.playing));
    slowBtn.addEventListener("click", () => {
      demo.speed = demo.speed === 1 ? 0.5 : 1;
      slowBtn.setAttribute("aria-pressed", String(demo.speed !== 1));
    });
    $("#fig-svg").addEventListener("click", () => setPlaying(!demo.playing));

    // Card thumbnails: a still pose, animated while hovered or focused.
    const thumb = (e) => {
      const rig = Fig.rigFor(e);
      return `<span class="ex-fig" aria-hidden="true"><svg viewBox="${Fig.frame(rig, 4 / 3)}"><g class="fig">${Fig.draw(rig, rig.thumb ?? 1)}</g></svg></span>`;
    };
    const hover = { btn: null, raf: 0 };
    function stopHover() {
      if (!hover.btn) return;
      cancelAnimationFrame(hover.raf);
      const e = all.find((x) => x.id === hover.btn.dataset.ex),
        rig = Fig.rigFor(e),
        g = $(".ex-fig g", hover.btn);
      if (g) g.innerHTML = Fig.draw(rig, rig.thumb ?? 1);
      hover.btn = null;
    }
    function startHover(btn) {
      if (reduceMotion || hover.btn === btn) return;
      stopHover();
      const e = all.find((x) => x.id === btn.dataset.ex),
        g = $(".ex-fig g", btn);
      if (!e || !g) return;
      const rig = Fig.rigFor(e),
        phases = phasesFor(e),
        t0 = performance.now();
      hover.btn = btn;
      const frame = (now) => {
        g.innerHTML = Fig.draw(rig, sample(phases, now - t0).pos);
        hover.raf = requestAnimationFrame(frame);
      };
      hover.raf = requestAnimationFrame(frame);
    }
    const grid = $("#ex-grid");
    grid.addEventListener("pointerover", (ev) => {
      const b = ev.target.closest(".ex-btn");
      if (b) startHover(b);
    });
    grid.addEventListener("pointerout", (ev) => {
      const b = ev.target.closest(".ex-btn");
      if (b && !b.contains(ev.relatedTarget)) stopHover();
    });
    grid.addEventListener("focusin", (ev) => {
      const b = ev.target.closest(".ex-btn");
      if (b) startHover(b);
    });
    grid.addEventListener("focusout", stopHover);
    const videoId = (v) => {
      if (!v) return "";
      const m = String(v).match(
        /(?:v=|youtu\.be\/|embed\/|shorts\/)([\w-]{11})/,
      );
      return m ? m[1] : /^[\w-]{11}$/.test(v) ? v : "";
    };
    function open(id) {
      const e = all.find((x) => x.id === id);
      if (!e) return;
      current = shown.findIndex((x) => x.id === id);
      $("#dlg-meta").textContent = listText(e.muscles || []);
      $("#dlg-title").textContent = e.name;
      $("#dlg-tags").innerHTML =
        `<span class="tag">${esc(e.equipment)}</span>${levelTag(e)}`;
      $("#dlg-steps").innerHTML = (e.steps || [])
        .map((s) => `<li><span>${esc(s)}</span></li>`)
        .join("");
      $("#dlg-cues").innerHTML = (e.cues || [])
        .map((s) => `<li>${esc(s)}</li>`)
        .join("");
      $("#dlg-miss").innerHTML = (e.mistakes || [])
        .map((s) => `<li>${esc(s)}</li>`)
        .join("");
      const vid = videoId(e.video),
        box = $("#dlg-video");
      box.innerHTML = vid
        ? `<iframe src="https://www.youtube-nocookie.com/embed/${vid}" title="${esc(e.name)} demonstration" allow="encrypted-media; picture-in-picture" allowfullscreen loading="lazy"></iframe>`
        : "";
      box.hidden = !vid;
      $$("[data-step-ex]", dlg).forEach((b) => {
        b.hidden = !(shown.length > 1 && current > -1);
      });
      startTempo(e);
      if (!dlg.open) dlg.showModal();
      dlg.scrollTop = 0;
      history.replaceState(null, "", "#" + e.id);
    }
    dlg.addEventListener("click", (e) => {
      if (e.target === dlg || e.target.closest("[data-close]")) {
        dlg.close();
        return;
      }
      const s = e.target.closest("[data-step-ex]");
      if (s && shown.length) {
        current =
          (current + Number(s.dataset.stepEx) + shown.length) % shown.length;
        open(shown[current].id);
      }
    });
    dlg.addEventListener("close", () => {
      cancelAnimationFrame(raf);
      $("#dlg-video").innerHTML = "";
      history.replaceState(null, "", location.pathname + location.search);
    });

    apply(false);
    const fromHash = decodeURIComponent(location.hash.slice(1));
    if (fromHash && all.some((e) => e.id === fromHash)) open(fromHash);
  };

  /* ---------- Boot ---------- */
  async function init() {
    const page = document.body.dataset.page;
    const ready = [];
    try {
      cfg = derive(await loadConfig());
      Object.entries(cfg.theme || {}).forEach(([k, v]) => {
        if (v) document.documentElement.style.setProperty("--" + k, v);
      });
      const meta = cfg.pages?.[page] || {};
      document.title = `${fill(meta.title || "").replace(/\n/g, " ")} | ${cfg.gym.name}`;
      renderChrome();
      initHeader();
      renderPageHero(meta);
      bindText();
      if (Pages[page]) Pages[page]({ onReady: (fn) => ready.push(fn) });
      if (document.fonts)
        await Promise.race([document.fonts.ready, sleep(1200)]);
    } catch (err) {
      console.error("[site] Render error:", err);
    } finally {
      document.body.classList.remove("is-loading");
      requestAnimationFrame(() =>
        requestAnimationFrame(() => {
          document.body.classList.add("is-ready");
          ready.forEach((fn) => {
            try {
              fn();
            } catch (e) {
              console.error(e);
            }
          });
        }),
      );
    }
  }
  init();
})();
