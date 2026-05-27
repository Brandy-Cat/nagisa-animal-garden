const state = {
  screen: "start",
  step: 0,
  flowers: [0, 0, 0],
  activeEffect: "",
  soundOn: true,
  nagisaWave: 0,
  rabbitHop: 0,
  flowerBounce: -1,
  butterflyParty: 0,
  sparkles: [],
};

const GUIDE_STEPS = ["water", "sun", "butterfly"];

let audioContext = null;
let sparkleId = 0;
let sparkleTimeout = null;
let effectTimeout = null;
let flowerBounceTimeout = null;
let rootElement = null;

function ensureAudio() {
  if (!audioContext) {
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (!AudioContextClass) return null;
    audioContext = new AudioContextClass();
  }

  if (audioContext.state === "suspended") {
    audioContext.resume();
  }

  return audioContext;
}

function playTone(type, enabled = state.soundOn) {
  if (!enabled) return;

  const ctx = ensureAudio();
  if (!ctx) return;

  const config = {
    tap: [523.25, 0.05, 0.08],
    happy: [659.25, 0.08, 0.12],
    bloom: [783.99, 0.1, 0.14],
    celebration: [523.25, 0.1, 0.1, 659.25, 0.12, 0.2, 783.99, 0.16, 0.32],
  };

  const sequence = config[type];
  if (!sequence) return;

  for (let index = 0; index < sequence.length; index += 3) {
    const oscillator = ctx.createOscillator();
    const gain = ctx.createGain();
    const frequency = sequence[index];
    const duration = sequence[index + 1];
    const delay = sequence[index + 2];

    oscillator.type = "sine";
    oscillator.frequency.value = frequency;
    gain.gain.setValueAtTime(0.0001, ctx.currentTime + delay);
    gain.gain.exponentialRampToValueAtTime(0.08, ctx.currentTime + delay + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + delay + duration);
    oscillator.connect(gain);
    gain.connect(ctx.destination);
    oscillator.start(ctx.currentTime + delay);
    oscillator.stop(ctx.currentTime + delay + duration + 0.04);
  }
}

function resetSparkles() {
  state.sparkles = [];
}

function burstSparkles(source, count = 8) {
  const nextSparkles = Array.from({ length: count }, (_, index) => ({
    id: sparkleId++,
    source,
    left: `${10 + Math.random() * 80}%`,
    top: `${12 + Math.random() * 68}%`,
    delay: `${index * 0.04}s`,
  }));

  state.sparkles.push(...nextSparkles);

  if (sparkleTimeout) {
    window.clearTimeout(sparkleTimeout);
  }

  sparkleTimeout = window.setTimeout(() => {
    resetSparkles();
    render();
  }, 1500);
}

function animateNagisa() {
  state.nagisaWave += 1;
}

function animateRabbit() {
  state.rabbitHop += 1;
}

function bounceFlower(index) {
  state.flowerBounce = index;
  if (flowerBounceTimeout) {
    window.clearTimeout(flowerBounceTimeout);
  }
  flowerBounceTimeout = window.setTimeout(() => {
    state.flowerBounce = -1;
    render();
  }, 480);
}

function currentGuide() {
  if (state.screen !== "playing") return "";
  return GUIDE_STEPS[state.step] || "";
}

function startGame() {
  state.screen = "playing";
  state.step = 0;
  state.flowers = [0, 0, 0];
  state.activeEffect = "";
  state.flowerBounce = -1;
  state.butterflyParty = 0;
  resetSparkles();
  animateNagisa();
  animateRabbit();
  burstSparkles("start", 10);
  playTone("happy");
  render();
}

function resetGame() {
  state.screen = "start";
  state.step = 0;
  state.flowers = [0, 0, 0];
  state.activeEffect = "";
  state.flowerBounce = -1;
  state.butterflyParty = 0;
  resetSparkles();
  playTone("tap");
  render();
}

function toggleSound() {
  const nextSound = !state.soundOn;
  playTone("tap", nextSound);
  state.soundOn = nextSound;
  render();
}

function lightReaction(source) {
  playTone("tap");
  burstSparkles(source, 5);
  render();
}

function playfulTap(target) {
  if (state.screen === "start" && (target === "nagisa" || target === "rabbit")) {
    startGame();
    return;
  }

  if (target === "nagisa") {
    animateNagisa();
    playTone("happy");
    burstSparkles("nagisa", 6);
  }

  if (target === "rabbit") {
    animateRabbit();
    playTone("tap");
    burstSparkles("rabbit", 6);
  }

  if (target === "flower") {
    bounceFlower(1);
    playTone("happy");
    burstSparkles("flower", 4);
  }

  if (target === "butterfly") {
    state.butterflyParty += 1;
    playTone("tap");
    burstSparkles("butterfly", 4);
  }

  render();
}

