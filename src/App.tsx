import { useState } from 'react';
import Sidebar from './components/Sidebar';
import Home from './pages/Home';
import Dashboard from './pages/Dashboard';
import AIAssistant from './pages/AIAssistant';
import AnimalProfile from './pages/AnimalProfile';
import HealthReport from './pages/HealthReport';
import { Bell, Sun, Menu, Home as HomeIcon, BarChart3, Bot, Users, Activity, Sparkles } from 'lucide-react';


function App() {
  const [activePage, setActivePage] = useState<string>('Home');
  const [sidebarOpen, setSidebarOpen] = useState<boolean>(true);
  const [notificationsCount, setNotificationsCount] = useState<number>(3);
  const [showNotifications, setShowNotifications] = useState<boolean>(false);

  const toggleSidebar = () => {
    setSidebarOpen(!sidebarOpen);
  };

  const handleNavigate = (page: string) => {
    setActivePage(page);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Render active page component
  const renderPage = () => {
    switch (activePage) {
      case 'Home':
        return <Home onNavigate={handleNavigate} />;
      case 'Dashboard':
        return <Dashboard />;
      case 'AI Assistant':
        return <AIAssistant />;
      case 'Animal Profile':
        return <AnimalProfile />;
      case 'Health Report':
        return <HealthReport />;
      default:
        return <Home onNavigate={handleNavigate} />;
    }
  };

  // Mobile Bottom Navigation tabs
  const mobileTabs = [
    { name: 'Home', icon: HomeIcon },
    { name: 'Dashboard', icon: BarChart3 },
    { name: 'AI Assistant', icon: Bot },
    { name: 'Animal Profile', icon: Users },
    { name: 'Health Report', icon: Activity },
  ];

  return (
    <div className="min-h-screen bg-slate-50 flex">
      {/* Navigation Sidebar (Desktop) */}
      <Sidebar 
        activePage={activePage} 
        onNavigate={handleNavigate} 
        isOpen={sidebarOpen} 
      />

      {/* Main Content Area */}
      <div className={`flex-1 flex flex-col min-h-screen transition-all duration-300 pb-20 md:pb-6 ${
        sidebarOpen ? 'md:pl-64' : 'md:pl-20'
      }`}>
        {/* Header Bar */}
        <header className="sticky top-0 bg-white/80 backdrop-blur-md border-b border-slate-100 h-16 flex items-center justify-between px-4 md:px-8 z-20">
          <div className="flex items-center gap-4">
            <button 
              onClick={toggleSidebar} 
              className="text-slate-500 hover:text-slate-800 p-1.5 rounded-xl hover:bg-slate-50 hidden md:block cursor-pointer"
            >
              <Menu className="w-5 h-5" />
            </button>
            
            {/* Mobile Logo */}
            <div className="flex items-center gap-2 md:hidden">
              <div className="w-8 h-8 rounded-lg bg-brand-600 text-slate-950 flex items-center justify-center font-black text-base">
                P
              </div>
              <span className="font-extrabold text-sm text-slate-900 tracking-tight">
                PashuMitra <span className="text-brand-600">AI</span>
              </span>
            </div>

            {/* Page Title */}
            <h2 className="text-sm md:text-base font-extrabold text-slate-800 hidden md:block">
              {activePage}
            </h2>
          </div>

          {/* Right Header Controls */}
          <div className="flex items-center gap-4">
            {/* Weather Widget */}
            <div className="flex items-center gap-2 bg-slate-50 border border-slate-100 rounded-full px-3 py-1.5 text-xs text-slate-600 font-medium">
              <Sun className="w-4 h-4 text-amber-500 animate-spin-slow" style={{ animationDuration: '10s' }} />
              <span className="hidden sm:inline">Clear • 32°C</span>
            </div>

            {/* Notifications Button */}
            <div className="relative">
              <button 
                onClick={() => {
                  setShowNotifications(!showNotifications);
                  if (notificationsCount > 0) setNotificationsCount(0);
                }}
                className="text-slate-500 hover:text-slate-800 p-2 rounded-full hover:bg-slate-50 transition-colors relative cursor-pointer"
              >
                <Bell className="w-5 h-5" />
                {notificationsCount > 0 && (
                  <span className="absolute top-1 right-1 w-4 h-4 bg-red-500 text-white text-[9px] font-bold rounded-full flex items-center justify-center">
                    {notificationsCount}
                  </span>
                )}
              </button>

              {/* Mock Notifications Dropdown */}
              {showNotifications && (
                <div className="absolute right-0 mt-2.5 w-72 bg-white border border-slate-100 rounded-2xl shadow-xl py-3 z-30 animate-in fade-in slide-in-from-top-2 duration-150">
                  <div className="px-4 pb-2 border-b border-slate-50 flex justify-between items-center">
                    <span className="text-xs font-bold text-slate-800">Alerts & Messages</span>
                    <span className="text-[10px] text-brand-600 font-bold flex items-center gap-1">
                      <Sparkles className="w-3 h-3" />
                      AI Live
                    </span>
                  </div>
                  <div className="divide-y divide-slate-50 text-xs">
                    <div className="p-3 hover:bg-slate-50/50">
                      <p className="font-semibold text-slate-700 leading-snug">Cow #102: Temperature alert</p>
                      <span className="text-[9px] text-slate-400 block mt-1">2 hours ago</span>
                    </div>
                    <div className="p-3 hover:bg-slate-50/50">
                      <p className="font-semibold text-slate-700 leading-snug">Calving cycle prediction adjusted</p>
                      <span className="text-[9px] text-slate-400 block mt-1">5 hours ago</span>
                    </div>
                    <div className="p-3 hover:bg-slate-50/50">
                      <p className="font-semibold text-slate-700 leading-snug">Vet vaccination booster due June 28</p>
                      <span className="text-[9px] text-slate-400 block mt-1">1 day ago</span>
                    </div>
                  </div>
                  <button 
                    onClick={() => setShowNotifications(false)}
                    className="w-full text-center text-[10px] font-bold text-brand-700 pt-2 hover:text-brand-800 block"
                  >
                    Dismiss All
                  </button>
                </div>
              )}
            </div>
            
            {/* User Profile Summary */}
            <div className="flex items-center gap-2 border-l border-slate-100 pl-3">
              <div className="w-8 h-8 rounded-full bg-brand-100 border border-brand-200 flex items-center justify-center font-bold text-xs text-brand-800 uppercase">
                SF
              </div>
              <div className="hidden lg:block text-left leading-tight">
                <h4 className="text-xs font-bold text-slate-800">SmartFarmer #01</h4>
                <span className="text-[10px] text-slate-400 font-medium">Ludhiana Hub</span>
              </div>
            </div>
          </div>
        </header>

        {/* Content Wrapper */}
        <main className="flex-1 p-4 md:p-8 max-w-7xl mx-auto w-full">
          {renderPage()}
        </main>
      </div>

      {/* Bottom Navigation (Mobile Viewports Only) */}
      <div className="md:hidden fixed bottom-0 left-0 w-full bg-white border-t border-slate-100 h-16 flex items-center justify-around z-30 px-2 shadow-lg">
        {mobileTabs.map((tab) => {
          const Icon = tab.icon;
          const isActive = activePage === tab.name;
          return (
            <button
              key={tab.name}
              onClick={() => handleNavigate(tab.name)}
              className={`flex flex-col items-center justify-center flex-1 h-full py-1 text-[9px] font-bold transition-all cursor-pointer ${
                isActive ? 'text-brand-700' : 'text-slate-400'
              }`}
            >
              <Icon className={`w-5 h-5 mb-0.5 ${isActive ? 'text-brand-700 scale-105' : 'text-slate-400'}`} />
              <span className="tracking-tight">{tab.name.split(' ')[0]}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

export default App;
