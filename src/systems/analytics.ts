const KEY = 'stack-balance-analytics';
function today(): string { return new Date().toISOString().slice(0, 10); }

export class GameAnalytics {
  private data: { firstPlayDate: string; totalSessions: number; totalDrops: number; totalCoinsEarned: number; longestStreak: number; bestHeight: number; sessionLengths: number[]; retentionDays: string[] };
  private sessionStart: number;

  constructor() {
    this.sessionStart = Date.now();
    try { const r = localStorage.getItem(KEY); this.data = r ? JSON.parse(r) : this.defaults(); } catch { this.data = this.defaults(); }
    this.data.totalSessions++;
    const d = today();
    if (!this.data.retentionDays.includes(d)) { this.data.retentionDays.push(d); if (this.data.retentionDays.length > 90) this.data.retentionDays = this.data.retentionDays.slice(-90); }
    this.save();
  }

  private defaults() { return { firstPlayDate: today(), totalSessions: 0, totalDrops: 0, totalCoinsEarned: 0, longestStreak: 0, bestHeight: 0, sessionLengths: [] as number[], retentionDays: [] as string[] }; }
  private save() { try { localStorage.setItem(KEY, JSON.stringify(this.data)); } catch {} }

  recordDrop() { this.data.totalDrops++; }
  recordCoins(n: number) { this.data.totalCoinsEarned += n; }
  recordStreak(s: number) { if (s > this.data.longestStreak) this.data.longestStreak = s; }
  recordHeight(h: number) { if (h > this.data.bestHeight) this.data.bestHeight = h; }

  endSession() {
    const dur = Math.round((Date.now() - this.sessionStart) / 1000);
    this.data.sessionLengths.push(dur);
    if (this.data.sessionLengths.length > 30) this.data.sessionLengths = this.data.sessionLengths.slice(-30);
    this.save();
  }

  getStats() {
    const l = this.data.sessionLengths;
    return { ...this.data, daysPlayed: this.data.retentionDays.length, avgSessionSec: l.length > 0 ? Math.round(l.reduce((a, b) => a + b, 0) / l.length) : 0 };
  }
}
