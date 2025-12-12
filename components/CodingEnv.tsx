
import React, { useState, useRef, useEffect } from 'react';
import { 
  Play, Settings, Bot, Search, 
  GitBranch, MoreHorizontal, X, ChevronRight, ChevronDown, 
  Folder, FolderOpen, FileJson, FileType, Copy, Check,
  Cpu, FilePlus, FolderPlus,
  RefreshCw, AlertTriangle, Bug, Blocks, File as FileIcon, Maximize2, Minimize2,
  Terminal as TerminalIcon, Layout, Command, Hash, ShieldCheck,
  Loader2, AlertCircle, Menu, Edit2
} from 'lucide-react';
import { codeAssistant, auditCode, runCodeSimulation } from '../services/geminiService';
import { User } from '../types';

// --- Types ---
type NodeType = 'file' | 'folder';

interface FileNode {
  id: string;
  name: string;
  type: NodeType;
  content?: string;
  language?: string;
  isOpen?: boolean; // For folders
  children?: FileNode[];
}

interface OpenTab {
  fileId: string;
  name: string;
  language: string;
  unsaved: boolean;
}

interface AuditIssue {
    severity: 'High' | 'Medium' | 'Low';
    line: number;
    message: string;
    suggestion: string;
}

interface CodingEnvProps {
    user: User;
}

// --- Syntax Highlighting & Icons ---
const KEYWORDS = {
  javascript: ['import', 'from', 'const', 'let', 'var', 'function', 'return', 'if', 'else', 'for', 'while', 'class', 'extends', 'new', 'this', 'console', 'log', 'async', 'await', 'export', 'default', 'React'],
  typescript: ['import', 'from', 'const', 'let', 'var', 'function', 'return', 'if', 'else', 'for', 'while', 'class', 'extends', 'new', 'this', 'console', 'log', 'async', 'await', 'export', 'default', 'interface', 'type', 'number', 'string', 'boolean', 'any', 'void'],
  python: ['import', 'from', 'def', 'return', 'if', 'else', 'elif', 'for', 'while', 'class', 'try', 'except', 'print', 'True', 'False', 'None', 'and', 'or', 'not', 'in', 'as', 'with'],
  java: ['public', 'private', 'class', 'static', 'void', 'main', 'String', 'int', 'return', 'if', 'else', 'for', 'while', 'new', 'System', 'out', 'println', 'import', 'package'],
  cpp: ['include', 'using', 'namespace', 'std', 'int', 'main', 'cout', 'endl', 'return', 'if', 'else', 'for', 'class', 'public', 'private'],
  ruby: ['def', 'end', 'puts', 'class', 'if', 'else', 'elsif', 'while', 'for', 'return', 'require', 'include', 'attr_accessor'],
  go: ['package', 'import', 'func', 'main', 'fmt', 'Println', 'return', 'if', 'else', 'for', 'var', 'const', 'type', 'struct'],
  rust: ['fn', 'let', 'mut', 'if', 'else', 'match', 'loop', 'while', 'for', 'return', 'pub', 'use', 'mod', 'impl', 'struct', 'enum', 'println!'],
  html: ['html', 'head', 'body', 'div', 'span', 'p', 'h1', 'h2', 'script', 'style', 'link', 'meta', 'title'],
  css: ['body', 'div', 'span', 'color', 'background', 'margin', 'padding', 'border', 'display', 'flex', 'grid', 'font-size']
};

