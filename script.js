// Web3Forms uses this shared endpoint and the public access key below.
const WAITLIST_ENDPOINT = "https://api.web3forms.com/submit";
// The public access key is submitted with the form payload.
const WEB3FORMS_ACCESS_KEY = "fe83a59b-2399-435f-8a39-2c83ed41533d";

const canvas = document.getElementById("hero-canvas");
const visualizer = document.querySelector(".visualizer-wrap");
const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

if (canvas && visualizer) {
  const context = canvas.getContext("2d", { alpha: true });

  if (context) {
    const rows = 15;
    const columns = 24;
    const particles = [];
    const pointer = { x: 0, y: 0, targetX: 0, targetY: 0 };
    let width = 0;
    let height = 0;
    let pixelRatio = 1;
    let frame = 0;

    for (let row = 0; row < rows; row += 1) {
      const latitude = (row / (rows - 1)) * Math.PI;

      for (let column = 0; column < columns; column += 1) {
        const longitude = (column / columns) * Math.PI * 2;
        const index = row * columns + column;
        const group = Math.floor(index / 120);
        const localIndex = index % 120;
        const cardColumn = localIndex % 10;
        const cardRow = Math.floor(localIndex / 10);
        const cardOffset = (group - 1) * 1.28;

        particles.push({
          sphere: {
            x: Math.sin(latitude) * Math.cos(longitude) * 1.22,
            y: Math.cos(latitude) * 1.22,
            z: Math.sin(latitude) * Math.sin(longitude) * 1.22,
          },
          document: {
            x: cardOffset + (cardColumn / 9 - 0.5) * 0.94,
            y: 0.63 - (cardRow / 11) * 1.26,
            z: 0.12 + Math.sin(cardColumn * 0.7 + cardRow) * 0.035,
          },
          row,
          column,
        });
      }
    }

    function resizeCanvas() {
      const bounds = canvas.getBoundingClientRect();
      width = bounds.width;
      height = bounds.height;
      pixelRatio = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(width * pixelRatio);
      canvas.height = Math.round(height * pixelRatio);
      context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
      if (prefersReducedMotion) draw(0);
    }

    function draw(timestamp) {
      if (!width || !height) return;

      const cycle = prefersReducedMotion ? 0 : (Math.sin(timestamp * 0.00022 - Math.PI / 2) + 1) / 2;
      const morph = cycle * cycle * (3 - 2 * cycle);
      const scale = Math.min(width, height) / 3.65;
      const spin = prefersReducedMotion ? 0.25 : timestamp * 0.00012;
      const rotationX = 0.16 + pointer.y * 0.14;
      const rotationY = spin + pointer.x * 0.22;
      const projected = [];

      context.clearRect(0, 0, width, height);
      pointer.x += (pointer.targetX - pointer.x) * 0.045;
      pointer.y += (pointer.targetY - pointer.y) * 0.045;

      for (const particle of particles) {
        const breathing = 1 + Math.sin(timestamp * 0.0015 + particle.column * 0.22) * 0.018;
        let x = particle.sphere.x * (1 - morph) + particle.document.x * morph;
        let y = particle.sphere.y * (1 - morph) + particle.document.y * morph;
        let z = particle.sphere.z * (1 - morph) + particle.document.z * morph;
        x *= breathing;
        y *= breathing;

        const rotatedX = x * Math.cos(rotationY) - z * Math.sin(rotationY);
        const turnedZ = x * Math.sin(rotationY) + z * Math.cos(rotationY);
        const finalY = y * Math.cos(rotationX) - turnedZ * Math.sin(rotationX);
        const finalZ = y * Math.sin(rotationX) + turnedZ * Math.cos(rotationX);
        const perspective = 4.1 / (4.1 - finalZ);

        projected.push({
          x: width / 2 + rotatedX * scale * perspective,
          y: height / 2 + finalY * scale * perspective,
          z: finalZ,
        });
      }

      const connectionAlpha = 0.14 + morph * 0.24;
      context.lineWidth = 0.65;
      context.strokeStyle = `rgba(198, 239, 117, ${connectionAlpha})`;
      context.beginPath();

      for (let row = 0; row < rows; row += 1) {
        for (let column = 0; column < columns; column += 1) {
          const index = row * columns + column;
          const point = projected[index];
          const right = projected[row * columns + ((column + 1) % columns)];
          const below = row + 1 < rows ? projected[(row + 1) * columns + column] : null;

          if (Math.abs(point.x - right.x) < 70 && Math.abs(point.y - right.y) < 70) {
            context.moveTo(point.x, point.y);
            context.lineTo(right.x, right.y);
          }
          if (below && Math.abs(point.x - below.x) < 70 && Math.abs(point.y - below.y) < 70) {
            context.moveTo(point.x, point.y);
            context.lineTo(below.x, below.y);
          }
        }
      }

      context.stroke();

      for (const point of projected) {
        const depth = Math.max(0.35, Math.min(1, (point.z + 1.3) / 2.4));
        context.beginPath();
        context.fillStyle = `rgba(221, 255, 139, ${0.38 + depth * 0.52})`;
        context.arc(point.x, point.y, 0.85 + depth * 0.95, 0, Math.PI * 2);
        context.fill();
      }

      if (morph > 0.56) visualizer.classList.add("is-morphed");
      else visualizer.classList.remove("is-morphed");
      if (!prefersReducedMotion) frame = requestAnimationFrame(draw);
    }

    const observer = new ResizeObserver(resizeCanvas);
    observer.observe(canvas);
    canvas.addEventListener("pointermove", (event) => {
      const bounds = canvas.getBoundingClientRect();
      pointer.targetX = ((event.clientX - bounds.left) / bounds.width - 0.5) * 2;
      pointer.targetY = ((event.clientY - bounds.top) / bounds.height - 0.5) * 2;
    });
    canvas.addEventListener("pointerleave", () => {
      pointer.targetX = 0;
      pointer.targetY = 0;
    });
    window.addEventListener("beforeunload", () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
    }, { once: true });
    resizeCanvas();
    if (!prefersReducedMotion) frame = requestAnimationFrame(draw);
  }
}

