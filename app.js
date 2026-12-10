"use strict";

const labels = {
  ru:{
    navChat:"Чат",navTests:"Тесты",navProfile:"Кабинет",chatTitle:"Учебный чат",clearChat:"Новый диалог",
    navLessons:"Учебник",navStudio:"Лаборатория",localVideo:"Короткий видеоурок",contextLesson:"По уроку",lessonTopic:"Тема",lessonTheory:"Правило",lessonExample:"Пример",lessonCheck:"Проверь себя",
    lessonVideo:"Видео на русском",playVideo:"Загрузить видео",watchYouTube:"Открыть на YouTube",topicCount:"Тем в разделе",
    introLesson:"Здесь можно разобрать открытый урок. Спросите о правиле или примере.",
    contextQuiz:"По тесту",contextFree:"Своя тема",start:"С чего начать?",rule:"Какое правило применить?",check:"Как проверить себя?",
    chatLabel:"Вопрос к репетитору",placeholder:"Спросите про правило или шаг",send:"Отправить",
    composerNote:"Enter отправляет · Shift + Enter добавляет строку",testsTitle:"Тесты",subject:"Предмет",
    math:"Математика",physics:"Физика",chemistry:"Химия",informatics:"Информатика",questions:"Текущий проход",
    choose:"Выберите один вариант",checkChoice:"Проверить",askAbout:"Спросить в чате",prev:"Предыдущий",next:"Следующий",
    profileTitle:"Кабинет ученика",deviceOnly:"Прогресс хранится в этом браузере.",memoryOnly:"Сохранение недоступно. Прогресс хранится до закрытия страницы.",
    nickname:"Имя на сайте",namePlaceholder:"Например, Ай",save:"Сохранить",saved:"Имя сохранено.",solved:"Решено",tried:"Задач начато",first:"С первой попытки",
    bySubject:"По предметам",continue:"Продолжить тест",bankSuffix:"заданий по четырём предметам",sectionSolved:"Решено",
    question:"Задание",attempts:"Попыток",correct:"Верно. Можно переходить к следующему заданию.",wrong:"Ответ неверный. Проход начался заново с другой задачи.",finished:"Все 20 заданий пройдены без ошибок.",restart:"Новый проход",
    pending:"Готовлю объяснение…",user:"Вы",tutor:"Репетитор",fromBank:"Подсказка из банка",model:"Qwen локально",checking:"Проверяем подключение",
    offline:"Демо без модели",defaultInitial:"У",freeTopic:"Учебный вопрос без привязки к тесту",introQuiz:"Разберём эту задачу вместе. Спросите, какое правило применить, или напишите, что смущает в условии. Вариант ответа вы выберете сами.",
    introFree:"Задайте учебный вопрос или опишите, где застряли. Я объясню идею и предложу, что попробовать дальше.",
    noModel:"Для своих вопросов запустите локальную Qwen. Готовые подсказки в тестах и учебнике работают и без модели.",unavailable:"Не удалось получить ответ от Qwen. Проверьте, что модель запущена, и попробуйте ещё раз.",analysis:"Разбор ошибки",checkYourself:"Проверь себя",
    cloudModel:"Groq · облако",cloudUnavailable:"Groq не ответил. Проверьте интернет и ключ в окне запуска, затем попробуйте ещё раз.",cloudNoModel:"Groq пока недоступен. Проверьте интернет и ключ в окне запуска. Готовые подсказки в тестах и учебнике работают и без модели.",
    safe:"Готовый ответ раскрывать нельзя. Спросите о правиле или промежуточном шаге.",unclear:"Модель не смогла внятно ответить на этот вопрос. Спросите короче или про один шаг задачи.",cancelled:"Запрос отменён при смене задачи.",retry:"Отправить снова",
    themeLight:"Включить светлую тему",themeDark:"Включить тёмную тему"
  },
  kk:{
    navChat:"Чат",navTests:"Тесттер",navProfile:"Кабинет",chatTitle:"Оқу чаты",clearChat:"Жаңа диалог",
    navLessons:"Оқулық",navStudio:"Зертхана",localVideo:"Қысқа видеосабақ",contextLesson:"Сабақ бойынша",lessonTopic:"Тақырып",lessonTheory:"Ереже",lessonExample:"Мысал",lessonCheck:"Өзіңді тексер",
    lessonVideo:"Орыс тіліндегі видео",playVideo:"Видеоны жүктеу",watchYouTube:"YouTube-тан ашу",topicCount:"Бөлімдегі тақырып",
    introLesson:"Ашылған сабақты бірге талқылайық. Ереже немесе мысал туралы сұраңыз.",
    contextQuiz:"Тест бойынша",contextFree:"Өз тақырыбым",start:"Неден бастау керек?",rule:"Қай ережені қолданамын?",check:"Өзімді қалай тексеремін?",
    chatLabel:"Репетиторға сұрақ",placeholder:"Ереже не қадам туралы сұраңыз",send:"Жіберу",
    composerNote:"Enter жібереді · Shift + Enter жаңа жол қосады",testsTitle:"Тесттер",subject:"Пән",
    math:"Математика",physics:"Физика",chemistry:"Химия",informatics:"Информатика",questions:"Ағымдағы өту",
    choose:"Бір нұсқаны таңдаңыз",checkChoice:"Тексеру",askAbout:"Чатта сұрау",prev:"Алдыңғы",next:"Келесі",
    profileTitle:"Оқушы кабинеті",deviceOnly:"Ілгерілеу осы браузерде сақталады.",memoryOnly:"Сақтау қолжетімсіз. Ілгерілеу бет жабылғанша сақталады.",
    nickname:"Сайттағы атыңыз",namePlaceholder:"Мысалы, Ай",save:"Сақтау",saved:"Атыңыз сақталды.",solved:"Шешілді",tried:"Басталғаны",first:"Бірінші талпыныстан",
    bySubject:"Пәндер бойынша",continue:"Тестті жалғастыру",bankSuffix:"тапсырма, төрт пән",sectionSolved:"Шешілді",
    question:"Тапсырма",attempts:"Талпыныс",correct:"Дұрыс. Келесі тапсырмаға өте аласыз.",wrong:"Жауап қате. Өту басқа тапсырмадан қайта басталды.",finished:"20 тапсырманың бәрі қатесіз орындалды.",restart:"Жаңа өту",
    pending:"Түсіндірме дайындап жатырмын…",user:"Сіз",tutor:"Репетитор",fromBank:"Қордағы кеңес",model:"Жергілікті Qwen",checking:"Байланысты тексеру",
    offline:"Модельсіз демо",defaultInitial:"О",freeTopic:"Тестке қатысы жоқ оқу сұрағы",introQuiz:"Бұл есепті бірге талдайық. Қай ережені қолдану керегін сұраңыз немесе шарттағы түсініксіз жерді жазыңыз. Жауап нұсқасын өзіңіз таңдайсыз.",
    introFree:"Оқу туралы сұрақ қойыңыз немесе қай жерде қиналғаныңызды жазыңыз. Негізгі ойды түсіндіріп, келесі қадамды ұсынамын.",
    noModel:"Өз сұрағыңыз үшін жергілікті Qwen-ді іске қосыңыз. Тест пен оқулықтағы дайын кеңестер модельсіз де жұмыс істейді.",unavailable:"Qwen-нен жауап келмеді. Модель іске қосылғанын тексеріп, қайта байқап көріңіз.",analysis:"Қатені талдау",checkYourself:"Өзіңді тексер",
    cloudModel:"Groq · бұлт",cloudUnavailable:"Groq жауап бермеді. Интернетті және іске қосу терезесіндегі кілтті тексеріп, қайта байқап көріңіз.",cloudNoModel:"Groq әзірге қолжетімсіз. Интернетті және іске қосу терезесіндегі кілтті тексеріңіз. Тест пен оқулықтағы дайын кеңестер модельсіз де жұмыс істейді.",
    safe:"Дайын жауап айтылмайды. Ереже немесе аралық қадам туралы сұраңыз.",unclear:"Модель бұл сұраққа түсінікті жауап бере алмады. Қысқарақ немесе есептің бір қадамы туралы сұраңыз.",cancelled:"Тапсырма ауысқанда сұрау тоқтатылды.",retry:"Қайта жіберу",
    themeLight:"Ашық режимді қосу",themeDark:"Қараңғы режимді қосу"
  }
};

