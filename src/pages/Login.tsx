import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { 
  Droplet, 
  Mail, 
  Lock, 
  ShieldAlert, 
  ArrowRight, 
  User, 
  UserCheck, 
  Database,
  ArrowLeft
} from 'lucide-react';
import { motion } from 'motion/react';

export const Login: React.FC = () => {
  const { login, loginDemo, error, clearError, loading } = useAuth();
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [formError, setFormError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    clearError();

    if (!email || !password) {
      setFormError('Please fill out all fields.');
      return;
    }

    try {
      await login(email, password);
      navigate('/dashboard');
    } catch (err: any) {
      console.error(err);
      setFormError(err.message || 'Credentials invalid. Check inputs or use Demo Login.');
    }
  };

  const handleDemoLogin = (role: 'donor' | 'recipient' | 'admin') => {
    clearError();
    setFormError(null);
    loginDemo(role);
    if (role === 'admin') {
      navigate('/admin');
    } else {
      navigate('/dashboard');
    }
  };

  return (
    <div id="login_page" className="min-h-[calc(100vh-4rem)] flex items-center justify-center relative py-16 px-4 sm:px-6 lg:px-8 bg-gray-50/30">
      
      {/* Visual background decor */}
      <div className="absolute top-10 left-10 w-48 h-48 bg-red-100 rounded-full blur-3xl opacity-40" />
      <div className="absolute bottom-10 right-10 w-72 h-72 bg-red-200 rounded-full blur-3xl opacity-20" />

      <div className="max-w-md w-full space-y-8 relative z-10">
        
        {/* Back Link */}
        <div className="text-left">
          <Link to="/" className="inline-flex items-center space-x-1 text-xs font-black uppercase tracking-wider text-gray-400 hover:text-red-600 transition-colors">
            <ArrowLeft className="h-4 w-4" />
            <span>Back to Home</span>
          </Link>
        </div>

        {/* Card Header */}
        <div className="text-center">
          <motion.div
            initial={{ scale: 0.9 }}
            animate={{ scale: 1 }}
            className="inline-flex h-12 w-12 items-center justify-center rounded-xl bg-red-600 text-white shadow-lg shadow-red-200 mb-4"
          >
            <Droplet className="h-6 w-6 fill-current" />
          </motion.div>
          <h2 className="text-4xl font-black tracking-tight text-gray-950 leading-none">
            Sign In
          </h2>
          <p className="mt-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">
            Or{' '}
            <Link to="/register" className="font-black text-red-600 hover:text-red-700 transition-colors">
              register a new account
            </Link>
          </p>
        </div>

        {/* Auth Box */}
        <div className="bg-white p-8 rounded-[32px] border border-gray-100 shadow-sm space-y-6">
          
          {(formError || error) && (
            <div className="p-4 bg-red-50 border border-red-100 rounded-2xl text-xs text-red-600 flex items-start space-x-2 text-left font-medium">
              <ShieldAlert className="h-4 w-4 shrink-0 mt-0.5 text-red-600" />
              <span>{formError || error}</span>
            </div>
          )}

          <form className="space-y-5" onSubmit={handleSubmit}>
            <div className="text-left space-y-1.5">
              <label htmlFor="email" className="text-[10px] font-bold text-gray-400 uppercase tracking-wider block">
                Email Address
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
                  <Mail className="h-4 w-4 text-gray-400" />
                </div>
                <input
                  id="email"
                  type="email"
                  required
                  placeholder="name@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full pl-10 pr-4 py-3 border border-gray-200 rounded-xl text-sm font-medium focus:outline-none focus:border-red-500 transition-all"
                />
              </div>
            </div>

            <div className="text-left space-y-1.5">
              <div className="flex justify-between items-center">
                <label htmlFor="password" className="text-[10px] font-bold text-gray-400 uppercase tracking-wider block">
                  Password
                </label>
                <span className="text-[10px] font-black uppercase tracking-wider text-gray-400 hover:text-red-600 cursor-pointer">
                  Forgot?
                </span>
              </div>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
                  <Lock className="h-4 w-4 text-gray-400" />
                </div>
                <input
                  id="password"
                  type="password"
                  required
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full pl-10 pr-4 py-3 border border-gray-200 rounded-xl text-sm font-medium focus:outline-none focus:border-red-500 transition-all"
                />
              </div>
            </div>

            <button
              id="login_submit_btn"
              type="submit"
              disabled={loading}
              className="w-full flex items-center justify-center space-x-2 bg-red-600 hover:bg-red-700 text-white font-black text-xs uppercase tracking-wider py-4 rounded-xl shadow-md shadow-red-200 transition-all cursor-pointer"
            >
              <span>{loading ? 'Authenticating...' : 'Sign In'}</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </form>

          {/* Quick Demo Section (Stripe Style Capsule) */}
          <div className="pt-6 border-t border-gray-100 space-y-4">
            <div className="text-center">
              <span className="inline-flex items-center space-x-1 text-[10px] font-bold text-gray-400 uppercase tracking-wider">
                <Database className="h-3.5 w-3.5" />
                <span>One-Click Demo Roles</span>
              </span>
              <p className="text-[10px] text-gray-400 font-medium mt-1">
                Skip credential setup to preview the complete system experience:
              </p>
            </div>

            <div className="grid grid-cols-3 gap-2">
              <button
                type="button"
                id="demo_donor_btn"
                onClick={() => handleDemoLogin('donor')}
                className="flex flex-col items-center justify-center p-3 rounded-xl border border-gray-100 bg-gray-50/50 hover:bg-red-50 hover:border-red-200 transition-all text-center group cursor-pointer"
              >
                <User className="h-4 w-4 text-gray-400 group-hover:text-red-600 mb-1" />
                <span className="text-[10px] font-black text-gray-500 uppercase tracking-wider group-hover:text-red-700">Donor</span>
                <span className="text-[8px] font-medium text-gray-400 mt-0.5">Michael C.</span>
              </button>

              <button
                type="button"
                id="demo_recipient_btn"
                onClick={() => handleDemoLogin('recipient')}
                className="flex flex-col items-center justify-center p-3 rounded-xl border border-gray-100 bg-gray-50/50 hover:bg-red-50 hover:border-red-200 transition-all text-center group cursor-pointer"
              >
                <UserCheck className="h-4 w-4 text-gray-400 group-hover:text-red-600 mb-1" />
                <span className="text-[10px] font-black text-gray-500 uppercase tracking-wider group-hover:text-red-700">Recipient</span>
                <span className="text-[8px] font-medium text-gray-400 mt-0.5">Emily D.</span>
              </button>

              <button
                type="button"
                id="demo_admin_btn"
                onClick={() => handleDemoLogin('admin')}
                className="flex flex-col items-center justify-center p-3 rounded-xl border border-gray-100 bg-gray-50/50 hover:bg-red-50 hover:border-red-200 transition-all text-center group cursor-pointer"
              >
                <ShieldAlert className="h-4 w-4 text-gray-400 group-hover:text-red-600 mb-1" />
                <span className="text-[10px] font-black text-gray-500 uppercase tracking-wider group-hover:text-red-700">Admin</span>
                <span className="text-[8px] font-medium text-gray-400 mt-0.5">Alex V.</span>
              </button>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
};