const fadeItems = document.querySelectorAll(".fade-up");
if ("IntersectionObserver" in window) {
  const revealObserver = new IntersectionObserver((entries, observer) => {
    for (const entry of entries) {
      if (entry.isIntersecting) {
        entry.target.classList.add("visible");
        observer.unobserve(entry.target);
      }
    }
  }, { threshold: 0.14 });
  fadeItems.forEach((item) => revealObserver.observe(item));
} else {
  fadeItems.forEach((item) => item.classList.add("visible"));
}

const demoSteps = [
  {
    meta: "COURSE OVERVIEW · BIO 201",
    heading: "A syllabus that works for you.",
    description: "Your course outline becomes the map for everything you learn this semester.",
    topics: [
      ["Cell structure & function", "Week 01 · Key concepts identified"],
      ["Genetics & inheritance", "Week 02 · Ready for your lecture"],
      ["Evolutionary biology", "Week 03 · Coming up"],
    ],
    progress: 21,
    progressLabel: "SYLLABUS ADDED · 1 OF 12 WEEKS",
  },
  {
    meta: "LECTURE CAPTURE · WEEK 04",
    heading: "Stay present. We'll keep up.",
    description: "Record the full lecture offline and upload it later. Your syllabus keeps the notes focused.",
    topics: [
      ["Lecture recording saved", "48 min · Ready to upload"],
      ["Key ideas detected", "Neural networks · 6 concepts"],
      ["No connection needed", "Audio saved safely on your device"],
    ],
    progress: 55,
    progressLabel: "LECTURE CAPTURED · READY TO SYNC",
  },
  {
    meta: "YOUR STUDY GUIDE · WEEK 04",
    heading: "Everything starts to connect.",
    description: "Each new lecture fits into what you already learned—one searchable study guide, all semester.",
    topics: [
      ["Neural networks", "Week 04 · 8 ideas connected"],
      ["Machine learning", "Linked to Week 03 · 4 references"],
      ["Exam review guide", "Growing with every lecture"],
    ],
    progress: 82,
    progressLabel: "STUDY GUIDE GROWING · 4 OF 12 WEEKS",
  },
];

