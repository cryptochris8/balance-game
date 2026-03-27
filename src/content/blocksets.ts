export interface BlockSetConfig {
  id: string;
  name: string;
  color: number;
  edgeColor: number;
  cost: number;
  roughness: number;
  metalness: number;
}

export const BLOCK_SETS: BlockSetConfig[] = [
  { id: 'wood', name: 'Wooden Blocks', color: 0xc9a96e, edgeColor: 0xa88644, cost: 0, roughness: 0.7, metalness: 0.0 },
  { id: 'stone', name: 'Rounded Stone', color: 0x8899aa, edgeColor: 0x667788, cost: 300, roughness: 0.8, metalness: 0.1 },
  { id: 'pastel', name: 'Soft Pastels', color: 0xffb3c6, edgeColor: 0xff8fab, cost: 600, roughness: 0.4, metalness: 0.0 },
  { id: 'neon', name: 'Neon Stack', color: 0x00ff88, edgeColor: 0x00cc66, cost: 1200, roughness: 0.2, metalness: 0.3 },
  { id: 'marble', name: 'Marble Tower', color: 0xeeeef4, edgeColor: 0xccccdd, cost: 2000, roughness: 0.3, metalness: 0.15 },
  { id: 'glass', name: 'Glass Prisms', color: 0xaaddff, edgeColor: 0x88bbdd, cost: 3000, roughness: 0.1, metalness: 0.4 },
];

export function getBlockSet(id: string): BlockSetConfig {
  return BLOCK_SETS.find(b => b.id === id) ?? BLOCK_SETS[0];
}
