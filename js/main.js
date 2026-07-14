/* UK College interactions */
(function () {
  const yearEl = document.querySelector("[data-year]");
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());

  /* Official social logos — brand glyph colour, no white plate */
  const socialLinks = [
    { key: "fb", href: "https://www.facebook.com/", label: "Facebook", cls: "social-fb", icon: "https://cdn.simpleicons.org/facebook/1877F2" },
    { key: "ig", href: "https://www.instagram.com/", label: "Instagram", cls: "social-ig", icon: "https://cdn.simpleicons.org/instagram/E4405F" },
    { key: "wa", href: "https://wa.me/447700000000", label: "WhatsApp", cls: "social-wa", icon: "https://cdn.simpleicons.org/whatsapp/25D366" },
    { key: "yt", href: "https://www.youtube.com/", label: "YouTube", cls: "social-yt", icon: "https://cdn.simpleicons.org/youtube/FF0000" },
  ];

  document.querySelectorAll(".social-row").forEach((row) => {
    const labeled = row.classList.contains("social-row--labeled");
    row.innerHTML = socialLinks
      .map((item) => {
        const img = `<img src="${item.icon}" alt="${item.label}" width="28" height="28" loading="lazy" />`;
        const icon = labeled
          ? `<span class="s-icon">${img}</span><span class="s-label">${item.label}</span>`
          : img;
        return `<a class="social ${item.cls}" href="${item.href}" target="_blank" rel="noopener noreferrer" aria-label="${item.label}" title="${item.label}">${icon}</a>`;
      })
      .join("");
  });

  document.querySelectorAll("[data-social-pro]").forEach((wrap) => {
    wrap.innerHTML = socialLinks
      .map(
        (item) =>
          `<a class="sp-${item.key}" href="${item.href}" target="_blank" rel="noopener noreferrer"><img src="${item.icon}" alt="" /><span>${item.label}</span></a>`
      )
      .join("");
  });

  /* AI Hub: 10-second muted preview loops */
  document.querySelectorAll(".video-wrap[data-yt]").forEach((wrap) => {
    const id = wrap.getAttribute("data-yt");
    const iframe = wrap.querySelector("iframe");
    if (!id || !iframe) return;

    const previewSrc = `https://www.youtube.com/embed/${id}?autoplay=1&mute=1&controls=0&rel=0&modestbranding=1&playsinline=1&start=0`;
    const idleSrc = `https://www.youtube.com/embed/${id}?rel=0&modestbranding=1&playsinline=1`;
    let fullMode = false;
    let timer;

    const startPreview = () => {
      if (fullMode) return;
      iframe.src = previewSrc;
      wrap.classList.add("is-playing");
      clearTimeout(timer);
      timer = setTimeout(() => {
        if (fullMode) return;
        iframe.src = idleSrc;
        wrap.classList.remove("is-playing");
        setTimeout(startPreview, 2500);
      }, 10000);
    };

    const playFull = () => {
      fullMode = true;
      clearTimeout(timer);
      wrap.classList.add("is-playing");
      iframe.src = `https://www.youtube.com/embed/${id}?autoplay=1&rel=0&modestbranding=1&playsinline=1`;
    };

    wrap.addEventListener("click", playFull);
    wrap.style.cursor = "pointer";

    if ("IntersectionObserver" in window) {
      const io = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) startPreview();
            else {
              clearTimeout(timer);
              if (!fullMode) {
                iframe.src = idleSrc;
                wrap.classList.remove("is-playing");
              }
            }
          });
        },
        { threshold: 0.45 }
      );
      io.observe(wrap);
    } else {
      startPreview();
    }
  });

  /* Mobile nav */
  const toggle = document.querySelector(".nav-toggle");
  const links = document.querySelector(".nav-links");
  if (toggle && links) {
    toggle.addEventListener("click", () => {
      const open = links.classList.toggle("open");
      toggle.setAttribute("aria-expanded", open ? "true" : "false");
    });
    links.querySelectorAll("a").forEach((a) => {
      a.addEventListener("click", () => links.classList.remove("open"));
    });
  }

  /* Hero slider */
  const slides = [...document.querySelectorAll(".hero-slide")];
  const dotsWrap = document.querySelector(".hero-dots");
  if (slides.length) {
    let index = 0;
    let timer;
    const go = (i) => {
      index = (i + slides.length) % slides.length;
      slides.forEach((s, n) => s.classList.toggle("active", n === index));
      if (dotsWrap) {
        [...dotsWrap.children].forEach((d, n) => d.classList.toggle("active", n === index));
      }
    };
    if (dotsWrap) {
      slides.forEach((_, i) => {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.setAttribute("aria-label", `Show slide ${i + 1}`);
        if (i === 0) btn.classList.add("active");
        btn.addEventListener("click", () => {
          go(i);
          restart();
        });
        dotsWrap.appendChild(btn);
      });
    }
    const restart = () => {
      clearInterval(timer);
      timer = setInterval(() => go(index + 1), 5500);
    };
    go(0);
    restart();
  }

  /* Hero mosaic — pan + rotate AI-relevant images */
  const mosaic = document.querySelector("[data-hero-mosaic]");
  if (mosaic) {
    const pool = [
      "assets/images/hero-ai-1.jpg",
      "assets/images/hero-ai-2.jpg",
      "assets/images/hero-ai-3.jpg",
      "assets/images/hero-ai-4.jpg",
      "assets/images/course-level2.jpg",
      "assets/images/course-level3.jpg",
      "assets/images/hub-cursor.jpg",
      "assets/images/gallery-ai-lab.jpg",
    ];
    const tiles = [...mosaic.querySelectorAll(".tile")];
    let cursor = 3;
    setInterval(() => {
      const tile = tiles[Math.floor(Math.random() * tiles.length)];
      const img = tile.querySelector("img");
      if (!img) return;
      tile.classList.add("is-switching");
      setTimeout(() => {
        img.src = pool[cursor % pool.length];
        cursor += 1;
        tile.classList.remove("is-switching");
      }, 280);
    }, 3200);
  }

  /* Campus fade slider — one image at a time, quick */
  const campusFade = document.querySelector("[data-campus-fade]");
  if (campusFade) {
    const items = [...campusFade.querySelectorAll(".campus-fade-slide")];
    const prev = document.querySelector("[data-campus-prev]");
    const next = document.querySelector("[data-campus-next]");
    let index = 0;
    const render = () => {
      items.forEach((el, i) => el.classList.toggle("is-active", i === index));
    };
    const go = (dir) => {
      index = (index + dir + items.length) % items.length;
      render();
    };
    prev?.addEventListener("click", () => go(-1));
    next?.addEventListener("click", () => go(1));
    let auto = setInterval(() => go(1), 2800);
    campusFade.addEventListener("mouseenter", () => clearInterval(auto));
    campusFade.addEventListener("mouseleave", () => {
      auto = setInterval(() => go(1), 2800);
    });
    render();
  }

  /* About side nav */
  const aboutLinks = document.querySelectorAll(".about-nav a");
  if (aboutLinks.length) {
    const sections = [...aboutLinks]
      .map((a) => document.querySelector(a.getAttribute("href")))
      .filter(Boolean);

    const setActive = () => {
      let current = sections[0];
      sections.forEach((sec) => {
        if (sec.getBoundingClientRect().top <= 140) current = sec;
      });
      aboutLinks.forEach((a) => {
        a.classList.toggle("active", a.getAttribute("href") === `#${current.id}`);
      });
    };
    window.addEventListener("scroll", setActive, { passive: true });
    setActive();
  }

  /* Forms */
  document.querySelectorAll("[data-enquiry-form]").forEach((form) => {
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const success = form.querySelector(".form-success");
      if (success) {
        success.classList.add("show");
        success.textContent =
          "Thank you — your enquiry has been received. Our admissions team will respond within 24 hours.";
      }
      form.reset();
    });
  });

  /* Reveal */
  const reveals = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window) {
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("in");
            io.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12 }
    );
    reveals.forEach((el) => io.observe(el));
  } else {
    reveals.forEach((el) => el.classList.add("in"));
  }
})();
