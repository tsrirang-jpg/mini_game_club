import { PracticeTable } from './poker.mjs';

const $ = selector => document.querySelector(selector);
const suits = { s: '♠', h: '♥', d: '♦', c: '♣' };
const rank = n => ({ 11: 'J', 12: 'Q', 13: 'K', 14: 'A' })[n] || n;
const chips = '<i class="chip"></i><i class="chip"></i><i class="chip"></i>';
const card = (c, hidden = false) => hidden ? '<span class="card back" aria-label="ไพ่คว่ำ"></span>' : c ? `<span class="card ${'hd'.includes(c.suit) ? 'red' : ''}" aria-label="${rank(c.rank)} ${suits[c.suit]}"><span class="card-rank">${rank(c.rank)}</span><span class="card-suit">${suits[c.suit]}</span><span class="corner">${suits[c.suit]}</span></span>` : '<span class="card empty" aria-hidden="true"></span>';
const cardSet = values => values.map(([r, s]) => card({ rank: r, suit: s })).join('');
const baseTable = (board, pot) => `<div class="table-shadow"></div><div class="felt"></div><div class="table-wordmark">MINI GAME CLUB</div><div class="board">${Array.from({ length: 5 }, (_, i) => card(board[i])).join('')}</div><div class="pot-label">TOTAL POT <strong>${pot.toLocaleString()}</strong></div><div class="chips" aria-hidden="true">${chips}</div>`;
const seat = (player, dealer, reveal, winner = false) => `<div class="seat seat-${player.id}${player.folded ? ' folded' : ''}${winner ? ' winner' : ''}"><div class="hole-cards">${player.cards.map(c => card(c, !reveal)).join('')}</div><div class="avatar a${player.id}">${player.id === 0 ? 'Y' : player.name[0]}</div><div class="seat-name">${player.name}<b>${player.folded ? 'FOLD' : player.stack.toLocaleString()}</b></div>${dealer ? '<span class="dealer-marker" aria-label="Dealer">D</span>' : ''}</div>`;

const previewPlayers = ['คุณ', 'Alex', 'Luna', 'Charlie', 'Sam', 'Robin'].map((name, id) => ({ name, id, stack: [2450, 1860, 3210, 1490, 2800, 1670][id], cards: [{ rank: id === 0 ? 14 : 10, suit: 'h' }, { rank: 13, suit: 'h' }] }));
$('#hero-table').innerHTML = baseTable([14, 13, 12, 11, 10].map(r => ({ rank: r, suit: 's' })), 1250) + previewPlayers.map(p => seat(p, p.id === 2, p.id === 0)).join('');

