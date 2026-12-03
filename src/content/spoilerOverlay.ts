import type { DetectionResult, ProtectionMode } from '../shared/types';
import { OVERLAY_ATTR } from './postProcessor';

const HOST_CLASS = 'spoilershield-host';
const MODE_CLASSES = [
  'spoilershield-mode-blur',
  'spoilershield-mode-hide',
  'spoilershield-mode-warning',
] as const;

function createShieldIconSvg(): SVGSVGElement {
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  svg.setAttribute('width', '13');
  svg.setAttribute('height', '13');
  svg.setAttribute('viewBox', '0 0 24 24');
  svg.setAttribute('fill', 'none');
  svg.setAttribute('stroke', 'currentColor');
  svg.setAttribute('stroke-width', '2.2');
  svg.setAttribute('stroke-linecap', 'round');
  svg.setAttribute('stroke-linejoin', 'round');

  const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
  path.setAttribute(
    'd',
    'M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z'
  );
  svg.appendChild(path);
  return svg;
}

/**
 * Removes any SpoilerShield overlay/banner and restores original post visibility.
 */
export function removeProtection(postEl: HTMLElement): void {
  postEl.classList.remove(HOST_CLASS, ...MODE_CLASSES);
  const overlays = postEl.querySelectorAll(`[${OVERLAY_ATTR}="true"]`);
  for (const overlay of overlays) {
    overlay.remove();
  }
}

/**
 * Applies blur, hide, or warning-only protection to a matched post element.
 * Stops click propagation on overlay controls so Twitter/X does not navigate
 * to the tweet detail view when the user clicks "Reveal Anyway".
 */
export function applyProtection(
  postEl: HTMLElement,
  mode: ProtectionMode,
  detection: DetectionResult,
  onReveal: (postEl: HTMLElement) => void
): void {
  removeProtection(postEl);

  const profileName = detection.matchedProfile?.name ?? 'configured topic';
  const categoryLabel = detection.category;
  const isHighSeverity =
    detection.category === 'MAJOR SPOILER' || detection.category === 'LEAK';

  if (mode === 'warning') {
    postEl.classList.add(HOST_CLASS, 'spoilershield-mode-warning');

    const banner = document.createElement('div');
    banner.setAttribute(OVERLAY_ATTR, 'true');
    banner.className = 'spoilershield-warning-banner';
    banner.addEventListener('click', (e) => {
      e.preventDefault();
      e.stopPropagation();
    });

    const text = document.createElement('div');
    text.className = 'spoilershield-warning-text';
    const strong = document.createElement('strong');
    strong.textContent = `${categoryLabel} (${detection.confidence}%): `;
    text.appendChild(strong);
    text.appendChild(
      document.createTextNode(
        `${profileName} — ${detection.reason || 'Potential story revelation.'}`
      )
    );

    const dismissBtn = document.createElement('button');
    dismissBtn.type = 'button';
    dismissBtn.className = 'spoilershield-dismiss-btn';
    dismissBtn.textContent = 'Dismiss';
    dismissBtn.addEventListener('click', (e) => {
      e.preventDefault();
      e.stopPropagation();
      removeProtection(postEl);
      onReveal(postEl);
    });

    banner.append(text, dismissBtn);
    postEl.prepend(banner);
    return;
  }

  postEl.classList.add(
    HOST_CLASS,
    mode === 'blur' ? 'spoilershield-mode-blur' : 'spoilershield-mode-hide'
  );

  const overlay = document.createElement('div');
  overlay.setAttribute(OVERLAY_ATTR, 'true');
  overlay.className = `spoilershield-overlay ${
    mode === 'blur' ? 'spoilershield-overlay--blur' : 'spoilershield-overlay--hide'
  }`;

  // Prevent clicking the overlay from opening the underlying tweet
  overlay.addEventListener('click', (e) => {
    e.preventDefault();
    e.stopPropagation();
  });

  const badge = document.createElement('span');
  badge.className = `spoilershield-badge ${
    isHighSeverity ? 'spoilershield-badge--alert' : ''
  }`;
  badge.appendChild(createShieldIconSvg());
  badge.appendChild(
    document.createTextNode(`${categoryLabel} · ${profileName}`)
  );

  const title = document.createElement('p');
  title.className = 'spoilershield-title';
  title.textContent = `Potential ${profileName} spoiler (${detection.confidence}% confidence)`;

  const subtitle = document.createElement('p');
  subtitle.className = 'spoilershield-subtitle';
  subtitle.textContent =
    detection.reason || `This post may contain a ${profileName} spoiler.`;

  const revealBtn = document.createElement('button');
  revealBtn.type = 'button';
  revealBtn.className = 'spoilershield-btn';
  revealBtn.textContent = 'Reveal Anyway';
  revealBtn.addEventListener('click', (e) => {
    e.preventDefault();
    e.stopPropagation();
    removeProtection(postEl);
    onReveal(postEl);
  });

  overlay.append(badge, title, subtitle, revealBtn);
  postEl.appendChild(overlay);
}
