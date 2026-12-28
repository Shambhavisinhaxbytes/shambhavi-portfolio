import { useCallback, useEffect, useState } from 'react';
import { User, FileText, GraduationCap, Folder, Award, Wrench, Briefcase, Settings, LogOut } from 'lucide-react';
import { api } from './api';

const F = {
  profile: ['name', 'title', 'location', 'intro:area', 'about:area', 'interests:area'],
  settings: ['intro:area', 'email', 'linkedin', 'github'],
  education: ['title', 'institution', 'board', 'year', 'score', 'semesters:sem'],
  skills: ['name', 'category'],
  projects: ['name', 'description:area', 'problem:area', 'features:list', 'technologies:list', 'github', 'demo'],
  certificates: ['title', 'issuer', 'date', 'description:area'],
  experience: ['organization', 'role', 'type', 'start', 'end', 'description:area']
};
const tabs = { profile: User, resume: FileText, education: GraduationCap, projects: Folder, certificates: Award, skills: Wrench, experience: Briefcase, settings: Settings };
const one = { education: 'Education', projects: 'Project', certificates: 'Certificate', skills: 'Skill', experience: 'Experience' };
const cap = s => s[0].toUpperCase() + s.slice(1);

export default function Admin() {
  const [auth, setAuth] = useState(null), [tab, setTab] = useState('profile'), [msg, setMsg] = useState(''), [busy, setBusy] = useState(false);
  useEffect(() => { api('/admin/me').then(() => setAuth(true)).catch(() => setAuth(false)); }, []);
  const run = useCallback(async (fn, ok) => {
    setBusy(true); setMsg('');
    try { await fn(); ok && setMsg(ok); } catch (e) { setMsg(e.message); if (e.status === 401) setAuth(false); }
    setBusy(false);
  }, []);
  if (auth === null) return <p className="center">Loading...</p>;
  if (!auth) return <form className="card login" onSubmit={e => { e.preventDefault(); const b = Object.fromEntries(new FormData(e.target)); run(async () => { await api('/auth/login', 'POST', b); setAuth(true); }); }}>
    <h2>Admin login</h2><label>Email<input name="email" type="email" required /></label><label>Password<input name="password" type="password" required /></label>
    <button className="btn" disabled={busy}>Log in</button><p role="alert">{msg}</p></form>;
  return <div className="admin"><aside>{Object.entries(tabs).map(([k, I]) => <button key={k} className={k === tab ? 'on' : ''} onClick={() => { setTab(k); setMsg(''); }}><I size={18} />{cap(k)}</button>)}
    <a href="/" target="_blank">View site</a><button onClick={() => run(async () => { await api('/admin/logout', 'POST'); setAuth(false); })}><LogOut size={18} />Log out</button></aside>
    <main><h2>{cap(tab)}</h2>{msg && <p className="toast" role="status">{msg}</p>}
      {one[tab] ? <List key={tab} type={tab} run={run} busy={busy} /> : <Profile key={tab} tab={tab} run={run} busy={busy} />}</main></div>;
}

function Fields({ names, value, set }) {
  return names.map(n => {
    const [k, t] = n.split(':'), v = value[k] ?? '';
    const shown = t === 'list' && Array.isArray(v) ? v.join('\n') : t === 'sem' && Array.isArray(v) ? v.map(s => [s.name, s.sgpa, s.cgpa].join(' | ')).join('\n') : v;
    const hint = t === 'list' ? ' (one per line)' : t === 'sem' ? ' (one per line: Semester | SGPA | CGPA)' : '';
    const props = { value: shown, onChange: e => set({ ...value, [k]: e.target.value }) };
    return <label key={k}>{cap(k)}{hint}{t ? <textarea rows="4" {...props} /> : <input {...props} />}</label>;
  });
}
// Turn textarea text back into lists
function prepare(v) {
  const out = { ...v }, lines = s => s.split('\n').map(x => x.trim()).filter(Boolean);
  for (const k of ['features', 'technologies']) if (typeof out[k] === 'string') out[k] = lines(out[k]);
  if (typeof out.semesters === 'string') out.semesters = lines(out.semesters).map(l => { const [name, sgpa, cgpa] = l.split('|').map(x => x.trim()); return { name, sgpa, cgpa }; });
  return out;
}

function Upload({ label, slot, id = '', file, pdf, run, done }) {
  const path = id ? `/${slot}/${id}` : `/${slot}`;
  return <div className="upload"><label>{label}<input type="file" accept={pdf ? 'application/pdf' : 'image/png,image/jpeg'} onChange={e => {
    const f = e.target.files[0]; if (!f) return; const body = new FormData(); body.append('file', f); e.target.value = '';
    run(async () => done(await api('/admin/upload' + path, 'POST', body)), 'Uploaded.');
  }} /></label>
    {file?.url && <p className="row"><a className="chip" href={file.url} target="_blank" rel="noreferrer">View current file</a>
      <button className="chip" onClick={() => confirm('Remove this file?') && run(async () => done(await api('/admin/file' + path, 'DELETE')), 'Removed.')}>Remove</button></p>}</div>;
}

