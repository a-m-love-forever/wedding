/* ════════ НАСТРОЙКИ — МЕНЯЙТЕ ЗДЕСЬ ════════ */
const CONFIG = {
  date: '2027-09-02T15:00:00',   // дата и время свадьбы (для таймера и календаря)
  dateLabel: '02 сентября 2027',     // красивая подпись даты на сайте
  deadline: '01 мая 2027',       // до какого числа просим ответ
  venue: 'Загородный клуб «Усадьба», ул. Примерная 1',
  mapUrl: 'https://yandex.ru/maps/?text=АДРЕС', // ссылка на карту
  rsvpEndpoint: ''               // URL Formspree/сервера для ответов; пусто = письмо на почту
};
const MAILTO = 'mailto:ваша@почта.ru'; // куда слать ответы, если endpoint пуст
/* ══════════════════════════════════════ */

const $ = s => document.querySelector(s);
document.querySelectorAll('[data-date-label]').forEach(e => e.textContent = CONFIG.dateLabel);
$('[data-deadline]').textContent = CONFIG.deadline;
$('#mapBtn').href = CONFIG.mapUrl;

/* ── Конверт при входе ── */
const intro = $('#intro'), env = $('#envelope');
const opened = sessionStorage.getItem('opened');
function launch(){
  env.classList.add('open');
  setTimeout(()=>{ intro.classList.add('gone'); document.body.classList.remove('locked');
    $('#site').classList.add('show'); }, 1900);
  setTimeout(()=>{ intro.remove(); }, 3200);
  sessionStorage.setItem('opened','1');
}
if (opened) { intro.remove(); document.body.classList.remove('locked'); $('#site').classList.add('show'); }
else env.addEventListener('click', launch);
$('#replayBtn').addEventListener('click', ()=>location.reload());

/* ── Таймер обратного отсчёта ── */
const target = new Date(CONFIG.date).getTime();
const cd = { days:$('[data-cd="days"]'), hours:$('[data-cd="hours"]'), mins:$('[data-cd="mins"]'), secs:$('[data-cd="secs"]') };
function tick(){
  let d = Math.max(0, target - Date.now());
  cd.days.textContent  = Math.floor(d/864e5);
  cd.hours.textContent = String(Math.floor(d/36e5)%24).padStart(2,'0');
  cd.mins.textContent  = String(Math.floor(d/6e4)%60).padStart(2,'0');
  cd.secs.textContent  = String(Math.floor(d/1e3)%60).padStart(2,'0');
}
tick(); setInterval(tick, 1000);

/* ── Появление секций при скролле ── */
const io = new IntersectionObserver(es=>es.forEach(e=>e.isIntersecting&&e.target.classList.add('visible')),{threshold:.12});
document.querySelectorAll('.reveal').forEach(el=>io.observe(el));

/* ── Добавить в календарь (.ics) ── */
$('#icsBtn').addEventListener('click', ()=>{
  const fmt = d => d.toISOString().replace(/[-:]/g,'').split('.')[0]+'Z';
  const start = new Date(CONFIG.date), end = new Date(start.getTime()+6*36e5);
  const ics = `BEGIN:VCALENDAR\nVERSION:2.0\nBEGIN:VEVENT\nSUMMARY:Свадьба Ангелины и Михаила\nDTSTART:${fmt(start)}\nDTEND:${fmt(end)}\nLOCATION:${CONFIG.venue}\nDESCRIPTION:Мы ждём вас!\nEND:VEVENT\nEND:VCALENDAR`;
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([ics],{type:'text/calendar'}));
  a.download = 'wedding.ics'; a.click();
});

/* ── Анкета гостя ── */
$('#rsvpForm').addEventListener('submit', async e=>{
  e.preventDefault();
  const f = Object.fromEntries(new FormData(e.target));
  const msg = $('#formMsg');
  if (CONFIG.rsvpEndpoint) {
    try { await fetch(CONFIG.rsvpEndpoint,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(f)}); }
    catch(_){}
  } else {
    const body = encodeURIComponent(`Имя: ${f.name}\nПрисутствие: ${f.attend}\nПлюс один: ${f.plus||'—'}\nНапиток: ${f.drink||'—'}\nПожелание: ${f.wish||'—'}`);
    window.location.href = `${MAILTO}?subject=Ответ гостя&body=${body}`;
  }
  msg.textContent = 'Спасибо! Ваш ответ отправлен 💛';
  e.target.reset();
});

/* ── Музыка (если положите music.mp3 в папку) ── */
const music = $('#bgMusic'), mBtn = $('#musicBtn');
music.addEventListener('canplay', ()=>mBtn.classList.add('on'));
music.addEventListener('error', ()=>mBtn.classList.remove('on'));
mBtn.addEventListener('click', ()=>{
  if (music.paused){ music.play(); mBtn.classList.add('playing'); }
  else { music.pause(); mBtn.classList.remove('playing'); }
});
