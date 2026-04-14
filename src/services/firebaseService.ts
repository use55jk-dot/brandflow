import { db, storage, auth } from '../lib/firebase';
import { collection, doc, setDoc, getDoc, updateDoc, serverTimestamp } from 'firebase/firestore';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';

enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId: string | undefined;
    email: string | undefined;
    emailVerified: boolean | undefined;
    isAnonymous: boolean | undefined;
    tenantId: string | undefined;
    providerInfo: {
      providerId: string;
      displayName: string | null;
      email: string | null;
      photoUrl: string | null;
    }[];
  }
}

function handleFirestoreError(error: unknown, operationType: OperationType, path: string | null) {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email || undefined,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
      tenantId: auth.currentUser?.tenantId || undefined,
      providerInfo: auth.currentUser?.providerData.map(provider => ({
        providerId: provider.providerId,
        displayName: provider.displayName,
        email: provider.email,
        photoUrl: provider.photoURL
      })) || []
    },
    operationType,
    path
  }
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

export interface BrandDNAData {
  colors: {
    primary: string;
    secondary: string;
  };
  typography: {
    primaryHeadline: string;
    bodyCopy: string;
  };
  persona: {
    description: string;
    tags: string[];
  };
  metrics: {
    colorAccuracy: number;
    typeClassification: number;
    personaDepth: number;
  };
  visualRhythm: string;
  logoFound: boolean;
}

export interface UserData {
  uid: string;
  email: string;
  brand_profile?: BrandDNAData;
}

export interface AssetData {
  id: string;
  userId: string;
  type: 'generated' | 'uploaded';
  url: string;
  tags?: string[];
  timestamp: string;
}

export const saveUserProfile = async (uid: string, email: string) => {
  const userRef = doc(db, 'users', uid);
  try {
    const userSnap = await getDoc(userRef);
    if (!userSnap.exists()) {
      await setDoc(userRef, {
        uid,
        email,
      });
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `users/${uid}`);
  }
};

export const updateBrandProfile = async (uid: string, profile: BrandDNAData) => {
  const userRef = doc(db, 'users', uid);
  try {
    await updateDoc(userRef, {
      brand_profile: profile
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `users/${uid}`);
  }
};

export const getBrandProfile = async (uid: string): Promise<BrandDNAData | null> => {
  const userRef = doc(db, 'users', uid);
  try {
    const userSnap = await getDoc(userRef);
    if (userSnap.exists()) {
      return userSnap.data().brand_profile as BrandDNAData;
    }
    return null;
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, `users/${uid}`);
    return null;
  }
};

import { query, where, getDocs } from 'firebase/firestore';

export const getUserAssets = async (uid: string): Promise<AssetData[]> => {
  const assetsRef = collection(db, 'assets');
  const q = query(assetsRef, where("userId", "==", uid));
  try {
    const querySnapshot = await getDocs(q);
    const assets: AssetData[] = [];
    querySnapshot.forEach((doc) => {
      assets.push(doc.data() as AssetData);
    });
    return assets.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, `assets`);
    throw error;
  }
};

export const uploadAsset = async (file: File, type: 'generated' | 'uploaded', tags: string[] = []): Promise<AssetData> => {
  if (!auth.currentUser) throw new Error("User not authenticated");
  
  const uid = auth.currentUser.uid;
  const assetId = crypto.randomUUID();
  const storageRef = ref(storage, `assets/${uid}/${assetId}_${file.name}`);
  
  try {
    const uploadPromise = uploadBytes(storageRef, file);
    const timeoutPromise = new Promise<never>((_, reject) => 
      setTimeout(() => reject(new Error("Upload timed out after 30 seconds. This usually means Firebase Storage is not enabled in your Firebase project.")), 30000)
    );
    await Promise.race([uploadPromise, timeoutPromise]);
  } catch (error: any) {
    console.error("Storage upload failed:", error);
    throw new Error(error.message || String(error));
  }
  
  const url = await getDownloadURL(storageRef);
  
  const assetData: AssetData = {
    id: assetId,
    userId: uid,
    type,
    url,
    tags,
    timestamp: new Date().toISOString()
  };
  
  try {
    await setDoc(doc(db, 'assets', assetId), assetData);
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `assets/${assetId}`);
  }
  
  return assetData;
};
