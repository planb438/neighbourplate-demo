/* NeighbourPlate concept demo. No server or database: everything is saved in this browser only. */
const KEY = 'np_demo_v2';
const BUYER = 'You (demo buyer)';
const STEPS = ['Placed', 'Confirmed', 'Ready', 'Completed'];
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const money = v => '$' + (+v).toFixed(2);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const clone = o => JSON.parse(JSON.stringify(o));

function seed() {
  const priceOf = id => ITEMS.find(i => i.id === id).p;
  return {
    orders: RAW_ORDERS.map(([n, buyer, maker, lines, fulfil, status, h]) => ({
      id: 'NP-' + n, buyer, maker, fulfil, status, ts: Date.now() - h * 36e5,
      fee: fulfil === 'delivery' ? 6 : 0,
      lines: lines.map(([id, q]) => ({id, q, p: priceOf(id)})),
    })),
    items: {}, makerStatus: {}, extraMakers: [], newItems: [], apps: clone(SEED_APPS), favs: [], cart: {},
    sellerId: 'm5', fulfil: 'pickup',
    settings: {commission: 15, delivery: 6, cutoff: 'Thursday 8 PM', pickup: 'Saturday 11 AM–3 PM'},
  };
}
let S = (() => { try { const s = JSON.parse(localStorage.getItem(KEY)); if (s && s.orders) return s; } catch (e) {} return seed(); })();
function save() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} renderCartCount(); }

/* ---------- lookups ---------- */
const allMakers = () => MAKERS.concat(S.extraMakers).map(m => ({...m, status: S.makerStatus[m.id] || 'approved'}));
const maker = id => allMakers().find(m => m.id === id);
const allItems = () => ITEMS.concat(S.newItems).map(i => ({...i, ...(S.items[i.id] || {})}));
const item = id => allItems().find(i => i.id === id);
const isLive = i => i.active !== false && !i.hidden && maker(i.maker)?.status === 'approved';
const liveItems = () => allItems().filter(isLive);
const flagged = i => maker(i.maker)?.kitchen === 'Home kitchen' && i.type === 'Meals';
const cuisineName = id => (CUISINES.find(c => c.id === id) || {name: 'Other'}).name;
const orderSub = o => o.lines.reduce((s, l) => s + l.p * l.q, 0);
const orderTotal = o => orderSub(o) + (o.fee || 0);
const setItem = (id, patch) => { S.items[id] = {...(S.items[id] || {}), ...patch}; };
const nextNum = () => Math.max(1040, ...S.orders.map(o => +o.id.split('-')[1])) + 1;
const fmtDate = ts => new Date(ts).toLocaleDateString('en-CA', {weekday: 'short', month: 'short', day: 'numeric'});

/* ---------- small UI pieces ---------- */
function toast(t) { const el = $('#toast'); el.textContent = t; el.classList.add('show'); clearTimeout(el._t); el._t = setTimeout(() => el.classList.remove('show'), 2800); }
const app = h => { $('#app').innerHTML = h; };
const spice = n => n ? `<span class="badge r" title="Spice level">${'🌶️'.repeat(n)}</span>` : '';
const kBadge = m => m.kitchen === 'Home kitchen' ? '<span class="badge h">🏠 Home kitchen</span>' : '<span class="badge k">✅ Inspected kitchen</span>';
const pill = s => `<span class="pill s-${s.toLowerCase()}">${s}</span>`;
const tabs = (base, cur, list) => `<div class="tabs">${list.map(([k, l]) => `<a class="tab ${k === cur ? 'on' : ''}" href="#/${base}?tab=${k}">${l}</a>`).join('')}</div>`;
const empty = (t, h, l) => `<div class="panel center"><p class="muted">${t}</p><a class="btn primary" href="${h}">${l}</a></div>`;
const stat = (l, v, s = '') => `<div class="stat"><span>${l}</span><b>${v}</b>${s ? `<small>${s}</small>` : ''}</div>`;
const itemsText = o => o.lines.map(l => `${l.q}× ${esc(item(l.id)?.n || 'Item')}`).join(' · ');

function card(i) {
  const m = maker(i.maker);
  return `<article class="item" data-item="${i.id}">
    <div class="pic">${i.e}</div>
    <div class="body">
      <h3>${esc(i.n)}</h3>
      <a class="mk" href="#/maker/${m.id}">${esc(m.name)} · ${esc(m.area)}</a>
      <div class="badges">${i.veg ? '<span class="badge g">🌱 Veg</span>' : ''}${i.halal ? '<span class="badge">Halal</span>' : ''}${spice(i.spice)}</div>
      <div class="row"><span class="price">${money(i.p)}</span>${i.left > 0 ? `<button class="add" data-add="${i.id}">Add</button>` : '<span class="xs muted">Sold out</span>'}</div>
      <div class="xs muted">${i.left} left · ${m.kitchen === 'Home kitchen' ? '🏠 home kitchen' : '✅ inspected kitchen'}</div>
    </div></article>`;
}
const makerCard = m => `<a class="maker" href="#/maker/${m.id}"><div class="av">${m.e}</div><div><b>${esc(m.name)}</b><div class="xs muted">${cuisineName(m.cuisine)} · ${esc(m.area)}</div><div class="xs">⭐ ${m.rating || 'New'}</div></div></a>`;

function closesIn() {
  const now = new Date(), t = new Date(now);
  t.setDate(now.getDate() + ((4 - now.getDay() + 7) % 7)); t.setHours(20, 0, 0, 0);
  if (t < now) t.setDate(t.getDate() + 7);
  const h = Math.floor((t - now) / 36e5);
  return `${Math.floor(h / 24)}d ${h % 24}h`;
}
const dropBanner = () => `<div class="drop"><div><b class="hl">This week's drop</b><br>Order by <b>${esc(S.settings.cutoff)}</b> · Pickup or delivery <b>${esc(S.settings.pickup)}</b></div><div class="xs">Orders close in ${closesIn()}</div></div>`;