const byId = (id) => document.getElementById(id);
const subjects = ["math","physics","chemistry","informatics"];
const canRequest = ["http:","https:"].includes(location.protocol);
const storageKey = "qadam-profile-4";
const quizIds = new Set(bank.map((item) => item.id));
const layouts = {chat:byId("nav-chat"),tests:byId("nav-tests"),lessons:byId("nav-lessons"),studio:byId("nav-studio"),profile:byId("nav-profile")};
const chatBox = byId("messages");
const chatForm = byId("chat-form");
const chatInput = byId("chat-input");
const contextButtons = [...document.querySelectorAll("[data-context]")];
const quickButtons = [...document.querySelectorAll("[data-intent]")];
const stepsBox = byId("steps");
const quizCard = byId("quiz-card");
const chatPane = document.querySelector(".chat");
const navInk = document.querySelector(".nav-ink");
const themeButton = byId("theme-toggle");
const calm = window.matchMedia("(prefers-reduced-motion: reduce)");
const confettiColors = ["--mint","--saffron","--pick","--coral"];

let persistent = true;
let profile = loadProfile();
let language = "ru";
let subject = "math";
subject = bank.find((item) => item.id === profile.resume)?.subject || "math";
let activeQuiz = section()[0];
let view = "tests";
let rightPane = "tests";
let context = "quiz";
let activeLesson = lessons[0];
let selected = "";
let feedback = "";
let ready = null;
let cloudMode = false;
let request = null;
const conversations = new Map();
let stepEffect = null;
let shownQuiz = "";
let shownChat = {key:"",count:0};
activeQuiz = bank.find((item) => item.id === round().order[round().index]);

