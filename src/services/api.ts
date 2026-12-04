import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  updateProfile,
  type User,
} from 'firebase/auth';
import {
  addDoc,
  arrayRemove,
  arrayUnion,
  collection,
  doc,
  getDoc,
  getDocs,
  query,
  setDoc,
  where,
  type DocumentSnapshot,
} from 'firebase/firestore';

import { DEFAULT_IMAGE_FRAME, type ImageFrame } from '@/constants/imageFrames';
import { auth, db } from '@/firebase';
import type { Image } from '@/types/images';

const CLOUD_NAME = import.meta.env.VITE_CLOUDINARY_CLOUD_NAME;
const UPLOAD_PRESET = import.meta.env.VITE_CLOUDINARY_UPLOAD_PRESET;
const CLOUDINARY_URL = `https://api.cloudinary.com/v1_1/${CLOUD_NAME}/image/upload`;
const IMAGES_COLLECTION = 'images';
const USERS_COLLECTION = 'users';

/* ------------------------------- Cloudinary ------------------------------ */

export async function uploadImage(file: File): Promise<string> {
  if (!file) {
    throw new Error('No file provided for upload.');
  }

  const formData = new FormData();
  formData.append('file', file);
  formData.append('upload_preset', UPLOAD_PRESET);

  const response = await fetch(CLOUDINARY_URL, {
    method: 'POST',
    body: formData,
  });

  if (!response.ok) {
    throw new Error(`Image upload failed with status: ${response.status}`);
  }

  const data = await response.json();
  return data.secure_url;
}

/* --------------------------------- Images -------------------------------- */

function toImage(snapshot: DocumentSnapshot): Image {
  return {
    id: snapshot.id,
    ...(snapshot.data() as Omit<Image, 'id'>),
  };
}

function sortByNewest(images: Image[]): Image[] {
  return images.sort((a, b) => b.date - a.date);
}

export async function getImages(): Promise<Image[]> {
  const snapshot = await getDocs(collection(db, IMAGES_COLLECTION));
  return sortByNewest(snapshot.docs.map(toImage));
}

export async function getImagesByUser(userId: string): Promise<Image[]> {
  const snapshot = await getDocs(query(collection(db, IMAGES_COLLECTION), where('userId', '==', userId)));
  return sortByNewest(snapshot.docs.map(toImage));
}

export async function getImage(id: string): Promise<Image | null> {
  const snapshot = await getDoc(doc(db, IMAGES_COLLECTION, id));
  return snapshot.exists() ? toImage(snapshot) : null;
}

export interface NewImage {
  titre: string;
  description?: string;
  image: File;
  frame?: ImageFrame;
}

export async function createImage({
  titre,
  description = '',
  image,
  frame = DEFAULT_IMAGE_FRAME,
}: NewImage): Promise<string> {
  const user = auth.currentUser;
  if (!user) {
    throw new Error('Vous devez être connecté');
  }

  const imageUrl = await uploadImage(image);
  const reference = await addDoc(collection(db, IMAGES_COLLECTION), {
    titre,
    description,
    userId: user.uid,
    imageUrl,
    auteur: user.email ?? '',
    date: Date.now(),
    isFavorite: false,
    frame,
  });

  return reference.id;
}

/* -------------------------------- Favoris -------------------------------- */

function readFavoriteIds(snapshot: DocumentSnapshot): string[] | null {
  const data = snapshot.data();
  if (!data || !Array.isArray(data.favoriteImageIds)) return null;

  return [...new Set(data.favoriteImageIds.filter((id): id is string => typeof id === 'string' && id.length > 0))];
}

export async function getUserFavoriteIds(userId: string): Promise<string[]> {
  const reference = doc(db, USERS_COLLECTION, userId);
  const snapshot = await getDoc(reference);
  const stored = snapshot.exists() ? readFavoriteIds(snapshot) : null;

  if (stored) return stored;

  // Migration douce des anciens favoris enregistrés directement sur les images.
  const legacy = await getDocs(query(collection(db, IMAGES_COLLECTION), where('userId', '==', userId)));
  const migrated = [...new Set(legacy.docs.filter((item) => item.data().isFavorite === true).map((item) => item.id))];

  await setDoc(reference, { favoriteImageIds: migrated }, { merge: true });
  return migrated;
}

