"use strict";
/* ===================== EDIT ME ===================== */
const CONFIG = {
  herName: "my love",              // or her name / pet name
  signature: "Forever yours ♥",    // e.g. "Love, Arjun"
  loveNote: "Another year, and you're still my favourite part of every day.\n\nThank you for your laugh, your patience, and the way ordinary moments feel special when you're in them.\n\nCome, let's look back for a minute… and then forward, together.",
  // Say why each 2026 date matters, e.g. "02-14": "Our first Valentine's trip"   (key is MM-DD)
  specialDates: { "01-01": "", "02-14": "Valentine's Day", "04-13": "", "06-10": "", "08-17": "" },
  waitMessage: "Every second that ticks by brings me to another year of loving you.",
  closing: "Whatever you wished for, I'll be right beside you, cheering for it. Here's to more laughter, more late-night talks and more us. I love you.",
  // One caption per month, January to December
  captions: ["", "", "", "", "", "", "", "", "", "", "", ""],
  // Exactly 10 questions, 4 answers each. The answer position (1st–4th) decides the result:
  // 1st = cosy, 2nd = adventurous, 3rd = sweet, 4th = playful.
  quiz: [
    ["Our perfect Sunday morning is…", "Staying in bed far too long", "A surprise little road trip", "Breakfast made for each other", "Arguing over who makes the chai"],
    ["Pick a date night.", "Blanket, movie, snacks", "Somewhere we've never been", "Candles and a slow dinner", "Arcade, loser buys dessert"],
    ["If I hug you out of nowhere, you…", "Melt and stay there", "Drag me into a dance", "Hug back even tighter", "Ask what I did this time"],
    ["Choose a little gift.", "A very soft hoodie", "Two tickets to anywhere", "A handwritten letter", "A hilariously ugly soft toy"],
    ["It's raining. We…", "Make something warm and watch it", "Run straight out into it", "Share one umbrella, very close", "Race home, no rules"],
    ["Our theme as a couple is…", "Home", "Adventure", "Forever", "Chaos, but cute"],
    ["The last slice of cake goes to…", "Whoever is cosier", "Whoever dares to grab it", "You, obviously", "The winner of rock-paper-scissors"],
    ["A dream holiday looks like…", "A quiet cabin in the hills", "A new city every two days", "Sunsets by the sea", "A theme park until we drop"],
    ["My most charming habit is probably…", "Being your human pillow", "Saying yes to your wild plans", "Remembering the little things", "My truly terrible jokes"],
    ["In 2027 I want more…", "Lazy days together", "Firsts together", "Moments we'll never forget", "Laughing until we can't breathe"]
  ],
  results: [
    ["The Cosy Soulmate 🧸", "Your love language is closeness. Consider this a voucher for unlimited cuddles."],
    ["The Adventure Sweetheart 🌍", "You make life an adventure. Pick the first place we go, and I'm in."],
    ["The Hopeless Romantic 🌹", "You notice every little thing. I promise to keep giving you things worth noticing."],
    ["The Playful Heart 🎈", "You make love fun. I'm ready to lose every silly game to you."]
  ]
};
/* =================== END EDIT ME =================== */

const PRISTINE = document.getElementById("app").outerHTML;   // used by "Save a gift copy"
const $ = id => document.getElementById(id);
const el = (tag, props={}, ...kids) => { const e = Object.assign(document.createElement(tag), props); e.append(...kids); return e; };
let GIFT = {}; try { GIFT = JSON.parse($("gift").textContent); } catch {}
const MONTHS = "January February March April May June July August September October November December".split(" ");
const still = matchMedia("(prefers-reduced-motion: reduce)");

/* storage: text in localStorage, photos in IndexedDB; both may be unavailable */
const PREFIX = "ny-surprise" + (GIFT.id ? "-" + GIFT.id : "") + ":";
const mem = {};
const load = k => { try { const v = localStorage.getItem(PREFIX+k); if (v !== null) return v; } catch {} return mem[k] ?? GIFT[k]; };
const save = (k,v) => { mem[k] = v; try { localStorage.setItem(PREFIX+k, v); return true; } catch { return false; } };
const photos = Array.from({length:12}, (_,i) => GIFT.photos?.[i] || null);
let dbp = new Promise(res => { try { const r = indexedDB.open(PREFIX+"photos",1);
  r.onupgradeneeded = () => r.result.createObjectStore("p"); r.onsuccess = () => res(r.result); r.onerror = () => res(null); } catch { res(null); } });
