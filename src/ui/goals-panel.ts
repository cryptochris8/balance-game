import type { GoalProgress } from '../systems/session-goals';
import type { ChallengeProgress } from '../systems/retention-challenges';
import type { FeaturedEvent } from '../systems/events';
import type { Store } from '../game/state';

const DIFF_COLORS: Record<string, string> = { easy: '#22c55e', medium: '#eab308', hard: '#ef4444' };

export class GoalsPanel {
  private container: HTMLElement;
  private pill: HTMLDivElement;
  private panel: HTMLDivElement;
  private backdrop: HTMLDivElement;
  private goalsList: HTMLDivElement;
  private challengesList: HTMLDivElement;
  private eventBanner: HTMLDivElement;
  private expanded = false;
  private onClaimGoal: ((id: string) => void) | null;
  private onClaimChallenge: ((id: string) => void) | null;

  constructor(container: HTMLElement, _store: Store, onClaimGoal?: (id: string) => void, onClaimChallenge?: (id: string) => void) {
    this.container = container;
    this.onClaimGoal = onClaimGoal ?? null;
    this.onClaimChallenge = onClaimChallenge ?? null;

    const root = document.createElement('div');
    Object.assign(root.style, { position: 'absolute', inset: '0', zIndex: '15', pointerEvents: 'none', fontFamily: '-apple-system, sans-serif' });

    this.pill = document.createElement('div');
    Object.assign(this.pill.style, {
      position: 'absolute', bottom: '0', left: '0', margin: '0 0 calc(72px + env(safe-area-inset-bottom, 0px)) 14px',
      display: 'flex', alignItems: 'center', gap: '6px', background: 'rgba(0,0,0,0.6)', borderRadius: '20px',
      padding: '8px 14px', cursor: 'pointer', pointerEvents: 'auto', minHeight: '44px',
    });
    this.pill.innerHTML = '<span style="font-size:14px;color:#ffd700">\u2605</span><span data-role="pill-text" style="font-size:12px;font-weight:700;color:#fff">Goals 0/0</span>';
    this.pill.addEventListener('pointerdown', (e) => { e.stopPropagation(); this.expand(); });
    root.appendChild(this.pill);

    this.backdrop = document.createElement('div');
    Object.assign(this.backdrop.style, { position: 'absolute', inset: '0', background: 'rgba(0,0,0,0.3)', display: 'none', pointerEvents: 'auto' });
    this.backdrop.addEventListener('pointerdown', (e) => { e.stopPropagation(); this.collapse(); });
    root.appendChild(this.backdrop);

    this.panel = document.createElement('div');
    Object.assign(this.panel.style, {
      position: 'absolute', bottom: '0', left: '0', margin: '0 0 calc(72px + env(safe-area-inset-bottom, 0px)) 14px',
      width: '280px', background: 'rgba(26,26,62,0.95)', borderRadius: '14px', display: 'none', pointerEvents: 'auto',
      overflow: 'hidden', boxShadow: '0 8px 32px rgba(0,0,0,0.5)', maxHeight: 'calc(100vh - 160px)', overflowY: 'auto',
      transform: 'translateY(10px) scale(0.95)', opacity: '0', transition: 'transform 0.2s, opacity 0.2s',
    });

    this.panel.innerHTML = '<div style="display:flex;justify-content:space-between;padding:12px 14px 8px"><div style="font-size:11px;font-weight:800;color:rgba(255,255,255,0.5);letter-spacing:1.5px">GOALS & CHALLENGES</div></div>';

    this.eventBanner = document.createElement('div');
    this.eventBanner.style.cssText = 'display:none;padding:8px 14px;margin:0 10px 8px;border-radius:8px;background:linear-gradient(135deg,rgba(167,139,250,0.4),rgba(244,114,182,0.3));border:1px solid rgba(167,139,250,0.3)';
    this.panel.appendChild(this.eventBanner);

    this.panel.innerHTML += '<div style="padding:6px 14px 4px;font-size:10px;font-weight:800;color:rgba(255,255,255,0.35);letter-spacing:1.5px">SESSION GOALS</div>';
    this.goalsList = document.createElement('div'); this.goalsList.style.padding = '0 10px 4px'; this.panel.appendChild(this.goalsList);

    this.panel.innerHTML += '<div style="padding:6px 14px 4px;font-size:10px;font-weight:800;color:rgba(255,255,255,0.35);letter-spacing:1.5px">DAILY CHALLENGES</div>';
    this.challengesList = document.createElement('div'); this.challengesList.style.padding = '0 10px 10px'; this.panel.appendChild(this.challengesList);

    root.appendChild(this.panel);
    container.appendChild(root);
  }

