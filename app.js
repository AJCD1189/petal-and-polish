"use strict";
const $ = (s) => document.querySelector(s);
const root = $("#workspace");
const key = "aj.v1.petal-and-polish";
const escapeHTML = (s) =>
  String(s)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
let toast;
function notify(text) {
  $("#notice").textContent = text;
  clearTimeout(toast);
  toast = setTimeout(() => ($("#notice").textContent = ""), 3200);
}
function load(defaults) {
  try {
    return JSON.parse(localStorage.getItem(key)) ?? defaults;
  } catch {
    return defaults;
  }
}
function save(value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    notify("Browser storage is full or disabled. Changes are temporary.");
  }
}
const usd = (n) =>
  n.toLocaleString("en-US", { style: "currency", currency: "USD" });
const tabs = (items, active) =>
  items
    .map(
      (v, i) =>
        `<button type="button" data-tab="${i}" aria-pressed="${active === i}">${escapeHTML(v)}</button>`,
    )
    .join("");
function artwork(content, background = "var(--tint)") {
  return `<svg viewBox="0 0 360 240" xmlns="http://www.w3.org/2000/svg" aria-hidden="true"><rect width="360" height="240" fill="${background}"/>${content}</svg>`;
}

const services = [
  [
    "Gloss",
    "A clean single color with a polished finish.",
    "32",
    "35",
    "A short rounded shape keeps the focus on the color.",
  ],
  [
    "French",
    "A curved tip on a soft base.",
    "45",
    "50",
    "Choose a narrow arc for a subtle contrast.",
  ],
  [
    "Confetti",
    "A dotted accent over a color wash.",
    "54",
    "65",
    "Vary the dot size across fingers for a scattered look.",
  ],
];
const finishes = ["Coral", "Sea glass", "Lilac", "Honey"];
const choiceLabel = "Polish shade";
const measure = "min";
const caption = "The swatch board";

let { index, variant, qty } = load({ index: 0, variant: 0, qty: 1 });
function render() {
  const [title, details, price, duration, tip] = services[index];
  const color = ["#e28369", "#6c9c95", "#997bb6", "#ceb059"][variant % 4];
  const art = artwork(
    `<g stroke="#22252c" stroke-width="3" fill="${color}" stroke-linejoin="round">${[0, 1, 2, 3, 4].map((j) => `<g transform="translate(${28 + 62 * j} ${38 + Math.abs(2 - j) * 11})"><rect width="52" height="136" rx="26"/>${index === 1 ? '<path d="M0 27Q25 56 52 27C52 -9 0 -9 0 27" fill="white"/>' : index === 2 ? '<circle cx="19" cy="32" r="9" fill="white"/><circle cx="35" cy="71" r="6" fill="#efc552"/><circle cx="20" cy="102" r="7" fill="white"/>' : '<path d="M13 30v36" stroke="white" stroke-linecap="round"/>'}</g>`).join("")}</g>`,
  );
  const sample = measure === "concept";
  const count = +price * qty;
  const summary =
    title +
    " / " +
    finishes[variant] +
    (sample ? "" : " / " + qty + " × " + usd(+price) + " = " + usd(count));
  root.innerHTML = `<div class="tools">${tabs(
    services.map((a) => a[0]),
    index,
  )}</div>
 <div class="split"><div class="stack">${art}<div class="eyebrow">${caption}</div><h2>${title}</h2><p>${details}</p><details><summary>More about this option</summary><p>${tip}</p></details></div>
 <div class="panel"><small>${sample ? "Concept explorer" : "Your selection"}</small><label>${choiceLabel}<select id="finish">${finishes.map((s, j) => `<option value="${j}" ${j === variant ? "selected" : ""}>${s}</option>`).join("")}</select></label>
 ${sample ? `<h3>${finishes[variant]}</h3><p>${["Scan the featured cards and compare the layout.", "Use the tabs to move between sections.", "Expand the details under the illustration."][variant]}</p>` : `<div class="row"><span>Quantity</span><div class="tools"><button id="minus" aria-label="Decrease" ${qty === 1 ? "disabled" : ""}>−</button><b>${qty}</b><button id="plus" aria-label="Increase" ${qty >= 8 ? "disabled" : ""}>+</button></div></div><div class="row"><span>Sample total</span><h3>${usd(count)}</h3></div><p>${duration * qty} ${measure} · ${finishes[variant]}</p>`}
 <button class="primary" id="pin">${sample ? "Preview selection" : "Save summary"}</button><div id="summary" role="status"></div></div></div>`;
  $("#finish").onchange = (e) => {
    variant = +e.target.value;
    update();
  };
  $("#pin").onclick = () => {
    const box = $("#summary");
    box.textContent = summary;
    if (!sample) {
      const a = document.createElement("a");
      a.href =
        "data:text/plain;charset=utf-8," +
        encodeURIComponent(
          document.title +
            "\n" +
            summary +
            "\nPortfolio demonstration only. No order submitted.",
        );
      a.download = key + ".txt";
      a.textContent = "Download summary";
      box.append(document.createElement("br"), a);
    }
  };
}
function update() {
  if (measure !== "concept") save({ index, variant, qty });
  render();
}
root.onclick = (e) => {
  const b = e.target;
  if (b.dataset.tab !== undefined) index = +b.dataset.tab;
  else if (b.id === "minus" || b.id === "plus") qty += b.id === "plus" ? 1 : -1;
  else return;
  update();
};
render();