/* ---------- public pages ---------- */
function home() {
  const pop = liveItems().sort((a, b) => b.sold - a.sold).slice(0, 8);
  const count = c => liveItems().filter(i => i.cuisine === c).length;
  app(`
  <section class="hero"><div class="wrap">
    <h1>Homemade food from the people down the street.</h1>
    <p class="lead">Punjabi, Indian, Sri Lankan, Caribbean and fresh bakes, cooked by your Toronto neighbours. Pre-order, then pick up nearby or get it delivered.</p>
    <form class="search" id="homeSearch"><input name="q" placeholder="Try butter chicken, kottu, patties…" aria-label="Search"><button class="btn primary">Search</button></form>
    <p class="xs muted">Every maker is food-handler certified and registered with public health.</p>
  </div></section>
  <div class="wrap">
    <h2>Browse by cuisine</h2>
    <div class="tiles">${CUISINES.filter(c => c.id !== 'all').map(c => `<a class="tile" href="#/browse?c=${c.id}"><span>${c.e}</span>${c.name}<small>${count(c.id)} dishes</small></a>`).join('')}</div>
    <div class="tiles types">${TYPES.map(t => `<a class="tile sm" href="#/browse?t=${encodeURIComponent(t)}">${TYPE_E[t]} ${t}</a>`).join('')}<a class="tile sm" href="#/browse?veg=1">🌱 Vegetarian</a><a class="tile sm" href="#/browse?halal=1">Halal</a></div>
    ${dropBanner()}
    <h2>Popular this week</h2>
    <div class="grid">${pop.map(card).join('')}</div>
    <p><a class="btn" href="#/browse">See all dishes →</a></p>
    <h2>Makers near you</h2>
    <div class="makers">${allMakers().filter(m => m.status === 'approved').map(makerCard).join('')}</div>
    <h2>How it works</h2>
    <div class="steps">
      <div class="step"><b class="n">1</b><h3>Browse this week's drop</h3>Makers post what they're cooking and how many they can make.</div>
      <div class="step"><b class="n">2</b><h3>Pre-order before the cutoff</h3>Pay online. Makers only cook what's ordered, so nothing goes to waste.</div>
      <div class="step"><b class="n">3</b><h3>Pick up or get delivery</h3>Collect on drop day near you, or add local delivery.</div>
    </div>
    <div class="panel center"><h3>Love to cook?</h3><p class="muted">Sell your food to your neighbours, the legal way.</p><a class="btn primary" href="#/sell">Sell with us</a></div>
    ${feedbackHTML()}
    <h2>Questions</h2>
    <details><summary>Is homemade food safe and legal?</summary><p>In Ontario, a home kitchen can sell low-risk foods (baked goods, sweets, pickles, sauces) once the maker has told public health and holds a food handler certificate. Meals, meat and dairy dishes are made in an inspected kitchen instead. Every listing shows which.</p></details>
    <details><summary>How is this different from Uber Eats?</summary><p>It's for home cooks and small makers, not restaurants. Food is made in small weekly batches and ordered ahead, so it's fresher, there's less waste, and makers keep more of the money.</p></details>
    <details><summary>Can I see allergens?</summary><p>Yes. Tap any dish to see its allergens and where it's made.</p></details>
    <details><summary>How do pickup and delivery work?</summary><p>Pickup is free on drop day. Delivery is a flat fee per maker, done by local drivers.</p></details>
  </div>`);
  $('#homeSearch').onsubmit = e => { e.preventDefault(); location.hash = '#/browse?q=' + encodeURIComponent(e.target.q.value); };
}

function browse(q) {
  const st = {c: q.get('c') || 'all', t: q.get('t') || '', q: q.get('q') || '', veg: q.get('veg') === '1', halal: q.get('halal') === '1', sort: q.get('sort') || 'pop'};
  const link = o => '#/browse?' + new URLSearchParams(Object.entries({...st, ...o})
    .filter(([k, v]) => v && v !== 'all' && !(k === 'sort' && v === 'pop')).map(([k, v]) => [k, v === true ? '1' : v])).toString();
  const qq = st.q.toLowerCase();
  let list = liveItems().filter(i => (st.c === 'all' || i.cuisine === st.c) && (!st.t || i.type === st.t) && (!st.veg || i.veg) && (!st.halal || i.halal)
    && (!qq || (i.n + ' ' + maker(i.maker).name + ' ' + cuisineName(i.cuisine) + ' ' + i.desc).toLowerCase().includes(qq)));
  list.sort(st.sort === 'low' ? (a, b) => a.p - b.p : st.sort === 'high' ? (a, b) => b.p - a.p : (a, b) => b.sold - a.sold);
  app(`<div class="wrap">
    <div class="browsebar">
      <form id="bq" class="search sm"><input name="q" value="${esc(st.q)}" placeholder="Search dishes or makers" aria-label="Search"></form>
      <div class="chips">${CUISINES.map(c => `<a class="chip ${st.c === c.id ? 'on' : ''}" href="${link({c: c.id})}">${c.e} ${c.name}</a>`).join('')}</div>
      <div class="chips">${['', ...TYPES].map(t => `<a class="chip sm ${st.t === t ? 'on' : ''}" href="${link({t})}">${t || 'All types'}</a>`).join('')}
        <a class="chip sm ${st.veg ? 'on' : ''}" href="${link({veg: !st.veg})}">🌱 Veg</a>
        <a class="chip sm ${st.halal ? 'on' : ''}" href="${link({halal: !st.halal})}">Halal</a>
        <select id="sort" aria-label="Sort"><option value="pop">Most popular</option><option value="low" ${st.sort === 'low' ? 'selected' : ''}>Price: low to high</option><option value="high" ${st.sort === 'high' ? 'selected' : ''}>Price: high to low</option></select>
      </div>
    </div>
    <p class="xs muted">${list.length} dish${list.length === 1 ? '' : 'es'}${st.q ? ` for “${esc(st.q)}”` : ''}</p>
    <div class="grid">${list.map(card).join('') || '<p class="muted">No dishes match. Try another filter.</p>'}</div>
  </div>`);
  $('#bq').onsubmit = e => { e.preventDefault(); location.hash = link({q: e.target.q.value}); };
  $('#sort').onchange = e => { location.hash = link({sort: e.target.value}); };
}

