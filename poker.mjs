const SUITS = ['s', 'h', 'd', 'c'];
export const HAND_NAMES = ['High card', 'One pair', 'Two pair', 'Three of a kind', 'Straight', 'Flush', 'Full house', 'Four of a kind', 'Straight flush'];
const RANK_NAMES = { 2: 'Twos', 3: 'Threes', 4: 'Fours', 5: 'Fives', 6: 'Sixes', 7: 'Sevens', 8: 'Eights', 9: 'Nines', 10: 'Tens', 11: 'Jacks', 12: 'Queens', 13: 'Kings', 14: 'Aces' };
const HIGH_NAMES = { 11: 'Jack', 12: 'Queen', 13: 'King', 14: 'Ace' };

export function freshDeck(random = Math.random) {
  const cards = SUITS.flatMap(suit => Array.from({ length: 13 }, (_, i) => ({ rank: i + 2, suit })));
  for (let i = cards.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [cards[i], cards[j]] = [cards[j], cards[i]];
  }
  return cards;
}

function scoreFive(cards) {
  const ranks = cards.map(c => c.rank).sort((a, b) => b - a);
  const counts = new Map();
  ranks.forEach(r => counts.set(r, (counts.get(r) || 0) + 1));
  const groups = [...counts].sort((a, b) => b[1] - a[1] || b[0] - a[0]);
  const unique = [...new Set(ranks)];
  const flush = cards.every(c => c.suit === cards[0].suit);
  let straight = unique.length === 5 && unique[0] - unique[4] === 4 ? unique[0] : 0;
  if (unique.join() === '14,5,4,3,2') straight = 5;
  let vector;
  if (flush && straight) vector = [8, straight];
  else if (groups[0][1] === 4) vector = [7, groups[0][0], groups[1][0]];
  else if (groups[0][1] === 3 && groups[1][1] === 2) vector = [6, groups[0][0], groups[1][0]];
  else if (flush) vector = [5, ...ranks];
  else if (straight) vector = [4, straight];
  else if (groups[0][1] === 3) vector = [3, groups[0][0], ...groups.slice(1).map(g => g[0])];
  else if (groups[0][1] === 2 && groups[1][1] === 2) vector = [2, Math.max(groups[0][0], groups[1][0]), Math.min(groups[0][0], groups[1][0]), groups[2][0]];
  else if (groups[0][1] === 2) vector = [1, groups[0][0], ...groups.slice(1).map(g => g[0])];
  else vector = [0, ...ranks];
  const value = Array.from({ length: 6 }, (_, i) => vector[i] || 0).reduce((n, v) => n * 15 + v, 0);
  const category = vector[0];
  const titles = ['High Card', 'One Pair', 'Two Pair', 'Three of a Kind', 'Straight', 'Flush', 'Full House', 'Four of a Kind', 'Straight Flush'];
  let detail = RANK_NAMES[vector[1]];
  if ([0, 4, 5, 8].includes(category)) detail = `${HIGH_NAMES[vector[1]] || vector[1]} high`;
  if (category === 2) detail += ` & ${RANK_NAMES[vector[2]]}`;
  if (category === 6) detail += ` over ${RANK_NAMES[vector[2]]}`;
  const label = category === 8 && vector[1] === 14 ? 'Royal Flush' : `${titles[category]} · ${detail}`;
  return { value, category, name: HAND_NAMES[category], label, cards: [...cards] };
}

export function evaluate(cards) {
  if (cards.length < 5) throw new Error('At least five cards are required');
  let best = { value: -1 };
  for (let a = 0; a < cards.length - 4; a++)
    for (let b = a + 1; b < cards.length - 3; b++)
      for (let c = b + 1; c < cards.length - 2; c++)
        for (let d = c + 1; d < cards.length - 1; d++)
          for (let e = d + 1; e < cards.length; e++) {
            const hand = scoreFive([cards[a], cards[b], cards[c], cards[d], cards[e]]);
            if (hand.value > best.value) best = hand;
          }
  return best;
}

