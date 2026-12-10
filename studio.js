"use strict";

const studioCopy = {
  ru:{
    explain:"Объясни ИИ",quest:"Языковой квест",code:"Код-ревью",comic:"Раскадровка",notes:"Заметки и карточки",self:"Проверь себя",
    topic:"Тема",custom:"Своя тема",write:"Объясните своими словами",ask:"Задать уточняющий вопрос",score:"Оценить объяснение",
    codeLabel:"Вставьте свой код",school:"Наставник",strict:"Требовательный ревьюер",review:"Получить подсказки",steps:"Шаги ревью",
    text:"Исходный текст",scenes:"Собрать раскадровку",frame:"Кадр",voice:"Диктовать",stop:"Остановить",cards:"Сделать карточки",
    flip:"Показать ответ",know:"Знаю",again:"Повторить",known:"Освоено",different:"Следующая тема",compare:"Свериться с правилом",
    voiceInfo:"Диктовка зависит от браузера и может отправлять аудио службе распознавания. Можно просто вставить текст.",
    voiceError:"Диктовка недоступна. Введите заметки вручную.",questLanguage:"Язык квеста",restart:"Начать заново",dynamic:"Продолжить с Qwen",
    sceneHelp:"Нажмите слово для объяснения в контексте.",speak:"Озвучить",ready:"Готовлю результат…",local:"Подготовленный режим",model:"Qwen локально",
    offline:"Для этой команды запустите Ollama с Qwen.",failed:"Qwen не смогла подготовить результат. Попробуйте короче.",
    required:"Добавьте текст",more:"Добавьте ещё несколько предложений.",feynIntro:"Выберите тему и объясните её воображаемому новичку.",
    codeIntro:"Получите подсказки по своему коду. В режиме строгого ревью замечания прямее.",
    comicIntro:"Разбейте конспект на сцены с репликами и заданиями для художника.",
    noteIntro:"Введите или надиктуйте заметки, чтобы сделать колоду для повторения.",
    example:"Проверьте свой текст: сформулируйте правило без специальных слов и приведите короткий пример.",
    question:"Как бы вы объяснили это новичку на другом примере?",rubric:"Проверены структура, наличие примера и связка причины со следствием. Точность по теме оценивает Qwen.",
    sourceShot:"В кадре: учебная схема, иллюстрирующая мысль.",dialogue:"Реплика героя",recall:"Что вы запомнили об этом?",
    inputName:"Название темы или языка",why:"Как связаны эти понятия?",finish:"Квест пройден. В конце можно повторить слова или сыграть ещё раз."
  },
  kk:{
    explain:"ЖИ-ге түсіндір",quest:"Тілдік квест",code:"Кодты талдау",comic:"Кадр жоспары",notes:"Жазба мен карточка",self:"Өзіңді тексер",
    topic:"Тақырып",custom:"Өз тақырыбым",write:"Өз сөзіңізбен түсіндіріңіз",ask:"Нақтылау сұрағын алу",score:"Түсіндірмені бағалау",
    codeLabel:"Кодыңызды енгізіңіз",school:"Тәлімгер",strict:"Талапшыл тексеруші",review:"Кеңес алу",steps:"Тексеру қадамдары",
    text:"Бастапқы мәтін",scenes:"Кадр жоспарын жасау",frame:"Кадр",voice:"Диктовка",stop:"Тоқтату",cards:"Карточка жасау",
    flip:"Жауапты көрсету",know:"Білемін",again:"Қайталау",known:"Меңгерілді",different:"Келесі тақырып",compare:"Ережемен салыстыру",
    voiceInfo:"Диктовка браузерге тәуелді, аудио тану қызметіне жіберілуі мүмкін. Мәтінді қолмен енгізуге де болады.",
    voiceError:"Диктовка қолжетімсіз. Жазбаны қолмен енгізіңіз.",questLanguage:"Квест тілі",restart:"Қайта бастау",dynamic:"Qwen-мен жалғастыру",
    sceneHelp:"Мәтінмәндегі мағынасын білу үшін сөзді басыңыз.",speak:"Дыбыстау",ready:"Нәтиже дайындалуда…",local:"Дайын режим",model:"Жергілікті Qwen",
    offline:"Бұл әрекет үшін Ollama мен Qwen-ді іске қосыңыз.",failed:"Qwen нәтиже дайындай алмады. Мәтінді қысқартып көріңіз.",
    required:"Мәтін қосыңыз",more:"Тағы бірнеше сөйлем қосыңыз.",feynIntro:"Тақырып таңдап, оны жаңадан үйренушіге түсіндіріңіз.",
    codeIntro:"Өз кодыңызға кеңес алыңыз. Талапшыл режим ескертуді тікелей айтады.",
    comicIntro:"Конспектіні репликасы мен көрініс сипаттамасы бар кадрларға бөліңіз.",
    noteIntro:"Қайталау карточкаларын жасау үшін жазбаны енгізіңіз немесе дауыспен айтыңыз.",
    example:"Ережені күрделі сөздерсіз түсіндіріп, қысқа мысал келтіріңіз.",
    question:"Мұны басқа мысалмен бастаушыға қалай түсіндірер едіңіз?",rubric:"Құрылым, мысал және себеп-салдар байланысы тексерілді. Тақырып дәлдігін Qwen бағалайды.",
    sourceShot:"Кадрда: ойды көрсететін оқу сызбасы.",dialogue:"Кейіпкердің сөзі",recall:"Осы туралы не есте қалды?",
    inputName:"Тақырып немесе тіл атауы",why:"Бұл ұғымдар қалай байланысады?",finish:"Квест аяқталды. Сөздерді қайталауға немесе қайта ойнауға болады."
  }
};

