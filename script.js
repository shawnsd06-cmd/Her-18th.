const pages = [...document.querySelectorAll(".page")];

let busy = false;
function showPage(id) {
  const current = pages.find((p) => p.classList.contains("active"));
  if (busy || (current && current.id === id)) return;
  busy = true;
  const swap = () => {
    pages.forEach((p) => {
      p.classList.remove("leaving");
      p.classList.toggle("active", p.id === id);
    });
    window.scrollTo(0, 0);
    busy = false;
    if (id === "final") launchConfetti();
  };
  if (current) {
    current.classList.add("leaving");
    setTimeout(swap, 750);
  } else swap();
}

const giftBtn = document.getElementById("open-gift");
giftBtn.addEventListener("click", () => {
  if (giftBtn.classList.contains("opening")) return;
  giftBtn.classList.add("opening");
  setTimeout(() => showPage("menu"), 1500);
  setTimeout(() => giftBtn.classList.remove("opening"), 2600);
});
document.querySelectorAll("[data-go]").forEach((button) => {
  button.addEventListener("click", () => showPage(button.dataset.go));
});
document.querySelectorAll("[data-back]").forEach((button) => {
  button.addEventListener("click", () => showPage(button.dataset.back));
});
const cakeBtn = document.getElementById("open-final");
cakeBtn.addEventListener("click", () => {
  if (cakeBtn.classList.contains("blown")) return;
  cakeBtn.classList.add("blown");
  setTimeout(() => showPage("final"), 1300);
  setTimeout(() => cakeBtn.classList.remove("blown"), 2600);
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
  s.innerHTML =
    i % 3 === 0 ? '<svg class="ic"><use href="#i-spark2"/></svg>' : "<b></b>";
  s.style.cssText = `left:${Math.random() * 100}%;top:${Math.random() * 100}%;opacity:${0.15 + Math.random() * 0.35};font-size:${8 + Math.random() * 14}px;animation-duration:${4 + Math.random() * 7}s;animation-delay:${Math.random() * 4}s`;
  sparkleField.appendChild(s);
}
for (let i = 0; i < 16; i++) {
  const p = document.createElement("i");
  p.className = "petal";
  p.style.cssText = `left:${Math.random() * 100}%;--dx:${(Math.random() - 0.5) * 160}px;--s:${0.6 + Math.random() * 0.9};animation-duration:${16 + Math.random() * 16}s;animation-delay:${-Math.random() * 30}s`;
  sparkleField.appendChild(p);
}

// ===== Music carousel (replaces the old single-song audio block) =====
(() => {
  // To add a song: copy one line, change the details, upload the mp3.
  // c = [sleeve1, sleeve2, label1, label2]
  const tracks = [
    {
      title: "The A Team",
      artist: "Ed Sheeran",
      src: "assets/audio/the-a-team.mp3",
      note: "for the days you need someone to be gentle with you",
      c: ["#e9b4c8", "#f9e0e9", "#f4c7d8", "#d985a5"],
    },
    {
      title: "Transform",
      artist: "Daniel Caesar",
      src: "assets/audio/transform.mp3",
      note: "for the version of you that keeps growing",
      c: ["#d9b8e0", "#f6e4f3", "#e9c9ee", "#b98ac9"],
    },
    {
      title: "Off My Face",
      artist: "Justin Bieber",
      src: "assets/audio/off-my-face.mp3",
      note: "for the soft, lucky, happy days",
      c: ["#f3c1b4", "#fde8e1", "#fbd3c6", "#e8957f"],
    },
  ];

  const $ = (id) => document.getElementById(id);
  const audio = $("birthday-audio"),
    track = $("car-track"),
    viewport = $("car-viewport");
  const dotsBox = $("car-dots"),
    info = $("track-info"),
    seek = $("seek");
  const playBtn = $("play-button"),
    playUse = playBtn.querySelector("use"),
    playLabel = playBtn.querySelector("span:last-child");
  const SLIDE = 300,
    GAP = 18,
    n = tracks.length;
  let index = 0,
    dragged = false;

  const flower =
    '<svg class="ic" aria-hidden="true"><use href="#i-flower"/></svg>';
  const heart =
    '<svg class="ic" aria-hidden="true"><use href="#i-heart"/></svg>';
  tracks.forEach((t, i) => {
    const s = document.createElement("div");
    s.className = "slide";
    s.style.cssText = `--s1:${t.c[0]};--s2:${t.c[1]};--l1:${t.c[2]};--l2:${t.c[3]}`;
    s.innerHTML = `<div class="record-stage">
      <div class="record-sleeve"><div class="sleeve-flower">${flower}</div><span>for iza, with love</span><small>NO. ${i + 1}</small></div>
      <div class="vinyl"><div class="vinyl-label"><span>${t.title.toUpperCase()}</span><small>${t.artist.toUpperCase()}</small><i>${heart}</i></div></div>
      <div class="record-needle"></div></div>`;
    s.addEventListener("click", () => {
      if (dragged) {
        dragged = false;
        return;
      }
      if (i !== index) go(i);
    });
    track.appendChild(s);
    const d = document.createElement("button");
    d.setAttribute("aria-label", "Song " + (i + 1) + ": " + t.title);
    d.addEventListener("click", () => go(i));
    dotsBox.appendChild(d);
  });
  const slides = [...track.children],
    dots = [...dotsBox.children];

  function layout() {
    const w = viewport.clientWidth;
    if (!w) return;
    track.style.transform = `translateX(${w / 2 - (index * (SLIDE + GAP) + SLIDE / 2)}px)`;
    slides.forEach((s, i) => s.classList.toggle("active", i === index));
    dots.forEach((d, i) => d.classList.toggle("on", i === index));
  }
  function ui() {
    const on = !audio.paused;
    slides.forEach((s, i) =>
      s.classList.toggle("is-playing", on && i === index),
    );
    info.classList.toggle("playing", on);
    playUse.setAttribute("href", on ? "#i-pause" : "#i-play");
    playLabel.textContent = on ? "Pause song" : "Play song";
  }
  function load(i, animate) {
    const t = tracks[i];
    audio.src = t.src;
    $("track-title").textContent = t.title;
    $("track-artist").textContent = t.artist;
    $("track-note").textContent = t.note;
    seek.value = 0;
    seek.style.setProperty("--p", "0%");
    $("time-cur").textContent = "0:00";
    $("time-dur").textContent = "0:00";
    if (animate) {
      info.classList.remove("swap");
      void info.offsetWidth;
      info.classList.add("swap");
    }
  }
  function play() {
    audio.play().catch(() => {
      playLabel.textContent = "Add the audio file first";
    });
  }
  function go(i) {
    const wasPlaying = !audio.paused;
    audio.pause();
    index = (i + n) % n;
    load(index, true);
    layout();
    ui();
    if (wasPlaying) play();
  }

  playBtn.addEventListener("click", () =>
    audio.paused ? play() : audio.pause(),
  );
  $("car-prev").addEventListener("click", () => go(index - 1));
  $("car-next").addEventListener("click", () => go(index + 1));
  ["play", "pause"].forEach((e) => audio.addEventListener(e, ui));
  audio.addEventListener("ended", () => {
    if (index < n - 1) {
      go(index + 1);
      play();
    } else {
      ui();
    }
  });
  audio.addEventListener("error", () => {
    playLabel.textContent = "Add the audio file first";
  });

  const fmt = (s) =>
    isFinite(s)
      ? Math.floor(s / 60) + ":" + String(Math.floor(s % 60)).padStart(2, "0")
      : "0:00";
  audio.addEventListener("loadedmetadata", () => {
    $("time-dur").textContent = fmt(audio.duration);
  });
  audio.addEventListener("timeupdate", () => {
    if (!isFinite(audio.duration)) return;
    const p = (audio.currentTime / audio.duration) * 100;
    seek.value = p * 10;
    seek.style.setProperty("--p", p + "%");
    $("time-cur").textContent = fmt(audio.currentTime);
  });
  seek.addEventListener("input", () => {
    if (isFinite(audio.duration))
      audio.currentTime = (seek.value / 1000) * audio.duration;
    seek.style.setProperty("--p", seek.value / 10 + "%");
  });

  // swipe
  let startX = null;
  viewport.addEventListener("pointerdown", (e) => {
    startX = e.clientX;
  });
  viewport.addEventListener("pointerup", (e) => {
    if (startX === null) return;
    const dx = e.clientX - startX;
    startX = null;
    if (Math.abs(dx) > 40) {
      dragged = true;
      go(index + (dx < 0 ? 1 : -1));
      setTimeout(() => (dragged = false), 60);
    }
  });
  viewport.addEventListener("pointercancel", () => {
    startX = null;
  });
  document.addEventListener("keydown", (e) => {
    if (!$("music").classList.contains("active")) return;
    if (e.key === "ArrowLeft") go(index - 1);
    if (e.key === "ArrowRight") go(index + 1);
  });

  load(0, false);
  track.classList.add("no-anim");
  layout();
  requestAnimationFrame(() =>
    requestAnimationFrame(() => track.classList.remove("no-anim")),
  );
  new ResizeObserver(() => {
    track.classList.add("no-anim");
    layout();
    requestAnimationFrame(() => track.classList.remove("no-anim"));
  }).observe(viewport);
  ui();
})();
