const $ = id => document.getElementById(id);
const mic = $("micButton"), state = $("stateText"), hint = $("hintText"), voiceStatus = $("voiceStatus"), logBox = $("log");
let recognition = null, listening = false;

function addLog(message){
  const p=document.createElement("p"), time=document.createElement("time");
  time.textContent=new Date().toLocaleTimeString("ru-RU",{hour:"2-digit",minute:"2-digit"});
  p.append(time,document.createTextNode(" "+message)); logBox.prepend(p);
}
function speak(text){
  if(!("speechSynthesis" in window)){addLog("Озвучивание не поддерживается браузером.");return;}
  speechSynthesis.cancel();
  const u=new SpeechSynthesisUtterance(text);u.lang="ru-RU";u.rate=0.95;speechSynthesis.speak(u);
}
function respond(text){
  const q=text.toLowerCase().trim(); addLog("Команда: "+text);
  if(q.includes("время")||q.includes("который час")){
    const answer="Сейчас "+new Date().toLocaleTimeString("ru-RU",{hour:"2-digit",minute:"2-digit"}); state.textContent="КОМАНДА ВЫПОЛНЕНА";speak(answer);addLog(answer);
  }else if(q.includes("дата")||q.includes("какое сегодня число")){
    const answer="Сегодня "+new Date().toLocaleDateString("ru-RU",{day:"numeric",month:"long",year:"numeric"});state.textContent="КОМАНДА ВЫПОЛНЕНА";speak(answer);addLog(answer);
  }else if(q.includes("открой youtube")||q.includes("открой ютуб")){
    speak("Открываю YouTube.");window.open("https://m.youtube.com","_blank");
  }else if(q.includes("открой chatgpt")||q.includes("открой чатгпт")){
    speak("Открываю ChatGPT.");window.open("https://chatgpt.com","_blank");
  }else{
    const answer="Команду получил. Для сложного ответа откройте ChatGPT и продолжите разговор со мной.";
    state.textContent="ТРЕБУЕТСЯ ИНТЕЛЛЕКТ";hint.textContent="Открой ChatGPT для ответа на сложный запрос";speak(answer);
    addLog("Локальный режим: для этой команды нужен ChatGPT.");
  }
}
function stopListening(){
  listening=false;mic.classList.remove("listening");$("micLabel").textContent="АКТИВИРОВАТЬ ДЖАРВИСА";
  state.textContent="СИСТЕМА ГОТОВА";voiceStatus.textContent="Ожидание команды";
  try{recognition&&recognition.stop()}catch(e){}
}
function startListening(){
  const SR=window.SpeechRecognition||window.webkitSpeechRecognition;
  if(!SR){state.textContent="ГОЛОС НЕДОСТУПЕН";hint.textContent="Открой приложение в Google Chrome и проверь поддержку распознавания речи.";addLog("Браузер не поддерживает Web Speech API.");return;}
  recognition=new SR();recognition.lang="ru-RU";recognition.interimResults=false;recognition.maxAlternatives=1;
  recognition.onstart=()=>{listening=true;mic.classList.add("listening");$("micLabel").textContent="СЛУШАЮ… НАЖМИ ДЛЯ ОТМЕНЫ";state.textContent="ОЖИДАЮ КОМАНДУ";hint.textContent="Говори сейчас";voiceStatus.textContent="Микрофон активен";};
  recognition.onresult=e=>{const text=e.results[0][0].transcript;state.textContent="КОМАНДА ПОЛУЧЕНА";hint.textContent="«"+text+"»";respond(text);};
  recognition.onerror=e=>{addLog("Ошибка микрофона: "+e.error);hint.textContent="Проверь разрешение на микрофон и подключение к интернету.";};
  recognition.onend=()=>stopListening();
  try{recognition.start()}catch(e){addLog("Не удалось запустить микрофон.");}
}
mic.addEventListener("click",()=>listening?stopListening():startListening());
$("clearLog").addEventListener("click",()=>{logBox.replaceChildren();addLog("Журнал очищен.");});
$("connectionStatus").textContent=navigator.onLine?"Сеть доступна":"Нет сети";
window.addEventListener("online",()=>{$("connectionStatus").textContent="Сеть доступна"});
window.addEventListener("offline",()=>{$("connectionStatus").textContent="Нет сети"});
if("serviceWorker" in navigator && location.protocol!=="file:"){window.addEventListener("load",()=>navigator.serviceWorker.register("./sw.js").catch(()=>addLog("Не удалось зарегистрировать офлайн-режим.")));}
addLog("Интерфейс J.A.R.V.I.S. запущен.");
