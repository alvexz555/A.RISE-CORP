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
  const skipButton = document.querySelector("[data-pix-skip]");
  const skipConfirmation = document.querySelector("[data-pix-confirmation]");
  const skipConfirmButton = document.querySelector("[data-pix-skip-confirm]");
  const skipCancelButton = document.querySelector("[data-pix-skip-cancel]");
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
  const onredPage = document.getElementById("onred");
  const warkoWalker = document.querySelector("[data-warko-walker]");
  const warkoBubble = document.querySelector("[data-warko-bubble]");
  let sitterActive = false;
  let walkerFlashStart = 0;
  let syncWarkoSitter = null;
  const warkoPhrases = [
    "E aí, mano! 👋",
    "Eu sou o warko, mascote da A.RISE! 🦖",
    "Já jogou ON RED hoje? 🎮",
    "A.RISE é um universo, não um projeto só. 🔥",
    "Clica em mim de novo, vai. 👆",
    "Meu dono tem um pijama parecido comigo. 😴",
    "O shape tá em dia 😌",
    "Ouww você é novo por aqui? 👀",
    "Já conheceu o catálogo PXT? 🎧",
    "Eu não sou um dinossauro qualquer, sou patrimônio da A.RISE. 😎",
    "Não pergunta minha idade, pergunta meu nível. 🦖",
    "Estou trabalhando... mentalmente. 🫠",
    "Você clicou em mim porque gostou de mim, né? 👀",
    "Meu criador precisa dormir mais. 😴",
    "Eu pareço tranquilo, mas tenho muita energia. ⚡",
    "Você de novo? Gostei de você. 👀",
    "Aceito pagamentos em folhas. 🍃",
    "Não sou fofo, sou intimidador. 😤",
    "Cadê meu intervalo? 🥱",
    "Se eu fosse humano, provavelmente seria preguiçoso. 🛌",
    "A.RISE não para de crescer. 📈",
    "Grandes ideias começam pequenas. 🌱",
    "Um universo inteiro cabe em uma ideia. 🌌",
    "Criar, errar, reconstruir e continuar. 🔥",
    "Eu sou pequeno, mas meu universo é enorme. 🦖",
    "Conheça INEVITÁVEL antes de todo mundo. 🐗",
    "Aprenda hitbox em tempo real. 📚",
    "RITMO nascendo, sua rotina em modo RPG. 👾",
    "Gostou do universo? Ajuda a manter ele vivo. 💪"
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
    if (onredPage) onredPage.hidden = true;
    portfolio.hidden = false;
    updateHeroWalkerVisibility();
    if (syncWarkoSitter) syncWarkoSitter();
    const heading = portfolio.querySelector("h1");
    if (heading) {
      heading.setAttribute("tabindex", "-1");
      heading.focus({ preventScroll: true });
    }
    // Garante que a experiência comece no topo do portfólio, antes de Projetos.
    window.scrollTo({ top: 0, left: 0, behavior: "instant" });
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
    if (onredPage) onredPage.hidden = true;
    warkoPage.hidden = false;
    const heroVideo = document.querySelector("[data-warko-hero-video]");
    if (heroVideo) { heroVideo.currentTime = 0; heroVideo.play().catch(() => {}); }
    window.scrollTo(0, 0);
    updateHeroWalkerVisibility();
    if (syncWarkoSitter) syncWarkoSitter();
    const heading = warkoPage.querySelector("h1");
    if (heading) {
      heading.setAttribute("tabindex", "-1");
      heading.focus();
    }
  }

  // Telas da página ON RED: o menu é a tela inicial; cada tópico
  // ABRE a sua seção como uma tela própria (nada de rolar a página),
  // e VOLTAR retorna ao menu — igual ao menu do jogo.
  // Easter egg do warko na aba SEGREDOS (do Júnior, 2026-12-07; refino
  // 2026-12-10 19:10, fix transparência): ao entrar na seção, toca o vídeo do shh — o nosso
  // warko aparece no meio da seção fazendo 🤫, com o fogo da própria
  // animação. ATENÇÃO: o vídeo que estava no ar tinha as pernas cortadas
  // na origem — o "restaura vídeo" do outro chat usou um vídeo com zoom
  // (pernas cortadas nas coxas). Este é o v3 CERTO (fundo PRETO PURO),
  // encolhido pra 90% e com margem preta em volta (canvas 384x520):
  // pernas e pés inteiros, com espaço embaixo. O foguinho do site depois
  // da animação continua fora. O ovo some aos 6.5s. Só uma vez por
  // entrada na seção.
  const easterEgg = document.querySelector("[data-onred-easter-egg]");
  const easterWarko = document.querySelector("[data-easter-warko]");
  const easterCanvas = document.querySelector("[data-easter-canvas]");
  const easterCtx = easterCanvas ? easterCanvas.getContext("2d", { willReadFrequently: true }) : null;
  const easterVideo = document.querySelector("[data-easter-video]");
  let easterEggShown = false;
  let easterEggTimer = null;
  // Tira o preto do video quadro a quadro (chroma key): o preto vira
  // transparencia de verdade, nao mistura. O oculos escuro fica, porque
  // a lente tem vermelho/laranja bem acima do limiar do preto. Usado pelo
  // walker do rodape e pelo ovo de Segredos (mesmo video, mesmo warko).
  function drawKeyedVideo(video, ctx, w, h) {
    if (!video || !ctx || video.readyState < 2) return;
    ctx.drawImage(video, 0, 0, w, h);
    const frame = ctx.getImageData(0, 0, w, h);
    const d = frame.data;
    for (let i = 0; i < d.length; i += 4) {
      const m = Math.max(d[i], d[i + 1], d[i + 2]);
      if (m < 28) d[i + 3] = 0;
      else if (m < 65) d[i + 3] = Math.round((m - 28) / 37 * 255);
    }
    ctx.putImageData(frame, 0, 0);
  }
  // Ovo de Segredos: chroma key APERTADO, só pro ovo (o walker continua
  // com o de cima, sem mexer nele). O fundo do vídeo do ovo é preto PURO
  // (0, medido quadro a quadro), mas as sombras escuras do warko (braços,
  // barriga, pernas) têm brilho 26-70 — com o limiar 28/65 elas viravam
  // semitransparentes e o texto da lista aparecia ATRAVÉS dele. Aqui só
  // o preto puro some (m<=6) e a borda amacia até 20; a partir de 20 o
  // warko fica 100% sólido, sombra escura e lente do óculos incluídas.
  function drawKeyedVideoEaster(video, ctx, w, h) {
    if (!video || !ctx || video.readyState < 2) return;
    ctx.drawImage(video, 0, 0, w, h);
    const frame = ctx.getImageData(0, 0, w, h);
    const d = frame.data;
    for (let i = 0; i < d.length; i += 4) {
      const m = Math.max(d[i], d[i + 1], d[i + 2]);
      if (m <= 6) d[i + 3] = 0;
      else if (m < 20) d[i + 3] = Math.round((m - 6) / 14 * 255);
    }
    ctx.putImageData(frame, 0, 0);
  }
  function showEasterEgg() {
    if (!easterEgg || !easterWarko || easterEggShown) return;
    easterEggShown = true;
    if (easterVideo) {
      try { easterVideo.currentTime = 0; } catch (err) {}
      easterVideo.play().catch(() => {});
    }
    if (easterCanvas) easterCanvas.style.opacity = "1";
    easterEgg.hidden = false;
    if (easterEggTimer !== null) window.clearTimeout(easterEggTimer);
    // Fade de saída guiado pelo TEMPO DO VÍDEO (2026-12-10 19:45, a pedido):
    // o fade antigo era por relógio (5.6s) e no celular o vídeo pode começar
    // com atraso — aí ele sumia antes de queimar de verdade e cortava no
    // meio do fogo (o "baque"). Agora a saída é calculada no loop de
    // animação a partir de easterVideo.currentTime: o fogo começa ~5s, pouco
    // depois (5.3s) ele começa a se dissolver no fogo e some junto com o fim
    // do vídeo (6.5s). O timer abaixo é só rede de segurança (8s) caso o
    // vídeo trave e não avance. Sem chama do site depois.
    easterEggTimer = window.setTimeout(() => {
      easterEgg.hidden = true;
      if (easterVideo) easterVideo.pause();
      if (easterCanvas) easterCanvas.style.opacity = "1";
      easterEggTimer = null;
    }, 8000);
  }
  function showOnRedMenu() {
    if (!onredPage) return;
    easterEggShown = false;
    const hero = onredPage.querySelector(".onred-hero");
    if (hero) hero.hidden = false;
    onredPage.querySelectorAll(".onred-section").forEach((section) => { section.hidden = true; });
    window.scrollTo(0, 0);
  }
  function openOnRedSection(id) {
    if (!onredPage) return;
    const target = document.getElementById(id);
    const hero = onredPage.querySelector(".onred-hero");
    if (!target || !hero) return;
    hero.hidden = true;
    onredPage.querySelectorAll(".onred-section").forEach((section) => { section.hidden = section !== target; });
    if (id === "onred-segredos") showEasterEgg();
    else easterEggShown = false;
    window.scrollTo(0, 0);
    const heading = target.querySelector("h2");
    if (heading) {
      heading.setAttribute("tabindex", "-1");
      heading.focus({ preventScroll: true });
    }
  }

  // Aba ON RED (em Projetos): igual à aba do mascote — esconde a
  // experiência e o portfólio e mostra a página de apresentação do jogo.
  function openOnRed() {
    if (!experience || !portfolio || !onredPage) return;
    if (processingTimer !== null) window.clearTimeout(processingTimer);
    if (impactTimer !== null) window.clearTimeout(impactTimer);
    if (jokeRevealTimer !== null) window.clearTimeout(jokeRevealTimer);
    processingTimer = null;
    jokeRevealTimer = null;
    impactTimer = null;
    experience.hidden = true;
    portfolio.hidden = true;
    if (warkoPage) warkoPage.hidden = true;
    onredPage.hidden = false;
    showOnRedMenu();
    updateHeroWalkerVisibility();
    if (syncWarkoSitter) syncWarkoSitter();
    const heading = onredPage.querySelector("h1");
    if (heading) {
      heading.setAttribute("tabindex", "-1");
      heading.focus();
    }
  }

  // Na aba do mascote o mini warko some enquanto o video do heroi esta
  // visivel (topo da pagina) e volta quando a pessoa desce a pagina.
  function updateHeroWalkerVisibility() {
    if (!warkoWalker || !warkoPage) return;
    if (sitterActive) { warkoWalker.style.display = "none"; return; }
    if (onredPage && !onredPage.hidden) { warkoWalker.style.display = "none"; return; }
    if (warkoPage.hidden) { warkoWalker.style.display = ""; return; }
    const heroVideo = document.querySelector("[data-warko-hero-video]");
    const heroBottom = heroVideo ? heroVideo.getBoundingClientRect().bottom : 400;
    warkoWalker.style.display = heroBottom > 0 ? "none" : "";
  }
  window.addEventListener("scroll", updateHeroWalkerVisibility, { passive: true });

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
      ...Object.values(screens), startButton, skipButton, skipConfirmation, skipConfirmButton, skipCancelButton, restartButton, presentationButton, presentationProjectsButton,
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
    skipButton.addEventListener("click", () => {
      skipConfirmation.hidden = false;
      skipCancelButton.focus();
    });
    skipConfirmButton.addEventListener("click", () => {
      skipConfirmation.hidden = true;
      openPortfolio();
    });
    skipCancelButton.addEventListener("click", () => {
      skipConfirmation.hidden = true;
      skipButton.focus();
    });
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
    document.querySelectorAll("[data-pix-back]").forEach((button) => {
      button.addEventListener("click", () => {
        const destination = button.dataset.pixBack;
        if (destination === "donation") {
          showScreen("donation");
          return;
        }
        if (destination === "portfolio" && experience && portfolio) {
          experience.hidden = true;
          if (warkoPage) warkoPage.hidden = true;
          portfolio.hidden = false;
          updateHeroWalkerVisibility();
          if (syncWarkoSitter) syncWarkoSitter();
          window.setTimeout(() => {
            const support = document.querySelector(".portfolio-support");
            if (support) support.scrollIntoView({ behavior: "smooth", block: "center" });
          }, 30);
        }
      });
    });
    copyButton.addEventListener("click", copyPixKey);
    document.querySelectorAll("[data-open-warko]").forEach((button) => button.addEventListener("click", openWarko));
    document.querySelectorAll("[data-open-onred]").forEach((button) => button.addEventListener("click", openOnRed));
    document.querySelectorAll("[data-onred-section]").forEach((button) => button.addEventListener("click", () => openOnRedSection(button.dataset.onredSection)));
    document.querySelectorAll("[data-onred-menu]").forEach((button) => button.addEventListener("click", showOnRedMenu));
    const heroVideo = document.querySelector("[data-warko-hero-video]");
    if (heroVideo) {
      heroVideo.addEventListener("click", () => { heroVideo.currentTime = 0; heroVideo.play().catch(() => {}); });
      heroVideo.addEventListener("ended", () => { heroVideo.currentTime = 9.9; });
    }
    document.querySelectorAll("[data-open-portfolio]").forEach((button) => button.addEventListener("click", openPortfolio));
    if (warkoWalker) {
      const walkerVideo = document.querySelector("[data-warko-video]");
      const walkerCanvas = document.querySelector("[data-warko-canvas]");
      const walkerFlame = document.querySelector("[data-warko-flame]");
      const walkerCtx = walkerCanvas ? walkerCanvas.getContext("2d", { willReadFrequently: true }) : null;
      const drawWalker = () => {
        drawKeyedVideo(walkerVideo, walkerCtx, walkerCanvas.width, walkerCanvas.height);
      };
      const easeInOut = (p) => p < 0.5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2;
      // O relogio e o proprio video (currentTime): o JS nunca sai do ritmo.
      // Linha do tempo medida quadro a quadro no MESMO video (10s):
      // 0-0.8s acena parado, 0.8-4.2s anda pra direita (passos de verdade),
      // 4.2-5.3s posa flexionando parado, 5.3-7.5s gira no lugar (de costas
      // em 6.0-6.5s, de lado em 7.0s), 7.5-10s posa/acena parado.
      // Regra: o JS so move o warko enquanto as pernas andam (0.8-4.2s).
      // Fora disso ele fica parado onde esta. Na volta pro inicio nao ha
      // deslizamento: ele some em chamas no fim do video e ressurge em
      // chamas no comeco, ja na esquerda.
      // No computador ele andava rapido demais: o movimento e travado na
      // janela de caminhada do video (0.8-4.2s = 3.4s) e o JS mapeava essa
      // janela pra tela INTEIRA. No celular (~400px) isso da ~100px/s e as
      // pernas acompanham; no computador (1920px) da ~540px/s e ele desliza.
      // Fix: no desktop ele avanca so ~420px por loop (mesma velocidade do
      // celular) e continua de onde parou no proximo loop, atravessando a
      // tela em varios loops. E ele tem poder de teletransporte: de vez em
      // quando (~30% por loop) ele pula um passo extra pra frente, e quando
      // termina a travessia ele volta pra esquerda num salto so. Nos dois
      // casos a chama cresce (1.6x) nas janelas de sumir/ressurgir, pra ler
      // como poder, nao como bug. O video nao muda e continua sincronizado;
      // no celular nada muda.
      let walkerBaseX = 0;
      let walkerLoopAdvanced = false;
      let walkerTeleporting = false;
      const WALK_ADVANCE = 420;
      const WALK_HOP_CHANCE = 0.3;
      const moveWalker = () => {
        const t = walkerVideo ? walkerVideo.currentTime || 0 : 0;
        const maxX = Math.max(window.innerWidth - 84, 0);
        const isDesktop = window.innerWidth >= 900;
        const advance = isDesktop ? Math.min(WALK_ADVANCE, maxX) : maxX;
        if (walkerBaseX > maxX) walkerBaseX = 0;
        let walkerX = walkerBaseX;
        if (t < 0.8) walkerX = walkerBaseX;
        else if (t < 4.2) walkerX = walkerBaseX + advance * easeInOut((t - 0.8) / 3.4);
        else walkerX = walkerBaseX + advance;
        // Chamas: 8.8-10s ele e engolido pelo fogo na direita, 0-1.2s ele
        // ressurge do fogo na esquerda. Janela longa de proposito, pra dar
        // tempo de ver o fogo dancando. A chama e filha do walker, entao
        // acompanha a posicao dele. O canvas some enquanto a chama cresce.
        let walkerOpacity = 1;
        let flameOpacity = 0;
        if (t > 8.8) { walkerOpacity = Math.max(0, 1 - (t - 8.8) / 1.2); flameOpacity = Math.min(1, (t - 8.8) / 1.2); }
        else if (t < 1.2) { walkerOpacity = Math.min(1, t / 1.2); flameOpacity = Math.max(0, 1 - t / 1.2); }
        // Teleporte com o warko sentado: quando ele some do card, o
        // mini warko ressurge em chamas no lugar de sempre (e vice-versa).
        const flashAge = Date.now() - walkerFlashStart;
        if (flashAge >= 0 && flashAge < 700) {
          const p = flashAge / 700;
          flameOpacity = Math.max(flameOpacity, 1 - p);
          walkerOpacity = Math.min(walkerOpacity, p);
        }
        warkoWalker.style.transform = "translateX(" + walkerX + "px)";
        if (walkerCanvas) walkerCanvas.style.opacity = String(walkerOpacity);
        if (walkerFlame) {
          walkerFlame.style.opacity = String(flameOpacity);
          walkerFlame.style.transform = walkerTeleporting ? "translateX(-50%) scale(1.6)" : "";
        }
        if (warkoBubble && !warkoBubble.hidden) {
          const shift = walkerX < 100 ? 50 : walkerX > window.innerWidth - 190 ? -50 : 0;
          warkoBubble.style.transform = "translateX(calc(-50% + " + shift + "px))";
        }
        drawWalker();
        // Ovo de Segredos: desenha o MESMO vídeo do walker no canvas do
        // ovo (com o mesmo chroma key), só enquanto o ovo está visível.
        // Saída em fade guiada pelo vídeo: a partir de 5.3s (fogo já
        // começou ~5s) a opacidade cai linear até 0 aos 6.5s, junto com o
        // fim do vídeo — ele se dissolve no fogo, sem baque. Aos 6.45s
        // esconde de vez (o timer de 8s em showEasterEgg é só segurança).
        if (easterEgg && !easterEgg.hidden && easterVideo && easterCtx) {
          drawKeyedVideoEaster(easterVideo, easterCtx, easterCanvas.width, easterCanvas.height);
          const easterTime = easterVideo.currentTime || 0;
          if (easterCanvas) {
            easterCanvas.style.opacity = easterTime >= 5.3 ? String(Math.max(0, 1 - (easterTime - 5.3) / 1.2)) : "1";
          }
          if (easterTime >= 6.45) {
            easterEgg.hidden = true;
            easterVideo.pause();
            if (easterCanvas) easterCanvas.style.opacity = "1";
          }
        }
        if (walkerVideo && walkerVideo.currentTime >= 9.95) {
          // Avanca a base pro proximo loop. No desktop, de vez em quando
          // (~30%) ele teleporta um passo extra pra frente; e quando o
          // proximo passo nao caberia mais na tela, ele teleporta de volta
          // pra esquerda. A trava evita avancar duas vezes no mesmo loop
          // (o seek pra 0 demora uns frames).
          if (!walkerLoopAdvanced) {
            const hop = isDesktop && Math.random() < WALK_HOP_CHANCE;
            const nextBase = walkerBaseX + advance + (hop ? advance : 0);
            const resets = nextBase + advance > maxX;
            walkerTeleporting = isDesktop && (hop || resets);
            walkerBaseX = resets ? 0 : nextBase;
            walkerLoopAdvanced = true;
          }
          walkerVideo.currentTime = 0;
          walkerVideo.play().catch(() => {});
        } else if (walkerVideo && walkerVideo.currentTime < 9) {
          walkerLoopAdvanced = false;
        }
        window.requestAnimationFrame(moveWalker);
      };

      if (walkerVideo) { walkerVideo.loop = false; walkerVideo.play().catch(() => {}); }
      window.requestAnimationFrame(moveWalker);
      // Balao: baralho embaralhado, sem repetir ate passar por todas.
      // As frases sao sorteadas uma vez, em ordem aleatoria, e so depois
      // que todas ja apareceram o baralho e embaralhado de novo. O timer
      // anterior e cancelado a cada clique, pra nao sumir no meio da
      // leitura, e o balao fica 4,5s.
      // CTA do balao: as frases com link levam pra algum lugar.
      // Clicar no balao abre o site do projeto (ou a aba de apoio, no
      // caso do "#apoio"); clicar no warko continua as frases normalmente.
      const warkoPhraseLinks = {
        "Conheça INEVITÁVEL antes de todo mundo. 🐗": "https://alvexz555.github.io/inevitavel-site/",
        "Já jogou ON RED hoje? 🎮": "https://playgama.ai/play/mcg3gx7hgipnkt",
        "Já conheceu o catálogo PXT? 🎧": "https://alvexz555.github.io/for-PXT.COM.BR/",
        "Aprenda hitbox em tempo real. 📚": "https://alvexz555.github.io/A.RISE-CORP/projetos/hitbox-lab/",
        "RITMO nascendo, sua rotina em modo RPG. 👾": "https://alvexz555.github.io/RITMO/",
        "Aceito pagamentos em folhas. 🍃": "#apoio",
        "Gostou do universo? Ajuda a manter ele vivo. 💪": "#apoio"
      };
      let warkoCurrentLink = null;
      let warkoBubbleTimer = null;
      let warkoDeck = [];
      // As duas primeiras falas são sempre as mesmas: "Ouww você é novo
      // por aqui?" e depois "Clica em mim de novo, vai." O resto do
      // baralho é embaralhado e não repete até passar por todas.
      const shuffleWarkoDeck = () => {
        warkoDeck = warkoPhrases.map((_, i) => i);
        for (let i = warkoDeck.length - 1; i > 0; i--) {
          const j = Math.floor(Math.random() * (i + 1));
          const tmp = warkoDeck[i];
          warkoDeck[i] = warkoDeck[j];
          warkoDeck[j] = tmp;
        }
        const first = warkoPhrases.indexOf("Ouww você é novo por aqui? 👀");
        const second = warkoPhrases.indexOf("Clica em mim de novo, vai. 👆");
        warkoDeck = warkoDeck.filter((i) => i !== first && i !== second);
        warkoDeck.push(second, first);
      };
      shuffleWarkoDeck();
      warkoWalker.addEventListener("click", () => {
        if (!warkoBubble) return;
        if (warkoDeck.length === 0) shuffleWarkoDeck();
        const nextPhrase = warkoDeck.pop();
        warkoCurrentLink = warkoPhraseLinks[warkoPhrases[nextPhrase]] || null;
        warkoBubble.textContent = warkoPhrases[nextPhrase] + (warkoCurrentLink ? " ↗" : "");
        if (warkoCurrentLink) warkoBubble.classList.add("warko-bubble--cta");
        else warkoBubble.classList.remove("warko-bubble--cta");
        warkoBubble.hidden = false;
        if (warkoBubbleTimer !== null) window.clearTimeout(warkoBubbleTimer);
        warkoBubbleTimer = window.setTimeout(() => { warkoBubble.hidden = true; }, 4500);
      });
      if (warkoBubble) {
        warkoBubble.addEventListener("click", (event) => {
          if (!warkoCurrentLink) return;
          event.stopPropagation();
          if (warkoCurrentLink.charAt(0) === "#") {
            openPortfolio();
            window.setTimeout(() => {
              const support = document.querySelector(".portfolio-support");
              if (support) support.scrollIntoView({ behavior: "smooth", block: "start" });
            }, 60);
            return;
          }
          window.open(warkoCurrentLink, "_blank", "noopener");
        });
      }
    }


    // Warko sentado no card WARKO (Projetos): ele fica sentado na borda
    // do card balançando as pernas enquanto o card está visível. Quando
    // a pessoa rola e passa do card, ele some em chamas (teleporte) e o
    // mini warko volta a aparecer no lugar de sempre, embaixo, também
    // em chamas. Não é vídeo: é um boneco de 3 camadas (corpo + 2 pernas)
    // com fundo transparente de verdade, e as pernas balançam em CSS
    // pra sempre — sem corte, sem reinício, sem parecer vídeo.
    const sitter = document.querySelector("[data-warko-sitter]");
    const sitterHomeCard = sitter ? sitter.closest(".portfolio-card") : null;
    const warkaSitterCard = document.querySelector(".portfolio-warka-card");
    const sitterTargets = [sitterHomeCard, warkaSitterCard].filter(Boolean);
    let activeSitterCard = sitterHomeCard;
    if (sitter && sitterHomeCard && sitterTargets.length) {
      const sitterFlame = document.querySelector("[data-warko-sitter-flame]");
      let sitterFade = 0;
      let sitterTarget = 0;
      // Só o fade do teleporte: as pernas balançam sozinhas em CSS.
      const moveSitter = () => {
        if (!sitter.hidden) {
          sitterFade += (sitterTarget - sitterFade) * 0.12;
          sitter.style.opacity = String(Math.max(0, sitterFade));
          if (sitterFlame) {
            sitterFlame.style.opacity = String(1 - sitterFade);
            sitterFlame.style.transform = "translateX(-50%) scale(" + (1 + (1 - sitterFade) * 0.6) + ")";
          }
          if (sitterTarget === 0 && sitterFade < 0.02) {
            sitter.hidden = true;
            const bubble = document.querySelector("[data-warko-sitter-bubble]");
            if (bubble) bubble.hidden = true;
          }
        }
        window.requestAnimationFrame(moveSitter);
      };
      const setSitter = (on) => {
        if (on === sitterActive) return;
        sitterActive = on;
        if (on) {
          // O mini warko some em chamas e o sentado surge em chamas.
          walkerFlashStart = Date.now();
          sitter.hidden = false;
          sitterTarget = 1;
          window.setTimeout(() => { if (sitterActive) updateHeroWalkerVisibility(); }, 350);
        } else {
          sitterTarget = 0;
          // O mini warko ressurge em chamas no lugar de sempre.
          walkerFlashStart = Date.now();
          updateHeroWalkerVisibility();
        }
      };
      syncWarkoSitter = () => {
        if (!portfolio || portfolio.hidden) { setSitter(false); return; }
        const visibleCard = sitterTargets.find((card) => {
          const r = card.getBoundingClientRect();
          return r.bottom > 80 && r.top < window.innerHeight - 80;
        });
        if (visibleCard && visibleCard !== activeSitterCard) {
          visibleCard.appendChild(sitter);
          activeSitterCard = visibleCard;
        }
        setSitter(Boolean(visibleCard));
      };
      // Falas só do warko sentado (do Júnior, 2026-12-07): sequências
      // fixas, na ordem — algumas só fazem sentido em sequência. O "Rawr"
      // entra entre as sequências. Clicar nele sentado mostra a próxima
      // fala no balão; clicar no balão (ou no botão do card) abre a aba
      // do mascote — que é a piada do "Em mim não".
      const sitterSequences = [
        ["Vem me conhecer, clica em baixo 👇", "Em mim não 🤡"],
        ["Projeto não 😤... Eu sou o warko", "O dinossauro fodastico 🦖", "Eu sou tão importante que tenho um pedaço do site só pra mim 😌"],
        ["Clica em baixo vaiii 🙏", "Cê vai querer ver meu shape 😏", "Clica aí 😏 é de graça"]
      ];
      // Solos entre as sequências, no estilo do Rawr.
      const sitterSolos = ["Rawr 🦖", "Item mítico desbloqueado 🦖 warko"];
      const sitterPlaylist = [];
      sitterSequences.forEach((seq, i) => {
        sitterPlaylist.push(...seq);
        if (i < sitterSequences.length - 1) sitterPlaylist.push(sitterSolos[i % sitterSolos.length]);
      });
      const sitterBubble = document.querySelector("[data-warko-sitter-bubble]");
      let sitterPhraseIndex = 0;
      let sitterBubbleTimer = null;
      sitter.addEventListener("click", () => {
        if (!sitterBubble || sitterPlaylist.length === 0) return;
        sitter.classList.remove("sitter-jump");
        void sitter.offsetWidth;
        sitter.classList.add("sitter-jump");
        sitterBubble.textContent = sitterPlaylist[sitterPhraseIndex];
        sitterPhraseIndex = (sitterPhraseIndex + 1) % sitterPlaylist.length;
        sitterBubble.hidden = false;
        if (sitterBubbleTimer !== null) window.clearTimeout(sitterBubbleTimer);
        sitterBubbleTimer = window.setTimeout(() => { sitterBubble.hidden = true; }, 4500);
      });
      sitter.addEventListener("animationend", (event) => {
        if (event.animationName === "sitter-jump") sitter.classList.remove("sitter-jump");
      });
      if (sitterBubble) {
        sitterBubble.addEventListener("click", (event) => {
          event.stopPropagation();
          openWarko();
        });
      }
      window.addEventListener("scroll", () => { if (syncWarkoSitter) syncWarkoSitter(); }, { passive: true });
      window.addEventListener("resize", () => { if (syncWarkoSitter) syncWarkoSitter(); });
      window.requestAnimationFrame(moveSitter);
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