function loadProfile() {
  const blank = { nickname:"", resume:"", progress:Object.create(null), rounds:Object.create(null) };
  try {
    const data = JSON.parse(localStorage.getItem(storageKey) || "null");
    if (!data) return blank;
    for (const item of bank) {
      const entry = data.progress?.[item.id];
      if (!entry || !Number.isInteger(entry.attempts) || entry.attempts < 1) continue;
      blank.progress[item.id] = {
        attempts:entry.attempts, solved:entry.solved === true, first:entry.first === true,
        last:typeof entry.last === "string" ? entry.last : ""
      };
    }
    blank.nickname = typeof data.nickname === "string" ? data.nickname.slice(0,30) : "";
    blank.resume = quizIds.has(data.resume) ? data.resume : "";
    for (const name of subjects) {
      const ids = bank.filter((item) => item.subject === name).map((item) => item.id);
      const run = data.rounds?.[name];
      if (Array.isArray(run?.order) && run.order.length === ids.length &&
          new Set(run.order).size === ids.length && run.order.every((id) => ids.includes(id)) &&
          Number.isInteger(run.index) && run.index >= 0 && run.index < ids.length) {
        blank.rounds[name] = { order:run.order, index:run.index, passed:run.passed === true };
      }
    }
  } catch {
    persistent = false;
  }
  return blank;
}

function saveProfile() {
  try {
    localStorage.setItem(storageKey, JSON.stringify(profile));
  } catch {
    persistent = false;
  }
}

// In Groq mode the status chip, message labels and errors name the cloud model instead of local Qwen.
const cloudLabels = {model:"cloudModel",unavailable:"cloudUnavailable",noModel:"cloudNoModel"};
function t(key) {
  return labels[language][cloudMode && cloudLabels[key] || key];
}

function element(tag, text = "", cls = "") {
  const node = document.createElement(tag);
  node.textContent = text;
  if (cls) node.className = cls;
  return node;
}

function replay(node, cls) {
  node.classList.remove(cls);
  void node.offsetWidth;
  node.classList.add(cls);
  const done = (event) => {
    if (event.target !== node) return;
    node.classList.remove(cls);
    node.removeEventListener("animationend",done);
  };
  node.addEventListener("animationend",done);
}

function burst(anchor, amount) {
  if (calm.matches) return;
  const box = anchor.getBoundingClientRect();
  const big = amount > 20;
  const root = element("div","","burst");
  root.style.left = box.left + box.width / 2 + "px";
  root.style.top = box.top + (big ? 0 : box.height * .2) + "px";
  for (let i = 0; i < amount; i++) {
    const bit = element("i");
    const angle = Math.PI * (1.05 + Math.random() * .9) + (big ? 0 : (Math.random() - .5) * 1.2);
    const reach = big ? 80 + Math.random() * 150 : 26 + Math.random() * 34;
    bit.style.setProperty("--dx",(Math.cos(angle) * reach * (big ? 1.6 : 1)).toFixed(1) + "px");
    bit.style.setProperty("--dy",(Math.sin(angle) * reach).toFixed(1) + "px");
    bit.style.setProperty("--fall",big ? 110 + Math.random() * 80 + "px" : "18px");
    bit.style.setProperty("--r",Math.round(Math.random() * 720 - 360) + "deg");
    bit.style.setProperty("--t",((big ? 1.3 : .8) + Math.random() * .35).toFixed(2) + "s");
    bit.style.setProperty("--c","var(" + confettiColors[i % confettiColors.length] + ")");
    root.append(bit);
  }
  document.body.append(root);
  setTimeout(() => root.remove(),big ? 2000 : 1300);
}

