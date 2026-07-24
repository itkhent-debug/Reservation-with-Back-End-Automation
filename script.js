/* ---------------- DATA ---------------- */
const restaurants = [
  {name:"Casa Ember", cuisine:"Spanish", rating:4.9, avgCost:1450, loc:"Downtown", desc:"Live-fire cooking and a sherry list twelve pages deep.", hue:12, img:"images/casa_ember.png"},
  {name:"Kirei Noodle Bar", cuisine:"Japanese", rating:4.7, avgCost:650, loc:"Riverside", desc:"Hand-pulled ramen, six broths, no reservations after 9.", hue:200, img:"images/kirei.png"},
  {name:"The Marrow", cuisine:"Steakhouse", rating:4.8, avgCost:2200, loc:"Uptown", desc:"Dry-aged cuts and a single dessert worth the splurge.", hue:20, img:"images/the_marrow.png"},
  {name:"Verde", cuisine:"Italian", rating:4.6, avgCost:780, loc:"Old Town", desc:"Family-run trattoria, fresh pasta rolled to order.", hue:100, img:"images/verde.png"},
  {name:"Saffron & Salt", cuisine:"Indian", rating:4.5, avgCost:620, loc:"Midtown", desc:"Tandoor classics with a rotating regional tasting menu.", hue:35, img:"images/saffron_salt.png"},
  {name:"Nomo", cuisine:"Korean", rating:4.4, avgCost:900, loc:"Eastside", desc:"Late-night BBQ, karaoke booths, soju flights.", hue:340, img:"images/nomo.png"},
  {name:"Bistrot Lune", cuisine:"French", rating:4.9, avgCost:2600, loc:"Harbor District", desc:"Candlelit and quiet — the anniversary spot in town.", hue:280, img:"images/briston lune.png"},
  {name:"Taqueria Onda", cuisine:"Mexican", rating:4.3, avgCost:380, loc:"Southside", desc:"Handmade tortillas, a salsa bar people write reviews about.", hue:15, img:"images/taqueria_onda.png"},
  {name:"Petra Table", cuisine:"Mediterranean", rating:4.6, avgCost:1150, loc:"Downtown", desc:"Mezze-forward menu built for sharing, rooftop seating.", hue:45, img:"images/petra.png"},
];

const events = [
  {name:"Fermentation Supper Club", date:"Aug 2, 2026", venue:"Casa Ember", price:"₱4,500", img:"images/soon.webp"},
  {name:"Late Harvest Wine Dinner", date:"Aug 9, 2026", venue:"Bistrot Lune", price:"₱7,200", img:"images/soon.webp"},
  {name:"Street Noodle Night Market", date:"Aug 15, 2026", venue:"Kirei Noodle Bar", price:"₱1,600", img:"images/soon.webp"},
  {name:"Fire & Smoke Tasting", date:"Aug 22, 2026", venue:"The Marrow", price:"₱5,800", img:"images/soon.webp"},
  {name:"Sunday Pasta Lab", date:"Aug 30, 2026", venue:"Verde", price:"₱2,900", img:"images/soon.webp"},
  {name:"Spice Route Pop-up", date:"Sep 6, 2026", venue:"Saffron & Salt", price:"₱3,400", img:"images/soon.webp"},
];

/* ---------------- helpers ---------------- */
function hashStr(s){ let h=0; for(let i=0;i<s.length;i++){ h = (h*31 + s.charCodeAt(i)) >>> 0; } return h; }

function starSVG(filled, half){
  const color = filled ? "var(--gold)" : "rgba(201,162,75,0.25)";
  if(half){
    return `<svg viewBox="0 0 24 24"><defs><linearGradient id="halfgrad"><stop offset="50%" stop-color="var(--gold)"/><stop offset="50%" stop-color="rgba(201,162,75,0.25)"/></linearGradient></defs><path fill="url(#halfgrad)" d="M12 2.5l2.9 6.2 6.7.8-5 4.6 1.4 6.6L12 17.6l-6 3.1 1.4-6.6-5-4.6 6.7-.8z"/></svg>`;
  }
  return `<svg viewBox="0 0 24 24" fill="${color}"><path d="M12 2.5l2.9 6.2 6.7.8-5 4.6 1.4 6.6L12 17.6l-6 3.1 1.4-6.6-5-4.6 6.7-.8z"/></svg>`;
}