function makerView(id) {
  const m = maker(id);
  if (!m) return home();
  const its = liveItems().filter(i => i.maker === id), fav = S.favs.includes(id);
  app(`<div class="wrap">
    <div class="mhead"><div class="av big">${m.e}</div>
      <div><h1>${esc(m.name)}</h1><p class="muted">${cuisineName(m.cuisine)} · ${esc(m.area)} · ⭐ ${m.rating || 'New'}</p><p>${esc(m.bio || '')}</p>
      <div class="badges">${kBadge(m)}<span class="badge g">✅ Food handler certified</span></div></div>
      <button class="btn" data-act="fav" data-id="${id}">${fav ? '♥ Saved' : '♡ Save'}</button></div>
    ${m.status !== 'approved' ? '<div class="alert">This maker is paused right now.</div>' : ''}
    ${dropBanner()}
    <div class="grid">${its.map(card).join('') || '<p class="muted">Nothing listed this week.</p>'}</div>
  </div>`);
}

function sell() {
  app(`<div class="wrap">
    <section class="hero sm"><h1>Sell your food with NeighbourPlate</h1><p class="lead">Turn your kitchen into a small business, the legal way. You set the menu and the price. We bring the customers.</p></section>
    <div class="two">
      <div class="panel"><h3>What you need</h3><ul class="clean">
        <li>✅ <b>Food handler certificate</b> (a one-day course)</li>
        <li>✅ <b>Tell your public health unit</b> you're starting a home food business. We walk you through it.</li>
        <li>✅ <b>Check with your city</b> that a home business is allowed where you live</li>
        <li>🏠 <b>Home kitchen = low-risk foods only:</b> breads, cookies, cakes without cream, ladoo, pinni, kokis, achar, jams, sauces, spice mixes</li>
        <li>🍛 <b>Meals, meat and dairy dishes</b> are cooked in an inspected partner kitchen that we help you book</li>
      </ul></div>
      <div class="panel"><h3>What you could earn</h3><p class="xs muted">Example only. You set your prices.</p>
        <label>Items per weekly drop: <b id="nOut"></b><input type="range" id="n" min="5" max="100" value="25"></label>
        <label>Average price: $<b id="pOut"></b><input type="range" id="p" min="5" max="40" value="15"></label>
        <p>You keep <b>${100 - S.settings.commission}%</b>. That's about</p><div class="bignum" id="earnOut"></div>
        <p class="xs muted">a month, before ingredients. Based on 4 drops a month.</p></div>
    </div>
    <form class="panel form" id="applyForm"><h3>Apply to sell</h3>
      <div class="g2"><label>Kitchen or business name<input name="name" required placeholder="e.g. Jaffna Kitchen"></label><label>Area<input name="area" required placeholder="e.g. Scarborough"></label></div>
      <div class="g2"><label>Cuisine<select name="cuisine">${CUISINES.filter(c => c.id !== 'all').map(c => `<option value="${c.id}">${c.name}</option>`).join('')}<option value="other">Other</option></select></label>
        <label>Where will you cook?<select name="kitchen"><option>Home kitchen</option><option>Inspected kitchen</option></select></label></div>
      <label>What do you want to sell?<input name="sample" required placeholder="e.g. Love cake, kokis, milk toffee"></label>
      <div class="checks"><label><input type="checkbox" name="cert"> I have a food handler certificate</label><label><input type="checkbox" name="health"> I've notified public health</label><label><input type="checkbox" name="ins"> I have liability insurance</label></div>
      <button class="btn primary">Send application</button><p class="xs muted">Demo: your application appears in Admin → Applications.</p>
    </form>
  </div>`);
  const earn = () => { const n = +$('#n').value, p = +$('#p').value; $('#nOut').textContent = n; $('#pOut').textContent = p; $('#earnOut').textContent = '$' + Math.round(n * p * (100 - S.settings.commission) / 100 * 4).toLocaleString(); };
  $('#n').oninput = earn; $('#p').oninput = earn; earn();
  $('#applyForm').onsubmit = e => {
    e.preventDefault();
    const d = Object.fromEntries(new FormData(e.target));
    S.apps.unshift({id: 'a' + Date.now(), name: d.name, area: d.area, cuisine: d.cuisine, kitchen: d.kitchen, sample: d.sample, cert: !!d.cert, health: !!d.health, ins: !!d.ins, status: 'pending'});
    save(); toast('Application sent! Showing it in Admin → Applications.'); location.hash = '#/admin?tab=apps';
  };
}

/* ---------- buyer portal ---------- */
function buyer(q) {
  const tab = q.get('tab') || 'orders';
  const mine = S.orders.filter(o => o.buyer === BUYER);
  let body = '';
  if (tab === 'orders') body = (mine.some(o => ['Placed', 'Confirmed'].includes(o.status)) ? '<div class="alert xs">Demo tip: open the <a href="#/seller?tab=orders">Seller portal</a>, pick the maker, and accept your order. Then come back to watch it move.</div>' : '')
    + (mine.length ? mine.map(buyerOrder).join('') : empty('No orders yet.', '#/browse', 'Browse dishes'));
  if (tab === 'favs') body = S.favs.length ? `<div class="makers">${S.favs.map(maker).filter(Boolean).map(makerCard).join('')}</div>` : empty('Tap ♡ Save on a maker’s page to keep them here.', '#/browse', 'Find makers');
  if (tab === 'account') body = `<div class="panel"><div class="line"><span>Name</span><b>Demo buyer</b></div><div class="line"><span>Pickup area</span><b>Scarborough</b></div><div class="line"><span>Delivery address</span><b>123 Demo St, Toronto</b></div><div class="line"><span>Payment</span><b>Card ending 4242 (demo)</b></div><div class="line"><span>Notifications</span><b>Text me when it's ready</b></div></div>`;
  app(`<div class="wrap portal"><div class="phead"><div><span class="role">Buyer portal</span><h1>My NeighbourPlate</h1><p class="muted">Signed in as the demo buyer.</p></div><a class="btn primary" href="#/browse">Order food</a></div>
    ${tabs('buyer', tab, [['orders', `My orders (${mine.length})`], ['favs', 'Saved makers'], ['account', 'Account']])}${body}</div>`);
}
function buyerOrder(o) {
  const m = maker(o.maker), idx = STEPS.indexOf(o.status);
  return `<div class="panel order"><div class="ohead"><div><b>${o.id}</b> · ${esc(m.name)}<div class="xs muted">${fmtDate(o.ts)} · ${o.fulfil === 'delivery' ? '🚚 Delivery' : '🛍️ Pickup'}</div></div>${pill(o.status)}</div>
    <div class="xs">${itemsText(o)}</div>
    ${o.status === 'Cancelled' ? '' : `<ol class="timeline">${STEPS.map((s, k) => `<li class="${k <= idx ? 'done' : ''}">${s}</li>`).join('')}</ol>`}
    <div class="ofoot"><b>${money(orderTotal(o))}</b><span class="acts">
      ${o.status === 'Placed' ? `<button class="btn sm" data-act="cancelOrder" data-id="${o.id}">Cancel</button>` : ''}
      ${o.status === 'Ready' ? `<span class="xs">${o.fulfil === 'pickup' ? '📍 Pickup in ' + esc(m.area) + ', ' + esc(S.settings.pickup) : '🚚 Arriving on drop day'}</span>` : ''}
      ${o.status === 'Completed' ? `<button class="btn sm" data-act="reorder" data-id="${o.id}">Order again</button>` : ''}
    </span></div></div>`;
}

