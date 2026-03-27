const KEY = 'stack-balance-tutorial-done';

export class Tutorial {
  private dismissed = false;
  constructor(container: HTMLElement, onDismiss: () => void) {
    const ov = document.createElement('div');
    Object.assign(ov.style, {
      position: 'absolute', inset: '0', zIndex: '500', background: 'rgba(26,26,62,0.92)',
      display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
      fontFamily: '-apple-system, sans-serif', userSelect: 'none', WebkitUserSelect: 'none', transition: 'opacity 0.4s',
    });
    ov.innerHTML = `
      <div style="font-size:72px;animation:tutBounce 1s ease-in-out infinite;margin-bottom:24px">\u{1F447}</div>
      <div style="font-size:32px;font-weight:900;color:#fff;letter-spacing:2px;margin-bottom:12px">TAP TO DROP!</div>
      <div style="font-size:16px;color:rgba(255,255,255,0.6);margin-bottom:32px">Stack blocks as high as you can</div>
      <div style="display:flex;flex-direction:column;gap:8px;align-items:center">
        <div style="font-size:14px;color:rgba(255,255,255,0.4)">Time your drop for perfect placement</div>
        <div style="font-size:14px;color:rgba(255,255,255,0.4)">Wobble too much and the tower collapses!</div>
      </div>
      <div style="font-size:14px;color:rgba(255,255,255,0.3);margin-top:40px;animation:tutPulse 2s ease-in-out infinite">Tap anywhere to start</div>
      <style>
        @keyframes tutBounce { 0%,100% { transform: translateY(0); } 50% { transform: translateY(-20px); } }
        @keyframes tutPulse { 0%,100% { opacity: 0.3; } 50% { opacity: 1; } }
      </style>
    `;
    ov.addEventListener('pointerdown', (e) => {
      e.stopPropagation();
      if (this.dismissed) return;
      this.dismissed = true;
      ov.style.opacity = '0';
      setTimeout(() => { ov.remove(); onDismiss(); }, 400);
      Tutorial.markDone();
    });
    container.appendChild(ov);
  }
  static shouldShow(): boolean { return !localStorage.getItem(KEY); }
  static markDone(): void { try { localStorage.setItem(KEY, '1'); } catch {} }
}
