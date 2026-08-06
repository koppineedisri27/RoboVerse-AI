import React, { useState } from 'react';
import { Mail, Lock, Eye, EyeOff, LogIn, PlayCircle, Loader2, ArrowRight } from 'lucide-react';
import { motion } from 'framer-motion';

export const LoginCard = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [loginSuccess, setLoginSuccess] = useState(false);

  const handleLogin = (e) => {
    e.preventDefault();
    if (!email || !password) return;

    setIsLoading(true);
    // Simulate frontend state transition delay
    setTimeout(() => {
      setIsLoading(false);
      setLoginSuccess(true);
    }, 1500);
  };

  const handleDemoMode = () => {
    setIsLoading(true);
    setTimeout(() => {
      setIsLoading(false);
      setLoginSuccess(true);
    }, 1000);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20, scale: 0.98 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: 0.5, ease: 'easeOut' }}
      className="w-full max-w-md glass-panel rounded-2xl p-8 shadow-2xl border border-cyan-500/30 relative overflow-hidden"
    >
      {/* Top Accent Line */}
      <div className="absolute top-0 inset-x-0 h-1 bg-gradient-to-r from-transparent via-cyan-400 to-transparent" />

      {loginSuccess ? (
        <div className="py-8 text-center space-y-4">
          <div className="w-16 h-16 bg-emerald-500/20 border border-emerald-400 rounded-full flex items-center justify-center mx-auto text-emerald-400 animate-bounce">
            <LogIn className="w-8 h-8" />
          </div>
          <h3 className="text-xl font-bold text-slate-100 font-mono">AUTHENTICATION GRANTED</h3>
          <p className="text-sm text-cyan-300/80 font-mono">Initializing Teleoperation Node...</p>
          <button
            onClick={() => setLoginSuccess(false)}
            className="mt-4 px-4 py-2 text-xs font-mono text-cyan-400 underline hover:text-cyan-300"
          >
            Reset Form State
          </button>
        </div>
      ) : (
        <form onSubmit={handleLogin} className="space-y-6">
          {/* Email Field */}
          <div className="space-y-2">
            <label className="block text-xs font-mono font-medium text-slate-300 uppercase tracking-wider">
              Operator Email
            </label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                <Mail className="w-4 h-4 text-cyan-400" />
              </div>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="operator@roboverse.ai"
                className="w-full pl-10 pr-4 py-3 rounded-xl text-sm font-sans text-slate-100 placeholder-slate-500 glass-input focus:outline-none focus:ring-1 focus:ring-cyan-400"
              />
            </div>
          </div>

          {/* Password Field */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label className="block text-xs font-mono font-medium text-slate-300 uppercase tracking-wider">
                Security Key
              </label>
              <a
                href="#forgot"
                onClick={(e) => { e.preventDefault(); alert('Password reset module triggered.'); }}
                className="text-xs font-mono text-cyan-400 hover:text-cyan-300 hover:underline transition-colors"
              >
                Forgot Password?
              </a>
            </div>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                <Lock className="w-4 h-4 text-cyan-400" />
              </div>
              <input
                type={showPassword ? 'text' : 'password'}
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••••••"
                className="w-full pl-10 pr-10 py-3 rounded-xl text-sm font-sans text-slate-100 placeholder-slate-500 glass-input focus:outline-none focus:ring-1 focus:ring-cyan-400"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute inset-y-0 right-0 pr-3.5 flex items-center text-slate-400 hover:text-slate-200 transition-colors"
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          {/* Remember Me */}
          <div className="flex items-center">
            <label className="flex items-center gap-2.5 cursor-pointer group">
              <input
                type="checkbox"
                checked={rememberMe}
                onChange={(e) => setRememberMe(e.target.checked)}
                className="w-4 h-4 rounded border-slate-700 bg-slate-900/80 text-cyan-500 focus:ring-cyan-400 focus:ring-offset-slate-950 cursor-pointer"
              />
              <span className="text-xs text-slate-300 group-hover:text-slate-100 font-mono transition-colors">
                Remember Operator Session
              </span>
            </label>
          </div>

          {/* Action Buttons */}
          <div className="space-y-3 pt-2">
            <button
              type="submit"
              disabled={isLoading}
              className="w-full relative group overflow-hidden rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 p-[1px] font-mono text-sm font-semibold text-white shadow-lg shadow-cyan-500/25 transition-all hover:shadow-cyan-500/40 active:scale-[0.99] disabled:opacity-70 cursor-pointer"
            >
              <div className="flex items-center justify-center gap-2 rounded-xl bg-slate-950/40 px-4 py-3 group-hover:bg-transparent transition-colors">
                {isLoading ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin text-cyan-300" />
                    <span>AUTHENTICATING...</span>
                  </>
                ) : (
                  <>
                    <LogIn className="w-4 h-4 text-cyan-300" />
                    <span>LOGIN TO CONTROL PLATFORM</span>
                    <ArrowRight className="w-4 h-4 opacity-0 -translate-x-2 group-hover:opacity-100 group-hover:translate-x-0 transition-all" />
                  </>
                )}
              </div>
            </button>

            <button
              type="button"
              onClick={handleDemoMode}
              disabled={isLoading}
              className="w-full flex items-center justify-center gap-2 px-4 py-3 rounded-xl border border-cyan-500/30 bg-slate-900/40 text-slate-300 font-mono text-xs font-semibold hover:bg-cyan-500/10 hover:border-cyan-400 hover:text-cyan-300 transition-all cursor-pointer"
            >
              <PlayCircle className="w-4 h-4 text-cyan-400" />
              <span>ENTER DEMO MODE</span>
            </button>
          </div>
        </form>
      )}
    </motion.div>
  );
};
