import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api';
import { useTheme } from '../ThemeContext';
import {
  Shield, Mail, Lock, User as UserIcon,
  Building, ArrowRight, Activity, CheckCircle2,
  Sun, Moon
} from 'lucide-react';

function Auth() {
  const [isLogin, setIsLogin] = useState(true);
  const [formData, setFormData] = useState({
    name: '', email: '', password: '', organization_name: '', role: 'agent',
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const { theme, toggleTheme } = useTheme();

  const handleChange = (e) => setFormData({ ...formData, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const endpoint = isLogin ? '/login' : '/register';
      const payload = isLogin
        ? { email: formData.email, password: formData.password }
        : { name: formData.name, email: formData.email, password: formData.password, organization_name: formData.organization_name || undefined, role: formData.role };
      const { data } = await api.post(endpoint, payload);
      localStorage.setItem('token', data.token);
      localStorage.setItem('user', JSON.stringify(data.user));
      navigate('/dashboard');
    } catch (err) {
      setError(err.response?.data?.message || 'Authentication failed. Please verify your credentials.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col md:flex-row relative overflow-hidden" style={{ backgroundColor: 'var(--bg-base)', color: 'var(--text-primary)' }}>

      {/* Theme toggle — top right */}
      <button onClick={toggleTheme} className="theme-toggle absolute top-4 right-4 z-50">
        {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
      </button>

      {/* Left: Feature banner */}
      <section className="hidden md:flex md:w-1/2 flex-col justify-between p-16 border-r relative z-10" style={{ borderColor: 'var(--border-default)', backgroundColor: 'var(--bg-surface)' }}>
        <div className="bg-grid-pattern absolute inset-0 pointer-events-none opacity-60" />

        <div className="flex items-center gap-2.5 relative z-20">
          <div className="w-9 h-9 rounded-xl flex items-center justify-center font-black text-sm" style={{ backgroundColor: 'var(--btn-bg)', color: 'var(--btn-text)' }}>
            PD
          </div>
          <span className="font-black text-lg tracking-tight">PulseDesk</span>
        </div>

        <div className="space-y-8 max-w-lg relative z-20">
          <div className="space-y-3">
            <h1 className="text-3xl lg:text-4xl font-black tracking-tight leading-tight">
              Next-generation support desk built for scale.
            </h1>
            <p className="text-sm leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
              Unify support channels, manage SLA targets with precision, and isolate customer data securely in a modern multi-tenant workspace.
            </p>
          </div>

          <div className="space-y-3">
            {[
              { title: 'Multi-tenant Architecture', desc: 'Secure data separation at the database scope layer guarantees workspace privacy.' },
              { title: 'Priority SLA Targets', desc: 'Dynamic countdown timers alert agents of pending deadline breaches in real time.' },
              { title: 'Secure Internal Notes', desc: 'Separate public customer threads from private team notes on the fly.' },
            ].map(f => (
              <div key={f.title} className="flex items-start gap-4 p-4 rounded-xl" style={{ border: '1px solid var(--border-default)', backgroundColor: 'var(--bg-card)' }}>
                <CheckCircle2 className="w-5 h-5 shrink-0 mt-0.5" style={{ color: 'var(--text-primary)' }} />
                <div>
                  <h3 className="text-sm font-bold">{f.title}</h3>
                  <p className="text-xs mt-1 leading-relaxed" style={{ color: 'var(--text-secondary)' }}>{f.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        <p className="text-xs relative z-20" style={{ color: 'var(--text-muted)' }}>© 2026 PulseDesk Technologies. All rights reserved.</p>
      </section>

      {/* Right: Auth card */}
      <section className="flex-1 flex items-center justify-center p-6 md:p-16 relative z-10">
        <div className="w-full max-w-md premium-panel p-8 md:p-10 rounded-2xl animate-fade-in-up">

          <div className="mb-7">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-widest mb-4" style={{ border: '1px solid var(--border-default)', backgroundColor: 'var(--bg-input)', color: 'var(--text-secondary)' }}>
              <Activity className="w-3 h-3" /> PulseDesk SaaS
            </div>
            <h2 className="text-2xl font-black tracking-tight leading-none">
              {isLogin ? 'Welcome back' : 'Create your workspace'}
            </h2>
            <p className="text-xs mt-2 leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
              {isLogin ? 'Sign in to access your support dashboard.' : 'Set up your workspace credentials and claim your role.'}
            </p>
          </div>

          {error && (
            <div className="flex items-start gap-2.5 px-4 py-3 rounded-xl mb-5 text-xs" style={{ backgroundColor: 'rgba(239,68,68,0.08)', border: '1px solid rgba(239,68,68,0.2)', color: '#f87171' }}>
              <Shield className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            {!isLogin && (
              <div>
                <label htmlFor="auth-name" className="block text-[9px] font-bold uppercase tracking-widest mb-1.5" style={{ color: 'var(--text-muted)' }}>Full Name</label>
                <div className="relative">
                  <UserIcon className="w-4 h-4 absolute left-3.5 top-3.5" style={{ color: 'var(--text-muted)' }} />
                  <input id="auth-name" type="text" name="name" value={formData.name} onChange={handleChange} required className="w-full pl-10 pr-4 py-3 premium-input rounded-xl text-sm" placeholder="Raghav Mishra" />
                </div>
              </div>
            )}

            <div>
              <label htmlFor="auth-email" className="block text-[9px] font-bold uppercase tracking-widest mb-1.5" style={{ color: 'var(--text-muted)' }}>Email Address</label>
              <div className="relative">
                <Mail className="w-4 h-4 absolute left-3.5 top-3.5" style={{ color: 'var(--text-muted)' }} />
                <input id="auth-email" type="email" name="email" value={formData.email} onChange={handleChange} required className="w-full pl-10 pr-4 py-3 premium-input rounded-xl text-sm" placeholder="email@example.com" />
              </div>
            </div>

            <div>
              <label htmlFor="auth-password" className="block text-[9px] font-bold uppercase tracking-widest mb-1.5" style={{ color: 'var(--text-muted)' }}>Password</label>
              <div className="relative">
                <Lock className="w-4 h-4 absolute left-3.5 top-3.5" style={{ color: 'var(--text-muted)' }} />
                <input id="auth-password" type="password" name="password" value={formData.password} onChange={handleChange} required className="w-full pl-10 pr-4 py-3 premium-input rounded-xl text-sm" placeholder="••••••••" />
              </div>
            </div>

            {!isLogin && (
              <>
                <div>
                  <label htmlFor="auth-org" className="block text-[9px] font-bold uppercase tracking-widest mb-1.5" style={{ color: 'var(--text-muted)' }}>Organization Name</label>
                  <div className="relative">
                    <Building className="w-4 h-4 absolute left-3.5 top-3.5" style={{ color: 'var(--text-muted)' }} />
                    <input id="auth-org" type="text" name="organization_name" value={formData.organization_name} onChange={handleChange} className="w-full pl-10 pr-4 py-3 premium-input rounded-xl text-sm" placeholder="NMG Technologies" />
                  </div>
                </div>

                <div>
                  <label className="block text-[9px] font-bold uppercase tracking-widest mb-2" style={{ color: 'var(--text-muted)' }}>Claim Workspace Role</label>
                  <div className="grid grid-cols-3 gap-2">
                    {['customer', 'agent', 'admin'].map((role) => (
                      <button key={role} type="button" onClick={() => setFormData({ ...formData, role })}
                        className="py-2 text-xs font-bold rounded-xl capitalize cursor-pointer transition"
                        style={{
                          border: `1px solid ${formData.role === role ? 'var(--border-hover)' : 'var(--border-default)'}`,
                          backgroundColor: formData.role === role ? 'var(--btn-bg)' : 'transparent',
                          color: formData.role === role ? 'var(--btn-text)' : 'var(--text-secondary)',
                        }}
                      >{role}</button>
                    ))}
                  </div>
                </div>
              </>
            )}

            <button type="submit" disabled={loading}
              className="w-full py-3.5 btn-primary rounded-xl text-sm font-bold transition flex items-center justify-center gap-2 uppercase tracking-wider mt-2 cursor-pointer"
            >
              {loading ? 'Processing…' : (isLogin ? 'Sign In' : 'Create Account')}
              {!loading && <ArrowRight className="w-4 h-4" />}
            </button>
          </form>

          <div className="mt-6 pt-5 text-center" style={{ borderTop: '1px solid var(--border-default)' }}>
            <button type="button" onClick={() => { setIsLogin(!isLogin); setError(''); }}
              className="text-xs font-bold cursor-pointer transition" style={{ color: 'var(--text-secondary)' }}
              onMouseEnter={e => e.target.style.color = 'var(--text-primary)'}
              onMouseLeave={e => e.target.style.color = 'var(--text-secondary)'}
            >
              {isLogin ? "Don't have an account? Register" : 'Already have an account? Sign in'}
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}

export default Auth;