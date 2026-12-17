import { Game, defaults, stones, coord, forecast, hasFivePoints, chooseMove, BLACK, WHITE } from './game.mjs';
import { words } from './i18n.mjs';
import { cat, icon, gridArt } from './art.mjs';

const $ = id => document.getElementById(id);
const all = selector => document.querySelectorAll(selector);
let game = new Game(), lang = 'zh', sound = true;
try {
  const saved = localStorage.getItem('qg.lang');
  if (Object.hasOwn(words, saved)) lang = saved;
  sound = localStorage.getItem('qg.sound') !== 'off';
} catch { /* Local storage may be disabled. */ }
const requestedLanguage = new URLSearchParams(location.search).get('lang');
if (Object.hasOwn(words, requestedLanguage)) lang = requestedLanguage;
const save = (k, v) => { try { localStorage.setItem('qg.' + k, v); } catch {} };
let choice = 0, replay = null, boardSize, lastFocus, aiJob, computerMove, noticeTimer, audio;
const state = () => replay === null ? game.state : game.history[replay];
const t = (key, args = {}) => format(words[lang][key], args);
const format = (text, args) => text.replace(/{(\w+)}/g, (_, k) => args[k]);
const nameOf = side => t(side === BLACK ? 'black' : 'white');
const cpu = () => game.rules.ai && state().side === WHITE && replay === null && !state().result;
const label = (el, title) => { el.title = title; el.setAttribute('aria-label', title); };
const button = (id, key, glyph = '', cls = 'primary') => '<button id="'+id+'" class="'+cls+'">'+(glyph ? icon(glyph) : '')+t(key)+'</button>';
const stone = (side, text = '') => '<span class="stone '+(side === BLACK ? 'black' : 'white')+'">'+text+'</span>';

function chime(type) {
  if (!sound || !window.AudioContext) return;
  audio ??= new AudioContext();
  if (audio.state === 'suspended') audio.resume().catch(()=>{});
  const notes = {put:[540,330], observe:[392,494,587,784], win:[523,659,784,1046], tick:[720]}[type];
  notes.forEach((f, k) => {
    const start = audio.currentTime + k * (type === 'put' ? .01 : .093);
    const duration = type === 'put' || type === 'tick' ? .065 : .38;
    const osc = audio.createOscillator(), gain = audio.createGain();
    osc.type = type === 'put' ? 'triangle' : 'sine';
    osc.frequency.setValueAtTime(f, start);
    gain.gain.setValueAtTime(.0001, start);
    gain.gain.exponentialRampToValueAtTime(.105, start+.005);
    gain.gain.exponentialRampToValueAtTime(.0001, start+duration);
    osc.connect(gain).connect(audio.destination);
    osc.start(start); osc.stop(start + duration);
  });
}

function localize() {
  document.documentElement.lang = t('tag');
  document.title = t('title') + (lang === 'en' ? '' : ' · Quantum Gomoku');
  all('[data-t]').forEach(el => el.textContent = t(el.dataset.t));
  all('[data-label]').forEach(el => label(el, t(el.dataset.label)));
  $('subtitle').textContent = lang === 'en' ? '量 子 五 目 並 べ' : 'QUANTUM GOMOKU';
  $('langName').textContent = lang === 'zh' ? '中文' : lang === 'en' ? 'EN' : '日本語';
  all('[data-lang]').forEach(el => el.classList.toggle('selected', el.dataset.lang === lang));
  $('sound').innerHTML = icon(sound ? 'sound' : 'muted');
  label($('sound'), t(sound ? 'soundOff':'soundOn'));
}

