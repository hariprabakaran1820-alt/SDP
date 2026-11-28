const KEY = "farmer-direct-market-v5";
const CUR = "₹";
const COUNTRY_CODE = "91";   // added before 10-digit phone numbers
const OWNER_PHONE = "";      // optional: your own 10-digit number to also receive every order
const STAGES = ["Placed", "Packed", "Out for delivery", "Delivered"];
const VIEWS = [
  ["home", "Home"],
  ["farmer", "Farmer dashboard"],
  ["buyer", "Buyer dashboard"],
  ["calc", "Price calculator"],
  ["about", "About"],
  ["contact", "Contact"]
];
const CROPS = [
  // [name, emoji, type, typical price per kg]
  ["Tomato","🍅","Vegetables",30],["Potato","🥔","Vegetables",28],["Onion","🧅","Vegetables",35],["Carrot","🥕","Vegetables",40],
  ["Brinjal","🍆","Vegetables",32],["Cabbage","🥬","Vegetables",25],["Cauliflower","🥦","Vegetables",35],["Broccoli","🥦","Vegetables",80],
  ["Ladies finger","🌿","Vegetables",45],["Green chilli","🌶️","Vegetables",60],["Capsicum","🫑","Vegetables",70],["Cucumber","🥒","Vegetables",25],
  ["Pumpkin","🎃","Vegetables",20],["Bottle gourd","🥒","Vegetables",22],["Ridge gourd","🌿","Vegetables",40],["Bitter gourd","🌿","Vegetables",45],
  ["Snake gourd","🌿","Vegetables",35],["Beans","🫘","Vegetables",55],["Peas","🫛","Vegetables",70],["Beetroot","🌱","Vegetables",35],
  ["Radish","🌱","Vegetables",30],["Spinach","🥬","Vegetables",30],["Coriander leaves","🌿","Vegetables",40],["Curry leaves","🌿","Vegetables",60],
  ["Garlic","🧄","Vegetables",120],["Ginger","🫚","Vegetables",90],["Sweet potato","🍠","Vegetables",40],["Drumstick","🌿","Vegetables",60],
  ["Corn","🌽","Vegetables",25],["Mushroom","🍄","Vegetables",150],["Raw banana","🍌","Vegetables",30],["Tapioca","🌱","Vegetables",28],
  ["Banana","🍌","Fruits",45],["Apple","🍎","Fruits",150],["Mango","🥭","Fruits",90],["Orange","🍊","Fruits",70],["Sweet lime","🍋","Fruits",60],
  ["Lemon","🍋","Fruits",80],["Grapes","🍇","Fruits",80],["Watermelon","🍉","Fruits",20],["Muskmelon","🍈","Fruits",40],["Pineapple","🍍","Fruits",50],
  ["Papaya","🌱","Fruits",35],["Guava","🌱","Fruits",60],["Pomegranate","🌱","Fruits",130],["Sapota","🌱","Fruits",60],["Jackfruit","🌱","Fruits",40],
  ["Custard apple","🌱","Fruits",100],["Dragon fruit","🌱","Fruits",120],["Pear","🍐","Fruits",130],["Peach","🍑","Fruits",120],["Plum","🌱","Fruits",150],
  ["Strawberry","🍓","Fruits",200],["Cherry","🍒","Fruits",400],["Kiwi","🥝","Fruits",250],["Coconut","🥥","Fruits",35],["Lychee","🌱","Fruits",200],
  ["Fig","🌱","Fruits",250],["Dates","🌴","Fruits",300],
  ["Rice","🌾","Grains",50]
];
const CROP = n => CROPS.find(c => c[0].toLowerCase() === String(n).toLowerCase());
const em = n => (CROP(n) || [])[1] || "🌱";
const typeOf = n => (CROP(n) || [])[2] || "Other";

const esc = s => String(s).replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const uid = p => p + Math.random().toString(36).slice(2, 9);
const money = n => CUR + Number(n).toLocaleString(undefined, {maximumFractionDigits: 2});
const midOf = p => p.mid || Math.round(p.price * 1.3);
const savePct = p => Math.round((midOf(p) - p.price) / midOf(p) * 100);
const savedOf = o => Math.max(0, (o.mid || o.price) - o.price) * o.qty;
const val = id => document.getElementById(id).value.trim();
const fullPhone = p => COUNTRY_CODE + String(p).replace(/\D/g, "").slice(-10);

