export function initLoader(onComplete) {
  const loader = document.querySelector(".page-loader");
  if (!loader) {
    onComplete?.();
    return;
  }

  const progress = loader.querySelector(".page-loader__progress");
  const percent = loader.querySelector(".page-loader__percent");
  let value = 0;

  const interval = setInterval(() => {
    value += Math.random() * 15 + 5;
    if (value >= 100) {
      value = 100;
      clearInterval(interval);
      if (progress) progress.style.width = "100%";
      if (percent) percent.textContent = "100%";

      setTimeout(() => {
        if (window.gsap) {
          gsap.to(loader, {
            opacity: 0,
            duration: 0.6,
            ease: "power2.inOut",
            onComplete: () => {
              loader.style.display = "none";
              onComplete?.();
            },
          });
        } else {
          loader.style.opacity = "0";
          setTimeout(() => {
            loader.style.display = "none";
            onComplete?.();
          }, 600);
        }
      }, 300);
    } else {
      if (progress) progress.style.width = `${value}%`;
      if (percent) percent.textContent = `${Math.floor(value)}%`;
    }
  }, 80);
}

export function animateHero() {
  if (!window.gsap) return;

  const tl = gsap.timeline({ defaults: { ease: "power3.out" } });

  tl.from(".hero__tag", { opacity: 0, y: 20, duration: 0.6 })
    .from(".hero h1", { opacity: 0, y: 30, duration: 0.7 }, "-=0.3")
    .from(".hero__search", { opacity: 0, y: 20, duration: 0.6 }, "-=0.3");
}

export function animateProductCards(container) {
  if (!window.gsap || !container) return;

  const cards = container.querySelectorAll(".product-card");
  if (!cards.length) return;

  gsap.fromTo(
    cards,
    { y: 24 },
    {
      y: 0,
      duration: 0.45,
      stagger: 0.06,
      ease: "power2.out",
      clearProps: "transform",
      scrollTrigger: {
        trigger: container,
        start: "top 90%",
        once: true,
      },
    }
  );
}

export function animateSections() {
  if (!window.gsap) return;

  gsap.utils.toArray(".about, .contact, .recommendations").forEach((section) => {
    gsap.from(section.querySelectorAll("h2, .section-subtitle, .about__content, .contact-card, .contact__form"), {
      opacity: 0,
      y: 30,
      duration: 0.7,
      stagger: 0.1,
      ease: "power2.out",
      scrollTrigger: {
        trigger: section,
        start: "top 80%",
      },
    });
  });
}

export function animateCartDrawer(open) {
  if (!window.gsap) return;
  const drawer = document.querySelector(".cart-drawer");
  if (!drawer) return;

  if (open) {
    gsap.from(drawer.querySelectorAll(".cart-item"), {
      opacity: 0,
      x: 30,
      duration: 0.3,
      stagger: 0.05,
    });
  }
}

export function initScrollHeader() {
  const header = document.querySelector(".header");
  if (!header || !window.gsap) return;

  let lastScroll = 0;
  window.addEventListener("scroll", () => {
    const current = window.scrollY;
    if (current > 100) {
      header.style.boxShadow = "var(--shadow-sm)";
    } else {
      header.style.boxShadow = "none";
    }
    lastScroll = current;
  });
}
