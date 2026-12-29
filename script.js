const $ = id => document.getElementById(id);
const SAMPLE = [
  {q: 'What does HTML stand for?', a: 'HyperText Markup Language', w: 3},
  {q: 'Which CSS property changes text colour?', a: 'color', w: 3},
  {q: 'What does JSON stand for?', a: 'JavaScript Object Notation', w: 3},
  {q: 'What is the capital of Japan?', a: 'Tokyo', w: 3}
];
let cards = SAMPLE, cur = null, back = false;
try { const s = JSON.parse(localStorage.getItem('cards')); if (Array.isArray(s) && s.length) cards = s; } catch (e) {}
const save = () => { try { localStorage.setItem('cards', JSON.stringify(cards)); } catch (e) { $('stats').textContent = 'This browser is blocking saves, so cards will be lost on reload.'; } };

function next() {
  back = false;
  if (!cards.length) { cur = null; show(); return; }
  // Weighted pick: higher weight = shown more often; avoid repeating the same card.
  const pool = cards.length > 1 ? cards.filter(c => c !== cur) : cards;
  let r = Math.random() * pool.reduce((s, c) => s + c.w, 0);
  cur = pool.find(c => (r -= c.w) < 0) || pool[0];
  show();
}
function show() {
  const c = $('card');
  c.textContent = cur ? (back ? cur.a : cur.q) : 'No cards yet. Add one below.';
  c.classList.toggle('back', back);
  c.setAttribute('aria-label', cur ? (back ? 'Answer: ' : 'Question: ') + c.textContent : 'No cards');
  $('flip').textContent = back ? 'Show question' : 'Show answer';
  ['flip', 'know', 'miss', 'del'].forEach(id => $(id).disabled = !cur);
  $('stats').textContent = cards.length + (cards.length === 1 ? ' card' : ' cards') + ' in the deck.';
}
const flip = () => { if (cur) { back = !back; show(); } };
$('flip').onclick = flip; $('card').onclick = flip;
$('know').onclick = () => { cur.w = Math.max(1, cur.w - 1); save(); next(); };
$('miss').onclick = () => { cur.w = Math.min(8, cur.w + 2); save(); next(); };
$('add').onclick = () => {
  const q = $('q').value.trim(), a = $('ans').value.trim();
  if (!q || !a) { $('stats').textContent = 'Fill in both the question and the answer.'; return; }
  cards.push({q, a, w: 3}); $('q').value = $('ans').value = ''; save();
  if (!cur) next(); else show();
};
$('del').onclick = () => { cards = cards.filter(c => c !== cur); save(); next(); };
next();
