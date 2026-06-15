const STORAGE_KEYS = {
  stats: "anatomyQuizStats",
  wrongBook: "anatomyQuizWrongBook",
  importantBook: "anatomyQuizImportantBook",
  examResults: "examResults",
  lastPracticeState: "lastPracticeState"
};

const CHAPTER_OPTIONS = [
  "全部",
  "绪论",
  "运动系统",
  "消化系统",
  "呼吸系统",
  "泌尿系统",
  "男性生殖系统",
  "女性生殖系统",
  "腹膜",
  "循环系统",
  "内分泌系统",
  "感觉器官",
  "中枢神经系统",
  "周围神经系统"
];

const SUBTYPE_OPTIONS = [
  "全部",
  "A1型题",
  "A2型题",
  "A3型题",
  "B型题",
  "X型题",
  "待核对"
];

const QUESTION_TYPE_OPTIONS = [
  "选择题",
  "综合分析题"
];

const state = {
  filteredQuestions: [],
  currentIndex: 0,
  selectedAnswer: "",
  hasSubmitted: false,
  practiceMode: "normal",
  wrongBookFilter: "all",
  wrongRedo: {
    active: false,
    filter: "all",
    total: 0,
    correct: 0,
    wrong: 0,
    removed: 0
  },
  sessionAnswers: {},
  exam: {
    paper: null,
    currentIndex: 0,
    answers: {},
    startedAt: null,
    elapsedSeconds: 0,
    timerId: null,
    submitted: false
  },
  stats: loadStats(),
  wrongBook: loadWrongBook(),
  importantBook: loadImportantBook()
};

const elements = {
  views: {
    home: document.getElementById("homeView"),
    practice: document.getElementById("practiceView"),
    wrongbook: document.getElementById("wrongbookView"),
    important: document.getElementById("importantView"),
    examList: document.getElementById("examListView"),
    examPractice: document.getElementById("examPracticeView"),
    examResult: document.getElementById("examResultView")
  },
  startPracticeBtn: document.getElementById("startPracticeBtn"),
  openExamBtn: document.getElementById("openExamBtn"),
  openWrongBookBtn: document.getElementById("openWrongBookBtn"),
  openImportantBookBtn: document.getElementById("openImportantBookBtn"),
  resumePracticeCard: document.getElementById("resumePracticeCard"),
  resumePracticeTitle: document.getElementById("resumePracticeTitle"),
  resumePracticeSummary: document.getElementById("resumePracticeSummary"),
  resumePracticeBtn: document.getElementById("resumePracticeBtn"),
  clearResumeBtn: document.getElementById("clearResumeBtn"),
  backHomeButtons: document.querySelectorAll(".back-home-btn"),
  totalAnswered: document.getElementById("totalAnswered"),
  totalCorrect: document.getElementById("totalCorrect"),
  accuracyRate: document.getElementById("accuracyRate"),
  wrongCount: document.getElementById("wrongCount"),
  chapterFilter: document.getElementById("chapterFilter"),
  questionTypeFilter: document.getElementById("questionTypeFilter"),
  subtypeFilter: document.getElementById("subtypeFilter"),
  subtypeFilterLabel: document.getElementById("subtypeFilterLabel"),
  resetFilterBtn: document.getElementById("resetFilterBtn"),
  questionSearchInput: document.getElementById("questionSearchInput"),
  searchResults: document.getElementById("searchResults"),
  questionProgress: document.getElementById("questionProgress"),
  questionInfo: document.getElementById("questionInfo"),
  questionText: document.getElementById("questionText"),
  answerForm: document.getElementById("answerForm"),
  prevQuestionBtn: document.getElementById("prevQuestionBtn"),
  markImportantBtn: document.getElementById("markImportantBtn"),
  importantStatus: document.getElementById("importantStatus"),
  submitAnswerBtn: document.getElementById("submitAnswerBtn"),
  nextQuestionBtn: document.getElementById("nextQuestionBtn"),
  resultPanel: document.getElementById("resultPanel"),
  resultStatus: document.getElementById("resultStatus"),
  correctAnswerText: document.getElementById("correctAnswerText"),
  explanationText: document.getElementById("explanationText"),
  memoryTipText: document.getElementById("memoryTipText"),
  wrongBookFilter: document.getElementById("wrongBookFilter"),
  redoWrongBookBtn: document.getElementById("redoWrongBookBtn"),
  wrongRedoSummary: document.getElementById("wrongRedoSummary"),
  wrongBookList: document.getElementById("wrongBookList"),
  importantBookList: document.getElementById("importantBookList"),
  clearWrongBookBtn: document.getElementById("clearWrongBookBtn"),
  clearImportantBookBtn: document.getElementById("clearImportantBookBtn"),
  practiceImportantBtn: document.getElementById("practiceImportantBtn"),
  exportDataBtn: document.getElementById("exportDataBtn"),
  importDataInput: document.getElementById("importDataInput"),
  clearAllDataBtn: document.getElementById("clearAllDataBtn"),
  examPaperList: document.getElementById("examPaperList"),
  backToExamListBtn: document.getElementById("backToExamListBtn"),
  backToExamListFromResultBtn: document.getElementById("backToExamListFromResultBtn"),
  examTimer: document.getElementById("examTimer"),
  examQuestionProgress: document.getElementById("examQuestionProgress"),
  examPaperTitle: document.getElementById("examPaperTitle"),
  examQuestionInfo: document.getElementById("examQuestionInfo"),
  examQuestionText: document.getElementById("examQuestionText"),
  examAnswerForm: document.getElementById("examAnswerForm"),
  examPrevQuestionBtn: document.getElementById("examPrevQuestionBtn"),
  examNextQuestionBtn: document.getElementById("examNextQuestionBtn"),
  submitExamBtn: document.getElementById("submitExamBtn"),
  examResultContent: document.getElementById("examResultContent")
};

init();

function init() {
  populateFilters();
  applyFilters({ persist: false });
  updateStatsUI();
  renderWrongBook();
  renderImportantBook();
  bindEvents();
  renderResumePracticeCard();
}

function bindEvents() {
  elements.startPracticeBtn.addEventListener("click", startNormalPractice);
  elements.openExamBtn.addEventListener("click", openExamList);
  elements.openWrongBookBtn.addEventListener("click", () => showView("wrongbook"));
  elements.openImportantBookBtn.addEventListener("click", () => showView("important"));
  elements.resumePracticeBtn.addEventListener("click", resumeLastPractice);
  elements.clearResumeBtn.addEventListener("click", () => clearLastPracticeState());
  elements.backHomeButtons.forEach((button) => {
    button.addEventListener("click", () => showView("home"));
  });
  elements.chapterFilter.addEventListener("change", applyFilters);
  elements.questionTypeFilter.addEventListener("change", handleQuestionTypeChange);
  elements.subtypeFilter.addEventListener("change", applyFilters);
  elements.resetFilterBtn.addEventListener("click", resetFilters);
  elements.questionSearchInput.addEventListener("input", handleQuestionSearch);
  elements.prevQuestionBtn.addEventListener("click", goToPrevQuestion);
  elements.markImportantBtn.addEventListener("click", toggleImportantQuestion);
  elements.submitAnswerBtn.addEventListener("click", submitAnswer);
  elements.nextQuestionBtn.addEventListener("click", goToNextQuestion);
  elements.wrongBookFilter.addEventListener("change", () => {
    state.wrongBookFilter = elements.wrongBookFilter.value;
    renderWrongBook();
  });
  elements.redoWrongBookBtn.addEventListener("click", startWrongRedoPractice);
  elements.clearWrongBookBtn.addEventListener("click", clearWrongBook);
  elements.clearImportantBookBtn.addEventListener("click", clearImportantBook);
  elements.practiceImportantBtn.addEventListener("click", startImportantPractice);
  elements.exportDataBtn.addEventListener("click", exportBackupData);
  elements.importDataInput.addEventListener("change", importBackupData);
  elements.clearAllDataBtn.addEventListener("click", clearAllData);
  elements.backToExamListBtn.addEventListener("click", openExamList);
  elements.backToExamListFromResultBtn.addEventListener("click", openExamList);
  elements.examPrevQuestionBtn.addEventListener("click", goToPrevExamQuestion);
  elements.examNextQuestionBtn.addEventListener("click", goToNextExamQuestion);
  elements.submitExamBtn.addEventListener("click", confirmSubmitExam);
}

function showView(viewName) {
  if (viewName !== "examPractice" && state.exam.timerId && !state.exam.submitted) {
    stopExamTimer();
  }

  Object.entries(elements.views).forEach(([name, view]) => {
    view.classList.toggle("active", name === viewName);
  });

  if (viewName === "wrongbook") {
    renderWrongBook();
  }

  if (viewName === "important") {
    renderImportantBook();
  }

  if (viewName === "examList") {
    renderExamPaperList();
  }

  if (viewName === "home") {
    renderResumePracticeCard();
  }
}

function openExamList() {
  stopExamTimer();
  showView("examList");
}

function getExamPapers() {
  return Array.isArray(window.examPapers)
    ? window.examPapers
    : (typeof examPapers !== "undefined" && Array.isArray(examPapers) ? examPapers : []);
}

function renderExamPaperList() {
  const papers = getExamPapers();

  if (papers.length === 0) {
    elements.examPaperList.innerHTML = '<div class="empty-state">暂无真题套卷</div>';
    return;
  }

  elements.examPaperList.innerHTML = papers
    .map((paper) => `
      <article class="exam-paper-card">
        <div>
          <h3>${escapeHtml(paper.title || "未命名真题")}</h3>
          <p>年份：${escapeHtml(paper.year || "未知")}</p>
          <p>题目数量：${countExamQuestionItems(paper.questions)} 题</p>
        </div>
        <button class="primary-btn start-exam-btn" type="button" data-paper-id="${escapeHtml(paper.id)}">开始模拟</button>
      </article>
    `)
    .join("");

  elements.examPaperList.querySelectorAll(".start-exam-btn").forEach((button) => {
    button.addEventListener("click", () => {
      startExam(button.dataset.paperId);
    });
  });
}

function countExamQuestionItems(questions) {
  if (!Array.isArray(questions)) {
    return 0;
  }

  return questions.reduce((total, question) => {
    if ((isA3Group(question) || isBGroup(question)) && Array.isArray(question.subQuestions)) {
      return total + question.subQuestions.length;
    }
    return total + 1;
  }, 0);
}

function startExam(paperId) {
  const paper = getExamPapers().find((item) => item.id === paperId);

  if (!paper) {
    alert("未找到这套真题。");
    return;
  }

  if (!Array.isArray(paper.questions) || paper.questions.length === 0) {
    alert("该套真题暂未导入题目。");
    return;
  }

  stopExamTimer();
  state.exam = {
    paper,
    currentIndex: 0,
    answers: {},
    startedAt: Date.now(),
    elapsedSeconds: 0,
    timerId: null,
    submitted: false
  };
  elements.examTimer.textContent = "00:00";
  startExamTimer();
  renderExamQuestion();
  showView("examPractice");
  saveExamPracticeState();
}