async function storePhoto(i, data) {          // data "" means removed
  const db = await dbp; if (!db) return false;
  return new Promise(res => { try { const t = db.transaction("p","readwrite"); t.objectStore("p").put(data,i); t.oncomplete = () => res(true); t.onerror = t.onabort = () => res(false); } catch { res(false); } });
}
dbp.then(db => { if (!db) return; const c = db.transaction("p").objectStore("p").openCursor();
  c.onsuccess = () => { const x = c.result; if (x) { photos[x.key] = x.value || null; x.continue(); } else showPhoto(); }; });

/* decorations */
for (let i=0;i<14;i++) $("hearts").append(el("i",{textContent:i%3?"♥":"✦", style:`left:${(i*7.3+3)%100}%;color:${i%3?"#d4576b":"#c59a45"};font-size:${12+i%5*5}px;animation-duration:${11+i%6*2}s;animation-delay:-${i*1.7}s`}));
for (let i=0;i<12;i++) $("hearts").append(el("i",{className:"petal",style:`left:${(i*8.7)%100}%;animation-duration:${9+i%5*2}s;animation-delay:-${i*2.1}s`}));
function celebrate() {
  if (still.matches) return;
  for (let i=0;i<60;i++) { const p = el("i",{textContent:["♥","✦","●","♥"][i%4], style:`left:${Math.random()*100}%;color:${["#a8142f","#c59a45","#e8798d","#d4576b"][i%4]};font-size:${10+Math.random()*18}px;animation-duration:${2+Math.random()*2}s;animation-delay:${Math.random()*.8}s`});
    p.onanimationend = () => p.remove(); $("confetti").append(p); }
}

/* navigation: nothing on screen says what comes next */
const screens = [...document.querySelectorAll(".screen")];
let current = 0, busy = false;
function swap(i, first) {
  current = i;
  screens.forEach((s,n) => s.hidden = n !== i);
  $("back").hidden = i === 0;
  document.body.classList.toggle("night", i === 2);
  if (!first) { scrollTo(0,0); [...screens[i].querySelectorAll("h1,h2")].find(h => h.offsetParent)?.focus({preventScroll:true}); }
  if (i === 3 || (i === 2 && Date.now() >= TARGET)) { celebrate(); fireworks(); }
}
function go(i, first) {
  if (i > 2 && Date.now() < TARGET && !isAuthor()) return;      // locked until midnight
  if (first || still.matches || !$("veil").animate) return swap(i, first);
  if (busy) return; busy = true;
  const v = $("veil"); v.style.visibility = "visible";
  v.animate([{transform:"translate(-50%,-50%) scale(0)",opacity:1},{transform:"translate(-50%,-50%) scale(14)",opacity:1}],{duration:650,easing:"cubic-bezier(.6,0,.7,1)",fill:"forwards"}).onfinish = () => {
    swap(i);
    v.animate([{transform:"translate(-50%,-50%) scale(14)",opacity:1},{transform:"translate(-50%,-50%) scale(18)",opacity:0}],{duration:600,fill:"forwards"}).onfinish = () => { v.style.visibility = "hidden"; busy = false; };
  };
}
document.addEventListener("click", e => { const b = e.target.closest("[data-go]"); if (b) go(+b.dataset.go); });
$("back").onclick = () => go(Math.max(0, current-1));