/* ---------- seller portal ---------- */
function seller(q) {
  const tab = q.get('tab') || 'dash';
  const approved = allMakers().filter(m => m.status === 'approved');
  if (!approved.some(m => m.id === S.sellerId)) S.sellerId = approved[0].id;
  const m = maker(S.sellerId);
  const orders = S.orders.filter(o => o.maker === m.id), items = allItems().filter(i => i.maker === m.id);
  const open = orders.filter(o => ['Placed', 'Confirmed', 'Ready'].includes(o.status));
  const newCount = orders.filter(o => o.status === 'Placed').length;
  const sales = orders.filter(o => o.status !== 'Cancelled').reduce((s, o) => s + orderSub(o), 0);
  const fee = sales * S.settings.commission / 100;
  let body = '';
  if (tab === 'dash') body = `<div class="stats">${stat('New orders', newCount, 'waiting for you')}${stat('Open orders', open.length)}${stat('Sales', money(sales))}${stat('Your payout', money(sales - fee), `after ${S.settings.commission}% fee`)}</div>
    ${dropBanner()}
    <div class="two"><div class="panel"><h3>To do</h3><ul class="clean">
      ${newCount ? `<li>🔔 ${newCount} new order${newCount > 1 ? 's' : ''} to accept. <a href="#/seller?tab=orders">Open orders</a></li>` : '<li>✅ No new orders waiting.</li>'}
      <li>📦 Cook and pack for ${esc(S.settings.pickup)}.</li>
      <li>💸 Payout goes to your bank the Monday after the drop (demo).</li>
      ${/missing/i.test(m.comp?.ins || '') ? '<li class="warn">⚠️ Upload your liability insurance. <a href="#/seller?tab=comp">Compliance</a></li>' : ''}
    </ul></div>
    <div class="panel"><h3>Best sellers</h3>${items.slice().sort((a, b) => b.sold - a.sold).slice(0, 4).map(i => `<div class="line"><span>${i.e} ${esc(i.n)}</span><b>${i.sold} sold</b></div>`).join('')}</div></div>`;
  if (tab === 'orders') body = orders.length ? `<div class="tablewrap"><table><thead><tr><th>Order</th><th>Customer</th><th>Items</th><th>Type</th><th>Total</th><th>Status</th><th>Action</th></tr></thead><tbody>
    ${orders.map(o => `<tr><td><b>${o.id}</b><div class="xs muted">${fmtDate(o.ts)}</div></td><td>${esc(o.buyer)}</td><td class="xs">${itemsText(o)}</td><td>${o.fulfil === 'delivery' ? '🚚 Delivery' : '🛍️ Pickup'}</td><td>${money(orderTotal(o))}</td><td>${pill(o.status)}</td><td><div class="acts">${sellerActions(o)}</div></td></tr>`).join('')}
    </tbody></table></div>` : empty('No orders yet this drop.', '#/seller?tab=listings', 'Check your dishes');
  if (tab === 'listings') body = `<p class="xs muted">Turn dishes on or off and set how many you can make this week.</p><div class="panel">${items.map(i => `<div class="lrow ${i.active === false || i.hidden ? 'off' : ''}"><span class="le">${i.e}</span>
      <div class="lmain"><b>${esc(i.n)}</b><div class="xs muted">${money(i.p)} · ${i.type} · ${i.sold} sold${i.hidden ? ' · <span class="warn">Hidden by admin</span>' : ''}${flagged(i) ? ' · <span class="warn">⚠️ Meals need an inspected kitchen</span>' : ''}</div></div>
      <span class="stepper sm"><button data-act="qty" data-id="${i.id}" data-d="-1" aria-label="Fewer">−</button><b>${i.left}</b><button data-act="qty" data-id="${i.id}" data-d="1" aria-label="More">+</button></span>
      <button class="toggle ${i.active === false ? '' : 'on'}" data-act="toggleItem" data-id="${i.id}">${i.active === false ? 'Off' : 'On'}</button></div>`).join('')}</div>
    <a class="btn primary" href="#/seller?tab=add">+ Add a dish</a>`;
  if (tab === 'add') body = addForm(m);
  if (tab === 'comp') { const c = m.comp || {}; const row = (l, v) => `<div class="line"><span>${l}</span><b class="${/missing|pending/i.test(v) ? 'warn' : 'ok'}">${esc(v)}</b></div>`;
    body = `<div class="panel"><h3>Compliance checklist</h3>${row('Food handler certificate', c.cert || 'Uploaded')}${row('Public health', c.health || 'Notified')}${row('Liability insurance', c.ins || 'Missing')}${row('Kitchen type', m.kitchen)}
      <p class="xs muted">Ontario home kitchens can sell low-risk foods (baked goods, sweets, pickles, sauces, dry snacks) after notifying public health. Meals, meat and dairy dishes must be made in an inspected kitchen.</p>
      <button class="btn sm" onclick="toast('Demo: this would open the upload screen')">Upload a document</button></div>`; }
  app(`<div class="wrap portal"><div class="phead"><div><span class="role">Seller portal</span><h1>${m.e} ${esc(m.name)}</h1><p class="muted">${cuisineName(m.cuisine)} · ${esc(m.area)} · ${kBadge(m)}</p></div>
    <label class="xs">Demo: switch maker<select id="sellerPick">${approved.map(x => `<option value="${x.id}" ${x.id === m.id ? 'selected' : ''}>${esc(x.name)}${S.orders.some(o => o.maker === x.id && o.status === 'Placed') ? ' 🔔' : ''}</option>`).join('')}</select></label></div>
    ${tabs('seller', tab, [['dash', 'Dashboard'], ['orders', 'Orders' + (newCount ? ` (${newCount})` : '')], ['listings', 'My dishes'], ['add', 'Add dish'], ['comp', 'Compliance']])}${body}</div>`);
  $('#sellerPick').onchange = e => { S.sellerId = e.target.value; save(); route(); };
  if (tab === 'add') bindAddForm(m);
}
function sellerActions(o) {
  const b = (s, l, c = '') => `<button class="btn sm ${c}" data-act="setStatus" data-id="${o.id}" data-s="${s}">${l}</button>`;
  if (o.status === 'Placed') return b('Confirmed', 'Accept', 'primary') + b('Cancelled', 'Decline');
  if (o.status === 'Confirmed') return b('Ready', 'Mark ready', 'primary');
  if (o.status === 'Ready') return b('Completed', o.fulfil === 'delivery' ? 'Delivered' : 'Picked up', 'primary');
  return '<span class="xs muted">Done</span>';
}
function addForm(m) {
  const icons = ['🍛', '🍗', '🥘', '🫓', '🍚', '🥟', '🍜', '🍪', '🍰', '🥖', '🫙', '🍬', '🥥', '🌶️'];
  return `<form class="panel form" id="addForm"><h3>Add a dish to this week's drop</h3>
    <label>Dish name<input name="n" required placeholder="e.g. Chicken kottu roti"></label>
    <div class="g2"><label>Type<select name="kind">${TYPES.map(t => `<option>${t}</option>`).join('')}</select></label><label>Icon<select name="icon">${icons.map(x => `<option>${x}</option>`).join('')}</select></label></div>
    <div class="g2"><label>Price ($)<input name="p" type="number" min="1" step="0.5" value="15" required></label><label>How many can you make?<input name="left" type="number" min="1" value="10" required></label></div>
    <label>Description<textarea name="desc" placeholder="What's in it and how it's served"></textarea></label>
    <label>Allergens<input name="all" placeholder="e.g. Wheat, dairy, tree nuts"></label>
    <div class="checks"><label><input type="checkbox" name="veg"> 🌱 Vegetarian</label><label><input type="checkbox" name="halal"> Halal</label>
      <label>Spice <select name="spice"><option value="0">None</option><option value="1">🌶️</option><option value="2">🌶️🌶️</option><option value="3">🌶️🌶️🌶️</option></select></label></div>
    <div id="kitchenWarn"></div><button class="btn primary">Publish dish</button></form>`;
}
function bindAddForm(m) {
  const f = $('#addForm'), kind = f.elements.kind;
  const check = () => {
    const bad = m.kitchen === 'Home kitchen' && kind.value === 'Meals';
    $('#kitchenWarn').innerHTML = bad ? `<div class="alert">⚠️ ${esc(m.name)} cooks in a home kitchen. Ontario only allows low-risk foods from home kitchens. Book the partner inspected kitchen to sell meals.</div>` : '';
    return !bad;
  };
  kind.onchange = check; check();
  f.onsubmit = e => {
    e.preventDefault();
    if (!check()) return toast('Meals need an inspected kitchen');
    const d = Object.fromEntries(new FormData(f));
    S.newItems.push({id: 'n' + Date.now(), maker: m.id, cuisine: m.cuisine, n: d.n, type: d.kind, p: +d.p, e: d.icon, veg: !!d.veg, halal: !!d.halal, spice: +d.spice, left: +d.left, sold: 0, desc: d.desc || '', all: d.all || 'None listed'});
    save(); toast('Published. It is now live in Browse.'); location.hash = '#/seller?tab=listings';
  };
}