function startExamTimer() {
  stopExamTimer();
  state.exam.timerId = window.setInterval(() => {
    if (!state.exam.startedAt) {
      return;
    }
    state.exam.elapsedSeconds = Math.floor((Date.now() - state.exam.startedAt) / 1000);
    elements.examTimer.textContent = formatExamTime(state.exam.elapsedSeconds);
    saveExamPracticeState({ render: false });
  }, 1000);
}

function stopExamTimer() {
  if (state.exam.timerId) {
    window.clearInterval(state.exam.timerId);
    state.exam.timerId = null;
  }
}

function formatExamTime(totalSeconds) {
  const seconds = Math.max(0, Number(totalSeconds) || 0);
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  const restSeconds = seconds % 60;
  const two = (value) => String(value).padStart(2, "0");

  if (hours > 0) {
    return `${two(hours)}:${two(minutes)}:${two(restSeconds)}`;
  }

  return `${two(minutes)}:${two(restSeconds)}`;
}

function loadLastPracticeState() {
  const saved = localStorage.getItem(STORAGE_KEYS.lastPracticeState);
  if (!saved) {
    return null;
  }

  try {
    return JSON.parse(saved);
  } catch {
    return { invalid: true };
  }
}

function saveChapterPracticeState() {
  if (state.practiceMode !== "normal" || state.wrongRedo.active || state.filteredQuestions.length === 0) {
    return;
  }

  const payload = {
    mode: "chapter",
    chapter: elements.chapterFilter.value || "全部",
    questionType: elements.questionTypeFilter.value || "选择题",
    subtype: elements.subtypeFilter.value || "全部",
    currentIndex: state.currentIndex,
    questionIds: state.filteredQuestions.map((question) => question.id),
    userAnswers: state.sessionAnswers,
    updatedAt: new Date().toISOString(),
    completed: false
  };
  localStorage.setItem(STORAGE_KEYS.lastPracticeState, JSON.stringify(payload));
  renderResumePracticeCard();
}

function saveExamPracticeState(options = {}) {
  if (!state.exam.paper || state.exam.submitted) {
    return;
  }

  const questions = Array.isArray(state.exam.paper.questions) ? state.exam.paper.questions : [];
  if (questions.length === 0) {
    return;
  }

  if (state.exam.startedAt) {
    state.exam.elapsedSeconds = Math.floor((Date.now() - state.exam.startedAt) / 1000);
  }

  const payload = {
    mode: "exam",
    examId: state.exam.paper.id,
    examTitle: state.exam.paper.title || "未命名真题",
    currentIndex: state.exam.currentIndex,
    questionIds: questions.map((question) => question.id),
    userAnswers: state.exam.answers,
    elapsedSeconds: state.exam.elapsedSeconds,
    updatedAt: new Date().toISOString(),
    completed: false
  };
  localStorage.setItem(STORAGE_KEYS.lastPracticeState, JSON.stringify(payload));

  if (options.render !== false) {
    renderResumePracticeCard();
  }
}

function clearLastPracticeState(options = {}) {
  localStorage.removeItem(STORAGE_KEYS.lastPracticeState);
  renderResumePracticeCard();
  if (!options.silent) {
    alert("已清除上次练习记录。");
  }
}

function renderResumePracticeCard() {
  const record = loadLastPracticeState();
  if (!elements.resumePracticeCard) {
    return;
  }

  if (!record || record.completed) {
    elements.resumePracticeCard.classList.add("hidden");
    return;
  }

  const validation = validateLastPracticeState(record);
  elements.resumePracticeCard.classList.remove("hidden");
  elements.resumePracticeBtn.disabled = !validation.valid;

  if (!validation.valid) {
    elements.resumePracticeTitle.textContent = "上次练习记录已失效";
    elements.resumePracticeSummary.textContent = validation.message;
    return;
  }

  const total = Array.isArray(record.questionIds) ? record.questionIds.length : 0;
  const current = Math.min(Math.max(Number(record.currentIndex) || 0, 0), Math.max(total - 1, 0)) + 1;

  if (record.mode === "exam") {
    elements.resumePracticeTitle.textContent = "继续上次真题";
    elements.resumePracticeSummary.textContent = `${record.examTitle || "未命名真题"}｜第 ${current} / ${total} 题｜已用时 ${formatExamTime(record.elapsedSeconds)}`;
    return;
  }

  elements.resumePracticeTitle.textContent = "继续上次练习";
  elements.resumePracticeSummary.textContent = `${record.chapter || "全部"}｜第 ${current} / ${total} 题`;
}

function validateLastPracticeState(record) {
  if (!record || record.invalid || !record.mode) {
    return { valid: false, message: "上次练习记录已失效，可清除后重新开始。" };
  }

  if (record.completed) {
    return { valid: false, message: "上次练习已经完成，可清除记录。" };
  }

  if (!Array.isArray(record.questionIds) || record.questionIds.length === 0 || !Number.isFinite(Number(record.currentIndex))) {
    return { valid: false, message: "上次练习记录字段不完整，可清除后重新开始。" };
  }

  if (record.mode === "chapter") {
    const questionMap = new Map(QUESTIONS.map((question) => [String(question.id), question]));
    const hasMissingQuestion = record.questionIds.some((id) => !questionMap.has(String(id)));
    if (hasMissingQuestion) {
      return { valid: false, message: "题库已变化，上次练习记录已失效。" };
    }
    return { valid: true };
  }

  if (record.mode === "exam") {
    const paper = getExamPapers().find((item) => item.id === record.examId);
    if (!paper) {
      return { valid: false, message: "上次真题记录已失效，未找到对应套卷。" };
    }
    const questions = Array.isArray(paper.questions) ? paper.questions : [];
    const questionMap = new Map(questions.map((question) => [String(question.id), question]));
    const hasMissingQuestion = record.questionIds.some((id) => !questionMap.has(String(id)));
    if (hasMissingQuestion) {
      return { valid: false, message: "真题套卷内容已变化，上次真题记录已失效。" };
    }
    return { valid: true };
  }

  return { valid: false, message: "无法识别上次练习类型，可清除后重新开始。" };
}

function resumeLastPractice() {
  const record = loadLastPracticeState();
  const validation = validateLastPracticeState(record);
  if (!validation.valid) {
    alert(validation.message);
    renderResumePracticeCard();
    return;
  }

  if (record.mode === "exam") {
    resumeExamPractice(record);
    return;
  }

  resumeChapterPractice(record);
}

function resumeChapterPractice(record) {
  const questionMap = new Map(QUESTIONS.map((question) => [String(question.id), question]));
  state.filteredQuestions = record.questionIds.map((id) => questionMap.get(String(id))).filter(Boolean);
  state.currentIndex = Math.min(Math.max(Number(record.currentIndex) || 0, 0), state.filteredQuestions.length - 1);
  state.practiceMode = "normal";
  state.wrongRedo.active = false;
  state.sessionAnswers = record.userAnswers && typeof record.userAnswers === "object" ? record.userAnswers : {};

  setSelectValue(elements.chapterFilter, record.chapter || "全部");
  setSelectValue(elements.questionTypeFilter, record.questionType || "选择题");
  updateSubtypeFilterState();
  setSelectValue(elements.subtypeFilter, record.subtype || "全部");
  updateSubtypeFilterState();

  renderQuestion();
  showView("practice");
  saveChapterPracticeState();
}

function resumeExamPractice(record) {
  const paper = getExamPapers().find((item) => item.id === record.examId);
  const questions = Array.isArray(paper.questions) ? paper.questions : [];
  const elapsedSeconds = Math.max(0, Number(record.elapsedSeconds) || 0);

  stopExamTimer();
  state.exam = {
    paper,
    currentIndex: Math.min(Math.max(Number(record.currentIndex) || 0, 0), questions.length - 1),
    answers: record.userAnswers && typeof record.userAnswers === "object" ? record.userAnswers : {},
    startedAt: Date.now() - elapsedSeconds * 1000,
    elapsedSeconds,
    timerId: null,
    submitted: false
  };
  elements.examTimer.textContent = formatExamTime(elapsedSeconds);
  startExamTimer();
  renderExamQuestion();
  showView("examPractice");
  saveExamPracticeState();
}

function setSelectValue(select, value) {
  const hasValue = [...select.options].some((option) => option.value === value);
  select.value = hasValue ? value : "全部";
}

function renderExamQuestion() {
  const paper = state.exam.paper;
  const questions = paper && Array.isArray(paper.questions) ? paper.questions : [];
  const question = questions[state.exam.currentIndex];

  if (!paper || !question) {
    elements.examQuestionProgress.textContent = "第 0 / 0 题";
    elements.examPaperTitle.textContent = "";
    elements.examQuestionInfo.innerHTML = "";
    elements.examQuestionText.textContent = "暂无题目";
    elements.examAnswerForm.innerHTML = "";
    elements.examPrevQuestionBtn.disabled = true;
    elements.examNextQuestionBtn.disabled = true;
    elements.submitExamBtn.disabled = true;
    return;
  }

  elements.examQuestionProgress.textContent = `第 ${state.exam.currentIndex + 1} / ${questions.length} 题`;
  elements.examPaperTitle.textContent = paper.title || "";
  elements.examQuestionInfo.innerHTML = renderQuestionInfo(question);
  elements.examPrevQuestionBtn.disabled = state.exam.currentIndex === 0;
  elements.examNextQuestionBtn.disabled = state.exam.currentIndex >= questions.length - 1;
  elements.submitExamBtn.disabled = false;

  if (isA3Group(question)) {
    renderExamA3Question(question);
    return;
  }

  if (isBGroup(question)) {
    renderExamBQuestion(question);
    return;
  }

  renderExamSingleQuestion(question);
}

function renderExamSingleQuestion(question) {
  const key = getExamAnswerKey(state.exam.currentIndex);
  const savedAnswer = state.exam.answers[key] || "";
  const isMultiple = isMultipleChoiceQuestion(question);
  const options = normalizeOptionsForStorage(question.options || []);

  elements.examQuestionText.textContent = question.question || "未命名题目";
  elements.examAnswerForm.innerHTML = options.length > 0
    ? options.map((option, index) => {
        const letter = String.fromCharCode(65 + index);
        const checked = isMultiple ? savedAnswer.includes(letter) : savedAnswer === letter;
        return `
          <label class="option-item">
            <input type="${isMultiple ? "checkbox" : "radio"}" name="exam-answer" value="${letter}" ${checked ? "checked" : ""}>
            <span class="option-letter">${letter}</span>
            <span>${escapeHtml(option)}</span>
          </label>
        `;
      }).join("")
    : '<div class="empty-state">本题暂无选项</div>';

  elements.examAnswerForm.querySelectorAll("input[name='exam-answer']").forEach((input) => {
    input.addEventListener("change", () => {
      state.exam.answers[key] = getSelectedExamAnswer("exam-answer");
      saveExamPracticeState();
    });
  });
}

function renderExamA3Question(question) {
  elements.examQuestionText.textContent = `共用题干：${question.stem || ""}`;
  elements.examAnswerForm.innerHTML = question.subQuestions
    .map((subQuestion) => renderExamSubQuestion(question, subQuestion, "a3"))
    .join("");
  bindExamSubQuestionInputs(question);
}