function ratingRow(rating){
  const full = Math.floor(rating);
  const hasHalf = rating - full >= 0.5;
  let html = '<div class="rating">';
  for(let i=0;i<5;i++){
    if(i<full) html += starSVG(true, false);
    else if(i===full && hasHalf) html += starSVG(false, true);
    else html += starSVG(false, false);
  }
  html += `<span>${rating.toFixed(1)}</span></div>`;
  return html;
}

/* generative "poster" art — unique per string seed, procedural, not a stock photo */
function posterSVG(seed, w, h){
  const n = hashStr(seed);
  const hue = n % 360;
  const hue2 = (hue + 40 + (n>>3)%60) % 360;
  const shapes = [];
  const shapeCount = 4 + (n % 4);
  for(let i=0;i<shapeCount;i++){
    const rx = ((n >> (i*3)) % 100) / 100;
    const ry = ((n >> (i*5)) % 100) / 100;
    const r = 20 + ((n >> (i*2)) % 60);
    const kind = i % 3;
    const cx = rx * w, cy = ry * h;
    const fillHue = i % 2 === 0 ? hue : hue2;
    const opacity = 0.35 + ((n>>(i+1))%40)/100;
    if(kind===0){
      shapes.push(`<circle cx="${cx}" cy="${cy}" r="${r}" fill="hsl(${fillHue},55%,45%)" opacity="${opacity}"/>`);
    } else if(kind===1){
      shapes.push(`<rect x="${cx-r/2}" y="${cy-r/2}" width="${r}" height="${r}" fill="hsl(${fillHue},50%,40%)" opacity="${opacity}" transform="rotate(${n%360} ${cx} ${cy})"/>`);
    } else {
      shapes.push(`<line x1="0" y1="${cy}" x2="${w}" y2="${(cy + r) % h}" stroke="hsl(${fillHue},60%,55%)" stroke-width="${2 + (n%6)}" opacity="${opacity*0.8}"/>`);
    }
  }
  return `<svg viewBox="0 0 ${w} ${h}" width="100%" height="100%" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg">
    <rect width="${w}" height="${h}" fill="hsl(${hue},30%,14%)"/>
    ${shapes.join("")}
  </svg>`;
}

/* ---------------- render restaurants ---------------- */
function populateCuisineOptions(){
  const sel = document.getElementById('cuisineSelect');
  const cuisines = [...new Set(restaurants.map(r=>r.cuisine))].sort();
  cuisines.forEach(c=>{
    const opt = document.createElement('option');
    opt.value = c; opt.textContent = c;
    sel.appendChild(opt);
  });
}

function renderRestaurants(){
  const sort = document.getElementById('sortSelect').value;
  const cuisine = document.getElementById('cuisineSelect').value;
  const budgetRaw = document.getElementById('budgetInput').value;
  const budget = budgetRaw ? parseFloat(budgetRaw) : null;
  const search = document.getElementById('searchInput').value.trim().toLowerCase();

  let list = restaurants.filter(r=>{
    if(cuisine!=='all' && r.cuisine!==cuisine) return false;
    if(budget!==null && !isNaN(budget) && r.avgCost > budget) return false;
    if(search && !r.name.toLowerCase().includes(search) && !r.cuisine.toLowerCase().includes(search)) return false;
    return true;
  });

  list = list.slice().sort((a,b)=>{
    switch(sort){
      case 'rating-desc': return b.rating - a.rating;
      case 'rating-asc': return a.rating - b.rating;
      case 'price-asc': return a.avgCost - b.avgCost;
      case 'price-desc': return b.avgCost - a.avgCost;
      case 'name': return a.name.localeCompare(b.name);
    }
  });

  const grid = document.getElementById('restaurantGrid');
  if(list.length===0){
    grid.innerHTML = `<p style="color:var(--parchment-dim)">No restaurants match your budget or filters.</p>`;
    return;
  }
  grid.innerHTML = list.map(r=>`
    <div class="card">
      <div class="card-art">${r.img ? `<img src="${r.img}" alt="${r.name}" loading="lazy">` : posterSVG(r.name+'-art', 400, 200)}</div>
      <div class="card-body">
        <div class="card-top">
          <h3>${r.name}</h3>
          <span class="price">₱${r.avgCost.toLocaleString()} / person</span>
        </div>
        <div class="cuisine">${r.cuisine}</div>
        ${ratingRow(r.rating)}
        <div class="desc">${r.desc}</div>
        <div class="card-foot">
          <span class="loc">${r.loc}</span>
          <button class="reserve-btn" onclick="openModal('${r.name.replace(/'/g,"")}')">Reserve</button>
        </div>
      </div>
    </div>
  `).join('');
}

