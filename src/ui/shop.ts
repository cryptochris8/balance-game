import { Store } from '../game/state';
import { BLOCK_SETS } from '../content/blocksets';
import { THEMES } from '../content/themes';
import { CONFIG } from '../game/config';

function getUpgradeCost(level: number): number {
  return Math.round(CONFIG.upgradeBaseCost * Math.pow(level + 1, CONFIG.upgradeCostExponent));
}

export class Shop {
  private container: HTMLElement;
  private store: Store;
  private root: HTMLDivElement;
  private visible = false;

  constructor(container: HTMLElement, store: Store) {
    this.container = container;
    this.store = store;
    this.root = document.createElement('div');
    Object.assign(this.root.style, {
      position: 'absolute', inset: '0', background: 'rgba(26,26,62,0.97)',
      backdropFilter: 'blur(12px)', zIndex: '200', display: 'none', overflowY: 'auto',
      fontFamily: "-apple-system, sans-serif",
      padding: 'calc(env(safe-area-inset-top, 16px) + 16px) 16px calc(env(safe-area-inset-bottom, 16px) + 16px)',
    });
    container.appendChild(this.root);
  }

  show(): void { if (this.visible) return; this.visible = true; this.store.update({ shopOpen: true }); this.root.style.display = 'block'; this.render(); }
  hide(): void { if (!this.visible) return; this.visible = false; this.store.update({ shopOpen: false }); this.root.style.display = 'none'; }