function renderSteps(count, total) {
  if (stepsBox.children.length !== total) {
    stepsBox.replaceChildren(...Array.from({length:total},(_,i) => {
      const step = element("i","","step");
      step.style.setProperty("--i",i);
      step.style.setProperty("--n",total);
      return step;
    }));
  }
  const steps = [...stepsBox.children];
  steps.forEach((step,i) => {
    step.classList.toggle("lit",i < count);
    step.classList.toggle("current",i === count);
  });
  const effect = stepEffect;
  stepEffect = null;
  if (!effect || calm.matches) return;
  if (effect === "up" && count > 0) {
    replay(steps[count-1],"pop");
    if (count === total) burst(quizCard,48);
    else burst(steps[count-1],14);
  }
  if (effect.fall) {
    const fallen = Math.min(effect.fall,total);
    for (let i = 0; i < fallen; i++) {
      steps[i].style.setProperty("--delay",(fallen - 1 - i) * 45 + "ms");
      replay(steps[i],"fall");
    }
  }
}

function placeInk() {
  let active = layouts[view];
  if (!active?.offsetParent) active = layouts[rightPane];
  if (!active?.offsetParent) {
    navInk.classList.remove("on");
    return;
  }
  navInk.style.setProperty("--x",active.offsetLeft + "px");
  navInk.style.setProperty("--y",active.offsetTop + "px");
  navInk.style.setProperty("--w",active.offsetWidth + "px");
  navInk.style.setProperty("--h",active.offsetHeight + "px");
  navInk.classList.add("on");
}

function renderTheme() {
  const light = document.documentElement.dataset.theme === "light";
  const label = t(light ? "themeDark" : "themeLight");
  themeButton.setAttribute("aria-label",label);
  themeButton.title = label;
  document.querySelector('meta[name="theme-color"]')?.setAttribute("content",light ? "#f3f3ee" : "#171814");
}

function switchTheme() {
  const next = document.documentElement.dataset.theme === "light" ? "dark" : "light";
  const apply = () => {
    document.documentElement.dataset.theme = next;
    try { localStorage.setItem("qadam-theme",next); } catch {}
    renderTheme();
  };
  if (!document.startViewTransition || calm.matches) {
    apply();
    return;
  }
  const box = themeButton.getBoundingClientRect();
  const x = box.left + box.width / 2;
  const y = box.top + box.height / 2;
  const root = document.documentElement.style;
  root.setProperty("--vt-x",x + "px");
  root.setProperty("--vt-y",y + "px");
  root.setProperty("--vt-r",Math.hypot(Math.max(x,innerWidth - x),Math.max(y,innerHeight - y)) + "px");
  document.startViewTransition(apply);
}

function fitInput() {
  chatInput.style.height = "auto";
  chatInput.style.height = Math.min(chatInput.scrollHeight,150) + "px";
}

function solvedCount(items) {
  return items.filter((item) => profile.progress[item.id]?.solved).length;
}

function section() {
  return bank.filter((item) => item.subject === subject);
}

function newRound(exclude = "") {
  const order = section().map((item) => item.id);
  if (exclude) {
    for (let index = order.length - 1; index > 0; index--) {
      const swap = Math.floor(Math.random() * (index + 1));
      [order[index], order[swap]] = [order[swap], order[index]];
    }
    if (order[0] === exclude) [order[0], order[1]] = [order[1], order[0]];
  }
  return { order, index:0, passed:false };
}

function round() {
  return profile.rounds[subject] ||= newRound();
}

function progressBar(node, count, total, label) {
  node.max = total;
  node.value = count;
  node.setAttribute("aria-label", label + " " + count + " / " + total);
}

function renderProfile() {
  const entries = Object.values(profile.progress);
  const solved = solvedCount(bank);
  const first = entries.filter((entry) => entry.first).length;
  byId("storage-status").textContent = t(persistent ? "deviceOnly" : "memoryOnly");
  byId("profile-dot").textContent = [...profile.nickname][0]?.toUpperCase() || t("defaultInitial");
  byId("profile-solved").textContent = solved + " / " + bank.length;
  byId("profile-tried").textContent = entries.length;
  byId("profile-first").textContent = entries.length ? Math.round(first / entries.length * 100) + "%" : "—";
  byId("subject-progress").replaceChildren(...subjects.map((value) => {
    const items = bank.filter((item) => item.subject === value);
    const count = solvedCount(items);
    const row = element("div","","subject-row");
    const track = element("progress","","sr-only");
    progressBar(track,count,items.length,t(value));
    const mini = element("div","","mini-steps");
    mini.setAttribute("aria-hidden","true");
    mini.style.setProperty("--n",items.length);
    for (let i = 0; i < items.length; i++) {
      const bit = element("i","",i < count ? "lit" : "");
      bit.style.setProperty("--i",i);
      mini.append(bit);
    }
    row.append(element("span",t(value)),element("span",count + " / " + items.length),mini,track);
    return row;
  }));
}