const games = [
  { id: 'holdem', name: 'Texas Hold’em', description: 'เกมคลาสสิกที่ทุกมือมีเรื่องให้ลุ้น', seats: '6 ที่นั่ง · ฝึกกับบอต', tag: 'THE CLASSIC', play: 6, cards: [[14, 's'], [13, 'h']], rules: '' },
  { id: 'omaha', name: 'Pot-Limit Omaha', description: 'ไพ่ 4 ใบ ความเป็นไปได้ที่มากกว่า', seats: '2–9 ที่นั่ง', art: 'omaha', cards: [[14, 'h'], [13, 's'], [12, 'd']], rules: 'รับไพ่ส่วนตัว 4 ใบ และต้องใช้ไพ่ในมือ 2 ใบกับไพ่กองกลาง 3 ใบพอดี การเพิ่มเดิมพันจำกัดตามขนาดพอต' },
  { id: 'short', name: 'Short Deck', description: 'สำรับเล็กลง จังหวะเกมเข้มข้นขึ้น', seats: '2–9 ที่นั่ง', art: 'short', cards: [[6, 's'], [14, 'd']], rules: 'นำไพ่ 2 ถึง 5 ออกจากสำรับ เหลือ 36 ใบ ฟลัชมีอันดับสูงกว่าฟูลเฮาส์ และ A-6-7-8-9 นับเป็นสเตรทต่ำสุด' },
  { id: 'pineapple', name: 'Crazy Pineapple', description: 'ไพ่ 3 ใบ กับการตัดสินใจครั้งสำคัญ', seats: '2–9 ที่นั่ง', art: 'pineapple', cards: [[14, 'd'], [12, 's'], [11, 'c']], rules: 'เริ่มด้วยไพ่ส่วนตัว 3 ใบ เมื่อจบรอบเดิมพัน Flop ให้ทิ้ง 1 ใบ จากนั้นเล่นต่อด้วยไพ่ 2 ใบเหมือน Texas Hold’em' },
  { id: 'heads', name: 'Heads-Up', description: 'ตัวต่อตัว ทุกการตัดสินใจมีความหมาย', seats: '2 ที่นั่ง · ฝึกกับบอต', art: 'heads', play: 2, cards: [[14, 'h'], [14, 's']], rules: '' },
  { id: 'sng', name: 'Sit & Go', description: 'หนึ่งโต๊ะ หนึ่งเป้าหมาย สู่ผู้ชนะคนสุดท้าย', seats: '9 ที่นั่ง · ทัวร์นาเมนต์', art: 'sng', cards: [], rules: 'ทัวร์นาเมนต์โต๊ะเดียว ทุกคนเริ่มด้วยชิปเท่ากัน บลายด์เพิ่มขึ้นตามเวลา เล่นจนเหลือผู้ชนะคนสุดท้าย ต่างจากโต๊ะฝึกที่เริ่มชิปใหม่ทุกมือ' },
];
const trophy = '<svg class="trophy" viewBox="0 0 100 110" fill="none" aria-hidden="true"><defs><linearGradient id="gold" x1="18" y1="0" x2="80" y2="105" gradientUnits="userSpaceOnUse"><stop stop-color="#fff0af"/><stop offset=".4" stop-color="#dfb95a"/><stop offset="1" stop-color="#926424"/></linearGradient></defs><path d="M24 12H9v16c0 17 12 24 25 24M76 12h15v16c0 17-12 24-25 24" stroke="#b08b3f" stroke-width="8"/><path d="M22 5h56v27c0 20-11 31-24 34v17h15v8H31v-8h15V66C33 63 22 52 22 32V5Z" fill="url(#gold)"/><path d="M35 8h7v35c0 7 2 13 5 17-8-4-12-13-12-22V8Z" fill="#fff1b4" opacity=".3"/><path d="m50 19 4 9 10 1-7 7 2 10-9-5-9 5 2-10-7-7 10-1Z" fill="#9c722b"/><rect x="24" y="91" width="52" height="12" rx="3" fill="#403c2b"/><rect x="33" y="94" width="34" height="6" rx="1" fill="#c6a452"/></svg>';
$('#games-grid').innerHTML = games.map(g => `<article class="game-card"><div class="game-art ${g.art || ''}" aria-hidden="true">${g.tag ? `<span class="game-tag">${g.tag}</span>` : ''}${g.id === 'sng' ? trophy : `<div class="art-cards">${cardSet(g.cards)}</div><div class="art-chips">${chips}</div>`}</div><div class="game-content"><h3>${g.name}</h3><p>${g.description}</p><div class="game-bottom"><span>${g.seats}</span><button class="card-action ${g.play ? 'active' : ''}" ${g.play ? `data-play="${g.play}"` : `data-game-info="${g.id}"`} aria-label="${g.play ? 'เล่น' : 'อ่านกติกา'} ${g.name}">${g.play ? 'เล่นเลย' : 'อ่านกติกา'}</button></div></div></article>`).join('');

const dialog = $('#info-dialog');
let activeTrigger;
function showDialog(title, html) {
  activeTrigger = document.activeElement;
  $('#dialog-title').textContent = title;
  $('#dialog-body').innerHTML = html;
  dialog.showModal();
  document.body.classList.add('no-scroll');
}
dialog.addEventListener('close', () => { if ($('#game-screen').hidden) document.body.classList.remove('no-scroll'); activeTrigger?.focus(); });
$('#close-dialog').addEventListener('click', () => dialog.close());
dialog.addEventListener('click', event => { if (event.target === dialog) { const rect = dialog.getBoundingClientRect(); if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) dialog.close(); } });