/* ---------- admin portal ---------- */
function admin(q) {
  const tab = q.get('tab') || 'overview', O = S.orders, valid = O.filter(o => o.status !== 'Cancelled');
  const gmv = valid.reduce((s, o) => s + orderTotal(o), 0), rev = valid.reduce((s, o) => s + orderSub(o), 0) * S.settings.commission / 100;
  const pend = S.apps.filter(a => a.status === 'pending'), items = allItems(), flags = items.filter(i => flagged(i) && !i.hidden);
  let body = '';
  if (tab === 'overview') {
    const byC = {}; valid.forEach(o => { const c = maker(o.maker).cuisine; byC[c] = (byC[c] || 0) + orderSub(o); });
    const max = Math.max(1, ...Object.values(byC));
    body = `<div class="stats">${stat('Orders', valid.length)}${stat('Gross sales', money(gmv))}${stat('Platform revenue', money(rev), S.settings.commission + '% commission')}${stat('Average order', money(valid.length ? gmv / valid.length : 0))}${stat('Active makers', allMakers().filter(m => m.status === 'approved').length)}${stat('Applications', pend.length, 'waiting for review')}</div>
      ${flags.length ? `<div class="alert">⚠️ ${flags.length} listing${flags.length > 1 ? 's break' : ' breaks'} the home-kitchen rule. <a href="#/admin?tab=listings">Review</a></div>` : ''}
      ${pend.length ? `<div class="alert">📝 ${pend.length} new maker application${pend.length > 1 ? 's' : ''}. <a href="#/admin?tab=apps">Review</a></div>` : ''}
      <div class="two"><div class="panel"><h3>Sales by cuisine</h3>${Object.entries(byC).sort((a, b) => b[1] - a[1]).map(([c, v]) => `<div class="cbar"><span>${cuisineName(c)}</span><div><i style="width:${v / max * 100}%"></i></div><b>${money(v)}</b></div>`).join('')}</div>
      <div class="panel"><h3>Orders by status</h3>${[...STEPS, 'Cancelled'].map(s => `<div class="line"><span>${pill(s)}</span><b>${O.filter(o => o.status === s).length}</b></div>`).join('')}</div></div>`;
  }
  if (tab === 'orders') {
    const f = q.get('s') || 'All', list = f === 'All' ? O : O.filter(o => o.status === f);
    body = `<div class="chips">${['All', ...STEPS, 'Cancelled'].map(s => `<a class="chip sm ${s === f ? 'on' : ''}" href="#/admin?tab=orders&s=${s}">${s}</a>`).join('')}</div>
      <div class="tablewrap"><table><thead><tr><th>Order</th><th>Customer</th><th>Maker</th><th>Total</th><th>Our fee</th><th>Status</th><th></th></tr></thead><tbody>
      ${list.map(o => `<tr><td><b>${o.id}</b><div class="xs muted">${fmtDate(o.ts)}</div></td><td>${esc(o.buyer)}</td><td>${esc(maker(o.maker).name)}</td><td>${money(orderTotal(o))}</td><td>${o.status === 'Cancelled' ? '—' : money(orderSub(o) * S.settings.commission / 100)}</td><td>${pill(o.status)}</td>
        <td>${['Placed', 'Confirmed', 'Ready'].includes(o.status) ? `<button class="btn sm" data-act="adminCancel" data-id="${o.id}">Cancel &amp; refund</button>` : ''}</td></tr>`).join('') || '<tr><td colspan="7" class="muted">No orders.</td></tr>'}
      </tbody></table></div>`;
  }
  if (tab === 'makers') body = `<div class="tablewrap"><table><thead><tr><th>Maker</th><th>Cuisine</th><th>Kitchen</th><th>Orders</th><th>Status</th><th></th></tr></thead><tbody>
    ${allMakers().map(m => `<tr><td><b>${m.e} ${esc(m.name)}</b><div class="xs muted">${esc(m.area)}</div></td><td>${cuisineName(m.cuisine)}</td><td class="xs">${m.kitchen}</td><td>${O.filter(o => o.maker === m.id).length}</td><td>${pill(m.status === 'approved' ? 'Active' : 'Suspended')}</td>
      <td><button class="btn sm" data-act="toggleMaker" data-id="${m.id}">${m.status === 'approved' ? 'Suspend' : 'Reinstate'}</button></td></tr>`).join('')}</tbody></table></div>`;
  if (tab === 'apps') body = S.apps.length ? S.apps.map(a => {
    const ok = a.cert && a.health;
    return `<div class="panel app"><div class="ohead"><div><b>${esc(a.name)}</b><div class="xs muted">${cuisineName(a.cuisine)} · ${esc(a.area)} · ${a.kitchen}</div></div>${pill(a.status === 'pending' ? 'Pending' : a.status === 'approved' ? 'Approved' : 'Rejected')}</div>
      <p class="xs">Wants to sell: ${esc(a.sample)}</p>
      <div class="checks xs"><span class="${a.cert ? 'ok' : 'warn'}">${a.cert ? '✅' : '❌'} Food handler cert</span><span class="${a.health ? 'ok' : 'warn'}">${a.health ? '✅' : '❌'} Public health notified</span><span class="${a.ins ? 'ok' : 'warn'}">${a.ins ? '✅' : '❌'} Insurance</span></div>
      ${a.kitchen === 'Home kitchen' && /chicken|curry|biryani|meal|dal|rice|meat|fish/i.test(a.sample) ? '<div class="alert xs">⚠️ Home kitchen wants to sell meals. They will need the partner inspected kitchen for those.</div>' : ''}
      ${a.status === 'pending' ? `<div class="acts"><button class="btn sm primary" data-act="approveApp" data-id="${a.id}" ${ok ? '' : 'disabled'}>Approve</button><button class="btn sm" data-act="rejectApp" data-id="${a.id}">Reject</button>${ok ? '' : '<span class="xs warn">Can’t approve until the documents are in</span>'}</div>` : ''}</div>`;
  }).join('') : empty('No applications yet.', '#/sell', 'See the sign-up page');
  if (tab === 'listings') body = `<p class="xs muted">Rule check: home kitchens can't sell meals. Flagged dishes are shown first.</p><div class="panel">
    ${items.slice().sort((a, b) => flagged(b) - flagged(a)).map(i => { const m = maker(i.maker); return `<div class="lrow ${i.hidden ? 'off' : ''}"><span class="le">${i.e}</span>
      <div class="lmain"><b>${esc(i.n)}</b><div class="xs muted">${esc(m.name)} · ${money(i.p)} · ${i.type}${flagged(i) ? ' · <span class="warn">⚠️ Home kitchen + meal</span>' : ''}${i.active === false ? ' · off by maker' : ''}</div></div>
      <button class="btn sm" data-act="hideItem" data-id="${i.id}">${i.hidden ? 'Unhide' : 'Hide'}</button></div>`; }).join('')}</div>`;
  if (tab === 'settings') { const s = S.settings;
    body = `<form class="panel form" id="setForm"><h3>Marketplace settings</h3>
      <div class="g2"><label>Commission (%)<input name="commission" type="number" min="0" max="40" value="${s.commission}"></label><label>Delivery fee per maker ($)<input name="delivery" type="number" min="0" step="0.5" value="${s.delivery}"></label></div>
      <label>Order cutoff<input name="cutoff" value="${esc(s.cutoff)}"></label><label>Pickup and delivery window<input name="pickup" value="${esc(s.pickup)}"></label>
      <button class="btn primary">Save settings</button></form>`; }
  app(`<div class="wrap portal"><div class="phead"><div><span class="role">Admin portal</span><h1>🛠️ Marketplace admin</h1><p class="muted">What the owners see: orders, makers, rules and money.</p></div></div>
    ${tabs('admin', tab, [['overview', 'Overview'], ['orders', 'Orders'], ['makers', 'Makers'], ['apps', 'Applications' + (pend.length ? ` (${pend.length})` : '')], ['listings', 'Listings' + (flags.length ? ' ⚠️' : '')], ['settings', 'Settings']])}${body}</div>`);
  if (tab === 'settings') $('#setForm').onsubmit = e => { e.preventDefault(); const d = Object.fromEntries(new FormData(e.target)); S.settings = {commission: +d.commission, delivery: +d.delivery, cutoff: d.cutoff, pickup: d.pickup}; save(); toast('Settings saved'); };
}