function renderQuiz() {
  const items = section();
  const { index, passed:solved } = round();
  const finished = solved && index === items.length - 1;
  const options = reorderedOptions(activeQuiz,language);
  const choice = selected || (solved ? profile.progress[activeQuiz.id]?.last : "");
  const changed = shownQuiz !== activeQuiz.id;
  shownQuiz = activeQuiz.id;
  byId("subject").value = subject;
  byId("bank-size").textContent = bank.length + " " + t("bankSuffix");
  byId("question-number").textContent = t("question") + " " + (index+1) + " / " + items.length;
  byId("question-subject").textContent = t(subject);
  byId("question-title").textContent = activeQuiz.content[language][0];
  byId("choices").replaceChildren(...options.map((value,i) => {
    const label = element("label","","choice");
    const input = element("input");
    input.type = "radio";
    input.name = "choice";
    input.value = value;
    input.checked = choice === value;
    input.disabled = solved;
    label.style.setProperty("--k",i);
    label.append(input,element("span","ABCD"[i],"letter"),element("span",value));
    return label;
  }));
  byId("choices").classList.toggle("deal",changed);
  if (changed) replay(byId("question-title"),"rise");
  const count = index + Number(solved);
  byId("section-progress").textContent = t("sectionSolved") + " " + count + " / " + items.length;
  progressBar(byId("test-progress"),count,items.length,t("sectionSolved"));
  renderSteps(count,items.length);
  const banner = byId("quiz-feedback");
  banner.hidden = !solved && !feedback;
  banner.classList.toggle("success",solved);
  banner.textContent = solved ? t(finished ? "finished" : "correct") : feedback ? t(feedback) : "";
  byId("check-choice").disabled = solved || !selected;
  byId("next-test").disabled = !solved;
  byId("next-test").textContent = t(finished ? "restart" : "next");
}

function keyForChat() {
  return language + "/" + context + "/" + (context === "quiz" ? activeQuiz.id : context === "lesson" ? activeLesson.id : "");
}

function activeMessages() {
  const key = keyForChat();
  if (!conversations.has(key)) conversations.set(key,[]);
  return conversations.get(key);
}

function addMessage(nodes, role, text, source = "", retry = "") {
  const row = element("article","","message " + role);
  const name = role === "user" ? t("user") : t("tutor");
  row.append(element("small",source ? name + " · " + t(source) : name),element("p",text));
  if (retry) {
    const control = element("button",t("retry"),"button secondary");
    control.type = "button";
    control.addEventListener("click",() => send(retry));
    row.append(control);
  }
  nodes.push(row);
}

function renderChat() {
  byId("context-topic").textContent = context === "quiz" ? activeQuiz.title[language] : context === "lesson" ? activeLesson.title[language] : t("freeTopic");
  contextButtons.forEach((button) => button.setAttribute("aria-pressed",String(button.dataset.context === context)));
  byId("quick-questions").hidden = context === "free";
  const items = activeMessages();
  const nodes = [];
  addMessage(nodes,"assistant",t(context === "quiz" ? "introQuiz" : context === "lesson" ? "introLesson" : "introFree"));
  for (const item of items) addMessage(nodes,item.role,item.key ? t(item.key) : item.text,item.source,item.retry);
  const key = keyForChat();
  const pending = request?.key === key;
  const settled = nodes.length;
  if (pending) {
    const row = element("div","","message pending");
    const bubble = element("p");
    const dots = element("span","","dots");
    dots.append(element("i"),element("i"),element("i"));
    bubble.append(dots,element("span",t("pending")));
    row.append(element("small",t("tutor")),bubble);
    nodes.push(row);
  }
  const same = shownChat.key === key;
  if (same) nodes.forEach((node,i) => { if (i >= shownChat.count) node.classList.add("enter"); });
  shownChat = {key,count:settled};
  chatBox.replaceChildren(...nodes);
  if (!same) replay(chatBox,"swap");
  chatBox.scrollTo({top:chatBox.scrollHeight,behavior:same && !calm.matches ? "smooth" : "auto"});
  chatPane.classList.toggle("busy",pending);
  quickButtons.forEach((button) => { button.disabled = pending; });
  byId("send").disabled = pending;
  byId("clear-chat").disabled = !items.length;
}

