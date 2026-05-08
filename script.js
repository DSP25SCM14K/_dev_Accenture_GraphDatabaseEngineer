const phrases = [
  "queryable at scale.",
  "fresh within minutes.",
  "grounded for agents.",
  "tuned before it hurts.",
  "observable in production."
];

const dynamicText = document.querySelector("#dynamicText");
let phraseIndex = 0;

setInterval(() => {
  if (!dynamicText) return;
  dynamicText.classList.add("is-switching");
  setTimeout(() => {
    phraseIndex = (phraseIndex + 1) % phrases.length;
    dynamicText.textContent = phrases[phraseIndex];
    dynamicText.classList.remove("is-switching");
  }, 240);
}, 2300);

const revealObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("visible");
        revealObserver.unobserve(entry.target);
      }
    });
  },
  { threshold: 0.14 }
);

document.querySelectorAll(".reveal").forEach((element) => revealObserver.observe(element));

const countObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      const counter = entry.target;
      const target = Number(counter.dataset.count || "0");
      const duration = 900;
      const start = performance.now();

      const update = (now) => {
        const progress = Math.min((now - start) / duration, 1);
        const eased = 1 - Math.pow(1 - progress, 3);
        counter.textContent = Math.round(target * eased);
        if (progress < 1) requestAnimationFrame(update);
      };

      requestAnimationFrame(update);
      countObserver.unobserve(counter);
    });
  },
  { threshold: 0.55 }
);

document.querySelectorAll(".metric-number").forEach((counter) => countObserver.observe(counter));

const canvas = document.querySelector("#signalCanvas");
const ctx = canvas?.getContext("2d");
let width = 0;
let height = 0;
let particles = [];

function resizeCanvas() {
  if (!canvas || !ctx) return;
  const ratio = window.devicePixelRatio || 1;
  width = window.innerWidth;
  height = window.innerHeight;
  canvas.width = Math.floor(width * ratio);
  canvas.height = Math.floor(height * ratio);
  canvas.style.width = `${width}px`;
  canvas.style.height = `${height}px`;
  ctx.setTransform(ratio, 0, 0, ratio, 0, 0);

  const count = Math.min(78, Math.max(32, Math.floor(width / 18)));
  particles = Array.from({ length: count }, (_, index) => ({
    x: Math.random() * width,
    y: Math.random() * height,
    vx: (Math.random() - 0.5) * 0.36,
    vy: (Math.random() - 0.5) * 0.36,
    size: 1 + Math.random() * 1.8,
    color: index % 5 === 0 ? "#f4c84f" : index % 3 === 0 ? "#7da8ff" : "#24e7d5"
  }));
}

function animateCanvas() {
  if (!ctx) return;
  ctx.clearRect(0, 0, width, height);

  particles.forEach((particle, i) => {
    particle.x += particle.vx;
    particle.y += particle.vy;

    if (particle.x < 0 || particle.x > width) particle.vx *= -1;
    if (particle.y < 0 || particle.y > height) particle.vy *= -1;

    ctx.beginPath();
    ctx.arc(particle.x, particle.y, particle.size, 0, Math.PI * 2);
    ctx.fillStyle = particle.color;
    ctx.globalAlpha = 0.62;
    ctx.fill();

    for (let j = i + 1; j < particles.length; j += 1) {
      const other = particles[j];
      const dx = particle.x - other.x;
      const dy = particle.y - other.y;
      const distance = Math.hypot(dx, dy);
      if (distance < 118) {
        ctx.beginPath();
        ctx.moveTo(particle.x, particle.y);
        ctx.lineTo(other.x, other.y);
        ctx.strokeStyle = "#5c7187";
        ctx.globalAlpha = (1 - distance / 118) * 0.22;
        ctx.lineWidth = 1;
        ctx.stroke();
      }
    }
  });

  ctx.globalAlpha = 1;
  requestAnimationFrame(animateCanvas);
}

if (canvas && ctx) {
  resizeCanvas();
  animateCanvas();
  window.addEventListener("resize", resizeCanvas);
}
