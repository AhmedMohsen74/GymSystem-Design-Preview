window.GYM_DEMO = {
  // Fake demo seed only — no real gym / member / DB data.
  today: "2026-03-27",
  brand: {
    gymName: "GymSystem",
    logo: "assets/logo.svg",
    dashboard: "assets/dashboard.jpg",
    loginBg: "assets/login-bg.jpg",
    phone: "01000000000",
    whatsapp: "https://web.whatsapp.com/",
    facebook: "",
    instagram: ""
  },
  user: { name: "demo", role: "Admin" },
  stats: {
    clients: 128, captains: 4, products: 8,
    active: 96, expiring: 7, newThisMonth: 12,
    checkinsToday: 18, revenueMonth: 18400, revenueToday: 950
  },
  revenueMonthly: [
    { m: "Apr", v: 11200 }, { m: "May", v: 12800 }, { m: "Jun", v: 10400 }, { m: "Jul", v: 12100 },
    { m: "Aug", v: 13500 }, { m: "Sep", v: 14900 }, { m: "Oct", v: 15200 }, { m: "Nov", v: 14600 },
    { m: "Dec", v: 13100 }, { m: "Jan", v: 16800 }, { m: "Feb", v: 15900 }, { m: "Mar", v: 18400 }
  ],
  expensesMonthly: [2200, 1900, 2100, 2400, 1800, 2300, 2500, 2600, 2200, 2400, 1900, 2150],
  checkinsWeek: [
    { d: "Sat", v: 21 }, { d: "Sun", v: 14 }, { d: "Mon", v: 28 }, { d: "Tue", v: 18 },
    { d: "Wed", v: 24 }, { d: "Thu", v: 19 }, { d: "Fri", v: 11 }
  ],
  memberMix: { Men: 74, Women: 54 },
  clients: [
    { id: 101, name: "Alex Morgan", phone: "01000000001", captain: "Coach A", category: "Men", card: "12 M Session", start: "2026-01-01", end: "2026-04-01", attend: 8, notes: "" },
    { id: 102, name: "Sam Rivera", phone: "01000000002", captain: "Coach A", category: "Women", card: "15 Day Women", start: "2026-02-01", end: "2026-02-16", attend: 4, notes: "VIP" },
    { id: 103, name: "Jordan Lee", phone: "01000000003", captain: "Coach B", category: "Men", card: "Monthly", start: "2026-03-01", end: "2026-04-01", attend: 12, notes: "" },
    { id: 104, name: "Taylor Brooks", phone: "01000000004", captain: "Coach A", category: "Women", card: "12 W Session", start: "2026-01-15", end: "2026-04-15", attend: 6, notes: "" },
    { id: 105, name: "Casey Quinn", phone: "01000000005", captain: "Coach B", category: "Men", card: "15 Day Men", start: "2026-03-10", end: "2026-03-25", attend: 2, notes: "" },
    { id: 106, name: "Riley Chen", phone: "01000000006", captain: "Coach B", category: "Men", card: "Monthly", start: "2026-03-05", end: "2026-04-05", attend: 9, notes: "" },
    { id: 107, name: "Jamie Patel", phone: "01000000007", captain: "Coach A", category: "Women", card: "Monthly", start: "2026-03-15", end: "2026-04-15", attend: 5, notes: "" },
    { id: 108, name: "Avery Kim", phone: "01000000008", captain: "Coach B", category: "Men", card: "12 M Session", start: "2026-02-20", end: "2026-05-20", attend: 3, notes: "" },
    { id: 109, name: "Drew Santos", phone: "01000000009", captain: "Coach A", category: "Women", card: "15 Day Women", start: "2026-03-14", end: "2026-03-29", attend: 7, notes: "" },
    { id: 110, name: "Blake Nguyen", phone: "01000000010", captain: "Coach B", category: "Men", card: "15 Day Men", start: "2026-03-01", end: "2026-03-16", attend: 11, notes: "" }
  ],
  captains: [
    { id: 1, name: "Coach A", user: "coach.a", phone: "01000000111", clients: 64 },
    { id: 2, name: "Coach B", user: "coach.b", phone: "01000000222", clients: 54 }
  ],
  products: [
    { barcode: 1001, name: "Whey Protein", price: 850, qty: 24 },
    { barcode: 1002, name: "Creatine", price: 450, qty: 40 },
    { barcode: 1003, name: "Shaker", price: 120, qty: 15 },
    { barcode: 1004, name: "Pre-Workout", price: 650, qty: 6 },
    { barcode: 1005, name: "Water 1.5L", price: 15, qty: 120 }
  ],
  sales: [
    { id: 91, date: "2026-03-27", buyer: "Alex Morgan", phone: "01000000001", barcode: 1001, qty: 1, discount: 0, total: 850 },
    { id: 92, date: "2026-03-26", buyer: "Jordan Lee", phone: "01000000003", barcode: 1002, qty: 2, discount: 50, total: 850 },
    { id: 93, date: "2026-03-25", buyer: "Jamie Patel", phone: "01000000007", barcode: 1003, qty: 1, discount: 0, total: 120 }
  ],
  expenses: [
    { id: 11, name: "Electricity", date: "2026-03-01", cost: 1200, by: "demo" },
    { id: 12, name: "Equipment service", date: "2026-03-12", cost: 800, by: "demo" },
    { id: 13, name: "Cleaning supplies", date: "2026-03-20", cost: 250, by: "coach.a" }
  ],
  sessions: [
    { id: 501, name: "Day guest", phone: "01000000991", kind: "Day", price: 100, date: "2026-03-27", by: "Coach A" },
    { id: 502, name: "Trial guest", phone: "01000000992", kind: "Trial", price: 50, date: "2026-03-26", by: "Coach B" },
    { id: 503, name: "Private session", phone: "01000000993", kind: "Private", price: 300, date: "2026-03-26", by: "Coach B" }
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
    { id: 1, name: "Demo Admin", user: "demo" },
    { id: 2, name: "Manager", user: "manager" }
  ],
  attendanceHistory: [
    { id: 101, name: "Alex Morgan", start: "2026-01-01", end: "2026-04-01", count: 8 },
    { id: 102, name: "Sam Rivera", start: "2026-02-01", end: "2026-02-16", count: 4 },
    { id: 103, name: "Jordan Lee", start: "2026-03-01", end: "2026-04-01", count: 12 },
    { id: 104, name: "Taylor Brooks", start: "2026-01-15", end: "2026-04-15", count: 6 },
    { id: 105, name: "Casey Quinn", start: "2026-03-10", end: "2026-03-25", count: 2 },
    { id: 106, name: "Riley Chen", start: "2026-03-05", end: "2026-04-05", count: 9 },
    { id: 107, name: "Jamie Patel", start: "2026-03-15", end: "2026-04-15", count: 5 }
  ],
  attendanceToday: [
    { id: 107, name: "Jamie Patel", time: "11:20", card: "Monthly", attend: 5 },
    { id: 104, name: "Taylor Brooks", time: "10:03", card: "12 W Session", attend: 6 },
    { id: 101, name: "Alex Morgan", time: "09:15", card: "12 M Session", attend: 8 },
    { id: 103, name: "Jordan Lee", time: "08:42", card: "Monthly", attend: 12 }
  ],
  payments: [
    { name: "Alex Morgan", date: "2026-03-01", amount: 1200 },
    { name: "Sam Rivera", date: "2026-03-05", amount: 500 },
    { name: "Jordan Lee", date: "2026-03-10", amount: 900 },
    { name: "Jamie Patel", date: "2026-03-15", amount: 900 },
    { name: "Drew Santos", date: "2026-03-14", amount: 500 }
  ]
};
