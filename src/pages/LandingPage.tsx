import React from 'react';
import { Palette, Sparkles, Scissors, Droplet, Layers, Cloud, Zap, Database, Copy, Loader2 } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { useNavigate } from 'react-router-dom';
import { auth } from '../lib/firebase';

export function LandingPage() {
  const { user, isSigningIn, signInWithGoogle } = useAuth();
  const navigate = useNavigate();

  return (
    <div className="bg-background text-on-background min-h-screen font-body selection:bg-primary-container/30">
      {/* TopNavBar */}
      <header className="fixed top-0 w-full z-50 bg-surface/80 backdrop-blur-xl shadow-[0_0_40px_rgba(138,43,226,0.08)] border-b border-outline-variant/20">
        <nav className="flex justify-between items-center px-8 py-4 max-w-7xl mx-auto font-headline tracking-tight">
          <div className="text-2xl font-bold text-on-surface tracking-tighter">BrandFlow</div>
          <div className="flex items-center space-x-6">
            {!user ? (
              <>
                <button 
                  onClick={() => navigate('/login')} 
                  className="text-on-surface-variant hover:text-on-surface transition-all duration-300 font-medium"
                >
                  Login
                </button>
                <button 
                  onClick={() => navigate('/signup')} 
                  className="primary-gradient text-on-primary px-6 py-2 rounded-lg font-bold scale-95 active:scale-90 transition-all duration-300 shadow-[0_0_20px_rgba(156,66,244,0.4)] flex items-center gap-2"
                >
                  Get Started
                </button>
              </>
            ) : (
              <button onClick={() => navigate('/dashboard')} className="primary-gradient text-on-primary px-6 py-2 rounded-lg font-bold scale-95 active:scale-90 transition-all duration-300 shadow-[0_0_20px_rgba(156,66,244,0.4)]">Go to Dashboard</button>
            )}
          </div>
        </nav>
      </header>

      <main className="pt-24">
        {/* Hero Section */}
        <section className="relative min-h-[921px] flex items-center px-8 max-w-7xl mx-auto overflow-hidden">
          <div className="grid md:grid-cols-2 gap-12 items-center">
            <div className="z-10">
              <h1 className="headline-font text-6xl md:text-7xl font-bold leading-tight tracking-tighter mb-6 text-on-surface">
                BrandFlow: Your <span className="text-primary">Identity</span>, Our Intelligence.
              </h1>
              <p className="text-on-surface-variant text-xl md:text-2xl mb-10 max-w-xl leading-relaxed">
                Transform your brand assets into professional social media designs in seconds using advanced AI Agents.
              </p>
              <div className="flex flex-col sm:flex-row gap-4">
                <button 
                  onClick={() => navigate(user ? '/dashboard' : '/signup')} 
                  className="primary-gradient text-on-primary px-8 py-4 rounded font-bold text-lg hover:brightness-110 transition-all shadow-[0_0_30px_rgba(156,66,244,0.3)] text-center flex items-center justify-center gap-2"
                >
                  Start Creating for Free
                </button>
                <button className="bg-surface-container-highest border border-primary/30 px-8 py-4 rounded font-bold text-lg hover:border-primary transition-all">
                  Watch Demo
                </button>
              </div>
            </div>
            <div className="relative">
              {/* Glass UI Visual Placeholder */}
              <div className="relative aspect-square rounded-full bg-gradient-to-br from-primary-dim/20 to-transparent blur-3xl absolute -z-10"></div>
              <div className="glass-panel p-8 rounded-2xl relative border-primary/20 neon-glow">
                <img alt="BrandFlow Interface" className="rounded-xl w-full h-full object-cover shadow-2xl" src="https://lh3.googleusercontent.com/aida-public/AB6AXuD8lSRlSZkfhZbX9EIq4MsIvyejJ0tMsy3PoEMDwfo7d2yQXqSx3nqV2jNy_wAG1z4E9H-EuKMh3NBCh0CtkSNQHEnOq_VMz8-QqWyhjHoBHfQXNTDLiVeo6RNhHbB5qbAiNpWvY9ufrFS44lqS1W9-EoxtlA9QSDNVjXG_cmTjfe9P_JuaeXkQNazaWOAMQp7gwDsS9A5sBcf37QNQQpMEyoS-g2G5UyTU9atnB6rd7_unLTe2CLPvTRJUXgRpIz-AGVdTsirBFJ4" />
                <div className="absolute -bottom-6 -right-6 glass-panel p-4 rounded-xl border-primary/30 animate-pulse">
                  <div className="flex items-center gap-3">
                    <div className="w-3 h-3 rounded-full bg-primary shadow-[0_0_10px_#ca98ff]"></div>
                    <span className="text-sm font-medium tracking-widest uppercase">AI Agent Active</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* The Agents Section */}
        <section id="platform" className="py-24 px-8 max-w-7xl mx-auto">
          <div className="mb-16">
            <h2 className="headline-font text-4xl font-bold mb-4 tracking-tight">The <span className="text-primary-dim">Agents</span> Core</h2>
            <p className="text-on-surface-variant text-lg max-w-2xl">Specialized intelligence modules designed to automate every facet of your digital presence.</p>
          </div>
          <div className="grid md:grid-cols-3 gap-8">
            {/* Card 1 */}
            <div className="group surface-container-low p-8 rounded-xl border-l-2 border-transparent hover:border-primary hover:bg-surface-container-high transition-all duration-500 glass-panel">
              <Palette className="text-primary mb-6" size={40} />
              <h3 className="headline-font text-2xl font-bold mb-4">Social Creator Agent</h3>
              <p className="text-on-surface-variant leading-relaxed mb-6">Automated design of consistent, brand-aware posts across all major social networks simultaneously.</p>
              <div className="text-primary-fixed-dim text-sm font-bold tracking-widest flex items-center gap-2">
                EXPLORE CAPABILITIES <span className="text-sm">→</span>
              </div>
            </div>
            {/* Card 2 */}
            <div className="group surface-container-low p-8 rounded-xl border-l-2 border-transparent hover:border-primary hover:bg-surface-container-high transition-all duration-500 glass-panel">
              <Sparkles className="text-primary mb-6" size={40} />
              <h3 className="headline-font text-2xl font-bold mb-4">The Mimic Agent</h3>
              <p className="text-on-surface-variant leading-relaxed mb-6">Replicate any high-performing design style instantly while staying perfectly aligned with your core identity.</p>
              <div className="text-primary-fixed-dim text-sm font-bold tracking-widest flex items-center gap-2">
                EXPLORE CAPABILITIES <span className="text-sm">→</span>
              </div>
            </div>
            {/* Card 3 */}
            <div className="group surface-container-low p-8 rounded-xl border-l-2 border-transparent hover:border-primary hover:bg-surface-container-high transition-all duration-500 glass-panel">
              <Scissors className="text-primary mb-6" size={40} />
              <h3 className="headline-font text-2xl font-bold mb-4">Clean Cut Agent</h3>
              <p className="text-on-surface-variant leading-relaxed mb-6">Surgical background removal for complex products. Perfect for apparel, accessories, and tech hardware.</p>
              <div className="text-primary-fixed-dim text-sm font-bold tracking-widest flex items-center gap-2">
                EXPLORE CAPABILITIES <span className="text-sm">→</span>
              </div>
            </div>
          </div>
        </section>

        {/* Why Choose Us */}
        <section id="solutions" className="py-24 bg-surface-container-low">
          <div className="px-8 max-w-7xl mx-auto">
            <div className="flex flex-col md:flex-row justify-between items-end mb-20 gap-8">
              <div className="max-w-2xl">
                <h2 className="headline-font text-5xl font-bold mb-6 tracking-tight">Engineered for <span className="text-primary italic">Perfection</span>.</h2>
                <p className="text-on-surface-variant text-xl">We don't just generate content; we preserve the soul of your brand through neural precision.</p>
              </div>
              <div className="surface-container-highest p-1 px-4 rounded-full border border-outline-variant/30 text-sm font-medium">
                BENCHMARKED PERFORMANCE 2024
              </div>
            </div>
            <div className="grid md:grid-cols-4 gap-12">
              <div className="space-y-4">
                <Droplet className="text-primary-dim" size={32} />
                <h4 className="font-bold text-lg">Extreme Accuracy in Brand Colors</h4>
                <p className="text-on-surface-variant text-sm">Neural matching ensures your exact hex codes are respected across all dynamic lighting environments.</p>
              </div>
              <div className="space-y-4">
                <Layers className="text-primary-dim" size={32} />
                <h4 className="font-bold text-lg">Automatic Product Recognition</h4>
                <p className="text-on-surface-variant text-sm">Our AI detects hoodies, pens, and complex items to apply specific shadow and depth logic automatically.</p>
              </div>
              <div className="space-y-4">
                <Cloud className="text-primary-dim" size={32} />
                <h4 className="font-bold text-lg">Cloud-Based Asset Management</h4>
                <p className="text-on-surface-variant text-sm">Sync your entire brand DNA across teams with real-time updates and lightning-fast retrieval.</p>
              </div>
              <div className="space-y-4">
                <Zap className="text-primary-dim" size={32} />
                <h4 className="font-bold text-lg">Cost & Time Efficiency</h4>
                <p className="text-on-surface-variant text-sm">Reduce studio overhead by up to 85% while increasing content output by 10x per designer.</p>
              </div>
            </div>
          </div>
        </section>

        {/* How It Works Section */}
        <section id="case-studies" className="py-24 px-8 max-w-7xl mx-auto">
          <h2 className="headline-font text-4xl font-bold mb-16 text-center">From Asset to <span className="text-primary">Impact</span></h2>
          <div className="grid grid-cols-1 md:grid-cols-12 gap-6 auto-rows-[250px]">
            {/* Step 1 */}
            <div className="md:col-span-8 surface-container-high rounded-xl p-10 flex flex-col justify-between glass-panel">
              <div>
                <div className="w-10 h-10 rounded-full border border-primary flex items-center justify-center text-primary font-bold mb-6">01</div>
                <h3 className="headline-font text-3xl font-bold">Upload Logo (AI Analyzes DNA)</h3>
                <p className="text-on-surface-variant mt-4 max-w-md">Our engine breaks down your logo into core visual components, including typography, palettes, and stylistic weight.</p>
              </div>
              <div className="flex items-center gap-4 mt-8">
                <div className="h-1 w-full bg-surface-variant rounded-full overflow-hidden">
                  <div className="h-full w-1/3 primary-gradient"></div>
                </div>
                <span className="text-xs text-primary font-bold">ANALYZING...</span>
              </div>
            </div>
            {/* Step 2 */}
            <div className="md:col-span-4 surface-container-highest rounded-xl p-10 flex flex-col items-center justify-center text-center glass-panel">
              <div className="w-10 h-10 rounded-full border border-primary flex items-center justify-center text-primary font-bold mb-6">02</div>
              <Database className="text-primary-dim mb-4" size={64} />
              <h3 className="headline-font text-xl font-bold">Store in Firebase Profile</h3>
              <p className="text-on-surface-variant mt-2 text-sm">Secure, high-availability storage for your identity.</p>
            </div>
            {/* Step 3 */}
            <div className="md:col-span-12 surface-container-low rounded-xl p-10 flex flex-col md:flex-row items-center gap-12 glass-panel">
              <div className="md:w-1/2">
                <div className="w-10 h-10 rounded-full border border-primary flex items-center justify-center text-primary font-bold mb-6">03</div>
                <h3 className="headline-font text-3xl font-bold">Deploy Agents to generate content</h3>
                <p className="text-on-surface-variant mt-4">One-click deployment of your agents to produce endless variations of social content, banners, and product shoots.</p>
              </div>
              <div className="md:w-1/2 grid grid-cols-3 gap-4">
                <div className="aspect-square bg-surface-container-highest rounded-lg flex items-center justify-center">
                  <Copy className="text-primary/40" size={32} />
                </div>
                <div className="aspect-square bg-surface-container-highest rounded-lg flex items-center justify-center">
                  <Copy className="text-primary/40" size={32} />
                </div>
                <div className="aspect-square bg-surface-container-highest rounded-lg flex items-center justify-center">
                  <Copy className="text-primary/40" size={32} />
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="border-t border-white/10 bg-surface py-12 px-8">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-center">
          <div className="text-2xl font-bold text-white tracking-tighter font-headline mb-4 md:mb-0">BrandFlow</div>
          <div className="flex gap-6 text-sm text-on-surface-variant">
            <a href="#" className="hover:text-white transition-colors">Privacy</a>
            <a href="#" className="hover:text-white transition-colors">Terms</a>
            <a href="#" className="hover:text-white transition-colors">Contact</a>
          </div>
        </div>
      </footer>
    </div>
  );
}