// One human decision per street; bots match the bet or fold. No bot raises.
// Equal starting stacks keep this practice table free of side pots.
export class PracticeTable {
  constructor({ count = 6, random = Math.random, stack = 1000 } = {}) {
    this.random = random;
    this.players = ['You', 'Ethan', 'Yui', 'Katya', 'Omar', 'Milan'].slice(0, count).map((name, id) => ({ id, name, stack, cards: [], folded: false, bet: 0 }));
    this.street = -1;
    this.finished = true;
    this.handNumber = 0;
    this.dealer = 0;
    this.pot = 0;
    this.board = [];
    this.message = '';
  }
  deal() {
    this.players.forEach(p => { p.stack = 1000; p.cards = []; p.folded = false; p.bet = 0; p.action = ''; p.lastBet = 0; p.payout = 0; delete p.hand; });
    this.resultRecorded = false;
    this.deck = freshDeck(this.random);
    this.board = [];
    this.pot = 0;
    this.street = 0;
    this.finished = false;
    this.handNumber++;
    this.dealer = (this.handNumber - 1) % this.players.length;
    for (let i = 0; i < 2; i++) this.players.forEach(p => p.cards.push(this.deck.pop()));
    const smallBlind = this.players.length === 2 ? this.dealer : (this.dealer + 1) % this.players.length;
    const bigBlind = (smallBlind + 1) % this.players.length;
    this.smallBlind = smallBlind;
    this.bigBlind = bigBlind;
    this.pay(this.players[smallBlind], 5);
    this.pay(this.players[bigBlind], 10);
    this.target = 10;
    this.message = 'ตาของคุณ · เลือกหมอบ ตาม หรือเพิ่มเดิมพัน';
    this.winners = [];
  }
  pay(player, amount) {
    const paid = Math.min(player.stack, amount);
    player.stack -= paid;
    player.bet += paid;
    this.pot += paid;
  }
  get callAmount() { return Math.min(this.players[0].stack, Math.max(0, this.target - this.players[0].bet)); }
  get minRaise() { return Math.min(this.players[0].stack, this.callAmount + 10); }
  act(action, amount = 0) {
    if (this.finished) return;
    const hero = this.players[0];
    this.players.forEach(p => { if (!p.folded) { p.action = ''; p.lastBet = 0; } });
    if (action === 'fold') { hero.folded = true; hero.action = 'FOLD'; }
    else if (action === 'call') { hero.action = this.callAmount ? 'CALL' : 'CHECK'; hero.lastBet = this.callAmount; this.pay(hero, this.callAmount); }
    else if (action === 'raise') {
      const valid = Math.min(hero.stack, Math.max(this.minRaise, Math.floor(Number(amount) || 0)));
      hero.action = this.target ? 'RAISE' : 'BET';
      hero.lastBet = valid;
      this.pay(hero, valid);
      this.target = hero.bet;
    } else throw new Error('Unknown action');
    for (const bot of this.players.slice(1)) {
      if (bot.folded || bot.stack === 0) continue;
      const due = Math.max(0, this.target - bot.bet);
      // Make a plausible fold choice from starting strength and betting pressure.
      const pair = bot.cards[0].rank === bot.cards[1].rank;
      const strength = pair ? 0.8 : (bot.cards[0].rank + bot.cards[1].rank) / 34;
      const pressure = due / Math.max(1, bot.stack + due);
      if (due > 0 && this.players.filter(p => !p.folded).length > 1 && this.random() < Math.min(0.72, 0.06 + pressure * 0.75 + (1 - strength) * 0.14)) { bot.folded = true; bot.action = 'FOLD'; }
      else { bot.action = due ? 'CALL' : 'CHECK'; bot.lastBet = due; this.pay(bot, due); }
    }
    const alive = this.players.filter(p => !p.folded);
    if (alive.length === 1) return this.finish(alive);
    if (hero.folded || hero.stack === 0 || alive.every(p => p.stack === 0)) {
      while (this.board.length < 5) this.board.push(this.deck.pop());
      return this.showdown();
    }
    if (this.street === 3) return this.showdown();
    this.street++;
    const count = this.street === 1 ? 3 : 1;
    for (let i = 0; i < count; i++) this.board.push(this.deck.pop());
    this.players.forEach(p => { p.bet = 0; });
    this.target = 0;
    this.message = `${['Pre-flop', 'Flop', 'Turn', 'River'][this.street]} · ตาของคุณ`;
  }
  showdown() {
    const alive = this.players.filter(p => !p.folded);
    alive.forEach(p => { p.hand = evaluate([...p.cards, ...this.board]); });
    const best = Math.max(...alive.map(p => p.hand.value));
    this.finish(alive.filter(p => p.hand.value === best));
  }
  finish(winners) {
    this.finished = true;
    this.winners = winners.map(p => p.id);
    const share = Math.floor(this.pot / winners.length);
    winners.forEach((p, i) => { p.payout = share + (i === 0 ? this.pot % winners.length : 0); p.stack += p.payout; });
    this.message = `${winners.map(p => p.name).join(' & ')} ${winners.length > 1 ? 'แบ่งพอต' : 'ชนะ'} ${this.pot.toLocaleString()} ชิป${winners[0].hand ? ' · ' + winners[0].hand.name : ''}`;
  }
}