function renderExamBQuestion(question) {
  elements.examQuestionText.textContent = "共用备选答案";
  elements.examAnswerForm.innerHTML = `
    <section class="shared-options">
      <h3>共用备选答案</h3>
      <div class="shared-options-list">
        ${question.sharedOptions.map((option) => `<p>${escapeHtml(option)}</p>`).join("")}
      </div>
    </section>
    ${question.subQuestions.map((subQuestion) => renderExamSubQuestion(question, subQuestion, "b")).join("")}
  `;
  bindExamSubQuestionInputs(question);
}

function renderExamSubQuestion(groupQuestion, subQuestion, groupType) {
  const key = getExamAnswerKey(state.exam.currentIndex, subQuestion.subId);
  const savedAnswer = state.exam.answers[key] || "";
  const inputName = `exam-answer-${state.exam.currentIndex}-${subQuestion.subId}`;
  const options = groupType === "b"
    ? normalizeSharedOptions(groupQuestion.sharedOptions || [])
    : normalizeOptionsForStorage(subQuestion.options || []);
  const isMultiple = subQuestion.subtype === "X型题" || /^[A-Z]{2,}$/.test(String(subQuestion.answer || ""));

  return `
    <article class="sub-question-card">
      <h3>小题 ${escapeHtml(subQuestion.subId)}</h3>
      <p class="sub-question-text">${escapeHtml(subQuestion.question || "")}</p>
      <div class="${groupType === "b" ? "b-answer-row" : "options-list"}">
        ${options.map((option, index) => {
          const letter = String.fromCharCode(65 + index);
          const checked = isMultiple ? savedAnswer.includes(letter) : savedAnswer === letter;
          return groupType === "b"
            ? `
              <label class="b-answer-choice">
                <input type="${isMultiple ? "checkbox" : "radio"}" name="${inputName}" value="${letter}" ${checked ? "checked" : ""}>
                <span>${letter}</span>
              </label>
            `
            : `
              <label class="option-item">
                <input type="${isMultiple ? "checkbox" : "radio"}" name="${inputName}" value="${letter}" ${checked ? "checked" : ""}>
                <span class="option-letter">${letter}</span>
                <span>${escapeHtml(option)}</span>
              </label>
            `;
        }).join("")}
      </div>
    </article>
  `;
}

function bindExamSubQuestionInputs(groupQuestion) {
  groupQuestion.subQuestions.forEach((subQuestion) => {
    const inputName = `exam-answer-${state.exam.currentIndex}-${subQuestion.subId}`;
    const key = getExamAnswerKey(state.exam.currentIndex, subQuestion.subId);
    elements.examAnswerForm.querySelectorAll(`input[name="${inputName}"]`).forEach((input) => {
      input.addEventListener("change", () => {
        state.exam.answers[key] = getSelectedExamAnswer(inputName);
        saveExamPracticeState();
      });
    });
  });
}

function getSelectedExamAnswer(inputName) {
  return [...elements.examAnswerForm.querySelectorAll(`input[name="${inputName}"]:checked`)]
    .map((input) => input.value)
    .sort()
    .join("");
}

function getExamAnswerKey(questionIndex, subId = "") {
  return subId === "" ? `q-${questionIndex}` : `q-${questionIndex}-${subId}`;
}

function goToPrevExamQuestion() {
  if (state.exam.currentIndex <= 0) {
    return;
  }

  state.exam.currentIndex -= 1;
  renderExamQuestion();
  saveExamPracticeState();
}

function goToNextExamQuestion() {
  const questions = state.exam.paper && Array.isArray(state.exam.paper.questions)
    ? state.exam.paper.questions
    : [];

  if (state.exam.currentIndex >= questions.length - 1) {
    return;
  }

  state.exam.currentIndex += 1;
  renderExamQuestion();
  saveExamPracticeState();
}

function confirmSubmitExam() {
  if (!state.exam.paper) {
    return;
  }

  if (!confirm("确定要交卷吗？交卷后将显示答案和解析。")) {
    return;
  }

  submitExam();
}

function submitExam() {
  saveExamPracticeState();
  state.exam.submitted = true;
  if (state.exam.startedAt) {
    state.exam.elapsedSeconds = Math.floor((Date.now() - state.exam.startedAt) / 1000);
  }
  stopExamTimer();
  const result = buildExamResult();
  addExamWrongAnswersToWrongBook(result);
  saveExamResult(result);
  saveWrongBook();
  updateStatsUI();
  renderWrongBook();
  renderExamResult(result);
  clearLastPracticeState({ silent: true });
  showView("examResult");
}

function buildExamResult() {
  const paper = state.exam.paper;
  const details = collectExamResultDetails();
  const answeredCount = details.filter((item) => item.userAnswer).length;
  const correctCount = details.filter((item) => item.isCorrect).length;
  const totalCount = details.length;
  const wrongCount = totalCount - correctCount;
  const accuracy = totalCount === 0 ? 0 : Math.round((correctCount / totalCount) * 100);

  return {
    paperId: paper.id,
    title: paper.title || "未命名真题",
    submittedAt: new Date().toISOString(),
    elapsedSeconds: state.exam.elapsedSeconds,
    elapsedText: formatExamTime(state.exam.elapsedSeconds),
    totalCount,
    answeredCount,
    correctCount,
    wrongCount,
    accuracy,
    details
  };
}

function collectExamResultDetails() {
  const questions = state.exam.paper && Array.isArray(state.exam.paper.questions)
    ? state.exam.paper.questions
    : [];

  return questions.flatMap((question, questionIndex) => {
    if (isA3Group(question)) {
      return question.subQuestions.map((subQuestion) => createExamDetail(question, subQuestion, questionIndex));
    }

    if (isBGroup(question)) {
      return question.subQuestions.map((subQuestion) => createExamDetail(question, subQuestion, questionIndex));
    }

    return [createExamDetail(question, null, questionIndex)];
  });
}

function createExamDetail(question, subQuestion, questionIndex) {
  const key = getExamAnswerKey(questionIndex, subQuestion ? subQuestion.subId : "");
  const userAnswer = state.exam.answers[key] || "";
  const answerOwner = subQuestion || question;
  const correctAnswer = answerOwner.answer || "";
  const optionOwner = isBGroup(question) ? question : answerOwner;
  const sourceQuestionId = question.id || `exam-question-${questionIndex + 1}`;
  const wrongBookId = getExamWrongId(state.exam.paper.id, sourceQuestionId, subQuestion ? subQuestion.subId : "");
  const displayNumber = subQuestion
    ? `${questionIndex + 1}-${subQuestion.subId}`
    : `${questionIndex + 1}`;
  const questionText = subQuestion
    ? `${isA3Group(question) ? `${question.stem || ""} ` : ""}小题${subQuestion.subId}：${subQuestion.question || ""}`
    : getQuestionTitle(question);

  return {
    number: displayNumber,
    question: subQuestion ? `${subQuestion.question || ""}` : getQuestionTitle(question),
    userAnswer,
    userAnswerText: userAnswer ? getAnswerText(optionOwner, userAnswer) : "未作答",
    correctAnswer,
    correctAnswerText: correctAnswer ? getAnswerText(optionOwner, correctAnswer) : "暂无答案",
    isCorrect: normalizeAnswer(userAnswer) === normalizeAnswer(correctAnswer),
    explanation: answerOwner.explanation || "暂无解析",
    memoryTip: answerOwner.memoryTip || "暂无记忆提示",
    wrongBookItem: {
      id: wrongBookId,
      originalId: sourceQuestionId,
      parentId: subQuestion ? sourceQuestionId : "",
      subId: subQuestion ? subQuestion.subId : "",
      sourceType: "exam",
      sourceName: state.exam.paper.title || "未命名真题",
      examId: state.exam.paper.id,
      subject: question.subject || state.exam.paper.subject || "系统解剖学",
      chapter: question.chapter || "真题模拟",
      questionType: question.questionType || "选择题",
      subtype: question.subtype || "",
      topic: question.topic || "综合",
      difficulty: question.difficulty || "真题",
      question: questionText,
      options: normalizeOptionsForStorage(optionOwner.options || optionOwner.sharedOptions || []),
      answer: correctAnswer,
      explanation: answerOwner.explanation || "暂无解析",
      memoryTip: answerOwner.memoryTip || "暂无记忆提示"
    }
  };
}

function addExamWrongAnswersToWrongBook(result) {
  result.details
    .filter((detail) => !detail.isCorrect)
    .forEach((detail) => {
      upsertWrongBookItem({
        ...detail.wrongBookItem,
        selectedAnswer: detail.userAnswer,
        wrongAt: result.submittedAt
      });
    });
}

function saveExamResult(result) {
  localStorage.setItem(STORAGE_KEYS.examResults, JSON.stringify(result));
}

function renderExamResult(result) {
  elements.examResultContent.innerHTML = `
    <section class="wrong-list">
      <div class="section-heading">
        <div>
          <p class="section-kicker">Result</p>
          <h2>${escapeHtml(result.title)}</h2>
        </div>
      </div>
      <div class="exam-summary-grid">
        <article class="stat-card"><span>总题数</span><strong>${result.totalCount}</strong></article>
        <article class="stat-card"><span>已答题数</span><strong>${result.answeredCount}</strong></article>
        <article class="stat-card"><span>正确题数</span><strong>${result.correctCount}</strong></article>
        <article class="stat-card"><span>错误题数</span><strong>${result.wrongCount}</strong></article>
        <article class="stat-card"><span>正确率</span><strong>${result.accuracy}%</strong></article>
        <article class="stat-card"><span>本次用时</span><strong>${escapeHtml(result.elapsedText)}</strong></article>
      </div>
      <p class="exam-time-line">本次用时：${escapeHtml(result.elapsedText)}</p>
      <div class="exam-detail-list">
        ${result.details.map((item) => `
          <article class="wrong-card">
            <h3>第 ${escapeHtml(item.number)} 题：${escapeHtml(item.question)}</h3>
            <p><strong>你的答案：</strong>${escapeHtml(item.userAnswerText)}</p>
            <p><strong>正确答案：</strong>${escapeHtml(item.correctAnswerText)}</p>
            <p><strong>正误：</strong><span class="${item.isCorrect ? "result-status correct" : "result-status wrong"}">${item.isCorrect ? "正确" : "错误"}</span></p>
            <p><strong>解析：</strong>${escapeHtml(item.explanation)}</p>
            <p><strong>记忆提示：</strong>${escapeHtml(item.memoryTip)}</p>
          </article>
        `).join("")}
      </div>
    </section>
  `;
}

function populateFilters() {
  fillSelect(elements.chapterFilter, CHAPTER_OPTIONS);
  fillSelect(elements.questionTypeFilter, QUESTION_TYPE_OPTIONS);
  fillSelect(elements.subtypeFilter, SUBTYPE_OPTIONS);
  updateSubtypeFilterState();
}

function fillSelect(select, values) {
  select.innerHTML = values
    .map((value) => `<option value="${escapeHtml(value)}">${escapeHtml(value)}</option>`)
    .join("");
}

