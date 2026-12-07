/* Journey Blog: all interactive features live here. */
(function () {
  "use strict";
  var root = document.documentElement;

  /* 1. Mobile navigation menu */
  var menuBtn = document.getElementById("menuBtn");
  var nav = document.getElementById("nav");
  if (menuBtn && nav) {
    menuBtn.addEventListener("click", function () {
      var open = nav.classList.toggle("open");
      menuBtn.setAttribute("aria-expanded", String(open));
    });
  }

  /* 2. Dark mode toggle (remembered with localStorage) */
  var themeBtn = document.getElementById("themeBtn");
  function isDark() {
    var t = root.dataset.theme;
    if (t) return t === "dark";
    return window.matchMedia("(prefers-color-scheme: dark)").matches;
  }
  function syncThemeLabel() { if (themeBtn) themeBtn.textContent = isDark() ? "Light" : "Dark"; }
  if (themeBtn) {
    syncThemeLabel();
    themeBtn.addEventListener("click", function () {
      var next = isDark() ? "light" : "dark";
      root.dataset.theme = next;
      try { localStorage.setItem("theme", next); } catch (e) {}
      syncThemeLabel();
    });
  }

  /* 3. Reading progress bar */
  var bar = document.getElementById("progress");
  function updateProgress() {
    var max = document.documentElement.scrollHeight - window.innerHeight;
    var pct = max > 0 ? (window.scrollY / max) * 100 : 0;
    if (bar) bar.style.width = pct + "%";
  }
  window.addEventListener("scroll", updateProgress, { passive: true });
  updateProgress();

  /* 4. Estimated reading time (post pages only) */
  var readEl = document.getElementById("readtime");
  var article = document.querySelector("article.post");
  if (readEl && article) {
    var words = article.innerText.trim().split(/\s+/).length;
    readEl.textContent = Math.max(1, Math.round(words / 200)) + " min read";
  }

  /* 5. Search + filter on the All Posts page */
  var list = document.getElementById("postList");
  if (list) {
    var cards = Array.prototype.slice.call(list.children);
    var search = document.getElementById("search");
    var chips = document.querySelectorAll(".chip");
    var count = document.getElementById("count");
    var empty = document.getElementById("empty");
    var filter = "All";

    function apply() {
      var q = search.value.trim().toLowerCase();
      var shown = 0;
      cards.forEach(function (card) {
        var okGroup = filter === "All" || card.dataset.group === filter;
        var okText = card.dataset.text.indexOf(q) !== -1;
        var show = okGroup && okText;
        card.hidden = !show;
        if (show) shown++;
      });
      count.textContent = "Showing " + shown + " of " + cards.length + " posts";
      empty.hidden = shown !== 0;
    }
    search.addEventListener("input", apply);
    chips.forEach(function (chip) {
      chip.addEventListener("click", function () {
        chips.forEach(function (c) { c.classList.remove("active"); });
        chip.classList.add("active");
        filter = chip.dataset.filter;
        apply();
      });
    });
    apply();
  }

  /* 6. Contact form validation + send to Google Apps Script */
  var form = document.getElementById("contactForm");
  if (form) {
    var status = document.getElementById("formStatus");
    var ENDPOINT = "https://script.google.com/macros/s/AKfycbzx87_8IWpztKld7PWqzAo0TmUyqfpL-39H_i96b6KJ9OsZGjzCfr2MjRFykEFWkeZMKA/exec";

    function setError(field, msg) {
      var out = form.querySelector('.err[data-for="' + field.id + '"]');
      out.textContent = msg;
      field.classList.toggle("invalid", Boolean(msg));
    }
    function validate(field) {
      var v = field.value.trim();
      if (!v) return "This field is required.";
      if (field.type === "email" && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)) return "Enter a valid email like name@example.com.";
      if (field.id === "message" && v.length < 10) return "Write at least 10 characters.";
      return "";
    }
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var ok = true;
      form.querySelectorAll("input, textarea").forEach(function (f) {
        var msg = validate(f);
        setError(f, msg);
        if (msg) ok = false;
      });
      if (!ok) { status.textContent = "Please fix the errors above."; return; }

      status.textContent = "Sending...";
        fetch(ENDPOINT, {
        method: "POST",
        mode: "no-cors",
        headers: { "Content-Type": "text/plain;charset=utf-8" },
        body: JSON.stringify({
          name: form.name.value.trim(),
          email: form.email.value.trim(),
          message: form.message.value.trim()
        })
      })
        .then(function () {
          form.reset();
          status.textContent = "Message sent. Thank you!";
        })
        .catch(function () {
          status.textContent = "Could not send. Please try again.";
        });
    });
  }

  /* 7. Back to top link */
  var toTop = document.getElementById("toTop");
  if (toTop) {
    toTop.addEventListener("click", function (e) {
      e.preventDefault();
      window.scrollTo({ top: 0 });
    });
  }
})();
/* Welcome screen: shows once per browser session */
(function () {
  "use strict";
  var welcome = document.getElementById("welcome");
  if (!welcome) return;
  var btn = document.getElementById("enterBtn");

  function enter() {
    welcome.classList.add("leaving");
    document.body.style.overflow = "";
    try { sessionStorage.setItem("entered", "1"); } catch (e) {}
    setTimeout(function () { welcome.remove(); }, 450);
  }

  document.body.style.overflow = "hidden";
  btn.focus();
  btn.addEventListener("click", enter);
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape" && document.getElementById("welcome")) enter();
  });
})();
/* Scroll reveal: progressively reveal cards and OJT photos as they enter view. */
(function () {
  "use strict";
  if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  if (!("IntersectionObserver" in window)) return;

  var items = document.querySelectorAll(".timeline .step, .post-card, .post-gallery figure");
  if (!items.length) return;

  var observer = new IntersectionObserver(function (entries, currentObserver) {
    entries.forEach(function (entry) {
      if (entry.isIntersecting) {
        entry.target.classList.add("is-visible");
        currentObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12, rootMargin: "0px 0px -32px 0px" });

  items.forEach(function (item, index) {
    item.style.setProperty("--reveal-delay", (index % 4) * 70 + "ms");
    item.classList.add("scroll-reveal");
    observer.observe(item);
  });
})();
