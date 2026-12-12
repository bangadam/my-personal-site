type Drag = {
  sticker: HTMLButtonElement;
  pointerId: number;
  startX: number;
  startY: number;
  offsetX: number;
  offsetY: number;
};

class StackLaptop extends HTMLElement {
  private initialized = false;

  connectedCallback() {
    if (this.initialized) return;
    const surface = this.querySelector<HTMLElement>(".surface");
    const dock = this.querySelector<HTMLElement>(".dock");
    const hint = this.querySelector<HTMLElement>(".hint");
    const status = this.querySelector<HTMLElement>('[role="status"]');
    if (!surface || !dock || !hint || !status) return;
    this.initialized = true;

    // Keep the original buttons off the lid as pristine copies for add and reset.
    const originals = Array.from(surface.querySelectorAll<HTMLButtonElement>("button"));
    const instructions = hint.textContent;
    const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
    let drag: Drag | undefined;
    let dragged: HTMLButtonElement | undefined;
    let pending: HTMLButtonElement | undefined;
    let layer = 0;

    const finishPlacement = () => {
      pending = undefined;
      hint.textContent = instructions;
    };

    const add = (original: HTMLButtonElement) => {
      const sticker = document.importNode(original, true);
      sticker.disabled = false;
      sticker.hidden = false;
      surface.append(sticker);
      return sticker;
    };

    const reset = () => {
      finishPlacement();
      drag = undefined;
      dragged = undefined;
      layer = 0;
      surface.querySelectorAll("button").forEach(button => button.remove());
      originals.filter(button => !button.hidden).forEach(add);
    };

    // The lid has a fixed aspect ratio, so percentage positions survive resizing.
    const place = (sticker: HTMLButtonElement, clientX: number, clientY: number) => {
      const area = surface.getBoundingClientRect();
      const box = sticker.getBoundingClientRect();
      const edge = sticker.offsetWidth * 0.07;
      const insetX = box.width / 2 + edge;
      const insetY = box.height / 2 + edge;
      const x = Math.max(insetX, Math.min(area.width - insetX, clientX - area.left));
      const y = Math.max(insetY, Math.min(area.height - insetY, clientY - area.top));
      sticker.style.left = `${(100 * x) / area.width}%`;
      sticker.style.top = `${(100 * y) / area.height}%`;
    };

    reset();
    this.querySelector(".tool-list")?.classList.add("sr-only");
    dock.querySelectorAll("button").forEach(button => {
      button.disabled = false;
      button.addEventListener("click", event => {
        if (drag) return;
        if (button.classList.contains("reset")) {
          reset();
          status.textContent = "Original stickers restored.";
          return;
        }
        const original = originals.find(item => item.dataset.icon === button.dataset.add);
        if (!original) return;
        const sticker = add(original);
        const copies = surface.querySelectorAll(`[data-icon="${button.dataset.add}"]:enabled`).length;
        if (copies > 1) {
          const area = surface.getBoundingClientRect();
          const slot = (copies - 2) % 6;
          place(sticker, area.left + area.width * [0.5, 0.28, 0.72][slot % 3],
            area.top + area.height * (slot < 3 ? 0.42 : 0.68));
        }
        pending = sticker;
        hint.textContent = `Tap the lid to place ${sticker.dataset.name}, or use the arrow keys.`;
        status.textContent = `${sticker.dataset.name} added. ${hint.textContent}`;
        sticker.focus({ preventScroll: event.detail !== 0 });
      });
    });

    surface.addEventListener("pointerdown", event => {
      if (!event.isPrimary || event.button !== 0 || drag) return;
      dragged = undefined;
      const sticker = event.target;
      if (!(sticker instanceof HTMLButtonElement) || sticker.disabled) return;
      const box = sticker.getBoundingClientRect();
      drag = {
        sticker, pointerId: event.pointerId, startX: event.clientX, startY: event.clientY,
        offsetX: event.clientX - box.left - box.width / 2,
        offsetY: event.clientY - box.top - box.height / 2,
      };
      sticker.setPointerCapture(event.pointerId);
      sticker.style.zIndex = String(++layer);
    });

    surface.addEventListener("pointermove", event => {
      if (!drag || event.pointerId !== drag.pointerId) return;
      if (!dragged) {
        if (Math.hypot(event.clientX - drag.startX, event.clientY - drag.startY) < 6) return;
        dragged = drag.sticker;
        finishPlacement();
      }
      place(drag.sticker, event.clientX - drag.offsetX, event.clientY - drag.offsetY);
    });

    function endDrag(event: PointerEvent) {
      if (event.pointerId === drag?.pointerId) drag = undefined;
    }
    surface.addEventListener("pointerup", endDrag);
    surface.addEventListener("pointercancel", endDrag);
    surface.addEventListener("lostpointercapture", endDrag);

    surface.addEventListener("focusin", event => {
      if (event.target instanceof HTMLButtonElement) event.target.style.zIndex = String(++layer);
    });
    this.addEventListener("keydown", event => {
      if (event.key === "Escape") finishPlacement();
      const sticker = event.target;
      if (!(sticker instanceof HTMLButtonElement) || !surface.contains(sticker)) return;
      const dx = Number(event.key === "ArrowRight") - Number(event.key === "ArrowLeft");
      const dy = Number(event.key === "ArrowDown") - Number(event.key === "ArrowUp");
      if (!dx && !dy) return;
      event.preventDefault();
      finishPlacement();
      const box = sticker.getBoundingClientRect();
      place(sticker, box.left + box.width / 2 + dx * 8, box.top + box.height / 2 + dy * 8);
      sticker.scrollIntoView({ block: "nearest", inline: "nearest" });
    });

    surface.addEventListener("click", event => {
      const sticker = event.target;
      const pointerClick = event.detail !== 0;
      if (pointerClick && dragged) return;
      if (pointerClick && pending && sticker !== pending) {
        place(pending, event.clientX, event.clientY);
        pending.style.zIndex = String(++layer);
        pending.focus({ preventScroll: true });
        finishPlacement();
        return;
      }
      if (!(sticker instanceof HTMLButtonElement) || sticker.disabled) return;
      finishPlacement();
      status.textContent = `${sticker.dataset.name} removed.`;
      if (sticker === document.activeElement) {
        dock.querySelector<HTMLButtonElement>(`[data-add="${sticker.dataset.icon}"]`)
          ?.focus({ preventScroll: pointerClick });
      }
      sticker.disabled = true;
      if (reducedMotion.matches || !sticker.animate) return sticker.remove();
      sticker.animate(
        [{ opacity: 1 }, { opacity: 0, transform: "translateY(-10%) rotate(-7deg) scale(.9)" }],
        { duration: 175, easing: "ease-out", fill: "forwards" }
      ).finished.then(() => sticker.remove(), () => sticker.remove());
    });
  }
}

if (!customElements.get("stack-laptop")) customElements.define("stack-laptop", StackLaptop);
