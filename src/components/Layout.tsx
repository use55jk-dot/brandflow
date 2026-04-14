import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { LayoutDashboard, Brain, Sparkles, Box, Settings, Moon, Sun, Search, Bell, LogOut, Wand2 } from 'lucide-react';
import { useTheme } from '../contexts/ThemeContext';
import { useAuth } from '../contexts/AuthContext';

export function Layout({ children }: { children: React.ReactNode }) {
  const location = useLocation();
  const { theme, toggleTheme } = useTheme();
  const { user, logout } = useAuth();

  const navItems = [
    { name: 'Dashboard', path: '/dashboard', icon: LayoutDashboard },
    { name: 'Brand DNA', path: '/brand-dna', icon: Brain },
    { name: 'Creative Studio', path: '/creative-studio', icon: Sparkles },
    { name: 'Mimic Agent', path: '/mimic-agent', icon: Wand2 },
    { name: 'Assets Library', path: '/assets', icon: Box },
    { name: 'Products', path: '/products', icon: Box },
    { name: 'Settings', path: '/settings', icon: Settings },
  ];

  return (
    <div className="bg-surface text-on-surface selection:bg-primary selection:text-on-primary min-h-screen flex transition-colors duration-300">
      {/* SideNavBar */}
      <aside className="fixed left-0 top-0 h-full flex flex-col w-64 border-r border-outline-variant/30 bg-surface-container-low/60 backdrop-blur-xl shadow-[40px_0_40px_rgba(138,43,226,0.05)] z-50">
        <div className="p-6">
          <Link to="/" className="block text-xl font-bold text-on-surface tracking-tighter font-headline mb-1 hover:text-primary transition-colors">BrandFlow</Link>
          <div className="text-[10px] uppercase tracking-[0.2em] text-primary font-medium opacity-80">AI Branding Engine</div>
        </div>
        <nav className="px-4 space-y-2 mt-4 font-['Space_Grotesk'] text-sm tracking-tight">
          {navItems.map((item) => {
            const isActive = location.pathname === item.path;
            const Icon = item.icon;
            return (
              <Link
                key={item.name}
                to={item.path}
                className={`flex items-center gap-3 px-4 py-3 rounded-lg transition-all duration-300 ${
                  isActive
                    ? 'text-on-surface bg-surface-container-high border-l-2 border-primary scale-95'
                    : 'text-on-surface-variant hover:text-on-surface hover:bg-surface-container-high'
                }`}
              >
                <Icon className={isActive ? 'text-primary' : ''} size={20} />
                <span>{item.name}</span>
              </Link>
            );
          })}
        </nav>
        <div className="p-4 mt-8 space-y-4">
          <button className="w-full py-3 cta-gradient text-on-primary-fixed font-bold rounded-lg text-xs tracking-wider uppercase transition-transform active:scale-95 shadow-[0_0_15px_rgba(138,43,226,0.2)]">
            Upgrade to Pro
          </button>
          <div 
            className="flex items-center justify-between px-4 py-3 text-on-surface-variant hover:text-on-surface cursor-pointer transition-all rounded-lg hover:bg-surface-container-high"
            onClick={toggleTheme}
          >
            <div className="flex items-center gap-3">
              {theme === 'dark' ? <Moon size={20} /> : <Sun size={20} />}
              <span className="text-sm font-headline">Theme Toggle</span>
            </div>
            <div className={`w-8 h-4 rounded-full relative transition-colors ${theme === 'dark' ? 'bg-surface-container-highest' : 'bg-outline-variant'}`}>
              <div className={`absolute top-0.5 w-3 h-3 bg-primary rounded-full transition-all ${theme === 'dark' ? 'right-0.5' : 'left-0.5'}`}></div>
            </div>
          </div>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="ml-64 flex-1 flex flex-col min-h-screen">
        {/* TopAppBar */}
        <header className="w-full h-16 sticky top-0 z-40 bg-surface/40 backdrop-blur-md flex justify-between items-center px-8 font-['Space_Grotesk'] font-medium border-b border-outline-variant/20">
          <div className="flex items-center gap-8">
            <h1 className="text-on-surface text-lg font-bold tracking-tight capitalize">
              {location.pathname.split('/').pop()?.replace('-', ' ') || 'Dashboard'}
            </h1>
          </div>
          <div className="flex items-center gap-6">
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-3 pl-4 border-l border-outline-variant/50">
                <div className="text-right hidden sm:block">
                  <div className="text-xs font-bold text-on-surface leading-none">{user?.displayName || 'User'}</div>
                  <div className="text-[10px] text-on-surface-variant">Creative Director</div>
                </div>
                <img
                  alt="User profile"
                  className="w-8 h-8 rounded-full border border-primary/20"
                  src={user?.photoURL || "https://lh3.googleusercontent.com/aida-public/AB6AXuAy81AVhQZUb46mSebU-HQPfRNBfN6vPtKEL261AiC5-HQoHYttv7mfr_KY2W1K85B0u-FNuZnvVvHPK5j-7uIkhv4EP96EJctS4Veyws9nUoGYirMbdVoHhc0Il_jaApsf7uQQk3b57UtNASDuDqgA2mFK_qLY3J8Kkl2L0v5Vnh3BXrrqJglGNCYR5n4D4EPjEg1WCZIIiS1d9l91wovrE6XPcVMvhDycWIYxDy2M6k1UzdZM-ty_kAMyzbedeTja8WnX3XCMGPs"}
                />
                <button onClick={logout} className="text-on-surface-variant hover:text-error transition-colors ml-2" title="Logout">
                  <LogOut size={18} />
                </button>
              </div>
            </div>
          </div>
        </header>

        {/* Page Content */}
        <main className="flex-1 p-8 max-w-7xl w-full mx-auto">
          {children}
        </main>
      </div>
    </div>
  );
}
