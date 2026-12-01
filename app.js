/* =========================================================
   GymSystem — UI v2 · Arabic / English (switch from the globe)
   Front-end demo — data lives in data.js
   ========================================================= */
(() => {
  "use strict";
  const D = window.GYM_DEMO;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const root = document.documentElement;

  /* ---------- storage (safe) ---------- */
  const store = {
    get(k, d) { try { const v = localStorage.getItem("gym." + k); return v === null ? d : JSON.parse(v); } catch { return d; } },
    set(k, v) { try { localStorage.setItem("gym." + k, JSON.stringify(v)); } catch {} }
  };
  Object.assign(D.brand, store.get("brand", {}));

  /* =========================================================
     LANGUAGE
     L("عربي", "English") returns the text for the current language.
     Everything is rendered from functions, so a switch just re-renders.
     ========================================================= */
  let LANG = store.get("lang", "ar") === "en" ? "en" : "ar";
  const L = (ar, en) => LANG === "ar" ? ar : en;
  const isAr = () => LANG === "ar";

  const CUR = () => L("ج.م", "EGP");
  const MONTHS_AR = ["يناير", "فبراير", "مارس", "أبريل", "مايو", "يونيو", "يوليو", "أغسطس", "سبتمبر", "أكتوبر", "نوفمبر", "ديسمبر"];
  const MONTH_EN = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  const monthName = m => isAr() ? (MONTHS_AR[MONTH_EN.indexOf(m)] || m) : m;
  const DAYS_AR = { Sat: "السبت", Sun: "الأحد", Mon: "الاثنين", Tue: "الثلاثاء", Wed: "الأربعاء", Thu: "الخميس", Fri: "الجمعة" };
  const dayName = d => isAr() ? (DAYS_AR[d] || d) : d;
  const CAT_AR = { Men: "رجال", Women: "سيدات" };
  const KIND_AR = { Day: "يومي", Trial: "تجربة", Private: "خاص" };
  const ROLE_AR = { Admin: "مدير", Captain: "كابتن" };
  const catName = n => isAr() ? (CAT_AR[n] || n) : n;
  const kindName = n => isAr() ? (KIND_AR[n] || n) : n;
  const roleName = n => isAr() ? (ROLE_AR[n] || n) : n;
  const LOCALE = () => isAr() ? "ar-EG-u-nu-latn" : "en-GB";

  /* ---------- helpers ---------- */
  const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const pad = n => String(n).padStart(2, "0");
  const fmtNum = n => Number(n || 0).toLocaleString("en-US");
  const money = n => `<span class="num">${fmtNum(n)}</span> <small class="muted">${CUR()}</small>`;
  const N = s => `<bdi>${s}</bdi>`; // isolate ids / numbers / english bits inside arabic sentences
  const moneyTxt = n => `${N(fmtNum(n))} ${CUR()}`;
  const TODAY = new Date(D.today + "T00:00:00");
  const daysLeft = end => Math.round((new Date(end + "T00:00:00") - TODAY) / 864e5);
  const addDays = (iso, n) => { const d = new Date(iso + "T00:00:00"); d.setDate(d.getDate() + n); return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`; };
  const fmtDate = s => { const d = new Date(s + "T00:00:00"); return isNaN(d) ? esc(s) : d.toLocaleDateString(LOCALE(), { day: "numeric", month: "short", year: "numeric" }); };
  const nowTime = () => { const n = new Date(); return `${pad(n.getHours())}:${pad(n.getMinutes())}`; };
  const dur = n => isAr() ? (n === 1 ? "يوم" : n === 2 ? "يومين" : n <= 10 ? `${n} أيام` : `${n} يوم`) : (n === 1 ? "1 day" : `${n} days`);
  const daysText = d => d < 0 ? L(`انتهى من ${dur(-d)}`, `ended ${dur(-d)} ago`) : d === 0 ? L("ينتهي النهارده", "ends today") : L(`باقي ${dur(d)}`, `${dur(d)} left`);
  const statusOf = c => {
    const d = daysLeft(c.end);
    if (d < 0) return { k: "expired", cls: "bad", t: L("منتهي", "Expired"), d };
    if (d <= 7) return { k: "expiring", cls: "warn", t: L("قرّب يخلص", "Expiring"), d };
    return { k: "active", cls: "ok", t: L("ساري", "Active"), d };
  };
  const statusBadge = c => { const s = statusOf(c); return `<span class="badge badge-${s.cls}">${s.t}</span>`; };
  const hue = s => { let h = 7; for (const ch of String(s)) h = (h * 31 + ch.charCodeAt(0)) % 360; return h; };
  const initials = s => {
    const words = String(s || "?").replace(/^C\./, "").trim().split(/\s+/);
    // Arabic letters join when adjacent, so use a single clean letter for Arabic names
    if (/[؀-ۿ]/.test(words[0])) return words[0][0];
    return words.slice(0, 2).map(w => w[0]).join("").toUpperCase();
  };
  const iso = s => `⁨${s}⁩`; // bidi isolate for plain-text (textarea / WhatsApp)
  const avatar = (name, size = "") => `<span class="avatar ${size}" style="--h:${hue(name)}">${esc(initials(name))}</span>`;
  const who = (name, sub) => `<div class="who">${avatar(name, "avatar-sm")}<div class="who-text"><strong dir="auto">${esc(name)}</strong>${sub ? `<small>${sub}</small>` : ""}</div></div>`;
  const productName = bc => (D.products.find(p => String(p.barcode) === String(bc)) || {}).name || `#${bc}`;
  const findClient = id => D.clients.find(c => String(c.id) === String(id));

  /* ---------- icons (inline, stroke) ---------- */
  const ICONS = {
    home: '<path d="M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/>',
    users: '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75"/>',
    userPlus: '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M19 8v6M22 11h-6"/>',
    user: '<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>',
    scan: '<path d="M3 7V5a2 2 0 0 1 2-2h2M17 3h2a2 2 0 0 1 2 2v2M21 17v2a2 2 0 0 1-2 2h-2M7 21H5a2 2 0 0 1-2-2v-2"/><path d="m8 12 3 3 5-6"/>',
    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    barcode: '<path d="M3 5v14M6.5 5v14M9 5v14M13 5v14M15.5 5v14M18 5v14M21 5v14"/>',
    calendar: '<rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/>',
    cart: '<circle cx="9" cy="20" r="1.5"/><circle cx="18" cy="20" r="1.5"/><path d="M2 3h3l2.7 12.4a2 2 0 0 0 2 1.6h8.6a2 2 0 0 0 2-1.6L22 7H6"/>',
    box: '<path d="M21 8 12 3 3 8v8l9 5 9-5z"/><path d="m3 8 9 5 9-5M12 13v8"/>',
    wallet: '<path d="M20 7H5a2 2 0 0 1 0-4h13v4"/><path d="M3 5v14a2 2 0 0 0 2 2h15V7"/><circle cx="16" cy="14" r="1.2"/>',
    card: '<rect x="2" y="5" width="20" height="14" rx="2"/><path d="M2 10h20M6 15h4"/>',
    tag: '<path d="M20.6 13.4 13.4 20.6a2 2 0 0 1-2.8 0L3 13V3h10l7.6 7.6a2 2 0 0 1 0 2.8z"/><circle cx="7.5" cy="7.5" r="1.5"/>',
    coins: '<circle cx="9" cy="9" r="6"/><path d="M15.4 9.6a6 6 0 1 1-5.8 5.8"/><path d="M9 7v4M7.5 9h3"/>',
    shield: '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><path d="m9 12 2 2 4-4"/>',
    chart: '<path d="M3 3v18h18"/><path d="M7 15v2M11 11v6M15 7v10M19 12v5"/>',
    message: '<path d="M21 12a8 8 0 0 1-11.6 7.1L3 21l1.9-6.4A8 8 0 1 1 21 12z"/>',
    sliders: '<path d="M4 6h9M17 6h3M4 12h3M11 12h9M4 18h11M19 18h1"/><circle cx="15" cy="6" r="2"/><circle cx="9" cy="12" r="2"/><circle cx="17" cy="18" r="2"/>',
    database: '<ellipse cx="12" cy="5" rx="8" ry="3"/><path d="M4 5v14c0 1.7 3.6 3 8 3s8-1.3 8-3V5M4 12c0 1.7 3.6 3 8 3s8-1.3 8-3"/>',
    search: '<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>',
    bell: '<path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a1.9 1.9 0 0 0 3.4 0"/>',
    sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
    moon: '<path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/>',
    menu: '<path d="M4 6h16M4 12h16M4 18h16"/>',
    panel: '<rect x="3" y="3" width="18" height="18" rx="2"/><path d="M9 3v18M15 9l-3 3 3 3"/>',
    logout: '<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    edit: '<path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z"/>',
    trash: '<path d="M3 6h18M8 6V4h8v2M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/>',
    up: '<path d="m3 17 6-6 4 4 8-8M14 7h7v7"/>',
    down: '<path d="m3 7 6 6 4-4 8 8M14 17h7v-7"/>',
    x: '<path d="M18 6 6 18M6 6l12 12"/>',
    check: '<path d="M20 6 9 17l-5-5"/>',
    download: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M7 10l5 5 5-5M12 15V3"/>',
    upload: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M17 8l-5-5-5 5M12 3v12"/>',
    printer: '<path d="M6 9V2h12v7M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"/><rect x="6" y="14" width="12" height="8"/>',
    eye: '<path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
    eyeOff: '<path d="M9.9 4.2A10 10 0 0 1 12 4c6.4 0 10 8 10 8a17 17 0 0 1-2.2 3.2M6.6 6.6A17 17 0 0 0 2 12s3.6 8 10 8a9.7 9.7 0 0 0 5.4-1.6M3 3l18 18M9.9 9.9a3 3 0 0 0 4.2 4.2"/>',
    arrowRight: '<path d="M5 12h14M13 6l6 6-6 6"/>',
    chevron: '<path d="m9 6 6 6-6 6"/>',
    dumbbell: '<path d="M6.5 6.5v11M17.5 6.5v11M3 9v6M21 9v6M6.5 12h11"/>',
    zap: '<path d="M13 2 3 14h9l-1 8 10-12h-9z"/>',
    alert: '<path d="M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z"/><path d="M12 9v4M12 17h.01"/>',
    info: '<circle cx="12" cy="12" r="9"/><path d="M12 16v-4M12 8h.01"/>',
    send: '<path d="m22 2-7 20-4-9-9-4z"/><path d="M22 2 11 13"/>',
    refresh: '<path d="M21 12a9 9 0 1 1-3-6.7L21 8"/><path d="M21 3v5h-5"/>',
    file: '<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6"/>',
    trend: '<path d="M22 7 13.5 15.5 8.5 10.5 2 17"/><path d="M16 7h6v6"/>',
    globe: '<circle cx="12" cy="12" r="10"/><path d="M2 12h20M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/>'
  };
  // icons that point in the reading direction get mirrored in RTL (via CSS)
  const FLIP = new Set(["arrowRight", "chevron", "logout", "panel", "send"]);
  const icon = (n, cls = "") => `<svg class="ico ${FLIP.has(n) ? "flip" : ""} ${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[n] || ""}</svg>`;

  /* ---------- navigation model ---------- */
  const NAV = () => [
    { group: L("نظرة عامة", "Overview"), items: [["dashboard", L("الرئيسية", "Dashboard"), "home"], ["reports", L("التقارير", "Reports"), "chart"]] },
    { group: L("الأعضاء", "Members"), items: [["clients", L("الأعضاء", "Clients"), "users"], ["attendance", L("تسجيل الحضور", "Check-in"), "scan"], ["attendance-history", L("سجل الحضور", "Attendance log"), "clock"], ["barcode", L("الباركود", "Barcodes"), "barcode"], ["payments", L("المدفوعات", "Payments"), "wallet"]] },
    { group: L("العمليات", "Business"), items: [["sessions", L("الجلسات", "Sessions"), "calendar"], ["sales", L("المبيعات", "Sales"), "cart"], ["products", L("المنتجات", "Products"), "box"], ["expenses", L("المصروفات", "Expenses"), "coins"]] },
    { group: L("الاشتراكات", "Memberships"), items: [["cards", L("الباقات والكروت", "Plans & cards"), "card"], ["categories", L("الفئات", "Categories"), "tag"]] },
    { group: L("الفريق", "Team"), items: [["staff", L("الكباتن", "Captains"), "dumbbell"], ["admins", L("المديرين", "Admins"), "shield"]] },
    { group: L("النظام", "System"), items: [["messages", L("الرسائل", "Messages"), "message"], ["settings", L("الإعدادات", "Settings"), "sliders"], ["backup", L("النسخ الاحتياطي", "Backup & restore"), "database"]] }
  ];
  const PAGES = () => { const p = {}; NAV().forEach(g => g.items.forEach(([id, label, ic]) => { p[id] = { label, icon: ic, group: g.group }; })); return p; };
  const PAGE_IDS = new Set(NAV().flatMap(g => g.items.map(i => i[0])));

  const state = { view: "", arg: "", lists: {}, flash: null };

  /* =========================================================
     TOASTS & MODAL
     ========================================================= */
  function toast(msg, type = "ok", action) {
    const wrap = $("#toasts");
    const el = document.createElement("div");
    const ic = { ok: "check", warn: "alert", bad: "x", info: "info" }[type] || "check";
    el.className = `toast t-${type}`;
    el.innerHTML = `<div class="toast-ico">${icon(ic)}</div><span dir="auto">${esc(msg)}</span>${action ? `<button type="button">${esc(action.label)}</button>` : ""}`;
    wrap.appendChild(el);
    const kill = () => { el.classList.add("out"); setTimeout(() => el.remove(), 250); };
    if (action) $("button", el).addEventListener("click", () => { action.run(); kill(); });
    setTimeout(kill, action ? 5000 : 2600);
    while (wrap.children.length > 4) wrap.firstChild.remove();
  }

  function confirmBox({ title, text, ok, danger = true, iconName = "trash" }) {
    return new Promise(resolve => {
      const ov = $("#modal"), box = $("#modalBox");
      box.innerHTML = `
        <div class="big-ico ${danger ? "bad" : ""}" style="margin:0">${icon(iconName)}</div>
        <h3>${esc(title)}</h3><p>${text}</p>
        <div class="modal-actions">
          <button class="btn btn-outline" data-r="0" type="button">${L("إلغاء", "Cancel")}</button>
          <button class="btn ${danger ? "btn-danger" : "btn-primary"}" data-r="1" type="button">${esc(ok || L("تأكيد", "Confirm"))}</button>
        </div>`;
      ov.hidden = false;
      $('[data-r="1"]', box).focus();
      const done = v => { ov.hidden = true; ov.onclick = null; document.removeEventListener("keydown", onKey); resolve(v); };
      const onKey = e => { if (e.key === "Escape") done(false); };
      document.addEventListener("keydown", onKey);
      ov.onclick = e => { if (e.target === ov) return done(false); const b = e.target.closest("[data-r]"); if (b) done(b.dataset.r === "1"); };
    });
  }

  function download(name, text, type = "text/plain") {
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob(["﻿" + text], { type }));
    a.download = name;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  }
  const csv = rows => rows.map(r => r.map(v => `"${String(v ?? "").replace(/"/g, '""')}"`).join(",")).join("\n");

  /* =========================================================
     CHARTS (always drawn left-to-right)
     ========================================================= */
  const CHARTS = {};
  let sparkId = 0;
  const niceMax = v => { if (v <= 0) return 1; const p = Math.pow(10, Math.floor(Math.log10(v))); const n = v / p; return (n <= 1 ? 1 : n <= 2 ? 2 : n <= 2.5 ? 2.5 : n <= 5 ? 5 : 10) * p; };
  const short = v => v >= 1000 ? (v / 1000).toFixed(1).replace(/\.0$/, "") + "k" : String(Math.round(v));
  const roundTop = (x, y, w, h, r) => { if (h <= 0) return ""; r = Math.min(r, h, w / 2); return `M${x},${y + h}V${y + r}Q${x},${y} ${x + r},${y}H${x + w - r}Q${x + w},${y} ${x + w},${y + r}V${y + h}Z`; };

  function spark(vals, cls = "") {
    const W = 96, H = 32, mn = Math.min(...vals), mx = Math.max(...vals);
    const sx = i => 2 + i * (W - 4) / (vals.length - 1);
    const sy = v => H - 3 - ((v - mn) / ((mx - mn) || 1)) * (H - 8);
    const pts = vals.map((v, i) => `${sx(i).toFixed(1)},${sy(v).toFixed(1)}`).join("L");
    const id = "sg" + (++sparkId);
    return `<svg class="spark ${cls}" viewBox="0 0 ${W} ${H}" aria-hidden="true"><defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="currentColor" stop-opacity=".3"/><stop offset="1" stop-color="currentColor" stop-opacity="0"/></linearGradient></defs><path d="M${pts}L${W - 2},${H}L2,${H}Z" fill="url(#${id})"/><path class="line" d="M${pts}"/></svg>`;
  }

  function drawBarChart(el) {
    const cfg = CHARTS[el.dataset.chart];
    if (!cfg) return;
    const W = Math.max(260, el.clientWidth), H = cfg.h || 230;
    const pl = 40, pr = 6, pt = 24, pb = 26;
    const { labels, series } = cfg;
    const n = labels.length, max = niceMax(Math.max(...series.flatMap(s => s.values)));
    const iw = W - pl - pr, ih = H - pt - pb, band = iw / n;
    const gap = 2, groupW = Math.min(band * .64, series.length * 30);
    const bw = (groupW - gap * (series.length - 1)) / series.length;
    const y = v => pt + ih - (v / max) * ih;
    const every = W < 560 && n > 8 ? 2 : 1;
    let grid = "", bars = "", hits = "", xl = "", dl = "";
    for (let i = 0; i <= 4; i++) {
      const yy = y(max * i / 4).toFixed(1);
      grid += `<line class="gridline" x1="${pl}" x2="${W - pr}" y1="${yy}" y2="${yy}"/><text class="axis-label" x="${pl - 8}" y="${+yy + 4}" text-anchor="end">${short(max * i / 4)}</text>`;
    }
    labels.forEach((lab, i) => {
      const gx = pl + band * i + (band - groupW) / 2;
      series.forEach((s, j) => {
        const v = s.values[i], x = gx + j * (bw + gap), top = y(v);
        const dim = cfg.highlight != null && cfg.highlight !== i ? " dim" : "";
        bars += `<path class="bar ${s.cls || ""}${dim}" d="${roundTop(x, top, bw, pt + ih - top, 4)}"/>`;
      });
      hits += `<rect class="hit" data-i="${i}" x="${pl + band * i}" y="${pt - 10}" width="${band}" height="${ih + 10}" rx="8"/>`;
      if (i % every === 0 || i === n - 1) xl += `<text class="axis-label" x="${pl + band * i + band / 2}" y="${H - 6}" text-anchor="middle">${lab}</text>`;
    });
    if (cfg.highlight != null) {
      const i = cfg.highlight, gx = pl + band * i + (band - groupW) / 2;
      dl = `<text class="bar-label" x="${gx + bw / 2}" y="${y(series[0].values[i]) - 8}" text-anchor="middle">${short(series[0].values[i])}</text>`;
    }
    el.innerHTML = `<svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(cfg.aria || "")}">${grid}${bars}${dl}${xl}${hits}</svg><div class="tip" dir="${isAr() ? "rtl" : "ltr"}"></div>`;
    const tip = $(".tip", el);
    $$(".hit", el).forEach(r => {
      r.addEventListener("mouseenter", () => {
        const i = +r.dataset.i;
        tip.innerHTML = `<span>${esc(cfg.tipTitle ? cfg.tipTitle(i) : labels[i])}</span>` +
          series.map(s => `<b>${s.name ? `<span>${esc(s.name)}: </span>` : ""}${N(fmtNum(s.values[i]))}${cfg.unit ? ` <span>${cfg.unit}</span>` : ""}</b>`).join("");
        tip.style.left = (pl + band * i + band / 2) + "px";
        tip.style.top = Math.min(...series.map(s => y(s.values[i]))) + "px";
        tip.classList.add("show");
      });
      r.addEventListener("mouseleave", () => tip.classList.remove("show"));
    });
  }
  const mountCharts = () => $$("[data-chart]").forEach(drawBarChart);
  let rz;
  window.addEventListener("resize", () => { clearTimeout(rz); rz = setTimeout(mountCharts, 120); });

  /* =========================================================
     SHELL: sidebar, topbar, popovers, static text
     ========================================================= */
  function expiringList() {
    return D.clients.map(c => ({ c, s: statusOf(c) }))
      .filter(x => x.s.k !== "active" && x.s.d >= -14)
      .sort((a, b) => a.s.d - b.s.d);
  }

  // static HTML: Arabic is written in the markup, English sits in data-en / data-en-ph / data-en-aria
  function applyStatic() {
    $$("[data-en]").forEach(el => { if (el.dataset.ar == null) el.dataset.ar = el.innerHTML; el.innerHTML = isAr() ? el.dataset.ar : el.dataset.en; });
    $$("[data-en-ph]").forEach(el => { if (el.dataset.arPh == null) el.dataset.arPh = el.placeholder; el.placeholder = isAr() ? el.dataset.arPh : el.dataset.enPh; });
    $$("[data-en-aria]").forEach(el => { if (el.dataset.arAria == null) el.dataset.arAria = el.getAttribute("aria-label") || ""; el.setAttribute("aria-label", isAr() ? el.dataset.arAria : el.dataset.enAria); });
    $("#loginBtn").innerHTML = `<span class="btn-label">${L("تسجيل الدخول", "Sign in")}</span>`;
    $("#btnQuickCheck").innerHTML = `${icon("scan")} ${L("تسجيل حضور", "Check-in")}`;
    $("#btnCollapse").innerHTML = `${icon("panel")}<span>${L("تصغير القائمة", "Collapse")}</span>`;
    $("#btnCollapse").setAttribute("aria-label", L("تصغير القائمة", "Collapse sidebar"));
    $("#btnLang").innerHTML = `${icon("globe")}<span class="lang-code">${L("ع", "EN")}</span>`;
    $("#togglePass").setAttribute("aria-label", L("إظهار كلمة المرور", "Show password"));
    $$(".lang-switch [data-lang]").forEach(b => { b.classList.toggle("active", b.dataset.lang === LANG); b.setAttribute("aria-pressed", b.dataset.lang === LANG); });
  }

  function renderLangPop() {
    const opt = (code, flag, name, sub) => `
      <button class="pop-item lang-opt ${LANG === code ? "active" : ""}" type="button" data-lang="${code}" lang="${code}">
        <span class="lang-flag">${flag}</span>
        <div><span>${name}</span><small>${sub}</small></div>
        <span class="lang-check">${icon("check")}</span>
      </button>`;
    $("#langPop").innerHTML = `
      <div class="pop-head"><span>${L("اللغة", "Language")}</span><kbd>Alt L</kbd></div>
      ${opt("ar", "ع", "العربية", "من اليمين لليسار")}
      ${opt("en", "EN", "English", "Left to right")}`;
  }

  function renderSidebar() {
    const exp = D.clients.filter(c => statusOf(c).k === "expiring").length;
    $("#sideNav").innerHTML = NAV().map(g => `
      <div class="side-group">
        <div class="side-group-label">${g.group}</div>
        ${g.items.map(([id, label, ic]) => `
          <a class="side-link" href="#${id}" data-nav="${id}" title="${label}">
            ${icon(ic)}<span>${label}</span>
            ${id === "messages" && exp ? `<span class="side-badge hot">${exp}</span>` : id === "clients" ? `<span class="side-badge">${fmtNum(D.stats.clients)}</span>` : ""}
          </a>`).join("")}
      </div>`).join("");
  }

  function setActiveNav(view) {
    const F = FORMS();
    const active = F[view] ? F[view].parent : view;
    $$(".side-link").forEach(a => a.classList.toggle("active", a.dataset.nav === active));
  }

  function setTitle(view) {
    const f = FORMS()[view], P = PAGES();
    let label, group, parent;
    if (f) { label = f.title[state.arg ? 1 : 0]; parent = f.parent; group = P[parent].group; }
    else { const p = P[view] || P.dashboard; label = p.label; group = p.group; }
    $("#pageTitle").textContent = label;
    $("#crumbs").innerHTML = `<a href="#dashboard" data-nav="dashboard">${esc(D.brand.gymName)}</a><span class="sep">/</span><span>${group}</span>` +
      (parent ? `<span class="sep">/</span><a href="#${parent}" data-nav="${parent}">${P[parent].label}</a>` : "");
    document.title = `${label} · ${D.brand.gymName}`;
  }

  function renderBell() {
    const list = expiringList();
    $("#bellDot").style.display = list.length ? "" : "none";
    $("#bellPop").innerHTML = `
      <div class="pop-head"><span>${L("اشتراكات محتاجة متابعة", "Memberships needing attention")}</span><span class="badge badge-warn plain">${list.length}</span></div>
      ${list.length ? list.slice(0, 6).map(({ c, s }) => `
        <button class="pop-item" data-nav="messages/${c.id}" type="button">
          ${avatar(c.name, "avatar-sm")}
          <div style="flex:1;min-width:0"><span dir="auto">${esc(c.name)}</span><small>${N(esc(c.card))} · ${daysText(s.d)}</small></div>
          <span class="badge badge-${s.cls}">${s.t}</span>
        </button>`).join("") : `<div class="feed-empty">${L("كل الاشتراكات تمام 🎉", "All memberships are healthy 🎉")}</div>`}
      <div class="pop-sep"></div>
      <button class="pop-item" data-nav="clients" type="button" data-chip="expiring">${icon("users")} ${L("عرض كل الأعضاء", "View all clients")}</button>`;
  }

  function renderUserPop() {
    const dark = root.dataset.theme !== "light";
    $("#userPop").innerHTML = `
      <div class="pop-head" style="justify-content:flex-start;gap:.7rem">${avatar(D.user.name)}<div><div dir="auto">${esc(D.user.name)}</div><small class="muted" style="font-weight:600">${esc(roleName(D.user.role))}</small></div></div>
      <div class="pop-sep"></div>
      <button class="pop-item" type="button" data-action="theme">${icon(dark ? "sun" : "moon")} ${dark ? L("الوضع الفاتح", "Light mode") : L("الوضع الداكن", "Dark mode")}</button>
      <button class="pop-item" type="button" data-lang="${isAr() ? "en" : "ar"}">${icon("globe")} ${isAr() ? "English" : "العربية"}</button>
      <button class="pop-item" type="button" data-nav="settings">${icon("sliders")} ${L("الإعدادات", "Settings")}</button>
      <button class="pop-item" type="button" data-action="search">${icon("search")} ${L("بحث", "Search")} <kbd style="margin-inline-start:auto">Ctrl K</kbd></button>
      <div class="pop-sep"></div>
      <button class="pop-item danger" type="button" data-action="logout">${icon("logout")} ${L("تسجيل الخروج", "Sign out")}</button>`;
  }

  function applyBrand() {
    const b = D.brand;
    ["#brandText", "#loginTitle", "#loginHeroTitle"].forEach(s => { const el = $(s); if (el) el.textContent = b.gymName; });
    $("#footBrand").textContent = `${b.gymName} · GymSystem`;
    $("#logoImg").src = b.logo; $("#loginLogo").src = b.logo; $("#loginBgImg").src = b.loginBg;
    $("#userName").textContent = D.user.name; $("#userRole").textContent = roleName(D.user.role);
    const av = $("#userAvatar"); av.textContent = initials(D.user.name); av.style.setProperty("--h", hue(D.user.name));
  }

  function setTheme(t) {
    root.dataset.theme = t; store.set("theme", t);
    $("#btnTheme").innerHTML = icon(t === "light" ? "moon" : "sun");
    renderUserPop();
  }
  function setAccent(a) { root.dataset.accent = a; store.set("accent", a); mountCharts(); }

  function setLang(l, silent) {
    if (l !== "ar" && l !== "en") return;
    const changed = l !== LANG;
    LANG = l; store.set("lang", l);
    root.lang = l; root.dir = l === "ar" ? "rtl" : "ltr";
    applyStatic(); applyBrand(); renderSidebar(); renderBell(); renderUserPop(); renderLangPop();
    if (document.body.classList.contains("app-mode")) render(); else document.title = `${L("تسجيل الدخول", "Sign in")} · ${D.brand.gymName}`;
    if (changed && !silent) {
      document.body.classList.remove("lang-switching"); void document.body.offsetWidth;
      document.body.classList.add("lang-switching");
      setTimeout(() => document.body.classList.remove("lang-switching"), 400);
      toast(L("تم التحويل للعربية", "Switched to English"), "info");
    }
  }

  function closePops() { $$(".popover").forEach(p => p.classList.remove("open")); }

  /* =========================================================
     ROUTER
     ========================================================= */
  function parseHash() {
    const h = decodeURIComponent(location.hash.slice(1)) || "login";
    const [view, ...rest] = h.split("/");
    return { view, arg: rest.join("/") };
  }
  function go(path) {
    if (decodeURIComponent(location.hash.slice(1)) === path) render();
    else location.hash = path;
  }

  function render() {
    let { view, arg } = parseHash();
    closePops();
    $("#app").classList.remove("nav-open");
    if (view === "login") { document.body.classList.remove("app-mode"); document.title = `${L("تسجيل الدخول", "Sign in")} · ${D.brand.gymName}`; setTimeout(() => $("#loginUser").focus(), 50); return; }
    const F = FORMS(), LS = LISTS();
    if (!PAGE_IDS.has(view) && !F[view]) view = "dashboard";
    document.body.classList.add("app-mode");
    state.view = view; state.arg = arg;
    setActiveNav(view);
    setTitle(view);
    const content = $("#content");
    content.innerHTML = `<section class="view" data-view="${view}"></section>`;
    const sec = content.firstElementChild;
    const fn = RENDER[view] || (F[view] && (r => renderForm(r, view, arg))) || (LS[view] && (r => renderList(r, view)));
    fn(sec, arg);
    mountCharts();
    window.scrollTo({ top: 0 });
  }

  /* =========================================================
     DASHBOARD
     ========================================================= */
  const greeting = () => { const h = new Date().getHours(); return h < 12 ? L("صباح الخير", "Good morning") : h < 18 ? L("مساء الخير", "Good afternoon") : L("مساء الخير", "Good evening"); };

  function renderDashboard(sec) {
    const S = D.stats;
    const rev = D.revenueMonthly, wk = D.checkinsWeek;
    const revDelta = Math.round((rev[11].v - rev[10].v) / rev[10].v * 100);
    const exp = expiringList();
    const today = new Date().toLocaleDateString(LOCALE(), { weekday: "long", day: "numeric", month: "long" });
    const mixTotal = D.memberMix.Men + D.memberMix.Women;
    const pct = v => Math.round(v / mixTotal * 100);

    CHARTS.rev = { labels: rev.map(r => monthName(r.m)), series: [{ values: rev.map(r => r.v) }], highlight: 11, unit: CUR(), h: 300, aria: L("الإيراد الشهري لآخر 12 شهر", "Monthly revenue, last 12 months"), tipTitle: i => `${monthName(rev[i].m)} ${i < 9 ? 2025 : 2026}` };
    CHARTS.week = { labels: wk.map(r => dayName(r.d)), series: [{ values: wk.map(r => r.v) }], highlight: wk.length - 1, unit: L("زيارة", "visits"), h: 170, aria: L("الحضور خلال الأسبوع", "Check-ins this week") };

    sec.innerHTML = `
      <div class="hero">
        <img class="hero-img" src="${esc(D.brand.dashboard)}" alt="" />
        <div class="hero-inner">
          <div>
            <div class="hero-greet"><span class="live-dot"></span>${greeting()}</div>
            <h2>${L(`أهلاً بيك يا ${N(esc(D.user.name))}`, `Welcome back, ${esc(D.user.name)}`)} 👋</h2>
            <div class="hero-sub"><span>${today}</span><span class="hero-clock" id="heroClock">${nowTime()}</span><span>${esc(D.brand.gymName)}</span></div>
            <form class="quick-scan" id="quickScan">
              ${icon("scan")}
              <input id="quickScanInput" placeholder="${L("اعمل Scan للباركود أو اكتب رقم العضو…", "Scan barcode or type member ID…")}" inputmode="numeric" autocomplete="off" />
              <button class="btn btn-primary btn-sm" type="submit">${L("تسجيل حضور", "Check in")}</button>
            </form>
          </div>
          <div class="hero-stats">
            <div class="hero-stat"><small>${L("حضور النهارده", "Check-ins today")}</small><strong class="num">${fmtNum(S.checkinsToday)}</strong></div>
            <div class="hero-stat"><small>${L("إيراد النهارده", "Revenue today")}</small><strong class="num">${fmtNum(S.revenueToday)}</strong></div>
            <div class="hero-stat"><small>${L("جداد الشهر ده", "New this month")}</small><strong class="num">+${S.newThisMonth}</strong></div>
          </div>
        </div>
      </div>

      <div class="grid g-4">
        <a class="card kpi" href="#clients" data-nav="clients">
          <div class="kpi-top"><span class="kpi-label">${L("إجمالي الأعضاء", "Total members")}</span><span class="kpi-ico">${icon("users")}</span></div>
          <div class="kpi-value num">${fmtNum(S.clients)}</div>
          <div class="kpi-foot"><span class="delta up">${icon("up")} ${N("+" + S.newThisMonth)} <span>${L("الشهر ده", "this month")}</span></span>${spark([98, 104, 109, 112, 116, 120, 124, 128])}</div>
        </a>
        <a class="card kpi" href="#clients" data-nav="clients">
          <div class="kpi-top"><span class="kpi-label">${L("اشتراكات سارية", "Active memberships")}</span><span class="kpi-ico info">${icon("shield")}</span></div>
          <div class="kpi-value">${N(fmtNum(S.active))}<small>${N(Math.round(S.active / S.clients * 100) + "%")}</small></div>
          <div class="kpi-foot"><span class="delta up">${icon("up")} ${N("3.2%")} <span>${L("عن فبراير", "vs Feb")}</span></span>${spark([590, 602, 598, 611, 620, 628, 635, 642])}</div>
        </a>
        <a class="card kpi" href="#reports" data-nav="reports">
          <div class="kpi-top"><span class="kpi-label">${L("إيراد شهر مارس", "Revenue · March")}</span><span class="kpi-ico violet">${icon("wallet")}</span></div>
          <div class="kpi-value">${N(fmtNum(S.revenueMonth))}<small>${CUR()}</small></div>
          <div class="kpi-foot"><span class="delta ${revDelta >= 0 ? "up" : "down"}">${icon(revDelta >= 0 ? "up" : "down")} ${N(Math.abs(revDelta) + "%")} <span>${L("عن فبراير", "vs Feb")}</span></span>${spark(rev.slice(-8).map(r => r.v))}</div>
        </a>
        <a class="card kpi" href="#messages" data-nav="messages">
          <div class="kpi-top"><span class="kpi-label">${L("بتخلص خلال 7 أيام", "Expiring in 7 days")}</span><span class="kpi-ico warn">${icon("alert")}</span></div>
          <div class="kpi-value num">${S.expiring}</div>
          <div class="kpi-foot"><span class="delta down">${icon("bell")} <span>${L("ابعت تذكير", "send reminders")}</span></span>${spark([22, 25, 31, 28, 30, 34, 33, 37], "warn")}</div>
        </a>
      </div>

      <div class="grid g-main">
        <div class="card">
          <div class="card-head">
            <div><h3>${L("الإيرادات", "Revenue")}</h3><p>${L(`الدخل الشهري لآخر 12 شهر (${CUR()})`, `Monthly income, last 12 months (${CUR()})`)}</p></div>
            <a class="link-more" href="#reports" data-nav="reports">${L("التقرير الكامل", "Full report")} ${icon("arrowRight")}</a>
          </div>
          <div class="card-body"><div class="chart" data-chart="rev"></div></div>
        </div>
        <div class="card">
          <div class="card-head"><div><h3>${L("الحضور الأسبوع ده", "Check-ins this week")}</h3><p>${L("زيارات كل يوم · النهارده مميز باللون", "Daily visits · today highlighted")}</p></div></div>
          <div class="card-body">
            <div class="chart" data-chart="week"></div>
            <div class="mix" style="margin-top:1.1rem">
              <div style="font-weight:700;font-size:.9rem">${L("الأعضاء حسب الفئة", "Members by category")}</div>
              <div class="mix-bar" role="img" aria-label="${catName("Men")} ${pct(D.memberMix.Men)}%, ${catName("Women")} ${pct(D.memberMix.Women)}%">
                <span style="width:${pct(D.memberMix.Men)}%;background:var(--s1)"></span><span style="width:${pct(D.memberMix.Women)}%;background:var(--s2)"></span>
              </div>
              <div class="mix-rows">
                <div class="mix-row"><i style="background:var(--s1)"></i>${catName("Men")}<b class="num">${fmtNum(D.memberMix.Men)}</b><span class="num">${pct(D.memberMix.Men)}%</span></div>
                <div class="mix-row"><i style="background:var(--s2)"></i>${catName("Women")}<b class="num">${fmtNum(D.memberMix.Women)}</b><span class="num">${pct(D.memberMix.Women)}%</span></div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div class="grid g-3">
        <div class="card">
          <div class="card-head"><div><h3>${L("آخر حضور", "Latest check-ins")}</h3><p>${L("مباشر من الريسبشن", "Live from the front desk")}</p></div><a class="link-more" href="#attendance" data-nav="attendance">${L("تسجيل حضور", "Check-in")} ${icon("arrowRight")}</a></div>
          <div class="card-body"><div class="feed">
            ${D.attendanceToday.slice(0, 5).map(a => `
              <div class="feed-item">${who(a.name, `${N(esc(a.card))} · ${L("زيارة رقم", "visit #")}${N(a.attend)}`)}<span class="feed-time">${a.time}</span></div>`).join("") || `<div class="feed-empty">${L("مفيش حضور لسه النهارده", "No check-ins yet today")}</div>`}
          </div></div>
        </div>
        <div class="card">
          <div class="card-head"><div><h3>${L("محتاجين متابعة", "Needs attention")}</h3><p>${L("قرّبوا يخلصوا أو خلصوا قريب", "Expiring or recently expired")}</p></div><a class="link-more" href="#clients" data-nav="clients">${L("الكل", "All")} ${icon("arrowRight")}</a></div>
          <div class="card-body"><div class="feed">
            ${exp.slice(0, 5).map(({ c, s }) => `
              <div class="feed-item">${who(c.name, `${N(esc(c.card))} · ${daysText(s.d)}`)}
                <a class="btn btn-soft btn-sm" href="#messages/${c.id}" data-nav="messages/${c.id}" title="${L("تذكير على واتساب", "Send WhatsApp reminder")}">${icon("send")} ${L("تذكير", "Remind")}</a>
              </div>`).join("") || `<div class="feed-empty">${L("كل الأعضاء تمام 🎉", "Everyone is up to date 🎉")}</div>`}
          </div></div>
        </div>
        <div class="card">
          <div class="card-head"><div><h3>${L("إجراءات سريعة", "Quick actions")}</h3><p>${L("أكتر حاجات بتستخدمها", "Most-used shortcuts")}</p></div></div>
          <div class="card-body"><div class="qa-grid">
            ${[["client-create", L("إضافة عضو", "Add client"), "userPlus", ""], ["attendance", L("تسجيل حضور", "Check-in"), "scan", "info"], ["sale-create", L("بيع جديد", "New sale"), "cart", "violet"],
               ["session-create", L("جلسة يومية", "Day session"), "calendar", ""], ["expense-create", L("إضافة مصروف", "Add expense"), "coins", "warn"], ["barcode", L("باركود", "Barcode"), "barcode", "info"]]
              .map(([v, l, ic, c]) => `<a class="qa" href="#${v}" data-nav="${v}"><span class="kpi-ico ${c}">${icon(ic)}</span>${l}</a>`).join("")}
          </div></div>
        </div>
      </div>`;

    $("#quickScan").addEventListener("submit", e => {
      e.preventDefault();
      const id = $("#quickScanInput").value.trim();
      if (!id) return $("#quickScanInput").focus();
      const c = findClient(id);
      if (!c) return toast(L(`مفيش عضو برقم ${id}`, `No member with ID ${id}`), "bad");
      go(`attendance/${c.id}`);
    });
  }

  /* =========================================================
     GENERIC LISTS
     ========================================================= */
  const meter = (v, max) => `<span class="meter"><span class="meter-track"><span class="meter-fill" style="width:${Math.min(100, Math.round(v / (max || 1) * 100))}%"></span></span><span class="num strong">${fmtNum(v)}</span></span>`;
  const sumBy = (arr, k) => arr.reduce((s, x) => s + Number(x[k] || 0), 0);
  const stripCard = (ic, cls, value, label) => `<div class="card"><span class="kpi-ico ${cls}">${icon(ic)}</span><div><strong>${value}</strong><small>${label}</small></div></div>`;

  const LISTS = () => ({
    clients: {
      coll: () => D.clients, key: "id", add: "client-create", addLabel: L("إضافة عضو", "Add client"), one: L("العضو", "member"), unit: L("عضو", "members"),
      sub: L("كل الأعضاء، باقاتهم، وحالة اشتراك كل واحد النهارده.", "Every member, their plan and where they stand today."),
      search: c => `${c.id} ${c.name} ${c.phone} ${c.captain} ${c.card}`,
      chips: [
        { id: "all", label: L("الكل", "All") },
        { id: "active", label: L("ساري", "Active"), f: c => statusOf(c).k === "active" },
        { id: "expiring", label: L("قرّب يخلص", "Expiring"), f: c => statusOf(c).k === "expiring" },
        { id: "expired", label: L("منتهي", "Expired"), f: c => statusOf(c).k === "expired" }
      ],
      strip: () => {
        const by = k => D.clients.filter(c => statusOf(c).k === k).length;
        return stripCard("users", "", N(fmtNum(D.clients.length)), L("عضو في القائمة", "Members in list")) + stripCard("shield", "info", by("active"), L("ساري", "Active")) +
          stripCard("alert", "warn", by("expiring"), L("بيخلص خلال 7 أيام", "Expiring ≤ 7 days")) + stripCard("x", "violet", by("expired"), L("منتهي", "Expired"));
      },
      cols: [
        { k: "name", label: L("العضو", "Member"), r: c => who(c.name, `${N("#" + c.id)} · <span class="num">${esc(c.phone)}</span>`) },
        { k: "captain", label: L("الكابتن", "Captain"), r: c => N(esc(c.captain)) },
        { k: "card", label: L("الباقة", "Plan"), r: c => `${N(esc(c.card))}<span class="days">${catName(c.category)}</span>` },
        { k: "end", label: L("تنتهي", "Ends"), r: c => `${fmtDate(c.end)}<span class="days">${daysText(daysLeft(c.end))}</span>` },
        { k: "attend", label: L("الزيارات", "Visits"), r: c => meter(c.attend, 12) },
        { k: "status", label: L("الحالة", "Status"), v: c => daysLeft(c.end), r: statusBadge }
      ],
      actions: ["checkin", "remind", "edit", "delete"], name: c => c.name
    },
    "attendance-history": {
      coll: () => D.attendanceHistory, key: "id", one: L("السجل", "record"), unit: L("سجل", "records"),
      sub: L("عدد الزيارات في كل فترة اشتراك.", "Visit count per membership period."),
      search: a => `${a.id} ${a.name}`,
      cols: [
        { k: "name", label: L("العضو", "Member"), r: a => who(a.name, N("#" + a.id)) },
        { k: "start", label: L("الفترة", "Period"), r: a => `${fmtDate(a.start)} ${L("←", "→")} ${fmtDate(a.end)}` },
        { k: "count", label: L("الزيارات", "Visits"), r: a => meter(a.count, 12) },
        { k: "status", label: L("الحالة", "Status"), v: a => daysLeft(a.end), r: statusBadge }
      ],
      actions: ["checkin"]
    },
    sessions: {
      coll: () => D.sessions, key: "id", add: "session-create", addLabel: L("إضافة جلسة", "Add session"), one: L("الجلسة", "session"), unit: L("جلسة", "sessions"),
      sub: L("الحصص اليومية والتجربة والتدريب الخاص.", "Day passes, trials and private sessions."),
      search: s => `${s.id} ${s.name} ${s.phone} ${s.kind} ${KIND_AR[s.kind]} ${s.by}`,
      chips: [{ id: "all", label: L("الكل", "All") }, { id: "Day", label: kindName("Day"), f: s => s.kind === "Day" }, { id: "Trial", label: kindName("Trial"), f: s => s.kind === "Trial" }, { id: "Private", label: kindName("Private"), f: s => s.kind === "Private" }],
      cols: [
        { k: "name", label: L("الضيف", "Guest"), r: s => who(s.name, `<span class="num">${esc(s.phone)}</span>`) },
        { k: "kind", label: L("النوع", "Type"), r: s => `<span class="badge plain ${s.kind === "Private" ? "badge-acc" : s.kind === "Trial" ? "badge-info" : "badge-mute"}">${esc(kindName(s.kind))}</span>` },
        { k: "price", label: L("السعر", "Price"), r: s => money(s.price) },
        { k: "date", label: L("التاريخ", "Date"), r: s => fmtDate(s.date) },
        { k: "by", label: L("الكابتن", "Captain"), r: s => N(esc(s.by)) }
      ],
      actions: ["edit", "delete"], name: s => s.name
    },
    sales: {
      coll: () => D.sales, key: "id", add: "sale-create", addLabel: L("بيع جديد", "New sale"), one: L("عملية البيع", "sale"), unit: L("عملية", "sales"),
      sub: L("مبيعات المكملات والشوب.", "Supplements & shop sales."),
      search: s => `${s.id} ${s.buyer} ${s.phone} ${productName(s.barcode)}`,
      strip: () => stripCard("cart", "", D.sales.length, L("عمليات بيع", "Sales")) + stripCard("wallet", "violet", moneyTxt(sumBy(D.sales, "total")), L("إجمالي الدخل", "Total income")) +
        stripCard("box", "info", sumBy(D.sales, "qty"), L("قطعة اتباعت", "Items sold")) + stripCard("tag", "warn", moneyTxt(sumBy(D.sales, "discount")), L("خصومات", "Discounts given")),
      cols: [
        { k: "id", label: "#", r: s => `<span class="num">#${s.id}</span>` },
        { k: "buyer", label: L("المشتري", "Buyer"), r: s => who(s.buyer, `<span class="num">${esc(s.phone)}</span>`) },
        { k: "barcode", label: L("المنتج", "Product"), v: s => productName(s.barcode), r: s => `${N(esc(productName(s.barcode)))}<span class="days">${L("الكمية:", "Qty:")} ${N(s.qty)}</span>` },
        { k: "date", label: L("التاريخ", "Date"), r: s => fmtDate(s.date) },
        { k: "discount", label: L("الخصم", "Discount"), r: s => s.discount ? money(s.discount) : `<span class="muted">—</span>` },
        { k: "total", label: L("الإجمالي", "Total"), r: s => `<strong>${money(s.total)}</strong>` }
      ],
      actions: ["edit", "delete"], name: s => L(`عملية رقم ${s.id}`, `sale #${s.id}`)
    },
    products: {
      coll: () => D.products, key: "barcode", add: "product-create", addLabel: L("إضافة منتج", "Add product"), one: L("المنتج", "product"), unit: L("منتج", "products"),
      sub: L("مخزون الشوب والكميات المتاحة.", "Shop inventory and stock levels."),
      search: p => `${p.barcode} ${p.name}`,
      chips: [{ id: "all", label: L("الكل", "All") }, { id: "low", label: L("مخزون قليل", "Low stock"), f: p => p.qty < 10 }],
      cols: [
        { k: "name", label: L("المنتج", "Product"), r: p => `<div class="who"><span class="kpi-ico">${icon("box")}</span><div class="who-text"><strong dir="auto">${esc(p.name)}</strong><small class="num">${p.barcode}</small></div></div>` },
        { k: "price", label: L("السعر", "Price"), r: p => money(p.price) },
        { k: "qty", label: L("المخزون", "Stock"), r: p => `${meter(p.qty, 60)} ${p.qty < 10 ? `<span class="badge badge-warn" style="margin-inline-start:.4rem">${L("قليل", "Low")}</span>` : ""}` },
        { k: "value", label: L("قيمة المخزون", "Stock value"), v: p => p.price * p.qty, r: p => money(p.price * p.qty) }
      ],
      actions: ["edit", "delete"], name: p => p.name
    },
    expenses: {
      coll: () => D.expenses, key: "id", add: "expense-create", addLabel: L("إضافة مصروف", "Add expense"), one: L("المصروف", "expense"), unit: L("مصروف", "expenses"),
      sub: L("الفواتير والصيانة والمصاريف الجارية.", "Bills, maintenance and running costs."),
      search: e => `${e.id} ${e.name} ${e.by}`,
      strip: () => {
        const top = D.expenses.reduce((a, b) => (b.cost > (a?.cost || 0) ? b : a), null);
        return stripCard("coins", "warn", moneyTxt(sumBy(D.expenses, "cost")), L("إجمالي الشهر", "Total this month")) + stripCard("file", "", D.expenses.length, L("بند", "Entries")) +
          stripCard("trend", "violet", top ? moneyTxt(top.cost) : "—", L("أكبر مصروف", "Largest expense")) + stripCard("calendar", "info", moneyTxt(Math.round(sumBy(D.expenses, "cost") / 27)), L("متوسط اليوم", "Avg. per day"));
      },
      cols: [
        { k: "name", label: L("المصروف", "Expense"), r: e => `<strong dir="auto">${esc(e.name)}</strong><span class="days">${N("#" + e.id)}</span>` },
        { k: "date", label: L("التاريخ", "Date"), r: e => fmtDate(e.date) },
        { k: "cost", label: L("التكلفة", "Cost"), r: e => `<strong>${money(e.cost)}</strong>` },
        { k: "by", label: L("أضافه", "Added by"), r: e => `<span class="badge badge-mute plain">${N(esc(e.by))}</span>` }
      ],
      actions: ["edit", "delete"], name: e => e.name
    },
    categories: {
      coll: () => D.categories, key: "id", add: "category-create", addLabel: L("إضافة فئة", "Add category"), one: L("الفئة", "category"), unit: L("فئة", "categories"),
      sub: L("تقسيم الباقات والأعضاء (رجال / سيدات مثلاً).", "Group plans and members (e.g. Men / Women)."),
      search: c => `${c.name} ${CAT_AR[c.name] || ""}`,
      cols: [
        { k: "name", label: L("الفئة", "Category"), r: c => `<div class="who"><span class="kpi-ico ${c.name === "Women" ? "violet" : ""}">${icon("tag")}</span><strong>${esc(catName(c.name))}</strong></div>` },
        { k: "plans", label: L("الباقات", "Plans"), v: c => D.cards.filter(x => x.category === c.name).length, r: c => D.cards.filter(x => x.category === c.name).length },
        { k: "members", label: L("الأعضاء", "Members"), v: c => D.memberMix[c.name] || 0, r: c => meter(D.memberMix[c.name] || 0, D.stats.clients) }
      ],
      actions: ["edit", "delete"], name: c => catName(c.name)
    },
    payments: {
      coll: () => D.payments, key: "name", one: L("الدفعة", "payment"), unit: L("دفعة", "payments"),
      sub: L("مدفوعات الاشتراكات اللي اتحصّلت.", "Membership payments received."),
      search: p => `${p.name} ${p.amount}`,
      strip: () => stripCard("wallet", "", moneyTxt(sumBy(D.payments, "amount")), L("اتحصّل", "Collected")) + stripCard("file", "info", D.payments.length, L("دفعة", "Payments")) +
        stripCard("trend", "violet", moneyTxt(Math.round(sumBy(D.payments, "amount") / (D.payments.length || 1))), L("متوسط الدفعة", "Average ticket")) + stripCard("calendar", "warn", L("مارس 2026", "Mar 2026"), L("الفترة", "Period")),
      cols: [
        { k: "name", label: L("العضو", "Member"), r: p => who(p.name) },
        { k: "date", label: L("التاريخ", "Date"), r: p => fmtDate(p.date) },
        { k: "amount", label: L("المبلغ", "Amount"), r: p => `<strong>${money(p.amount)}</strong>` },
        { k: "st", label: L("الحالة", "Status"), r: () => `<span class="badge badge-ok">${L("مدفوع", "Paid")}</span>` }
      ]
    },
    staff: {
      coll: () => D.captains, key: "id", add: "staff-create", addLabel: L("إضافة كابتن", "Add captain"), one: L("الكابتن", "captain"), unit: L("كابتن", "captains"),
      sub: L("المدربين والأعضاء اللي بيتابعوهم.", "Coaches and the members they follow."),
      search: c => `${c.name} ${c.user} ${c.phone}`,
      cols: [
        { k: "name", label: L("الكابتن", "Captain"), r: c => who(c.name, N("@" + esc(c.user))) },
        { k: "phone", label: L("الموبايل", "Phone"), r: c => `<span class="num">${esc(c.phone)}</span>` },
        { k: "clients", label: L("الأعضاء", "Members"), r: c => meter(c.clients, Math.max(...D.captains.map(x => x.clients))) },
        { k: "st", label: L("الحالة", "Status"), r: () => `<span class="badge badge-ok">${L("في الشغل", "On duty")}</span>` }
      ],
      actions: ["edit", "delete"], name: c => c.name
    },
    admins: {
      coll: () => D.admins, key: "id", add: "admin-create", addLabel: L("إضافة مدير", "Add admin"), one: L("المدير", "admin"), unit: L("مدير", "admins"),
      sub: L("الأشخاص اللي ليهم صلاحية كاملة على النظام.", "People with full access to the system."),
      search: a => `${a.name} ${a.user}`,
      cols: [
        { k: "name", label: L("المدير", "Admin"), r: a => who(a.name, N("@" + esc(a.user))) },
        { k: "role", label: L("الدور", "Role"), r: a => a.id === 1 ? `<span class="badge badge-acc plain">${L("المالك", "Owner")}</span>` : `<span class="badge badge-mute plain">${L("مدير", "Manager")}</span>` },
        { k: "access", label: L("الصلاحيات", "Access"), r: () => `<span class="muted">${L("كل الأقسام", "All modules")}</span>` }
      ],
      actions: ["edit", "delete"], name: a => a.name
    }
  });

  function renderList(sec, view) {
    const L_ = LISTS()[view];
    const st = state.lists[view] ||= { q: "", chip: "all", sort: null, dir: 1 };
    if (state.pendingChip) { st.chip = state.pendingChip; state.pendingChip = null; }
    sec.innerHTML = `
      <div class="page-head">
        <div><h2>${PAGES()[view].label}</h2><p>${L_.sub}</p></div>
        <div class="page-actions">
          <button class="btn btn-outline" type="button" id="lsExport">${icon("download")} ${L("تصدير Excel", "Export")}</button>
          ${L_.add ? `<a class="btn btn-primary" href="#${L_.add}" data-nav="${L_.add}">${icon("plus")} ${L_.addLabel}</a>` : ""}
        </div>
      </div>
      ${L_.strip ? `<div class="strip">${L_.strip()}</div>` : ""}
      <div class="card table-card">
        <div class="toolbar">
          <div class="input-ico">${icon("search")}<input class="input" id="lsQ" placeholder="${L("ابحث بالاسم أو الرقم…", `Search ${L_.unit}…`)}" value="${esc(st.q)}" autocomplete="off" dir="auto" /></div>
          ${L_.chips ? `<div class="chips" id="lsChips"></div>` : ""}
        </div>
        <div class="table-scroll"><table>
          <thead><tr>${L_.cols.map(c => `<th class="sortable" data-k="${c.k}">${c.label}<span class="sort">↕</span></th>`).join("")}${L_.actions ? `<th class="right">${L("إجراءات", "Actions")}</th>` : ""}</tr></thead>
          <tbody id="lsBody"></tbody>
        </table></div>
        <div class="table-foot"><span id="lsCount"></span><span>${L("اضغط", "Tip: press")} <kbd>/</kbd> ${L("للبحث", "to search")}</span></div>
      </div>`;

    const val = (row, col) => col.v ? col.v(row) : row[col.k];
    const actionBtns = row => {
      const id = row[L_.key];
      return `<div class="row-actions">${(L_.actions || []).map(a => ({
        checkin: `<button class="icon-btn icon-btn-sm" data-act="checkin" data-id="${esc(id)}" title="${L("تسجيل حضور", "Check in")}" type="button">${icon("scan")}</button>`,
        remind: statusOf(row).k !== "active" ? `<button class="icon-btn icon-btn-sm" data-act="remind" data-id="${esc(id)}" title="${L("تذكير واتساب", "WhatsApp reminder")}" type="button">${icon("send")}</button>` : "",
        edit: `<button class="icon-btn icon-btn-sm" data-act="edit" data-id="${esc(id)}" title="${L("تعديل", "Edit")}" type="button">${icon("edit")}</button>`,
        delete: `<button class="icon-btn icon-btn-sm danger" data-act="delete" data-id="${esc(id)}" title="${L("حذف", "Delete")}" type="button">${icon("trash")}</button>`
      })[a]).join("")}</div>`;
    };

    const paint = () => {
      const all = L_.coll();
      const q = st.q.trim().toLowerCase();
      const bySearch = all.filter(r => !q || L_.search(r).toLowerCase().includes(q));
      if (L_.chips) {
        $("#lsChips").innerHTML = L_.chips.map(c => `<button type="button" class="chip ${st.chip === c.id ? "active" : ""}" data-chip="${c.id}">${c.label}<span class="count">${c.f ? bySearch.filter(c.f).length : bySearch.length}</span></button>`).join("");
      }
      const chip = L_.chips?.find(c => c.id === st.chip);
      let rows = chip?.f ? bySearch.filter(chip.f) : bySearch;
      if (st.sort) {
        const col = L_.cols.find(c => c.k === st.sort);
        rows = [...rows].sort((a, b) => { const x = val(a, col), y = val(b, col); return (typeof x === "number" && typeof y === "number" ? x - y : String(x).localeCompare(String(y), LANG)) * st.dir; });
      }
      $$("thead th.sortable", sec).forEach(th => {
        const on = th.dataset.k === st.sort;
        th.classList.toggle("sorted", on);
        $(".sort", th).textContent = on ? (st.dir > 0 ? "↑" : "↓") : "↕";
      });
      const colspan = L_.cols.length + (L_.actions ? 1 : 0);
      $("#lsBody").innerHTML = rows.length ? rows.map(r => {
        const isNew = state.flash && state.flash.view === view && String(state.flash.id) === String(r[L_.key]);
        return `<tr class="${isNew ? "row-new" : ""}">${L_.cols.map(c => `<td>${c.r ? c.r(r) : esc(r[c.k])}</td>`).join("")}${L_.actions ? `<td class="right">${actionBtns(r)}</td>` : ""}</tr>`;
      }).join("") : `<tr><td colspan="${colspan}"><div class="empty"><div class="empty-ico">${icon("search")}</div><strong>${L("مفيش نتايج", `No ${L_.unit} found`)}</strong><span>${L("جرّب بحث أو فلتر تاني.", "Try a different search or filter.")}</span>${q || st.chip !== "all" ? `<button class="btn btn-outline btn-sm" type="button" id="lsReset">${L("مسح الفلاتر", "Clear filters")}</button>` : ""}</div></td></tr>`;
      $("#lsCount").innerHTML = L(`عرض ${N(rows.length)} من ${N(all.length)} ${L_.unit}`, `Showing ${rows.length} of ${all.length} ${L_.unit}`);
      $("#lsReset")?.addEventListener("click", () => { st.q = ""; st.chip = "all"; $("#lsQ").value = ""; paint(); });
      state.flash = null;
      sec._rows = rows;
    };
    paint();

    $("#lsQ").addEventListener("input", e => { st.q = e.target.value; paint(); });
    $("#lsChips")?.addEventListener("click", e => { const b = e.target.closest("[data-chip]"); if (b) { st.chip = b.dataset.chip; paint(); } });
    $("thead", sec).addEventListener("click", e => {
      const th = e.target.closest("th.sortable"); if (!th) return;
      if (st.sort === th.dataset.k) st.dir *= -1; else { st.sort = th.dataset.k; st.dir = 1; }
      paint();
    });
    $("#lsExport").addEventListener("click", () => {
      const rows = sec._rows || [];
      const keys = Object.keys(L_.coll()[0] || {});
      download(`${view}.csv`, csv([keys, ...rows.map(r => keys.map(k => r[k]))]), "text/csv");
      toast(L(`اتصدّر ${rows.length} ${L_.unit} لملف CSV`, `Exported ${rows.length} ${L_.unit} to CSV`));
    });
    $("#lsBody").addEventListener("click", async e => {
      const b = e.target.closest("[data-act]"); if (!b) return;
      const coll = L_.coll(), row = coll.find(r => String(r[L_.key]) === b.dataset.id);
      if (!row) return;
      const act = b.dataset.act;
      if (act === "checkin") return go(`attendance/${row.id}`);
      if (act === "remind") return go(`messages/${row.id}`);
      if (act === "edit") return go(`${L_.add}/${row[L_.key]}`);
      if (act === "delete") {
        const nm = L_.name ? L_.name(row) : row[L_.key];
        const ok = await confirmBox({
          title: L(`حذف ${L_.one}؟`, `Delete ${L_.one}?`),
          text: L(`هيتم حذف <b dir="auto">${esc(nm)}</b>. تقدر تتراجع بعدها على طول.`, `<b dir="auto">${esc(nm)}</b> will be removed. You can undo right after.`),
          ok: L("حذف", "Delete")
        });
        if (!ok) return;
        const idx = coll.indexOf(row);
        coll.splice(idx, 1);
        paint(); renderBell();
        toast(L(`تم حذف ${nm}`, `Deleted ${nm}`), "info", { label: L("تراجع", "Undo"), run: () => { coll.splice(idx, 0, row); state.flash = { view, id: row[L_.key] }; paint(); renderBell(); } });
      }
    });
  }

  /* =========================================================
     FORMS (create + edit)
     ========================================================= */
  const capNames = () => D.captains.map(c => c.name);
  const catOpts = () => D.categories.map(c => ({ v: c.name, t: catName(c.name) }));
  const FORMS = () => ({
    "client-create": {
      parent: "clients", coll: () => D.clients, key: "id", title: [L("إضافة عضو", "Add client"), L("تعديل عضو", "Edit client")], done: L("تمت إضافة العضو", "Client added"),
      sub: L("سجّل عضو جديد واختار له الباقة والكابتن ومدة الاشتراك.", "Register a member and assign a plan, captain and period."),
      sections: [
        { h: L("البيانات الشخصية", "Personal info"), p: L("بيانات التواصل المستخدمة في التذكير والواتساب.", "Contact details used for reminders and WhatsApp."), fields: [
          { k: "name", label: L("الاسم بالكامل", "Full name"), req: true, ph: L("مثال: محمد علي", "e.g. محمد علي") },
          { k: "phone", label: L("الموبايل", "Phone"), req: true, ph: "01xxxxxxxxx", type: "tel", re: /^01\d{9}$/, err: L("11 رقم ويبدأ بـ 01", "11 digits starting with 01") },
          { k: "notes", label: L("ملاحظات", "Notes"), type: "textarea", full: true, ph: L("إصابات، أهداف، تفضيلات…", "Injuries, goals, preferences…") }] },
        { h: L("الاشتراك", "Membership"), p: L("الباقة والكابتن ومدة الاشتراك.", "Plan, coach and subscription period."), fields: [
          { k: "category", label: L("الفئة", "Category"), type: "select", opts: catOpts },
          { k: "card", label: L("الباقة / الكارت", "Plan / card"), type: "select", opts: () => D.cards.map(c => c.name) },
          { k: "captain", label: L("الكابتن", "Captain"), type: "select", opts: capNames },
          { k: "start", label: L("تاريخ البداية", "Start date"), type: "date", def: () => D.today, req: true },
          { k: "end", label: L("تاريخ النهاية", "End date"), type: "date", def: () => addDays(D.today, 30), req: true, hint: L("الافتراضي: 30 يوم من البداية", "Default: 30 days from start") }] }
      ],
      defaults: { attend: 0 },
      aside: v => {
        const plan = D.cards.find(c => c.name === v.card);
        const d = v.end ? daysLeft(v.end) : 0;
        const nm = v.name || L("عضو جديد", "New member");
        return `<div class="preview-id">${avatar(nm, "avatar-lg")}<h4 dir="auto">${esc(nm)}</h4><span class="badge ${d < 0 ? "badge-bad" : "badge-ok"}">${d < 0 ? L("منتهي", "Expired") : L("ساري", "Active")}</span></div>
          <div class="kv"><div><span>${L("الموبايل", "Phone")}</span><b class="num">${esc(v.phone || "—")}</b></div><div><span>${L("الباقة", "Plan")}</span><b>${N(esc(v.card))}</b></div><div><span>${L("الكابتن", "Captain")}</span><b>${N(esc(v.captain))}</b></div><div><span>${L("المدة", "Period")}</span><b>${v.start ? fmtDate(v.start) : "—"} ${L("←", "→")} ${v.end ? fmtDate(v.end) : "—"}</b></div></div>
          <div class="total-box"><small>${L("سعر الباقة", "Plan price")}</small><strong>${moneyTxt(plan?.price || 0)}</strong></div>`;
      }
    },
    "session-create": {
      parent: "sessions", coll: () => D.sessions, key: "id", title: [L("إضافة جلسة", "Add session"), L("تعديل جلسة", "Edit session")], done: L("تمت إضافة الجلسة", "Session added"),
      sub: L("حصة يومية أو تجربة أو تدريب خاص.", "Day pass, trial or private training."),
      sections: [{ h: L("بيانات الجلسة", "Session details"), p: L("بيانات الضيف والسعر.", "Guest info and pricing."), fields: [
        { k: "name", label: L("اسم الضيف", "Guest name"), req: true }, { k: "phone", label: L("الموبايل", "Phone"), type: "tel", ph: "01xxxxxxxxx" },
        { k: "kind", label: L("النوع", "Type"), type: "select", opts: () => ["Day", "Trial", "Private"].map(v => ({ v, t: kindName(v) })) },
        { k: "price", label: `${L("السعر", "Price")} (${CUR()})`, type: "number", def: () => 100, req: true },
        { k: "date", label: L("التاريخ", "Date"), type: "date", def: () => D.today }, { k: "by", label: L("الكابتن", "Captain"), type: "select", opts: capNames }] }],
      aside: v => { const nm = v.name || L("ضيف", "Guest"); return `<div class="preview-id">${avatar(nm, "avatar-lg")}<h4 dir="auto">${esc(nm)}</h4><span class="badge badge-acc plain">${esc(kindName(v.kind))}</span></div><div class="total-box"><small>${L("سعر الجلسة", "Session price")}</small><strong>${moneyTxt(v.price)}</strong></div>`; }
    },
    "sale-create": {
      parent: "sales", coll: () => D.sales, key: "id", title: [L("بيع جديد", "New sale"), L("تعديل عملية بيع", "Edit sale")], done: L("تم تسجيل البيع", "Sale added"),
      sub: L("بيع منتج من الشوب.", "Sell a product from the shop."),
      sections: [
        { h: L("المنتج", "Product"), p: L("اختار المنتج والكمية.", "Pick the item and quantity."), fields: [
          { k: "barcode", label: L("المنتج", "Product"), type: "select", num: true, full: true, opts: () => D.products.map(p => ({ v: p.barcode, t: `${p.name} — ${p.price} ${CUR()} (${L("متاح", "in stock:")} ${p.qty})` })) },
          { k: "qty", label: L("الكمية", "Quantity"), type: "number", def: () => 1, req: true }, { k: "discount", label: `${L("الخصم", "Discount")} (${CUR()})`, type: "number", def: () => 0 },
          { k: "date", label: L("التاريخ", "Date"), type: "date", def: () => D.today }] },
        { h: L("المشتري", "Buyer"), p: L("اختياري — اربط البيع بعضو.", "Optional — link the sale to a member."), fields: [{ k: "buyer", label: L("اسم المشتري", "Buyer name") }, { k: "phone", label: L("موبايل المشتري", "Buyer phone"), type: "tel" }] }
      ],
      before: v => { const p = D.products.find(x => String(x.barcode) === String(v.barcode)); v.total = Math.max(0, (p?.price || 0) * (v.qty || 0) - (v.discount || 0)); },
      aside: v => {
        const p = D.products.find(x => String(x.barcode) === String(v.barcode)) || {};
        const total = Math.max(0, (p.price || 0) * (Number(v.qty) || 0) - (Number(v.discount) || 0));
        return `<div class="card-head"><div><h3>${L("ملخص الطلب", "Order summary")}</h3><p>${L("الإجمالي بيتحسب وانت بتكتب", "Live total")}</p></div></div><div class="kv" style="padding-top:1rem"><div><span>${N(esc(p.name || "—"))}</span><b>${N(`${fmtNum(p.price)} × ${esc(v.qty || 0)}`)}</b></div><div><span>${L("المجموع", "Subtotal")}</span><b>${moneyTxt((p.price || 0) * (Number(v.qty) || 0))}</b></div><div><span>${L("الخصم", "Discount")}</span><b>− ${moneyTxt(v.discount || 0)}</b></div></div><div class="total-box"><small>${L("الإجمالي", "Total")}</small><strong>${moneyTxt(total)}</strong></div>`;
      }
    },
    "product-create": {
      parent: "products", coll: () => D.products, key: "barcode", title: [L("إضافة منتج", "Add product"), L("تعديل منتج", "Edit product")], done: L("تمت إضافة المنتج", "Product added"),
      sub: L("إضافة صنف لمخزون الشوب.", "Add an item to shop inventory."),
      sections: [{ h: L("المنتج", "Product"), p: L("الباركود والاسم والسعر والكمية.", "Barcode, name, price and stock."), fields: [
        { k: "barcode", label: L("الباركود", "Barcode"), type: "number", req: true, def: () => Math.max(...D.products.map(p => p.barcode)) + 1 }, { k: "name", label: L("الاسم", "Name"), req: true },
        { k: "price", label: `${L("السعر", "Price")} (${CUR()})`, type: "number", req: true }, { k: "qty", label: L("الكمية في المخزن", "Quantity in stock"), type: "number", def: () => 0 }] }]
    },
    "expense-create": {
      parent: "expenses", coll: () => D.expenses, key: "id", title: [L("إضافة مصروف", "Add expense"), L("تعديل مصروف", "Edit expense")], done: L("تمت إضافة المصروف", "Expense added"),
      sub: L("سجّل فاتورة أو مصروف.", "Record a bill or running cost."),
      sections: [{ h: L("المصروف", "Expense"), p: L("إيه، وإمتى، وبكام.", "What, when and how much."), fields: [
        { k: "name", label: L("الوصف", "Description"), req: true, ph: L("مثال: كهرباء", "e.g. Electricity") }, { k: "cost", label: `${L("التكلفة", "Cost")} (${CUR()})`, type: "number", req: true },
        { k: "date", label: L("التاريخ", "Date"), type: "date", def: () => D.today }, { k: "by", label: L("أضافه", "Added by"), type: "select", opts: () => [D.user.name, ...D.admins.map(a => a.user), ...capNames()].filter((v, i, a) => a.indexOf(v) === i) }] }]
    },
    "card-create": {
      parent: "cards", coll: () => D.cards, key: "id", title: [L("إضافة باقة", "Add plan"), L("تعديل باقة", "Edit plan")], done: L("تمت إضافة الباقة", "Plan added"),
      sub: L("اعمل باقة اشتراك جديدة للأعضاء.", "Create a membership plan members can subscribe to."),
      sections: [{ h: L("الباقة", "Plan"), p: L("الاسم والفئة والسعر.", "Name, category and price."), fields: [
        { k: "name", label: L("اسم الباقة", "Plan name"), req: true, ph: L("مثال: 3 شهور مفتوح", "e.g. 3 Months Unlimited") }, { k: "category", label: L("الفئة", "Category"), type: "select", opts: catOpts },
        { k: "price", label: `${L("السعر", "Price")} (${CUR()})`, type: "number", req: true }] }],
      aside: v => `<div class="plan ${v.category === "Women" ? "women" : ""}" style="border:0"><span class="badge badge-acc plain">${catName(v.category)}</span><h4 dir="auto">${esc(v.name || L("اسم الباقة", "Plan name"))}</h4><div class="price">${N(fmtNum(v.price))} <small>${CUR()}</small></div></div>`
    },
    "category-create": {
      parent: "categories", coll: () => D.categories, key: "id", title: [L("إضافة فئة", "Add category"), L("تعديل فئة", "Edit category")], done: L("تمت إضافة الفئة", "Category added"),
      sub: L("مجموعة للباقات والأعضاء.", "A group for plans and members."),
      sections: [{ h: L("الفئة", "Category"), p: L("اسم قصير وواضح، مثلاً: أطفال.", "Short and clear, e.g. Kids."), fields: [{ k: "name", label: L("الاسم", "Name"), req: true }] }]
    },
    "staff-create": {
      parent: "staff", coll: () => D.captains, key: "id", title: [L("إضافة كابتن", "Add captain"), L("تعديل كابتن", "Edit captain")], done: L("تمت إضافة الكابتن", "Captain added"),
      sub: L("إدّي مدرب صلاحية دخول على النظام.", "Give a coach access to the system."),
      sections: [{ h: L("الحساب", "Account"), p: L("بيانات دخول الكابتن.", "Login details for the captain."), fields: [
        { k: "name", label: L("الاسم الظاهر", "Display name"), req: true, ph: "C.Name" }, { k: "user", label: L("اسم المستخدم", "Username"), req: true },
        { k: "password", label: L("كلمة المرور", "Password"), type: "password", ph: "••••••" }, { k: "phone", label: L("الموبايل", "Phone"), type: "tel" }] }],
      defaults: { clients: 0 }
    },
    "admin-create": {
      parent: "admins", coll: () => D.admins, key: "id", title: [L("إضافة مدير", "Add admin"), L("تعديل مدير", "Edit admin")], done: L("تمت إضافة المدير", "Admin added"),
      sub: L("حساب بصلاحيات كاملة.", "Full-access account."),
      sections: [{ h: L("الحساب", "Account"), p: L("المديرين يقدروا يتحكموا في كل حاجة.", "Admins can manage everything."), fields: [
        { k: "name", label: L("الاسم بالكامل", "Full name"), req: true }, { k: "user", label: L("اسم المستخدم", "Username"), req: true }, { k: "password", label: L("كلمة المرور", "Password"), type: "password", ph: "••••••" }] }]
    }
  });

  function fieldHtml(f, v) {
    const id = "f_" + f.k, val = v ?? "";
    let ctl;
    if (f.type === "select") {
      ctl = `<select class="input" id="${id}" name="${f.k}">${f.opts().map(o => { const x = typeof o === "object" ? o : { v: o, t: o }; return `<option value="${esc(x.v)}" ${String(x.v) === String(val) ? "selected" : ""}>${esc(x.t)}</option>`; }).join("")}</select>`;
    } else if (f.type === "textarea") {
      ctl = `<textarea class="input" id="${id}" name="${f.k}" rows="3" placeholder="${esc(f.ph || "")}" dir="auto">${esc(val)}</textarea>`;
    } else {
      const ltr = ["tel", "number", "password", "date"].includes(f.type);
      ctl = `<input class="input" id="${id}" name="${f.k}" type="${f.type || "text"}" placeholder="${esc(f.ph || "")}" value="${esc(val)}" ${ltr ? "" : 'dir="auto"'} ${f.type === "number" ? 'min="0" inputmode="decimal"' : ""} autocomplete="off" />`;
    }
    return `<div class="field ${f.full || f.type === "textarea" ? "full" : ""}" data-k="${f.k}">
      <label for="${id}">${esc(f.label)}${f.req ? '<span class="req">*</span>' : ""}</label>${ctl}
      ${f.hint ? `<span class="hint">${esc(f.hint)}</span>` : ""}<span class="err">${esc(f.err || L("الخانة دي مطلوبة", "This field is required"))}</span></div>`;
  }

  function renderForm(sec, view, arg) {
    const F = FORMS()[view];
    const fields = F.sections.flatMap(s => s.fields);
    const editing = arg ? F.coll().find(r => String(r[F.key]) === String(arg)) : null;
    const init = {};
    fields.forEach(f => { init[f.k] = editing ? editing[f.k] : (f.def ? f.def() : (f.type === "select" ? (o => typeof o === "object" ? o.v : o)(f.opts()[0]) : "")); });

    sec.innerHTML = `
      <div class="page-head">
        <div><h2>${F.title[editing ? 1 : 0]}</h2><p>${editing ? L("عدّل البيانات واحفظ التغييرات.", "Update the details and save your changes.") : F.sub}</p></div>
        <div class="page-actions"><a class="btn btn-ghost" href="#${F.parent}" data-nav="${F.parent}">${icon("x")} ${L("إلغاء", "Cancel")}</a></div>
      </div>
      <div class="${F.aside ? "form-layout" : ""}">
        <form class="card" id="entityForm" novalidate ${F.aside ? "" : 'style="max-width:820px"'}>
          ${F.sections.map(s => `<div class="form-section"><h4>${s.h}</h4><p>${s.p}</p><div class="form-grid">${s.fields.map(f => fieldHtml(f, init[f.k])).join("")}</div></div>`).join("")}
          <div class="form-actions">
            <a class="btn btn-outline" href="#${F.parent}" data-nav="${F.parent}">${L("إلغاء", "Cancel")}</a>
            <button class="btn btn-primary" type="submit">${icon("check")} ${editing ? L("حفظ التغييرات", "Save changes") : F.title[0]}</button>
          </div>
        </form>
        ${F.aside ? `<aside class="card side-card" id="formAside"></aside>` : ""}
      </div>`;

    const form = $("#entityForm");
    const read = () => {
      const v = {};
      fields.forEach(f => {
        const el = form.elements[f.k];
        let x = el.value.trim();
        if (f.type === "number" || f.num) x = x === "" ? "" : Number(x);
        v[f.k] = x;
      });
      return v;
    };
    const refreshAside = () => { if (F.aside) $("#formAside").innerHTML = F.aside(read()); };
    refreshAside();
    form.addEventListener("input", e => { e.target.closest(".field")?.classList.remove("has-err"); refreshAside(); });
    form.addEventListener("change", refreshAside);
    setTimeout(() => form.querySelector("input,select,textarea")?.focus(), 60);

    form.addEventListener("submit", e => {
      e.preventDefault();
      const v = read();
      let bad = null;
      fields.forEach(f => {
        const empty = v[f.k] === "" || v[f.k] == null;
        const wrong = (f.req && empty) || (!empty && f.re && !f.re.test(String(v[f.k])));
        $(`.field[data-k="${f.k}"]`, form).classList.toggle("has-err", !!wrong);
        if (wrong && !bad) bad = f;
      });
      if (bad) { form.elements[bad.k].focus(); return toast(L("صحّح الخانات اللي باللون الأحمر", "Please fix the highlighted fields"), "warn"); }
      if (v.password === "") delete v.password;
      F.before?.(v);
      const coll = F.coll();
      let id;
      if (editing) { Object.assign(editing, v); id = editing[F.key]; }
      else {
        const row = { ...(F.defaults || {}), ...v };
        if (F.key === "id") row.id = Math.max(0, ...coll.map(r => Number(r.id) || 0)) + 1;
        coll.unshift(row); id = row[F.key];
        if (view === "client-create") { D.stats.clients++; D.stats.newThisMonth++; }
      }
      state.flash = { view: F.parent, id };
      renderBell();
      toast(editing ? L("تم حفظ التغييرات", "Changes saved") : F.done);
      go(F.parent);
    });
  }

  /* =========================================================
     PLANS (cards)
     ========================================================= */
  function renderCards(sec) {
    const members = name => D.clients.filter(c => c.card === name).length;
    sec.innerHTML = `
      <div class="page-head"><div><h2>${L("الباقات والكروت", "Plans & cards")}</h2><p>${L("باقات الاشتراك اللي الأعضاء يقدروا يشتركوا فيها.", "Membership plans members can subscribe to.")}</p></div>
        <div class="page-actions"><a class="btn btn-outline" href="#categories" data-nav="categories">${icon("tag")} ${L("الفئات", "Categories")}</a><a class="btn btn-primary" href="#card-create" data-nav="card-create">${icon("plus")} ${L("إضافة باقة", "Add plan")}</a></div></div>
      <div class="plans">
        ${D.cards.map(c => `
          <div class="plan ${c.category === "Women" ? "women" : ""}">
            <div style="display:flex;justify-content:space-between;align-items:center;position:relative;z-index:1">
              <span class="badge plain ${c.category === "Women" ? "badge-info" : "badge-acc"}">${esc(catName(c.category))}</span>
              <div class="row-actions" style="opacity:1">
                <button class="icon-btn icon-btn-sm" data-nav="card-create/${c.id}" title="${L("تعديل", "Edit")}" type="button">${icon("edit")}</button>
                <button class="icon-btn icon-btn-sm danger" data-del="${c.id}" title="${L("حذف", "Delete")}" type="button">${icon("trash")}</button>
              </div>
            </div>
            <h4 dir="auto">${esc(c.name)}</h4>
            <div class="price">${N(fmtNum(c.price))} <small>${CUR()}</small></div>
            <div class="plan-foot"><span>${icon("users")} ${L(`${N(members(c.name))} في قائمة الديمو`, `${members(c.name)} in demo list`)}</span><a class="link-more" href="#client-create" data-nav="client-create">${L("اشترك", "Subscribe")} ${icon("arrowRight")}</a></div>
          </div>`).join("")}
        <a class="plan plan-add" href="#card-create" data-nav="card-create"><span class="big-ico" style="margin:0">${icon("plus")}</span>${L("باقة جديدة", "New plan")}</a>
      </div>`;
    $$("[data-del]", sec).forEach(b => b.addEventListener("click", async () => {
      const idx = D.cards.findIndex(c => String(c.id) === b.dataset.del), card = D.cards[idx];
      if (!(await confirmBox({ title: L("حذف الباقة؟", "Delete plan?"), text: L(`هيتم حذف <b dir="auto">${esc(card.name)}</b>.`, `<b>${esc(card.name)}</b> will be removed.`), ok: L("حذف", "Delete") }))) return;
      D.cards.splice(idx, 1); renderCards(sec);
      toast(L(`تم حذف ${card.name}`, `Deleted ${card.name}`), "info", { label: L("تراجع", "Undo"), run: () => { D.cards.splice(idx, 0, card); renderCards(sec); } });
    }));
  }

  /* =========================================================
     ATTENDANCE
     ========================================================= */
  function renderAttendance(sec, arg) {
    sec.innerHTML = `
      <div class="page-head"><div><h2>${L("تسجيل الحضور", "Check-in")}</h2><p>${L("اعمل Scan للباركود أو اكتب رقم العضو واضغط", "Scan a barcode or type a member ID, then press")} <kbd>Enter</kbd>.</p></div>
        <div class="page-actions"><a class="btn btn-outline" href="#attendance-history" data-nav="attendance-history">${icon("clock")} ${L("سجل الحضور", "Attendance log")}</a></div></div>
      <div class="grid g-att">
        <div class="card scan-panel">
          <div class="input-ico xl" style="max-width:none;flex:none">${icon("scan")}<input class="input input-xl num" id="attId" placeholder="${L("رقم العضو…", "Member ID…")}" inputmode="numeric" autocomplete="off" value="${esc(arg || "")}" /></div>
          <div class="scan-hint">${icon("zap")} ${L("جهاز الباركود بيكتب الرقم ويضغط Enter لوحده.", "Barcode scanners type the ID and press Enter automatically.")}</div>
          <div>
            <div class="scan-hint" style="margin-bottom:.5rem">${L("جرّب عضو من الديمو", "Try a demo member")}</div>
            <div class="chips">${D.clients.slice(0, 8).map(c => `<button type="button" class="chip" data-id="${c.id}"><span class="num">${c.id}</span> <span dir="auto">${esc(c.name.split(" ")[0])}</span></button>`).join("")}</div>
          </div>
          <div id="attMember"></div>
        </div>
        <div class="card">
          <div class="card-head"><div><h3>${L("حضور النهارده", "Today's check-ins")}</h3><p id="attCount"></p></div><span class="badge badge-ok">${L("مباشر", "Live")}</span></div>
          <div class="timeline" id="attLog"></div>
        </div>
      </div>`;

    const input = $("#attId");
    const paintLog = (fresh) => {
      $("#attCount").innerHTML = L(`${N(D.attendanceToday.length)} في قائمة الديمو · ${N(fmtNum(D.stats.checkinsToday))} إجمالي النهارده`, `${D.attendanceToday.length} in this demo list · ${fmtNum(D.stats.checkinsToday)} total today`);
      $("#attLog").innerHTML = D.attendanceToday.map((a, i) => `
        <div class="tl-item ${fresh && i === 0 ? "new" : ""}">${who(a.name, `${N("#" + a.id)} · ${N(esc(a.card))}`)}<div style="text-align:end"><div class="feed-time">${a.time}</div><small class="muted">${L("زيارة رقم", "visit #")}${N(a.attend)}</small></div></div>`).join("")
        || `<div class="empty"><div class="empty-ico">${icon("clock")}</div><strong>${L("مفيش حضور لسه", "No check-ins yet")}</strong><span>${L("هيظهروا هنا أول ما الأعضاء يوصلوا.", "They will appear here as members arrive.")}</span></div>`;
    };

    const paintMember = () => {
      const id = input.value.trim();
      const box = $("#attMember");
      if (!id) { box.innerHTML = `<div class="empty" style="padding:1.5rem"><div class="empty-ico">${icon("user")}</div><strong>${L("مستني Scan", "Waiting for a scan")}</strong><span>${L("كارت العضو هيظهر هنا.", "The member card shows up here.")}</span></div>`; return; }
      const c = findClient(id);
      if (!c) { box.innerHTML = `<div class="empty" style="padding:1.5rem"><div class="empty-ico">${icon("search")}</div><strong>${L(`مفيش عضو برقم ${N(esc(id))}`, `No member with ID ${esc(id)}`)}</strong><span>${L("راجع الرقم أو", "Check the number or")} <a class="link-more" href="#client-create" data-nav="client-create">${L("ضيف عضو جديد", "add a new client")}</a>.</span></div>`; return; }
      const s = statusOf(c);
      const total = Math.max(1, daysLeft(c.end) - daysLeft(c.start));
      const used = Math.min(100, Math.max(0, Math.round((-daysLeft(c.start)) / total * 100)));
      const already = D.attendanceToday.some(a => a.id === c.id);
      box.innerHTML = `
        <div class="member ${s.k === "expired" ? "is-expired" : ""}" id="memberCard">
          <div class="member-top">${avatar(c.name, "avatar-lg")}
            <div><h3 dir="auto">${esc(c.name)}</h3><div class="meta">${N("#" + c.id)} · ${N(esc(c.card))} · ${N(esc(c.captain))}</div></div>
            <span class="badge badge-${s.cls}">${s.t}</span>
          </div>
          <div class="member-stats">
            <div><small>${L("الزيارات", "Visits")}</small><b class="num">${c.attend}</b></div>
            <div><small>${L("ينتهي", "Ends")}</small><b>${fmtDate(c.end)}</b></div>
            <div><small>${L("الموبايل", "Phone")}</small><b class="num">${esc(c.phone)}</b></div>
          </div>
          <div class="progress">
            <div class="progress-head"><span>${L("مدة الاشتراك", "Membership period")}</span><span>${daysText(s.d)}</span></div>
            <div class="progress-track"><div class="progress-fill ${s.cls === "ok" ? "" : s.cls}" style="width:${used}%"></div></div>
          </div>
          ${c.notes ? `<div class="member-note">📝 <span dir="auto">${esc(c.notes)}</span></div>` : ""}
          <div class="member-actions">
            ${s.k === "expired"
              ? `<a class="btn btn-primary btn-lg" href="#client-create/${c.id}" data-nav="client-create/${c.id}">${icon("refresh")} ${L("تجديد الاشتراك", "Renew membership")}</a><button class="btn btn-outline btn-lg" id="markBtn" type="button">${L("سجّل حضور برضه", "Check in anyway")}</button>`
              : `<button class="btn btn-primary btn-lg" id="markBtn" type="button" ${already ? "disabled" : ""}>${icon("check")} ${already ? L("اتسجّل حضوره النهارده", "Already checked in today") : L("سجّل الحضور", "Check in now")}</button>`}
            <a class="btn btn-outline btn-lg" href="#messages/${c.id}" data-nav="messages/${c.id}" title="WhatsApp">${icon("send")}</a>
          </div>
        </div>`;
      $("#markBtn")?.addEventListener("click", () => mark(c));
    };

    const mark = c => {
      if (D.attendanceToday.some(a => a.id === c.id)) return toast(L("اتسجّل حضوره النهارده بالفعل", "Already checked in today"), "warn");
      c.attend += 1;
      const h = D.attendanceHistory.find(x => x.id === c.id); if (h) h.count = c.attend;
      D.attendanceToday.unshift({ id: c.id, name: c.name, time: nowTime(), card: c.card, attend: c.attend });
      D.stats.checkinsToday++;
      toast(L(`تم تسجيل حضور ${c.name} · زيارة رقم ${c.attend}`, `${c.name} checked in · visit #${c.attend}`));
      paintMember(); paintLog(true);
      $("#memberCard")?.classList.add("done-flash");
      input.select();
    };

    input.addEventListener("input", paintMember);
    input.addEventListener("keydown", e => {
      if (e.key !== "Enter") return;
      e.preventDefault();
      const c = findClient(input.value.trim());
      if (!c) return toast(L("العضو مش موجود", "Member not found"), "bad");
      if (statusOf(c).k === "expired") return toast(L("الاشتراك منتهي — جدّده الأول", "Membership expired — renew first"), "warn");
      mark(c);
    });
    $$(".chip[data-id]", sec).forEach(b => b.addEventListener("click", () => { input.value = b.dataset.id; paintMember(); input.focus(); }));
    paintMember(); paintLog();
    setTimeout(() => { input.focus(); input.select(); }, 60);
  }

  /* =========================================================
     BARCODE (Code 39)
     ========================================================= */
  const C39 = { 0: "nnnwwnwnn", 1: "wnnwnnnnw", 2: "nnwwnnnnw", 3: "wnwwnnnnn", 4: "nnnwwnnnw", 5: "wnnwwnnnn", 6: "nnwwwnnnn", 7: "nnnwnnwnw", 8: "wnnwnnwnn", 9: "nnwwnnwnn", "*": "nwnnwnwnn" };
  function code39(text) {
    const s = "*" + String(text).replace(/\D/g, "") + "*";
    let x = 12, rects = "";
    for (const ch of s) {
      const p = C39[ch];
      for (let i = 0; i < 9; i++) { const w = p[i] === "w" ? 6 : 2; if (i % 2 === 0) rects += `<rect x="${x}" y="0" width="${w}" height="100"/>`; x += w; }
      x += 2;
    }
    return `<svg viewBox="0 0 ${x + 10} 100" preserveAspectRatio="none" fill="#0b0f16" role="img" aria-label="Barcode ${esc(text)}">${rects}</svg>`;
  }

  function renderBarcode(sec, arg) {
    sec.innerHTML = `
      <div class="page-head"><div><h2>${L("الباركود", "Barcodes")}</h2><p>${L("اطبع كارت عضوية فيه باركود Code 39 جاهز للـ Scan.", "Generate a printable member card with a scannable Code 39 barcode.")}</p></div></div>
      <div class="card" style="max-width:900px">
        <div class="toolbar">
          <div class="field" style="flex:1 1 220px"><label for="bcClient">${L("العضو", "Member")}</label>
            <select class="input" id="bcClient">${D.clients.map(c => `<option value="${c.id}">${c.id} · ${esc(c.name)}</option>`).join("")}</select></div>
          <div class="field" style="flex:0 1 160px"><label for="bcId">${L("أو أي رقم", "or any ID")}</label><input class="input num" id="bcId" inputmode="numeric" /></div>
          <div class="spacer"></div>
          <div style="display:flex;gap:.5rem;align-self:flex-end">
            <button class="btn btn-outline" id="bcSvg" type="button">${icon("download")} SVG</button>
            <button class="btn btn-primary" id="bcPrint" type="button">${icon("printer")} ${L("طباعة الكارت", "Print card")}</button>
          </div>
        </div>
        <div class="barcode-stage"><div class="label-card" id="bcCard"></div></div>
      </div>`;
    const sel = $("#bcClient"), idIn = $("#bcId");
    if (arg && findClient(arg)) sel.value = arg;
    const paint = () => {
      const id = idIn.value.trim() || sel.value;
      const c = findClient(id);
      $("#bcCard").innerHTML = `<div class="lc-head"><img src="${esc(D.brand.logo)}" alt="" /><strong>${esc(D.brand.gymName)}</strong></div>${code39(id)}<div class="lc-code">${esc(id)}</div><div class="lc-name">${c ? `<bdi>${esc(c.name)}</bdi> · <bdi>${esc(c.card)}</bdi>` : L("كارت عضوية", "Member card")}</div>`;
    };
    sel.addEventListener("change", () => { idIn.value = ""; paint(); });
    idIn.addEventListener("input", paint);
    $("#bcPrint").addEventListener("click", () => window.print());
    $("#bcSvg").addEventListener("click", () => { const id = idIn.value.trim() || sel.value; download(`barcode-${id}.svg`, code39(id).replace("<svg ", '<svg xmlns="http://www.w3.org/2000/svg" width="420" height="110" '), "image/svg+xml"); toast(L("تم تحميل الباركود", "Barcode downloaded")); });
    paint();
  }

  /* =========================================================
     REPORTS
     ========================================================= */
  function renderReports(sec) {
    const TYPE = { Membership: L("اشتراك", "Membership"), Sale: L("بيع", "Sale"), Session: L("جلسة", "Session"), Expense: L("مصروف", "Expense") };
    const tx = () => [
      ...D.payments.map(p => ({ date: p.date, type: "Membership", name: p.name, amount: p.amount })),
      ...D.sales.map(s => ({ date: s.date, type: "Sale", name: `${s.buyer || L("زبون", "Walk-in")} · ${iso(productName(s.barcode))}`, amount: s.total })),
      ...D.sessions.map(s => ({ date: s.date, type: "Session", name: `${s.name} · ${kindName(s.kind)}`, amount: s.price })),
      ...D.expenses.map(e => ({ date: e.date, type: "Expense", name: e.name, amount: -e.cost }))
    ].sort((a, b) => b.date.localeCompare(a.date));
    const st = { from: "2026-03-01", to: D.today, type: "All" };
    CHARTS.inout = { labels: D.revenueMonthly.map(r => monthName(r.m)), series: [{ name: L("الدخل", "Income"), values: D.revenueMonthly.map(r => r.v) }, { name: L("المصروفات", "Expenses"), cls: "alt", values: D.expensesMonthly }], unit: CUR(), h: 260, aria: L("الدخل مقابل المصروفات شهرياً", "Income vs expenses by month") };

    sec.innerHTML = `
      <div class="page-head"><div><h2>${L("التقارير", "Reports")}</h2><p>${L("الفلوس اللي داخلة، واللي خارجة، وجاية منين.", "Money in, money out, and where it comes from.")}</p></div>
        <div class="page-actions"><button class="btn btn-outline" id="rpCsv" type="button">${icon("download")} ${L("تصدير Excel", "Export CSV")}</button><button class="btn btn-primary" type="button" onclick="window.print()">${icon("printer")} ${L("طباعة", "Print")}</button></div></div>
      <div class="card"><div class="toolbar" style="border:0">
        <div class="field"><label for="rpFrom">${L("من", "From")}</label><input class="input" type="date" id="rpFrom" value="${st.from}" /></div>
        <div class="field"><label for="rpTo">${L("إلى", "To")}</label><input class="input" type="date" id="rpTo" value="${st.to}" /></div>
        <div class="field"><label>${L("النوع", "Type")}</label><div class="chips" id="rpTypes">${[["All", L("الكل", "All")], ...Object.entries(TYPE)].map(([k, t]) => `<button type="button" class="chip ${k === "All" ? "active" : ""}" data-t="${k}">${t}</button>`).join("")}</div></div>
      </div></div>
      <div class="strip" id="rpStrip"></div>
      <div class="card">
        <div class="card-head"><div><h3>${L("الدخل مقابل المصروفات", "Income vs expenses")}</h3><p>${L("آخر 12 شهر", "Last 12 months")} · ${CUR()}</p></div>
          <div class="chart-legend"><span><i style="background:var(--s1)"></i>${L("الدخل", "Income")}</span><span><i style="background:var(--s2)"></i>${L("المصروفات", "Expenses")}</span></div></div>
        <div class="card-body"><div class="chart" data-chart="inout"></div></div>
      </div>
      <div class="card table-card">
        <div class="card-head" style="padding-bottom:1rem"><div><h3>${L("الحركات", "Transactions")}</h3><p id="rpCount"></p></div></div>
        <div class="table-scroll" style="max-height:none"><table><thead><tr><th>${L("التاريخ", "Date")}</th><th>${L("النوع", "Type")}</th><th>${L("الوصف", "Description")}</th><th class="right">${L("المبلغ", "Amount")}</th></tr></thead><tbody id="rpBody"></tbody></table></div>
      </div>`;

    const filtered = () => tx().filter(t => t.date >= st.from && t.date <= st.to && (st.type === "All" || t.type === st.type));
    const paint = () => {
      const rows = filtered();
      const inc = rows.filter(r => r.amount > 0).reduce((s, r) => s + r.amount, 0);
      const out = -rows.filter(r => r.amount < 0).reduce((s, r) => s + r.amount, 0);
      $("#rpStrip").innerHTML = stripCard("trend", "", moneyTxt(inc), L("الدخل", "Income")) + stripCard("coins", "warn", moneyTxt(out), L("المصروفات", "Expenses")) +
        stripCard("wallet", "violet", moneyTxt(inc - out), L("الصافي", "Net")) + stripCard("file", "info", rows.length, L("حركة", "Transactions"));
      const cls = { Membership: "badge-acc", Sale: "badge-info", Session: "badge-mute", Expense: "badge-bad" };
      $("#rpBody").innerHTML = rows.map(r => `<tr><td>${fmtDate(r.date)}</td><td><span class="badge plain ${cls[r.type]}">${TYPE[r.type]}</span></td><td dir="auto" class="strong">${esc(r.name)}</td><td class="right"><strong class="num" style="color:${r.amount < 0 ? "var(--bad)" : "var(--ok)"}">${r.amount < 0 ? "−" : "+"}${fmtNum(Math.abs(r.amount))}</strong> <small class="muted">${CUR()}</small></td></tr>`).join("")
        || `<tr><td colspan="4"><div class="empty"><div class="empty-ico">${icon("file")}</div><strong>${L("مفيش حركات في الفترة دي", "No transactions in this range")}</strong></div></td></tr>`;
      $("#rpCount").innerHTML = L(`${N(rows.length)} حركة · من ${fmtDate(st.from)} إلى ${fmtDate(st.to)}`, `${rows.length} transactions · ${fmtDate(st.from)} → ${fmtDate(st.to)}`);
    };
    $("#rpFrom").addEventListener("change", e => { st.from = e.target.value; paint(); });
    $("#rpTo").addEventListener("change", e => { st.to = e.target.value; paint(); });
    $("#rpTypes").addEventListener("click", e => { const b = e.target.closest("[data-t]"); if (!b) return; st.type = b.dataset.t; $$(".chip", $("#rpTypes")).forEach(c => c.classList.toggle("active", c === b)); paint(); });
    $("#rpCsv").addEventListener("click", () => { const rows = filtered(); download("report.csv", csv([[L("التاريخ", "Date"), L("النوع", "Type"), L("الوصف", "Description"), L("المبلغ", "Amount")], ...rows.map(r => [r.date, TYPE[r.type], r.name.replace(/[⁨⁩]/g, ""), r.amount])]), "text/csv"); toast(L(`اتصدّر ${rows.length} حركة`, `Exported ${rows.length} transactions`)); });
    paint();
  }

  /* =========================================================
     MESSAGES (templates follow the UI language)
     ========================================================= */
  function renderMessages(sec, arg) {
    const TPL = {
      renew: { label: L("🔔 تذكير بالتجديد", "🔔 Renewal reminder"), text: L("مرحباً {name} 👋\nنود تذكيرك بأن اشتراكك ({card}) في {gym} ينتهي بتاريخ {end}.\nجدّد الآن لتستمر في التمرين بدون انقطاع 💪", "Hi {name} 👋\nA quick reminder that your {card} membership at {gym} ends on {end}.\nRenew now and keep training without a break 💪") },
      welcome: { label: L("🎉 ترحيب", "🎉 Welcome"), text: L("أهلاً بيك يا {name} في {gym}! 🎉\nسعداء بانضمامك، كابتن {captain} في انتظارك.\nرقم العضوية: {id}", "Welcome to {gym}, {name}! 🎉\nWe're glad you joined — coach {captain} is waiting for you.\nMember ID: {id}") },
      offer: { label: L("🔥 عرض", "🔥 Offer"), text: L("عرض خاص لأعضاء {gym} 🔥\nخصم 20% على تجديد الاشتراك لمدة 3 شهور — العرض ساري حتى نهاية الشهر.", "Special offer for {gym} members 🔥\n20% off a 3-month renewal — valid until the end of the month.") },
      missed: { label: L("💪 وحشتنا", "💪 We miss you"), text: L("وحشتنا يا {name}! 💪\nمستنيينك في {gym} — يلا نرجع للتمرين.", "We miss you, {name}! 💪\nSee you back at {gym} — let's get training again.") }
    };
    const pre = findClient(arg);
    sec.innerHTML = `
      <div class="page-head"><div><h2>${L("الرسائل", "Messages")}</h2><p>${L("ابعت تذكير على الواتساب وصدّر أرقام الأعضاء.", "Send WhatsApp reminders and export member contacts.")}</p></div>
        <div class="page-actions"><button class="btn btn-outline" id="msgExport" type="button">${icon("download")} ${L("تصدير الأرقام", "Export contacts")}</button></div></div>
      <div class="grid g-att">
        <div class="card">
          <div class="form-section">
            <h4>${L("المستلم", "Recipient")}</h4><p>${L("اختار عضو أو اكتب رقم.", "Pick a member or type a number.")}</p>
            <div class="form-grid">
              <div class="field"><label for="msgTo">${L("العضو", "Member")}</label><select class="input" id="msgTo"><option value="">${L("— رقم تاني —", "— Custom number —")}</option>${D.clients.map(c => `<option value="${c.id}" ${pre && pre.id === c.id ? "selected" : ""}>${esc(c.name)} · ${statusOf(c).t}</option>`).join("")}</select></div>
              <div class="field"><label for="msgPhone">${L("الموبايل", "Phone")}</label><input class="input num" id="msgPhone" type="tel" placeholder="01xxxxxxxxx" value="${pre ? esc(pre.phone) : ""}" /></div>
            </div>
          </div>
          <div class="form-section">
            <h4>${L("الرسالة", "Message")}</h4><p>${L("ابدأ من قالب جاهز — الاسم والتاريخ بيتملوا لوحدهم.", "Start from a template — placeholders are filled automatically.")}</p>
            <div class="templates" id="msgTpl">${Object.entries(TPL).map(([k, t]) => `<button class="chip" data-tpl="${k}" type="button">${t.label}</button>`).join("")}</div>
            <div class="field" style="margin-top:1rem"><textarea class="input" id="msgText" rows="6" dir="auto"></textarea><div class="counter" id="msgCount"></div></div>
          </div>
          <div class="form-actions"><button class="btn btn-outline" type="button" id="msgCopy">${L("نسخ النص", "Copy text")}</button><button class="btn btn-wa" type="button" id="msgSend">${icon("send")} ${L("فتح في واتساب", "Open in WhatsApp")}</button></div>
        </div>
        <div class="phone"><div class="phone-screen">
          <div class="phone-bar"><span id="msgAv">${avatar(pre ? pre.name : "?")}</span><div><strong id="msgName" dir="auto">${pre ? esc(pre.name) : L("المستلم", "Recipient")}</strong><small>${L("متصل الآن", "online")}</small></div></div>
          <div class="phone-chat"><div class="bubble" id="msgBubble" dir="auto"></div></div>
        </div></div>
      </div>`;

    let tpl = pre && statusOf(pre).k === "active" ? "offer" : "renew";
    $$("#msgTpl .chip").forEach(c => c.classList.toggle("active", c.dataset.tpl === tpl));
    const fill = () => {
      const c = findClient($("#msgTo").value);
      return TPL[tpl].text.replace(/\{(\w+)\}/g, (_, k) => ({ name: c?.name || "", card: iso(c?.card || ""), end: iso(c ? c.end : ""), gym: iso(D.brand.gymName), captain: iso(c?.captain || ""), id: iso(c?.id || "") })[k] ?? "");
    };
    const sync = () => {
      const t = $("#msgText").value;
      $("#msgBubble").innerHTML = `${esc(t) || `<span style="opacity:.6">${L("معاينة الرسالة…", "Your message preview…")}</span>`}<time>${nowTime()} ✓✓</time>`;
      $("#msgCount").textContent = L(`${t.length} حرف`, `${t.length} characters`);
    };
    const setTpl = () => { $("#msgText").value = fill(); sync(); };
    $("#msgTo").addEventListener("change", () => {
      const c = findClient($("#msgTo").value);
      $("#msgPhone").value = c ? c.phone : "";
      $("#msgName").textContent = c ? c.name : L("المستلم", "Recipient");
      $("#msgAv").innerHTML = avatar(c ? c.name : "?");
      setTpl();
    });
    $("#msgTpl").addEventListener("click", e => { const b = e.target.closest("[data-tpl]"); if (!b) return; tpl = b.dataset.tpl; $$("#msgTpl .chip").forEach(c => c.classList.toggle("active", c === b)); setTpl(); });
    $("#msgText").addEventListener("input", sync);
    $("#msgCopy").addEventListener("click", () => { navigator.clipboard?.writeText($("#msgText").value).then(() => toast(L("تم نسخ الرسالة", "Message copied")), () => toast(L("النسخ مش مسموح هنا", "Copy not allowed here"), "warn")); });
    $("#msgSend").addEventListener("click", () => {
      const ph = $("#msgPhone").value.replace(/\D/g, "");
      if (!/^01\d{9}$/.test(ph)) { $("#msgPhone").focus(); return toast(L("اكتب رقم صحيح 11 رقم ويبدأ بـ 01", "Enter a valid 11-digit phone (01…)"), "warn"); }
      window.open(`https://wa.me/2${ph}?text=${encodeURIComponent($("#msgText").value)}`, "_blank", "noopener");
    });
    $("#msgExport").addEventListener("click", () => { download("contacts.csv", csv([[L("الاسم", "Name"), L("الموبايل", "Phone"), L("الباقة", "Plan"), L("تاريخ الانتهاء", "Ends"), L("الحالة", "Status")], ...D.clients.map(c => [c.name, c.phone, c.card, c.end, statusOf(c).t])]), "text/csv"); toast(L(`اتصدّر ${D.clients.length} رقم`, `Exported ${D.clients.length} contacts`)); });
    setTpl();
  }

  /* =========================================================
     SETTINGS
     ========================================================= */
  function renderSettings(sec) {
    const b = D.brand;
    const accents = [["teal", "#2dd4bf", L("تركواز", "Teal")], ["crimson", "#e11d5c", L("عنابي", "Crimson")], ["violet", "#8b5cf6", L("بنفسجي", "Violet")], ["amber", "#f59e0b", L("كهرماني", "Amber")]];
    sec.innerHTML = `
      <div class="page-head"><div><h2>${L("الإعدادات", "Settings")}</h2><p>${L("البراند، روابط التواصل، وشكل البرنامج.", "Brand, contact links and how the app looks.")}</p></div></div>
      <div class="form-layout">
        <form class="card" id="setForm" novalidate>
          <div class="form-section"><h4>${L("البراند", "Brand")}</h4><p>${L("بيظهر في شاشة الدخول والقائمة وكروت الباركود والرسائل.", "Shown on the login screen, sidebar, barcode cards and messages.")}</p>
            <div class="form-grid">
              <div class="field full"><label for="sName">${L("اسم الجيم", "Gym name")}</label><input class="input" id="sName" value="${esc(b.gymName)}" dir="auto" /></div>
              <div class="field"><label for="sLogo">${L("رابط صورة اللوجو", "Logo image URL")}</label><input class="input" id="sLogo" value="${esc(b.logo)}" dir="ltr" /></div>
              <div class="field"><label for="sDash">${L("رابط صورة الداشبورد", "Dashboard image URL")}</label><input class="input" id="sDash" value="${esc(b.dashboard)}" dir="ltr" /></div>
            </div></div>
          <div class="form-section"><h4>${L("التواصل", "Contact")}</h4><p>${L("بيستخدم في الرسائل والكروت المطبوعة.", "Used in messages and on printed cards.")}</p>
            <div class="form-grid">
              <div class="field"><label for="sPhone">${L("التليفون", "Phone")}</label><input class="input num" id="sPhone" type="tel" value="${esc(b.phone)}" /></div>
              <div class="field"><label for="sWa">${L("رابط واتساب", "WhatsApp URL")}</label><input class="input" id="sWa" value="${esc(b.whatsapp)}" dir="ltr" /></div>
              <div class="field"><label for="sFb">${L("رابط فيسبوك", "Facebook URL")}</label><input class="input" id="sFb" value="${esc(b.facebook)}" placeholder="https://facebook.com/…" dir="ltr" /></div>
              <div class="field"><label for="sIg">${L("رابط إنستجرام", "Instagram URL")}</label><input class="input" id="sIg" value="${esc(b.instagram)}" placeholder="https://instagram.com/…" dir="ltr" /></div>
            </div></div>
          <div class="form-section"><h4>${L("المظهر واللغة", "Appearance & language")}</h4><p>${L("التغييرات بتتطبق فوراً وبتتحفظ على الجهاز ده.", "Changes apply instantly and are remembered on this device.")}</p>
            <div class="form-grid">
              <div class="field"><label>${L("الوضع", "Theme")}</label><div class="theme-opts" id="sTheme">
                <button type="button" class="theme-opt" data-theme="dark"><div class="mock dark"><i></i></div>${L("داكن", "Dark")}</button>
                <button type="button" class="theme-opt" data-theme="light"><div class="mock light"><i></i></div>${L("فاتح", "Light")}</button></div></div>
              <div class="field"><label>${L("اللون الأساسي", "Accent colour")}</label><div class="swatches" id="sAccent">${accents.map(([k, c, t]) => `<button type="button" class="swatch" data-accent="${k}" style="background:${c}" title="${t}" aria-label="${t}">${icon("check")}</button>`).join("")}</div>
                <span class="hint">${L("اختار لون يناسب هوية الجيم.", "Pick a color that fits the gym brand.")}</span></div>
              <div class="field"><label>${L("اللغة", "Language")}</label><div class="theme-opts">
                <button type="button" class="theme-opt ${isAr() ? "active" : ""}" data-lang="ar" lang="ar"><div class="mock dark" style="display:grid;place-items:center;font-size:1.4rem;font-weight:800;color:#fff">ع</div>العربية</button>
                <button type="button" class="theme-opt ${!isAr() ? "active" : ""}" data-lang="en" lang="en"><div class="mock dark" style="display:grid;place-items:center;font-size:1.2rem;font-weight:800;color:#fff">EN</div>English</button></div></div>
            </div></div>
          <div class="form-actions"><button class="btn btn-outline" type="button" id="sReset">${L("استرجاع", "Reset")}</button><button class="btn btn-primary" type="submit">${icon("check")} ${L("حفظ الإعدادات", "Save settings")}</button></div>
        </form>
        <aside class="card side-card">
          <div class="card-head"><div><h3>${L("معاينة", "Preview")}</h3><p>${L("بانر الداشبورد", "Dashboard banner")}</p></div></div>
          <div class="card-body">
            <div class="img-preview"><img id="sPrevImg" src="${esc(b.dashboard)}" alt="" /></div>
            <div class="who" style="margin-top:1rem"><img id="sPrevLogo" src="${esc(b.logo)}" alt="" style="width:44px;height:44px;border-radius:12px;object-fit:cover" /><div class="who-text"><strong id="sPrevName" dir="auto">${esc(b.gymName)}</strong><small>${L("نظام الإدارة", "Management suite")}</small></div></div>
          </div>
        </aside>
      </div>`;
    const markAppearance = () => {
      $$("#sTheme .theme-opt").forEach(x => x.classList.toggle("active", x.dataset.theme === root.dataset.theme));
      $$("#sAccent .swatch").forEach(x => x.classList.toggle("active", x.dataset.accent === root.dataset.accent));
    };
    markAppearance();
    $("#sTheme").addEventListener("click", e => { const x = e.target.closest("[data-theme]"); if (x) { setTheme(x.dataset.theme); markAppearance(); } });
    $("#sAccent").addEventListener("click", e => { const x = e.target.closest("[data-accent]"); if (x) { setAccent(x.dataset.accent); markAppearance(); } });
    $("#sName").addEventListener("input", e => { $("#sPrevName").textContent = e.target.value; });
    $("#sDash").addEventListener("change", e => { $("#sPrevImg").src = e.target.value; });
    $("#sLogo").addEventListener("change", e => { $("#sPrevLogo").src = e.target.value; });
    $("#sReset").addEventListener("click", () => render());
    $("#setForm").addEventListener("submit", e => {
      e.preventDefault();
      const next = { gymName: $("#sName").value.trim() || b.gymName, logo: $("#sLogo").value.trim() || b.logo, dashboard: $("#sDash").value.trim() || b.dashboard,
        phone: $("#sPhone").value.trim(), whatsapp: $("#sWa").value.trim(), facebook: $("#sFb").value.trim(), instagram: $("#sIg").value.trim() };
      Object.assign(D.brand, next);
      store.set("brand", next);
      applyBrand(); setTitle("settings");
      toast(L("تم حفظ الإعدادات", "Settings saved"));
    });
  }

  /* =========================================================
     BACKUP
     ========================================================= */
  function renderBackup(sec) {
    const last = store.get("lastBackup", null);
    sec.innerHTML = `
      <div class="page-head"><div><h2>${L("النسخ الاحتياطي والاسترجاع", "Backup & restore")}</h2><p>${L("احتفظ بنسخة آمنة من قاعدة البيانات.", "Keep a safe copy of your database.")}</p></div></div>
      <div class="grid g-2">
        <div class="card card-pad">
          <div class="big-ico">${icon("database")}</div>
          <h3 style="margin:0 0 .3rem">${L("عمل نسخة احتياطية", "Create backup")}</h3>
          <p class="muted" style="margin:0 0 1.1rem">${L("بيحفظ نسخة <bdi>.bak</bdi> كاملة من قاعدة البيانات. آخر نسخة:", "Saves a full <code>.bak</code> of the database. Last backup:")} <b id="bkLast">${last ? esc(last) : L("لم يتم بعد", "never")}</b></p>
          <div class="field"><label for="bkFolder">${L("الفولدر (اختياري)", "Folder (optional)")}</label><input class="input" id="bkFolder" placeholder="${L("سيبه فاضي عشان يستخدم فولدر App Backups", "Leave empty to use the App Backups folder")}" /></div>
          <div class="bar-progress" style="margin:1.1rem 0" hidden id="bkBar"><div></div></div>
          <div style="display:flex;gap:.5rem;flex-wrap:wrap;margin-top:1rem">
            <button class="btn btn-primary" id="bkGo" type="button">${icon("download")} ${L("اعمل نسخة دلوقتي", "Back up now")}</button>
            <button class="btn btn-outline" id="bkJson" type="button">${icon("file")} ${L("تحميل بيانات الديمو (JSON)", "Download demo data (JSON)")}</button>
          </div>
        </div>
        <div class="card card-pad">
          <div class="big-ico bad">${icon("upload")}</div>
          <h3 style="margin:0 0 .3rem">${L("استرجاع نسخة", "Restore backup")}</h3>
          <p class="muted" style="margin:0 0 1.1rem">${L("هيستبدل <b>كل البيانات الحالية</b> بالنسخة. مينفعش التراجع عنها.", "Replaces <b>all current data</b> with the backup file. This can't be undone.")}</p>
          <label class="dropzone" id="bkDrop">${icon("upload")}<strong id="bkFile">${L("اسحب ملف <bdi>.bak</bdi> هنا", "Drop a .bak file here")}</strong><span>${L("أو اضغط للاختيار", "or click to browse")}</span><input type="file" accept=".bak" hidden id="bkInput" /></label>
          <button class="btn btn-danger" id="bkRestore" type="button" style="margin-top:1rem" disabled>${icon("refresh")} ${L("استرجاع", "Restore")}</button>
        </div>
      </div>`;
    $("#bkGo").addEventListener("click", () => {
      const btn = $("#bkGo"), bar = $("#bkBar"), fill = $("div", bar);
      btn.disabled = true; bar.hidden = false; let p = 0;
      const t = setInterval(() => {
        p = Math.min(100, p + 7 + Math.random() * 12); fill.style.width = p + "%";
        if (p >= 100) {
          clearInterval(t);
          const stamp = new Date().toLocaleString(LOCALE(), { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });
          store.set("lastBackup", stamp); const l = $("#bkLast"); if (l) l.textContent = stamp;
          btn.disabled = false; setTimeout(() => { bar.hidden = true; fill.style.width = "0"; }, 600);
          toast(L("تم عمل النسخة الاحتياطية (ديمو)", "Backup created (demo)"));
        }
      }, 120);
    });
    $("#bkJson").addEventListener("click", () => { download("gym-demo-data.json", JSON.stringify(D, null, 2), "application/json"); toast(L("تم تحميل بيانات الديمو", "Demo data downloaded")); });
    let file = null;
    const pick = f => { if (!f) return; file = f; $("#bkFile").textContent = f.name; $("#bkRestore").disabled = false; };
    $("#bkInput").addEventListener("change", e => pick(e.target.files[0]));
    const dz = $("#bkDrop");
    ["dragenter", "dragover"].forEach(ev => dz.addEventListener(ev, e => { e.preventDefault(); dz.classList.add("drag"); }));
    ["dragleave", "drop"].forEach(ev => dz.addEventListener(ev, e => { e.preventDefault(); dz.classList.remove("drag"); }));
    dz.addEventListener("drop", e => pick(e.dataTransfer.files[0]));
    $("#bkRestore").addEventListener("click", async () => {
      if (!file) return;
      const ok = await confirmBox({ title: L("استرجاع النسخة دي؟", "Restore this backup?"), text: L(`كل البيانات الحالية هتتستبدل بـ <b><bdi>${esc(file.name)}</bdi></b>.`, `All current data will be replaced with <b>${esc(file.name)}</b>.`), ok: L("استرجاع", "Restore"), iconName: "alert" });
      if (ok) toast(L("تمت محاكاة الاسترجاع (ديمو)", "Restore simulated (demo)"), "info");
    });
  }

  /* =========================================================
     COMMAND PALETTE
     ========================================================= */
  const cmd = { items: [], sel: 0 };
  function openCmdk() {
    closePops();
    $("#cmdk").hidden = false;
    const inp = $("#cmdkInput"); inp.value = ""; paintCmdk(""); inp.focus();
  }
  function closeCmdk() { $("#cmdk").hidden = true; }
  function paintCmdk(q) {
    q = q.trim().toLowerCase();
    const pages = [
      ...NAV().flatMap(g => g.items.map(([id, label, ic]) => ({ go: id, label, icon: ic, hint: g.group }))),
      ...Object.entries(FORMS()).map(([id, f]) => ({ go: id, label: f.title[0], icon: "plus", hint: L("إضافة", "Create") }))
    ].filter(p => !q || p.label.toLowerCase().includes(q) || p.hint.toLowerCase().includes(q));
    const members = q ? D.clients.filter(c => `${c.id} ${c.name} ${c.phone}`.toLowerCase().includes(q)).slice(0, 6) : [];
    const actions = [
      { act: "lang", label: isAr() ? "Switch to English" : "التحويل للعربية", icon: "globe", hint: "Alt L" },
      { act: "theme", label: root.dataset.theme === "light" ? L("التحويل للوضع الداكن", "Switch to dark mode") : L("التحويل للوضع الفاتح", "Switch to light mode"), icon: root.dataset.theme === "light" ? "moon" : "sun", hint: L("إجراء", "Action") },
      { act: "logout", label: L("تسجيل الخروج", "Sign out"), icon: "logout", hint: L("إجراء", "Action") }
    ].filter(a => !q || a.label.toLowerCase().includes(q) || (a.act === "lang" && /lang|لغ|english|عرب/.test(q)));
    cmd.items = [];
    let html = "";
    const group = (title, arr, fn) => { if (!arr.length) return; html += `<div class="cmdk-group">${title}</div>`; arr.forEach(x => { cmd.items.push(x); html += fn(x, cmd.items.length - 1); }); };
    group(L("الأعضاء", "Members"), members.map(c => ({ go: `attendance/${c.id}`, c })), (x, i) => `<div class="cmdk-item" data-i="${i}">${avatar(x.c.name, "avatar-sm")}<span dir="auto">${esc(x.c.name)}</span><small>${N("#" + x.c.id)} · ${statusOf(x.c).t} · ${L("تسجيل حضور", "check in")}</small></div>`);
    group(L("الصفحات", "Pages"), pages, (x, i) => `<div class="cmdk-item" data-i="${i}">${icon(x.icon)}<span>${esc(x.label)}</span><small>${x.hint}</small></div>`);
    group(L("إجراءات", "Actions"), actions, (x, i) => `<div class="cmdk-item" data-i="${i}">${icon(x.icon)}<span>${esc(x.label)}</span><small>${x.hint}</small></div>`);
    $("#cmdkList").innerHTML = html || `<div class="empty"><div class="empty-ico">${icon("search")}</div><strong>${L(`مفيش نتايج لـ "${esc(q)}"`, `No results for "${esc(q)}"`)}</strong></div>`;
    cmd.sel = 0; markCmdk();
  }
  function markCmdk() {
    $$(".cmdk-item").forEach(el => el.classList.toggle("sel", +el.dataset.i === cmd.sel));
    $(".cmdk-item.sel")?.scrollIntoView({ block: "nearest" });
  }
  function runCmdk(i) {
    const x = cmd.items[i]; if (!x) return;
    closeCmdk();
    if (x.go) go(x.go);
    else doAction(x.act);
  }

  function doAction(a) {
    if (a === "theme") setTheme(root.dataset.theme === "light" ? "dark" : "light");
    if (a === "lang") setLang(isAr() ? "en" : "ar");
    if (a === "logout") { closePops(); go("login"); toast(L("تم تسجيل الخروج", "Signed out"), "info"); }
    if (a === "search") openCmdk();
  }

  /* =========================================================
     EVENTS
     ========================================================= */
  const RENDER = {
    dashboard: renderDashboard, attendance: renderAttendance, cards: renderCards, barcode: renderBarcode,
    reports: renderReports, messages: renderMessages, settings: renderSettings, backup: renderBackup
  };

  function bind() {
    document.addEventListener("click", e => {
      const pop = e.target.closest(".pop-wrap > .icon-btn, .pop-wrap > .user-btn");
      if (pop) {
        const p = pop.nextElementSibling, open = p.classList.contains("open");
        closePops(); if (!open) p.classList.add("open");
        return;
      }
      const lang = e.target.closest("[data-lang]");
      if (lang) { e.preventDefault(); closePops(); setLang(lang.dataset.lang); return; }
      const act = e.target.closest("[data-action]");
      if (act) { doAction(act.dataset.action); return; }
      const nav = e.target.closest("[data-nav]");
      if (nav) {
        e.preventDefault();
        if (nav.dataset.chip) { state.pendingChip = nav.dataset.chip; }
        go(nav.dataset.nav);
        return;
      }
      if (e.target.closest("#forgotLink")) { e.preventDefault(); toast(L("اطلب من المدير إعادة تعيينها", "Ask your admin to reset it"), "info"); }
      if (!e.target.closest(".popover")) closePops();
    });

    $("#btnTheme").addEventListener("click", () => doAction("theme"));
    $("#btnSearch").addEventListener("click", openCmdk);
    $("#btnMenu").addEventListener("click", () => $("#app").classList.add("nav-open"));
    $("#scrim").addEventListener("click", () => $("#app").classList.remove("nav-open"));
    $("#btnCollapse").addEventListener("click", () => {
      const c = $("#app").classList.toggle("collapsed"); store.set("collapsed", c);
      setTimeout(mountCharts, 280);
    });

    $("#cmdk").addEventListener("click", e => { if (e.target.id === "cmdk") closeCmdk(); const it = e.target.closest(".cmdk-item"); if (it) runCmdk(+it.dataset.i); });
    $("#cmdkInput").addEventListener("input", e => paintCmdk(e.target.value));
    $("#cmdkInput").addEventListener("keydown", e => {
      if (e.key === "ArrowDown") { e.preventDefault(); cmd.sel = Math.min(cmd.items.length - 1, cmd.sel + 1); markCmdk(); }
      else if (e.key === "ArrowUp") { e.preventDefault(); cmd.sel = Math.max(0, cmd.sel - 1); markCmdk(); }
      else if (e.key === "Enter") { e.preventDefault(); runCmdk(cmd.sel); }
    });
    $("#cmdkList").addEventListener("mousemove", e => { const it = e.target.closest(".cmdk-item"); if (it && +it.dataset.i !== cmd.sel) { cmd.sel = +it.dataset.i; markCmdk(); } });

    document.addEventListener("keydown", e => {
      // Alt+L flips the language anywhere (works on any keyboard layout)
      if (e.altKey && e.code === "KeyL") { e.preventDefault(); doAction("lang"); return; }
      if (!document.body.classList.contains("app-mode")) return;
      const typing = /^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement?.tagName);
      if ((e.ctrlKey || e.metaKey) && e.code === "KeyK") { e.preventDefault(); $("#cmdk").hidden ? openCmdk() : closeCmdk(); }
      else if (e.key === "Escape") { closeCmdk(); closePops(); $("#app").classList.remove("nav-open"); }
      else if (e.key === "/" && !typing) { const q = $("#lsQ"); if (q) { e.preventDefault(); q.focus(); } else { e.preventDefault(); openCmdk(); } }
    });

    // login
    const passIn = $("#loginPass"), eye = $("#togglePass");
    eye.innerHTML = icon("eye");
    eye.addEventListener("click", () => {
      const show = passIn.type === "password";
      passIn.type = show ? "text" : "password";
      eye.innerHTML = icon(show ? "eyeOff" : "eye");
      eye.setAttribute("aria-label", show ? L("إخفاء كلمة المرور", "Hide password") : L("إظهار كلمة المرور", "Show password"));
    });
    $("#loginForm").addEventListener("submit", e => {
      e.preventDefault();
      const u = $("#loginUser"), p = $("#loginPass");
      [u, p].forEach(x => x.classList.toggle("invalid", !x.value.trim()));
      if (!u.value.trim() || !p.value.trim()) return toast(L("اسم المستخدم وكلمة المرور مطلوبين", "Username and password are required"), "warn");
      const btn = $("#loginBtn");
      btn.disabled = true; btn.innerHTML = `<span class="spinner"></span> ${L("جاري الدخول…", "Signing in…")}`;
      setTimeout(() => {
        D.user.name = u.value.trim();
        D.user.role = document.querySelector('input[name="role"]:checked')?.value || "Admin";
        applyBrand(); renderUserPop();
        btn.disabled = false; btn.innerHTML = `<span class="btn-label">${L("تسجيل الدخول", "Sign in")}</span>`;
        go("dashboard");
        toast(L(`أهلاً يا ${D.user.name}!`, `Welcome, ${D.user.name}!`));
      }, 650);
    });
    $$("#loginUser, #loginPass").forEach(x => x.addEventListener("input", () => x.classList.remove("invalid")));

    window.addEventListener("hashchange", render);

    // live clock
    setInterval(() => { const c = $("#heroClock"); if (c) c.textContent = nowTime(); }, 15000);
  }

  function boot() {
    if (store.get("collapsed", false)) $("#app").classList.add("collapsed");
    $("#btnMenu").innerHTML = icon("menu");
    $(".search-trigger .search-ico").innerHTML = icon("search");
    $(".cmdk-input .search-ico").innerHTML = icon("search");
    $("#btnBell").insertAdjacentHTML("afterbegin", icon("bell"));
    $("#loginGlobe").innerHTML = icon("globe");
    setTheme(root.dataset.theme || "dark");
    bind();
    setLang(LANG, true); // applies static text, brand, sidebar, popovers, then renders the route
    render();
  }

  document.addEventListener("DOMContentLoaded", boot);
})();
