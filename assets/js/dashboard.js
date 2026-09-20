/* Northbridge Training Group — HR / Training Manager Dashboard */
(function () {
  "use strict";

  var STORAGE_KEY = "northbridge_dashboard_v1";

  var PROGRAMS = [
    { id: "comm", name: "Communication Skills Mastery", category: "Communication", modules: 6 },
    { id: "lead", name: "Leadership Excellence", category: "Leadership", modules: 8 },
    { id: "sales", name: "Strategic Sales Training", category: "Sales", modules: 5 },
    { id: "tech", name: "Technical Upskilling — Data & Cloud", category: "Technical", modules: 10 },
  ];

  var DEFAULT_BATCHES = [
    { id: "comm-b1", programId: "comm", label: "Batch A", start: "2026-09-01", end: "2026-09-12", seatsTotal: 25, seatsFilled: 18 },
    { id: "comm-b2", programId: "comm", label: "Batch B", start: "2026-10-05", end: "2026-10-16", seatsTotal: 25, seatsFilled: 9 },
    { id: "lead-b1", programId: "lead", label: "Batch A", start: "2026-09-10", end: "2026-10-01", seatsTotal: 20, seatsFilled: 20 },
    { id: "lead-b2", programId: "lead", label: "Batch B", start: "2026-11-02", end: "2026-11-23", seatsTotal: 20, seatsFilled: 5 },
    { id: "sales-b1", programId: "sales", label: "Batch A", start: "2026-08-25", end: "2026-09-05", seatsTotal: 30, seatsFilled: 27 },
    { id: "sales-b2", programId: "sales", label: "Batch B", start: "2026-10-15", end: "2026-10-26", seatsTotal: 30, seatsFilled: 11 },
    { id: "tech-b1", programId: "tech", label: "Batch A", start: "2026-09-18", end: "2026-10-30", seatsTotal: 18, seatsFilled: 16 },
    { id: "tech-b2", programId: "tech", label: "Batch B", start: "2026-11-20", end: "2027-01-08", seatsTotal: 18, seatsFilled: 3 },
  ];

  var DEFAULT_EMPLOYEES = [
    { id: "e1", name: "Ananya Sharma", email: "ananya.sharma@company.com", department: "Sales", batchId: "sales-b1", attendance: 96, completion: 100, status: "Completed", enrolledDate: "2026-08-10" },
    { id: "e2", name: "Rohit Verma", email: "rohit.verma@company.com", department: "Engineering", batchId: "tech-b1", attendance: 88, completion: 70, status: "In Progress", enrolledDate: "2026-09-01" },
    { id: "e3", name: "Priya Nair", email: "priya.nair@company.com", department: "Marketing", batchId: "comm-b1", attendance: 100, completion: 100, status: "Completed", enrolledDate: "2026-08-20" },
    { id: "e4", name: "Karan Mehta", email: "karan.mehta@company.com", department: "Operations", batchId: "lead-b1", attendance: 92, completion: 100, status: "Completed", enrolledDate: "2026-08-15" },
    { id: "e5", name: "Sneha Iyer", email: "sneha.iyer@company.com", department: "Customer Support", batchId: "comm-b1", attendance: 78, completion: 65, status: "In Progress", enrolledDate: "2026-09-02" },
    { id: "e6", name: "Vikram Singh", email: "vikram.singh@company.com", department: "Sales", batchId: "sales-b1", attendance: 84, completion: 90, status: "In Progress", enrolledDate: "2026-08-11" },
    { id: "e7", name: "Divya Rao", email: "divya.rao@company.com", department: "HR", batchId: "lead-b1", attendance: 100, completion: 100, status: "Completed", enrolledDate: "2026-08-14" },
    { id: "e8", name: "Arjun Kapoor", email: "arjun.kapoor@company.com", department: "Engineering", batchId: "tech-b1", attendance: 60, completion: 30, status: "In Progress", enrolledDate: "2026-09-05" },
  ];

  function loadData() {
    try {
      var raw = localStorage.getItem(STORAGE_KEY);
      if (raw) return JSON.parse(raw);
    } catch (e) {
      /* ignore corrupt storage */
    }
    var fresh = { employees: DEFAULT_EMPLOYEES, batches: DEFAULT_BATCHES };
    saveData(fresh);
    return fresh;
  }

  function saveData(data) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  }

  var DATA = loadData();

  function programById(id) {
    return PROGRAMS.filter(function (p) {
      return p.id === id;
    })[0];
  }
  function batchById(id) {
    return DATA.batches.filter(function (b) {
      return b.id === id;
    })[0];
  }
  function programOfBatch(batchId) {
    var b = batchById(batchId);
    return b ? programById(b.programId) : null;
  }
  function formatDate(iso) {
    var d = new Date(iso + "T00:00:00");
    return d.toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" });
  }
  function escapeHtml(str) {
    var div = document.createElement("div");
    div.textContent = str;
    return div.innerHTML;
  }

  /* ---------------- Sidebar section switching ---------------- */
  var sections = document.querySelectorAll("[data-dash-section]");
  var links = document.querySelectorAll("[data-dash-link]");

  function showSection(name) {
    sections.forEach(function (s) {
      s.classList.toggle("hidden", s.getAttribute("data-dash-section") !== name);
    });
    links.forEach(function (l) {
      var isActive = l.getAttribute("data-dash-link") === name;
      l.classList.toggle("active", isActive);
      if (isActive) l.setAttribute("aria-current", "page");
      else l.removeAttribute("aria-current");
    });
    var mobileNav = document.getElementById("dash-mobile-menu");
    if (mobileNav) mobileNav.classList.add("hidden");
    var heading = document.getElementById("dash-section-heading");
    if (heading) heading.focus();
    window.scrollTo({ top: 0, behavior: "auto" });
  }

  links.forEach(function (l) {
    l.addEventListener("click", function (e) {
      e.preventDefault();
      showSection(l.getAttribute("data-dash-link"));
    });
  });

  var dashMenuBtn = document.getElementById("dash-mobile-menu-btn");
  var dashMobileMenu = document.getElementById("dash-mobile-menu");
  if (dashMenuBtn && dashMobileMenu) {
    dashMenuBtn.addEventListener("click", function () {
      dashMobileMenu.classList.toggle("hidden");
    });
  }

  /* ---------------- Overview ---------------- */
  function renderOverview() {
    var totalEnrolled = DATA.employees.length;
    var activeBatches = DATA.batches.filter(function (b) {
      return new Date(b.end) >= new Date("2026-08-12");
    }).length;
    var avgCompletion =
      DATA.employees.reduce(function (sum, e) {
        return sum + e.completion;
      }, 0) / (totalEnrolled || 1);
    var certificatesIssued = DATA.employees.filter(function (e) {
      return e.status === "Completed";
    }).length;

    setText("stat-total-enrolled", totalEnrolled);
    setText("stat-active-batches", activeBatches);
    setText("stat-avg-completion", Math.round(avgCompletion) + "%");
    setText("stat-certificates", certificatesIssued);

    var upcomingList = document.getElementById("overview-upcoming-batches");
    if (upcomingList) {
      var upcoming = DATA.batches
        .slice()
        .sort(function (a, b) {
          return new Date(a.start) - new Date(b.start);
        })
        .slice(0, 4);
      upcomingList.innerHTML = upcoming
        .map(function (b) {
          var p = programById(b.programId);
          var seatsLeft = b.seatsTotal - b.seatsFilled;
          return (
            '<li class="flex items-center justify-between gap-4 py-3 border-b border-navy/10 last:border-0">' +
            '<div><p class="font-semibold text-navy text-sm">' + escapeHtml(p.name) + " — " + escapeHtml(b.label) + "</p>" +
            '<p class="text-xs text-navy/60">Starts ' + formatDate(b.start) + "</p></div>" +
            '<span class="shrink-0 text-xs font-semibold px-2.5 py-1 rounded-full ' +
            (seatsLeft <= 3 ? "bg-red-100 text-red-700" : "bg-emerald-100 text-emerald-700") +
            '">' + seatsLeft + " seats left</span></li>"
          );
        })
        .join("");
    }
  }

  function setText(id, value) {
    var el = document.getElementById(id);
    if (el) el.textContent = value;
  }

  /* ---------------- Enroll Employee ---------------- */
  var enrollForm = document.getElementById("enroll-form");
  var enrollProgramSelect = document.getElementById("enroll-program");
  var enrollBatchSelect = document.getElementById("enroll-batch");

  function populateProgramSelect() {
    if (!enrollProgramSelect) return;
    enrollProgramSelect.innerHTML =
      '<option value="">Select a program</option>' +
      PROGRAMS.map(function (p) {
        return '<option value="' + p.id + '">' + escapeHtml(p.name) + "</option>";
      }).join("");
  }

  function populateBatchSelect(programId) {
    if (!enrollBatchSelect) return;
    var batches = DATA.batches.filter(function (b) {
      return b.programId === programId;
    });
    if (!programId || !batches.length) {
      enrollBatchSelect.innerHTML = '<option value="">Select a program first</option>';
      enrollBatchSelect.disabled = true;
      return;
    }
    enrollBatchSelect.disabled = false;
    enrollBatchSelect.innerHTML = batches
      .map(function (b) {
        var seatsLeft = b.seatsTotal - b.seatsFilled;
        return (
          '<option value="' + b.id + '"' + (seatsLeft <= 0 ? " disabled" : "") + ">" +
          escapeHtml(b.label) + " — starts " + formatDate(b.start) + " (" +
          (seatsLeft <= 0 ? "Full" : seatsLeft + " seats left") + ")</option>"
        );
      })
      .join("");
  }

  if (enrollProgramSelect) {
    populateProgramSelect();
    populateBatchSelect("");
    enrollProgramSelect.addEventListener("change", function () {
      populateBatchSelect(enrollProgramSelect.value);
    });
  }

  if (enrollForm) {
    enrollForm.addEventListener("submit", function (e) {
      e.preventDefault();
      var fields = enrollForm.querySelectorAll("input, select");
      var valid = true;
      fields.forEach(function (field) {
        var value = field.value.trim();
        var errorEl = document.getElementById(field.id + "-error");
        var fieldValid = true;
        if (field.hasAttribute("required") && !value) fieldValid = false;
        if (field.type === "email" && value && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) fieldValid = false;
        field.classList.toggle("field-error", !fieldValid);
        field.classList.toggle("field-success", fieldValid && !!value);
        if (errorEl) errorEl.classList.toggle("hidden", fieldValid);
        if (!fieldValid) valid = false;
      });

      var successBanner = document.getElementById("enroll-success");
      if (!valid) {
        successBanner.classList.add("hidden");
        var firstInvalid = enrollForm.querySelector(".field-error");
        if (firstInvalid) firstInvalid.focus();
        return;
      }

      var name = document.getElementById("enroll-name").value.trim();
      var email = document.getElementById("enroll-email").value.trim();
      var department = document.getElementById("enroll-department").value;
      var batchId = enrollBatchSelect.value;

      var batch = batchById(batchId);
      if (batch) batch.seatsFilled += 1;

      var newEmployee = {
        id: "e" + Date.now(),
        name: name,
        email: email,
        department: department,
        batchId: batchId,
        attendance: 0,
        completion: 0,
        status: "Not Started",
        enrolledDate: new Date().toISOString().slice(0, 10),
      };
      DATA.employees.push(newEmployee);
      saveData(DATA);

      enrollForm.reset();
      populateBatchSelect("");
      fields.forEach(function (field) {
        field.classList.remove("field-error", "field-success");
      });
      successBanner.textContent = name + " has been enrolled successfully in " + (programOfBatch(batchId) || {}).name + ".";
      successBanner.classList.remove("hidden");

      renderOverview();
      renderProgressTable();
      renderCalendar();
      renderCertificates();
    });
  }

  /* ---------------- Employee Progress table ---------------- */
  var progressTableBody = document.getElementById("progress-table-body");
  var progressSearch = document.getElementById("progress-search");
  var progressProgramFilter = document.getElementById("progress-program-filter");
  var progressStatusFilter = document.getElementById("progress-status-filter");
  var progressEmpty = document.getElementById("progress-empty");

  function populateProgressFilters() {
    if (progressProgramFilter) {
      progressProgramFilter.innerHTML =
        '<option value="">All programs</option>' +
        PROGRAMS.map(function (p) {
          return '<option value="' + p.id + '">' + escapeHtml(p.name) + "</option>";
        }).join("");
    }
  }

  function statusBadge(status) {
    var map = {
      Completed: "bg-emerald-100 text-emerald-700",
      "In Progress": "bg-amber-100 text-amber-700",
      "Not Started": "bg-slate-200 text-slate-600",
    };
    return '<span class="text-xs font-semibold px-2.5 py-1 rounded-full ' + (map[status] || map["Not Started"]) + '">' + status + "</span>";
  }

  function renderProgressTable() {
    if (!progressTableBody) return;
    var query = (progressSearch && progressSearch.value.trim().toLowerCase()) || "";
    var programFilter = (progressProgramFilter && progressProgramFilter.value) || "";
    var statusFilter = (progressStatusFilter && progressStatusFilter.value) || "";

    var rows = DATA.employees.filter(function (emp) {
      var program = programOfBatch(emp.batchId);
      if (!program) return false;
      if (programFilter && program.id !== programFilter) return false;
      if (statusFilter && emp.status !== statusFilter) return false;
      if (query && emp.name.toLowerCase().indexOf(query) === -1 && emp.email.toLowerCase().indexOf(query) === -1) return false;
      return true;
    });

    progressEmpty.classList.toggle("hidden", rows.length !== 0);

    progressTableBody.innerHTML = rows
      .map(function (emp) {
        var program = programOfBatch(emp.batchId);
        var batch = batchById(emp.batchId);
        return (
          '<tr class="border-b border-navy/10 hover:bg-navy/[0.03] align-middle">' +
          '<td class="py-3 pr-4" data-label="Employee"><p class="font-semibold text-navy">' + escapeHtml(emp.name) + '</p><p class="text-xs text-navy/60">' + escapeHtml(emp.email) + "</p></td>" +
          '<td class="py-3 pr-4 text-sm text-navy/80 whitespace-nowrap" data-label="Department">' + escapeHtml(emp.department) + "</td>" +
          '<td class="py-3 pr-4 text-sm text-navy/80" data-label="Program / Batch">' + escapeHtml(program.name) + '<br><span class="text-xs text-navy/50 whitespace-nowrap">' + escapeHtml(batch.label) + "</span></td>" +
          '<td class="py-3 pr-4 w-32" data-label="Attendance"><div class="flex items-center gap-2"><div class="progress-track h-2 flex-1 rounded-full overflow-hidden"><div class="h-full bg-[var(--navy)] rounded-full" style="width:' + emp.attendance + '%"></div></div><span class="text-xs text-navy/60 w-9 text-right">' + emp.attendance + "%</span></div></td>" +
          '<td class="py-3 pr-4 w-32" data-label="Completion"><div class="flex items-center gap-2"><div class="progress-track h-2 flex-1 rounded-full overflow-hidden"><div class="h-full bg-[var(--coral)] rounded-full" style="width:' + emp.completion + '%"></div></div><span class="text-xs text-navy/60 w-9 text-right">' + emp.completion + "%</span></div></td>" +
          '<td class="py-3 pr-4 whitespace-nowrap" data-label="Status">' + statusBadge(emp.status) + "</td>" +
          '<td class="py-3 pr-2 whitespace-nowrap" data-label="Certificate">' +
          (emp.status === "Completed"
            ? '<button type="button" class="text-xs font-semibold text-white bg-[var(--navy)] hover:bg-[var(--navy-dark)] px-3 py-1.5 rounded-full" data-certificate-btn data-employee-id="' + emp.id + '">Download</button>'
            : '<span class="text-xs text-navy/40">Not eligible</span>') +
          "</td></tr>"
        );
      })
      .join("");

    attachCertificateButtons();
  }

  [progressSearch, progressProgramFilter, progressStatusFilter].forEach(function (el) {
    if (el) el.addEventListener("input", renderProgressTable);
  });

  /* ---------------- Training Calendar ---------------- */
  function renderCalendar() {
    var container = document.getElementById("calendar-list");
    if (!container) return;
    var batches = DATA.batches
      .slice()
      .sort(function (a, b) {
        return new Date(a.start) - new Date(b.start);
      });

    container.innerHTML = batches
      .map(function (b) {
        var program = programById(b.programId);
        var seatsLeft = b.seatsTotal - b.seatsFilled;
        var pctFull = Math.round((b.seatsFilled / b.seatsTotal) * 100);
        return (
          '<div class="rounded-2xl border border-navy/10 bg-white p-5 flex flex-col gap-3">' +
          '<div class="flex items-start justify-between gap-3">' +
          '<div><p class="text-xs uppercase tracking-wide text-[var(--coral-dark)] font-semibold">' + escapeHtml(program.category) + '</p>' +
          '<h4 class="font-display text-lg font-semibold text-navy">' + escapeHtml(program.name) + "</h4>" +
          '<p class="text-sm text-navy/60">' + escapeHtml(b.label) + " · " + formatDate(b.start) + " – " + formatDate(b.end) + "</p></div>" +
          '<span class="shrink-0 text-xs font-semibold px-2.5 py-1 rounded-full ' + (seatsLeft <= 0 ? "bg-red-100 text-red-700" : seatsLeft <= 5 ? "bg-amber-100 text-amber-700" : "bg-emerald-100 text-emerald-700") + '">' +
          (seatsLeft <= 0 ? "Full" : seatsLeft + " seats left") + "</span></div>" +
          '<div class="progress-track h-2 rounded-full overflow-hidden"><div class="h-full bg-[var(--navy)] rounded-full" style="width:' + pctFull + '%"></div></div>' +
          '<p class="text-xs text-navy/50">' + b.seatsFilled + " / " + b.seatsTotal + " seats filled</p></div>"
        );
      })
      .join("");
  }

  /* ---------------- Certificates ---------------- */
  function renderCertificates() {
    var container = document.getElementById("certificates-list");
    if (!container) return;
    var completed = DATA.employees.filter(function (e) {
      return e.status === "Completed";
    });
    var empty = document.getElementById("certificates-empty");
    if (empty) empty.classList.toggle("hidden", completed.length !== 0);

    container.innerHTML = completed
      .map(function (emp) {
        var program = programOfBatch(emp.batchId);
        return (
          '<div class="rounded-2xl border border-navy/10 bg-white p-5 flex flex-col gap-3">' +
          '<div class="w-10 h-10 rounded-full bg-[var(--coral)]/10 text-[var(--coral-dark)] flex items-center justify-center">' +
          '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M12 15a5 5 0 100-10 5 5 0 000 10z" stroke="currentColor" stroke-width="1.6"/><path d="M8.5 13.5L7 21l5-2.5L17 21l-1.5-7.5" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/></svg></div>' +
          '<h4 class="font-display font-semibold text-navy">' + escapeHtml(emp.name) + '</h4>' +
          '<p class="text-sm text-navy/60">' + escapeHtml(program.name) + "</p>" +
          '<button type="button" class="mt-2 text-sm font-semibold text-white bg-[var(--navy)] hover:bg-[var(--navy-dark)] px-4 py-2 rounded-full self-start" data-certificate-btn data-employee-id="' + emp.id + '">View &amp; Print Certificate</button></div>'
        );
      })
      .join("");

    attachCertificateButtons();
  }

  /* ---------------- Certificate modal / print ---------------- */
  var certModal = document.getElementById("certificate-modal");
  function attachCertificateButtons() {
    document.querySelectorAll("[data-certificate-btn]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var emp = DATA.employees.filter(function (e) {
          return e.id === btn.getAttribute("data-employee-id");
        })[0];
        if (!emp || !certModal) return;
        var program = programOfBatch(emp.batchId);
        document.getElementById("cert-name").textContent = emp.name;
        document.getElementById("cert-program").textContent = program.name;
        document.getElementById("cert-date").textContent = formatDate(emp.enrolledDate);
        document.getElementById("cert-attendance").textContent = emp.attendance + "%";
        certModal.classList.remove("hidden");
        document.getElementById("cert-print-btn").focus();
      });
    });
  }
  var certCloseBtn = document.getElementById("cert-close-btn");
  if (certCloseBtn) {
    certCloseBtn.addEventListener("click", function () {
      certModal.classList.add("hidden");
    });
  }
  var certPrintBtn = document.getElementById("cert-print-btn");
  if (certPrintBtn) {
    certPrintBtn.addEventListener("click", function () {
      window.print();
    });
  }
  if (certModal) {
    certModal.addEventListener("click", function (e) {
      if (e.target === certModal) certModal.classList.add("hidden");
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && !certModal.classList.contains("hidden")) {
        certModal.classList.add("hidden");
      }
    });
  }

  /* ---------------- Init ---------------- */
  populateProgressFilters();
  renderOverview();
  renderProgressTable();
  renderCalendar();
  renderCertificates();

  var welcomeName = document.getElementById("dash-welcome-name");
  var storedUser = null;
  try {
    storedUser = JSON.parse(sessionStorage.getItem("northbridge_hr_user") || "null");
  } catch (e) {
    /* ignore */
  }
  if (welcomeName && storedUser && storedUser.name) welcomeName.textContent = storedUser.name;

  var logoutBtn = document.getElementById("dash-logout-btn");
  function signOut() {
    sessionStorage.removeItem("northbridge_hr_user");
    window.location.href = "login.html";
  }
  if (logoutBtn) logoutBtn.addEventListener("click", signOut);

  /* ---------------- Profile menu (mobile top bar + desktop header each have their own copy) ---------------- */
  var displayName = (storedUser && storedUser.name) || "HR Manager";
  var allProfileDropdowns = document.querySelectorAll("[data-profile-dropdown]");
  var allProfileBtns = document.querySelectorAll("[data-profile-btn]");

  function closeAllProfileMenus() {
    allProfileDropdowns.forEach(function (d) {
      d.classList.add("hidden");
    });
    allProfileBtns.forEach(function (b) {
      b.setAttribute("aria-expanded", "false");
    });
  }

  document.querySelectorAll("[data-profile-menu]").forEach(function (wrapper) {
    var profileBtn = wrapper.querySelector("[data-profile-btn]");
    var profileDropdown = wrapper.querySelector("[data-profile-dropdown]");
    var profileInitial = wrapper.querySelector("[data-profile-initial]");
    var profileName = wrapper.querySelector("[data-profile-name]");
    var profileEmail = wrapper.querySelector("[data-profile-email]");
    var profileLogoutBtn = wrapper.querySelector("[data-profile-logout-btn]");

    if (profileInitial) profileInitial.textContent = displayName.trim().charAt(0).toUpperCase() || "H";
    if (profileName) profileName.textContent = displayName;
    if (profileEmail) profileEmail.textContent = (storedUser && storedUser.email) || "";

    if (profileBtn && profileDropdown) {
      profileBtn.addEventListener("click", function (e) {
        e.stopPropagation();
        var isOpen = !profileDropdown.classList.contains("hidden");
        closeAllProfileMenus();
        profileDropdown.classList.toggle("hidden", isOpen);
        profileBtn.setAttribute("aria-expanded", isOpen ? "false" : "true");
      });
    }
    if (profileLogoutBtn) profileLogoutBtn.addEventListener("click", signOut);
  });

  document.addEventListener("click", function (e) {
    if (!e.target.closest("[data-profile-menu]")) closeAllProfileMenus();
  });
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape") closeAllProfileMenus();
  });
})();
