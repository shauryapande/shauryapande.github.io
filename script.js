(() => {
  document.documentElement.classList.add("js-ready");

  // 1. Theme Persistence (Dark Slate Default)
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

  // 2. Mobile Navigation Drawer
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

  // 3. Terminal Profile Tabs
  const termTabs = document.querySelectorAll(".terminal-tab");
  const tabPanels = document.querySelectorAll(".tab-panel");

  termTabs.forEach((tab) => {
    tab.addEventListener("click", () => {
      const target = tab.dataset.tab;
      termTabs.forEach((btn) => {
        const active = btn === tab;
        btn.classList.toggle("active", active);
        btn.setAttribute("aria-selected", String(active));
      });
      tabPanels.forEach((panel) => {
        const match = panel.id === `tab-${target}`;
        panel.hidden = !match;
        panel.classList.toggle("active", match);
      });
    });
  });

  // 4. Project Filtering
  const filterBtns = document.querySelectorAll(".filter-btn");
  const projectCards = document.querySelectorAll(".project-card");

  filterBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      const filter = btn.dataset.filter;
      filterBtns.forEach((b) => b.classList.toggle("active", b === btn));

      projectCards.forEach((card) => {
        const category = card.dataset.category;
        card.hidden = filter !== "all" && category !== filter;
      });
    });
  });

  // 5. CS Concept Flashcards — Web Port of shauryapande/csConceptFlashcards
  const FLASHCARDS = [
    {
      category: "Java - Arrays (ICSE Class 10)",
      question: "How do you declare and initialize a single-dimensional integer array in Java with values 1, 2, and 3?",
      answer: "int[] arr = {1, 2, 3};"
    },
    {
      category: "Java - String Methods (ICSE Class 10)",
      question: 'In Java, what does "Computer".substring(3, 7) return?',
      answer: '"pute"\n\n(Returns characters from index 3 up to 6)'
    },
    {
      category: "Java - String Methods (ICSE Class 10)",
      question: "What is the return type of the Java string method equals()?",
      answer: "boolean"
    },
    {
      category: "Java - Loops (ICSE Class 10)",
      question: "In Java, what is the difference between break and continue?",
      answer: "break exits the loop entirely,\n\nwhile continue skips the rest of the current iteration and goes to the next."
    },
    {
      category: "Java - Math Methods (ICSE Class 10)",
      question: "What does Math.rint(2.5) return in Java?",
      answer: "2.0\n\n(Rounds to the nearest even double)"
    },
    {
      category: "Python - List Slicing (CBSE Class 12)",
      question: "In Python, what is the output of:\nmy_list = [10, 20, 30, 40, 50]\nprint(my_list[1:4])",
      answer: "[20, 30, 40]"
    },
    {
      category: "Python - Dictionaries (CBSE Class 12)",
      question: "What is the return value of my_dict.get(key, default) if the key does not exist?",
      answer: "It returns the specified default value\n(or None if default is not specified),\ninstead of raising a KeyError."
    },
    {
      category: "Python - File Handling (CBSE Class 12)",
      question: "Which mode is used in Python open() to open a text file for adding content at the end without overwriting?",
      answer: "'a'\n\n(Append mode)"
    },
    {
      category: "Python - File Handling (CBSE Class 12)",
      question: "In Python file operations, what is the difference between f.seek(5) and f.tell()?",
      answer: "f.seek(5) moves the file pointer to byte offset 5.\n\nf.tell() returns the current position of the file pointer."
    },
    {
      category: "Python - Tuples (CBSE Class 12)",
      question: "Why are Python tuples considered immutable, and how do you write a single-element tuple?",
      answer: "Immutability means their elements cannot be changed after creation.\n\nA single-element tuple is written with a trailing comma, e.g., (5,)."
    }
  ];

  let currentCard = 0;
  let showingAnswer = false;

  const fcCategory = document.getElementById("fc-category");
  const fcCounter = document.getElementById("fc-counter");
  const fcStage = document.getElementById("fc-stage");
  const fcModePill = document.getElementById("fc-mode-pill");
  const fcContent = document.getElementById("fc-content");
  const fcPrev = document.getElementById("fc-prev");
  const fcToggle = document.getElementById("fc-toggle");
  const fcNext = document.getElementById("fc-next");

  function renderFlashcard() {
    if (!fcCategory || !fcContent) return;
    const card = FLASHCARDS[currentCard];

    fcCategory.textContent = card.category.toUpperCase();
    fcCounter.textContent = `Card ${currentCard + 1} of ${FLASHCARDS.length}`;
    fcContent.textContent = showingAnswer ? card.answer : card.question;
    fcModePill.textContent = showingAnswer ? "Answer" : "Question";

    fcStage.classList.toggle("is-answer", showingAnswer);
    fcToggle.textContent = showingAnswer ? "Hide Answer" : "Show Answer";
    fcToggle.classList.toggle("is-showing", showingAnswer);
  }

  if (fcPrev && fcNext && fcToggle) {
    fcPrev.addEventListener("click", () => {
      currentCard = (currentCard - 1 + FLASHCARDS.length) % FLASHCARDS.length;
      showingAnswer = false;
      renderFlashcard();
    });

    fcNext.addEventListener("click", () => {
      currentCard = (currentCard + 1) % FLASHCARDS.length;
      showingAnswer = false;
      renderFlashcard();
    });

    fcToggle.addEventListener("click", () => {
      showingAnswer = !showingAnswer;
      renderFlashcard();
    });

    fcStage.addEventListener("keydown", (event) => {
      if (event.code === "ArrowRight") {
        event.preventDefault();
        fcNext.click();
      } else if (event.code === "ArrowLeft") {
        event.preventDefault();
        fcPrev.click();
      } else if (event.code === "Space" || event.code === "Enter") {
        event.preventDefault();
        fcToggle.click();
      }
    });

    renderFlashcard();
  }

  // 6. Copy Email Toast
  const toast = document.getElementById("toast");
  let toastTimer = null;

  function showToast(message) {
    if (!toast) return;
    toast.textContent = message;
    toast.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toast.hidden = true;
    }, 2600);
  }

  document.querySelectorAll(".copy-email-btn").forEach((btn) => {
    btn.addEventListener("click", async () => {
      const email = btn.dataset.email;
      try {
        await navigator.clipboard.writeText(email);
        showToast(`Copied ${email} to clipboard`);
      } catch {
        showToast(`Email: ${email}`);
      }
    });
  });

  // 7. Scroll Reveal (with safety fallback so sections never stay hidden on mobile)
  const revealNodes = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window) {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.02, rootMargin: "0px 0px 80px 0px" }
    );
    revealNodes.forEach((el) => observer.observe(el));

    // Safety net in case a mobile browser delays IntersectionObserver callbacks
    setTimeout(() => {
      revealNodes.forEach((el) => el.classList.add("is-visible"));
    }, 900);
  } else {
    revealNodes.forEach((el) => el.classList.add("is-visible"));
  }

  // 8. Dynamic Year
  const yearEl = document.getElementById("year");
  if (yearEl) {
    yearEl.textContent = String(new Date().getFullYear());
  }
})();
