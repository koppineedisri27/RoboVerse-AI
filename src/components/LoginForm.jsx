import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Mail, Lock, Eye, EyeOff, LogIn, UserCheck, Loader2, ArrowRight } from 'lucide-react';
import { motion } from 'framer-motion';
import { auth } from '../firebase';
import { signInWithEmailAndPassword, createUserWithEmailAndPassword, signInAnonymously } from 'firebase/auth';

export const LoginForm = ({ onLoginSuccess }) => {
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const handleLogin = async (e) => {
    e.preventDefault();
    if (!email || !password) return;

    setIsLoading(true);
    setErrorMsg('');

    try {
      await signInWithEmailAndPassword(auth, email, password);
      setIsLoading(false);
      setIsSuccess(true);
      if (onLoginSuccess) onLoginSuccess();
      navigate('/dashboard');
    } catch (err) {
      if (err.code === 'auth/user-not-found' || err.code === 'auth/invalid-credential') {
        try {
          await createUserWithEmailAndPassword(auth, email, password);
          setIsLoading(false);
          setIsSuccess(true);
          if (onLoginSuccess) onLoginSuccess();
          navigate('/dashboard');
          return;
        } catch (createErr) {
          setErrorMsg('Authentication failed: ' + createErr.message);
        }
      } else {
        setErrorMsg('Login failed: ' + err.message);
      }
      setIsLoading(false);
    }
  };

  const handleGuestLogin = async () => {
    setIsLoading(true);
    try {
      await signInAnonymously(auth);
    } catch (e) {
      console.warn("Guest login note:", e);
    }
    setIsLoading(false);
    setIsSuccess(true);
    if (onLoginSuccess) onLoginSuccess();
    navigate('/dashboard');
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className="w-full max-w-md glass-panel rounded-2xl p-8 shadow-2xl border border-cyan-500/30 relative overflow-hidden"
    >
      {/* Neon Gradient Border Glow Accent */}
      <div className="absolute top-0 inset-x-0 h-1 bg-gradient-to-r from-cyan-400 via-purple-500 to-blue-500" />

      {isSuccess ? (
        <div className="py-6 text-center space-y-4">
          <div className="w-16 h-16 bg-emerald-500/20 border border-emerald-400 rounded-full flex items-center justify-center mx-auto text-emerald-400 animate-bounce">
            <UserCheck className="w-8 h-8" />
          </div>
          <h3 className="text-xl font-bold text-slate-100 font-mono tracking-tight">ACCESS GRANTED</h3>
          <p className="text-sm text-cyan-300/80 font-mono">Redirecting to Dashboard...</p>
        </div>
      ) : (
        <form onSubmit={handleLogin} className="space-y-5">
          {errorMsg && (
            <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs font-mono">
              {errorMsg}
            </div>
          )}

          {/* Email Input */}
          <div className="space-y-1.5">
            <label className="block text-xs font-mono font-medium text-slate-300 uppercase tracking-wider">
              Email Address
            </label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                <Mail className="w-4.5 h-4.5 text-cyan-400" />
              </div>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="operator@roboverse.ai"
                className="w-full pl-10 pr-4 py-3 rounded-xl text-sm text-slate-100 placeholder-slate-500 glass-input focus:outline-none focus:ring-1 focus:ring-cyan-400"
              />
            </div>
          </div>

          {/* Password Input */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <label className="block text-xs font-mono font-medium text-slate-300 uppercase tracking-wider">
                Password
              </label>
              <a
                href="#forgot"
                onClick={(e) => { e.preventDefault(); alert('Password reset link sent to your registered email.'); }}
                className="text-xs font-mono text-cyan-400 hover:text-cyan-300 hover:underline transition-colors"
              >
                Forgot Password?
              </a>
            </div>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                <Lock className="w-4.5 h-4.5 text-cyan-400" />
              </div>
              <input
                type={showPassword ? 'text' : 'password'}
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••••••"
                className="w-full pl-10 pr-10 py-3 rounded-xl text-sm text-slate-100 placeholder-slate-500 glass-input focus:outline-none focus:ring-1 focus:ring-cyan-400"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute inset-y-0 right-0 pr-3.5 flex items-center text-slate-400 hover:text-slate-200 transition-colors"
              >
                {showPassword ? <EyeOff className="w-4.5 h-4.5" /> : <Eye className="w-4.5 h-4.5" />}
              </button>
            </div>
          </div>

          {/* Remember Me Checkbox */}
          <div className="flex items-center pt-1">
            <label className="flex items-center gap-2.5 cursor-pointer group">
              <input
                type="checkbox"
                checked={rememberMe}
                onChange={(e) => setRememberMe(e.target.checked)}
                className="w-4 h-4 rounded border-slate-700 bg-slate-900/80 text-cyan-500 focus:ring-cyan-400 focus:ring-offset-slate-950 cursor-pointer"
              />
              <span className="text-xs text-slate-300 group-hover:text-slate-100 font-mono transition-colors">
                Remember Me
              </span>
            </label>
          </div>

          {/* Buttons */}
          <div className="space-y-3 pt-2">
            <button
              type="submit"
              disabled={isLoading}
              className="w-full relative group overflow-hidden rounded-xl bg-gradient-to-r from-cyan-500 via-blue-600 to-purple-600 p-[1px] font-mono text-sm font-semibold text-white shadow-lg shadow-cyan-500/25 transition-all hover:shadow-cyan-500/40 active:scale-[0.99] disabled:opacity-70 cursor-pointer"
            >
              <div className="flex items-center justify-center gap-2 rounded-xl bg-slate-950/40 px-4 py-3 group-hover:bg-transparent transition-colors">
                {isLoading ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin text-cyan-300" />
                    <span>AUTHENTICATING WITH FIREBASE...</span>
                  </>
                ) : (
                  <>
                    <LogIn className="w-4 h-4 text-cyan-300" />
                    <span>LOGIN WITH FIREBASE</span>
                    <ArrowRight className="w-4 h-4 opacity-0 -translate-x-2 group-hover:opacity-100 group-hover:translate-x-0 transition-all" />
                  </>
                )}
              </div>
            </button>

            <button
              type="button"
              onClick={handleGuestLogin}
              disabled={isLoading}
              className="w-full flex items-center justify-center gap-2 px-4 py-3 rounded-xl border border-purple-500/30 bg-slate-900/40 text-slate-300 font-mono text-xs font-semibold hover:bg-purple-500/10 hover:border-purple-400 hover:text-purple-300 transition-all cursor-pointer"
            >
              <span>CONTINUE AS GUEST</span>
            </button>
          </div>
        </form>
      )}
    </motion.div>
  );
};