function seedProducts() {
  const out = [];
  CROPS.forEach((c, i) => {
    out.push({id: "s" + i, farmer: i % 2 ? "f1" : "f2", crop: c[0], qty: 60 + (i * 37) % 240, price: Math.round(c[3] * 0.78), mid: c[3], available: true});
    if (i % 3 === 0) out.push({id: "t" + i, farmer: i % 2 ? "f2" : "f1", crop: c[0], qty: 40 + (i * 53) % 160, price: Math.max(1, Math.round(c[3] * 0.78) - 1), mid: c[3], available: true});
  });
  return out;
}
function seed() {
  return {
    farmer: null,   // id of the farmer whose dashboard is open on this device
    buyer: null,    // {name, phone, address} remembered on this device
    farmers: [
      {id: "f1", name: "Ravi Kumar", phone: "9000000001", place: "Green Valley"},
      {id: "f2", name: "Meena Devi", phone: "9000000002", place: "Riverside"}
    ],
    products: seedProducts(),
    orders: [],
    messages: []
  };
}
function load() {
  try { const raw = localStorage.getItem(KEY); if (raw) { const d = JSON.parse(raw); d.messages = d.messages || []; return d; } } catch (e) {}
  return seed();
}
function save() { try { localStorage.setItem(KEY, JSON.stringify(db)); } catch (e) {} }

let db = load();
let flash = null;
let fTab = "overview";   // farmer dashboard tab
let bTab = "market";     // buyer dashboard tab
let selected = null;     // product chosen for ordering
let lastOrder = null;    // order just placed
let lookupPhone = null;  // phone typed in "My orders"

const go = v => { location.hash = v; };
const say = (text, err) => { flash = {text, err: !!err}; };
const prod = id => db.products.find(p => p.id === id);
const farmerName = id => (db.farmers.find(f => f.id === id) || {name: "Unknown"}).name;
const curFarmer = () => db.farmers.find(f => f.id === db.farmer) || null;

/* ---------- shell ---------- */
function render() {
  const view = VIEWS.some(v => v[0] === location.hash.slice(1)) ? location.hash.slice(1) : "home";
  document.getElementById("nav").innerHTML = VIEWS.map(v =>
    `<a href="#${v[0]}" class="${v[0] === view ? "on" : ""}" ${v[0] === view ? 'aria-current="page"' : ""}>${v[1]}</a>`).join("");
  const f = flash ? `<div class="msg ${flash.err ? "err" : ""}" role="status">${esc(flash.text)}</div>` : "";
  flash = null;
  const body = {home: vHome, farmer: vFarmer, buyer: vBuyer, calc: vCalc, about: vAbout, contact: vContact}[view]();
  document.getElementById("main").innerHTML = f + body;
  if (view === "buyer" && bTab === "market") drawMarket();
}
window.addEventListener("hashchange", render);
const tabs = (list, cur, fn) => `<div class="tabs" role="tablist">${list.map(t =>
  `<button class="${t[0] === cur ? "on" : ""}" role="tab" aria-selected="${t[0] === cur}" onclick="${fn}('${t[0]}')">${t[1]}</button>`).join("")}</div>`;

/* ---------- home ---------- */
function homeStats() {
  const live = db.products.filter(p => p.available && p.qty > 0);
  const avg = live.length ? Math.round(live.reduce((s, p) => s + savePct(p), 0) / live.length) : 0;
  const saved = db.orders.reduce((s, o) => s + savedOf(o), 0);
  return `<div class="stats">
    <div class="stat"><b>${new Set(live.map(p => p.crop)).size}</b><span>Crops available</span></div>
    <div class="stat"><b>${db.farmers.length}</b><span>Farmers selling direct</span></div>
    <div class="stat"><b>${avg}%</b><span>Average saving vs middlemen</span></div>
    <div class="stat"><b>${money(saved)}</b><span>Saved by buyers so far</span></div></div>`;
}
function vHome() {
  const low = {};
  db.products.filter(p => p.available && p.qty > 0).forEach(p => { if (!(p.crop in low) || p.price < low[p.crop].price) low[p.crop] = p; });
  const group = t => {
    const names = Object.keys(low).filter(c => typeOf(c) === t).sort();
    if (!names.length) return "";
    return `<h3 style="margin:22px 0 12px">${t}</h3><div class="cards small-cards">${names.map(c => `
      <article class="card" style="padding:12px"><h3 style="font-size:18px">${em(c)} ${esc(c)}</h3>
      <div class="price" style="font-size:20px">${money(low[c].price)}<span class="small muted"> per kg</span></div></article>`).join("")}</div>`;
  };
  return `
  <div class="panel hero">
    <h2>Fresh from farmers to customers</h2>
    <p class="sub" style="margin:0">Vegetables, fruits and grains straight from the farm. No middlemen, no sign-in, and every order tracked.</p>
  </div>
  ${homeStats()}
  <div class="roles">
    <div class="role"><h3>I am a farmer</h3><p>Set your own price, show buyers how much cheaper you are than middlemen, and manage orders.</p><button onclick="go('farmer')">Open farmer dashboard</button></div>
    <div class="role buyer"><h3>I am a buyer</h3><p>Compare farmer price with middlemen price, order, and follow your delivery.</p><button onclick="go('buyer')">Open buyer dashboard</button></div>
  </div>
  <h2>Our products</h2>
  <p class="sub">Best farmer price today for each crop.</p>
  ${group("Vegetables")}${group("Fruits")}${group("Grains")}${group("Other")}`;
}