const rankings = [
  ['Royal flush', 'A♠ K♠ Q♠ J♠ 10♠'], ['Straight flush', '9♥ 8♥ 7♥ 6♥ 5♥'], ['Four of a kind', 'K♠ K♥ K♦ K♣ 2♠'], ['Full house', 'Q♠ Q♥ Q♦ 8♣ 8♥'], ['Flush', 'A♦ J♦ 8♦ 5♦ 2♦'], ['Straight', '10♠ 9♥ 8♦ 7♣ 6♠'], ['Three of a kind', '7♠ 7♥ 7♦ A♣ 3♠'], ['Two pair', 'J♠ J♥ 4♦ 4♣ 9♠'], ['One pair', 'A♠ A♥ 10♦ 7♣ 2♠'], ['High card', 'A♠ J♥ 8♦ 5♣ 2♠'],
];
function openModal(type) {
  if (type === 'rankings') showDialog('Poker Hand Rankings', `<p>เรียงจากมือที่แข็งแกร่งที่สุดลงมา ใช้ไพ่ที่ดีที่สุด 5 ใบเสมอ ดอกไพ่ไม่มีผลในการตัดสินเสมอ</p><div class="rank-list">${rankings.map(([name, sample]) => `<div class="rank-row"><span>${name}</span><span>${sample}</span></div>`).join('')}</div><button class="btn btn-gold" data-play="6">ลองเล่นหนึ่งมือ</button>`);
  else if (type === 'bankroll') {
    showDialog('Bankroll Calculator', '<p>ลองวางแผนทุนชิปจำลองสำหรับโต๊ะ Cash Game ตามความผันผวนที่คุณรับได้</p><label class="form-field">Buy-in ต่อโต๊ะ (ชิป)<input id="buy-in" type="number" value="1000" min="1" max="100000000" step="1"></label><label class="form-field">ระดับทุนสำรอง<select id="risk"><option value="40">เผื่อมาก · 40 buy-ins</option><option value="25" selected>มาตรฐาน · 25 buy-ins</option><option value="15">เผื่อน้อย · 15 buy-ins</option></select></label><div class="bankroll-result" aria-live="polite"><small>ทุนชิปจำลองที่วางแผนไว้</small><strong id="bankroll-value">25,000</strong><small id="bankroll-detail">1,000 × 25 buy-ins</small></div><p class="practice-note">เป็นเพียงสูตรคูณสำหรับวางแผนชิปจำลอง ไม่ใช่การรับประกันผลการเล่น</p>');
    const update = () => { const n = Number($('#buy-in').value); const valid = Number.isFinite(n) && n >= 1 && n <= 1e8; const times = Number($('#risk').value); $('#bankroll-value').textContent = valid ? Math.round(n * times).toLocaleString() : '—'; $('#bankroll-detail').textContent = valid ? `${n.toLocaleString()} × ${times} buy-ins` : 'กรอกจำนวนชิประหว่าง 1 ถึง 100,000,000'; };
    $('#buy-in').addEventListener('input', update); $('#risk').addEventListener('change', update);
  } else if (type === 'strategy') showDialog('เริ่มเล่นอย่างมีแผน', '<p>ไม่จำเป็นต้องเล่นทุกมือ ลองเริ่มด้วยนิสัยง่าย ๆ เหล่านี้ แล้วสังเกตว่าการตัดสินใจของคุณเปลี่ยนไปอย่างไร</p><ul class="strategy-list"><li>เลือกไพ่เริ่มต้นให้ดี ไพ่คู่หรือไพ่สูงที่เข้ากันมักเล่นต่อได้ง่าย</li><li>สังเกตตำแหน่ง การได้ตัดสินใจทีหลังช่วยให้มีข้อมูลมากขึ้น</li><li>มองไพ่กองกลางร่วมกับไพ่ในมือเสมอ</li><li>อย่าตามทุกเดิมพันเพียงเพราะลงชิปไปแล้ว</li><li>ทบทวนเหตุผลของการเพิ่มเดิมพัน ไม่ใช่ดูแค่ผลแพ้ชนะ</li></ul><p class="practice-note">โต๊ะนี้เป็นแบบฝึกเบื้องต้น บอตไม่เพิ่มเดิมพันกลับ จึงไม่สะท้อนกลยุทธ์ทั้งหมดของโต๊ะจริง</p><button class="btn btn-gold" data-play="6">ฝึกที่โต๊ะ Texas Hold’em</button>');
  else showDialog('ยินดีต้อนรับสู่ Mini Game Club', '<p>คลับเล็ก ๆ สำหรับทดลองเล่นไพ่ในเบราว์เซอร์ เวอร์ชันนี้มีโต๊ะ Texas Hold’em และ Heads-Up แบบฝึกกับบอต พร้อมเครื่องมือช่วยเรียนรู้</p><p>ชิปทั้งหมดเป็นชิปจำลอง ไม่มีการรับเงิน ฝาก ถอน หรือแลกมูลค่า และไม่มีระบบบัญชีหรือห้องออนไลน์</p><p class="practice-note">แรงบันดาลใจด้านรูปแบบหน้าเว็บจาก pokerroom.games โดย Mini Game Club เป็นโปรเจกต์แยกต่างหาก</p>');
}

let table;
let gameTrigger;
function startGame(count) {
  gameTrigger = dialog.open ? activeTrigger : document.activeElement;
  if (dialog.open) dialog.close();
  table = new PracticeTable({ count });
  table.deal();
  $('#game-title').textContent = count === 2 ? 'Heads-Up Hold’em' : 'Texas Hold’em';
  $('#game-screen').hidden = false;
  $('#game-screen').scrollTop = 0;
  document.body.classList.add('no-scroll');
  // Background content must not remain reachable by keyboard while playing.
  for (const el of document.querySelectorAll('body > header, body > main, body > footer')) el.inert = true;
  renderGame();
  $('#leave-game').focus();
}
function leaveGame() {
  $('#game-screen').hidden = true;
  document.body.classList.remove('no-scroll');
  for (const el of document.querySelectorAll('body > header, body > main, body > footer')) el.inert = false;
  if (gameTrigger?.isConnected) gameTrigger.focus();
}
$('#leave-game').addEventListener('click', leaveGame);
document.addEventListener('keydown', event => { if (event.key === 'Escape' && !$('#game-screen').hidden && !dialog.open) leaveGame(); });

