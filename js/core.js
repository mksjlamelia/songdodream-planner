/* 공통 상수 · 날짜 도구 · 저장소 */
(function (global) {
  "use strict";

  // ------------------------------------------------------------ 상수
  var DEPTS = [
    { id: "gyomu", name: "교무부" },
    { id: "yeongu", name: "연구부" },
    { id: "jeongbo", name: "정보부" },
    { id: "anjeon", name: "안전부" },
    { id: "inseong", name: "인성·환경" },
    { id: "teuksu", name: "특수부" },
    { id: "g1", name: "1학년" },
    { id: "g2", name: "2학년" },
    { id: "g3", name: "3학년" },
    { id: "bang", name: "방과후" },
    { id: "geupsik", name: "급식실" },
    { id: "haengjeong", name: "행정실" },
    { id: "bogeon", name: "보건실" },
    { id: "chuljang", name: "출장(복무)" }
  ];
  var DEPT_NAME = {};
  DEPTS.forEach(function (d) { DEPT_NAME[d.id] = d.name; });
  var GRADES = { g1: 1, g2: 1, g3: 1 };

  var WEEK_ROWS = [
    { name: "교무부", ids: ["gyomu"] },
    { name: "연구부", ids: ["yeongu"] },
    { name: "안전부", ids: ["anjeon"] },
    { name: "인성·환경", ids: ["inseong"] },
    { name: "특수부", ids: ["teuksu"] },
    { name: "정보부", ids: ["jeongbo"] },
    { name: "학년별 일정", ids: ["g1", "g2", "g3"] },
    { name: "방과후 과정", ids: ["bang"] },
    { name: "행정실", ids: ["haengjeong"] },
    { name: "급식실", ids: ["geupsik"] },
    { name: "보건실", ids: ["bogeon"] },
    { name: "출장(복무)", ids: ["chuljang"] }
  ];

  var KINDS = { event: "행사 및 업무", doc: "공문", notice: "전달사항" };
  var PERIODS = { plan: "당월 계획", eval: "전월 평가" };
  var WD = ["일", "월", "화", "수", "목", "금", "토"];

  // 관공서 달력 참고용 (2026~2027)
  var HOLIDAYS = {
    "2026-01-01": "신정", "2026-02-16": "설날 연휴", "2026-02-17": "설날", "2026-02-18": "설날 연휴",
    "2026-03-01": "삼일절", "2026-05-05": "어린이날", "2026-05-24": "부처님오신날",
    "2026-06-06": "현충일", "2026-08-15": "광복절", "2026-09-24": "추석 연휴",
    "2026-09-25": "추석", "2026-09-26": "추석 연휴", "2026-10-03": "개천절",
    "2026-10-09": "한글날", "2026-12-25": "성탄절",
    "2027-01-01": "신정", "2027-02-06": "설날 연휴", "2027-02-07": "설날", "2027-02-08": "설날 연휴",
    "2027-03-01": "삼일절", "2027-05-05": "어린이날", "2027-05-13": "부처님오신날",
    "2027-06-06": "현충일", "2027-08-15": "광복절", "2027-09-14": "추석 연휴",
    "2027-09-15": "추석", "2027-09-16": "추석 연휴", "2027-10-03": "개천절",
    "2027-10-09": "한글날", "2027-12-25": "성탄절"
  };

  // ------------------------------------------------------------ 날짜
  function pad(n) { return (n < 10 ? "0" : "") + n; }
  function ymd(d) { return d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate()); }
  function parseDate(s) {
    if (!s) return null;
    var p = s.split("-");
    return new Date(+p[0], +p[1] - 1, +p[2]);
  }
  function todayStr() { return ymd(new Date()); }
  function monthLabel(ym) { return ym.slice(0, 4) + "년 " + (+ym.slice(5, 7)) + "월"; }
  function shortMonthLabel(ym) { return (+ym.slice(5, 7)) + "월"; }
  function prevYm(ym) {
    var y = +ym.slice(0, 4), m = +ym.slice(5, 7) - 1;
    if (m < 1) { y -= 1; m = 12; }
    return y + "-" + pad(m);
  }
  function nextYm(ym) {
    var y = +ym.slice(0, 4), m = +ym.slice(5, 7) + 1;
    if (m > 12) { y += 1; m = 1; }
    return y + "-" + pad(m);
  }
  function daysInMonth(ym) {
    var y = +ym.slice(0, 4), m = +ym.slice(5, 7);
    return new Date(y, m, 0).getDate();
  }
  function weekday(s) { var d = parseDate(s); return d ? d.getDay() : 0; }
  function spanDays(item) {
    if (!item.start || item.undated) return 0;
    var a = parseDate(item.start), b = parseDate(item.end || item.start);
    return Math.round((b - a) / 86400000);
  }
  /** 표시할 날짜(집합): 시작·끝일과, 3일 이하 기간은 매일 */
  function markDays(item, validSet) {
    var out = {};
    if (!item.start || item.undated) return out;
    var a = parseDate(item.start), b = parseDate(item.end || item.start);
    var days = Math.round((b - a) / 86400000);
    var cur = new Date(a.getTime());
    var guard = 0;
    while (cur <= b && guard < 400) {
      var key = ymd(cur);
      var isEdge = guard === 0 || ymd(cur) === ymd(b);
      if ((isEdge || days <= 2) && (!validSet || validSet[key])) out[key] = true;
      cur.setDate(cur.getDate() + 1);
      guard++;
    }
    return out;
  }
  function datePrefix(item, refYm) {
    if (!item.start || item.undated) return "";
    var a = parseDate(item.start), b = parseDate(item.end || item.start);
    var sa = ymd(a), sb = ymd(b);
    var pre;
    if (sa.slice(0, 7) !== refYm) {
      pre = a.getMonth() + 1 + ". " + a.getDate() + ".(" + WD[a.getDay()] + ")";
      if (sb !== sa) pre += "~" + (b.getMonth() + 1) + ". " + b.getDate() + ".(" + WD[b.getDay()] + ")";
      return pre;
    }
    pre = a.getDate() + "(" + WD[a.getDay()] + ")";
    if (sb !== sa) {
      pre += sb.slice(0, 7) !== refYm
        ? " ~ " + (b.getMonth() + 1) + ". " + b.getDate() + ".(" + WD[b.getDay()] + ")"
        : " ~ " + b.getDate() + "(" + WD[b.getDay()] + ")";
    }
    return pre;
  }
  function shortSpan(item) {
    if (!item.start || item.undated) return "";
    if (spanDays(item) > 7) {
      var b = parseDate(item.end || item.start);
      return "~" + (b.getMonth() + 1) + "/" + b.getDate();
    }
    return "";
  }
  function dispTitle(item, withDept) {
    var t = item.title || "(제목 없음)";
    if (withDept !== false && GRADES[item.dept] && t.indexOf(DEPT_NAME[item.dept]) !== 0) {
      t = DEPT_NAME[item.dept] + " " + t;
    }
    return t;
  }
  function calShort(item) {
    var t = dispTitle(item);
    var cut = t.indexOf("(");
    if (cut > 0) t = t.slice(0, cut).trim();
    if (t.length > 15) t = t.slice(0, 14) + "…";
    return t;
  }
  function esc(s) {
    return String(s == null ? "" : s).replace(/&/g, "&amp;").replace(/</g, "&lt;")
      .replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  }
  function bulletText(item, refYm) {
    var parts = [datePrefix(item, refYm), item.title || ""];
    if (item.place) parts.push("(" + item.place + ")");
    if (item.time) parts.push(item.time);
    return parts.filter(Boolean).join(" ");
  }
  /** 날짜순 비교: 시작일 → 종료일 → 시간, 날짜 미정은 날짜 있는 항목 뒤로 */
  function cmpItems(a, b) {
    var au = (!a.start || a.undated) ? 1 : 0, bu = (!b.start || b.undated) ? 1 : 0;
    if (au !== bu) return au - bu;
    if (!au) {
      if (a.start !== b.start) return a.start < b.start ? -1 : 1;
      var ae = a.end || a.start, be = b.end || b.start;
      if (ae !== be) return ae < be ? -1 : 1;
    }
    var at = a.time || "", bt = b.time || "";
    if (at !== bt) {
      if (!at) return 1;
      if (!bt) return -1;
      return at < bt ? -1 : 1;
    }
    return 0;
  }
  function sortByDate(list) { return (list || []).slice().sort(cmpItems); }
  /** 주(화~금 + 다음 주 월요일) 목록 — 원본 주간 업무 알림 양식과 같게 */
  function weeksOf(ym) {
    var y = +ym.slice(0, 4), m = +ym.slice(5, 7);
    var last = new Date(y, m, 0);
    var start = new Date(y, m - 1, 1);
    var out = [], idx = 1;
    while (start <= last) {
      // 주의 끝: 시작일 이후 첫 월요일 (시작일이 월요일이면 7일 뒤)
      var end = new Date(start.getTime());
      end.setDate(end.getDate() + ((8 - end.getDay()) % 7 || 7));
      var days = [];
      for (var d = new Date(start.getTime()); d <= end; d.setDate(d.getDate() + 1)) {
        var wd = d.getDay();
        if (d.getTime() === end.getTime() || (wd >= 2 && wd <= 5)) {
          days.push(new Date(d.getTime()));
        }
      }
      out.push({ idx: idx, start: new Date(start.getTime()), end: new Date(end.getTime()), days: days });
      start = new Date(end.getTime());
      start.setDate(start.getDate() + 1);
      idx++;
    }
    return out;
  }

  // ------------------------------------------------------------ 저장소
  var DATA_KEY = "kkum-planner.data.v1";
  var UI_KEY = "kkum-planner.ui.v1";
  var CLOUD_KEY = "kkum-planner.cloud.v1";
  var DOC_ID = "songdo-kkum-planner";

  function clone(o) { return JSON.parse(JSON.stringify(o)); }
  function emptyData() {
    return { version: 1, school: "인천송도꿈유치원", months: [], items: [], meta: {} };
  }
  function seedData() {
    var s = global.KKUM_SEED ? clone(global.KKUM_SEED) : emptyData();
    s.months = (s.months || []).slice();
    s.items = s.items || [];
    s.meta = s.meta || {};
    if (!s.months.length) s.months = ["2026-12"];
    return s;
  }

  /** 자료 구조 정리 (불러온 자료·병합 결과에 공통으로 적용) */
  function normalizeData(d) {
    d = d || emptyData();
    d.version = d.version || 1;
    d.school = d.school || "인천송도꿈유치원";
    d.items = d.items || [];
    d.meta = d.meta || {};
    d.months = (d.months && d.months.length) ? d.months.slice() : ["2026-12"];
    var fallbackMonth = d.months[d.months.length - 1] || "2026-12";
    d.items.forEach(function (it) {
      if (!it.id) it.id = "i" + Math.random().toString(36).slice(2, 9);
      if (!it.month) it.month = fallbackMonth;
      if (!it.kind) it.kind = "event";
      if (!it.period) it.period = "plan";
      if (it.cal === undefined) it.cal = it.kind !== "doc";
    });
    d.months.sort();
    return d;
  }

  // ------------------------------------------------------------ 항목별 3-way 병합
  // base(마지막으로 서버와 맞춘 상태) → local(이 브라우저) 에서 바뀐 것만 remote(서버 최신)에 얹는다.
  // 서로 다른 항목은 모두 살아남고, 같은 항목을 동시에 고친 경우에만 나중 저장(local)이 이긴다.
  function canon(v) {
    if (v === undefined) return "u";
    if (v === null || typeof v !== "object") return JSON.stringify(v);
    if (Array.isArray(v)) return "[" + v.map(canon).join(",") + "]";
    return "{" + Object.keys(v).sort().map(function (k) {
      return JSON.stringify(k) + ":" + canon(v[k]);
    }).join(",") + "}";
  }
  function sameJSON(a, b) { return canon(a) === canon(b); }
  function isObj(v) { return !!(v && typeof v === "object" && !Array.isArray(v)); }
  function hasIds(list) {
    return Array.isArray(list) && list.length > 0 && list.every(function (x) {
      return isObj(x) && typeof x.id === "string" && x.id;
    });
  }
  /** id가 있는 목록(일정 항목) */
  function mergeListById(base, local, remote) {
    var b = {}, l = {}, r = {}, order = [], out = [], seen = {};
    (base || []).forEach(function (x) { if (x && x.id) b[x.id] = x; });
    (local || []).forEach(function (x) { if (x && x.id) l[x.id] = x; });
    (remote || []).forEach(function (x) {
      if (x && x.id) { r[x.id] = x; if (!seen[x.id]) { seen[x.id] = 1; order.push(x.id); } }
    });
    (local || []).forEach(function (x) {
      if (x && x.id && !r[x.id] && order.indexOf(x.id) < 0) order.push(x.id);
    });
    order.forEach(function (id) {
      var bv = b[id], lv = l[id], rv = r[id];
      if (lv === undefined) {
        if (bv !== undefined) return;            // 이 브라우저에서 삭제 → 서버에서도 삭제
        if (rv !== undefined) out.push(clone(rv)); // 이 브라우저가 모르던 항목 → 그대로 유지
        return;
      }
      if (bv !== undefined && sameJSON(lv, bv)) {
        if (rv !== undefined) out.push(clone(rv)); // 이 브라우저는 안 건드림 → 서버 값 유지
        return;
      }
      out.push(rv === undefined ? clone(lv) : mergeValue(bv, lv, rv));
    });
    return out;
  }
  /** 단순 값 목록(월 목록·전달사항 줄 등) */
  function mergeListOfValues(base, local, remote) {
    var b = {}, l = {}, out = [], seen = {};
    (base || []).forEach(function (v) { b[canon(v)] = 1; });
    (local || []).forEach(function (v) { l[canon(v)] = 1; });
    (remote || []).forEach(function (v) {
      var k = canon(v);
      if (seen[k]) return;
      if (l[k] || !b[k]) { seen[k] = 1; out.push(clone(v)); }
    });
    (local || []).forEach(function (v) {
      var k = canon(v);
      if (seen[k] || b[k]) return;
      seen[k] = 1; out.push(clone(v));
    });
    return out;
  }
  function mergeObject(base, local, remote) {
    var out = {}, keys = {}, b = base || {}, l = local || {}, r = remote || {};
    [b, l, r].forEach(function (o) {
      Object.keys(o).forEach(function (k) { keys[k] = 1; });
    });
    Object.keys(keys).forEach(function (k) {
      var v = mergeValue(b[k], l[k], r[k]);
      if (v !== undefined) out[k] = v;
    });
    return out;
  }
  function mergeValue(base, local, remote) {
    if (local === undefined && remote === undefined) return undefined;
    if (sameJSON(local, remote)) return clone(local);
    if (sameJSON(local, base)) return clone(remote);   // 이 브라우저는 안 건드림 → 서버 값
    if (local === undefined) return undefined;          // 이 브라우저에서 삭제
    if (base === undefined) return clone(local);        // 이 브라우저에서 새로 추가
    if (Array.isArray(local) || Array.isArray(remote) || Array.isArray(base)) {
      if (hasIds(base) || hasIds(local) || hasIds(remote)) return mergeListById(base, local, remote);
      return mergeListOfValues(base, local, remote);
    }
    if (isObj(local) && isObj(remote)) return mergeObject(base, local, remote);
    return clone(local);                                // 같은 값 동시 수정 → 나중 저장이 이김
  }
  function mergeData(base, local, remote) {
    var out = mergeValue(base || emptyData(), local || emptyData(), remote || emptyData());
    if (!isObj(out) || !Array.isArray(out.items)) out = local ? clone(local) : emptyData();
    return out;
  }

  // ------------------------------------------------------------ 전월 계획 → 이번 달 평가
  // 직전 달의 '당월 계획' 항목을 이번 달 '전월 평가'로 옮겨 담는다.
  // ID를 carry_<원래ID>_to_<달> 로 정해 두어, 두 선생님이 동시에 같은 달을 열어도
  // 같은 ID로 합쳐져서 한 건만 남는다 (mergeData의 항목 병합과 그대로 맞물림).
  function evalDedupeKey(it) {
    return (it.dept || "") + "|" + String(it.title || "").trim() + "|" + (it.start || "");
  }
  function carryOverEval(d, ym) {
    d = d || Store.data;
    var prev = prevYm(ym);
    var source = (d.items || []).filter(function (it) { return it.month === prev && it.period === "plan"; });
    if (!source.length) return 0;
    var haveId = {}, haveKey = {};
    (d.items || []).forEach(function (it) {
      if (it.month !== ym || it.period !== "eval") return;
      haveId[it.id] = 1;
      haveKey[evalDedupeKey(it)] = 1;
    });
    var added = 0;
    source.forEach(function (src) {
      var id = "carry_" + src.id + "_to_" + ym;
      if (haveId[id]) return;                       // 이미 넘어간 항목
      if (haveKey[evalDedupeKey(src)]) return;        // 손으로 적어 둔 평가가 있으면 그대로 둔다
      var copy = {
        id: id, month: ym, dept: src.dept || "gyomu", kind: src.kind || "event", period: "eval",
        start: src.start || null, end: src.end || src.start || null, undated: !!src.undated,
        time: src.time || "", place: src.place || "", title: src.title || "",
        target: src.target || "", owner: src.owner || "", cal: false,
        carriedFrom: src.id
      };
      d.items.push(copy);
      haveId[id] = 1;
      haveKey[evalDedupeKey(copy)] = 1;
      added++;
    });
    return added;
  }

  var Store = {
    data: seedData(),
    listeners: [],
    saveTimer: null,
    lastSavedAt: null,

    on: function (fn) { this.listeners.push(fn); },
    emit: function (reason) {
      var self = this;
      this.listeners.forEach(function (fn) { try { fn(reason); } catch (e) { console.error(e); } });
      return self;
    },
    load: function () {
      try {
        var raw = localStorage.getItem(DATA_KEY);
        if (raw) {
          var d = JSON.parse(raw);
          if (d && Array.isArray(d.items)) {
            this.data = d;
            this.normalize();
            return false;
          }
        }
      } catch (e) { console.warn("저장된 자료를 읽지 못했습니다", e); }
      this.data = seedData();
      this.saveNow();
      return true;
    },
    normalize: function () { normalizeData(this.data); },
    month: function (ym) {
      var d = this.data;
      if (d.months.indexOf(ym) < 0) d.months.push(ym);
      if (d.months.indexOf(ym) < 0) d.months = [ym];
      if (!d.meta[ym]) d.meta[ym] = { notice: [], calendarNote: "", weeklyNote: [], title: monthLabel(ym) };
      d.months.sort();
      return d.meta[ym];
    },
    itemsFor: function (ym, period) {
      return this.data.items.filter(function (it) {
        return it.month === ym && (period ? it.period === period : true);
      });
    },
    saveNow: function () {
      try {
        localStorage.setItem(DATA_KEY, JSON.stringify(this.data));
        this.lastSavedAt = new Date();
        this.emit("saved");
        Cloud.markDirty();
      } catch (e) {
        console.error(e);
        this.emit("save-error");
      }
    },
    save: function () {
      var self = this;
      clearTimeout(this.saveTimer);
      this.saveTimer = setTimeout(function () { self.saveNow(); }, 350);
    },
    upsert: function (item) {
      var d = this.data;
      if (!item.id) item.id = "i" + Date.now().toString(36) + Math.random().toString(36).slice(2, 5);
      var i = d.items.findIndex(function (x) { return x.id === item.id; });
      if (i >= 0) d.items[i] = item; else d.items.push(item);
      this.month(item.month);
      this.save();
      this.emit("items");
      return item;
    },
    /** 이 달의 전월 평가가 비었으면 직전 달 계획으로 채운다 (이미 채웠거나 지운 항목은 건드리지 않음) */
    ensureEval: function (ym, force) {
      var meta = this.month(ym);
      if (!force && meta.carryDone) return 0;
      var n = carryOverEval(this.data, ym);
      if (n > 0) { meta.carryDone = true; this.save(); }
      return n;
    },
    remove: function (id) {
      this.data.items = this.data.items.filter(function (x) { return x.id !== id; });
      this.save();
      this.emit("items");
    },
    resetSeed: function () {
      this.data = seedData();
      this.save();
      this.emit("items");
    },
    importJson: function (obj) {
      if (!obj || !Array.isArray(obj.items)) throw new Error("일정 목록(items)이 없는 파일입니다.");
      var d = {
        version: obj.version || 1,
        school: obj.school || "인천송도꿈유치원",
        months: obj.months || [],
        items: obj.items,
        meta: obj.meta || {}
      };
      this.data = d;
      this.normalize();
      this.saveNow();
      this.emit("items");
    }
  };

  function loadUI() {
    try { return JSON.parse(localStorage.getItem(UI_KEY) || "{}") || {}; } catch (e) { return {}; }
  }
  function saveUI(ui) {
    try { localStorage.setItem(UI_KEY, JSON.stringify(ui)); } catch (e) { /* ignore */ }
  }

  // ------------------------------------------------------------ Supabase(공용 DB)
  // 원내 공용 DB — 따로 설정하지 않아도 링크만 열면 이 주소로 자동 연결됩니다.
  var DEFAULT_CLOUD = {
    url: "https://ibojuciymxbubquqglqx.supabase.co",
    key: "sb_publishable_f-_Mm6hsip8nSykyptkP0Q_jNvBsB3T"
  };
  // 설정에서 '연결 해제'를 누른 브라우저는 기본 DB로 다시 붙지 않도록 기억한다.
  var CLOUD_OFF_KEY = "kkum-planner.cloud.off.v1";

  /** 오류 문구로 원인을 구분한다: 표 없음 / 권한 없음 / 키 문제 */
  function errorCode(msg) {
    if (/PGRST205|Could not find the table/i.test(msg)) return "NO_TABLE";
    if (/42501|permission denied/i.test(msg)) return "NO_GRANT";
    if (/api key|JWT|401|403/i.test(msg)) return "AUTH";
    return "";
  }

  // 마지막으로 서버와 맞춘 상태(3-way 병합의 기준)를 브라우저에도 남겨 둔다.
  var BASE_KEY = "kkum-planner.base.v1";

  var Cloud = {
    DEFAULT: DEFAULT_CLOUD,
    config: null,
    isDefault: false,
    dirty: false,
    base: null,              // 마지막으로 서버에서 받아왔거나 서버에 저장을 마친 자료
    serverUpdatedAt: "",     // 위 기준 자료의 서버 updated_at
    lastRemote: null,
    lastError: "",
    lastErrorCode: "",
    timer: null,
    busy: false,             // pull 진행 중
    pushing: false,          // push 진행 중
    pushAgain: false,        // push 중에 또 저장 요청이 들어옴
    retryMax: 5,
    _pushTimer: null,

    init: function () {
      var cfg = null, off = false;
      try { cfg = JSON.parse(localStorage.getItem(CLOUD_KEY) || "null"); } catch (e) { cfg = null; }
      try { off = localStorage.getItem(CLOUD_OFF_KEY) === "1"; } catch (e) { /* ignore */ }
      if (cfg && (!cfg.url || !cfg.key)) cfg = null;

      var q = new URLSearchParams(location.search);
      var url = q.get("supabaseUrl") || q.get("sb_url");
      var key = q.get("supabaseAnonKey") || q.get("sb_anon_key") || q.get("sb_key");
      if (url && key) {
        cfg = { url: url.replace(/\/$/, ""), key: key };
        off = false;
        try {
          localStorage.setItem(CLOUD_KEY, JSON.stringify(cfg));
          localStorage.removeItem(CLOUD_OFF_KEY);
        } catch (e) { /* ignore */ }
      }

      // 저장된 설정도, 주소 파라미터도 없으면 기본 공용 DB를 쓴다 (연결 해제한 브라우저는 제외)
      if (!cfg && !off) {
        cfg = { url: DEFAULT_CLOUD.url, key: DEFAULT_CLOUD.key };
        try { localStorage.setItem(CLOUD_KEY, JSON.stringify(cfg)); } catch (e) { /* ignore */ }
      }

      this.config = cfg;
      this.isDefault = !!(cfg && cfg.url === DEFAULT_CLOUD.url && cfg.key === DEFAULT_CLOUD.key);
      if (this.config) {
        this.loadBase();
        this.pull(true);
        this.startPolling();
      }
      Store.emit("cloud");
    },
    endpoint: function (path) { return this.config.url + "/rest/v1/" + path; },
    headers: function () {
      var h = { "Content-Type": "application/json" };
      if (!this.config || !this.config.key) return h;
      h.apikey = this.config.key;
      // sb_publishable_ 로 시작하는 새 공개 키는 apikey 헤더만으로 인증된다.
      if (this.config.key.indexOf("sb_publishable_") !== 0) h.Authorization = "Bearer " + this.config.key;
      return h;
    },
    setConfig: function (url, key) {
      this.config = { url: (url || "").replace(/\/$/, ""), key: key || "" };
      this.isDefault = !!(this.config.url === DEFAULT_CLOUD.url && this.config.key === DEFAULT_CLOUD.key);
      try {
        localStorage.setItem(CLOUD_KEY, JSON.stringify(this.config));
        localStorage.removeItem(CLOUD_OFF_KEY);
      } catch (e) { /* ignore */ }
      this.lastError = "";
      this.lastErrorCode = "";
      this.clearBase();     // 다른 DB의 기준 자료는 쓰지 않는다
      this.dirty = false;
      this.startPolling();
      return this.pull(false);
    },
    // 기본 공용 DB로 (다시) 연결
    useDefault: function () { return this.setConfig(DEFAULT_CLOUD.url, DEFAULT_CLOUD.key); },
    clearConfig: function () {
      this.config = null;
      this.isDefault = false;
      this.lastError = "";
      this.lastErrorCode = "";
      this.clearBase();
      try {
        localStorage.removeItem(CLOUD_KEY);
        localStorage.setItem(CLOUD_OFF_KEY, "1");
      } catch (e) { /* ignore */ }
      this.stopPolling();
      Store.emit("cloud");
    },
    startPolling: function () {
      var self = this;
      this.stopPolling();
      if (!this.config) return;
      this.timer = setInterval(function () { self.pull(false); }, 12000);
    },
    stopPolling: function () { if (this.timer) { clearInterval(this.timer); this.timer = null; } },

    // ---------------------------------------------------------- 기준 스냅샷
    loadBase: function () {
      try {
        var raw = localStorage.getItem(BASE_KEY);
        if (!raw) return;
        var s = JSON.parse(raw);
        if (!s || !s.data || !Array.isArray(s.data.items)) return;
        if (!this.config || s.url !== this.config.url) return;   // 다른 DB의 기준은 버린다
        this.base = s.data;
        this.serverUpdatedAt = s.updatedAt || "";
      } catch (e) { /* ignore */ }
    },
    saveBase: function (data, stamp) {
      this.base = clone(data);
      this.serverUpdatedAt = stamp || "";
      try {
        localStorage.setItem(BASE_KEY, JSON.stringify({
          url: this.config ? this.config.url : "",
          updatedAt: this.serverUpdatedAt,
          data: this.base
        }));
      } catch (e) { /* 저장 공간 부족 등 — 메모리 기준으로만 계속 */ }
    },
    clearBase: function () {
      this.base = null;
      this.serverUpdatedAt = "";
      try { localStorage.removeItem(BASE_KEY); } catch (e) { /* ignore */ }
    },
    hasPendingChanges: function () {
      if (!this.base) return false;
      return !sameJSON(Store.data, this.base);
    },

    // ---------------------------------------------------------- 서버 읽기/쓰기
    fetchRemote: function () {
      return fetch(this.endpoint("planner_docs?id=eq." + DOC_ID + "&select=data,updated_at"), {
        headers: this.headers(),
        cache: "no-store"
      }).then(function (r) {
        if (!r.ok) return r.text().then(function (t) {
          var e = new Error(t || ("HTTP " + r.status));
          e.status = r.status;
          throw e;
        });
        return r.json();
      }).then(function (rows) {
        return (Array.isArray(rows) && rows.length) ? rows[0] : null;
      });
    },
    request: function (method, path, body) {
      var opt = {
        method: method,
        headers: Object.assign(this.headers(), { Prefer: "return=representation" }),
        cache: "no-store"
      };
      if (body !== undefined) opt.body = JSON.stringify(body);
      return fetch(this.endpoint(path), opt).then(function (r) {
        if (!r.ok) return r.text().then(function (t) {
          var e = new Error(t || ("HTTP " + r.status));
          e.status = r.status;
          throw e;
        });
        if (r.status === 204) return [];
        return r.json().catch(function () { return []; });
      });
    },
    writeLocal: function (d) {
      try { localStorage.setItem(DATA_KEY, JSON.stringify(d)); } catch (e) { /* ignore */ }
    },
    /** 서버 자료를 그대로 이 브라우저의 자료로 삼는다 (기준도 함께 갱신) */
    adopt: function (remote, stamp) {
      var d = normalizeData(clone(remote));
      Store.data = d;
      Store.lastSavedAt = new Date();
      this.writeLocal(d);
      this.saveBase(d, stamp);
      this.dirty = false;
      this.lastRemote = stamp;
      Store.emit("remote");
    },
    reportError: function (err) {
      var msg = String(err && err.message ? err.message : err).slice(0, 300);
      this.lastError = msg;
      this.lastErrorCode = errorCode(msg);
      Store.emit("cloud");
    },

    // ---------------------------------------------------------- 자동 맞추기(pull)
    pull: function (initial) {
      var self = this;
      if (!this.config || this.busy || this.pushing) return Promise.resolve();
      this.busy = true;
      return this.fetchRemote().then(function (row) {
        if (!row) {
          // 표는 있으나 이 문서가 없음 → 지금 자료를 새로 올린다
          self.busy = false;
          self.dirty = true;
          return self.push();
        }
        var remote = row.data, stamp = row.updated_at || "";
        if (!remote || !Array.isArray(remote.items)) { self.busy = false; return; }
        self.lastError = "";
        self.lastErrorCode = "";

        var pending = self.hasPendingChanges();
        if (!self.base || !pending) {
          // 처음 맞추는 경우이거나, 이 브라우저에 아직 못 올린 변경이 없을 때 → 서버 자료를 따른다
          if (!sameJSON(remote, Store.data)) self.adopt(remote, stamp);
          else { self.saveBase(normalizeData(clone(remote)), stamp); self.dirty = false; }
          self.busy = false;
          return;
        }
        // 내가 입력한 변경 + 다른 선생님의 변경 → 항목별로 합친 뒤 저장
        var merged = normalizeData(mergeData(self.base, Store.data, remote));
        self.saveBase(remote, stamp);     // 기준은 방금 받은 서버 상태
        self.dirty = true;
        if (!sameJSON(merged, Store.data)) {
          Store.data = merged;
          self.writeLocal(merged);
          Store.emit("remote");
        }
        self.busy = false;
        self.schedulePush(150);
      }).catch(function (err) {
        self.busy = false;
        self.reportError(err);
      });
    },
    schedulePush: function (ms) {
      var self = this;
      clearTimeout(this._pushTimer);
      this._pushTimer = setTimeout(function () { self.push(); }, ms == null ? 900 : ms);
    },
    markDirty: function () {
      if (!this.config) return;
      this.dirty = true;
      this.schedulePush(900);
    },

    // ---------------------------------------------------------- 저장(push)
    // 1) 서버 최신 자료를 읽어 2) 항목별로 합치고 3) updated_at이 그대로일 때만 PATCH
    //    그 사이 누가 먼저 저장해 0건이 바뀌면 다시 읽어 재병합 (최대 5회)
    push: function () {
      var self = this;
      if (!this.config) return Promise.resolve();
      if (this.pushing) { this.pushAgain = true; return Promise.resolve(); }
      this.pushing = true;
      this.pushAgain = false;
      var attempt = 0;

      function insert() {
        var data = normalizeData(clone(Store.data));
        var now = new Date().toISOString();
        var localAtInsert = clone(Store.data);
        return self.request("POST", "planner_docs", [{ id: DOC_ID, data: data, updated_at: now }])
          .then(function (rows) {
            if (!Array.isArray(rows) || !rows.length) throw new Error("저장 결과를 받지 못했습니다");
            return self.finish(data, rows[0].updated_at || now, localAtInsert);
          }, function (err) {
            // 같은 순간에 다른 사람이 먼저 만들었을 수 있다 → 다시 읽어 병합
            if (err && (err.status === 400 || err.status === 409) && attempt < self.retryMax) return step();
            throw err;
          });
      }

      function step() {
        attempt++;
        return self.fetchRemote().then(function (row) {
          if (!row) return insert();
          var remote = row.data, stamp = row.updated_at || "";
          if (!remote || !Array.isArray(remote.items)) throw new Error("서버 자료 형식 오류");
          if (!self.base) {
            // 기준이 없으면 서버 자료를 기준으로 삼는다 (처음 동기화)
            self.adopt(remote, stamp);
            self.pushing = false;
            return;
          }
          var localAtPush = clone(Store.data);
          var merged = normalizeData(mergeData(self.base, localAtPush, remote));
          if (sameJSON(merged, remote)) {
            // 바뀐 것이 없으면 헛되이 쓰지 않는다 (다른 선생님의 충돌만 늘어남)
            return self.finish(remote, stamp, localAtPush);
          }
          var now = new Date().toISOString();
          return self.request("PATCH",
            "planner_docs?id=eq." + DOC_ID + "&updated_at=eq." + encodeURIComponent(stamp),
            { data: merged, updated_at: now }
          ).then(function (rows) {
            if (!Array.isArray(rows) || !rows.length) {
              // 그 몇 밀리초 사이에 다른 선생님이 먼저 저장함 → 최신 자료로 다시 병합
              if (attempt < self.retryMax) return step();
              throw new Error("동시 편집 충돌이 계속되어 저장하지 못했습니다");
            }
            return self.finish(merged, rows[0].updated_at || now, localAtPush);
          });
        });
      }

      return step().catch(function (err) {
        self.pushing = false;
        self.dirty = true;
        self.reportError(err);
        self.schedulePush(5000);   // 잠시 뒤 자동으로 다시 시도
      });
    },
    /** 저장 성공: 서버에 올라간 자료를 기준으로 삼고, 저장 중에 더 입력한 내용은 위에 얹는다 */
    finish: function (savedData, stamp, localAtPush) {
      var saved = normalizeData(clone(savedData));
      var local = normalizeData(clone(Store.data));
      var d = saved;
      if (localAtPush && !sameJSON(local, localAtPush)) {
        d = normalizeData(mergeData(localAtPush, local, saved));
      }
      Store.data = d;
      Store.lastSavedAt = new Date();
      this.writeLocal(d);
      this.saveBase(saved, stamp);
      var again = this.pushAgain;
      this.pushAgain = false;
      this.pushing = false;
      if (sameJSON(d, saved)) this.dirty = false;
      this.lastError = "";
      this.lastErrorCode = "";
      Store.emit("saved");
      Store.emit("cloud");
      if (!sameJSON(d, saved)) this.schedulePush(200);
      else if (again) this.schedulePush(50);
    }
  };

  // ------------------------------------------------------------ id
  function uid(prefix) {
    return (prefix || "i") + Date.now().toString(36).slice(-5) + Math.random().toString(36).slice(2, 6);
  }

  global.KKUM = {
    DEPTS: DEPTS, DEPT_NAME: DEPT_NAME, GRADES: GRADES, WEEK_ROWS: WEEK_ROWS,
    KINDS: KINDS, PERIODS: PERIODS, WD: WD, HOLIDAYS: HOLIDAYS, DOC_ID: DOC_ID,
    pad: pad, ymd: ymd, parseDate: parseDate, todayStr: todayStr,
    monthLabel: monthLabel, shortMonthLabel: shortMonthLabel, prevYm: prevYm, nextYm: nextYm,
    daysInMonth: daysInMonth, weekday: weekday, spanDays: spanDays, markDays: markDays,
    datePrefix: datePrefix, shortSpan: shortSpan, dispTitle: dispTitle, calShort: calShort,
    esc: esc, bulletText: bulletText, weeksOf: weeksOf, uid: uid, clone: clone,
    cmpItems: cmpItems, sortByDate: sortByDate,
    seedData: seedData, emptyData: emptyData,
    mergeData: mergeData, normalizeData: normalizeData, sameJSON: sameJSON,
    carryOverEval: carryOverEval,
    Store: Store, Cloud: Cloud, loadUI: loadUI, saveUI: saveUI
  };
})(window);