/* ====================== FARMER DASHBOARD ====================== */
function vFarmer() {
  const f = curFarmer();
  if (!f) return `
  <h2>Farmer dashboard</h2>
  <p class="sub">Enter your details to open your dashboard. There is no password. Your phone number identifies you, so use the same number each time. Demo farmers: 9000000001 and 9000000002.</p>
  <form class="panel" onsubmit="return openFarmer(event)">
    <div class="grid">
      <div><label for="fn">Full name</label><input id="fn" required maxlength="60"></div>
      <div><label for="fp">Phone number</label><input id="fp" required pattern="[0-9]{10}" inputmode="numeric" title="10 digits"></div>
      <div><label for="fl">Village or town</label><input id="fl" required maxlength="60"></div>
    </div>
    <p><button type="submit">Open my dashboard</button></p>
  </form>`;
  const head = `<div class="dashhead"><div><h2>Farmer dashboard</h2><p class="sub" style="margin:0">${esc(f.name)}, ${esc(f.place)} · ${esc(f.phone)}</p></div>
    <button class="ghost" onclick="leaveFarmer()">Not you? Change farmer</button></div>`;
  const body = {overview: fOverview, crops: fCrops, orders: fOrders}[fTab](f);
  return head + tabs([["overview", "Overview"], ["crops", "My crops"], ["orders", "Orders"]], fTab, "setF") + body;
}
function setF(t) { fTab = t; render(); }
function openFarmer(e) {
  e.preventDefault();
  const phone = val("fp");
  let f = db.farmers.find(x => x.phone === phone);
  if (f) { f.name = val("fn"); f.place = val("fl"); }
  else { f = {id: uid("f"), name: val("fn"), phone, place: val("fl")}; db.farmers.push(f); }
  db.farmer = f.id; fTab = "overview"; save(); say(`Welcome, ${f.name}.`); render(); return false;
}
function leaveFarmer() { db.farmer = null; save(); render(); }

