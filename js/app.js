/* 화면 동작 */
(function (global) {
  "use strict";
  var K = global.KKUM, V = global.KKUM_VIEWS;
  var S = K.Store;

  // 이 브라우저에 저장해 둔 자료를 먼저 불러온다
  S.load();

  var ui = K.loadUI();
  var state = {
    tab: ui.tab || "dept",
    month: ui.month || "",
    week: ui.week || 1
  };
  if (!state.month || S.data.months.indexOf(state.month) < 0) {
    state.month = S.data.months[S.data.months.length - 1] || "2026-12";
  }
  if (S.data.months.indexOf(state.month) < 0) S.month(state.month);

  // ------------------------------------------------------------ 유틸
  function $(sel, root) { return (root || document).querySelector(sel); }
  function $$(sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); }
  var toastTimer = null;
  function toast(msg, isErr) {
    var el = $("#toast");
    el.textContent = msg;
    el.className = "toast show" + (isErr ? " err" : "");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { el.className = "toast"; }, 2600);
  }
  function saveUI() {
    K.saveUI({ tab: state.tab, month: state.month, week: state.week });
  }
  function download(filename, blob) {
    var url = URL.createObjectURL(blob);
    var a = document.createElement("a");
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    setTimeout(function () { URL.revokeObjectURL(url); a.remove(); }, 1500);
  }
  function safeName(s) { return String(s).replace(/[\\/:*?"<>|]+/g, " ").trim(); }

  // ------------------------------------------------------------ 렌더
  function render() {
    if (S.data.months.indexOf(state.month) < 0) S.month(state.month);
    // 이 달을 처음 열면 직전 달 계획을 전월 평가로 채워 둔다 (두 번 다시 안 채움)
    var carried = S.ensureEval(state.month);
    if (carried > 0) toast(K.monthLabel(K.prevYm(state.month)) + " 계획 " + carried + "건을 전월 평가로 불러왔습니다");
    var root = $("#viewRoot");
    var html = "";
    if (state.tab === "dept") html = V.dept(state.month);
    else if (state.tab === "calendar") html = V.calendar(state.month);
    else if (state.tab === "daily") html = V.daily(state.month);
    else html = V.weekly(state.month, state.week);

    var empty = S.itemsFor(state.month).length === 0;
    root.innerHTML = (empty ? emptyBanner() : "") + html;

    // 헤더
    $("#monthLabel").textContent = K.monthLabel(state.month);
    $("#monthCount").textContent = "일정 " + S.itemsFor(state.month).length + "건";
    $$(".tab").forEach(function (b) { b.classList.toggle("is-active", b.dataset.tab === state.tab); });
    renderTools();
    V.autoSize(root);
    renderStatus();
  }

  function emptyBanner() {
    return '<div class="paper" style="padding:0;margin-bottom:14px;overflow:hidden">'
      + '<div class="empty-state" style="padding:28px"><div class="big">🗓️</div>'
      + "<h3>" + K.monthLabel(state.month) + "에는 아직 일정이 없습니다</h3>"
      + "<p>일정을 추가하면 네 가지 양식이 한 번에 채워집니다.</p>"
      + '<button class="btn btn-primary" data-act="add">＋ 일정 입력</button></div></div>';
  }

  function renderTools() {
    var tools = $("#viewTools");
    var monthName = state.month.replace("-", "") + "_" + K.monthLabel(state.month).replace(/ /g, "");
    var btn = (state.tab === "dept" ? '<button class="btn btn-sm" data-act="carry" title="직전 달 당월 계획을 이 달 전월 평가로 다시 불러옵니다">전월 계획 불러오기</button>' : "")
      + '<button class="btn btn-sm" data-act="hwpx">한글(.hwpx) 다운로드</button>'
      + '<button class="btn btn-sm" data-act="print">인쇄 / PDF</button>';
    tools.innerHTML = btn;
  }

  function renderStatus() {
    $("#storageStatus").textContent = S.lastSavedAt
      ? "브라우저에 자동 저장됨 (" + S.lastSavedAt.toLocaleTimeString("ko-KR", { hour: "2-digit", minute: "2-digit" }) + ")"
      : "이 브라우저에 자동 저장됩니다";
    var el = $("#syncStatus");
    var c = K.Cloud;
    if (!c.config) {
      el.textContent = "공용 DB 연결 안 됨";
      el.style.color = "";
    } else if (c.lastErrorCode === "NO_TABLE") {
      el.textContent = "공용 DB 표 없음 · 설정 확인";
      el.style.color = "#a1382a";
    } else if (c.lastErrorCode === "NO_GRANT") {
      el.textContent = "공용 DB 권한 없음 · 설정 확인";
      el.style.color = "#a1382a";
    } else if (c.lastError) {
      el.textContent = "공용 DB 오류 · 설정 확인";
      el.style.color = "#a1382a";
    } else {
      el.textContent = c.isDefault
        ? "공용 DB 공유 중 · 원내 공용"
        : "공용 DB 공유 중 · " + (c.config.url || "").replace(/^https?:\/\//, "").split(".")[0];
      el.style.color = "#2f6b4f";
    }
  }

  // ------------------------------------------------------------ 모달 기본
  var modalStack = [];
  function openModal(node) {
    var back = document.createElement("div");
    back.className = "modal-backdrop";
    back.innerHTML = node;
    document.body.appendChild(back);
    syncSeg(back);
    modalStack.push(back);
    back.addEventListener("mousedown", function (e) {
      if (e.target === back) closeModal();
    });
    document.addEventListener("keydown", escClose);
    return back;
  }
  function escClose(e) { if (e.key === "Escape") closeModal(); }
  function closeModal() {
    var back = modalStack.pop();
    if (back) back.remove();
    if (!modalStack.length) activeList = null;
    if (!modalStack.length) document.removeEventListener("keydown", escClose);
  }

  // ------------------------------------------------------------ 일정 입력
  function itemForm(item) {
    var isNew = !item;
    var it = item ? K.clone(item) : {
      id: "", month: state.month, dept: "gyomu", kind: "event", period: "plan",
      start: state.month + "-01", end: state.month + "-01", undated: false,
      time: "", place: "", title: "", target: "", owner: "", cal: true
    };
    var months = S.data.months.slice();
    if (months.indexOf(it.month) < 0) months.push(it.month);
    months.sort();

    var opts = months.map(function (m) {
      return '<option value="' + m + '"' + (m === it.month ? " selected" : "") + ">" + K.monthLabel(m) + "</option>";
    }).join("");
    var deptOpts = K.DEPTS.map(function (d) {
      return '<option value="' + d.id + '"' + (d.id === it.dept ? " selected" : "") + ">" + d.name + "</option>";
    }).join("");

    function seg(name, map, current) {
      return '<div class="seg">' + Object.keys(map).map(function (k) {
        return '<label><input type="radio" name="' + name + '" value="' + k + '"'
          + (k === current ? " checked" : "") + ">" + map[k] + "</label>";
      }).join("") + "</div>";
    }

    return '<div class="modal" role="dialog" aria-modal="true" aria-label="일정 입력">'
      + '<div class="modal-head"><h3>' + (isNew ? "일정 입력" : "일정 수정") + '</h3>'
      + '<button class="icon-btn x" data-act="close" aria-label="닫기">×</button></div>'
      + '<form id="itemForm" class="modal-body">'
      + '<div class="grid-3"><div class="field"><label>기준 월</label><select name="month">' + opts + "</select></div>"
      + '<div class="field"><label>부서 / 학년 / 실</label><select name="dept">' + deptOpts + "</select></div>"
      + '<div class="field"><label>항목 유형</label>' + seg("kind", K.KINDS, it.kind) + "</div></div>"
      + '<div class="field"><label>회기 구분</label>' + seg("period", K.PERIODS, it.period) + "</div>"
      + '<div class="field"><label>날짜 <span class="hint">기간 일정은 종료일까지</span></label>'
      + '<div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap">'
      + '<input type="date" name="start" value="' + (it.start || "") + '">'
      + '<span class="muted">~</span>'
      + '<input type="date" name="end" value="' + (it.end || it.start || "") + '">'
      + '<label class="check" style="margin-left:6px"><input type="checkbox" name="undated"' + (it.undated ? " checked" : "") + "> 날짜 미정</label>"
      + "</div></div>"
      + '<div class="grid-2"><div class="field"><label>시간 <span class="hint">예: 09:30~11:50</span></label>'
      + '<input type="text" name="time" value="' + K.esc(it.time || "") + '" placeholder="09:30~11:50"></div>'
      + '<div class="field"><label>장소</label><input type="text" name="place" value="' + K.esc(it.place || "") + '" placeholder="3층홀"></div></div>'
      + '<div class="field"><label>제목(내용)</label><input type="text" name="title" required value="' + K.esc(it.title || "") + '" placeholder="예: 1학년 겨울왕국 놀이"></div>'
      + '<div class="grid-2"><div class="field"><label>대상</label><input type="text" name="target" value="' + K.esc(it.target || "") + '" placeholder="전교직원, 1학년, 학부모"></div>'
      + '<div class="field"><label>담당자</label><input type="text" name="owner" value="' + K.esc(it.owner || "") + '" placeholder="서정림"></div></div>'
      + '<label class="check"><input type="checkbox" name="cal"' + (it.cal ? " checked" : "") + "> 월중 행사표(달력·일자표)에 표시</label>"
      + '<input type="hidden" name="id" value="' + K.esc(it.id || "") + '">'
      + "</form>"
      + '<div class="modal-foot">'
      + (isNew ? "" : '<button class="btn btn-danger left" data-act="delete">삭제</button>')
      + '<button class="btn" data-act="close">취소</button>'
      + '<button class="btn btn-primary" data-act="save">저장</button></div>'
      + "</div>";
  }

  function openItem(id) {
    var item = id ? S.data.items.filter(function (x) { return x.id === id; })[0] : null;
    openModal(itemForm(item));
  }

  function saveForm() {
    var f = $("#itemForm");
    if (!f) return;
    var fd = new FormData(f);
    var title = (fd.get("title") || "").toString().trim();
    if (!title) { toast("제목을 입력해 주세요", true); f.querySelector('[name=title]').focus(); return; }
    var undated = !!fd.get("undated");
    var start = (fd.get("start") || "").toString();
    var end = (fd.get("end") || "").toString();
    if (!undated && !start) { toast("날짜를 선택하거나 '날짜 미정'을 체크해 주세요", true); return; }
    if (!undated && end && end < start) { var t = start; start = end; end = t; }
    var item = {
      id: (fd.get("id") || "").toString() || K.uid("it"),
      month: (fd.get("month") || state.month).toString(),
      dept: (fd.get("dept") || "gyomu").toString(),
      kind: (fd.get("kind") || "event").toString(),
      period: (fd.get("period") || "plan").toString(),
      start: undated ? null : start,
      end: undated ? null : (end || start),
      undated: undated,
      time: (fd.get("time") || "").toString().trim(),
      place: (fd.get("place") || "").toString().trim(),
      title: title,
      target: (fd.get("target") || "").toString().trim(),
      owner: (fd.get("owner") || "").toString().trim(),
      cal: !!fd.get("cal"),
      updatedAt: new Date().toISOString()
    };
    if (item.kind === "doc" && item.cal === undefined) item.cal = false;
    S.upsert(item);
    state.month = item.month;
    saveUI();
    closeModal();
    render();
    refreshList();
    toast(item.period === "eval" ? "전월 평가에 저장했습니다" : "일정을 저장했습니다");
  }

  // ------------------------------------------------------------ 목록 편집
  var activeList = null;
  function openList() {
    var listState = { period: "all", dept: "all", q: "" };
    openModal(listModal(listState));
    bindList(listState);
    activeList = listState;
  }
  function refreshList() {
    var box = $("#listRows");
    if (box && activeList) box.innerHTML = listRows(activeList);
  }

  function listRows(listState) {
    var rows = S.itemsFor(state.month).filter(function (it) {
      if (listState.period !== "all" && it.period !== listState.period) return false;
      if (listState.dept !== "all" && it.dept !== listState.dept) return false;
      if (listState.q) {
        var hay = (it.title + " " + (it.owner || "") + " " + (it.target || "") + " " + (it.place || "")).toLowerCase();
        if (hay.indexOf(listState.q.toLowerCase()) < 0) return false;
      }
      return true;
    });
    rows.sort(function (a, b) {
      if (a.period !== b.period) return a.period === "eval" ? -1 : 1;
      return (a.start || "9999") < (b.start || "9999") ? -1 : 1;
    });
    if (!rows.length) {
      return '<div class="empty-state" style="padding:30px"><div class="big">📝</div>'
        + "<h3>조건에 맞는 일정이 없습니다</h3><p>필터를 바꾸거나 새 일정을 추가해 보세요.</p></div>";
    }
    return rows.map(function (it) {
      var dateTxt = it.undated ? "날짜 미정" : (it.start + (it.end && it.end !== it.start ? " ~ " + it.end : ""));
      return '<div class="item-row">'
        + '<span class="badge ' + (it.period === "eval" ? "b-eval" : "b-plan") + '">' + K.PERIODS[it.period] + "</span>"
        + '<span class="badge">' + K.DEPT_NAME[it.dept] + "</span>"
        + '<div class="t"><b>' + K.esc(it.title) + "</b><small>" + K.esc(dateTxt)
        + (it.time ? " · " + K.esc(it.time) : "") + (it.place ? " · " + K.esc(it.place) : "")
        + (it.owner ? " · " + K.esc(it.owner) : "")
        + (it.cal ? " · 행사표 표시" : "") + "</small></div>"
        + '<div class="acts"><button class="btn btn-sm" data-edit="' + it.id + '">수정</button>'
        + '<button class="btn btn-sm btn-danger" data-del="' + it.id + '">삭제</button></div>'
        + "</div>";
    }).join("");
  }

  function listModal(listState) {
    var deptOpts = '<option value="all">전체 부서</option>' + K.DEPTS.map(function (d) {
      return '<option value="' + d.id + '">' + d.name + "</option>";
    }).join("");
    return '<div class="modal wide" role="dialog" aria-modal="true" aria-label="일정 목록">'
      + '<div class="modal-head"><h3>' + K.monthLabel(state.month) + ' 일정 목록</h3>'
      + '<button class="btn btn-primary btn-sm" data-act="add" style="margin-left:auto">＋ 새 일정</button>'
      + '<button class="icon-btn x" data-act="close" aria-label="닫기">×</button></div>'
      + '<div class="modal-body">'
      + '<div class="list-filters">'
      + '<select id="fPeriod"><option value="all">전체 회기</option><option value="plan">당월 계획</option><option value="eval">전월 평가</option></select>'
      + '<select id="fDept">' + deptOpts + "</select>"
      + '<input type="search" id="fQ" placeholder="제목·담당자 검색" style="flex:1;min-width:160px">'
      + "</div>"
      + '<div class="item-rows" id="listRows">' + listRows(listState) + "</div>"
      + "</div></div>";
  }

  function bindList(listState) {
    function refresh() {
      var box = $("#listRows");
      if (box) box.innerHTML = listRows(listState);
    }
    var p = $("#fPeriod"), d = $("#fDept"), q = $("#fQ");
    if (p) p.onchange = function () { listState.period = p.value; refresh(); };
    if (d) d.onchange = function () { listState.dept = d.value; refresh(); };
    if (q) q.oninput = function () { listState.q = q.value; refresh(); };
  }

  // ------------------------------------------------------------ 월 선택
  function openMonthPicker() {
    var months = S.data.months.slice().sort().reverse();
    var next = K.nextYm(months[0] || state.month);
    var rows = months.map(function (m) {
      return '<button class="month-item' + (m === state.month ? " is-active" : "") + '" data-pick="' + m + '">'
        + K.monthLabel(m) + '<span class="n">' + S.itemsFor(m).length + "건</span></button>";
    }).join("");
    openModal('<div class="modal" role="dialog" aria-modal="true" aria-label="월 선택" style="width:min(420px,100%)">'
      + '<div class="modal-head"><h3>월 선택</h3><button class="icon-btn x" data-act="close" aria-label="닫기">×</button></div>'
      + '<div class="modal-body"><div class="month-list">' + rows + "</div>"
      + '<div style="margin-top:12px"><button class="btn btn-primary btn-sm" data-newmonth="' + next + '">＋ '
      + K.monthLabel(next) + " 추가하기</button></div></div></div>");
  }

  // ------------------------------------------------------------ 설정
  function openSettings() {
    var c = K.Cloud;
    var cfg = c.config || { url: "", key: "" };
    var connected = !!c.config;
    var status;
    if (!connected) {
      status = '<div class="status-line">지금은 이 브라우저에만 저장됩니다. 아래 <b>기본 공용 DB로 연결</b>을 누르면 다른 선생님과 자료를 함께 씁니다.</div>';
    } else if (c.lastErrorCode === "NO_TABLE") {
      status = '<div class="status-line err">연결은 되었지만 표(planner_docs)가 아직 없습니다. Supabase SQL Editor에서 아래 SQL을 한 번 실행해 주세요.</div>';
    } else if (c.lastErrorCode === "NO_GRANT") {
      status = '<div class="status-line err">표는 있는데 앱이 쓸 권한이 없습니다(permission denied). Supabase SQL Editor에서 아래 SQL의 <b>grant</b> 두 줄을 실행해 주세요.</div>';
    } else if (c.lastError) {
      status = '<div class="status-line err">연결됨 · 마지막 오류: ' + K.esc(c.lastError) + "</div>";
    } else {
      status = '<div class="status-line ok">공용 DB에 연결되어 있습니다. 다른 선생님과 같은 자료를 함께 씁니다.'
        + (c.isDefault ? " (원내 기본 DB)" : "") + "</div>";
    }

    openModal('<div class="modal" role="dialog" aria-modal="true" aria-label="설정">'
      + '<div class="modal-head"><h3>설정</h3><button class="icon-btn x" data-act="close" aria-label="닫기">×</button></div>'
      + '<div class="modal-body">'
      + "<h4 style='font-size:14px'>공용 DB (Supabase)</h4>"
      + '<p style="margin-top:6px">원내 공용 DB가 기본으로 들어 있어, 링크만 열면 자동으로 연결되어 여러 선생님이 같은 자료를 함께 씁니다. 다른 DB를 쓰려면 아래에 주소와 키를 넣으세요.</p>'
      + '<pre class="sql">create table if not exists planner_docs (\n  id text primary key,\n  data jsonb not null,\n  updated_at timestamptz default now()\n);\nalter table planner_docs enable row level security;\ndrop policy if exists "planner read" on planner_docs;\ndrop policy if exists "planner write" on planner_docs;\ndrop policy if exists "planner update" on planner_docs;\ncreate policy "planner read" on planner_docs for select using (true);\ncreate policy "planner write" on planner_docs for insert with check (true);\ncreate policy "planner update" on planner_docs for update using (true);\ngrant usage on schema public to anon;\ngrant select, insert, update on table public.planner_docs to anon;</pre>'
      + '<div class="field"><label>Project URL</label><input type="url" id="sbUrl" placeholder="https://xxxxxxxx.supabase.co" value="' + K.esc(cfg.url || "") + '"></div>'
      + '<div class="field"><label>anon public key</label><input type="password" id="sbKey" placeholder="eyJhbGciOi..." value="' + K.esc(cfg.key || "") + '"></div>'
      + '<div style="display:flex;gap:8px;margin-bottom:10px;flex-wrap:wrap"><button class="btn btn-primary btn-sm" data-act="connect">연결하기</button>'
      + (connected
        ? '<button class="btn btn-sm" data-act="disconnect">연결 해제</button>'
        : '<button class="btn btn-sm" data-act="connect-default">기본 공용 DB로 연결</button>')
      + "</div>" + status
      + '<div class="settings-section"><h4>자료 백업 / 복원</h4>'
      + '<p>JSON 파일로 내려받아 두면 다른 기기에서 그대로 불러올 수 있습니다.</p>'
      + '<div style="display:flex;gap:8px;flex-wrap:wrap">'
      + '<button class="btn btn-sm" data-act="export">JSON 내보내기</button>'
      + '<button class="btn btn-sm" data-act="import">JSON 불러오기</button>'
      + '<button class="btn btn-sm btn-danger" data-act="reset">예시(12월) 자료로 되돌리기</button>'
      + '<input type="file" id="importFile" accept="application/json,.json" class="hidden">'
      + "</div></div>"
      + '<div class="settings-section"><h4>한글 파일 · 인쇄</h4>'
      + '<p>상단의 <b>한글(.hwpx) 다운로드</b>는 지금 보고 있는 양식을 한컴오피스에서 바로 열 수 있는 파일로 만들어 줍니다. '
      + '<b>인쇄 / PDF</b>는 A4 가로에 맞춰 인쇄합니다.</p></div>'
      + '<div class="settings-section"><h4>앱 정보</h4>'
      + '<p>인천송도꿈유치원 업무·행사 통합관리 · 버전 1.0<br>'
      + "자료는 이 브라우저(localStorage)에 자동 저장되며, 공용 DB를 연결하면 여러 기기에서 공유됩니다.</p></div>"
      + "</div></div>");
  }

  // ------------------------------------------------------------ 이벤트
  document.addEventListener("click", function (e) {
    var t = e.target.closest("[data-act],[data-edit],[data-del],[data-tab],[data-week],[data-pick],[data-newmonth]");
    if (!t) return;

    if (t.dataset.tab) {
      state.tab = t.dataset.tab; saveUI(); render();
      return;
    }
    if (t.dataset.pick) {
      state.month = t.dataset.pick; S.month(state.month); S.save(); saveUI(); closeModal(); render();
      return;
    }
    if (t.dataset.newmonth) {
      state.month = t.dataset.newmonth; S.month(state.month); S.saveNow(); saveUI(); closeModal(); render();
      toast(K.monthLabel(state.month) + "을(를) 추가했습니다");
      return;
    }
    if (t.dataset.week) {
      state.week = +t.dataset.week; saveUI(); render();
      return;
    }
    if (t.dataset.edit) {
      openItem(t.dataset.edit);
      return;
    }
    if (t.dataset.del) {
      if (confirm("이 일정을 삭제할까요?")) {
        S.remove(t.dataset.del);
        refreshList();
        render();
        toast("삭제했습니다");
      }
      return;
    }

    var act = t.dataset.act;
    if (act === "add") { openItem(null); return; }
    if (act === "close") { closeModal(); return; }
    if (act === "save") { saveForm(); return; }
    if (act === "delete") {
      var id = $("#itemForm") && $("#itemForm").id;
      var hidden = $("#itemForm [name=id]");
      if (hidden && hidden.value && confirm("이 일정을 삭제할까요?")) {
        S.remove(hidden.value);
        closeModal(); render(); toast("삭제했습니다");
      }
      return;
    }
    if (act === "carry") {
      var added = S.ensureEval(state.month, true);
      render();
      toast(added > 0
        ? K.monthLabel(K.prevYm(state.month)) + " 계획 " + added + "건을 전월 평가로 불러왔습니다"
        : "새로 불러올 전월 계획이 없습니다");
      return;
    }
    if (act === "print") { window.print(); return; }
    if (act === "hwpx") { exportHwpx(); return; }
    if (act === "connect") {
      var url = ($("#sbUrl") || {}).value || "";
      var key = ($("#sbKey") || {}).value || "";
      if (!/^https?:\/\//.test(url) || !key) { toast("주소와 anon 키를 확인해 주세요", true); return; }
      toast("공용 DB에 연결하는 중…");
      K.Cloud.setConfig(url, key).then(function () {
        closeModal(); render();
        setTimeout(openSettings, 600);
      });
      return;
    }
    if (act === "connect-default") {
      toast("공용 DB에 연결하는 중…");
      K.Cloud.useDefault().then(function () {
        closeModal(); render();
        setTimeout(openSettings, 600);
      });
      return;
    }
    if (act === "disconnect") {
      K.Cloud.clearConfig(); closeModal(); render();
      toast("공용 DB 연결을 해제했습니다");
      return;
    }
    if (act === "export") {
      var blob = new Blob([JSON.stringify(S.data, null, 2)], { type: "application/json" });
      download("송도꿈_업무행사_" + state.month + ".json", blob);
      return;
    }
    if (act === "import") {
      var f = $("#importFile");
      if (f) f.click();
      return;
    }
    if (act === "reset") {
      if (confirm("지금 자료를 지우고 예시(2026년 12월) 자료로 되돌릴까요?")) {
        S.resetSeed(); state.month = "2026-12"; closeModal(); render();
        toast("예시 자료로 되돌렸습니다");
      }
      return;
    }
    if (act === "wsave") { saveWeeklyNote(); return; }
  });

  document.addEventListener("change", function (e) {
    var el = e.target;
    if (el.id === "importFile" && el.files && el.files[0]) {
      var fr = new FileReader();
      fr.onload = function () {
        try {
          S.importJson(JSON.parse(fr.result));
          state.month = S.data.months[S.data.months.length - 1] || state.month;
          closeModal(); render();
          toast("자료를 불러왔습니다");
        } catch (err) {
          toast("불러오지 못했습니다: " + err.message, true);
        }
      };
      fr.readAsText(el.files[0], "utf-8");
      return;
    }
    if (el.type === "radio" && el.name === "kind") {
      var form0 = el.closest("form");
      if (form0) {
        var calBox = form0.querySelector('[name=cal]');
        if (calBox && el.value === "doc") calBox.checked = false;
        if (calBox && el.value !== "doc" && !calBox.dataset.touched) calBox.checked = true;
      }
    }
    if (el.type === "checkbox" && el.name === "undated") {
      var form = el.closest("form");
      if (form) {
        form.querySelectorAll('[name=start],[name=end]').forEach(function (i) {
          i.disabled = el.checked;
          i.style.opacity = el.checked ? .45 : 1;
        });
      }
    }
  });

  // 선택 버튼 표시(구형 브라우저 대비)
  function syncSeg(root) {
    Array.prototype.forEach.call((root || document).querySelectorAll(".seg label"), function (lab) {
      var input = lab.querySelector("input");
      if (input) lab.classList.toggle("is-on", input.checked);
    });
  }
  document.addEventListener("click", function (e) {
    var lab = e.target.closest && e.target.closest(".seg label");
    if (lab) setTimeout(function () { syncSeg(lab.closest("form") || document); }, 0);
  });

  // 메모 입력 자동 저장
  var noteTimer = null;
  document.addEventListener("input", function (e) {
    var el = e.target;
    if (el && el.tagName === "TEXTAREA" && el.dataset.note) {
      el.style.height = "auto";
      el.style.height = Math.max(el.scrollHeight + 2, 40) + "px";
      var ym = el.dataset.month || state.month;
      var key = el.dataset.note;
      var meta = S.month(ym);
      var text = el.value;
      if (key === "notice" || key === "weeklyNote") {
        meta[key] = text.split("\n").map(function (s) { return s.trim(); }).filter(Boolean);
        if (key === "notice") meta.weeklyNote = meta.notice.slice();
      } else {
        meta[key] = text;
      }
      clearTimeout(noteTimer);
      noteTimer = setTimeout(function () { S.save(); renderStatus(); }, 500);
    }
  });

  // ------------------------------------------------------------ 한글 파일
  function exportHwpx() {
    if (!global.KKUM_HWPX) { toast("한글 파일 모듈을 불러오지 못했습니다", true); return; }
    var label = { dept: "부서별협의자료", calendar: "월중행사_달력", daily: "월중행사_일자표", weekly: "주간업무알림" }[state.tab];
    toast("한글 파일을 만드는 중…");
    global.KKUM_HWPX.build(state.tab, state.month, state.week)
      .then(function (blob) {
        var name = safeName("송도꿈_" + K.monthLabel(state.month) + "_" + label
          + (state.tab === "weekly" ? "_" + state.week + "주" : "")) + ".hwpx";
        download(name, blob);
        toast("한글 파일을 내려받았습니다");
      })
      .catch(function (err) {
        console.error(err);
        toast("한글 파일 생성 실패: " + err.message, true);
      });
  }

  // ------------------------------------------------------------ 시작
  $("#monthPick").onclick = openMonthPicker;
  $("#monthPick").onkeydown = function (e) {
    if (e.key === "Enter" || e.key === " ") { e.preventDefault(); openMonthPicker(); }
  };
  $("#prevMonth").onclick = function () {
    state.month = K.prevYm(state.month);
    S.month(state.month); S.save(); saveUI(); render();
  };
  $("#nextMonth").onclick = function () {
    state.month = K.nextYm(state.month);
    S.month(state.month); S.save(); saveUI(); render();
  };
  $("#addItem").onclick = function () { openItem(null); };
  $("#openList").onclick = openList;
  $("#openSettings").onclick = openSettings;

  S.on(function (reason) {
    if (reason === "items") render();
    if (reason === "remote") {
      var ae = document.activeElement;
      var typing = ae && (ae.tagName === "TEXTAREA" || ae.tagName === "INPUT");
      if (!typing) render();
    }
    if (reason === "saved" || reason === "cloud") renderStatus();
  });

  // 폼에서 Enter를 눌러도 저장되도록
  document.addEventListener("submit", function (e) {
    if (e.target && e.target.id === "itemForm") { e.preventDefault(); saveForm(); }
  });
  K.Cloud.init();
  render();
  setTimeout(renderStatus, 400);

  global.App = { render: render, toast: toast, openItem: openItem };
})(window);
