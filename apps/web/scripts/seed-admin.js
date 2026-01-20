// apps/web/scripts/seed-admin.js

import dotenv from 'dotenv';
import { initializeApp } from 'firebase/app';
import { getAuth, createUserWithEmailAndPassword } from 'firebase/auth';
import { getFirestore, doc, setDoc } from 'firebase/firestore';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

// Load environment variables from .env.local
const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
dotenv.config({ path: join(__dirname, '..', '.env.local') });

async function seedAdmin() {
  // Initialize Firebase
  const firebaseConfig = {
    apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
    authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
    projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
    storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
    messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
    appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
  };

  const app = initializeApp(firebaseConfig);
  const auth = getAuth(app);
  const db = getFirestore(app);

  const email = 'admin@rises.com';
  const password = 'admin123';
  const role = 'super-admin';

  try {
    // Create user in Firebase Authentication
    const userCredential = await createUserWithEmailAndPassword(auth, email, password);
    const user = userCredential.user;
    console.log(`✓ Successfully created auth user: UID = ${user.uid}`);

    // Create document in Firestore in "users" collection
    const userDocRef = doc(db, 'users', user.uid);
    await setDoc(userDocRef, {
      email: user.email,
      role: role,
      createdAt: new Date().toISOString(),
    });
    console.log(`✓ Successfully created user document with role '${role}' in Firestore.`);
    console.log('\n✓ Admin user seeded successfully!');
  } catch (error) {
    console.error('✗ Error during seeding admin user:', error.message);
    if (error.code === 'auth/email-already-in-use') {
      console.log('ℹ User already exists in Firebase Auth.');
      console.log('ℹ If you need to update the Firestore document, please use Firebase Admin SDK or sign in and update manually.');
    }
    process.exit(1);
  }

  process.exit(0);
}

// Run the seeding script
seedAdmin();