const highlightSyntax = (code: string, language: string) => {
    if (!code) return '';
    let html = code.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
    html = html.replace(/(['"`])(.*?)\1/g, '<span class="text-[#ce9178]">$1$2$1</span>');
    
    if (['python', 'ruby', 'bash', 'perl', 'r'].includes(language)) {
        html = html.replace(/(#.*)/g, '<span class="text-[#6a9955] italic">$1</span>');
    } else {
         html = html.replace(/(\/\/.*)/g, '<span class="text-[#6a9955] italic">$1</span>');
         html = html.replace(/(\/\*[\s\S]*?\*\/)/g, '<span class="text-[#6a9955] italic">$1</span>');
    }

    html = html.replace(/\b(\d+)\b/g, '<span class="text-[#b5cea8]">$1</span>');
    const langKeywords = KEYWORDS[language as keyof typeof KEYWORDS] || KEYWORDS.javascript;
    langKeywords.forEach(kw => {
        const safeKw = kw.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
        const regex = new RegExp(`\\b(${safeKw})\\b`, 'g');
        html = html.replace(regex, '<span class="text-[#569cd6] font-bold">$1</span>');
    });
    html = html.replace(/(\w+)\(/g, '<span class="text-[#dcdcaa]">$1</span>(');
    return html;
};

const getLanguageFromExt = (filename: string): string => {
    const ext = filename.split('.').pop()?.toLowerCase();
    switch (ext) {
        case 'js': case 'jsx': return 'javascript';
        case 'ts': case 'tsx': return 'typescript';
        case 'py': return 'python';
        case 'java': return 'java';
        case 'go': return 'go';
        case 'rs': return 'rust';
        case 'c': return 'c';
        case 'cpp': case 'cc': return 'cpp';
        case 'rb': return 'ruby';
        case 'php': return 'php';
        case 'html': return 'html';
        case 'css': return 'css';
        case 'json': return 'json';
        case 'md': return 'markdown';
        default: return ext || 'text';
    }
};

const getFileIcon = (name: string, isFolder: boolean, isOpen: boolean) => {
    if (isFolder) {
        return isOpen ? <FolderOpen size={14} className="text-blue-400" /> : <Folder size={14} className="text-blue-400" />;
    }
    const ext = name.split('.').pop()?.toLowerCase();
    if (['tsx', 'ts'].includes(ext!)) return <FileType size={14} className="text-blue-400" />;
    if (['js', 'jsx'].includes(ext!)) return <FileType size={14} className="text-yellow-400" />;
    if (['py'].includes(ext!)) return <FileType size={14} className="text-blue-300" />;
    if (['json'].includes(ext!)) return <FileJson size={14} className="text-yellow-200" />;
    if (['css', 'scss'].includes(ext!)) return <Hash size={14} className="text-blue-200" />;
    if (['html'].includes(ext!)) return <FileType size={14} className="text-orange-500" />;
    if (['go'].includes(ext!)) return <FileType size={14} className="text-cyan-400" />;
    if (['rs'].includes(ext!)) return <FileType size={14} className="text-orange-400" />;
    if (['cpp', 'c', 'h'].includes(ext!)) return <FileType size={14} className="text-blue-600" />;
    return <FileIcon size={14} className="text-gray-400" />;
};

// --- Initial Data ---
const getInitialFS = (userName: string): FileNode[] => [
  {
    id: 'root',
    name: 'workspace',
    type: 'folder',
    isOpen: true,
    children: [
      {
        id: 'src',
        name: 'src',
        type: 'folder',
        isOpen: true,
        children: [
          { id: 'app', name: 'App.tsx', type: 'file', language: 'typescript', content: `import React from "react";\n\nconst App = () => {\n  return <h1>Hello ${userName}</h1>;\n};\nexport default App;` },
          { id: 'utils', name: 'utils.js', type: 'file', language: 'javascript', content: `console.log("Utilities loaded");` },
        ]
      },
      { id: 'readme', name: 'README.md', type: 'file', language: 'markdown', content: `# Project\n\nWelcome to your AI workspace.` }
    ]
  }
];

const CodingEnv: React.FC<CodingEnvProps> = ({ user }) => {
  // --- State ---
  const [fileSystem, setFileSystem] = useState<FileNode[]>([]);
  const [openTabs, setOpenTabs] = useState<OpenTab[]>([]);
  const [activeTabId, setActiveTabId] = useState<string>('app');
  
  // Explorer State
  const [selectedExplorerId, setSelectedExplorerId] = useState<string>('root');
  const [creationState, setCreationState] = useState<{ type: 'file' | 'folder', parentId: string } | null>(null);
  const [newItemName, setNewItemName] = useState('');
  
  // UI / Logic State
  const [activeActivity, setActiveActivity] = useState<'explorer' | 'search' | 'git' | 'debug' | 'extensions' | 'ai'>('explorer');
  const [bottomPanelOpen, setBottomPanelOpen] = useState(false);
  const [activePanelTab, setActivePanelTab] = useState<'terminal' | 'output' | 'problems' | 'audit'>('terminal');
  const [isZenMode, setIsZenMode] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  
  const [terminalOutput, setTerminalOutput] = useState<string[]>([]);
  const [terminalInput, setTerminalInput] = useState('');
  const [isRunning, setIsRunning] = useState(false);
  
  const [aiPrompt, setAiPrompt] = useState('');
  const [aiHistory, setAiHistory] = useState<{role: 'user' | 'ai', text: string}[]>([]);
  const [isAiThinking, setIsAiThinking] = useState(false);
  
  const [auditResults, setAuditResults] = useState<AuditIssue[]>([]);
  const [isAuditing, setIsAuditing] = useState(false);

  // Refs
  const editorRef = useRef<HTMLTextAreaElement>(null);
  const highlightRef = useRef<HTMLPreElement>(null);
  const terminalEndRef = useRef<HTMLDivElement>(null);
  const creationInputRef = useRef<HTMLInputElement>(null);

  // --- Effects ---
  useEffect(() => {
      if (user) {
          const key = `skillSync_fs_${user.id}`;
          const stored = localStorage.getItem(key);
          if (stored) {
              setFileSystem(JSON.parse(stored));
          } else {
              setFileSystem(getInitialFS(user.name));
          }
          setOpenTabs([{ fileId: 'app', name: 'App.tsx', language: 'typescript', unsaved: false }]);
          setActiveTabId('app');
          setTerminalOutput(['SkillSync Universal Shell v3.0', 'Powered by Gemini AI Kernel', `user@${user.name.split(' ')[0].toLowerCase()}:~/workspace$ `]);
      }
  }, [user]);

  useEffect(() => {
      if (user && fileSystem.length > 0) {
          localStorage.setItem(`skillSync_fs_${user.id}`, JSON.stringify(fileSystem));
      }
  }, [fileSystem, user]);

  useEffect(() => {
      if (creationState && creationInputRef.current) {
          creationInputRef.current.focus();
      }
  }, [creationState]);

  useEffect(() => {
      terminalEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [terminalOutput]);

  const handleScroll = () => {
      if (editorRef.current && highlightRef.current) {
          highlightRef.current.scrollTop = editorRef.current.scrollTop;
          highlightRef.current.scrollLeft = editorRef.current.scrollLeft;
      }
  };

  // --- Tree Logic ---
  const findNode = (nodes: FileNode[], id: string): FileNode | null => {
      for (const node of nodes) {
          if (node.id === id) return node;
          if (node.children) {
              const found = findNode(node.children, id);
              if (found) return found;
          }
      }
      return null;
  };

  const findParentId = (nodes: FileNode[], targetId: string, currentParentId: string | null = null): string | null => {
      for (const node of nodes) {
          if (node.id === targetId) return currentParentId;
          if (node.children) {
              const res = findParentId(node.children, targetId, node.id);
              if (res) return res;
          }
      }
      return null;
  };

  const updateNode = (nodes: FileNode[], id: string, updater: (n: FileNode) => FileNode): FileNode[] => {
      return nodes.map(node => {
          if (node.id === id) return updater(node);
          if (node.children) return { ...node, children: updateNode(node.children, id, updater) };
          return node;
      });
  };

  const insertNode = (nodes: FileNode[], parentId: string, newNode: FileNode): FileNode[] => {
      // If root is the target (and it's the top level array)
      // Note: Our structure has a single root node usually, but let's handle the recursive case.
      return nodes.map(node => {
          if (node.id === parentId) {
              return { 
                  ...node, 
                  children: [newNode, ...(node.children || [])].sort((a, b) => {
                      // Folders first, then files, alphabetical
                      if (a.type === b.type) return a.name.localeCompare(b.name);
                      return a.type === 'folder' ? -1 : 1;
                  }), 
                  isOpen: true 
              };
          }
          if (node.children) {
              return { ...node, children: insertNode(node.children, parentId, newNode) };
          }
          return node;
      });
  };

  const toggleFolder = (id: string) => {
      setFileSystem(updateNode(fileSystem, id, (n) => ({ ...n, isOpen: !n.isOpen })));
      setSelectedExplorerId(id);
  };

  const handleSelectNode = (node: FileNode) => {
      setSelectedExplorerId(node.id);
      if (node.type === 'file') {
          if (!openTabs.find(t => t.fileId === node.id)) {
              setOpenTabs([...openTabs, { fileId: node.id, name: node.name, language: node.language || 'text', unsaved: false }]);
          }
          setActiveTabId(node.id);
          // Auto-close sidebar on mobile
          if (window.innerWidth < 768) setMobileMenuOpen(false);
      }
  };

  // --- Creation Logic ---
  const startCreation = (type: 'file' | 'folder') => {
      let parentId = 'root';
      const selected = findNode(fileSystem, selectedExplorerId);
      
      if (selected) {
          if (selected.type === 'folder') {
              parentId = selected.id;
              // Ensure folder is open
              setFileSystem(updateNode(fileSystem, parentId, (n) => ({ ...n, isOpen: true })));
          } else {
              // It's a file, insert into its parent
              const pId = findParentId(fileSystem, selected.id);
              if (pId) {
                  parentId = pId;
                  // Ensure parent folder is open
                  setFileSystem(updateNode(fileSystem, parentId, (n) => ({ ...n, isOpen: true })));
              }
          }
      }
      
      setCreationState({ type, parentId });
      setNewItemName('');
  };

  const confirmCreation = () => {
      if (!newItemName.trim() || !creationState) {
          setCreationState(null);
          return;
      }

      const newNode: FileNode = {
          id: Math.random().toString(36).substr(2, 9),
          name: newItemName,
          type: creationState.type,
          language: creationState.type === 'file' ? getLanguageFromExt(newItemName) : undefined,
          content: creationState.type === 'file' ? (getLanguageFromExt(newItemName) === 'python' ? 'print("Hello World")' : '// New File') : undefined,
          children: creationState.type === 'folder' ? [] : undefined,
          isOpen: true
      };

      setFileSystem(insertNode(fileSystem, creationState.parentId, newNode));
      
      if (creationState.type === 'file') {
          handleSelectNode(newNode);
      } else {
          setSelectedExplorerId(newNode.id);
      }
      
      setCreationState(null);
  };

  const cancelCreation = () => {
      setCreationState(null);
      setNewItemName('');
  };

  // --- Execution & AI Logic ---
  const executeCode = async () => {
      const activeNode = findNode(fileSystem, activeTabId);
      if (!activeNode || !activeNode.content) return;

      setBottomPanelOpen(true);
      setActivePanelTab('terminal');
      setIsRunning(true);
      
      const prompt = `user@${user.name.split(' ')[0].toLowerCase()}:~/workspace$ `;
      setTerminalOutput(prev => [...prev, `${prompt}running ${activeNode.name}...`]);

      const output = await runCodeSimulation(activeNode.content, activeNode.language || 'text');
      setTerminalOutput(prev => [...prev, output, prompt]);
      setIsRunning(false);
  };

  const handleRunAudit = async () => {
      const activeNode = findNode(fileSystem, activeTabId);
      if (!activeNode || !activeNode.content) return;
      setBottomPanelOpen(true);
      setActivePanelTab('audit');
      setIsAuditing(true);
      setAuditResults([]);
      const issues = await auditCode(activeNode.content, activeNode.language || 'text');
      setAuditResults(issues);
      setIsAuditing(false);
  };

  const handleAiSubmit = async () => {
      if (!aiPrompt) return;
      setAiHistory([...aiHistory, { role: 'user', text: aiPrompt }]);
      setIsAiThinking(true);
      const activeCode = findNode(fileSystem, activeTabId)?.content || '';
      const res = await codeAssistant(activeCode, aiPrompt);
      setIsAiThinking(false);
      setAiHistory(prev => [...prev, { role: 'ai', text: res }]);
      setAiPrompt('');
  };

  // --- Render Helpers ---
  const renderTree = (nodes: FileNode[], depth: number = 0) => {
      return nodes.map(node => (
          <div key={node.id}>
              <div 
                  className={`flex items-center gap-1 py-1 cursor-pointer select-none text-[13px] border-l-2 ${selectedExplorerId === node.id ? 'bg-[#37373d] text-white border-blue-500' : 'text-gray-400 border-transparent hover:bg-[#2a2d2e] hover:text-gray-300'}`}
                  style={{ paddingLeft: `${depth * 12 + 12}px` }}
                  onClick={() => node.type === 'folder' ? toggleFolder(node.id) : handleSelectNode(node)}
              >
                  {node.type === 'folder' && (
                      <ChevronDown size={14} className={`transition-transform ${node.isOpen ? '' : '-rotate-90'}`} />
                  )}
                  {/* Spacer for files to align with folders that have arrows */}
                  {node.type === 'file' && <div className="w-[14px]"></div>} 
                  
                  {getFileIcon(node.name, node.type === 'folder', node.isOpen || false)}
                  <span className="truncate">{node.name}</span>
              </div>

              {/* Recursive Children */}
              {node.type === 'folder' && node.isOpen && (
                  <div>
                      {/* Creation Input Slot */}
                      {creationState && creationState.parentId === node.id && (
                          <div 
                              className="flex items-center gap-1 py-1 pr-2 bg-[#37373d]"
                              style={{ paddingLeft: `${(depth + 1) * 12 + 26}px` }}
                          >
                              {creationState.type === 'folder' ? <Folder size={14} className="text-blue-400"/> : <FileIcon size={14} className="text-gray-400"/>}
                              <input 
                                  ref={creationInputRef}
                                  value={newItemName}
                                  onChange={(e) => setNewItemName(e.target.value)}
                                  onKeyDown={(e) => {
                                      if (e.key === 'Enter') confirmCreation();
                                      if (e.key === 'Escape') cancelCreation();
                                  }}
                                  onBlur={cancelCreation}
                                  className="bg-transparent border border-blue-500 text-white text-xs outline-none w-full"
                                  placeholder={creationState.type === 'file' ? 'filename.ext' : 'foldername'}
                              />
                          </div>
                      )}
                      
                      {/* Children */}
                      {node.children && renderTree(node.children, depth + 1)}
                  </div>
              )}
          </div>
      ));
  };

  const activeFileNode = findNode(fileSystem, activeTabId);
  const codeLines = (activeFileNode?.content || '').split('\n').length;

  return (
    <div className={`flex flex-col bg-[#1e1e1e] text-[#cccccc] font-sans text-sm border border-[#333] overflow-hidden shadow-2xl transition-all duration-300 ${isZenMode ? 'fixed inset-0 z-[100]' : 'h-[calc(100dvh-5rem)] md:h-[calc(100vh-6rem)] rounded-lg'}`}>
        
        <div className="flex flex-1 overflow-hidden relative">
            
            {/* ACTIVITY BAR */}
            {!isZenMode && (
                <div className="hidden md:flex w-12 bg-[#181818] border-r border-[#2b2b2b] flex-col items-center py-2 z-10 select-none">
                    {[
                        { id: 'explorer', icon: Copy },
                        { id: 'search', icon: Search },
                        { id: 'git', icon: GitBranch },
                        { id: 'debug', icon: Bug },
                        { id: 'extensions', icon: Blocks },
                        { id: 'ai', icon: Cpu }
                    ].map(item => (
                        <div 
                            key={item.id}
                            onClick={() => setActiveActivity(item.id as any)}
                            className={`p-3 cursor-pointer mb-2 border-l-2 transition-all w-full flex justify-center hover:text-white ${activeActivity === item.id ? 'border-white text-white' : 'border-transparent text-gray-500'}`}
                        >
                            <item.icon size={24} strokeWidth={1.5} />
                        </div>
                    ))}
                    <div className="flex-1"></div>
                    <div className="p-3 text-gray-500 hover:text-white cursor-pointer"><Settings size={24} /></div>
                </div>
            )}

            {/* SIDEBAR */}
            {!isZenMode && (
                <div className={`
                    absolute inset-y-0 left-0 z-50 w-64 bg-[#181818] border-r border-[#2b2b2b] flex-col transition-transform duration-300
                    ${mobileMenuOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'}
                    md:relative md:flex
                `}>
                    <div className="h-9 px-4 flex items-center justify-between text-[11px] font-bold tracking-wide text-gray-400 uppercase bg-[#181818] shrink-0">
                        <span>{activeActivity.toUpperCase()}</span>
                        <div className="flex gap-2">
                             <MoreHorizontal size={16} className="cursor-pointer hover:text-white" />
                             <X size={16} className="md:hidden cursor-pointer text-white" onClick={() => setMobileMenuOpen(false)} />
                        </div>
                    </div>

                    <div className="flex-1 overflow-y-auto custom-scrollbar flex flex-col">
                        {activeActivity === 'explorer' && (
                            <>
                                <div className="px-4 py-2 text-xs font-bold text-white flex justify-between group hover:bg-[#2a2d2e] items-center shrink-0">
                                    <span className="flex items-center gap-1"><ChevronDown size={14}/> {user.name}'S WORKSPACE</span>
                                    <div className="flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                                        <FilePlus size={14} className="hover:text-white cursor-pointer" onClick={(e) => { e.stopPropagation(); startCreation('file'); }} title="New File" />
                                        <FolderPlus size={14} className="hover:text-white cursor-pointer" onClick={(e) => { e.stopPropagation(); startCreation('folder'); }} title="New Folder" />
                                        <RefreshCw size={14} className="hover:text-white cursor-pointer" title="Refresh" />
                                    </div>
                                </div>
                                <div className="flex-1 pb-4">
                                    {renderTree(fileSystem)}
                                </div>
                            </>
                        )}
                        {activeActivity === 'ai' && (
                            <div className="flex flex-col h-full bg-[#181818]">
                                <div className="p-3 bg-[#1e1e1e] border-b border-[#2b2b2b]">
                                    <h3 className="font-bold text-white flex items-center gap-2"><Bot size={16} className="text-purple-400"/> AI Copilot</h3>
                                    <p className="text-xs text-gray-500">Code assistance & debugging</p>
                                </div>
                                <div className="flex-1 p-4 overflow-y-auto space-y-4 custom-scrollbar">
                                    {aiHistory.map((m, i) => (
                                        <div key={i} className={`p-2 rounded text-xs leading-relaxed ${m.role === 'user' ? 'bg-[#2b2b2b] ml-4 text-white' : 'bg-purple-900/10 border border-purple-500/20 mr-4 text-gray-300'}`}>
                                            <span className="block font-bold opacity-50 mb-1 text-[10px] uppercase">{m.role === 'user' ? 'You' : 'Copilot'}</span>
                                            {m.text}
                                        </div>
                                    ))}
                                    {isAiThinking && <div className="flex gap-1 px-4"><div className="w-1.5 h-1.5 bg-gray-500 rounded-full animate-bounce"></div><div className="w-1.5 h-1.5 bg-gray-500 rounded-full animate-bounce delay-75"></div><div className="w-1.5 h-1.5 bg-gray-500 rounded-full animate-bounce delay-150"></div></div>}
                                </div>
                                <div className="p-3 border-t border-[#2b2b2b]">
                                    <textarea 
                                        value={aiPrompt}
                                        onChange={e => setAiPrompt(e.target.value)}
                                        className="w-full bg-[#2b2b2b] border border-[#3c3c3c] rounded p-2 text-xs focus:border-purple-500 outline-none h-20 resize-none text-white"
                                        placeholder="Ask Gemini to refactor code..."
                                        onKeyDown={e => e.key === 'Enter' && !e.shiftKey && handleAiSubmit()}
                                    />
                                </div>
                            </div>
                        )}
                        {/* Placeholders for other activities */}
                        {['search', 'git', 'debug', 'extensions'].includes(activeActivity) && (
                            <div className="p-8 text-center text-gray-500 text-xs">
                                Feature not enabled in demo.
                            </div>
                        )}
                    </div>
                </div>
            )}

            {/* EDITOR */}
            <div className="flex-1 flex flex-col min-w-0 bg-[#1e1e1e] relative h-full">
                {/* Tabs */}
                <div className="flex bg-[#1e1e1e] overflow-x-auto custom-scrollbar-hide h-9 border-b border-[#252526] items-center shrink-0">
                    <button onClick={() => setMobileMenuOpen(true)} className="md:hidden px-3 text-gray-400 hover:text-white">
                        <Menu size={16} />
                    </button>
                    
                    {openTabs.map(tab => (
                        <div 
                            key={tab.fileId}
                            onClick={() => setActiveTabId(tab.fileId)}
                            className={`group flex items-center gap-2 px-3 min-w-[100px] max-w-[200px] border-r border-[#252526] cursor-pointer select-none text-xs h-full ${activeTabId === tab.fileId ? 'bg-[#1e1e1e] text-white border-t-2 border-t-blue-500' : 'bg-[#2d2d2d] text-[#969696]'}`}
                        >
                            {getFileIcon(tab.name, false, false)}
                            <span className="truncate flex-1">{tab.name}</span>
                            <div 
                                onClick={(e) => {
                                    e.stopPropagation();
                                    const newTabs = openTabs.filter(t => t.fileId !== tab.fileId);
                                    setOpenTabs(newTabs);
                                    if(activeTabId === tab.fileId) setActiveTabId(newTabs[newTabs.length - 1]?.fileId || '');
                                }}
                                className={`w-5 h-5 flex items-center justify-center rounded hover:bg-[#333] ${tab.unsaved ? 'text-white' : 'invisible group-hover:visible'}`}
                            >
                                {tab.unsaved ? <div className="w-2 h-2 rounded-full bg-white group-hover:hidden" /> : null}
                                <X size={14} className={tab.unsaved ? "hidden group-hover:block" : ""} />
                            </div>
                        </div>
                    ))}
                    
                    <div className="ml-auto flex items-center gap-1 px-2 text-gray-400">
                        <button onClick={handleRunAudit} className="p-1 hover:text-purple-400 hover:bg-[#333] rounded flex items-center gap-1" title="AI Security Audit">
                            <ShieldCheck size={14} /> <span className="text-[10px] font-bold hidden sm:inline">AUDIT</span>
                        </button>
                        <button onClick={executeCode} className="p-1 hover:text-green-400 hover:bg-[#333] rounded" title="Run Code"><Play size={14} /></button>
                        <button onClick={() => setBottomPanelOpen(!bottomPanelOpen)} className="p-1 hover:text-white hover:bg-[#333] rounded"><Layout size={14} /></button>
                        <button onClick={() => setIsZenMode(!isZenMode)} className="p-1 hover:text-white hover:bg-[#333] rounded hidden md:block">{isZenMode ? <Minimize2 size={14}/> : <Maximize2 size={14}/>}</button>
                    </div>
                </div>

                {/* Editor Content */}
                <div className="flex-1 relative flex overflow-hidden min-h-0">
                    {activeFileNode ? (
                        <>
                            <div className="w-8 md:w-12 text-right pr-2 md:pr-4 text-[#858585] text-xs pt-4 select-none leading-[20px] font-mono bg-[#1e1e1e] hidden sm:block">
                                {Array.from({length: Math.max(codeLines, 20)}).map((_, i) => <div key={i}>{i+1}</div>)}
                            </div>
                            
                            <div className="flex-1 relative font-mono text-sm leading-[20px]">
                                <pre
                                    ref={highlightRef}
                                    className="absolute inset-0 p-4 pl-0 m-0 pointer-events-none whitespace-pre overflow-hidden"
                                    style={{ fontFamily: "'Menlo', 'Monaco', 'Courier New', monospace" }}
                                    dangerouslySetInnerHTML={{ __html: highlightSyntax(activeFileNode.content || '', activeFileNode.language || 'text') + '<br>' }}
                                />
                                <textarea
                                    ref={editorRef}
                                    value={activeFileNode.content || ''}
                                    onChange={(e) => {
                                        const newVal = e.target.value;
                                        setFileSystem(updateNode(fileSystem, activeTabId, (n) => ({ ...n, content: newVal })));
                                        setOpenTabs(openTabs.map(t => t.fileId === activeTabId ? { ...t, unsaved: true } : t));
                                    }}
                                    onScroll={handleScroll}
                                    className="absolute inset-0 w-full h-full p-4 pl-0 m-0 bg-transparent text-transparent caret-white outline-none resize-none whitespace-pre overflow-auto custom-scrollbar"
                                    spellCheck={false}
                                    style={{ fontFamily: "'Menlo', 'Monaco', 'Courier New', monospace" }}
                                />
                            </div>
                        </>
                    ) : (
                        <div className="flex-1 flex flex-col items-center justify-center text-[#3b3b3b]">
                            <Command size={64} className="mb-4 opacity-20" />
                            <div className="text-center">
                                <p className="mb-2 text-gray-500">Select a file to start editing</p>
                                <p className="text-xs text-gray-600">Supports JS, TS, Python, C++, Go, and more</p>
                            </div>
                        </div>
                    )}
                </div>

                {/* BOTTOM PANEL */}
                {bottomPanelOpen && (
                    <div className="h-48 md:h-64 border-t border-[#2b2b2b] bg-[#1e1e1e] flex flex-col transition-all duration-300 absolute bottom-0 left-0 right-0 z-30 shadow-2xl">
                        <div className="flex px-4 gap-4 md:gap-6 text-[11px] uppercase font-bold text-gray-500 mt-2 select-none border-b border-[#2b2b2b] overflow-x-auto">
                            <span onClick={() => setActivePanelTab('problems')} className={`cursor-pointer pb-2 border-b-2 whitespace-nowrap ${activePanelTab === 'problems' ? 'text-white border-blue-400' : 'border-transparent hover:text-white'}`}>Problems <span className="bg-[#333] px-1 rounded-full text-[10px] ml-1">0</span></span>
                            <span onClick={() => setActivePanelTab('output')} className={`cursor-pointer pb-2 border-b-2 whitespace-nowrap ${activePanelTab === 'output' ? 'text-white border-blue-400' : 'border-transparent hover:text-white'}`}>Output</span>
                            <span onClick={() => setActivePanelTab('terminal')} className={`cursor-pointer pb-2 border-b-2 whitespace-nowrap ${activePanelTab === 'terminal' ? 'text-white border-blue-400' : 'border-transparent hover:text-white'}`}>Terminal</span>
                            <span onClick={() => setActivePanelTab('audit')} className={`cursor-pointer pb-2 border-b-2 whitespace-nowrap ${activePanelTab === 'audit' ? 'text-white border-purple-500' : 'border-transparent hover:text-white'}`}>
                                Security Audit <span className="bg-purple-900/50 text-purple-300 px-1 rounded-full text-[10px] ml-1">{auditResults.length}</span>
                            </span>
                            <div className="flex-1" />
                            <X size={14} className="cursor-pointer hover:text-white mb-1" onClick={() => setBottomPanelOpen(false)} />
                        </div>

                        <div className="flex-1 p-2 overflow-hidden font-mono text-xs bg-[#181818]">
                            {activePanelTab === 'terminal' && (
                                <div className="h-full overflow-y-auto custom-scrollbar p-2">
                                    {terminalOutput.map((line, i) => (
                                        <div key={i} className={`whitespace-pre-wrap mb-1 ${line.startsWith('Error') ? 'text-red-400' : 'text-[#cccccc]'}`}>
                                            {line}
                                        </div>
                                    ))}
                                    <div ref={terminalEndRef} />
                                    <div className="flex items-center text-[#cccccc]">
                                        <span className="text-green-500 font-bold mr-2">➜</span>
                                        <span className="text-blue-400 font-bold mr-2 hidden sm:inline">~/workspace</span>
                                        <span className={isRunning ? "hidden" : "text-yellow-500 mr-2"}>$</span>
                                        {!isRunning && (
                                            <input 
                                                value={terminalInput}
                                                onChange={e => setTerminalInput(e.target.value)}
                                                onKeyDown={(e) => {
                                                    if(e.key === 'Enter') {
                                                        const cmd = terminalInput.trim();
                                                        setTerminalOutput(prev => [...prev, `user@host:~$ ${cmd}`]);
                                                        if(cmd === 'clear') setTerminalOutput([]);
                                                        else if(cmd === 'ls') setTerminalOutput(prev => [...prev, 'src  README.md']);
                                                        else setTerminalOutput(prev => [...prev, `bash: ${cmd}: command not found`]);
                                                        setTerminalInput('');
                                                    }
                                                }}
                                                className="flex-1 bg-transparent border-none outline-none text-white font-bold"
                                                autoFocus
                                            />
                                        )}
                                    </div>
                                </div>
                            )}
                            {activePanelTab === 'output' && (
                                <div className="p-2 text-gray-400">
                                    [Info] AI Kernel Ready.<br/>
                                    [Info] File Watcher Active.<br/>
                                </div>
                            )}
                            {activePanelTab === 'problems' && (
                                <div className="p-4 text-center text-gray-500 italic">No problems detected.</div>
                            )}
                            {activePanelTab === 'audit' && (
                                <div className="h-full overflow-y-auto custom-scrollbar p-2">
                                    {isAuditing ? (
                                        <div className="flex items-center gap-2 text-purple-400 p-2">
                                            <Loader2 size={14} className="animate-spin" /> Analyzing code security...
                                        </div>
                                    ) : auditResults.length > 0 ? (
                                        <div className="space-y-1">
                                            {auditResults.map((issue, i) => (
                                                <div key={i} className="flex gap-3 p-2 hover:bg-[#2a2d2e] rounded cursor-pointer group border-l-2 border-transparent hover:border-purple-500">
                                                    <div className={`mt-0.5 ${issue.severity === 'High' ? 'text-red-500' : issue.severity === 'Medium' ? 'text-yellow-500' : 'text-blue-500'}`}>
                                                        <AlertCircle size={14} />
                                                    </div>
                                                    <div className="flex-1">
                                                        <div className="flex justify-between">
                                                            <span className="font-bold text-[#cccccc] break-all">Line {issue.line}: {issue.message}</span>
                                                            <span className={`text-[10px] uppercase font-bold px-1.5 rounded h-fit ${issue.severity === 'High' ? 'bg-red-900/30 text-red-400' : issue.severity === 'Medium' ? 'bg-yellow-900/30 text-yellow-400' : 'bg-blue-900/30 text-blue-400'}`}>
                                                                {issue.severity}
                                                            </span>
                                                        </div>
                                                        <div className="text-gray-500 italic mt-1 text-[11px] group-hover:text-gray-300 transition-colors">
                                                            Suggestion: {issue.suggestion}
                                                        </div>
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                    ) : (
                                        <div className="text-gray-500 italic p-6 text-center flex flex-col items-center justify-center">
                                            <ShieldCheck size={32} className="opacity-20 mb-2" />
                                            <p>Run an audit to check for security vulnerabilities.</p>
                                        </div>
                                    )}
                                </div>
                            )}
                        </div>
                    </div>
                )}
            </div>
        </div>

        {/* STATUS BAR */}
        <div className="h-6 bg-[#007acc] text-white flex items-center justify-between px-3 text-[11px] select-none z-50 overflow-hidden whitespace-nowrap shrink-0">
            <div className="flex items-center gap-4">
                <div className="flex items-center gap-1 hover:bg-white/20 px-1 rounded cursor-pointer">
                    <GitBranch size={10} />
                    <span>main</span>
                </div>
                <div className="flex items-center gap-1 hover:bg-white/20 px-1 rounded cursor-pointer">
                    <RefreshCw size={10} />
                    <span>0</span>
                    <AlertTriangle size={10} />
                    <span>{auditResults.filter(r => r.severity === 'High').length}</span>
                </div>
            </div>
            <div className="flex items-center gap-4">
                 {isZenMode && <span className="bg-white/20 px-1 rounded font-bold">ZEN</span>}
                 <span className="hover:bg-white/20 px-1 rounded cursor-pointer hidden sm:inline">Ln {codeLines}, Col 1</span>
                 <span className="hover:bg-white/20 px-1 rounded cursor-pointer uppercase">{activeFileNode?.language || 'TXT'}</span>
                 <span className="hover:bg-white/20 px-1 rounded cursor-pointer flex items-center gap-1"><Check size={10}/> Prettier</span>
            </div>
        </div>
    </div>
  );
};

export default CodingEnv;
