import { CONFIG } from '../game/config';
import type { FeelProfile } from '../content/blocksets';

const DEFAULT_FEEL: FeelProfile = {
  shakeMul: 1, hitStopMul: 1, flashMul: 1,
  wobbleRotMul: 1, wobbleDisplaceMul: 1,
  particleSpeedMul: 1, particleCountMul: 1,
  hapticOffset: 0, slowmoMul: 1,
};

export class Overlays {
  private container: HTMLElement;
  private feel: FeelProfile = DEFAULT_FEEL;

  constructor(container: HTMLElement) { this.container = container; }

  setFeelProfile(feel: FeelProfile): void { this.feel = feel; }

  showCoinPopup(amount: number): void {
    const el = document.createElement('div');
    Object.assign(el.style, {
      position: 'absolute', top: '40%', left: '50%', transform: 'translate(-50%, -50%)',
      fontSize: '28px', fontWeight: '900', color: '#ffd700',
      textShadow: '0 2px 8px rgba(0,0,0,0.4)', pointerEvents: 'none', zIndex: '50',
      transition: 'all 0.5s ease-out', fontFamily: "-apple-system, sans-serif",
    });
    el.textContent = `+${amount}`;
    this.container.appendChild(el);
    requestAnimationFrame(() => { el.style.transform = 'translate(-50%, -120%)'; el.style.opacity = '0'; });
    setTimeout(() => el.remove(), 600);
  }

  showCombo(combo: number): void {
    const el = document.createElement('div');
    Object.assign(el.style, {
      position: 'absolute', top: '35%', right: '20px',
      fontSize: '18px', fontWeight: '800', color: '#f472b6',
      pointerEvents: 'none', zIndex: '50', opacity: '1', transition: 'all 0.4s',
      fontFamily: '-apple-system, sans-serif',
    });
    el.textContent = `x${combo.toFixed(1)}`;
    this.container.appendChild(el);
    setTimeout(() => { el.style.opacity = '0'; el.style.transform = 'translateY(-20px)'; }, 300);
    setTimeout(() => el.remove(), 500);
  }

  showComboLabel(streak: number): void {
    const labels = CONFIG.comboLabels as { threshold: number; text: string }[];
    let label = '';
    for (const l of labels) { if (streak >= l.threshold) label = l.text; }
    if (!label) return;
    const el = document.createElement('div');
    Object.assign(el.style, {
      position: 'absolute', top: '50%', left: '50%',
      transform: 'translate(-50%, -50%) scale(0.5)',
      fontSize: `${CONFIG.comboLabelFontSize}px`, fontWeight: '900', color: '#a78bfa',
      textShadow: '0 2px 12px rgba(167,139,250,0.5)', pointerEvents: 'none', zIndex: '50',
      opacity: '0', transition: `all ${CONFIG.comboLabelDuration}ms cubic-bezier(0.34, 1.56, 0.64, 1)`,
      fontFamily: "-apple-system, sans-serif", letterSpacing: '2px',
    });
    el.textContent = label;
    this.container.appendChild(el);
    requestAnimationFrame(() => { el.style.transform = `translate(-50%, -50%) scale(${CONFIG.comboLabelScaleMax})`; el.style.opacity = '1'; });
    setTimeout(() => { el.style.transform = 'translate(-50%, -80%) scale(0.8)'; el.style.opacity = '0'; }, CONFIG.comboLabelDuration * 0.6);
    setTimeout(() => el.remove(), CONFIG.comboLabelDuration);
  }

  showQualityLabel(quality: string): void {
    const colors: Record<string, string> = { perfect: '#ffd700', great: '#34d399', good: '#60a5fa', 'off-center': '#fbbf24', dangerous: '#ef4444' };
    const el = document.createElement('div');
    Object.assign(el.style, {
      position: 'absolute', top: '55%', left: '50%', transform: 'translate(-50%, -50%) scale(1.2)',
      fontSize: '22px', fontWeight: '900', color: colors[quality] ?? '#fff',
      textShadow: '0 2px 8px rgba(0,0,0,0.5)', pointerEvents: 'none', zIndex: '50',
      opacity: '1', transition: 'all 0.5s', fontFamily: "-apple-system, sans-serif",
      textTransform: 'uppercase', letterSpacing: '2px',
    });
    el.textContent = quality === 'off-center' ? 'OFF CENTER' : quality;
    this.container.appendChild(el);
    setTimeout(() => { el.style.opacity = '0'; el.style.transform = 'translate(-50%, -80%) scale(0.8)'; }, 300);
    setTimeout(() => el.remove(), 600);
  }

  showImpactFlash(color?: string): void {
    const el = document.createElement('div');
    const opacity = CONFIG.impactFlashOpacity * this.feel.flashMul;
    Object.assign(el.style, {
      position: 'absolute', inset: '0', background: color ?? 'rgba(255,255,255,0.15)',
      pointerEvents: 'none', zIndex: '45', opacity: String(opacity),
      transition: `opacity ${CONFIG.impactFlashDuration}ms`,
    });
    this.container.appendChild(el);
    requestAnimationFrame(() => { el.style.opacity = '0'; });
    setTimeout(() => el.remove(), CONFIG.impactFlashDuration + 50);
  }

