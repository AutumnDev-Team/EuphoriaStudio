const el = (id) => document.getElementById(id);
const readData = (k, def) => { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : def; } catch { return def; } };
const writeData = (k, v) => localStorage.setItem(k, JSON.stringify(v));

const openDecoy = () => el("decoyOverlay").classList.remove("hidden");
const closeDecoy = () => el("decoyOverlay").classList.add("hidden");

document.addEventListener("dblclick", (e) => {
  if (!el("decoyOverlay").classList.contains("hidden")) return;
  if (!e.target.closest("button, input, select, textarea, a")) openDecoy();
});
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") openDecoy();
});
el("btnDecoy").addEventListener("click", openDecoy);
el("unlockDecoyBtn").addEventListener("click", (e) => { e.stopPropagation(); closeDecoy(); });
el("pinDecoyBtn").addEventListener("click", openDecoy);

const openBug = () => el("bugModal").classList.remove("hidden");
const closeBug = () => el("bugModal").classList.add("hidden");
el("btnOpenBugTop").onclick = openBug;
el("btnOpenBugBottom").onclick = openBug;
el("bugCloseBtn").onclick = closeBug;

el("bugSubmitGhBtn").onclick = () => {
  const area = el("bugArea").value;
  const desc = el("bugText").value.trim() || "Describe what happened here...";
  const title = encodeURIComponent(`[Bug] ${area}`);
  const body = encodeURIComponent(`**Section:** ${area}\n**Details:**\n${desc}\n\n**Browser:** ${navigator.userAgent}`);
  window.open(`https://github.com{title}&body=${body}`, "_blank");
  closeBug();
};

el("bugCopyBtn").onclick = () => {
  const report = `EUPHORIA STUDIO BUG REPORT\nSection: ${el("bugArea").value}\nDetails: ${el("bugText").value.trim()}`;
  if (navigator.clipboard) navigator.clipboard.writeText(report);
  el("bugCopyBtn").textContent = "Copied!";
  setTimeout(() => el("bugCopyBtn").textContent = "Copy Report", 1200);
};

let cloaked = false;
el("btnCloak").onclick = () => {
  cloaked = !cloaked;
  document.title = cloaked ? "US History — Reconstruction Notes" : "Euphoria Studio";
  el("btnCloak").textContent = cloaked ? "Tab Cloak: ON" : "Tab Cloak: OFF";
};

el("btnQuickExit").onclick = () => window.location.replace("https://google.com");
el("selTheme").onchange = (e) => { document.body.className = e.target.value; };

function refreshPinUI() {
  const savedPin = localStorage.getItem("es6_pin");
  el("pinStatus").textContent = savedPin ? "PIN Status: ON (Auto-locks after 2m idle)" : "PIN Status: Off";
}
function lockWithPin() {
  if (localStorage.getItem("es6_pin")) {
    el("pinUnlockIn").value = "";
    el("pinErr").textContent = "";
    el("pinOverlay").classList.remove("hidden");
  }
}
el("pinSetBtn").onclick = () => {
  const val = el("pinSetIn").value.trim();
  if (!/^\d{4}$/.test(val)) { el("pinStatus").textContent = "Enter exactly 4 numbers!"; return; }
  localStorage.setItem("es6_pin", val);
  el("pinSetIn").value = "";
  refreshPinUI();
};
el("pinClearBtn").onclick = () => { localStorage.removeItem("es6_pin"); refreshPinUI(); };
el("btnLockNow").onclick = () => {
  if (!localStorage.getItem("es6_pin")) { openDecoy(); return; }
  lockWithPin();
};
el("pinUnlockBtn").onclick = () => {
  if (el("pinUnlockIn").value === localStorage.getItem("es6_pin")) {
    el("pinOverlay").classList.add("hidden");
  } else {
    el("pinErr").textContent = "Incorrect PIN.";
  }
};

let idleTimer = null;
function resetIdle() {
  clearTimeout(idleTimer);
  idleTimer = setTimeout(lockWithPin, 120000);
}
["click", "touchstart", "keydown"].forEach((ev) => document.addEventListener(ev, resetIdle));
resetIdle();
refreshPinUI();
if (localStorage.getItem("es6_pin")) lockWithPin();

// --- DYNAMIC USER PERSONALIZATION ---
function getProf() {
  return readData("es6_prof", { name: "Friend", pron: "they/them" });
}

