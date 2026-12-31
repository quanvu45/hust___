(() => {
  'use strict';

  const STORAGE_KEY = 'hust-master-tracker-v1';
  const SYNC_CFG_KEY = 'hust-master-sync-cfg';
  const THEME_KEY = 'hust-master-theme';
  const GIST_FILENAME = 'hust-master-tracker-data.json';

  const GROUP_LABELS = {
    chung: 'Kiến thức chung',
    nganh_rong: 'Ngành rộng',
    bat_buoc: 'Ngành bắt buộc',
    tu_chon: 'Tự chọn chuyên ngành (N)',
    module_dt: 'Mô-đun Kỹ thuật Điện tử (M)',
    module_mt: 'Mô-đun Kỹ thuật Máy tính (M)',
    luan_van: 'Luận văn thạc sĩ',
    bo_sung: 'Học bổ sung / Khác'
  };

  const GROUP_ORDER = [
    'chung', 'nganh_rong', 'bat_buoc', 'tu_chon',
    'module_dt', 'module_mt', 'luan_van', 'bo_sung'
  ];

  const STATUS_LABELS = {
    planned: 'Chưa học',
    studying: 'Đang học',
    passed: 'Đã qua',
    exempted: 'Được miễn',
    extra: 'Học bổ sung',
    skipped: 'Không chọn'
  };

  // Default 24 HUST Electronic Engineering Master's courses from user's file
  function getDefaultCourses() {
    return [
      { id: 'SS6010', code: 'SS6010', name: 'Triết học', tc: 3, tchp: 3, group: 'chung', status: 'planned', sem: '', weight: 0.3, qt: null, ck: null, whatif: false, note: '' },
      { id: 'FL6010', code: 'FL6010', name: 'Tiếng Anh (tự học)', tc: 0, tchp: 0, group: 'chung', status: 'planned', sem: '', weight: 0, qt: null, ck: null, whatif: false, note: 'Đạt chuẩn ngoại ngữ trước khi bảo vệ' },

      { id: 'ET4230', code: 'ET4230', name: 'Mạng máy tính', tc: 3, tchp: 3, group: 'nganh_rong', status: 'planned', sem: '', weight: 0.3, qt: null, ck: null, whatif: false, note: '' },
      { id: 'ET4291', code: 'ET4291', name: 'Hệ điều hành', tc: 3, tchp: 3, group: 'nganh_rong', status: 'planned', sem: '', weight: 0.3, qt: null, ck: null, whatif: false, note: '' },
      { id: 'DX6000', code: 'DX6000', name: 'Đồ án đề xuất', tc: 6, tchp: 6, group: 'nganh_rong', status: 'planned', sem: '', weight: 0, qt: null, ck: null, whatif: false, note: '' },

      { id: 'ET6500', code: 'ET6500', name: 'Phương pháp luận nghiên cứu khoa học', tc: 2, tchp: 2, group: 'bat_buoc', status: 'planned', sem: '', weight: 0.3, qt: null, ck: null, whatif: false, note: '' },
      { id: 'ET6530', code: 'ET6530', name: 'Thị giác máy tính', tc: 3, tchp: 3, group: 'bat_buoc', status: 'planned', sem: '', weight: 0.3, qt: null, ck: null, whatif: false, note: '' },
      { id: 'ET6472', code: 'ET6472', name: 'Trí tuệ nhân tạo và ứng dụng', tc: 3, tchp: 3, group: 'bat_buoc', status: 'planned', sem: '', weight: 0.3, qt: null, ck: null, whatif: false, note: '' },
      { id: 'ET6510', code: 'ET6510', name: 'Chuyên đề nghiên cứu 1', tc: 3, tchp: 3, group: 'bat_buoc', status: 'planned', sem: '', weight: 0, qt: null, ck: null, whatif: false, note: '' },
      { id: 'ET6520', code: 'ET6520', name: 'Chuyên đề nghiên cứu 2', tc: 3, tchp: 3, group: 'bat_buoc', status: 'planned', sem: '', weight: 0, qt: null, ck: null, whatif: false, note: '' },

      { id: 'ET6251', code: 'ET6251', name: 'Kiểm tra thiết kế phần cứng số', tc: 2, tchp: 2, group: 'tu_chon', status: 'planned', sem: '', weight: 0.3, qt: null, ck: null, whatif: false, note: '' },
      { id: 'ET6231', code: 'ET6231', name: 'Lập trình song song', tc: 2, tchp: 2, group: 'tu_chon', status: 'planned', sem: '', weight: 0.3, qt: null, ck: null, whatif: false, note: '' },
      { id: 'ET4700', code: 'ET4700', name: 'Mạng phức và ứng dụng', tc: 3, tchp: 3, group: 'tu_chon', status: 'skipped', sem: '', weight: 0.3, qt: null, ck: null, whatif: false, note: '' },
      { id: 'ET6021', code: 'ET6021', name: 'Xử lý tín hiệu số nâng cao', tc: 2, tchp: 2, group: 'tu_chon', status: 'skipped', sem: '', weight: 0.3, qt: null, ck: null, whatif: false, note: '' },

      // Module DT (12 TC)
      { id: 'ET4611', code: 'ET4611', name: 'Điện tử công suất', tc: 2, tchp: 2, group: 'module_dt', status: 'planned', sem: '', weight: 0.3, qt: null, ck: null, whatif: false, note: '' },
      { id: 'ET4031', code: 'ET4031', name: 'Thiết kế, tổng hợp hệ thống số', tc: 2, tchp: 2, group: 'module_dt', status: 'planned', sem: '', weight: 0.3, qt: null, ck: null, whatif: false, note: '' },
      { id: 'ET4340', code: 'ET4340', name: 'Thiết kế VLSI', tc: 3, tchp: 3, group: 'module_dt', status: 'planned', sem: '', weight: 0.3, qt: null, ck: null, whatif: false, note: '' },
      { id: 'ET4361', code: 'ET4361', name: 'Thiết kế hệ nhúng', tc: 3, tchp: 3, group: 'module_dt', sharedModule: true, status: 'planned', sem: '', weight: 0.3, qt: null, ck: null, whatif: false, note: 'Thuộc cả 2 mô-đun Điện tử & Máy tính' },
      { id: 'ET4032', code: 'ET4032', name: 'Thiết kế IC tương tự', tc: 2, tchp: 2, group: 'module_dt', status: 'planned', sem: '', weight: 0.3, qt: null, ck: null, whatif: false, note: '' },

      // Module MT (other 4 courses, ET4361 is shared)
      { id: 'ET4041', code: 'ET4041', name: 'Kiến trúc máy tính', tc: 2, tchp: 2, group: 'module_mt', status: 'skipped', sem: '', weight: 0.3, qt: null, ck: null, whatif: false, note: '' },
      { id: 'ET4710', code: 'ET4710', name: 'Lập trình ứng dụng di động', tc: 2, tchp: 2, group: 'module_mt', status: 'skipped', sem: '', weight: 0.3, qt: null, ck: null, whatif: false, note: '' },
      { id: 'ET4430', code: 'ET4430', name: 'Lập trình nâng cao', tc: 2, tchp: 2, group: 'module_mt', status: 'skipped', sem: '', weight: 0.3, qt: null, ck: null, whatif: false, note: '' },
      { id: 'ET4060', code: 'ET4060', name: 'Phân tích và thiết kế hướng đối tượng', tc: 3, tchp: 3, group: 'module_mt', status: 'skipped', sem: '', weight: 0.3, qt: null, ck: null, whatif: false, note: '' },

      // Thesis
      { id: 'LV6001', code: 'LV6001', name: 'Luận văn thạc sĩ khoa học', tc: 15, tchp: 22.5, group: 'luan_van', status: 'planned', sem: '', weight: 0, qt: null, ck: null, whatif: false, note: 'Đóng học phí chia 2 kỳ (22,5 TCHP). Đạt khi hội đồng chấm ≥ 5,5 (C).' }
    ];
  }

  function getDefaultState() {
    // Migrate old checklist if user had ticked anything in the original HTML
    const todos = [];
    for (let i = 0; i < 8; i++) {
      let checked = false;
      try { checked = localStorage.getItem('hust-todo-' + i) === '1'; } catch (_) {}
      todos.push(checked);
    }
    return {
      version: 1,
      updatedAt: new Date().toISOString(),
      module: 'dt',
      mode: 'regular',
      tuitionRate: 720000,
      goalCpa: 3.2,
      courses: getDefaultCourses(),
      todos,
      gradManual: { english: false, thesisTopic: false }
    };
  }

  let state = loadState();

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return getDefaultState();
      const parsed = JSON.parse(raw);
      return {
        ...getDefaultState(),
        ...parsed,
        gradManual: { english: false, thesisTopic: false, ...(parsed.gradManual || {}) }
      };
    } catch (_) {
      return getDefaultState();
    }
  }

  function saveState() {
    state.updatedAt = new Date().toISOString();
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); } catch (_) {}
  }

  // --- HUST Grading Engine ---
  function round1(val) {
    return Math.round(val * 10 + 1e-9) / 10;
  }

  function scale10ToGrade(score10) {
    if (score10 === null || score10 === undefined || Number.isNaN(score10)) return null;
    const s = round1(score10);
    if (s >= 9.5) return { s10: s, letter: 'A+', g4: 4.0, pass: true };
    if (s >= 8.5) return { s10: s, letter: 'A', g4: 4.0, pass: true };
    if (s >= 8.0) return { s10: s, letter: 'B+', g4: 3.5, pass: true };
    if (s >= 7.0) return { s10: s, letter: 'B', g4: 3.0, pass: true };
    if (s >= 6.5) return { s10: s, letter: 'C+', g4: 2.5, pass: true };
    if (s >= 5.5) return { s10: s, letter: 'C', g4: 2.0, pass: true };
    if (s >= 5.0) return { s10: s, letter: 'D+', g4: 1.5, pass: false };
    if (s >= 4.0) return { s10: s, letter: 'D', g4: 1.0, pass: false };
    return { s10: s, letter: 'F', g4: 0.0, pass: false };
  }

  function computeCourseGrade(c) {
    const w = Number(c.weight) || 0;
    const qt = c.qt === '' || c.qt === null || c.qt === undefined ? null : Number(c.qt);
    const ck = c.ck === '' || c.ck === null || c.ck === undefined ? null : Number(c.ck);
    if (w === 0) {
      if (ck === null || Number.isNaN(ck)) return null;
      return scale10ToGrade(ck);
    }
    if (qt === null || ck === null || Number.isNaN(qt) || Number.isNaN(ck)) return null;
    const raw = qt * w + ck * (1 - w);
    return scale10ToGrade(raw);
  }

  function classifyCpa(cpa) {
    if (cpa === null) return 'Chưa xếp loại';
    if (cpa >= 3.6) return 'Xuất sắc';
    if (cpa >= 3.2) return 'Giỏi';
    if (cpa >= 2.5) return 'Khá';
    if (cpa >= 2.0) return 'Trung bình';
    return 'Chưa đạt (< 2,0)';
  }

  function g4ToApproxLetter(g4) {
    if (g4 >= 3.85) return 'A / A+';
    if (g4 >= 3.5) return 'B+ đến A';
    if (g4 >= 3.0) return 'B đến B+';
    if (g4 >= 2.5) return 'C+ đến B';
    if (g4 >= 2.0) return 'C đến C+';
    return 'C trở lên';
  }

  // Needed final exam score (ck) so that round1(qt * w + ck * (1 - w)) >= targetMin
  function neededFinalScore(qt, w, targetMin) {
    if (w <= 0 || w >= 1) return targetMin;
    // Because of rounding to 1 decimal place, raw >= targetMin - 0.05 rounds to targetMin
    const rawNeeded = targetMin - 0.05;
    let ck = (rawNeeded - qt * w) / (1 - w);
    ck = Math.ceil(ck * 10 - 1e-9) / 10;
    // Verify with exact round1
    while (ck <= 10 && round1(qt * w + ck * (1 - w)) < targetMin) {
      ck = Math.round((ck + 0.1) * 10) / 10;
    }
    return ck;
  }

  function isCourseInSelectedModule(c) {
    if (c.sharedModule) return true;
    if (state.module === 'dt' && c.group === 'module_mt') return false;
    if (state.module === 'mt' && c.group === 'module_dt') return false;
    return true;
  }

  function fmtNum(n, dec = 2) {
    return n.toFixed(dec).replace('.', ',');
  }

  function fmtMoney(n) {
    return Math.round(n).toLocaleString('vi-VN') + ' đ';
  }

  function escapeHtml(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  // --- Aggregate Metrics ---
  function computeMetrics() {
    let tcPassed = 0, tcExempt = 0, tcStudying = 0, tcPlanned = 0;
    let tcMod = 0, tcElective = 0;
    let cpaPointsOfficial = 0, cpaTcOfficial = 0;
    let cpaPointsSim = 0, cpaTcSim = 0;
    let hasWhatIf = false;
    let failedCourses = [];
    let totalTchp = 0;

    const semMap = new Map();

    for (const c of state.courses) {
      const g = computeCourseGrade(c);
      const tc = Number(c.tc) || 0;
      const tchp = Number(c.tchp ?? c.tc) || 0;

      // Track skipped / inactive
      if (c.status === 'skipped') continue;

      // Extra (học bổ sung): counts for tuition & semester load, NOT in 60 TC or CPA
      if (c.status === 'extra') {
        totalTchp += tchp;
        if (c.sem) {
          if (!semMap.has(c.sem)) semMap.set(c.sem, { sem: c.sem, courses: 0, tc: 0, tchp: 0, pts: 0, gpaTc: 0 });
          const sm = semMap.get(c.sem);
          sm.courses++;
          sm.tc += tc;
          sm.tchp += tchp;
        }
        continue;
      }

      // Module + Elective TC tracking (for active courses)
      if (c.group === 'tu_chon') tcElective += tc;
      if (c.sharedModule || c.group === (state.module === 'dt' ? 'module_dt' : 'module_mt')) {
        tcMod += tc;
      }

      // Credit progress toward 60 TC
      if (c.status === 'exempted') {
        tcExempt += tc;
      } else if (c.status === 'passed') {
        if (!g || g.pass) tcPassed += tc;
        else failedCourses.push(c);
      } else if (c.status === 'studying') {
        tcStudying += tc;
      } else if (c.status === 'planned') {
        tcPlanned += tc;
      }

      // Tuition (exempted courses don't pay)
      if (c.status !== 'exempted' && (c.status === 'passed' || c.status === 'studying' || c.sem)) {
        totalTchp += tchp;
      }

      // CPA calculation (exempted & 0-TC courses excluded)
      if (c.status !== 'exempted' && tc > 0 && g) {
        if (!g.pass) {
          if (!failedCourses.includes(c)) failedCourses.push(c);
        }
        if (c.whatif) {
          hasWhatIf = true;
          cpaPointsSim += g.g4 * tc;
          cpaTcSim += tc;
        } else {
          cpaPointsOfficial += g.g4 * tc;
          cpaTcOfficial += tc;
          cpaPointsSim += g.g4 * tc;
          cpaTcSim += tc;
        }
      }

      // Semester grouping
      const semKey = (c.sem || '').trim();
      if (semKey) {
        if (!semMap.has(semKey)) semMap.set(semKey, { sem: semKey, courses: 0, tc: 0, tchp: 0, pts: 0, gpaTc: 0 });
        const sm = semMap.get(semKey);
        sm.courses++;
        sm.tc += tc;
        if (c.status !== 'exempted') sm.tchp += tchp;
        if (c.status !== 'exempted' && tc > 0 && g) {
          sm.pts += g.g4 * tc;
          sm.gpaTc += tc;
        }
      }
    }

    const tcCompleted = tcPassed + tcExempt;
    const cpaOfficial = cpaTcOfficial > 0 ? cpaPointsOfficial / cpaTcOfficial : null;
    const cpaSim = cpaTcSim > 0 ? cpaPointsSim / cpaTcSim : null;

    // Total planned CPA credits (all non-skipped, non-extra, non-exempted courses with tc > 0)
    const totalCpaEligibleTc = state.courses
      .filter(c => c.status !== 'skipped' && c.status !== 'extra' && c.status !== 'exempted' && (Number(c.tc) || 0) > 0)
      .reduce((sum, c) => sum + (Number(c.tc) || 0), 0);

    const semesters = Array.from(semMap.values()).sort((a, b) => a.sem.localeCompare(b.sem));

    return {
      tcPassed, tcExempt, tcStudying, tcPlanned, tcCompleted,
      tcMod, tcElective,
      cpaOfficial, cpaTcOfficial, cpaPointsOfficial,
      cpaSim, cpaTcSim, cpaPointsSim, hasWhatIf,
      totalCpaEligibleTc,
      failedCourses,
      totalTchp,
      semesters
    };
  }

  // --- Rendering ---
  function renderAll() {
    const m = computeMetrics();
    renderKpis(m);
    renderModuleRule(m);
    renderSemFilter(m);
    renderCourseList();
    renderGoalsTab(m);
    renderTodos();
    updateSyncDot();
  }

  function renderKpis(m) {
    document.getElementById('kpi-credits').textContent = `${m.tcCompleted} / 60 TC`;
    document.getElementById('kpi-credits-sub').textContent =
      `Đã qua ${m.tcPassed} • Miễn ${m.tcExempt} • Đang học ${m.tcStudying}`;
    document.getElementById('kpi-credits-bar').style.width = `${Math.min(100, (m.tcCompleted / 60) * 100)}%`;

    const cpaEl = document.getElementById('kpi-cpa');
    const cpaSub = document.getElementById('kpi-cpa-sub');
    if (m.cpaOfficial !== null) {
      cpaEl.textContent = fmtNum(m.cpaOfficial, 2);
      let sub = `${classifyCpa(m.cpaOfficial)} (${m.cpaTcOfficial} TC tính CPA)`;
      if (m.hasWhatIf && m.cpaSim !== null) {
        sub += ` • Giả lập: ${fmtNum(m.cpaSim, 2)}`;
      }
      cpaSub.textContent = sub;
    } else if (m.hasWhatIf && m.cpaSim !== null) {
      cpaEl.textContent = fmtNum(m.cpaSim, 2);
      cpaSub.textContent = `Giả lập (${classifyCpa(m.cpaSim)})`;
    } else {
      cpaEl.textContent = '—';
      cpaSub.textContent = 'Chưa có môn tính CPA';
    }

    // Latest semester with GPA
    const semsWithGpa = m.semesters.filter(s => s.gpaTc > 0);
    const semGpaEl = document.getElementById('kpi-sem-gpa');
    const semSubEl = document.getElementById('kpi-sem-gpa-sub');
    if (semsWithGpa.length > 0) {
      const last = semsWithGpa[semsWithGpa.length - 1];
      const gpa = last.pts / last.gpaTc;
      semGpaEl.textContent = fmtNum(gpa, 2);
      semSubEl.innerHTML = `Kỳ ${escapeHtml(last.sem)} • ${gpa >= 2.5 ? '<span class="badge b-ok">Đạt mốc HB ≥2,5</span>' : '<span class="badge b-err">Dưới mốc HB 2,5</span>'}`;
    } else {
      semGpaEl.textContent = '—';
      semSubEl.textContent = 'Mốc duy trì học bổng: ≥ 2,50';
    }

    const totalCost = m.totalTchp * (Number(state.tuitionRate) || 0);
    document.getElementById('kpi-tuition').textContent = fmtMoney(totalCost);
    document.getElementById('kpi-tuition-sub').textContent = `${fmtNum(m.totalTchp, 1)} TCHP (đã trừ môn miễn)`;
  }

  function renderModuleRule(m) {
    document.getElementById('sel-module').value = state.module;
    document.getElementById('sel-mode').value = state.mode;
    const sumMN = m.tcMod + m.tcElective;
    const el = document.getElementById('module-rule-badge');
    if (sumMN === 16 && m.tcMod === 12) {
      el.innerHTML = `<span class="badge b-ok">✓ Đủ M (${m.tcMod}) + N (${m.tcElective}) = 16 TC</span>`;
    } else if (sumMN > 16) {
      el.innerHTML = `<span class="badge b-info">M (${m.tcMod}) + N (${m.tcElective}) = ${sumMN} TC (dư ${sumMN - 16} TC)</span>`;
    } else {
      el.innerHTML = `<span class="badge b-warn">M (${m.tcMod}) + N (${m.tcElective}) = ${sumMN}/16 TC (còn thiếu ${16 - sumMN} TC)</span>`;
    }
  }

  function renderSemFilter(m) {
    const sel = document.getElementById('filter-sem');
    const current = sel.value;
    const sems = new Set(m.semesters.map(s => s.sem));
    let html = '<option value="all">Tất cả học kỳ</option><option value="__none">Chưa xếp kỳ</option>';
    for (const s of Array.from(sems).sort()) {
      html += `<option value="${escapeHtml(s)}">${escapeHtml(s)}</option>`;
    }
    sel.innerHTML = html;
    if (Array.from(sel.options).some(o => o.value === current)) sel.value = current;
  }

  function renderCourseList() {
    const q = (document.getElementById('filter-search').value || '').trim().toLowerCase();
    const fSem = document.getElementById('filter-sem').value;
    const fStatus = document.getElementById('filter-status').value;
    const fGroup = document.getElementById('filter-group').value;
    const showInactive = document.getElementById('chk-show-inactive').checked;

    const filtered = state.courses.filter(c => {
      if (!showInactive && c.status === 'skipped' && fStatus !== 'all' && fStatus !== 'skipped') return false;
      if (!showInactive && c.status === 'skipped' && fStatus === 'all') return false;
      if (q) {
        const hay = `${c.code} ${c.name} ${c.note || ''}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      if (fSem === '__none' && (c.sem || '').trim() !== '') return false;
      if (fSem !== 'all' && fSem !== '__none' && (c.sem || '').trim() !== fSem) return false;

      if (fStatus === 'failed') {
        const g = computeCourseGrade(c);
        if (!g || g.pass) return false;
      } else if (fStatus !== 'all' && c.status !== fStatus) {
        return false;
      }

      if (fGroup !== 'all') {
        if (fGroup === 'module_dt' && c.sharedModule) { /* keep */ }
        else if (fGroup === 'module_mt' && c.sharedModule) { /* keep */ }
        else if (c.group !== fGroup) return false;
      }
      return true;
    });

    const container = document.getElementById('course-list');
    if (filtered.length === 0) {
      container.innerHTML = '<div class="card" style="text-align:center;color:var(--muted)">Không có môn học nào khớp bộ lọc.</div>';
      return;
    }

    // Group courses
    const groups = new Map();
    for (const gKey of GROUP_ORDER) groups.set(gKey, []);
    for (const c of filtered) {
      let gKey = c.group;
      if (c.sharedModule) gKey = state.module === 'mt' ? 'module_mt' : 'module_dt';
      const k = groups.has(gKey) ? gKey : 'bo_sung';
      groups.get(k).push(c);
    }

    let html = '';
    for (const [gKey, list] of groups.entries()) {
      if (list.length === 0) continue;
      const gTc = list.filter(c => c.status !== 'skipped').reduce((s, c) => s + (Number(c.tc) || 0), 0);
      html += `<div class="course-group-head"><span>${GROUP_LABELS[gKey] || gKey}</span><span>${list.length} môn • ${gTc} TC</span></div>`;

      for (const c of list) {
        const g = computeCourseGrade(c);
        const statusBadgeClass = {
          passed: 'b-ok',
          studying: 'b-info',
          exempted: 'b-ok',
          planned: 'b-muted',
          extra: 'b-warn',
          skipped: 'b-muted'
        }[c.status] || 'b-muted';

        const classes = ['course-item'];
        if (c.status === 'skipped') classes.push('is-skipped');
        if (g && !g.pass) classes.push('is-failed');
        else if (c.whatif && g) classes.push('is-whatif');

        let scoreHtml = '<span class="badge b-muted">Chưa có điểm</span>';
        if (c.status === 'exempted') {
          scoreHtml = '<span class="badge b-ok">Miễn TC</span><span class="score-nums">Không tính CPA</span>';
        } else if (g) {
          const letterColor = g.pass ? 'var(--ok-fg)' : 'var(--err-fg)';
          const failTag = !g.pass ? ' <span class="badge b-err">Học lại</span>' : '';
          const simTag = c.whatif ? ' <span class="badge b-warn">Giả lập</span>' : '';
          scoreHtml = `
            <div class="score-letter" style="color:${letterColor}">${g.letter}${failTag}${simTag}</div>
            <div class="score-nums">${fmtNum(g.s10, 1)} / 10 • ${fmtNum(g.g4, 1)} / 4</div>
          `;
        } else if (c.qt !== null && c.qt !== '' && Number(c.weight) > 0) {
          const needC = neededFinalScore(Number(c.qt), Number(c.weight), 5.5);
          scoreHtml = `<span class="badge b-info">QT: ${fmtNum(Number(c.qt), 1)}</span><span class="score-nums">Đạt C cần CK ≥ ${needC <= 0 ? '0' : (needC > 10 ? '>10' : fmtNum(needC, 1))}</span>`;
        }

        const semTag = c.sem ? `<span class="badge b-muted">Kỳ ${escapeHtml(c.sem)}</span>` : '';
        const weightLabel = Number(c.weight) === 0 ? '100% Tổng' : `${fmtNum(Number(c.weight), 1)}–${fmtNum(1 - Number(c.weight), 1)}`;

        html += `
          <div class="${classes.join(' ')}" data-id="${escapeHtml(c.id)}">
            <div class="course-main">
              <div class="course-top">
                <span class="course-code">${escapeHtml(c.code)}</span>
                <span class="course-name">${escapeHtml(c.name)}</span>
                <span class="badge ${statusBadgeClass}">${STATUS_LABELS[c.status] || c.status}</span>
                ${semTag}
              </div>
              <div class="course-meta">
                <span><b>${c.tc}</b> TC</span>
                ${Number(c.tchp) !== Number(c.tc) ? `<span>(${c.tchp} TCHP)</span>` : ''}
                <span>Trọng số: ${weightLabel}</span>
              </div>
              ${c.note ? `<div class="course-note-preview">📝 ${escapeHtml(c.note)}</div>` : ''}
            </div>
            <div class="course-score-box">${scoreHtml}</div>
          </div>
        `;
      }
    }
    container.innerHTML = html;

    container.querySelectorAll('.course-item').forEach(el => {
      el.addEventListener('click', () => openCourseModal(el.dataset.id));
    });
  }

  function renderGoalsTab(m) {
    const targetInput = document.getElementById('goal-target-input');
    targetInput.value = Number(state.goalCpa || 3.2).toFixed(2);
    const target = Math.max(2.0, Math.min(4.0, Number(state.goalCpa) || 3.2));

    // Remaining CPA credits (official)
    const totalEligible = m.totalCpaEligibleTc;
    const doneTc = m.cpaTcOfficial;
    const remTc = Math.max(0, totalEligible - doneTc);
    const goalBox = document.getElementById('goal-result');

    if (totalEligible === 0) {
      goalBox.innerHTML = 'Chưa có tín chỉ tính CPA trong kế hoạch.';
    } else if (remTc === 0) {
      const achieved = m.cpaOfficial >= target;
      goalBox.innerHTML = `
        <div>Đã hoàn thành toàn bộ <b>${doneTc} TC</b> tính CPA.</div>
        <div class="goal-big">${m.cpaOfficial !== null ? fmtNum(m.cpaOfficial, 2) : '—'}</div>
        <span class="badge ${achieved ? 'b-ok' : 'b-err'}">${achieved ? '✓ Đã đạt mục tiêu!' : 'Chưa đạt mục tiêu ' + fmtNum(target, 2)}</span>
      `;
    } else {
      const neededTotalPts = target * totalEligible;
      const neededRemPts = neededTotalPts - m.cpaPointsOfficial;
      const reqAvg = neededRemPts / remTc;

      let statusBadge = '';
      if (reqAvg <= 0) statusBadge = '<span class="badge b-ok">✓ Đã chắc chắn đạt mục tiêu</span>';
      else if (reqAvg <= 3.2) statusBadge = '<span class="badge b-ok">Khả thi tốt</span>';
      else if (reqAvg <= 3.7) statusBadge = '<span class="badge b-warn">Cần nỗ lực cao</span>';
      else if (reqAvg <= 4.0) statusBadge = '<span class="badge b-warn">Rất sát trần (cần gần như toàn A)</span>';
      else statusBadge = '<span class="badge b-err">Không khả thi (&gt; 4,0) — cần học cải thiện hoặc hạ mục tiêu</span>';

      goalBox.innerHTML = `
        <div style="font-size:0.86rem;color:var(--muted)">
          Tổng TC tính CPA: <b>${totalEligible} TC</b> (Đã có điểm: ${doneTc} TC • Còn lại: ${remTc} TC)
        </div>
        <div style="margin-top:6px">Điểm trung bình hệ 4 tối thiểu cho <b>${remTc} TC</b> còn lại:</div>
        <div class="goal-big">${reqAvg > 4.0 ? fmtNum(reqAvg, 2) + ' (Vượt 4,0)' : (reqAvg <= 0 ? '≥ 2,00' : fmtNum(reqAvg, 2))}</div>
        <div style="margin-top:4px">${statusBadge} ${reqAvg > 0 && reqAvg <= 4.0 ? `<span style="font-size:0.84rem;color:var(--muted)">(~ ${g4ToApproxLetter(reqAvg)})</span>` : ''}</div>
      `;
    }

    // Thesis impact slider
    renderThesisImpact(m, target);

    // Quick calculator
    renderQuickCalc();

    // Semester summary & tuition
    document.getElementById('tuition-rate').value = state.tuitionRate;
    const maxPerSem = state.mode === 'regular' ? 24 : 20;
    const maxPerYear = state.mode === 'regular' ? 45 : 30;
    const tbody = document.getElementById('semester-summary-body');

    const yearTotals = new Map();
    if (m.semesters.length === 0) {
      tbody.innerHTML = '<tr><td colspan="7" style="text-align:center;color:var(--muted)">Chưa có môn nào được gán học kỳ (mở chi tiết môn để nhập Học kỳ, VD: 2026.1).</td></tr>';
    } else {
      let rows = '';
      for (const s of m.semesters) {
        const yr = s.sem.split('.')[0];
        if (/^\d{4}$/.test(yr)) yearTotals.set(yr, (yearTotals.get(yr) || 0) + s.tc);
        const gpa = s.gpaTc > 0 ? s.pts / s.gpaTc : null;
        const overSem = s.tc > maxPerSem;
        const cost = s.tchp * (Number(state.tuitionRate) || 0);
        rows += `
          <tr>
            <td><b>${escapeHtml(s.sem)}</b></td>
            <td>${s.courses}</td>
            <td>${s.tc} TC ${overSem ? `<span class="badge b-err">Vượt ${maxPerSem}</span>` : ''}</td>
            <td>${gpa !== null ? fmtNum(gpa, 2) : '—'}</td>
            <td>${gpa !== null ? (gpa >= 2.5 ? '<span class="badge b-ok">Đạt</span>' : '<span class="badge b-err">Dưới 2,5</span>') : '<span class="badge b-muted">—</span>'}</td>
            <td>${fmtNum(s.tchp, 1)}</td>
            <td>${fmtMoney(cost)}</td>
          </tr>
        `;
      }
      tbody.innerHTML = rows;
    }

    const warnEl = document.getElementById('semester-warnings');
    const yearWarns = [];
    for (const [yr, tc] of yearTotals.entries()) {
      if (tc > maxPerYear) yearWarns.push(`Năm học <b>${yr}</b> đang xếp <b>${tc} TC</b> (vượt mức tối đa ${maxPerYear} TC/năm).`);
    }
    warnEl.innerHTML = yearWarns.length
      ? `<div class="note" style="border-color:var(--err-fg);background:var(--err-bg);color:var(--err-fg);margin-bottom:8px">⚠️ ${yearWarns.join(' ')}</div>`
      : '';

    // Graduation checklist
    const lv = state.courses.find(c => c.id === 'LV6001');
    const lvGrade = lv ? computeCourseGrade(lv) : null;
    const lvPass = lvGrade && lvGrade.s10 >= 5.5;
    const checks = [
      { ok: m.tcCompleted >= 60, text: `Hoàn thành đủ 60 TC chương trình (hiện tại: ${m.tcCompleted}/60 TC)` },
      { ok: m.tcMod + m.tcElective >= 16, text: `Đủ 16 TC Mô-đun + Tự chọn (hiện tại: M=${m.tcMod}, N=${m.tcElective})` },
      { ok: m.cpaOfficial !== null && m.cpaOfficial >= 2.0, text: `CPA tích lũy từ C (≥ 2,00) trở lên (hiện tại: ${m.cpaOfficial !== null ? fmtNum(m.cpaOfficial, 2) : 'chưa có'})` },
      { ok: m.failedCourses.length === 0, text: `Không còn học phần dưới C phải học lại (${m.failedCourses.length} môn cần học lại)` },
      { ok: Boolean(lvPass), text: `Luận văn thạc sĩ đạt từ 5,5 (C) trở lên` }
    ];

    let gHtml = checks.map(ch =>
      `<div style="padding:5px 0;display:flex;align-items:center;gap:8px">
        <span class="badge ${ch.ok ? 'b-ok' : 'b-muted'}">${ch.ok ? '✓ Đạt' : 'Chưa xong'}</span>
        <span>${ch.text}</span>
      </div>`
    ).join('');

    gHtml += `
      <label class="todo-item" style="margin-top:6px;border-top:1px dashed var(--line);padding-top:10px">
        <input type="checkbox" id="grad-thesis-topic" ${state.gradManual.thesisTopic ? 'checked' : ''}>
        <span>Đã đăng ký &amp; có quyết định giao đề tài luận văn (bắt buộc trong học kỳ đầu)</span>
      </label>
      <label class="todo-item">
        <input type="checkbox" id="grad-english" ${state.gradManual.english ? 'checked' : ''}>
        <span>Đã đạt yêu cầu ngoại ngữ trước khi bảo vệ luận văn</span>
      </label>
    `;
    document.getElementById('grad-checklist').innerHTML = gHtml;

    document.getElementById('grad-thesis-topic').onchange = (e) => {
      state.gradManual.thesisTopic = e.target.checked;
      saveState();
    };
    document.getElementById('grad-english').onchange = (e) => {
      state.gradManual.english = e.target.checked;
      saveState();
    };
  }

  function renderThesisImpact(m, target) {
    const slider = document.getElementById('thesis-slider');
    const val = Number(slider.value);
    const g = scale10ToGrade(val);
    document.getElementById('thesis-slider-val').textContent = `${fmtNum(g.s10, 1)} (${g.letter} • ${fmtNum(g.g4, 1)})`;

    const lv = state.courses.find(c => c.id === 'LV6001');
    const lvTc = lv ? (Number(lv.tc) || 15) : 15;
    const lvOfficialGrade = lv && !lv.whatif ? computeCourseGrade(lv) : null;

    // Exclude official thesis if already entered, replace with slider value
    const basePts = m.cpaPointsOfficial - (lvOfficialGrade ? lvOfficialGrade.g4 * lvTc : 0);
    const baseTc = m.cpaTcOfficial - (lvOfficialGrade ? lvTc : 0);
    const totalEligible = m.totalCpaEligibleTc;
    const otherRemTc = Math.max(0, totalEligible - baseTc - lvTc);

    const out = document.getElementById('thesis-impact-result');
    if (otherRemTc === 0) {
      const finalCpa = (basePts + g.g4 * lvTc) / Math.max(1, baseTc + lvTc);
      out.innerHTML = `Nếu luận văn đạt <b>${g.letter} (${fmtNum(g.g4, 1)})</b>, CPA toàn khóa sẽ là <b>${fmtNum(finalCpa, 2)}</b> (${classifyCpa(finalCpa)}).`;
    } else {
      const reqOther = (target * totalEligible - basePts - g.g4 * lvTc) / otherRemTc;
      out.innerHTML = `Nếu luận văn đạt <b>${g.letter} (${fmtNum(g.g4, 1)})</b>, thì <b>${otherRemTc} TC</b> môn học còn lại chỉ cần trung bình <b>${reqOther <= 0 ? '≥ 2,00' : fmtNum(reqOther, 2)}</b> để đạt CPA ${fmtNum(target, 2)}.`;
    }
  }

  function renderQuickCalc() {
    const qt = Number(document.getElementById('calc-qt').value);
    const w = Number(document.getElementById('calc-weight').value);
    const out = document.getElementById('calc-output');
    if (Number.isNaN(qt) || qt < 0 || qt > 10) {
      out.innerHTML = '<div style="color:var(--err-fg);font-size:0.86rem">Nhập điểm quá trình từ 0 đến 10.</div>';
      return;
    }
    const tiers = [
      { letter: 'C (Đạt)', min: 5.5, g4: '2,0' },
      { letter: 'C+', min: 6.5, g4: '2,5' },
      { letter: 'B', min: 7.0, g4: '3,0' },
      { letter: 'B+', min: 8.0, g4: '3,5' },
      { letter: 'A', min: 8.5, g4: '4,0' },
      { letter: 'A+', min: 9.5, g4: '4,0' }
    ];
    let rows = '';
    for (const t of tiers) {
      const need = neededFinalScore(qt, w, t.min);
      let label = '';
      if (need <= 0) label = '<span class="badge b-ok">Đã chắc chắn (≥ 0)</span>';
      else if (need > 10) label = '<span class="badge b-err">Không thể (&gt; 10)</span>';
      else label = `<b>≥ ${fmtNum(need, 1)}</b>`;
      rows += `<tr><td><b>${t.letter}</b></td><td>${t.g4}</td><td>${label}</td></tr>`;
    }
    out.innerHTML = `<table><thead><tr><th>Mức chữ</th><th>Hệ 4</th><th>Điểm cuối kỳ cần đạt</th></tr></thead><tbody>${rows}</tbody></table>`;
  }

  function renderTodos() {
    document.querySelectorAll('.todo-cb').forEach(cb => {
      const idx = Number(cb.dataset.idx);
      cb.checked = Boolean(state.todos[idx]);
    });
  }

  // --- Course Modal ---
  function openCourseModal(courseId) {
    const isNew = !courseId;
    const c = isNew
      ? { id: 'custom-' + Date.now(), code: '', name: '', tc: 2, tchp: 2, group: 'bo_sung', status: 'studying', sem: '', weight: 0.3, qt: null, ck: null, whatif: false, note: '' }
      : state.courses.find(x => x.id === courseId);
    if (!c) return;

    document.getElementById('cm-title').textContent = isNew ? 'Thêm học phần mới' : `Chỉnh sửa: ${c.code}`;
    document.getElementById('cm-id').value = isNew ? '' : c.id;
    document.getElementById('cm-code').value = c.code;
    document.getElementById('cm-name').value = c.name;
    document.getElementById('cm-tc').value = c.tc;
    document.getElementById('cm-tchp').value = c.tchp ?? c.tc;
    document.getElementById('cm-group').value = c.group;
    document.getElementById('cm-status').value = c.status;
    document.getElementById('cm-sem').value = c.sem || '';
    document.getElementById('cm-weight').value = String(c.weight ?? 0.3);
    document.getElementById('cm-whatif').checked = Boolean(c.whatif);
    document.getElementById('cm-qt').value = c.qt ?? '';
    document.getElementById('cm-ck').value = c.ck ?? '';
    document.getElementById('cm-note').value = c.note || '';
    document.getElementById('cm-delete').hidden = isNew;

    updateModalScorePreview();
    document.getElementById('course-modal').hidden = false;
  }

  function updateModalScorePreview() {
    const w = Number(document.getElementById('cm-weight').value);
    const qtWrap = document.getElementById('cm-qt-wrap');
    const ckLabel = document.getElementById('cm-ck-label');
    qtWrap.hidden = w === 0;
    ckLabel.textContent = w === 0 ? 'Điểm tổng / Hội đồng (0–10)' : 'Điểm cuối kỳ (0–10)';

    const qtRaw = document.getElementById('cm-qt').value;
    const ckRaw = document.getElementById('cm-ck').value;
    const qt = qtRaw === '' ? null : Number(qtRaw);
    const ck = ckRaw === '' ? null : Number(ckRaw);

    const g = computeCourseGrade({ weight: w, qt, ck });
    const prev = document.getElementById('cm-preview');

    let html = '';
    if (g) {
      html += `<div>Kết quả: <b>${fmtNum(g.s10, 1)} / 10</b> → <b style="color:${g.pass ? 'var(--ok-fg)' : 'var(--err-fg)'}">${g.letter} (${fmtNum(g.g4, 1)} / 4)</b> ${g.pass ? '<span class="badge b-ok">Đạt</span>' : '<span class="badge b-err">Dưới C — Học lại</span>'}</div>`;
    } else {
      html += '<div style="color:var(--muted)">Nhập đủ điểm để xem quy đổi tự động theo thang HUST.</div>';
    }

    if (w > 0 && qt !== null && !Number.isNaN(qt) && qt >= 0 && qt <= 10) {
      const mini = [
        { l: 'C (5,5)', m: 5.5 },
        { l: 'B (7,0)', m: 7.0 },
        { l: 'B+ (8,0)', m: 8.0 },
        { l: 'A (8,5)', m: 8.5 },
        { l: 'A+ (9,5)', m: 9.5 }
      ].map(t => {
        const n = neededFinalScore(qt, w, t.m);
        const txt = n <= 0 ? '≥ 0' : (n > 10 ? '> 10' : '≥ ' + fmtNum(n, 1));
        return `<div class="mini-t"><span>${t.l}</span><strong>${txt}</strong></div>`;
      }).join('');
      html += `<div style="margin-top:6px;font-size:0.8rem;color:var(--muted)">Điểm cuối kỳ cần đạt với QT = ${fmtNum(qt, 1)}:</div><div class="mini-targets">${mini}</div>`;
    }
    prev.innerHTML = html;
  }

  function saveCourseFromModal() {
    const id = document.getElementById('cm-id').value;
    const code = document.getElementById('cm-code').value.trim().toUpperCase();
    const name = document.getElementById('cm-name').value.trim();
    if (!code || !name) {
      showToast('Vui lòng nhập Mã học phần và Tên học phần.');
      return;
    }

    const qtVal = document.getElementById('cm-qt').value;
    const ckVal = document.getElementById('cm-ck').value;
    const statusVal = document.getElementById('cm-status').value;
    const whatif = document.getElementById('cm-whatif').checked;
    const weight = Number(document.getElementById('cm-weight').value);

    const payload = {
      id: id || ('custom-' + Date.now()),
      code,
      name,
      tc: Math.max(0, Number(document.getElementById('cm-tc').value) || 0),
      tchp: Math.max(0, Number(document.getElementById('cm-tchp').value) || 0),
      group: document.getElementById('cm-group').value,
      status: statusVal,
      sem: document.getElementById('cm-sem').value.trim(),
      weight,
      qt: qtVal === '' ? null : Math.max(0, Math.min(10, Number(qtVal))),
      ck: ckVal === '' ? null : Math.max(0, Math.min(10, Number(ckVal))),
      whatif,
      note: document.getElementById('cm-note').value.trim()
    };

    // Auto-switch status to "passed" if official passing score entered while "planned" or "studying"
    const g = computeCourseGrade(payload);
    if (!whatif && g && g.pass && (payload.status === 'planned' || payload.status === 'studying')) {
      payload.status = 'passed';
    }

    if (id) {
      const idx = state.courses.findIndex(c => c.id === id);
      if (idx >= 0) state.courses[idx] = { ...state.courses[idx], ...payload };
    } else {
      state.courses.push(payload);
    }

    saveState();
    document.getElementById('course-modal').hidden = true;
    renderAll();
    showToast('Đã lưu môn ' + code);
  }

  // --- GitHub Gist Sync & JSON Backup ---
  function loadSyncCfg() {
    try { return JSON.parse(localStorage.getItem(SYNC_CFG_KEY) || '{}'); } catch (_) { return {}; }
  }
  function saveSyncCfg(cfg) {
    try { localStorage.setItem(SYNC_CFG_KEY, JSON.stringify(cfg)); } catch (_) {}
  }

  function updateSyncDot() {
    const cfg = loadSyncCfg();
    const dot = document.getElementById('sync-dot');
    if (cfg.token && cfg.lastSync) dot.classList.add('ok');
    else dot.classList.remove('ok');
  }

  async function findOrCreateGistId(token, explicitId) {
    if (explicitId) return explicitId;
    const res = await fetch('https://api.github.com/gists?per_page=100', {
      headers: { Authorization: `token ${token}`, Accept: 'application/vnd.github+json' }
    });
    if (!res.ok) throw new Error('Không thể xác thực GitHub Token (mã lỗi ' + res.status + ')');
    const gists = await res.json();
    const found = gists.find(g => g.files && g.files[GIST_FILENAME]);
    return found ? found.id : null;
  }

  async function pushToGist() {
    const token = document.getElementById('sync-token').value.trim();
    const explicitId = document.getElementById('sync-gist-id').value.trim();
    const msg = document.getElementById('sync-status-msg');
    if (!token) { msg.textContent = '⚠️ Vui lòng nhập GitHub Token trước.'; return; }

    msg.textContent = '⏳ Đang đẩy dữ liệu lên GitHub Gist...';
    try {
      let gistId = await findOrCreateGistId(token, explicitId);
      const body = {
        description: 'HUST Master Tracker Data (Private)',
        public: false,
        files: { [GIST_FILENAME]: { content: JSON.stringify(state, null, 2) } }
      };
      const url = gistId ? `https://api.github.com/gists/${gistId}` : 'https://api.github.com/gists';
      const method = gistId ? 'PATCH' : 'POST';
      const res = await fetch(url, {
        method,
        headers: {
          Authorization: `token ${token}`,
          Accept: 'application/vnd.github+json',
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(body)
      });
      if (!res.ok) throw new Error('Lỗi đẩy Gist (' + res.status + ')');
      const data = await res.json();
      gistId = data.id;
      const now = new Date().toLocaleString('vi-VN');
      saveSyncCfg({ token, gistId, lastSync: now });
      document.getElementById('sync-gist-id').value = gistId;
      msg.textContent = `✅ Đã đẩy lên Private Gist thành công lúc ${now}`;
      updateSyncDot();
      showToast('Đã đồng bộ lên GitHub Gist');
    } catch (err) {
      msg.textContent = '❌ ' + err.message;
    }
  }

  async function pullFromGist() {
    const token = document.getElementById('sync-token').value.trim();
    const explicitId = document.getElementById('sync-gist-id').value.trim();
    const msg = document.getElementById('sync-status-msg');
    if (!token) { msg.textContent = '⚠️ Vui lòng nhập GitHub Token trước.'; return; }

    msg.textContent = '⏳ Đang tải dữ liệu từ GitHub Gist...';
    try {
      const gistId = await findOrCreateGistId(token, explicitId);
      if (!gistId) throw new Error('Chưa tìm thấy Gist dữ liệu nào trên tài khoản này. Hãy bấm "Đẩy lên" trước.');
      const res = await fetch(`https://api.github.com/gists/${gistId}`, {
        headers: { Authorization: `token ${token}`, Accept: 'application/vnd.github+json' }
      });
      if (!res.ok) throw new Error('Lỗi tải Gist (' + res.status + ')');
      const data = await res.json();
      const file = data.files && data.files[GIST_FILENAME];
      if (!file || !file.content) throw new Error('Gist không chứa file dữ liệu hợp lệ.');
      const parsed = JSON.parse(file.content);
      if (!Array.isArray(parsed.courses)) throw new Error('Cấu trúc dữ liệu không hợp lệ.');

      state = { ...getDefaultState(), ...parsed };
      saveState();
      const now = new Date().toLocaleString('vi-VN');
      saveSyncCfg({ token, gistId, lastSync: now });
      document.getElementById('sync-gist-id').value = gistId;
      renderAll();
      msg.textContent = `✅ Đã tải dữ liệu thành công lúc ${now}`;
      updateSyncDot();
      showToast('Đã cập nhật dữ liệu từ Cloud');
    } catch (err) {
      msg.textContent = '❌ ' + err.message;
    }
  }

  // --- Theme ---
  function initTheme() {
    const saved = localStorage.getItem(THEME_KEY);
    if (saved === 'dark' || saved === 'light') {
      document.documentElement.dataset.theme = saved;
    } else if (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches) {
      document.documentElement.dataset.theme = 'dark';
    }
  }

  function toggleTheme() {
    const next = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
    document.documentElement.dataset.theme = next;
    try { localStorage.setItem(THEME_KEY, next); } catch (_) {}
  }

  // --- Toast ---
  let toastTimer = null;
  function showToast(text) {
    const el = document.getElementById('toast');
    el.textContent = text;
    el.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => { el.hidden = true; }, 2600);
  }

  // --- Event Bindings ---
  function bindEvents() {
    // Tabs
    const tabBtns = document.querySelectorAll('.tabs button');
    tabBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        tabBtns.forEach(x => {
          const on = x === btn;
          x.setAttribute('aria-pressed', on);
          document.getElementById(x.dataset.t).hidden = !on;
        });
        window.scrollTo({ top: 0, behavior: 'smooth' });
      });
    });

    // Theme
    document.getElementById('btn-theme').addEventListener('click', toggleTheme);

    // Module switch
    document.getElementById('sel-module').addEventListener('change', (e) => {
      const nextMod = e.target.value;
      state.module = nextMod;
      state.courses.forEach(c => {
        if (c.sharedModule) return;
        if (c.group === 'module_dt') {
          if (nextMod === 'dt' && c.status === 'skipped') c.status = 'planned';
          if (nextMod === 'mt' && c.status === 'planned') c.status = 'skipped';
        }
        if (c.group === 'module_mt') {
          if (nextMod === 'mt' && c.status === 'skipped') c.status = 'planned';
          if (nextMod === 'dt' && c.status === 'planned') c.status = 'skipped';
        }
      });
      saveState();
      renderAll();
      showToast('Đã chuyển mô-đun sang ' + (nextMod === 'dt' ? 'Kỹ thuật Điện tử' : 'Kỹ thuật Máy tính'));
    });

    document.getElementById('sel-mode').addEventListener('change', (e) => {
      state.mode = e.target.value;
      saveState();
      renderAll();
    });

    // Filters
    ['filter-search', 'filter-sem', 'filter-status', 'filter-group', 'chk-show-inactive'].forEach(id => {
      document.getElementById(id).addEventListener('input', renderCourseList);
      document.getElementById(id).addEventListener('change', renderCourseList);
    });

    document.getElementById('btn-add-course').addEventListener('click', () => openCourseModal(null));

    // Course modal events
    ['cm-weight', 'cm-qt', 'cm-ck'].forEach(id => {
      document.getElementById(id).addEventListener('input', updateModalScorePreview);
      document.getElementById(id).addEventListener('change', updateModalScorePreview);
    });
    document.getElementById('cm-tc').addEventListener('input', (e) => {
      const id = document.getElementById('cm-id').value;
      if (!id) document.getElementById('cm-tchp').value = e.target.value;
    });
    document.getElementById('cm-close').addEventListener('click', () => { document.getElementById('course-modal').hidden = true; });
    document.getElementById('cm-cancel').addEventListener('click', () => { document.getElementById('course-modal').hidden = true; });
    document.getElementById('cm-save').addEventListener('click', saveCourseFromModal);
    document.getElementById('cm-delete').addEventListener('click', () => {
      const id = document.getElementById('cm-id').value;
      if (!id) return;
      if (!confirm('Xóa môn học này khỏi danh sách?')) return;
      state.courses = state.courses.filter(c => c.id !== id);
      saveState();
      document.getElementById('course-modal').hidden = true;
      renderAll();
      showToast('Đã xóa học phần');
    });

    // Goals tab events
    document.getElementById('goal-target-input').addEventListener('input', (e) => {
      const v = Number(e.target.value);
      if (!Number.isNaN(v) && v >= 2 && v <= 4) {
        state.goalCpa = v;
        saveState();
        renderGoalsTab(computeMetrics());
      }
    });
    document.querySelectorAll('.goal-preset').forEach(btn => {
      btn.addEventListener('click', () => {
        state.goalCpa = Number(btn.dataset.val);
        saveState();
        renderGoalsTab(computeMetrics());
      });
    });
    document.getElementById('thesis-slider').addEventListener('input', () => {
      renderThesisImpact(computeMetrics(), Number(state.goalCpa) || 3.2);
    });
    ['calc-qt', 'calc-weight'].forEach(id => {
      document.getElementById(id).addEventListener('input', renderQuickCalc);
      document.getElementById(id).addEventListener('change', renderQuickCalc);
    });
    document.getElementById('tuition-rate').addEventListener('change', (e) => {
      state.tuitionRate = Math.max(0, Number(e.target.value) || 0);
      saveState();
      renderAll();
    });

    // Notes todos
    document.querySelectorAll('.todo-cb').forEach(cb => {
      cb.addEventListener('change', () => {
        const idx = Number(cb.dataset.idx);
        state.todos[idx] = cb.checked;
        saveState();
      });
    });

    // Sync modal
    document.getElementById('btn-sync').addEventListener('click', () => {
      const cfg = loadSyncCfg();
      document.getElementById('sync-token').value = cfg.token || '';
      document.getElementById('sync-gist-id').value = cfg.gistId || '';
      document.getElementById('sync-status-msg').textContent = cfg.lastSync
        ? `Đồng bộ gần nhất: ${cfg.lastSync}`
        : 'Chưa thiết lập đồng bộ GitHub Gist.';
      document.getElementById('sync-modal').hidden = false;
    });
    document.getElementById('sync-close').addEventListener('click', () => { document.getElementById('sync-modal').hidden = true; });
    document.getElementById('btn-gist-push').addEventListener('click', pushToGist);
    document.getElementById('btn-gist-pull').addEventListener('click', pullFromGist);

    // Export / Import JSON
    document.getElementById('btn-export-json').addEventListener('click', () => {
      const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `hust-ths-backup-${new Date().toISOString().slice(0, 10)}.json`;
      a.click();
      URL.revokeObjectURL(url);
      showToast('Đã xuất file JSON');
    });

    document.getElementById('btn-import-json').addEventListener('click', () => {
      document.getElementById('import-file-input').click();
    });
    document.getElementById('import-file-input').addEventListener('change', (e) => {
      const file = e.target.files[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        try {
          const parsed = JSON.parse(reader.result);
          if (!Array.isArray(parsed.courses)) throw new Error('File không hợp lệ');
          state = { ...getDefaultState(), ...parsed };
          saveState();
          renderAll();
          document.getElementById('sync-modal').hidden = true;
          showToast('Đã nhập dữ liệu từ JSON');
        } catch (err) {
          showToast('Lỗi đọc file: ' + err.message);
        }
      };
      reader.readAsText(file);
      e.target.value = '';
    });

    document.getElementById('btn-reset-data').addEventListener('click', () => {
      if (!confirm('Khôi phục toàn bộ danh sách môn và điểm về mặc định?')) return;
      state = getDefaultState();
      saveState();
      renderAll();
      document.getElementById('sync-modal').hidden = true;
      showToast('Đã khôi phục mặc định');
    });

    // Close modals on backdrop click or Escape
    ['course-modal', 'sync-modal'].forEach(id => {
      const backdrop = document.getElementById(id);
      backdrop.addEventListener('click', (e) => {
        if (e.target === backdrop) backdrop.hidden = true;
      });
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        document.getElementById('course-modal').hidden = true;
        document.getElementById('sync-modal').hidden = true;
      }
    });
  }

  // Register Service Worker for PWA
  if ('serviceWorker' in navigator && location.protocol.startsWith('http')) {
    navigator.serviceWorker.register('./sw.js').catch(() => {});
  }

  initTheme();
  bindEvents();
  renderAll();
})();
