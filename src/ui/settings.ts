import { Store } from '../game/state';
import { GameAnalytics } from '../systems/analytics';

export class SettingsUI {
  private container: HTMLElement;
  private store: Store;
  private analytics: GameAnalytics;
  private onHaptics: (v: boolean) => void;
  private root: HTMLDivElement | null = null;

  constructor(c: HTMLElement, s: Store, a: GameAnalytics, h: (v: boolean) => void) { this.container = c; this.store = s; this.analytics = a; this.onHaptics = h; }

  show(): void {
    if (this.root) return;
    this.root = document.createElement('div');
    Object.assign(this.root.style, {
      position: 'absolute', inset: '0', zIndex: '300', background: 'rgba(26,26,62,0.97)',
      backdropFilter: 'blur(12px)', display: 'flex', flexDirection: 'column', alignItems: 'center',
      padding: 'calc(env(safe-area-inset-top, 16px) + 24px) 20px 20px',
      fontFamily: '-apple-system, sans-serif', overflowY: 'auto',
    });
    this.root.innerHTML = '<h2 style="font-size:24px;font-weight:800;color:#fff;margin-bottom:24px">Settings</h2>';

    this.addToggle('Sound', !this.store.state.muted, (v) => this.store.update({ muted: !v }));
    this.addToggle('Haptics', localStorage.getItem('stack-balance-haptics') !== 'off', this.onHaptics);

    const stats = this.analytics.getStats();
    const sec = document.createElement('div');
    sec.style.cssText = 'width:100%;max-width:300px;margin-top:24px';
    sec.innerHTML = '<div style="font-size:12px;font-weight:800;color:rgba(255,255,255,0.4);letter-spacing:1.5px;margin-bottom:12px">STATS</div>';
    for (const [l, v] of [['Total Drops', stats.totalDrops], ['Best Height', stats.bestHeight], ['Longest Streak', stats.longestStreak], ['Days Played', stats.daysPlayed]]) {
      sec.innerHTML += `<div style="display:flex;justify-content:space-between;padding:8px 0;border-bottom:1px solid rgba(255,255,255,0.06)"><span style="font-size:14px;color:rgba(255,255,255,0.6)">${l}</span><span style="font-size:14px;font-weight:700;color:#fff">${v}</span></div>`;
    }
    this.root.appendChild(sec);

    const close = document.createElement('button');
    Object.assign(close.style, {
      position: 'absolute', top: '0', right: '0', margin: 'calc(14px + env(safe-area-inset-top, 0px)) 14px 0 0',
      minWidth: '44px', minHeight: '44px', fontSize: '24px', background: 'rgba(255,255,255,0.08)',
      color: '#fff', border: 'none', borderRadius: '12px', cursor: 'pointer',
    });
    close.textContent = '\u2715';
    close.addEventListener('pointerdown', (e) => { e.stopPropagation(); this.hide(); });
    this.root.appendChild(close);
    this.container.appendChild(this.root);
  }

  private addToggle(label: string, init: boolean, onChange: (v: boolean) => void): void {
    if (!this.root) return;
    const row = document.createElement('div');
    Object.assign(row.style, { display: 'flex', justifyContent: 'space-between', alignItems: 'center', width: '100%', maxWidth: '300px', padding: '12px 0', borderBottom: '1px solid rgba(255,255,255,0.06)' });
    row.innerHTML = `<span style="font-size:16px;font-weight:600;color:#fff">${label}</span>`;
    const btn = document.createElement('button');
    let on = init;
    const upd = () => { btn.textContent = on ? 'ON' : 'OFF'; btn.style.background = on ? 'linear-gradient(135deg, #a78bfa, #f472b6)' : '#555'; };
    Object.assign(btn.style, { border: 'none', borderRadius: '8px', padding: '6px 16px', fontSize: '13px', fontWeight: '700', color: '#fff', cursor: 'pointer' });
    upd();
    btn.addEventListener('pointerdown', (e) => { e.stopPropagation(); on = !on; upd(); onChange(on); });
    row.appendChild(btn);
    this.root.appendChild(row);
  }

  hide(): void { if (this.root) { this.root.remove(); this.root = null; } }
  isOpen(): boolean { return this.root !== null; }
}
