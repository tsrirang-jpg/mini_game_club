import { PracticeTable, evaluate } from './poker.mjs';

const $ = selector => document.querySelector(selector);
const escapeHtml = value => String(value).replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char]);
const suits = { s: '♠', h: '♥', d: '♦', c: '♣' };
const rank = n => ({ 11: 'J', 12: 'Q', 13: 'K', 14: 'A' })[n] || n;
const chips = '<i class="chip"></i><i class="chip"></i><i class="chip"></i>';
const card = (c, hidden = false) => hidden ? '<span class="card back" aria-label="ไพ่คว่ำ"></span>' : c ? `<span class="card ${'hd'.includes(c.suit) ? 'red' : ''}" data-card="${c.rank}${c.suit}" aria-label="${rank(c.rank)} ${suits[c.suit]}"><span class="card-rank">${rank(c.rank)}</span><span class="card-small-suit">${suits[c.suit]}</span><span class="card-suit">${suits[c.suit]}</span><span class="corner">${suits[c.suit]}</span></span>` : '<span class="card empty" aria-hidden="true"></span>';
const cardSet = values => values.map(([r, s]) => card({ rank: r, suit: s })).join('');
const baseTable = (board, pot) => `<div class="table-shadow"></div><div class="felt"></div><div class="table-wordmark">MINI GAME CLUB</div><div class="board">${Array.from({ length: 5 }, (_, i) => card(board[i])).join('')}</div><div class="pot-label">TOTAL POT <strong>${pot.toLocaleString()}</strong></div><div class="chips" aria-hidden="true">${chips}</div>`;
const seat = (player, dealer, reveal, winner = false) => `<div class="seat seat-${player.id}${player.folded ? ' folded' : ''}${winner ? ' winner' : ''}"><div class="hole-cards">${player.cards.map(c => card(c, !reveal)).join('')}</div><div class="avatar a${player.id}">${player.id === 0 ? 'Y' : player.name[0]}</div><div class="seat-name">${player.name}<b>${player.folded ? 'FOLD' : player.stack.toLocaleString()}</b></div>${dealer ? '<span class="dealer-marker" aria-label="Dealer">D</span>' : ''}</div>`;