function renderGame() {
  const hero = table.players[0];
  const playTable = $('#play-table');
  playTable.classList.toggle('heads-up', table.players.length === 2);
  playTable.innerHTML = baseTable(table.board, table.pot) + table.players.map(p => seat(p, p.id === table.dealer, p.id === 0 || (table.finished && !p.folded), table.finished && table.winners.includes(p.id))).join('');
  $('#hand-number').textContent = String(table.handNumber).padStart(2, '0');
  $('#street-name').textContent = table.finished ? 'HAND COMPLETE' : ['PRE-FLOP', 'FLOP', 'TURN', 'RIVER'][table.street];
  $('#game-message').textContent = table.message;
  const controls = $('#game-controls');
  if (table.finished) {
    controls.innerHTML = '<div class="result-controls"><button class="btn btn-outline" data-table="leave">กลับหน้าแรก</button><button class="btn btn-gold" data-table="deal">เล่นมือต่อไป</button></div>';
  } else {
    const min = table.minRaise;
    const initial = Math.min(hero.stack, Math.max(min, 30));
    controls.innerHTML = `<div class="bet-quick"><button data-bet="half">½ POT</button><button data-bet="pot">POT</button><button data-bet="all">ALL-IN</button></div><div class="bet-row"><label for="bet-range">ลงเพิ่ม</label><input id="bet-range" aria-label="ปรับจำนวนชิปเดิมพัน" type="range" min="${min}" max="${hero.stack}" step="1" value="${initial}"><input id="bet-number" aria-label="จำนวนชิปเดิมพัน" type="number" min="${min}" max="${hero.stack}" value="${initial}" step="1"></div><div class="action-row"><button class="action-fold" data-table="fold">หมอบ</button><button class="action-call" data-table="call">${table.callAmount ? `ตาม ${table.callAmount}` : 'เช็ก'}</button><button class="action-raise" data-table="raise">${table.target ? 'เพิ่ม' : 'เดิมพัน'} <span id="raise-value">${initial}</span></button></div>`;
    const sync = (value, clamp) => { const n = Number(value); const safe = clamp ? Math.max(min, Math.min(hero.stack, Number.isFinite(n) ? Math.round(n) : min)) : n; if (clamp) $('#bet-number').value = safe; $('#bet-range').value = safe; $('#raise-value').textContent = Number.isFinite(safe) ? safe : min; };
    $('#bet-range').addEventListener('input', event => sync(event.target.value, true));
    $('#bet-number').addEventListener('input', event => sync(event.target.value, false));
    $('#bet-number').addEventListener('change', event => sync(event.target.value, true));
    controls.querySelectorAll('[data-bet]').forEach(button => button.addEventListener('click', () => sync(button.dataset.bet === 'all' ? hero.stack : Math.max(min, Math.round(table.pot * (button.dataset.bet === 'half' ? 0.5 : 1))), true)));
  }
}

document.addEventListener('click', event => {
  const play = event.target.closest('[data-play]');
  if (play) return startGame(Number(play.dataset.play));
  const modal = event.target.closest('[data-modal]');
  if (modal) { event.preventDefault(); return openModal(modal.dataset.modal); }
  const gameInfo = event.target.closest('[data-game-info]');
  if (gameInfo) { const game = games.find(g => g.id === gameInfo.dataset.gameInfo); return showDialog(game.name, `<p>${game.rules}</p><p class="practice-note">เกมนี้ยังไม่เปิดให้เล่นในเวอร์ชันปัจจุบัน คุณสามารถเริ่มฝึกที่โต๊ะ Texas Hold’em ได้</p><button class="btn btn-gold" data-play="6">ไปโต๊ะ Texas Hold’em</button>`); }
  const action = event.target.closest('[data-table]');
  if (action) {
    const kind = action.dataset.table;
    if (kind === 'leave') return leaveGame();
    if (kind === 'deal') table.deal();
    else table.act(kind, Number($('#bet-number')?.value));
    renderGame();
    // Keep keyboard focus in the controls after replacing their DOM.
    $('#game-controls button[data-table="call"], #game-controls button[data-table="deal"]')?.focus({ preventScroll: true });
  }
});

$('#menu-toggle').addEventListener('click', () => { const nav = $('#mobile-nav'); nav.hidden = !nav.hidden; $('#menu-toggle').setAttribute('aria-expanded', String(!nav.hidden)); });
$('#mobile-nav').addEventListener('click', event => { if (event.target.closest('a')) { $('#mobile-nav').hidden = true; $('#menu-toggle').setAttribute('aria-expanded', 'false'); } });
