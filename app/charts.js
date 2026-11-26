// NestBudget charts: small SVG charts drawn by hand, no library.
//
// donut(parts) takes [{ value, color, label }] and returns an SVG string
// for a ring chart. bars(rows) takes [{ label, value, color }] and returns
// an SVG string for a vertical bar chart with value labels on top. Both
// are pure functions of their input, so the same numbers always draw the
// same picture.

(function () {
  'use strict';

  function polar(cx, cy, r, angleDeg) {
    var a = (angleDeg - 90) * Math.PI / 180;
    return [cx + r * Math.cos(a), cy + r * Math.sin(a)];
  }

  function donutArc(cx, cy, rOuter, rInner, startDeg, endDeg) {
    var large = endDeg - startDeg > 180 ? 1 : 0;
    var o1 = polar(cx, cy, rOuter, startDeg);
    var o2 = polar(cx, cy, rOuter, endDeg);
    var i2 = polar(cx, cy, rInner, endDeg);
    var i1 = polar(cx, cy, rInner, startDeg);
    return 'M ' + o1[0].toFixed(1) + ' ' + o1[1].toFixed(1) +
      ' A ' + rOuter + ' ' + rOuter + ' 0 ' + large + ' 1 ' + o2[0].toFixed(1) + ' ' + o2[1].toFixed(1) +
      ' L ' + i2[0].toFixed(1) + ' ' + i2[1].toFixed(1) +
      ' A ' + rInner + ' ' + rInner + ' 0 ' + large + ' 0 ' + i1[0].toFixed(1) + ' ' + i1[1].toFixed(1) + ' Z';
  }

  function donut(parts, size) {
    size = size || 220;
    var total = parts.reduce(function (s, p) { return s + p.value; }, 0);
    var cx = size / 2, cy = size / 2, rOuter = size / 2 - 4, rInner = size / 2 - 46;
    if (total <= 0) {
      return '<svg viewBox="0 0 ' + size + ' ' + size + '" role="img" aria-label="No spending yet">' +
        '<circle cx="' + cx + '" cy="' + cy + '" r="' + rOuter + '" fill="none" stroke="#e7e0d4" stroke-width="42"/>' +
        '<text x="' + cx + '" y="' + cy + '" text-anchor="middle" font-size="15" fill="#57534e">No spending yet</text></svg>';
    }
    var angle = 0;
    var paths = parts.filter(function (p) { return p.value > 0; }).map(function (p) {
      var sweep = p.value / total * 360;
      var start = angle;
      angle += sweep;
      var end = angle === 360 ? 359.99 : angle;
      return '<path d="' + donutArc(cx, cy, rOuter, rInner, start, end) + '" fill="' + p.color + '">' +
        '<title>' + p.label + ': $' + p.value.toFixed(0) + '</title></path>';
    }).join('');
    var centre = '<text x="' + cx + '" y="' + (cy - 6) + '" text-anchor="middle" font-size="26" font-weight="700" fill="#1c1917">$' +
      total.toLocaleString('en-US', { maximumFractionDigits: 0 }) + '</text>' +
      '<text x="' + cx + '" y="' + (cy + 18) + '" text-anchor="middle" font-size="13" fill="#78716c">spent this month</text>';
    return '<svg viewBox="0 0 ' + size + ' ' + size + '" role="img" aria-label="Spending by category">' + paths + centre + '</svg>';
  }

  function bars(rows, height) {
    height = height || 220;
    var width = 560;
    var max = Math.max.apply(null, rows.map(function (r) { return r.value; }).concat([1]));
    var padBottom = 28, padTop = 26, chartH = height - padTop - padBottom;
    var gap = 10;
    var barW = (width - gap * (rows.length + 1)) / rows.length;
    var out = '<svg viewBox="0 0 ' + width + ' ' + height + '" role="img" aria-label="Bar chart">';
    rows.forEach(function (r, i) {
      var x = gap + i * (barW + gap);
      var h = Math.max(2, r.value / max * chartH);
      var y = padTop + (chartH - h);
      out += '<rect x="' + x.toFixed(1) + '" y="' + y.toFixed(1) + '" width="' + barW.toFixed(1) + '" height="' + h.toFixed(1) +
        '" rx="5" fill="' + r.color + '"><title>' + r.label + ': $' + r.value.toLocaleString('en-US') + '</title></rect>';
      out += '<text x="' + (x + barW / 2).toFixed(1) + '" y="' + (y - 7).toFixed(1) + '" text-anchor="middle" font-size="12" font-weight="600" fill="#44403c">$' +
        Math.round(r.value).toLocaleString('en-US') + '</text>';
      out += '<text x="' + (x + barW / 2).toFixed(1) + '" y="' + (height - 8) + '" text-anchor="middle" font-size="12" fill="#78716c">' + r.label + '</text>';
    });
    return out + '</svg>';
  }

  function groupedBars(groups, height) {
    // groups: [{ label, income, spent }]; two bars per month, income teal, spent coral.
    height = height || 240;
    var width = 560;
    var max = Math.max.apply(null, groups.map(function (g) { return Math.max(g.income, g.spent); }).concat([1]));
    var padBottom = 28, padTop = 26, chartH = height - padTop - padBottom;
    var slot = width / groups.length;
    var barW = Math.min(34, (slot - 24) / 2);
    var out = '<svg viewBox="0 0 ' + width + ' ' + height + '" role="img" aria-label="Income against spending by month">';
    groups.forEach(function (g, i) {
      var cx = slot * i + slot / 2;
      var hIn = Math.max(2, g.income / max * chartH);
      var hSp = Math.max(2, g.spent / max * chartH);
      out += '<rect x="' + (cx - barW - 3).toFixed(1) + '" y="' + (padTop + chartH - hIn).toFixed(1) + '" width="' + barW + '" height="' + hIn.toFixed(1) +
        '" rx="4" fill="#0f766e"><title>' + g.label + ' income: $' + g.income.toLocaleString('en-US') + '</title></rect>';
      out += '<rect x="' + (cx + 3).toFixed(1) + '" y="' + (padTop + chartH - hSp).toFixed(1) + '" width="' + barW + '" height="' + hSp.toFixed(1) +
        '" rx="4" fill="#e0653a"><title>' + g.label + ' spending: $' + g.spent.toLocaleString('en-US') + '</title></rect>';
      out += '<text x="' + cx.toFixed(1) + '" y="' + (height - 8) + '" text-anchor="middle" font-size="12" fill="#78716c">' + g.label + '</text>';
    });
    return out + '</svg>';
  }

  window.NestCharts = { donut: donut, bars: bars, groupedBars: groupedBars };
})();