const animalArt = [
  '<ellipse cx="31" cy="43" rx="24" ry="16" fill="#ffd53b"/><circle cx="28" cy="23" r="15" fill="#ffda45"/><ellipse cx="30" cy="43" rx="13" ry="8" fill="#f5bd21"/><path d="m12 23-9 5 11 5 7-5Z" fill="#f5a11b"/><circle cx="25" cy="19" r="2.2" fill="#18242b"/><path d="m48 41 13-6-5 13Z" fill="#ffd53b"/>',
  '<path d="M15 29 3 17v29l13-11" fill="#9270d1"/><ellipse cx="34" cy="32" rx="22" ry="20" fill="#18b6d8"/><path d="M34 13v38c15-2 23-13 23-20S48 14 34 13Z" fill="#ffcf32"/><path d="m27 16 9 16-9 16" fill="#6570c9"/><circle cx="44" cy="26" r="3" fill="#172738"/><path d="m56 30 7 3-7 4" fill="#ffd147"/>',
  '<path d="M12 28c-9-7-6-18 1-18 7 0 9 8 3 11" fill="none" stroke="#ffb85b" stroke-width="6" stroke-linecap="round"/><path d="M18 31h31v16H18z" fill="#f8a644"/><path d="M20 43v13m13-13v13m11-13v13" stroke="#ffbf70" stroke-width="6" stroke-linecap="round"/><path d="m41 13 5-9 6 10 9 2-3 19H40l-5-10Z" fill="#ffbd70"/><path d="m44 14 2-5 3 5m5 3 5 2-3 3" fill="#cf7433"/><circle cx="49" cy="21" r="2" fill="#172738"/><path d="m57 27 5-2-1 5h-5" fill="#fff2d6"/>',
  '<path d="M17 29h32v19H17z" fill="#76817c"/><path d="M20 45v12m11-12v12m13-12v12" stroke="#78867f" stroke-width="5" stroke-linecap="round"/><path d="m42 17 5-7 9 7-1 21-13-3-4-10Z" fill="#8c958c"/><path d="m43 17-7-9m14 7 3-9" stroke="#bdc0a9" stroke-width="4" stroke-linecap="round"/><circle cx="49" cy="23" r="2" fill="#14221c"/><path d="m50 34 3 10 4-9" fill="#babaa1"/>',
  '<path d="m15 17-6-8 14 2m25 6 7-8-15 2" fill="#ff8393"/><rect x="10" y="12" width="45" height="44" rx="18" fill="#ff9ca8"/><path d="m13 15-1-4 7 3m28 0 5-3-1 5" fill="#e56682"/><ellipse cx="33" cy="41" rx="12" ry="9" fill="#f36f89"/><ellipse cx="29" cy="40" rx="2" ry="3" fill="#a53d60"/><ellipse cx="37" cy="40" rx="2" ry="3" fill="#a53d60"/><circle cx="23" cy="28" r="2.5" fill="#27303b"/><circle cx="43" cy="28" r="2.5" fill="#27303b"/>',
  '<path d="M14 52V32c0-17 35-19 38 0v20" fill="#66717a"/><path d="m17 29-7 9v16m40-25 6 11v14" fill="none" stroke="#66717a" stroke-width="9" stroke-linecap="round"/><ellipse cx="33" cy="24" rx="13" ry="16" fill="#8a9398"/><path d="M23 20c0-8 21-8 21 2v9H23Z" fill="#303e46"/><ellipse cx="33" cy="34" rx="10" ry="7" fill="#879194"/><circle cx="28" cy="23" r="2" fill="#e3d6a4"/><circle cx="39" cy="23" r="2" fill="#e3d6a4"/><path d="M24 46h19l-4 14H27Z" fill="#8a9398"/>',
];
const animalAvatar = id => `<svg viewBox="0 0 64 64" aria-hidden="true">${animalArt[id % animalArt.length]}</svg>`;
const icon = name => {
  const paths = {
    history: '<path d="M3 11a9 9 0 1 1 2.7 7M3 4v7h7"/><path d="M12 7v5l4 2"/>',
    stats: '<path d="M3 21h18M5 21V12h5v9m0 0V7h5v14m0 0V12h5v9M12 2v3M9 4l3-2 3 2"/>',
    settings: '<path d="m9 3 1-2h4l1 3 3 1 3-1 2 4-2 2v4l2 2-2 4-3-1-3 1-1 3h-4l-1-3-3-1-3 1-2-4 2-2v-4L1 8l2-4 3 1Z"/><circle cx="12" cy="12" r="4"/>',
    muted: '<path d="M10 5 6 9H2v6h4l5 4V8m5 1 5 6m0-6-5 6M2 2l20 20"/>',
    sound: '<path d="m11 5-5 4H2v6h4l5 4Zm5 3a6 6 0 0 1 0 8m3-12a11 11 0 0 1 0 16"/>',
    home: '<path d="m3 11 9-8 9 8M6 9v12h5v-7h3v7h4V9"/>',
  };
  return `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${paths[name] || ''}</svg>`;
};

function tableSeat(player, game) {
  const winner = game.finished && game.winners.includes(player.id);
  const reveal = player.id === 0 || (game.finished && !player.folded && !!player.hand);
  const blind = player.id === game.dealer ? '<span class="dealer-marker" aria-label="Dealer">D</span>' : player.id === game.smallBlind ? '<span class="blind-marker sb" aria-label="Small blind">SB</span>' : player.id === game.bigBlind ? '<span class="blind-marker bb" aria-label="Big blind">BB</span>' : '';
  const hand = player.id === 0 && game.board.length >= 3 ? evaluate([...player.cards, ...game.board]) : null;
  return `<div class="seat seat-${player.id}${player.folded ? ' folded' : ''}${winner ? ' winner' : ''}${player.id === 0 && !game.finished ? ' current-player' : ''}">
    <div class="hole-cards">${player.cards.map(c => card(c, !reveal)).join('')}</div>
    <div class="player-pill"><div class="avatar a${player.id}">${animalAvatar(player.id)}</div><div class="seat-name"><span>${escapeHtml(player.name)}</span><b>${player.stack.toLocaleString()}</b></div>${blind}</div>
    ${player.id === 0 ? '<span class="you-marker">YOU</span>' : ''}
    ${player.folded ? '<span class="player-action folded-label">FOLD</span>' : player.action && !game.finished ? `<span class="player-action ${player.action.toLowerCase()}">${player.action}</span>` : ''}
    ${!game.finished && !player.folded && (player.lastBet || player.bet) ? `<span class="player-bet">${player.lastBet || player.bet}</span>` : ''}
    ${winner ? `<span class="win-badge">${game.winners.length > 1 ? 'SPLIT' : 'WIN'} +${player.payout.toLocaleString()}</span>` : ''}
    ${hand ? `<span class="hand-description">${hand.label}</span>` : ''}
  </div>`;
}