  update(goals: GoalProgress[], challenges: ChallengeProgress[], event: FeaturedEvent): void {
    const done = goals.filter(g => g.completed || g.claimed).length;
    const pt = this.pill.querySelector('[data-role="pill-text"]') as HTMLSpanElement;
    if (pt) pt.textContent = `Goals ${done}/${goals.length}`;

    if (event) { this.eventBanner.style.display = 'block'; this.eventBanner.innerHTML = `<div style="font-size:13px;font-weight:800;color:#fff">${event.name}</div><div style="font-size:11px;color:rgba(255,255,255,0.7)">${event.description}</div>`; }

    this.goalsList.innerHTML = '';
    for (const g of goals) {
      const pct = Math.min(g.current / g.target, 1) * 100;
      const html = `<div style="display:flex;align-items:center;gap:8px;padding:6px 8px;margin-bottom:4px;border-radius:8px;background:rgba(255,255,255,0.04)">
        <div style="flex:1"><div style="font-size:11px;font-weight:600;color:#fff;margin-bottom:3px">${g.label}</div><div style="width:100%;height:4px;border-radius:2px;background:rgba(255,255,255,0.1);overflow:hidden"><div style="width:${pct}%;height:100%;border-radius:2px;background:${g.completed ? '#22c55e' : '#a78bfa'}"></div></div></div>
        <div style="font-size:10px;font-weight:700;color:rgba(255,255,255,0.4)">${Math.min(g.current, g.target)}/${g.target}</div>
        ${g.claimed ? '<div style="font-size:14px;color:#22c55e;font-weight:800;width:36px;text-align:center">\u2713</div>' : g.completed ? '' : `<div style="font-size:11px;font-weight:700;color:#ffd700">${g.reward}</div>`}
      </div>`;
      const row = document.createElement('div'); row.innerHTML = html;
      if (g.completed && !g.claimed) {
        const btn = document.createElement('button');
        Object.assign(btn.style, { fontSize: '10px', fontWeight: '800', color: '#fff', background: '#22c55e', border: 'none', borderRadius: '6px', padding: '6px 10px', cursor: 'pointer' });
        btn.textContent = 'CLAIM';
        btn.addEventListener('pointerdown', (e) => { e.stopPropagation(); this.onClaimGoal?.(g.id); });
        row.firstElementChild!.lastElementChild!.appendChild(btn);
      }
      this.goalsList.appendChild(row);
    }

    this.challengesList.innerHTML = '';
    for (const c of challenges) {
      const pct = Math.min(c.current / c.target, 1) * 100;
      const dc = DIFF_COLORS[c.difficulty] ?? '#a78bfa';
      const row = document.createElement('div');
      row.innerHTML = `<div style="display:flex;align-items:center;gap:8px;padding:6px 8px;margin-bottom:4px;border-radius:8px;background:rgba(255,255,255,0.04)">
        <div style="font-size:9px;font-weight:900;color:${dc};background:${dc}22;border:1px solid ${dc}44;border-radius:4px;padding:2px 5px">${c.difficulty.charAt(0).toUpperCase()}</div>
        <div style="flex:1"><div style="font-size:11px;font-weight:600;color:#fff;margin-bottom:3px">${c.label}</div><div style="width:100%;height:4px;border-radius:2px;background:rgba(255,255,255,0.1);overflow:hidden"><div style="width:${pct}%;height:100%;border-radius:2px;background:${c.completed ? '#22c55e' : dc}"></div></div></div>
        ${c.claimed ? '<div style="font-size:14px;color:#22c55e;font-weight:800;width:36px;text-align:center">\u2713</div>' : c.completed ? '' : `<div style="font-size:11px;font-weight:700;color:#ffd700">${c.reward}</div>`}
      </div>`;
      if (c.completed && !c.claimed) {
        const btn = document.createElement('button');
        Object.assign(btn.style, { fontSize: '10px', fontWeight: '800', color: '#fff', background: '#22c55e', border: 'none', borderRadius: '6px', padding: '6px 10px', cursor: 'pointer' });
        btn.textContent = 'CLAIM';
        btn.addEventListener('pointerdown', (e) => { e.stopPropagation(); this.onClaimChallenge?.(c.id); });
        row.firstElementChild!.lastElementChild!.appendChild(btn);
      }
      this.challengesList.appendChild(row);
    }
  }

  showGoalComplete(label: string): void {
    const t = document.createElement('div');
    Object.assign(t.style, { position: 'absolute', bottom: '0', left: '50%', transform: 'translateX(-50%)', marginBottom: 'calc(130px + env(safe-area-inset-bottom, 0px))', fontSize: '13px', fontWeight: '700', color: '#a78bfa', background: 'rgba(26,26,62,0.85)', border: '1px solid rgba(167,139,250,0.3)', borderRadius: '10px', padding: '10px 18px', pointerEvents: 'none', zIndex: '16', opacity: '0' });
    t.textContent = `Goal Complete: ${label}`;
    this.container.appendChild(t);
    const s = performance.now();
    const anim = (n: number) => { const p = Math.min((n - s) / 1500, 1); t.style.opacity = p < 0.12 ? String(p / 0.12) : p < 0.8 ? '1' : String(1 - (p - 0.8) / 0.2); if (p < 1) requestAnimationFrame(anim); else t.remove(); };
    requestAnimationFrame(anim);
  }

  private expand(): void { if (this.expanded) return; this.expanded = true; this.pill.style.display = 'none'; this.backdrop.style.display = 'block'; this.panel.style.display = 'block'; void this.panel.offsetHeight; this.panel.style.transform = 'translateY(0) scale(1)'; this.panel.style.opacity = '1'; }
  private collapse(): void { if (!this.expanded) return; this.expanded = false; this.panel.style.transform = 'translateY(10px) scale(0.95)'; this.panel.style.opacity = '0'; this.backdrop.style.display = 'none'; setTimeout(() => { if (!this.expanded) { this.panel.style.display = 'none'; this.pill.style.display = 'flex'; } }, 200); }
}
