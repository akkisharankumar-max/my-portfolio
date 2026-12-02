# Sharankumar N Akki — Portfolio

A responsive static portfolio frontend and Express contact-form API.

## Project structure

- `frontend/` — GitHub Pages website
- `backend/` — Node.js / Express API for the contact form

## 1. Deploy the backend to Render

1. Push this project to a GitHub repository.
2. In Render, create **New → Web Service** and connect the repository.
3. Set **Root Directory** to `backend`.
4. Set **Build Command** to `npm install`.
5. Set **Start Command** to `npm start`.
6. Choose a Node runtime and create the service.
7. In Render → Environment, add:
   - `EMAIL_USER` = Gmail address that sends the messages
   - `EMAIL_PASS` = Google App Password (not your normal Gmail password)
   - `RECEIVER_EMAIL` = inbox where portfolio enquiries should arrive
   - `FRONTEND_URL` = `https://YOUR-GITHUB-USERNAME.github.io`
8. Save changes and redeploy.
9. Test `https://YOUR-RENDER-SERVICE.onrender.com/api/health`.
   It should return JSON with `"success": true`.

### Gmail App Password

Enable 2-Step Verification on the Google account, then create an App Password in Google Account security settings. Use that generated password as `EMAIL_PASS`. Do not put it in frontend files or commit it to GitHub.

## 2. Connect frontend to Render

Open `frontend/config.js` and replace the placeholder with the Render service URL (no `/api/contact` suffix):

```js
window.PORTFOLIO_CONFIG = {
  API_BASE_URL: "https://YOUR-RENDER-SERVICE.onrender.com"
};
```

Commit and push this change.

## 3. Publish frontend with GitHub Pages

Recommended simple setup:
1. In the GitHub repository, open **Settings → Pages**.
2. Under Build and deployment, select **Deploy from a branch**.
3. Select branch `main` and folder `/ (root)` if your repository root contains `index.html`.

If you keep the supplied folder structure, use GitHub Actions or move/copy the contents of `frontend/` to the repository root. Easiest option: publish the `frontend` folder using a GitHub Actions Pages workflow. Alternatively, make a separate repository for the frontend and place the contents of `frontend/` at its root.

For a straightforward two-repository deployment:
- Backend repository: upload the `backend/` contents to its root; deploy that repository on Render.
- Frontend repository: upload the `frontend/` contents to its root; enable GitHub Pages from `main` / root.

Set Render `FRONTEND_URL` to the exact origin shown by GitHub Pages, e.g. `https://username.github.io` (not the repository path). If using a custom domain, set that origin instead.

## 4. Run locally

Backend:
```bash
cd backend
npm install
```
Copy `.env.example` to `.env`, fill in your Gmail settings and set:
`FRONTEND_URL=http://127.0.0.1:5500,http://localhost:5500`

Then run:
```bash
npm start
```

Open the frontend with VS Code Live Server. Update `frontend/config.js` temporarily to:
```js
window.PORTFOLIO_CONFIG = { API_BASE_URL: "http://localhost:5000" };
```

## Important

- Do not commit `.env`, Gmail App Passwords, or other secrets.
- The contact form works only after the Render URL and environment variables are configured.
- Free Render services may take a little time to wake up after inactivity.
- Replace the example GitHub and LinkedIn profile links, email address, project descriptions, and skill levels with your real details before publishing.
