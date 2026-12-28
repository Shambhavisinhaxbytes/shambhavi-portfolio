# Portfolio (stage 1: API)
1. Create a free MongoDB Atlas cluster and a Cloudinary account.
2. In Cloudinary, Settings > Security, allow delivery of PDF files.
3. `cd server && npm install`, copy `.env.example` to `.env`, fill it in.
4. `npm run create-admin`, then remove ADMIN_PASSWORD from `.env`.
5. `npm start`

## API
- GET /api/public: published content
- POST /api/auth/login {email, password}
- Login required: GET /api/admin/me, POST /api/admin/logout, GET|PUT /api/admin/profile
- GET|POST /api/admin/:type, PUT|DELETE /api/admin/:type/:id, PUT /api/admin/:type/reorder {ids}
  (:type = education, skills, projects, certificates, experience)
- POST /api/admin/upload/:slot[/:id] (form field `file`; slot = photo, background, resume, certificate, screenshot)
- DELETE /api/admin/projects/:id/screenshots/:shot

## Run the website locally
Keep the API running, then in a second terminal: `cd client && npm install && npm run dev`.
Site: http://localhost:5173  Admin: http://localhost:5173/admin/login

## Upload to GitHub
Create an empty repository, then in the project folder:
`git init && git add . && git commit -m "Portfolio" && git branch -M main && git remote add origin YOUR_REPO_URL && git push -u origin main`
Check that no `.env` file is listed before pushing.

## Deploy
1. Atlas: create a database user, allow network access for your backend (0.0.0.0/0 on free hosts, with a strong password), copy the connection string.
2. Render: New Web Service, root `server`, build `npm install`, start `npm start`. Add MONGODB_URI, JWT_SECRET, CLOUDINARY_URL, NODE_ENV=production.
3. Run `npm run create-admin` once on your computer with the same MONGODB_URI.
4. Put your Render address in `client/vercel.json`, commit and push.
5. Vercel: import the repository, root `client`, framework Vite.
Your site is the Vercel URL; admin is that URL plus /admin/login.

## After deploying, check
Login and logout; add, draft, publish, unpublish, delete; reload to confirm saving; upload and open resume and certificate PDFs; open the site on a phone.
