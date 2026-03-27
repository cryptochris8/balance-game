import { registerPlugin } from '@capacitor/core';

interface StoreKitPluginInterface {
  loadProducts(): Promise<{ products: Array<{ id: string; displayName: string; description: string; price: string; displayPrice: string }> }>;
  purchase(options: { productId: string }): Promise<{ success: boolean; productId?: string; cancelled?: boolean; pending?: boolean }>;
  restorePurchases(): Promise<{ entitlements: string[] }>;
  checkEntitlements(): Promise<{ entitlements: string[] }>;
}

const StoreKit = registerPlugin<StoreKitPluginInterface>('StoreKit');

export const PRODUCT_IDS = {
  removeAds: 'com.athletedomains.stackbalance.removeads',
  starterPack: 'com.athletedomains.stackbalance.starterpack',
} as const;

export interface ProductInfo { id: string; displayName: string; description: string; price: string; displayPrice: string; }

export class StoreKitManager {
  private products: Map<string, ProductInfo> = new Map();
  private isNative = false;
  private loaded = false;

  async init(): Promise<void> {
    try { const { Capacitor } = await import('@capacitor/core'); this.isNative = Capacitor.isNativePlatform(); } catch { this.isNative = false; }
    if (!this.isNative) return;
    try { const r = await StoreKit.loadProducts(); for (const p of r.products) this.products.set(p.id, p); this.loaded = true; } catch (e) { console.warn('[StoreKit] Load failed:', e); }
  }

  getProduct(id: string): ProductInfo | null { return this.products.get(id) ?? null; }
  getDisplayPrice(id: string): string | null { return this.products.get(id)?.displayPrice ?? null; }
  isAvailable(): boolean { return this.isNative && this.loaded; }
  async purchase(productId: string): Promise<boolean> { if (!this.isNative) return false; try { return (await StoreKit.purchase({ productId })).success === true; } catch { return false; } }
  async restorePurchases(): Promise<string[]> { if (!this.isNative) return []; try { return (await StoreKit.restorePurchases()).entitlements; } catch { return []; } }
  async checkEntitlements(): Promise<string[]> { if (!this.isNative) return []; try { return (await StoreKit.checkEntitlements()).entitlements; } catch { return []; } }
}
