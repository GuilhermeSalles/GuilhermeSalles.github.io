(() => {
  "use strict";

  const root = document.documentElement;
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];

  /* ---------- Idioma ----------------------------------------
     O HTML é a versão em português. data-en guarda o texto em inglês e
     data-en-<atributo> guarda atributos (aria-label, alt, content).
     ?lang=en abre direto em inglês, para mandar o link a quem é de fora. */
  const ATTRS = ["aria-label", "alt", "content", "lang"];

  const setLang = (lang) => {
    const en = lang === "en";
    $$("[data-en]").forEach((el) => {
      if (el.dataset.pt === undefined)
        el.dataset.pt = el.textContent.replace(/\s+/g, " ").trim();
      el.textContent = en ? el.dataset.en : el.dataset.pt;
    });
    ATTRS.forEach((attr) => {
      $$(`[data-en-${attr}]`).forEach((el) => {
        const keep = `data-pt-${attr}`;
        if (!el.hasAttribute(keep)) el.setAttribute(keep, el.getAttribute(attr));
        el.setAttribute(attr, el.getAttribute(en ? `data-en-${attr}` : keep));
      });
    });
    root.lang = en ? "en" : "pt-BR";
  };

  const store = {
    get: () => {
      try {
        return localStorage.getItem("preferred-lang");
      } catch {
        return null;
      }
    },
    set: (v) => {
      try {
        localStorage.setItem("preferred-lang", v);
      } catch {
        /* navegação privada: só não lembra a escolha */
      }
    },
  };

  const asked = new URLSearchParams(location.search).get("lang");
  if ((asked || store.get()) === "en") setLang("en");

  $("#lang-toggle").addEventListener("click", () => {
    const next = root.lang === "en" ? "pt" : "en";
    setLang(next);
    store.set(next);
  });

  /* ---------- Menu do celular ------------------------------- */
  const menu = $("#menu");
  $("#menu-open").addEventListener("click", () => menu.showModal());
  menu.addEventListener("click", (e) => {
    if (e.target === menu || e.target.closest("a, [data-close]")) menu.close();
  });

  /* ---------- Seção atual no menu --------------------------- */
  const links = $$(".nav-links a");
  const spy = new IntersectionObserver(
    (entries) =>
      entries.forEach((e) => {
        const link = links.find((a) => a.hash === `#${e.target.id}`);
        if (!link) return;
        if (e.isIntersecting) link.setAttribute("aria-current", "true");
        else link.removeAttribute("aria-current");
      }),
    { rootMargin: "-45% 0px -50% 0px" },
  );
  $$("main > section[id]").forEach((s) => spy.observe(s));

  /* ---------- Copiar os comandos ---------------------------- */
  const copy = $("#copy");
  const copyStatus = $("#copy-status");
  copy.addEventListener("click", async () => {
    const text = $$("#commands [data-cmd]")
      .map((el) => el.textContent)
      .join("\n");
    const en = root.lang === "en";
    try {
      await navigator.clipboard.writeText(text);
      copyStatus.textContent = en ? "Copied" : "Copiado";
    } catch {
      copyStatus.textContent = en
        ? "Select the text to copy it"
        : "Selecione o texto para copiar";
    }
    setTimeout(() => (copyStatus.textContent = ""), 2500);
  });

  /* ---------- Maquete: o backend se monta com a rolagem ----- */
  const scroller = $("#model-scroll");
  const world = $("#model-world");
  const scene = world.parentElement;
  const nodes = $$(".node", world);
  const caps = $$("#model-steps li");
  const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));
  const lerp = (a, b, t) => a + (b - a) * t;

  // Etapas que marcam a maquete inteira em vez de pôr um bloco
  const TESTS = 6;
  const DATA_PROTECTION = 7;
  // de, para, etapa em que o fio aparece
  const EDGES = [
    [0, 1, 1],
    [1, 2, 2],
    [2, 3, 3],
    [4, 3, 4],
    [2, 5, 5],
    [5, 4, 5],
    [1, 6, 8],
    [2, 6, 8],
  ];
  const home = nodes.map((n) => ({
    x: +n.dataset.x,
    y: +n.dataset.y,
    h: +n.dataset.h,
  }));
  const wires = EDGES.map(([a, b, stage], i) => {
    const el = document.createElement("div");
    el.className = "wire";
    const message = document.createElement("i");
    message.style.animationDelay = `${(i * 0.27).toFixed(2)}s`;
    el.append(message);
    world.append(el);
    return { el, a: home[a], b: home[b], stage };
  });

  // Em telas estreitas a planta encolhe para o centro; os rótulos não.
  const layout = () => {
    const k = clamp(window.innerWidth / 1150, 0.44, 1);
    world.style.setProperty("--k", k);
    nodes.forEach((n, i) => {
      n.style.setProperty("--x", `${home[i].x * k}px`);
      n.style.setProperty("--y", `${home[i].y * k}px`);
      n.style.setProperty("--h", `${home[i].h * clamp(k + 0.25, 0.7, 1)}px`);
    });
    wires.forEach(({ el, a, b }) => {
      const dx = (b.x - a.x) * k;
      const dy = (b.y - a.y) * k;
      el.style.setProperty("--x", `${a.x * k}px`);
      el.style.setProperty("--y", `${a.y * k}px`);
      el.style.setProperty("--a", `${Math.atan2(dy, dx)}rad`);
      el.style.setProperty("--len", `${Math.hypot(dx, dy)}px`);
    });
  };

  // t vai de 0 (início da seção) a 1 (fim)
  const camera = (t) => {
    // Cabe na área livre: no computador a cena fica ao lado do texto, no
    // celular fica entre o título e a legenda (330 de altura ocupada).
    const wide = window.innerWidth >= 1000;
    const phone = window.innerWidth < 760;
    const freeH = window.innerHeight - (wide ? 110 : 330);
    // No celular a planta já encolhe em layout(); encolher muito aqui
    // deixaria as etiquetas pequenas demais para ler.
    const fit = wide
      ? clamp(Math.min(freeH / 690, scene.clientWidth / 1000), 0.5, 1.1)
      : phone
        ? 0.92 * clamp(freeH / 300, 0.78, 1)
        : clamp(freeH / 560, 0.4, 1);
    world.style.setProperty("--rx", `${lerp(66, 54, t)}deg`);
    world.style.setProperty("--rz", `${lerp(-48, -20, t)}deg`);
    world.style.setProperty("--zoom", lerp(0.84, 0.98, t) * fit);
  };

  const setStep = (step) => {
    nodes.forEach((n) => n.classList.toggle("on", step >= +n.dataset.stage));
    wires.forEach((w) => w.el.classList.toggle("on", step >= w.stage));
    caps.forEach((c, i) => c.classList.toggle("on", i === step));
    world.classList.toggle("tested", step >= TESTS);
    world.classList.toggle("fenced", step >= DATA_PROTECTION);
  };

  layout();
  window.addEventListener("resize", layout, { passive: true });

  // GSAP vem de CDN com versão fixa e hash. Se não carregar, fica a maquete
  // pronta com as etapas em lista, que é o padrão do CSS.
  const animate = ({ gsap, ScrollTrigger }) => {
    gsap.registerPlugin(ScrollTrigger);

    // Em tela muito baixa (celular deitado) também fica a versão parada.
    // Se a condição mudar, o GSAP desfaz tudo sozinho.
    const canPlay =
      "(prefers-reduced-motion: no-preference) and (min-height: 540px)";
    gsap.matchMedia().add(canPlay, () => {
      scroller.classList.add("animate");
      const cam = { t: 0 };
      const draw = () => {
        camera(gsap.parseEase("power2.inOut")(cam.t));
        setStep(clamp(Math.floor(cam.t * caps.length), 0, caps.length - 1));
      };
      draw();
      gsap.to(cam, {
        t: 1,
        ease: "none",
        onUpdate: draw,
        scrollTrigger: {
          trigger: scroller,
          start: "top top",
          end: "bottom bottom",
          scrub: 0.6,
          onRefresh: draw,
        },
      });
      ScrollTrigger.create({
        trigger: scroller,
        start: "top bottom",
        end: "bottom top",
        toggleClass: "live",
      });
      return () => {
        scroller.classList.remove("animate", "live");
        ["--rx", "--rz", "--zoom"].forEach((v) => world.style.removeProperty(v));
      };
    });
  };
  if (window.gsap && window.ScrollTrigger) animate(window);

  /* ---------- Link direto para uma seção (ex.: /#n1) ---------
     A maquete e as fontes mudam a altura da página depois que o navegador
     já pulou para a seção. Repete o pulo até tudo assentar, a menos que a
     pessoa já tenha começado a rolar. */
  const target =
    location.hash && document.getElementById(location.hash.slice(1));
  if (target) {
    let moved = false;
    ["wheel", "touchstart", "keydown", "pointerdown"].forEach((type) =>
      window.addEventListener(type, () => (moved = true), {
        once: true,
        passive: true,
      }),
    );
    const jump = () => moved || target.scrollIntoView({ behavior: "instant" });
    jump();
    document.fonts.ready.then(jump);
    window.addEventListener("load", () => requestAnimationFrame(jump));
  }
})();
