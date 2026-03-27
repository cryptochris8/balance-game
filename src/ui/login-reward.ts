import { Store } from '../game/state';
import { LoginRewardSystem } from '../systems/login-reward';
import { AudioManager } from '../audio/AudioManager';

export class LoginRewardUI {
  private container: HTMLElement;
  private store: Store;
  private sys: LoginRewardSystem;
  private audio: AudioManager;
  private root: HTMLDivElement | null = null;

  constructor(c: HTMLElement, s: Store, sys: LoginRewardSystem, audio: AudioManager) { this.container = c; this.store = s; this.sys = sys; this.audio = audio; }

  show(): void {
    if (this.root) return;
    this.root = document.createElement('div');
    Object.assign(this.root.style, {
      position: 'absolute', inset: '0', zIndex: '200', background: 'rgba(26,26,62,0.97)',
      display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
      fontFamily: '-apple-system, sans-serif', padding: '20px',
    });
    this.root.innerHTML = `<div style="font-size:28px;font-weight:900;color:#a78bfa;text-shadow:0 0 12px rgba(167,139,250,0.3);margin-bottom:24px;letter-spacing:2px">DAILY REWARDS</div>`;

    const grid = document.createElement('div');
    Object.assign(grid.style, { display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '10px', maxWidth: '340px', width: '100%' });

    for (const day of this.sys.getDayRewards()) {
      const card = document.createElement('div');
      Object.assign(card.style, {
        display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
        padding: '12px 8px', borderRadius: '12px', minHeight: '70px',
        background: day.claimed ? 'rgba(100,100,100,0.3)' : day.claimable ? 'rgba(167,139,250,0.2)' : 'rgba(40,40,60,0.6)',
        border: day.claimable ? '2px solid rgba(167,139,250,0.6)' : '2px solid rgba(60,60,80,0.4)',
        boxShadow: day.claimable ? '0 0 12px rgba(167,139,250,0.2)' : 'none',
      });
      card.innerHTML = `<div style="font-size:11px;font-weight:700;color:rgba(255,255,255,0.5);margin-bottom:4px">Day ${day.dayIndex + 1}</div>
        <div style="font-size:${day.claimed ? 22 : 16}px;font-weight:800;color:${day.claimed ? '#888' : '#a78bfa'}">${day.claimed ? '\u2713' : day.amount}</div>`;

      if (day.claimable) {
        const btn = document.createElement('button');
        Object.assign(btn.style, { marginTop: '6px', padding: '4px 12px', fontSize: '11px', fontWeight: '800', background: 'linear-gradient(135deg, #a78bfa, #f472b6)', color: '#fff', border: 'none', borderRadius: '6px', cursor: 'pointer' });
        btn.textContent = 'CLAIM';
        btn.addEventListener('pointerdown', (e) => {
          e.stopPropagation();
          const r = this.sys.claim();
          this.store.update({ coins: this.store.state.coins + r.coins, dailyStreak: r.streak, jackpotBoostExpiresAt: this.sys.getJackpotBoostExpiresAt() });
          this.audio.playDailyReward();
          card.style.background = 'rgba(100,100,100,0.3)'; card.style.border = '2px solid rgba(60,60,80,0.4)'; card.style.boxShadow = 'none';
          card.querySelector('div:last-of-type')!.textContent = '\u2713';
          btn.remove();
        });
        card.appendChild(btn);
      }
      grid.appendChild(card);
    }
    this.root.appendChild(grid);

    const close = document.createElement('button');
    Object.assign(close.style, { position: 'absolute', top: '0', right: '0', margin: 'calc(14px + env(safe-area-inset-top, 0px)) 14px 0 0', minWidth: '44px', minHeight: '44px', fontSize: '24px', background: 'rgba(255,255,255,0.08)', color: '#fff', border: 'none', borderRadius: '12px', cursor: 'pointer' });
    close.textContent = '\u2715';
    close.addEventListener('pointerdown', (e) => { e.stopPropagation(); this.hide(); });
    this.root.appendChild(close);
    this.container.appendChild(this.root);
  }

  hide(): void { if (this.root) { this.root.remove(); this.root = null; } }
}
