/* ==========================================================================
   VREVIUM — Innovation & Vision
   script.js
   --------------------------------------------------------------------------
   1.  Theme engine (time-aware + manual override)
   2.  Local clock
   3.  Header, scroll progress & mobile navigation
   4.  Scroll reveals
   5.  Hero typing effect
   6.  Contact form (UI validation + optional endpoint)
   7.  Small utilities
   ========================================================================== */

(function () {
  "use strict";

  /* ------------------------------------------------------------------------
     Helpers
     ------------------------------------------------------------------------ */

  const root = document.documentElement;
  const body = document.body;
  const $ = (selector, scope = document) => scope.querySelector(selector);
  const $$ = (selector, scope = document) => Array.from(scope.querySelectorAll(selector));

  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

  /* ------------------------------------------------------------------------
     1. Theme engine
     ------------------------------------------------------------------------
     Rules:
     - 18:00 to 05:59 → dark theme
     - 06:00 to 17:59 → light theme
     - A manual toggle stores an override in localStorage
     - Clearing that key returns control to the local clock
     ------------------------------------------------------------------------ */

  const THEME_KEY = "vrevium-theme";
  const DARK_START_HOUR = 18;
  const LIGHT_START_HOUR = 6;
  const DARK_META_COLOR = "#070c1e";
  const LIGHT_META_COLOR = "#f3f6f8";

  function autoThemeForNow() {
    const hour = new Date().getHours();
    return hour >= DARK_START_HOUR || hour < LIGHT_START_HOUR ? "dark" : "light";
  }

  function getStoredTheme() {
    try {
      const stored = localStorage.getItem(THEME_KEY);
      return stored === "dark" || stored === "light" ? stored : null;
    } catch (error) {
      return null;
    }
  }

  function saveTheme(theme) {
    try {
      if (theme) {
        localStorage.setItem(THEME_KEY, theme);
      } else {
        localStorage.removeItem(THEME_KEY);
      }
    } catch (error) {
      /* Storage can be unavailable in private browsing; the theme still works
         for the current page and simply will not persist. */
    }
  }

  function updateBrowserColor(theme) {
    const meta = $('meta[name="theme-color"]');
    if (meta) {
      meta.setAttribute("content", theme === "dark" ? DARK_META_COLOR : LIGHT_META_COLOR);
    }
  }

  function syncThemeUI(theme) {
    const isManual = Boolean(getStoredTheme());
    const nextTheme = theme === "dark" ? "light" : "dark";

    $$("[data-theme-toggle]").forEach(function (button) {
      button.setAttribute("aria-label", "Switch to " + nextTheme + " theme");
      button.setAttribute("title", "Switch to " + nextTheme + " theme");
    });

    $$("[data-theme-mode]").forEach(function (element) {
      element.textContent = isManual ? "Manual" : "Auto";
    });

    $$("[data-theme-auto]").forEach(function (button) {
      button.disabled = !isManual;
      button.textContent = isManual ? "Return to automatic" : "Auto by local time";
    });
  }

  function applyTheme(theme, persist) {
    root.setAttribute("data-theme", theme);
    root.style.colorScheme = theme;

    /* Keep body classes in sync for component-level theme hooks. */
    body.classList.toggle("dark-mode", theme === "dark");
    body.classList.toggle("light-mode", theme === "light");

    if (persist) {
      saveTheme(theme);
    }

    updateBrowserColor(theme);
    syncThemeUI(theme);
  }

  /* Theme is applied before paint by the small inline script in each <head>.
     This call syncs controls and browser chrome on top of that initial state. */
  applyTheme(root.getAttribute("data-theme") || getStoredTheme() || autoThemeForNow(), false);

  $$("[data-theme-toggle]").forEach(function (button) {
    button.addEventListener("click", function () {
      const current = root.getAttribute("data-theme") === "dark" ? "dark" : "light";
      applyTheme(current === "dark" ? "light" : "dark", true);
    });
  });

  $$("[data-theme-auto]").forEach(function (button) {
    button.addEventListener("click", function () {
      saveTheme(null);
      applyTheme(autoThemeForNow(), false);
    });
  });

  /* If no override exists, follow the clock while the page stays open. */
  function checkAutomaticTheme() {
    if (getStoredTheme()) return;
    const nextTheme = autoThemeForNow();
    if (nextTheme !== root.getAttribute("data-theme")) {
      applyTheme(nextTheme, false);
    }
  }

  window.setInterval(checkAutomaticTheme, 60 * 1000);

  document.addEventListener("visibilitychange", function () {
    if (!document.hidden) {
      checkAutomaticTheme();
      updateClocks();
    }
  });

  window.addEventListener("storage", function (event) {
    if (event.key === THEME_KEY) {
      applyTheme(getStoredTheme() || autoThemeForNow(), false);
    }
  });

  /* ------------------------------------------------------------------------
     2. Local clock
     ------------------------------------------------------------------------ */

  function updateClocks() {
    const now = new Date();
    const time = new Intl.DateTimeFormat("en-GB", {
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
      hour12: false
    }).format(now);

    let zone = "LOCAL";
    try {
      const parts = new Intl.DateTimeFormat(undefined, {
        timeZoneName: "short"
      }).formatToParts(now);
      const zonePart = parts.find(function (part) {
        return part.type === "timeZoneName";
      });
      if (zonePart && zonePart.value) zone = zonePart.value;
    } catch (error) {
      /* Keep the generic label. */
    }

    $$("[data-local-time]").forEach(function (element) {
      element.textContent = time;
    });

    $$("[data-local-zone]").forEach(function (element) {
      element.textContent = zone;
    });
  }

  updateClocks();
  window.setInterval(updateClocks, 1000);

  /* ------------------------------------------------------------------------
     3. Header, scroll progress & mobile navigation
     ------------------------------------------------------------------------ */

  const header = $("[data-header]");
  const progressBar = $(".scroll-progress span");
  let scrollFrame = null;

  function updateScrollState() {
    const scrollTop = window.scrollY || window.pageYOffset;

    if (header) {
      header.classList.toggle("is-scrolled", scrollTop > 12);
    }

    if (progressBar) {
      const scrollable = document.documentElement.scrollHeight - window.innerHeight;
      const progress = scrollable > 0 ? (scrollTop / scrollable) * 100 : 0;
      progressBar.style.width = Math.min(100, Math.max(0, progress)) + "%";
    }

    scrollFrame = null;
  }

  window.addEventListener(
    "scroll",
    function () {
      if (scrollFrame === null) {
        scrollFrame = window.requestAnimationFrame(updateScrollState);
      }
    },
    { passive: true }
  );

  updateScrollState();

  const menuToggle = $("[data-menu-toggle]");
  const siteNav = $("[data-nav]");
  const desktopQuery = window.matchMedia("(min-width: 981px)");

  function closeMenu(returnFocus) {
    if (!body.classList.contains("nav-open")) return;

    body.classList.remove("nav-open");
    if (menuToggle) {
      menuToggle.setAttribute("aria-expanded", "false");
      menuToggle.setAttribute("aria-label", "Open menu");
      if (returnFocus) menuToggle.focus();
    }
  }

  if (menuToggle && siteNav) {
    menuToggle.addEventListener("click", function () {
      const isOpen = !body.classList.contains("nav-open");
      body.classList.toggle("nav-open", isOpen);
      menuToggle.setAttribute("aria-expanded", String(isOpen));
      menuToggle.setAttribute("aria-label", isOpen ? "Close menu" : "Open menu");

      if (isOpen) {
        const firstLink = siteNav.querySelector("a[href]");
        if (firstLink) {
          window.setTimeout(function () {
            firstLink.focus();
          }, 80);
        }
      }
    });

    siteNav.addEventListener("click", function (event) {
      if (event.target.closest("a[href]")) closeMenu(false);
    });

    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape" && body.classList.contains("nav-open")) {
        closeMenu(true);
      }

      if (event.key !== "Tab" || !body.classList.contains("nav-open")) return;

      const focusable = Array.from(
        siteNav.querySelectorAll('a[href], button:not([disabled])')
      ).filter(function (element) {
        return element.offsetParent !== null;
      });

      if (!focusable.length) return;

      const first = focusable[0];
      const last = focusable[focusable.length - 1];

      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        menuToggle.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        menuToggle.focus();
      } else if (!event.shiftKey && document.activeElement === menuToggle) {
        event.preventDefault();
        first.focus();
      }
    });

    const handleDesktopChange = function (event) {
      if (event.matches) closeMenu(false);
    };

    if (desktopQuery.addEventListener) {
      desktopQuery.addEventListener("change", handleDesktopChange);
    } else if (desktopQuery.addListener) {
      desktopQuery.addListener(handleDesktopChange);
    }
  }

  /* ------------------------------------------------------------------------
     4. Scroll reveals
     ------------------------------------------------------------------------ */

  const revealElements = $$("[data-reveal]");

  revealElements.forEach(function (element) {
    const delay = element.getAttribute("data-delay");
    if (delay) element.style.setProperty("--reveal-delay", delay + "ms");
  });

  if (!("IntersectionObserver" in window) || prefersReducedMotion.matches) {
    revealElements.forEach(function (element) {
      element.classList.add("is-visible");
    });
  } else {
    const revealObserver = new IntersectionObserver(
      function (entries, observer) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) return;
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        });
      },
      { threshold: 0.08, rootMargin: "0px 0px -7% 0px" }
    );

    revealElements.forEach(function (element) {
      revealObserver.observe(element);
    });
  }

  /* ------------------------------------------------------------------------
     5. Hero typing effect
     ------------------------------------------------------------------------ */

  const typedWord = $("#typed-word");

  if (typedWord) {
    const rawWords = typedWord.getAttribute("data-words");
    const words = rawWords
      ? rawWords.split("|").map(function (word) {
          return word.trim();
        }).filter(Boolean)
      : ["intelligent interfaces."];

    if (prefersReducedMotion.matches) {
      typedWord.textContent = words[0];
    } else {
      let wordIndex = 0;
      let characterIndex = 0;
      let deleting = false;

      const tick = function () {
        const word = words[wordIndex];
        typedWord.textContent = word.slice(0, characterIndex);

        if (!deleting) {
          characterIndex += 1;
          typedWord.textContent = word.slice(0, characterIndex);

          if (characterIndex === word.length) {
            deleting = true;
            window.setTimeout(tick, 2200);
            return;
          }

          window.setTimeout(tick, 46 + Math.random() * 46);
          return;
        }

        characterIndex -= 1;
        typedWord.textContent = word.slice(0, characterIndex);

        if (characterIndex <= 0) {
          deleting = false;
          wordIndex = (wordIndex + 1) % words.length;
          window.setTimeout(tick, 420);
          return;
        }

        window.setTimeout(tick, 26);
      };

      characterIndex = 1;
      window.setTimeout(tick, 750);
    }
  }

  /* ------------------------------------------------------------------------
     6. Contact form
     ------------------------------------------------------------------------
     The form is UI-only by default. To receive submissions, paste a Formspree,
     Basin, or serverless endpoint below. When set, the form POSTs FormData to
     that endpoint and shows a real success state.
     ------------------------------------------------------------------------ */

  const FORM_ENDPOINT = ""; // Example: "https://formspree.io/f/your-id"

  const contactForm = $("[data-contact-form]");

  if (contactForm) {
    const formInner = $("[data-form-inner]", contactForm);
    const formSuccess = $("[data-form-success]", contactForm);
    const successName = $("[data-success-name]", contactForm);
    const successCopy = $("[data-success-copy]", contactForm);
    const formStatus = $("[data-form-status]", contactForm);
    const submitButton = $('button[type="submit"]', contactForm);
    const submitLabel = $("[data-submit-label]", contactForm);
    const submitSpinner = $("[data-submit-spinner]", contactForm);
    const messageField = $("#message", contactForm);
    const charCount = $("[data-char-count]", contactForm);
    const fields = $$("input, select, textarea", contactForm).filter(function (field) {
      return field.name && field.type !== "hidden";
    });

    function updateCharCount() {
      if (!messageField || !charCount) return;
      const max = messageField.getAttribute("maxlength") || "1200";
      charCount.textContent = messageField.value.length + " / " + max;
    }

    function errorElementFor(field) {
      return $('[data-error-for="' + field.id + '"]', contactForm);
    }

    function fieldError(field) {
      const value = field.value.trim();
      const label = field.closest(".field")
        ? field.closest(".field").querySelector("label")
        : null;
      const labelText = label ? label.textContent.trim() : "This field";

      if (field.required && !value) {
        return field.tagName === "SELECT"
          ? "Choose a topic to continue."
          : labelText + " is required.";
      }

      if (field.type === "email" && !field.validity.valid) {
        return "Enter a valid email address.";
      }

      if (field.id === "name" && value.length > 0 && value.length < 2) {
        return "Please enter at least 2 characters.";
      }

      if (field.id === "message" && value.length > 0 && value.length < 20) {
        return "Add a little more context (at least 20 characters).";
      }

      return "";
    }

    function setFieldError(field, message) {
      const wrapper = field.closest(".field");
      const errorElement = errorElementFor(field);
      const hasError = Boolean(message);

      if (wrapper) wrapper.classList.toggle("has-error", hasError);
      field.setAttribute("aria-invalid", String(hasError));
      if (errorElement) errorElement.textContent = message;
    }

    function validateField(field) {
      const error = fieldError(field);
      setFieldError(field, error);
      return !error;
    }

    function validateForm() {
      let firstInvalid = null;

      fields.forEach(function (field) {
        if (!validateField(field) && !firstInvalid) firstInvalid = field;
      });

      if (firstInvalid) firstInvalid.focus();
      return !firstInvalid;
    }

    function setFormBusy(isBusy) {
      if (!submitButton) return;

      submitButton.disabled = isBusy;
      submitButton.setAttribute("aria-busy", String(isBusy));

      if (submitLabel) {
        submitLabel.textContent = isBusy ? "Transmitting…" : "Send message";
      }

      if (submitSpinner) {
        submitSpinner.hidden = !isBusy;
      }
    }

    function showSuccess(name, isRealEndpoint) {
      const firstName = name.trim().split(/\s+/)[0];

      if (successName) successName.textContent = firstName ? ", " + firstName : "";

      if (successCopy) {
        successCopy.textContent = isRealEndpoint
          ? "Your message is on its way. We read every note that reaches the studio and will get back to you as soon as we can."
          : "This preview form is not connected to a mailbox yet, so your note has not been sent. To start a real conversation today, reach the studio on GitHub.";
      }

      if (formInner) formInner.hidden = true;
      if (formStatus) formStatus.hidden = true;
      if (formSuccess) {
        formSuccess.hidden = false;
        formSuccess.focus();
      }
    }

    fields.forEach(function (field) {
      field.addEventListener("blur", function () {
        if (field.value.trim() || field.getAttribute("aria-invalid") === "true") {
          validateField(field);
        }
      });

      field.addEventListener("input", function () {
        if (field.getAttribute("aria-invalid") === "true") {
          validateField(field);
        }
      });
    });

    if (messageField) {
      messageField.addEventListener("input", updateCharCount);
      updateCharCount();
    }

    contactForm.addEventListener("submit", async function (event) {
      event.preventDefault();
      if (formStatus) formStatus.hidden = true;

      if (!validateForm()) return;

      const data = new FormData(contactForm);
      const name = String(data.get("name") || "");

      setFormBusy(true);

      if (!FORM_ENDPOINT) {
        /* UI-only preview. */
        await new Promise(function (resolve) {
          window.setTimeout(resolve, 650);
        });
        setFormBusy(false);
        contactForm.reset();
        updateCharCount();
        showSuccess(name, false);
        return;
      }

      try {
        const response = await fetch(FORM_ENDPOINT, {
          method: "POST",
          body: data,
          headers: { Accept: "application/json" }
        });

        if (!response.ok) throw new Error("Request failed");

        setFormBusy(false);
        contactForm.reset();
        updateCharCount();
        showSuccess(name, true);
      } catch (error) {
        setFormBusy(false);
        if (formStatus) {
          formStatus.textContent =
            "Something interrupted the transmission. Please try again, or reach us on GitHub.";
          formStatus.hidden = false;
        }
      }
    });

    $$("[data-form-reset]", contactForm).forEach(function (button) {
      button.addEventListener("click", function () {
        contactForm.reset();
        updateCharCount();

        fields.forEach(function (field) {
          setFieldError(field, "");
        });

        if (formSuccess) formSuccess.hidden = true;
        if (formInner) formInner.hidden = false;
        if (formStatus) formStatus.hidden = true;
        setFormBusy(false);

        const firstField = fields[0];
        if (firstField) firstField.focus();
      });
    });
  }

  /* ------------------------------------------------------------------------
     7. Small utilities
     ------------------------------------------------------------------------ */

  $$("[data-year]").forEach(function (element) {
    element.textContent = new Date().getFullYear();
  });
})();