function fOverview(f) {
  const mine = db.orders.filter(o => o.farmer === f.id);
  const open = mine.filter(o => o.stage < 3).length;
  const earned = mine.filter(o => o.stage === 3).reduce((s, o) => s + o.qty * o.price, 0);
  const crops = db.products.filter(p => p.farmer === f.id);
  const recent = mine.slice(-3).reverse().map(o => `<tr><td>${esc(o.crop)} · ${o.qty} kg</td><td>${esc(o.buyerName)}</td><td>${STAGES[o.stage]}</td></tr>`).join("");
  return `
  <div class="stats">
    <div class="stat"><b>${crops.length}</b><span>Crops listed</span></div>
    <div class="stat"><b>${open}</b><span>Orders to handle</span></div>
    <div class="stat"><b>${mine.length - open}</b><span>Delivered orders</span></div>
    <div class="stat"><b>${money(earned)}</b><span>Earned from delivered orders</span></div>
  </div>
  <div class="panel"><h3 style="margin-bottom:10px">Latest orders</h3>
  ${recent ? `<div class="tablewrap"><table><thead><tr><th>Order</th><th>Buyer</th><th>Status</th></tr></thead><tbody>${recent}</tbody></table></div>` : `<p class="muted">No orders yet. Add crops in <a href="#farmer" onclick="setF('crops');return false">My crops</a> so buyers can find you.</p>`}</div>`;
}
function fCrops(f) {
  const mine = db.products.filter(p => p.farmer === f.id);
  const rows = mine.map(p => `
    <tr><td>${em(p.crop)} ${esc(p.crop)}</td><td>${p.qty} kg</td><td>${money(p.price)}/kg</td><td class="was">${money(midOf(p))}/kg</td>
    <td><span class="badge ${p.available && p.qty > 0 ? "" : "off"}">${p.available && p.qty > 0 ? "Available" : "Unavailable"}</span></td>
    <td><div class="row"><button class="ghost" onclick="toggleProd('${p.id}')">${p.available ? "Mark unavailable" : "Mark available"}</button>
    <button class="danger" onclick="delProd('${p.id}')">Remove</button></div></td></tr>`).join("");
  return `
  <form class="panel" onsubmit="return addProd(event)">
    <h3 style="margin-bottom:12px">Add a crop</h3>
    <div class="grid">
      <div><label for="pc">Crop name</label><input id="pc" list="croplist" required maxlength="40" placeholder="Pick or type a crop" onchange="suggestPrice()"><datalist id="croplist">${CROPS.map(c => `<option value="${c[0]}">${c[2]}</option>`).join("")}</datalist></div>
      <div><label for="pq">Quantity (kg)</label><input id="pq" type="number" min="1" step="1" required></div>
      <div><label for="pr">Farmer price per kg (${CUR})</label><input id="pr" type="number" min="0.5" step="0.5" required></div>
      <div><label for="pm">Middlemen price per kg (${CUR})</label><input id="pm" type="number" min="0.5" step="0.5" required></div>
      <div><label for="pa">Availability</label><select id="pa"><option value="1">Available now</option><option value="0">Not available yet</option></select></div>
    </div>
    <p><button type="submit">Add to my listings</button></p>
  </form>
  <div class="panel tablewrap">${mine.length ? `<table><thead><tr><th>Crop</th><th>Stock</th><th>Farmer price</th><th>Middlemen price</th><th>Status</th><th></th></tr></thead><tbody>${rows}</tbody></table>` : `<p class="muted">No crops listed yet. Use the form above to add your first one.</p>`}</div>`;
}
function suggestPrice() {
  const c = CROP(val("pc"));
  if (!c) return;
  const r = document.getElementById("pr"), m = document.getElementById("pm");
  if (!r.value) r.placeholder = "Suggested " + money(Math.round(c[3] * 0.78));
  if (!m.value) m.placeholder = "Market " + money(c[3]);
}
function addProd(e) {
  e.preventDefault();
  const crop = val("pc");
  if (+val("pm") <= +val("pr")) { say("The middlemen price must be higher than your farmer price, otherwise buyers save nothing.", true); render(); return false; }
  db.products.push({id: uid("p"), farmer: db.farmer, crop: (CROP(crop) || [crop.charAt(0).toUpperCase() + crop.slice(1).toLowerCase()])[0],
    qty: +val("pq"), price: +val("pr"), mid: +val("pm"), available: val("pa") === "1"});
  save(); say(`${crop} added to your listings.`); render(); return false;
}
function toggleProd(id) { const p = prod(id); p.available = !p.available; save(); render(); }
function delProd(id) {
  if (db.orders.some(o => o.product === id && o.stage < 3)) { say("This crop has open orders. Deliver them before removing it.", true); render(); return; }
  db.products = db.products.filter(p => p.id !== id); save(); say("Listing removed."); render();
}
function fOrders(f) {
  const mine = db.orders.filter(o => o.farmer === f.id).reverse();
  if (!mine.length) return `<div class="panel"><p class="muted">No orders yet. They appear here as soon as a buyer places one.</p></div>`;
  return mine.map(o => `
    <article class="panel order">
      <div class="row between"><h3>${em(o.crop)} ${esc(o.crop)}, ${o.qty} kg</h3><span class="small muted">Order ${o.id}</span></div>
      <div class="small muted">Buyer: ${esc(o.buyerName)}, ${esc(o.buyerPhone)} · ${esc(o.placedAt)}</div>
      ${stepper(o)}
      <div class="small">Total ${money(o.qty * o.price)} · ${esc(o.payment.method)} · ${o.payment.status}${o.payment.ref ? " (" + esc(o.payment.ref) + ")" : ""}</div>
      <div class="small muted">Deliver to: ${esc(o.address)}</div>
      <div class="row" style="margin-top:12px">
        ${o.stage < 3 ? `<button onclick="advance('${o.id}')">Mark as ${STAGES[o.stage + 1].toLowerCase()}</button>` : ""}
        <a class="btn ghost" target="_blank" rel="noopener" href="https://wa.me/${fullPhone(o.buyerPhone)}?text=${encodeURIComponent(`Hello ${o.buyerName}, your order ${o.id} (${o.crop}, ${o.qty} kg) is now: ${STAGES[o.stage]}.`)}">Tell buyer on WhatsApp</a>
      </div>
    </article>`).join("");
}
function advance(id) {
  const o = db.orders.find(x => x.id === id);
  if (o && o.stage < 3) {
    o.stage++;
    if (o.stage === 3 && o.payment.status === "Pay on delivery") o.payment.status = "Paid on delivery";
    save(); say(`Order ${id} is now: ${STAGES[o.stage]}.`);
  }
  render();
}
function stepper(o) {
  return `<ol class="steps" aria-label="Delivery status">${STAGES.map((s, i) => `<li class="${i < o.stage ? "done" : i === o.stage ? "now done" : ""}">${s}</li>`).join("")}</ol>`;
}

