import { BookOpen, GraduationCap, LayoutDashboard, LogOut, Menu, ShieldCheck, UserRound, X } from "lucide-react";
import { useState } from "react";
import { Link, NavLink, Outlet, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function Layout() {
  const { profile, session, signOut } = useAuth();
  const [open, setOpen] = useState(false);
  const navigate = useNavigate();
  async function logout() { await signOut(); navigate("/"); }
  const links = profile?.role === "admin"
    ? [{ to: "/admin", label: "Overview", icon: LayoutDashboard }, { to: "/admin/courses", label: "Courses", icon: BookOpen }, { to: "/admin/requests", label: "Enrollment requests", icon: ShieldCheck }]
    : [{ to: "/dashboard", label: "Dashboard", icon: LayoutDashboard }, { to: "/courses", label: "Explore courses", icon: BookOpen }, { to: "/profile", label: "My profile", icon: UserRound }];
  return <div className="app-shell">
    <header className="topbar">
      <Link to="/" className="brand"><span className="brand-mark"><GraduationCap size={22}/></span><span>Learn<span className="brand-accent">wise</span></span></Link>
      <button className="mobile-menu" onClick={() => setOpen(!open)} aria-label="Toggle menu">{open ? <X/> : <Menu/>}</button>
      <nav className={open ? "nav-links nav-open" : "nav-links"}>
        {session ? links.map(({to,label,icon:Icon}) => <NavLink key={to} to={to} onClick={() => setOpen(false)} className={({isActive}) => isActive ? "nav-link active" : "nav-link"}><Icon size={17}/>{label}</NavLink>) : <><a href="#features" className="nav-link">Features</a><a href="#how-it-works" className="nav-link">How it works</a></>}
      </nav>
      <div className="top-actions">
        {session ? <><span className="user-chip">{profile?.full_name || session.user.email}</span><button className="button button-ghost button-small" onClick={logout}><LogOut size={16}/> Sign out</button></> : <><Link className="button button-ghost button-small" to="/login">Log in</Link><Link className="button button-primary button-small" to="/register">Get started</Link></>}
      </div>
    </header>
    <main><Outlet/></main>
    <footer className="footer"><div className="footer-inner"><div className="brand footer-brand"><span className="brand-mark"><GraduationCap size={20}/></span>Learn<span className="brand-accent">wise</span></div><span>Learn with purpose. Achieve with confidence.</span><span>© {new Date().getFullYear()} Learning & Examination Platform</span></div></footer>
  </div>;
}
