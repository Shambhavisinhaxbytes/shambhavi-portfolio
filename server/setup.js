import 'dotenv/config';
import bcrypt from 'bcryptjs';
import mongoose from 'mongoose';
import { Admin, Profile, content } from './models.js';
const { ADMIN_EMAIL, ADMIN_PASSWORD = '', MONGODB_URI } = process.env;
if (!ADMIN_EMAIL || ADMIN_PASSWORD.length < 12) throw new Error('Set ADMIN_EMAIL and ADMIN_PASSWORD (12+ characters)');
await mongoose.connect(MONGODB_URI);
const existingAdmin = await Admin.findOne({});
const newHash = await bcrypt.hash(ADMIN_PASSWORD, 12);

if (existingAdmin) {
  existingAdmin.email = ADMIN_EMAIL.toLowerCase();
  existingAdmin.hash = newHash;
  await existingAdmin.save();
  console.log('Admin credentials updated successfully.');
} else {
  await Admin.create({
    email: ADMIN_EMAIL.toLowerCase(),
    hash: newHash
  });
  console.log('Admin created successfully.');
}
if (!(await Profile.exists({}))) await Profile.create({
  name: 'Shambhavi Sinha', title: 'Data Analyst | Python Developer | AI/ML Enthusiast', location: 'Patna, Bihar, India',
  email: 'shambhavisinha822@gmail.com', linkedin: 'https://www.linkedin.com/in/shambhavi-sinhass', github: 'https://github.com/Shambhavisinhaxbytes' });
if (!(await content.education.exists({}))) await content.education.create([
  { title: 'Bachelor of Computer Applications (BCA)', institution: "Patna Women's College, Patna University", year: 'Expected 2027', semesters: [{ name: 'Semester V', sgpa: '9.45' }], published: true, order: 0 },
  { title: 'Class 12', institution: "St. Karen's High School", board: 'CBSE', year: '2022–2023', score: '83%', published: true, order: 1 },
  { title: 'Class 10', institution: 'Ishan International Girls School', board: 'CBSE', year: '2020–2021', score: '80%', published: true, order: 2 }]);
if (!(await content.skills.exists({}))) await content.skills.create('Python,SQL,Pandas,NumPy,Advanced Excel,Tableau,Matplotlib,Seaborn,VS Code,Google Colab,GitHub,SQL Server/SSMS'.split(',').map((name, order) => ({ name, order, published: true })));
console.log('Setup complete.');
await mongoose.disconnect();
