import { supabase, isConfigured, showSetupMessage } from './supabase.js';
const loginForm = document.querySelector('#login-form');
const registerForm = document.querySelector('#register-form');
const message = document.querySelector('#message');
if (!isConfigured) showSetupMessage(message);

if (loginForm) loginForm.addEventListener('submit', async (event) => {
  event.preventDefault();
  if (!isConfigured) return showSetupMessage(message);
  message.textContent = 'Signing in…';
  const { error } = await supabase.auth.signInWithPassword({
    email: document.querySelector('#email').value.trim(),
    password: document.querySelector('#password').value
  });
  if (error) { message.textContent = error.message; return; }
  window.location.href = 'dashboard.html';
});

if (registerForm) registerForm.addEventListener('submit', async (event) => {
  event.preventDefault();
  if (!isConfigured) return showSetupMessage(message);
  message.textContent = 'Creating your account…';
  const fullName = document.querySelector('#full-name').value.trim();
  const { data, error } = await supabase.auth.signUp({
    email: document.querySelector('#email').value.trim(),
    password: document.querySelector('#password').value,
    options: { data: { full_name: fullName } }
  });
  if (error) { message.textContent = error.message; return; }
  message.textContent = data.session
    ? 'Account created. Redirecting…'
    : 'Account created. Check your email to confirm your account, then sign in.';
  if (data.session) setTimeout(() => window.location.href = 'dashboard.html', 900);
});