export async function toggleFavorite(userId: string, imageId: string): Promise<boolean> {
  const favorites = await getUserFavoriteIds(userId);
  const isFavorite = !favorites.includes(imageId);

  await setDoc(
    doc(db, USERS_COLLECTION, userId),
    { favoriteImageIds: isFavorite ? arrayUnion(imageId) : arrayRemove(imageId) },
    { merge: true },
  );

  return isFavorite;
}

export async function getFavoriteImages(userId: string): Promise<Image[]> {
  const favorites = await getUserFavoriteIds(userId);
  if (favorites.length === 0) return [];

  const snapshots = await Promise.all(favorites.map((imageId) => getDoc(doc(db, IMAGES_COLLECTION, imageId))));

  return sortByNewest(snapshots.filter((snapshot) => snapshot.exists()).map(toImage));
}

/* ---------------------------------- Auth --------------------------------- */

export interface UserInfo {
  uid: string;
  email: string;
  displayName: string;
  photoURL: string | null;
  creationTime: string | null;
}

function toUserInfo(user: User): UserInfo {
  return {
    uid: user.uid,
    email: user.email ?? 'Inconnu',
    displayName: user.displayName || user.email?.split('@')[0] || 'Utilisateur',
    photoURL: user.photoURL ?? null,
    creationTime: user.metadata.creationTime ?? null,
  };
}

export function getCurrentUser(): User | null {
  return auth.currentUser;
}

export function getCurrentUserInfo(): UserInfo | null {
  return auth.currentUser ? toUserInfo(auth.currentUser) : null;
}

export async function reloadCurrentUserInfo(): Promise<UserInfo | null> {
  const user = auth.currentUser;
  if (!user) return null;

  await user.reload();
  return toUserInfo(user);
}

async function ensureUserDocument(user: User): Promise<void> {
  const reference = doc(db, USERS_COLLECTION, user.uid);
  const snapshot = await getDoc(reference);

  if (snapshot.exists()) return;

  await setDoc(reference, {
    email: user.email ?? '',
    displayName: user.displayName || user.email?.split('@')[0] || 'Utilisateur',
    photoURL: user.photoURL ?? null,
    createdAt: Date.now(),
    favoriteImageIds: [],
  });
}

export async function login(email: string, password: string): Promise<void> {
  const credential = await signInWithEmailAndPassword(auth, email, password);
  await ensureUserDocument(credential.user);
}

export async function register(email: string, password: string): Promise<void> {
  const credential = await createUserWithEmailAndPassword(auth, email, password);
  await ensureUserDocument(credential.user);
}

export async function logout(): Promise<void> {
  await signOut(auth);
}

export async function updateDisplayName(displayName: string): Promise<void> {
  const user = auth.currentUser;
  if (!user) {
    throw new Error('Vous devez être connecté');
  }

  await updateProfile(user, { displayName });

  try {
    await setDoc(doc(db, USERS_COLLECTION, user.uid), { displayName }, { merge: true });
  } catch (error) {
    // Le profil Firebase Auth reste la source de vérité pour l'affichage.
    console.warn('Impossible de synchroniser le nom dans Firestore:', error);
  }
}

export async function updateProfilePhoto(image: File): Promise<string> {
  const user = auth.currentUser;
  if (!user) {
    throw new Error('Vous devez être connecté');
  }

  const photoURL = await uploadImage(image);
  await updateProfile(user, { photoURL });

  try {
    await setDoc(doc(db, USERS_COLLECTION, user.uid), { photoURL }, { merge: true });
  } catch (error) {
    // Le profil Firebase Auth reste la source de vérité pour l'affichage.
    console.warn('Impossible de synchroniser la photo dans Firestore:', error);
  }

  return photoURL;
}

export function translateAuthError(code: string): string {
  switch (code) {
    case 'auth/invalid-credential':
      return 'Email ou mot de passe incorrect';
    case 'auth/invalid-email':
      return 'Adresse email invalide';
    case 'auth/weak-password':
      return 'Mot de passe trop court (6 caractères minimum)';
    case 'auth/email-already-in-use':
      return 'Cet email est déjà utilisé';
    case 'auth/network-request-failed':
      return 'Problème de connexion Internet';
    default:
      return 'Une erreur est survenue (' + code + ')';
  }
}
