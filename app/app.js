// NestBudget app: the behaviour behind every page.
//
// Each page carries data-page on its <body> and a few empty containers;
// this file fills them from NestBudget (data.js) and wires every control:
// the month switcher, the add-transaction form, the filters, the bill
// buttons, the budget-limit editors and the goal forms. Nothing here
// fetches anything: all numbers come from the household's own data.

(function () {
  'use strict';

  var NB = window.NestBudget;
  var Charts = window.NestCharts;
  var state = NB.state;

  function money(n) {
    return '$' + n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  }

  function money0(n) {
    return '$' + Math.round(n).toLocaleString('en-US');
  }

  function esc(s) {
    return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }

  function fmtDate(iso) {
    var parts = iso.split('-');
    var months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    return months[Number(parts[1]) - 1] + ' ' + Number(parts[2]);
  }

  function monthName(month) {
    var parts = month.split('-');
    var months = ['January', 'February', 'March', 'April', 'May', 'June', 'July',
      'August', 'September', 'October', 'November', 'December'];
    return months[Number(parts[1]) - 1] + ' ' + parts[0];
  }

  function $(id) { return document.getElementById(id); }

  function categoryOptions(selected) {
    return NB.CATEGORIES.map(function (c) {
      return '<option value="' + c.id + '"' + (c.id === selected ? ' selected' : '') + '>' + c.name + '</option>';
    }).join('');
  }

  function fillMonthSelect(select) {
    if (!select) return;
    select.innerHTML = '<option value="2026-11">November 2026</option><option value="2026-10">October 2026</option>';
    select.value = '2026-11';
  }

  function transactionRow(t) {
    var cat = NB.categoryById(t.category);
    var sign = t.kind === 'income' ? '+' : '−';
    var cls = t.kind === 'income' ? 'amount-in' : 'amount-out';
    return '<tr><td>' + fmtDate(t.date) + '</td><td>' + esc(t.desc) + '</td>' +
      '<td class="hide-phone"><span class="dot" style="background:' + cat.color + '"></span>' + cat.name + '</td>' +
      '<td class="num ' + cls + '">' + sign + money(t.amount) + '</td>' +
      '<td class="num"><button class="danger" data-delete="' + t.id + '" type="button">Delete</button></td></tr>';
  }

  function bindDeletes(container) {
    container.querySelectorAll('[data-delete]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        NB.removeTransaction(btn.getAttribute('data-delete'));
        renderPage();
      });
    });
  }

  function budgetBar(cat, spent, limit) {
    var pct = limit > 0 ? Math.min(100, spent / limit * 100) : 0;
    var cls = spent > limit ? 'over' : (spent / limit > 0.85 ? 'warn' : '');
    var left = limit - spent;
    var leftText = left >= 0 ? money0(left) + ' left' : money0(-left) + ' over';
    return '<div class="budget-row"><div class="row-top"><b><span class="dot" style="background:' + cat.color + '"></span>' +
      cat.name + '</b><span>' + money0(spent) + ' of ' + money0(limit) + '</span></div>' +
      '<div class="bar-track"><div class="bar-fill ' + cls + '" style="width:' + pct.toFixed(1) + '%"></div></div>' +
      '<div class="row-top"><span class="left' + (left < 0 ? ' over' : '') + '">' + leftText + '</span>' +
      '<span class="left">' + Math.round(pct) + '% used</span></div></div>';
  }

  // ---------- Dashboard ----------
  function renderDashboard(month) {
    var totals = NB.monthTotals(state, month);
    var spent = NB.categorySpent(state, month);
    var rate = totals.income > 0 ? Math.round((totals.left / totals.income) * 100) : 0;

    $('statIncome').textContent = money0(totals.income);
    $('statSpent').textContent = money0(totals.spent);
    $('statLeft').textContent = money0(totals.left);
    $('statRate').textContent = rate + '%';
    $('statSub').textContent = 'of ' + money0(totals.income) + ' coming in';
    $('monthLabel').textContent = monthName(month);

    var parts = NB.CATEGORIES.map(function (c) {
      return { value: spent[c.id], color: c.color, label: c.name };
    });
    $('donut').innerHTML = Charts.donut(parts, 220);
    $('donutLegend').innerHTML = NB.CATEGORIES.map(function (c) {
      return '<span><span class="dot" style="background:' + c.color + '"></span>' + c.name +
        ' <b>' + money0(spent[c.id]) + '</b></span>';
    }).join('');

    var history = NB.HISTORY.map(function (h) {
      if (h.month === month) return { label: h.label, income: totals.income, spent: totals.spent };
      return { label: h.label, income: h.income, spent: h.spent };
    });
    $('trendChart').innerHTML = Charts.groupedBars(history, 230);
    $('trendNote').textContent = 'Income in teal, spending in coral. November is the month shown above; ' +
      'spending has stayed under income in every one of these six months.';

    var recent = NB.monthTransactions(state, month)
      .slice().sort(function (a, b) { return b.date < a.date ? -1 : 1; }).slice(0, 8);
    $('recentTable').innerHTML = recent.map(transactionRow).join('');
    bindDeletes($('recentTable'));

    var topCats = NB.CATEGORIES.slice().sort(function (a, b) { return spent[b.id] - spent[a.id]; }).slice(0, 4);
    $('budgetSnapshot').innerHTML = topCats.map(function (c) {
      return budgetBar(c, spent[c.id], state.limits[c.id]);
    }).join('');

    var todayDay = Number(NB.TODAY.slice(8, 10));
    var upcoming = state.bills.filter(function (b) { return !b.paid; })
      .sort(function (a, b) { return a.day - b.day; }).slice(0, 4);
    $('upcomingBills').innerHTML = upcoming.map(function (b) {
      var when = b.day < todayDay ? 'Overdue — was due ' + monthName(month).split(' ')[0] + ' ' + b.day
        : (b.day === todayDay ? 'Due today' : 'Due ' + monthName(month).split(' ')[0] + ' ' + b.day);
      return '<div class="bill"><div><div class="name">' + esc(b.name) + '</div><div class="meta">' + when + '</div></div>' +
        '<div class="amount">' + money(b.amount) + '</div></div>';
    }).join('') || '<p class="hint">Nothing left to pay this month.</p>';

    var goal = state.goals[0];
    var pct = Math.round(goal.saved / goal.target * 100);
    $('goalTeaser').innerHTML = '<div class="row-top"><b>' + esc(goal.name) + '</b><span class="pct">' + pct + '%</span></div>' +
      '<div class="bar-track"><div class="bar-fill" style="width:' + pct + '%"></div></div>' +
      '<div class="row-top"><span class="left">' + money0(goal.saved) + ' saved of ' + money0(goal.target) + '</span>' +
      '<a href="goals.html">All goals →</a></div>';
  }

  // ---------- Transactions ----------
  function renderTransactions(month) {
    var catFilter = $('filterCategory').value;
    var kindFilter = $('filterKind').value;
    var query = ($('filterSearch').value || '').toLowerCase();
    var list = NB.monthTransactions(state, month).slice()
      .sort(function (a, b) { return b.date < a.date ? -1 : 1; })
      .filter(function (t) {
        if (catFilter !== 'all' && t.category !== catFilter) return false;
        if (kindFilter !== 'all' && t.kind !== kindFilter) return false;
        if (query && t.desc.toLowerCase().indexOf(query) === -1) return false;
        return true;
      });
    var income = 0, spent = 0;
    list.forEach(function (t) { if (t.kind === 'income') income += t.amount; else spent += t.amount; });
    $('txTable').innerHTML = list.length ? list.map(transactionRow).join('')
      : '<tr><td colspan="5">No transactions match these filters. Try clearing the search or choosing another category.</td></tr>';
    bindDeletes($('txTable'));
    $('txCount').textContent = list.length + ' shown';
    $('txIncome').textContent = money(income);
    $('txSpent').textContent = money(spent);
    $('txNet').textContent = money(income - spent);
    $('txMonthLabel').textContent = monthName(month);
  }

  // ---------- Budget ----------
  function renderBudget(month) {
    var spent = NB.categorySpent(state, month);
    var totalSpent = 0, totalLimit = 0;
    NB.CATEGORIES.forEach(function (c) { totalSpent += spent[c.id]; totalLimit += state.limits[c.id]; });
    $('budgetTotal').textContent = money0(totalSpent) + ' of ' + money0(totalLimit) + ' planned';
    $('budgetMonthLabel').textContent = monthName(month);
    $('budgetList').innerHTML = NB.CATEGORIES.map(function (c) {
      return '<div class="card">' +
        budgetBar(c, spent[c.id], state.limits[c.id]) +
        '<form class="limit-form" data-category="' + c.id + '">' +
        '<div class="form-row"><div class="field"><label for="limit-' + c.id + '">Monthly limit ($)</label>' +
        '<input id="limit-' + c.id + '" name="limit" type="number" min="0" step="5" value="' + state.limits[c.id] + '" required></div>' +
        '<div class="field"><label>&nbsp;</label><button type="submit" class="secondary small">Update limit</button></div></div>' +
        '</form></div>';
    }).join('');
    $('budgetList').querySelectorAll('.limit-form').forEach(function (form) {
      form.addEventListener('submit', function (e) {
        e.preventDefault();
        var value = Number(form.limit.value);
        if (value >= 0) {
          NB.setLimit(form.getAttribute('data-category'), value);
          renderPage();
        }
      });
    });
    var over = NB.CATEGORIES.filter(function (c) { return spent[c.id] > state.limits[c.id]; });
    $('budgetNotice').innerHTML = over.length
      ? '<div class="notice warn"><b>Over budget in ' + over.length + (over.length === 1 ? ' category' : ' categories') +
        ':</b> ' + over.map(function (c) { return c.name + ' (' + money0(spent[c.id] - state.limits[c.id]) + ' over)'; }).join(', ') +
        '. Small trims there — one fewer takeaway a week, for example — bring the month back under plan.</div>'
      : '<div class="notice"><b>On track.</b> Every category is inside its limit for ' + monthName(month) + '.</div>';
  }

  // ---------- Bills ----------
  function renderBills() {
    var todayDay = Number(NB.TODAY.slice(8, 10));
    var totalDue = 0, paidSoFar = 0, stillToPay = 0;
    state.bills.forEach(function (b) {
      totalDue += b.amount;
      if (b.paid) paidSoFar += b.amount; else stillToPay += b.amount;
    });
    $('billTotal').textContent = money0(totalDue);
    $('billPaid').textContent = money0(paidSoFar);
    $('billLeft').textContent = money0(stillToPay);
    var sorted = state.bills.slice().sort(function (a, b) { return a.day - b.day; });
    $('billList').innerHTML = sorted.map(function (b) {
      var pill, when;
      if (b.paid) { pill = '<span class="pill paid">Paid</span>'; when = 'Paid for November'; }
      else if (b.day < todayDay) { pill = '<span class="pill overdue">Overdue</span>'; when = 'Was due Nov ' + b.day + ' — pay it now'; }
      else if (b.day === todayDay) { pill = '<span class="pill due">Due today</span>'; when = 'Due today, Nov ' + b.day; }
      else { pill = '<span class="pill due">Due in ' + (b.day - todayDay) + ' days</span>'; when = 'Due Nov ' + b.day; }
      var btn = b.paid
        ? '<button class="secondary small" data-bill="' + b.id + '" data-paid="false" type="button">Mark unpaid</button>'
        : '<button class="small" data-bill="' + b.id + '" data-paid="true" type="button">Mark paid</button>';
      return '<div class="bill"><div><div class="name">' + esc(b.name) + ' ' + pill + '</div>' +
        '<div class="meta">' + when + ' · ' + NB.categoryById(b.category).name + '</div></div>' +
        '<div style="display:flex;align-items:center;gap:0.75rem"><div class="amount">' + money(b.amount) + '</div>' + btn + '</div></div>';
    }).join('');
    $('billList').querySelectorAll('[data-bill]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        NB.markBillPaid(btn.getAttribute('data-bill'), btn.getAttribute('data-paid') === 'true');
        renderPage();
      });
    });
  }

  // ---------- Reports ----------
  function renderReports(month) {
    var totals = NB.monthTotals(state, month);
    var spent = NB.categorySpent(state, month);
    var history = NB.HISTORY.map(function (h) {
      if (h.month === month) return { label: h.label, income: totals.income, spent: totals.spent };
      return { label: h.label, income: h.income, spent: h.spent };
    });
    $('reportChart').innerHTML = Charts.groupedBars(history, 240);
    $('reportMonthLabel').textContent = monthName(month);
    $('reportSummary').innerHTML = '<p>In ' + monthName(month) + ' the household brought in <b>' + money(totals.income) +
      '</b> and spent <b>' + money(totals.spent) + '</b>, leaving <b>' + money(totals.left) +
      '</b> — a savings rate of <b>' + (totals.income > 0 ? Math.round(totals.left / totals.income * 100) : 0) +
      '%</b>. Over the last six months spending averaged <b>' +
      money0(history.reduce(function (s, h) { return s + h.spent; }, 0) / history.length) +
      '</b> a month against <b>' +
      money0(history.reduce(function (s, h) { return s + h.income; }, 0) / history.length) +
      '</b> of income.</p>';
    var rows = NB.CATEGORIES.slice().sort(function (a, b) { return spent[b.id] - spent[a.id]; });
    $('categoryTable').innerHTML = rows.map(function (c) {
      var share = totals.spent > 0 ? Math.round(spent[c.id] / totals.spent * 100) : 0;
      return '<tr><td><span class="dot" style="background:' + c.color + '"></span>' + c.name + '</td>' +
        '<td class="num">' + money(spent[c.id]) + '</td><td class="num">' + share + '%</td>' +
        '<td class="num">' + money(state.limits[c.id]) + '</td>' +
        '<td class="num">' + (spent[c.id] > state.limits[c.id] ? '<span class="neg">over by ' + money(spent[c.id] - state.limits[c.id]) + '</span>' : money(state.limits[c.id] - spent[c.id]) + ' left') + '</td></tr>';
    }).join('');
    var top = rows[0];
    var over = NB.CATEGORIES.filter(function (c) { return spent[c.id] > state.limits[c.id]; });
    $('insights').innerHTML =
      '<li><b>Biggest cost: ' + top.name + ' — ' + money0(spent[top.id]) + '.</b> ' +
      (top.id === 'housing' ? 'The mortgage is fixed, so the lever is everything around it, not the payment itself.' : 'Worth a closer look before next month.') + '</li>' +
      '<li><b>' + (over.length ? over.map(function (c) { return c.name; }).join(' and ') + ' ran over budget.' : 'No category ran over budget.') + '</b> ' +
      (over.length ? 'Groceries overshot by the cost of roughly one weekly shop; planning meals before shopping is the usual fix.' : 'The plan held everywhere this month.') + '</li>' +
      '<li><b>Fun &amp; leisure stayed low at ' + money0(spent.fun) + '.</b> A budget that leaves room for a film night is one the family actually keeps.</li>' +
      '<li><b>Every month in the last six ended with money left over.</b> Sending that leftover to the emergency fund the day pay lands is what turns a good month into a growing safety net.</li>';
  }

  // ---------- Goals ----------
  function renderGoals() {
    $('goalList').innerHTML = state.goals.map(function (g) {
      var pct = Math.min(100, Math.round(g.saved / g.target * 100));
      var done = g.saved >= g.target;
      return '<div class="card goal"><div class="row-top"><h3>' + esc(g.name) + '</h3>' +
        '<span class="pct">' + pct + '%</span></div>' +
        '<p class="hint">' + esc(g.note) + '</p>' +
        '<div class="bar-track"><div class="bar-fill" style="width:' + pct + '%"></div></div>' +
        '<div class="row-top"><span class="left">' + money0(g.saved) + ' saved of ' + money0(g.target) +
        (done ? ' — <b class="pos">reached!</b>' : '') + '</span>' +
        '<span class="left">' + money0(g.target - g.saved) + ' to go</span></div>' +
        '<form class="goal-form" data-goal="' + g.id + '" style="margin-top:0.8rem">' +
        '<div class="form-row"><div class="field"><label for="add-' + g.id + '">Add money ($)</label>' +
        '<input id="add-' + g.id + '" name="amount" type="number" min="1" step="1" placeholder="100" required></div>' +
        '<div class="field"><label>&nbsp;</label><button type="submit" class="secondary small">Add to goal</button></div></div>' +
        '</form></div>';
    }).join('');
    $('goalList').querySelectorAll('.goal-form').forEach(function (form) {
      form.addEventListener('submit', function (e) {
        e.preventDefault();
        var value = Number(form.amount.value);
        if (value > 0) {
          NB.addToGoal(form.getAttribute('data-goal'), value);
          renderPage();
        }
      });
    });
    var totalSaved = state.goals.reduce(function (s, g) { return s + g.saved; }, 0);
    var totalTarget = state.goals.reduce(function (s, g) { return s + g.target; }, 0);
    $('goalTotals').textContent = money0(totalSaved) + ' saved across ' + state.goals.length +
      ' goals, toward ' + money0(totalTarget) + ' in total.';
  }

  // ---------- Shared wiring ----------
  function renderPage() {
    var page = document.body.getAttribute('data-page');
    var monthSelect = $('monthSelect');
    var month = monthSelect ? monthSelect.value : '2026-11';
    if (page === 'dashboard') renderDashboard(month);
    else if (page === 'transactions') renderTransactions(month);
    else if (page === 'budget') renderBudget(month);
    else if (page === 'bills') renderBills();
    else if (page === 'reports') renderReports(month);
    else if (page === 'goals') renderGoals();
  }

  function init() {
    fillMonthSelect($('monthSelect'));
    var monthSelect = $('monthSelect');
    if (monthSelect) monthSelect.addEventListener('change', renderPage);

    var addForm = $('addTxForm');
    if (addForm) {
      addForm.date.max = '2026-11-30';
      addForm.addEventListener('submit', function (e) {
        e.preventDefault();
        var tx = {
          date: addForm.date.value,
          desc: addForm.desc.value.trim(),
          category: addForm.category.value,
          kind: addForm.kind.value,
          amount: Math.round(Number(addForm.amount.value) * 100) / 100,
        };
        if (!tx.date || !tx.desc || !(tx.amount > 0)) return;
        NB.addTransaction(tx);
        addForm.reset();
        addForm.date.value = '2026-11-26';
        renderPage();
        var note = $('addTxNote');
        if (note) note.textContent = 'Added “' + tx.desc + '” — ' + money(tx.amount) + '. The totals above updated right away.';
      });
    }

    ['filterCategory', 'filterKind', 'filterSearch'].forEach(function (id) {
      var el = $(id);
      if (el) el.addEventListener('input', renderPage);
    });

    var billForm = $('addBillForm');
    if (billForm) {
      billForm.addEventListener('submit', function (e) {
        e.preventDefault();
        var bill = {
          name: billForm.billName.value.trim(),
          amount: Math.round(Number(billForm.billAmount.value) * 100) / 100,
          day: Number(billForm.billDay.value),
          category: billForm.billCategory.value,
        };
        if (!bill.name || !(bill.amount > 0) || !(bill.day >= 1 && bill.day <= 31)) return;
        NB.addBill(bill);
        billForm.reset();
        renderPage();
      });
    }

    var goalForm = $('addGoalForm');
    if (goalForm) {
      goalForm.addEventListener('submit', function (e) {
        e.preventDefault();
        var goal = {
          name: goalForm.goalName.value.trim(),
          target: Number(goalForm.goalTarget.value),
          note: goalForm.goalNote.value.trim() || 'A new thing the household is saving for.',
        };
        if (!goal.name || !(goal.target > 0)) return;
        NB.addGoal(goal);
        goalForm.reset();
        renderPage();
      });
    }

    var resetBtn = $('resetData');
    if (resetBtn) {
      resetBtn.addEventListener('click', function () {
        NB.reset();
        state = NB.state;
        renderPage();
      });
    }

    renderPage();
  }

  document.addEventListener('DOMContentLoaded', init);
})();