  private render(): void {
    this.root.innerHTML = '';
    const s = this.store.state;

    // Header
    const h = document.createElement('div');
    Object.assign(h.style, { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' });
    h.innerHTML = `<h2 style="font-size:24px;font-weight:800;color:#fff;margin:0">Shop</h2><div style="font-size:16px;font-weight:700;color:#ffd700;background:rgba(255,215,0,0.1);padding:6px 14px;border-radius:10px">${s.coins.toLocaleString()} coins</div>`;
    const close = document.createElement('button');
    Object.assign(close.style, { background: 'none', border: 'none', fontSize: '24px', cursor: 'pointer', color: '#fff', padding: '4px 8px' });
    close.textContent = '\u00d7';
    close.addEventListener('pointerdown', () => this.hide());
    h.appendChild(close);
    this.root.appendChild(h);

    // Block sets
    this.addGrid('Block Sets', BLOCK_SETS.map(b => ({
      id: b.id, name: b.name, cost: b.cost, color: b.color,
      owned: s.unlockedBlockSets.includes(b.id), selected: s.selectedBlockSet === b.id,
      onBuy: () => { if (s.coins >= b.cost && !s.unlockedBlockSets.includes(b.id)) { this.store.update({ coins: s.coins - b.cost, unlockedBlockSets: [...s.unlockedBlockSets, b.id], selectedBlockSet: b.id }); this.render(); } },
      onSelect: () => { this.store.update({ selectedBlockSet: b.id }); this.render(); },
    })));

    // Themes
    this.addGrid('Themes', THEMES.map(t => ({
      id: t.id, name: t.name, cost: t.cost, color: t.bgColor,
      owned: s.unlockedThemes.includes(t.id), selected: s.selectedTheme === t.id,
      onBuy: () => { if (s.coins >= t.cost && !s.unlockedThemes.includes(t.id)) { this.store.update({ coins: s.coins - t.cost, unlockedThemes: [...s.unlockedThemes, t.id], selectedTheme: t.id }); this.render(); } },
      onSelect: () => { this.store.update({ selectedTheme: t.id }); this.render(); },
    })));

    // Upgrades
    const uSec = document.createElement('div');
    uSec.style.marginBottom = '24px';
    uSec.innerHTML = '<h3 style="font-size:16px;font-weight:700;color:#fff;margin-bottom:12px;text-transform:uppercase;letter-spacing:1px">Upgrades</h3>';
    const ups = [
      { key: 'stabilityLevel' as const, name: 'Stability', desc: '+8% wobble damping' },
      { key: 'precisionLevel' as const, name: 'Precision', desc: '-7% drop speed' },
      { key: 'multiplierLevel' as const, name: 'Multiplier', desc: '+7% faster combo' },
    ];
    for (const u of ups) {
      const lv = s[u.key]; const maxed = lv >= CONFIG.upgradeMaxLevel; const cost = maxed ? 0 : getUpgradeCost(lv);
      const row = document.createElement('div');
      Object.assign(row.style, { display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: 'rgba(255,255,255,0.04)', borderRadius: '12px', padding: '12px 14px', marginBottom: '8px' });
      row.innerHTML = `<div><div style="font-size:14px;font-weight:700;color:#fff">${u.name} (Lv ${lv}/${CONFIG.upgradeMaxLevel})</div><div style="font-size:12px;color:rgba(255,255,255,0.5)">${u.desc}</div></div>`;
      if (maxed) { row.innerHTML += '<div style="font-size:12px;font-weight:700;color:#a78bfa">MAX</div>'; }
      else {
        const btn = document.createElement('button');
        Object.assign(btn.style, { background: s.coins >= cost ? 'linear-gradient(135deg, #a78bfa, #f472b6)' : '#555', border: 'none', borderRadius: '8px', padding: '6px 12px', fontSize: '12px', fontWeight: '700', color: '#fff', cursor: 'pointer' });
        btn.textContent = `${cost} coins`;
        btn.addEventListener('pointerdown', () => { if (s.coins >= cost) { this.store.update({ coins: s.coins - cost, [u.key]: lv + 1 }); this.render(); } });
        row.appendChild(btn);
      }
      uSec.appendChild(row);
    }
    this.root.appendChild(uSec);
  }

  private addGrid(title: string, items: { id: string; name: string; cost: number; color: number; owned: boolean; selected: boolean; onBuy: () => void; onSelect: () => void }[]): void {
    const sec = document.createElement('div');
    sec.style.marginBottom = '24px';
    sec.innerHTML = `<h3 style="font-size:16px;font-weight:700;color:#fff;margin-bottom:12px;text-transform:uppercase;letter-spacing:1px">${title}</h3>`;
    const grid = document.createElement('div');
    Object.assign(grid.style, { display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(130px, 1fr))', gap: '10px' });
    for (const item of items) {
      const card = document.createElement('div');
      Object.assign(card.style, {
        background: item.selected ? 'rgba(167,139,250,0.15)' : 'rgba(255,255,255,0.04)',
        border: item.selected ? '2px solid #a78bfa' : '2px solid rgba(255,255,255,0.06)',
        borderRadius: '14px', padding: '12px', textAlign: 'center', cursor: 'pointer',
      });
      const hex = `#${item.color.toString(16).padStart(6, '0')}`;
      card.innerHTML = `<div style="width:36px;height:36px;border-radius:8px;background:${hex};margin:0 auto 8px"></div><div style="font-size:13px;font-weight:700;color:#fff;margin-bottom:4px">${item.name}</div>`;
      if (item.owned) {
        if (item.selected) card.innerHTML += '<div style="font-size:11px;font-weight:700;color:#a78bfa">Equipped</div>';
        else { card.addEventListener('pointerdown', item.onSelect); card.innerHTML += '<div style="font-size:11px;color:rgba(255,255,255,0.4)">Select</div>'; }
      } else {
        const btn = document.createElement('button');
        Object.assign(btn.style, { background: this.store.state.coins >= item.cost ? 'linear-gradient(135deg, #a78bfa, #f472b6)' : '#555', border: 'none', borderRadius: '8px', padding: '4px 10px', fontSize: '12px', fontWeight: '700', color: '#fff', cursor: 'pointer' });
        btn.textContent = `${item.cost} coins`;
        btn.addEventListener('pointerdown', (e) => { e.stopPropagation(); item.onBuy(); });
        card.appendChild(btn);
      }
      grid.appendChild(card);
    }
    sec.appendChild(grid);
    this.root.appendChild(sec);
  }
}
