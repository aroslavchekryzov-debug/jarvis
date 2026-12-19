const $=id=>document.getElementById(id);
const mic=$("micButton"),state=$("stateText"),hint=$("hintText"),voiceStatus=$("voiceStatus"),logBox=$("log"),question=$("question");
let recognition=null,listening=false;
function addLog(message){const p=document.createElement("p");p.textContent=new Date().toLocaleTimeString("ru-RU",{hour:"2-digit",minute:"2-digit"})+" "+message;logBox.prepend(p);}
function speak(text){if(!("speechSynthesis"in window))return;speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(text);u.lang="ru-RU";u.rate=.96;speechSynthesis.speak(u);}
function handleCommand(text){
 const q=text.toLowerCase().trim();addLog("Распознано: "+text);question.value=text;
 if(q.includes("время")||q.includes("который час")){const a="Сейчас "+new Date().toLocaleTimeString("ru-RU",{hour:"2-digit",minute:"2-digit"});state.textContent="КОМАНДА ВЫПОЛНЕНА";speak(a);addLog(a);}
 else if(q.includes("дата")||q.includes("какое сегодня число")){const a="Сегодня "+new Date().toLocaleDateString("ru-RU",{day:"numeric",month:"long",year:"numeric"});state.textContent="КОМАНДА ВЫПОЛНЕНА";speak(a);addLog(a);}
 else if(q.includes("открой youtube")||q.includes("открой ютуб")){speak("Открываю YouTube.");window.open("https://m.youtube.com","_blank");}
 else {state.textContent="ВОПРОС ГОТОВ";hint.textContent="Нажми «Открыть ChatGPT», чтобы получить ответ";speak("Вопрос записан. Нажми кнопку открытия ChatGPT, чтобы продолжить.");}
}
function stop(){listening=false;mic.classList.remove("listening");$("micLabel").textContent="АКТИВИРОВАТЬ ДЖАРВИСА";state.textContent="СИСТЕМА ГОТОВА";voiceStatus.textContent="Ожидание команды";try{recognition&&recognition.stop()}catch(e){}}
function start(){
 const SR=window.SpeechRecognition||window.webkitSpeechRecognition;
 if(!SR){state.textContent="ГОЛОС НЕДОСТУПЕН";hint.textContent="Попробуй открыть приложение в Google Chrome.";addLog("Распознавание речи не поддерживается этим браузером.");return;}
 recognition=new SR();recognition.lang="ru-RU";recognition.interimResults=false;recognition.maxAlternatives=1;
 recognition.onstart=()=>{listening=true;mic.classList.add("listening");$("micLabel").textContent="СЛУШАЮ… НАЖМИ ДЛЯ ОТМЕНЫ";state.textContent="ОЖИДАЮ КОМАНДУ";hint.textContent="Говори сейчас";voiceStatus.textContent="Микрофон активен";};
 recognition.onresult=e=>handleCommand(e.results[0][0].transcript);
 recognition.onerror=e=>{addLog("Ошибка микрофона: "+e.error);hint.textContent="Проверь разрешение микрофона и интернет.";};
 recognition.onend=stop;try{recognition.start()}catch(e){addLog("Не удалось запустить микрофон.");}
}
mic.addEventListener("click",()=>listening?stop():start());
$("copyQuestion").addEventListener("click",async()=>{if(!question.value.trim()){speak("Сначала произнеси или напиши вопрос.");return;}try{await navigator.clipboard.writeText(question.value);addLog("Вопрос скопирован. Открой ChatGPT и вставь его.");speak("Вопрос скопирован.");}catch(e){question.focus();question.select();addLog("Автокопирование недоступно. Выдели текст вручную.");}});
$("openChatGPT").addEventListener("click",()=>{window.open("https://chatgpt.com/","_blank");});
$("clearLog").addEventListener("click",()=>{logBox.replaceChildren();addLog("Журнал очищен.");});
function net(){ $("connectionStatus").textContent=navigator.onLine?"Сеть доступна":"Нет сети";}net();window.addEventListener("online",net);window.addEventListener("offline",net);
if("serviceWorker"in navigator&&location.protocol!=="file:")window.addEventListener("load",()=>navigator.serviceWorker.register("./sw.js").catch(()=>addLog("Офлайн-режим не подключён.")));
addLog("J.A.R.V.I.S. v1.1 готов.");
