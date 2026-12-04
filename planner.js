(() => {
  document.documentElement.classList.add("js-ready");

  // 1. Theme Persistence (Shared with Portfolio)
  const THEME_KEY = "shaurya-portfolio-theme";
  const root = document.documentElement;
  const themeToggle = document.getElementById("theme-toggle");

  const savedTheme = localStorage.getItem(THEME_KEY);
  if (savedTheme === "light" || savedTheme === "dark") {
    root.setAttribute("data-theme", savedTheme);
  }

  if (themeToggle) {
    themeToggle.addEventListener("click", () => {
      const next = root.getAttribute("data-theme") === "dark" ? "light" : "dark";
      root.setAttribute("data-theme", next);
      localStorage.setItem(THEME_KEY, next);
    });
  }

  // Mobile Nav Drawer
  const menuToggle = document.getElementById("menu-toggle");
  const mobileNav = document.getElementById("mobile-nav");
  if (menuToggle && mobileNav) {
    menuToggle.addEventListener("click", () => {
      const expanded = menuToggle.getAttribute("aria-expanded") === "true";
      menuToggle.setAttribute("aria-expanded", String(!expanded));
      mobileNav.hidden = expanded;
    });
    mobileNav.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => {
        menuToggle.setAttribute("aria-expanded", "false");
        mobileNav.hidden = true;
      });
    });
  }

  // Toast helper
  const toast = document.getElementById("toast");
  let toastTimer = null;
  function showToast(msg) {
    if (!toast) return;
    toast.textContent = msg;
    toast.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toast.hidden = true;
    }, 2600);
  }

  // Storage Keys
  const STORAGE_KEYS = {
    routine: "shaurya_planner_routine_v1",
    todos: "shaurya_planner_todos_v1",
    sprint: "bvp_it_career_7day_plan_v2",
    goals: "shaurya_planner_goals_v1"
  };

  function cloneData(val) {
    return JSON.parse(JSON.stringify(val));
  }

  function readJSON(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch {
      return fallback;
    }
  }

  function writeJSON(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch {
      // Ignore storage quota errors
    }
  }

  // =========================================================================
  // Exam Countdown & Today Header
  // =========================================================================
  const today = new Date();
  const todayStr = today.toISOString().slice(0, 10);
  const examEnd = new Date("2026-12-16T18:00:00+05:30");
  const countdownEl = document.getElementById("exam-countdown-badge");
  const todayLabelEl = document.getElementById("today-date-label");

  if (todayLabelEl) {
    todayLabelEl.textContent = `Schedule for ${today.toLocaleDateString("en-IN", {
      weekday: "long",
      day: "numeric",
      month: "short",
      year: "numeric"
    })}`;
  }

  if (countdownEl) {
    const diffDays = Math.ceil((examEnd - today) / (1000 * 60 * 60 * 24));
    if (diffDays > 0) {
      countdownEl.textContent = `Sem Exams until Dec 16 (${diffDays} day${diffDays === 1 ? "" : "s"} left)`;
    } else {
      countdownEl.textContent = "Post-Exam Builder Mode Active • BVUCOEP Pune";
    }
  }

  // =========================================================================
  // 1. Daily Time-Block Routine
  // =========================================================================
  const ROUTINE_TEMPLATES = {
    exam: [
      {
        id: "ex1",
        time: "Morning / Priority",
        title: "Semester Exam Revision",
        hrs: 3.0,
        detail: "Protect CGPA ≥ 8.5 with focused syllabus prep & past papers before Dec 16."
      },
      {
        id: "ex2",
        time: "Evening · 30 min",
        title: "1 Easy Java / Python DSA Problem",
        hrs: 0.5,
        detail: "Keep problem-solving streak alive without burning exam prep energy."
      },
      {
        id: "ex3",
        time: "Night · 15 min",
        title: "Light Reading & Tomorrow Plan",
        hrs: 0.25,
        detail: "Pick tomorrow's top 3 study items and wind down on time."
      }
    ],
    builder: [
      {
        id: "b1",
        time: "Block 1 · 60 min",
        title: "Engine 1 — DSA in Java / C",
        hrs: 1.0,
        detail: "Solve 1–2 problems (arrays, strings, hashmaps) on LeetCode/CodeChef and push clean code."
      },
      {
        id: "b2",
        time: "Block 2 · 90 min",
        title: "Engine 2 — Build & Ship Projects",
        hrs: 1.5,
        detail: "Work on Python/FastAPI, csConceptFlashcards upgrades, Kaggle notebooks, or Ollama qwen3:4b experiments."
      },
      {
        id: "b3",
        time: "Block 3 · 45 min",
        title: "Earn & Outreach Sprint",
        hrs: 0.75,
        detail: "Hackathon prep (HackTheFuture / BeachHack S8), Fiverr/Upwork proposals, Internshala, or faculty emails."
      },
      {
        id: "b4",
        time: "Block 4 · 15 min",
        title: "Git Commit & Daily Log",
        hrs: 0.25,
        detail: "Run git status, commit progress to GitHub, and set tomorrow's top 3 tasks."
      }
    ]
  };

  let routineState = readJSON(STORAGE_KEYS.routine, {
    mode: today < examEnd ? "exam" : "builder",
    date: todayStr,
    checked: {},
    notes: {}
  });

  if (routineState.date !== todayStr) {
    routineState.date = todayStr;
    routineState.checked = {};
    writeJSON(STORAGE_KEYS.routine, routineState);
  }

  const routineGrid = document.getElementById("routine-grid");
  const modeExamBtn = document.getElementById("mode-exam-btn");
  const modeBuilderBtn = document.getElementById("mode-builder-btn");
  const resetDayBtn = document.getElementById("reset-day-btn");

  function renderRoutine() {
    if (!routineGrid) return;
    const mode = routineState.mode === "exam" ? "exam" : "builder";
    if (modeExamBtn) modeExamBtn.classList.toggle("active", mode === "exam");
    if (modeBuilderBtn) modeBuilderBtn.classList.toggle("active", mode === "builder");

    const blocks = ROUTINE_TEMPLATES[mode];
    routineGrid.innerHTML = "";

    blocks.forEach((block) => {
      const isDone = !!routineState.checked[block.id];
      const card = document.createElement("article");
      card.className = `card routine-card${isDone ? " is-done" : ""}`;

      const header = document.createElement("div");
      header.className = "routine-top";

      const badge = document.createElement("span");
      badge.className = "routine-time";
      badge.textContent = block.time;

      const label = document.createElement("label");
      label.className = "check-pill";
      const cb = document.createElement("input");
      cb.type = "checkbox";
      cb.checked = isDone;
      cb.addEventListener("change", () => {
        routineState.checked[block.id] = cb.checked;
        writeJSON(STORAGE_KEYS.routine, routineState);
        renderRoutine();
        updateKPIs();
      });
      const cbText = document.createElement("span");
      cbText.textContent = isDone ? "Done" : "Mark done";
      label.append(cb, cbText);

      header.append(badge, label);

      const h3 = document.createElement("h3");
      h3.textContent = block.title;

      const p = document.createElement("p");
      p.textContent = block.detail;

      const noteInput = document.createElement("input");
      noteInput.type = "text";
      noteInput.className = "routine-note";
      noteInput.placeholder = "Quick note for today (e.g., solved 2 string problems)...";
      noteInput.value = routineState.notes[block.id] || "";
      noteInput.addEventListener("input", () => {
        routineState.notes[block.id] = noteInput.value;
        writeJSON(STORAGE_KEYS.routine, routineState);
      });

      card.append(header, h3, p, noteInput);
      routineGrid.appendChild(card);
    });
  }

  if (modeExamBtn && modeBuilderBtn) {
    modeExamBtn.addEventListener("click", () => {
      routineState.mode = "exam";
      writeJSON(STORAGE_KEYS.routine, routineState);
      renderRoutine();
      updateKPIs();
    });
    modeBuilderBtn.addEventListener("click", () => {
      routineState.mode = "builder";
      writeJSON(STORAGE_KEYS.routine, routineState);
      renderRoutine();
      updateKPIs();
    });
  }

  if (resetDayBtn) {
    resetDayBtn.addEventListener("click", () => {
      routineState.checked = {};
      routineState.notes = {};
      routineState.date = todayStr;
      writeJSON(STORAGE_KEYS.routine, routineState);
      renderRoutine();
      updateKPIs();
      showToast("Reset today's time blocks");
    });
  }

  // =========================================================================
  // 2. Custom To-Do List (Pre-seeded from previous chats)
  // =========================================================================
  const STARTER_TODOS = [
    {
      id: "td-exams",
      text: "Finish Semester 1 exams cleanly (maintain CGPA ≥ 8.5 target)",
      category: "College & Exams",
      priority: "high",
      hours: 2,
      due: "2026-12-16",
      done: false
    },
    {
      id: "td-gh",
      text: "Install GitHub CLI (winget install GitHub.cli), run gh auth login, and apply for GitHub Student Developer Pack",
      category: "Projects & GitHub",
      priority: "high",
      hours: 1,
      due: "2026-12-16",
      done: false
    },
    {
      id: "td-llm",
      text: "Install Ollama, pull qwen3:4b (RTX 4050 6GB VRAM), and verify 100% GPU via ollama ps",
      category: "Local LLM & AI",
      priority: "medium",
      hours: 1,
      due: "2026-12-17",
      done: false
    },
    {
      id: "td-flash",
      text: "Upgrade csConceptFlashcards with C flashcards + score counter + polished README on GitHub",
      category: "Projects & GitHub",
      priority: "medium",
      hours: 1.5,
      due: "2026-12-16",
      done: false
    },
    {
      id: "td-hack",
      text: "Register for HackTheFuture (deadline Dec 23, 07:30 AM IST) & BeachHack Season 8 (deadline Dec 25)",
      category: "Earn & Outreach",
      priority: "high",
      hours: 1,
      due: "2026-12-17",
      done: false
    },
    {
      id: "td-dsa",
      text: "Set up LeetCode / CodeChef profile and solve 2 Java array & string problems",
      category: "DSA & Coding",
      priority: "medium",
      hours: 1,
      due: "2026-12-18",
      done: false
    },
    {
      id: "td-portfolio-pub",
      text: "Review shauryapande.github.io design and enable GitHub Pages when ready",
      category: "Projects & GitHub",
      priority: "low",
      hours: 0.5,
      due: "2026-12-18",
      done: false
    }
  ];

  let todos = readJSON(STORAGE_KEYS.todos, null);
  if (!Array.isArray(todos)) {
    todos = cloneData(STARTER_TODOS);
    writeJSON(STORAGE_KEYS.todos, todos);
  }

  let todoStatusFilter = "all";
  let todoCatFilter = "all";

  const todoForm = document.getElementById("todo-form");
  const todoInput = document.getElementById("todo-input");
  const todoCategory = document.getElementById("todo-category");
  const todoPriority = document.getElementById("todo-priority");
  const todoHours = document.getElementById("todo-hours");
  const todoDue = document.getElementById("todo-due");
  const todoList = document.getElementById("todo-list");
  const todoCatSelect = document.getElementById("todo-cat-filter");

  function renderTodos() {
    if (!todoList) return;
    todoList.innerHTML = "";

    const filtered = todos.filter((t) => {
      if (todoStatusFilter === "active" && t.done) return false;
      if (todoStatusFilter === "done" && !t.done) return false;
      if (todoCatFilter !== "all" && t.category !== todoCatFilter) return false;
      return true;
    });

    if (filtered.length === 0) {
      const empty = document.createElement("div");
      empty.className = "card empty-state";
      empty.textContent = "No tasks match this filter. Add a task above or switch filters.";
      todoList.appendChild(empty);
      return;
    }

    filtered.forEach((item) => {
      const row = document.createElement("div");
      row.className = `card todo-item${item.done ? " is-done" : ""}`;

      const checkWrap = document.createElement("label");
      checkWrap.className = "todo-check-wrap";
      const cb = document.createElement("input");
      cb.type = "checkbox";
      cb.checked = !!item.done;
      cb.addEventListener("change", () => {
        item.done = cb.checked;
        writeJSON(STORAGE_KEYS.todos, todos);
        renderTodos();
        updateKPIs();
      });

      const titleSpan = document.createElement("span");
      titleSpan.className = "todo-text";
      titleSpan.textContent = item.text;
      checkWrap.append(cb, titleSpan);

      const meta = document.createElement("div");
      meta.className = "todo-meta";

      const prioBadge = document.createElement("span");
      prioBadge.className = `prio-badge prio-${item.priority}`;
      prioBadge.textContent = item.priority.toUpperCase();

      const catBadge = document.createElement("span");
      catBadge.className = "cat-badge";
      catBadge.textContent = item.category;

      const hrsBadge = document.createElement("span");
      hrsBadge.className = "hrs-badge";
      hrsBadge.textContent = `${item.hours}h`;

      meta.append(prioBadge, catBadge, hrsBadge);

      if (item.due) {
        const dueBadge = document.createElement("span");
        dueBadge.className = "due-badge";
        dueBadge.textContent = `Due ${item.due}`;
        meta.appendChild(dueBadge);
      }

      const delBtn = document.createElement("button");
      delBtn.type = "button";
      delBtn.className = "delete-btn";
      delBtn.setAttribute("aria-label", `Delete ${item.text}`);
      delBtn.textContent = "✕";
      delBtn.addEventListener("click", () => {
        todos = todos.filter((t) => t.id !== item.id);
        writeJSON(STORAGE_KEYS.todos, todos);
        renderTodos();
        updateKPIs();
      });

      meta.appendChild(delBtn);
      row.append(checkWrap, meta);
      todoList.appendChild(row);
    });
  }

  if (todoForm) {
    todoForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const text = todoInput.value.trim();
      if (!text) return;

      todos.unshift({
        id: `td-${Date.now()}`,
        text,
        category: todoCategory.value,
        priority: todoPriority.value,
        hours: parseFloat(todoHours.value) || 1,
        due: todoDue.value || "",
        done: false
      });

      writeJSON(STORAGE_KEYS.todos, todos);
      todoInput.value = "";
      renderTodos();
      updateKPIs();
      showToast("Task added to To-Do List");
    });
  }

  document.querySelectorAll(".todo-status-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      todoStatusFilter = btn.dataset.status;
      document.querySelectorAll(".todo-status-btn").forEach((b) => b.classList.toggle("active", b === btn));
      renderTodos();
    });
  });

  if (todoCatSelect) {
    todoCatSelect.addEventListener("change", () => {
      todoCatFilter = todoCatSelect.value;
      renderTodos();
    });
  }

  document.getElementById("clear-done-todos-btn")?.addEventListener("click", () => {
    todos = todos.filter((t) => !t.done);
    writeJSON(STORAGE_KEYS.todos, todos);
    renderTodos();
    updateKPIs();
    showToast("Cleared completed tasks");
  });

  document.getElementById("restore-starter-todos-btn")?.addEventListener("click", () => {
    const existingIds = new Set(todos.map((t) => t.id));
    STARTER_TODOS.forEach((starter) => {
      if (!existingIds.has(starter.id)) {
        todos.push(cloneData(starter));
      }
    });
    writeJSON(STORAGE_KEYS.todos, todos);
    renderTodos();
    updateKPIs();
    showToast("Restored starter roadmap tasks");
  });

  // =========================================================================
  // 3. Post-Exam 7-Day Sprint (Dec 16 - Dec 22, 2026)
  // =========================================================================
  const SPRINT_DAYS = [
    {
      day: "Day 1 · Dec 16 — GitHub & Dev Setup (3.5 hrs)",
      tasks: [
        { id: "d1t1", hrs: 1.0, text: "Install GitHub CLI (gh), authenticate your account, and apply for GitHub Student Developer Pack." },
        { id: "d1t2", hrs: 1.5, text: "Clean up csConceptFlashcards, add a README + C flashcards, and push it to your own GitHub repo." },
        { id: "d1t3", hrs: 1.0, text: "Create Devfolio and Unstop profiles with your Java/Python/C skills." }
      ]
    },
    {
      day: "Day 2 · Dec 17 — Hackathon Entry & Team (3.5 hrs)",
      tasks: [
        { id: "d2t1", hrs: 1.0, text: "Register for HackTheFuture (deadline Dec 23, 07:30 AM IST) and BeachHack Season 8 (deadline Dec 25)." },
        { id: "d2t2", hrs: 1.5, text: "Recruit 2–3 BVUCOEP classmates after exams and pick one Python/Java prototype idea." },
        { id: "d2t3", hrs: 1.0, text: "Scaffold a FastAPI or Flask backend repo on GitHub with a working /health endpoint." }
      ]
    },
    {
      day: "Day 3 · Dec 18 — Freelance Launch (3.5 hrs)",
      tasks: [
        { id: "d3t1", hrs: 1.5, text: "Build 1 small portfolio script (e.g., Python CSV/PDF batch processor) and upload screenshots to GitHub." },
        { id: "d3t2", hrs: 1.0, text: "Publish your first Fiverr gig (Python automation / bug fixing at ₹2,000–₹4,000 starter tier)." },
        { id: "d3t3", hrs: 1.0, text: "Set up Upwork & Truelancer profiles highlighting Java, Python, and C." }
      ]
    },
    {
      day: "Day 4 · Dec 19 — Campus Faculty Outreach (3.5 hrs)",
      tasks: [
        { id: "d4t1", hrs: 1.0, text: "Read 1 recent paper abstract each from Dr. Sonali Mali, Dr. Sandeep Vanjale, and Dr. Bindu Garg." },
        { id: "d4t2", hrs: 1.5, text: "Build a 50-line Python demo script related to predictive maintenance or image preprocessing." },
        { id: "d4t3", hrs: 1.0, text: "Send tailored cold emails (or visit office hours) to 2 BVUCOEP professors." }
      ]
    },
    {
      day: "Day 5 · Dec 20 — IIIT Pune & Internship Prep (3.5 hrs)",
      tasks: [
        { id: "d5t1", hrs: 1.5, text: "Build a clean 1-page resume (PDF) listing GitHub projects, Java/Python/C, and hackathon registrations." },
        { id: "d5t2", hrs: 1.0, text: "Send 2 tailored cold emails to IIIT Pune faculty (Dr. Priyank Jain / Dr. Shrikant Salve)." },
        { id: "d5t3", hrs: 1.0, text: "Apply to 5 paid Python/Java internships on Internshala (filter out unpaid roles)." }
      ]
    },
    {
      day: "Day 6 · Dec 21 — Open Source & GSoC Prep (3.5 hrs)",
      tasks: [
        { id: "d6t1", hrs: 1.5, text: "Check Winter of Code 6.0 (starts Jan 10) and clone 1 beginner-friendly Python/Java GSoC org repo." },
        { id: "d6t2", hrs: 1.0, text: "Solve 3 Java/Python DSA problems (arrays, strings, hashmaps) and push solutions to GitHub." },
        { id: "d6t3", hrs: 1.0, text: "Submit 3 targeted proposals on Upwork/Truelancer for small Python/Java tasks." }
      ]
    },
    {
      day: "Day 7 · Dec 22 — Hackathon Deadline Sprint & Review (3.5 hrs)",
      tasks: [
        { id: "d7t1", hrs: 2.0, text: "Finalize team submission & MVP plan for HackTheFuture before tomorrow's Dec 23 (07:30 AM IST) deadline." },
        { id: "d7t2", hrs: 1.0, text: "Polish BeachHack Season 8 idea deck ahead of its Dec 25 deadline and shortlist Jan 2027 events (Innerve 11.0)." },
        { id: "d7t3", hrs: 0.5, text: "Review sent emails/applications, track replies, and plan Week 2." }
      ]
    }
  ];

  let sprintState = readJSON(STORAGE_KEYS.sprint, {});
  const sprintGrid = document.getElementById("sprint-grid");
  const sprintLabel = document.getElementById("sprint-progress-label");
  const sprintHours = document.getElementById("sprint-hours-label");
  const sprintFill = document.getElementById("sprint-progress-fill");
  const sprintProgressBar = document.getElementById("sprint-progressbar");

  function renderSprint() {
    if (!sprintGrid) return;
    sprintGrid.innerHTML = "";
    let total = 0;
    let done = 0;
    let totalHrs = 0;
    let doneHrs = 0;

    SPRINT_DAYS.forEach((dayObj) => {
      const card = document.createElement("article");
      card.className = "card sprint-day-card";

      const h3 = document.createElement("h3");
      h3.textContent = dayObj.day;
      card.appendChild(h3);

      dayObj.tasks.forEach((task) => {
        total++;
        totalHrs += task.hrs;
        const checked = !!sprintState[task.id];
        if (checked) {
          done++;
          doneHrs += task.hrs;
        }

        const label = document.createElement("label");
        label.className = `sprint-task${checked ? " is-done" : ""}`;

        const cb = document.createElement("input");
        cb.type = "checkbox";
        cb.checked = checked;
        cb.addEventListener("change", () => {
          sprintState[task.id] = cb.checked;
          writeJSON(STORAGE_KEYS.sprint, sprintState);
          renderSprint();
          updateKPIs();
        });

        const span = document.createElement("span");
        span.textContent = `${task.text} (${task.hrs}h)`;

        label.append(cb, span);
        card.appendChild(label);
      });

      sprintGrid.appendChild(card);
    });

    const pct = total ? Math.round((done / total) * 100) : 0;
    if (sprintLabel) sprintLabel.textContent = `${done} / ${total} sprint tasks completed (${pct}%)`;
    if (sprintHours) sprintHours.textContent = `${doneHrs.toFixed(1)} / ${totalHrs.toFixed(1)} hrs logged`;
    if (sprintFill) sprintFill.style.width = `${pct}%`;
    if (sprintProgressBar) sprintProgressBar.setAttribute("aria-valuenow", String(pct));
  }

  document.getElementById("reset-sprint-btn")?.addEventListener("click", () => {
    sprintState = {};
    writeJSON(STORAGE_KEYS.sprint, sprintState);
    renderSprint();
    updateKPIs();
    showToast("Reset Dec 16–22 sprint checklist");
  });

  // =========================================================================
  // 4. Long-Term Goal Tracker (Pillar Milestones)
  // =========================================================================
  const DEFAULT_GOALS = [
    {
      key: "academics",
      title: "Academics & College Foundation",
      subtitle: "B.Tech IT @ Bharati Vidyapeeth Pune",
      milestones: [
        { id: "g-ac1", text: "Complete Semester 1 exams cleanly (until Dec 16)", done: false },
        { id: "g-ac2", text: "Maintain CGPA ≥ 8.5 for placement & scholarship cutoffs", done: false },
        { id: "g-ac3", text: "Connect with 2–3 motivated BVUCOEP peers for hackathon team", done: false }
      ]
    },
    {
      key: "github",
      title: "GitHub & CLI Ownership",
      subtitle: "Terminal-first developer workflow",
      milestones: [
        { id: "g-gh1", text: "Master git status, add, commit, branch, push, and PRs by hand", done: false },
        { id: "g-gh2", text: "Install gh CLI and get approved for GitHub Student Developer Pack", done: false },
        { id: "g-gh3", text: "Push real code weekly (csConceptFlashcards v2 + Python/Java repos)", done: false },
        { id: "g-gh4", text: "Host & polish personal portfolio on shauryapande.github.io", done: false }
      ]
    },
    {
      key: "llm",
      title: "Local AI & Hardware Lab",
      subtitle: "Lenovo LOQ · RTX 4050 (6 GB VRAM) · 16 GB RAM",
      milestones: [
        { id: "g-ai1", text: "Install Ollama and pull qwen3:4b (~2.6 GB) for coding", done: false },
        { id: "g-ai2", text: "Pull gemma3:4b (~3.5 GB) for multimodal & note summaries", done: false },
        { id: "g-ai3", text: "Verify 100% GPU offload via ollama ps (4k–8k context)", done: false },
        { id: "g-ai4", text: "Connect Ollama to VS Code Continue or Aider/OpenCode CLI", done: false }
      ]
    },
    {
      key: "skills",
      title: "Two-Engine Growth (DSA + Build Track)",
      subtitle: "Consistency over cramming",
      milestones: [
        { id: "g-sk1", text: "Solve 50 DSA problems in Java / Python (1–2/day habit)", done: false },
        { id: "g-sk2", text: "Choose primary 6-month track: Backend (FastAPI/Spring) or AI/Kaggle", done: false },
        { id: "g-sk3", text: "Publish first Kaggle notebook or FastAPI project with README", done: false },
        { id: "g-sk4", text: "Make first open-source PR (Winter of Code 6.0 / GSoC prep)", done: false }
      ]
    },
    {
      key: "earning",
      title: "Hackathons, RA & First Rupee",
      subtitle: "Early practical income & proof of work",
      milestones: [
        { id: "g-er1", text: "Publish Fiverr Python/Java starter gig (₹2,000–₹4,000 tier)", done: false },
        { id: "g-er2", text: "Submit MVP to HackTheFuture (Dec 23) or BeachHack S8 (Dec 25)", done: false },
        { id: "g-er3", text: "Send tailored cold emails to BVUCOEP & IIIT Pune professors", done: false },
        { id: "g-er4", text: "Land first paid freelance task, hackathon prize, or paid internship", done: false }
      ]
    }
  ];

  let goalsData = readJSON(STORAGE_KEYS.goals, null);
  if (!Array.isArray(goalsData)) {
    goalsData = cloneData(DEFAULT_GOALS);
    writeJSON(STORAGE_KEYS.goals, goalsData);
  }

  const goalsGrid = document.getElementById("goals-grid");
  const goalForm = document.getElementById("goal-form");
  const goalTitleInput = document.getElementById("goal-title-input");
  const goalPillarSelect = document.getElementById("goal-pillar-select");

  function renderGoals() {
    if (!goalsGrid) return;
    goalsGrid.innerHTML = "";

    goalsData.forEach((pillar) => {
      const total = pillar.milestones.length;
      const done = pillar.milestones.filter((m) => m.done).length;
      const pct = total ? Math.round((done / total) * 100) : 0;

      const card = document.createElement("article");
      card.className = "card goal-card";

      const head = document.createElement("div");
      head.className = "goal-card-head";
      head.innerHTML = `
        <div>
          <h3>${pillar.title}</h3>
          <p class="goal-sub">${pillar.subtitle}</p>
        </div>
        <span class="goal-pct">${pct}%</span>
      `;

      const track = document.createElement("div");
      track.className = "progress-track progress-track-sm";
      const fill = document.createElement("div");
      fill.className = "progress-fill";
      fill.style.width = `${pct}%`;
      track.appendChild(fill);

      const list = document.createElement("div");
      list.className = "goal-list";

      pillar.milestones.forEach((m) => {
        const label = document.createElement("label");
        label.className = `sprint-task${m.done ? " is-done" : ""}`;

        const cb = document.createElement("input");
        cb.type = "checkbox";
        cb.checked = !!m.done;
        cb.addEventListener("change", () => {
          m.done = cb.checked;
          writeJSON(STORAGE_KEYS.goals, goalsData);
          renderGoals();
          updateKPIs();
        });

        const span = document.createElement("span");
        span.textContent = m.text;

        label.append(cb, span);
        list.appendChild(label);
      });

      card.append(head, track, list);
      goalsGrid.appendChild(card);
    });
  }

  if (goalForm) {
    goalForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const text = goalTitleInput.value.trim();
      if (!text) return;

      const targetPillar = goalsData.find((p) => p.key === goalPillarSelect.value);
      if (targetPillar) {
        targetPillar.milestones.push({
          id: `g-custom-${Date.now()}`,
          text,
          done: false
        });
        writeJSON(STORAGE_KEYS.goals, goalsData);
        goalTitleInput.value = "";
        renderGoals();
        updateKPIs();
        showToast("Added milestone to Goal Tracker");
      }
    });
  }

  document.getElementById("reset-goals-btn")?.addEventListener("click", () => {
    goalsData = cloneData(DEFAULT_GOALS);
    writeJSON(STORAGE_KEYS.goals, goalsData);
    renderGoals();
    updateKPIs();
    showToast("Reset goal milestones to defaults");
  });

  // =========================================================================
  // KPI Overview Updater
  // =========================================================================
  function updateKPIs() {
    // 1. Routine
    const mode = routineState.mode === "exam" ? "exam" : "builder";
    const blocks = ROUTINE_TEMPLATES[mode];
    const rDone = blocks.filter((b) => routineState.checked[b.id]).length;
    const rHrs = blocks.reduce((acc, b) => acc + (routineState.checked[b.id] ? b.hrs : 0), 0);
    document.getElementById("kpi-routine").textContent = `${rDone} / ${blocks.length}`;
    document.getElementById("kpi-routine-sub").textContent = `${rHrs.toFixed(2).replace(/\.00$/, ".0")} hrs completed today`;

    // 2. Todos
    const tTotal = todos.length;
    const tDone = todos.filter((t) => t.done).length;
    const tPct = tTotal ? Math.round((tDone / tTotal) * 100) : 0;
    document.getElementById("kpi-todo").textContent = `${tDone} / ${tTotal}`;
    document.getElementById("kpi-todo-sub").textContent = `${tPct}% completed`;

    // 3. Sprint
    let sTotal = 0;
    let sDone = 0;
    let sTotalHrs = 0;
    let sDoneHrs = 0;
    SPRINT_DAYS.forEach((d) =>
      d.tasks.forEach((t) => {
        sTotal++;
        sTotalHrs += t.hrs;
        if (sprintState[t.id]) {
          sDone++;
          sDoneHrs += t.hrs;
        }
      })
    );
    document.getElementById("kpi-sprint").textContent = `${sDone} / ${sTotal}`;
    document.getElementById("kpi-sprint-sub").textContent = `${sDoneHrs.toFixed(1)} / ${sTotalHrs.toFixed(1)} hrs logged`;

    // 4. Goals
    let gTotal = 0;
    let gDone = 0;
    goalsData.forEach((p) =>
      p.milestones.forEach((m) => {
        gTotal++;
        if (m.done) gDone++;
      })
    );
    const gPct = gTotal ? Math.round((gDone / gTotal) * 100) : 0;
    document.getElementById("kpi-goals").textContent = `${gPct}%`;
    document.getElementById("kpi-goals-sub").textContent = `${gDone} / ${gTotal} milestones hit`;
  }

  // =========================================================================
  // Export / Import JSON Backup
  // =========================================================================
  document.getElementById("export-data-btn")?.addEventListener("click", () => {
    const payload = {
      exportedAt: new Date().toISOString(),
      routine: routineState,
      todos,
      sprint: sprintState,
      goals: goalsData
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `shaurya-planner-backup-${todayStr}.json`;
    a.click();
    URL.revokeObjectURL(url);
    showToast("Exported planner backup JSON");
  });

  document.getElementById("import-data-input")?.addEventListener("change", (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result));
        if (parsed.routine) {
          routineState = parsed.routine;
          writeJSON(STORAGE_KEYS.routine, routineState);
        }
        if (Array.isArray(parsed.todos)) {
          todos = parsed.todos;
          writeJSON(STORAGE_KEYS.todos, todos);
        }
        if (parsed.sprint) {
          sprintState = parsed.sprint;
          writeJSON(STORAGE_KEYS.sprint, sprintState);
        }
        if (Array.isArray(parsed.goals)) {
          goalsData = parsed.goals;
          writeJSON(STORAGE_KEYS.goals, goalsData);
        }
        renderRoutine();
        renderTodos();
        renderSprint();
        renderGoals();
        updateKPIs();
        showToast("Imported backup successfully");
      } catch {
        showToast("Invalid backup JSON file");
      }
    };
    reader.readAsText(file);
    e.target.value = "";
  });

  // Dynamic footer year
  const yearEl = document.getElementById("year");
  if (yearEl) yearEl.textContent = String(today.getFullYear());

  // Initial Render
  renderRoutine();
  renderTodos();
  renderSprint();
  renderGoals();
  updateKPIs();
})();
