(() => {
  "use strict";

  const STORAGE_KEY = "secretSanta2027";

  function readState() {
    const empty = { city: "", source: "", dream: "", createdAt: null };
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return empty;
      const data = JSON.parse(raw);
      return {
        city: typeof data.city === "string" ? data.city : "",
        source: typeof data.source === "string" ? data.source : "",
        dream: typeof data.dream === "string" ? data.dream : "",
        createdAt: typeof data.createdAt === "string" ? data.createdAt : null
      };
    } catch {
      return empty;
    }
  }

  function saveState(state) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
      return true;
    } catch {
      return false;
    }
  }

  function formatDate(value) {
    if (!value) return "Пока не было";
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return "Пока не было";
    return new Intl.DateTimeFormat("ru-RU", {
      day: "numeric",
      month: "long",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit"
    }).format(date);
  }

  function scrollToElement(element, block = "start") {
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    element.scrollIntoView({ behavior: reducedMotion ? "auto" : "smooth", block });
  }

  function initUpload() {
    const form = document.getElementById("wishForm");
    if (!form) return;

    const wishState = document.getElementById("wishState");
    const success = document.getElementById("wishSuccess");
    const cityInput = document.getElementById("cityInput");
    const sourceInput = document.getElementById("sourceInput");
    const dreamInput = document.getElementById("dreamInput");
    const dreamCounter = document.getElementById("dreamCounter");
    const cityError = document.getElementById("cityError");
    const dreamError = document.getElementById("dreamError");
    const formMessage = document.getElementById("wishFormMessage");
    const editButton = document.getElementById("editWish");

    const saved = readState();
    cityInput.value = saved.city;
    sourceInput.value = saved.source;
    dreamInput.value = saved.dream;

    function updateCounter() {
      dreamCounter.textContent = `${dreamInput.value.length} / 300`;
    }

    function clearErrors() {
      cityError.textContent = "";
      dreamError.textContent = "";
      formMessage.textContent = "";
      formMessage.classList.remove("is-error");
      cityInput.removeAttribute("aria-invalid");
      dreamInput.removeAttribute("aria-invalid");
    }

    function validate() {
      clearErrors();
      const city = cityInput.value.trim().replace(/\s+/g, " ");
      const dream = dreamInput.value.trim();
      let firstInvalid = null;

      if (city.length < 2 || !/^[\p{L}]+(?:[\s-][\p{L}]+)*$/u.test(city)) {
        cityError.textContent = "Укажи только название города, без улицы и цифр.";
        cityInput.setAttribute("aria-invalid", "true");
        firstInvalid = cityInput;
      }
      if (!dream) {
        dreamError.textContent = "Добавь хотя бы одно желание — эльфы его не должны потерять.";
        dreamInput.setAttribute("aria-invalid", "true");
        firstInvalid ||= dreamInput;
      }
      if (firstInvalid) {
        firstInvalid.focus();
        return null;
      }

      return {
        city,
        source: sourceInput.value.trim(),
        dream,
        createdAt: new Date().toISOString()
      };
    }

    form.addEventListener("submit", event => {
      event.preventDefault();
      const state = validate();
      if (!state) return;

      if (!saveState(state)) {
        formMessage.textContent = "Браузер не смог сохранить послание. Разреши локальное хранение и попробуй ещё раз.";
        formMessage.classList.add("is-error");
        return;
      }

      wishState.hidden = true;
      success.hidden = false;
      const title = document.getElementById("success-title");
      title.tabIndex = -1;
      title.focus({ preventScroll: true });
      scrollToElement(success, "center");
    });

    dreamInput.addEventListener("input", updateCounter);
    cityInput.addEventListener("input", () => {
      cityError.textContent = "";
      cityInput.removeAttribute("aria-invalid");
    });
    dreamInput.addEventListener("input", () => {
      dreamError.textContent = "";
      dreamInput.removeAttribute("aria-invalid");
    });

    editButton.addEventListener("click", () => {
      success.hidden = true;
      wishState.hidden = false;
      scrollToElement(wishState);
      cityInput.focus({ preventScroll: true });
    });

    updateCounter();
  }

  function initCabinet() {
    const city = document.getElementById("cabinetCity");
    if (!city) return;

    const state = readState();
    const hasWish = Boolean(state.city && state.dream);

    city.textContent = state.city || "Пока не указан";
    document.getElementById("cabinetSource").textContent = state.source || "Не указано";
    document.getElementById("cabinetDream").textContent = state.dream || "Пока не записано";
    document.getElementById("cabinetStatus").textContent = hasWish ? "Послание у эльфов" : "Ждём желание";
    document.getElementById("cabinetDate").textContent = formatDate(state.createdAt);
    document.getElementById("cabinetGiftTitle").textContent = hasWish ? "Подарок ждёт!" : "Сначала — желание";

    const emptyHistory = document.getElementById("emptyHistory");
    const historyContent = document.getElementById("historyContent");
    const historyLink = document.getElementById("historyUploadLink");

    if (hasWish) {
      emptyHistory.hidden = true;
      const item = document.createElement("div");
      item.className = "history-item";
      item.innerHTML = `
        <div class="history-icon" aria-hidden="true">
          <svg viewBox="0 0 24 24" fill="none"><path d="m5 12 4 4L19 6" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>
        </div>
        <div>
          <div class="history-title">Послание передано эльфам</div>
          <div class="history-copy"></div>
        </div>`;
      item.querySelector(".history-copy").textContent = `Желание из города ${state.city} · ${formatDate(state.createdAt)}`;
      historyContent.append(item);
      historyLink.textContent = "Изменить послание";
    }
  }

  function initWithdraw() {
    const giftStatus = document.getElementById("withdrawGiftStatus");
    if (!giftStatus) return;
    const state = readState();
    const hasWish = Boolean(state.city && state.dream);
    giftStatus.textContent = hasWish ? "Подарок ждёт тебя" : "Сначала отправь желание";
  }

  const page = document.body.dataset.page;
  if (page === "upload") initUpload();
  if (page === "cabinet") initCabinet();
  if (page === "withdraw") initWithdraw();
})();
