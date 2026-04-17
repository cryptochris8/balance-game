export interface ThemeConfig {
  id: string;
  name: string;
  bgColor: number;
  platformColor: number;
  skyboxPath: string;
  cost: number;
}

export const THEMES: ThemeConfig[] = [
  { id: 'default', name: 'Night Sky', bgColor: 0x1a1a3e, platformColor: 0x333355, skyboxPath: '/skybox/night-sky.jpg', cost: 0 },
  { id: 'sunset', name: 'Sunset', bgColor: 0x2d1b3d, platformColor: 0x443355, skyboxPath: '/skybox/sunset.jpg', cost: 500 },
  { id: 'arctic', name: 'Arctic', bgColor: 0x1a2a3a, platformColor: 0x334455, skyboxPath: '/skybox/arctic.jpg', cost: 800 },
  { id: 'candy', name: 'Candy Land', bgColor: 0x2a1a3a, platformColor: 0x553366, skyboxPath: '/skybox/candy-land.jpg', cost: 1500 },
];

export function getTheme(id: string): ThemeConfig {
  return THEMES.find(t => t.id === id) ?? THEMES[0];
}
