import { Platform } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { getApp, getApps, initializeApp, type FirebaseApp } from 'firebase/app';
import * as FirebaseAuth from 'firebase/auth';
import { getFirestore, type Firestore } from 'firebase/firestore';

export const firebaseConfig = {
  apiKey: process.env.EXPO_PUBLIC_FIREBASE_API_KEY ?? '',
  authDomain: process.env.EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN ?? '',
  projectId: process.env.EXPO_PUBLIC_FIREBASE_PROJECT_ID ?? '',
  storageBucket: process.env.EXPO_PUBLIC_FIREBASE_STORAGE_BUCKET ?? '',
  messagingSenderId: process.env.EXPO_PUBLIC_FIREBASE_MESSAGING_SENDER_ID ?? '',
  appId: process.env.EXPO_PUBLIC_FIREBASE_APP_ID ?? '',
};

/**
 * True when all required Firebase environment variables are provided
 * and are not placeholder template strings.
 */
export const isFirebaseConfigured: boolean = Boolean(
  firebaseConfig.apiKey &&
    firebaseConfig.projectId &&
    firebaseConfig.appId &&
    !firebaseConfig.apiKey.includes('YOUR_') &&
    !firebaseConfig.projectId.includes('YOUR_')
);

let cachedApp: FirebaseApp | null = null;
let cachedAuth: FirebaseAuth.Auth | null = null;
let cachedDb: Firestore | null = null;

function ensureApp(): FirebaseApp {
  if (!isFirebaseConfigured) {
    throw new Error('Firebase is not configured.');
  }
  if (cachedApp) return cachedApp;
  cachedApp = getApps().length > 0 ? getApp() : initializeApp(firebaseConfig);
  return cachedApp;
}

export function getFirebaseAuth(): FirebaseAuth.Auth {
  if (cachedAuth) return cachedAuth;
  const app = ensureApp();

  if (Platform.OS === 'web') {
    cachedAuth = FirebaseAuth.getAuth(app);
    return cachedAuth;
  }

  try {
    // getReactNativePersistence exists in the React Native Firebase bundle.
    const maybeGetRNPersistence = (
      FirebaseAuth as unknown as {
        getReactNativePersistence?: (
          storage: typeof AsyncStorage
        ) => FirebaseAuth.Persistence;
      }
    ).getReactNativePersistence;

    if (typeof maybeGetRNPersistence === 'function') {
      cachedAuth = FirebaseAuth.initializeAuth(app, {
        persistence: maybeGetRNPersistence(AsyncStorage),
      });
    } else {
      cachedAuth = FirebaseAuth.getAuth(app);
    }
  } catch {
    // Auth may already be initialized across Fast Refresh cycles.
    cachedAuth = FirebaseAuth.getAuth(app);
  }

  return cachedAuth;
}

export function getFirebaseDb(): Firestore {
  if (cachedDb) return cachedDb;
  const app = ensureApp();
  cachedDb = getFirestore(app);
  return cachedDb;
}
