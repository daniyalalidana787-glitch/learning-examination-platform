import { supabase, isConfigured, showSetupMessage } from './supabase.js';
const message = document.querySelector('#admin-message');
async function init() {
  if (!isConfigured) { showSetupMessage(message); return; }
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) { window.location.href = 'login.html'; return; }
  const { data: profile, error } = await supabase.from('profiles').select('role').eq('id', user.id).single();
  if (error || profile?.role !== 'admin') { document.querySelector('main').innerHTML = '<section class="panel"><h1>Access denied</h1><p>Your account is not assigned the admin role.</p><a href="dashboard.html">Return to dashboard</a></section>'; return; }
  document.querySelector('#logout-link').addEventListener('click', async e => { e.preventDefault(); await supabase.auth.signOut(); location.href='index.html'; });
  document.querySelector('#course-form').addEventListener('submit', addCourse);
  await Promise.all([loadCourses(), loadRequests()]);
}
async function addCourse(e) {
  e.preventDefault(); message.textContent = 'Saving…';
  const title = document.querySelector('#course-title').value.trim();
  const description = document.querySelector('#course-description').value.trim();
  const { error } = await supabase.from('courses').insert({ title, description });
  if (error) { message.textContent = error.message; return; }
  e.target.reset(); message.textContent = 'Course added.'; await loadCourses();
}
async function loadCourses() {
  const el = document.querySelector('#admin-courses');
  const { data, error } = await supabase.from('courses').select('*').order('created_at', {ascending:false});
  if (error) { el.textContent = error.message; return; }
  if (!data.length) { el.innerHTML = '<p class="muted">No courses yet.</p>'; return; }
  const list = document.createElement('div'); list.className = 'admin-list';
  data.forEach(course => { const row = document.createElement('div'); row.className='admin-row'; const info=document.createElement('div'); const h=document.createElement('strong'); h.textContent=course.title; const p=document.createElement('p'); p.textContent=course.description || ''; info.append(h,p); const b=document.createElement('button'); b.className='btn btn-danger btn-small'; b.textContent='Delete'; b.addEventListener('click', async()=>{ if(!confirm(`Delete "${course.title}"?`)) return; const {error}=await supabase.from('courses').delete().eq('id',course.id); if(error) alert(error.message); else {await loadCourses(); await loadRequests();} }); row.append(info,b); list.append(row); });
  el.replaceChildren(list);
}
async function loadRequests() {
  const el = document.querySelector('#requests');
  const { data, error } = await supabase.from('enrollments').select('id,status,created_at,profiles(full_name,email),courses(title)').order('created_at',{ascending:false});
  if (error) { el.textContent = error.message; return; }
  if (!data.length) { el.innerHTML='<p class="muted">No enrollment requests yet.</p>'; return; }
  const table=document.createElement('table'); table.innerHTML='<thead><tr><th>Student</th><th>Course</th><th>Status</th><th>Action</th></tr></thead>'; const body=document.createElement('tbody');
  data.forEach(item=>{ const tr=document.createElement('tr'); const student=document.createElement('td'); student.textContent=item.profiles?.full_name || item.profiles?.email || 'Student'; const course=document.createElement('td'); course.textContent=item.courses?.title || 'Course'; const status=document.createElement('td'); status.textContent=item.status; const action=document.createElement('td'); if(item.status==='pending'){ ['approved','rejected'].forEach(next=>{const b=document.createElement('button');b.className='btn btn-small '+(next==='rejected'?'btn-outline':'');b.textContent=next;b.style.marginRight='6px';b.addEventListener('click',async()=>{const {error}=await supabase.from('enrollments').update({status:next}).eq('id',item.id);if(error)alert(error.message);else loadRequests();});action.append(b);});} tr.append(student,course,status,action);body.append(tr);});
  table.append(body);el.replaceChildren(table);
}
init();
