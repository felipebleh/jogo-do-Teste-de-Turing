(function () {
  "use strict";

  const DATA = window.TURING_GAME_DATA;
  const ROUNDS = DATA.rounds;
  const TOTAL_ROUNDS = ROUNDS.length;

  const state = {
    currentScreen: "intro", // "intro" | "round" | "summary"
    currentIndex: 0,
    answers: {}, // answers[idx] = { choice: "A" | "B" | "NONE", revealed: boolean, isCorrect: boolean | null }
    videosMuted: false,
    sfxEnabled: true,
  };

  const els = {
    bgCanvas: document.getElementById("bg-canvas"),
    screenIntro: document.getElementById("screen-intro"),
    screenRound: document.getElementById("screen-round"),
    screenSummary: document.getElementById("screen-summary"),

    homeBtn: document.getElementById("home-btn"),
    startGameBtn: document.getElementById("start-game-btn"),
    restartBtn: document.getElementById("restart-btn"),
    fullscreenBtn: document.getElementById("fullscreen-btn"),
    sfxBtn: document.getElementById("sfx-btn"),
    sfxIconOn: document.getElementById("sfx-icon-on"),
    sfxIconOff: document.getElementById("sfx-icon-off"),

    progressContainer: document.getElementById("progress-container"),
    roundDots: document.getElementById("round-dots"),
    roundCounter: document.getElementById("round-counter"),
    scorePill: document.getElementById("score-pill"),
    scoreValue: document.getElementById("score-value"),

    roundBadge: document.getElementById("round-badge"),
    roundQuestion: document.getElementById("round-question"),
    roundHint: document.getElementById("round-hint"),

    verdictBanner: document.getElementById("verdict-banner"),
    verdictIcon: document.getElementById("verdict-icon"),
    verdictTitle: document.getElementById("verdict-title"),
    verdictText: document.getElementById("verdict-text"),

    mediaToolbar: document.getElementById("media-toolbar"),
    muteVideosBtn: document.getElementById("mute-videos-btn"),

    cardA: document.getElementById("card-A"),
    cardB: document.getElementById("card-B"),
    labelA: document.getElementById("label-A"),
    labelB: document.getElementById("label-B"),
    pickedA: document.getElementById("picked-A"),
    pickedB: document.getElementById("picked-B"),
    badgeA: document.getElementById("badge-A"),
    badgeB: document.getElementById("badge-B"),
    mediaA: document.getElementById("media-A"),
    mediaB: document.getElementById("media-B"),
    metaA: document.getElementById("meta-A"),
    metaB: document.getElementById("meta-B"),
    titleA: document.getElementById("title-A"),
    titleB: document.getElementById("title-B"),
    authorA: document.getElementById("author-A"),
    authorB: document.getElementById("author-B"),
    noteA: document.getElementById("note-A"),
    noteB: document.getElementById("note-B"),
    footerA: document.getElementById("footer-A"),
    footerB: document.getElementById("footer-B"),
    pickA: document.getElementById("pick-A"),
    pickB: document.getElementById("pick-B"),
    noneOptionWrap: document.getElementById("none-option-wrap"),
    pickNone: document.getElementById("pick-NONE"),

    voteActions: document.getElementById("vote-actions"),
    revealBtn: document.getElementById("reveal-btn"),

    futureCard: document.getElementById("future-card"),
    futureHeadline: document.getElementById("future-headline"),
    futureBody: document.getElementById("future-body"),
    futureQuestion: document.getElementById("future-question"),

    nextActions: document.getElementById("next-actions"),
    nextRoundBtn: document.getElementById("next-round-btn"),

    summaryRank: document.getElementById("summary-rank"),
    summaryScore: document.getElementById("summary-score"),
    summaryMessage: document.getElementById("summary-message"),
    recapGrid: document.getElementById("recap-grid"),
    debriefGrid: document.getElementById("debrief-grid"),

    lightbox: document.getElementById("lightbox"),
    lightboxImg: document.getElementById("lightbox-img"),
    lightboxCaption: document.getElementById("lightbox-caption"),
    lightboxClose: document.getElementById("lightbox-close"),
  };

  // ==================== FUTURISTIC WEB AUDIO SFX ====================
  const sfx = (function () {
    let ctx = null;

    function getCtx() {
      if (!state.sfxEnabled) return null;
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return null;
      if (!ctx) ctx = new AudioCtx();
      if (ctx.state === "suspended") ctx.resume().catch(() => {});
      return ctx;
    }

    function tone(freq, startOffset, duration, type, volume, endFreq) {
      const ac = getCtx();
      if (!ac) return;
      const now = ac.currentTime + startOffset;
      const osc = ac.createOscillator();
      const gain = ac.createGain();

      osc.type = type || "sine";
      osc.frequency.setValueAtTime(freq, now);
      if (endFreq) {
        osc.frequency.exponentialRampToValueAtTime(endFreq, now + duration);
      }

      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(volume, now + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

      osc.connect(gain);
      gain.connect(ac.destination);
      osc.start(now);
      osc.stop(now + duration + 0.02);
    }

    return {
      select() {
        tone(540, 0, 0.09, "sine", 0.055, 780);
      },
      step() {
        tone(420, 0, 0.08, "triangle", 0.04, 580);
      },
      correct() {
        tone(523.25, 0, 0.16, "sine", 0.06);
        tone(659.25, 0.08, 0.18, "sine", 0.06);
        tone(783.99, 0.16, 0.28, "sine", 0.065);
      },
      wrong() {
        tone(340, 0, 0.18, "triangle", 0.055, 290);
        tone(255, 0.14, 0.26, "triangle", 0.05, 220);
      },
      twist() {
        tone(392, 0, 0.24, "sine", 0.055);
        tone(554.37, 0.09, 0.26, "triangle", 0.055);
        tone(739.99, 0.18, 0.34, "sine", 0.06);
        tone(987.77, 0.27, 0.42, "sine", 0.05);
      },
    };
  })();

  function updateSfxUI() {
    els.sfxIconOn.classList.toggle("hidden", !state.sfxEnabled);
    els.sfxIconOff.classList.toggle("hidden", state.sfxEnabled);
    els.sfxBtn.classList.toggle("is-muted", !state.sfxEnabled);
    els.sfxBtn.setAttribute("aria-pressed", String(state.sfxEnabled));
    els.sfxBtn.title = state.sfxEnabled ? "Efeitos sonoros: Ligados" : "Efeitos sonoros: Desligados";
  }

  // ==================== HOLOGRAPHIC BACKGROUND CANVAS ====================
  function initHoloCanvas() {
    const canvas = els.bgCanvas;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const colors = [
      "rgba(0, 240, 255, 0.55)",
      "rgba(34, 211, 238, 0.48)",
      "rgba(123, 97, 255, 0.5)",
      "rgba(0, 255, 163, 0.36)",
    ];

    let width = 0;
    let height = 0;
    let nodes = [];
    let rafId = null;

    function resize() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const targetCount = Math.max(20, Math.min(38, Math.floor((width * height) / 42000)));
      if (nodes.length !== targetCount) {
        nodes = Array.from({ length: targetCount }, (_, i) => ({
          x: Math.random() * width,
          y: Math.random() * height,
          vx: (Math.random() - 0.5) * 0.26,
          vy: (Math.random() - 0.5) * 0.26,
          r: 1.4 + (i % 3) * 0.65,
          color: colors[i % colors.length],
        }));
      }
    }

    function drawFrame() {
      ctx.clearRect(0, 0, width, height);
      const maxDist = 145;

      for (let i = 0; i < nodes.length; i++) {
        const a = nodes[i];
        if (!reduceMotion) {
          a.x += a.vx;
          a.y += a.vy;
          if (a.x < -10) a.x = width + 10;
          if (a.x > width + 10) a.x = -10;
          if (a.y < -10) a.y = height + 10;
          if (a.y > height + 10) a.y = -10;
        }

        for (let j = i + 1; j < nodes.length; j++) {
          const b = nodes[j];
          const dx = a.x - b.x;
          const dy = a.y - b.y;
          const dist = Math.hypot(dx, dy);
          if (dist < maxDist) {
            const alpha = (1 - dist / maxDist) * 0.11;
            ctx.strokeStyle = `rgba(34, 211, 238, ${alpha.toFixed(3)})`;
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.moveTo(a.x, a.y);
            ctx.lineTo(b.x, b.y);
            ctx.stroke();
          }
        }

        ctx.fillStyle = a.color;
        ctx.beginPath();
        ctx.arc(a.x, a.y, a.r, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    function loop() {
      drawFrame();
      rafId = window.requestAnimationFrame(loop);
    }

    resize();
    drawFrame();
    if (!reduceMotion) {
      loop();
    }

    window.addEventListener("resize", () => {
      resize();
      if (reduceMotion) drawFrame();
    });

    document.addEventListener("visibilitychange", () => {
      if (reduceMotion) return;
      if (document.hidden && rafId) {
        window.cancelAnimationFrame(rafId);
        rafId = null;
      } else if (!document.hidden && !rafId) {
        loop();
      }
    });
  }

  // ==================== UTILITIES ====================
  function stopAllMedia() {
    document.querySelectorAll("audio, video").forEach((el) => {
      try {
        el.pause();
      } catch (_) {}
    });
    document.querySelectorAll(".audio-stage.playing").forEach((el) => {
      el.classList.remove("playing");
    });
  }

  function formatTime(sec) {
    if (!Number.isFinite(sec) || sec < 0) return "0:00";
    const m = Math.floor(sec / 60);
    const s = Math.floor(sec % 60);
    return `${m}:${s < 10 ? "0" : ""}${s}`;
  }

  function getScore() {
    return Object.values(state.answers).filter((a) => a.revealed && a.isCorrect === true).length;
  }

  function switchScreen(name) {
    stopAllMedia();
    state.currentScreen = name;
    els.screenIntro.classList.toggle("active", name === "intro");
    els.screenRound.classList.toggle("active", name === "round");
    els.screenSummary.classList.toggle("active", name === "summary");

    els.progressContainer.classList.toggle("hidden", name !== "round");
    els.scorePill.classList.toggle("hidden", name === "intro");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function updateScoreDisplay() {
    els.scoreValue.textContent = `${getScore()} / ${TOTAL_ROUNDS}`;
  }

  function renderProgressDots() {
    els.roundDots.innerHTML = "";
    ROUNDS.forEach((round, idx) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "round-dot";
      btn.title = `${idx + 1}/${ROUNDS.length} · ${round.category}`;

      const ans = state.answers[idx];
      if (idx === state.currentIndex) {
        btn.classList.add("active");
      } else if (ans && ans.revealed) {
        btn.classList.add("clickable");
        if (ans.isCorrect) {
          btn.classList.add("done-correct");
        } else if (round.isTwist) {
          btn.classList.add("done-twist");
        } else {
          btn.classList.add("done-wrong");
        }
        btn.addEventListener("click", () => {
          sfx.step();
          openRound(idx);
        });
      }

      els.roundDots.appendChild(btn);
    });

    els.roundCounter.textContent = `${state.currentIndex + 1}/${ROUNDS.length}`;
  }

  // ==================== LIGHTBOX ====================
  function openLightbox(src, caption) {
    els.lightboxImg.src = src;
    els.lightboxImg.alt = caption || "Obra ampliada";
    els.lightboxCaption.textContent = caption || "";
    els.lightbox.classList.remove("hidden");
  }

  function closeLightbox() {
    els.lightbox.classList.add("hidden");
    els.lightboxImg.src = "";
  }

  // ==================== MEDIA RENDERERS ====================
  function buildImageStage(container, obra, revealed) {
    const src = revealed && obra.revealSrc ? obra.revealSrc : obra.src;

    const wrap = document.createElement("div");
    wrap.className = "image-wrapper";
    wrap.title = "Clique para ampliar";

    const img = document.createElement("img");
    img.src = src;
    img.alt = obra.label;
    img.loading = "eager";

    const hint = document.createElement("span");
    hint.className = "zoom-hint";
    hint.innerHTML = `
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="13" height="13" aria-hidden="true">
        <circle cx="11" cy="11" r="8"></circle>
        <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
        <line x1="11" y1="8" x2="11" y2="14"></line>
        <line x1="8" y1="11" x2="14" y2="11"></line>
      </svg>
      Ampliar
    `;

    wrap.append(img, hint);
    wrap.addEventListener("click", () => {
      const currentAns = state.answers[state.currentIndex];
      const isRev = Boolean(currentAns && currentAns.revealed);
      const activeSrc = isRev && obra.revealSrc ? obra.revealSrc : obra.src;
      const activeCap = isRev ? `${obra.title} — ${obra.author} (${obra.year})` : obra.label;
      openLightbox(activeSrc, activeCap);
    });

    container.innerHTML = "";
    container.appendChild(wrap);
  }

  function buildAudioStage(container, obra) {
    const stage = document.createElement("div");
    stage.className = "audio-stage";

    const viz = document.createElement("div");
    viz.className = "visualizer";
    const barCount = 18;
    for (let i = 0; i < barCount; i++) {
      const bar = document.createElement("span");
      bar.className = "viz-bar";
      const dur = (0.42 + ((i * 7) % 10) * 0.055).toFixed(2);
      const delay = ((i % 6) * 0.09).toFixed(2);
      const maxH = 38 + ((i * 19) % 58);
      bar.style.setProperty("--dur", `${dur}s`);
      bar.style.setProperty("--delay", `${delay}s`);
      bar.style.setProperty("--max-h", `${maxH}%`);
      viz.appendChild(bar);
    }

    const audio = document.createElement("audio");
    audio.src = obra.src;
    audio.preload = "metadata";

    const controls = document.createElement("div");
    controls.className = "audio-controls";

    const backBtn = document.createElement("button");
    backBtn.type = "button";
    backBtn.className = "audio-skip-btn";
    backBtn.textContent = "-15s";

    const playBtn = document.createElement("button");
    playBtn.type = "button";
    playBtn.className = "audio-play-btn";
    playBtn.setAttribute("aria-label", `Tocar ${obra.label}`);

    const playSvg = `<svg viewBox="0 0 24 24" fill="currentColor" width="26" height="26" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg>`;
    const pauseSvg = `<svg viewBox="0 0 24 24" fill="currentColor" width="26" height="26" aria-hidden="true"><path d="M6 5h4v14H6zm8 0h4v14h-4z"/></svg>`;
    playBtn.innerHTML = playSvg;

    const fwdBtn = document.createElement("button");
    fwdBtn.type = "button";
    fwdBtn.className = "audio-skip-btn";
    fwdBtn.textContent = "+15s";

    controls.append(backBtn, playBtn, fwdBtn);

    const progressWrap = document.createElement("div");
    progressWrap.className = "audio-progress-wrap";

    const seek = document.createElement("input");
    seek.type = "range";
    seek.className = "audio-seek";
    seek.min = "0";
    seek.max = "100";
    seek.value = "0";
    seek.step = "0.1";
    seek.setAttribute("aria-label", `Linha do tempo de ${obra.label}`);

    const timeRow = document.createElement("div");
    timeRow.className = "audio-time-row";
    const curSpan = document.createElement("span");
    curSpan.textContent = "0:00";
    const durSpan = document.createElement("span");
    durSpan.textContent = "0:00";
    timeRow.append(curSpan, durSpan);

    progressWrap.append(seek, timeRow);

    function setPlayingUI(isPlaying) {
      stage.classList.toggle("playing", isPlaying);
      playBtn.innerHTML = isPlaying ? pauseSvg : playSvg;
    }

    playBtn.addEventListener("click", () => {
      if (audio.paused) {
        document.querySelectorAll("audio").forEach((other) => {
          if (other !== audio && !other.paused) other.pause();
        });
        audio.play().catch(() => {});
      } else {
        audio.pause();
      }
    });

    backBtn.addEventListener("click", () => {
      audio.currentTime = Math.max(0, audio.currentTime - 15);
    });

    fwdBtn.addEventListener("click", () => {
      if (Number.isFinite(audio.duration)) {
        audio.currentTime = Math.min(audio.duration, audio.currentTime + 15);
      }
    });

    audio.addEventListener("play", () => setPlayingUI(true));
    audio.addEventListener("pause", () => setPlayingUI(false));
    audio.addEventListener("ended", () => setPlayingUI(false));

    audio.addEventListener("loadedmetadata", () => {
      durSpan.textContent = formatTime(audio.duration);
    });

    audio.addEventListener("timeupdate", () => {
      curSpan.textContent = formatTime(audio.currentTime);
      if (audio.duration > 0) {
        seek.value = String((audio.currentTime / audio.duration) * 100);
      }
    });

    seek.addEventListener("input", () => {
      if (audio.duration > 0) {
        audio.currentTime = (Number(seek.value) / 100) * audio.duration;
      }
    });

    stage.append(viz, controls, progressWrap, audio);
    container.innerHTML = "";
    container.appendChild(stage);
  }

  function buildVideoStage(container, obra) {
    const stage = document.createElement("div");
    stage.className = "video-stage";

    const video = document.createElement("video");
    video.src = obra.src;
    video.controls = true;
    video.playsInline = true;
    video.preload = "metadata";
    video.muted = state.videosMuted;

    video.addEventListener("play", () => {
      document.querySelectorAll("video").forEach((other) => {
        if (other !== video && !other.paused) other.pause();
      });
    });

    stage.appendChild(video);
    container.innerHTML = "";
    container.appendChild(stage);
  }

  function updateMuteButtonUI() {
    const label = els.muteVideosBtn.querySelector("span");
    label.textContent = state.videosMuted ? "Som: Mudo" : "Som: Ligado";
    els.muteVideosBtn.classList.toggle("is-muted", state.videosMuted);
  }

  // ==================== ROUND FLOW ====================
  function getShortHint(round) {
    if (round.hint && round.hint.trim()) return round.hint.trim();
    if (round.guidingPrompt && round.guidingPrompt.trim().length <= 72) {
      return round.guidingPrompt.trim();
    }
    return "";
  }

  function openRound(index) {
    stopAllMedia();
    state.currentIndex = index;
    const round = ROUNDS[index];
    const ans = state.answers[index] || { choice: null, revealed: false, isCorrect: null };

    switchScreen("round");
    renderProgressDots();
    updateScoreDisplay();

    els.roundBadge.textContent = round.badge || `0${round.number} · ${round.category}`;
    els.roundQuestion.textContent = round.question;

    const hintText = getShortHint(round);
    if (hintText && !ans.revealed) {
      els.roundHint.textContent = hintText;
      els.roundHint.classList.remove("hidden");
    } else {
      els.roundHint.textContent = "";
      els.roundHint.classList.add("hidden");
    }

    els.mediaToolbar.classList.toggle("hidden", round.type !== "video");
    updateMuteButtonUI();

    els.labelA.textContent = round.obraA.label;
    els.labelB.textContent = round.obraB.label;

    if (round.type === "image") {
      buildImageStage(els.mediaA, round.obraA, ans.revealed);
      buildImageStage(els.mediaB, round.obraB, ans.revealed);
    } else if (round.type === "audio") {
      buildAudioStage(els.mediaA, round.obraA);
      buildAudioStage(els.mediaB, round.obraB);
    } else if (round.type === "video") {
      buildVideoStage(els.mediaA, round.obraA);
      buildVideoStage(els.mediaB, round.obraB);
    }

    [els.cardA, els.cardB].forEach((c) => {
      c.classList.remove("selected", "revealed-human", "revealed-ai");
    });
    els.pickNone.classList.remove("selected");

    if (ans.choice === "A") els.cardA.classList.add("selected");
    if (ans.choice === "B") els.cardB.classList.add("selected");
    if (ans.choice === "NONE") els.pickNone.classList.add("selected");

    if (ans.revealed) {
      applyRevealUI(round, ans, false);
    } else {
      els.verdictBanner.classList.add("hidden");
      els.pickedA.classList.add("hidden");
      els.pickedB.classList.add("hidden");
      els.badgeA.classList.add("hidden");
      els.badgeB.classList.add("hidden");
      els.metaA.classList.add("hidden");
      els.metaB.classList.add("hidden");
      els.futureCard.classList.add("hidden");
      els.nextActions.classList.add("hidden");

      els.footerA.classList.remove("hidden");
      els.footerB.classList.remove("hidden");
      els.noneOptionWrap.classList.remove("hidden");
      els.pickA.disabled = false;
      els.pickB.disabled = false;
      els.pickNone.disabled = false;
      els.voteActions.classList.remove("hidden");
      els.revealBtn.disabled = !ans.choice;
    }
  }

  function selectChoice(choice) {
    const current = state.answers[state.currentIndex];
    if (current && current.revealed) return;

    state.answers[state.currentIndex] = {
      choice,
      revealed: false,
      isCorrect: null,
    };

    els.cardA.classList.toggle("selected", choice === "A");
    els.cardB.classList.toggle("selected", choice === "B");
    els.pickNone.classList.toggle("selected", choice === "NONE");
    els.revealBtn.disabled = false;
    sfx.select();
  }

  function revealCurrentRound() {
    const round = ROUNDS[state.currentIndex];
    const ans = state.answers[state.currentIndex];
    if (!ans || !ans.choice || ans.revealed) return;

    ans.revealed = true;
    ans.isCorrect = ans.choice === round.correctHuman;
    if (ans.isCorrect) {
      sfx.correct();
    } else if (round.isTwist) {
      sfx.twist();
    } else {
      sfx.wrong();
    }

    // Troca para a imagem completa com assinatura (ex: Munch na Rodada 1)
    if (round.type === "image") {
      if (round.obraA.revealSrc) buildImageStage(els.mediaA, round.obraA, true);
      if (round.obraB.revealSrc) buildImageStage(els.mediaB, round.obraB, true);
    }

    applyRevealUI(round, ans, true);
    renderProgressDots();
    updateScoreDisplay();
  }

  function populateCardReveal(card, badgeEl, metaEl, titleEl, authorEl, noteEl, obra) {
    badgeEl.textContent = obra.isHuman ? "HUMANO" : "IA";
    badgeEl.className = `origin-badge ${obra.isHuman ? "human" : "ai"}`;
    card.classList.remove("selected");
    card.classList.add(obra.isHuman ? "revealed-human" : "revealed-ai");

    titleEl.textContent = obra.title;
    authorEl.textContent = `${obra.author} · ${obra.year}`;
    noteEl.textContent = obra.note;
    metaEl.classList.remove("hidden");
  }

  function applyRevealUI(round, ans, shouldScroll) {
    els.roundHint.classList.add("hidden");
    els.footerA.classList.add("hidden");
    els.footerB.classList.add("hidden");
    els.noneOptionWrap.classList.add("hidden");
    els.voteActions.classList.add("hidden");

    els.pickedA.classList.toggle("hidden", ans.choice !== "A");
    els.pickedB.classList.toggle("hidden", ans.choice !== "B");

    populateCardReveal(
      els.cardA,
      els.badgeA,
      els.metaA,
      els.titleA,
      els.authorA,
      els.noteA,
      round.obraA
    );
    populateCardReveal(
      els.cardB,
      els.badgeB,
      els.metaB,
      els.titleB,
      els.authorB,
      els.noteB,
      round.obraB
    );

    // Faixa compacta de veredito
    els.verdictBanner.className = "verdict-banner";
    if (round.correctHuman === "NONE") {
      if (ans.isCorrect) {
        els.verdictBanner.classList.add("correct");
        els.verdictIcon.textContent = "✓";
        els.verdictTitle.textContent = "Acertou! Nenhum dos dois!";
        els.verdictText.textContent = "Olho afiado: nenhuma das duas cenas foi feita por humanos — ambas são geradas por IA.";
      } else {
        els.verdictBanner.classList.add("twist");
        els.verdictIcon.textContent = "⚡";
        els.verdictTitle.textContent = round.twistBanner.title;
        els.verdictText.textContent = round.twistBanner.description;
      }
    } else if (ans.isCorrect) {
      const humanObra = round.correctHuman === "A" ? round.obraA : round.obraB;
      els.verdictBanner.classList.add("correct");
      els.verdictIcon.textContent = "✓";
      els.verdictTitle.textContent = "Acertou!";
      els.verdictText.textContent = `${humanObra.label} foi feita por humanos · ${humanObra.author} (${humanObra.year})`;
    } else {
      const humanObra = round.correctHuman === "A" ? round.obraA : round.obraB;
      els.verdictBanner.classList.add("wrong");
      els.verdictIcon.textContent = "✕";
      els.verdictTitle.textContent = "A IA venceu!";
      els.verdictText.textContent = ans.choice === "NONE"
        ? `Você votou em "Nenhum dos dois", mas a obra feita por humanos era ${humanObra.label} · ${humanObra.author} (${humanObra.year})`
        : `A obra feita por humanos era ${humanObra.label} · ${humanObra.author} (${humanObra.year})`;
    }

    // Card Horizonte 2050
    els.futureHeadline.textContent = round.future2050.headline;
    els.futureBody.textContent = round.future2050.body;
    els.futureQuestion.textContent = round.future2050.debateQuestion;
    els.futureCard.classList.remove("hidden");

    // Botão Próxima Rodada
    const isLast = state.currentIndex === ROUNDS.length - 1;
    els.nextRoundBtn.innerHTML = isLast
      ? `Ver Resultado Final
         <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" width="20" height="20" aria-hidden="true">
           <path d="M5 12h14M13 5l7 7-7 7" />
         </svg>`
      : `Próxima Rodada
         <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" width="20" height="20" aria-hidden="true">
           <path d="M5 12h14M13 5l7 7-7 7" />
         </svg>`;
    els.nextActions.classList.remove("hidden");

    if (shouldScroll) {
      els.verdictBanner.scrollIntoView({ behavior: "smooth", block: "nearest" });
    }
  }

  // ==================== SUMMARY SCREEN ====================
  function showSummary() {
    switchScreen("summary");
    const score = getScore();
    els.summaryScore.textContent = `${score} / ${TOTAL_ROUNDS}`;

    let rank = "";
    let msg = "";
    if (score === 5) {
      rank = "Olho de Curador Supremo";
      msg = "Gabarito absoluto nas 5 rodadas — você decifrou até o plot twist do cinema!";
    } else if (score === 4) {
      rank = "Curador de Elite";
      msg = "Excelente olhar! Vocês distinguiram quase todas as obras entre humanos e algoritmos.";
    } else if (score === 3) {
      rank = "Detetives da Arte";
      msg = "Bom resultado: vocês captaram a maioria das pistas entre humano e algoritmo.";
    } else if (score === 2) {
      rank = "Empate Técnico com a IA";
      msg = "A disputa foi equilibrada — exatamente o limiar que Alan Turing imaginou em 1950.";
    } else {
      rank = "A Máquina Passou no Teste";
      msg = "A IA venceu hoje — o melhor ponto de partida para debater o que define arte.";
    }

    els.summaryRank.textContent = rank;
    els.summaryMessage.textContent = msg;

    els.recapGrid.innerHTML = "";
    ROUNDS.forEach((round, idx) => {
      const ans = state.answers[idx];
      const card = document.createElement("div");
      card.className = "recap-card";
      card.title = "Clique para rever esta rodada";

      let statusClass = "fail";
      let statusLabel = "Não jogada";
      if (ans && ans.isCorrect) {
        statusClass = "ok";
        statusLabel = round.isTwist ? "✓ Acertou (Nenhum)" : "✓ Acertou";
      } else if (round.isTwist && ans && ans.revealed) {
        statusClass = "twist";
        statusLabel = "⚡ Plot Twist";
      } else if (ans && ans.revealed) {
        statusClass = "fail";
        statusLabel = "✕ IA venceu";
      }

      const humanSummary = round.isTwist
        ? "Duas cenas de IA"
        : round.correctHuman === "A"
          ? round.obraA.author
          : round.obraB.author;

      card.innerHTML = `
        <span class="recap-cat">0${round.number} · ${round.category}</span>
        <span class="recap-status ${statusClass}">${statusLabel}</span>
        <span class="recap-answer">${humanSummary}</span>
      `;
      card.addEventListener("click", () => {
        sfx.step();
        openRound(idx);
      });
      els.recapGrid.appendChild(card);
    });

    els.debriefGrid.innerHTML = "";
    DATA.finalDebrief.forEach((item) => {
      const box = document.createElement("div");
      box.className = "debrief-card";
      box.innerHTML = `
        <h4>${item.title}</h4>
        <p>${item.question}</p>
      `;
      els.debriefGrid.appendChild(box);
    });
  }

  function resetGame() {
    sfx.step();
    state.answers = {};
    state.currentIndex = 0;
    state.videosMuted = false;
    updateScoreDisplay();
    openRound(0);
  }

  // ==================== EVENT LISTENERS ====================
  els.startGameBtn.addEventListener("click", () => {
    sfx.step();
    openRound(0);
  });

  els.restartBtn.addEventListener("click", resetGame);

  els.homeBtn.addEventListener("click", () => {
    sfx.step();
    switchScreen("intro");
  });

  els.pickA.addEventListener("click", () => selectChoice("A"));
  els.pickB.addEventListener("click", () => selectChoice("B"));
  els.pickNone.addEventListener("click", () => selectChoice("NONE"));
  els.revealBtn.addEventListener("click", revealCurrentRound);

  els.nextRoundBtn.addEventListener("click", () => {
    sfx.step();
    if (state.currentIndex < ROUNDS.length - 1) {
      openRound(state.currentIndex + 1);
    } else {
      showSummary();
    }
  });

  els.sfxBtn.addEventListener("click", () => {
    state.sfxEnabled = !state.sfxEnabled;
    updateSfxUI();
    if (state.sfxEnabled) sfx.select();
  });

  els.muteVideosBtn.addEventListener("click", () => {
    state.videosMuted = !state.videosMuted;
    document.querySelectorAll("video").forEach((v) => {
      v.muted = state.videosMuted;
    });
    updateMuteButtonUI();
  });

  els.fullscreenBtn.addEventListener("click", () => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen?.().catch(() => {});
    } else {
      document.exitFullscreen?.().catch(() => {});
    }
  });

  els.lightboxClose.addEventListener("click", closeLightbox);
  els.lightbox.addEventListener("click", (e) => {
    if (e.target === els.lightbox) closeLightbox();
  });

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && !els.lightbox.classList.contains("hidden")) {
      closeLightbox();
    }
  });

  // Inicialização
  updateSfxUI();
  initHoloCanvas();
})();