function finishGame() {
  state.screen = "complete";
  state.activeEffect = "";
  state.butterflyParty = 4;
  animateNagisa();
  animateRabbit();
  burstSparkles("garden", 16);
  playTone("celebration");

  window.setTimeout(() => {
    animateRabbit();
    animateNagisa();
    burstSparkles("garden", 12);
    render();
  }, 260);

  window.setTimeout(() => {
    animateRabbit();
    burstSparkles("garden", 12);
    render();
  }, 520);
}

function runStep(action) {
  if (state.screen !== "playing") return;
  if (currentGuide() !== action) {
    lightReaction(action);
    return;
  }

  state.activeEffect = action;
  state.flowers[state.step] = 2;
  bounceFlower(state.step);
  animateNagisa();
  animateRabbit();
  if (action === "butterfly") {
    state.butterflyParty += 2;
  }
  burstSparkles(action, 10);
  playTone("bloom");

  if (effectTimeout) {
    window.clearTimeout(effectTimeout);
  }

  effectTimeout = window.setTimeout(() => {
    state.activeEffect = "";
    if (state.step >= 2) {
      finishGame();
    } else {
      state.step += 1;
    }
    render();
  }, 760);

  render();
}

function flowerFace(level) {
  if (level >= 2 || state.screen === "complete") return "😊";
  return "・︵・";
}

function renderFlowers() {
  return state.flowers
    .map((level, index) => {
      const classes = [
        "flower",
        `flower-level-${level}`,
        state.flowerBounce === index ? "flower-bounce" : "",
        state.screen === "complete" ? "complete" : "",
      ]
        .filter(Boolean)
        .join(" ");

      return `
        <button type="button" class="${classes}" data-action="flower" aria-label="おはな">
          <div class="petals">
            <span class="petal petal-a"></span>
            <span class="petal petal-b"></span>
            <span class="petal petal-c"></span>
            <span class="petal petal-d"></span>
            <span class="petal petal-e"></span>
          </div>
          <div class="flower-face">${flowerFace(level)}</div>
          <div class="stem"></div>
          <div class="leaf left"></div>
          <div class="leaf right"></div>
        </button>
      `;
    })
    .join("");
}

function renderSparkles() {
  return state.sparkles
    .map(
      (sparkle) => `
        <span
          class="sparkle sparkle-${sparkle.source}"
          style="left:${sparkle.left}; top:${sparkle.top}; animation-delay:${sparkle.delay};"
        >✨</span>
      `
    )
    .join("");
}

function renderTravelEffect() {
  if (state.activeEffect === "water") {
    return `
      <div class="travel water-travel">
        <span>💧</span>
        <span>💧</span>
        <span>💧</span>
      </div>
    `;
  }

  if (state.activeEffect === "sun") {
    return `
      <div class="travel sun-travel">
        <span>☀️</span>
        <span>✨</span>
        <span>✨</span>
      </div>
    `;
  }

  if (state.activeEffect === "butterfly") {
    return `
      <div class="travel butterfly-travel">
        <span>🦋</span>
        <span>✨</span>
      </div>
    `;
  }

  return "";
}

function renderGuideItem() {
  const guide = currentGuide();
  const isWater = guide === "water";
  const isSun = guide === "sun";
  const isButterfly = guide === "butterfly";

  return `
    <div class="guide-stage">
      <button
        type="button"
        class="guide-item watering-can ${isWater ? "suggest-primary" : "suggest-secondary"}"
        data-action="water"
        aria-label="みずやり"
      >
        <span class="guide-ring"></span>
        <span class="watering-shape">
          <span class="watering-body"></span>
          <span class="watering-handle"></span>
          <span class="watering-spout"></span>
          <span class="watering-nozzle"></span>
        </span>
        <span class="water-drops">💧💧</span>
      </button>

      <button
        type="button"
        class="guide-item sun-guide ${isSun ? "suggest-primary" : "suggest-secondary"}"
        data-action="sun"
        aria-label="おひさま"
      >
        <span class="guide-ring"></span>
        <span class="sun-face">☀️</span>
      </button>

      <button
        type="button"
        class="guide-item butterfly-guide ${isButterfly ? "suggest-primary" : "suggest-secondary"}"
        data-action="butterfly"
        aria-label="ちょうちょ"
      >
        <span class="guide-ring"></span>
        <span class="big-butterfly">🦋</span>
      </button>
    </div>
  `;
}

function renderStartPanel() {
  return `
    <div class="panel start-panel">
      <button type="button" class="main-action" data-action="start">
        <span class="main-action-glow"></span>
        <span class="main-action-icon">▶</span>
      </button>
    </div>
  `;
}