const studioTools = ["explain","quest","code","comic","notes","self"];
const studioDrafts = Object.create(null);
let studioMode = "explain";
let studioRun = 0;
let studioSpeech = null;
let savedCards = [];
let cardIndex = 0;
let openCard = false;
let noteSummary = "";
let selfIndex = 0;
let selfOpen = false;
let questLang = "en";
let questStep = "door";
let questTrail = [];
let generatedScene = null;
let studioTopic = lessons[0].id;
try {
  const data = JSON.parse(localStorage.getItem("qadam-cards-5") || "[]");
  if (Array.isArray(data)) savedCards = data.filter(x => typeof x?.q === "string" && typeof x?.a === "string").slice(0,20);
} catch {}

const st = (key) => studioCopy[language][key];
const studioRoot = byId("studio-tool");

function studioButton(key, fn, cls = "button secondary") {
  const node = element("button",st(key),cls);
  node.type = "button";
  node.addEventListener("click",fn);
  return node;
}

function notebook() {
  return lessons.find((item) => item.id === studioTopic);
}

function topicPicker(box, custom = false) {
  const select = element("select");
  select.id = "studio-topic";
  for (const item of lessons) {
    const option = element("option",item.title[language] + " · " + t(item.subject));
    option.value = item.id;
    select.append(option);
  }
  if (custom) {
    const option = element("option",st("custom"));
    option.value = "custom";
    select.append(option);
  }
  select.value = notebook() || custom ? studioTopic : lessons[0].id;
  const label = element("label",st("topic"));
  label.htmlFor = select.id;
  box.append(label,select);
  if (custom && select.value === "custom") {
    const name = element("input");
    name.placeholder = st("inputName");
    name.maxLength = 120;
    name.value = studioDrafts.topic || "";
    name.addEventListener("input",()=>{studioDrafts.topic = name.value;});
    box.append(name);
  }
  select.addEventListener("change",()=>{studioTopic=select.value;renderStudio();});
  return select;
}

function textArea(box, mode, labelKey) {
  const input = element("textarea");
  input.id = "studio-input";
  input.maxLength = 3600;
  input.value = studioDrafts[mode] || "";
  const label = element("label",st(labelKey));
  label.htmlFor = input.id;
  input.addEventListener("input",()=>{studioDrafts[mode] = input.value;});
  box.append(label,input);
  return input;
}

function resultBox(box) {
  const output = element("div","","studio-result");
  output.setAttribute("aria-live","polite");
  box.append(output);
  return output;
}

function showResult(out, summary, items = [], source = "") {
  out.replaceChildren(element("p",summary));
  if (source) out.append(element("small",st(source),"muted"));
  if (items.length) {
    const list = element("ol");
    list.append(...items.map((item)=>element("li",item)));
    out.append(list);
  }
}

