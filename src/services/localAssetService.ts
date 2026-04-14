import { get, set, keys, del } from 'idb-keyval';
import { AssetData, BrandDNAData } from './firebaseService';

// We'll store assets in IndexedDB with the key prefix 'asset_'
const ASSET_PREFIX = 'asset_';
const BRAND_PREFIX = 'brand_';

export interface LocalBrand {
  id: string;
  name: string;
  dna: BrandDNAData;
  createdAt: string;
}

export const saveLocalAsset = async (file: File, type: 'generated' | 'uploaded', tags: string[] = [], userId: string, brandId?: string): Promise<AssetData> => {
  const assetId = crypto.randomUUID();
  
  // Convert file to base64 for local storage
  const base64Data = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => resolve(reader.result as string);
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });

  const assetData: AssetData & { brandId?: string } = {
    id: assetId,
    userId,
    type,
    url: base64Data, // Store the base64 data directly as the URL
    tags,
    timestamp: new Date().toISOString(),
    brandId
  };

  await set(`${ASSET_PREFIX}${assetId}`, assetData);
  return assetData;
};

export const getLocalAssets = async (userId: string, brandId?: string): Promise<(AssetData & { brandId?: string })[]> => {
  const allKeys = await keys();
  const assetKeys = allKeys.filter(k => typeof k === 'string' && k.startsWith(ASSET_PREFIX));
  
  const assets: (AssetData & { brandId?: string })[] = [];
  for (const key of assetKeys) {
    const asset = await get<AssetData & { brandId?: string }>(key as string);
    if (asset && asset.userId === userId) {
      if (!brandId || asset.brandId === brandId) {
        assets.push(asset);
      }
    }
  }
  
  return assets.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
};

export const deleteLocalAsset = async (assetId: string): Promise<void> => {
  await del(`${ASSET_PREFIX}${assetId}`);
};

// Brand Management
export const saveLocalBrand = async (userId: string, name: string, dna: BrandDNAData, brandId?: string): Promise<LocalBrand> => {
  const id = brandId || crypto.randomUUID();
  const brand: LocalBrand = {
    id,
    name,
    dna,
    createdAt: new Date().toISOString()
  };
  await set(`${BRAND_PREFIX}${userId}_${id}`, brand);
  return brand;
};

export const getLocalBrands = async (userId: string): Promise<LocalBrand[]> => {
  const allKeys = await keys();
  const prefix = `${BRAND_PREFIX}${userId}_`;
  const brandKeys = allKeys.filter(k => typeof k === 'string' && k.startsWith(prefix));
  
  const brands: LocalBrand[] = [];
  for (const key of brandKeys) {
    const brand = await get<LocalBrand>(key as string);
    if (brand) {
      brands.push(brand);
    }
  }
  
  return brands.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
};

export const deleteLocalBrand = async (userId: string, brandId: string): Promise<void> => {
  await del(`${BRAND_PREFIX}${userId}_${brandId}`);
};

