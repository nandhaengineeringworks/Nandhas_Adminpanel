import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRight, Check, Eye, EyeOff, LockKeyhole, Mail, Package, ShieldCheck, Sparkles, Users, Wrench, XCircle } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (event) => {
    event.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const res = await login(email, password);
      if (res && res.success) {
        navigate('/');
      } else {
        setError(res?.message || 'Invalid email or password. Please try again.');
      }
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Invalid email or password. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="login-shell">
      <div className="login-orb login-orb-one" /><div className="login-orb login-orb-two" />
      <section className="login-card" aria-label="Nandhas admin sign in">
        <aside className="login-visual">
          <div>
            <div className="brand-lockup"><span className="brand-mark"><Wrench size={20} strokeWidth={2.4} /></span><span className="brand-name">NANDHAS<span>.in</span></span></div>
            <div className="visual-kicker"><span /> ADMIN CONTROL CENTER</div>
            <h2>Keep every operation<br /><em>moving forward.</em></h2>
            <p className="visual-copy">One calm workspace for your machinery, surfaces, orders, and customer relationships.</p>
          </div>
          <div className="visual-bottom"><div className="visual-stat"><strong>01</strong><span>Workspace<br />for your team</span></div><div className="visual-stat"><strong>24/7</strong><span>Secure access<br />from anywhere</span></div><div className="visual-quote"><Sparkles size={15} /> Built for teams that build better.</div></div>
        </aside>

        <div className="login-form-panel">
          <div className="form-heading"><div className="eyebrow">Welcome back</div><h1>Sign in to your workspace</h1><p>Enter your credentials to continue to the admin portal.</p></div>
          <form onSubmit={handleSubmit} className="login-form">
            <label htmlFor="email">Work email</label>
            <div className="input-wrap"><Mail size={18} aria-hidden="true" /><input id="email" type="email" required autoComplete="email" placeholder="you@company.com" value={email} onChange={(event) => setEmail(event.target.value)} /></div>
            <div className="label-row"><label htmlFor="password">Password</label><button type="button" className="text-button">Forgot password?</button></div>
            <div className="input-wrap"><LockKeyhole size={18} aria-hidden="true" /><input id="password" type={showPassword ? 'text' : 'password'} required autoComplete="current-password" placeholder="Enter your password" value={password} onChange={(event) => setPassword(event.target.value)} /><button type="button" className="icon-button" aria-label={showPassword ? 'Hide password' : 'Show password'} onClick={() => setShowPassword((visible) => !visible)}>{showPassword ? <EyeOff size={18} /> : <Eye size={18} />}</button></div>
            {error && <div className="login-error" role="alert"><XCircle size={17} /><span>{error}</span></div>}
            <label className="remember"><input type="checkbox" defaultChecked /><span className="checkmark"><Check size={12} /></span> Keep me signed in</label>
            <button className="submit-button" type="submit" disabled={loading}>{loading ? 'Signing in…' : 'Sign in'} {!loading && <ArrowRight size={18} />}</button>
          </form>

          <div className="secure-note"><ShieldCheck size={15} /> Your connection is protected with enterprise-grade security.</div>
        </div>
      </section>
    </main>
  );
}
