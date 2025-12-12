
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, Command, ArrowRight, Briefcase, LayoutDashboard, Code, MessageSquare, Map, ShoppingBag, Folder } from 'lucide-react';

const CommandPalette: React.FC = () => {
    const [isOpen, setIsOpen] = useState(false);
    const [query, setQuery] = useState('');
    const [items, setItems] = useState<any[]>([]);
    const navigate = useNavigate();

    useEffect(() => {
        const handleKeyDown = (e: KeyboardEvent) => {
            if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
                e.preventDefault();
                setIsOpen(prev => !prev);
                setQuery('');
            }
            if (e.key === 'Escape') setIsOpen(false);
        };
        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, []);

    // Load Data when opened
    useEffect(() => {
        if (isOpen) {
            const staticCmds = [
                { label: 'Go to Dashboard', icon: LayoutDashboard, path: '/dashboard', type: 'Nav' },
                { label: 'Browse Jobs', icon: Briefcase, path: '/jobs', type: 'Nav' },
                { label: 'Project Tracker', icon: Command, path: '/tracker', type: 'Nav' },
                { label: 'Messages', icon: MessageSquare, path: '/messages', type: 'Nav' },
                { label: 'Coding Environment', icon: Code, path: '/coding', type: 'Nav' },
                { label: 'Logistics Map', icon: Map, path: '/logistics', type: 'Nav' },
                { label: 'License Store', icon: ShoppingBag, path: '/licenses', type: 'Nav' },
            ];

            const storedJobs = JSON.parse(localStorage.getItem('skillSyncJobs') || '[]');
            const jobItems = Array.isArray(storedJobs) ? storedJobs.map((j: any) => ({
                label: `Job: ${j.title}`,
                icon: Briefcase,
                path: '/jobs', // In real app, /jobs/:id
                state: { voiceAction: 'apply', query: j.title }, // Reuse existing voice/state logic to pre-select
                type: 'Data'
            })) : [];

            const storedProjects = JSON.parse(localStorage.getItem('skillSyncProjects') || '[]');
            const projectItems = Array.isArray(storedProjects) ? storedProjects.map((p: any) => ({
                label: `Project: ${p.title}`,
                icon: Folder,
                path: '/tracker',
                // We'd ideally need a way to deep-link to projects in Tracker, currently it picks one.
                // We can't deep link easily without context, so just nav for now.
                type: 'Data'
            })) : [];

            setItems([...staticCmds, ...projectItems, ...jobItems]);
        }
    }, [isOpen]);

    if (!isOpen) return null;

    const filtered = items.filter(c => c.label.toLowerCase().includes(query.toLowerCase()));

    const handleSelect = (item: any) => {
        if (item.state) {
            navigate(item.path, { state: item.state });
        } else {
            navigate(item.path);
        }
        setIsOpen(false);
    };

    return (
        <div className="fixed inset-0 z-[60] bg-black/60 backdrop-blur-sm flex items-start justify-center pt-32 animate-in fade-in duration-100">
            <div className="bg-skill-800 border border-skill-600 rounded-xl w-full max-w-lg shadow-2xl overflow-hidden flex flex-col">
                <div className="flex items-center gap-3 p-4 border-b border-skill-700">
                    <Search className="text-skill-500" size={20} />
                    <input 
                        autoFocus
                        value={query}
                        onChange={(e) => setQuery(e.target.value)}
                        placeholder="Type a command or search..." 
                        className="flex-1 bg-transparent text-white outline-none placeholder-skill-600 text-lg"
                    />
                    <div className="text-xs text-skill-500 bg-skill-900 px-2 py-1 rounded">ESC</div>
                </div>
                <div className="max-h-[300px] overflow-y-auto p-2">
                    {filtered.length > 0 ? filtered.map((cmd, idx) => (
                        <button 
                            key={idx}
                            onClick={() => handleSelect(cmd)}
                            className="w-full flex items-center justify-between p-3 rounded-lg hover:bg-skill-700 group transition-colors text-left"
                        >
                            <div className="flex items-center gap-3">
                                <div className={`p-2 rounded text-skill-400 group-hover:text-white ${cmd.type === 'Data' ? 'bg-skill-900/50' : 'bg-skill-900'}`}>
                                    <cmd.icon size={18} />
                                </div>
                                <span className={cmd.type === 'Data' ? 'text-skill-300' : 'font-medium text-white'}>{cmd.label}</span>
                            </div>
                            <ArrowRight size={16} className="text-skill-500 opacity-0 group-hover:opacity-100 transition-opacity" />
                        </button>
                    )) : (
                        <div className="p-4 text-center text-skill-500">No results found.</div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default CommandPalette;
