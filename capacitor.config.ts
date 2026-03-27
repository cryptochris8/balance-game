import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.athletedomains.stackbalance',
  appName: 'Stack It',
  webDir: 'dist',
  server: { androidScheme: 'https' },
  ios: {
    contentInset: 'automatic',
    preferredContentMode: 'mobile',
    scheme: 'Stack It',
  },
  plugins: {
    SplashScreen: {
      launchAutoHide: true,
      launchShowDuration: 1000,
      backgroundColor: '#1a1a3e',
      showSpinner: false,
    },
    StatusBar: { style: 'LIGHT', backgroundColor: '#1a1a3e' },
    Haptics: {},
  },
};

export default config;