function chooseQuiz(focus = false, message = "") {
  const item = bank.find((quiz) => quiz.id === round().order[round().index]);
  if (context === "quiz" && activeQuiz.id !== item.id) cancelRequest();
  activeQuiz = item;
  subject = item.subject;
  profile.resume = item.id;
  selected = "";
  feedback = message;
  saveProfile();
  renderQuiz();
  renderChat();
  if (focus) byId("question-title").focus({ preventScroll:true });
}

function renderMode() {
  const mode = byId("mode");
  mode.classList.toggle("ready",ready === true);
  mode.lastElementChild.textContent = t(ready === null ? "checking" : ready ? "model" : "offline");
}

async function probe() {
  try {
    const reply = canRequest && await fetch("status",{signal:AbortSignal.timeout(1800),cache:"no-store"});
    const status = reply && reply.ok ? await reply.json() : {};
    ready = Boolean(status.ready);
    cloudMode = status.engine === "groq";
  } catch {
    ready = false;
  }
  renderMode();
}

function renderLanguage() {
  document.documentElement.lang = language;
  document.querySelectorAll("[data-i]").forEach((node) => { node.textContent = t(node.dataset.i); });
  document.querySelectorAll("[data-lang]").forEach((button) => button.setAttribute("aria-pressed",String(button.dataset.lang === language)));
  byId("subject").setAttribute("aria-label",t("subject"));
  byId("nickname").placeholder = t("namePlaceholder");
  chatInput.placeholder = t("placeholder");
  byId("clear-chat").title = t("clearChat");
  byId("profile-feedback").textContent = "";
  renderProfile();
  renderQuiz();
  renderLesson();
  document.dispatchEvent(new Event("qadam-language"));
  renderMode();
  renderChat();
  renderTheme();
  placeInk();
}

function showView(target) {
  view = target;
  if (target !== "chat") rightPane = target;
  byId("practice").dataset.view = target;
  for (const name of ["tests","lessons","studio","profile"]) {
    document.querySelector("." + name).hidden = rightPane !== name;
  }
  if (target === "lessons") selectContext("lesson");
  if (target === "studio") selectContext("free");
  if (target === "tests" && context === "lesson") selectContext("quiz");
  Object.entries(layouts).forEach(([name,button]) => {
    if (name === target) button.setAttribute("aria-current","page");
    else button.removeAttribute("aria-current");
  });
  placeInk();
  window.scrollTo(0,0);
}

function selectContext(next) {
  if (context !== next) cancelRequest();
  context = next;
  renderChat();
}

function renderLesson() {
  const topics = lessons.filter((item) => item.subject === activeLesson.subject);
  byId("lesson-subject").value = activeLesson.subject;
  byId("lesson-count").textContent = t("topicCount") + ": " + topics.length;
  byId("lesson-picker").replaceChildren(...topics.map((item) => {
    const option = element("option",item.title[language]);
    option.value = item.id;
    return option;
  }));
  byId("lesson-picker").value = activeLesson.id;
  byId("lesson-title").textContent = activeLesson.title[language];
  const [theory,example,check] = activeLesson.content[language];
  byId("lesson-theory").textContent = theory;
  byId("lesson-example").textContent = example;
  byId("lesson-check").textContent = check;
  const localVideo = byId("local-lesson-video");
  const videoPath = "videos/" + activeLesson.id + "-" + language + ".webm";
  if (localVideo.getAttribute("src") !== videoPath) localVideo.setAttribute("src",videoPath);
  localVideo.setAttribute("aria-label",activeLesson.title[language]);
  byId("lesson-media").hidden = !activeLesson.video;
  byId("video-player").replaceChildren();
  byId("play-video").hidden = false;
  if (activeLesson.video) byId("video-link").href = "https://www.youtube.com/watch?v=" + activeLesson.video;
}

function openLesson(item) {
  if (!item) return;
  if (context === "lesson" && item !== activeLesson) cancelRequest();
  activeLesson = item;
  renderLesson();
  selectContext("lesson");
}

function cancelRequest() {
  if (!request) return;
  request.controller.abort();
  conversations.get(request.key)?.push({role:"assistant",key:"cancelled"});
  request = null;
}

function coachIntent(question) {
  const text = question.toLowerCase().trim().replace(/[?.!]+$/u,"");
  return ["start","rule","check"].find((key) => t(key).toLowerCase().replace(/\?$/u,"") === text) || "";
}

