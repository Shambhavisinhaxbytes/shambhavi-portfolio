import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { Menu, Github, Linkedin, Mail, FileText } from 'lucide-react';
import { api } from './api';

export default function Public() {
  const { id } = useParams();
  const [d, setD] = useState(), [err, setErr] = useState(''), [open, setOpen] = useState(false);
  useEffect(() => { api('/public').then(setD).catch(e => setErr(e.message)); }, []);
  useEffect(() => { if (d) id ? scrollTo(0, 0) : document.getElementById(location.hash.slice(1))?.scrollIntoView(); }, [d, id]);
  if (err || !d) return <p className="center">{err || 'Loading...'}</p>;
  const p = d.profile; if (!p) return <p className="center">This portfolio is being set up.</p>;
  const on = k => p.sections?.[k] !== false;
  const nav = ['about', 'skills', 'projects', 'experience', 'education', 'certificates', 'resume', 'contact']
    .filter(k => k === 'resume' ? p.resume?.url : on(k) && (!d[k] || d[k].length));
  const links = <p className="row">{p.email && <a className="chip" href={'mailto:' + p.email}><Mail size={18} />Gmail</a>}
    {p.linkedin && <a className="chip" href={p.linkedin} target="_blank" rel="noreferrer"><Linkedin size={18} />LinkedIn</a>}
    {p.github && <a className="chip" href={p.github} target="_blank" rel="noreferrer"><Github size={18} />GitHub</a>}</p>;
  const resume = p.resume?.url && <a className="btn ghost" href={p.resume.url} target="_blank" rel="noreferrer"><FileText size={16} />Download Resume</a>;
  const menu = <nav onClick={() => setOpen(false)}>{nav.map(k => <a key={k} href={'/#' + k}>{k[0].toUpperCase() + k.slice(1)}</a>)}</nav>;
  const Section = ({ k, title, children }) => nav.includes(k) && <section id={k}><h2>{title}</h2>{children}</section>;
  const project = d.projects.find(x => x._id === id);
  return <>
    <header className={open ? 'open' : ''}><Link className="brand" to="/">{p.name}</Link>{menu}{resume}
      <button className="burger" aria-label="Menu" onClick={() => setOpen(!open)}><Menu /></button></header>
    {id ? <main><section>{project ? <>
      <h1>{project.name}</h1><p className="pre">{project.description}</p>
      {project.problem && <><h3>Problem statement</h3><p className="pre">{project.problem}</p></>}
      {!!project.features.length && <><h3>Features</h3><ul>{project.features.map(f => <li key={f}>{f}</li>)}</ul></>}
      <p className="row">{project.technologies.map(t => <span className="chip" key={t}>{t}</span>)}</p>
      <p className="row">{project.github && <a className="btn" href={project.github} target="_blank" rel="noreferrer">GitHub</a>}
        {project.demo && <a className="btn ghost" href={project.demo} target="_blank" rel="noreferrer">Live Demo</a>}</p>
      <div className="grid">{project.screenshots.map(s => <img key={s.publicId} src={s.url} alt={project.name + ' screenshot'} />)}</div>
    </> : <h2>Project not found</h2>}</section></main> : <main>
      <div className="hero" style={p.background?.url ? { backgroundImage: `linear-gradient(#f6dce3d9,#f6dce3d9),url(${p.background.url})` } : {}}>
        <div><h1>{p.name}</h1><p><b>{p.title}</b></p><p>{p.intro}</p><p>{p.location}</p>
          <p className="row">{nav.includes('projects') && <a className="btn" href="#projects">View Projects</a>}{resume}</p></div>
        {p.photo?.url ? <img className="arch" src={p.photo.url} alt={p.name} /> : <div className="arch">{p.name[0]}</div>}
      </div>
      {(p.about || p.interests) && <Section k="about" title="About me"><p className="pre">{p.about}</p><p className="pre">{p.interests}</p></Section>}
      <Section k="skills" title="Technical skills">{[...new Set(d.skills.map(s => s.category))].map(c => <div key={c}><h3>{c}</h3><p className="row">{d.skills.filter(s => s.category === c).map(s => <span className="chip" key={s._id}>{s.name}</span>)}</p></div>)}</Section>
      <Section k="projects" title="Projects"><div className="grid">{d.projects.map(x => <Link className="card" key={x._id} to={'/projects/' + x._id}>{x.screenshots[0] && <img src={x.screenshots[0].url} alt="" />}<h3>{x.name}</h3><p>{x.description.slice(0, 140)}</p><p>{x.technologies.join(', ')}</p></Link>)}</div></Section>
      <Section k="experience" title="Internships and experience"><div className="grid">{d.experience.map(x => <div className="card" key={x._id}><h3>{x.role}</h3><b>{x.organization}</b><p>{[x.type, x.start, x.end].filter(Boolean).join(', ')}</p><p className="pre">{x.description}</p></div>)}</div></Section>
      <Section k="education" title="Education"><div className="grid">{d.education.map(x => <div className="card" key={x._id}><h3>{x.title}</h3><p>{x.institution}</p><p>{[x.board, x.year, x.score].filter(Boolean).join(', ')}</p>{x.semesters.map(s => <p key={s._id}>{s.name}{s.sgpa && `, SGPA ${s.sgpa}`}{s.cgpa && `, CGPA ${s.cgpa}`}</p>)}</div>)}</div></Section>
      <Section k="certificates" title="Certifications and achievements">{d.certificates.map(x => <div className="card line" key={x._id}><div><h3>{x.title}</h3><p>{[x.issuer, x.date].filter(Boolean).join(', ')}</p><p>{x.description}</p></div>{x.file?.url && <a className="btn" href={x.file.url} target="_blank" rel="noreferrer">View Certificate</a>}</div>)}</Section>
      <Section k="resume" title="Resume">{resume}</Section>
      <Section k="contact" title="Contact">{links}</Section>
    </main>}
    <footer><b className="brand">{p.name}</b><p>{p.title}</p>{links}{menu}<p>© {new Date().getFullYear()} {p.name}</p></footer>
  </>;
}