function applyFilters(options = {}) {
  const shouldSave = options.persist !== false;
  state.practiceMode = "normal";
  state.wrongRedo.active = false;
  const selectedChapter = elements.chapterFilter.value;
  const selectedQuestionType = elements.questionTypeFilter.value || "选择题";
  const selectedSubtype = elements.subtypeFilter.value;
  updateSubtypeFilterState();

  state.filteredQuestions = QUESTIONS.filter((item) => {
    const chapterMatched = selectedChapter === "全部" || item.chapter === selectedChapter;
    const questionTypeMatched = item.questionType === selectedQuestionType;
    const subtypeMatched = selectedQuestionType !== "选择题"
      || selectedSubtype === "全部"
      || item.subtype === selectedSubtype;
    return chapterMatched && questionTypeMatched && subtypeMatched;
  });

  state.currentIndex = 0;
  renderQuestion();
  if (shouldSave) {
    saveChapterPracticeState();
  }
}

function startNormalPractice() {
  state.wrongRedo.active = false;
  applyFilters();
  showView("practice");
  saveChapterPracticeState();
}

function startImportantPractice() {
  const importantIds = new Set(state.importantBook);
  state.filteredQuestions = QUESTIONS.filter((item) => importantIds.has(item.id));
  state.currentIndex = 0;
  state.practiceMode = "important";
  state.wrongRedo.active = false;
  renderQuestion();
  showView("practice");
}

function handleQuestionTypeChange() {
  updateSubtypeFilterState();
  applyFilters();
}

function updateSubtypeFilterState() {
  const isChoiceMode = elements.questionTypeFilter.value !== "综合分析题";
  elements.subtypeFilter.disabled = !isChoiceMode;
  elements.subtypeFilterLabel.classList.toggle("hidden", !isChoiceMode);
  if (!isChoiceMode) {
    elements.subtypeFilter.value = "全部";
  }
}

function resetFilters() {
  elements.chapterFilter.value = "全部";
  elements.questionTypeFilter.value = "选择题";
  elements.subtypeFilter.value = "全部";
  updateSubtypeFilterState();
  applyFilters();
}

function handleQuestionSearch() {
  const keyword = elements.questionSearchInput.value.trim();

  if (!keyword) {
    elements.searchResults.innerHTML = '<p class="search-message">请输入关键词</p>';
    return;
  }

  const results = searchQuestions(keyword).slice(0, 30);

  if (results.length === 0) {
    elements.searchResults.innerHTML = '<p class="search-message">未找到相关题目</p>';
    return;
  }

  elements.searchResults.innerHTML = results
    .map((result) => `
      <button class="search-result-item" type="button" data-question-id="${result.questionId}">
        <span class="search-result-main">${escapeHtml(result.displayId)}｜${escapeHtml(truncateText(result.title, 42))}</span>
        <span class="search-result-meta">${escapeHtml(result.questionType || "待核对")}｜${escapeHtml(result.subtype || "-")}｜${escapeHtml(result.topic || "综合")}｜${escapeHtml(result.answer || "")}</span>
      </button>
    `)
    .join("");

  elements.searchResults.querySelectorAll(".search-result-item").forEach((button) => {
    button.addEventListener("click", () => {
      jumpToQuestionFromSearch(Number(button.dataset.questionId));
    });
  });
}

function searchQuestions(keyword) {
  const normalizedKeyword = normalizeSearchText(keyword);
  const results = [];

  QUESTIONS.forEach((question) => {
    if (isA3Group(question)) {
      const groupText = [
        question.id,
        ...(question.originalIds || []),
        question.stem,
        question.topic,
        question.answer,
        question.explanation,
        question.memoryTip
      ];

      if (matchesSearch(groupText, normalizedKeyword)) {
        results.push(createSearchResult(question, question.id, question.stem, collectGroupAnswers(question)));
      }

      question.subQuestions.forEach((subQuestion) => {
        const subText = [
          subQuestion.originalId,
          subQuestion.subId,
          subQuestion.question,
          subQuestion.answer,
          subQuestion.explanation,
          subQuestion.memoryTip,
          question.stem,
          question.topic
        ];

        if (matchesSearch(subText, normalizedKeyword)) {
          results.push(createSearchResult(question, subQuestion.originalId || question.id, subQuestion.question, subQuestion.answer));
        }
      });
      return;
    }

    if (isBGroup(question)) {
      const groupText = [
        question.id,
        ...(question.originalIds || []),
        question.topic,
        question.sharedOptions,
        question.answer,
        question.explanation,
        question.memoryTip
      ];

      if (matchesSearch(groupText, normalizedKeyword)) {
        results.push(createSearchResult(question, question.id, getQuestionTitle(question), collectGroupAnswers(question)));
      }

      question.subQuestions.forEach((subQuestion) => {
        const subText = [
          subQuestion.originalId,
          subQuestion.subId,
          subQuestion.question,
          subQuestion.answer,
          subQuestion.explanation,
          subQuestion.memoryTip,
          question.topic,
          question.sharedOptions
        ];

        if (matchesSearch(subText, normalizedKeyword)) {
          results.push(createSearchResult(question, subQuestion.originalId || question.id, subQuestion.question, subQuestion.answer));
        }
      });
      return;
    }

    const questionText = [
      question.id,
      question.question,
      question.topic,
      question.answer,
      question.explanation,
      question.memoryTip
    ];

    if (matchesSearch(questionText, normalizedKeyword)) {
      results.push(createSearchResult(question, question.id, getQuestionTitle(question), question.answer));
    }
  });

  return dedupeSearchResults(results);
}

function matchesSearch(values, keyword) {
  return normalizeSearchText(flattenSearchValues(values)).includes(keyword);
}

function flattenSearchValues(value) {
  if (Array.isArray(value)) {
    return value.map(flattenSearchValues).join(" ");
  }

  return String(value || "");
}

function normalizeSearchText(value) {
  return String(value || "").toLowerCase();
}

function createSearchResult(question, displayId, title, answer) {
  return {
    questionId: question.id,
    displayId,
    title: title || getQuestionTitle(question),
    questionType: question.questionType,
    subtype: question.subtype,
    topic: question.topic,
    answer
  };
}

function dedupeSearchResults(results) {
  const seen = new Set();
  return results.filter((result) => {
    const key = `${result.questionId}-${result.displayId}-${result.title}`;
    if (seen.has(key)) {
      return false;
    }
    seen.add(key);
    return true;
  });
}

function collectGroupAnswers(question) {
  if (!Array.isArray(question.subQuestions)) {
    return question.answer || "";
  }

  return question.subQuestions
    .map((subQuestion) => subQuestion.answer)
    .filter(Boolean)
    .join("/");
}

function jumpToQuestionFromSearch(questionId) {
  const index = QUESTIONS.findIndex((question) => question.id === questionId);
  if (index === -1) {
    return;
  }

  state.filteredQuestions = [...QUESTIONS];
  state.currentIndex = index;
  state.practiceMode = "search";
  state.wrongRedo.active = false;
  renderQuestion();
  showView("practice");
}

function renderQuestion() {
  const question = state.filteredQuestions[state.currentIndex];
  elements.resultPanel.classList.add("hidden");
  elements.submitAnswerBtn.classList.remove("hidden");
  elements.submitAnswerBtn.textContent = "提交答案";
  elements.submitAnswerBtn.disabled = false;

  if (!question) {
    state.selectedAnswer = "";
    state.hasSubmitted = false;
    elements.questionProgress.textContent = "第 0 / 0 题";
    elements.questionInfo.innerHTML = "";
    elements.questionText.textContent = "当前筛选条件下没有题目。";
    elements.answerForm.innerHTML = "";
    elements.prevQuestionBtn.disabled = true;
    elements.nextQuestionBtn.disabled = true;
    elements.markImportantBtn.disabled = true;
    elements.importantStatus.textContent = "";
    elements.submitAnswerBtn.classList.remove("hidden");
    elements.submitAnswerBtn.disabled = true;
    return;
  }

  if (isA3Group(question)) {
    renderA3GroupQuestion(question);
    return;
  }

  if (isBGroup(question)) {
    renderBGroupQuestion(question);
    return;
  }

  if (isComprehensiveQuestion(question)) {
    renderComprehensiveQuestion(question);
    return;
  }

  const saved = state.sessionAnswers[question.id];
  state.selectedAnswer = saved ? saved.selectedAnswer : "";
  state.hasSubmitted = Boolean(saved && saved.hasSubmitted);
  const options = normalizeOptionsForStorage(question.options || []);

  elements.questionProgress.textContent = `第 ${state.currentIndex + 1} / ${state.filteredQuestions.length} 题`;
  elements.questionInfo.innerHTML = `
    <span class="info-chip">所属章节：<strong>${escapeHtml(question.chapter)}</strong></span>
    <span class="info-chip">大题型：<strong>${escapeHtml(question.questionType || "待核对")}</strong></span>
    ${question.subtype ? `<span class="info-chip">选择题亚型：<strong>${escapeHtml(question.subtype)}</strong></span>` : ""}
    <span class="info-chip">具体考点：<strong>${escapeHtml(question.topic || "综合")}</strong></span>
    <span class="info-chip">难度：<strong>${escapeHtml(question.difficulty)}</strong></span>
  `;
  elements.questionText.textContent = question.question;
  const isMultiple = isMultipleChoiceQuestion(question);
  elements.answerForm.innerHTML = options
    .map((option, index) => {
      const letter = String.fromCharCode(65 + index);
      const checked = isMultiple
        ? state.selectedAnswer.includes(letter)
        : state.selectedAnswer === letter;
      const disabled = state.hasSubmitted ? "disabled" : "";
      return `
        <label class="option-item">
          <input type="${isMultiple ? "checkbox" : "radio"}" name="answer" value="${letter}" ${checked ? "checked" : ""} ${disabled}>
          <span class="option-letter">${letter}</span>
          <span>${escapeHtml(option)}</span>
        </label>
      `;
    })
    .join("");

  elements.answerForm.querySelectorAll("input[name='answer']").forEach((input) => {
    input.addEventListener("change", () => {
      state.selectedAnswer = getSelectedAnswerFromForm();
      if (state.practiceMode === "normal") {
        state.sessionAnswers[question.id] = {
          selectedAnswer: state.selectedAnswer,
          hasSubmitted: false,
          isCorrect: null
        };
        saveChapterPracticeState();
      }
    });
  });

  elements.prevQuestionBtn.disabled = state.currentIndex === 0;
  elements.nextQuestionBtn.disabled = state.currentIndex >= state.filteredQuestions.length - 1;
  elements.markImportantBtn.disabled = state.practiceMode === "wrongRedo";
  updateImportantButton(question.id);
  elements.importantStatus.textContent = getWrongRedoStatusText();
  elements.submitAnswerBtn.disabled = state.hasSubmitted;

  if (state.hasSubmitted) {
    showResult(question, saved.isCorrect);
    renderWrongRedoAction(question, saved.isCorrect);
  }
}

