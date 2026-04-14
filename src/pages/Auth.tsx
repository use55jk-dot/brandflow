import React, { useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import { auth } from '../lib/firebase';
import { Loader2, Mail, Lock, User as UserIcon, ArrowLeft } from 'lucide-react';

export function Auth() {
  const { user, isSigningIn, signInWithGoogle, signInWithEmail, signUpWithEmail, resetPassword } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const isSignUp = location.pathname === '/signup';

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  const handleGoogleSignIn = async () => {
    await signInWithGoogle();
    if (auth.currentUser) {
      navigate('/dashboard');
    }
  };

  const handleResetPassword = async () => {
    setError('');
    setMessage('');
    if (!email) {
      setError('Please enter your email address to reset your password.');
      return;
    }
    try {
      await resetPassword(email);
      setMessage('Password reset email sent! Check your inbox.');
    } catch (err: any) {
      if (err.code === 'auth/user-not-found') {
        setError('No account found with this email address.');
      } else if (err.code === 'auth/invalid-email') {
        setError('Please enter a valid email address.');
      } else {
        setError(err.message || 'Failed to send password reset email.');
      }
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setMessage('');
    
    if (!email || !password) {
      setError('Please fill in all fields');
      return;
    }

    try {
      if (isSignUp) {
        await signUpWithEmail(email, password);
      } else {
        await signInWithEmail(email, password);
      }
      navigate('/dashboard');
    } catch (err: any) {
      if (err.code === 'auth/invalid-credential') {
        setError('Invalid email or password. If you signed up with Google, please use the "Continue with Google" button.');
      } else if (err.code === 'auth/email-already-in-use') {
        setError('An account already exists with this email address.');
      } else if (err.code === 'auth/weak-password') {
        setError('Password should be at least 6 characters.');
      } else {
        setError(err.message || 'An error occurred during authentication');
      }
    }
  };

  return (
    <div className="bg-background text-on-surface min-h-screen flex items-center justify-center p-6 relative overflow-hidden font-body selection:bg-primary/20">
      {/* Background Elements */}
      <div className="absolute inset-0 z-0 opacity-20 pointer-events-none">
        <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/carbon-fibre.png')]"></div>
      </div>
      <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-primary-dim/10 rounded-full blur-[120px] pointer-events-none"></div>
      <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-primary/10 rounded-full blur-[120px] pointer-events-none"></div>

      <button 
        onClick={() => navigate('/')}
        className="absolute top-8 left-8 z-20 flex items-center gap-2 text-on-surface-variant hover:text-primary transition-colors font-medium"
      >
        <ArrowLeft size={20} />
        Back to Home
      </button>

      <main className="glass-card w-full max-w-[440px] rounded-xl p-8 md:p-12 z-10 shadow-2xl relative">
        {/* Brand Identity */}
        <div className="flex flex-col items-center mb-10">
          <h1 className="font-headline text-3xl font-bold tracking-tighter text-white drop-shadow-[0_0_15px_rgba(138,43,226,0.4)]">BrandFlow</h1>
          <p className="text-on-surface-variant text-sm mt-2 font-medium tracking-wide uppercase">
            {isSignUp ? 'Initialize your workspace' : 'Enter the Archive'}
          </p>
        </div>

        {error && (
          <div className="mb-6 p-3 rounded-lg bg-error/10 border border-error/20 text-error text-sm text-center">
            {error}
          </div>
        )}
        
        {message && (
          <div className="mb-6 p-3 rounded-lg bg-primary/10 border border-primary/20 text-primary text-sm text-center">
            {message}
          </div>
        )}

        {/* Login Form */}
        <form className="space-y-6" onSubmit={handleSubmit}>
          {isSignUp && (
            <div className="space-y-2">
              <label className="block text-xs font-bold uppercase tracking-widest text-primary-dim px-1">Full Name</label>
              <div className="relative">
                <UserIcon className="absolute left-4 top-1/2 -translate-y-1/2 text-outline" size={18} />
                <input 
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full bg-surface-container-lowest border border-outline-variant text-on-surface py-4 pl-12 pr-4 rounded-lg focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary/40 transition-all duration-300 placeholder:text-outline/50" 
                  placeholder="Elias Thorne" 
                />
              </div>
            </div>
          )}

          <div className="space-y-2">
            <label className="block text-xs font-bold uppercase tracking-widest text-primary-dim px-1">Email Address</label>
            <div className="relative">
              <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-outline" size={18} />
              <input 
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full bg-surface-container-lowest border border-outline-variant text-on-surface py-4 pl-12 pr-4 rounded-lg focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary/40 transition-all duration-300 placeholder:text-outline/50" 
                placeholder="curator@brandflow.io" 
              />
            </div>
          </div>

          <div className="space-y-2">
            <div className="flex justify-between items-center px-1">
              <label className="block text-xs font-bold uppercase tracking-widest text-primary-dim">Password</label>
              {!isSignUp && (
                <button 
                  type="button" 
                  onClick={handleResetPassword}
                  className="text-[10px] uppercase font-bold text-outline hover:text-primary transition-colors"
                >
                  Forgot?
                </button>
              )}
            </div>
            <div className="relative">
              <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-outline" size={18} />
              <input 
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full bg-surface-container-lowest border border-outline-variant text-on-surface py-4 pl-12 pr-4 rounded-lg focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary/40 transition-all duration-300 placeholder:text-outline/50" 
                placeholder="••••••••••••" 
              />
            </div>
          </div>

          <button 
            type="submit"
            disabled={isSigningIn}
            className="w-full bg-gradient-to-br from-primary-dim to-primary text-on-primary py-4 rounded-lg font-bold tracking-tight hover:shadow-[0_0_20px_rgba(138,43,226,0.4)] hover:scale-[1.02] active:scale-[0.98] transition-all duration-200 disabled:opacity-70 disabled:cursor-not-allowed flex justify-center items-center gap-2"
          >
            {isSigningIn ? <Loader2 size={20} className="animate-spin" /> : null}
            {isSignUp ? 'Create Account' : 'Sign In'}
          </button>
        </form>

        <div className="relative my-8">
          <div className="absolute inset-0 flex items-center">
            <span className="w-full border-t border-outline-variant/30"></span>
          </div>
          <div className="relative flex justify-center text-xs uppercase tracking-[0.2em]">
            <span className="bg-surface-container-low px-4 text-outline font-medium">Or continue with</span>
          </div>
        </div>

        {/* Social Provider */}
        <button 
          onClick={handleGoogleSignIn}
          disabled={isSigningIn}
          className="w-full bg-transparent border border-outline-variant hover:border-primary/50 text-on-surface py-3.5 rounded-lg flex items-center justify-center gap-3 transition-all duration-300 group disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {isSigningIn ? (
            <Loader2 size={20} className="animate-spin text-primary" />
          ) : (
            <svg fill="none" height="20" viewBox="0 0 24 24" width="20" xmlns="http://www.w3.org/2000/svg" className="opacity-80 group-hover:opacity-100 transition-opacity">
              <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"></path>
              <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"></path>
              <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l3.66-2.84z" fill="#FBBC05"></path>
              <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"></path>
            </svg>
          )}
          <span className="font-medium text-sm tracking-wide">Continue with Google</span>
        </button>

        {/* Footer Toggle */}
        <div className="mt-10 text-center">
          <p className="text-on-surface-variant text-sm font-medium">
            {isSignUp ? "Already have an account?" : "Don't have an account?"}
            <Link to={isSignUp ? "/login" : "/signup"} className="text-primary hover:text-primary-dim transition-colors font-bold ml-1">
              {isSignUp ? "Login" : "Sign up"}
            </Link>
          </p>
        </div>
      </main>
    </div>
  );
}
