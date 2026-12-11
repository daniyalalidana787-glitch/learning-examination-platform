import { supabase, isConfigured, showSetupMessage } from './supabase.js';
const coursesEl = document.querySelector('#courses');
const enrollmentsEl = document.querySelector('#my-enrollments');

async function init() {
  if (!isConfigured) { showSetupMessage(coursesEl); return; }
  const { data: { user }, error: authError } = await supabase.auth.getUser();
  if (authError || !user) { window.location.href = 'login.html'; return; }
  document.querySelector('#student-name').textContent = user.user_metadata?.full_name || user.email;
  document.querySelector('#logout-link').addEventListener('click', logout);
  await Promise.all([loadCourses(user), loadEnrollments(user)]);
}
async function loadCourses(user) {
  const { data, error } = await supabase.from('courses').select('*').order('created_at', { ascending: false });
  if (error) { coursesEl.textContent = error.message; return; }
  if (!data.length) { coursesEl.innerHTML = '<p class="muted">No courses have been added yet.</p>'; return; }
  const { data: mine } = await supabase.from('enrollments').select('course_id,status').eq('student_id', user.id);
  const byCourse = new Map((mine || []).map(x => [x.course_id, x.status]));
  coursesEl.innerHTML = '';
  data.forEach(course => {
    const status = byCourse.get(course.id);
    const card = document.createElement('article'); card.className = 'course-card';
    const title = document.createElement('h3'); title.textContent = course.title;
    const desc = document.createElement('p'); desc.textContent = course.description || 'Course resources will be provided by your educator.';
    const button = document.createElement('button'); button.className = 'btn btn-small';
    button.textContent = status ? `Request ${status}` : 'Request enrollment';
    button.disabled = !!status;
    button.addEventListener('click', async () => {
      button.disabled = true; button.textContent = 'Sending…';
      const { error } = await supabase.from('enrollments').insert({ course_id: course.id, student_id: user.id });
      if (error) { button.disabled = false; button.textContent = 'Try again'; alert(error.message); }
      else { button.textContent = 'Request pending'; await loadEnrollments(user); }
    });
    card.append(title, desc, button); coursesEl.append(card);
  });
}
async function loadEnrollments(user) {
  const { data, error } = await supabase.from('enrollments').select('id,status,created_at,courses(title)').eq('student_id', user.id).order('created_at', { ascending: false });
  if (error) { enrollmentsEl.textContent = error.message; return; }
  if (!data.length) { enrollmentsEl.innerHTML = '<p class="muted">You have not requested any courses yet.</p>'; return; }
  const table = document.createElement('table'); table.innerHTML = '<thead><tr><th>Course</th><th>Status</th></tr></thead>';
  const body = document.createElement('tbody');
  data.forEach(item => { const row = document.createElement('tr'); const name = document.createElement('td'); name.textContent = item.courses?.title || 'Course'; const status = document.createElement('td'); status.innerHTML = `<span class="status status-${item.status}">${item.status}</span>`; row.append(name,status); body.append(row); });
  table.append(body); enrollmentsEl.replaceChildren(table);
}
async function logout(event) { event.preventDefault(); await supabase.auth.signOut(); window.location.href = 'index.html'; }
init();