  screenShake(container: HTMLElement, intensity?: number): void {
    const str = (intensity ?? CONFIG.screenShakeIntensity) * this.feel.shakeMul;
    const dur = CONFIG.screenShakeDuration;
    const start = performance.now();
    const shake = (now: number) => {
      const e = now - start;
      if (e > dur) { container.style.transform = ''; return; }
      const d = 1 - e / dur;
      container.style.transform = `translate(${(Math.random() - 0.5) * str * d}px, ${(Math.random() - 0.5) * str * d}px)`;
      requestAnimationFrame(shake);
    };
    requestAnimationFrame(shake);
  }

  showJackpotLabel(mul: number): void {
    const el = document.createElement('div');
    Object.assign(el.style, {
      position: 'absolute', top: '45%', left: '50%', transform: 'translate(-50%, -50%) scale(0.5)',
      fontSize: '42px', fontWeight: '900', color: '#ffd700',
      textShadow: '0 4px 16px rgba(255,215,0,0.6)', pointerEvents: 'none', zIndex: '55',
      opacity: '0', transition: 'all 0.4s cubic-bezier(0.34, 1.56, 0.64, 1)', fontFamily: "-apple-system, sans-serif",
    });
    el.textContent = `JACKPOT x${mul}!`;
    this.container.appendChild(el);
    requestAnimationFrame(() => { el.style.transform = 'translate(-50%, -50%) scale(1.2)'; el.style.opacity = '1'; });
    setTimeout(() => { el.style.opacity = '0'; }, CONFIG.jackpotLabelDuration * 0.7);
    setTimeout(() => el.remove(), CONFIG.jackpotLabelDuration);
  }

  showNewBest(): void {
    const el = document.createElement('div');
    Object.assign(el.style, {
      position: 'absolute', top: '25%', left: '50%', transform: 'translate(-50%, -50%)',
      fontSize: '24px', fontWeight: '900', color: '#f472b6',
      textShadow: '0 2px 8px rgba(244,114,182,0.4)', pointerEvents: 'none', zIndex: '50',
      opacity: '1', transition: 'all 0.6s', fontFamily: "-apple-system, sans-serif",
    });
    el.textContent = 'NEW BEST!';
    this.container.appendChild(el);
    setTimeout(() => { el.style.opacity = '0'; el.style.transform = 'translate(-50%, -80%)'; }, 500);
    setTimeout(() => el.remove(), 800);
  }

  showGameOver(height: number, best: number, onRestart: () => void, onShop: () => void): void {
    const overlay = document.createElement('div');
    Object.assign(overlay.style, {
      position: 'absolute', inset: '0', background: 'rgba(26,26,62,0.9)',
      display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
      zIndex: '100', fontFamily: "-apple-system, sans-serif",
    });

    overlay.innerHTML = `
      <div style="font-size:36px;font-weight:900;color:#ef4444;margin-bottom:16px">COLLAPSED!</div>
      <div style="font-size:20px;font-weight:700;color:#fff;margin-bottom:8px">Height: ${height}</div>
      <div style="font-size:16px;color:rgba(255,255,255,0.5);margin-bottom:32px">Best: ${best}</div>
    `;

    const btnRow = document.createElement('div');
    Object.assign(btnRow.style, { display: 'flex', gap: '12px', flexWrap: 'wrap', justifyContent: 'center' });

    const restartBtn = document.createElement('button');
    Object.assign(restartBtn.style, {
      background: 'linear-gradient(135deg, #a78bfa, #f472b6)', border: 'none',
      borderRadius: '14px', padding: '14px 32px', fontSize: '18px', fontWeight: '800',
      color: '#fff', cursor: 'pointer', pointerEvents: 'auto',
    });
    restartBtn.textContent = 'Try Again';
    restartBtn.addEventListener('pointerdown', (e) => {
      e.stopPropagation();
      overlay.remove();
      onRestart();
    });
    btnRow.appendChild(restartBtn);

    const shopBtn = document.createElement('button');
    Object.assign(shopBtn.style, {
      background: 'rgba(255,255,255,0.1)', border: '2px solid rgba(255,255,255,0.2)',
      borderRadius: '14px', padding: '14px 32px', fontSize: '18px', fontWeight: '800',
      color: '#fff', cursor: 'pointer', pointerEvents: 'auto',
    });
    shopBtn.textContent = 'Shop';
    shopBtn.addEventListener('pointerdown', (e) => {
      e.stopPropagation();
      overlay.remove();
      onRestart();
      onShop();
    });
    btnRow.appendChild(shopBtn);

    overlay.appendChild(btnRow);
    this.container.appendChild(overlay);
  }
}