/* sparkles where she taps, and fireworks */
document.addEventListener("pointerdown", e => {
  if (still.matches) return;
  for (let i=0;i<7;i++) { const p = el("i",{className:"spark",textContent:i%2?"♥":"✦",ariaHidden:"true"});
    p.style.cssText = `left:${e.clientX}px;top:${e.clientY}px;--x:${Math.cos(i*.9)*46}px;--y:${Math.sin(i*.9)*46}px`;
    p.onanimationend = () => p.remove(); document.body.append(p); }
});
let fwFrame = 0;
function fireworks() {
  const c = $("sky"), g = c.getContext("2d"); if (still.matches || !g) return;
  cancelAnimationFrame(fwFrame);
  c.width = innerWidth; c.height = innerHeight;
  let bits = [], n = 0;
  const step = () => {
    g.clearRect(0,0,c.width,c.height);
    if (n < 200 && n % 28 === 0) { const x = c.width*(.15+Math.random()*.7), y = c.height*(.1+Math.random()*.35), col = ["#ffd27a","#ff6f8b","#c59a45","#ff9fb4","#a8142f"][Math.random()*5|0];
      for (let i=0;i<44;i++) { const a = i/44*6.283, v = 1.5+Math.random()*2.4; bits.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,life:1,col}); } }
    n++;
    bits = bits.filter(b => b.life > 0);
    for (const b of bits) { b.x += b.vx; b.y += b.vy; b.vy += .035; b.vx *= .985; b.life -= .014;
      g.globalAlpha = Math.max(0,b.life); g.fillStyle = b.col; g.beginPath(); g.arc(b.x,b.y,2.4,0,6.283); g.fill(); }
    if (n < 200 || bits.length) fwFrame = requestAnimationFrame(step); else g.clearRect(0,0,c.width,c.height);
  };
  step();
}

/* welcome */
$("loveName").textContent = load("herName") || CONFIG.herName;
$("sign").textContent = CONFIG.signature;
const showNote = () => $("note").textContent = (load("note") ?? CONFIG.loveNote).trim() || CONFIG.loveNote;
showNote();
$("editBtn").onclick = () => {
  const editing = $("noteEdit").hidden;
  if (editing) $("noteText").value = $("note").textContent;
  $("noteEdit").hidden = !editing; $("note").hidden = editing;
  $("editBtn").textContent = editing ? "✓" : "✎"; $("editBtn").ariaLabel = editing ? "Save the note" : "Edit the note";
  if (editing) $("noteText").focus(); else showNote();
};
$("noteText").oninput = e => save("note", e.target.value);

$("envelope").onclick = () => {
  if ($("envelope").classList.contains("open")) return;
  $("envelope").classList.add("open");
  setTimeout(() => { $("sealed").hidden = true; $("letter").hidden = false; celebrate(); $("letter").querySelector("h1").focus({preventScroll:true}); }, still.matches ? 0 : 1500);
};

/* author mode: hidden from her. Hold the "Our 2026" title for 2 seconds, or open the link with #author */
function isAuthor() { return document.body.classList.contains("author"); }
function setAuthor(on) {
  if (GIFT.id) return;                       // her gift copy can never be edited
  if (!on && !$("noteEdit").hidden) $("editBtn").click();
  document.body.classList.toggle("author", on); showPhoto();
}
let hold;
$("secret").addEventListener("pointerdown", () => hold = setTimeout(() => setAuthor(true), 2000));
["pointerup","pointerleave","pointercancel"].forEach(t => $("secret").addEventListener(t, () => clearTimeout(hold)));
$("secret").addEventListener("contextmenu", e => e.preventDefault());
$("done").onclick = () => setAuthor(false);
addEventListener("hashchange", () => setAuthor(location.hash === "#author"));

