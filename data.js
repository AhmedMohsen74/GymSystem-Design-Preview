window.GYM_DEMO = {
  // Reference "today" for the demo so statuses (active / expiring / expired) stay meaningful
  today: "2026-03-27",
  brand: {
    gymName: "SAL Weight GYM",
    logo: "assets/logo.jpg",
    dashboard: "assets/dashboard.jpg",
    loginBg: "assets/login-bg.jpg",
    phone: "01000000000",
    whatsapp: "https://web.whatsapp.com/",
    facebook: "",
    instagram: ""
  },
  user: { name: "ahmed", role: "Admin" },
  stats: {
    clients: 818, captains: 10, products: 12,
    active: 642, expiring: 37, newThisMonth: 46,
    checkinsToday: 47, revenueMonth: 48650, revenueToday: 3150
  },
  // last 12 months revenue (EGP) — Apr 2025 … Mar 2026
  revenueMonthly: [
    { m: "Apr", v: 31200 }, { m: "May", v: 33800 }, { m: "Jun", v: 29400 }, { m: "Jul", v: 27100 },
    { m: "Aug", v: 30500 }, { m: "Sep", v: 36900 }, { m: "Oct", v: 39200 }, { m: "Nov", v: 37600 },
    { m: "Dec", v: 34100 }, { m: "Jan", v: 45800 }, { m: "Feb", v: 43900 }, { m: "Mar", v: 48650 }
  ],
  expensesMonthly: [6200, 5900, 7100, 6400, 6800, 7300, 6900, 7600, 8200, 7400, 6900, 5150],
  checkinsWeek: [
    { d: "Sat", v: 71 }, { d: "Sun", v: 64 }, { d: "Mon", v: 82 }, { d: "Tue", v: 58 },
    { d: "Wed", v: 77 }, { d: "Thu", v: 69 }, { d: "Fri", v: 47 }
  ],
  memberMix: { Men: 512, Women: 306 },
  clients: [
    { id: 1201, name: "محمد علي", phone: "01001234567", captain: "C.Alaa", category: "Men", card: "12 M Session", start: "2026-01-01", end: "2026-04-01", attend: 8, notes: "" },
    { id: 1202, name: "سارة حسن", phone: "01009876543", captain: "C.Alaa", category: "Women", card: "15 Day Women", start: "2026-02-01", end: "2026-02-16", attend: 4, notes: "VIP" },
    { id: 1203, name: "كريم يوسف", phone: "01112345678", captain: "C.Omar", category: "Men", card: "Monthly", start: "2026-03-01", end: "2026-04-01", attend: 12, notes: "" },
    { id: 1204, name: "نورا أحمد", phone: "01223456789", captain: "C.Alaa", category: "Women", card: "12 W Session", start: "2026-01-15", end: "2026-04-15", attend: 6, notes: "" },
    { id: 1205, name: "حسام فتحي", phone: "01555666777", captain: "C.Omar", category: "Men", card: "15 Day Men", start: "2026-03-10", end: "2026-03-25", attend: 2, notes: "" },
    { id: 1206, name: "يوسف إبراهيم", phone: "01014567890", captain: "C.Omar", category: "Men", card: "Monthly", start: "2026-03-05", end: "2026-04-05", attend: 9, notes: "Knee injury — light legs" },
    { id: 1207, name: "مريم خالد", phone: "01287654321", captain: "C.Alaa", category: "Women", card: "Monthly", start: "2026-03-15", end: "2026-04-15", attend: 5, notes: "" },
    { id: 1208, name: "عمر سامي", phone: "01155443322", captain: "C.Omar", category: "Men", card: "12 M Session", start: "2026-02-20", end: "2026-05-20", attend: 3, notes: "" },
    { id: 1209, name: "هبة مصطفى", phone: "01066778899", captain: "C.Alaa", category: "Women", card: "15 Day Women", start: "2026-03-14", end: "2026-03-29", attend: 7, notes: "" },
    { id: 1210, name: "أحمد رضا", phone: "01599887766", captain: "C.Omar", category: "Men", card: "15 Day Men", start: "2026-03-01", end: "2026-03-16", attend: 11, notes: "" }
  ],
  captains: [
    { id: 1, name: "C.Alaa", user: "C.Alaa", phone: "01001112222", clients: 420 },
    { id: 2, name: "C.Omar", user: "C.Omar", phone: "01003334444", clients: 398 }
  ],
  products: [
    { barcode: 1001, name: "Whey Protein", price: 850, qty: 24 },
    { barcode: 1002, name: "Creatine", price: 450, qty: 40 },
    { barcode: 1003, name: "Shaker", price: 120, qty: 15 },
    { barcode: 1004, name: "Pre-Workout", price: 650, qty: 6 },
    { barcode: 1005, name: "Water 1.5L", price: 15, qty: 120 }
  ],
  sales: [
    { id: 91, date: "2026-03-27", buyer: "محمد علي", phone: "01001234567", barcode: 1001, qty: 1, discount: 0, total: 850 },
    { id: 92, date: "2026-03-26", buyer: "كريم يوسف", phone: "01112345678", barcode: 1002, qty: 2, discount: 50, total: 850 },
    { id: 93, date: "2026-03-25", buyer: "مريم خالد", phone: "01287654321", barcode: 1003, qty: 1, discount: 0, total: 120 }
  ],
  expenses: [
    { id: 11, name: "كهرباء", date: "2026-03-01", cost: 3200, by: "ahmed" },
    { id: 12, name: "صيانة أجهزة", date: "2026-03-12", cost: 1500, by: "ahmed" },
    { id: 13, name: "منظفات", date: "2026-03-20", cost: 450, by: "C.Alaa" }
  ],
  sessions: [
    { id: 501, name: "ضيف يومي", phone: "01009998888", kind: "Day", price: 100, date: "2026-03-27", by: "C.Alaa" },
    { id: 502, name: "تجربة", phone: "01112223333", kind: "Trial", price: 50, date: "2026-03-26", by: "C.Omar" },
    { id: 503, name: "تدريب خاص", phone: "01223334444", kind: "Private", price: 300, date: "2026-03-26", by: "C.Omar" }
  ],
  cards: [
    { id: 1, name: "12 M Session", category: "Men", price: 1200 },
    { id: 2, name: "12 W Session", category: "Women", price: 1200 },
    { id: 3, name: "15 Day Men", category: "Men", price: 500 },
    { id: 4, name: "15 Day Women", category: "Women", price: 500 },
    { id: 5, name: "Monthly", category: "Men", price: 900 }
  ],
  categories: [
    { id: 1, name: "Men" },
    { id: 2, name: "Women" }
  ],
  admins: [
    { id: 1, name: "Ahmed Mohsen", user: "ahmed" },
    { id: 2, name: "Manager", user: "manager" }
  ],
  attendanceHistory: [
    { id: 1201, name: "محمد علي", start: "2026-01-01", end: "2026-04-01", count: 8 },
    { id: 1202, name: "سارة حسن", start: "2026-02-01", end: "2026-02-16", count: 4 },
    { id: 1203, name: "كريم يوسف", start: "2026-03-01", end: "2026-04-01", count: 12 },
    { id: 1204, name: "نورا أحمد", start: "2026-01-15", end: "2026-04-15", count: 6 },
    { id: 1205, name: "حسام فتحي", start: "2026-03-10", end: "2026-03-25", count: 2 },
    { id: 1206, name: "يوسف إبراهيم", start: "2026-03-05", end: "2026-04-05", count: 9 },
    { id: 1207, name: "مريم خالد", start: "2026-03-15", end: "2026-04-15", count: 5 }
  ],
  attendanceToday: [
    { id: 1207, name: "مريم خالد", time: "11:20", card: "Monthly", attend: 5 },
    { id: 1204, name: "نورا أحمد", time: "10:03", card: "12 W Session", attend: 6 },
    { id: 1201, name: "محمد علي", time: "09:15", card: "12 M Session", attend: 8 },
    { id: 1203, name: "كريم يوسف", time: "08:42", card: "Monthly", attend: 12 }
  ],
  payments: [
    { name: "محمد علي", date: "2026-03-01", amount: 1200 },
    { name: "سارة حسن", date: "2026-03-05", amount: 500 },
    { name: "كريم يوسف", date: "2026-03-10", amount: 900 },
    { name: "مريم خالد", date: "2026-03-15", amount: 900 },
    { name: "هبة مصطفى", date: "2026-03-14", amount: 500 }
  ]
};
