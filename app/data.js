// NestBudget data: the household's money, held in one place.
//
// Everything the pages show comes from here. The seed is a fictional
// four-person household, the Hartleys, in November 2026. Changes the
// household makes (a new transaction, a paid bill, a goal contribution) are
// kept in the browser's local storage under one key, so the site still works
// with no network at all; the seed below is the starting point and is never
// fetched from anywhere.

(function () {
  'use strict';

  // "Today" inside the site, so due dates and "this month" never drift.
  var TODAY = '2026-11-26';

  var CATEGORIES = [
    { id: 'housing', name: 'Housing', color: '#0f766e', limit: 1900 },
    { id: 'groceries', name: 'Groceries', color: '#65a30d', limit: 820 },
    { id: 'utilities', name: 'Utilities', color: '#0284c7', limit: 320 },
    { id: 'transport', name: 'Transport', color: '#7c3aed', limit: 280 },
    { id: 'dining', name: 'Dining out', color: '#ea580c', limit: 220 },
    { id: 'health', name: 'Health', color: '#db2777', limit: 220 },
    { id: 'kids', name: 'Kids & school', color: '#ca8a04', limit: 320 },
    { id: 'fun', name: 'Fun & leisure', color: '#0891b2', limit: 180 },
  ];

  // One transaction: { id, date, desc, category, kind, amount }.
  // kind is 'income' or 'expense'; amount is always positive.
  var SEED_TRANSACTIONS = [
    // November 2026 income
    { id: 't01', date: '2026-11-01', desc: 'Salary — Maya Hartley', category: 'housing', kind: 'income', amount: 4200 },
    { id: 't02', date: '2026-11-15', desc: 'Salary — Daniel Hartley', category: 'housing', kind: 'income', amount: 2400 },
    { id: 't03', date: '2026-11-20', desc: 'Freelance design work', category: 'housing', kind: 'income', amount: 250 },
    // November 2026 spending
    { id: 't04', date: '2026-11-02', desc: 'Mortgage payment', category: 'housing', kind: 'expense', amount: 1850 },
    { id: 't05', date: '2026-11-03', desc: 'Weekly shop — GreenMart', category: 'groceries', kind: 'expense', amount: 186.40 },
    { id: 't06', date: '2026-11-04', desc: 'Electricity bill', category: 'utilities', kind: 'expense', amount: 132.75 },
    { id: 't07', date: '2026-11-05', desc: 'Bus passes for the month', category: 'transport', kind: 'expense', amount: 96 },
    { id: 't08', date: '2026-11-06', desc: 'School lunches', category: 'kids', kind: 'expense', amount: 58.20 },
    { id: 't09', date: '2026-11-07', desc: 'Family pizza night', category: 'dining', kind: 'expense', amount: 42.50 },
    { id: 't10', date: '2026-11-09', desc: 'Water bill', category: 'utilities', kind: 'expense', amount: 48.10 },
    { id: 't11', date: '2026-11-10', desc: 'Weekly shop — GreenMart', category: 'groceries', kind: 'expense', amount: 172.85 },
    { id: 't12', date: '2026-11-11', desc: 'Gym membership', category: 'health', kind: 'expense', amount: 45 },
    { id: 't13', date: '2026-11-12', desc: 'Petrol', category: 'transport', kind: 'expense', amount: 54 },
    { id: 't14', date: '2026-11-13', desc: 'Internet bill', category: 'utilities', kind: 'expense', amount: 65 },
    { id: 't15', date: '2026-11-14', desc: "Kids' swimming lessons", category: 'kids', kind: 'expense', amount: 80 },
    { id: 't16', date: '2026-11-15', desc: 'Pharmacy', category: 'health', kind: 'expense', amount: 23.60 },
    { id: 't17', date: '2026-11-16', desc: 'Takeaway Thai', category: 'dining', kind: 'expense', amount: 38.90 },
    { id: 't18', date: '2026-11-17', desc: 'Weekly shop — GreenMart', category: 'groceries', kind: 'expense', amount: 198.30 },
    { id: 't19', date: '2026-11-18', desc: 'Car insurance', category: 'transport', kind: 'expense', amount: 112 },
    { id: 't20', date: '2026-11-19', desc: 'Cinema — family film', category: 'fun', kind: 'expense', amount: 34 },
    { id: 't21', date: '2026-11-20', desc: 'Coffee and cake', category: 'dining', kind: 'expense', amount: 18.40 },
    { id: 't22', date: '2026-11-21', desc: 'Weekly shop — GreenMart', category: 'groceries', kind: 'expense', amount: 165.75 },
    { id: 't23', date: '2026-11-22', desc: 'Haircuts for two', category: 'health', kind: 'expense', amount: 52 },
    { id: 't24', date: '2026-11-23', desc: 'Board game night snacks', category: 'fun', kind: 'expense', amount: 21.30 },
    { id: 't25', date: '2026-11-24', desc: 'Petrol', category: 'transport', kind: 'expense', amount: 48.50 },
    { id: 't26', date: '2026-11-25', desc: 'School trip fund', category: 'kids', kind: 'expense', amount: 65 },
    { id: 't27', date: '2026-11-26', desc: 'Weekly shop — GreenMart', category: 'groceries', kind: 'expense', amount: 178.90 },
    { id: 't28', date: '2026-11-27', desc: 'Streaming subscription', category: 'fun', kind: 'expense', amount: 15.99 },
    { id: 't29', date: '2026-11-28', desc: 'Dentist check-up', category: 'health', kind: 'expense', amount: 90 },
    // October 2026, so the month switcher has a real second month
    { id: 'o01', date: '2026-10-01', desc: 'Salary — Maya Hartley', category: 'housing', kind: 'income', amount: 4200 },
    { id: 'o02', date: '2026-10-15', desc: 'Salary — Daniel Hartley', category: 'housing', kind: 'income', amount: 2400 },
    { id: 'o03', date: '2026-10-02', desc: 'Mortgage payment', category: 'housing', kind: 'expense', amount: 1850 },
    { id: 'o04', date: '2026-10-03', desc: 'Weekly shop — GreenMart', category: 'groceries', kind: 'expense', amount: 174.20 },
    { id: 'o05', date: '2026-10-04', desc: 'Electricity bill', category: 'utilities', kind: 'expense', amount: 118.40 },
    { id: 'o06', date: '2026-10-06', desc: 'Bus passes for the month', category: 'transport', kind: 'expense', amount: 96 },
    { id: 'o07', date: '2026-10-08', desc: 'School lunches', category: 'kids', kind: 'expense', amount: 61.50 },
    { id: 'o08', date: '2026-10-10', desc: 'Weekly shop — GreenMart', category: 'groceries', kind: 'expense', amount: 189.60 },
    { id: 'o09', date: '2026-10-12', desc: 'Petrol', category: 'transport', kind: 'expense', amount: 57.30 },
    { id: 'o10', date: '2026-10-13', desc: 'Internet bill', category: 'utilities', kind: 'expense', amount: 65 },
    { id: 'o11', date: '2026-10-15', desc: 'Takeaway pizza', category: 'dining', kind: 'expense', amount: 36.80 },
    { id: 'o12', date: '2026-10-17', desc: 'Weekly shop — GreenMart', category: 'groceries', kind: 'expense', amount: 181.10 },
    { id: 'o13', date: '2026-10-19', desc: "Kids' swimming lessons", category: 'kids', kind: 'expense', amount: 80 },
    { id: 'o14', date: '2026-10-21', desc: 'Pharmacy', category: 'health', kind: 'expense', amount: 31.20 },
    { id: 'o15', date: '2026-10-24', desc: 'Weekly shop — GreenMart', category: 'groceries', kind: 'expense', amount: 169.45 },
    { id: 'o16', date: '2026-10-26', desc: 'Cinema — family film', category: 'fun', kind: 'expense', amount: 32 },
    { id: 'o17', date: '2026-10-28', desc: 'Dentist check-up', category: 'health', kind: 'expense', amount: 75 },
    { id: 'o18', date: '2026-10-30', desc: 'Car service', category: 'transport', kind: 'expense', amount: 145 },
  ];

  // One bill: { id, name, amount, day, category, paid }.
  // day is the day of the month it is due; paid is true once marked paid.
  var SEED_BILLS = [
    { id: 'b01', name: 'Mortgage', amount: 1850, day: 2, category: 'housing', paid: true },
    { id: 'b02', name: 'Electricity', amount: 132.75, day: 4, category: 'utilities', paid: true },
    { id: 'b03', name: 'Water', amount: 48.10, day: 9, category: 'utilities', paid: true },
    { id: 'b04', name: 'Gym membership', amount: 45, day: 11, category: 'health', paid: true },
    { id: 'b05', name: 'Internet', amount: 65, day: 13, category: 'utilities', paid: true },
    { id: 'b06', name: 'Mobile phones', amount: 78, day: 18, category: 'utilities', paid: false },
    { id: 'b07', name: 'Car insurance', amount: 112, day: 18, category: 'utilities', paid: false },
    { id: 'b08', name: 'After-school club', amount: 120, day: 25, category: 'kids', paid: false },
    { id: 'b09', name: 'Streaming', amount: 15.99, day: 27, category: 'fun', paid: false },
    { id: 'b10', name: 'School fees', amount: 240, day: 28, category: 'kids', paid: false },
  ];

  // One goal: { id, name, target, saved, note }.
  var SEED_GOALS = [
    { id: 'g01', name: 'Emergency fund', target: 10000, saved: 6400, note: 'Six months of essentials, for the unexpected.' },
    { id: 'g02', name: 'Family holiday', target: 2500, saved: 1150, note: 'A week by the sea next summer.' },
    { id: 'g03', name: 'New family car', target: 8000, saved: 2300, note: 'Replace the old hatchback before winter.' },
    { id: 'g04', name: 'Home repairs', target: 1200, saved: 480, note: 'Fix the leaking roof and repaint the hall.' },
  ];

  // Monthly history for the reports page: income and spending per month.
  var SEED_HISTORY = [
    { month: '2026-06', label: 'Jun', income: 6600, spent: 3980 },
    { month: '2026-07', label: 'Jul', income: 6600, spent: 4215 },
    { month: '2026-08', label: 'Aug', income: 6850, spent: 4120 },
    { month: '2026-09', label: 'Sep', income: 6600, spent: 3890 },
    { month: '2026-10', label: 'Oct', income: 6600, spent: 3363 },
    { month: '2026-11', label: 'Nov', income: 6850, spent: 3893 },
  ];

  var STORAGE_KEY = 'nestbudget-v1';

  function clone(value) {
    return JSON.parse(JSON.stringify(value));
  }

  function seedState() {
    return {
      transactions: clone(SEED_TRANSACTIONS),
      bills: clone(SEED_BILLS),
      goals: clone(SEED_GOALS),
      limits: Object.fromEntries(CATEGORIES.map(function (c) { return [c.id, c.limit]; })),
    };
  }

  function loadState() {
    try {
      var raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) {
        var parsed = JSON.parse(raw);
        if (parsed && Array.isArray(parsed.transactions)) return parsed;
      }
    } catch (e) { /* storage unavailable: fall back to the seed */ }
    return seedState();
  }

  function saveState(state) {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (e) { /* storage unavailable: the page still works in memory */ }
  }

  function monthOf(date) {
    return date.slice(0, 7);
  }

  function monthTransactions(state, month) {
    return state.transactions.filter(function (t) { return monthOf(t.date) === month; });
  }

  function monthTotals(state, month) {
    var income = 0, spent = 0;
    monthTransactions(state, month).forEach(function (t) {
      if (t.kind === 'income') income += t.amount;
      else spent += t.amount;
    });
    return { income: income, spent: spent, left: income - spent };
  }

  function categorySpent(state, month) {
    var spent = {};
    CATEGORIES.forEach(function (c) { spent[c.id] = 0; });
    monthTransactions(state, month).forEach(function (t) {
      if (t.kind === 'expense' && spent[t.category] !== undefined) spent[t.category] += t.amount;
    });
    return spent;
  }

  window.NestBudget = {
    TODAY: TODAY,
    CATEGORIES: CATEGORIES,
    HISTORY: SEED_HISTORY,
    state: loadState(),
    save: function () { saveState(this.state); },
    reset: function () { this.state = seedState(); saveState(this.state); },
    monthTransactions: monthTransactions,
    monthTotals: monthTotals,
    categorySpent: categorySpent,
    categoryById: function (id) {
      return CATEGORIES.find(function (c) { return c.id === id; }) || CATEGORIES[0];
    },
    addTransaction: function (tx) {
      tx.id = 'u' + this.state.transactions.length + '-' + tx.date.replace(/-/g, '');
      this.state.transactions.push(tx);
      this.save();
      return tx;
    },
    removeTransaction: function (id) {
      this.state.transactions = this.state.transactions.filter(function (t) { return t.id !== id; });
      this.save();
    },
    markBillPaid: function (id, paid) {
      var bill = this.state.bills.find(function (b) { return b.id === id; });
      if (bill) { bill.paid = paid; this.save(); }
    },
    addBill: function (bill) {
      bill.id = 'b' + (this.state.bills.length + 1) + '-' + bill.day;
      bill.paid = false;
      this.state.bills.push(bill);
      this.save();
      return bill;
    },
    setLimit: function (categoryId, limit) {
      this.state.limits[categoryId] = limit;
      this.save();
    },
    addToGoal: function (id, amount) {
      var goal = this.state.goals.find(function (g) { return g.id === id; });
      if (goal) { goal.saved = Math.min(goal.target, goal.saved + amount); this.save(); }
    },
    addGoal: function (goal) {
      goal.id = 'g' + (this.state.goals.length + 1);
      goal.saved = 0;
      this.state.goals.push(goal);
      this.save();
      return goal;
    },
  };
})();