function gameTableMarkup(game) {
  const winners = game.finished ? game.players.filter(p => game.winners.includes(p.id)) : [];
  const title = winners.length > 1 ? `${winners.map(p => escapeHtml(p.name)).join(' & ')} split ${game.pot.toLocaleString()}` : winners.length ? `${escapeHtml(winners[0].name)} wins +${winners[0].payout.toLocaleString()}` : '';
  return `<div class="table-shadow"></div><div class="felt"></div><div class="table-wordmark">TEXAS HOLD’EM</div><div class="board">${Array.from({ length: 5 }, (_, i) => card(game.board[i])).join('')}</div><div class="pot-label">Pot: ${game.pot.toLocaleString()}</div><div class="deal-deck" aria-hidden="true"><span class="card back"></span></div>${game.players.map(p => tableSeat(p, game)).join('')}<div class="result-banner" role="status" hidden><strong>${title}</strong><span>${winners[0]?.hand?.label || 'Everyone folded'}</span><small>Hand #${game.handNumber}</small></div>`;
}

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
let cardSequence;
let playerName = 'You';
let soundEnabled = false;
let soundContext;
const handHistory = [];

function playTableSound(kind, delay = 0) {
  if (!soundEnabled || !soundContext) return;
  const start = soundContext.currentTime + delay;
  const tones = kind === 'win' ? [523.25, 659.25, 783.99] : [850];
  tones.forEach((frequency, i) => {
    const oscillator = soundContext.createOscillator();
    const gain = soundContext.createGain();
    const time = start + i * .1;
    oscillator.type = kind === 'win' ? 'sine' : 'triangle';
    oscillator.frequency.setValueAtTime(frequency, time);
    gain.gain.setValueAtTime(0, time);
    gain.gain.linearRampToValueAtTime(kind === 'win' ? .045 : .015, time + .005);
    gain.gain.exponentialRampToValueAtTime(.001, time + (kind === 'win' ? .3 : .045));
    oscillator.connect(gain).connect(soundContext.destination);
    oscillator.start(time);
    oscillator.stop(time + (kind === 'win' ? .32 : .05));
  });
}

function finishTablePresentation(game) {
  const playTable = $('#play-table');
  playTable.classList.toggle('has-result', game.finished);
  $('#game-screen').classList.toggle('hand-finished', game.finished);
  $('#bankroll').textContent = game.players[0].stack.toLocaleString();
  $('#game-message').textContent = game.message;
  if (!game.finished) return;
  playTable.querySelector('.result-banner').hidden = false;
  const winners = game.players.filter(p => game.winners.includes(p.id));
  const winningCards = new Set(winners.flatMap(p => p.hand?.cards || []).map(c => `${c.rank}${c.suit}`));
  if (winningCards.size) {
    playTable.querySelectorAll('.board .card[data-card]').forEach(el => {
      el.classList.toggle('winning-card', winningCards.has(el.dataset.card));
      el.classList.toggle('dim-card', !winningCards.has(el.dataset.card));
    });
  }
  game.players.forEach(p => {
    if (game.board.length < 3) return;
    const hand = p.hand || evaluate([...p.cards, ...game.board]);
    const used = new Set(hand.cards.map(c => `${c.rank}${c.suit}`));
    playTable.querySelectorAll(`.seat-${p.id} .hole-cards .card[data-card]`).forEach(el => {
      const selected = used.has(el.dataset.card);
      el.classList.toggle('winning-card', game.winners.includes(p.id) && selected);
      el.classList.toggle('dim-card', !selected);
    });
  });
  if (!game.resultRecorded) {
    game.resultRecorded = true;
    handHistory.unshift({ hand: game.handNumber, names: winners.map(p => p.name).join(' & '), pot: game.pot, label: winners[0].hand?.label || 'Everyone folded', youWon: game.winners.includes(0) });
    if (game.winners.includes(0)) playTableSound('win');
  }
  $('#practice-hands').textContent = handHistory.length.toLocaleString();
  $('#practice-wins').textContent = handHistory.filter(h => h.youWon).length.toLocaleString();
}