function renderA3GroupQuestion(question) {
  state.selectedAnswer = "";
  state.hasSubmitted = false;
  elements.questionProgress.textContent = `第 ${state.currentIndex + 1} / ${state.filteredQuestions.length} 题`;
  elements.questionInfo.innerHTML = renderQuestionInfo(question);
  elements.questionText.textContent = `共用题干：${question.stem}`;
  elements.answerForm.innerHTML = question.subQuestions
    .map((subQuestion) => renderSubQuestion(question, subQuestion))
    .join("");

  elements.answerForm.querySelectorAll(".submit-sub-question-btn").forEach((button) => {
    button.addEventListener("click", () => {
      submitSubQuestion(question, button.dataset.subId);
    });
  });

  elements.prevQuestionBtn.disabled = state.currentIndex === 0;
  elements.nextQuestionBtn.disabled = state.currentIndex >= state.filteredQuestions.length - 1;
  elements.markImportantBtn.disabled = false;
  updateImportantButton(question.id);
  elements.importantStatus.textContent = "";
  elements.submitAnswerBtn.classList.add("hidden");
  elements.submitAnswerBtn.disabled = true;
}

function renderQuestionInfo(question) {
  return `
    <span class="info-chip">所属章节：<strong>${escapeHtml(question.chapter)}</strong></span>
    <span class="info-chip">大题型：<strong>${escapeHtml(question.questionType || "待核对")}</strong></span>
    ${question.subtype ? `<span class="info-chip">选择题亚型：<strong>${escapeHtml(question.subtype)}</strong></span>` : ""}
    <span class="info-chip">具体考点：<strong>${escapeHtml(question.topic || "综合")}</strong></span>
    <span class="info-chip">难度：<strong>${escapeHtml(question.difficulty)}</strong></span>
  `;
}

function renderComprehensiveQuestion(question) {
  const saved = state.sessionAnswers[question.id];
  state.selectedAnswer = saved ? saved.selectedAnswer : "";
  state.hasSubmitted = Boolean(saved && saved.hasSubmitted);

  elements.questionProgress.textContent = `第 ${state.currentIndex + 1} / ${state.filteredQuestions.length} 题`;
  elements.questionInfo.innerHTML = `
    <span class="info-chip">所属章节：<strong>${escapeHtml(question.chapter)}</strong></span>
    <span class="info-chip">题型：<strong>综合分析题</strong></span>
    <span class="info-chip">具体考点：<strong>${escapeHtml(question.topic || "综合")}</strong></span>
    <span class="info-chip">难度：<strong>${escapeHtml(question.difficulty)}</strong></span>
  `;
  elements.questionText.textContent = question.question;
  elements.answerForm.innerHTML = `
    <label class="analysis-answer-label" for="analysisAnswerInput">
      <span>我的答案：</span>
      <textarea id="analysisAnswerInput" placeholder="可以写下自己的思路，不会自动判分。" ${state.hasSubmitted ? "disabled" : ""}>${escapeHtml(state.selectedAnswer)}</textarea>
    </label>
  `;

  elements.prevQuestionBtn.disabled = state.currentIndex === 0;
  elements.nextQuestionBtn.disabled = state.currentIndex >= state.filteredQuestions.length - 1;
  elements.markImportantBtn.disabled = false;
  updateImportantButton(question.id);
  elements.importantStatus.textContent = "";
  elements.submitAnswerBtn.textContent = "显示参考答案";
  elements.submitAnswerBtn.disabled = state.hasSubmitted;

  if (state.hasSubmitted) {
    showComprehensiveResult(question);
  }
}

function renderBGroupQuestion(question) {
  state.selectedAnswer = "";
  state.hasSubmitted = false;
  elements.questionProgress.textContent = `第 ${state.currentIndex + 1} / ${state.filteredQuestions.length} 题`;
  elements.questionInfo.innerHTML = renderQuestionInfo(question);
  elements.questionText.textContent = "共用备选答案";
  elements.answerForm.innerHTML = `
    <section class="shared-options">
      <h3>共用备选答案</h3>
      <div class="shared-options-list">
        ${question.sharedOptions.map((option) => `<p>${escapeHtml(option)}</p>`).join("")}
      </div>
    </section>
    ${question.subQuestions.map((subQuestion) => renderBSubQuestion(question, subQuestion)).join("")}
  `;

  elements.answerForm.querySelectorAll(".submit-b-sub-question-btn").forEach((button) => {
    button.addEventListener("click", () => {
      submitBSubQuestion(question, button.dataset.subId);
    });
  });

  elements.prevQuestionBtn.disabled = state.currentIndex === 0;
  elements.nextQuestionBtn.disabled = state.currentIndex >= state.filteredQuestions.length - 1;
  elements.markImportantBtn.disabled = false;
  updateImportantButton(question.id);
  elements.importantStatus.textContent = "";
  elements.submitAnswerBtn.classList.add("hidden");
  elements.submitAnswerBtn.disabled = true;
}

function renderBSubQuestion(groupQuestion, subQuestion) {
  const key = getSubQuestionKey(groupQuestion.id, subQuestion.subId);
  const saved = state.sessionAnswers[key];
  const selectedAnswer = saved ? saved.selectedAnswer : "";
  const submitted = Boolean(saved && saved.hasSubmitted);
  const inputName = `answer-${groupQuestion.id}-${subQuestion.subId}`;
  const options = normalizeOptionsForStorage(subQuestion.options || []);

  return `
    <article class="sub-question-card">
      <h3>小题 ${escapeHtml(subQuestion.subId)}</h3>
      <p class="sub-question-text">${escapeHtml(subQuestion.question)}</p>
      <div class="b-answer-row" role="group" aria-label="小题${escapeHtml(subQuestion.subId)}选项">
        ${groupQuestion.sharedOptions.map((option, index) => {
          const letter = String.fromCharCode(65 + index);
          const checked = selectedAnswer === letter ? "checked" : "";
          const disabled = submitted ? "disabled" : "";
          return `
            <label class="b-answer-choice">
              <input type="radio" name="${inputName}" value="${letter}" ${checked} ${disabled}>
              <span>${letter}</span>
            </label>
          `;
        }).join("")}
      </div>
      <button class="primary-btn compact submit-b-sub-question-btn" type="button" data-sub-id="${escapeHtml(subQuestion.subId)}" ${submitted ? "disabled" : ""}>提交第${escapeHtml(subQuestion.subId)}小题</button>
      ${submitted ? renderBSubQuestionResult(groupQuestion, subQuestion, saved.isCorrect) : ""}
    </article>
  `;
}

function submitBSubQuestion(groupQuestion, subId) {
  const subQuestion = groupQuestion.subQuestions.find((item) => item.subId === subId);
  const key = getSubQuestionKey(groupQuestion.id, subId);

  if (!subQuestion || state.sessionAnswers[key]) {
    return;
  }

  const checked = elements.answerForm.querySelector(`input[name="answer-${groupQuestion.id}-${subId}"]:checked`);
  if (!checked) {
    alert(`请先选择第${subId}小题的答案。`);
    return;
  }

  const selectedAnswer = checked.value;
  const isCorrect = selectedAnswer === subQuestion.answer;
  state.sessionAnswers[key] = {
    selectedAnswer,
    hasSubmitted: true,
    isCorrect
  };

  state.stats.totalAnswered += 1;
  if (isCorrect) {
    state.stats.totalCorrect += 1;
    removeFromWrongBook(key);
    removeFromWrongBook(subQuestion.originalId);
  } else {
    addBSubQuestionToWrongBook(groupQuestion, subQuestion, selectedAnswer);
  }

  saveStats();
  saveWrongBook();
  updateStatsUI();
  renderWrongBook();
  renderQuestion();
  saveChapterPracticeState();
}

function renderBSubQuestionResult(groupQuestion, subQuestion, isCorrect) {
  return `
    <section class="result-panel sub-result">
      <p class="result-status ${isCorrect ? "correct" : "wrong"}">${isCorrect ? "回答正确" : "回答错误"}</p>
      <p><strong>正确答案：</strong>${escapeHtml(getAnswerText(groupQuestion, subQuestion.answer))}</p>
      <p><strong>解析：</strong>${escapeHtml(subQuestion.explanation)}</p>
      <p><strong>怎么记：</strong>${escapeHtml(subQuestion.memoryTip)}</p>
    </section>
  `;
}

function renderSubQuestion(groupQuestion, subQuestion) {
  const key = getSubQuestionKey(groupQuestion.id, subQuestion.subId);
  const saved = state.sessionAnswers[key];
  const selectedAnswer = saved ? saved.selectedAnswer : "";
  const submitted = Boolean(saved && saved.hasSubmitted);
  const inputName = `answer-${groupQuestion.id}-${subQuestion.subId}`;
  const options = normalizeOptionsForStorage(subQuestion.options || []);

  return `
    <article class="sub-question-card">
      <h3>小题 ${escapeHtml(subQuestion.subId)}</h3>
      <p class="sub-question-text">${escapeHtml(subQuestion.question)}</p>
      <div class="options-list">
        ${options.map((option, index) => {
          const letter = String.fromCharCode(65 + index);
          const checked = selectedAnswer === letter ? "checked" : "";
          const disabled = submitted ? "disabled" : "";
          return `
            <label class="option-item">
              <input type="radio" name="${inputName}" value="${letter}" ${checked} ${disabled}>
              <span class="option-letter">${letter}</span>
              <span>${escapeHtml(option)}</span>
            </label>
          `;
        }).join("")}
      </div>
      <button class="primary-btn compact submit-sub-question-btn" type="button" data-sub-id="${escapeHtml(subQuestion.subId)}" ${submitted ? "disabled" : ""}>提交第${escapeHtml(subQuestion.subId)}小题</button>
      ${submitted ? renderSubQuestionResult(groupQuestion, subQuestion, saved.isCorrect) : ""}
    </article>
  `;
}

function submitSubQuestion(groupQuestion, subId) {
  const subQuestion = groupQuestion.subQuestions.find((item) => item.subId === subId);
  const key = getSubQuestionKey(groupQuestion.id, subId);

  if (!subQuestion || state.sessionAnswers[key]) {
    return;
  }

  const checked = elements.answerForm.querySelector(`input[name="answer-${groupQuestion.id}-${subId}"]:checked`);
  if (!checked) {
    alert(`请先选择第${subId}小题的答案。`);
    return;
  }

  const selectedAnswer = checked.value;
  const isCorrect = normalizeAnswer(selectedAnswer) === normalizeAnswer(subQuestion.answer);
  state.sessionAnswers[key] = {
    selectedAnswer,
    hasSubmitted: true,
    isCorrect
  };

  state.stats.totalAnswered += 1;
  if (isCorrect) {
    state.stats.totalCorrect += 1;
    removeFromWrongBook(key);
  } else {
    addSubQuestionToWrongBook(groupQuestion, subQuestion, selectedAnswer);
  }

  saveStats();
  saveWrongBook();
  updateStatsUI();
  renderWrongBook();
  renderQuestion();
  saveChapterPracticeState();
}

function renderSubQuestionResult(subQuestion, isCorrect) {
  return `
    <section class="result-panel sub-result">
      <p class="result-status ${isCorrect ? "correct" : "wrong"}">${isCorrect ? "回答正确" : "回答错误"}</p>
      <p><strong>正确答案：</strong>${escapeHtml(getAnswerText(subQuestion, subQuestion.answer))}</p>
      <p><strong>解析：</strong>${escapeHtml(subQuestion.explanation)}</p>
      <p><strong>怎么记：</strong>${escapeHtml(subQuestion.memoryTip)}</p>
    </section>
  `;
}

