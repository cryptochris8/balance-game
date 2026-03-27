export interface ThemeConfig {
  id: string;
  name: string;
  bgColor: number;
  platformColor: number;
  cost: number;
}

export const THEMES: ThemeConfig[] = [
  { id: 'default', name: 'Night Sky', bgColor: 0x1a1a3e, platformColor: 0x333355, cost: 0 },
  { id: 'sunset', name: 'Sunset', bgColor: 0x2d1b3d, platformColor: 0x443355, cost: 500 },
  { id: 'arctic', name: 'Arctic', bgColor: 0x1a2a3a, platformColor: 0x334455, cost: 800 },
  { id: 'candy', name: 'Candy Land', bgColor: 0x2a1a3a, platformColor: 0x553366, cost: 1500 },
  { id: 'minimal', name: 'Minimal White', bgColor: 0xf0f0f5, platformColor: 0xddddee, cost: 2500 },
];

export function getTheme(id: string): ThemeConfig {
  return THEMES.find(t => t.id === id) ?? THEMES[0];
}