/* ====================== BUYER DASHBOARD ====================== */
function vBuyer() {
  const b = db.buyer;
  const head = `<div class="dashhead"><div><h2>Buyer dashboard</h2><p class="sub" style="margin:0">${b ? esc(b.name) + " · " + esc(b.phone) : "No sign-in needed. Browse freely and enter your details when you order."}</p></div>
    ${b ? `<button class="ghost" onclick="leaveBuyer()">Not you? Clear my details</button>` : ""}</div>`;
  const body = {market: bMarket, order: bOrder, orders: bOrders}[bTab]();
  return `<div class="buyerdash">${head}${tabs([["market", "Marketplace"], ["order", "Place order"], ["orders", "My orders"]], bTab, "setB")}${body}</div>`;
}
function setB(t) { bTab = t; render(); }
function leaveBuyer() { db.buyer = null; lookupPhone = null; save(); render(); }

/* --- marketplace --- */
function bMarket() {
  const crops = [...new Set(db.products.map(p => p.crop))].sort();
  return `
  <div id="board"></div>
  <div class="panel">
    <div class="grid">
      <div><label for="ms">Search crop or farmer</label><input id="ms" oninput="drawMarket()" placeholder="Type to filter"></div>
      <div><label for="mt">Category</label><select id="mt" onchange="drawMarket()"><option value="">Vegetables, fruits and grains</option><option>Vegetables</option><option>Fruits</option><option>Grains</option></select></div>
      <div><label for="mc">Crop</label><select id="mc" onchange="drawMarket()"><option value="">All crops</option>${crops.map(c => `<option>${esc(c)}</option>`).join("")}</select></div>
      <div><label for="mo">Sort by</label><select id="mo" onchange="drawMarket()"><option value="price">Lowest price</option><option value="saving">Biggest saving</option><option value="qty">Most stock</option><option value="crop">Crop name</option></select></div>
    </div>
  </div>
  <div class="cards" id="results"></div>`;
}
function drawMarket() {
  const live = db.products.filter(p => p.available && p.qty > 0);
  const low = {};
  live.forEach(p => { if (!(p.crop in low) || p.price < low[p.crop]) low[p.crop] = p.price; });
  document.getElementById("board").innerHTML = Object.keys(low).length
    ? `<div class="board"><h3>Today's lowest prices</h3><ul>${Object.keys(low).sort().map(c => `<li><span>${em(c)} ${esc(c)}</span><strong>${money(low[c])}/kg</strong></li>`).join("")}</ul></div>` : "";
  const q = val("ms").toLowerCase(), c = val("mc"), t = val("mt"), o = val("mo");
  const list = live.filter(p => (!c || p.crop === c) && (!t || typeOf(p.crop) === t) && (!q || (p.crop + " " + farmerName(p.farmer)).toLowerCase().includes(q)));
  list.sort((a, b) => o === "saving" ? savePct(b) - savePct(a) : o === "qty" ? b.qty - a.qty : o === "crop" ? a.crop.localeCompare(b.crop) : a.price - b.price);
  document.getElementById("results").innerHTML = list.length ? list.map(p => {
    const fm = db.farmers.find(x => x.id === p.farmer);
    const cheapest = p.price === low[p.crop] && live.filter(x => x.crop === p.crop).length > 1;
    return `<article class="card"><h3>${em(p.crop)} ${esc(p.crop)}</h3>
      <div class="price">${money(p.price)}<span class="small muted"> per kg</span></div>
      <div class="small">Middlemen price <span class="was">${money(midOf(p))}</span> <span class="save">Save ${savePct(p)}%</span></div>
      <div>${p.qty} kg in stock ${cheapest ? '<span class="badge">Lowest price</span>' : ""}</div>
      <div class="small muted">${esc(fm ? fm.name : "")}${fm ? ", " + esc(fm.place) : ""}</div>
      <div class="row"><button onclick="choose('${p.id}')">Order this</button></div></article>`;
  }).join("") : `<p class="muted">No crops match. Clear the search or pick another crop.</p>`;
}
function choose(id) { selected = id; bTab = "order"; render(); window.scrollTo(0, 0); }