function applyPersonalization() {
  const p = getProf();
  el("profileNameIn").value = p.name === "Friend" ? "" : p.name;
  el("profilePronIn").value = p.pron;
  el("heroTitle").textContent = `Welcome to Euphoria Studio, ${p.name} (${p.pron})!`;
  el("tryNameIn").value = p.name;
  el("tryPronSel").value = p.pron;

  el("sc1").textContent = `"Hey! Wanted to share something real—I'm trans and going by ${p.name} (${p.pron})."`;
  el("sc2").textContent = `"Hey, quick reminder—I'm going by ${p.name} and using ${p.pron} now. Thanks!"`;
  el("sc3").textContent = `"When I came out to you as ${p.name}, I meant it seriously. It hurts when it gets brushed aside, and I need us to talk when you're ready."`;

  paintVoiceLine();
  drawTasks();
  updatePronouns();
}

el("saveProfileBtn").onclick = () => {
  const name = el("profileNameIn").value.trim() || "Friend";
  const pron = el("profilePronIn").value;
  writeData("es6_prof", { name, pron });
  applyPersonalization();
};

function updateStats() {
  const boxes = document.querySelectorAll(".chk-item");
  const done = [...boxes].filter((b) => b.checked).length;
  el("statPct").textContent = boxes.length ? Math.round((done / boxes.length) * 100) + "%" : "0%";
  el("statReps").textContent = localStorage.getItem("es6_reps") || 0;
  el("statWish").textContent = readData("es6_wish", []).length;
  el("statWins").textContent = readData("es6_wins", []).length;
}
const affirmations = [
  "Your waiting season is temporary—your future is real, and you are already becoming who you are meant to be.",
  "You do not need anyone else's permission to know who you are.",
  "Every small step—every voice warm-up, every outfit, every honest note—counts.",
  "You deserve spaces where your name and pronouns are celebrated, not debated."
];
let affIdx = 0;
el("affNextBtn").onclick = () => {
  affIdx = (affIdx + 1) % affirmations.length;
  el("affQuote").textContent = `"${affirmations[affIdx]}"`;
};
function drawAffPins() {
  const ul = el("affUl"), arr = readData("es6_affs", []); ul.innerHTML = "";
  arr.forEach((txt, i) => {
    const li = document.createElement("li");
    li.innerHTML = `<span>${txt}</span><button type="button" class="del-x">✕</button>`;
    li.querySelector(".del-x").onclick = () => { const a = readData("es6_affs", []); a.splice(i, 1); writeData("es6_affs", a); drawAffPins(); };
    ul.appendChild(li);
  });
}
el("affPinBtn").onclick = () => {
  const txt = el("affQuote").textContent;
  const a = readData("es6_affs", []);
  if (!a.includes(txt)) { a.unshift(txt); writeData("es6_affs", a); drawAffPins(); }
};

function drawTasks() {
  const p = getProf();
  const defaultTasks = [
    { id: "d1", txt: "Drink water + hydrate voice" },
    { id: "d2", txt: `Vocal Stint ('Mhm... Hi, I'm ${p.name}')` },
    { id: "d3", txt: "Skincare + lip balm" },
    { id: "d4", txt: "Shoulder drop & posture reset" },
    { id: "d5", txt: "Wear one piece that sparks euphoria" },
    { id: "d6", txt: "Log a proud moment in Scrapbook" }
  ];
  const box = el("chkContainer"); box.innerHTML = "";
  const all = defaultTasks.concat(readData("es6_custom", []));
  const st = readData("es6_state", {});
  all.forEach((t) => {
    const lbl = document.createElement("label"); lbl.className = "task-row";
    lbl.innerHTML = `<input type="checkbox" class="chk-item" data-id="${t.id}"> ${t.txt}`;
    const cb = lbl.querySelector("input"); cb.checked = !!st[t.id];
    cb.onchange = syncTasks;
    box.appendChild(lbl);
  });
  syncTasks();
}
function syncTasks() {
  const boxes = document.querySelectorAll(".chk-item");
  const done = [...boxes].filter((b) => b.checked).length;
  el("chkLabel").textContent = `${done}/${boxes.length}`;
  el("chkFill").style.width = boxes.length ? (done / boxes.length) * 100 + "%" : "0%";
  const st = {}; boxes.forEach((b) => st[b.dataset.id] = b.checked);
  writeData("es6_state", st);
  updateStats();
}
el("addTaskBtn").onclick = () => {
  const txt = el("newTaskIn").value.trim(); if (!txt) return;
  const arr = readData("es6_custom", []); arr.push({ id: "c" + Date.now(), txt });
  writeData("es6_custom", arr); el("newTaskIn").value = ""; drawTasks();
};
el("resetTaskBtn").onclick = () => { document.querySelectorAll(".chk-item").forEach((b) => b.checked = false); syncTasks(); };

