"use strict";

(() => {
  const PIX_KEY = "0fec9f1a-698f-46b9-9a8f-533ed1aaa298";
  const PROCESSING_STEP_DURATION = 950;
  const PROCESSING_STEPS = [
    "Iniciando consulta",
    "Buscando informações",
    "Analisando dados",
    "Calculando valor",
    "Finalizando consulta"
  ];
  const IMPACT_DURATION = 850;
  const JOKE_REVEAL_DELAY = 3200;

  const screenNames = ["intro", "processing", "reveal", "joke", "presentation", "donation", "journey"];
  const screens = Object.fromEntries(screenNames.map((name) => [
    name,
    document.querySelector(`[data-pix-screen="${name}"]`)
  ]));

  const startButton = document.querySelector("[data-pix-start]");
  const restartButton = document.querySelector("[data-pix-restart]");
  const presentationButton = document.querySelector("[data-pix-presentation]");
  const journeyButton = document.querySelector("[data-pix-journey]");
  const presentationProjectsButton = document.querySelector("[data-pix-presentation-projects]");
  const continueDonationButton = document.querySelector("[data-pix-continue-donation]");
  const copyButton = document.querySelector("[data-pix-copy]");
  const pixKeyDisplay = document.querySelector("[data-pix-key-display]");
  const pixStatus = document.querySelector("[data-pix-status]");
  const processingMessage = document.querySelector("[data-pix-processing-message]");
  const processingPercent = document.querySelector("[data-pix-processing-percent]");
  const processingStep = document.querySelector("[data-pix-processing-step]");
  const progressBar = document.querySelector("[data-pix-progress]");
  const progressFill = document.querySelector("[data-pix-progress-fill]");
  const impactOverlay = document.querySelector("[data-pix-impact]");
  const experience = document.querySelector(".pix-page");
  const portfolio = document.getElementById("portfolio");
  const warkoPage = document.getElementById("warko");
  const warkoWalker = document.querySelector("[data-warko-walker]");
  const warkoBubble = document.querySelector("[data-warko-bubble]");
  const warkoPhrases = [
    "E aí, mano!",
    "Eu sou o warko, mascote da A.RISE!",
    "Já jogou ON RED hoje?",
    "A.RISE é um universo, não um projeto só.",
    "Clica em mim de novo, vai."
  ];

  let processingTimer = null;
  let impactTimer = null;
  let jokeRevealTimer = null;
  let isProcessing = false;
  let isCopying = false;

  function showScreen(name, withImpact = false) {
    const target = screens[name];
    if (!target) {
      console.error(`[A.RISE] Tela não encontrada: ${name}`);
      return;
    }

    if (jokeRevealTimer !== null) window.clearTimeout(jokeRevealTimer);
    jokeRevealTimer = null;
    Object.entries(screens).forEach(([screenName, screen]) => {
      if (!screen) return;
      const active = screenName === name;
      screen.hidden = !active;
      screen.setAttribute("aria-hidden", String(!active));
    });

    if (impactTimer !== null) window.clearTimeout(impactTimer);
    if (impactOverlay) {
      impactOverlay.hidden = !withImpact;
      if (withImpact) {
        impactTimer = window.setTimeout(() => {
          impactOverlay.hidden = true;
          impactTimer = null;
        }, IMPACT_DURATION);
      }
    }

    if (name === "reveal") {
      jokeRevealTimer = window.setTimeout(() => {
        showScreen("joke");
        targetJokeAnimation();
        jokeRevealTimer = null;
      }, JOKE_REVEAL_DELAY);
    }

    const heading = target.querySelector("h1");
    const focusTarget = heading || target;
    focusTarget.setAttribute("tabindex", "-1");
    focusTarget.focus();
  }

  function targetJokeAnimation() {
    const jokeScreen = screens.joke;
    if (jokeScreen) requestAnimationFrame(() => jokeScreen.classList.add("is-visible"));
  }

  function updateProcessingProgress(stepIndex) {
    const percent = Math.round(((stepIndex + 1) / PROCESSING_STEPS.length) * 100);
    if (processingMessage) processingMessage.textContent = PROCESSING_STEPS[stepIndex];
    if (processingPercent) processingPercent.textContent = String(percent).padStart(2, "0") + "%";
    if (processingStep) processingStep.textContent = `ETAPA ${String(stepIndex + 1).padStart(2, "0")} / ${String(PROCESSING_STEPS.length).padStart(2, "0")}`;
    if (progressBar) progressBar.setAttribute("aria-valuenow", String(percent));
    if (progressFill) progressFill.style.width = percent + "%";
  }

  function runProcessingStep(stepIndex = 0) {
    updateProcessingProgress(stepIndex);
    processingTimer = window.setTimeout(() => {
      if (stepIndex + 1 < PROCESSING_STEPS.length) {
        runProcessingStep(stepIndex + 1);
        return;
      }
      processingTimer = null;
      isProcessing = false;
      if (startButton) startButton.disabled = false;
      showScreen("reveal", true);
    }, PROCESSING_STEP_DURATION);
  }

  function startExperience() {
    if (isProcessing || !startButton) return;
    isProcessing = true;
    startButton.disabled = true;
    if (progressFill) progressFill.style.width = "0%";
    if (progressBar) progressBar.setAttribute("aria-valuenow", "0");
    if (processingPercent) processingPercent.textContent = "00%";
    if (processingStep) processingStep.textContent = "ETAPA 00 / 05";
    showScreen("processing");
    runProcessingStep(0);
  }

  function restartExperience() {
    if (processingTimer !== null) window.clearTimeout(processingTimer);
    processingTimer = null;
    isProcessing = false;
    if (startButton) startButton.disabled = false;
    showScreen("intro");
  }

  function openPortfolio() {
    if (!experience || !portfolio) return;
    if (processingTimer !== null) window.clearTimeout(processingTimer);
    if (impactTimer !== null) window.clearTimeout(impactTimer);
    if (jokeRevealTimer !== null) window.clearTimeout(jokeRevealTimer);
    processingTimer = null;
    jokeRevealTimer = null;
    impactTimer = null;
    experience.hidden = true;
    if (warkoPage) warkoPage.hidden = true;
    portfolio.hidden = false;
    window.scrollTo(0, 0);
    const heading = portfolio.querySelector("h1");
    if (heading) {
      heading.setAttribute("tabindex", "-1");
      heading.focus();
    }
  }

  function openWarko() {
    if (!experience || !portfolio || !warkoPage) return;
    if (processingTimer !== null) window.clearTimeout(processingTimer);
    if (impactTimer !== null) window.clearTimeout(impactTimer);
    if (jokeRevealTimer !== null) window.clearTimeout(jokeRevealTimer);
    processingTimer = null;
    jokeRevealTimer = null;
    impactTimer = null;
    experience.hidden = true;
    portfolio.hidden = true;
    warkoPage.hidden = false;
    window.scrollTo(0, 0);
    const heading = warkoPage.querySelector("h1");
    if (heading) {
      heading.setAttribute("tabindex", "-1");
      heading.focus();
    }
  }

  function legacyCopy(text) {
    const input = document.createElement("textarea");
    input.value = text;
    input.setAttribute("readonly", "");
    input.setAttribute("aria-hidden", "true");
    input.style.position = "fixed";
    input.style.top = "0";
    input.style.left = "-9999px";
    input.style.opacity = "0";
    document.body.appendChild(input);
    input.focus();
    input.select();
    input.setSelectionRange(0, input.value.length);
    let copied = false;
    try {
      copied = document.execCommand("copy");
    } finally {
      input.remove();
    }
    return copied;
  }

  async function copyPixKey() {
    if (isCopying || !copyButton || !pixStatus) return;
    isCopying = true;
    copyButton.disabled = true;

    try {
      let copied = false;

      if (navigator.clipboard && typeof navigator.clipboard.writeText === "function") {
        try {
          await navigator.clipboard.writeText(PIX_KEY);
          copied = true;
        } catch (clipboardError) {
          console.warn("[A.RISE] Clipboard API indisponível; tentando método alternativo.", clipboardError);
        }
      }

      if (!copied) copied = legacyCopy(PIX_KEY);
      if (!copied) throw new Error("O navegador não permitiu copiar automaticamente.");

      pixStatus.textContent = "Chave Pix copiada. Obrigado pelo apoio!";
      copyButton.textContent = "Chave copiada ✓";
    } catch (error) {
      console.error("[A.RISE] Não foi possível copiar a chave Pix:", error);
      pixStatus.textContent = "Não foi possível copiar automaticamente. Toque e segure a chave acima para copiá-la.";
    } finally {
      isCopying = false;
      copyButton.disabled = false;
    }
  }

  function initialize() {
    const required = [
      ...Object.values(screens), startButton, restartButton, presentationButton, presentationProjectsButton,
      continueDonationButton, journeyButton, copyButton, pixKeyDisplay, pixStatus,
      impactOverlay, experience, portfolio, processingMessage, processingPercent, processingStep, progressBar, progressFill
    ];

    const missing = required
      .map((element, index) => element ? null : index)
      .filter((index) => index !== null);

    if (missing.length) {
      console.error("[A.RISE] Estrutura incompleta. Verifique os elementos da experiência.", missing);
      return;
    }

    document.querySelectorAll("[data-current-year]").forEach((element) => {
      element.textContent = String(new Date().getFullYear());
    });

    pixKeyDisplay.textContent = PIX_KEY;

    startButton.addEventListener("click", startExperience);
    restartButton.addEventListener("click", restartExperience);
    presentationButton.addEventListener("click", () => showScreen("presentation"));
    presentationProjectsButton.addEventListener("click", openPortfolio);
    continueDonationButton.addEventListener("click", (event) => {
      event.preventDefault();
      if (!experience || !portfolio) return;
      portfolio.hidden = true;
      if (warkoPage) warkoPage.hidden = true;
      experience.hidden = false;
      showScreen("donation");
    });
    journeyButton.addEventListener("click", () => showScreen("journey"));
    copyButton.addEventListener("click", copyPixKey);
    document.querySelectorAll("[data-open-warko]").forEach((button) => button.addEventListener("click", openWarko));
    document.querySelectorAll("[data-open-portfolio]").forEach((button) => button.addEventListener("click", openPortfolio));
    if (warkoWalker) {
      const walkerVideo = document.querySelector("[data-warko-video]");
      const walkerCanvas = document.querySelector("[data-warko-canvas]");
      const walkerCtx = walkerCanvas ? walkerCanvas.getContext("2d", { willReadFrequently: true }) : null;
      // Tira o preto do video quadro a quadro (chroma key): o preto vira
      // transparencia de verdade, nao mistura. O oculos escuro fica, porque
      // a lente tem vermelho/laranja bem acima do limiar do preto.
      const drawWalker = () => {
        if (!walkerVideo || !walkerCtx || walkerVideo.readyState < 2) return;
        walkerCtx.drawImage(walkerVideo, 0, 0, walkerCanvas.width, walkerCanvas.height);
        const frame = walkerCtx.getImageData(0, 0, walkerCanvas.width, walkerCanvas.height);
        const d = frame.data;
        for (let i = 0; i < d.length; i += 4) {
          const m = Math.max(d[i], d[i + 1], d[i + 2]);
          if (m < 28) d[i + 3] = 0;
          else if (m < 65) d[i + 3] = Math.round((m - 28) / 37 * 255);
        }
        walkerCtx.putImageData(frame, 0, 0);
      };
      const easeInOut = (p) => p < 0.5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2;
      // O relogio e o proprio video (currentTime): o JS nunca sai do ritmo.
      // Linha do tempo do video (10s): 0-1.5s acena parado, 1.5-4s anda pra
      // direita, 4-6s posa flexionando parado, 6-8.5s volta andando pra
      // esquerda (o video ja vira sozinho), 8.5-10s acena de novo no inicio.
      // O fim e igual ao comeco, entao o loop nao tem corte.
      const moveWalker = () => {
        const t = walkerVideo ? walkerVideo.currentTime || 0 : 0;
        const maxX = Math.max(window.innerWidth - 84, 0);
        let walkerX = 0;
        if (t < 1.5) walkerX = 0;
        else if (t < 4.0) walkerX = maxX * easeInOut((t - 1.5) / 2.5);
        else if (t < 6.0) walkerX = maxX;
        else if (t < 8.5) walkerX = maxX * (1 - easeInOut((t - 6.0) / 2.5));
        else walkerX = 0;
        warkoWalker.style.transform = "translateX(" + walkerX + "px)";
        if (warkoBubble && !warkoBubble.hidden) {
          const shift = walkerX < 100 ? 50 : walkerX > window.innerWidth - 190 ? -50 : 0;
          warkoBubble.style.transform = "translateX(calc(-50% + " + shift + "px))";
        }
        drawWalker();
        window.requestAnimationFrame(moveWalker);
      };
      if (walkerVideo) walkerVideo.play().catch(() => {});
      window.requestAnimationFrame(moveWalker);
      warkoWalker.addEventListener("click", () => {
        if (!warkoBubble) return;
        warkoBubble.textContent = warkoPhrases[Math.floor(Math.random() * warkoPhrases.length)];
        warkoBubble.hidden = false;
        window.setTimeout(() => { warkoBubble.hidden = true; }, 3000);
      });
    }

    showScreen("intro");
    console.info("[A.RISE] Experiência Pix inicializada.");
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initialize, { once: true });
  } else {
    initialize();
  }
})();