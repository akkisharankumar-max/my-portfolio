(() => {
  const $ = (selector) => document.querySelector(selector);
  const themeButton = $("#theme-toggle");
  const menuButton = $("#menu-toggle");
  const nav = $("#nav");

  // Theme preference
  const savedTheme = localStorage.getItem("portfolio-theme");
  if (savedTheme === "light" || savedTheme === "dark") {
    document.documentElement.dataset.theme = savedTheme;
  }
  function updateThemeButton() {
    if (themeButton) themeButton.textContent =
      document.documentElement.dataset.theme === "light" ? "☾" : "☼";
  }
  updateThemeButton();
  themeButton?.addEventListener("click", () => {
    const next = document.documentElement.dataset.theme === "light" ? "dark" : "light";
    document.documentElement.dataset.theme = next;
    localStorage.setItem("portfolio-theme", next);
    updateThemeButton();
  });

  // Mobile navigation
  menuButton?.addEventListener("click", () => {
    const open = nav.classList.toggle("open");
    menuButton.setAttribute("aria-expanded", String(open));
    menuButton.textContent = open ? "×" : "☰";
  });
  document.querySelectorAll(".nav-link").forEach(link => link.addEventListener("click", () => {
    nav?.classList.remove("open");
    menuButton?.setAttribute("aria-expanded", "false");
    if (menuButton) menuButton.textContent = "☰";
  }));

  // Typing animation
  const typing = $("#typing-text");
  const roles = ["Full Stack Developer", "Engineering Student", "Web Developer", "Tech Enthusiast"];
  let roleIndex = 0, charIndex = 0, deleting = false;
  function type() {
    if (!typing) return;
    const word = roles[roleIndex];
    charIndex += deleting ? -1 : 1;
    typing.textContent = word.slice(0, charIndex);
    let delay = deleting ? 45 : 85;
    if (!deleting && charIndex === word.length) { deleting = true; delay = 1400; }
    else if (deleting && charIndex === 0) { deleting = false; roleIndex = (roleIndex + 1) % roles.length; delay = 350; }
    window.setTimeout(type, delay);
  }
  if (typing) type();

  // Current year
  const year = $("#year");
  if (year) year.textContent = new Date().getFullYear();

  // Contact form: API URL is configured in config.js
  const form = $("#contact-form");
  form?.addEventListener("submit", async (event) => {
    event.preventDefault();
    const status = $("#form-status");
    const button = form.querySelector('button[type="submit"]');
    const originalLabel = button.textContent;
    const config = window.PORTFOLIO_CONFIG || {};
    const baseUrl = (config.API_BASE_URL || "").replace(/\/+$/, "");

    if (!baseUrl || baseUrl.includes("YOUR-RENDER-SERVICE")) {
      status.textContent = "The contact form is not configured yet. Please try again later.";
      console.error("Set API_BASE_URL in frontend/config.js to your Render service URL.");
      return;
    }

    const payload = {
      name: $("#name").value.trim(),
      email: $("#email").value.trim(),
      subject: $("#subject").value.trim(),
      message: $("#message").value.trim()
    };

    button.disabled = true;
    button.textContent = "Sending...";
    status.textContent = "Sending your message...";
    try {
      const response = await fetch(`${baseUrl}/api/contact`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });
      const result = await response.json().catch(() => ({}));
      if (!response.ok || !result.success) {
        throw new Error(result.message || `Request failed (${response.status})`);
      }
      status.textContent = "✓ Message sent successfully. Thank you!";
      form.reset();
    } catch (error) {
      console.error("Contact form error:", error);
      status.textContent = "✗ Unable to send right now. Please try again later.";
    } finally {
      button.disabled = false;
      button.textContent = originalLabel;
    }
  });

  // Active navigation highlight
  const sections = [...document.querySelectorAll("main section[id]")];
  const links = [...document.querySelectorAll(".nav-link")];
  if ("IntersectionObserver" in window) {
    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          links.forEach(link => link.classList.toggle("active", link.getAttribute("href") === `#${entry.target.id}`));
        }
      });
    }, { rootMargin: "-30% 0px -60% 0px" });
    sections.forEach(section => observer.observe(section));
  }
})();