function authoredHint(quiz, intent) {
  const [, , , , steps, check] = quiz.content[language];
  return intent === "check" ? check : intent === "rule" ? steps.slice(0,2).join("\n") : steps[0];
}

function appendChat(items, message) {
  items.push(message);
  if (items.length > 36) items.splice(0, items.length - 36);
}

async function send(question, intent = "") {
  question = question.trim().slice(0,400);
  if (!question || request) return;
  const quiz = context === "quiz" ? activeQuiz : null;
  const lesson = context === "lesson" ? activeLesson : null;
  const items = activeMessages();
  const previous = items.filter((entry) => entry.text).slice(-4).map(({role,text})=>({role,content:text}));
  appendChat(items,{role:"user",text:question});
  chatInput.value = "";
  fitInput();

  const match = (quiz || lesson) && (intent || coachIntent(question));
  if (match) {
    const answer = quiz ? authoredHint(quiz,match) : lesson.content[language][match === "check" ? 2 : match === "start" ? 1 : 0];
    appendChat(items,{role:"assistant",text:answer,source:quiz ? "fromBank" : "navLessons"});
    renderChat();
    return;
  }

  const current = {key:keyForChat(),controller:new AbortController()};
  request = current;
  renderChat();
  try {
    if (!ready) await probe();
    if (request !== current) return;
    if (!ready) {
      appendChat(items,{role:"assistant",key:"noModel",retry:canRequest ? question : ""});
      return;
    }

    const info = quiz?.content[language];
    const payload = {
      subject:lesson?.subject || subject,language,task:info?.[0] || lesson?.title[language] || question,follow_up:question,correct_answer:info?.[2] || "",
      coach_context:(info?.[4].slice(0,2).join(" ") || lesson?.content[language][0] || "").slice(0,450),
      quiz_mode:Boolean(info),free_topic:!info && !lesson,chat_history:previous
    };
    const reply = await fetch("coach",{
      method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(payload),
      signal:AbortSignal.any([current.controller.signal,AbortSignal.timeout(65000)])
    });
    const data = await reply.json();
    if (request !== current) return;
    if (reply.ok && typeof data.hint === "string" && data.hint.trim()) {
      appendChat(items,{role:"assistant",text:data.hint,source:"model"});
    } else {
      const refused = data.error === "possible_answer";
      const unclear = data.error === "invalid_model_reply";
      appendChat(items,{role:"assistant",key:refused ? "safe" : unclear ? "unclear" : "unavailable",retry:refused || unclear ? "" : question});
    }
  } catch {
    if (request === current) appendChat(items,{role:"assistant",key:"unavailable",retry:question});
  } finally {
    if (request === current) {
      request = null;
      renderChat();
    }
  }
}

// After a wrong answer the model explains the mistake in the chat, through the same POST /tutor the jury scores.
async function explainMistake(quiz, choice) {
  if (!ready || request || context !== "quiz") return;
  const info = quiz.content[language];
  const items = activeMessages();
  const current = {key:keyForChat(),controller:new AbortController()};
  request = current;
  renderChat();
  try {
    const reply = await fetch("tutor",{
      method:"POST",headers:{"Content-Type":"application/json"},
      body:JSON.stringify({subject:quiz.subject,language,task:info[0],correct_answer:info[2],student_answer:choice}),
      signal:AbortSignal.any([current.controller.signal,AbortSignal.timeout(40000)])
    });
    const data = await reply.json();
    if (request !== current || !reply.ok || reply.headers.get("X-Qadam-Source") === "fallback") return;
    const steps = data.hint_steps.map((step,i) => (i + 1) + ". " + step).join("\n");
    appendChat(items,{role:"assistant",source:"analysis",
      text:"«" + quiz.title[language] + "». " + data.diagnosis + "\n\n" + steps + "\n\n" + t("checkYourself") + ": " + data.check_question});
  } catch {
    // The authored hints in the bank still work without the model.
  } finally {
    if (request === current) {
      request = null;
      renderChat();
    }
  }
}

