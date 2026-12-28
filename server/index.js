import 'dotenv/config';
import express from 'express';
import helmet from 'helmet';
import cookies from 'cookie-parser';
import rateLimit from 'express-rate-limit';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import multer from 'multer';
import mongoose from 'mongoose';
import { v2 as cloudinary } from 'cloudinary';
import { Admin, Profile, content } from './models.js';

const { JWT_SECRET, MONGODB_URI, PORT = 4000, NODE_ENV } = process.env;

let dbPromise;

async function connectDB() {
  if (!dbPromise) {
    dbPromise = mongoose.connect(MONGODB_URI).catch(error => {
      dbPromise = null;
      throw error;
    });
  }
  return dbPromise;
}
if (!JWT_SECRET || JWT_SECRET.length < 32) throw new Error('JWT_SECRET must be 32+ characters');
export const app = express();
app.set('trust proxy', 1);
app.use(helmet(), express.json({ limit: '200kb' }), cookies());
app.use(async (_req, _res, next) => {
  try {
    await connectDB();
    next();
  } catch (error) {
    console.error('MongoDB connection failed:', error.message);
    next(error);
  }
});
const cookie = { httpOnly: true, sameSite: 'strict', secure: NODE_ENV === 'production', path: '/api' };
const fail = (res, code, error) => res.status(code).json({ error });

// Public, read only: published items in visible sections
app.get('/api/public', async (_q, res) => {
  const profile = await Profile.findOne().lean();
  const out = { profile };
  for (const [key, M] of Object.entries(content))
    out[key] = profile?.sections?.[key] === false ? [] : await M.find({ published: true }).sort('order createdAt').lean();
  res.json(out);
});

app.post('/api/auth/login', rateLimit({ windowMs: 15 * 60000, limit: 8, skipSuccessfulRequests: true }), async (q, res) => {
  const { email, password } = q.body ?? {};
  if (typeof email !== 'string' || typeof password !== 'string') return fail(res, 400, 'Enter your email and password.');
  const a = await Admin.findOne({ email: email.toLowerCase().trim() });
  if (!a || !(await bcrypt.compare(password, a.hash))) return fail(res, 401, 'Email or password is incorrect.');
  res.cookie('session', jwt.sign({ id: a.id, v: a.version }, JWT_SECRET, { expiresIn: '8h' }), { ...cookie, maxAge: 8 * 3600000 }).json({ email: a.email });
});

// Everything under /api/admin requires a valid session
const admin = express.Router();
app.use('/api/admin', admin);
admin.use(async (q, res, next) => {
  try {
    const t = jwt.verify(q.cookies.session, JWT_SECRET, { algorithms: ['HS256'] });
    q.admin = await Admin.findById(t.id);
    if (q.admin?.version !== t.v) throw 0;
    next();
  } catch { fail(res, 401, 'Please log in.'); }
});
admin.get('/me', (q, res) => res.json({ email: q.admin.email }));
admin.post('/logout', async (q, res) => {
  await Admin.updateOne({ _id: q.admin.id }, { $inc: { version: 1 } });
  res.clearCookie('session', cookie).json({ ok: true });
});

// File fields can only be set through uploads
const clean = body => { const b = { ...body }; for (const k of ['_id', 'photo', 'resume', 'background', 'file', 'screenshots']) delete b[k]; return b; };
const destroy = f => f?.publicId && cloudinary.uploader.destroy(f.publicId);

admin.get('/profile', async (_q, res) => res.json(await Profile.findOne()));
admin.put('/profile', async (q, res) => {
  const p = (await Profile.findOne()) ?? new Profile();
  p.set(clean(q.body)); res.json(await p.save());
});

const upload = multer({ limits: { fileSize: 5 * 1024 * 1024, files: 1 } }).single('file');
const isPdf = b => b.subarray(0, 5).toString() === '%PDF-';
const isImage = b => b.subarray(0, 3).toString('hex') === 'ffd8ff' || b.subarray(0, 8).toString('hex') === '89504e470d0a1a0a';
const send = (buffer, pdf) => new Promise((ok, no) => cloudinary.uploader.upload_stream(
  { folder: 'portfolio', resource_type: 'image', ...(!pdf && { transformation: [{ width: 1600, crop: 'limit' }] }) }, // strips photo metadata
  (e, r) => e ? no(e) : ok({ url: r.secure_url, publicId: r.public_id })).end(buffer));