function openTableMenu(type) {
  if (type === 'history') showDialog('Hand history', handHistory.length ? `<div class="table-history">${handHistory.slice(0, 20).map(h => `<article><strong>Hand #${h.hand} · ${escapeHtml(h.names)} +${h.pot.toLocaleString()}</strong><span>${h.label}</span></article>`).join('')}</div>` : '<p>No completed hands yet. Your results will appear here after showdown.</p>');
  if (type === 'stats') showDialog('My practice', `<div class="table-stats"><p>Hands played <strong>${handHistory.length}</strong></p><p>Hands won / split <strong>${handHistory.filter(h => h.youWon).length}</strong></p><p>Win rate <strong>${handHistory.length ? Math.round(100 * handHistory.filter(h => h.youWon).length / handHistory.length) : 0}%</strong></p></div><p>Practice chips only. Every hand starts with 1,000 chips.</p>`);
  if (type === 'settings') {
    showDialog('Table settings', `<form id="table-settings-form"><label class="form-field">Your name<input id="player-name" maxlength="16" value="${escapeHtml(playerName)}" required></label><label class="form-field">Table size<select id="table-size"><option value="6" ${table.players.length === 6 ? 'selected' : ''}>6 players · Texas Hold’em</option><option value="2" ${table.players.length === 2 ? 'selected' : ''}>2 players · Heads-Up</option></select></label><p>Blinds 5 / 10 · 1,000 starting chips. Applying settings starts a new table.</p><button class="btn btn-gold" type="submit">Apply & start new table</button></form>`);
    $('#table-settings-form').addEventListener('submit', event => { event.preventDefault(); playerName = $('#player-name').value.trim() || 'You'; startGame(Number($('#table-size').value)); });
  }
}
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
reducedMotion.addEventListener('change', event => { if (event.matches) cardSequence?.abort(); });
window.addEventListener('resize', () => cardSequence?.abort());

function stopCardSequence() {
  cardSequence?.abort();
  cardSequence = undefined;
}

// Animate presentation only; the engine remains the source of truth for each hand.
async function animateCards({ newHand, boardCount, focusControls }) {
  const controller = new AbortController();
  const { signal } = controller;
  const playTable = $('#play-table');
  const controls = $('#game-controls');
  const game = table;
  const ghosts = new Set();
  const pending = new Set();
  cardSequence = controller;
  playTable.setAttribute('aria-busy', 'true');
  playTable.classList.add('is-dealing');
  controls.querySelectorAll('button, input').forEach(el => { el.disabled = true; });
  controls.setAttribute('aria-busy', 'true');
  $('#game-message').textContent = newHand ? 'กำลังแจกไพ่…' : 'กำลังเปิดไพ่…';
  if (game.finished) {
    $('#street-name').textContent = 'SHOWDOWN';
    // Keep the result a surprise until all community cards have been shown.
    game.players.forEach(p => {
      if (!game.winners.includes(p.id)) return;
      const payout = Math.floor(game.pot / game.winners.length) + (p.id === game.winners[0] ? game.pot % game.winners.length : 0);
      playTable.querySelector(`.seat-${p.id} .seat-name b`).textContent = (p.stack - payout).toLocaleString();
    });
    $('#bankroll').textContent = (game.players[0].stack - game.players[0].payout).toLocaleString();
  }

  const hide = el => { el.classList.add('card-pending'); pending.add(el); };
  const show = el => { el.classList.remove('card-pending'); pending.delete(el); };
  const motion = async (el, frames, options) => {
    if (signal.aborted) return;
    const animation = el.animate(frames, { fill: 'both', ...options });
    const cancel = () => animation.cancel();
    signal.addEventListener('abort', cancel, { once: true });
    try { await animation.finished; } catch { /* Leaving the table cancels the sequence. */ }
    finally { signal.removeEventListener('abort', cancel); animation.cancel(); }
  };
  const cover = destination => {
    const origin = playTable.getBoundingClientRect();
    const target = destination.getBoundingClientRect();
    const ghost = document.createElement('span');
    ghost.className = 'card back deal-flight';
    ghost.setAttribute('aria-hidden', 'true');
    Object.assign(ghost.style, { left: `${target.left + target.width / 2 - origin.left - destination.offsetWidth / 2}px`, top: `${target.top + target.height / 2 - origin.top - destination.offsetHeight / 2}px`, width: `${destination.offsetWidth}px`, height: `${destination.offsetHeight}px` });
    playTable.append(ghost);
    ghosts.add(ghost);
    return ghost;
  };
  const remove = ghost => { ghost.remove(); ghosts.delete(ghost); };
  const flip = async (destination, ghost, delay = 0) => {
    await motion(ghost, [{ transform: 'perspective(500px) rotateY(0deg)' }, { transform: 'perspective(500px) rotateY(90deg)' }], { duration: 90, delay, easing: 'ease-in' });
    if (signal.aborted) return;
    remove(ghost);
    show(destination);
    await motion(destination, [{ transform: 'perspective(500px) rotateY(-90deg)' }, { transform: 'perspective(500px) rotateY(0deg)' }], { duration: 150, easing: 'ease-out' });
  };
  const fly = async (destination, delay, keepCovered = false) => {
    const ghost = cover(destination);
    playTableSound('deal', delay / 1000);
    const source = playTable.querySelector('.deal-deck').getBoundingClientRect();
    const target = destination.getBoundingClientRect();
    const dx = source.left + source.width / 2 - target.left - target.width / 2;
    const dy = source.top + source.height / 2 - target.top - target.height / 2;
    const scale = Math.min(1, source.width / target.width);
    await motion(ghost, [
      { transform: `translate(${dx}px, ${dy}px) rotate(-16deg) scale(${scale})`, opacity: 0 },
      { transform: `translate(${dx * .9}px, ${dy * .9}px) rotate(-12deg) scale(${scale})`, opacity: 1, offset: .12 },
      { transform: 'translate(0, 0) rotate(0deg) scale(1)', opacity: 1 },
    ], { duration: 300, delay, easing: 'cubic-bezier(.2,.7,.25,1)' });
    if (signal.aborted) return ghost;
    if (!keepCovered) { remove(ghost); show(destination); }
    return ghost;
  };

  const board = [...playTable.querySelectorAll('.board .card')].slice(boardCount, game.board.length);
  board.forEach(hide);
  const opponents = game.finished ? [...playTable.querySelectorAll('.seat:not(.seat-0):not(.folded) .hole-cards .card')] : [];
  const showdown = opponents.map(destination => { hide(destination); return { destination, ghost: cover(destination) }; });

  try {
    if (newHand) {
      const holes = [...playTable.querySelectorAll('.hole-cards .card')];
      holes.forEach(hide);
      const heroCards = [];
      const deliveries = [];
      for (let round = 0; round < 2; round++) {
        for (let step = 0; step < game.players.length; step++) {
          const player = (game.dealer + 1 + step) % game.players.length;
          const destination = playTable.querySelectorAll(`.seat-${player} .hole-cards .card`)[round];
          const delay = (round * game.players.length + step) * 85;
          deliveries.push(fly(destination, delay, player === 0).then(ghost => {
            if (player === 0) heroCards.push({ destination, ghost });
          }));
        }
      }
      await Promise.all(deliveries);
      if (signal.aborted) return;
      await Promise.all(heroCards.map(({ destination, ghost }, i) => flip(destination, ghost, i * 60)));
    }

    // An all-in runs out the flop together, then the turn and river separately.
    for (let i = 0; i < board.length;) {
      const count = boardCount + i === 0 ? Math.min(3, board.length - i) : 1;
      const group = board.slice(i, i + count);
      const landed = await Promise.all(group.map((destination, j) => fly(destination, j * 110, true)));
      if (signal.aborted) return;
      await Promise.all(group.map((destination, j) => flip(destination, landed[j], j * 70)));
      if (signal.aborted) return;
      i += count;
    }
    await Promise.all(showdown.map(({ destination, ghost }, i) => flip(destination, ghost, Math.floor(i / 2) * 100)));
  } finally {
    ghosts.forEach(ghost => ghost.remove());
    pending.forEach(el => el.classList.remove('card-pending'));
    if (cardSequence === controller) {
      cardSequence = undefined;
      playTable.classList.remove('is-dealing');
      playTable.setAttribute('aria-busy', 'false');
      controls.querySelectorAll('button, input').forEach(el => { el.disabled = false; });
      controls.setAttribute('aria-busy', 'false');
      finishTablePresentation(game);
      $('#street-name').textContent = game.finished ? 'HAND COMPLETE' : ['PRE-FLOP', 'FLOP', 'TURN', 'RIVER'][game.street];
      game.players.forEach(p => { playTable.querySelector(`.seat-${p.id} .seat-name b`).textContent = p.stack.toLocaleString(); });
      if (focusControls) controls.querySelector('[data-table="call"], [data-table="deal"]')?.focus({ preventScroll: true });
    }
  }
}

function startGame(count) {
  stopCardSequence();
  gameTrigger = dialog.open ? activeTrigger : document.activeElement;
  if (dialog.open) dialog.close();
  table = new PracticeTable({ count });
  table.players[0].name = playerName;
  table.deal();
  $('#game-title').textContent = count === 2 ? 'Heads-Up Hold’em' : 'Texas Hold’em';
  $('#game-screen').hidden = false;
  $('#game-screen').scrollTop = 0;
  $('#seat-count').textContent = `${count} seats`;
  $('#game-screen').classList.remove('hand-finished');
  $('#game-main').inert = false;
  document.body.classList.add('no-scroll');
  // Background content must not remain reachable by keyboard while playing.
  for (const el of document.querySelectorAll('body > header, body > main, body > footer')) el.inert = true;
  renderGame({ newHand: true });
  $('#leave-game').focus();
}
function leaveGame() {
  stopCardSequence();
  $('#game-screen').hidden = true;
  document.body.classList.remove('no-scroll');
  for (const el of document.querySelectorAll('body > header, body > main, body > footer')) el.inert = false;
  if (gameTrigger?.isConnected) gameTrigger.focus();
}
$('#leave-game').addEventListener('click', leaveGame);
$('#leave-game').innerHTML = icon('home');
$('#table-brand-home').addEventListener('click', event => { event.preventDefault(); leaveGame(); });
document.querySelectorAll('.table-toolbar-buttons [data-game-menu]').forEach(button => { button.innerHTML = icon(button.dataset.gameMenu); });
$('#sound-toggle').innerHTML = icon('muted');
$('#sound-toggle').addEventListener('click', async () => {
  soundEnabled = !soundEnabled;
  if (soundEnabled) {
    try { soundContext ||= new AudioContext(); await soundContext.resume(); }
    catch { soundEnabled = false; }
  }
  $('#sound-toggle').innerHTML = icon(soundEnabled ? 'sound' : 'muted');
  $('#sound-toggle').setAttribute('aria-pressed', String(soundEnabled));
  $('#sound-toggle').setAttribute('aria-label', soundEnabled ? 'Mute sounds' : 'Unmute sounds');
  $('#sound-toggle').title = soundEnabled ? 'Mute sounds' : 'Unmute sounds';
  if (soundEnabled) playTableSound('deal');
});
document.addEventListener('keydown', event => { if (event.key === 'Escape' && !$('#game-screen').hidden && !dialog.open) leaveGame(); });

function renderGame({ newHand = false, boardCount = table.board.length, focusControls = false } = {}) {
  stopCardSequence();
  const hero = table.players[0];
  const playTable = $('#play-table');
  playTable.classList.toggle('heads-up', table.players.length === 2);
  playTable.innerHTML = gameTableMarkup(table);
  playTable.classList.remove('has-result');
  $('#game-screen').classList.remove('hand-finished');
  playTable.classList.remove('is-dealing');
  playTable.setAttribute('aria-busy', 'false');
  $('#hand-number').textContent = String(table.handNumber).padStart(2, '0');
  $('#street-name').textContent = table.finished ? 'HAND COMPLETE' : ['PRE-FLOP', 'FLOP', 'TURN', 'RIVER'][table.street];
  $('#game-message').textContent = table.message;
  $('#bankroll').textContent = hero.stack.toLocaleString();
  const controls = $('#game-controls');
  controls.setAttribute('aria-busy', 'false');
  if (table.finished) {
    controls.innerHTML = '<div class="result-controls"><button class="next-hand" data-table="deal">Next Hand</button></div>';
  } else {
    const min = table.minRaise;
    const initial = Math.min(hero.stack, Math.max(min, table.callAmount + Math.round(table.pot * 2 / 3)));
    controls.innerHTML = `<div class="bet-quick"><button data-fraction="0.25" aria-pressed="false">¼ Pot</button><button data-fraction="${1 / 3}" aria-pressed="false">⅓ Pot</button><button data-fraction="0.5" aria-pressed="false">½ Pot</button><button data-fraction="${2 / 3}" aria-pressed="true">⅔ Pot</button></div><div class="action-row"><button class="action-fold" data-table="fold">Fold</button><button class="action-call" data-table="call">${table.callAmount ? `Call ${table.callAmount}` : 'Check'}</button><button class="action-raise" data-table="raise">${table.target ? 'Raise to' : 'Bet'} <span id="raise-value">${initial + hero.bet}</span></button><div class="bet-adjust"><button id="bet-minus" aria-label="Decrease raise amount">−</button><input id="bet-range" aria-label="Raise amount" type="range" min="${min}" max="${hero.stack}" step="1" value="${initial}"><input id="bet-number" type="hidden" value="${initial}"><button id="bet-plus" aria-label="Increase raise amount">+</button></div></div>`;
    const sync = value => { const n = Number(value); const safe = Math.max(min, Math.min(hero.stack, Number.isFinite(n) ? Math.round(n) : min)); $('#bet-number').value = safe; $('#bet-range').value = safe; $('#raise-value').textContent = safe + hero.bet; controls.querySelectorAll('[data-fraction]').forEach(el => el.setAttribute('aria-pressed', 'false')); };
    $('#bet-range').addEventListener('input', event => sync(event.target.value));
    $('#bet-minus').addEventListener('click', () => sync(Number($('#bet-number').value) - 10));
    $('#bet-plus').addEventListener('click', () => sync(Number($('#bet-number').value) + 10));
    controls.querySelectorAll('[data-fraction]').forEach(button => button.addEventListener('click', () => { sync(table.callAmount + Math.round(table.pot * Number(button.dataset.fraction))); button.setAttribute('aria-pressed', 'true'); }));
  }
  const hasReveals = table.finished && table.players.some(p => p.id !== 0 && !p.folded && p.hand);
  if ((newHand || boardCount < table.board.length || hasReveals) && !reducedMotion.matches && typeof playTable.animate === 'function') {
    void animateCards({ newHand, boardCount, focusControls }).catch(error => console.error('Card animation failed:', error));
  } else {
    finishTablePresentation(table);
    if (focusControls) controls.querySelector('[data-table="call"], [data-table="deal"]')?.focus({ preventScroll: true });
  }
}

document.addEventListener('click', event => {
  const tableMenu = event.target.closest('[data-game-menu]');
  if (tableMenu) return openTableMenu(tableMenu.dataset.gameMenu);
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
    if (cardSequence) return;
    const boardCount = table.board.length;
    if (kind === 'deal') table.deal();
    else table.act(kind, Number($('#bet-number')?.value));
    renderGame({ newHand: kind === 'deal', boardCount: kind === 'deal' ? 0 : boardCount, focusControls: true });
  }
});

$('#menu-toggle').addEventListener('click', () => { const nav = $('#mobile-nav'); nav.hidden = !nav.hidden; $('#menu-toggle').setAttribute('aria-expanded', String(!nav.hidden)); });
$('#mobile-nav').addEventListener('click', event => { if (event.target.closest('a')) { $('#mobile-nav').hidden = true; $('#menu-toggle').setAttribute('aria-expanded', 'false'); } });
