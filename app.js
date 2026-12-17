(() => {
  "use strict";
  const data = window.GRADE7;
  const appView = document.getElementById("appView");
  const STORAGE = "nem-kham-pha-7-progress-v1";
  const blankProgress = () => ({ stars: 0, best: {}, completed: [], sessions: 0, sound: true, lastDay: "" });
  let progress = loadProgress();
  let state = { page: "home", subjectId: "math", unitId: "", slide: 0, run: null, examFilter: "all" };
  let installPrompt = null;
  let installed = false;

  function loadProgress() {
    try { return { ...blankProgress(), ...JSON.parse(localStorage.getItem(STORAGE) || "{}") }; }
    catch { return blankProgress(); }
  }
  function saveProgress() {
    try { localStorage.setItem(STORAGE, JSON.stringify(progress)); } catch { /* Thiết bị có thể chặn bộ nhớ cục bộ. */ }
  }
  function escapeHtml(value) {
    return String(value ?? "").replace(/[&<>"']/g, char => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[char]);
  }
  function shuffle(items) {
    const copy = [...items];
    for (let i = copy.length - 1; i > 0; i -= 1) { const j = Math.floor(Math.random() * (i + 1)); [copy[i], copy[j]] = [copy[j], copy[i]]; }
    return copy;
  }
  function selectedSubject() { return data.subjects.find(subject => subject.id === state.subjectId) || data.subjects[0]; }
  function selectedUnit() { return selectedSubject().units.find(unit => unit.id === state.unitId); }
  function questionCount(subject) { return subject.units.reduce((sum, unit) => sum + unit.questions.length, 0); }
  function allBank() { return data.subjects.flatMap(subject => subject.units.flatMap(unit => unit.questions.map((question, index) => ({ ...question, id: `${unit.id}-${index}`, unitId: unit.id, unitTitle: unit.title, subjectId: subject.id, subjectTitle: subject.title })))); }
  function iconFor(subject) { return subject.id === "math" ? "∑" : "✺"; }
  function percent(score, total) { return total ? Math.round(score / total * 100) : 0; }
  function setHeader() {
    document.getElementById("starCount").textContent = String(progress.stars);
    document.getElementById("soundIcon").textContent = progress.sound ? "♫" : "♪";
    document.getElementById("soundLabel").textContent = progress.sound ? "Âm thanh" : "Đã tắt";
    document.getElementById("soundToggle").setAttribute("aria-label", progress.sound ? "Tắt âm thanh" : "Bật âm thanh");
    document.getElementById("installButton").hidden = installed;
    document.querySelectorAll(".nav-link").forEach(button => button.classList.toggle("active", (state.page === "home" && button.dataset.action === "home") || ((state.page === "exams" || state.page === "result" && state.run?.mode === "exam") && button.dataset.action === "open-exams")));
  }
  function render() {
    setHeader();
    if (state.page === "home") appView.innerHTML = homeTemplate();
    else if (state.page === "lesson") appView.innerHTML = lessonTemplate();
    else if (state.page === "quiz" || state.page === "exam") appView.innerHTML = quizTemplate();
    else if (state.page === "exams") appView.innerHTML = examsTemplate();
    else if (state.page === "result") appView.innerHTML = resultTemplate();
    appView.focus({ preventScroll: true });
  }

  function homeTemplate() {
    const subject = selectedSubject();
    const unitDone = progress.completed.length;
    const bestScores = Object.values(progress.best);
    const bestPercent = bestScores.length ? Math.max(...bestScores.map(item => item.percent || 0)) : 0;
    const allModules = subject.units.map((unit, index) => `
      <article class="unit-card ${subject.id === "science" ? "science-card" : "math-card"}">
        <div class="unit-card-top"><span class="unit-icon">${escapeHtml(unit.icon)}</span><span class="chapter-tag">${escapeHtml(unit.chapter)}</span></div>
        <h3>${escapeHtml(unit.title)}</h3><p>${escapeHtml(unit.goal)}</p>
        <div class="unit-meta"><span>${unit.questions.length} câu · 4 dạng</span>${progress.best[unit.id] ? `<span class="best-tag">Tốt nhất ${progress.best[unit.id].percent}%</span>` : `<span>${index + 1} / ${subject.units.length}</span>`}</div>
        <div class="unit-actions"><button type="button" class="outline-button" data-action="open-lesson" data-unit="${unit.id}">Xem bài học</button><button type="button" class="small-primary" data-action="start-unit" data-unit="${unit.id}">Luyện tập <span>→</span></button></div>
      </article>`).join("");
    return `
      <section class="hero-panel">
        <div class="hero-copy"><p class="eyebrow">CHÀO MỪNG ĐẾN GÓC HỌC CỦA NEM</p><h1>Mỗi câu hỏi mở ra<br><em>một điều thú vị.</em></h1><p class="hero-lede">Học bằng hình, thử bằng bài tập, rồi tự tin áp dụng kiến thức vào những điều quanh em.</p>
          <div class="hero-actions"><button class="primary-button" type="button" data-action="start-daily">Bắt đầu 10 phút học <span>→</span></button><button class="text-button" type="button" data-action="open-exams">Xem đề kiểm tra</button></div>
          <div class="hero-note"><span class="pulse-dot"></span> Slide và bài tập dùng được ngoại tuyến sau khi tải trang.</div>
        </div>
        <div class="hero-art"><div class="orbit orbit-one"></div><div class="orbit orbit-two"></div><span class="floating-chip chip-a">x²</span><span class="floating-chip chip-b">H₂O</span><span class="floating-chip chip-c">✦</span><img src="./nem%20chibi.png" alt="Nem, nhân vật chibi trong ảnh bạn gửi" /></div>
        <div class="stats-rail"><div><strong>${progress.stars}</strong><span>sao tích lũy</span></div><div><strong>${unitDone}<small>/${data.subjects.reduce((sum, item) => sum + item.units.length, 0)}</small></strong><span>chủ đề đã học</span></div><div><strong>${bestPercent}<small>%</small></strong><span>điểm cao nhất</span></div></div>
      </section>
      <section class="dashboard-row">
        <div class="section-title"><div><p class="eyebrow">CHỌN HÀNH TRÌNH</p><h2>Hôm nay mình học gì?</h2></div><span class="section-aside">${questionCount(subject)} câu hỏi đang chờ em</span></div>
        <div class="subject-switch" role="tablist" aria-label="Chọn môn học">${data.subjects.map(item => `<button type="button" role="tab" aria-selected="${item.id === state.subjectId}" class="subject-tab ${item.id === state.subjectId ? "selected" : ""} ${item.theme}" data-action="select-subject" data-subject="${item.id}"><span class="tab-symbol">${item.icon}</span><span><strong>${item.title}</strong><small>${item.subtitle}</small></span><span class="tab-arrow">↗</span></button>`).join("")}</div>
        <div class="unit-heading"><div><span class="eyebrow">${subject.id === "math" ? "TỪ SỐ HỮU TỈ ĐẾN HÌNH KHỐI" : "TỪ NGUYÊN TỬ ĐẾN SINH VẬT"}</span><h2>${subject.title}</h2></div><button type="button" class="text-button" data-action="open-exams">Mở ngân hàng đề <span>→</span></button></div>
        <div class="unit-grid">${allModules}</div>
      </section>
      <section class="exam-strip"><div class="exam-strip-mark">✎</div><div><p class="eyebrow">ÔN TẬP CÓ CHỌN LỌC</p><h2>Đề ngắn, đề theo môn và thử thách liên môn</h2><p>Đề tự trộn từ hơn ${data.subjects.reduce((sum, item) => sum + questionCount(item), 0)} câu hỏi. Mỗi lượt đổi thứ tự câu và tập trung nhiều chủ đề khác nhau.</p></div><button type="button" class="outline-button" data-action="open-exams">Chọn đề <span>→</span></button></section>
      <section class="source-footnote"><span>✦</span><p>Khung chủ đề bám theo SGK Toán 7 và Khoa học tự nhiên 7 bộ Kết nối tri thức trong thư mục. Câu hỏi và hình minh họa được biên soạn riêng; cần giáo viên xác minh nội dung theo kế hoạch dạy học của trường.</p></section>`;
  }

  function lessonTemplate() {
    const unit = selectedUnit();
    if (!unit) { state.page = "home"; return homeTemplate(); }
    const slide = unit.slides[state.slide];
    const theory = unit.theory || { intro: "", concepts: [], example: { task: "", steps: [], answer: "" }, tips: [], trap: "" };
    const steps = unit.slides.map((item, i) => `<button type="button" class="slide-step ${i === state.slide ? "active" : ""} ${i < state.slide ? "done" : ""}" data-action="slide-to" data-slide="${i}" aria-label="Slide ${i + 1}: ${escapeHtml(item.title)}"><span>${i < state.slide ? "✓" : `0${i + 1}`}</span></button>`).join("");
    const concepts = theory.concepts.map(item => `<li>${escapeHtml(item)}</li>`).join("");
    const tips = theory.tips.map(item => `<li>${escapeHtml(item)}</li>`).join("");
    const workedSteps = theory.example.steps.map((item, index) => `<li><span>${index + 1}</span><p>${escapeHtml(item)}</p></li>`).join("");
    return `<section class="lesson-view">
      <div class="view-back"><button type="button" class="back-button" data-action="home">← Quay lại hành trình</button><span>${selectedSubject().title} <i>·</i> ${escapeHtml(unit.chapter)}</span></div>
      <div class="lesson-heading"><div><p class="eyebrow">${escapeHtml(unit.chapter)}</p><h1>${escapeHtml(unit.title)}</h1><p>${escapeHtml(unit.goal)}</p></div><span class="lesson-big-icon">${escapeHtml(unit.icon)}</span></div>
      <div class="slide-layout"><aside class="slide-aside"><div class="slide-aside-top"><span class="eyebrow">SLIDE TƯƠNG TÁC</span><span>${state.slide + 1} / ${unit.slides.length}</span></div><div class="slide-steps">${steps}</div><h2>${escapeHtml(slide.title)}</h2><p>${escapeHtml(slide.text)}</p><span class="slide-label">${escapeHtml(slide.label)}</span><div class="slide-controls"><button type="button" class="circle-button" data-action="slide-prev" ${state.slide === 0 ? "disabled" : ""} aria-label="Slide trước">←</button><button type="button" class="circle-button next" data-action="slide-next" ${state.slide === unit.slides.length - 1 ? "disabled" : ""} aria-label="Slide tiếp">→</button></div></aside><div class="visual-stage"><span class="visual-stage-label">${escapeHtml(unit.title)}</span>${visualFor(unit)}<div class="visual-caption">Quan sát hình minh họa rồi dùng nút mũi tên để theo dõi từng bước.</div></div></div>
      <div class="remember-card"><span class="remember-mark">✓</span><div><p class="eyebrow">NEM NHẮC NHẸ</p><p>${escapeHtml(unit.remember)}</p></div></div>
      <section class="knowledge-section"><div class="knowledge-heading"><div><p class="eyebrow">ÔN TẬP TỪNG BƯỚC</p><h2>Kiến thức chi tiết & cách làm</h2></div><span>${theory.concepts.length} ý trọng tâm · ví dụ giải mẫu</span></div><p class="knowledge-intro">${escapeHtml(theory.intro)}</p><div class="knowledge-grid">
        <article class="knowledge-card core-card"><div class="knowledge-card-title"><span>01</span><h3>Hiểu và nhớ</h3></div><ul>${concepts}</ul></article>
        <article class="knowledge-card example-card"><div class="knowledge-card-title"><span>02</span><h3>Ví dụ giải từng bước</h3></div><p class="example-task">${escapeHtml(theory.example.task)}</p><ol class="worked-steps">${workedSteps}</ol><div class="example-result"><b>Kết luận</b><span>${escapeHtml(theory.example.answer)}</span></div></article>
        <article class="knowledge-card tips-card"><div class="knowledge-card-title"><span>03</span><h3>Mẹo làm bài</h3></div><ul>${tips}</ul></article>
        <article class="knowledge-card trap-card"><div class="knowledge-card-title"><span>!</span><h3>Lỗi dễ nhầm</h3></div><p>${escapeHtml(theory.trap)}</p></article>
      </div></section>
      <div class="lesson-bottom"><p>Chủ đề có ${unit.questions.length} câu thực hành: trắc nghiệm, đúng/sai, chọn nhiều và nhập kết quả. Có lời giải sau mỗi câu.</p><button type="button" class="primary-button" data-action="start-unit" data-unit="${unit.id}">Luyện ${unit.questions.length} câu <span>→</span></button></div>
    </section>`;
  }

  function visualFor(unit) {
    const common = `role="img" aria-label="Hình minh họa ${escapeHtml(unit.title)}"`;
    const diagrams = {
      method: `<svg ${common} viewBox="0 0 620 300"><path d="M99 151h420" stroke="#b6b2eb" stroke-width="5" stroke-dasharray="8 9"/><circle cx="115" cy="151" r="43" fill="#eeeefe" stroke="#7772bc" stroke-width="4"/><circle cx="260" cy="151" r="43" fill="#ffe9dc" stroke="#e18c77" stroke-width="4"/><circle cx="405" cy="151" r="43" fill="#e6f2e8" stroke="#79a487" stroke-width="4"/><text x="94" y="160">?</text><text x="241" y="160">✓</text><text x="388" y="160">↗</text><text x="82" y="226">Câu hỏi</text><text x="218" y="226">Thử nghiệm</text><text x="362" y="226">Bằng chứng</text><text x="210" y="76">đo · ghi · so sánh · kết luận</text></svg>`,
      numberline: `<svg ${common} viewBox="0 0 620 300"><path class="diagram-axis" d="M70 154H550"/><path class="diagram-tick" d="M130 139v30m110-30v30m110-30v30m110-30v30"/><path class="diagram-arrow" d="m544 147 12 7-12 7"/><circle cx="240" cy="154" r="12" fill="#a7a1eb"/><circle cx="350" cy="154" r="12" fill="#ec8ca2"/><circle cx="460" cy="154" r="12" fill="#84b6a2"/><text x="130" y="211">−2</text><text x="240" y="211">−1</text><text x="350" y="211">0</text><text x="460" y="211">1</text><text x="350" y="115">0</text><text x="240" y="115">−¾</text><text x="460" y="115">⅔</text></svg>`,
      root: `<svg ${common} viewBox="0 0 620 300"><path d="M110 222V80h185v142z" fill="#e9e7ff" stroke="#6f68bd" stroke-width="4"/><path d="M110 80h185M295 80v142" stroke="#b1abd9" stroke-width="2" stroke-dasharray="6 7"/><text x="175" y="158">9</text><text x="180" y="250">√81 = 9</text><circle cx="423" cy="151" r="83" fill="#fff1e2" stroke="#e6ac6d" stroke-width="4"/><path d="M423 151l58-58m-58 58h-73" stroke="#d47f6c" stroke-width="4"/><text x="405" y="160">√2</text><text x="395" y="253">1 &lt; √2 &lt; 2</text></svg>`,
      parallel: `<svg ${common} viewBox="0 0 620 300"><path d="M95 90h425M95 205h425" class="diagram-line"/><path d="M215 247 390 45" class="diagram-accent"/><path d="M254 92a50 50 0 0 0 34 34M353 204a48 48 0 0 1 35-33" fill="none" stroke="#da7e91" stroke-width="5"/><text x="125" y="78">a</text><text x="125" y="195">b</text><text x="300" y="85">so le trong</text><text x="285" y="269">d cắt a, b</text></svg>`,
      triangles: `<svg ${common} viewBox="0 0 620 300"><path d="M92 238 194 70l141 168z" fill="#e8e7ff" stroke="#6963ae" stroke-width="5"/><path d="M285 238 387 70l141 168z" fill="#ffecde" stroke="#d58b67" stroke-width="5"/><path d="M124 202l17 10m-8-31 17 10m282-11 17 10m-8-31 17 10" stroke="#db7089" stroke-width="5"/><path d="M179 95l12 18m205-18 12 18" stroke="#87a98f" stroke-width="5"/><text x="205" y="275">△ABC</text><text x="402" y="275">△DEF</text></svg>`,
      triangle: `<svg ${common} viewBox="0 0 620 300"><path d="M125 238 300 55l188 183z" fill="#f0efff" stroke="#726db7" stroke-width="5"/><path d="M300 55v183" stroke="#e68991" stroke-width="5" stroke-dasharray="8 7"/><path d="M288 222h24v16" fill="none" stroke="#5e7d76" stroke-width="4"/><circle cx="300" cy="183" r="8" fill="#e68991"/><text x="267" y="277">đường cao</text><text x="112" y="265">B</text><text x="495" y="265">C</text><text x="295" y="45">A</text></svg>`,
      data: `<svg ${common} viewBox="0 0 620 300"><path d="M93 245V57M93 245h448" class="diagram-axis"/><path d="M137 236v-44h63v44m36 0v-90h63v90m36 0v-132h63v132m36 0v-166h63v166" fill="#b6b2eb"/><path d="m125 194 112-48 100-46 97-42" fill="none" stroke="#e48798" stroke-width="5"/><circle cx="125" cy="194" r="7" fill="#e48798"/><circle cx="237" cy="146" r="7" fill="#e48798"/><circle cx="337" cy="100" r="7" fill="#e48798"/><circle cx="434" cy="58" r="7" fill="#e48798"/><text x="276" y="282">thời gian</text><text x="32" y="164" transform="rotate(-90 32 164)">giá trị</text></svg>`,
      ratio: `<svg ${common} viewBox="0 0 620 300"><path d="M100 237h182M100 237V75M338 237h182M338 237V75" class="diagram-axis"/><path d="M110 225 267 88" stroke="#7e79c8" stroke-width="6"/><path d="M348 90 509 225" stroke="#e68991" stroke-width="6"/><circle cx="192" cy="154" r="8" fill="#7e79c8"/><circle cx="430" cy="158" r="8" fill="#e68991"/><text x="123" y="65">Tỉ lệ thuận y = kx</text><text x="355" y="65">Tỉ lệ nghịch xy = a</text><text x="169" y="274">x tăng → y tăng</text><text x="397" y="274">x tăng → y giảm</text></svg>`,
      algebra: `<svg ${common} viewBox="0 0 620 300"><path d="M115 100h390M180 100v58m260-58v58M130 161h110m-55 0v55m192-55h110m-55 0v55M210 220h160" fill="none" stroke="#625e91" stroke-width="6" stroke-linecap="round"/><path d="M235 220v17m16-17v17m16-17v17m16-17v17m16-17v17" stroke="#e4889c" stroke-width="6"/><rect x="117" y="160" width="28" height="28" rx="6" fill="#c9c5f4"/><rect x="385" y="160" width="28" height="28" rx="6" fill="#f8cfb8"/><text x="205" y="76">2x + 3</text><text x="230" y="278">x + x + 2 = 2x + 2</text></svg>`,
      probability: `<svg ${common} viewBox="0 0 620 300"><circle cx="290" cy="152" r="105" fill="#eeeefe" stroke="#7771bc" stroke-width="4"/><path d="M290 152V47a105 105 0 0 1 91 52z" fill="#e8889c"/><path d="M290 152 381 99a105 105 0 0 1-33 131z" fill="#f2cb75"/><path d="M290 152 348 230a105 105 0 0 1-116-6z" fill="#99c4aa"/><path d="M290 152 232 224a105 105 0 0 1-43-126z" fill="#b8b3e8"/><path d="M290 152 189 98a105 105 0 0 1 101-51z" fill="#ffd8bd"/><circle cx="290" cy="152" r="8" fill="#49466f"/><text x="420" y="137">20 lần thử</text><text x="420" y="174">7 lần đỏ</text><text x="420" y="211">Pₜₙ = 7/20</text></svg>`,
      solid: `<svg ${common} viewBox="0 0 620 300"><path d="M177 95 329 57l126 53-151 43z" fill="#d7d4f6" stroke="#625e91" stroke-width="4"/><path d="M177 95v130l127 54V153z" fill="#b1addf" stroke="#625e91" stroke-width="4"/><path d="M304 153v126l151-65V110z" fill="#eeeafa" stroke="#625e91" stroke-width="4"/><text x="212" y="182">dài</text><text x="362" y="193">rộng</text><text x="315" y="243">cao</text><text x="213" y="286">V = dài × rộng × cao</text></svg>`,
      atom: `<svg ${common} viewBox="0 0 620 300"><ellipse cx="300" cy="150" rx="160" ry="57" fill="none" stroke="#8d88c6" stroke-width="4"/><ellipse cx="300" cy="150" rx="160" ry="57" fill="none" stroke="#e68b9b" stroke-width="4" transform="rotate(60 300 150)"/><ellipse cx="300" cy="150" rx="160" ry="57" fill="none" stroke="#84b59c" stroke-width="4" transform="rotate(-60 300 150)"/><circle cx="300" cy="150" r="35" fill="#f2c66d"/><circle cx="300" cy="150" r="14" fill="#e98a98"/><circle cx="443" cy="93" r="11" fill="#8580cb"/><circle cx="171" cy="180" r="11" fill="#8580cb"/><circle cx="364" cy="209" r="11" fill="#8580cb"/><text x="252" y="239">Hạt nhân</text><text x="438" y="71">electron</text></svg>`,
      molecule: `<svg ${common} viewBox="0 0 620 300"><path d="M220 146h81M333 146h73" stroke="#625e91" stroke-width="17" stroke-linecap="round"/><circle cx="183" cy="146" r="48" fill="#8b86cc"/><circle cx="310" cy="146" r="41" fill="#e88999"/><circle cx="449" cy="146" r="48" fill="#8b86cc"/><text x="163" y="156">H</text><text x="294" y="156">O</text><text x="430" y="156">H</text><text x="205" y="253">2 nguyên tử H + 1 nguyên tử O → H₂O</text></svg>`,
      speed: `<svg ${common} viewBox="0 0 620 300"><path d="M96 242V55M96 242h442" class="diagram-axis"/><path d="M125 220 483 72" fill="none" stroke="#dd8295" stroke-width="7"/><circle cx="125" cy="220" r="9" fill="#7b76bf"/><circle cx="483" cy="72" r="9" fill="#7b76bf"/><path d="M125 220v22m0-22h76" stroke="#7b76bf" stroke-width="3" stroke-dasharray="5 5"/><text x="248" y="171">độ dốc = tốc độ</text><text x="290" y="279">thời gian (s)</text><text x="35" y="167" transform="rotate(-90 35 167)">quãng đường (m)</text></svg>`,
      sound: `<svg ${common} viewBox="0 0 620 300"><path d="M68 154h76l62-59v118l-62-59m202 0q35-42 0-84m35 124q69-81 0-162m39 200q103-120 0-238" fill="none" stroke="#7772bc" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/><path d="M118 54v200" stroke="#e68a9d" stroke-width="5" stroke-dasharray="7 8"/><text x="93" y="282">nguồn âm dao động</text><text x="388" y="282">sóng âm lan truyền</text></svg>`,
      light: `<svg ${common} viewBox="0 0 620 300"><path d="M469 55v197" stroke="#625e91" stroke-width="9"/><path d="M125 223 333 117 464 223" fill="none" stroke="#e38798" stroke-width="6"/><path d="M464 223v-134" stroke="#9e9acb" stroke-width="3" stroke-dasharray="7 7"/><path d="m451 96 13-14 13 14" fill="none" stroke="#9e9acb" stroke-width="3"/><path d="M464 223h20v-20" fill="none" stroke="#7eaa94" stroke-width="4"/><text x="193" y="166">tia tới</text><text x="354" y="167">tia phản xạ</text><text x="479" y="127">pháp tuyến</text><text x="441" y="279">gương phẳng</text></svg>`,
      magnet: `<svg ${common} viewBox="0 0 620 300"><path d="M248 98v94q0 70 62 70t62-70V98h-50v94q0 22-12 22t-12-22V98z" fill="#ee8f9b" stroke="#625e91" stroke-width="5"/><path d="M248 98h50v45h-50zm74 0h50v45h-50z" fill="#8883c8"/><text x="266" y="128">N</text><text x="341" y="128">S</text><path d="M180 118c-90 15-90 119 0 132m261-132c89 15 89 119 0 132M206 82c-119-30-155 208 0 230m207-230c119-30 155 208 0 230" fill="none" stroke="#97b5aa" stroke-width="3" stroke-dasharray="8 8"/><text x="223" y="55">đường sức từ</text></svg>`,
      photosynthesis: `<svg ${common} viewBox="0 0 620 300"><path d="M298 234V130" stroke="#568c67" stroke-width="11"/><path d="M299 164q-100-109-153-33 53 82 153 45m0 4q104-117 156-38-53 82-156 49" fill="#add4a5" stroke="#568c67" stroke-width="4"/><circle cx="305" cy="56" r="28" fill="#f2c66d"/><path d="M305 13v-19M264 27l-15-15m97 15 15-15" stroke="#f2c66d" stroke-width="5"/><path d="M89 109h101m225-3h111M83 197h126m217 0h111" stroke="#8580c8" stroke-width="4" stroke-dasharray="8 8"/><text x="52" y="99">CO₂ + nước</text><text x="432" y="99">O₂</text><text x="238" y="280">ánh sáng → chất hữu cơ</text></svg>`,
      water: `<svg ${common} viewBox="0 0 620 300"><path d="M75 226h470v40H75z" fill="#b48c6a"/><path d="M294 222V104" stroke="#548a61" stroke-width="12"/><path d="M296 142q-70-77-124-33 41 65 124 42m0 0q74-86 131-40-39 69-131 48" fill="#a9cf9e" stroke="#548a61" stroke-width="4"/><path d="M295 223q-48-41-97 0m97 0q41-42 84 0m-84 0V171" fill="none" stroke="#7d70ba" stroke-width="6"/><path d="M238 222V176m114 47v-59" stroke="#e1bd70" stroke-width="4" stroke-dasharray="6 6"/><path d="M295 171V108" stroke="#6fa0cb" stroke-width="5" stroke-dasharray="7 7"/><path d="m286 114 9-12 9 12" fill="none" stroke="#6fa0cb" stroke-width="4"/><text x="139" y="284">rễ hút nước</text><text x="329" y="81">nước lên lá</text><text x="413" y="208">thoát hơi</text></svg>`,
      living: `<svg ${common} viewBox="0 0 620 300"><circle cx="119" cy="77" r="31" fill="#f2c66d"/><path d="M119 31v-16m-43 21L65 25m108 11 12-12" stroke="#e7b95b" stroke-width="5"/><path d="M214 245V136" stroke="#5b916b" stroke-width="11"/><path d="M213 175q-69-69-117-22 30 61 117 35m0-9q66-76 120-30-30 64-120 39" fill="#acd29f" stroke="#5b916b" stroke-width="4"/><path d="M188 248h85" stroke="#7c71be" stroke-width="5"/><path d="M338 205q67-60 143 0v37H338z" fill="#ebc3c8" stroke="#865d78" stroke-width="4"/><circle cx="458" cy="157" r="34" fill="#ebc3c8" stroke="#865d78" stroke-width="4"/><path d="m475 136 22-23m-10 48h30" stroke="#865d78" stroke-width="6" stroke-linecap="round"/><path d="M282 112h70" stroke="#e38b9b" stroke-width="4" stroke-dasharray="7 7"/><path d="m346 103 13 9-13 9" fill="none" stroke="#e38b9b" stroke-width="4"/><text x="359" y="277">kích thích → phản ứng</text></svg>`
    };
    return diagrams[unit.visual] || diagrams.data;
  }

  function examsTemplate() {
    const filters = [{ id: "all", label: "Tất cả bộ đề" }, { id: "math", label: "Toán" }, { id: "science", label: "Khoa học tự nhiên" }, { id: "mixed", label: "Liên môn" }];
    const visibleExams = data.exams.filter(exam => state.examFilter === "all" || (state.examFilter === "mixed" ? exam.subjectIds.length > 1 : exam.subjectIds.length === 1 && exam.subjectIds[0] === state.examFilter));
    const history = progress.examAttempts || {};
    const cards = visibleExams.map((exam, index) => {
      const record = history[exam.id];
      const subjectsLabel = exam.subjectIds.length > 1 ? "Toán + Khoa học tự nhiên" : data.subjects.find(subject => subject.id === exam.subjectIds[0]).title;
      return `<article class="exam-card exam-tone-${index % 4}"><div class="exam-card-top"><span class="exam-index">${String(index + 1).padStart(2, "0")}</span><span class="exam-duration">${exam.duration}</span></div><p class="exam-category">${escapeHtml(exam.category)}</p><h2>${escapeHtml(exam.title)}</h2><p>${escapeHtml(exam.description)}</p><div class="exam-card-foot"><span>${subjectsLabel}${record ? ` · Đã làm ${record.attempts} lượt · tốt nhất ${record.bestPercent}%` : " · Chưa làm"}</span><button type="button" class="small-primary" data-action="start-exam" data-exam="${exam.id}">Bắt đầu <span>→</span></button></div></article>`;
    }).join("");
    return `<section class="exams-view"><div class="view-back"><button type="button" class="back-button" data-action="home">← Quay lại hành trình</button><span>${data.exams.length} bộ đề · ${allBank().length} câu hỏi</span></div><div class="exams-hero"><div><p class="eyebrow">ÔN TẬP MỖI NGÀY CÙNG NEM</p><h1>Mỗi ngày, một lượt vững kiến thức.</h1><p>Chọn đề theo môn, chương hoặc học kì. Mỗi lượt tự trộn câu từ ngân hàng; em nhận gợi ý và lời giải sau khi trả lời.</p></div><img src="./nem%20chibi.png" alt="Nem trong ảnh bạn gửi đồng hành khi ôn tập" /></div>
      <div class="subject-picker"><span class="eyebrow">LỌC BỘ ĐỀ</span>${filters.map(filter => `<button type="button" data-action="exam-filter" data-filter="${filter.id}" aria-pressed="${state.examFilter === filter.id}" class="exam-subject ${state.examFilter === filter.id ? "selected" : ""}">${filter.label}</button>`).join("")}</div>
      <div class="exam-grid">${cards || `<div class="empty-exams">Chưa có bộ đề trong mục này.</div>`}</div>
      <div class="exam-mix-note"><span>✦</span><div><strong>Câu hỏi và cách làm đa dạng</strong><p>Trắc nghiệm, đúng/sai, chọn nhiều đáp án, tính toán nhập số, bài tập tình huống, câu nhận biết–thông hiểu–vận dụng. Lượt làm mới rút đề để em có thể ôn thường xuyên.</p></div></div></section>`;
  }

  function quizTemplate() {
    const run = state.run;
    if (!run) { state.page = "home"; return homeTemplate(); }
    const q = run.items[run.index];
    const answered = run.checked;
    const total = run.items.length;
    const progressPercent = Math.round((run.index + (answered ? 1 : 0)) / total * 100);
    const typeLabel = { choice: "CHỌN MỘT ĐÁP ÁN", tf: "ĐÚNG HAY SAI?", multi: "CHỌN TẤT CẢ ĐÁP ÁN ĐÚNG", number: "NHẬP KẾT QUẢ" }[q.type];
    let controls = "";
    if (q.type === "number") {
      controls = `<div class="number-answer"><label for="numberInput">Đáp án của em</label><div><input id="numberInput" inputmode="decimal" autocomplete="off" placeholder="Ví dụ: 12 hoặc 1,5" value="${escapeHtml(run.textAnswer)}" ${answered ? "disabled" : ""}><span>${q.unit ? escapeHtml(q.unit) : ""}</span></div></div>`;
    } else {
      controls = `<div class="answer-options ${q.type === "tf" ? "tf-options" : ""} ${q.type === "multi" ? "multi-options" : ""}">${q.options.map((option, index) => {
        const chosen = q.type === "multi" ? run.selected.includes(index) : run.selected === index;
        let cls = chosen ? "chosen" : "";
        if (answered && isCorrectChoice(q, index)) cls += " correct";
        if (answered && chosen && !isCorrectChoice(q, index)) cls += " incorrect";
        return `<button type="button" class="answer-choice ${cls}" data-action="select-answer" data-answer="${index}" ${answered ? "disabled" : ""}><span class="choice-mark">${q.type === "multi" ? (chosen ? "✓" : "") : String.fromCharCode(65 + index)}</span><span>${escapeHtml(option)}</span></button>`;
      }).join("")}</div>`;
    }
    const correct = answered && evaluateAnswer(q, run);
    const feedback = answered ? `<div class="feedback-box ${correct ? "is-correct" : "needs-review"}"><strong>${correct ? "Chính xác!" : "Mình cùng xem cách làm nhé."}</strong><p>${escapeHtml(q.explanation)}</p>${!correct ? `<p class="answer-reveal"><b>Đáp án:</b> ${escapeHtml(answerText(q))}</p>` : ""}</div>` : "";
    const hint = run.showHint && !answered ? `<div class="hint-box"><span>Gợi ý</span>${escapeHtml(q.hint)}</div>` : "";
    return `<section class="quiz-view"><div class="view-back"><button type="button" class="back-button" data-action="leave-quiz">← ${run.mode === "exam" ? "Thoát đề" : "Về hành trình"}</button><span class="quiz-context">${escapeHtml(q.subjectTitle)} ${q.unitTitle ? `· ${escapeHtml(q.unitTitle)}` : ""}</span></div><div class="quiz-progress-head"><div><p class="eyebrow">${run.mode === "exam" ? "PHIÊN KIỂM TRA" : run.mode === "daily" ? "THỬ THÁCH HẰNG NGÀY" : "LUYỆN TẬP THEO CHỦ ĐỀ"}</p><h1>${escapeHtml(run.title)}</h1></div><span class="question-count">Câu <strong>${run.index + 1}</strong> / ${total}</span></div><div class="progress-track"><span style="width:${progressPercent}%"></span></div>
      <div class="quiz-card"><div class="question-topline"><span class="question-type">${typeLabel}</span><span class="level-tag">${escapeHtml(q.level || "Tổng hợp")}</span></div><h2>${escapeHtml(q.prompt)}</h2>${controls}${hint}${feedback}<div class="quiz-actions">${!answered ? `<button type="button" class="hint-button" data-action="toggle-hint">${run.showHint ? "Ẩn gợi ý" : "✦ Xem gợi ý"}</button><button type="button" class="primary-button" data-action="check-answer" ${canCheck(q, run) ? "" : "disabled"}>Chốt đáp án <span>→</span></button>` : `<button type="button" class="primary-button" data-action="next-question">${run.index === total - 1 ? "Xem kết quả" : "Câu tiếp theo"} <span>→</span></button>`}</div></div><div class="quiz-footline"><span>✦ Trả lời xong sẽ hiện lời giải từng bước.</span><span>${run.score} câu đúng tính đến lúc này</span></div></section>`;
  }

  function isCorrectChoice(question, index) {
    return question.type === "multi" ? question.answer.includes(index) : question.answer === index;
  }
  function normalizeNumber(value) { return String(value).trim().toLowerCase().replace(/\s+/g, "").replace(/,/g, ".").replace(/[°º]/g, ""); }
  function evaluateAnswer(question, run) {
    if (question.type === "number") return question.answer.some(answer => normalizeNumber(answer) === normalizeNumber(run.textAnswer));
    if (question.type === "multi") return question.answer.length === run.selected.length && [...question.answer].sort().every((value, i) => value === [...run.selected].sort()[i]);
    return question.answer === run.selected;
  }
  function answerText(question) {
    if (question.type === "number") return `${question.answer.join(" hoặc ")}${question.unit ? ` ${question.unit}` : ""}`;
    if (question.type === "multi") return question.answer.map(index => question.options[index]).join("; ");
    return question.options[question.answer];
  }
  function canCheck(question, run) { return question.type === "number" ? Boolean(run.textAnswer.trim()) : question.type === "multi" ? run.selected.length > 0 : Number.isInteger(run.selected) && run.selected >= 0; }

  function resultTemplate() {
    const run = state.run;
    if (!run) { state.page = "home"; return homeTemplate(); }
    const result = run.result || { score: run.score, total: run.items.length, stars: run.stars, wrong: run.wrong || [] };
    const rate = percent(result.score, result.total);
    const title = rate >= 90 ? "Em làm thật xuất sắc!" : rate >= 70 ? "Tiến bộ rất rõ rồi!" : "Mỗi lần thử là thêm một lần hiểu.";
    const wrongList = result.wrong?.length ? `<details class="wrong-review"><summary>Xem lại ${result.wrong.length} câu cần ôn</summary><ul>${result.wrong.map(question => `<li><b>${escapeHtml(question.unitTitle)}:</b> ${escapeHtml(question.prompt)}<br><span>${escapeHtml(question.explanation)}</span></li>`).join("")}</ul></details>` : `<div class="perfect-note">Không có câu nào cần xem lại. Tuyệt lắm!</div>`;
    return `<section class="result-view"><div class="view-back"><button type="button" class="back-button" data-action="home">← Về hành trình</button><span>Kết quả của em</span></div><div class="result-card"><div class="result-illustration"><img src="./nem%20chibi.png" alt="Nem chúc mừng trong ảnh bạn gửi" /></div><div class="result-copy"><p class="eyebrow">HOÀN THÀNH ${run.mode === "exam" ? "ĐỀ KIỂM TRA" : "CHẶNG HỌC"}</p><h1>${title}</h1><p class="result-summary">${escapeHtml(run.title)} · ${result.score}/${result.total} câu đúng</p><div class="score-ring" style="--score:${rate}%"><div><strong>${rate}%</strong><span>kết quả</span></div></div><div class="result-stars">${"★".repeat(result.stars || 0)}${"☆".repeat(3 - (result.stars || 0))}<span>${result.stars ? `+${result.stars} sao` : "Thử lại để nhận sao"}</span></div><div class="result-buttons"><button type="button" class="primary-button" data-action="retry-run">Làm lại lượt này</button><button type="button" class="outline-button" data-action="home">Về hành trình</button></div></div></div>${wrongList}</section>`;
  }

  function openUnit(id, page) {
    const subject = data.subjects.find(item => item.units.some(unit => unit.id === id));
    if (!subject) return;
    state.subjectId = subject.id; state.unitId = id; state.slide = 0; state.run = null; state.page = page;
    render();
  }
  function pickBalanced(subjects, count, unitIds = null) {
    const lanes = shuffle(subjects).map(subject => ({ subject, units: shuffle(subject.units.filter(unit => !unitIds || unitIds.includes(unit.id))) }));
    const picks = [];
    let laneIndex = 0;
    while (picks.length < count) {
      let added = false;
      for (const lane of lanes) {
        const unit = lane.units[laneIndex];
        if (!unit || picks.length >= count) continue;
        const questionIndex = Math.floor(Math.random() * unit.questions.length);
        const q = unit.questions[questionIndex];
        if (q) { picks.push({ ...q, id: `${unit.id}-${questionIndex}`, unitId: unit.id, unitTitle: unit.title, subjectId: lane.subject.id, subjectTitle: lane.subject.title }); added = true; }
      }
      if (!added) break;
      laneIndex += 1;
    }
    const pool = subjects.flatMap(subject => subject.units.filter(unit => !unitIds || unitIds.includes(unit.id)).flatMap(unit => unit.questions.map((question, index) => ({ ...question, id: `${unit.id}-${index}`, unitId: unit.id, unitTitle: unit.title, subjectId: subject.id, subjectTitle: subject.title }))));
    const selectedIds = new Set(picks.map(item => item.id));
    const rest = shuffle(pool.filter(item => !selectedIds.has(item.id)));
    for (const question of rest) { if (picks.length >= count) break; picks.push(question); }
    return shuffle(picks.slice(0, count));
  }
  function startRun(items, mode, title, examId = "") {
    state.run = { items, mode, title, examId, index: 0, selected: [], textAnswer: "", checked: false, showHint: false, score: 0, wrong: [], stars: 0 };
    state.page = mode === "exam" ? "exam" : "quiz";
    progress.sessions += 1; saveProgress(); render();
  }
  function openExam(examId) {
    const exam = data.exams.find(item => item.id === examId);
    if (!exam) return;
    const subjects = data.subjects.filter(subject => exam.subjectIds.includes(subject.id));
    startRun(pickBalanced(subjects, exam.count, exam.unitIds), "exam", `${exam.title} · ${exam.count} câu`, exam.id);
  }
  function finishRun() {
    const run = state.run;
    const rate = percent(run.score, run.items.length);
    run.stars = rate >= 90 ? 3 : rate >= 75 ? 2 : rate >= 55 ? 1 : 0;
    run.result = { score: run.score, total: run.items.length, stars: run.stars, wrong: [...run.wrong] };
    progress.stars += run.stars;
    if (run.mode === "unit") {
      const unitId = run.items[0]?.unitId;
      if (unitId) {
        progress.completed = [...new Set([...progress.completed, unitId])];
        const prior = progress.best[unitId];
        if (!prior || rate > prior.percent) progress.best[unitId] = { score: run.score, total: run.items.length, percent: rate };
      }
    }
    if (run.mode === "exam" && run.examId) {
      progress.examAttempts ||= {};
      const previous = progress.examAttempts[run.examId] || { attempts: 0, bestPercent: 0 };
      progress.examAttempts[run.examId] = { attempts: previous.attempts + 1, bestPercent: Math.max(previous.bestPercent, rate), latestPercent: rate };
    }
    progress.lastDay = new Date().toISOString().slice(0, 10);
    playTone("complete");
    saveProgress(); state.page = "result"; render();
  }

  appView.addEventListener("click", event => {
    const button = event.target.closest("[data-action]");
    if (!button) return;
    const action = button.dataset.action;
    if (action === "home") { state.page = "home"; state.run = null; render(); }
    else if (action === "open-exams") { state.page = "exams"; render(); }
    else if (action === "exam-filter") { state.examFilter = button.dataset.filter; render(); }
    else if (action === "select-subject" || action === "exam-subject") { state.subjectId = button.dataset.subject; if (action === "select-subject") state.page = "home"; render(); }
    else if (action === "open-lesson") openUnit(button.dataset.unit, "lesson");
    else if (action === "start-unit") {
      const subject = data.subjects.find(item => item.units.some(unit => unit.id === button.dataset.unit));
      const unit = subject?.units.find(item => item.id === button.dataset.unit);
      if (unit) startRun(shuffle(unit.questions.map((question, index) => ({ ...question, id: `${unit.id}-${index}`, unitId: unit.id, unitTitle: unit.title, subjectId: subject.id, subjectTitle: subject.title }))), "unit", unit.title);
    }
    else if (action === "slide-prev" && state.slide > 0) { state.slide -= 1; render(); }
    else if (action === "slide-next" && state.slide < selectedUnit().slides.length - 1) { state.slide += 1; render(); }
    else if (action === "slide-to") { state.slide = Number(button.dataset.slide); render(); }
    else if (action === "start-daily") startRun(pickBalanced(data.subjects, 10), "daily", "Thử thách 10 phút");
    else if (action === "start-exam") openExam(button.dataset.exam);
    else if (action === "select-answer" && state.run && !state.run.checked) {
      const q = state.run.items[state.run.index]; const index = Number(button.dataset.answer);
      if (q.type === "multi") state.run.selected = state.run.selected.includes(index) ? state.run.selected.filter(item => item !== index) : [...state.run.selected, index];
      else state.run.selected = index;
      render();
    }
    else if (action === "toggle-hint" && state.run) { state.run.showHint = !state.run.showHint; render(); }
    else if (action === "check-answer" && state.run && canCheck(state.run.items[state.run.index], state.run)) {
      const run = state.run; const question = run.items[run.index]; run.checked = true;
      if (evaluateAnswer(question, run)) { run.score += 1; playTone(true); }
      else { run.wrong.push(question); playTone(false); }
      render();
    }
    else if (action === "next-question" && state.run) {
      if (state.run.index >= state.run.items.length - 1) finishRun();
      else { state.run.index += 1; state.run.selected = []; state.run.textAnswer = ""; state.run.checked = false; state.run.showHint = false; render(); }
    }
    else if (action === "leave-quiz") { if (window.confirm("Rời lượt làm bài này? Kết quả chưa hoàn tất sẽ không được cộng sao.")) { state.page = "home"; state.run = null; render(); } }
    else if (action === "retry-run" && state.run) {
      const { mode, title, examId, items } = state.run;
      if (mode === "exam" && examId) openExam(examId);
      else if (mode === "daily") startRun(pickBalanced(data.subjects, 10), mode, title);
      else startRun(shuffle(items), mode, title);
    }
  });

  appView.addEventListener("input", event => {
    if (event.target.id === "numberInput" && state.run) {
      state.run.textAnswer = event.target.value;
      const check = appView.querySelector('[data-action="check-answer"]');
      if (check) check.disabled = !canCheck(state.run.items[state.run.index], state.run);
    }
  });
  appView.addEventListener("keydown", event => {
    if (event.target.id === "numberInput" && event.key === "Enter") { event.preventDefault(); appView.querySelector('[data-action="check-answer"]')?.click(); }
  });

  document.querySelectorAll(".top-nav [data-action]").forEach(button => button.addEventListener("click", () => {
    if (button.dataset.action === "home") { state.page = "home"; state.run = null; }
    else state.page = "exams";
    render();
  }));

  function playTone(result) {
    if (!progress.sound) return;
    try {
      const context = new (window.AudioContext || window.webkitAudioContext)();
      const notes = result === true || result === "correct" ? [659, 784, 988]
        : result === false || result === "wrong" ? [330, 262]
        : [523, 659, 784, 1047];
      const spacing = result === "complete" ? 0.105 : 0.075;
      notes.forEach((frequency, index) => {
        const start = context.currentTime + index * spacing;
        const oscillator = context.createOscillator(); const gain = context.createGain();
        oscillator.type = index === 0 ? "triangle" : "sine";
        oscillator.frequency.setValueAtTime(frequency, start);
        gain.gain.setValueAtTime(0.0001, start);
        gain.gain.exponentialRampToValueAtTime(result === "wrong" || result === false ? 0.022 : 0.035, start + 0.018);
        gain.gain.exponentialRampToValueAtTime(0.0001, start + (result === "complete" ? 0.28 : 0.19));
        oscillator.connect(gain); gain.connect(context.destination);
        oscillator.start(start); oscillator.stop(start + (result === "complete" ? 0.3 : 0.21));
      });
      window.setTimeout(() => context.close().catch(() => {}), notes.length * spacing * 1000 + 450);
    } catch { /* Không phải trình duyệt nào cũng cho phép tạo âm thanh. */ }
  }

  document.getElementById("soundToggle").addEventListener("click", () => { progress.sound = !progress.sound; saveProgress(); setHeader(); });
  document.getElementById("installButton").addEventListener("click", async () => {
    if (installPrompt) { installPrompt.prompt(); await installPrompt.userChoice; installPrompt = null; setHeader(); }
    else document.getElementById("installDialog").showModal();
  });
  window.addEventListener("beforeinstallprompt", event => { event.preventDefault(); installPrompt = event; setHeader(); });
  window.addEventListener("appinstalled", () => { installPrompt = null; installed = true; setHeader(); });
  if ("serviceWorker" in navigator && location.protocol !== "file:") window.addEventListener("load", () => navigator.serviceWorker.register("./service-worker.js").catch(() => {}));
  render();
})();