for (const [name, button] of Object.entries(layouts)) button.addEventListener("click", () => showView(name));
byId("lesson-subject").addEventListener("change", (event) => openLesson(lessons.find((item) => item.subject === event.target.value)));
byId("lesson-picker").addEventListener("change", (event) => openLesson(lessons.find((item) => item.id === event.target.value)));
byId("play-video").addEventListener("click", () => {
  if (!activeLesson.video) return;
  const frame = element("iframe");
  frame.title = activeLesson.title[language];
  frame.src = "https://www.youtube-nocookie.com/embed/" + activeLesson.video;
  frame.referrerPolicy = "strict-origin-when-cross-origin";
  frame.allowFullscreen = true;
  byId("video-player").replaceChildren(frame);
  byId("play-video").hidden = true;
});
byId("ask-lesson").addEventListener("click", () => {
  selectContext("lesson");
  if (window.matchMedia("(max-width: 850px)").matches) showView("chat");
  replay(chatPane,"flash");
  chatInput.focus({preventScroll:true});
});
byId("continue").addEventListener("click", () => showView("tests"));
byId("subject").addEventListener("change", (event) => {
  subject = event.target.value;
  chooseQuiz();
});
byId("next-test").addEventListener("click", () => {
  const run = round();
  if (!run.passed) return;
  if (run.index === run.order.length-1) profile.rounds[subject] = newRound(activeQuiz.id);
  else {
    run.index++;
    run.passed = false;
  }
  chooseQuiz(true);
});
byId("choices").addEventListener("change", (event) => {
  if (event.target.name !== "choice" || round().passed) return;
  selected = event.target.value;
  feedback = "";
  byId("quiz-feedback").hidden = true;
  byId("check-choice").disabled = false;
});
byId("quiz-form").addEventListener("submit",(event) => {
  event.preventDefault();
  const entry = profile.progress[activeQuiz.id];
  if (!selected || round().passed || !reorderedOptions(activeQuiz,language).includes(selected)) return;
  const solved = selected === activeQuiz.content[language][2];
  const attempts = (entry?.attempts || 0) + 1;
  profile.progress[activeQuiz.id] = {
    attempts, solved:Boolean(entry?.solved || solved), first:entry?.first || attempts === 1 && solved, last:selected
  };
  if (!solved) {
    const failed = activeQuiz;
    stepEffect = {fall:round().index};
    profile.rounds[subject] = newRound(activeQuiz.id);
    chooseQuiz(true,"wrong");
    replay(quizCard,"shake");
    renderProfile();
    explainMistake(failed,selected || profile.progress[failed.id].last);
    return;
  }
  round().passed = true;
  profile.resume = activeQuiz.id;
  saveProfile();
  renderProfile();
  stepEffect = "up";
  renderQuiz();
  replay(quizCard,"win");
  byId("next-test").focus({preventScroll:true});
});
byId("ask-about").addEventListener("click", () => {
  if (context !== "quiz") cancelRequest();
  context = "quiz";
  if (window.matchMedia("(max-width: 850px)").matches) showView("chat");
  renderChat();
  replay(chatPane,"flash");
  chatInput.focus({preventScroll:true});
});

contextButtons.forEach((button) => button.addEventListener("click",() => {
  if (context === button.dataset.context) return;
  cancelRequest();
  context = button.dataset.context;
  renderChat();
}));
quickButtons.forEach((button) => button.addEventListener("click", () => send(t(button.dataset.i),button.dataset.intent)));
chatForm.addEventListener("submit",(event) => { event.preventDefault(); send(chatInput.value); });
chatInput.addEventListener("keydown",(event) => {
  if (event.key === "Enter" && !event.shiftKey && !event.isComposing) {
    event.preventDefault();
    chatForm.requestSubmit();
  }
});
byId("clear-chat").addEventListener("click",() => {
  cancelRequest();
  conversations.delete(keyForChat());
  shownChat = {key:"",count:0};
  renderChat();
  chatInput.focus({preventScroll:true});
});

document.querySelectorAll("[data-lang]").forEach((button) => button.addEventListener("click",() => {
  if (language === button.dataset.lang) return;
  cancelRequest();
  language = button.dataset.lang;
  renderLanguage();
}));
byId("nickname").value = profile.nickname;
byId("profile-form").addEventListener("submit",(event) => {
  event.preventDefault();
  profile.nickname = byId("nickname").value.trim().slice(0,30);
  byId("nickname").value = profile.nickname;
  saveProfile();
  renderProfile();
  byId("profile-feedback").textContent = t(persistent ? "saved" : "memoryOnly");
});

themeButton.addEventListener("click",switchTheme);
chatInput.addEventListener("input",fitInput);
new ResizeObserver(placeInk).observe(document.querySelector(".top-nav"));
document.fonts?.ready.then(placeInk);

renderLanguage();
probe();
requestAnimationFrame(() => requestAnimationFrame(() => navInk.classList.add("animate")));
setTimeout(() => stepsBox.classList.remove("intro"),1800);
