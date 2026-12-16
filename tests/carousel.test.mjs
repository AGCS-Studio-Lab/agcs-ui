// Contrato de Carousel: región con diapositivas «N de M», Anterior y
// Siguiente como botones de ícono, extremos, loop y teclado. React 18 y 19.
import assert from "node:assert/strict";
import { before, describe, it } from "node:test";
import { REACT_VERSIONS, keyDown, loadWith, mount } from "./helpers/react-dom-env.mjs";

for (const version of REACT_VERSIONS) {
  describe(`Carousel · ${version.name}`, () => {
    let lib;
    before(async () => { lib = await loadWith(version, ["ui/carousel.jsx"]); });

    function tree(props = {}) {
      const h = lib.createElement;
      return h(lib.Carousel, { "aria-label": "Proyectos", ...props },
        h(lib.CarouselContent, null, ["Uno", "Dos", "Tres"].map((text) => h(lib.CarouselItem, { key: text }, text))),
        h(lib.CarouselPrevious),
        h(lib.CarouselNext));
    }

    it("región de carrusel con diapositivas nombradas «N de M»", () => {
      const view = mount(lib, tree());
      try {
        const region = view.$('[role="region"]');
        assert.equal(region.getAttribute("aria-roledescription"), "carrusel");
        assert.equal(region.getAttribute("aria-label"), "Proyectos");
        const slides = view.container.querySelectorAll(".agcs-carousel__item");
        assert.equal(slides.length, 3);
        assert.equal(slides[1].getAttribute("role"), "group");
        assert.equal(slides[1].getAttribute("aria-roledescription"), "diapositiva");
        assert.equal(slides[1].getAttribute("aria-label"), "2 de 3");
      } finally { view.unmount(); }
    });

    it("Anterior y Siguiente: botones de ícono con tooltip, deshabilitados en los extremos", () => {
      const seen = [];
      const view = mount(lib, tree({ onIndexChange: (index) => seen.push(index) }));
      try {
        const prev = view.$(".agcs-carousel__previous");
        const next = view.$(".agcs-carousel__next");
        assert.ok(prev.classList.contains("agcs-button") && prev.classList.contains("agcs-button--icon"));
        assert.equal(prev.getAttribute("aria-label"), "Diapositiva anterior");
        assert.equal(prev.dataset.tip, "Diapositiva anterior");
        assert.equal(next.getAttribute("aria-label"), "Diapositiva siguiente");
        assert.equal(prev.disabled, true);
        view.act(() => next.click());
        view.act(() => next.click());
        assert.equal(next.disabled, true);
        assert.equal(prev.disabled, false);
        assert.deepEqual(seen, [1, 2]);
      } finally { view.unmount(); }
    });

    it("con loop vuelve al principio; el teclado avanza y retrocede", () => {
      const seen = [];
      const view = mount(lib, tree({ opts: { loop: true }, onIndexChange: (index) => seen.push(index) }));
      try {
        const region = view.$('[role="region"]');
        const prev = view.$(".agcs-carousel__previous");
        assert.equal(prev.disabled, false);
        view.act(() => prev.click());
        view.act(() => keyDown(view.$(".agcs-carousel__item"), "ArrowRight"));
        view.act(() => keyDown(region, "ArrowLeft"));
        assert.deepEqual(seen, [2, 0, 2]);
      } finally { view.unmount(); }
    });

    it("la API guardada afuera sigue las opciones nuevas", () => {
      const h = lib.createElement;
      let api = null;
      let setLoop = null;
      const keep = (value) => { api = value; };
      function Host() {
        const [loop, set] = lib.useState(false);
        setLoop = set;
        return tree({ setApi: keep, opts: { loop } });
      }
      const view = mount(lib, h(Host));
      try {
        const saved = api;
        assert.equal(saved.canScrollPrev(), false);
        view.act(() => setLoop(true));
        assert.equal(saved.canScrollPrev(), true);
        view.act(() => saved.scrollPrev());
        assert.equal(saved.selectedScrollSnap(), 2);
        assert.notEqual(api, saved, "se publica de nuevo al cambiar las opciones");
      } finally { view.unmount(); }
    });

    it("setApi entrega los métodos para moverlo desde afuera", () => {
      let api = null;
      const view = mount(lib, tree({ setApi: (value) => { api = value; } }));
      try {
        assert.equal(api.canScrollPrev(), false);
        view.act(() => api.scrollTo(2));
        assert.equal(api.selectedScrollSnap(), 2);
        assert.equal(view.$(".agcs-carousel__next").disabled, true);
      } finally { view.unmount(); }
    });
  });
}