function Profile({ tab, run, busy }) {
  const [saved, setSaved] = useState(), [v, setV] = useState();
  const load = () => run(async () => { const p = await api('/admin/profile'); setSaved(p); setV(p); });
  useEffect(() => { load(); }, []);
  if (!v) return <p>No data yet. Run the setup script if this stays empty.</p>;
  const uploaded = d => { setSaved(d); setV(x => ({ ...x, photo: d.photo, resume: d.resume, background: d.background })); };
  const up = (slot, label, pdf) => <Upload slot={slot} label={label} pdf={pdf} file={v[slot]} run={run} done={uploaded} />;
  if (tab === 'resume') return <div className="card">{up('resume', 'Upload or replace resume (PDF, up to 5 MB)', true)}</div>;
  return <div className="card"><Fields names={F[tab]} value={v} set={setV} />
    {tab === 'profile' ? <>{up('photo', 'Profile photo')}{up('background', 'Home background image')}</> :
      <fieldset><legend>Sections shown publicly</legend>{Object.keys(v.sections).map(k => <label className="check" key={k}><input type="checkbox" checked={v.sections[k]} onChange={e => setV({ ...v, sections: { ...v.sections, [k]: e.target.checked } })} />{cap(k)}</label>)}</fieldset>}
    <p className="row"><button className="btn" disabled={busy} onClick={() => run(async () => { const { photo, resume, background, ...body } = v; uploaded(await api('/admin/profile', 'PUT', body)); }, 'Saved and live.')}>Save and publish</button>
      <button className="btn ghost" onClick={() => setV(saved)}>Cancel</button></p></div>;
}

function List({ type, run, busy }) {
  const [items, setItems] = useState(), [v, setV] = useState(null), base = '/admin/' + type;
  const load = async () => setItems(await api(base));
  useEffect(() => { run(load); }, []);
  const save = published => run(async () => {
    const d = await api(v._id ? `${base}/${v._id}` : base, v._id ? 'PUT' : 'POST', { ...prepare(v), published });
    setV(d); await load();
  }, published ? 'Published.' : 'Saved as draft.');
  const move = (i, step) => run(async () => { const ids = items.map(x => x._id); [ids[i], ids[i + step]] = [ids[i + step], ids[i]]; await api(base + '/reorder', 'PUT', { ids }); await load(); }, 'Order saved.');
  const uploaded = d => { setV(x => ({ ...x, file: d.file, screenshots: d.screenshots })); load(); };
  if (v) return <div className="card"><Fields names={F[type]} value={v} set={setV} />
    {['certificates', 'projects'].includes(type) && !v._id && <p>Save first, then you can upload files.</p>}
    {type === 'certificates' && v._id && <Upload slot="certificate" id={v._id} label="Certificate PDF" pdf file={v.file} run={run} done={uploaded} />}
    {type === 'projects' && v._id && <><Upload slot="screenshot" id={v._id} label="Add screenshot" run={run} done={uploaded} />
      <div className="grid">{v.screenshots?.map(s => <div key={s._id}><img src={s.url} alt="" /><button className="chip" onClick={() => run(async () => uploaded(await api(`${base}/${v._id}/screenshots/${s._id}`, 'DELETE')), 'Removed.')}>Remove</button></div>)}</div></>}
    <p className="row"><button className="btn" disabled={busy} onClick={() => save(true)}>Save and publish</button><button className="btn ghost" disabled={busy} onClick={() => save(false)}>Save draft</button><button className="chip" onClick={() => setV(null)}>Cancel</button></p></div>;
  return <><button className="btn" onClick={() => setV({})}>+ Add {one[type]}</button>
    {!items ? <p>Loading...</p> : !items.length ? <p>Nothing here yet.</p> : items.map((x, i) => <div className="card line" key={x._id}>
      <div><b>{x.name || x.title || x.organization}</b><p>{x.published ? 'Published' : 'Draft'}</p></div>
      <p className="row"><button className="chip" onClick={() => setV(x)}>Edit</button>
        <button className="chip" onClick={() => run(async () => { await api(`${base}/${x._id}`, 'PUT', { published: !x.published }); await load(); }, x.published ? 'Unpublished.' : 'Published.')}>{x.published ? 'Unpublish' : 'Publish'}</button>
        <button className="chip" disabled={!i} onClick={() => move(i, -1)}>Up</button><button className="chip" disabled={i === items.length - 1} onClick={() => move(i, 1)}>Down</button>
        <button className="chip" onClick={() => confirm('Delete this permanently?') && run(async () => { await api(`${base}/${x._id}`, 'DELETE'); await load(); }, 'Deleted.')}>Delete</button></p></div>)}</>;
}
