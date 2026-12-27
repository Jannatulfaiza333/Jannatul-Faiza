# Talkzy — Real-Time Chat App (HTML, CSS, JS + Firebase)

Pure **HTML, CSS, and JavaScript** conversational web app powered by Firebase Auth & Cloud Firestore. Ready to deploy directly on **GitHub Pages** with no build step.

## Files needed for GitHub Pages
- `index.html`
- `style.css`
- `app.js`

## Firebase Console Setup (`faiza-adcae`)
1. **Authentication** → **Sign-in method**: enable **Email/Password** and **Google**.
2. **Authentication** → **Settings** → **Authorized domains**: add your GitHub Pages domain (e.g. `yourusername.github.io`).
3. **Firestore Database**: create a database (Start in production mode or test mode).
4. **Firestore Database** → **Rules**: paste the rules from `firestore.rules` and click **Publish**.

## Hosting Live on GitHub Pages
1. Upload `index.html`, `style.css`, and `app.js` to your GitHub repository.
2. Go to **Settings** → **Pages**.
3. Under **Build and deployment**, select **Deploy from a branch** → `main` → `/ (root)` → **Save**.
4. Your site will be live at `https://yourusername.github.io/repository-name/`.