/* calendars */
function monthTable(y, m, marks, caption) {
  const t = el("table"), cap = el("caption",{textContent:`${MONTHS[m]} ${y}`});
  if (!caption) cap.className = "sr";
  const head = t.createTHead().insertRow();
  ["Sunday","Monday","Tuesday","Wednesday","Thursday","Friday","Saturday"].forEach(d => head.append(el("th",{scope:"col",abbr:d,textContent:d.slice(0,2)})));
  t.prepend(cap);
  const body = t.createTBody(), first = new Date(y,m,1).getDay(), days = new Date(y,m+1,0).getDate();
  let row;
  for (let c=0; c < Math.ceil((first+days)/7)*7; c++) {
    if (c%7 === 0) row = body.insertRow();
    const cell = row.insertCell(), d = c-first+1;
    if (d < 1 || d > days) continue;
    const key = String(m+1).padStart(2,"0")+"-"+String(d).padStart(2,"0");
    if (marks.includes(key)) { cell.className = "mark"; cell.append(el("span",{}, String(d), el("b",{className:"sr",textContent:" (special date)"}))); }
    else cell.textContent = d;
  }
  return t;
}
let month = 0;
const marks26 = Object.keys(CONFIG.specialDates);
MONTHS.forEach((n,i) => { const b = el("button",{type:"button",textContent:"♥",ariaLabel:n}); b.onclick = () => showMonth(i); $("mDots").append(b); });
function showMonth(i) {
  month = Math.max(0, Math.min(11,i));
  $("mName").textContent = MONTHS[month] + " 2026";
  $("mCount").textContent = `Month ${month+1} of 12`;
  $("mProg").value = month+1;
  $("mGrid").replaceChildren(monthTable(2026, month, marks26));
  $("mSpecial").textContent = marks26.filter(k => +k.slice(0,2) === month+1).map(k => `♥ ${MONTHS[month]} ${+k.slice(3)}${CONFIG.specialDates[k] ? ": "+CONFIG.specialDates[k] : ""}`).join(" · ");
  $("prevM").disabled = month === 0; $("nextM").disabled = month === 11;
  [...$("mDots").children].forEach((b,n) => n === month ? b.setAttribute("aria-current","true") : b.removeAttribute("aria-current"));
  $("cap").value = $("capShow").textContent = load("cap"+month) || CONFIG.captions[month];
  showPhoto();
}
function showPhoto(msg) {
  const src = photos[month];
  $("frame").classList.toggle("has", !!src);
  $("frame").replaceChildren(src ? el("img",{src, alt:`Our memory from ${MONTHS[month]}`}) : el("div",{}, el("div",{textContent:"📷 ♥",ariaHidden:"true"}), isAuthor() ? "Tap to add a photo" : "A memory we keep in our hearts"));
  $("pick").textContent = src ? "↻ change photo" : "＋ add a photo";
  $("remove").hidden = !src;
  $("photoMsg").textContent = msg || "Photos stay only in this browser on this device. Nothing is uploaded, and clearing browser data removes them.";
}
$("prevM").onclick = () => showMonth(month-1);
$("nextM").onclick = () => showMonth(month+1);
$("cap").oninput = e => { save("cap"+month, e.target.value); $("capShow").textContent = e.target.value; };
$("pick").onclick = $("frame").onclick = () => { if (isAuthor()) $("file").click(); };
$("remove").onclick = async () => { const m = month; photos[m] = null; showPhoto(); await storePhoto(m,""); };
$("file").onchange = async e => {
  const f = e.target.files[0], m = month; e.target.value = ""; if (!f) return;
  const url = URL.createObjectURL(f);
  try {
    const img = new Image(); img.src = url; await img.decode();
    const k = Math.min(1, 1200/Math.max(img.naturalWidth, img.naturalHeight));
    const c = el("canvas",{width:Math.round(img.naturalWidth*k), height:Math.round(img.naturalHeight*k)});
    c.getContext("2d").drawImage(img,0,0,c.width,c.height);
    photos[m] = c.toDataURL("image/jpeg",.82);
    const ok = await storePhoto(m, photos[m]);
    if (m === month) showPhoto(ok ? "Saved in this browser on this device ♥" : "This browser can't save photos, so this one stays only until you close or reload the page.");
  } catch { showPhoto("That file couldn't be opened. Please try a JPG or PNG photo."); }
  finally { URL.revokeObjectURL(url); }
};
let touchX = null;
$("monthCard").addEventListener("touchstart", e => touchX = e.target.closest("textarea,button") ? null : e.touches[0].clientX, {passive:true});
$("monthCard").addEventListener("touchend", e => { if (touchX === null) return; const d = e.changedTouches[0].clientX - touchX; if (Math.abs(d) > 70) showMonth(month + (d<0?1:-1)); });
document.addEventListener("keydown", e => { if (current !== 1 || e.target.closest("textarea,input")) return; if (e.key === "ArrowLeft") showMonth(month-1); if (e.key === "ArrowRight") showMonth(month+1); });
showMonth(0);
// photos from assets/photos: 01.jpg (January) to 12.jpg (December)
photos.forEach((_,i) => {
  const names = ["jpg","jpeg","png","JPG"].map(x => `assets/photos/${String(i+1).padStart(2,"0")}.${x}`);
  const probe = n => { if (n >= names.length) return; const img = new Image(); img.onload = () => { if (!photos[i]) { photos[i] = names[n]; showPhoto(); } }; img.onerror = () => probe(n+1); img.src = names[n]; };
  probe(0);
});
if (location.hash === "#author") setAuthor(true);
MONTHS.forEach((_,m) => $("year").append(el("div",{className:"card"}, monthTable(2027, m, ["04-13","08-17"], true))));

