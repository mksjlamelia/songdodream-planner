/* 네 가지 양식 렌더링 */
(function (global) {
  "use strict";
  var K = global.KKUM;

  function itemLine(it, ym) {
    var pieces = [K.datePrefix(it, ym), it.title];
    var meta = [];
    if (it.place) meta.push(it.place);
    if (it.time) meta.push(it.time);
    var html = '<li data-edit="' + it.id + '">' + K.esc(pieces.filter(Boolean).join(" "));
    if (meta.length) html += ' <span class="meta">(' + K.esc(meta.join(" · ")) + ")</span>";
    if (it.owner) html += ' <span class="meta">' + K.esc(it.owner) + "</span>";
    html += "</li>";
    return html;
  }

  function group(deptItems, ym) {
    var ev = deptItems.filter(function (i) { return i.kind !== "doc"; });
    var dc = deptItems.filter(function (i) { return i.kind === "doc"; });
    var out = ""
      + '<span class="grp">●' + K.shortMonthLabel(ym) + " 행사 및 업무</span>";
    out += ev.length ? '<ul>' + ev.map(function (i) { return itemLine(i, ym); }).join("") + "</ul>"
      : '<span class="none">-</span>';
    out += '<span class="grp">●공문</span>';
    out += dc.length ? '<ul>' + dc.map(function (i) { return itemLine(i, ym); }).join("") + "</ul>"
      : '<span class="none">-</span>';
    return out;
  }

  function dot(t) {
    return /^[*▶★①②③④⑤]/.test(t) ? t : "· " + t;
  }

  function summaryChips(ym) {
    var plan = K.Store.itemsFor(ym, "plan");
    var evalItems = K.Store.itemsFor(ym, "eval");
    var docs = plan.filter(function (i) { return i.kind === "doc"; }).length;
    return '<span class="badge b-plan">당월 계획 ' + plan.length + "건</span>"
      + '<span class="badge b-eval">전월 평가 ' + evalItems.length + "건</span>"
      + '<span class="badge b-doc">공문 ' + docs + "건</span>";
  }

  function noteBox(label, value, key, ym) {
    return '<div class="note-box"><div class="label">' + K.esc(label) + "</div>"
      + '<textarea data-note="' + key + '" data-month="' + ym + '" spellcheck="false" '
      + 'placeholder="' + K.esc(label) + '를 입력하세요 (줄바꿈으로 구분)">' + K.esc(value || "") + "</textarea></div>";
  }

  // ---------------------------------------------------------------- 1. 부서별 협의자료
  function renderDept(ym) {
    var meta = K.Store.month(ym);
    var rows = K.DEPTS.map(function (d) {
      var ev = K.Store.itemsFor(ym, "eval").filter(function (i) { return i.dept === d.id; });
      var pl = K.Store.itemsFor(ym, "plan").filter(function (i) { return i.dept === d.id; });
      return "<tr><th>" + K.esc(d.name) + "</th>"
        + '<td data-dept="' + d.id + '" data-period="eval">' + group(ev, K.prevYm(ym)) + "</td>"
        + '<td data-dept="' + d.id + '" data-period="plan">' + group(pl, ym) + "</td></tr>";
    }).join("");

    var notice = (meta.notice || []).join("\n");
    return '<div class="paper">'
      + '<div class="paper-head"><div><h2>【' + K.shortMonthLabel(ym) + "】 교육과정위원회 협의 자료</h2>"
      + '<div class="sub">인천송도꿈유치원 · ' + K.monthLabel(ym) + '</div></div>'
      + '<div class="spacer"></div><div class="pill-row">' + summaryChips(ym) + "</div></div>"
      + '<table class="sheet board"><colgroup><col style="width:104px"><col><col></colgroup>'
      + "<thead><tr><th>구분</th><th>" + K.shortMonthLabel(K.prevYm(ym)) + " 평가</th><th>"
      + K.shortMonthLabel(ym) + " 계획</th></tr></thead><tbody>" + rows + "</tbody></table>"
      + '<div style="margin-top:14px"><table class="sheet notice-table"><colgroup><col style="width:104px"><col></colgroup>'
      + '<tbody><tr><th>관리자<br>전달사항</th><td>'
      + '<textarea data-note="notice" data-month="' + ym + '" spellcheck="false" '
      + 'style="width:100%;border:0;font-family:inherit;font-size:12.6px;line-height:1.6;resize:vertical;min-height:120px;'
      + 'background:#fcfdfb;color:var(--ink);padding:2px">' + K.esc(notice) + "</textarea>"
      + "</td></tr></tbody></table></div>"
      + "</div>";
  }

  // ---------------------------------------------------------------- 2. 달력
  function renderCalendar(ym) {
    var meta = K.Store.month(ym);
    var y = +ym.slice(0, 4), m = +ym.slice(5, 7);
    var first = new Date(y, m - 1, 1), last = new Date(y, m, 0);
    var start = new Date(first.getTime());
    start.setDate(first.getDate() - first.getDay());
    var plan = K.Store.itemsFor(ym, "plan").filter(function (i) { return i.cal && !i.undated; });
    var byDay = {};
    plan.forEach(function (it) {
      var days = K.markDays(it, null);
      Object.keys(days).forEach(function (k) { (byDay[k] = byDay[k] || []).push(it); });
    });
    Object.keys(byDay).forEach(function (k) {
      byDay[k].sort(function (a, b) {
        return (a.time || "99") < (b.time || "99") ? -1 : (a.time || "99") > (b.time || "99") ? 1 : 0;
      });
    });
    var today = K.todayStr();
    var head = ["일", "월", "화", "수", "목", "금", "토"].map(function (d, i) {
      return '<th class="' + (i === 0 ? "sun" : i === 6 ? "sat" : "") + '">' + d + "</th>";
    }).join("");

    var body = "";
    var cur = new Date(start.getTime());
    while (cur <= last) {
      body += "<tr>";
      for (var i = 0; i < 7; i++) {
        var key = K.ymd(cur);
        var inMonth = cur.getMonth() + 1 === m;
        var cls = [];
        if (!inMonth) cls.push("other");
        else {
          if (i === 0) cls.push("sun");
          if (i === 6) cls.push("sat");
          if (i === 0 || i === 6) cls.push("weekend");
          if (K.HOLIDAYS[key]) cls.push("holiday");
          if (key === today) cls.push("today");
        }
        var inner = '<span class="dnum">' + cur.getDate() + "</span>";
        if (inMonth && K.HOLIDAYS[key]) inner += '<span class="holiday-name">' + K.HOLIDAYS[key] + "</span>";
        var list = inMonth ? (byDay[key] || []) : [];
        list.slice(0, 6).forEach(function (it) {
          inner += '<span class="ev ' + (it.kind === "doc" ? "doc" : "") + '" data-edit="' + it.id + '">'
            + K.esc(K.calShort(it)) + (K.shortSpan(it) ? ' <span class="sp">' + K.shortSpan(it) + "</span>" : "")
            + "</span>";
        });
        if (list.length > 6) inner += '<span class="more">외 ' + (list.length - 6) + "건</span>";
        body += '<td class="' + cls.join(" ") + '">' + inner + "</td>";
        cur.setDate(cur.getDate() + 1);
      }
      body += "</tr>";
    }

    var undated = plan.filter(function (i) { return i.undated; });
    var note = meta.calendarNote || "";
    if (undated.length) {
      note = "● 날짜 미정: " + undated.map(function (i) { return K.calShort(i); }).join(", ")
        + (note ? "\n" + note : "");
    }
    return '<div class="paper">'
      + '<div class="paper-head"><div><h2>' + K.monthLabel(ym) + ' 월중 행사 계획</h2>'
      + '<div class="sub">인천송도꿈유치원</div></div><div class="spacer"></div>'
      + '<div class="pill-row">' + summaryChips(ym) + "</div></div>"
      + '<table class="cal"><colgroup>' + new Array(7 + 1).join("<col>") + "</colgroup>"
      + "<thead><tr>" + head + "</tr></thead><tbody>" + body + "</tbody></table>"
      + noteBox("비고", note, "calendarNote", ym)
      + "</div>";
  }

  // ---------------------------------------------------------------- 3. 일자표
  function renderDaily(ym) {
    var meta = K.Store.month(ym);
    var y = +ym.slice(0, 4), m = +ym.slice(5, 7);
    var last = K.daysInMonth(ym);
    var plan = K.Store.itemsFor(ym, "plan").filter(function (i) { return i.cal && !i.undated; });
    var byDay = {};
    plan.forEach(function (it) {
      Object.keys(K.markDays(it, null)).forEach(function (k) { (byDay[k] = byDay[k] || []).push(it); });
    });

    var rows = "";
    for (var d = 1; d <= last; d++) {
      var key = ym + "-" + K.pad(d);
      var wd = new Date(y, m - 1, d).getDay();
      var hol = K.HOLIDAYS[key] || "";
      var cls = [];
      if (wd === 0) cls.push("sun");
      if (wd === 6) cls.push("sat");
      if (hol) cls.push("holiday");
      var its = (byDay[key] || []).slice().sort(function (a, b) {
        return (a.time || "99") < (b.time || "99") ? -1 : 1;
      });
      var evHtml = its.length
        ? its.map(function (it) {
          return '<span class="ev" data-edit="' + it.id + '">' + K.esc(dot(K.dispTitle(it)))
            + (K.shortSpan(it) ? " " + K.shortSpan(it) : "") + "</span>";
        }).join("")
        : "";
      var tg = its.map(function (it) { return '<div data-edit="' + it.id + '">' + K.esc(it.target || "") + "</div>"; }).join("");
      var ow = its.map(function (it) { return '<div data-edit="' + it.id + '">' + K.esc(it.owner || "") + "</div>"; }).join("");
      rows += '<tr class="' + cls.join(" ") + '">'
        + '<td class="d">' + d + "</td>"
        + '<td class="wd">' + K.WD[wd] + "</td>"
        + '<td class="hol">' + K.esc(hol) + "</td>"
        + '<td class="ev-cell">' + evHtml + "</td>"
        + '<td class="plain center">' + tg + "</td>"
        + '<td class="plain center">' + ow + "</td>"
        + "</tr>";
    }

    return '<div class="paper">'
      + '<div class="paper-head"><div><h2>【' + K.shortMonthLabel(ym) + '】 월중 행사 계획</h2>'
      + '<div class="sub">인천송도꿈유치원</div></div><div class="spacer"></div>'
      + '<div class="pill-row">' + summaryChips(ym) + "</div></div>"
      + '<table class="sheet daily"><colgroup><col style="width:52px"><col style="width:46px">'
      + '<col style="width:112px"><col><col style="width:112px"><col style="width:92px"></colgroup>'
      + "<thead><tr><th>일</th><th>요일</th><th>국가행사</th><th>주요 행사</th><th>대상</th><th>담당자</th></tr></thead>"
      + "<tbody>" + rows + "</tbody></table>"
      + noteBox("비고", meta.calendarNote || "", "calendarNote", ym)
      + "</div>";
  }

  // ---------------------------------------------------------------- 4. 주간
  function renderWeekly(ym, weekIdx) {
    var meta = K.Store.month(ym);
    var weeks = K.weeksOf(ym);
    var wk = weeks.filter(function (w) { return w.idx === weekIdx; })[0] || weeks[0];
    var days = wk.days;
    var valid = {};
    days.forEach(function (d) { valid[K.ymd(d)] = true; });
    var plan = K.Store.itemsFor(ym, "plan");

    var chips = weeks.map(function (w) {
      return '<button class="week-chip' + (w.idx === wk.idx ? " is-active" : "") + '" data-week="' + w.idx + '">'
        + K.shortMonthLabel(ym).replace("월", "") + "월 " + w.idx + "주 ("
        + (w.days[0].getMonth() + 1) + "/" + w.days[0].getDate() + "~"
        + (w.end.getMonth() + 1) + "/" + w.end.getDate() + ")</button>";
    }).join("");

    var head = '<th style="width:104px">날짜</th>' + days.map(function (d) {
      return "<th>" + d.getDate() + "(" + K.WD[d.getDay()] + ")</th>";
    }).join("");

    var body = K.WEEK_ROWS.map(function (row) {
      var cells = days.map(function (d) {
        var key = K.ymd(d);
        var its = plan.filter(function (it) {
          return row.ids.indexOf(it.dept) >= 0 && K.markDays(it, valid)[key];
        });
        its.sort(function (a, b) { return (a.time || "99") < (b.time || "99") ? -1 : 1; });
        return '<td class="cell">' + (its.length ? its.map(function (it) {
          return '<span class="ev" data-edit="' + it.id + '">' + K.esc(dot(K.dispTitle(it))) + "</span>";
        }).join("") : '<span class="none">-</span>') + "</td>";
      }).join("");
      return "<tr><th>" + K.esc(row.name) + "</th>" + cells + "</tr>";
    }).join("");

    var notice = (meta.weeklyNote && meta.weeklyNote.length ? meta.weeklyNote : meta.notice) || [];
    body += '<tr class="notice-row"><th>전달사항</th><td colspan="' + days.length + '">'
      + '<textarea data-note="weeklyNote" data-month="' + ym + '" spellcheck="false" '
      + 'style="width:100%;border:0;font-family:inherit;font-size:12.4px;line-height:1.55;resize:vertical;'
      + 'min-height:96px;background:#fcfdfb;color:var(--ink);padding:2px">'
      + K.esc(notice.join("\n")) + "</textarea></td></tr>";

    var title = ym.slice(0, 4) + "학년도 " + (+ym.slice(5, 7)) + "월 " + wk.idx + "주 업무 알림 ("
      + (wk.days[0].getMonth() + 1) + "/" + wk.days[0].getDate() + "~"
      + (wk.end.getMonth() + 1) + "/" + wk.end.getDate() + ")";

    return '<div class="paper">'
      + '<div class="paper-head"><div><h2>' + K.esc(title) + "</h2>"
      + '<div class="sub">인천송도꿈유치원</div></div><div class="spacer"></div>'
      + '<div class="pill-row">' + summaryChips(ym) + "</div></div>"
      + '<div class="week-switch no-print">' + chips + "</div>"
      + '<table class="sheet weekly"><colgroup><col style="width:104px">'
      + days.map(function () { return "<col>"; }).join("") + "</colgroup>"
      + "<thead><tr>" + head + "</tr></thead><tbody>" + body + "</tbody></table>"
      + "</div>";
  }

  function autoSize(root) {
    Array.prototype.forEach.call(root.querySelectorAll("textarea"), function (t) {
      t.style.height = "auto";
      t.style.height = Math.max(t.scrollHeight + 2, 40) + "px";
    });
  }

  global.KKUM_VIEWS = {
    dept: renderDept,
    calendar: renderCalendar,
    daily: renderDaily,
    weekly: renderWeekly,
    autoSize: autoSize
  };
})(window);
