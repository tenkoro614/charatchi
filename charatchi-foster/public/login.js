// Google login through Firebase Authentication (loaded from Google's CDN only when login is enabled).
let firebase = null;

async function load(config) {
  if (firebase) return firebase;
  const base = `https://www.gstatic.com/firebasejs/${config.sdkVersion}`;
  let appMod, authMod;
  try {
    [appMod, authMod] = await Promise.all([import(`${base}/firebase-app.js`), import(`${base}/firebase-auth.js`)]);
  } catch {
    throw Object.assign(new Error("Firebase could not be loaded"), { code: "login/unavailable" });
  }
  const app = appMod.initializeApp({
    apiKey: config.apiKey,
    authDomain: config.authDomain,
    projectId: config.projectId,
    ...(config.appId ? { appId: config.appId } : {}),
  });
  const auth = authMod.getAuth(app);
  firebase = { auth, authMod };
  return firebase;
}

/** Opens the Google sign-in popup and returns a fresh Firebase ID token. */
export async function signInWithGoogle(config) {
  const { auth, authMod } = await load(config);
  const provider = new authMod.GoogleAuthProvider();
  provider.setCustomParameters({ prompt: "select_account" });
  const result = await authMod.signInWithPopup(auth, provider);
  return result.user.getIdToken(true);
}

export async function signOutGoogle(config) {
  try {
    const { auth, authMod } = await load(config);
    await authMod.signOut(auth);
  } catch {
    /* the server session is what matters */
  }
}

export async function preloadFirebase(config) {
  try {
    await load(config);
    return true;
  } catch {
    return false;
  }
}
