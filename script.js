const pages = [...document.querySelectorAll(".page")];

let busy = false;
function showPage(id) {
  const current = pages.find(p => p.classList.contains("active"));
  if (busy || (current && current.id === id)) return;
  busy = true;
  const swap = () => {
    pages.forEach(p => { p.classList.remove("leaving"); p.classList.toggle("active", p.id === id); });
    window.scrollTo(0, 0);
    busy = false;
    if (id === "final") launchConfetti();
  };
  if (current) { current.classList.add("leaving"); setTimeout(swap, 750); } else swap();
}

const giftBtn = document.getElementById("open-gift");
giftBtn.addEventListener("click", () => {
  if (giftBtn.classList.contains("opening")) return;
  giftBtn.classList.add("opening");
  setTimeout(() => showPage("menu"), 1500);
  setTimeout(() => giftBtn.classList.remove("opening"), 2600);
});
document.querySelectorAll("[data-go]").forEach(button => {
  button.addEventListener("click", () => showPage(button.dataset.go));
});
document.querySelectorAll("[data-back]").forEach(button => {
  button.addEventListener("click", () => showPage(button.dataset.back));
});
const cakeBtn = document.getElementById("open-final");
cakeBtn.addEventListener("click", () => {
  if (cakeBtn.classList.contains("blown")) return;
  cakeBtn.classList.add("blown");
  setTimeout(() => showPage("final"), 1300);
  setTimeout(() => cakeBtn.classList.remove("blown"), 2600);
});

const audio = document.getElementById("birthday-audio");
const vinyl = document.getElementById("vinyl");
const playButton = document.getElementById("play-button");
const playSymbol = playButton.querySelector(".play-symbol use");
const setIcon = n => playSymbol.setAttribute("href", "#i-" + n);
const playLabel = playButton.querySelector("span:last-child");

playButton.addEventListener("click", async () => {
  if (!audio.getAttribute("src")) return;
  if (audio.paused) {
    try {
      await audio.play();
      vinyl.classList.add("playing");
      setIcon("pause");
      playLabel.textContent = "Pause song";
    } catch {
      playLabel.textContent = "Add the audio file first";
    }
  } else {
    audio.pause();
    vinyl.classList.remove("playing");
    setIcon("play");
    playLabel.textContent = "Play song";
  }
});
audio.addEventListener("ended", () => {
  vinyl.classList.remove("playing");
  setIcon("play");
  playLabel.textContent = "Play song";
});

let confettiMade = false;
function launchConfetti() {
  if (confettiMade) return;
  confettiMade = true;
  const layer = document.getElementById("confetti-layer");
  for (let i = 0; i < 55; i++) {
    const piece = document.createElement("i");
    piece.className = "confetti";
    piece.style.left = `${Math.random() * 100}%`;
    piece.style.animationDelay = `${Math.random() * 5}s`;
    piece.style.animationDuration = `${5 + Math.random() * 6}s`;
    piece.style.transform = `rotate(${Math.random() * 180}deg)`;
    layer.appendChild(piece);
  }
}

// Decorative background sparkles (SVG) and drifting petals
const sparkleField = document.querySelector(".sparkle-field");
for (let i = 0; i < 26; i++) {
  const s = document.createElement("span");
  s.className = "bg-sparkle";
  s.innerHTML = i % 3 === 0 ? '<svg class="ic"><use href="#i-spark2"/></svg>' : "<b></b>";
  s.style.cssText = `left:${Math.random()*100}%;top:${Math.random()*100}%;opacity:${.15+Math.random()*.35};font-size:${8+Math.random()*14}px;animation-duration:${4+Math.random()*7}s;animation-delay:${Math.random()*4}s`;
  sparkleField.appendChild(s);
}
for (let i = 0; i < 16; i++) {
  const p = document.createElement("i");
  p.className = "petal";
  p.style.cssText = `left:${Math.random()*100}%;--dx:${(Math.random()-.5)*160}px;--s:${.6+Math.random()*.9};animation-duration:${16+Math.random()*16}s;animation-delay:${-Math.random()*30}s`;
  sparkleField.appendChild(p);
}