function submitAnswer() {
  const question = state.filteredQuestions[state.currentIndex];

  if (!question || state.hasSubmitted) {
    return;
  }

  if (state.practiceMode === "wrongRedo") {
    submitWrongRedoAnswer(question);
    return;
  }

  if (isComprehensiveQuestion(question)) {
    showReferenceAnswer(question);
    return;
  }

  if (!state.selectedAnswer) {
    alert("请先选择一个答案。");
    return;
  }

  const isCorrect = normalizeAnswer(state.selectedAnswer) === normalizeAnswer(question.answer);
  state.hasSubmitted = true;
  state.sessionAnswers[question.id] = {
    selectedAnswer: state.selectedAnswer,
    hasSubmitted: true,
    isCorrect: isCheckableChoiceAnswer(question.answer) ? isCorrect : null
  };

  if (isCheckableChoiceAnswer(question.answer)) {
    state.stats.totalAnswered += 1;
    if (isCorrect) {
      state.stats.totalCorrect += 1;
      removeFromWrongBook(question.id);
    } else {
      addToWrongBook(question, state.selectedAnswer);
    }
  }

  saveStats();
  saveWrongBook();
  updateStatsUI();
  renderWrongBook();
  renderQuestion();
  saveChapterPracticeState();
}

function showReferenceAnswer(question) {
  const answerInput = document.getElementById("analysisAnswerInput");
  state.selectedAnswer = answerInput ? answerInput.value.trim() : "";
  state.hasSubmitted = true;
  state.sessionAnswers[question.id] = {
    selectedAnswer: state.selectedAnswer,
    hasSubmitted: true
  };

  renderQuestion();
  saveChapterPracticeState();
}

function toggleImportantQuestion() {
  const question = state.filteredQuestions[state.currentIndex];
  if (!question) {
    return;
  }

  if (isImportant(question.id)) {
    removeFromImportantBook(question.id);
    elements.importantStatus.textContent = "已取消重点";
  } else {
    addToImportantBook(question.id);
    elements.importantStatus.textContent = "已加入重点题";
  }

  saveImportantBook();
  updateImportantButton(question.id);
  renderImportantBook();
}

function updateImportantButton(questionId) {
  const important = isImportant(questionId);
  elements.markImportantBtn.textContent = important ? "取消重点" : "标记重点";
  elements.markImportantBtn.classList.toggle("active", important);
}

function isImportant(questionId) {
  return state.importantBook.includes(questionId);
}

function addToImportantBook(questionId) {
  if (!state.importantBook.includes(questionId)) {
    state.importantBook.unshift(questionId);
  }
}

function removeFromImportantBook(questionId) {
  state.importantBook = state.importantBook.filter((id) => id !== questionId);
}

function showResult(question, isCorrect) {
  elements.resultPanel.classList.remove("hidden");
  if (isCorrect === null) {
    elements.resultStatus.textContent = "答案待核对";
    elements.resultStatus.className = "result-status";
  } else {
    elements.resultStatus.textContent = isCorrect ? "回答正确" : "回答错误";
    elements.resultStatus.className = `result-status ${isCorrect ? "correct" : "wrong"}`;
  }
  elements.resultPanel.querySelector("p:nth-child(2) strong").textContent = "正确答案：";
  elements.resultPanel.querySelector("p:nth-child(4) strong").textContent = "怎么记：";
  elements.correctAnswerText.textContent = getAnswerText(question, question.answer);
  elements.explanationText.textContent = question.explanation;
  elements.memoryTipText.textContent = question.memoryTip;
}

function showComprehensiveResult(question) {
  elements.resultPanel.classList.remove("hidden");
  elements.resultStatus.textContent = "已显示参考答案";
  elements.resultStatus.className = "result-status correct";
  elements.correctAnswerText.textContent = question.answer || "暂无参考答案";
  elements.explanationText.textContent = question.explanation || "暂无解析";
  elements.memoryTipText.textContent = question.memoryTip || "暂无记忆提示";
  elements.resultPanel.querySelector("p:nth-child(2) strong").textContent = "参考答案：";
  elements.resultPanel.querySelector("p:nth-child(4) strong").textContent = "答题抓点/怎么记：";
}

function goToPrevQuestion() {
  if (state.currentIndex <= 0) {
    return;
  }

  state.currentIndex -= 1;
  renderQuestion();
  saveChapterPracticeState();
}

function goToNextQuestion() {
  if (state.currentIndex >= state.filteredQuestions.length - 1) {
    return;
  }

  state.currentIndex += 1;
  renderQuestion();
  saveChapterPracticeState();
}

function addToWrongBook(question, selectedAnswer) {
  upsertWrongBookItem({
    ...question,
    id: getChapterWrongId(question.id),
    originalId: question.id,
    sourceType: "chapter",
    sourceName: question.chapter || "未分类章节",
    options: normalizeOptionsForStorage(question.options || []),
    selectedAnswer,
    wrongAt: new Date().toISOString()
  });
}

function addSubQuestionToWrongBook(groupQuestion, subQuestion, selectedAnswer) {
  const wrongId = getSubQuestionKey(groupQuestion.id, subQuestion.subId);
  upsertWrongBookItem({
    id: getChapterWrongId(wrongId),
    originalId: wrongId,
    parentId: groupQuestion.id,
    subId: subQuestion.subId,
    sourceType: "chapter",
    sourceName: groupQuestion.chapter || "未分类章节",
    subject: groupQuestion.subject,
    chapter: groupQuestion.chapter,
    questionType: groupQuestion.questionType,
    subtype: groupQuestion.subtype,
    topic: groupQuestion.topic,
    difficulty: groupQuestion.difficulty,
    question: `${groupQuestion.stem} 小题${subQuestion.subId}：${subQuestion.question}`,
    options: normalizeOptionsForStorage(subQuestion.options || []),
    answer: subQuestion.answer,
    explanation: subQuestion.explanation,
    memoryTip: subQuestion.memoryTip,
    selectedAnswer,
    wrongAt: new Date().toISOString()
  });
}

function addBSubQuestionToWrongBook(groupQuestion, subQuestion, selectedAnswer) {
  const wrongId = getSubQuestionKey(groupQuestion.id, subQuestion.subId);
  upsertWrongBookItem({
    id: getChapterWrongId(wrongId),
    groupId: groupQuestion.id,
    originalId: subQuestion.originalId || wrongId,
    subId: subQuestion.subId,
    sourceType: "chapter",
    sourceName: groupQuestion.chapter || "未分类章节",
    sharedOptions: groupQuestion.sharedOptions,
    options: normalizeSharedOptions(groupQuestion.sharedOptions),
    subject: groupQuestion.subject,
    chapter: groupQuestion.chapter,
    questionType: groupQuestion.questionType,
    subtype: groupQuestion.subtype,
    topic: groupQuestion.topic,
    difficulty: groupQuestion.difficulty,
    question: `小题${subQuestion.subId}（原id ${subQuestion.originalId}）：${subQuestion.question}`,
    answer: subQuestion.answer,
    explanation: subQuestion.explanation,
    memoryTip: subQuestion.memoryTip,
    selectedAnswer,
    wrongAt: new Date().toISOString()
  });
}

function removeFromWrongBook(questionId) {
  const ids = getWrongBookRemovalIds(questionId);
  state.wrongBook = state.wrongBook.filter((item) => !ids.has(String(item.id)));
}

function upsertWrongBookItem(item) {
  const normalized = normalizeWrongBookItem(item);
  const existing = state.wrongBook.find((wrongItem) => String(wrongItem.id) === String(normalized.id));
  const errorCount = existing ? (Number(existing.errorCount) || 1) + 1 : (Number(normalized.errorCount) || 1);
  state.wrongBook = state.wrongBook.filter((wrongItem) => String(wrongItem.id) !== String(normalized.id));
  state.wrongBook.unshift({
    ...existing,
    ...normalized,
    errorCount,
    selectedAnswer: normalized.selectedAnswer || "",
    wrongAt: normalized.wrongAt || new Date().toISOString()
  });
}

function getChapterWrongId(questionId) {
  const rawId = String(questionId || "");
  return rawId.startsWith("chapter_") ? rawId : `chapter_${rawId}`;
}

function getExamWrongId(examId, questionId, subId = "") {
  return ["exam", examId, questionId, subId].filter(Boolean).join("_");
}

function getWrongBookRemovalIds(questionId) {
  const rawId = String(questionId || "");
  return new Set([
    rawId,
    getChapterWrongId(rawId)
  ]);
}

function clearWrongBook() {
  if (state.wrongBook.length === 0) {
    return;
  }

  if (confirm("确定要清空错题本吗？统计记录不会被清空。")) {
    state.wrongBook = [];
    saveWrongBook();
    updateStatsUI();
    renderWrongBook();
  }
}

function clearImportantBook() {
  if (state.importantBook.length === 0) {
    return;
  }

  const firstConfirm = confirm("确定要清空重点题本吗？错题和统计不会被清空。");
  if (!firstConfirm) {
    return;
  }

  const secondConfirm = confirm("请再次确认：所有重点题都会被清空。");
  if (!secondConfirm) {
    return;
  }

  state.importantBook = [];
  refreshImportantPracticeList();
  saveImportantBook();
  renderImportantBook();
  renderQuestion();
}

