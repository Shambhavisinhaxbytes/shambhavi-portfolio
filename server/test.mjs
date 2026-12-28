process.env.NODE_ENV='test'; process.env.JWT_SECRET='x'.repeat(40);
const { app } = await import('./index.js');
const s = app.listen(0, async () => {
  const base = `http://localhost:${s.address().port}/api`;
  for (const [m,p] of [['GET','/admin/me'],['POST','/admin/projects'],['DELETE','/admin/skills/1'],['PUT','/admin/profile'],['POST','/admin/upload/resume'],['POST','/auth/login']]) {
    const r = await fetch(base+p,{method:m}); console.log(m,p,r.status);
  }
  s.close();
});