/* --- order & payment --- */
function bOrder() {
  const p = selected && prod(selected);
  if (!p || !p.available || p.qty < 1) return `<div class="panel"><h3>Choose a crop first</h3><p class="sub" style="margin:8px 0 0">Pick a crop in the <a href="#buyer" onclick="setB('market');return false">Marketplace</a> and press Order this.</p></div>`;
  const b = db.buyer || {name: "", phone: "", whatsapp: "", address: ""};
  return `
  <form class="panel" onsubmit="return placeOrder(event)">
    <h3 style="margin-bottom:4px">Order ${em(p.crop)} ${esc(p.crop)}</h3>
    <p class="sub">Farmer price ${money(p.price)}/kg from ${esc(farmerName(p.farmer))} (middlemen ${money(midOf(p))}/kg, you save ${savePct(p)}%). ${p.qty} kg available.</p>
    <div class="grid">
      <div><label for="on">Your name</label><input id="on" required maxlength="60" value="${esc(b.name)}"></div>
      <div><label for="op">Your phone number</label><input id="op" required pattern="[0-9]{10}" inputmode="numeric" title="10 digits" value="${esc(b.phone)}"></div>
      <div><label for="ow">WhatsApp number for the bill</label><input id="ow" required pattern="[0-9]{10}" inputmode="numeric" title="10 digits" value="${esc(b.whatsapp || b.phone)}"></div>
      <div><label for="oa">Delivery address</label><input id="oa" required maxlength="120" value="${esc(b.address)}"></div>
      <div><label for="oq">Quantity (kg)</label><input id="oq" type="number" min="1" max="${p.qty}" step="1" value="1" required oninput="total()"></div>
      <div><label for="om">Payment method</label><select id="om" onchange="payChange()"><option>UPI</option><option>Card</option><option>Bank transfer</option><option>Cash on delivery</option></select></div>
      <div id="orw"><label for="or">Payment reference</label><input id="or" maxlength="40" placeholder="Transaction ID" required></div>
    </div>
    <p><strong id="ot">Total: ${money(p.price)}</strong></p>
    <p><button type="submit">Place order</button></p>
  </form>`;
}
function total() { const p = prod(selected), q = +val("oq") || 0; document.getElementById("ot").textContent = "Total: " + money(q * p.price) + "  ·  You save " + money(q * (midOf(p) - p.price)); }
function payChange() {
  const cod = val("om") === "Cash on delivery";
  document.getElementById("orw").style.display = cod ? "none" : ""; document.getElementById("or").required = !cod;
}
function placeOrder(e) {
  e.preventDefault();
  const p = prod(selected), q = +val("oq");
  if (q < 1 || q > p.qty) { say(`Only ${p.qty} kg is available. Lower the quantity.`, true); render(); return false; }
  const method = val("om"), cod = method === "Cash on delivery";
  db.buyer = {name: val("on"), phone: val("op"), whatsapp: val("ow"), address: val("oa")};
  const o = {id: "FDM" + (1001 + db.orders.length), product: p.id, crop: p.crop, farmer: p.farmer, buyerName: db.buyer.name, buyerPhone: db.buyer.phone, whatsapp: db.buyer.whatsapp,
    qty: q, price: p.price, mid: midOf(p), address: db.buyer.address,
    payment: {method, ref: cod ? "" : val("or"), status: cod ? "Pay on delivery" : "Paid"}, stage: 0, placedAt: new Date().toLocaleString()};
  db.orders.push(o); p.qty -= q; if (p.qty === 0) p.available = false;
  lastOrder = o.id; lookupPhone = db.buyer.phone; selected = null; bTab = "orders"; save();
  say("Thank you for ordering! 😊 Your bill is ready. Send it to your WhatsApp and send the order to the farmer."); render(); window.scrollTo(0, 0);
  return false;
}

