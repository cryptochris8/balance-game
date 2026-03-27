import { Store } from '../game/state';

export class HUD {
  private store: Store;
  private root: HTMLDivElement;
  private coinDisplay: HTMLDivElement;
  private heightDisplay: HTMLDivElement;
  private streakDisplay: HTMLDivElement;
  private comboDisplay: HTMLDivElement;

  constructor(container: HTMLElement, store: Store, onShop: () => void, onMute: () => void, onBoost: () => void, onSettings: () => void) {
    this.store = store;
    this.root = document.createElement('div');
    Object.assign(this.root.style, {
      position: 'absolute', top: '0', left: '0', right: '0', bottom: '0',
      pointerEvents: 'none', zIndex: '10',
      fontFamily: "-apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
    });
    container.appendChild(this.root);

    // Top bar
    const top = document.createElement('div');
    Object.assign(top.style, {
      position: 'absolute', top: '0', left: '0', right: '0',
      display: 'flex', justifyContent: 'space-between', alignItems: 'center',
      padding: 'calc(env(safe-area-inset-top, 12px) + 8px) 16px 8px',
    });
    this.root.appendChild(top);

    // Coins
    this.coinDisplay = document.createElement('div');
    Object.assign(this.coinDisplay.style, {
      fontSize: '20px', fontWeight: '800', color: '#fff',
      background: 'rgba(0,0,0,0.4)', backdropFilter: 'blur(8px)',
      padding: '6px 14px', borderRadius: '12px',
    });
    top.appendChild(this.coinDisplay);

    // Height
    this.heightDisplay = document.createElement('div');
    Object.assign(this.heightDisplay.style, {
      fontSize: '18px', fontWeight: '800', color: '#a78bfa',
      background: 'rgba(0,0,0,0.4)', backdropFilter: 'blur(8px)',
      padding: '6px 14px', borderRadius: '12px',
    });
    top.appendChild(this.heightDisplay);

    // Buttons
    const btns = document.createElement('div');
    Object.assign(btns.style, { display: 'flex', gap: '8px' });
    const mkBtn = (text: string, fn: () => void) => {
      const b = document.createElement('button');
      Object.assign(b.style, {
        pointerEvents: 'auto', background: 'rgba(0,0,0,0.4)', backdropFilter: 'blur(8px)',
        border: 'none', borderRadius: '10px', padding: '6px 12px',
        fontSize: '13px', fontWeight: '700', color: '#fff', cursor: 'pointer',
      });
      b.textContent = text;
      b.addEventListener('pointerdown', (e) => { e.stopPropagation(); fn(); });
      return b;
    };
    btns.appendChild(mkBtn('Settings', onSettings));
    btns.appendChild(mkBtn('Shop', onShop));
    btns.appendChild(mkBtn('Sound', onMute));
    top.appendChild(btns);

    // Streak
    this.streakDisplay = document.createElement('div');
    Object.assign(this.streakDisplay.style, {
      position: 'absolute', top: 'calc(env(safe-area-inset-top, 12px) + 60px)',
      left: '50%', transform: 'translateX(-50%)',
      fontSize: '16px', fontWeight: '700', color: '#a78bfa', opacity: '0', transition: 'opacity 0.3s',
    });
    this.root.appendChild(this.streakDisplay);

    // Combo
    this.comboDisplay = document.createElement('div');
    Object.assign(this.comboDisplay.style, {
      position: 'absolute', bottom: 'calc(env(safe-area-inset-bottom, 12px) + 60px)',
      left: '50%', transform: 'translateX(-50%)',
      fontSize: '14px', fontWeight: '700', color: 'rgba(255,255,255,0.5)',
      opacity: '0', transition: 'opacity 0.3s',
    });
    this.root.appendChild(this.comboDisplay);

    // 2X boost
    const boost = document.createElement('button');
    Object.assign(boost.style, {
      position: 'absolute', bottom: 'calc(env(safe-area-inset-bottom, 12px) + 16px)', right: '16px',
      pointerEvents: 'auto', background: 'linear-gradient(135deg, #fbbf24, #f97316)',
      border: 'none', borderRadius: '12px', padding: '8px 14px',
      fontSize: '13px', fontWeight: '800', color: '#fff', cursor: 'pointer',
    });
    boost.textContent = '2X';
    boost.addEventListener('pointerdown', (e) => { e.stopPropagation(); onBoost(); });
    this.root.appendChild(boost);

    store.subscribe(() => this.render());
    this.render();
  }

  private render(): void {
    const { coins, currentHeight, streak, combo } = this.store.state;
    this.coinDisplay.textContent = `${coins.toLocaleString()} coins`;
    this.heightDisplay.textContent = `Height: ${currentHeight}`;
    this.streakDisplay.style.opacity = streak > 0 ? '1' : '0';
    this.streakDisplay.textContent = `${streak} streak`;
    this.comboDisplay.style.opacity = combo > 1 ? '1' : '0';
    this.comboDisplay.textContent = `x${combo.toFixed(1)} combo`;
  }

  pulseCombo(): void {
    this.comboDisplay.style.transform = 'translateX(-50%) scale(1.3)';
    setTimeout(() => { this.comboDisplay.style.transform = 'translateX(-50%) scale(1)'; }, 200);
  }
}