function updatePronouns() {
  const n = el("tryNameIn").value.trim() || getProf().name, s = el("tryPronSel").value;
  const map = {
    "she/her": ["She", "is", "her"],
    "he/him": ["He", "is", "his"],
    "they/them": ["They", "are", "their"],
    "she/they": ["She", "is", "their"],
    "he/they": ["He", "is", "their"]
  };
  const p = map[s] || ["They", "are", "their"];
  el("pronPreviewBox").innerHTML = `
    <p class="quote">"Have you met <b>${n}</b>? ${p[0]} ${p[1]} awesome!"</p>
    <p class="quote">"Tell <b>${n}</b> I love ${p[2]} style today."</p>
  `;
}
el("runPronBtn").onclick = updatePronouns;

let audioCtx = null;
function playTone(freq) {
  if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
  const osc = audioCtx.createOscillator();
  const gain = audioCtx.createGain();
  osc.type = "triangle";
  osc.frequency.setValueAtTime(freq, audioCtx.currentTime);
  gain.gain.setValueAtTime(0.18, audioCtx.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 1.1);
  osc.connect(gain);
  gain.connect(audioCtx.destination);
  osc.start();
  osc.stop(audioCtx.currentTime + 1.1);
}
document.querySelectorAll(".tone-btn").forEach((b) => {
  b.onclick = () => playTone(parseFloat(b.dataset.freq));
});

let vSec = 300, vTimer = null;
function paintClock() {
  el("vClockLbl").textContent = `${String(Math.floor(vSec / 60)).padStart(2, "0")}:${String(vSec % 60).padStart(2, "0")}`;
  el("vStepLbl").textContent = vSec > 210 ? "Step 1: Gentle Lip Trills" : vSec > 120 ? "Step 2: Forward Hum ('Mhm')" : vSec > 0 ? "Step 3: Bright Resonance" : "Warm-Up Complete!";
}
el("vStartBtn").onclick = () => { if (!vTimer) vTimer = setInterval(() => { if (vSec > 0) { vSec--; paintClock(); } else { clearInterval(vTimer); vTimer = null; } }, 1000); };
el("vPauseBtn").onclick = () => { clearInterval(vTimer); vTimer = null; };
el("vResetBtn").onclick = () => { clearInterval(vTimer); vTimer = null; vSec = 300; paintClock(); };

let li = 0;
function paintVoiceLine() {
  const name = getProf().name;
  const lines = [
    `Mhm... Hi, I'm ${name}! It's so good to see you today.`,
    `Mhm... Nice to meet you, my name is ${name}.`,
    `Mhm... Can I get a veggie burrito with extra guac, please?`,
    `Mhm... I really love how this outfit feels today.`
  ];
  el("vPhraseLbl").textContent = `"${lines[li % lines.length]}"`;
}
el("vRepsLbl").textContent = localStorage.getItem("es6_reps") || 0;
el("vNextBtn").onclick = () => { li++; paintVoiceLine(); };
el("vPlusBtn").onclick = () => {
  const r = Number(localStorage.getItem("es6_reps") || 0) + 1;
  localStorage.setItem("es6_reps", r); el("vRepsLbl").textContent = r; updateStats();
};

const outfits = [
  "High-waisted cargos + cropped tee + statement belt + combat boots",
  "Open '90s grunge flannel + tucked ribbed tank + high-waisted jeans + chains",
  "Leggings + grey arm & leg warmers + fitted black top + waist belt",
  "Wide-leg jeans + snug band tee + layered silver necklaces + boots"
];
el("outfitBtn").onclick = () => { el("outfitLbl").textContent = outfits[Math.floor(Math.random() * outfits.length)]; };

