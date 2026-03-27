import { Capacitor } from '@capacitor/core';
import { StatusBar, Style } from '@capacitor/status-bar';
import { SplashScreen } from '@capacitor/splash-screen';

export async function initNative(): Promise<void> {
  if (!Capacitor.isNativePlatform()) return;
  try { await StatusBar.setStyle({ style: Style.Light }); await StatusBar.setBackgroundColor({ color: '#1a1a3e' }); } catch {}
  try { await SplashScreen.hide(); } catch {}
}
