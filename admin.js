(function () {
  "use strict";

  function $(selector) {
    return document.querySelector(selector);
  }

  function setText(el, value) {
    if (el) el.textContent = value;
  }

  function addClass(el, className) {
    if (el) el.classList.add(className);
  }

  function removeClass(el, className) {
    if (el) el.classList.remove(className);
  }

  const CHAT_HISTORY_KEY = "alanaCoralineChatHistory";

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

  function fillForm() {
    const cfg = activeConfig();
    const nomeInput = $("#nomeInput");
    const tituloInput = $("#tituloInput");
    const subtituloInput = $("#subtituloInput");
    const oraculoInput = $("#oraculoInput");
    const musicaInput = $("#musicaInput");
    const autoplayInput = $("#autoplayInput");

    if (nomeInput) nomeInput.value = cfg.nome || "Alana";
    if (tituloInput) tituloInput.value = (cfg.textos && cfg.textos.titulo) || "Alana...";
    if (subtituloInput) subtituloInput.value = (cfg.textos && cfg.textos.subtitulo) || "eu criei um mundo escondido só pra você";
    if (oraculoInput) oraculoInput.value = cfg.oraculoUrl || "";
    if (musicaInput) musicaInput.value = cfg.musica || "musica.mp3";
    if (autoplayInput) autoplayInput.checked = Boolean(cfg.autoplay);
  }

  function unlock() {
    addClass($("#loginForm"), "is-hidden");
    removeClass($("#settingsForm"), "is-hidden");
    removeClass($("#historyPanel"), "is-hidden");
    fillForm();
    renderHistory();
    setText($("#adminStatus"), "Painel aberto.");
  }

  function readHistory() {
    try {
      const raw = localStorage.getItem(CHAT_HISTORY_KEY);
      if (!raw) return [];
      return JSON.parse(raw) || [];
    } catch (error) {
      return [];
    }
  }

  function formatDate(value) {
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return "";
    return date.toLocaleString("pt-BR", {
      day: "2-digit",
      month: "2-digit",
      hour: "2-digit",
      minute: "2-digit"
    });
  }

  function renderHistory() {
    const list = $("#historyList");
    if (!list) return;
    list.replaceChildren();

    const history = readHistory();
    if (history.length === 0) {
      const empty = document.createElement("p");
      empty.className = "history-empty";
      setText(empty, "Ainda não há mensagens salvas neste navegador.");
      list.appendChild(empty);
      return;
    }

    history.slice().reverse().forEach((item) => {
      const row = document.createElement("article");
      const meta = document.createElement("span");
      const text = document.createElement("p");
      row.className = `history-item ${item.type === "user" ? "user" : "bot"}`;
      setText(meta, `${item.type === "user" ? "Você" : "Coraline"} · ${formatDate(item.createdAt)}`);
      setText(text, item.text || "");
      row.appendChild(meta);
      row.appendChild(text);
      list.appendChild(row);
    });
  }

  function saveSettings(event) {
    event.preventDefault();
    const nomeInput = $("#nomeInput");
    const tituloInput = $("#tituloInput");
    const subtituloInput = $("#subtituloInput");
    const oraculoInput = $("#oraculoInput");
    const musicaInput = $("#musicaInput");
    const autoplayInput = $("#autoplayInput");

    const data = {
      configVersao: (window.CONFIG && window.CONFIG.configVersao) || 2,
      nome: nomeInput ? nomeInput.value.trim() || "Alana" : "Alana",
      oraculoUrl: oraculoInput ? oraculoInput.value.trim() : "",
      musica: musicaInput ? musicaInput.value.trim() || "musica.mp3" : "musica.mp3",
      autoplay: autoplayInput ? autoplayInput.checked : false,
      textos: {
        titulo: tituloInput ? tituloInput.value.trim() || "Alana..." : "Alana...",
        subtitulo: subtituloInput ? subtituloInput.value.trim() || "eu criei um mundo escondido só pra você" : "eu criei um mundo escondido só pra você"
      }
    };

    localStorage.setItem("alanaPortalConfig", JSON.stringify(data));
    setText($("#adminStatus"), "Alterações salvas neste navegador.");
  }

  function resetSettings() {
    localStorage.removeItem("alanaPortalConfig");
    fillForm();
    setText($("#adminStatus"), "Configuração original restaurada.");
  }

  function setupEvents() {
    const loginForm = $("#loginForm");
    if (loginForm) {
      loginForm.addEventListener("submit", (event) => {
        event.preventDefault();
        const password = $("#adminPassword");
        const value = password ? password.value : "";
        const cfg = window.CONFIG || {};
        if (value === cfg.senhaAdmin) {
          unlock();
        } else {
          setText($("#adminStatus"), "Senha incorreta.");
        }
      });
    }

    const settingsForm = $("#settingsForm");
    if (settingsForm) settingsForm.addEventListener("submit", saveSettings);

    const resetBtn = $("#resetBtn");
    if (resetBtn) resetBtn.addEventListener("click", resetSettings);

    const refreshHistoryBtn = $("#refreshHistoryBtn");
    if (refreshHistoryBtn) refreshHistoryBtn.addEventListener("click", renderHistory);

    const clearHistoryBtn = $("#clearHistoryBtn");
    if (clearHistoryBtn) {
      clearHistoryBtn.addEventListener("click", () => {
        localStorage.removeItem(CHAT_HISTORY_KEY);
        renderHistory();
        setText($("#adminStatus"), "Histórico do chat apagado.");
      });
    }
  }

  document.addEventListener("DOMContentLoaded", setupEvents);
})();
