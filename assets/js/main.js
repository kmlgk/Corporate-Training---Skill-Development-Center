/* Northbridge Training Group — shared site behaviour */
(function () {
  "use strict";

  var prefersReducedMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)"
  ).matches;

  /* ---------- Theme (dark / light) ---------- */
  var THEME_KEY = "northbridge_theme";
  var themeToggleBtns = document.querySelectorAll("[data-theme-toggle]");

  function syncThemeButtons(theme) {
    themeToggleBtns.forEach(function (btn) {
      btn.setAttribute("aria-pressed", String(theme === "dark"));
      var sun = btn.querySelector("[data-icon-sun]");
      var moon = btn.querySelector("[data-icon-moon]");
      if (sun) sun.classList.toggle("hidden", theme === "dark");
      if (moon) moon.classList.toggle("hidden", theme !== "dark");
    });
  }

  function applyTheme(theme) {
    document.documentElement.setAttribute("data-theme", theme);
    syncThemeButtons(theme);
  }

  syncThemeButtons(document.documentElement.getAttribute("data-theme") || "light");

  themeToggleBtns.forEach(function (btn) {
    btn.addEventListener("click", function () {
      var next = document.documentElement.getAttribute("data-theme") === "dark" ? "light" : "dark";
      try {
        localStorage.setItem(THEME_KEY, next);
      } catch (e) {
        /* storage unavailable */
      }
      applyTheme(next);
    });
  });

  /* ---------- Direction (RTL / LTR) ---------- */
  var DIR_KEY = "northbridge_dir";
  var dirToggleBtns = document.querySelectorAll("[data-dir-toggle]");

  function syncDirButtons(dir) {
    dirToggleBtns.forEach(function (btn) {
      btn.setAttribute("aria-pressed", String(dir === "rtl"));
      var label = btn.querySelector("[data-dir-label]");
      if (label) label.textContent = dir === "rtl" ? "RTL" : "LTR";
    });
  }

  syncDirButtons(document.documentElement.getAttribute("dir") || "ltr");

  dirToggleBtns.forEach(function (btn) {
    btn.addEventListener("click", function () {
      var next = document.documentElement.getAttribute("dir") === "rtl" ? "ltr" : "rtl";
      document.documentElement.setAttribute("dir", next);
      document.documentElement.setAttribute("lang", next === "rtl" ? "ar" : "en");
      try {
        localStorage.setItem(DIR_KEY, next);
      } catch (e) {
        /* storage unavailable */
      }
      syncDirButtons(next);
    });
  });

  /* ---------- Footer year ---------- */
  document.querySelectorAll("[data-year]").forEach(function (el) {
    el.textContent = new Date().getFullYear();
  });

  /* ---------- Image fallback on load failure ---------- */
  document.querySelectorAll("img[data-fallback]").forEach(function (img) {
    img.addEventListener("error", function () {
      img.classList.add("img-fallback-active");
      img.removeAttribute("src");
      img.alt = img.alt ? img.alt + " (image unavailable)" : "Image unavailable";
    });
  });

  /* ---------- Sticky header + scroll progress (single rAF-throttled scroll handler) ----------
     Two separate un-throttled "scroll" listeners here previously each forced a style
     read/write on every raw scroll event (which can fire far more often than the screen
     repaints), causing visible jank on longer pages. Coalescing them into one listener
     that batches its DOM writes inside requestAnimationFrame caps the work to once per frame. */
  var header = document.getElementById("site-header");
  var utilityBar = document.getElementById("utility-bar");
  var scrollProgress = document.getElementById("scroll-progress");
  var backToTop = document.getElementById("back-to-top");

  function updateOnScroll() {
    var y = window.scrollY || window.pageYOffset;
    if (header) header.classList.toggle("header-scrolled", y > 8);
    if (utilityBar) utilityBar.classList.toggle("utility-collapsed", y > 80);
    if (scrollProgress) {
      var docHeight = document.documentElement.scrollHeight - document.documentElement.clientHeight;
      var pct = docHeight > 0 ? (y / docHeight) * 100 : 0;
      scrollProgress.style.width = pct + "%";
    }
    if (backToTop) {
      backToTop.classList.toggle("opacity-0", y < 500);
      backToTop.classList.toggle("pointer-events-none", y < 500);
    }
  }
  var scrollTicking = false;
  function onScroll() {
    if (scrollTicking) return;
    scrollTicking = true;
    requestAnimationFrame(function () {
      updateOnScroll();
      scrollTicking = false;
    });
  }
  updateOnScroll();
  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", updateOnScroll);

  /* ---------- Mobile / tablet nav drawer ---------- */
  var menuBtn = document.getElementById("mobile-menu-btn");
  var mobileMenu = document.getElementById("mobile-menu");
  var menuBackdrop = document.getElementById("mobile-menu-backdrop");
  var menuCloseBtn = document.getElementById("mobile-menu-close-btn");
  if (menuBtn && mobileMenu) {
    function setDrawerOpen(open) {
      mobileMenu.classList.toggle("open", open);
      if (menuBackdrop) menuBackdrop.classList.toggle("open", open);
      menuBtn.setAttribute("aria-expanded", String(open));
      menuBtn.querySelector(".icon-open").classList.toggle("hidden", open);
      menuBtn.querySelector(".icon-close").classList.toggle("hidden", !open);
      document.documentElement.classList.toggle("overflow-hidden", open);
      if (open) {
        var firstLink = mobileMenu.querySelector("a, button");
        if (firstLink) firstLink.focus();
      } else {
        menuBtn.focus();
      }
    }
    menuBtn.addEventListener("click", function () {
      setDrawerOpen(!mobileMenu.classList.contains("open"));
    });
    if (menuCloseBtn) {
      menuCloseBtn.addEventListener("click", function () {
        setDrawerOpen(false);
      });
    }
    if (menuBackdrop) {
      menuBackdrop.addEventListener("click", function () {
        setDrawerOpen(false);
      });
    }
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && mobileMenu.classList.contains("open")) {
        setDrawerOpen(false);
      }
    });
    mobileMenu.querySelectorAll("[data-mobile-submenu-btn]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var panel = document.getElementById(btn.getAttribute("aria-controls"));
        var expanded = btn.getAttribute("aria-expanded") === "true";
        btn.setAttribute("aria-expanded", String(!expanded));
        if (panel) panel.classList.toggle("hidden", expanded);
        var chevron = btn.querySelector("[data-chevron]");
        if (chevron) chevron.classList.toggle("rotate-180", !expanded);
      });
    });
  }

  /* ---------- Active nav link ---------- */
  var currentPage = (window.location.pathname.split("/").pop() || "index.html");
  document.querySelectorAll("[data-nav-link]").forEach(function (link) {
    var href = link.getAttribute("href");
    if (href === currentPage || (currentPage === "" && href === "index.html")) {
      link.setAttribute("aria-current", "page");
      link.classList.remove("text-navy");
      link.classList.add("text-coral");
    }
  });
  if (currentPage === "index.html" || currentPage === "" || currentPage === "home-2.html") {
    document.querySelectorAll("[data-nav-home-trigger]").forEach(function (btn) {
      btn.classList.add("text-coral");
      btn.classList.remove("text-navy");
    });
  }

  /* ---------- Scroll reveal (AOS) ---------- */
  if (window.AOS) {
    window.AOS.init({
      duration: 400,
      easing: "ease-out-cubic",
      once: true,
      offset: 40,
      disable: prefersReducedMotion,
    });
  }

  /* ---------- GSAP hero entrance (staggered fade/slide-up on load) ---------- */
  document.querySelectorAll("[data-hero-animate]").forEach(function (hero) {
    var items = hero.querySelectorAll("[data-hero-item]");
    if (!items.length) return;
    if (prefersReducedMotion || !window.gsap) {
      items.forEach(function (el) {
        el.style.opacity = 1;
        el.style.transform = "none";
      });
      return;
    }
    window.gsap.fromTo(
      items,
      { opacity: 0, y: 28 },
      { opacity: 1, y: 0, duration: 0.9, ease: "power3.out", stagger: 0.12, delay: 0.1 }
    );
  });

  /* ---------- Mouse parallax on hero blobs ---------- */
  document.querySelectorAll("[data-parallax-field]").forEach(function (field) {
    var layers = field.querySelectorAll("[data-parallax]");
    if (!layers.length || prefersReducedMotion) return;
    field.addEventListener("mousemove", function (e) {
      var rect = field.getBoundingClientRect();
      var relX = (e.clientX - rect.left) / rect.width - 0.5;
      var relY = (e.clientY - rect.top) / rect.height - 0.5;
      layers.forEach(function (layer) {
        var strength = parseFloat(layer.getAttribute("data-parallax")) || 20;
        var x = relX * strength;
        var y = relY * strength;
        if (window.gsap) {
          window.gsap.to(layer, { x: x, y: y, duration: 0.6, ease: "power2.out", overwrite: "auto" });
        } else {
          layer.style.transform = "translate(" + x + "px," + y + "px)";
        }
      });
    });
  });

  /* ---------- Magnetic buttons (subtle cursor-follow on hover) ---------- */
  document.querySelectorAll("[data-magnetic]").forEach(function (btn) {
    if (prefersReducedMotion || matchMedia("(hover: none)").matches) return;
    btn.addEventListener("mousemove", function (e) {
      var rect = btn.getBoundingClientRect();
      var x = (e.clientX - rect.left - rect.width / 2) * 0.28;
      var y = (e.clientY - rect.top - rect.height / 2) * 0.5;
      if (window.gsap) {
        window.gsap.to(btn, { x: x, y: y, duration: 0.35, ease: "power2.out" });
      } else {
        btn.style.transform = "translate(" + x + "px," + y + "px)";
      }
    });
    btn.addEventListener("mouseleave", function () {
      if (window.gsap) {
        window.gsap.to(btn, { x: 0, y: 0, duration: 0.5, ease: "elastic.out(1, 0.5)" });
      } else {
        btn.style.transform = "none";
      }
    });
  });

  /* ---------- Rotating word cycler (e.g. Home 2 hero) ---------- */
  document.querySelectorAll("[data-word-cycle]").forEach(function (el) {
    var words = el.getAttribute("data-word-cycle").split("|");
    if (words.length < 2) return;
    var i = 0;
    el.textContent = words[0];
    if (prefersReducedMotion) return;
    setInterval(function () {
      i = (i + 1) % words.length;
      if (window.gsap) {
        window.gsap.to(el, {
          opacity: 0,
          y: -10,
          duration: 0.25,
          ease: "power1.in",
          onComplete: function () {
            el.textContent = words[i];
            window.gsap.fromTo(el, { opacity: 0, y: 10 }, { opacity: 1, y: 0, duration: 0.35, ease: "power1.out" });
          },
        });
      } else {
        el.style.opacity = 0;
        setTimeout(function () {
          el.textContent = words[i];
          el.style.opacity = 1;
        }, 200);
      }
    }, 2400);
  });

  /* ---------- Counter animation ---------- */
  var counters = document.querySelectorAll("[data-counter]");
  if (counters.length) {
    var animateCounter = function (el) {
      var target = parseFloat(el.getAttribute("data-counter"));
      var suffix = el.getAttribute("data-counter-suffix") || "";
      var decimals = el.getAttribute("data-counter-decimals")
        ? parseInt(el.getAttribute("data-counter-decimals"), 10)
        : 0;
      if (prefersReducedMotion) {
        el.textContent = target.toFixed(decimals) + suffix;
        return;
      }
      var duration = 1400;
      var start = null;
      function step(ts) {
        if (!start) start = ts;
        var progress = Math.min((ts - start) / duration, 1);
        var eased = 1 - Math.pow(1 - progress, 3);
        el.textContent = (target * eased).toFixed(decimals) + suffix;
        if (progress < 1) requestAnimationFrame(step);
      }
      requestAnimationFrame(step);
    };
    if ("IntersectionObserver" in window) {
      var counterIo = new IntersectionObserver(
        function (entries) {
          entries.forEach(function (entry) {
            if (entry.isIntersecting) {
              animateCounter(entry.target);
              counterIo.unobserve(entry.target);
            }
          });
        },
        { threshold: 0.5 }
      );
      counters.forEach(function (el) {
        counterIo.observe(el);
      });
    } else {
      counters.forEach(animateCounter);
    }
  }

  /* ---------- Rotating testimonial spotlight ---------- */
  var testimonials = document.querySelectorAll("[data-testimonial]");
  if (testimonials.length > 1) {
    var activeIndex = 0;
    testimonials.forEach(function (t, i) {
      t.classList.toggle("hidden", i !== 0);
    });
    var dots = document.querySelectorAll("[data-testimonial-dot]");
    function showTestimonial(index) {
      testimonials[activeIndex].classList.add("hidden");
      if (dots[activeIndex]) {
        dots[activeIndex].classList.remove("bg-coral");
        dots[activeIndex].classList.add("bg-white/20");
      }
      activeIndex = index;
      testimonials[activeIndex].classList.remove("hidden");
      if (dots[activeIndex]) {
        dots[activeIndex].classList.add("bg-coral");
        dots[activeIndex].classList.remove("bg-white/20");
      }
    }
    dots.forEach(function (dot, i) {
      dot.addEventListener("click", function () {
        showTestimonial(i);
      });
    });
    if (!prefersReducedMotion) {
      var testimonialTimer = null;
      var testimonialSection = testimonials[0].closest("section");
      function startTestimonialTimer() {
        testimonialTimer = setInterval(function () {
          showTestimonial((activeIndex + 1) % testimonials.length);
        }, 6000);
      }
      startTestimonialTimer();
      if (testimonialSection) {
        testimonialSection.addEventListener("mouseenter", function () {
          clearInterval(testimonialTimer);
        });
        testimonialSection.addEventListener("mouseleave", startTestimonialTimer);
      }
    }
  }

  /* ---------- Generic form validation ---------- */
  function setFieldState(field, valid, message) {
    var errorEl = document.getElementById(field.id + "-error");
    field.classList.remove("field-error", "field-success");
    field.classList.add(valid ? "field-success" : "field-error");
    field.setAttribute("aria-invalid", valid ? "false" : "true");
    if (errorEl) {
      errorEl.textContent = valid ? "" : message;
      errorEl.classList.toggle("hidden", valid);
    }
    return valid;
  }

  function validateField(field) {
    var value = field.value.trim();
    if (field.hasAttribute("required") && !value) {
      return setFieldState(field, false, "This field is required.");
    }
    if (field.type === "email" && value) {
      var emailRe = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRe.test(value)) {
        return setFieldState(field, false, "Enter a valid email address.");
      }
    }
    if (field.type === "tel" && value) {
      var phoneRe = /^[+]?[\d\s().-]{7,20}$/;
      if (!phoneRe.test(value)) {
        return setFieldState(field, false, "Enter a valid phone number.");
      }
    }
    if (field.hasAttribute("minlength") && value.length < parseInt(field.getAttribute("minlength"), 10)) {
      return setFieldState(field, false, "Please enter at least " + field.getAttribute("minlength") + " characters.");
    }
    if (field.tagName === "SELECT" && field.hasAttribute("required") && !value) {
      return setFieldState(field, false, "Please make a selection.");
    }
    return setFieldState(field, true, "");
  }

  document.querySelectorAll("form[data-validate]").forEach(function (form) {
    var fields = form.querySelectorAll("input, textarea, select");
    fields.forEach(function (field) {
      field.addEventListener("blur", function () {
        validateField(field);
      });
    });
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var allValid = true;
      fields.forEach(function (field) {
        if (!validateField(field)) allValid = false;
      });
      var successBanner = form.querySelector("[data-form-success]");
      var errorBanner = form.querySelector("[data-form-error]");
      if (allValid) {
        if (successBanner) {
          successBanner.classList.remove("hidden");
          successBanner.focus();
        }
        if (errorBanner) errorBanner.classList.add("hidden");
        form.reset();
        fields.forEach(function (field) {
          field.classList.remove("field-error", "field-success");
        });
      } else {
        if (errorBanner) errorBanner.classList.remove("hidden");
        if (successBanner) successBanner.classList.add("hidden");
        var firstInvalid = form.querySelector(".field-error");
        if (firstInvalid) firstInvalid.focus();
      }
    });
  });

  /* ---------- Filterable grids (e.g. client logos by industry) ---------- */
  document.querySelectorAll("[data-filter-group]").forEach(function (group) {
    var buttons = group.querySelectorAll("[data-filter]");
    var targetSelector = group.getAttribute("data-filter-group");
    var items = document.querySelectorAll(targetSelector + " [data-filter-item]");
    buttons.forEach(function (btn) {
      btn.addEventListener("click", function () {
        var value = btn.getAttribute("data-filter");
        buttons.forEach(function (b) {
          var active = b === btn;
          b.classList.toggle("bg-navy", active);
          b.classList.toggle("text-white", active);
          b.classList.toggle("bg-white", !active);
          b.classList.toggle("text-navy", !active);
          b.setAttribute("aria-pressed", String(active));
        });
        items.forEach(function (item) {
          var category = item.getAttribute("data-filter-item");
          var show = value === "all" || category === value;
          item.classList.toggle("hidden", !show);
        });
      });
    });
  });

  /* ---------- Paginated (+ optionally filtered) grids ---------- */
  document.querySelectorAll("[data-pagination]").forEach(function (pager) {
    var gridSelector = pager.getAttribute("data-pagination");
    var grid = document.querySelector(gridSelector);
    if (!grid) return;
    var pageSize = parseInt(pager.getAttribute("data-page-size"), 10) || 9;
    var allItems = Array.prototype.slice.call(grid.querySelectorAll("[data-filter-item]"));
    var filterGroup = document.querySelector('[data-filter-group="' + gridSelector + '"]');
    var statusEl = pager.parentElement.querySelector("[data-page-status]");
    var prevBtn = pager.querySelector("[data-page-prev]");
    var nextBtn = pager.querySelector("[data-page-next]");
    var numbersWrap = pager.querySelector("[data-page-numbers]");
    var currentPage = 1;

    function activeFilterValue() {
      if (!filterGroup) return "all";
      var activeBtn = filterGroup.querySelector('[data-filter][aria-pressed="true"]');
      return activeBtn ? activeBtn.getAttribute("data-filter") : "all";
    }

    function matchingItems() {
      var value = activeFilterValue();
      return allItems.filter(function (item) {
        return value === "all" || item.getAttribute("data-filter-item") === value;
      });
    }

    function render() {
      var matches = matchingItems();
      var totalPages = Math.max(1, Math.ceil(matches.length / pageSize));
      if (currentPage > totalPages) currentPage = totalPages;
      var start = (currentPage - 1) * pageSize;
      var end = start + pageSize;
      var visible = matches.slice(start, end);

      allItems.forEach(function (item) {
        item.classList.add("hidden");
      });
      visible.forEach(function (item) {
        item.classList.remove("hidden");
      });

      pager.classList.toggle("hidden", totalPages <= 1);
      if (prevBtn) {
        prevBtn.disabled = currentPage === 1;
        prevBtn.classList.toggle("opacity-40", prevBtn.disabled);
        prevBtn.classList.toggle("pointer-events-none", prevBtn.disabled);
      }
      if (nextBtn) {
        nextBtn.disabled = currentPage === totalPages;
        nextBtn.classList.toggle("opacity-40", nextBtn.disabled);
        nextBtn.classList.toggle("pointer-events-none", nextBtn.disabled);
      }

      if (numbersWrap) {
        numbersWrap.innerHTML = "";
        for (var i = 1; i <= totalPages; i++) {
          var btn = document.createElement("button");
          btn.type = "button";
          btn.textContent = String(i);
          btn.setAttribute("aria-label", "Page " + i);
          var isActive = i === currentPage;
          if (isActive) btn.setAttribute("aria-current", "page");
          btn.className =
            "w-9 h-9 rounded-full text-sm font-semibold transition-colors " +
            (isActive ? "bg-navy text-white" : "bg-white text-navy border border-navy/10 hover:border-coral");
          (function (page) {
            btn.addEventListener("click", function () {
              currentPage = page;
              render();
              grid.scrollIntoView({ behavior: prefersReducedMotion ? "auto" : "smooth", block: "start" });
            });
          })(i);
          numbersWrap.appendChild(btn);
        }
      }

      if (statusEl) {
        statusEl.textContent = matches.length
          ? "Showing " + (start + 1) + "–" + Math.min(end, matches.length) + " of " + matches.length + " clients"
          : "No clients match this filter.";
      }
    }

    if (prevBtn) {
      prevBtn.addEventListener("click", function () {
        if (currentPage > 1) {
          currentPage--;
          render();
        }
      });
    }
    if (nextBtn) {
      nextBtn.addEventListener("click", function () {
        currentPage++;
        render();
      });
    }
    if (filterGroup) {
      filterGroup.querySelectorAll("[data-filter]").forEach(function (btn) {
        btn.addEventListener("click", function () {
          currentPage = 1;
          render();
        });
      });
    }

    render();
  });

  /* ---------- Accordion (single-open-at-a-time, smooth measured height) ---------- */
  document.querySelectorAll("[data-accordion]").forEach(function (accordion) {
    var items = Array.prototype.slice.call(accordion.querySelectorAll("[data-accordion-item]"));
    items.forEach(function (item) {
      var trigger = item.querySelector("[data-accordion-trigger]");
      var panel = item.querySelector("[data-accordion-panel]");
      if (!trigger || !panel) return;
      panel.style.maxHeight = "0px";
      trigger.addEventListener("click", function () {
        var willOpen = trigger.getAttribute("aria-expanded") !== "true";
        items.forEach(function (other) {
          var otherTrigger = other.querySelector("[data-accordion-trigger]");
          var otherPanel = other.querySelector("[data-accordion-panel]");
          if (!otherTrigger || !otherPanel) return;
          var isThisOne = other === item;
          var open = isThisOne && willOpen;
          otherTrigger.setAttribute("aria-expanded", String(open));
          other.classList.toggle("accordion-open", open);
          otherPanel.style.maxHeight = open ? otherPanel.scrollHeight + "px" : "0px";
        });
      });
    });
  });

  /* ---------- Tabs (e.g. "Find Your Path" role selector, Programs discipline explorer) ---------- */
  document.querySelectorAll("[data-tabs]").forEach(function (tabGroup) {
    // Panels usually live in a sibling container next to the button row rather than
    // inside it, so look them up from the shared parent, not from tabGroup itself.
    var scope = tabGroup.parentElement || tabGroup;
    var buttons = tabGroup.querySelectorAll("[data-tab-btn]");
    var panels = scope.querySelectorAll("[data-tab-panel]");
    function activate(key) {
      buttons.forEach(function (b) {
        var active = b.getAttribute("data-tab-btn") === key;
        b.setAttribute("aria-selected", String(active));
        b.classList.toggle("bg-navy", active);
        b.classList.toggle("text-white", active);
        b.classList.toggle("bg-white", !active);
        b.classList.toggle("text-navy", !active);
      });
      panels.forEach(function (p) {
        p.classList.toggle("hidden", p.getAttribute("data-tab-panel") !== key);
      });
    }
    buttons.forEach(function (btn) {
      btn.addEventListener("click", function () {
        activate(btn.getAttribute("data-tab-btn"));
      });
      btn.addEventListener("keydown", function (e) {
        var list = Array.prototype.slice.call(buttons);
        var idx = list.indexOf(btn);
        if (e.key === "ArrowRight") list[(idx + 1) % list.length].focus();
        if (e.key === "ArrowLeft") list[(idx - 1 + list.length) % list.length].focus();
      });
    });
    // Deep-linking: a tab button whose id matches location.hash (e.g. programs.html#leadership,
    // or a same-page click on an <a href="#leadership">) activates that tab instead of leaving
    // its panel hidden after the native anchor jump.
    function activateFromHash() {
      var hash = window.location.hash.replace("#", "");
      if (!hash) return;
      var match = tabGroup.querySelector('[data-tab-btn="' + hash + '"]');
      if (match) activate(hash);
    }
    activateFromHash();
    window.addEventListener("hashchange", activateFromHash);
  });

  /* ---------- Filmstrip (horizontal snap-scroll row with prev/next controls) ---------- */
  document.querySelectorAll("[data-filmstrip]").forEach(function (filmstrip) {
    // Prev/next buttons usually sit in a header row next to (not inside) the
    // scrolling track, so look them up from the shared parent as well.
    var scope = filmstrip.parentElement || filmstrip;
    var track = filmstrip.querySelector("[data-filmstrip-track]");
    var prevBtn = scope.querySelector("[data-filmstrip-prev]");
    var nextBtn = scope.querySelector("[data-filmstrip-next]");
    if (!track) return;
    function step() {
      var card = track.querySelector(":scope > *");
      return card ? card.getBoundingClientRect().width + 20 : track.clientWidth * 0.8;
    }
    function updateNavState() {
      var maxScroll = track.scrollWidth - track.clientWidth - 2;
      if (prevBtn) prevBtn.disabled = track.scrollLeft <= 2;
      if (nextBtn) nextBtn.disabled = track.scrollLeft >= maxScroll;
    }
    if (prevBtn) {
      prevBtn.addEventListener("click", function () {
        track.scrollBy({ left: -step(), behavior: prefersReducedMotion ? "auto" : "smooth" });
      });
    }
    if (nextBtn) {
      nextBtn.addEventListener("click", function () {
        track.scrollBy({ left: step(), behavior: prefersReducedMotion ? "auto" : "smooth" });
      });
    }
    track.addEventListener("scroll", updateNavState, { passive: true });
    updateNavState();
  });

  /* ---------- Testimonial spotlight rotator ---------- */
  document.querySelectorAll("[data-testimonial-rotator]").forEach(function (rotator) {
    var slides = Array.prototype.slice.call(rotator.querySelectorAll("[data-testimonial-slide]"));
    var dots = Array.prototype.slice.call(rotator.querySelectorAll("[data-testimonial-dot]"));
    var prevBtn = rotator.querySelector("[data-testimonial-prev]");
    var nextBtn = rotator.querySelector("[data-testimonial-next]");
    if (!slides.length) return;
    var current = 0;
    function show(index) {
      current = (index + slides.length) % slides.length;
      slides.forEach(function (slide, i) {
        slide.classList.toggle("slide-active", i === current);
      });
      dots.forEach(function (dot, i) {
        dot.classList.toggle("dot-active", i === current);
        dot.setAttribute("aria-current", i === current ? "true" : "false");
      });
    }
    if (prevBtn) prevBtn.addEventListener("click", function () { show(current - 1); });
    if (nextBtn) nextBtn.addEventListener("click", function () { show(current + 1); });
    dots.forEach(function (dot, i) {
      dot.addEventListener("click", function () { show(i); });
    });
    show(0);
  });

  /* ---------- Back to top ---------- */
  if (backToTop) {
    backToTop.addEventListener("click", function () {
      window.scrollTo({ top: 0, behavior: prefersReducedMotion ? "auto" : "smooth" });
    });
  }
})();
