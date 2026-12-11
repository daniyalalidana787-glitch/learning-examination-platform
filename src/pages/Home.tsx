import { ArrowRight, BookOpen, CheckCircle2, ClipboardCheck, GraduationCap, PlayCircle, ShieldCheck, Sparkles, TrendingUp } from "lucide-react";
import { Link } from "react-router-dom";
import ConfigNotice from "../components/ConfigNotice";
import { useAuth } from "../context/AuthContext";

export default function Home() {
  const { session, profile } = useAuth();
  const destination = session ? (profile?.role === "admin" ? "/admin" : "/dashboard") : "/register";
  return <div>
    <section className="hero-section">
      <div className="hero-grid">
        <div className="hero-copy"><div className="eyebrow"><Sparkles size={15}/> YOUR LEARNING JOURNEY STARTS HERE</div>
          <h1>Learn smarter.<br/><span>Achieve more.</span></h1>
          <p className="hero-description">A complete learning and examination platform. Explore structured courses, learn through notes and video lessons, and prove your progress with online exams.</p>
          <div className="hero-actions"><Link to={destination} className="button button-primary button-large">{session ? "Go to dashboard" : "Start learning"} <ArrowRight size={18}/></Link><a href="#how-it-works" className="button button-ghost button-large">Explore platform</a></div>
          <div className="hero-proof"><div className="avatar-stack"><span>✓</span><span>✦</span><span>★</span></div><span>One place to learn, practice and grow</span></div>
        </div>
        <div className="hero-visual">
          <div className="visual-glow"></div>
          <div className="learning-card main-learning-card"><div className="card-topline"><span className="live-dot"></span> YOUR LEARNING SPACE <span className="more-dots">•••</span></div><div className="course-art"><div className="art-orbit orbit-one"></div><div className="art-orbit orbit-two"></div><div className="art-book"><BookOpen size={54}/></div><span className="art-star star-a">✦</span><span className="art-star star-b">✧</span></div><div className="mini-label">CONTINUE LEARNING</div><h3>Build knowledge, one lesson at a time</h3><div className="progress-meta"><span>Learning progress</span><strong>Keep going</strong></div><div className="progress-track"><span style={{width:"68%"}}></span></div><div className="card-bottom"><span><PlayCircle size={16}/> Video lessons</span><span><ClipboardCheck size={16}/> Online exams</span></div></div>
          <div className="floating-note note-top"><span className="floating-icon"><CheckCircle2 size={18}/></span><div><strong>Keep progressing</strong><small>Every lesson counts</small></div></div>
          <div className="floating-note note-bottom"><span className="floating-icon purple"><TrendingUp size={18}/></span><div><strong>Track your growth</strong><small>Results that guide you</small></div></div>
        </div>
      </div>
    </section>
    <div className="container"><ConfigNotice/></div>
    <section className="stats-strip"><div><strong>01</strong><span>Learn at your pace</span></div><div><strong>02</strong><span>Practice with purpose</span></div><div><strong>03</strong><span>See your progress</span></div></section>
    <section className="section container" id="features"><div className="section-heading"><div className="eyebrow">EVERYTHING IN ONE PLACE</div><h2>A better way to <span>learn and assess</span></h2><p>All the tools students need, with the controls educators need.</p></div>
      <div className="feature-grid"><article className="feature-card"><div className="feature-icon"><BookOpen/></div><h3>Structured courses</h3><p>Explore organized courses with clear descriptions, modules and learning materials.</p></article><article className="feature-card"><div className="feature-icon violet"><PlayCircle/></div><h3>Notes & video lessons</h3><p>Study downloadable resources and watch lessons in one focused learning space.</p></article><article className="feature-card"><div className="feature-icon green"><ClipboardCheck/></div><h3>Online examinations</h3><p>Attempt timed assessments and submit answers with a simple exam experience.</p></article><article className="feature-card"><div className="feature-icon amber"><TrendingUp/></div><h3>Results & progress</h3><p>Review marks, pass status and previous attempts to understand your progress.</p></article></div>
    </section>
    <section className="how-section" id="how-it-works"><div className="container"><div className="section-heading"><div className="eyebrow">SIMPLE BY DESIGN</div><h2>Your journey in <span>three steps</span></h2></div><div className="steps-grid"><div className="step"><div className="step-number">01</div><h3>Request access</h3><p>Create your account, explore courses and request enrollment in the subjects you want to study.</p></div><div className="step"><div className="step-number">02</div><h3>Learn your way</h3><p>Once approved, access course notes, video lectures and learning materials.</p></div><div className="step"><div className="step-number">03</div><h3>Take the exam</h3><p>Complete course examinations and review your results and learning progress.</p></div></div></div></section>
    <section className="cta-section container"><div><div className="eyebrow">READY WHEN YOU ARE</div><h2>Make your next step<br/>a learning step.</h2><p>Join the platform and start building your knowledge.</p></div><Link to={destination} className="button button-white button-large">{session ? "Open dashboard" : "Create your account"} <ArrowRight size={18}/></Link></section>
  </div>;
}