function exportBackupData() {
  const backup = {
    app: "system-anatomy-quiz",
    version: 4,
    exportedAt: new Date().toISOString(),
    stats: state.stats,
    wrongBook: state.wrongBook,
    importantBook: state.importantBook
  };
  const blob = new Blob([JSON.stringify(backup, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  const date = new Date().toISOString().slice(0, 10);

  link.href = url;
  link.download = `系统解剖学刷题备份-${date}.json`;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}

function importBackupData(event) {
  const file = event.target.files[0];
  if (!file) {
    return;
  }

  const reader = new FileReader();
  reader.onload = () => {
    try {
      const backup = JSON.parse(reader.result);
      const normalized = normalizeBackupData(backup);

      if (!normalized) {
        alert("导入失败：这个 JSON 文件不是有效的刷题备份。");
        return;
      }

      if (!confirm("导入备份会覆盖当前错题本和统计数据，确定继续吗？")) {
        return;
      }

      state.stats = normalized.stats;
      state.wrongBook = normalized.wrongBook;
      state.importantBook = normalized.importantBook;
      saveStats();
      saveWrongBook();
      saveImportantBook();
      updateStatsUI();
      renderWrongBook();
      renderImportantBook();
      alert("备份数据已恢复。");
    } catch {
      alert("导入失败：无法读取这个 JSON 文件。");
    } finally {
      event.target.value = "";
    }
  };
  reader.readAsText(file);
}

function clearAllData() {
  const firstConfirm = confirm("确定要清空错题本、重点题和统计数据吗？这个操作不能撤销。");
  if (!firstConfirm) {
    return;
  }

  const secondConfirm = confirm("请再次确认：所有错题、重点题和正确率统计都会被清空。");
  if (!secondConfirm) {
    return;
  }

  state.stats = { totalAnswered: 0, totalCorrect: 0 };
  state.wrongBook = [];
  state.importantBook = [];
  refreshImportantPracticeList();
  saveStats();
  saveWrongBook();
  saveImportantBook();
  updateStatsUI();
  renderWrongBook();
  renderImportantBook();
  renderQuestion();
}

function refreshImportantPracticeList() {
  if (state.practiceMode !== "important") {
    return;
  }

  const importantIds = new Set(state.importantBook);
  state.filteredQuestions = QUESTIONS.filter((item) => importantIds.has(item.id));
  state.currentIndex = Math.min(state.currentIndex, Math.max(state.filteredQuestions.length - 1, 0));
}

function normalizeBackupData(backup) {
  if (!backup || typeof backup !== "object") {
    return null;
  }

  const stats = backup.stats;
  const wrongBook = backup.wrongBook;
  const importantBook = backup.importantBook || [];
  const hasValidStats = stats
    && Number.isFinite(stats.totalAnswered)
    && Number.isFinite(stats.totalCorrect)
    && stats.totalAnswered >= 0
    && stats.totalCorrect >= 0
    && stats.totalCorrect <= stats.totalAnswered;

  if (!hasValidStats || !Array.isArray(wrongBook) || !Array.isArray(importantBook)) {
    return null;
  }

  return {
    stats: {
      totalAnswered: Math.floor(stats.totalAnswered),
      totalCorrect: Math.floor(stats.totalCorrect)
    },
    wrongBook: wrongBook.filter(isValidWrongBookItem).map(normalizeWrongBookItem),
    importantBook: normalizeImportantBook(importantBook)
  };
}

function normalizeImportantBook(items) {
  return uniqueValues(items.map((item) => {
    if (typeof item === "number") {
      return item;
    }

    if (item && typeof item === "object" && Number.isFinite(item.id)) {
      return item.id;
    }

    return Number(item);
  })).filter((id) => QUESTIONS.some((question) => question.id === id));
}

function isValidWrongBookItem(item) {
  const required = [
    "id",
    "question",
    "options",
    "answer"
  ];

  return item
    && typeof item === "object"
    && required.every((key) => Object.prototype.hasOwnProperty.call(item, key))
    && (Object.prototype.hasOwnProperty.call(item, "questionType") || Object.prototype.hasOwnProperty.call(item, "type"))
    && normalizeOptionsForStorage(item.options).length >= 4
    && /^[A-Z]+$/.test(String(item.answer || ""))
    && /^[A-Z]*$/.test(String(item.selectedAnswer || ""));
}

function normalizeWrongBookItem(item) {
  const oldType = item.type || "";
  const isOldChoiceSubtype = ["A1型题", "A2型题", "A3型题", "B型题", "X型题"].includes(oldType);
  const isOldQuestionType = ["选择题", "名词解释", "简答题", "病例讨论", "待核对"].includes(oldType);
  const questionType = item.questionType
    || (isOldChoiceSubtype ? "选择题" : "")
    || (isOldQuestionType ? oldType : "")
    || "待核对";
  const subtype = Object.prototype.hasOwnProperty.call(item, "subtype")
    ? item.subtype
    : (isOldChoiceSubtype ? oldType : "");
  const { type, ...rest } = item;
  const sourceType = rest.sourceType || "chapter";
  const originalId = rest.originalId || rest.id;
  const normalizedId = sourceType === "exam"
    ? String(rest.id)
    : getChapterWrongId(rest.id);

  return {
    ...rest,
    id: normalizedId,
    originalId,
    sourceType,
    sourceName: rest.sourceName || rest.chapter || "未分类章节",
    examId: rest.examId || "",
    subject: rest.subject || "系统解剖学",
    chapter: rest.chapter || (sourceType === "exam" ? "真题模拟" : "未分类章节"),
    topic: rest.topic || "综合",
    difficulty: rest.difficulty || (sourceType === "exam" ? "真题" : "待核对"),
    options: normalizeOptionsForStorage(rest.options || []),
    selectedAnswer: rest.selectedAnswer || "",
    explanation: rest.explanation || "暂无解析",
    memoryTip: rest.memoryTip || "暂无记忆提示",
    errorCount: Math.max(1, Math.floor(Number(rest.errorCount) || 1)),
    wrongAt: rest.wrongAt || new Date().toISOString(),
    questionType,
    subtype: questionType === "选择题" ? subtype : ""
  };
}

function renderWrongBook() {
  elements.wrongCount.textContent = state.wrongBook.length;
  renderWrongBookFilterOptions();
  const filteredItems = getFilteredWrongBookItems();
  elements.redoWrongBookBtn.disabled = filteredItems.length === 0;
  elements.wrongRedoSummary.textContent = filteredItems.length === state.wrongBook.length
    ? `当前共 ${filteredItems.length} 道错题`
    : `当前筛选 ${filteredItems.length} / ${state.wrongBook.length} 道错题`;

  if (state.wrongBook.length === 0) {
    elements.wrongBookList.innerHTML = '<div class="empty-state">暂时没有错题，继续保持。</div>';
    return;
  }

  if (filteredItems.length === 0) {
    elements.wrongBookList.innerHTML = '<div class="empty-state">当前分类下暂无错题。</div>';
    return;
  }

  elements.wrongBookList.innerHTML = filteredItems
    .map((item) => `
      <article class="wrong-card">
        <div class="wrong-source-row">
          <span class="source-badge ${item.sourceType === "exam" ? "exam" : ""}">来源：${item.sourceType === "exam" ? "真题" : "章节"}</span>
          <span class="source-badge ${item.sourceType === "exam" ? "exam" : ""}">${escapeHtml(item.sourceName || item.chapter || "未分类")}</span>
          <span class="source-badge">错误次数：${escapeHtml(item.errorCount || 1)}</span>
        </div>
        <h3>${escapeHtml(item.question)}</h3>
        <p><strong>题型：</strong>${escapeHtml(item.questionType || "待核对")}${item.subtype ? ` · ${escapeHtml(item.subtype)}` : ""} · ${escapeHtml(item.topic || "综合")} · ${escapeHtml(item.difficulty || "")}</p>
        <p><strong>用户上次答案：</strong>${escapeHtml(item.selectedAnswer ? getAnswerText(item, item.selectedAnswer) : "未作答")}</p>
        <p><strong>正确答案：</strong>${escapeHtml(getAnswerText(item, item.answer))}</p>
        <p><strong>解析：</strong>${escapeHtml(item.explanation || "暂无解析")}</p>
        <p><strong>怎么记：</strong>${escapeHtml(item.memoryTip || "暂无记忆提示")}</p>
      </article>
    `)
    .join("");
}

function renderWrongBookFilterOptions() {
  const filterOptions = getWrongBookFilterOptions();
  if (!filterOptions.some((option) => option.value === state.wrongBookFilter)) {
    state.wrongBookFilter = "all";
  }

  elements.wrongBookFilter.innerHTML = filterOptions
    .map((option) => `<option value="${escapeHtml(option.value)}" ${option.value === state.wrongBookFilter ? "selected" : ""}>${escapeHtml(option.label)}</option>`)
    .join("");
}

function getWrongBookFilterOptions() {
  const options = [
    { value: "all", label: "全部错题" },
    { value: "source:chapter", label: "章节错题" },
    { value: "source:exam", label: "真题错题" }
  ];
  const chapterNames = CHAPTER_OPTIONS.filter((chapter) => chapter !== "全部");
  chapterNames.forEach((chapter) => {
    if (state.wrongBook.some((item) => (item.sourceType || "chapter") === "chapter" && item.sourceName === chapter)) {
      options.push({ value: `chapter:${chapter}`, label: chapter });
    }
  });
  getExamPapers().forEach((paper) => {
    const sourceName = paper.title || paper.id || "未命名真题";
    if (state.wrongBook.some((item) => item.sourceType === "exam" && (item.examId === paper.id || item.sourceName === sourceName))) {
      options.push({ value: `exam:${paper.id}`, label: sourceName });
    }
  });
  const extraExamNames = uniqueValues(state.wrongBook
    .filter((item) => item.sourceType === "exam" && item.sourceName && !options.some((option) => option.label === item.sourceName))
    .map((item) => item.sourceName));
  extraExamNames.forEach((name) => {
    options.push({ value: `examName:${name}`, label: name });
  });
  return options;
}

function getFilteredWrongBookItems() {
  const filter = state.wrongBookFilter || "all";
  if (filter === "all") {
    return state.wrongBook;
  }
  if (filter === "source:chapter") {
    return state.wrongBook.filter((item) => (item.sourceType || "chapter") === "chapter");
  }
  if (filter === "source:exam") {
    return state.wrongBook.filter((item) => item.sourceType === "exam");
  }
  if (filter.startsWith("chapter:")) {
    const chapter = filter.slice("chapter:".length);
    return state.wrongBook.filter((item) => (item.sourceType || "chapter") === "chapter" && item.sourceName === chapter);
  }
  if (filter.startsWith("exam:")) {
    const examId = filter.slice("exam:".length);
    return state.wrongBook.filter((item) => item.sourceType === "exam" && item.examId === examId);
  }
  if (filter.startsWith("examName:")) {
    const sourceName = filter.slice("examName:".length);
    return state.wrongBook.filter((item) => item.sourceType === "exam" && item.sourceName === sourceName);
  }
  return state.wrongBook;
}

function startWrongRedoPractice() {
  const wrongItems = getFilteredWrongBookItems();
  if (wrongItems.length === 0) {
    alert("当前筛选下没有可重做的错题。");
    return;
  }

  state.filteredQuestions = wrongItems.map(createWrongRedoQuestion);
  state.currentIndex = 0;
  state.selectedAnswer = "";
  state.hasSubmitted = false;
  state.practiceMode = "wrongRedo";
  state.sessionAnswers = {};
  state.wrongRedo = {
    active: true,
    filter: state.wrongBookFilter || "all",
    total: wrongItems.length,
    correct: 0,
    wrong: 0,
    removed: 0
  };
  renderQuestion();
  showView("practice");
}

function createWrongRedoQuestion(item) {
  return {
    ...item,
    id: item.id,
    wrongBookId: item.id,
    questionType: item.questionType || "选择题",
    subtype: item.subtype || "A1型题",
    options: normalizeOptionsForStorage(item.options || []),
    difficulty: item.difficulty || "错题重做"
  };
}

function submitWrongRedoAnswer(question) {
  if (!state.selectedAnswer) {
    alert("请先选择一个答案。");
    return;
  }

  const isCorrect = normalizeAnswer(state.selectedAnswer) === normalizeAnswer(question.answer);
  state.hasSubmitted = true;
  state.sessionAnswers[question.id] = {
    selectedAnswer: state.selectedAnswer,
    hasSubmitted: true,
    isCorrect
  };

  if (isCorrect) {
    state.wrongRedo.correct += 1;
  } else {
    state.wrongRedo.wrong += 1;
    incrementWrongBookError(question.wrongBookId, state.selectedAnswer);
    saveWrongBook();
    updateStatsUI();
    renderWrongBook();
  }

  renderQuestion();
}

function incrementWrongBookError(wrongBookId, selectedAnswer) {
  state.wrongBook = state.wrongBook.map((item) => {
    if (String(item.id) !== String(wrongBookId)) {
      return item;
    }
    return {
      ...item,
      selectedAnswer,
      errorCount: (Number(item.errorCount) || 1) + 1,
      wrongAt: new Date().toISOString()
    };
  });
}

function renderWrongRedoAction(question, isCorrect) {
  if (state.practiceMode !== "wrongRedo") {
    return;
  }

  const existingAction = elements.resultPanel.querySelector(".wrong-redo-action");
  if (existingAction) {
    existingAction.remove();
  }

  const removed = !state.wrongBook.some((item) => String(item.id) === String(question.wrongBookId));
  const actionHtml = isCorrect
    ? `
      <div class="wrong-redo-action">
        <button class="secondary-btn compact danger" type="button" id="removeWrongRedoBtn" ${removed ? "disabled" : ""}>${removed ? "已移出错题本" : "移出错题本"}</button>
      </div>
    `
    : '<div class="wrong-redo-action"><span class="source-badge">已保留在错题本，错误次数已累加</span></div>';

  elements.resultPanel.insertAdjacentHTML("beforeend", actionHtml);
  const removeButton = document.getElementById("removeWrongRedoBtn");
  if (removeButton && !removed) {
    removeButton.addEventListener("click", () => {
      removeFromWrongBook(question.wrongBookId);
      state.wrongRedo.removed += 1;
      saveWrongBook();
      updateStatsUI();
      renderWrongBook();
      removeButton.textContent = "已移出错题本";
      removeButton.disabled = true;
      elements.importantStatus.textContent = getWrongRedoStatusText();
    });
  }
}

function getWrongRedoStatusText() {
  if (state.practiceMode !== "wrongRedo" || !state.wrongRedo.active) {
    return "";
  }

  const done = state.wrongRedo.correct + state.wrongRedo.wrong;
  const base = `错题重做：${done} / ${state.wrongRedo.total}，做对 ${state.wrongRedo.correct}，做错 ${state.wrongRedo.wrong}，已移出 ${state.wrongRedo.removed}`;
  return done >= state.wrongRedo.total ? `本次重做题数 ${state.wrongRedo.total}；做对 ${state.wrongRedo.correct}；做错 ${state.wrongRedo.wrong}；已移出错题数 ${state.wrongRedo.removed}` : base;
}

function renderImportantBook() {
  const questions = getImportantQuestions();
  elements.practiceImportantBtn.disabled = questions.length === 0;

  if (questions.length === 0) {
    elements.importantBookList.innerHTML = '<div class="empty-state">暂无重点题</div>';
    return;
  }

  elements.importantBookList.innerHTML = questions
    .map((item) => `
      <article class="wrong-card">
        <div class="card-head">
          <h3>${escapeHtml(getQuestionTitle(item))}</h3>
          <button class="secondary-btn compact danger remove-important-btn" type="button" data-id="${item.id}">取消重点</button>
        </div>
        <p><strong>所属章节：</strong>${escapeHtml(item.chapter)}</p>
        <p><strong>大题型：</strong>${escapeHtml(item.questionType || "待核对")}</p>
        ${item.subtype ? `<p><strong>选择题亚型：</strong>${escapeHtml(item.subtype)}</p>` : ""}
        <p><strong>具体考点：</strong>${escapeHtml(item.topic || "综合")}</p>
        <p><strong>难度：</strong>${escapeHtml(item.difficulty)}</p>
        ${renderImportantQuestionDetails(item)}
      </article>
    `)
    .join("");

  elements.importantBookList.querySelectorAll(".remove-important-btn").forEach((button) => {
    button.addEventListener("click", () => {
      removeFromImportantBook(Number(button.dataset.id));
      saveImportantBook();
      renderImportantBook();
      renderQuestion();
    });
  });
}

function renderImportantQuestionDetails(item) {
  if (isComprehensiveQuestion(item)) {
    return `
      <p><strong>参考答案：</strong>${escapeHtml(item.answer || "暂无参考答案")}</p>
      <p><strong>解析：</strong>${escapeHtml(item.explanation || "暂无解析")}</p>
      <p><strong>答题抓点/怎么记：</strong>${escapeHtml(item.memoryTip || "暂无记忆提示")}</p>
    `;
  }

  if (isBGroup(item)) {
    return `
      <div class="important-sub-question">
        <p><strong>共用备选答案：</strong></p>
        ${item.sharedOptions.map((option) => `<p>${escapeHtml(option)}</p>`).join("")}
      </div>
      ${item.subQuestions.map((subQuestion) => `
        <div class="important-sub-question">
          <p><strong>小题${escapeHtml(subQuestion.subId)}：</strong>${escapeHtml(subQuestion.question)}</p>
          <p><strong>原小题 id：</strong>${escapeHtml(subQuestion.originalId)}</p>
          <p><strong>正确答案：</strong>${escapeHtml(getAnswerText(item, subQuestion.answer))}</p>
          <p><strong>解析：</strong>${escapeHtml(subQuestion.explanation)}</p>
          <p><strong>怎么记：</strong>${escapeHtml(subQuestion.memoryTip)}</p>
        </div>
      `).join("")}
    `;
  }

  if (isA3Group(item)) {
    return item.subQuestions.map((subQuestion) => `
      <div class="important-sub-question">
        <p><strong>小题${escapeHtml(subQuestion.subId)}：</strong>${escapeHtml(subQuestion.question)}</p>
        <p><strong>正确答案：</strong>${escapeHtml(getAnswerText(subQuestion, subQuestion.answer))}</p>
        <p><strong>解析：</strong>${escapeHtml(subQuestion.explanation)}</p>
        <p><strong>怎么记：</strong>${escapeHtml(subQuestion.memoryTip)}</p>
      </div>
    `).join("");
  }

  return `
    <p><strong>正确答案：</strong>${escapeHtml(getAnswerText(item, item.answer))}</p>
    <p><strong>解析：</strong>${escapeHtml(item.explanation)}</p>
    <p><strong>怎么记：</strong>${escapeHtml(item.memoryTip)}</p>
  `;
}

function getImportantQuestions() {
  const byId = new Map(QUESTIONS.map((question) => [question.id, question]));
  return state.importantBook.map((id) => byId.get(id)).filter(Boolean);
}

function updateStatsUI() {
  const total = state.stats.totalAnswered;
  const correct = state.stats.totalCorrect;
  const rate = total === 0 ? 0 : Math.round((correct / total) * 100);

  elements.totalAnswered.textContent = total;
  elements.totalCorrect.textContent = correct;
  elements.accuracyRate.textContent = `${rate}%`;
  elements.wrongCount.textContent = state.wrongBook.length;
}

function loadStats() {
  const saved = localStorage.getItem(STORAGE_KEYS.stats);
  if (!saved) {
    return { totalAnswered: 0, totalCorrect: 0 };
  }

  try {
    const stats = JSON.parse(saved);
    if (
      Number.isFinite(stats.totalAnswered)
      && Number.isFinite(stats.totalCorrect)
      && stats.totalCorrect <= stats.totalAnswered
    ) {
      return stats;
    }
  } catch {
    return { totalAnswered: 0, totalCorrect: 0 };
  }

  return { totalAnswered: 0, totalCorrect: 0 };
}

function loadWrongBook() {
  const saved = localStorage.getItem(STORAGE_KEYS.wrongBook);
  if (!saved) {
    return [];
  }

  try {
    const wrongBook = JSON.parse(saved);
    return Array.isArray(wrongBook) ? wrongBook.map(normalizeWrongBookItem) : [];
  } catch {
    return [];
  }
}

function loadImportantBook() {
  const saved = localStorage.getItem(STORAGE_KEYS.importantBook);
  if (!saved) {
    return [];
  }

  try {
    const importantBook = JSON.parse(saved);
    return Array.isArray(importantBook) ? normalizeImportantBook(importantBook) : [];
  } catch {
    return [];
  }
}

function saveStats() {
  localStorage.setItem(STORAGE_KEYS.stats, JSON.stringify(state.stats));
}

function saveWrongBook() {
  localStorage.setItem(STORAGE_KEYS.wrongBook, JSON.stringify(state.wrongBook));
}

function saveImportantBook() {
  localStorage.setItem(STORAGE_KEYS.importantBook, JSON.stringify(state.importantBook));
}

function uniqueValues(values) {
  return [...new Set(values)].filter(Boolean);
}

function isA3Group(question) {
  return question
    && question.subtype === "A3型题"
    && typeof question.stem === "string"
    && Array.isArray(question.subQuestions);
}

function isBGroup(question) {
  return question
    && question.subtype === "B型题"
    && Array.isArray(question.sharedOptions)
    && Array.isArray(question.subQuestions);
}

function isComprehensiveQuestion(question) {
  return question && question.questionType === "综合分析题";
}

function getSubQuestionKey(questionId, subId) {
  return `${questionId}-${subId}`;
}

function getQuestionTitle(question) {
  if (isComprehensiveQuestion(question)) {
    return question.question || "";
  }

  if (isBGroup(question)) {
    return `B型题组：${question.topic || "综合"}`;
  }

  if (isA3Group(question)) {
    return `共用题干：${question.stem}`;
  }

  return question.question || "";
}

function isMultipleChoiceQuestion(question) {
  return question && question.subtype === "X型题";
}

function getSelectedAnswerFromForm() {
  return [...elements.answerForm.querySelectorAll("input[name='answer']:checked")]
    .map((input) => input.value)
    .sort()
    .join("");
}

function normalizeAnswer(answer) {
  return String(answer || "")
    .split("")
    .filter(Boolean)
    .sort()
    .join("");
}

function isCheckableChoiceAnswer(answer) {
  return /^[A-Z]+$/.test(String(answer || ""));
}

function getAnswerText(question, answer) {
  if (!isCheckableChoiceAnswer(answer)) {
    return String(answer || "");
  }

  const normalized = normalizeAnswer(answer);
  const optionText = normalized
    .split("")
    .map((letter) => `${letter}. ${getOptionText(question, letter)}`)
    .join("；");

  return optionText || normalized;
}

function getOptionText(question, letter) {
  const index = String(letter || "").charCodeAt(0) - 65;
  const options = normalizeOptionsForStorage(question.options || question.sharedOptions || []);
  return stripOptionPrefix(options[index] || "");
}

function normalizeSharedOptions(sharedOptions) {
  return normalizeOptionsForStorage(sharedOptions);
}

function normalizeOptionsForStorage(options) {
  if (Array.isArray(options)) {
    return options.map(stripOptionPrefix);
  }

  if (options && typeof options === "object") {
    return Object.keys(options)
      .sort()
      .map((key) => stripOptionPrefix(options[key]));
  }

  return [];
}

function stripOptionPrefix(option) {
  return String(option || "").replace(/^[A-E][.．、]\s*/, "");
}

function truncateText(value, maxLength) {
  const text = String(value || "");
  return text.length > maxLength ? `${text.slice(0, maxLength)}...` : text;
}

function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}
