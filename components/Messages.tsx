
import React, { useState, useEffect, useRef } from 'react';
import { User, Project, ChatMessage, UserRole } from '../types';
import { Send, MoreVertical, Phone, Video as VideoIcon, Search, Paperclip, Smile, X, File, Image as ImageIcon, Download, ArrowLeft, LogOut, Users, Info, Shield } from 'lucide-react';
import VideoCallModal from './VideoCallModal';
import { useLocation } from 'react-router-dom';

interface MessagesProps {
  user: User;
}

// Curated list of emojis for the picker
const EMOJI_LIST = ['😀', '😂', '😊', '😍', '🤔', '😎', '👍', '👎', '👋', '🎉', '🔥', '❤️', '✅', '❌', '🚀', '💻', '🐛', '✨', '🤝', '📅'];

const Messages: React.FC<MessagesProps> = ({ user }) => {
  const [activeProject, setActiveProject] = useState<Project | null>(null);
  const [projects, setProjects] = useState<Project[]>([]);
  const [messages, setMessages] = useState<{ [projectId: string]: ChatMessage[] }>({});
  const [inputText, setInputText] = useState('');
  const chatEndRef = useRef<HTMLDivElement>(null);

  // Attachment & Emoji State
  const [showEmojiPicker, setShowEmojiPicker] = useState(false);
  const [pendingAttachment, setPendingAttachment] = useState<File | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Call State
  const [isCallActive, setIsCallActive] = useState(false);
  const [callType, setCallType] = useState<'video' | 'audio'>('video');

  // Mobile State
  const [showChatOnMobile, setShowChatOnMobile] = useState(false);

  // Group Info State
  const [showGroupInfo, setShowGroupInfo] = useState(false);
  const [allUsers, setAllUsers] = useState<any[]>([]);

  const location = useLocation();

  // Load Projects, Chats, and Users
  useEffect(() => {
    // 1. Get Projects where user is Owner OR Hired Freelancer
    const allProjects = JSON.parse(localStorage.getItem('skillSyncProjects') || '[]');
    let relevantProjects: Project[] = [];

    if (user.role === UserRole.ADMIN) {
        relevantProjects = allProjects;
    } else {
        relevantProjects = allProjects.filter((p: Project) => 
            p.ownerId === user.id || (p.freelancerIds && p.freelancerIds.includes(user.id))
        );
    }
    setProjects(relevantProjects);

    // 2. Load Chat History
    const history = JSON.parse(localStorage.getItem('skillSync_chat_history') || '{}');
    setMessages(history);

    // 3. Load All Users for Group Info
    const storedUsers = JSON.parse(localStorage.getItem('skillSyncUsers') || '[]');
    setAllUsers(storedUsers);

    // 4. Set default active project if not mobile
    if (window.innerWidth >= 768 && relevantProjects.length > 0 && !activeProject) {
        // Don't auto-set if we just exited a group
        // setActiveProject(relevantProjects[0]); 
    }
  }, [user.id, user.role]);

  // Listen for Voice Commands via Navigation State
  useEffect(() => {
    const state = location.state as any;
    if (state && state.voiceAction === 'chat' && state.query) {
         const found = projects.find(p => p.title.toLowerCase().includes(state.query.toLowerCase()));
         if (found) {
             setActiveProject(found);
             setShowChatOnMobile(true);
         }
    }
  }, [location.state, projects]);

  // Auto-scroll to bottom of chat
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, activeProject, pendingAttachment]);

  const handleSendMessage = () => {
    if ((!inputText.trim() && !pendingAttachment) || !activeProject) return;

    let attachmentData = undefined;
    
    if (pendingAttachment) {
        attachmentData = {
            type: pendingAttachment.type.startsWith('image/') ? 'image' : 'file' as 'image' | 'file',
            url: URL.createObjectURL(pendingAttachment),
            name: pendingAttachment.name,
            size: (pendingAttachment.size / 1024).toFixed(1) + ' KB'
        };
    }

    const newMessage: ChatMessage = {
        id: Math.random().toString(36).substr(2, 9),
        projectId: activeProject.id,
        senderId: user.id,
        senderName: user.name,
        avatar: user.avatar,
        text: inputText.trim(),
        timestamp: Date.now(),
        attachment: attachmentData
    };

    const updatedMessages = {
        ...messages,
        [activeProject.id]: [...(messages[activeProject.id] || []), newMessage]
    };

    setMessages(updatedMessages);
    localStorage.setItem('skillSync_chat_history', JSON.stringify(updatedMessages));
    
    // Reset inputs
    setInputText('');
    setPendingAttachment(null);
    setShowEmojiPicker(false);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
        e.preventDefault();
        handleSendMessage();
    }
  };

  const startCall = (type: 'video' | 'audio') => {
      setCallType(type);
      setIsCallActive(true);
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
      if (e.target.files && e.target.files[0]) {
          setPendingAttachment(e.target.files[0]);
      }
  };

  const triggerFileUpload = () => {
      fileInputRef.current?.click();
  };

  const addEmoji = (emoji: string) => {
      setInputText(prev => prev + emoji);
  };

  const formatTime = (timestamp: number) => {
    return new Date(timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  const getInitials = (name: string) => name.substring(0, 2).toUpperCase();

  const handleProjectSelect = (project: Project) => {
      setActiveProject(project);
      setShowChatOnMobile(true);
      setShowGroupInfo(false); // Reset info panel when switching
  };

  const handleBackToProjects = () => {
      setShowChatOnMobile(false);
      setActiveProject(null);
  };

  const getMemberDetails = (userId: string) => {
      return allUsers.find(u => u.id === userId);
  };

  const handleExitGroup = () => {
      if (!activeProject) return;

      const isAdmin = activeProject.ownerId === user.id;

      if (isAdmin) {
          alert("Admins cannot exit the group directly. As the project owner, you can archive or delete the project from the Dashboard.");
          return;
      }

      if (window.confirm("Are you sure you want to exit this group? You will be removed from the project.")) {
          // 1. Update Global Project List
          const storedProjects = JSON.parse(localStorage.getItem('skillSyncProjects') || '[]');
          const updatedProjects = storedProjects.map((p: Project) => {
              if (p.id === activeProject.id) {
                  return {
                      ...p,
                      freelancerIds: (p.freelancerIds || []).filter(id => id !== user.id)
                  };
              }
              return p;
          });
          localStorage.setItem('skillSyncProjects', JSON.stringify(updatedProjects));

          // 2. Add System Message
          const systemMsg: ChatMessage = {
              id: Math.random().toString(36).substr(2, 9),
              projectId: activeProject.id,
              senderId: 'system',
              senderName: 'System',
              text: `${user.name} left`,
              timestamp: Date.now(),
              avatar: ''
          };
          const updatedHistory = { ...messages };
          updatedHistory[activeProject.id] = [...(updatedHistory[activeProject.id] || []), systemMsg];
          setMessages(updatedHistory);
          localStorage.setItem('skillSync_chat_history', JSON.stringify(updatedHistory));

          // 3. Update Local State & UI
          setProjects(prev => prev.filter(p => p.id !== activeProject.id));
          setActiveProject(null);
          setShowGroupInfo(false);
          setShowChatOnMobile(false);
      }
  };

  return (
    <div className="h-full md:h-[calc(100vh-8rem)] flex bg-[#0f172a] border border-skill-700 rounded-2xl overflow-hidden shadow-2xl relative">
      
      {/* Video Call Modal Overlay */}
      {isCallActive && activeProject && (
          <VideoCallModal 
             recipientName={activeProject.title} 
             isVideo={callType === 'video'}
             onClose={() => setIsCallActive(false)}
          />
      )}

      {/* Sidebar: Project/Team List - Hidden on Mobile when Chat is Active */}
      <div className={`w-full md:w-80 border-r border-skill-700 bg-skill-800 flex flex-col shrink-0 ${showChatOnMobile ? 'hidden md:flex' : 'flex'}`}>
        {/* Header */}
        <div className="p-4 border-b border-skill-700 bg-skill-900/50">
            <h2 className="text-xl font-bold text-white mb-4">Team Chats</h2>
            <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-skill-500" size={16} />
                <input 
                    type="text" 
                    placeholder="Search teams..." 
                    className="w-full bg-skill-900 border border-skill-600 rounded-lg pl-9 pr-4 py-2 text-sm text-white focus:outline-none focus:border-skill-accent"
                />
            </div>
        </div>

        {/* List */}
        <div className="flex-1 overflow-y-auto custom-scrollbar">
            {projects.length > 0 ? (
                projects.map(project => {
                    const lastMsg = messages[project.id]?.[messages[project.id]?.length - 1];
                    return (
                        <div 
                            key={project.id}
                            onClick={() => handleProjectSelect(project)}
                            className={`p-4 border-b border-skill-700/50 cursor-pointer hover:bg-skill-700/50 transition-colors ${activeProject?.id === project.id ? 'bg-skill-700/60 border-l-4 border-l-skill-accent' : ''}`}
                        >
                            <div className="flex justify-between items-start mb-1">
                                <h3 className="font-bold text-white truncate max-w-[180px]">{project.title}</h3>
                                {lastMsg && <span className="text-[10px] text-skill-500">{formatTime(lastMsg.timestamp)}</span>}
                            </div>
                            <div className="flex justify-between items-end">
                                <p className="text-sm text-skill-400 truncate max-w-[200px]">
                                    {lastMsg ? (
                                        <span className="flex items-center gap-1">
                                            {lastMsg.senderId === 'system' ? (
                                                <span className="italic text-skill-500">{lastMsg.text}</span>
                                            ) : (
                                                <>
                                                    {lastMsg.senderId === user.id && <span className="text-skill-500">You:</span>} 
                                                    {lastMsg.attachment ? (
                                                        <span className="flex items-center gap-1 italic"><Paperclip size={10} /> Attachment</span>
                                                    ) : (
                                                        lastMsg.text
                                                    )}
                                                </>
                                            )}
                                        </span>
                                    ) : (
                                        <span className="italic opacity-50">No messages yet</span>
                                    )}
                                </p>
                            </div>
                        </div>
                    );
                })
            ) : (
                <div className="p-8 text-center text-skill-500">
                    <p>No active project teams found.</p>
                </div>
            )}
        </div>
      </div>

      {/* Main Chat Area */}
      <div className={`flex-1 flex flex-col bg-[#0b1120] relative ${showChatOnMobile ? 'flex' : 'hidden md:flex'}`}>
        {activeProject ? (
            <>
                {/* Chat Header */}
                <div className="p-4 border-b border-skill-700 bg-skill-800 flex justify-between items-center shadow-md z-10">
                    <div className="flex items-center gap-3 md:gap-4 flex-1 cursor-pointer" onClick={() => setShowGroupInfo(!showGroupInfo)}>
                        {/* Mobile Back Button */}
                        <button onClick={(e) => { e.stopPropagation(); handleBackToProjects(); }} className="md:hidden text-skill-400 hover:text-white">
                            <ArrowLeft size={24} />
                        </button>

                        <div className="w-10 h-10 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center text-white font-bold shadow-lg">
                            {getInitials(activeProject.title)}
                        </div>
                        <div>
                            <h3 className="font-bold text-white truncate max-w-[150px] sm:max-w-xs">{activeProject.title}</h3>
                            <p className="text-xs text-skill-400">
                                {((activeProject.freelancerIds?.length || 0) + 1)} Members • Click for info
                            </p>
                        </div>
                    </div>
                    <div className="flex items-center gap-2 md:gap-4 text-skill-400">
                        <button 
                            onClick={() => startCall('video')}
                            className="p-2 hover:bg-skill-700 hover:text-white rounded-full transition-colors" title="Video Call"
                        >
                            <VideoIcon size={20} />
                        </button>
                        <button 
                            onClick={() => startCall('audio')}
                            className="p-2 hover:bg-skill-700 hover:text-white rounded-full transition-colors" title="Voice Call"
                        >
                            <Phone size={20} />
                        </button>
                        <button 
                            onClick={() => setShowGroupInfo(!showGroupInfo)}
                            className={`p-2 rounded-full transition-colors ${showGroupInfo ? 'bg-skill-700 text-white' : 'hover:bg-skill-700 hover:text-white'}`} title="Group Info"
                        >
                            <MoreVertical size={20} />
                        </button>
                    </div>
                </div>

                {/* Messages Feed */}
                <div 
                    className="flex-1 overflow-y-auto p-4 md:p-6 space-y-4 custom-scrollbar"
                    style={{ backgroundImage: 'radial-gradient(#1e293b 1px, transparent 1px)', backgroundSize: '20px 20px' }}
                >
                    {(!messages[activeProject.id] || messages[activeProject.id].length === 0) && (
                        <div className="flex flex-col items-center justify-center h-full text-skill-500 opacity-60">
                            <div className="bg-skill-800 p-4 rounded-full mb-2">
                                <Smile size={32} />
                            </div>
                            <p className="mb-1 text-sm">Messages are end-to-end encrypted.</p>
                            <p>This is the start of your team collaboration.</p>
                        </div>
                    )}
                    
                    {messages[activeProject.id]?.map((msg, idx) => {
                        if (msg.senderId === 'system') {
                            return (
                                <div key={msg.id} className="flex justify-center my-4">
                                    <span className="text-[10px] bg-skill-800/50 text-skill-400 px-3 py-1 rounded-full border border-skill-700/50">
                                        {msg.text}
                                    </span>
                                </div>
                            );
                        }

                        const isMe = msg.senderId === user.id;
                        const showHeader = idx === 0 || messages[activeProject.id][idx - 1].senderId !== msg.senderId;
                        
                        return (
                            <div key={msg.id} className={`flex ${isMe ? 'justify-end' : 'justify-start'}`}>
                                <div className={`flex flex-col max-w-[85%] md:max-w-[70%] ${isMe ? 'items-end' : 'items-start'}`}>
                                    {!isMe && showHeader && (
                                        <span className="text-xs text-skill-400 ml-1 mb-1 font-medium">{msg.senderName}</span>
                                    )}
                                    <div 
                                        className={`px-4 py-2 rounded-2xl relative shadow-sm ${
                                            isMe 
                                            ? 'bg-[#005c4b] text-white rounded-tr-none' 
                                            : 'bg-[#1f2c34] text-gray-100 rounded-tl-none border border-skill-700'
                                        }`}
                                    >
                                        {/* Attachment Rendering */}
                                        {msg.attachment && (
                                            <div className="mb-2 rounded-lg overflow-hidden bg-black/20 mt-1">
                                                {msg.attachment.type === 'image' ? (
                                                    <a href={msg.attachment.url} target="_blank" rel="noreferrer">
                                                        <img src={msg.attachment.url} alt="Attachment" className="max-w-full max-h-60 object-cover hover:opacity-90 transition-opacity" />
                                                    </a>
                                                ) : (
                                                    <div className="flex items-center gap-3 p-3 min-w-[200px]">
                                                        <div className="p-2 bg-skill-800 rounded-lg text-skill-300">
                                                            <File size={24} />
                                                        </div>
                                                        <div className="flex-1 overflow-hidden">
                                                            <p className="text-sm font-medium truncate">{msg.attachment.name}</p>
                                                            <p className="text-xs text-skill-400">{msg.attachment.size}</p>
                                                        </div>
                                                        <a href={msg.attachment.url} download={msg.attachment.name} className="p-2 bg-skill-700 rounded-full hover:bg-skill-600 transition-colors">
                                                            <Download size={16} />
                                                        </a>
                                                    </div>
                                                )}
                                            </div>
                                        )}

                                        {msg.text && <p className="text-sm leading-relaxed whitespace-pre-wrap break-words">{msg.text}</p>}
                                        
                                        <div className="text-[10px] text-right mt-1 opacity-70 flex items-center justify-end gap-1">
                                            {formatTime(msg.timestamp)}
                                            {isMe && <span className="text-blue-300">✓✓</span>}
                                        </div>
                                    </div>
                                </div>
                            </div>
                        );
                    })}
                    <div ref={chatEndRef} />
                </div>

                {/* Input Area */}
                <div className="p-4 bg-skill-800 border-t border-skill-700 relative">
                    
                    {/* Pending Attachment Preview */}
                    {pendingAttachment && (
                        <div className="absolute bottom-full left-4 mb-2 bg-skill-900 border border-skill-600 rounded-lg p-2 flex items-center gap-3 shadow-xl animate-in fade-in slide-in-from-bottom-2">
                            <div className="w-10 h-10 bg-skill-800 rounded flex items-center justify-center">
                                {pendingAttachment.type.startsWith('image/') ? (
                                    <img src={URL.createObjectURL(pendingAttachment)} alt="Preview" className="w-full h-full object-cover rounded" />
                                ) : (
                                    <File size={20} className="text-skill-400" />
                                )}
                            </div>
                            <div className="max-w-[150px]">
                                <p className="text-xs font-bold text-white truncate">{pendingAttachment.name}</p>
                                <p className="text-[10px] text-skill-500">{(pendingAttachment.size / 1024).toFixed(1)} KB</p>
                            </div>
                            <button onClick={() => setPendingAttachment(null)} className="p-1 hover:bg-red-500/20 text-skill-500 hover:text-red-500 rounded-full transition-colors">
                                <X size={16} />
                            </button>
                        </div>
                    )}

                    {/* Emoji Picker Popover */}
                    {showEmojiPicker && (
                        <div className="absolute bottom-20 left-4 bg-skill-900 border border-skill-700 rounded-xl shadow-2xl p-2 z-50 animate-in fade-in zoom-in-95">
                            <div className="grid grid-cols-5 gap-1">
                                {EMOJI_LIST.map(emoji => (
                                    <button 
                                        key={emoji} 
                                        onClick={() => addEmoji(emoji)}
                                        className="p-2 hover:bg-skill-800 rounded-lg text-xl transition-colors"
                                    >
                                        {emoji}
                                    </button>
                                ))}
                            </div>
                        </div>
                    )}

                    <div className="flex items-end gap-2 bg-skill-900 border border-skill-700 rounded-xl px-2 py-2">
                        <button 
                            onClick={() => setShowEmojiPicker(!showEmojiPicker)}
                            className={`p-2 transition-colors rounded-full hover:bg-skill-800 hidden md:block ${showEmojiPicker ? 'text-skill-accent bg-skill-800' : 'text-skill-500 hover:text-white'}`}
                        >
                            <Smile size={20} />
                        </button>
                        
                        <input 
                            type="file" 
                            ref={fileInputRef} 
                            className="hidden" 
                            onChange={handleFileSelect}
                        />
                        <button 
                            onClick={triggerFileUpload}
                            className={`p-2 transition-colors rounded-full hover:bg-skill-800 ${pendingAttachment ? 'text-skill-accent' : 'text-skill-500 hover:text-white'}`}
                        >
                            <Paperclip size={20} />
                        </button>
                        
                        <textarea 
                            value={inputText}
                            onChange={(e) => setInputText(e.target.value)}
                            onKeyDown={handleKeyDown}
                            placeholder="Type a message..."
                            className="flex-1 bg-transparent border-none text-white focus:outline-none max-h-32 min-h-[40px] py-2 resize-none custom-scrollbar text-sm"
                            rows={1}
                            style={{ height: 'auto', minHeight: '40px' }}
                        />
                        <button 
                            onClick={handleSendMessage}
                            disabled={!inputText.trim() && !pendingAttachment}
                            className={`p-2 rounded-full transition-all ${
                                (inputText.trim() || pendingAttachment)
                                ? 'bg-skill-accent text-white hover:bg-blue-600 shadow-lg' 
                                : 'bg-transparent text-skill-600 cursor-not-allowed'
                            }`}
                        >
                            <Send size={20} />
                        </button>
                    </div>
                </div>
            </>
        ) : (
            <div className="flex-1 flex flex-col items-center justify-center text-skill-500">
                 <div className="w-20 h-20 bg-skill-800 rounded-full flex items-center justify-center mb-4">
                     <div className="w-10 h-10 border-2 border-skill-600 border-t-skill-accent rounded-full animate-spin"></div>
                 </div>
                 <p className="text-lg font-medium">Select a project to start chatting</p>
            </div>
        )}
      </div>

      {/* WhatsApp Style Group Info Sidebar - 3rd Column */}
      {showGroupInfo && activeProject && (
          <div className="absolute inset-0 md:static md:w-80 bg-skill-900 border-l border-skill-700 z-20 flex flex-col animate-in slide-in-from-right-10 duration-200 shadow-2xl">
              {/* Info Header */}
              <div className="p-4 border-b border-skill-700 bg-skill-800 flex items-center gap-3">
                  <button onClick={() => setShowGroupInfo(false)} className="text-skill-400 hover:text-white">
                      <X size={20} />
                  </button>
                  <h2 className="font-bold text-white">Group Info</h2>
              </div>

              <div className="flex-1 overflow-y-auto custom-scrollbar p-4">
                  {/* Group Profile */}
                  <div className="flex flex-col items-center bg-skill-800 rounded-xl p-6 mb-4 shadow-lg">
                      <div className="w-24 h-24 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center text-white text-3xl font-bold shadow-xl mb-4">
                          {getInitials(activeProject.title)}
                      </div>
                      <h3 className="text-xl font-bold text-white text-center mb-1">{activeProject.title}</h3>
                      <p className="text-skill-400 text-xs text-center">Created {new Date().toLocaleDateString()}</p>
                  </div>

                  {/* Description */}
                  <div className="bg-skill-800/50 rounded-xl p-4 mb-4">
                      <h4 className="text-xs font-bold text-skill-500 uppercase mb-2">Description</h4>
                      <p className="text-sm text-skill-300 leading-relaxed">{activeProject.description || "No description provided."}</p>
                  </div>

                  {/* Participants */}
                  <div className="bg-skill-800/50 rounded-xl p-4 mb-4">
                      <h4 className="text-xs font-bold text-skill-500 uppercase mb-3 flex justify-between">
                          <span>{(activeProject.freelancerIds?.length || 0) + 1} Participants</span>
                          <Search size={14} className="cursor-pointer hover:text-white" />
                      </h4>
                      
                      <div className="space-y-3">
                          {/* Admin / Owner */}
                          {(() => {
                              const owner = getMemberDetails(activeProject.ownerId || '');
                              if (!owner) return null;
                              return (
                                  <div className="flex items-center gap-3">
                                      <img src={owner.avatar} alt={owner.name} className="w-10 h-10 rounded-full border-2 border-skill-700" />
                                      <div className="flex-1 min-w-0">
                                          <div className="flex justify-between items-center">
                                              <p className="text-sm font-bold text-white truncate">{owner.name} {owner.id === user.id && '(You)'}</p>
                                              <span className="text-[10px] bg-green-500/20 text-green-400 px-1.5 py-0.5 rounded border border-green-500/30">Admin</span>
                                          </div>
                                          <p className="text-xs text-skill-500 truncate">{owner.email}</p>
                                      </div>
                                  </div>
                              );
                          })()}

                          {/* Freelancers */}
                          {activeProject.freelancerIds?.map(fid => {
                              const member = getMemberDetails(fid);
                              if (!member) return null;
                              return (
                                  <div key={fid} className="flex items-center gap-3">
                                      <img src={member.avatar} alt={member.name} className="w-10 h-10 rounded-full" />
                                      <div className="flex-1 min-w-0">
                                          <p className="text-sm font-bold text-white truncate">{member.name} {member.id === user.id && '(You)'}</p>
                                          <p className="text-xs text-skill-500 truncate">{member.role}</p>
                                      </div>
                                  </div>
                              );
                          })}
                      </div>
                  </div>

                  {/* Actions */}
                  <div className="space-y-2">
                      <button 
                          onClick={handleExitGroup}
                          className="w-full flex items-center gap-3 p-4 bg-skill-800/50 hover:bg-red-500/10 text-red-400 rounded-xl transition-colors font-medium text-sm"
                      >
                          <LogOut size={18} />
                          Exit Group
                      </button>
                      <div className="flex items-center gap-2 justify-center mt-4 text-skill-600 text-xs">
                          <Shield size={12} />
                          <span>Messages are end-to-end encrypted</span>
                      </div>
                  </div>
              </div>
          </div>
      )}
    </div>
  );
};

export default Messages;