/* ---------- item modal & cart ---------- */
function openItem(id) {
  const i = item(id), m = maker(i.maker); let q = 1;
  $('#modalCard').innerHTML = `<button class="x" data-close aria-label="Close">×</button><div class="mpic">${i.e}</div><h2 style="margin:0 0 4px">${esc(i.n)}</h2>
    <a href="#/maker/${m.id}" data-close>${esc(m.name)} · ${esc(m.area)}</a>
    <div class="badges" style="margin:10px 0"><span class="badge">${cuisineName(i.cuisine)}</span>${i.veg ? '<span class="badge g">🌱 Veg</span>' : ''}${i.halal ? '<span class="badge">Halal</span>' : ''}${spice(i.spice)}${kBadge(m)}</div>
    <p>${esc(i.desc)}</p>
    <p class="xs"><b>Allergens:</b> ${esc(i.all || 'None listed')}. ${m.kitchen === 'Home kitchen' ? 'Made in a home kitchen that may also handle other allergens.' : 'Made in an inspected commercial kitchen.'}</p>
    <p class="xs muted">${i.left} left this drop · ${i.sold} sold so far</p>
    <div class="row"><span class="stepper"><button data-mq="-1" aria-label="Less">−</button><b id="mq">1</b><button data-mq="1" aria-label="More">+</button></span>
      <button class="btn primary" id="madd" ${i.left ? '' : 'disabled'}>Add · <span id="mt">${money(i.p)}</span></button></div>`;
  $('#modal').classList.add('open');
  $$('#modalCard [data-mq]').forEach(b => b.onclick = () => { q = Math.min(i.left, Math.max(1, q + +b.dataset.mq)); $('#mq').textContent = q; $('#mt').textContent = money(i.p * q); });
  $('#madd').onclick = () => { addToCart(i.id, q); closeModal(); };
}
const closeModal = () => $('#modal').classList.remove('open');
function addToCart(id, q = 1) {
  const i = item(id), cur = S.cart[id] || 0;
  if (cur + q > i.left) return toast(`Only ${i.left} left`);
  S.cart[id] = cur + q; save(); toast('Added: ' + i.n);
}
const renderCartCount = () => { $('#cartCount').textContent = Object.values(S.cart).reduce((a, b) => a + b, 0); };
function cartGroups() {
  const g = {};
  Object.keys(S.cart).filter(k => S.cart[k] > 0 && item(k)).forEach(k => { const i = item(k); (g[i.maker] = g[i.maker] || []).push(i); });
  return g;
}
function renderCart() {
  const g = cartGroups(), n = Object.keys(g).length, fee = S.fulfil === 'delivery' ? S.settings.delivery : 0;
  const sub = Object.values(g).flat().reduce((s, i) => s + i.p * S.cart[i.id], 0);
  $('#cartBody').innerHTML = n ? Object.entries(g).map(([mid, its]) => `<div class="cgroup"><div class="xs muted">From <b>${esc(maker(mid).name)}</b></div>
    ${its.map(i => `<div class="line"><span>${i.e} ${esc(i.n)}</span><span class="stepper sm"><button data-cq="${i.id}" data-d="-1">−</button><b>${S.cart[i.id]}</b><button data-cq="${i.id}" data-d="1">+</button></span><b>${money(i.p * S.cart[i.id])}</b></div>`).join('')}</div>`).join('')
    : '<p class="muted">Your cart is empty.</p><a class="btn primary" href="#/browse" data-closecart>Browse dishes</a>';
  $('#cartFoot').innerHTML = n ? `<label><input type="radio" name="ful" value="pickup" ${S.fulfil === 'pickup' ? 'checked' : ''}> 🛍️ Pickup (free)</label>
    <label><input type="radio" name="ful" value="delivery" ${S.fulfil === 'delivery' ? 'checked' : ''}> 🚚 Delivery (${money(S.settings.delivery)} per maker)</label>
    <div class="sumrow"><span>Subtotal</span><b>${money(sub)}</b></div><div class="sumrow"><span>Delivery</span><b>${money(fee * n)}</b></div><div class="sumrow big"><span>Total</span><b>${money(sub + fee * n)}</b></div>
    ${n > 1 ? `<p class="xs muted">This becomes ${n} orders, one for each maker.</p>` : ''}
    <button class="btn primary full" id="checkout">Place pre-order</button><p class="xs muted center">Demo only. Nothing is charged.</p>` : '';
  $$('[name=ful]').forEach(r => r.onchange = () => { S.fulfil = r.value; save(); renderCart(); });
  if (n) $('#checkout').onclick = checkout;
}
function openCart() { renderCart(); $('#drawer').classList.add('open'); $('#overlay').classList.add('open'); }
function closeCart() { $('#drawer').classList.remove('open'); $('#overlay').classList.remove('open'); }
function checkout() {
  let num = nextNum(); const made = [];
  for (const [mid, its] of Object.entries(cartGroups())) {
    const lines = its.map(i => ({id: i.id, q: S.cart[i.id], p: i.p}));
    S.orders.unshift({id: 'NP-' + num++, buyer: BUYER, maker: mid, lines, fulfil: S.fulfil, fee: S.fulfil === 'delivery' ? S.settings.delivery : 0, status: 'Placed', ts: Date.now()});
    made.push('NP-' + (num - 1));
    lines.forEach(l => { const i = item(l.id); setItem(l.id, {left: i.left - l.q, sold: i.sold + l.q}); });
  }
  S.cart = {}; save(); closeCart(); toast('Pre-order placed: ' + made.join(', ')); location.hash = '#/buyer';
}
function restock(o) { o.lines.forEach(l => { const i = item(l.id); if (i) setItem(l.id, {left: i.left + l.q, sold: Math.max(0, i.sold - l.q)}); }); }