/* --- my orders & tracking --- */
function orderText(o) {
  return `New order ${o.id}\n${o.crop}: ${o.qty} kg at ${money(o.price)}/kg\nTotal: ${money(o.qty * o.price)}\nPayment: ${o.payment.method} (${o.payment.status})${o.payment.ref ? ", ref " + o.payment.ref : ""}\nBuyer: ${o.buyerName}, ${o.buyerPhone}\nDeliver to: ${o.address}`;
}
function billText(o) {
  const f = db.farmers.find(x => x.id === o.farmer) || {name: "", phone: ""};
  return `*Farmer Direct Market: BILL*\nOrder No: ${o.id}\nDate: ${o.placedAt}\n\nCustomer: ${o.buyerName} (${o.buyerPhone})\nFarmer: ${f.name} (${f.phone})\n\nItem: ${o.crop}\nQuantity: ${o.qty} kg\nRate: ${money(o.price)}/kg\n*Total: ${money(o.qty * o.price)}*${savedOf(o) ? "\nYou saved " + money(savedOf(o)) + " compared with middlemen prices" : ""}\n\nPayment: ${o.payment.method} (${o.payment.status})${o.payment.ref ? "\nReference: " + o.payment.ref : ""}\nDeliver to: ${o.address}\n\nThank you for ordering! 😊\n_Reduce middlemen, increase farmer income._`;
}
function billHtml(o) {
  const f = db.farmers.find(x => x.id === o.farmer) || {name: "", phone: ""};
  const wa = `https://wa.me/${fullPhone(o.whatsapp || o.buyerPhone)}?text=${encodeURIComponent(billText(o))}`;
  return `<div class="panel bill">
    <div class="row between"><h3>🌾 Farmer Direct Market</h3><strong>Order No: ${esc(o.id)}</strong></div>
    <p class="small muted" style="margin:6px 0 12px">${esc(o.placedAt)}</p>
    <div class="grid small" style="margin-bottom:12px">
      <div><strong>Customer</strong><br>${esc(o.buyerName)}<br>${esc(o.buyerPhone)}<br>${esc(o.address)}</div>
      <div><strong>Farmer</strong><br>${esc(f.name)}<br>${esc(f.phone)}</div>
    </div>
    <div class="tablewrap"><table><thead><tr><th>Item</th><th>Qty</th><th>Rate</th><th>Amount</th></tr></thead><tbody>
      <tr><td>${em(o.crop)} ${esc(o.crop)}</td><td>${o.qty} kg</td><td>${money(o.price)}/kg</td><td>${money(o.qty * o.price)}</td></tr>
      <tr class="total"><td colspan="3">Total</td><td>${money(o.qty * o.price)}</td></tr></tbody></table></div>
    <p class="small">Payment: ${esc(o.payment.method)} · ${o.payment.status}${o.payment.ref ? " (" + esc(o.payment.ref) + ")" : ""}</p>
    ${savedOf(o) ? `<p class="small" style="color:var(--field);font-weight:600">You saved ${money(savedOf(o))} compared with middlemen prices.</p>` : ""}
    <p style="text-align:center;margin:18px 0 6px;font:700 22px 'Bricolage Grotesque',sans-serif;color:var(--field)">Thank you for ordering! 😊</p>
    <p style="text-align:center;margin:0 0 16px" class="muted"><em>Reduce middlemen, increase farmer income.</em></p>
    <div class="row noprint">
      <a class="btn" target="_blank" rel="noopener" href="${wa}">Send bill to my WhatsApp (${esc(o.whatsapp || o.buyerPhone)})</a>
      <button class="ghost" onclick="window.print()">Print or save as PDF</button>
    </div></div>`;
}
function showBill(id) { lastOrder = id; render(); window.scrollTo(0, 0); }
function notifyButtons(o) {
  const t = encodeURIComponent(orderText(o));
  const f = db.farmers.find(x => x.id === o.farmer), links = [];
  if (f) {
    links.push(`<a class="btn" target="_blank" rel="noopener" href="https://wa.me/${fullPhone(f.phone)}?text=${t}">WhatsApp ${esc(f.name)}</a>`);
    links.push(`<a class="btn ghost" href="sms:+${fullPhone(f.phone)}?body=${t}">SMS ${esc(f.name)}</a>`);
  }
  if (OWNER_PHONE) links.push(`<a class="btn ghost" target="_blank" rel="noopener" href="https://wa.me/${fullPhone(OWNER_PHONE)}?text=${t}">WhatsApp project owner</a>`);
  return `<div class="row">${links.join("")}</div>`;
}
function bOrders() {
  const phone = lookupPhone || (db.buyer ? db.buyer.phone : "");
  const finder = `<form class="panel" onsubmit="return findOrders(event)">
    <div class="row" style="align-items:flex-end"><div style="flex:1;min-width:220px"><label for="lp">Your phone number</label><input id="lp" required pattern="[0-9]{10}" inputmode="numeric" title="10 digits" value="${esc(phone)}"></div>
    <button type="submit">Show my orders</button></div></form>`;
  if (!phone) return finder + `<p class="muted">Enter the phone number you used when ordering.</p>`;
  const mine = db.orders.filter(o => o.buyerPhone === phone).reverse();
  const fresh = mine.find(o => o.id === lastOrder);
  const saved = mine.reduce((s, o) => s + savedOf(o), 0);
  const stats = `<div class="stats noprint">
    <div class="stat"><b>${mine.length}</b><span>Total orders</span></div>
    <div class="stat"><b>${mine.filter(o => o.stage < 3).length}</b><span>On the way</span></div>
    <div class="stat"><b>${mine.filter(o => o.stage === 3).length}</b><span>Delivered</span></div>
    <div class="stat"><b>${money(saved)}</b><span>You saved vs middlemen</span></div></div>`;
  const send = fresh ? billHtml(fresh) + `<div class="panel noprint"><h3>Send order ${fresh.id} to the farmer</h3><p class="small muted">Your phone opens WhatsApp or SMS with the order details ready. Press send there to deliver it.</p>${notifyButtons(fresh)}</div>` : "";
  const cards = mine.map(o => `
    <article class="panel order noprint">
      <div class="row between"><h3>${em(o.crop)} ${esc(o.crop)}, ${o.qty} kg</h3><span class="small muted">Order ${o.id}</span></div>
      <div class="small muted">Farmer: ${esc(farmerName(o.farmer))} · ${esc(o.placedAt)}</div>
      ${stepper(o)}
      <div class="small">Total ${money(o.qty * o.price)} · ${esc(o.payment.method)} · ${o.payment.status}${o.payment.ref ? " (" + esc(o.payment.ref) + ")" : ""}</div>
      <div class="small muted" style="margin-bottom:10px">Deliver to: ${esc(o.address)}</div>
      <div class="row noprint"><button class="ghost" onclick="showBill('${o.id}')">View bill</button></div>
      <div class="noprint" style="margin-top:10px">${notifyButtons(o)}</div>
    </article>`).join("");
  return `<div class="noprint">${finder}</div>` + send + (mine.length ? stats + cards : `<div class="panel"><p class="muted">No orders found for this number. Check the digits or start in the <a href="#buyer" onclick="setB('market');return false">Marketplace</a>.</p></div>`);
}
function findOrders(e) { e.preventDefault(); lookupPhone = val("lp"); lastOrder = null; render(); return false; }