/* ---------------- render events ---------------- */
function renderEvents(){
  const grid = document.getElementById('eventGrid');
  grid.innerHTML = events.map(e=>`
    <div class="event-card">
      <div class="event-art">${e.img ? `<img src="${e.img}" alt="${e.name}" loading="lazy">` : posterSVG(e.name+e.date, 400, 220)}</div>
      <div class="event-body">
        <div class="event-date">${e.date}</div>
        <h3>${e.name}</h3>
        <div class="event-venue">at ${e.venue}</div>
        <div class="event-foot">
          <span class="event-price">${e.price}</span>
          <button class="reserve-btn" onclick="openModal('${e.venue.replace(/'/g,"")}', '${e.name.replace(/'/g,"")}')">Get tickets</button>
        </div>
      </div>
    </div>
  `).join('');
}

/* ---------------- backend config ---------------- */
/* Replace with your n8n webhook URL once the workflow is active, e.g.
   "https://your-n8n-instance.app.n8n.cloud/webhook/reservation" */
const N8N_WEBHOOK_URL = "https://khent26.app.n8n.cloud/webhook/reservation";

/* ---------------- modal / reservation flow ---------------- */
function openModal(restaurantName, eventName){
  const overlay = document.getElementById('modalOverlay');
  const body = document.getElementById('modalBody');
  const options = restaurants.map(r=>`<option value="${r.name}" ${r.name===restaurantName?'selected':''}>${r.name}</option>`).join('');
  body.innerHTML = `
    <h3>Reserve a table</h3>
    <div class="sub">${eventName ? 'Booking for: '+eventName : 'We\'ll email your confirmation shortly.'}</div>
    <label>Restaurant</label>
    <select id="f-restaurant">${options}</select>
    <label>Name</label>
    <input type="text" id="f-name" placeholder="Your name">
    <label>Email</label>
    <input type="email" id="f-email" placeholder="you@email.com">
    <label>Date</label>
    <input type="date" id="f-date">
    <label>Time</label>
    <input type="time" id="f-time" value="19:30">
    <label>Party size</label>
    <select id="f-size">
      <option>1</option><option selected>2</option><option>3</option><option>4</option><option>5</option><option>6+</option>
    </select>
    <button class="btn btn-primary" onclick="submitReservation()">Confirm reservation</button>
  `;
  overlay.classList.add('open');
}

function submitReservation(){
  const name = document.getElementById('f-name').value || 'Guest';
  const email = document.getElementById('f-email').value || '';
  const restaurant = document.getElementById('f-restaurant').value;
  const date = document.getElementById('f-date').value || 'tonight';
  const time = document.getElementById('f-time').value;
  const size = document.getElementById('f-size').value;

  fetch(N8N_WEBHOOK_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ name, email, restaurant, date, time, partySize: size })
  }).catch(err => console.error('Reservation webhook error:', err));

  const body = document.getElementById('modalBody');
  body.innerHTML = `
    <div class="confirm">
      <h3>Table confirmed</h3>
      <div class="sub">See you soon, ${name}. ${email ? "A confirmation email is on its way." : ""}</div>
      <div class="stubline">
        <b>${restaurant}</b>
        ${date} · ${time} · Party of ${size}
      </div>
      <button class="btn btn-ghost" onclick="closeModal()" style="width:100%">Done</button>
    </div>
  `;
}

function closeModal(){
  document.getElementById('modalOverlay').classList.remove('open');
}

/* ---------------- init ---------------- */
populateCuisineOptions();
renderRestaurants();
renderEvents();
document.getElementById('modalOverlay').addEventListener('click', e=>{
  if(e.target.id==='modalOverlay') closeModal();
});