const demoElements = {
  meta: document.getElementById("demo-meta"),
  heading: document.getElementById("demo-heading"),
  description: document.getElementById("demo-description"),
  topicTitles: [0, 1, 2].map((index) => document.getElementById(`demo-topic-title${index ? `-${index + 1}` : ""}`)),
  topicDetails: [0, 1, 2].map((index) => document.getElementById(`demo-topic-detail${index ? `-${index + 1}` : ""}`)),
  progress: document.getElementById("demo-progress"),
  progressLabel: document.getElementById("demo-progress-label"),
};

document.querySelectorAll(".demo-step").forEach((button) => {
  button.addEventListener("click", () => {
    const selectedIndex = Number(button.dataset.demoStep);
    const step = demoSteps[selectedIndex];
    if (!step) return;

    document.querySelectorAll(".demo-step").forEach((stepButton) => {
      const isSelected = stepButton === button;
      stepButton.classList.toggle("is-active", isSelected);
      stepButton.setAttribute("aria-pressed", String(isSelected));
    });

    demoElements.meta.textContent = step.meta;
    demoElements.heading.textContent = step.heading;
    demoElements.description.textContent = step.description;
    step.topics.forEach(([title, detail], index) => {
      demoElements.topicTitles[index].textContent = title;
      demoElements.topicDetails[index].textContent = detail;
    });
    demoElements.progress.style.width = `${step.progress}%`;
    demoElements.progressLabel.textContent = step.progressLabel;
  });
});

const form = document.getElementById("waitlist-form");
const formStatus = document.getElementById("form-status");
const submitButton = document.getElementById("submit-button");
const successPanel = document.getElementById("success-panel");
const queuePosition = document.getElementById("queue-position");

form.addEventListener("submit", async (event) => {
  event.preventDefault();
  formStatus.textContent = "";

  if (!form.reportValidity()) return;

  if (!WAITLIST_ENDPOINT) {
    formStatus.textContent = "The waitlist isn't connected yet. Add your form endpoint in script.js to accept signups.";
    return;
  }

  if (WAITLIST_ENDPOINT.includes("web3forms.com") && !WEB3FORMS_ACCESS_KEY) {
    formStatus.textContent = "Add your Web3Forms access key in script.js before accepting signups.";
    return;
  }

  submitButton.disabled = true;
  submitButton.classList.add("is-loading");

  const formData = new FormData(form);
  const payload = Object.fromEntries(formData.entries());
  if (WAITLIST_ENDPOINT.includes("web3forms.com")) {
    payload.access_key = WEB3FORMS_ACCESS_KEY;
  }

  try {
    const response = await fetch(WAITLIST_ENDPOINT, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      body: JSON.stringify(payload),
    });
    const result = await response.json().catch(() => null);

    if (!response.ok) {
      const providerMessage = result?.errors?.map((error) => error.message).filter(Boolean).join(" ");
      throw new Error(providerMessage || `The request failed (${response.status}). Please try again.`);
    }

    const position = result?.queue_position ?? result?.position ?? result?.data?.position;
    queuePosition.textContent = position !== undefined && position !== null && String(position).trim()
      ? `Your queue position: #${String(position).replace(/^#/, "")}`
      : "Your place in line is being confirmed.";
    form.hidden = true;
    successPanel.hidden = false;
  } catch (error) {
    console.error("Waitlist submission failed:", error);
    formStatus.textContent = error instanceof Error
      ? error.message
      : "We couldn't submit your request. Please try again.";
  } finally {
    submitButton.disabled = false;
    submitButton.classList.remove("is-loading");
  }
});
