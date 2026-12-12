(() => {
  const html = document.documentElement;
  const themeToggle = document.getElementById("themeToggle");
  const mobileMenuBtn = document.getElementById("mobileMenuBtn");
  const navLinks = document.getElementById("navLinks");
  const toastEl = document.getElementById("toast");

  // 1. Theme Persistence
  const savedTheme = localStorage.getItem("rajkumar-portfolio-theme");
  if (savedTheme === "light" || savedTheme === "dark") {
    html.setAttribute("data-theme", savedTheme);
  }

  themeToggle?.addEventListener("click", () => {
    const current = html.getAttribute("data-theme") || "dark";
    const next = current === "dark" ? "light" : "dark";
    html.setAttribute("data-theme", next);
    localStorage.setItem("rajkumar-portfolio-theme", next);
  });

  // 2. Mobile Navigation Drawer
  mobileMenuBtn?.addEventListener("click", () => {
    const isOpen = navLinks.classList.toggle("open");
    mobileMenuBtn.setAttribute("aria-expanded", String(isOpen));
  });

  navLinks?.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", () => {
      navLinks.classList.remove("open");
      mobileMenuBtn?.setAttribute("aria-expanded", "false");
    });
  });

  // 3. Rotating Hero Role
  const roleEl = document.getElementById("rotatingRole");
  const roles = [
    "Automobile Engineering Professional",
    "Manufacturing Technology Specialist",
    "AutoCAD Technical Drafter",
    "DAE Graduate • Wheels India, Lucas TVS & Hyundai Training"
  ];
  let roleIdx = 0;

  if (roleEl) {
    setInterval(() => {
      roleEl.style.opacity = "0";
      setTimeout(() => {
        roleIdx = (roleIdx + 1) % roles.length;
        roleEl.textContent = roles[roleIdx];
        roleEl.style.opacity = "1";
      }, 250);
    }, 3400);
  }

  // 4. Scroll Reveal Observer
  const revealEls = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window) {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -30px 0px" }
    );
    revealEls.forEach((el) => observer.observe(el));
  } else {
    revealEls.forEach((el) => el.classList.add("visible"));
  }

  // 5. Active Nav Highlight on Scroll
  const sections = document.querySelectorAll("main section[id]");
  const navItems = document.querySelectorAll(".nav-link");

  const updateActiveNav = () => {
    const scrollPos = window.scrollY + 130;
    let activeId = "";
    sections.forEach((section) => {
      if (scrollPos >= section.offsetTop) {
        activeId = section.id;
      }
    });
    navItems.forEach((item) => {
      const target = item.getAttribute("href")?.slice(1);
      item.classList.toggle("active", target === activeId);
    });
  };

  window.addEventListener("scroll", updateActiveNav, { passive: true });
  updateActiveNav();

  // 6. Toast Helper & Copy-to-Clipboard
  let toastTimer;
  const showToast = (message) => {
    if (!toastEl) return;
    toastEl.textContent = message;
    toastEl.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove("show"), 2600);
  };

  document.querySelectorAll("[data-copy]").forEach((btn) => {
    btn.addEventListener("click", async () => {
      const value = btn.getAttribute("data-copy");
      if (!value) return;
      try {
        await navigator.clipboard.writeText(value);
        showToast(`Copied "${value}" to clipboard`);
      } catch {
        showToast(`Contact: ${value}`);
      }
    });
  });

  // 7. Contact Form -> Mailto Composer
  const contactForm = document.getElementById("contactForm");
  contactForm?.addEventListener("submit", (event) => {
    event.preventDefault();
    const name = document.getElementById("senderName")?.value.trim() || "";
    const subject = document.getElementById("senderSubject")?.value.trim() || "Portfolio Inquiry";
    const message = document.getElementById("senderMessage")?.value.trim() || "";

    const body = `Hello Rajkumar,%0D%0A%0D%0A${encodeURIComponent(message)}%0D%0A%0D%0ARegards,%0D%0A${encodeURIComponent(name)}`;
    const mailtoUrl = `mailto:rajkuarkumaran@gmail.com?subject=${encodeURIComponent(subject)}&body=${body}`;

    showToast("Opening your email client...");
    window.location.href = mailtoUrl;
  });

  // 8. Cursor-Following Light & 3D Card Tilt
  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const hasFinePointer = window.matchMedia("(pointer: fine)").matches;

  if (!prefersReducedMotion && hasFinePointer) {
    const cursorGlow = document.getElementById("cursorGlow");
    let targetX = window.innerWidth * 0.5;
    let targetY = window.innerHeight * 0.35;
    let currentX = targetX;
    let currentY = targetY;
    let glowVisible = false;

    const animateGlow = () => {
      currentX += (targetX - currentX) * 0.14;
      currentY += (targetY - currentY) * 0.14;
      if (cursorGlow) {
        cursorGlow.style.transform = `translate3d(${currentX}px, ${currentY}px, 0) translate3d(-50%, -50%, 0)`;
      }
      requestAnimationFrame(animateGlow);
    };
    requestAnimationFrame(animateGlow);

    document.addEventListener("pointermove", (e) => {
      targetX = e.clientX;
      targetY = e.clientY;
      if (cursorGlow && !glowVisible) {
        glowVisible = true;
        cursorGlow.classList.add("active");
      }
    }, { passive: true });

    document.addEventListener("mouseleave", () => {
      glowVisible = false;
      cursorGlow?.classList.remove("active");
    });

    // Spotlight on nested domain boxes
    document.querySelectorAll(".domain-box").forEach((box) => {
      box.addEventListener("pointermove", (e) => {
        const rect = box.getBoundingClientRect();
        box.style.setProperty("--mx", `${e.clientX - rect.left}px`);
        box.style.setProperty("--my", `${e.clientY - rect.top}px`);
      }, { passive: true });
    });

    // 3D Tilt + Surface Spotlight on glass boxes
    const tiltTargets = document.querySelectorAll(".glass-card, .portrait-frame, .stats-strip");
    tiltTargets.forEach((el) => {
      const isWideOrForm = el.classList.contains("stats-strip") || el.classList.contains("contact-form");
      const maxTilt = isWideOrForm ? 2.8 : el.classList.contains("portrait-frame") ? 6.5 : 5;

      el.addEventListener("pointermove", (e) => {
        const rect = el.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;

        el.style.setProperty("--mx", `${x}px`);
        el.style.setProperty("--my", `${y}px`);

        const px = (x / rect.width - 0.5) * 2;
        const py = (y / rect.height - 0.5) * 2;
        const rotateY = (px * maxTilt).toFixed(2);
        const rotateX = (-py * maxTilt).toFixed(2);

        el.classList.add("is-tilting");
        el.style.transform = `perspective(950px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) translateZ(6px)`;
      }, { passive: true });

      el.addEventListener("pointerleave", () => {
        el.classList.remove("is-tilting");
        el.style.transform = "";
      });
    });
  }
})();