/* ---------- feedback poll ---------- */
function feedbackHTML() {
  const q = (t, opts) => `<div class="q" data-q="${t}"><p>${t}</p><div class="opts">${opts.map(o => `<button class="opt" type="button">${o}</button>`).join('')}</div></div>`;
  return `<div class="fb"><h2>Tell us what you think (30 seconds)</h2><p style="color:#e8d9c8;margin-top:0">This is an early idea. Your answers shape what gets built.</p>
    ${q('Would you order homemade food like this?', ['Yes, weekly', 'Sometimes', 'Probably not'])}
    ${q('What would you buy most?', ['Punjabi', 'Indian', 'Sri Lankan', 'Caribbean', 'Baked goods'])}
    ${q('Pickup or delivery?', ['Pickup is fine', 'Delivery only'])}
    ${q('Would you sell your own food here?', ['Yes', 'Maybe', 'No'])}
    <div class="q"><p>Anything else?</p><textarea id="fbText" placeholder="What would make you use it, or not?"></textarea></div>
    <button class="btn primary" id="fbSend" type="button">Send my feedback</button>
    <p class="xs" style="color:#cbbba8">Opens your phone's share menu so you can text your answers to whoever sent you this link.</p></div>`;
}
async function sendFeedback() {
  const lines = ['NeighbourPlate feedback:'];
  $$('.q[data-q]').forEach(q => { const on = $('.opt.on', q); lines.push('- ' + q.dataset.q + ' ' + (on ? on.textContent : '(skipped)')); });
  const t = $('#fbText').value.trim(); if (t) lines.push('- Other: ' + t);
  const text = lines.join('\n');
  try { if (navigator.share) { await navigator.share({text}); return; } } catch (e) { return; }
  try { await navigator.clipboard.writeText(text); toast('Copied. Paste it in a message to whoever sent you this link.'); } catch (e) { toast('Thanks! Send your answers to whoever shared this link.'); }
}