function renderRewardPanel() {
  return `
    <div class="panel complete-panel">
      <button type="button" class="main-action" data-action="reset">
        <span class="main-action-glow"></span>
        <span class="main-action-icon">↺</span>
      </button>
    </div>
  `;
}

function render() {
  if (!rootElement) {
    rootElement = document.getElementById("root");
  }

  if (!rootElement) return;

  rootElement.innerHTML = `
    <main class="app screen-${state.screen}">
      <div class="sky-glow glow-a"></div>
      <div class="sky-glow glow-b"></div>
      <div class="cloud cloud-a"></div>
      <div class="cloud cloud-b"></div>

      <header class="top-bar">
        <div class="title-wrap" aria-hidden="true">
          <div class="eyebrow">🌷 🦋 ☀️</div>
          <h1>なぎさちゃんと ふわふわ どうぶつガーデン</h1>
        </div>
        <button
          class="sound-button ${state.soundOn ? "sound-on" : "sound-off"}"
          type="button"
          data-action="toggle-sound"
          aria-label="${state.soundOn ? "おとを けす" : "おとを ならす"}"
        >
          <span class="sound-icon">${state.soundOn ? "♪" : "×"}</span>
        </button>
      </header>

      <section class="playfield">
        <div class="garden-center">
          <div class="garden">${renderFlowers()}</div>
          ${state.screen === "playing" ? renderGuideItem() : ""}
          ${renderTravelEffect()}
        </div>

        <div class="characters">
          <button
            type="button"
            class="character nagisa wave-${state.nagisaWave % 2} ${state.screen === "complete" ? "celebrate jumpy" : ""} ${state.screen === "playing" ? `look-${currentGuide()}` : "start-invite"}"
            data-action="nagisa"
            aria-label="なぎさちゃん"
          >
            <div class="nagisa-head">
              <div class="hair"></div>
              <div class="hair-bow"></div>
              <div class="face ${state.screen !== "start" ? "happy-face" : ""}">
                <span class="eye left"></span>
                <span class="eye right"></span>
                <span class="mouth"></span>
                <span class="cheek left"></span>
                <span class="cheek right"></span>
              </div>
            </div>
            <div class="nagisa-body">
              <span class="arm left"></span>
              <span class="dress"></span>
              <span class="arm right"></span>
              <span class="legs"></span>
            </div>
          </button>

          <button
            type="button"
            class="character rabbit hop-${state.rabbitHop % 2} ${state.screen === "complete" ? "celebrate" : ""} ${state.screen === "start" ? "start-invite" : ""}"
            data-action="rabbit"
            aria-label="うさぎ"
          >
            <div class="rabbit-ears">
              <span class="ear left"></span>
              <span class="ear right"></span>
            </div>
            <div class="rabbit-face">
              <span class="eye left"></span>
              <span class="eye right"></span>
              <span class="nose"></span>
            </div>
            <div class="rabbit-feet"></div>
          </button>
        </div>

        <div class="free-butterflies" aria-hidden="true">
          <div class="butterfly butterfly-a">🦋</div>
          <div class="butterfly butterfly-b">🦋</div>
          ${state.screen === "complete" ? '<div class="butterfly butterfly-c">🦋</div><div class="butterfly butterfly-d">🦋</div>' : ""}
        </div>

        ${renderSparkles()}
      </section>

      <footer class="control-panel">
        ${state.screen === "start" ? renderStartPanel() : ""}
        ${state.screen === "complete" ? renderRewardPanel() : ""}
      </footer>
    </main>
  `;

  bindInteractions();
}

function bindInteractions() {
  if (!rootElement) return;

  rootElement.querySelectorAll("[data-action='start']").forEach((element) => {
    element.onclick = startGame;
  });

  rootElement.querySelectorAll("[data-action='reset']").forEach((element) => {
    element.onclick = resetGame;
  });

  rootElement.querySelectorAll("[data-action='toggle-sound']").forEach((element) => {
    element.onclick = toggleSound;
  });

  rootElement.querySelectorAll("[data-action='water']").forEach((element) => {
    element.onclick = () => runStep("water");
  });

  rootElement.querySelectorAll("[data-action='sun']").forEach((element) => {
    element.onclick = () => runStep("sun");
  });

  rootElement.querySelectorAll("[data-action='butterfly']").forEach((element) => {
    element.onclick = () => runStep("butterfly");
  });

  rootElement.querySelectorAll("[data-action='nagisa']").forEach((element) => {
    element.onclick = () => playfulTap("nagisa");
  });

  rootElement.querySelectorAll("[data-action='rabbit']").forEach((element) => {
    element.onclick = () => playfulTap("rabbit");
  });

  rootElement.querySelectorAll("[data-action='flower']").forEach((element) => {
    element.onclick = () => playfulTap("flower");
  });
}

render();