/* ---------- calculator, about, contact ---------- */
function vCalc() {
  return `
  <h2>Price comparison calculator</h2>
  <p class="sub">Enter the farmer's price and the usual market price to see what you save.</p>
  <div class="panel">
    <div class="grid">
      <div><label for="cf">Farmer price (${CUR} per kg)</label><input id="cf" type="number" min="0" step="0.5" oninput="calc()"></div>
      <div><label for="cm">Market price (${CUR} per kg)</label><input id="cm" type="number" min="0" step="0.5" oninput="calc()"></div>
      <div><label for="cq">Quantity (kg)</label><input id="cq" type="number" min="1" step="1" value="1" oninput="calc()"></div>
    </div>
    <h3 id="cr" style="margin-top:18px">Your savings will appear here.</h3>
  </div>`;
}
function calc() {
  const f = parseFloat(val("cf")), m = parseFloat(val("cm")), q = parseFloat(val("cq")) || 0;
  const out = document.getElementById("cr");
  if (isNaN(f) || isNaN(m)) { out.textContent = "Your savings will appear here."; return; }
  const save = (m - f) * q;
  out.textContent = save >= 0
    ? `You save ${money(save)} (${m ? ((m - f) / m * 100).toFixed(1) : 0}% less than the market) on ${q} kg.`
    : `The farmer price is ${money(-save)} higher than the market price for ${q} kg.`;
}
function vAbout() {
  return `
  <h2>About our project</h2>
  <div class="panel">
    <p>Farmer Direct Market connects farmers directly with customers. It reduces middlemen, improves farmer earnings and helps customers buy fresh produce at fair prices.</p>
    <p>Farmers and buyers each have their own dashboard, covering registration, product listing, the marketplace, order and payment, and delivery tracking.</p>
    <h3>Our team: Quantum Minds</h3>
    <p class="muted" style="margin:4px 0 0">Students of SKCET</p>
    <div class="team">
      <div class="member"><b>Divyasri S</b><span class="small muted">Team member</span></div>
      <div class="member"><b>Hari Prabakaran S</b><span class="small muted">Team member</span></div>
      <div class="member"><b>Ishaanath Gokul I</b><span class="small muted">Team member</span></div>
    </div>
  </div>`;
}
function vContact() {
  return `
  <h2>Contact us</h2>
  <p class="sub">Send a question or suggestion to the team.</p>
  <form class="panel" onsubmit="return sendMsg(event)">
    <div class="grid">
      <div><label for="kn">Your name</label><input id="kn" required maxlength="60"></div>
      <div><label for="ke">Email or phone</label><input id="ke" required maxlength="80"></div>
    </div>
    <p><label for="kt">Message</label><textarea id="kt" required rows="4" maxlength="500"></textarea></p>
    <p><button type="submit">Send message</button></p>
  </form>`;
}
function sendMsg(e) {
  e.preventDefault();
  db.messages.push({name: val("kn"), contact: val("ke"), text: val("kt"), at: new Date().toLocaleString()});
  save(); say("Message sent. The team will get back to you."); render(); return false;
}

render();
