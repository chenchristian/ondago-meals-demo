// Prices read from Ondago Meals' Instagram menu post.
const PRICES = {
  lean:  {5: 80, 10: 150, 15: 200},
  bulk:  {5: 90, 10: 160, 15: 210},
  leanbulk: null // price not published on the public grid; confirmed in DM
};
const LABEL = {lean: 'Lean', leanbulk: 'Lean Bulk', bulk: 'Bulk'};
const PROTEINS = [
  {n: 'BBQ Chicken'}, {n: 'Chicken Breast'}, {n: 'Ground Turkey'},
  {n: 'Salmon', p: 1}, {n: 'Shrimp', p: 1}, {n: 'Tri Tip', p: 1}
];
const $ = s => document.querySelector(s);
const st = {pack: 'lean', size: 10, ful: 'Pickup – Hayward', day: 'Saturday', qty: PROTEINS.map(() => 0)};
st.qty[0] = 10;

function seg(id, key, num) {
  $(id).addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    [...$(id).children].forEach(x => x.classList.toggle('on', x === b));
    st[key] = num ? +b.dataset.v : b.dataset.v;
    if (key === 'size') rebalance();
    render();
  });
}
seg('#segPack', 'pack'); seg('#segSize', 'size', true); seg('#segFul', 'ful'); seg('#segDay', 'day');

function rebalance() { // keep the pack size sensible when it changes
  let sum = st.qty.reduce((a, b) => a + b, 0);
  if (sum > st.size) { st.qty = PROTEINS.map(() => 0); st.qty[0] = st.size; }
}

function buildProteins() {
  $('#prots').innerHTML = PROTEINS.map((p, i) => `
    <div class="prot"><span>${p.n}${p.p ? '<em>+$1</em>' : ''}</span>
      <div class="step-ctl"><button data-i="${i}" data-d="-1" aria-label="Fewer ${p.n}">−</button><output id="q${i}">0</output><button data-i="${i}" data-d="1" aria-label="More ${p.n}">+</button></div>
    </div>`).join('');
  $('#prots').addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    const i = +b.dataset.i, d = +b.dataset.d;
    const sum = st.qty.reduce((a, c) => a + c, 0);
    if (d > 0 && sum >= st.size) return;
    st.qty[i] = Math.max(0, st.qty[i] + d);
    render();
  });
}

function render() {
  const sum = st.qty.reduce((a, b) => a + b, 0);
  st.qty.forEach((q, i) => $('#q' + i).textContent = q);
  const left = st.size - sum;
  const c = $('#count');
  c.classList.toggle('bad', left !== 0);
  c.innerHTML = left === 0 ? `<b>${sum} of ${st.size}</b> meals picked. You're set.` : `<b>${sum} of ${st.size}</b> meals picked, ${left} to go.`;

  const base = PRICES[st.pack] ? PRICES[st.pack][st.size] : null;
  const prem = PROTEINS.reduce((a, p, i) => a + (p.p || 0) * st.qty[i], 0);
  $('#sPack').textContent = `${LABEL[st.pack]} · ${st.size} pack`;
  const picked = PROTEINS.map((p, i) => st.qty[i] ? `${st.qty[i]} ${p.n}` : '').filter(Boolean);
  $('#sProt').innerHTML = picked.length ? picked.join('<br>') : '—';
  $('#sFul').innerHTML = `${st.ful}<br>${st.day}`;
  $('#sTotal').textContent = base === null ? 'TBC' : '$' + (base + prem);
  $('#sNote').textContent = base === null
    ? 'Lean Bulk pricing is confirmed after you order. Premium proteins are +$1 each. Delivery fee is confirmed after you order.'
    : 'Premium proteins (salmon, shrimp, tri tip) are +$1 each. Delivery fee is confirmed after you order.';
}

$('#place').addEventListener('click', () => {
  const sum = st.qty.reduce((a, b) => a + b, 0);
  const t = $('#toast');
  if (sum !== st.size) { t.textContent = `Pick ${st.size - sum} more meal${st.size - sum === 1 ? '' : 's'} to finish your ${st.size} pack.`; return; }
  window.location.href = 'confirmation.html';
});

buildProteins(); render();
