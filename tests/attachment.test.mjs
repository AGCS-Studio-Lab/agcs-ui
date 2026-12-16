// Contrato de Attachment: estados escritos en data-state y aria-busy, la
// acción de ícono, el disparador que cubre la tarjeta y el tamaño en
// español. React 18 y 19.
import assert from "node:assert/strict";
import { before, describe, it } from "node:test";
import { REACT_VERSIONS, loadWith, mount } from "./helpers/react-dom-env.mjs";

for (const version of REACT_VERSIONS) {
  describe(`Attachment · ${version.name}`, () => {
    let lib;
    before(async () => { lib = await loadWith(version, ["ui/attachment.jsx"]); });

    it("arma la tarjeta y marca aria-busy solo mientras sube o se procesa", () => {
      const h = lib.createElement;
      const card = (state) => h(lib.Attachment, { key: state, state },
        h(lib.AttachmentMedia, null, h("svg")),
        h(lib.AttachmentContent, null,
          h(lib.AttachmentTitle, null, "informe.pdf"),
          h(lib.AttachmentDescription, null, "2.4 MB")));
      const view = mount(lib, h(lib.AttachmentGroup, null, ["idle", "uploading", "processing", "error", "done"].map(card)));
      try {
        const cards = [...view.container.querySelectorAll(".agcs-attachment-group > .agcs-attachment")];
        assert.deepEqual(cards.map((el) => el.dataset.state), ["idle", "uploading", "processing", "error", "done"]);
        assert.deepEqual(cards.map((el) => el.getAttribute("aria-busy")), [null, "true", "true", null, null]);
        assert.equal(cards[0].dataset.size, "default");
        assert.equal(cards[0].dataset.orientation, "horizontal");
        assert.equal(cards[0].querySelector(".agcs-attachment__media").dataset.variant, "icon");
        assert.equal(cards[0].querySelector(".agcs-attachment__title").textContent, "informe.pdf");
      } finally { view.unmount(); }
    });

    it("la acción quita y el disparador abre, cada uno por su lado", () => {
      const h = lib.createElement;
      const calls = [];
      let trigger = null;
      const view = mount(lib, h(lib.Attachment, { size: "sm", orientation: "vertical" },
        h(lib.AttachmentTrigger, { "aria-label": "Abrir informe.pdf", onClick: () => calls.push("abrir"), ref: (el) => { trigger = el; } }),
        h(lib.AttachmentContent, null, h(lib.AttachmentTitle, null, "informe.pdf")),
        h(lib.AttachmentActions, null,
          h(lib.AttachmentAction, { "aria-label": "Quitar informe.pdf", onClick: () => calls.push("quitar") }))));
      try {
        const open = view.$("button.agcs-attachment__trigger");
        assert.equal(trigger, open);
        assert.equal(open.type, "button");
        const remove = view.$("button.agcs-attachment__action");
        assert.equal(remove.type, "button");
        assert.ok(remove.classList.contains("agcs-button--icon"));
        assert.equal(remove.getAttribute("aria-label"), "Quitar informe.pdf");
        assert.equal(remove.querySelector("svg").getAttribute("aria-hidden"), "true");
        view.act(() => remove.click());
        view.act(() => open.click());
        assert.deepEqual(calls, ["quitar", "abrir"]);
        assert.equal(view.$(".agcs-attachment").dataset.orientation, "vertical");
      } finally { view.unmount(); }
    });

    it("con render el disparador es un enlace", () => {
      const h = lib.createElement;
      const view = mount(lib, h(lib.Attachment, null,
        h(lib.AttachmentTrigger, { render: h("a", { href: "/informe.pdf" }), "aria-label": "Abrir informe.pdf" })));
      try {
        const link = view.$("a.agcs-attachment__trigger");
        assert.equal(link.getAttribute("href"), "/informe.pdf");
        assert.equal(link.hasAttribute("type"), false);
      } finally { view.unmount(); }
    });

    it("formatFileSize escribe el tamaño en español", () => {
      assert.equal(lib.formatFileSize(512), "512 B");
      assert.equal(lib.formatFileSize(1536), "1.5 KB");
      assert.equal(lib.formatFileSize(820 * 1024), "820 KB");
      assert.equal(lib.formatFileSize(2.4 * 1024 * 1024), "2.4 MB");
      assert.equal(lib.formatFileSize(-1), "");
    });
  });
}