async function useStudio(mode,input,topic,out,settings = {}) {
  const run = ++studioRun;
  showResult(out,st("ready"));
  try {
    if (!ready) await probe();
    if (run !== studioRun) return;
    if (!ready) {
      if (settings.fallback) settings.fallback();
      else showResult(out,st("offline"));
      return;
    }
    const reply = await fetch("studio",{
      method:"POST",headers:{"Content-Type":"application/json"},
      body:JSON.stringify({mode,input,topic,language,questLanguage:questLang}),
      signal:AbortSignal.timeout(64000)
    });
    const data = await reply.json();
    if (run !== studioRun) return;
    if (!reply.ok || typeof data.summary !== "string" || !Array.isArray(data.items)) throw Error("invalid reply");
    settings.render(data);
  } catch {
    if (run !== studioRun) return;
    if (settings.fallback) settings.fallback();
    else showResult(out,st("failed"));
  }
}

function topicText() {
  const item=notebook();
  return item ? item.title[language] + ". " + item.content[language][0] : (studioDrafts.topic || "").trim();
}

function explainStudio(box) {
  box.append(element("p",st("feynIntro")));
  topicPicker(box,true);
  const input = textArea(box,"explain","write");
  let lastQuestion = "";
  const run = (mode) => {
    const value=input.value.trim(), topic=topicText();
    if (!value || !topic) return showResult(out,st("required"));
    const fallback=()=>{
      if (mode === "explain") {
        lastQuestion = notebook()?.content[language][2] || st("question");
        return showResult(out,lastQuestion,[st("example")],"local");
      }
      const words=value.match(/\p{L}+/gu) || [];
      const count=Number(words.length>=15)+Number(words.length>=35)+Number(/например|мысал/iu.test(value))+
        Number(/потому|себебі|сондықтан/iu.test(value))+Number(/[.!?].+[.!?]/su.test(value));
      showResult(out,count+" / 5. "+st("rubric"),[st("example")],"local");
    };
    useStudio(mode,mode === "assess" && lastQuestion ? value + "\n" + lastQuestion : value,topic,out,{
      fallback,render:(result)=>{
        if (mode === "explain") {
          const question = [result.summary,...result.items].find((line)=>line.trimEnd().endsWith("?"));
          if (!question) { fallback(); return; }
          lastQuestion = question;
          showResult(out,question,[],"model");
          return;
        }
        showResult(out,result.rating+" / 5. "+result.summary,result.items,"model");
      }
    });
  };
  box.append(studioButton("ask",()=>run("explain"),"button primary"),studioButton("score",()=>run("assess")));
  const out=resultBox(box);
}

const questScenes = {
  door:{en:"The town archive is about to close. The keeper slips you a note: «Could you track down the missing ledger?» A lamp flickers near the stairs.",
    kk:"Қала мұрағаты жабылғалы тұр. Сақшы жазба ұсынады: «Жоғалған тізімді тауып бере аласың ба?» Баспалдақ түбінде шам жыпылықтайды.",
    choices:[["Inspect the stairwell","Баспалдақты тексеру","stairs"],["Question the keeper","Сақшыдан сұрау","keeper"]]},
  stairs:{en:"A faint footprint leads to a locked cabinet. There is a label on the drawer, but the ink has faded.",
    kk:"Көмескі із құлыпталған шкафқа апарады. Тартпада жазу бар, бірақ сиясы оңып кеткен.",
    choices:[["Read the label in the light","Жазуды жарықта оқу","end"],["Ask the keeper for a key","Сақшыдан кілт сұрау","keeper"]]},
  keeper:{en:"«I can lend you a key», the keeper says. «Mind the narrow hallway; a draft keeps blowing the door shut.»",
    kk:"«Кілтті уақытша бере аламын», — деді сақшы. «Тар дәлізден абайла. Өтпе жел есікті жауып тастайды.»",
    choices:[["Enter the hallway","Дәлізге кіру","end"],["Examine the stairs first","Әуелі баспалдақты қарау","stairs"]]},
  end:{en:"You find the ledger under a stack of maps and return it. «That was a close call», the keeper says with relief.",
    kk:"Тізімді карталардың астынан тауып, қайтардың. «Сәл қалды», — деді сақшы жеңіл күрсініп.",choices:[]}
};