/* ---------- actions & routing ---------- */
const findOrder = id => S.orders.find(o => o.id === id);
const ACT = {
  setStatus: (id, el) => { const o = findOrder(id); o.status = el.dataset.s; if (o.status === 'Cancelled') restock(o); toast(`${o.id} is now ${o.status}`); },
  cancelOrder: id => { const o = findOrder(id); o.status = 'Cancelled'; restock(o); toast('Order cancelled'); },
  adminCancel: id => { const o = findOrder(id); o.status = 'Cancelled'; restock(o); toast('Cancelled and refunded (demo)'); },
  reorder: id => { findOrder(id).lines.forEach(l => { const i = item(l.id); if (i && isLive(i) && i.left >= l.q) S.cart[l.id] = (S.cart[l.id] || 0) + l.q; }); setTimeout(openCart, 50); },
  qty: (id, el) => { const i = item(id); setItem(id, {left: Math.max(0, i.left + +el.dataset.d)}); },
  toggleItem: id => { const i = item(id); setItem(id, {active: i.active === false}); },
  hideItem: id => { const i = item(id); setItem(id, {hidden: !i.hidden}); toast(i.hidden ? 'Listing visible again' : 'Listing hidden from buyers'); },
  toggleMaker: id => { const m = maker(id); S.makerStatus[id] = m.status === 'approved' ? 'suspended' : 'approved'; toast(m.name + (m.status === 'approved' ? ' suspended' : ' reinstated')); },
  approveApp: id => { const a = S.apps.find(a => a.id === id); a.status = 'approved';
    S.extraMakers.push({id: 'x' + a.id, name: a.name, area: a.area, cuisine: a.cuisine === 'other' ? 'bakery' : a.cuisine, kitchen: a.kitchen, rating: null, e: '🍲', bio: 'New on NeighbourPlate. Wants to sell: ' + a.sample, comp: {cert: 'Uploaded', health: 'Notified', ins: a.ins ? 'Active' : 'Missing'}});
    toast(a.name + ' approved. They can now add dishes in the Seller portal.'); },
  rejectApp: id => { S.apps.find(a => a.id === id).status = 'rejected'; toast('Application rejected'); },
  fav: id => { S.favs = S.favs.includes(id) ? S.favs.filter(x => x !== id) : S.favs.concat(id); toast(S.favs.includes(id) ? 'Saved to your makers' : 'Removed'); },
};

document.addEventListener('click', e => {
  const t = e.target;
  const act = t.closest('[data-act]');
  if (act) { e.preventDefault(); ACT[act.dataset.act](act.dataset.id, act); save(); route(true); return; }
  const cq = t.closest('[data-cq]');
  if (cq) { const k = cq.dataset.cq, i = item(k); S.cart[k] = Math.min(i.left, Math.max(0, S.cart[k] + +cq.dataset.d)); if (!S.cart[k]) delete S.cart[k]; save(); renderCart(); return; }
  const add = t.closest('[data-add]');
  if (add) { addToCart(add.dataset.add); return; }
  const opt = t.closest('.opt');
  if (opt) { $$('.opt', opt.parentNode).forEach(o => o.classList.remove('on')); opt.classList.add('on'); return; }
  if (t.closest('#fbSend')) { sendFeedback(); return; }
  if (t.closest('[data-close]') || t.id === 'modal') { closeModal(); return; }
  if (t.closest('[data-closecart]') || t.id === 'overlay') { closeCart(); return; }
  const it = t.closest('[data-item]');
  if (it && !t.closest('a,button')) openItem(it.dataset.item);
});
$('#cartOpen').onclick = openCart;
$('#cartClose').onclick = closeCart;
$('#resetDemo').onclick = () => { S = seed(); save(); route(); toast('Demo reset to the starting data'); };

function route(keepScroll) {
  const [path, qs] = (location.hash.slice(1) || '/').split('?');
  const parts = path.split('/').filter(Boolean), q = new URLSearchParams(qs || '');
  $$('.mainnav a, .bottomnav a').forEach(a => a.classList.toggle('on', a.getAttribute('href') === '#/' + (parts[0] || '')));
  const views = {browse, maker: () => makerView(parts[1]), buyer, seller, admin, sell};
  (views[parts[0]] || home)(q);
  if (keepScroll !== true) window.scrollTo(0, 0);
}
window.addEventListener('hashchange', () => route());
renderCartCount();
route();