// slot: photo | background | resume | certificate | screenshot
admin.post('/upload/:slot{/:id}', upload, async (q, res) => {
  const { slot, id } = q.params, pdf = ['resume', 'certificate'].includes(slot);
  if (!['photo', 'background', 'resume', 'certificate', 'screenshot'].includes(slot)) return fail(res, 404, 'Unknown upload type.');
  if (!q.file || !(pdf ? isPdf : isImage)(q.file.buffer)) return fail(res, 400, pdf ? 'Choose a PDF file.' : 'Choose a JPG or PNG image.');
  const doc = slot === 'certificate' ? await content.certificates.findById(id)
    : slot === 'screenshot' ? await content.projects.findById(id) : await Profile.findOne();
  if (!doc) return fail(res, 404, 'Save the record first.');
  const saved = await send(q.file.buffer, pdf), key = slot === 'certificate' ? 'file' : slot;
  const old = slot === 'screenshot' ? null : doc[key]?.toObject?.() ?? doc[key];
  if (slot === 'screenshot') doc.screenshots.push(saved); else doc[key] = saved;
  await doc.save(); await destroy(old);
  res.json(doc);
});
admin.delete('/projects/:id/screenshots/:shot', async (q, res) => {
  const doc = await content.projects.findById(q.params.id), s = doc?.screenshots.id(q.params.shot);
  if (!s) return fail(res, 404, 'Screenshot not found.');
  await destroy(s); s.deleteOne(); res.json(await doc.save());
});

admin.delete('/file/:slot{/:id}', async (q, res) => {
  const { slot, id } = q.params;
  if (!['photo', 'background', 'resume', 'certificate'].includes(slot)) return fail(res, 404, 'Unknown file.');
  const doc = slot === 'certificate' ? await content.certificates.findById(id) : await Profile.findOne(), key = slot === 'certificate' ? 'file' : slot;
  if (!doc) return fail(res, 404, 'Record not found.');
  const old = doc[key]?.toObject?.() ?? doc[key];
  doc[key] = undefined; await doc.save(); await destroy(old); res.json(doc);
});

// Same CRUD for every content type
admin.param('type', (q, res, next, type) => { q.Model = Object.hasOwn(content, type) && content[type]; q.Model ? next() : fail(res, 404, 'Not found.'); });
admin.get('/:type', async (q, res) => res.json(await q.Model.find().sort('order createdAt')));
admin.post('/:type', async (q, res) => res.status(201).json(await q.Model.create(clean(q.body))));
admin.put('/:type/reorder', async (q, res) => {
  if (!Array.isArray(q.body.ids)) return fail(res, 400, 'Send a list of ids.');
  await Promise.all(q.body.ids.map((id, order) => q.Model.findByIdAndUpdate(String(id), { order })));
  res.json({ ok: true });
});
admin.put('/:type/:id', async (q, res) => {
  const doc = await q.Model.findById(q.params.id);
  if (!doc) return fail(res, 404, 'Record not found.');
  doc.set(clean(q.body)); res.json(await doc.save());
});
admin.delete('/:type/:id', async (q, res) => {
  const doc = await q.Model.findByIdAndDelete(q.params.id);
  if (!doc) return fail(res, 404, 'Record not found.');
  await Promise.all([doc.file, ...(doc.screenshots ?? [])].map(destroy));
  res.json({ ok: true });
});

app.use((e, _q, res, _n) => {
  if (['ValidationError', 'CastError', 'MulterError'].includes(e.name)) return fail(res, 400, e.message);
  console.error(e.message); fail(res, e.status || 500, 'Something went wrong. Try again.');
});

if (!process.env.VERCEL) {
  app.listen(PORT, () => console.log('API on', PORT));
}

export default app;