/* ===== منصة دروس العلوم — مستر إبراهيم عبد الحكيم ===== */
(function () {
  'use strict';

  var STORE_KEY = 'mribrahim-olom-v1';
  var app = document.getElementById('app');
  var C = window.CURRICULUM;

  /* ---------- state ---------- */
  function blank() {
    return { student: { name: '', gradeId: '', phone: '' }, progress: {}, exams: [], created: Date.now() };
  }
  function load() {
    try {
      var raw = localStorage.getItem(STORE_KEY);
      if (!raw) return blank();
      var s = JSON.parse(raw);
      s.student = s.student || { name: '', gradeId: '', phone: '' };
      s.progress = s.progress || {};
      s.exams = s.exams || [];
      return s;
    } catch (e) { return blank(); }
  }
  function save() {
    try { localStorage.setItem(STORE_KEY, JSON.stringify(state)); } catch (e) {}
  }
  var state = load();

  /* ---------- helpers ---------- */
  function el(html) { var d = document.createElement('div'); d.innerHTML = html.trim(); return d.firstElementChild; }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]; }); }
  function ar(n) { return String(n).replace(/[0-9]/g, function (d) { return '٠١٢٣٤٥٦٧٨٩'[+d]; }); }
  function pct(a, b) { return b ? Math.round((a / b) * 100) : 0; }
  function toast(msg) {
    var t = document.querySelector('.toast');
    if (!t) { t = el('<div class="toast"></div>'); document.body.appendChild(t); }
    t.textContent = msg; t.classList.add('show');
    clearTimeout(t._t); t._t = setTimeout(function () { t.classList.remove('show'); }, 2600);
  }
  function gradeById(id) { return C.grades.filter(function (g) { return g.id === id; })[0] || null; }
  function allLessons(grade) {
    var out = [];
    grade.chapters.forEach(function (ch) { ch.lessons.forEach(function (l) { out.push(l); }); });
    return out;
  }
  function lessonById(id) {
    for (var i = 0; i < C.grades.length; i++) {
      var g = C.grades[i];
      for (var j = 0; j < g.chapters.length; j++) {
        var ch = g.chapters[j];
        for (var k = 0; k < ch.lessons.length; k++) {
          if (ch.lessons[k].id === id) return { grade: g, chapter: ch, lesson: ch.lessons[k] };
        }
      }
    }
    return null;
  }
  function chapterById(id) {
    for (var i = 0; i < C.grades.length; i++) {
      for (var j = 0; j < C.grades[i].chapters.length; j++) {
        if (C.grades[i].chapters[j].id === id) return { grade: C.grades[i], chapter: C.grades[i].chapters[j] };
      }
    }
    return null;
  }
  function doneCount(grade) {
    return allLessons(grade).filter(function (l) { return state.progress[l.id] && state.progress[l.id].done; }).length;
  }
  function gradeScore(grade) {
    var got = 0, tot = 0;
    state.exams.forEach(function (e) {
      if (e.scope && e.scope.indexOf(grade.id) > -1) { got += e.correct; tot += e.total; }
    });
    return { got: got, tot: tot, pct: pct(got, tot) };
  }
  function chapterScore(chapterId) {
    var got = 0, tot = 0;
    state.exams.forEach(function (e) {
      if (!e.scope) return;
      if (e.scope === chapterId) { got += e.correct; tot += e.total; return; }
      if (e.scope.indexOf('lesson:') === 0) {
        var r = lessonById(e.scope.slice(7));
        if (r && r.chapter.id === chapterId) { got += e.correct; tot += e.total; }
      }
    });
    return { got: got, tot: tot, pct: pct(got, tot) };
  }
  function myGrade() { return state.student.gradeId ? gradeById(state.student.gradeId) : null; }

  /* ---------- views ---------- */
  function viewHome() {
    var g = myGrade();
    var cards = C.grades.map(function (gr) {
      var d = doneCount(gr), t = allLessons(gr).length;
      return '<a class="card grade-card" href="#/grade/' + gr.id + '">' +
        '<div class="card-h"><span class="num">' + ar(gr.num) + '</span>' +
        '<div><div class="card-t">' + esc(gr.name) + '</div>' +
        '<div class="card-s">' + ar(gr.chapters.length) + ' فصول · ' + ar(t) + ' دروس</div></div></div>' +
        '<div class="bar"><i style="width:' + pct(d, t) + '%"></i></div>' +
        '<div class="card-s">' + (d ? 'خلصت ' + ar(d) + ' من ' + ar(t) + ' درس' : 'لسه ما بدأتش') + '</div>' +
        '</a>';
    }).join('');

    return '' +
      '<section class="hero">' +
        '<span class="hero-kicker">منهج ٢٠٢٦ / ٢٠٢٧ — الفصل الدراسي الأول</span>' +
        '<h1>العلوم مع <span>مستر إبراهيم عبد الحكيم</span></h1>' +
        '<p>شرح لكل درس بالفيديو، ملخص سريع، وامتحان بيتصحح فورًا — وتقرير لولي الأمر يوضح مستوى الطالب خطوة بخطوة.</p>' +
        '<div class="hero-cta">' +
          (g ? '<a class="btn btn-gold" href="#/grade/' + g.id + '">كمّل من ' + esc(g.short) + '</a>'
             : '<a class="btn btn-gold" href="#/account">ابدأ وسجّل اسمك</a>') +
          '<a class="btn btn-ghost" href="#/chapters">كل الصفوف</a>' +
        '</div>' +
      '</section>' +
      '<section class="section">' +
        '<div class="section-head"><h2>اختر صفك</h2><a class="more" href="#/chapters">الكل</a></div>' +
        '<div class="grid grid-2">' + cards + '</div>' +
      '</section>' +
      '<section class="section">' +
        '<div class="section-head"><h2>أدوات سريعة</h2></div>' +
        '<div class="grid grid-3">' +
          '<a class="card grade-card" href="#/exam/pick"><div class="card-t">امتحان سريع</div><p>امتحان عشوائي على اللي خلصته، ويتصحح فورًا.</p></a>' +
          '<a class="card grade-card" href="#/report"><div class="card-t">تقرير ولي الأمر</div><p>مستوى الطالب، دروسه، ونتائج امتحاناته.</p></a>' +
          '<a class="card grade-card" href="#/account"><div class="card-t">حساب الطالب</div><p>الاسم والصف، وحفظ تقدّمك على الجهاز.</p></a>' +
        '</div>' +
      '</section>';
  }

  function viewChapters() {
    return '<section class="section"><div class="section-head"><h2>الصفوف الدراسية</h2></div>' +
      '<div class="grid grid-2">' + C.grades.map(function (gr) {
        var d = doneCount(gr), t = allLessons(gr).length;
        return '<a class="card grade-card" href="#/grade/' + gr.id + '">' +
          '<div class="card-h"><span class="num">' + ar(gr.num) + '</span><div><div class="card-t">' + esc(gr.name) + '</div>' +
          '<div class="card-s">' + ar(gr.chapters.length) + ' فصول · ' + ar(t) + ' دروس</div></div></div>' +
          '<div class="bar"><i style="width:' + pct(d, t) + '%"></i></div></a>';
      }).join('') + '</div></section>';
  }

  function viewGrade(id) {
    var gr = gradeById(id);
    if (!gr) return viewChapters();
    var d = doneCount(gr), t = allLessons(gr).length, sc = gradeScore(gr);
    var chapters = gr.chapters.map(function (ch, i) {
      var lessons = ch.lessons.map(function (l) {
        var p = state.progress[l.id];
        var badge = p && p.correct != null ? '<span class="ls">' + ar(p.correct) + '/' + ar(p.total) + '</span>' : (p && p.done ? '<span class="ls">اتقري</span>' : '');
        return '<a class="lesson-row' + (p && p.done ? ' done' : '') + '" href="#/lesson/' + l.id + '">' +
          '<span class="dot">' + (p && p.done ? '✓' : ar(i + 1)) + '</span>' +
          '<span class="lt">' + esc(l.title) + '</span>' + badge + '</a>';
      }).join('');
      return '<div class="chapter" data-ch="' + ch.id + '">' +
        '<div class="chapter-h"><span class="idx">' + ar(i + 1) + '</span>' +
        '<span class="ttl">' + esc(ch.title) + '</span>' +
        '<span class="cnt">' + ar(ch.lessons.length) + ' دروس</span></div>' +
        '<div class="chapter-b">' + lessons +
          '<div style="padding:.7rem .95rem"><a class="btn btn-sm" href="#/exam/' + ch.id + '">امتحان على الفصل</a></div>' +
        '</div></div>';
    }).join('');

    return '<div class="crumbs"><a href="#/home">الرئيسية</a> / ' + esc(gr.name) + '</div>' +
      '<section class="section" style="margin-top:.2rem">' +
        '<div class="card">' +
          '<div class="card-h"><div><div class="card-t">' + esc(gr.name) + '</div>' +
          '<div class="card-s">' + ar(gr.chapters.length) + ' فصول · ' + ar(t) + ' دروس</div></div></div>' +
          '<div class="bar"><i style="width:' + pct(d, t) + '%"></i></div>' +
          '<div class="card-s">خلصت ' + ar(d) + ' من ' + ar(t) + (sc.tot ? ' · متوسط الامتحانات ' + ar(sc.pct) + '٪' : '') + '</div>' +
          '<div style="margin-top:.8rem;display:flex;gap:.5rem;flex-wrap:wrap">' +
            '<a class="btn btn-sm btn-gold" href="#/exam/grade:' + gr.id + '">امتحان على الصف كله</a>' +
            '<a class="btn btn-sm" href="#/report">تقرير ولي الأمر</a>' +
          '</div>' +
        '</div>' +
      '</section>' +
      '<section class="section"><div class="section-head"><h2>الفصول</h2></div>' + chapters + '</section>';
  }

  function viewLesson(id) {
    var r = lessonById(id);
    if (!r) return '<div class="empty">الدرس مش موجود.</div>';
    var l = r.lesson, ch = r.chapter, gr = r.grade;
    var p = state.progress[l.id] || {};
    var video = l.video
      ? '<div class="video-wrap"><iframe src="https://www.youtube-nocookie.com/embed/' + esc(l.video) + '?rel=0" title="' + esc(l.title) + '" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowfullscreen loading="lazy"></iframe></div>'
      : '<div class="video-empty"><strong>فيديو الدرس قيد الإعداد</strong>الشرح المكتوب والامتحان شغالين تحت. الفيديوهات بتنزل على <a href="https://www.youtube.com/@Mribrahimscience" target="_blank" rel="noopener">قناة اليوتيوب</a>.</div>';

    var summary = (l.summary && l.summary.length)
      ? '<ul class="summary">' + l.summary.map(function (s) { return '<li>' + s + '</li>'; }).join('') + '</ul>'
      : '<div class="empty">شرح الدرس قيد الإعداد.</div>';

    return '<div class="crumbs"><a href="#/home">الرئيسية</a> / <a href="#/grade/' + gr.id + '">' + esc(gr.short) + '</a> / ' + esc(ch.title) + '</div>' +
      '<h1 class="lesson-title">' + esc(l.title) + '</h1>' +
      '<div class="lesson-meta">' + esc(ch.title) + ' · ' + esc(gr.name) + (p.done ? ' · <span style="color:var(--ok)">تم' + (p.correct != null ? ' · ' + ar(p.correct) + '/' + ar(p.total) : '') + '</span>' : '') + '</div>' +
      video +
      '<section class="section"><div class="section-head"><h2>ملخص الدرس</h2></div>' + summary + '</section>' +
      '<section class="section"><div class="section-head"><h2>امتحان الدرس</h2></div>' +
        (l.quiz && l.quiz.length
          ? '<a class="btn btn-gold btn-block" href="#/exam/lesson:' + l.id + '">ابدأ الامتحان (' + ar(l.quiz.length) + ' أسئلة)</a>'
          : '<div class="empty">أسئلة الدرس قيد الإعداد.</div>') +
      '</section>' +
      '<div style="display:flex;gap:.5rem;flex-wrap:wrap;margin-top:1rem">' +
        '<a class="btn btn-sm" href="#/grade/' + gr.id + '">رجوع للفصول</a>' +
        '<button class="btn btn-sm" id="markDone">علّم الدرس كمقروء</button>' +
      '</div>';
  }

  function viewPickExam() {
    var g = myGrade();
    return '<div class="crumbs"><a href="#/home">الرئيسية</a> / امتحان سريع</div>' +
      '<section class="section"><div class="section-head"><h2>امتحان سريع</h2></div>' +
      '<div class="card"><p>اختار الصف، والامتحان هيتجمع من أسئلة الدروس بشكل عشوائي ويتصحح فورًا.</p>' +
      '<div class="grid grid-2">' + C.grades.map(function (gr) {
        return '<a class="card grade-card" href="#/exam/grade:' + gr.id + '"><div class="card-t">' + esc(gr.name) + '</div>' +
          '<div class="card-s">' + ar(gr.chapters.length) + ' فصول</div></a>';
      }).join('') + '</div>' +
      (g ? '' : '<p class="hint">لسه مسجلتش صفك — تقدر تختار الصف من <a href="#/account">حسابي</a>.</p>') +
      '</div></section>';
  }

  /* ---------- quiz engine ---------- */
  var quiz = null;

  function buildQuiz(scope) {
    var lessons = [];
    if (scope.indexOf('lesson:') === 0) {
      var r = lessonById(scope.slice(7));
      if (!r) return null;
      lessons = [r.lesson];
      quiz = { title: 'امتحان: ' + r.lesson.title, back: '#/lesson/' + r.lesson.id, qs: pickQuestions(lessons, 99), lessonIds: [r.lesson.id], scope: scope };
    } else if (scope.indexOf('grade:') === 0) {
      var gr = gradeById(scope.slice(6));
      if (!gr) return null;
      lessons = allLessons(gr);
      quiz = { title: 'امتحان ' + gr.name, back: '#/grade/' + gr.id, qs: pickQuestions(lessons, 10), lessonIds: lessons.map(function (l) { return l.id; }), scope: scope };
    } else {
      var c = chapterById(scope);
      if (!c) return null;
      lessons = c.chapter.lessons;
      quiz = { title: 'امتحان: ' + c.chapter.title, back: '#/grade/' + c.grade.id, qs: pickQuestions(lessons, 10), lessonIds: lessons.map(function (l) { return l.id; }), scope: scope };
    }
    if (!quiz.qs.length) { quiz = null; return null; }
    quiz.answers = {};
    quiz.checked = false;
    return quiz;
  }

  function pickQuestions(lessons, max) {
    var pool = [];
    lessons.forEach(function (l) {
      (l.quiz || []).forEach(function (q) { pool.push({ lesson: l, q: q }); });
    });
    for (var i = pool.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1)); var t = pool[i]; pool[i] = pool[j]; pool[j] = t;
    }
    return pool.slice(0, max);
  }

  function viewQuiz() {
    if (!quiz) return '<div class="empty">مفيش أسئلة متاحة للامتحان ده لسه.</div>';
    var qs = quiz.qs.map(function (item, i) {
      var q = item.q;
      var opts = q.options.map(function (o, oi) {
        var cls = 'opt';
        if (quiz.checked) {
          if (oi === q.answer) cls += ' right';
          else if (quiz.answers[i] === oi) cls += ' wrong';
        } else if (quiz.answers[i] === oi) cls += ' sel';
        return '<button class="' + cls + '" data-q="' + i + '" data-o="' + oi + '"' + (quiz.checked ? ' disabled' : '') + '>' +
          '<span class="k">' + 'أبجد'[oi] + '</span><span>' + esc(o) + '</span></button>';
      }).join('');
      var why = quiz.checked && q.why ? '<div class="why"><b>ليه؟</b> ' + esc(q.why) + '</div>' : '';
      return '<div class="q"><div class="q-n">سؤال ' + ar(i + 1) + ' من ' + ar(quiz.qs.length) + '</div>' +
        '<div class="q-t">' + esc(q.q) + '</div><div class="opts">' + opts + '</div>' + why + '</div>';
    }).join('');

    var head = '';
    if (quiz.checked) {
      var correct = 0;
      quiz.qs.forEach(function (item, i) { if (quiz.answers[i] === item.q.answer) correct++; });
      var p = pct(correct, quiz.qs.length);
      head = '<div class="result"><div class="score">' + ar(correct) + ' / ' + ar(quiz.qs.length) + '</div>' +
        '<div class="grade">' + (p >= 85 ? 'ممتاز، كمل كده' : p >= 65 ? 'كويس، راجع الأسئلة الغلط' : p >= 50 ? 'محتاج مراجعة للدرس' : 'راجع الدرس تاني وابدأ من الأول') +
        ' · ' + ar(p) + '٪</div></div>';
    }

    var answered = Object.keys(quiz.answers).length;
    return '<div class="crumbs"><a href="' + quiz.back + '">رجوع</a> / امتحان</div>' +
      '<h1 class="lesson-title">' + esc(quiz.title) + '</h1>' +
      '<div class="lesson-meta">' + ar(quiz.qs.length) + ' أسئلة · التصحيح فوري</div>' +
      head + qs +
      '<div style="margin-top:.8rem;display:flex;gap:.5rem;flex-wrap:wrap">' +
      (quiz.checked
        ? '<button class="btn btn-gold" id="retryQuiz">جرّب تاني</button><a class="btn" href="' + quiz.back + '">رجوع للدرس</a>'
        : '<button class="btn btn-gold btn-block" id="submitQuiz">صحّح الامتحان (' + ar(answered) + '/' + ar(quiz.qs.length) + ')</button>') +
      '</div>';
  }

  /* ---------- report ---------- */
  function viewReport() {
    var g = myGrade();
    if (!g) {
      return '<section class="section"><div class="section-head"><h2>تقرير ولي الأمر</h2></div>' +
        '<div class="empty">سجّل اسم الطالب وصفه من <a href="#/account">حسابي</a> الأول، وبعدها التقرير يظهر هنا.</div></section>';
    }
    var lessons = allLessons(g), d = doneCount(g), sc = gradeScore(g);
    var rows = g.chapters.map(function (ch, i) {
      var tot = ch.lessons.length;
      var dn = ch.lessons.filter(function (l) { return state.progress[l.id] && state.progress[l.id].done; }).length;
      var cs = chapterScore(ch.id);
      return '<tr><td>' + ar(i + 1) + '. ' + esc(ch.title) + '</td><td>' + ar(dn) + '/' + ar(tot) + '</td><td>' + (cs.tot ? ar(cs.pct) + '٪' : '—') + '</td></tr>';
    }).join('');

    var exams = state.exams.slice(-8).reverse();
    var examRows = exams.length ? exams.map(function (e) {
      var dd = new Date(e.at);
      return '<tr><td>' + esc(e.title) + '</td><td>' + ar(e.correct) + '/' + ar(e.total) + '</td><td>' + ar(pct(e.correct, e.total)) + '٪</td>' +
        '<td>' + ar(dd.getDate()) + '/' + ar(dd.getMonth() + 1) + '</td></tr>';
    }).join('') : '';

    var weak = g.chapters.filter(function (ch) {
      var cs = chapterScore(ch.id);
      return cs.tot && cs.pct < 65;
    }).map(function (ch) { return ch.title; });

    return '<div class="crumbs"><a href="#/home">الرئيسية</a> / تقرير ولي الأمر</div>' +
      '<div class="report-head">' +
        '<div class="report-name">' + (state.student.name ? esc(state.student.name) : 'طالب') + '</div>' +
        '<div class="report-sub">' + esc(g.name) + ' · العلوم · منهج ٢٠٢٦/٢٠٢٧</div>' +
        '<div class="stats">' +
          '<div class="stat"><b>' + ar(pct(d, lessons.length)) + '٪</b><span>نسبة الإنجاز</span></div>' +
          '<div class="stat"><b>' + ar(d) + '/' + ar(lessons.length) + '</b><span>دروس تمت</span></div>' +
          '<div class="stat"><b>' + (sc.tot ? ar(sc.pct) + '٪' : '—') + '</b><span>متوسط الامتحانات</span></div>' +
        '</div>' +
        '<div class="bar"><i style="width:' + pct(d, lessons.length) + '%"></i></div>' +
      '</div>' +
      '<section class="section"><div class="section-head"><h2>التقدّم حسب الفصول</h2></div>' +
        '<div class="card" style="padding:.4rem .8rem"><table class="tbl"><thead><tr><th>الفصل</th><th>دروس</th><th>امتحانات</th></tr></thead><tbody>' + rows + '</tbody></table></div>' +
      '</section>' +
      (examRows ? '<section class="section"><div class="section-head"><h2>آخر الامتحانات</h2></div>' +
        '<div class="card" style="padding:.4rem .8rem"><table class="tbl"><thead><tr><th>الامتحان</th><th>الدرجة</th><th>النسبة</th><th>التاريخ</th></tr></thead><tbody>' + examRows + '</tbody></table></div></section>' : '') +
      '<section class="section"><div class="section-head"><h2>ملاحظات</h2></div><div class="card">' +
        '<p>' + (weak.length ? 'محتاج مراجعة في: <b style="color:var(--gold)">' + weak.map(esc).join(' · ') + '</b>' : (d ? 'المستوى متوازن على الفصول اللي خلصها.' : 'لسه ما بدأش. ابدأ من أول درس في الصف.')) + '</p>' +
        '<p class="card-s">التقرير ده بيتحسب من نشاط الطالب على الجهاز نفسه. مفيش بيانات بتطلع لأي سيرفر.</p>' +
        '<button class="btn btn-sm no-print" onclick="window.print()">طباعة / حفظ PDF</button>' +
      '</div></section>';
  }

  /* ---------- account ---------- */
  function viewAccount() {
    var s = state.student;
    var opts = C.grades.map(function (g) {
      return '<option value="' + g.id + '"' + (s.gradeId === g.id ? ' selected' : '') + '>' + esc(g.name) + '</option>';
    }).join('');
    return '<div class="crumbs"><a href="#/home">الرئيسية</a> / حسابي</div>' +
      '<section class="section"><div class="section-head"><h2>حساب الطالب</h2></div>' +
      '<div class="card">' +
        '<div class="field"><label for="stName">اسم الطالب</label>' +
        '<input id="stName" type="text" placeholder="اكتب اسمك" value="' + esc(s.name) + '" autocomplete="name"></div>' +
        '<div class="field"><label for="stGrade">الصف</label><select id="stGrade"><option value="">اختر الصف</option>' + opts + '</select></div>' +
        '<div class="field"><label for="stPhone">رقم ولي الأمر (اختياري)</label>' +
        '<input id="stPhone" type="tel" inputmode="tel" placeholder="01xxxxxxxxx" value="' + esc(s.phone) + '"></div>' +
        '<p class="hint">الرقم اختياري، وبيتحفظ على جهازك بس — مفيش رسائل ولا سيرفر.</p>' +
        '<button class="btn btn-gold btn-block" id="saveStudent">حفظ</button>' +
      '</div></section>' +
      '<section class="section"><div class="section-head"><h2>بياناتك</h2></div><div class="card">' +
        '<p class="card-s">كل التقدم ونتائج الامتحانات محفوظة على المتصفح اللي بتستخدمه. لو غيّرت الموبايل أو مسحت بيانات المتصفح، التقدم بيروح.</p>' +
        '<div style="display:flex;gap:.5rem;flex-wrap:wrap">' +
          '<button class="btn btn-sm" id="exportData">تصدير نسخة</button>' +
          '<button class="btn btn-sm" id="importData">استرجاع نسخة</button>' +
          '<button class="btn btn-sm" id="resetData" style="color:var(--bad)">مسح كل البيانات</button>' +
        '</div>' +
      '</div></section>' +
      '<section class="section"><div class="section-head"><h2>تثبيت التطبيق</h2></div><div class="card">' +
        '<p class="card-s">من كروم على الأندرويد: قائمة ⋮ ← «إضافة إلى الشاشة الرئيسية». من سفاري على الآيفون: زر المشاركة ← «إضافة إلى الشاشة الرئيسية».</p>' +
      '</div></section>';
  }

  /* ---------- router ---------- */
  function route() {
    var hash = location.hash.replace(/^#/, '') || '/home';
    var parts = hash.split('/').filter(Boolean);
    var html = '', title = 'العلوم مع مستر إبراهيم عبد الحكيم';

    if (parts[0] === 'home' || !parts.length) { html = viewHome(); }
    else if (parts[0] === 'chapters') { html = viewChapters(); title = 'الصفوف · ' + title; }
    else if (parts[0] === 'grade' && parts[1]) { var g = gradeById(parts[1]); html = viewGrade(parts[1]); if (g) title = g.name + ' · ' + title; }
    else if (parts[0] === 'lesson' && parts[1]) { var r = lessonById(parts[1]); html = viewLesson(parts[1]); if (r) title = r.lesson.title + ' · ' + title; }
    else if (parts[0] === 'exam') {
      if (parts[1] === 'pick' || !parts[1]) { html = viewPickExam(); title = 'امتحان سريع · ' + title; }
      else {
        var scope = parts.slice(1).join('/');
        if (!quiz || quiz.scope !== scope) { quiz = null; buildQuiz(scope); }
        html = viewQuiz(); title = 'امتحان · ' + title;
      }
    }
    else if (parts[0] === 'report') { html = viewReport(); title = 'تقرير ولي الأمر · ' + title; }
    else if (parts[0] === 'account') { html = viewAccount(); title = 'حسابي · ' + title; }
    else { html = viewHome(); }

    app.innerHTML = html;
    document.title = title;
    window.scrollTo(0, 0);
    markTab(parts[0] || 'home');
    bind();
  }

  function markTab(name) {
    var map = { home: 'home', chapters: 'chapters', grade: 'chapters', lesson: 'chapters', exam: 'chapters', report: 'report', account: 'account' };
    var on = map[name] || 'home';
    Array.prototype.forEach.call(document.querySelectorAll('#tabbar a'), function (a) {
      a.classList.toggle('on', a.getAttribute('data-tab') === on);
    });
  }

  function bind() {
    Array.prototype.forEach.call(document.querySelectorAll('.chapter-h'), function (h) {
      h.addEventListener('click', function () { h.parentNode.classList.toggle('open'); });
    });

    var md = document.getElementById('markDone');
    if (md) md.addEventListener('click', function () {
      var r = lessonById(location.hash.split('/')[2]);
      if (!r) return;
      var p = state.progress[r.lesson.id] || {};
      p.done = true; p.at = Date.now();
      state.progress[r.lesson.id] = p; save();
      toast('تم تعليم الدرس كمقروء'); route();
    });

    var ss = document.getElementById('saveStudent');
    if (ss) ss.addEventListener('click', function () {
      state.student.name = document.getElementById('stName').value.trim();
      state.student.gradeId = document.getElementById('stGrade').value;
      state.student.phone = document.getElementById('stPhone').value.trim();
      save(); toast('تم الحفظ'); route();
    });

    var ex = document.getElementById('exportData');
    if (ex) ex.addEventListener('click', function () {
      var blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
      var a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = 'olom-backup-' + new Date().toISOString().slice(0, 10) + '.json';
      a.click();
    });

    var im = document.getElementById('importData');
    if (im) im.addEventListener('click', function () {
      var inp = document.createElement('input'); inp.type = 'file'; inp.accept = 'application/json';
      inp.onchange = function () {
        var f = inp.files[0]; if (!f) return;
        var fr = new FileReader();
        fr.onload = function () {
          try {
            var d = JSON.parse(fr.result);
            if (!d || typeof d !== 'object') throw 0;
            state = d; state.student = state.student || {}; state.progress = state.progress || {}; state.exams = state.exams || [];
            save(); toast('تم استرجاع النسخة'); route();
          } catch (e) { toast('الملف مش صالح'); }
        };
        fr.readAsText(f);
      };
      inp.click();
    });

    var rs = document.getElementById('resetData');
    if (rs) rs.addEventListener('click', function () {
      if (confirm('هتمسح كل التقدم ونتائج الامتحانات من الجهاز. متأكد؟')) {
        state = blank(); save(); toast('تم المسح'); route();
      }
    });

    Array.prototype.forEach.call(document.querySelectorAll('.opt'), function (b) {
      b.addEventListener('click', function () {
        if (quiz.checked) return;
        var qi = +b.getAttribute('data-q'), oi = +b.getAttribute('data-o');
        quiz.answers[qi] = oi;
        route();
      });
    });

    var sub = document.getElementById('submitQuiz');
    if (sub) sub.addEventListener('click', function () {
      var unanswered = quiz.qs.length - Object.keys(quiz.answers).length;
      if (unanswered > 0 && !confirm('فيه ' + unanswered + ' سؤال مش مجاوب عليهم. تصحح كده؟')) return;
      quiz.checked = true;
      var correct = 0;
      quiz.qs.forEach(function (item, i) { if (quiz.answers[i] === item.q.answer) correct++; });

      state.exams.push({ title: quiz.title, correct: correct, total: quiz.qs.length, at: Date.now(), scope: quiz.scope });
      (quiz.lessonIds || []).forEach(function (lid) {
        var p = state.progress[lid] || {};
        p.done = true; p.at = Date.now();
        state.progress[lid] = p;
      });
      save(); route();
    });

    var rt = document.getElementById('retryQuiz');
    if (rt) rt.addEventListener('click', function () { var s = quiz.scope; quiz = null; buildQuiz(s); route(); });
  }

  /* ---------- boot ---------- */
  var deferredPrompt = null;
  window.addEventListener('beforeinstallprompt', function (e) {
    e.preventDefault(); deferredPrompt = e;
    var b = document.getElementById('installBtn');
    if (b) b.hidden = false;
  });
  document.addEventListener('click', function (e) {
    if (e.target && e.target.id === 'installBtn') {
      var b = document.getElementById('installBtn');
      if (deferredPrompt) { deferredPrompt.prompt(); deferredPrompt = null; b.hidden = true; }
      else { toast('من قائمة المتصفح: إضافة إلى الشاشة الرئيسية'); }
    }
  });

  window.addEventListener('hashchange', route);
  route();

  if ('serviceWorker' in navigator) {
    window.addEventListener('load', function () {
      navigator.serviceWorker.register('sw.js').catch(function () {});
    });
  }
})();