const glossary = {
  ledger:["учётная книга: в архиве это журнал записей","есеп кітабы: мұрағаттағы жазбалар журналы"],
  keeper:["хранитель или смотритель, здесь сотрудник архива","сақтаушы немесе қараушы, мұнда мұрағат қызметкері"],
  faint:["едва заметный, здесь о следе","көмескі, мұнда іздің анық еместігі"],
  draft:["сквозняк в коридоре; в других сценах может означать черновик","дәліздегі өтпе жел; басқа жағдайда шимай нұсқаны білдіруі мүмкін"],
  relief:["облегчение, когда тревога прошла","алаң басылғаннан кейінгі жеңілдік"],
  lend:["дать на время, с ожиданием возврата","қайтару шартымен уақытша беру"],
  slips:["незаметно передаёт, здесь записку","байқатпай ұсынады, мұнда жазбаны"],
  flickers:["мерцает или неустойчиво горит","жыпылықтайды немесе тұрақсыз жанады"],
  тізімді:["«список» с показателем винительного падежа: то, что ищут","табыс септігіндегі «тізім»: ізделетін нәрсе"],
  көмескі:["нечёткий, едва различимый","анық көрінбейтін, солғын"],
  күрсініп:["вздохнув, здесь от облегчения","дем шығарып, мұнда жеңілдеген соң"]
};

function pronounce(word) {
  if (!window.speechSynthesis || !window.SpeechSynthesisUtterance) return;
  const line = new SpeechSynthesisUtterance(word);
  line.lang = questLang === "kk" ? "kk-KZ" : "en-US";
  speechSynthesis.cancel();
  speechSynthesis.speak(line);
}