function wireList(key, inId, btnId, ulId) {
  function draw() {
    const ul = el(ulId), arr = readData(key, []); ul.innerHTML = "";
    arr.forEach((txt, i) => {
      const li = document.createElement("li");
      li.innerHTML = `<span>${txt}</span><button type="button" class="del-x">✕</button>`;
      li.querySelector(".del-x").onclick = () => { const a = readData(key, []); a.splice(i, 1); writeData(key, a); draw(); updateStats(); };
      ul.appendChild(li);
    });
  }
  el(btnId).onclick = () => {
    const v = el(inId).value.trim(); if (!v) return;
    const a = readData(key, []); a.unshift(v); writeData(key, a); el(inId).value = ""; draw(); updateStats();
  };
  draw();
}

function drawGoals() {
  const box = el("goalList"), arr = readData("es6_goals", []); box.innerHTML = "";
  arr.forEach((g, i) => {
    const d = document.createElement("div"); d.className = "goal-card";
    d.innerHTML = `<div class="inline-row" style="justify-content:space-between"><b>${g.t}</b><span><b class="pct">${g.p}%</b> <button type="button" class="del-x">✕</button></span></div><input type="range" min="0" max="100" value="${g.p}">`;
    d.querySelector("input").oninput = (e) => { const a = readData("es6_goals", []); a[i].p = +e.target.value; writeData("es6_goals", a); d.querySelector(".pct").textContent = a[i].p + "%"; };
    d.querySelector(".del-x").onclick = () => { const a = readData("es6_goals", []); a.splice(i, 1); writeData("es6_goals", a); drawGoals(); };
    box.appendChild(d);
  });
}
el("goalBtn").onclick = () => {
  const t = el("goalIn").value.trim(); if (!t) return;
  const a = readData("es6_goals", []); a.unshift({ t, p: 0 }); writeData("es6_goals", a); el("goalIn").value = ""; drawGoals();
};

const tips = ["Throw on cozy layers, grab cold water, and play a comfort song.", "Step away from mirrors for 15 minutes and play music or pet your pets.", "Read back your saved wins in the Scrapbook section."];
let ti = 0;
el("groundBtn").onclick = () => { ti = (ti + 1) % tips.length; el("groundLbl").textContent = tips[ti]; };

let busy = false;
el("breathBtn").onclick = () => {
  if (busy) return; busy = true; el("breathLbl").textContent = "Inhale slowly (4s)...";
  setTimeout(() => el("breathLbl").textContent = "Hold gently (4s)...", 4000);
  setTimeout(() => el("breathLbl").textContent = "Exhale slowly (6s)...", 8000);
  setTimeout(() => { el("breathLbl").textContent = "Cycle Complete"; busy = false; }, 14000);
};

document.querySelectorAll(".cpy-btn").forEach((b) => b.onclick = () => {
  if (navigator.clipboard) navigator.clipboard.writeText(el(b.dataset.src).textContent);
  b.textContent = "Copied!"; setTimeout(() => b.textContent = "Copy Text", 1200);
});

el("exportBtn").onclick = () => {
  const dump = {};
  for (let i = 0; i < localStorage.length; i++) {
    const k = localStorage.key(i);
    if (k && k.startsWith("es6_")) dump[k] = localStorage.getItem(k);
  }
  const code = btoa(unescape(encodeURIComponent(JSON.stringify(dump))));
  el("backupBox").value = code;
  if (navigator.clipboard) navigator.clipboard.writeText(code);
  el("exportBtn").textContent = "Copied!";
  setTimeout(() => el("exportBtn").textContent = "Copy Backup Code", 1400);
};

el("importBtn").onclick = () => {
  try {
    const raw = el("backupBox").value.trim();
    if (!raw) return;
    const parsed = JSON.parse(decodeURIComponent(escape(atob(raw))));
    Object.keys(parsed).forEach((k) => { if (k.startsWith("es6_")) localStorage.setItem(k, parsed[k]); });
    window.location.reload();
  } catch {
    el("backupBox").value = "Invalid backup code!";
  }
};

el("wipeBtn").onclick = () => { localStorage.clear(); window.location.reload(); };

applyPersonalization();
drawAffPins();
wireList("es6_wish", "wishIn", "wishBtn", "ulWish");
wireList("es6_wins", "winIn", "winBtn", "ulWin");
drawGoals();
updateStats();
