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
    normalize: function () {
      var d = this.data;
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
    },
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

  var Cloud = {
    DEFAULT: DEFAULT_CLOUD,
    config: null,
    isDefault: false,
    dirty: false,
    lastRemote: null,
    lastError: "",
    lastErrorCode: "",
    timer: null,
    busy: false,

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
    markDirty: function () {
      var self = this;
      if (!this.config) return;
      this.dirty = true;
      clearTimeout(this._t);
      this._t = setTimeout(function () { self.push(); }, 900);
    },
    pull: function (initial) {
      var self = this;
      if (!this.config || this.busy) return Promise.resolve();
      this.busy = true;
      var url = this.endpoint("planner_docs?id=eq." + DOC_ID + "&select=data,updated_at");
      return fetch(url, { headers: this.headers() })
        .then(function (r) {
          if (!r.ok) return r.text().then(function (t) { throw new Error(t || ("HTTP " + r.status)); });
          return r.json();
        })
        .then(function (rows) {
          self.lastError = "";
          self.lastErrorCode = "";
          if (!Array.isArray(rows) || !rows.length) {
            // 표는 있으나 자료가 없음 → 현재 자료를 올린다
            self.dirty = true;
            self.push();
            return;
          }
          var row = rows[0];
          var stamp = row.updated_at || "";
          if (initial || (!self.dirty && stamp && stamp !== self.lastRemote)) {
            if (row.data && Array.isArray(row.data.items)) {
              var incoming = JSON.stringify(row.data);
              if (incoming !== JSON.stringify(Store.data)) {
                Store.data = row.data;
                Store.normalize();
                try { localStorage.setItem(DATA_KEY, incoming); } catch (e) { /* ignore */ }
                Store.emit("remote");
              }
            }
            self.lastRemote = stamp;
          } else if (!self.lastRemote) {
            self.lastRemote = stamp;
          }
        })
        .catch(function (err) {
          var msg = String(err && err.message ? err.message : err).slice(0, 300);
          self.lastError = msg;
          self.lastErrorCode = errorCode(msg);
          Store.emit("cloud");
        })
        .then(function () { self.busy = false; });
    },
    push: function () {
      var self = this;
      if (!this.config) return Promise.resolve();
      var body = [{ id: DOC_ID, data: Store.data, updated_at: new Date().toISOString() }];
      return fetch(this.endpoint("planner_docs?on_conflict=id"), {
        method: "POST",
        headers: Object.assign(this.headers(), { Prefer: "resolution=merge-duplicates,return=minimal" }),
        body: JSON.stringify(body)
      }).then(function (r) {
        if (!r.ok) return r.text().then(function (t) { throw new Error(t || ("HTTP " + r.status)); });
        self.dirty = false;
        self.lastRemote = body[0].updated_at;
        self.lastError = "";
        self.lastErrorCode = "";
        Store.emit("cloud");
      }).catch(function (err) {
        var msg = String(err && err.message ? err.message : err).slice(0, 300);
        self.lastError = msg;
        self.lastErrorCode = errorCode(msg);
        Store.emit("cloud");
      });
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
    Store: Store, Cloud: Cloud, loadUI: loadUI, saveUI: saveUI
  };
})(window);
