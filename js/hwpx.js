/* 한글(.hwpx) 파일 생성 — OWPML(ZIP) 직접 작성 */
(function (global) {
  "use strict";
  var K = global.KKUM;

  // ------------------------------------------------------------ 기본 상수
  // A4: 세로 210×297mm = 59528×84186 HWPUNIT, 가로 297×210mm = 84186×59528
  // 여백: 좌우 1984, 위아래 1134 → 표에 쓸 수 있는 본문 폭/높이
  var BODY_PORTRAIT = 55560;
  var BODY_LANDSCAPE = 80218;
  var PAGE_PORTRAIT_H = 81918;      // 84186 - 1134*2
  var PAGE_LANDSCAPE_H = 57260;     // 59528 - 1134*2
  var TITLE_H = 3400;
  var WD = K.WD;

  var SEC_NS = 'xmlns:ha="http://www.hancom.co.kr/hwpml/2011/app" xmlns:hp="http://www.hancom.co.kr/hwpml/2011/paragraph"'
    + ' xmlns:hp10="http://www.hancom.co.kr/hwpml/2016/paragraph" xmlns:hs="http://www.hancom.co.kr/hwpml/2011/section"'
    + ' xmlns:hc="http://www.hancom.co.kr/hwpml/2011/core" xmlns:hh="http://www.hancom.co.kr/hwpml/2011/head"'
    + ' xmlns:hhs="http://www.hancom.co.kr/hwpml/2011/history" xmlns:hm="http://www.hancom.co.kr/hwpml/2011/master-page"'
    + ' xmlns:hpf="http://www.hancom.co.kr/schema/2011/hpf" xmlns:dc="http://purl.org/dc/elements/1.1/"'
    + ' xmlns:opf="http://www.idpf.org/2007/opf/" xmlns:ooxmlchart="http://www.hancom.co.kr/hwpml/2016/ooxmlchart"'
    + ' xmlns:hwpunitchar="http://www.hancom.co.kr/hwpml/2016/HwpUnitChar" xmlns:epub="http://www.idpf.org/2007/ops"'
    + ' xmlns:config="urn:oasis:names:tc:opendocument:xmlns:config:1.0"';

  var SEC_PR = '<hp:secPr id="" textDirection="HORIZONTAL" spaceColumns="1134" tabStop="8000" tabStopVal="4000"'
    + ' tabStopUnit="HWPUNIT" outlineShapeIDRef="1" memoShapeIDRef="0" textVerticalWidthHead="0" masterPageCnt="0">'
    + '<hp:grid lineGrid="0" charGrid="0" wonggojiFormat="0"/>'
    + '<hp:startNum pageStartsOn="BOTH" page="0" pic="0" tbl="0" equation="0"/>'
    + '<hp:visibility hideFirstHeader="0" hideFirstFooter="0" hideFirstMasterPage="0" border="SHOW_ALL"'
    + ' fill="SHOW_ALL" hideFirstPageNum="0" hideFirstEmptyLine="0" showLineNumber="0"/>'
    + '<hp:lineNumberShape restartType="0" countBy="0" distance="0" startNumber="0"/>'
    + '<hp:pagePr landscape="%L%" width="59528" height="84186" gutterType="LEFT_ONLY">'
    + '<hp:margin header="1417" footer="1417" gutter="0" left="1984" right="1984" top="1134" bottom="1134"/></hp:pagePr>'
    + '<hp:footNotePr><hp:autoNumFormat type="DIGIT" userChar="" prefixChar="" suffixChar=")" supscript="0"/>'
    + '<hp:noteLine length="-1" type="SOLID" width="0.12 mm" color="#000000"/>'
    + '<hp:noteSpacing betweenNotes="283" belowLine="567" aboveLine="850"/>'
    + '<hp:numbering type="CONTINUOUS" newNum="1"/><hp:placement place="EACH_COLUMN" beneathText="0"/></hp:footNotePr>'
    + '<hp:endNotePr><hp:autoNumFormat type="DIGIT" userChar="" prefixChar="" suffixChar=")" supscript="0"/>'
    + '<hp:noteLine length="14692344" type="SOLID" width="0.12 mm" color="#000000"/>'
    + '<hp:noteSpacing betweenNotes="0" belowLine="567" aboveLine="850"/>'
    + '<hp:numbering type="CONTINUOUS" newNum="1"/><hp:placement place="END_OF_DOCUMENT" beneathText="0"/></hp:endNotePr>'
    + '<hp:pageBorderFill type="BOTH" borderFillIDRef="1" textBorder="PAPER" headerInside="0" footerInside="0"'
    + ' fillArea="PAPER"><hp:offset left="1417" right="1417" top="1417" bottom="1417"/></hp:pageBorderFill>'
    + '<hp:pageBorderFill type="EVEN" borderFillIDRef="1" textBorder="PAPER" headerInside="0" footerInside="0"'
    + ' fillArea="PAPER"><hp:offset left="1417" right="1417" top="1417" bottom="1417"/></hp:pageBorderFill>'
    + '<hp:pageBorderFill type="ODD" borderFillIDRef="1" textBorder="PAPER" headerInside="0" footerInside="0"'
    + ' fillArea="PAPER"><hp:offset left="1417" right="1417" top="1417" bottom="1417"/></hp:pageBorderFill>'
    + "</hp:secPr>";

  /**
   * 구역 정의(secPr). OWPML에서 width/height는 항상 세로 기준(59528×84186)으로 적고
   * 방향만 landscape 속성으로 정한다 — WIDELY=세로, NARROWLY=가로(한글이 쓰는 값).
   */
  function secPr(landscape) {
    return SEC_PR.replace("%L%", landscape ? "NARROWLY" : "WIDELY");
  }

  // ------------------------------------------------------------ 글자폭/줄높이 (HWPUNIT)
  function charW(cid) {
    return ({ 21: 850, 25: 740, 27: 720, 18: 900, 24: 900, 16: 1000, 22: 1050, 23: 1050, 17: 1000, 26: 740, 28: 1450 })[cid] || 1000;
  }
  function lineH(cid) {
    return ({ 21: 1050, 25: 780, 27: 790, 18: 960, 24: 960, 16: 1080, 22: 1140, 23: 1140, 17: 1080, 26: 780, 28: 1820 })[cid] || 1080;
  }
  function wrapCount(text, width, cid) {
    var usable = Math.max(width - 560, 1000);
    var cw = charW(cid), total = 0;
    for (var i = 0; i < text.length; i++) {
      total += cw * (text.charCodeAt(i) < 128 ? 0.55 : 1.0);
    }
    return Math.max(1, Math.ceil(total / usable));
  }
  function estHeight(lines, width, cid, minh) {
    if (!lines || !lines.length) return minh || 900;
    var n = 0;
    lines.forEach(function (ln) { n += wrapCount(ln[0] || "", width, ln[1] || cid); });
    return Math.max(minh || 900, n * lineH(cid) + 190);
  }
  /** 칸 너비를 비율대로 줄여 본문 폭(bw)에 정확히 맞춘다. */
  function fitWidths(arr, bw) {
    var sum = arr.reduce(function (a, b) { return a + b; }, 0);
    var out = arr.map(function (w) { return Math.max(1200, Math.round(w * bw / sum)); });
    var diff = bw - out.reduce(function (a, b) { return a + b; }, 0);
    out[out.length - 1] += diff;
    return out;
  }

  // ------------------------------------------------------------ XML 조각
  function esc(s) {
    return String(s == null ? "" : s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  }
  function paraXml(runs, paraId, char) {
    var arr = typeof runs === "string" ? [[runs, char]] : runs;
    var parts = arr.map(function (r) {
      if (!r[0]) return '<hp:run charPrIDRef="' + r[1] + '"/>';
      return '<hp:run charPrIDRef="' + r[1] + '"><hp:t>' + esc(r[0]) + "</hp:t></hp:run>";
    }).join("");
    return '<hp:p id="0" paraPrIDRef="' + paraId + '" styleIDRef="0" pageBreak="0" columnBreak="0" merged="0">'
      + parts + "</hp:p>";
  }
  /**
   * lines: [ [text, charPrId, paraPrId?], ... ] 또는 string
   */
  function cell(lines, width, height, opt) {
    opt = opt || {};
    var fill = opt.fill || 4;
    var margin = opt.margin || [283, 283, 85, 85];
    var paraId = opt.paraId || 24;
    var char = opt.char || 16;
    if (typeof lines === "string") lines = [[lines, char, paraId]];
    var ps = lines.map(function (ln) {
      return paraXml([[ln[0], ln[1]]], ln[2] || paraId, ln[1]);
    });
    if (!ps.length) ps.push(paraXml("", paraId, char));
    return '<hp:tc name="" header="0" hasMargin="0" protect="0" editable="0" dirty="0" borderFillIDRef="' + fill + '">'
      + '<hp:subList id="" textDirection="HORIZONTAL" lineWrap="BREAK" vertAlign="' + (opt.valign || "CENTER")
      + '" linkListIDRef="0" linkListNextIDRef="0" textWidth="0" textHeight="0" hasTextRef="0" hasNumRef="0">'
      + ps.join("") + "</hp:subList>"
      + '<hp:cellSz width="' + width + '" height="' + height + '"/>'
      + '<hp:cellMargin left="' + margin[0] + '" right="' + margin[1] + '" top="' + margin[2] + '" bottom="' + margin[3] + '"/>'
      + "</hp:tc>";
  }

  // 표/개체 id는 문서 안에서 겹치지 않아야 한다(한글이 중복 id를 손상으로 판단).
  var TBL_SEQ = 1000000001;
  function table(rows, widths, heights) {
    var totalW = widths.reduce(function (a, b) { return a + b; }, 0);
    var totalH = heights.reduce(function (a, b) { return a + b; }, 0);
    // 한글이 만든 HWPX와 같은 구조: <hp:tbl> → <hp:tr>(행) → <hp:tc>(셀)
    var trs = [];
    rows.forEach(function (row, r) {
      var cells = [];
      row.forEach(function (cx, c) {
        var addr = '<hp:cellAddr colAddr="' + c + '" rowAddr="' + r + '"/><hp:cellSpan colSpan="1" rowSpan="1"/>';
        cells.push(cx.replace("<hp:cellSz", addr + "<hp:cellSz"));
      });
      trs.push("<hp:tr>" + cells.join("") + "</hp:tr>");
    });
    return '<hp:tbl id="' + (TBL_SEQ++) + '" zOrder="0" numberingType="TABLE" textWrap="TOP_AND_BOTTOM"'
      + ' textFlow="BOTH_SIDES" lock="0" dropcapstyle="None" pageBreak="CELL" repeatHeader="1"'
      + ' rowCnt="' + rows.length + '" colCnt="' + widths.length + '" cellSpacing="0" borderFillIDRef="4" noAdjust="0">'
      + '<hp:sz width="' + totalW + '" widthRelTo="ABSOLUTE" height="' + totalH + '" heightRelTo="ABSOLUTE" protect="0"/>'
      + '<hp:pos treatAsChar="1" affectLSpacing="0" flowWithText="1" allowOverlap="0" holdAnchorAndSO="0"'
      + ' vertRelTo="PARA" horzRelTo="PARA" vertAlign="TOP" horzAlign="LEFT" vertOffset="0" horzOffset="0"/>'
      + '<hp:outMargin left="283" right="283" top="283" bottom="283"/>'
      + '<hp:inMargin left="283" right="283" top="85" bottom="85"/>' + trs.join("") + "</hp:tbl>";
  }

  function tableBlock(rows, widths, heights, newPage) {
    return '<hp:p id="0" paraPrIDRef="27" styleIDRef="0" pageBreak="' + (newPage ? 1 : 0)
      + '" columnBreak="0" merged="0"><hp:run charPrIDRef="16">'
      + table(rows, widths, heights) + "</hp:run></hp:p>";
  }
  function textBlock(text, paraId, char) {
    return '<hp:p id="0" paraPrIDRef="' + (paraId || 27) + '" styleIDRef="0" pageBreak="0" columnBreak="0" merged="0">'
      + '<hp:run charPrIDRef="' + (char || 16) + '"><hp:t>' + esc(text) + "</hp:t></hp:run></hp:p>";
  }

  // ------------------------------------------------------------ 페이지 나눔
  function pagedTable(blocks, header, rows, heights, widths, pageH) {
    pageH = pageH || PAGE_PORTRAIT_H;
    var firstAvail = Math.floor((pageH - TITLE_H) * 0.9);
    var nextAvail = Math.floor(pageH * 0.9);
    var headH = heights[0];
    var chunks = [], cur = [], curH = headH, avail = firstAvail, startIdx = 1;
    for (var i = 0; i < rows.length; i++) {
      var h = heights[i + 1];
      if (cur.length && curH + h > avail) {
        chunks.push({ rows: cur, start: startIdx, end: i });
        cur = []; curH = headH; avail = nextAvail; startIdx = i + 1;
      }
      cur.push(rows[i]); curH += h;
    }
    if (cur.length) chunks.push({ rows: cur, start: startIdx, end: rows.length });
    chunks.forEach(function (ch, ci) {
      var body = [header].concat(ch.rows);
      var hs = [headH].concat(heights.slice(ch.start, ch.end + 1));
      blocks.push(tableBlock(body, widths, hs, ci > 0));
    });
    return blocks;
  }

  function infoBlock(label, lines, width, labelW) {
    labelW = labelW || 9000;
    width = width || (BODY_PORTRAIT - labelW);
    var h = estHeight(lines, width, 16, 1000);
    var rows = [[
      cell([[label, 17, 25]], labelW, h, { fill: 6 }),
      cell(lines.length ? lines : [["-", 16, 24]], width, h, {})
    ]];
    return tableBlock(rows, [labelW, width], [h]);
  }

  // ------------------------------------------------------------ 공통 텍스트
  function dot(t) {
    return /^[*▶★①②③④⑤]/.test(t) ? t : "· " + t;
  }
  function calShort(item) {
    return K.calShort(item);
  }
  function bullet(item, ym) {
    var parts = [K.datePrefix(item, ym), item.title || ""];
    if (item.place) parts.push("(" + item.place + ")");
    if (item.time) parts.push(item.time);
    return "- " + parts.filter(Boolean).join(" ");
  }
  function noticeLines(list) {
    var out = [];
    (list || []).forEach(function (t) {
      if (t.indexOf("★") === 0) out.push([t, 17, 24]);
      else if (t.indexOf("-") === 0) out.push(["   " + t, 16, 24]);
      else out.push(["●" + t, 16, 24]);
    });
    return out.length ? out : [["-", 16, 24]];
  }

  // ------------------------------------------------------------ 1. 부서별 협의자료
  function buildDept(ym) {
    var BW = BODY_PORTRAIT;
    var W = fitWidths([9000, 35300, 35300], BW);
    var pm = K.shortMonthLabel(K.prevYm(ym)), cm = K.shortMonthLabel(ym);
    var header = [
      cell([[("구분"), 17, 26]], W[0], 1100, { fill: 6 }),
      cell([[pm + " 평가", 17, 26]], W[1], 1100, { fill: 6 }),
      cell([[cm + " 계획", 17, 26]], W[2], 1100, { fill: 6 })
    ];
    var rows = [], heights = [1100];
    K.DEPTS.forEach(function (d) {
      var cells = [], h = 1200;
      ["eval", "plan"].forEach(function (period) {
        var its = K.sortByDate(K.Store.data.items.filter(function (i) {
          return i.month === ym && i.dept === d.id && i.period === period;
        }));
        var ev = its.filter(function (i) { return i.kind !== "doc"; });
        var dc = its.filter(function (i) { return i.kind === "doc"; });
        var lines = [["●" + (period === "eval" ? pm : cm) + " 행사 및 업무", 17, 24]];
        if (ev.length) ev.forEach(function (it) { lines.push([bullet(it, ym), 16, 24]); });
        else lines.push(["-", 16, 24]);
        lines.push(["", 16, 24]);
        lines.push(["●공문", 17, 24]);
        if (dc.length) dc.forEach(function (it) { lines.push([bullet(it, ym), 16, 24]); });
        else lines.push(["-", 16, 24]);
        cells.push(lines);
        h = Math.max(h, estHeight(lines, W[1], 16, 1200));
      });
      rows.push([
        cell([[d.name, 23, 25]], W[0], h, {}),
        cell(cells[0], W[1], h, {}),
        cell(cells[1], W[2], h, {})
      ]);
      heights.push(h);
    });
    var blocks = [
      textBlock("【" + cm + "】 교육과정위원회 협의 자료", 29, 19),
      textBlock("인천송도꿈유치원 · " + K.monthLabel(ym), 28, 18)
    ];
    pagedTable(blocks, header, rows, heights, W, PAGE_PORTRAIT_H);
    var meta = K.Store.data.meta[ym] || {};
    blocks.push(infoBlock("관리자 전달사항", noticeLines(meta.notice), BW - 9000));
    return blocks;
  }

  // ------------------------------------------------------------ 2. 달력
  function buildCalendar(ym) {
    var BW = BODY_LANDSCAPE;
    var W = fitWidths([1, 1, 1, 1, 1, 1, 1], BW);
    var y = +ym.slice(0, 4), m = +ym.slice(5, 7);
    var first = new Date(y, m - 1, 1), last = new Date(y, m, 0);
    var start = new Date(first.getTime());
    start.setDate(first.getDate() - first.getDay());
    var valid = {};
    (function () {
      var c = new Date(start.getTime());
      while (c <= last) { valid[K.ymd(c)] = true; c.setDate(c.getDate() + 1); }
    })();
    var plan = K.Store.data.items.filter(function (i) { return i.month === ym && i.period === "plan" && i.cal && !i.undated; });
    var byDay = {};
    plan.forEach(function (it) {
      Object.keys(K.markDays(it, valid)).forEach(function (k) { (byDay[k] = byDay[k] || []).push(it); });
    });
    Object.keys(byDay).forEach(function (k) {
      byDay[k] = K.sortByDate(byDay[k]);
    });

    var header = ["일", "월", "화", "수", "목", "금", "토"].map(function (day, i) {
      return cell([[day, 17, 26]], W[i], 900, { fill: 6 });
    });
    var weeks = [], wheights = [];
    var cur = new Date(start.getTime());
    while (cur <= last) {
      var row = [], need = 1;
      for (var i = 0; i < 7; i++) {
        if (cur.getMonth() + 1 !== m) {
          row.push(cell([[String(cur.getDate()), 18, 24]], W[0], 9000, { fill: 8 }));
        } else {
          var key = K.ymd(cur);
          var lines = [[String(cur.getDate()), 17, 30]];
          var its = byDay[key] || [];
          its.slice(0, 7).forEach(function (it) {
            var t = dot(calShort(it)) + (K.shortSpan(it) ? " " + K.shortSpan(it) : "");
            lines.push([t, 21, 30]);
          });
          if (its.length > 7) lines.push(["· 외 " + (its.length - 7) + "건", 21, 30]);
          need = Math.max(need, estHeight(lines, W[0], 21, 9000));
          row.push(cell(lines, W[0], 9000, {
            margin: [200, 200, 60, 60], valign: "TOP",
            fill: (cur.getDay() === 0 || cur.getDay() === 6 || K.HOLIDAYS[key]) ? 7 : 8
          }));
        }
        cur.setDate(cur.getDate() + 1);
      }
      weeks.push(row.map(function (cx) { return fixHeight(cx, need); }));
      wheights.push(need);
    }

    var blocks = [
      textBlock(K.monthLabel(ym) + " 월중 행사 계획", 29, 28),
      textBlock("인천송도꿈유치원", 28, 18)
    ];
    // 세로 용지에서는 주(행) 높이가 커지므로 페이지 높이에 맞춰 나눈다.
    var availFirst = Math.floor((PAGE_LANDSCAPE_H - TITLE_H) * 0.92);
    var availNext = Math.floor(PAGE_LANDSCAPE_H * 0.92);
    var pageRows = [], pageHts = [], pageH = 900, pageIdx = 0;   // 900 = 요일 머리행
    function flushCalendar() {
      if (!pageRows.length) return;
      var hs = [900].concat(pageHts);
      blocks.push(tableBlock([header].concat(pageRows), W, hs, pageIdx > 0));
      pageIdx++;
      pageRows = []; pageHts = []; pageH = 900;
    }
    weeks.forEach(function (row, i) {
      var h = wheights[i];
      if (pageRows.length && pageH + h > (pageIdx === 0 ? availFirst : availNext)) flushCalendar();
      pageRows.push(row); pageHts.push(h); pageH += h;
    });
    flushCalendar();

    var meta = K.Store.data.meta[ym] || {};
    var undated = plan.filter(function (i) { return i.undated; });
    var lines = [];
    if (undated.length) {
      lines.push(["● 날짜 미정", 17, 24]);
      undated.forEach(function (i) { lines.push(["- " + K.dispTitle(i), 16, 24]); });
      lines.push(["", 16, 24]);
    }
    String(meta.calendarNote || "").split("\n").filter(function (s) { return s.trim(); })
      .forEach(function (l) { lines.push(["● " + l, 16, 24]); });
    if (!lines.length) lines.push(["-", 16, 24]);
    blocks.push(infoBlock("비고", lines, BW - 9000));
    return blocks;
  }

  function fixHeight(cx, h) {
    return cx.replace(/(<hp:cellSz width="\d+" height=")\d+(")/, "$1" + h + "$2");
  }

  // ------------------------------------------------------------ 3. 일자표
  function buildDaily(ym) {
    var BW = BODY_PORTRAIT;
    var W = fitWidths([5200, 4600, 12000, 38800, 11000, 8000], BW);
    var y = +ym.slice(0, 4), m = +ym.slice(5, 7);
    var last = K.daysInMonth(ym);
    var valid = {};
    for (var d = 1; d <= last; d++) valid[ym + "-" + K.pad(d)] = true;
    var plan = K.Store.data.items.filter(function (i) { return i.month === ym && i.period === "plan" && i.cal && !i.undated; });
    var byDay = {};
    plan.forEach(function (it) {
      Object.keys(K.markDays(it, valid)).forEach(function (k) { (byDay[k] = byDay[k] || []).push(it); });
    });
    Object.keys(byDay).forEach(function (k) {
      byDay[k] = K.sortByDate(byDay[k]);
    });

    var header = ["일", "요일", "국가행사", "주요 행사", "대상", "담당자"].map(function (t, i) {
      return cell([[t, 17, 26]], W[i], 1100, { fill: 6 });
    });
    var rows = [], heights = [1100];
    for (var day = 1; day <= last; day++) {
      var key = ym + "-" + K.pad(day);
      var its = byDay[key] || [];
      var ml = its.length
        ? its.map(function (it) { return [dot(K.dispTitle(it) + (K.shortSpan(it) ? " " + K.shortSpan(it) : "")), 16, 24]; })
        : [["", 16, 24]];
      var tg = its.length ? its.map(function (i) { return [i.target || "", 16, 25]; }) : [["", 16, 25]];
      var ow = its.length ? its.map(function (i) { return [i.owner || "", 16, 25]; }) : [["", 16, 25]];
      var h = Math.max(estHeight(ml, W[3], 16, 950), estHeight(tg, W[4], 16, 950), estHeight(ow, W[5], 16, 950));
      var wd = new Date(y, m - 1, day).getDay();
      var fill = K.HOLIDAYS[key] ? 6 : ((wd === 0 || wd === 6) ? 7 : 8);
      rows.push([
        cell([[String(day), 17, 26]], W[0], h, { fill: fill }),
        cell([[WD[wd], 16, 25]], W[1], h, { fill: fill }),
        cell([[K.HOLIDAYS[key] || "", 16, 25]], W[2], h, { fill: fill }),
        cell(ml, W[3], h, { fill: fill }),
        cell(tg, W[4], h, { fill: fill }),
        cell(ow, W[5], h, { fill: fill })
      ]);
      heights.push(h);
    }
    var blocks = [
      textBlock("【" + K.shortMonthLabel(ym) + "】 월중 행사 계획", 29, 19),
      textBlock("인천송도꿈유치원", 28, 18)
    ];
    pagedTable(blocks, header, rows, heights, W, PAGE_PORTRAIT_H);
    var meta = K.Store.data.meta[ym] || {};
    var lines = String(meta.calendarNote || "").split("\n").filter(function (s) { return s.trim(); })
      .map(function (l) { return ["● " + l, 16, 24]; });
    blocks.push(infoBlock("비고", lines.length ? lines : [["-", 16, 24]], BW - 9000));
    return blocks;
  }

  // ------------------------------------------------------------ 4. 주간
  function buildWeekly(ym, weekIdx) {
    var BW = BODY_PORTRAIT;
    var NAME_W = 6600;
    var weeks = K.weeksOf(ym);
    var wk = weeks.filter(function (w) { return w.idx === weekIdx; })[0] || weeks[0];
    var days = wk.days, n = days.length;
    var W = [NAME_W];
    for (var i = 0; i < n; i++) W.push(i === n - 1 ? BW - NAME_W - Math.floor((BW - NAME_W) / n) * (n - 1) : Math.floor((BW - NAME_W) / n));
    var valid = {};
    days.forEach(function (d) { valid[K.ymd(d)] = true; });
    var plan = K.Store.data.items.filter(function (it) { return it.month === ym && it.period === "plan"; });

    var header = [cell([["날짜", 17, 26]], W[0], 1200, { fill: 6 })];
    days.forEach(function (d, i) {
      header.push(cell([[d.getDate() + "(" + WD[d.getDay()] + ")", 17, 26]], W[i + 1], 1200, { fill: 6 }));
    });

    var rows = [], heights = [1200];
    K.WEEK_ROWS.forEach(function (rowDef) {
      var row = [cell([[rowDef.name, 16, 25]], W[0], 1600, { fill: 7 })], h = 1600;
      days.forEach(function (d, i) {
        var key = K.ymd(d);
        var its = K.sortByDate(plan.filter(function (it) {
          return rowDef.ids.indexOf(it.dept) >= 0 && K.markDays(it, valid)[key];
        }));
        var lines = its.length ? its.map(function (it) { return [dot(K.dispTitle(it)), 18, 24]; })
          : [["-", 18, 24]];
        h = Math.max(h, estHeight(lines, W[i + 1], 18, 1500));
        row.push(cell(lines, W[i + 1], 1600, { fill: 8, valign: "TOP" }));
      });
      rows.push(row.map(function (cx) { return fixHeight(cx, h); }));
      heights.push(h);
    });

    var blocks = [
      textBlock(ym.slice(0, 4) + "학년도 " + (+ym.slice(5, 7)) + "월 " + wk.idx + "주 업무 알림 ("
        + (days[0].getMonth() + 1) + "/" + days[0].getDate() + "~"
        + (wk.end.getMonth() + 1) + "/" + wk.end.getDate() + ")", 29, 19),
      textBlock("인천송도꿈유치원", 28, 18)
    ];
    pagedTable(blocks, header, rows, heights, W, PAGE_PORTRAIT_H);

    var meta = K.Store.data.meta[ym] || {};
    var notice = (meta.weeklyNote && meta.weeklyNote.length) ? meta.weeklyNote : (meta.notice || []);
    var lines = notice.length ? notice.map(function (t) {
      if (t.indexOf("★") === 0) return [t, 17, 24];
      if (t.indexOf("-") === 0) return ["   " + t, 16, 24];
      return ["· " + t, 16, 24];
    }) : [["-", 16, 24]];
    blocks.push(infoBlock("전달사항", lines, BW - 9000));
    return blocks;
  }

  // ------------------------------------------------------------ 묶음
  function sectionXml(blocks, landscape) {
    // 첫 문단의 run에는 secPr와 함께 단 정의(ctrl > colPr)가 들어가야 한다.
    return '<?xml version="1.0" encoding="UTF-8" standalone="yes" ?><hs:sec ' + SEC_NS + ">"
      + '<hp:p id="1" paraPrIDRef="27" styleIDRef="0" pageBreak="0" columnBreak="0" merged="0">'
      + '<hp:run charPrIDRef="16">' + secPr(landscape)
      + '<hp:ctrl><hp:colPr id="" type="NEWSPAPER" layout="LEFT" colCount="1" sameSz="1" sameGap="0"/></hp:ctrl>'
      + "</hp:run></hp:p>"
      + blocks.join("") + "</hs:sec>";
  }

  function contentHpf(title) {
    return '<?xml version="1.0" encoding="UTF-8" standalone="yes" ?>'
      + '<opf:package xmlns:ha="http://www.hancom.co.kr/hwpml/2011/app" xmlns:hp="http://www.hancom.co.kr/hwpml/2011/paragraph"'
      + ' xmlns:hp10="http://www.hancom.co.kr/hwpml/2016/paragraph" xmlns:hs="http://www.hancom.co.kr/hwpml/2011/section"'
      + ' xmlns:hc="http://www.hancom.co.kr/hwpml/2011/core" xmlns:hh="http://www.hancom.co.kr/hwpml/2011/head"'
      + ' xmlns:hhs="http://www.hancom.co.kr/hwpml/2011/history" xmlns:hm="http://www.hancom.co.kr/hwpml/2011/master-page"'
      + ' xmlns:hpf="http://www.hancom.co.kr/schema/2011/hpf" xmlns:dc="http://purl.org/dc/elements/1.1/"'
      + ' xmlns:opf="http://www.idpf.org/2007/opf/" xmlns:ooxmlchart="http://www.hancom.co.kr/hwpml/2016/ooxmlchart"'
      + ' xmlns:hwpunitchar="http://www.hancom.co.kr/hwpml/2016/HwpUnitChar" xmlns:epub="http://www.idpf.org/2007/ops"'
      + ' xmlns:config="urn:oasis:names:tc:opendocument:xmlns:config:1.0" version="" unique-identifier="" id="">'
      + "<opf:metadata><opf:title>" + esc(title) + "</opf:title><opf:language>ko</opf:language>"
      + '<opf:meta name="creator" content="text">인천송도꿈유치원 업무·행사 통합관리</opf:meta>'
      + '<opf:meta name="lastsaveby" content="text">songdo-kkum-planner</opf:meta>'
      + "</opf:metadata><opf:manifest>"
      + '<opf:item id="header" href="Contents/header.xml" media-type="application/xml"/>'
      + '<opf:item id="section0" href="Contents/section0.xml" media-type="application/xml"/>'
      + '<opf:item id="settings" href="settings.xml" media-type="application/xml"/>'
      + "</opf:manifest><opf:spine><opf:itemref idref=\"header\"/>"
      + '<opf:itemref idref="section0" linear="yes"/></opf:spine></opf:package>';
  }

  var VERSION_XML = '<?xml version="1.0" encoding="UTF-8" standalone="yes" ?>'
    + '<hv:HCFVersion xmlns:hv="http://www.hancom.co.kr/hwpml/2011/version" tagetApplication="WORDPROCESSOR"'
    + ' major="5" minor="1" micro="0" buildNumber="1" os="1" xmlVersion="1.4"'
    + ' application="Hancom Office Hangul" appVersion="11, 0, 0, 0 WIN32LEWindows_10"/>';
  var CONTAINER_XML = '<?xml version="1.0" encoding="UTF-8" standalone="yes" ?>'
    + '<ocf:container xmlns:ocf="urn:oasis:names:tc:opendocument:xmlns:container"'
    + ' xmlns:hpf="http://www.hancom.co.kr/schema/2011/hpf"><ocf:rootfiles>'
    + '<ocf:rootfile full-path="Contents/content.hpf" media-type="application/hwpml-package+xml"/>'
    + '<ocf:rootfile full-path="Preview/PrvText.txt" media-type="text/plain"/>'
    + '<ocf:rootfile full-path="META-INF/container.rdf" media-type="application/rdf+xml"/>'
    + "</ocf:rootfiles></ocf:container>";
  var MANIFEST_XML = '<?xml version="1.0" encoding="UTF-8" standalone="yes" ?>'
    + '<odf:manifest xmlns:odf="urn:oasis:names:tc:opendocument:xmlns:manifest:1.0"/>';
  var RDF_XML = '<?xml version="1.0" encoding="UTF-8" standalone="yes" ?>'
    + '<rdf:RDF xmlns:rdf="http://www.w3.org/1999/02/22-rdf-syntax-ns#">'
    + '<rdf:Description rdf:about=""><ns0:hasPart xmlns:ns0="http://www.hancom.co.kr/hwpml/2016/meta/pkg#" rdf:resource="Contents/header.xml"/></rdf:Description>'
    + '<rdf:Description rdf:about="Contents/header.xml"><rdf:type rdf:resource="http://www.hancom.co.kr/hwpml/2016/meta/pkg#HeaderFile"/></rdf:Description>'
    + '<rdf:Description rdf:about=""><ns0:hasPart xmlns:ns0="http://www.hancom.co.kr/hwpml/2016/meta/pkg#" rdf:resource="Contents/section0.xml"/></rdf:Description>'
    + '<rdf:Description rdf:about="Contents/section0.xml"><rdf:type rdf:resource="http://www.hancom.co.kr/hwpml/2016/meta/pkg#SectionFile"/></rdf:Description>'
    + '<rdf:Description rdf:about=""><rdf:type rdf:resource="http://www.hancom.co.kr/hwpml/2016/meta/pkg#Document"/></rdf:Description></rdf:RDF>';
  var SETTINGS_XML = '<?xml version="1.0" encoding="UTF-8" standalone="yes" ?>'
    + '<ha:HWPApplicationSetting xmlns:ha="http://www.hancom.co.kr/hwpml/2011/app"'
    + ' xmlns:config="urn:oasis:names:tc:opendocument:xmlns:config:1.0">'
    + '<ha:CaretPosition listIDRef="0" paraIDRef="0" pos="0"/></ha:HWPApplicationSetting>';

  // ------------------------------------------------------------ ZIP
  var CRC_TABLE = (function () {
    var table = new Uint32Array(256);
    for (var n = 0; n < 256; n++) {
      var c = n;
      for (var k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1;
      table[n] = c >>> 0;
    }
    return table;
  })();
  function crc32(bytes) {
    var c = 0xFFFFFFFF;
    for (var i = 0; i < bytes.length; i++) c = CRC_TABLE[(c ^ bytes[i]) & 0xFF] ^ (c >>> 8);
    return (c ^ 0xFFFFFFFF) >>> 0;
  }
  var supportsDeflate = (function () {
    try { return typeof CompressionStream === "function"; } catch (e) { return false; }
  })();
  function makeZip(entries) {
    // 모든 엔트리를 무압축(STORE)으로 묶는다. 압축 방식·스트림 구현에 따른 호환성 문제가 없고,
    // HWPX 텍스트 XML은 수십 KB라 파일 크기도 충분히 작다.
    var enc = new TextEncoder();
    var now = new Date();
    var dosTime = ((now.getHours() << 11) | (now.getMinutes() << 5) | (now.getSeconds() >> 1)) & 0xFFFF;
    var dosDate = (((now.getFullYear() - 1980) << 9) | ((now.getMonth() + 1) << 5) | now.getDate()) & 0xFFFF;

    var parts = [], central = [], offset = 0;
    entries.forEach(function (e) {
      var data = enc.encode(e.text);
      var nameBytes = enc.encode(e.name);
      var crc = crc32(data);

      var lh = new Uint8Array(30 + nameBytes.length);
      var dv = new DataView(lh.buffer);
      dv.setUint32(0, 0x04034b50, true);
      dv.setUint16(4, 20, true);          // version needed 2.0
      dv.setUint16(6, 0, true);           // flag: UTF-8 플래그·data descriptor 없음
      dv.setUint16(8, 0, true);           // method 0 (STORE)
      dv.setUint16(10, dosTime, true);
      dv.setUint16(12, dosDate, true);
      dv.setUint32(14, crc, true);
      dv.setUint32(18, data.length, true);
      dv.setUint32(22, data.length, true);
      dv.setUint16(26, nameBytes.length, true);
      dv.setUint16(28, 0, true);          // extra length
      lh.set(nameBytes, 30);
      parts.push(lh, data);

      var ch = new Uint8Array(46 + nameBytes.length);
      var cv = new DataView(ch.buffer);
      cv.setUint32(0, 0x02014b50, true);
      cv.setUint16(4, 0x0317, true);      // version made by (NTFS 2.3) — 한글이 만든 파일과 같게
      cv.setUint16(6, 20, true);          // version needed 2.0
      cv.setUint16(8, 0, true);
      cv.setUint16(10, 0, true);
      cv.setUint16(12, dosTime, true);
      cv.setUint16(14, dosDate, true);
      cv.setUint32(16, crc, true);
      cv.setUint32(20, data.length, true);
      cv.setUint32(24, data.length, true);
      cv.setUint16(28, nameBytes.length, true);
      cv.setUint16(30, 0, true);          // extra length
      cv.setUint16(32, 0, true);          // comment length
      cv.setUint16(34, 0, true);          // disk number
      cv.setUint16(36, 0, true);          // internal attrs
      cv.setUint32(38, (33188 << 16) | 0x20, true);  // 100644 + archive
      cv.setUint32(42, offset, true);
      ch.set(nameBytes, 46);
      central.push(ch);
      offset += lh.length + data.length;
    });
    var cdSize = central.reduce(function (a, b) { return a + b.length; }, 0);
    var eocd = new Uint8Array(22);
    var ev = new DataView(eocd.buffer);
    ev.setUint32(0, 0x06054b50, true);
    ev.setUint16(8, central.length, true);
    ev.setUint16(10, central.length, true);
    ev.setUint32(12, cdSize, true);
    ev.setUint32(16, offset, true);
    return new Blob(parts.concat(central, [eocd]), { type: "application/hwp+zip" });
  }

  /** 문서 본문에서 미리보기 문자열을 만든다(Preview/PrvText.txt). */
  function previewText(section) {
    var txt = String(section)
      .replace(/<\/hp:p>/g, "\n")
      .replace(/<[^>]*>/g, "")
      .replace(/&lt;/g, function () { return "<"; })
      .replace(/&gt;/g, function () { return ">"; })
      .replace(/&amp;/g, function () { return "&"; });
    var lines = txt.split("\n").map(function (l) { return l.replace(/\s+$/, ""); })
      .filter(function (l) { return l.trim(); });
    var out = "", n = 0;
    for (var i = 0; i < lines.length && n < 2000; i++) {
      out += lines[i] + "\n";
      n += lines[i].length + 1;
    }
    return out;
  }

  // ------------------------------------------------------------ 바깥 API
  function build(tab, ym, weekIdx) {
    if (!global.KKUM_HWPX_HEADER) return Promise.reject(new Error("서식 정의를 찾지 못했습니다"));
    var blocks;
    var title;
    var landscape = (tab === "calendar");   // 달력형만 A4 가로, 나머지는 A4 세로
    if (tab === "dept") {
      blocks = buildDept(ym);
      title = "【" + K.shortMonthLabel(ym) + "】 교육과정위원회 협의 자료";
    } else if (tab === "calendar") {
      blocks = buildCalendar(ym);
      title = K.monthLabel(ym) + " 월중 행사 계획";
    } else if (tab === "daily") {
      blocks = buildDaily(ym);
      title = "【" + K.shortMonthLabel(ym) + "】 월중 행사 계획";
    } else {
      blocks = buildWeekly(ym, weekIdx || 1);
      title = K.monthLabel(ym) + " 주간 업무 알림";
    }
    var section = sectionXml(blocks, landscape);
    TBL_SEQ = 1000000001;
    var blob = makeZip([
      { name: "mimetype", text: "application/hwp+zip" },
      { name: "version.xml", text: VERSION_XML },
      { name: "Contents/header.xml", text: global.KKUM_HWPX_HEADER },
      { name: "Contents/section0.xml", text: section },
      { name: "Preview/PrvText.txt", text: previewText(section) },
      { name: "settings.xml", text: SETTINGS_XML },
      { name: "META-INF/container.rdf", text: RDF_XML },
      { name: "Contents/content.hpf", text: contentHpf(title) },
      { name: "META-INF/container.xml", text: CONTAINER_XML },
      { name: "META-INF/manifest.xml", text: MANIFEST_XML }
    ]);
    return Promise.resolve(blob);
  }

  global.KKUM_HWPX = { build: build, sectionXml: sectionXml };
})(window);
