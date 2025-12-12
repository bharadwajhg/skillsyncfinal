
import React, { useState } from 'react';
import { BookOpen, Layers, Code2, Database, LayoutTemplate, Printer, Download, Server, Globe, Shield, Cpu, Box, FileText, Zap, Terminal, GitBranch, Loader2, FileJson, Lock, Activity, MousePointer, Smartphone, Search } from 'lucide-react';
import { User } from '../types';

interface DocumentationProps {
    user: User;
}

// --- 1. SYSTEM ARCHITECTURE DOCUMENT ---
const ArchitectureDoc = () => (
    <div className="space-y-12 text-slate-800 font-sans leading-relaxed text-sm text-justify animate-in fade-in">
        <div className="border-b-4 border-slate-900 pb-6">
            <h1 className="text-5xl font-extrabold text-slate-900 tracking-tight mb-2">System Architecture</h1>
            <p className="text-xl text-slate-500 font-light">Technical Specification v2.4.0</p>
        </div>

        <section className="space-y-6">
            <h2 className="text-3xl font-bold text-slate-900 border-l-4 border-blue-600 pl-4">1. Executive Summary</h2>
            <p>
                SkillSync represents a paradigm shift in project management platforms by adopting a <strong>"Thick Client" Micro-Architecture</strong>. Unlike traditional SaaS applications that rely heavily on server-side rendering and continuous database polling, SkillSync offloads 95% of the computational logic to the client's browser. This architecture minimizes latency, reduces server costs, and enhances user privacy by keeping sensitive state in the ephemeral browser memory until explicit persistence is required.
            </p>
            <div className="bg-blue-50 border border-blue-200 p-6 rounded-xl">
                <h4 className="font-bold text-blue-800 mb-2">Architectural Goals</h4>
                <ul className="list-disc list-inside space-y-2 text-blue-900">
                    <li><strong>Zero-Latency Interaction:</strong> UI updates occur within the 16ms frame budget.</li>
                    <li><strong>Offline Capability:</strong> Core features (Coding, Kanban) function without active internet.</li>
                    <li><strong>AI-First Core:</strong> Generative models are treated as first-class logic gates, not just add-ons.</li>
                </ul>
            </div>
        </section>

        <section className="space-y-6">
            <h2 className="text-3xl font-bold text-slate-900 border-l-4 border-purple-600 pl-4">2. High-Level Topology</h2>
            <p>The system is composed of three primary layers that interact asynchronously.</p>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="border border-slate-200 rounded-xl p-6 shadow-sm">
                    <div className="flex items-center gap-3 mb-4 text-purple-600">
                        <LayoutTemplate size={24}/>
                        <h3 className="text-xl font-bold">Presentation Layer</h3>
                    </div>
                    <p className="mb-4">Built on <strong>React 18</strong> using the Virtual DOM for efficient reconciliation. It utilizes a custom "Glassmorphism" design system implemented via Tailwind CSS utility classes.</p>
                    <ul className="text-xs space-y-2 font-mono bg-slate-100 p-3 rounded">
                        <li>- App.tsx (Router)</li>
                        <li>- Layout.tsx (Shell)</li>
                        <li>- Components/*</li>
                    </ul>
                </div>
                <div className="border border-slate-200 rounded-xl p-6 shadow-sm">
                    <div className="flex items-center gap-3 mb-4 text-blue-600">
                        <Cpu size={24}/>
                        <h3 className="text-xl font-bold">Logic Layer</h3>
                    </div>
                    <p className="mb-4">A set of TypeScript services that handle business logic, data transformation, and AI orchestration. This layer is pure functions with no UI dependencies.</p>
                    <ul className="text-xs space-y-2 font-mono bg-slate-100 p-3 rounded">
                        <li>- geminiService.ts</li>
                        <li>- types.ts (Interfaces)</li>
                        <li>- utils/*</li>
                    </ul>
                </div>
                <div className="border border-slate-200 rounded-xl p-6 shadow-sm">
                    <div className="flex items-center gap-3 mb-4 text-green-600">
                        <Database size={24}/>
                        <h3 className="text-xl font-bold">Persistence Layer</h3>
                    </div>
                    <p className="mb-4">A browser-based NoSQL implementation using `localStorage` as a document store. It mimics a MongoDB collection structure.</p>
                    <ul className="text-xs space-y-2 font-mono bg-slate-100 p-3 rounded">
                        <li>- skillSyncUsers</li>
                        <li>- skillSyncProjects</li>
                        <li>- skillSyncJobs</li>
                    </ul>
                </div>
            </div>
        </section>

        <section className="space-y-6">
            <h2 className="text-3xl font-bold text-slate-900 border-l-4 border-orange-600 pl-4">3. Data Flow & State Management</h2>
            <p>
                SkillSync avoids external state management libraries like Redux in favor of React's native <code>Context API</code> and <code>useReducer</code> hooks for localized state, combined with a custom Event Bus for cross-component communication.
            </p>
            <div className="bg-slate-900 text-slate-50 p-6 rounded-xl overflow-x-auto">
                <pre className="font-mono text-xs leading-relaxed">
{`// Event Bus Pattern for Real-time Updates without Prop Drilling

// 1. Dispatch Event (e.g., in Payment Modal)
window.dispatchEvent(new Event('notificationUpdate'));

// 2. Listen for Event (e.g., in Layout Component)
useEffect(() => {
    const handleUpdate = () => loadNotifications();
    window.addEventListener('notificationUpdate', handleUpdate);
    return () => window.removeEventListener('notificationUpdate', handleUpdate);
}, []);`}
                </pre>
            </div>
            <p className="text-xs text-slate-500 italic">Figure 3.1: The custom Event Bus implementation used to decouple the Notification system from the Transaction engine.</p>
        </section>
    </div>
);

// --- 2. FRONTEND ENGINEERING DOCUMENT ---
const FrontendDoc = () => (
    <div className="space-y-12 text-slate-800 font-sans leading-relaxed text-sm text-justify animate-in fade-in">
        <div className="border-b-4 border-blue-600 pb-6">
            <h1 className="text-5xl font-extrabold text-slate-900 tracking-tight mb-2">Frontend Engineering</h1>
            <p className="text-xl text-slate-500 font-light">Component Architecture & UX Patterns</p>
        </div>

        <section className="space-y-6">
            <h2 className="text-3xl font-bold text-slate-900">1. Virtual IDE Implementation</h2>
            <p>
                The <code>CodingEnv.tsx</code> component is the flagship engineering feat of the platform. It creates a synthetic Integrated Development Environment (IDE) entirely within the DOM, bypassing the need for heavy iframe-based solutions like Monaco Editor for this specific use case to maintain lightweight performance.
            </p>
            
            <h3 className="text-xl font-bold text-slate-800 mt-4">1.1 The Layered Rendering Technique</h3>
            <p>
                To achieve syntax highlighting while allowing native text editing, we stack two elements on top of each other with perfect pixel alignment.
            </p>
            <ul className="list-decimal list-inside space-y-3 ml-4">
                <li><strong>Bottom Layer (`pre`):</strong> Contains the highlighted HTML. It is `pointer-events: none` to allow clicks to pass through.</li>
                <li><strong>Top Layer (`textarea`):</strong> Contains the raw text. It has `color: transparent` and `caret-color: white`. This captures the user's input and selection.</li>
            </ul>

            <div className="grid grid-cols-2 gap-4 mt-4">
                <div className="bg-slate-100 p-4 rounded border border-slate-300">
                    <h4 className="font-bold mb-2">Input Layer (Textarea)</h4>
                    <code className="text-xs break-all">class User &#123; constructor(name) &#123; this.name = name; &#125; &#125;</code>
                    <p className="text-xs text-slate-500 mt-2">Transparent text, visible cursor.</p>
                </div>
                <div className="bg-slate-800 text-white p-4 rounded border border-slate-600">
                    <h4 className="font-bold mb-2">Render Layer (Pre)</h4>
                    <code className="text-xs break-all"><span className="text-pink-400">class</span> <span className="text-yellow-400">User</span> <span className="text-blue-400">&#123;</span> ...</code>
                    <p className="text-xs text-slate-400 mt-2">Styled spans generated by Regex.</p>
                </div>
            </div>
        </section>

        <section className="space-y-6">
            <h2 className="text-3xl font-bold text-slate-900">2. Responsive Layout Engine</h2>
            <p>
                The application uses a <strong>Mobile-First</strong> responsive strategy. The <code>Layout.tsx</code> component handles the transition between the permanent desktop sidebar and the collapsible mobile drawer.
            </p>
            <div className="overflow-hidden rounded-xl border border-slate-200">
                <table className="w-full text-left">
                    <thead className="bg-slate-100 text-slate-700">
                        <tr>
                            <th className="p-3">Breakpoint</th>
                            <th className="p-3">Behavior</th>
                            <th className="p-3">Technical Implementation</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                        <tr>
                            <td className="p-3 font-mono">Mobile (&lt;768px)</td>
                            <td className="p-3">Sidebar hidden, Hamburger menu visible. Chat list takes full width.</td>
                            <td className="p-3 font-mono text-xs">`hidden md:flex`, `absolute z-50`</td>
                        </tr>
                        <tr>
                            <td className="p-3 font-mono">Desktop (&ge;768px)</td>
                            <td className="p-3">Sidebar fixed. Chat splits into List/Detail view.</td>
                            <td className="p-3 font-mono text-xs">`w-64 shrink-0`, `grid-cols-3`</td>
                        </tr>
                    </tbody>
                </table>
            </div>
        </section>

        <section className="space-y-6">
            <h2 className="text-3xl font-bold text-slate-900">3. Performance Optimization</h2>
            <p>
                To maintain the 60fps target, several optimizations were employed:
            </p>
            <ul className="list-disc list-inside space-y-2">
                <li><strong>Lazy Loading:</strong> Modal components (`VideoCallModal`, `Confetti`) are only mounted when triggered, keeping the initial bundle size small.</li>
                <li><strong>Debounced Inputs:</strong> Search bars in `Jobs.tsx` and `Messages.tsx` use implicit debouncing via React state batching to prevent excessive re-renders during typing.</li>
                <li><strong>Memoization:</strong> Complex calculations, like the `filteredJobs` logic, are wrapped in `useMemo` to prevent recalculation on unrelated state changes (e.g., opening the sidebar).</li>
            </ul>
        </section>
    </div>
);

// --- 3. BACKEND & AI DOCUMENT ---
const BackendDoc = () => (
    <div className="space-y-12 text-slate-800 font-sans leading-relaxed text-sm text-justify animate-in fade-in">
        <div className="border-b-4 border-purple-600 pb-6">
            <h1 className="text-5xl font-extrabold text-slate-900 tracking-tight mb-2">AI & Services</h1>
            <p className="text-xl text-slate-500 font-light">Gemini Integration & Logic Layer</p>
        </div>

        <section className="space-y-6">
            <h2 className="text-3xl font-bold text-slate-900">1. Service Layer Abstraction</h2>
            <p>
                The `geminiService.ts` file acts as the gateway to the Google GenAI API. It encapsulates all external API calls, handling error states, type safety, and prompt structuring. This isolation allows the frontend components to remain "dumb" regarding the AI implementation details.
            </p>
        </section>

        <section className="space-y-6">
            <h2 className="text-3xl font-bold text-slate-900">2. Prompt Engineering Strategy</h2>
            <p>
                We utilize <strong>System Instructions</strong> and <strong>Few-Shot Prompting</strong> to ensure the AI behaves consistently as a specialized agent (e.g., a Project Manager or a Senior Developer).
            </p>
            
            <div className="bg-slate-50 border-l-4 border-purple-500 p-6">
                <h3 className="font-bold text-purple-700 mb-2">Example: Code Auditor Persona</h3>
                <p className="mb-2 italic text-slate-600">"You are an expert code security auditor. Analyze the following code for vulnerabilities. Return ONLY a JSON array."</p>
                <div className="bg-slate-900 text-green-400 p-4 rounded font-mono text-xs mt-2">
                    <p>Input: `const pass = "12345";`</p>
                    <p>Output: `[{ "severity": "High", "line": 1, "message": "Hardcoded password detected." }]`</p>
                </div>
            </div>

            <h3 className="text-xl font-bold text-slate-900 mt-4">2.1 JSON Mode Enforcement</h3>
            <p>
                To prevent the AI from returning conversational fluff ("Here is your JSON..."), we utilize the `responseMimeType: 'application/json'` configuration combined with a strict `responseSchema`. This guarantees that the output can be directly parsed by `JSON.parse()` without regex cleaning.
            </p>
        </section>

        <section className="space-y-6">
            <h2 className="text-3xl font-bold text-slate-900">3. Grounding Services</h2>
            <p>
                The platform integrates with <strong>Google Search Grounding</strong> and <strong>Google Maps</strong> to provide real-world data verification.
            </p>
            <div className="grid grid-cols-2 gap-6">
                <div className="border border-slate-200 p-4 rounded-xl">
                    <h4 className="font-bold flex items-center gap-2"><Globe size={16}/> Logistics</h4>
                    <p className="text-xs mt-2 text-slate-600">Used in `LogisticsMap.tsx`. Queries real-world locations for warehouses and suppliers to verify supply chain viability.</p>
                </div>
                <div className="border border-slate-200 p-4 rounded-xl">
                    <h4 className="font-bold flex items-center gap-2"><Search size={16}/> Market Rates</h4>
                    <p className="text-xs mt-2 text-slate-600">Used in `Jobs.tsx` (Conceptual). Helps benchmarking freelancer rates against current market standards.</p>
                </div>
            </div>
        </section>
    </div>
);

// --- 4. SCHEMA DOCUMENT ---
const SchemaDoc = () => (
    <div className="space-y-12 text-slate-800 font-sans leading-relaxed text-sm text-justify animate-in fade-in">
        <div className="border-b-4 border-green-600 pb-6">
            <h1 className="text-5xl font-extrabold text-slate-900 tracking-tight mb-2">Database Schema</h1>
            <p className="text-xl text-slate-500 font-light">Data Models & Relationships</p>
        </div>

        <section className="space-y-6">
            <h2 className="text-3xl font-bold text-slate-900">1. Entity Relationship Diagram (Textual)</h2>
            <div className="bg-slate-900 text-slate-200 p-6 rounded-xl font-mono text-xs whitespace-pre">
{`
USER
  |-- has_many --> PROJECTS (as Owner)
  |-- has_many --> APPLICATIONS (as Freelancer)
  |-- has_many --> TRANSACTIONS
  |-- has_many --> NOTIFICATIONS

PROJECT
  |-- has_many --> TASKS (Embedded)
  |-- has_many --> FREELANCERS (Array of IDs)
  |-- belongs_to -> USER (Owner)

JOB
  |-- belongs_to -> USER (Client)
  |-- has_many --> APPLICATIONS

APPLICATION
  |-- belongs_to -> JOB
  |-- belongs_to -> USER (Freelancer)
`}
            </div>
        </section>

        <section className="space-y-6">
            <h2 className="text-3xl font-bold text-slate-900">2. Collection Definitions</h2>
            
            <div className="space-y-8">
                <div>
                    <h3 className="text-xl font-bold text-slate-800 flex items-center gap-2 mb-3"><FileJson className="text-blue-500"/> User Collection</h3>
                    <table className="w-full border border-slate-200 text-sm">
                        <thead className="bg-slate-100">
                            <tr><th className="p-2 border text-left">Field</th><th className="p-2 border text-left">Type</th><th className="p-2 border text-left">Description</th></tr>
                        </thead>
                        <tbody>
                            <tr><td className="p-2 border font-mono">id</td><td className="p-2 border">UUID</td><td className="p-2 border">Primary Key</td></tr>
                            <tr><td className="p-2 border font-mono">role</td><td className="p-2 border">Enum</td><td className="p-2 border">'BUSINESS' | 'FREELANCER' | 'ADMIN'</td></tr>
                            <tr><td className="p-2 border font-mono">walletBalance</td><td className="p-2 border">Float</td><td className="p-2 border">Ledger balance. Precision: 2 decimals.</td></tr>
                            <tr><td className="p-2 border font-mono">skills</td><td className="p-2 border">Array&lt;String&gt;</td><td className="p-2 border">Indexed for AI matching.</td></tr>
                        </tbody>
                    </table>
                </div>

                <div>
                    <h3 className="text-xl font-bold text-slate-800 flex items-center gap-2 mb-3"><FileJson className="text-purple-500"/> Project Collection</h3>
                    <table className="w-full border border-slate-200 text-sm">
                        <thead className="bg-slate-100">
                            <tr><th className="p-2 border text-left">Field</th><th className="p-2 border text-left">Type</th><th className="p-2 border text-left">Description</th></tr>
                        </thead>
                        <tbody>
                            <tr><td className="p-2 border font-mono">ownerId</td><td className="p-2 border">UUID</td><td className="p-2 border">Foreign Key (User)</td></tr>
                            <tr><td className="p-2 border font-mono">freelancerIds</td><td className="p-2 border">Array&lt;UUID&gt;</td><td className="p-2 border">Many-to-Many relation via ID array.</td></tr>
                            <tr><td className="p-2 border font-mono">tasks</td><td className="p-2 border">Array&lt;Object&gt;</td><td className="p-2 border">Embedded document pattern for high-speed read access in Kanban.</td></tr>
                        </tbody>
                    </table>
                </div>
            </div>
        </section>
    </div>
);

// --- 5. DESIGN SYSTEM DOCUMENT ---
const DesignDoc = () => (
    <div className="space-y-12 text-slate-800 font-sans leading-relaxed text-sm text-justify animate-in fade-in">
        <div className="border-b-4 border-cyan-500 pb-6">
            <h1 className="text-5xl font-extrabold text-slate-900 tracking-tight mb-2">Design System</h1>
            <p className="text-xl text-slate-500 font-light">Visual Language & Component Library</p>
        </div>

        <section className="space-y-6">
            <h2 className="text-3xl font-bold text-slate-900">1. Color Palette</h2>
            <p>The "SkillSync Dark" theme is designed to reduce eye strain for developers and managers who work long hours.</p>
            
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div className="bg-[#0f172a] h-24 rounded-lg shadow-lg flex items-end p-2 text-white text-xs font-mono">#0f172a<br/>Background</div>
                <div className="bg-[#1e293b] h-24 rounded-lg shadow-lg flex items-end p-2 text-white text-xs font-mono">#1e293b<br/>Surface</div>
                <div className="bg-[#3b82f6] h-24 rounded-lg shadow-lg flex items-end p-2 text-white text-xs font-mono">#3b82f6<br/>Primary</div>
                <div className="bg-[#10b981] h-24 rounded-lg shadow-lg flex items-end p-2 text-white text-xs font-mono">#10b981<br/>Success</div>
            </div>
        </section>

        <section className="space-y-6">
            <h2 className="text-3xl font-bold text-slate-900">2. Typography</h2>
            <div className="p-6 border border-slate-200 rounded-xl">
                <h1 className="text-4xl font-bold mb-2">Heading 1 (Inter Bold)</h1>
                <h2 className="text-2xl font-bold mb-2">Heading 2 (Inter Bold)</h2>
                <h3 className="text-xl font-semibold mb-2">Heading 3 (Inter SemiBold)</h3>
                <p className="text-base text-slate-600">Body text uses Inter Regular (400). It is optimized for legibility on digital screens. Data tables use tabular-nums to align figures.</p>
            </div>
        </section>

        <section className="space-y-6">
            <h2 className="text-3xl font-bold text-slate-900">3. Component Specifications</h2>
            
            <div className="space-y-4">
                <div>
                    <h4 className="font-bold text-slate-700 mb-2">Cards</h4>
                    <p className="text-xs text-slate-500 mb-2">Used for content grouping. Features a subtle border and 800-weight slate background.</p>
                    <div className="bg-[#1e293b] p-4 rounded-xl border border-slate-700 w-64 text-white">
                        <div className="font-bold">Card Title</div>
                        <div className="text-xs text-slate-400">Content goes here.</div>
                    </div>
                </div>
                
                <div>
                    <h4 className="font-bold text-slate-700 mb-2">Buttons</h4>
                    <div className="flex gap-2">
                        <button className="bg-blue-600 text-white px-4 py-2 rounded-lg font-bold shadow-lg shadow-blue-500/20">Primary</button>
                        <button className="bg-slate-700 text-white px-4 py-2 rounded-lg font-medium border border-slate-600">Secondary</button>
                    </div>
                </div>
            </div>
        </section>
    </div>
);

// --- MAIN WRAPPER ---

const Documentation: React.FC<DocumentationProps> = ({ user }) => {
    const [activeTab, setActiveTab] = useState<'architecture' | 'frontend' | 'backend' | 'schema' | 'design'>('architecture');
    const [downloading, setDownloading] = useState(false);

    const handlePrint = () => {
        window.print();
    };

    const handleDownloadPdf = () => {
        setDownloading(true);
        const element = document.getElementById('document-content');
        if (!element) return;

        const opt = {
            margin:       [0.5, 0.5, 0.5, 0.5],
            filename:     `SkillSync_${activeTab.charAt(0).toUpperCase() + activeTab.slice(1)}_Doc.pdf`,
            image:        { type: 'jpeg', quality: 0.98 },
            html2canvas:  { scale: 2, useCORS: true, letterRendering: true },
            jsPDF:        { unit: 'in', format: 'a4', orientation: 'portrait' },
            pagebreak:    { mode: ['avoid-all', 'css', 'legacy'] }
        };

        if ((window as any).html2pdf) {
            (window as any).html2pdf().set(opt).from(element).save().then(() => {
                setDownloading(false);
            }).catch((err: any) => {
                console.error(err);
                setDownloading(false);
                alert("PDF Generation failed.");
            });
        }
    };

    return (
        <div className="h-full flex flex-col md:flex-row gap-6 print:block">
            {/* Sidebar Navigation */}
            <div className="w-full md:w-64 bg-skill-800 border border-skill-700 rounded-2xl flex flex-col shrink-0 overflow-hidden h-fit md:h-[calc(100vh-8rem)] print:hidden">
                <div className="p-4 border-b border-skill-700 bg-skill-900/50">
                    <h2 className="text-lg font-bold text-white flex items-center gap-2">
                        <BookOpen size={20} className="text-skill-accent" /> Docs Hub
                    </h2>
                    <p className="text-xs text-skill-500 mt-1">Select a document to view</p>
                </div>
                <div className="flex-1 p-2 space-y-1 overflow-y-auto">
                    {[
                        { id: 'architecture', label: 'System Architecture', icon: Layers },
                        { id: 'frontend', label: 'Frontend Engineering', icon: LayoutTemplate },
                        { id: 'backend', label: 'AI & Services', icon: Server },
                        { id: 'schema', label: 'Database Schema', icon: Database },
                        { id: 'design', label: 'Design System', icon: Code2 },
                    ].map((item) => (
                        <button 
                            key={item.id}
                            onClick={() => setActiveTab(item.id as any)}
                            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all text-sm font-medium ${
                                activeTab === item.id 
                                ? 'bg-skill-700 text-white shadow-lg border border-skill-600' 
                                : 'text-skill-400 hover:bg-skill-700/50 hover:text-white'
                            }`}
                        >
                            <item.icon size={18} /> {item.label}
                        </button>
                    ))}
                </div>
                <div className="p-4 border-t border-skill-700 bg-skill-900/30 space-y-2">
                     <button 
                        onClick={handleDownloadPdf}
                        disabled={downloading}
                        className="w-full flex items-center justify-center gap-2 bg-skill-accent hover:bg-blue-600 text-white py-2 rounded-lg text-xs font-bold transition-all disabled:opacity-50"
                     >
                         {downloading ? <Loader2 size={14} className="animate-spin"/> : <Download size={14} />} 
                         {downloading ? 'Generating PDF...' : 'Download Document'}
                     </button>
                     <button onClick={handlePrint} className="w-full flex items-center justify-center gap-2 bg-skill-700 hover:bg-skill-600 text-white py-2 rounded-lg text-xs font-bold transition-all">
                         <Printer size={14} /> Print View
                     </button>
                </div>
            </div>

            {/* Viewer */}
            <div className="flex-1 bg-white text-slate-900 rounded-2xl shadow-2xl overflow-y-auto custom-scrollbar h-full md:h-[calc(100vh-8rem)] relative print:static print:h-auto print:w-auto print:overflow-visible print:shadow-none print:rounded-none">
                <style>{`
                    @media print {
                        @page { margin: 1.5cm; size: A4; }
                        body { -webkit-print-color-adjust: exact; print-color-adjust: exact; background: white; font-size: 12pt; }
                        .break-inside-avoid { break-inside: avoid; page-break-inside: avoid; }
                        .print-hidden { display: none !important; }
                        /* Ensure text creates new pages naturally */
                        p, h1, h2, h3, h4, li { page-break-inside: auto; }
                        h2 { page-break-before: auto; margin-top: 2rem; }
                    }
                `}</style>

                <div id="document-content" className="p-10 max-w-5xl mx-auto bg-white min-h-screen">
                    {activeTab === 'architecture' && <ArchitectureDoc />}
                    {activeTab === 'frontend' && <FrontendDoc />}
                    {activeTab === 'backend' && <BackendDoc />}
                    {activeTab === 'schema' && <SchemaDoc />}
                    {activeTab === 'design' && <DesignDoc />}
                </div>
            </div>
        </div>
    );
};

export default Documentation;