function createBoard(n) {
  boardSize = n;
  lastFocus = Math.floor(n*n/2);
  $('grid').innerHTML = gridArt(n);
  $('points').style.setProperty('--cell', (100/(n-1))+'%');
  $('points').replaceChildren();
  for (let i=0; i<n*n; i++) {
    const point = document.createElement('button');
    point.className = 'point';
    point.style.left = (i % n)*100/(n-1)+'%';
    point.style.top = Math.floor(i/n)*100/(n-1)+'%';
    point.tabIndex = i === lastFocus ? 0 : -1;
    point.onclick = () => {
      if (replay !== null || cpu() || state().result) return;
      if (state().phase !== 'place') return notice(t('finish'));
      if (state().board[i]) return notice(t('occupied'));
      play(i, stones(game.rules, state().side)[choice]);
    };
    point.addEventListener('focus', () => {
      $('points').children[lastFocus].tabIndex = -1;
      lastFocus = i; point.tabIndex = 0;
    });
    point.onkeydown = e => {
      const k = e.key;
      if (!['ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(k)) return;
      e.preventDefault();
      const x = i%n + (k==='ArrowRight') - (k==='ArrowLeft');
      const y = Math.floor(i/n) + (k==='ArrowDown') - (k==='ArrowUp');
      if (x>=0 && y>=0 && x<n && y<n) $('points').children[y*n+x].focus();
    };
    $('points').append(point);
  }
}

function paintBoard(s) {
  const n = game.rules.size;
  if (boardSize !== n) createBoard(n);
  const placing = replay === null && s.phase === 'place' && !cpu();
  $('points').className = (placing ? 'placing ' : '') + (s.side === BLACK ? 'dark' : 'light');
  $('boardFrame').classList.toggle('revealed', Boolean(s.result) && replay === null);
  const win = new Set(s.result?.lines[s.result.winner].flat());
  const cells = $('points').children;
  s.board.forEach((p,i) => {
    const el = cells[i], color = s.result?.colors[i];
    const markup = !p ? '' : stone(color || (p>50 ? BLACK : WHITE), color ? '' : p);
    const cls = 'point'+(p?' occupied':'')+(s.last===i?' latest':'')+(win.has(i)?' winning':'');
    if (el.className !== cls) el.className = cls;
    if (el.dataset.markup !== markup) { el.innerHTML = markup; el.dataset.markup = markup; }
    el.setAttribute('aria-label',coord(i,n) + (p ? ' '+(color ? nameOf(color) : t('chance')+' '+p+'%') : ''));
    el.setAttribute('aria-disabled', String(!placing || Boolean(p)));
  });
}

function paintPlayers(s) {
  const {ai, budget} = game.rules;
  $('duo').setAttribute('aria-pressed', !ai);
  $('solo').setAttribute('aria-pressed', ai);
  $('blackName').textContent = t('black') + (ai ? ' · '+t('you') : '');
  $('whiteName').textContent = t('white') + (ai ? ' · '+t('bot') : '');
  for(const side of [BLACK,WHITE]) {
    const el = $('gems'+side);
    const active = s.phase==='done' ? s.result.winner : s.side;
    $('p'+side).classList.toggle('active', active === side);
    label(el, t('left')+' '+s.left[side]+' / '+budget);
    el.innerHTML = Array.from({length:budget}, (_,i)=>'<span class="'+(i<s.left[side]?'lit':'')+'"></span>').join('');
  }
}

function paintControls(s) {
  const deciding = s.phase === 'decide';
  const options = stones(game.rules,s.side);
  const unavailable = s.blocked[s.side];
  $('playControls').hidden = Boolean(s.result) || replay !== null;
  $('result').hidden = !$('playControls').hidden;
  $('turn').textContent = cpu() ? t('thinking') : t('turn',{s:nameOf(s.side)});
  $('move').textContent = t('move',{n:String(s.move+Number(s.phase==='place')).padStart(2,'0')});
  $('undo').disabled = game.undoIndex()<1 || replay !== null;
  $('history').disabled = game.history.length<2 || replay !== null;
  $('reset').disabled = replay !== null;
  $('settings').disabled = replay !== null;
  $('duo').disabled = $('solo').disabled = replay !== null;
  if (replay !== null) return paintReplay(s);
  if (s.result) return paintOutcome(s);
  if (unavailable && !deciding) choice = 1;
  if (deciding) choice = Number(options[1]===s.board[s.last]);
  $('choiceLabel').textContent = t(deciding ? 'placed' : 'choose');
  ['strong','weak'].forEach((id,k)=>{
    const el = $(id), locked = k===0 && unavailable && !deciding;
    el.innerHTML = stone(s.side)+'<strong>'+options[k]+'<small>%</small></strong>'+(locked?icon('lock'):choice===k?icon('check'):'');
    el.classList.toggle('locked',locked);
    el.setAttribute('aria-pressed',choice===k);
    el.disabled = locked || deciding || cpu();
    label(el, locked ? t('strongLock') : t('chance')+' '+options[k]+'%');
  });
  if (deciding && !cpu()) {
    $('actions').innerHTML = button('observe','observe','eye','gold')+button('pass','next','skip','primary');
    $('observe').onclick = observe;
    $('pass').onclick = () => { game.pass(); chime('tick'); next(); };
  } else {
    $('actions').innerHTML = '<div class="prompt">'+icon(cpu()?'bot':'hand')+
      t(cpu() ? (deciding?'deciding':'thinking') : 'place')+'</div>';
  }
}

function paintOutcome(s) {
  const {winner, lines} = s.result, done = s.phase === 'done';
  $('turn').textContent = winner ? t('win',{s:nameOf(winner)}) : t(done?'draw':'noWin');
  const text = winner ? (lines[1].length && lines[2].length ? t('tie') : t('line',{s:nameOf(winner)}))
    : done ? t(s.event === 'full' ? 'full' : 'out') : t('restore');
  $('result').innerHTML = '<p>'+text+'</p>'+button('continue',done?'rematch':'again',done?'restart':'right','gold');
  $('continue').onclick = () => {
    if (done) start(game.rules);
    else { game.resume(); next(); }
  };
}

function paintReplay(s) {
  $('turn').textContent = t('history');
  $('move').textContent = replay+' / '+(game.history.length-1);
  const who = {s:nameOf(s.event==='pass' ? 3-s.side : s.side)};
  const event = {start:'start',put:'put',pass:'pass',restore:'restored',observe:'observed',full:'finalObs'}[s.event];
  let text = t(event, who);
  if (s.event==='put') text += ' · '+coord(s.last, game.rules.size)+' · '+s.board[s.last]+'%';
  if (s.result) text += ' · '+(s.result.winner ? t('win',{s:nameOf(s.result.winner)}) : t(s.phase==='done'?'draw':'noWin'));
  // Keep the same input mounted while dragging, so it retains pointer capture.
  if (!$('scrub')) {
    $('result').innerHTML = '<div class="playback"><p id="eventText"></p><div><button id="prev">'+icon('left')+'</button>'+
      '<input id="scrub" type="range" min="0">'+
      '<button id="forward">'+icon('right')+'</button></div></div>'+button('live','exit','replay');
    $('scrub').oninput = e => { replay = Number(e.target.value); render(); };
    $('prev').onclick = () => { replay--; render(); };
    $('forward').onclick = () => { replay++; render(); };
    $('live').onclick = () => { replay = null; render(); };
  }
  $('scrub').max = game.history.length-1;
  $('scrub').value = replay;
  $('scrub').setAttribute('aria-label',t('history'));
  $('eventText').textContent = text;
  $('live').innerHTML = icon('replay')+t('exit');
  $('prev').disabled = replay===0;
  $('forward').disabled = replay===game.history.length-1;
  label($('prev'),t('last')); label($('forward'),t('forward'));
}

function render() {
  const s = state();
  $('notice').hidden = true;
  paintBoard(s); paintPlayers(s); paintControls(s);
  scheduleAI();
}
function next() { choice = 0; computerMove = null; render(); }
function start(rules) {
  replay = null;
  game = new Game(rules);
  if ($('modal').open) $('modal').close();
  next();
}
function notice(text) {
  $('notice').textContent = text; $('notice').hidden = false;
  clearTimeout(noticeTimer);
  noticeTimer = setTimeout(() => { $('notice').hidden = true; },1800);
}
function play(i,p) {
  if (!game.place(i,p)) return;
  chime('put');
  if (game.state.result) reveal();
  else if (game.state.phase === 'place') next();
  else render();
}
function observe() { if (game.observe()) reveal(); }
function reveal() {
  chime(state().result.winner ? 'win' : 'observe');
  $('flash').classList.remove('pulse');
  void $('flash').offsetWidth;
  $('flash').classList.add('pulse');
  render();
}
function scheduleAI() {
  clearTimeout(aiJob);
  if (!cpu() || $('modal').open) return;
  aiJob = setTimeout(()=>{
    if (!cpu() || $('modal').open) return;
    if (game.state.phase==='place') {
      computerMove = chooseMove(game);
      play(computerMove.i,computerMove.p);
    } else if (computerMove?.observe) observe();
    else { game.pass(); next(); }
  }, game.state.phase==='place' ? 600 : 650);
}

function showModal(title,body) {
  clearTimeout(aiJob);
  $('modalTitle').textContent = t(title);
  $('modalBody').innerHTML = body;
  if (!$('modal').open) $('modal').showModal();
  $('modalBody').scrollTop = 0;
}
function rules() {
  const r = game.rules;
  const args = {first:nameOf(r.first),b1:r.strong,b2:r.weak,w1:100-r.strong,w2:100-r.weak,count:r.budget};
  const list = words[lang].explain.map(([head,body],i)=>'<section><h3>'+(i+1)+'. '+head+'</h3><p>'+format(body,args)+'</p></section>').join('');
  showModal('rules','<div class="rules">'+list+'</div><div class="sources"><p>'+t('inspired')+'</p>'+
    '<a target="_blank" rel="noopener noreferrer" href="https://www.youtube.com/watch?v=mitAxA3f4U4">'+t('source')+' '+icon('external')+'</a>'+
    '<a target="_blank" rel="noopener noreferrer" href="https://www.youtube.com/watch?v=92EDyBw_eFk">'+t('extra')+' '+icon('external')+'</a></div>');
}
function confirmNew(rules,mode = false) {
  if (!game.state.move) return start(rules);
  showModal(mode?'modeTitle':'fresh','<p>'+t(mode?'modeText':'freshText')+'</p><div class="buttons">'+button('cancel','cancel','','secondary')+button('accept',mode?'newGame':'confirm','','gold')+'</div>');
  $('cancel').onclick = ()=>$('modal').close();
  $('accept').onclick = ()=>start(rules);
}
function settings() {
  const specs = {
    size:[13,15,19], first:[BLACK,WHITE], budget:[1,3,5,7], strong:[80,85,90,95], weak:[55,60,65,70,75]
  };
  const text = (key,v) => key==='first'?nameOf(v):key==='size'?v+' × '+v:key==='budget'?v:v+'%';
  const form = Object.entries(specs).map(([key,options])=>'<label>'+t(key)+'<select id="opt-'+key+'">'+
    options.map(v=>'<option value="'+v+'" '+(game.rules[key]===v?'selected':'')+'>'+text(key,v)+'</option>').join('')+'</select></label>').join('');
  showModal('settings','<div class="settings">'+form+'</div><p>'+t('settingsInfo')+'</p><div class="buttons">'+
    button('defaults','defaults','','secondary')+button('apply','apply','','gold')+'</div>');
  $('defaults').onclick = () => Object.keys(specs).forEach(k => $('opt-'+k).value = defaults[k]);
  $('apply').onclick = () => start({...game.rules,...Object.fromEntries(Object.keys(specs).map(k=>[k,Number($('opt-'+k).value)]))});
}
const oddsCache = new WeakMap();
function analyze() {
  const s = state();
  if (!oddsCache.has(s)) oddsCache.set(s, s.result ? [0,1,2].map(i=>Number(i===s.result.winner)) : forecast(s.board,game.rules.size,s.side));
  const odds = oddsCache.get(s);
  const rows = [1,2,0].map(i=>{
    const width = (odds[i]*100).toFixed(1);
    return '<div class="odds row'+i+'"><div>'+t(['unresolved','blackWin','whiteWin'][i])+'<strong>'+width+'%</strong></div><div class="track"><span style="width:'+width+'%"></span></div></div>';
  }).join('');
  const possible = s.result || hasFivePoints(s.board, game.rules.size);
  showModal('prediction','<p>'+t(s.result?'recorded':'predInfo',{s:nameOf(s.side)})+'</p>'+rows+
    (!possible?'<p>'+t('empty')+'</p>':''));
}

all('[data-icon]').forEach(el=>el.innerHTML = icon(el.dataset.icon));
$('blackCat').innerHTML = cat(false);
$('whiteCat').innerHTML = cat(true);
$('duo').onclick = () => { if(game.rules.ai) confirmNew({...game.rules,ai:false},true); };
$('solo').onclick = () => { if(!game.rules.ai) confirmNew({...game.rules,ai:true},true); };
$('undo').onclick = () => { if(game.undo()) {next();notice(t('undoNotice'));} };
$('history').onclick = () => { replay = game.history.length-1; render(); };
$('analysis').onclick = analyze;
$('reset').onclick = () => confirmNew(game.rules);
$('how').onclick = rules;
$('settings').onclick = settings;
$('probHint').onclick = () => showModal('chance','<p>'+t('intro')+'</p><p>'+t('strongLock')+'</p>');
$('close').onclick = () => $('modal').close();
$('modal').onclose = scheduleAI;
$('modal').onclick = e => {
  if (e.target !== $('modal')) return;
  const box = $('modal').getBoundingClientRect();
  if(e.clientX<box.left||e.clientX>box.right||e.clientY<box.top||e.clientY>box.bottom) $('modal').close();
};
['strong','weak'].forEach((id,i)=>$(id).onclick = () => {choice = i; chime('tick'); render();});
$('sound').onclick = () => { sound = !sound; save('sound',sound?'on':'off'); localize(); chime('tick'); };
function toggleMenu(open) {
  $('menu').hidden = !open;
  $('language').setAttribute('aria-expanded', String(open));
}
$('language').onclick = () => toggleMenu($('menu').hidden);
all('[data-lang]').forEach(el=>el.onclick = () => {
  lang = el.dataset.lang;
  save('lang', lang);
  const url = new URL(location.href);
  if (url.searchParams.has('lang')) {
    url.searchParams.set('lang', lang);
    history.replaceState(null, '', url);
  }
  toggleMenu(false); localize(); render(); $('language').focus();
});
document.addEventListener('click', e => {if(!e.target.closest('.languages')) toggleMenu(false);});
document.addEventListener('keydown', e => { if(e.key==='Escape') toggleMenu(false); });
$('petals').innerHTML = Array.from({length:14},(_,i)=>'<i style="left:'+((i*37+12)%115)+'%;animation-duration:'+(14+i%7*2)+'s;animation-delay:-'+(i*3.1)+'s"></i>').join('');
localize();
render();