/* countdown: midnight on 1 January 2027, device local time */
const TARGET = new Date(2027,0,1,0,0,0).getTime();
$("waitMsg").textContent = CONFIG.waitMessage;
let timer, wasWaiting = false;
function tick() {
  const left = TARGET - Date.now();
  if (left <= 0) {
    clearInterval(timer);
    document.body.classList.add("open");
    $("waiting").hidden = true; $("arrived").hidden = false; 
    if (wasWaiting) { go(2); }          // midnight struck while open: bring her to the celebration
    return;
  }
  wasWaiting = true;
  const s = Math.ceil(left/1000), d = Math.floor(s/86400), h = Math.floor(s/3600)%24, m = Math.floor(s/60)%60;
  $("cd").textContent = d;
  [["ch",h],["cm",m],["cs",s%60]].forEach(([id,v]) => $(id).textContent = String(v).padStart(2,"0"));
  $("cdText").textContent = `${d} days, ${h} hours and ${m} minutes to go.`;
}
timer = setInterval(tick,1000); 

/* quiz */
let q = 0, answers = Array(10).fill(null);
function showQ() {
  const [text, ...opts] = CONFIG.quiz[q];
  const fs = el("fieldset",{}, el("legend",{textContent:text}));
  opts.forEach((o,i) => { const r = el("input",{type:"radio",name:"q",checked:answers[q]===i});
    r.onchange = () => { answers[q] = i; $("qNext").disabled = false; };
    r.onclick = e => { if (!e.detail && !e.pointerType) return; const at = q; setTimeout(() => { if (q === at && current === 4 && !$("qNav").hidden) $("qNext").click(); }, 450); };
    const lab = el("label",{className:"opt"}, r, o); lab.style.animationDelay = i*.1+"s";
    fs.append(lab); });
  $("qCard").replaceChildren(fs);
  $("qCount").textContent = `Question ${q+1} of 10`; $("qProg").value = q+1;
  $("qBack").disabled = q === 0; $("qNext").disabled = answers[q] === null;
  $("qNext").ariaLabel = q === 9 ? "See my result" : "Next question";
  $("qNav").hidden = false; $("qDone").hidden = true;
}
function result() {
  const n = [0,0,0,0]; answers.forEach(a => n[a]++);
  const [title, text] = CONFIG.results[n.indexOf(Math.max(...n))];
  const h = el("h3",{textContent:title,tabIndex:-1});
  $("qCard").replaceChildren(el("p",{textContent:"You are…"}), h, el("p",{textContent:text}),
    el("p",{className:"small",textContent:`Your pick for 2027: more “${CONFIG.quiz[9][answers[9]+1].toLowerCase()}”. Noted. ♥`}));
  $("qCount").textContent = "All 10 answered"; $("qNav").hidden = true; $("qDone").hidden = false;
  h.focus(); celebrate();
}
$("qBack").onclick = () => { q--; showQ(); };
$("qNext").onclick = () => { if (q === 9) return result(); q++; showQ(); $("qCard").querySelector("input").focus({preventScroll:true}); };
$("qAgain").onclick = () => { q = 0; answers.fill(null); showQ(); };
showQ();

