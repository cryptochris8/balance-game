import { Haptics, ImpactStyle, NotificationType } from '@capacitor/haptics';

export class HapticsSystem {
  private enabled = localStorage.getItem('stack-balance-haptics') !== 'off';
  async impact(power?: number): Promise<void> {
    if (!this.enabled) return;
    try {
      let style = ImpactStyle.Medium;
      if (power !== undefined) { if (power < 0.3) style = ImpactStyle.Light; else if (power > 0.7) style = ImpactStyle.Heavy; }
      await Haptics.impact({ style });
    } catch {}
  }
  async tap(): Promise<void> { if (!this.enabled) return; try { await Haptics.impact({ style: ImpactStyle.Light }); } catch {} }
  async notifySuccess(): Promise<void> { if (!this.enabled) return; try { await Haptics.notification({ type: NotificationType.Success }); } catch {} }
  async notifyError(): Promise<void> { if (!this.enabled) return; try { await Haptics.notification({ type: NotificationType.Error }); } catch {} }
  setEnabled(enabled: boolean): void { this.enabled = enabled; localStorage.setItem('stack-balance-haptics', enabled ? 'on' : 'off'); }
}
