import { Home, BarChart3, Bot, Users, Activity } from 'lucide-react';

interface SidebarProps {
  activePage: string;
  onNavigate: (page: string) => void;
  isOpen: boolean;
}

export default function Sidebar({ activePage, onNavigate, isOpen }: SidebarProps) {
  const menuItems = [
    { name: 'Home', icon: Home },
    { name: 'Dashboard', icon: BarChart3 },
    { name: 'AI Assistant', icon: Bot },
    { name: 'Animal Profile', icon: Users },
    { name: 'Health Report', icon: Activity },
  ];

  return (
    <>
      {/* Desktop Sidebar */}
      <aside className={`bg-slate-900 text-white h-screen fixed left-0 top-0 transition-all duration-300 z-30 flex flex-col justify-between hidden md:flex ${
        isOpen ? 'w-64' : 'w-20'
      }`}>
        <div className="space-y-8">
          {/* Logo Section */}
          <div className="h-16 flex items-center px-5 border-b border-slate-800">
            <div className="flex items-center gap-3 overflow-hidden">
              <div className="w-10 h-10 rounded-xl bg-brand-500 text-slate-950 flex items-center justify-center font-black text-xl flex-shrink-0">
                P
              </div>
              <span className={`font-black text-lg tracking-tight transition-opacity duration-200 whitespace-nowrap ${
                isOpen ? 'opacity-100' : 'opacity-0 w-0'
              }`}>
                Pashu<span className="text-brand-400">Mitra</span>
              </span>
            </div>
          </div>

          {/* Navigation links */}
          <nav className="px-3 space-y-1.5">
            {menuItems.map((item) => {
              const Icon = item.icon;
              const isActive = activePage === item.name;
              return (
                <button
                  key={item.name}
                  onClick={() => onNavigate(item.name)}
                  className={`w-full flex items-center gap-4 px-4 py-3 rounded-2xl transition-all cursor-pointer group ${
                    isActive 
                      ? 'bg-brand-600 text-slate-950 font-bold' 
                      : 'hover:bg-slate-800/60 text-slate-400 hover:text-white'
                  }`}
                >
                  <Icon className={`w-5 h-5 flex-shrink-0 transition-transform group-hover:scale-105 ${isActive ? 'text-slate-950' : 'text-slate-400'}`} />
                  <span className={`text-sm tracking-wide whitespace-nowrap transition-opacity duration-200 ${
                    isOpen ? 'opacity-100' : 'opacity-0 w-0 pointer-events-none'
                  }`}>
                    {item.name}
                  </span>
                </button>
              );
            })}
          </nav>
        </div>

        {/* Footer info */}
        <div className="p-4 border-t border-slate-800">
          <div className="flex items-center gap-3 overflow-hidden">
            <div className="w-8 h-8 rounded-full bg-brand-900 border border-brand-500 flex items-center justify-center font-bold text-xs text-brand-300 flex-shrink-0">
              AI
            </div>
            <div className={`transition-opacity duration-200 whitespace-nowrap text-left ${isOpen ? 'opacity-100' : 'opacity-0 w-0'}`}>
              <h4 className="text-xs font-bold leading-none text-slate-200">Active Node</h4>
              <span className="text-[10px] text-brand-400 font-medium">Stable v1.0.4</span>
            </div>
          </div>
        </div>
      </aside>
    </>
  );
}
