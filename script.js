(function () {
  "use strict";

  const FALLBACKS = [
    "A pequena porta sussurrou seu nome...",
    "Coraline está observando você pela fresta...",
    "Você encontrou algo raro neste mundo.",
    "A lua piscou. Acho que ela gosta de você.",
    "O fio brilhou quando ouviu sua voz."
  ];

  const SECRET_MESSAGES = {
    eye: "O olho do portal viu seu brilho antes das estrelas.",
    button: "Este botão não prende nada. Ele guarda um segredo macio.",
    key: "A chave apareceu porque o mundo reconheceu seu nome.",
    thread: "A costura desenhou uma rota pequena até o seu coração."
  };

  const LETTERS = [
    "Alana, a lua deixou uma luz guardada para quando a noite parecer grande.",
    "A chave não abre paredes. Ela abre coragem, carinho e pequenos impossíveis.",
    "O portal não leva para longe. Ele leva para perto do que estava escondido."
  ];

  const state = {
    open: false,
    music: false,
    typing: null,
    found: new Set(),
    keyDoor: Math.floor(Math.random() * 3),
    memorySequence: [],
    memoryInput: [],
    memoryBusy: false
  };

  const CHAT_HISTORY_KEY = "alanaCoralineChatHistory";

  function $(selector, root) {
    const base = root || document;
    return base.querySelector(selector);
  }

  function $all(selector, root) {
    const base = root || document;
    return Array.from(base.querySelectorAll(selector));
  }

  function setText(el, value) {
    if (el) el.textContent = value;
  }

  function setValue(el, value) {
    if (el) el.value = value;
  }

  function setAttr(el, name, value) {
    if (el) el.setAttribute(name, value);
  }

  function addClass(el, className) {
    if (el) el.classList.add(className);
  }

  function removeClass(el, className) {
    if (el) el.classList.remove(className);
  }

  function toggleClass(el, className, force) {
    if (el) el.classList.toggle(className, force);
  }

  function savedConfig() {
    try {
      const raw = localStorage.getItem("alanaPortalConfig");
      if (!raw) return {};
      const parsed = JSON.parse(raw) || {};
      const base = window.CONFIG || {};
      if (parsed.configVersao !== base.configVersao) return {};
      return parsed;
    } catch (error) {
      return {};
    }
  }

  function activeConfig() {
    const base = window.CONFIG || {};
    const saved = savedConfig();
    const textos = Object.assign({}, base.textos || {}, saved.textos || {});
    return Object.assign({}, base, saved, { textos });
  }

  function applyConfig() {
    const cfg = activeConfig();
    const nome = cfg.nome || "Alana";
    const titulo = (cfg.textos && cfg.textos.titulo) || `${nome}...`;
    const subtitulo = (cfg.textos && cfg.textos.subtitulo) || "eu criei um mundo escondido só pra você";

    setText($("#siteTitle"), titulo);
    setText($("#siteSubtitle"), subtitulo);
    setText($("#worldTitle"), `Bem-vinda, ${nome}`);
    setText($("#portalName"), nome);

    const audio = $("#audioTrack");
    if (audio && cfg.musica) {
      audio.src = cfg.musica;
      audio.volume = 0.55;
    }

    if (cfg.autoplay) {
      window.setTimeout(playMusic, 500);
    }
  }

  function switchScreen(id) {
    $all(".screen").forEach((screen) => {
      toggleClass(screen, "is-active", screen.id === id);
    });
  }

  function particles(amount) {
    const colors = ["#8de7ff", "#ff78bd", "#fff8fb", "#8452e6"];
    for (let index = 0; index < amount; index += 1) {
      const item = document.createElement("span");
      addClass(item, "particle");
      item.style.setProperty("--x", `${42 + Math.random() * 16}vw`);
      item.style.setProperty("--y", `${34 + Math.random() * 26}vh`);
      item.style.setProperty("--dx", `${-170 + Math.random() * 340}px`);
      item.style.setProperty("--dy", `${-190 + Math.random() * 380}px`);
      item.style.setProperty("--size", `${3 + Math.random() * 7}px`);
      item.style.setProperty("--speed", `${650 + Math.random() * 700}ms`);
      item.style.setProperty("--color", colors[Math.floor(Math.random() * colors.length)]);
      document.body.appendChild(item);
      window.setTimeout(() => item.remove(), 1500);
    }
  }

  function openWorld() {
    if (state.open) return;
    state.open = true;
    addClass($("#introPortal"), "is-opening");
    addClass($("#fadeLayer"), "is-on");
    particles(70);
    window.setTimeout(() => {
      switchScreen("worldScreen");
      removeClass($("#fadeLayer"), "is-on");
      removeClass($("#introPortal"), "is-opening");
    }, 900);
  }

  function playMusic() {
    const audio = $("#audioTrack");
    if (!audio) return;
    audio.play()
      .then(() => {
        state.music = true;
        setText($("#musicIcon"), "❚❚");
        setText($("#introMusicBtn"), "Pausar trilha");
      })
      .catch(() => {
        state.music = false;
      });
  }

  function pauseMusic() {
    const audio = $("#audioTrack");
    if (!audio) return;
    audio.pause();
    state.music = false;
    setText($("#musicIcon"), "▶");
    setText($("#introMusicBtn"), "Tocar trilha");
  }

  function toggleMusic() {
    if (state.music) {
      pauseMusic();
      return;
    }
    playMusic();
  }

  function changeTab(tabName) {
    $all(".tab").forEach((tab) => {
      toggleClass(tab, "is-active", tab.dataset.tab === tabName);
    });
    const map = {
      explore: "tabExplore",
      games: "tabGames",
      letters: "tabLetters"
    };
    $all(".tab-panel").forEach((panel) => {
      toggleClass(panel, "is-active", panel.id === map[tabName]);
    });
  }

  function updateCounter() {
    setText($("#secretCounter"), `Segredos: ${state.found.size}/4`);
  }

  function revealSecret(button) {
    if (!button) return;
    const key = button.dataset.secret;
    const message = SECRET_MESSAGES[key] || "A neblina escondeu esse segredo.";
    addClass(button, "is-found");
    state.found.add(key);
    updateCounter();
    setText($("#worldMessage"), message);
    particles(18);
  }

  function catWhisper() {
    const lines = [
      "O gato passou sem fazer barulho. Ele sabe onde a chave dorme.",
      "Dois olhos acenderam no escuro. Eles não assustam. Eles protegem.",
      "O gato olhou para Alana como quem guarda um mapa secreto."
    ];
    setText($("#worldMessage"), lines[Math.floor(Math.random() * lines.length)]);
    particles(14);
  }

  function tryDoor(button) {
    if (!button) return;
    const door = Number(button.dataset.door);
    if (door === state.keyDoor) {
      setText($("#keyGameText"), "A porta certa abriu. Uma chave azul caiu na sua mão.");
      setText($("#worldMessage"), "A chave do outro mundo escolheu Alana.");
      state.keyDoor = Math.floor(Math.random() * 3);
      particles(28);
      return;
    }
    setText($("#keyGameText"), "Essa porta só tinha neblina. Tente outra.");
  }

  function lightMemory(color) {
    const btn = $(`#memoryGame [data-color="${color}"]`);
    addClass(btn, "is-lit");
    window.setTimeout(() => removeClass(btn, "is-lit"), 420);
  }

  function playMemorySequence() {
    state.memoryBusy = true;
    state.memoryInput = [];
    state.memorySequence.forEach((color, index) => {
      window.setTimeout(() => lightMemory(color), 560 * index);
    });
    window.setTimeout(() => {
      state.memoryBusy = false;
      setText($("#memoryText"), "Agora repita a sequência.");
    }, 560 * state.memorySequence.length + 160);
  }

  function startMemory() {
    const colors = ["rose", "cyan", "violet"];
    state.memorySequence.push(colors[Math.floor(Math.random() * colors.length)]);
    setText($("#memoryText"), "Observe o portal piscar...");
    playMemorySequence();
  }

  function handleMemory(color) {
    if (state.memoryBusy || state.memorySequence.length === 0) return;
    lightMemory(color);
    state.memoryInput.push(color);
    const index = state.memoryInput.length - 1;
    if (state.memoryInput[index] !== state.memorySequence[index]) {
      state.memorySequence = [];
      state.memoryInput = [];
      setText($("#memoryText"), "A sequência se perdeu na neblina. Comece de novo.");
      return;
    }
    if (state.memoryInput.length === state.memorySequence.length) {
      setText($("#memoryText"), "Perfeito. O portal guardou sua memória.");
      particles(24);
      window.setTimeout(startMemory, 900);
    }
  }

  function showLetter(index) {
    setText($("#letterText"), LETTERS[index] || LETTERS[0]);
  }

  function openChat() {
    const panel = $("#chatPanel");
    addClass(panel, "is-open");
    setAttr(panel, "aria-hidden", "false");
    const input = $("#chatInput");
    if (input) input.focus();
  }

  function closeChat() {
    const panel = $("#chatPanel");
    removeClass(panel, "is-open");
    setAttr(panel, "aria-hidden", "true");
  }

  function appendMessage(text, type) {
    const area = $("#chatMessages");
    if (!area) return null;
    const msg = document.createElement("div");
    addClass(msg, "message");
    addClass(msg, type === "user" ? "user" : "bot");
    setText(msg, text);
    area.appendChild(msg);
    area.scrollTop = area.scrollHeight;
    return msg;
  }

  function showTyping() {
    const area = $("#chatMessages");
    if (!area) return;
    const msg = document.createElement("div");
    const dots = document.createElement("span");
    addClass(msg, "message");
    addClass(msg, "bot");
    addClass(dots, "typing");
    for (let index = 0; index < 3; index += 1) {
      dots.appendChild(document.createElement("span"));
    }
    msg.appendChild(dots);
    area.appendChild(msg);
    area.scrollTop = area.scrollHeight;
    state.typing = msg;
    setText($("#chatStatus"), "digitando...");
  }

  function hideTyping() {
    if (state.typing) {
      state.typing.remove();
      state.typing = null;
    }
    setText($("#chatStatus"), "na fresta da porta");
  }

  function fakeCoraline() {
    return FALLBACKS[Math.floor(Math.random() * FALLBACKS.length)];
  }

  function readChatHistory() {
    try {
      const raw = localStorage.getItem(CHAT_HISTORY_KEY);
      if (!raw) return [];
      return JSON.parse(raw) || [];
    } catch (error) {
      return [];
    }
  }

  function saveChatMessage(text, type) {
    const history = readChatHistory();
    history.push({
      text: text,
      type: type,
      createdAt: new Date().toISOString()
    });
    localStorage.setItem(CHAT_HISTORY_KEY, JSON.stringify(history.slice(-120)));
  }

  async function falarComCoraline(mensagem) {
    const cfg = activeConfig();
    const resposta = await fetch(cfg.oraculoUrl, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        mensagem: mensagem,
        nome: cfg.nome
      })
    });

    const data = await resposta.json();
    return data.resposta;
  }

  window.falarComCoraline = falarComCoraline;

  async function submitChat(event) {
    event.preventDefault();
    const input = $("#chatInput");
    if (!input) return;
    const text = input.value.trim();
    if (!text) return;

    appendMessage(text, "user");
    saveChatMessage(text, "user");
    setValue(input, "");
    showTyping();

    try {
      const answer = await falarComCoraline(text);
      const finalAnswer = answer || fakeCoraline();
      hideTyping();
      appendMessage(finalAnswer, "bot");
      saveChatMessage(finalAnswer, "bot");
    } catch (error) {
      const fallback = fakeCoraline();
      hideTyping();
      appendMessage(fallback, "bot");
      saveChatMessage(fallback, "bot");
    }
  }

  function registerOfflineWorker() {
    if (!("serviceWorker" in navigator)) return;
    navigator.serviceWorker.register("./sw.js").catch(() => undefined);
  }

  function setupEvents() {
    const openBtn = $("#openDoorBtn");
    if (openBtn) openBtn.addEventListener("click", openWorld);

    const musicBtn = $("#musicBtn");
    if (musicBtn) musicBtn.addEventListener("click", toggleMusic);

    const introMusicBtn = $("#introMusicBtn");
    if (introMusicBtn) introMusicBtn.addEventListener("click", toggleMusic);

    const volume = $("#volumeRange");
    if (volume) {
      volume.addEventListener("input", () => {
        const audio = $("#audioTrack");
        if (audio) audio.volume = Number(volume.value);
      });
    }

    $all(".tab").forEach((tab) => {
      tab.addEventListener("click", () => changeTab(tab.dataset.tab));
    });

    $all(".relic").forEach((button) => {
      button.addEventListener("click", () => revealSecret(button));
    });

    const cat = $("#catBtn");
    if (cat) cat.addEventListener("click", catWhisper);

    $all("#doorGame button").forEach((button) => {
      button.addEventListener("click", () => tryDoor(button));
    });

    const startMemoryBtn = $("#startMemoryBtn");
    if (startMemoryBtn) startMemoryBtn.addEventListener("click", startMemory);

    $all("#memoryGame button").forEach((button) => {
      button.addEventListener("click", () => handleMemory(button.dataset.color));
    });

    $all(".letters button").forEach((button) => {
      button.addEventListener("click", () => showLetter(Number(button.dataset.letter)));
    });

    const chatFab = $("#chatFab");
    if (chatFab) chatFab.addEventListener("click", openChat);

    const closeChatBtn = $("#closeChatBtn");
    if (closeChatBtn) closeChatBtn.addEventListener("click", closeChat);

    const chatForm = $("#chatForm");
    if (chatForm) chatForm.addEventListener("submit", submitChat);
  }

  function initChat() {
    const cfg = activeConfig();
    const nome = cfg.nome || "Alana";
    const history = readChatHistory();
    if (history.length > 0) {
      history.slice(-40).forEach((item) => appendMessage(item.text, item.type));
      return;
    }
    appendMessage(`${nome}... eu sou Coraline. A porta já estava esperando.`, "bot");
  }

  document.addEventListener("DOMContentLoaded", () => {
    applyConfig();
    setupEvents();
    initChat();
    registerOfflineWorker();
  });
})();