function questStudio(box) {
  const lang=element("select");
  for(const [value,name] of [["en","English"],["kk","Қазақша"]]){
    const option=element("option",name);option.value=value;lang.append(option);
  }
  lang.value=questLang;lang.id="quest-language";
  const label=element("label",st("questLanguage"));label.htmlFor=lang.id;box.append(label,lang);
  const reset=()=>{questStep="door";questTrail=[];generatedScene=null;renderStudio();};
  lang.addEventListener("change",()=>{questLang=lang.value;reset();});
  const scene=generatedScene || questScenes[questStep];
  const text = generatedScene ? scene.summary : scene[questLang];
  const line=element("p");
  const source = resultBox(box);
  for (const token of text.split(/(\p{L}[\p{L}'’-]*)/gu)) {
    if (!/^\p{L}/u.test(token)) {line.append(document.createTextNode(token));continue;}
    const word=element("button",token,"studio-word");word.type="button";
    word.addEventListener("click",()=>{
      const wordKey=token.toLowerCase();
      const entry=Object.hasOwn(glossary,wordKey) ? glossary[wordKey] : null;
      const spoken=()=>source.append(studioButton("speak",()=>pronounce(token)));
      if(entry){showResult(source,token+" — "+entry[language === "kk" ? 1 : 0],[],"local");spoken();return;}
      const fallback=()=>{showResult(source,st("offline"));spoken();};
      useStudio("word",token,text.slice(0,700),source,{
        fallback,render:(reply)=>{showResult(source,reply.summary,[...new Set(reply.items)].slice(0,2),"model");spoken();}
      });
    });
    line.append(word);
  }
  box.insertBefore(line,source);
  box.insertBefore(element("small",st("sceneHelp"),"muted"),source);
  const actions=element("div","","studio-row");
  source.before(actions);
  const advance=(choice)=>{
    const prompt=(questTrail.join("\n")+"\n"+text+"\nChoice: "+choice).slice(-3500);
    useStudio("quest",prompt,"Town archive mystery, no ending answer; keep prior characters",source,{
      render:(reply)=>{questTrail.push(text+"\n"+choice);generatedScene=reply;renderStudio();}
    });
  };
  const options=generatedScene ? scene.items.map((item)=>[item,item,""]) : scene.choices;
  for(const [en,kk,next] of options) {
    const choice=questLang==="kk" ? kk : en;
    const node=element("button",choice,"button secondary");node.type="button";
    node.addEventListener("click",()=>{
      if(generatedScene){advance(choice);return;}
      questTrail.push(text+"\n"+choice);questStep=next;renderStudio();
    });actions.append(node);
  }
  actions.append(studioButton("dynamic",()=>advance(options[0]?.[questLang==="kk"?1:0] || "continue")));
  actions.append(studioButton("restart",reset));
  if(!options.length) showResult(source,st("finish"));
}

function safeReview(text) {
  const result=[];
  const kk=language==="kk";
  for (const [index,line] of text.split("\n").entries()) {
    if (line.length>110) result.push((index+1)+" · "+(kk?"Жолды ықшам бөліктерге бөлуге бола ма?":"Можно ли разбить длинную строку на короткие части?"));
    if (/\b(?:print|console\.log)\s*\(/u.test(line)) result.push((index+1)+" · "+(kk?"Шығатын мәнді шағын мысалмен тексеріңіз.":"Проверьте, что выводится на простом примере."));
    if (result.length>=3) break;
  }
  return result.length?result:[kk?"Күтілетін нәтижені жазыңыз. Шекаралық мәнді тексеріңіз.":"Запишите, что должен делать код. Проверьте пустой или граничный случай.",
    kk?"Айнымалы атаулары мақсатын түсіндіре ме?":"Понятно ли из имён переменных, зачем они нужны?"];
}

function codeStudio(box) {
  box.append(element("p",st("codeIntro")));
  const langs=element("select");for(const name of ["HTML / CSS","Python","C#","JavaScript"]){const o=element("option",name);o.value=name;langs.append(o);}
  const tone=element("select");for(const key of ["school","strict"]){const o=element("option",st(key));o.value=key;tone.append(o);}
  box.append(langs,tone);
  const input=textArea(box,"code","codeLabel");
  box.append(studioButton("review",()=>{
    if(!input.value.trim())return showResult(out,st("required"));
    useStudio("code",input.value,langs.value+(tone.value==="strict"?" — strict":" — friendly"),out,{
      fallback:()=>showResult(out,tone.value === "strict" ? st("strict") : st("steps"),safeReview(input.value),"local"),
      render:r=>showResult(out,r.summary,r.items,"model")
    });
  },"button primary"));
  const preview=element("pre","","studio-code");
  const highlight=()=>{
    preview.replaceChildren(...input.value.split(/(\b(?:function|return|for|if|class|def|var|const|let|int|print)\b)/gu).map((piece,index)=>index%2?element("mark",piece):document.createTextNode(piece)));
    preview.hidden=!input.value;
  };
  input.addEventListener("input",highlight);highlight();box.append(preview);
  const out=resultBox(box);
}

function pieces(value) {
  return value.split(/(?<=[.!?])\s+|\n+/u).map(s=>s.trim()).filter(Boolean);
}

function comicStudio(box) {
  box.append(element("p",st("comicIntro")));
  const input=textArea(box,"comic","text");
  const render=(summary,items,source)=>{
    showResult(out,summary,[],source);
    items.forEach((item,index)=>{
      const frame=element("article","","studio-fragment");
      frame.append(element("strong",st("frame")+" "+(index+1)),element("p",item));
      out.append(frame);
    });
  };
  box.append(studioButton("scenes",()=>{
    if(!input.value.trim())return showResult(out,st("required"));
    const lines=pieces(input.value);
    const fallback=()=>{
      if(lines.length<4)return showResult(out,st("more"));
      const count=Math.min(lines.length,6);
      const groups=Array.from({length:count},(_,i)=>lines.slice(Math.floor(i*lines.length/count),Math.floor((i+1)*lines.length/count)).join(" "));
      render(st("comic"),groups.map(line=>st("sourceShot")+"\n"+st("dialogue")+" — "+line),"local");
    };
    useStudio("comic",input.value,"Storyboard",out,{fallback,render:r=>render(r.summary,r.items,"model")});
  },"button primary"));
  const out=resultBox(box);
}

function dictate(input,out) {
  if(studioSpeech){studioSpeech.stop();return;}
  const API=window.SpeechRecognition || window.webkitSpeechRecognition;
  if(!API)return showResult(out,st("voiceError"));
  const microphone=new API();
  microphone.lang=language==="kk"?"kk-KZ":"ru-RU";
  microphone.continuous=true;
  microphone.onresult=(event)=>{
    for(let i=event.resultIndex;i<event.results.length;i++)if(event.results[i].isFinal)input.value=(input.value+" "+event.results[i][0].transcript).trim().slice(0,3600);
    studioDrafts.notes=input.value;
  };
  microphone.onerror=()=>showResult(out,st("voiceError"));
  microphone.onend=()=>{if(studioSpeech===microphone)studioSpeech=null;};
  try { microphone.start();studioSpeech=microphone; }
  catch {showResult(out,st("voiceError"));}
}

function persistCards() {
  try { localStorage.setItem("qadam-cards-5",JSON.stringify(savedCards)); } catch {}
}

function deckView(box) {
  if(!savedCards.length)return;
  const card=savedCards[cardIndex];
  const panel=element("article","","studio-fragment");
  const knownCount=savedCards.filter(c=>c.known).length;
  panel.append(element("small",st("known")+" · "+knownCount+" / "+savedCards.length));
  if (knownCount === savedCards.length) {
    panel.append(studioButton("again",()=>{
      savedCards.forEach((item)=>{item.known=false;});cardIndex=0;openCard=false;persistCards();renderStudio();
    }));
    box.append(panel);
    return;
  }
  panel.append(element("p",card.q));
  if(openCard){
    panel.append(element("p",card.a));
    const move=(known)=>{
      card.known=known;
      for(let offset=1;offset<=savedCards.length;offset++){
        const next=(cardIndex+offset)%savedCards.length;
        if(!savedCards[next].known){cardIndex=next;break;}
      }
      persistCards();openCard=false;renderStudio();
    };
    panel.append(studioButton("know",()=>move(true)),studioButton("again",()=>move(false)));
  } else panel.append(studioButton("flip",()=>{openCard=true;renderStudio();}));
  box.append(panel);
}

function notesStudio(box) {
  box.append(element("p",st("noteIntro")));
  if(!notebook())studioTopic=lessons[0].id;
  topicPicker(box);
  const input=textArea(box,"notes","text");
  box.append(element("small",st("voiceInfo"),"muted"),element("br"));
  const mic=studioButton("voice",()=>{
    dictate(input,out);
  });
  box.append(mic,studioButton("stop",()=>studioSpeech?.stop()));
  const saveDeck=(cards,summary="")=>{
    noteSummary=summary;
    savedCards=cards.slice(0,20);cardIndex=0;openCard=false;persistCards();renderStudio();
  };
  box.append(studioButton("cards",()=>{
    if(!input.value.trim())return showResult(out,st("required"));
    const fallback=()=>{
      const lines=pieces(input.value);
      if(lines.length<2)return showResult(out,st("more"));
      saveDeck(lines.slice(0,16).map((line)=>{
        const [head,...tail]=line.split(/\s*[:—]\s*/u);
        const words=line.split(/\s+/u);
        return {q:tail.length?head+"?":words.slice(0,3).join(" ")+" …?",a:tail.length?tail.join(" — "):line};
      }));
    };
    useStudio("notes",input.value,topicText(),out,{fallback,render:r=>{
      const cards=r.items.map(x=>{const [q,...a]=x.split("\n");return {q:q.trim(),a:a.join("\n").trim()};}).filter(x=>x.q&&x.a);
      if(!cards.length){fallback();return;}
      saveDeck(cards,r.summary);
    }});
  },"button primary"));
  const out=resultBox(box);out.id="notes-summary";
  if(noteSummary)showResult(out,noteSummary,[],"model");
  deckView(box);
}

function selfStudio(box) {
  const item=lessons[selfIndex];
  const [rule,,check]=item.content[language];
  box.append(element("h3",item.title[language]),element("p",check));
  if(selfOpen)box.append(element("div",rule,"studio-fragment"));
  else box.append(studioButton("compare",()=>{selfOpen=true;renderStudio();}));
  box.append(studioButton("different",()=>{selfIndex=(selfIndex+1)%lessons.length;selfOpen=false;renderStudio();}));
}

function renderStudio() {
  studioRun++;
  byId("studio-tools").replaceChildren(...studioTools.map((key)=>{
    const button=studioButton(key,()=>{
      if(studioSpeech){studioSpeech.stop();studioSpeech=null;}
      studioMode=key;renderStudio();
    });
    button.setAttribute("aria-pressed",String(studioMode===key));return button;
  }));
  studioRoot.replaceChildren(element("h3",st(studioMode)));
  const render={explain:explainStudio,quest:questStudio,code:codeStudio,comic:comicStudio,notes:notesStudio,self:selfStudio};
  render[studioMode](studioRoot);
}

document.addEventListener("qadam-language",renderStudio);
renderStudio();