/* cake */
const layers = `<rect x="55" y="150" width="190" height="80" rx="14" fill="#e8798d"/><rect x="55" y="184" width="190" height="10" fill="#fff8ef"/><path d="M55 164q0-14 14-14h162q14 0 14 14v8q-12 18-24 0-12 20-24 0-12 14-24 0-12 22-24 0-12 14-24 0-12 20-24 0-12 16-24 0-12 14-24 0-13 14-24 0z" fill="#a8142f"/>`;
const candles = [95,130,170,205].map((x,i) => `<rect x="${x-4}" y="112" width="8" height="40" rx="3" fill="${i%2?"#c59a45":"#fff"}" stroke="#c59a45"/><path class="flame" style="animation-delay:-${i*.17}s" d="M${x} 88q11 14 0 22-11-8 0-22z" fill="#f4a522"/>`).join("");
$("cakeBox").innerHTML = `<svg class="cake" viewBox="0 0 300 270" role="img" aria-label="A pink cake with four lit candles">
<ellipse cx="150" cy="232" rx="135" ry="18" fill="#c59a45"/><ellipse cx="150" cy="228" rx="135" ry="17" fill="#f3e1b5"/>
<defs><clipPath id="rest"><path d="M0 0H300V270H194L150 140 106 270H0z" transform="translate(0 0)"/></clipPath><clipPath id="wedge"><path d="M150 140L194 270H106z"/></clipPath></defs>
<g id="whole">${layers}</g>
<g id="slice" hidden><g clip-path="url(#wedge)">${layers}</g></g>
${candles}
<text x="150" y="217" text-anchor="middle" font-size="22" fill="#fff">♥</text>
<g id="knife" aria-hidden="true"><path d="M146 60h10v100l-10-14z" fill="#cfd4da"/><rect x="144" y="28" width="14" height="34" rx="5" fill="#4a1220"/></g></svg>`;
$("cutBtn").onclick = () => {
  const box = $("cakeBox"), cut = !box.classList.contains("cut");
  box.classList.toggle("cut", cut);
  const slice = box.querySelector("#slice"), whole = box.querySelector("#whole");
  if (cut) { slice.removeAttribute("hidden"); whole.setAttribute("clip-path","url(#rest)"); slice.getBoundingClientRect(); }
  else { slice.setAttribute("hidden",""); whole.removeAttribute("clip-path"); }
  $("cutBtn").ariaLabel = cut ? "Put the cake back together" : "Cut the cake";
  $("cakeMsg").textContent = cut ? "The first slice is yours. Now tell me your wish…" : "Good as new! Tap to cut it again.";
  if (cut) celebrate();
};
$("closing").textContent = CONFIG.closing;
$("wish").oninput = () => { $("wishErr").textContent = ""; $("wish").removeAttribute("aria-invalid"); };
$("wishForm").onsubmit = e => {
  e.preventDefault();
  const w = $("wish").value.trim();
  if (!w) { $("wishErr").textContent = "Write a little wish first, even one word ♥"; $("wish").setAttribute("aria-invalid","true"); $("wish").focus(); return; }
  save("wish", w);
  $("wishShow").textContent = `“${w}”`;
  $("wishForm").hidden = true; $("ending").hidden = false;
  $("ending").scrollIntoView({behavior: still.matches?"auto":"smooth"});
  $("ending").querySelector("h2").focus({preventScroll:true}); celebrate(); fireworks();
};
$("again").onclick = () => { celebrate(); fireworks(); };
document.addEventListener("click", e => { if (e.target.closest("[data-go='0']") && !$("ending").hidden) { $("ending").hidden = true; $("wishForm").hidden = false; $("wish").value = ""; } });

/* gift copy: one HTML file with your note, captions and photos inside */
function giftHTML() {
  const data = { id: Date.now().toString(36), herName: load("herName"), note: load("note"), photos };
  for (let i=0;i<12;i++) data["cap"+i] = load("cap"+i) || "";
  const json = JSON.stringify(data).replace(/</g,"\\u003c");
  const metas = '<meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Happy New Year, My Love</title>';
  return `<!DOCTYPE html>\n<html lang="en"><head>${metas}<style id="css">${$("css").textContent}</style></head><body>${PRISTINE}<script type="application/json" id="gift">${json}<\/script><script id="appjs">${$("appjs").textContent}<\/script></body></html>`;
}
const NAME = "happy-new-year-my-love.html";
async function setupExport() {
  return;                                   // the folder itself is the gift copy
  if (GIFT.id) return;
  let dl = null;
  if (window.claude?.use) { dl = await window.claude.use("downloads"); if (!dl) return; }
  $("exportBtn").hidden = false;
  $("exportBtn").onclick = async () => {
    try {
      await dbp;
      if (dl) await dl.save({filename:NAME, data:giftHTML()});
      else { const a = el("a",{href:URL.createObjectURL(new Blob([giftHTML()],{type:"text/html"})), download:NAME}); document.body.append(a); a.click(); a.remove(); }
      $("exportMsg").textContent = "Gift copy created with your note, captions and photos. Open it once to check it.";
    } catch { $("exportMsg").textContent = "The copy wasn't saved. You can still show her this page on this device."; }
  };
}
setupExport();
go(0,true);
tick();
