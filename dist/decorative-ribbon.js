/** Reusable DecorativeRibbon: only creates decorative SVG, with no page dependencies.
 * Configure path/mobile-path, view-box/mobile-view-box, stroke-width, duration.
 * Position and dimensions are controlled by the host element's CSS.
 */
class DecorativeRibbon extends HTMLElement {
  connectedCallback() {
    if (this.querySelector('svg')) return;
    this.setAttribute('aria-hidden', 'true');
    this.style.pointerEvents = 'none';
    this.style.setProperty('--decorative-ribbon-width', this.getAttribute('stroke-width') || '1.8');
    this.style.setProperty('--decorative-ribbon-duration', this.getAttribute('duration') || '2500ms');
    const ns = 'http://www.w3.org/2000/svg';
    for (const variant of ['desktop', 'mobile']) {
      const mobile = variant === 'mobile';
      const pathData = this.getAttribute(mobile ? 'mobile-path' : 'path');
      if (!pathData) continue;
      const svg = document.createElementNS(ns, 'svg');
      svg.classList.add(`decorative-ribbon--${variant}`);
      svg.setAttribute('viewBox', this.getAttribute(mobile ? 'mobile-view-box' : 'view-box') || '0 0 320 1000');
      svg.setAttribute('preserveAspectRatio', 'none');
      svg.setAttribute('aria-hidden', 'true');
      svg.setAttribute('focusable', 'false');
      const path = document.createElementNS(ns, 'path');
      path.setAttribute('d', pathData);
      path.setAttribute('pathLength', '1');
      svg.append(path);
      this.append(svg);
    }
  }
}
if (!customElements.get('decorative-ribbon')) customElements.define('decorative-ribbon', DecorativeRibbon);
