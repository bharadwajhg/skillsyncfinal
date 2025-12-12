
import React, { useState, useEffect, useRef } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { LayoutDashboard, Code, ShoppingBag, Map, LogOut, Zap, User as UserIcon, Kanban, Briefcase, Bell, Search, Menu, X, Check, Trash2, UserX, MessageSquare, Mic, Command, Sparkles } from 'lucide-react';
import { User, Notification } from '../types';
import Confetti from './Confetti';
import CommandPalette from './CommandPalette';

interface LayoutProps {
  children: React.ReactNode;
  user: User | null;
  onLogout: () => void;
  onDeleteAccount: () => void;
}

const Layout: React.FC<LayoutProps> = ({ children, user, onLogout, onDeleteAccount }) => {
  const navigate = useNavigate();
  const location = useLocation();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isListening, setIsListening] = useState(false);
  
  // Notification State
  const [isNotifOpen, setIsNotifOpen] = useState(false);
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const notifRef = useRef<HTMLDivElement>(null);

  // Play Notification Sound
  const playNotificationSound = () => {
    try {
        const audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
        const oscillator = audioContext.createOscillator();
        const gainNode = audioContext.createGain();

        oscillator.connect(gainNode);
        gainNode.connect(audioContext.destination);

        oscillator.type = 'sine';
        oscillator.frequency.setValueAtTime(500, audioContext.currentTime);
        oscillator.frequency.exponentialRampToValueAtTime(1000, audioContext.currentTime + 0.1);
        gainNode.gain.setValueAtTime(0.1, audioContext.currentTime);
        gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.3);

        oscillator.start();
        oscillator.stop(audioContext.currentTime + 0.3);
    } catch (e) {
        console.error("Audio play failed", e);
    }
  };

  // Load Notifications
  const loadNotifications = () => {
      if (!user) return;
      // User specific notification key
      const key = `skillSyncNotifications_${user.id}`;
      const stored = localStorage.getItem(key);
      if (stored) {
          try {
              const parsed = JSON.parse(stored);
              setNotifications(prev => {
                  // Check if new notification arrived by comparing length or ID
                  if (parsed.length > prev.length && prev.length > 0) {
                       playNotificationSound();
                  }
                  return parsed;
              });
          } catch(e) { console.error(e); }
      } else {
          setNotifications([]);
      }
  };

  useEffect(() => {
      loadNotifications();

      // Listen for custom event to update notifications in real-time
      const handleStorageUpdate = () => {
          loadNotifications();
      };
      
      window.addEventListener('notificationUpdate', handleStorageUpdate);
      window.addEventListener('storage', handleStorageUpdate); // Cross-tab support

      // Click outside to close
      const handleClickOutside = (event: MouseEvent) => {
          if (notifRef.current && !notifRef.current.contains(event.target as Node)) {
              setIsNotifOpen(false);
          }
      };
      document.addEventListener('mousedown', handleClickOutside);

      return () => {
          window.removeEventListener('notificationUpdate', handleStorageUpdate);
          window.removeEventListener('storage', handleStorageUpdate);
          document.removeEventListener('mousedown', handleClickOutside);
      };
  }, [user?.id]); // Reload if user changes

  const markAllRead = () => {
      if (!user) return;
      const updated = notifications.map(n => ({ ...n, read: true }));
      setNotifications(updated);
      localStorage.setItem(`skillSyncNotifications_${user.id}`, JSON.stringify(updated));
  };

  const clearNotifications = () => {
      if (!user) return;
      setNotifications([]);
      localStorage.removeItem(`skillSyncNotifications_${user.id}`);
  };

  const unreadCount = notifications.filter(n => !n.read).length;

  const handleLogoutClick = () => {
    onLogout();
    setIsMobileMenuOpen(false);
  };

  const toggleVoiceControl = () => {
      if (!('webkitSpeechRecognition' in window) && !('SpeechRecognition' in window)) {
          alert("Voice control is not supported in this browser.");
          return;
      }
      
      if (isListening) return;

      const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
      const recognition = new SpeechRecognition();
      recognition.lang = 'en-US';
      recognition.interimResults = false;
      recognition.maxAlternatives = 1;

      setIsListening(true);
      recognition.start();

      recognition.onresult = (event: any) => {
          const command = event.results[0][0].transcript.toLowerCase();
          console.log("Voice Command:", command);
          const timestamp = Date.now();
          
          // --- Voice Actions Mapping ---

          // 1. Authentication
          if (command.includes('sign out') || command.includes('log out') || command.includes('logout')) {
              handleLogoutClick();
              setIsListening(false);
              return;
          }
          if (command.includes('delete account')) {
              onDeleteAccount();
              setIsListening(false);
              return;
          }

          // 2. Financial / Wallet
          if (command.includes('add funds') || command.includes('add money') || command.includes('deposit') || command.includes('wallet')) {
              navigate('/dashboard', { state: { voiceAction: 'add_funds', timestamp } });
          }
          
          // 3. Jobs & Applying
          else if (command.includes('apply to') || command.includes('apply for')) {
               const query = command.split(/apply (?:to|for)/)[1]?.trim();
               navigate('/jobs', { state: { voiceAction: 'apply', query, timestamp } });
          }
          else if (command.includes('jobs') || command.includes('market')) {
               navigate('/jobs');
          }

          // 4. Messaging
          else if (command.includes('message') || command.includes('chat with') || command.includes('text')) {
               const query = command.replace('message', '').replace('chat with', '').replace('text', '').trim();
               if(query) {
                   navigate('/messages', { state: { voiceAction: 'chat', query, timestamp } });
               } else {
                   navigate('/messages');
               }
          }

          // 5. Navigation
          else if (command.includes('dashboard') || command.includes('home')) navigate('/dashboard');
          else if (command.includes('tracker') || command.includes('project')) navigate('/tracker');
          else if (command.includes('code') || command.includes('environment')) navigate('/coding');
          else if (command.includes('license') || command.includes('store')) navigate('/licenses');
          else if (command.includes('map') || command.includes('logistics')) navigate('/logistics');
          else if (command.includes('support') || command.includes('ai') || command.includes('help')) navigate('/support');
          
          else alert(`Command recognized: "${command}", but no action mapped.`);
          
          setIsListening(false);
      };

      recognition.onerror = () => setIsListening(false);
      recognition.onend = () => setIsListening(false);
  };

  if (!user) {
    return <>{children}</>;
  }

  const navItems = [
    { label: 'Dashboard', path: '/dashboard', icon: LayoutDashboard },
    { label: 'Marketplace', path: '/jobs', icon: Briefcase },
    { label: 'Project Tracker', path: '/tracker', icon: Kanban },
    { label: 'Coding Env', path: '/coding', icon: Code },
    { label: 'Licenses', path: '/licenses', icon: ShoppingBag },
    { label: 'Logistics', path: '/logistics', icon: Map },
    { label: 'Messages', path: '/messages', icon: MessageSquare },
    { label: 'SkillSync AI', path: '/support', icon: Sparkles },
  ];

  const handleNavClick = (path: string) => {
    navigate(path);
    setIsMobileMenuOpen(false);
  };

  return (
    <div className="flex h-[100dvh] bg-[#0f172a] text-slate-100 overflow-hidden font-sans print:h-auto print:overflow-visible print:bg-white">
      <Confetti />
      <CommandPalette />
      
      {/* Desktop Sidebar */}
      <aside className="w-64 bg-gradient-to-b from-skill-900 to-skill-800 border-r border-skill-700 flex flex-col z-20 hidden md:flex shrink-0 print:hidden">
        <div className="p-6 flex items-center gap-3">
          <div className="bg-gradient-to-br from-blue-500 to-purple-600 p-2.5 rounded-xl shadow-lg shadow-blue-500/20">
            <Zap className="text-white w-6 h-6" />
          </div>
          <span className="text-xl font-bold tracking-tight text-white">SkillSync</span>
        </div>

        <nav className="flex-1 px-4 py-6 space-y-1">
          <p className="px-4 text-xs font-semibold text-skill-500 uppercase tracking-wider mb-2">Platform</p>
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = location.pathname === item.path;
            return (
              <button
                key={item.path}
                onClick={() => navigate(item.path)}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 group ${
                  isActive
                    ? 'bg-skill-accent/10 text-skill-accent shadow-[inset_0_0_0_1px_rgba(59,130,246,0.3)]'
                    : 'text-skill-500 hover:bg-skill-800 hover:text-slate-200'
                }`}
              >
                <Icon size={20} className={isActive ? "text-skill-accent" : "text-skill-500 group-hover:text-slate-300 transition-colors"} />
                <span className="font-medium">{item.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="p-4 border-t border-skill-700/50 bg-black/20 space-y-2">
          <button
            onClick={onLogout}
            className="w-full flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-medium text-skill-400 hover:text-white hover:bg-white/5 rounded-lg transition-colors"
          >
            <LogOut size={16} />
            Sign Out
          </button>
          <button
            onClick={onDeleteAccount}
            className="w-full flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-medium text-red-400 hover:text-red-300 hover:bg-red-500/10 rounded-lg transition-colors"
          >
            <UserX size={16} />
            Delete Account
          </button>
        </div>
      </aside>

      {/* Mobile Sidebar (Slide-out) - High Z-index */}
      <div 
        className={`fixed inset-0 bg-black/60 backdrop-blur-sm z-[100] md:hidden transition-opacity duration-300 print:hidden ${
          isMobileMenuOpen ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'
        }`}
        onClick={() => setIsMobileMenuOpen(false)}
      />

      <aside 
        className={`fixed top-0 left-0 bottom-0 w-72 bg-skill-900 border-r border-skill-700 z-[110] md:hidden transform transition-transform duration-300 ease-out shadow-2xl print:hidden ${
          isMobileMenuOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="p-6 flex items-center justify-between border-b border-skill-700/50">
           <div className="flex items-center gap-3">
              <div className="bg-gradient-to-br from-blue-500 to-purple-600 p-2 rounded-lg">
                 <Zap className="text-white w-5 h-5" />
              </div>
              <span className="text-lg font-bold text-white">SkillSync</span>
           </div>
           <button onClick={() => setIsMobileMenuOpen(false)} className="text-skill-400 hover:text-white p-1">
             <X size={24} />
           </button>
        </div>

        <nav className="px-4 py-6 space-y-1 overflow-y-auto h-[calc(100vh-160px)]">
           <p className="px-4 text-xs font-semibold text-skill-500 uppercase tracking-wider mb-2">Menu</p>
           {navItems.map((item) => {
             const Icon = item.icon;
             const isActive = location.pathname === item.path;
             return (
               <button
                 key={item.path}
                 onClick={() => handleNavClick(item.path)}
                 className={`w-full flex items-center gap-3 px-4 py-3.5 rounded-xl transition-all duration-200 ${
                   isActive
                     ? 'bg-skill-accent/10 text-skill-accent border border-skill-accent/20'
                     : 'text-skill-400 hover:bg-skill-800 hover:text-white'
                 }`}
               >
                 <Icon size={20} className={isActive ? "text-skill-accent" : ""} />
                 <span className="font-medium text-base">{item.label}</span>
               </button>
             );
           })}
        </nav>

        <div className="absolute bottom-0 left-0 right-0 p-4 border-t border-skill-700 bg-skill-900 space-y-2">
           <button
            onClick={handleLogoutClick}
            className="w-full flex items-center justify-center gap-2 px-4 py-2 text-sm font-medium text-skill-400 hover:text-white hover:bg-skill-800 rounded-lg transition-colors"
          >
            <LogOut size={16} />
            Sign Out
          </button>
          <button
            onClick={() => { onDeleteAccount(); setIsMobileMenuOpen(false); }}
            className="w-full flex items-center justify-center gap-2 px-4 py-2 text-sm font-medium text-red-400 hover:text-red-300 hover:bg-red-500/10 rounded-lg transition-colors"
          >
            <UserX size={16} />
            Delete Account
          </button>
        </div>
      </aside>

      {/* Main Content Wrapper */}
      <div className="flex-1 flex flex-col min-w-0 bg-[#0f172a] h-full overflow-hidden print:h-auto print:overflow-visible print:bg-white">
        {/* Top Header */}
        <header className="h-16 bg-skill-900/80 backdrop-blur-md border-b border-skill-700/50 flex items-center justify-between px-4 md:px-6 sticky top-0 z-30 shrink-0 print:hidden">
            {/* Search Bar / Menu Toggle */}
            <div className="flex items-center gap-4 flex-1">
                <button 
                  className="md:hidden text-skill-400 hover:text-white p-1 rounded-md hover:bg-skill-800 transition-colors"
                  onClick={() => setIsMobileMenuOpen(true)}
                >
                  <Menu size={24} />
                </button>
                
                <div className="relative w-full max-w-md hidden md:block">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-skill-500" size={16} />
                    <input 
                        type="text" 
                        placeholder="Type Cmd+K to search..." 
                        readOnly
                        onClick={() => document.dispatchEvent(new KeyboardEvent('keydown', { key: 'k', metaKey: true }))}
                        className="w-full bg-skill-800 border border-skill-700/50 rounded-full pl-10 pr-4 py-1.5 text-sm text-white focus:outline-none focus:border-skill-accent focus:ring-1 focus:ring-skill-accent/50 transition-all cursor-pointer"
                    />
                    <div className="absolute right-3 top-1/2 -translate-y-1/2 flex items-center gap-1">
                        <kbd className="hidden sm:inline-block px-1.5 py-0.5 text-[10px] font-bold text-skill-400 bg-skill-700 rounded border border-skill-600">⌘K</kbd>
                    </div>
                </div>
            </div>

            {/* Right Actions */}
            <div className="flex items-center gap-4">
                
                <button 
                    onClick={toggleVoiceControl}
                    className={`p-2 rounded-lg transition-all ${isListening ? 'bg-red-500 text-white animate-pulse' : 'text-skill-400 hover:text-white hover:bg-skill-800'}`}
                    title="Voice Control"
                >
                    <Mic size={20} />
                </button>

                {/* Notification Bell */}
                <div className="relative" ref={notifRef}>
                    <button 
                        onClick={() => setIsNotifOpen(!isNotifOpen)}
                        className={`relative p-2 transition-colors ${isNotifOpen ? 'text-white bg-skill-800 rounded-lg' : 'text-skill-400 hover:text-white'}`}
                    >
                        <Bell size={20} />
                        {unreadCount > 0 && (
                            <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-red-500 rounded-full border border-skill-900 animate-pulse"></span>
                        )}
                    </button>

                    {/* Dropdown Panel */}
                    {isNotifOpen && (
                        <div className="absolute right-0 top-full mt-2 w-80 sm:w-96 bg-skill-800 border border-skill-700 rounded-2xl shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-200 origin-top-right z-50">
                            <div className="p-4 border-b border-skill-700 flex justify-between items-center bg-skill-900/50">
                                <h3 className="font-bold text-white">Notifications</h3>
                                <div className="flex gap-2">
                                    <button onClick={markAllRead} className="text-xs text-skill-accent hover:text-white px-2 py-1 rounded hover:bg-skill-700 transition-colors" title="Mark all read">
                                        <Check size={14} />
                                    </button>
                                    <button onClick={clearNotifications} className="text-xs text-skill-500 hover:text-red-400 px-2 py-1 rounded hover:bg-skill-700 transition-colors" title="Clear all">
                                        <Trash2 size={14} />
                                    </button>
                                </div>
                            </div>
                            <div className="max-h-[400px] overflow-y-auto custom-scrollbar">
                                {notifications.length > 0 ? (
                                    <div className="divide-y divide-skill-700/50">
                                        {notifications.map(notif => (
                                            <div key={notif.id} className={`p-4 hover:bg-skill-700/30 transition-colors ${!notif.read ? 'bg-skill-700/10' : ''}`}>
                                                <div className="flex gap-3">
                                                    <div className={`mt-1 w-2 h-2 rounded-full flex-shrink-0 ${
                                                        notif.type === 'success' ? 'bg-green-500' : 
                                                        notif.type === 'warning' ? 'bg-yellow-500' : 
                                                        notif.type === 'error' ? 'bg-red-500' : 'bg-blue-500'
                                                    }`}></div>
                                                    <div>
                                                        <h4 className={`text-sm font-bold mb-0.5 ${!notif.read ? 'text-white' : 'text-skill-300'}`}>
                                                            {notif.title}
                                                        </h4>
                                                        <p className="text-xs text-skill-400 leading-relaxed mb-1.5">
                                                            {notif.message}
                                                        </p>
                                                        <span className="text-[10px] text-skill-600">
                                                            {new Date(notif.timestamp).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
                                                        </span>
                                                    </div>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                ) : (
                                    <div className="p-8 text-center text-skill-500">
                                        <Bell size={32} className="mx-auto mb-2 opacity-20" />
                                        <p className="text-sm">No new notifications</p>
                                    </div>
                                )}
                            </div>
                        </div>
                    )}
                </div>
                
                <div className="h-8 w-[1px] bg-skill-700/50 mx-1 hidden sm:block"></div>

                <div className="flex items-center gap-3 pl-2">
                    <div className="text-right hidden sm:block">
                        <p className="text-sm font-semibold text-white leading-tight">{user.name}</p>
                        <p className="text-[10px] text-skill-500 font-medium uppercase tracking-wide">{user.role}</p>
                    </div>
                    <div className="w-9 h-9 rounded-full bg-gradient-to-tr from-skill-accent to-purple-500 p-[2px]">
                         <div className="w-full h-full rounded-full bg-skill-800 overflow-hidden border-2 border-skill-900">
                             <img src={user.avatar} alt="User" className="w-full h-full object-cover" />
                         </div>
                    </div>
                </div>
            </div>
        </header>

        {/* Scrollable Page Content */}
        <main className="flex-1 overflow-auto relative custom-scrollbar print:overflow-visible print:h-auto">
           {/* Background decorative blobs - Hide on Print */}
           <div className="fixed top-0 left-0 w-full h-full overflow-hidden pointer-events-none z-0 print:hidden">
               <div className="absolute top-[10%] left-[20%] w-[500px] h-[500px] bg-blue-600/5 rounded-full blur-[120px]"></div>
               <div className="absolute bottom-[10%] right-[10%] w-[600px] h-[600px] bg-purple-600/5 rounded-full blur-[120px]"></div>
           </div>
           
           <div className="max-w-7xl mx-auto p-4 md:p-8 relative z-10 pb-20 md:pb-8 h-full flex flex-col print:p-0 print:block print:h-auto">
               {children}
           </div>
        </main>
      </div>
    </div>
  );
};

export default Layout;
