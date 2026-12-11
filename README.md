# Learning and Examination Platform (HTML, CSS & JavaScript)

A beginner-friendly vanilla JavaScript starter project using Supabase for student authentication, profiles, courses, and enrollment requests.

## Included
- Landing page and responsive blue/white styling
- Student registration and email/password login
- Student dashboard
- Course listing and enrollment requests
- Admin course creation and deletion
- Admin approval/rejection of enrollment requests
- Supabase SQL schema with Row Level Security policies

## Important: what is not included yet
This is a working foundation, not a complete examination system. It does not yet include exam creation, timed exam-taking, automatic grading, results reports, or file/video upload screens. Those can be added as the next development phase.

## 1. Create and configure Supabase
1. Create a project at https://supabase.com.
2. Open **SQL Editor** in your Supabase project.
3. Paste the contents of `schema.sql` and run it.
4. Open **Project Settings > API** (or API Keys) and copy the Project URL and anon/public key.
5. Open `js/supabase.js` and replace:
   - `YOUR_SUPABASE_PROJECT_URL`
   - `YOUR_SUPABASE_ANON_KEY`
6. Never put your Supabase `service_role` key in frontend code.

## 2. Run the website locally
Because the project uses JavaScript modules, run it through a local web server rather than opening the HTML file directly.
- In VS Code, install the **Live Server** extension.
- Open this project folder.
- Right-click `index.html` and choose **Open with Live Server**.

You can also use another static server or deploy the files to a static hosting provider.

## 3. Make your account an admin
1. Register your account through `register.html`.
2. Confirm your email if Supabase email confirmation is enabled.
3. In Supabase, open **Table Editor > profiles**.
4. Find your profile row and change `role` from `student` to `admin`.
5. Open `admin.html` while signed in with that account.

Do not allow public visitors to change their own role. The included SQL policy prevents a student from updating their profile role through the browser.

## 4. Pages
- `index.html` — home page
- `register.html` — student registration
- `login.html` — student login
- `dashboard.html` — student dashboard
- `admin.html` — admin tools

## 5. Notes
- This project requires an internet connection to load the Supabase JavaScript library and connect to Supabase.
- Use a strong password and enable email confirmation in Supabase Auth for a real deployment.
- Before production use, review Supabase Auth settings, database policies, backups, and hosting configuration.
