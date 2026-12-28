import mongoose from 'mongoose';
const { Schema, model } = mongoose;
const text = { type: String, trim: true, maxlength: 5000, default: '' };
const req = { ...text, required: true };
const url = { ...text, validate: v => !v || /^https:\/\/\S+$/.test(v) };
const file = { url: String, publicId: String };
const item = fields => new Schema({ ...fields, published: { type: Boolean, default: false }, order: { type: Number, default: 0 } }, { timestamps: true });

export const Admin = model('Admin', new Schema({ email: String, hash: String, version: { type: Number, default: 0 } }));
export const Profile = model('Profile', new Schema({
  name: req, title: text, location: text, intro: text, about: text, interests: text,
  email: text, linkedin: url, github: url, photo: file, resume: file, background: file,
  sections: { about: { type: Boolean, default: true }, skills: { type: Boolean, default: true }, projects: { type: Boolean, default: true },
    experience: { type: Boolean, default: true }, education: { type: Boolean, default: true }, certificates: { type: Boolean, default: true }, contact: { type: Boolean, default: true } }
}));
export const content = {
  education: model('Education', item({ title: req, institution: req, board: text, year: text, score: text, semesters: [{ name: text, sgpa: text, cgpa: text }] })),
  skills: model('Skill', item({ name: req, category: text })),
  projects: model('Project', item({ name: req, description: text, problem: text, features: [String], technologies: [String], github: url, demo: url, screenshots: [file] })),
  certificates: model('Certificate', item({ title: req, issuer: text, date: text, description: text, file })),
  experience: model('Experience', item({ organization: req, role: req, type: text, start: text, end: text, description: text }))
};
