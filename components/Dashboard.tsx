
import React, { useState, useEffect, useMemo } from 'react';
import { Project, User, UserRole, ProjectScope, Application, Job, Task, Notification, Transaction, RecommendedFreelancer } from '../types';
import { getProjectInsights, generateProjectScope, analyzeProjectRisks, analyzeCareerPath } from '../services/geminiService';
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, PieChart, Pie, Cell, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar, BarChart, Bar, Legend } from 'recharts';
import { Sparkles, TrendingUp, AlertCircle, ArrowRight, DollarSign, Activity, Users, Clock, Layers, FileText, CheckCircle2, ShieldAlert, Search, Filter, ArrowUpDown, ChevronUp, ChevronDown, Lock, ShieldCheck, Wallet, Briefcase, Check, X, Rocket, Plus, Download, LogIn, Key, Video, Calendar, Link as LinkIcon, CreditCard, UserPlus, Info, Award, Star, Zap, Brain, Loader2, CalendarCheck, UserCheck, UserX } from 'lucide-react';
import { useNavigate, useLocation } from 'react-router-dom';

interface DashboardProps {
  user: User;
  onSwitchUser?: (user: User) => void;
}

const Dashboard: React.FC<DashboardProps> = ({ user, onSwitchUser }) => {
  const [projects, setProjects] = useState<Project[]>([]);
  const [aiInsight, setAiInsight] = useState<string>('');
  const [loadingAi, setLoadingAi] = useState(false);
  
  // Business State
  const [scopePrompt, setScopePrompt] = useState('');
  const [projectScope, setProjectScope] = useState<ProjectScope | null>(null);
  const [isScoping, setIsScoping] = useState(false);
  const [receivedApplications, setReceivedApplications] = useState<Application[]>([]);
  const [businessJobs, setBusinessJobs] = useState<Job[]>([]);
  const [walletBalance, setWalletBalance] = useState(user.walletBalance || 0);
  
  // Freelancer State
  const [myApplications, setMyApplications] = useState<Application[]>([]);

  // Modals
  const [isAddFundsOpen, setIsAddFundsOpen] = useState(false);
  const [fundAmount, setFundAmount] = useState('');
  const [isProcessingFunds, setIsProcessingFunds] = useState(false);

  // Interview Modal State
  const [isInterviewModalOpen, setIsInterviewModalOpen] = useState(false);
  const [selectedAppId, setSelectedAppId] = useState<string | null>(null);
  const [interviewForm, setInterviewForm] = useState({ date: '', time: '', link: '' });

  // Freelancer Score State
  const [skillScore, setSkillScore] = useState(500);
  const [scoreBreakdown, setScoreBreakdown] = useState<{label: string, points: number}[]>([]);
  const [isScoreModalOpen, setIsScoreModalOpen] = useState(false);
  
  // Freelancer AI Coach State
  const [careerAdvice, setCareerAdvice] = useState('');
  const [isCoaching, setIsCoaching] = useState(false);

  // Admin State
  const [allUsers, setAllUsers] = useState<any[]>([]);

  const navigate = useNavigate();
  const location = useLocation();

  // Listen for Voice Commands via Navigation State
  useEffect(() => {
    if (location.state && (location.state as any).voiceAction === 'add_funds') {
        setIsAddFundsOpen(true);
    }
  }, [location.state]);

  const generateReport = async (projData: Project[]) => {
    if (projData.length === 0) {
        setAiInsight("No projects available for analysis.");
        return;
    }
    setLoadingAi(true);
    const insight = await getProjectInsights(projData);
    setAiInsight(insight);
    setLoadingAi(false);
  };

  const handleGetCareerAdvice = async () => {
      setIsCoaching(true);
      const advice = await analyzeCareerPath(user);
      setCareerAdvice(advice);
      setIsCoaching(false);
  };

  const calculateSkillScore = (currentUser: User, allProjectsList: Project[]) => {
      let score = 300; 
      const breakdown = [{ label: 'Base Score', points: 300 }];

      if (currentUser.verified) {
          score += 50;
          breakdown.push({ label: 'Identity Verified', points: 50 });
      }

      if (currentUser.experienceYears) {
          const expPoints = Math.min(currentUser.experienceYears * 20, 200);
          score += expPoints;
          breakdown.push({ label: `${currentUser.experienceYears} Years Experience`, points: expPoints });
      }

      if (currentUser.skills && currentUser.skills.length > 0) {
          const skillPoints = currentUser.skills.length * 20;
          score += skillPoints;
          breakdown.push({ label: `${currentUser.skills.length} Verified Skills`, points: skillPoints });
      }

      const completedProjects = allProjectsList.filter(p => 
          p.status === 'Completed' && p.freelancerIds?.includes(currentUser.id)
      );
      if (completedProjects.length > 0) {
          const projectPoints = completedProjects.length * 80;
          score += projectPoints;
          breakdown.push({ label: `${completedProjects.length} Projects Delivered`, points: projectPoints });
      }

      if (score > 1000) score = 1000;
      
      setSkillScore(score);
      setScoreBreakdown(breakdown);
  };

  useEffect(() => {
    try {
        const storedProjects = JSON.parse(localStorage.getItem('skillSyncProjects') || '[]');
        const allProjects = Array.isArray(storedProjects) ? storedProjects : [];
        
        let filteredProjects: Project[] = [];

        if (user.role === UserRole.ADMIN) {
            filteredProjects = allProjects;
        } else if (user.role === UserRole.BUSINESS) {
            filteredProjects = allProjects.filter((p: Project) => p.ownerId === user.id);
        } else if (user.role === UserRole.FREELANCER) {
            filteredProjects = allProjects.filter((p: Project) => p.freelancerIds?.includes(user.id));
            calculateSkillScore(user, allProjects);
            
            // Load Freelancer Applications
            const storedApps = JSON.parse(localStorage.getItem('skillSyncApplications') || '[]');
            const myApps = (Array.isArray(storedApps) ? storedApps : []).filter((a: Application) => a.freelancerId === user.id);
            setMyApplications(myApps);
        }
        setProjects(filteredProjects);

        if (user.role === UserRole.BUSINESS) {
            generateReport(filteredProjects);
            
            const storedApps = JSON.parse(localStorage.getItem('skillSyncApplications') || '[]');
            const storedJobs = JSON.parse(localStorage.getItem('skillSyncJobs') || '[]');
            
            const myJobs = (Array.isArray(storedJobs) ? storedJobs : []).filter((j: Job) => j.clientId === user.id);
            setBusinessJobs(myJobs);
            
            const myJobIds = myJobs.map((j: Job) => j.id);
            const myApps = (Array.isArray(storedApps) ? storedApps : []).filter((a: Application) => myJobIds.includes(a.jobId));
            
            setReceivedApplications(myApps);
        }
        
        const storedUsers = JSON.parse(localStorage.getItem('skillSyncUsers') || '[]');
        const safeUsers = Array.isArray(storedUsers) ? storedUsers : [];
        const currentUser = safeUsers.find((u: any) => u.id === user.id);
        if (currentUser) {
            setWalletBalance(currentUser.walletBalance || 0);
        }

        setAllUsers(safeUsers);
    } catch(e) {
        console.error("Dashboard Load Error", e);
    }
    
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user.role, user.id]);

  const handleApplicationAction = (appId: string, action: 'Interview' | 'Reject' | 'Hire') => {
      if (action === 'Interview') {
          setSelectedAppId(appId);
          setInterviewForm({ date: '', time: '', link: '' }); 
          setIsInterviewModalOpen(true);
          return;
      }
      if (action === 'Hire') {
          handleHire(appId);
          return;
      }
      if (action === 'Reject') {
          processApplicationUpdate(appId, 'Rejected');
          return;
      }
  };

  const handleHire = (appId: string) => {
    const app = receivedApplications.find(a => a.id === appId);
    if (!app) return;

    // 1. Get Job to find Project ID
    const storedJobs = JSON.parse(localStorage.getItem('skillSyncJobs') || '[]');
    const safeJobs = Array.isArray(storedJobs) ? storedJobs : [];
    const job = safeJobs.find((j: Job) => j.id === app.jobId);
    
    // 2. Add to Project Group if projectId exists
    if (job && job.projectId) {
        const storedProjects = JSON.parse(localStorage.getItem('skillSyncProjects') || '[]');
        const safeProjects = Array.isArray(storedProjects) ? storedProjects : [];
        const updatedProjects = safeProjects.map((p: Project) => {
            if (p.id === job.projectId) {
                const currentFreelancers = p.freelancerIds || [];
                if (!currentFreelancers.includes(app.freelancerId)) {
                    return { ...p, freelancerIds: [...currentFreelancers, app.freelancerId] };
                }
            }
            return p;
        });
        localStorage.setItem('skillSyncProjects', JSON.stringify(updatedProjects));
        // Refresh local projects list
        setProjects(updatedProjects.filter((p: Project) => p.ownerId === user.id));
    }

    // 3. Update Application Status
    processApplicationUpdate(appId, 'Hired');

    // 4. Notification
    const freelancerKey = `skillSyncNotifications_${app.freelancerId}`;
    const notif: Notification = {
        id: Math.random().toString(36).substr(2, 9),
        title: 'You are Hired! 🎉',
        message: `Congratulations! You have been hired for "${job?.title || 'the position'}". You have been added to the project workspace.`,
        type: 'success',
        timestamp: Date.now(),
        read: false
    };
    const freelancerNotifs = JSON.parse(localStorage.getItem(freelancerKey) || '[]');
    localStorage.setItem(freelancerKey, JSON.stringify([notif, ...(Array.isArray(freelancerNotifs) ? freelancerNotifs : [])]));
    
    window.dispatchEvent(new Event('triggerConfetti'));
    window.dispatchEvent(new Event('storage'));
  };

  const processApplicationUpdate = (appId: string, status: 'Shortlisted' | 'Rejected' | 'Hired', interviewDetails?: {link: string, date: string}) => {
      const updatedApps = receivedApplications.map(app => 
          app.id === appId ? { 
              ...app, 
              status,
              ...(interviewDetails ? { interviewLink: interviewDetails.link, interviewDate: interviewDetails.date } : {})
          } : app
      );
      setReceivedApplications(updatedApps);

      const allApps = JSON.parse(localStorage.getItem('skillSyncApplications') || '[]');
      const safeApps = Array.isArray(allApps) ? allApps : [];
      const globalUpdatedApps = safeApps.map((app: Application) => 
          app.id === appId ? { 
              ...app, 
              status,
              ...(interviewDetails ? { interviewLink: interviewDetails.link, interviewDate: interviewDetails.date } : {})
          } : app
      );
      localStorage.setItem('skillSyncApplications', JSON.stringify(globalUpdatedApps));
  };

  const generateMeetLink = () => {
      const segment = () => Math.random().toString(36).substr(2, 4);
      const link = `https://meet.google.com/${segment()}-${segment()}-${segment()}`;
      setInterviewForm(prev => ({ ...prev, link }));
  };

  const getJobTitle = (jobId: string) => {
    const job = businessJobs.find(j => j.id === jobId);
    return job ? job.title : 'Unknown Job';
  };

  const getJobDetailsForFreelancer = (jobId: string) => {
     const storedJobs = JSON.parse(localStorage.getItem('skillSyncJobs') || '[]');
     return (Array.isArray(storedJobs) ? storedJobs : []).find((j: Job) => j.id === jobId);
  };

  const confirmScheduleInterview = () => {
      if (!selectedAppId || !interviewForm.date || !interviewForm.time || !interviewForm.link) {
          alert("Please fill all interview details.");
          return;
      }

      const dateTime = `${interviewForm.date}T${interviewForm.time}`;
      
      processApplicationUpdate(selectedAppId, 'Shortlisted', {
          link: interviewForm.link,
          date: dateTime
      });

      const app = receivedApplications.find(a => a.id === selectedAppId);
      
      if (app && app.freelancerId) {
          const freelancerKey = `skillSyncNotifications_${app.freelancerId}`;
          const notif: Notification = {
              id: Math.random().toString(36).substr(2, 9),
              title: 'Interview Scheduled',
              message: `Meeting set with ${user.name} for ${getJobTitle(app.jobId)} on ${new Date(dateTime).toLocaleString()}. Check your Dashboard for details.`,
              type: 'success',
              timestamp: Date.now(),
              read: false
          };
          const freelancerNotifs = JSON.parse(localStorage.getItem(freelancerKey) || '[]');
          localStorage.setItem(freelancerKey, JSON.stringify([notif, ...(Array.isArray(freelancerNotifs) ? freelancerNotifs : [])]));
      }
      setIsInterviewModalOpen(false);
  };

  const handleAddFunds = () => {
      if (!fundAmount) return;
      setIsProcessingFunds(true);
      setTimeout(() => {
          const amount = parseFloat(fundAmount);
          const newBalance = walletBalance + amount;
          setWalletBalance(newBalance);
          
          // Update DB
          const storedUsers = JSON.parse(localStorage.getItem('skillSyncUsers') || '[]');
          const safeUsers = Array.isArray(storedUsers) ? storedUsers : [];
          const updatedUsers = safeUsers.map((u: any) => u.id === user.id ? { ...u, walletBalance: newBalance } : u);
          localStorage.setItem('skillSyncUsers', JSON.stringify(updatedUsers));
          
          // Update Session
          const active = JSON.parse(localStorage.getItem('skillSyncActiveUser') || '{}');
          active.walletBalance = newBalance;
          localStorage.setItem('skillSyncActiveUser', JSON.stringify(active));

          setIsProcessingFunds(false);
          setIsAddFundsOpen(false);
          setFundAmount('');
          
          window.dispatchEvent(new Event('storage')); // Notify other components
      }, 1500);
  };

  return (
    <div className="space-y-6">
      {/* Wallet / Stats Row */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-skill-800 border border-skill-700 rounded-2xl p-6 relative overflow-hidden">
               <div className="absolute top-0 right-0 p-4 opacity-10">
                   <Wallet size={64} className="text-skill-accent"/>
               </div>
               <p className="text-skill-400 text-sm font-medium mb-1">Wallet Balance</p>
               <h2 className="text-3xl font-bold text-white mb-4">₹{walletBalance.toLocaleString()}</h2>
               <button 
                  onClick={() => setIsAddFundsOpen(true)}
                  className="bg-skill-accent hover:bg-blue-600 text-white px-4 py-2 rounded-lg text-sm font-bold transition-all shadow-lg shadow-blue-500/20 flex items-center gap-2"
               >
                  <Plus size={16}/> Add Funds
               </button>
          </div>

          {user.role === UserRole.FREELANCER && (
              <div className="bg-skill-800 border border-skill-700 rounded-2xl p-6 relative overflow-hidden group cursor-pointer" onClick={() => setIsScoreModalOpen(true)}>
                   <div className="absolute top-0 right-0 p-4 opacity-10">
                       <Award size={64} className="text-purple-500"/>
                   </div>
                   <p className="text-skill-400 text-sm font-medium mb-1">Skill Score</p>
                   <h2 className="text-3xl font-bold text-white mb-4 flex items-center gap-2">
                       {skillScore} <span className="text-sm bg-purple-500/20 text-purple-400 px-2 py-0.5 rounded-full border border-purple-500/30">Top 5%</span>
                   </h2>
                   <div className="w-full bg-skill-900 rounded-full h-2 overflow-hidden">
                       <div className="bg-gradient-to-r from-purple-500 to-pink-500 h-full transition-all duration-1000" style={{width: `${skillScore/10}%`}}></div>
                   </div>
              </div>
          )}

          {user.role === UserRole.BUSINESS && (
              <div className="bg-skill-800 border border-skill-700 rounded-2xl p-6 relative overflow-hidden">
                   <div className="absolute top-0 right-0 p-4 opacity-10">
                       <Users size={64} className="text-green-500"/>
                   </div>
                   <p className="text-skill-400 text-sm font-medium mb-1">Active Hires</p>
                   <h2 className="text-3xl font-bold text-white mb-4">
                       {projects.reduce((acc, p) => acc + (p.freelancerIds?.length || 0), 0)}
                   </h2>
                   <button className="text-green-400 hover:text-green-300 text-sm font-bold flex items-center gap-1" onClick={() => navigate('/tracker')}>
                       View Teams <ArrowRight size={16}/>
                   </button>
              </div>
          )}
      </div>

      {/* Main Content Area */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left Column (Projects/Jobs) */}
          <div className="lg:col-span-2 space-y-6">
              
              {/* FREELANCER: Scheduled Interviews */}
              {user.role === UserRole.FREELANCER && (
                  <div className="bg-skill-800 border border-skill-700 rounded-2xl p-6">
                      <div className="flex justify-between items-center mb-6">
                          <h3 className="text-xl font-bold text-white flex items-center gap-2">
                              <CalendarCheck className="text-purple-500"/> Scheduled Interviews
                          </h3>
                      </div>
                      <div className="space-y-3">
                          {myApplications.filter(a => a.status === 'Shortlisted').length > 0 ? (
                              myApplications.filter(a => a.status === 'Shortlisted').map(app => {
                                  const job = getJobDetailsForFreelancer(app.jobId);
                                  return (
                                      <div key={app.id} className="bg-skill-900/50 border border-skill-700 rounded-xl p-4 flex justify-between items-center hover:bg-skill-700/30 transition-colors">
                                          <div>
                                              <h4 className="font-bold text-white text-lg">{job?.title || 'Unknown Job'}</h4>
                                              <p className="text-sm text-skill-500 mb-2">{job?.client || 'Client'}</p>
                                              <div className="flex items-center gap-2 text-xs text-skill-400">
                                                  <Calendar size={14}/> 
                                                  {app.interviewDate ? new Date(app.interviewDate).toLocaleString() : 'TBD'}
                                              </div>
                                          </div>
                                          {app.interviewLink && (
                                              <a href={app.interviewLink} target="_blank" rel="noreferrer" className="bg-purple-600 hover:bg-purple-500 text-white px-4 py-2 rounded-lg text-sm font-bold flex items-center gap-2 transition-all shadow-lg shadow-purple-500/20">
                                                  <Video size={16}/> Join
                                              </a>
                                          )}
                                      </div>
                                  );
                              })
                          ) : (
                              <div className="text-center py-6 text-skill-500">
                                  <Calendar size={32} className="mx-auto mb-2 opacity-20"/>
                                  <p>No upcoming interviews.</p>
                              </div>
                          )}
                      </div>
                  </div>
              )}

              <div className="bg-skill-800 border border-skill-700 rounded-2xl p-6">
                  <div className="flex justify-between items-center mb-6">
                      <h3 className="text-xl font-bold text-white flex items-center gap-2">
                          <Activity className="text-skill-accent"/> {user.role === UserRole.BUSINESS ? 'Project Health' : 'Active Projects'}
                      </h3>
                  </div>
                  {projects.length > 0 ? (
                      <div className="space-y-4">
                          {projects.map(project => (
                              <div key={project.id} className="bg-skill-900/50 border border-skill-700 rounded-xl p-4 hover:border-skill-500 transition-colors">
                                  <div className="flex justify-between items-start mb-2">
                                      <div>
                                          <h4 className="font-bold text-white text-lg">{project.title}</h4>
                                          <p className="text-sm text-skill-500">{project.description}</p>
                                      </div>
                                      <span className={`px-2 py-1 rounded text-xs font-bold border ${project.status === 'Completed' ? 'bg-green-500/10 text-green-500 border-green-500/20' : 'bg-blue-500/10 text-blue-500 border-blue-500/20'}`}>
                                          {project.status}
                                      </span>
                                  </div>
                                  <div className="flex items-center gap-4 mt-4">
                                      <div className="flex-1">
                                          <div className="flex justify-between text-xs text-skill-400 mb-1">
                                              <span>Progress</span>
                                              <span>{project.progress}%</span>
                                          </div>
                                          <div className="w-full bg-skill-900 rounded-full h-1.5 overflow-hidden">
                                              <div className="bg-skill-accent h-full transition-all" style={{width: `${project.progress}%`}}></div>
                                          </div>
                                      </div>
                                      <div className="text-right">
                                           <p className="text-xs text-skill-500">Budget Spent</p>
                                           <p className="text-sm font-bold text-white">₹{project.spent.toLocaleString()} / ₹{project.budget.toLocaleString()}</p>
                                      </div>
                                  </div>
                              </div>
                          ))}
                      </div>
                  ) : (
                      <div className="text-center py-10 text-skill-500">
                          <Rocket size={48} className="mx-auto mb-2 opacity-20"/>
                          <p>No active projects.</p>
                          <button onClick={() => navigate(user.role === 'BUSINESS' ? '/tracker' : '/jobs')} className="mt-2 text-skill-accent hover:underline">
                              {user.role === 'BUSINESS' ? 'Launch a Project' : 'Find Jobs'}
                          </button>
                      </div>
                  )}
              </div>
          </div>

          {/* Right Column (Notifications / AI / Tools) */}
          <div className="space-y-6">
               {/* AI Insight Card */}
               <div className="bg-gradient-to-br from-purple-900/50 to-skill-800 border border-purple-500/30 rounded-2xl p-6 relative overflow-hidden">
                   <div className="absolute top-0 right-0 p-4 opacity-20">
                       <Brain size={80} className="text-purple-400"/>
                   </div>
                   <h3 className="text-lg font-bold text-white mb-2 flex items-center gap-2">
                       <Sparkles size={18} className="text-purple-400"/> Gemini Insights
                   </h3>
                   <div className="relative z-10 min-h-[100px] text-sm text-skill-100 leading-relaxed">
                       {loadingAi ? (
                           <div className="flex items-center gap-2"><Loader2 className="animate-spin"/> Analyzing portfolio...</div>
                       ) : (
                           aiInsight || "Click 'Generate Report' to analyze your projects."
                       )}
                   </div>
                   <div className="mt-4 flex gap-2">
                       {user.role === UserRole.FREELANCER && (
                           <button onClick={handleGetCareerAdvice} disabled={isCoaching} className="bg-purple-600 hover:bg-purple-500 text-white px-3 py-1.5 rounded-lg text-xs font-bold transition-all">
                               {isCoaching ? 'Thinking...' : 'Career Coach'}
                           </button>
                       )}
                   </div>
               </div>

               {/* Business: Applicants */}
               {user.role === UserRole.BUSINESS && (
                   <div className="bg-skill-800 border border-skill-700 rounded-2xl p-6">
                       <h3 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
                           <Briefcase size={18} className="text-skill-accent"/> Application Queue
                       </h3>
                       <div className="space-y-3 max-h-[400px] overflow-y-auto custom-scrollbar">
                           {receivedApplications.filter(a => ['Applied', 'Shortlisted'].includes(a.status)).length > 0 ? (
                               receivedApplications.filter(a => ['Applied', 'Shortlisted'].includes(a.status)).map(app => (
                                   <div key={app.id} className={`bg-skill-900/50 border rounded-xl p-3 ${app.status === 'Shortlisted' ? 'border-purple-500/40 bg-purple-900/10' : 'border-skill-700'}`}>
                                       <div className="flex justify-between items-start">
                                           <div>
                                               <p className="font-bold text-white text-sm flex items-center gap-2">
                                                   {app.freelancerName}
                                                   {app.status === 'Shortlisted' && <span className="text-[10px] bg-purple-500/20 text-purple-400 px-1.5 py-0.5 rounded">Interviewing</span>}
                                               </p>
                                               <p className="text-xs text-skill-500">{getJobTitle(app.jobId)}</p>
                                               
                                               {/* SHOW LINK FOR BUSINESS */}
                                               {app.status === 'Shortlisted' && app.interviewLink && (
                                                   <div className="mt-2">
                                                       <a 
                                                            href={app.interviewLink} 
                                                            target="_blank" 
                                                            rel="noreferrer" 
                                                            className="inline-flex items-center gap-1.5 text-xs bg-blue-600/20 text-blue-400 hover:bg-blue-600/30 px-2 py-1 rounded-md border border-blue-500/30 transition-all"
                                                       >
                                                           <Video size={12} /> 
                                                           <span>Join Meeting</span>
                                                       </a>
                                                       <div className="text-[10px] text-skill-500 mt-1 ml-1">
                                                           {app.interviewDate ? new Date(app.interviewDate).toLocaleString([], {month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit'}) : ''}
                                                       </div>
                                                   </div>
                                               )}
                                           </div>
                                           <span className="text-[10px] text-skill-400">{new Date(app.date).toLocaleDateString()}</span>
                                       </div>
                                       <div className="flex gap-2 mt-3">
                                           {app.status === 'Applied' && (
                                                <button 
                                                    onClick={() => handleApplicationAction(app.id, 'Interview')}
                                                    className="flex-1 bg-skill-accent/20 hover:bg-skill-accent/30 text-skill-accent py-1.5 rounded text-xs font-bold transition-colors flex items-center justify-center gap-1"
                                                >
                                                    <Video size={12} /> Interview
                                                </button>
                                           )}
                                           {app.status === 'Shortlisted' && (
                                                <button 
                                                    onClick={() => handleApplicationAction(app.id, 'Hire')}
                                                    className="flex-1 bg-green-500/20 hover:bg-green-500/30 text-green-400 py-1.5 rounded text-xs font-bold transition-colors flex items-center justify-center gap-1"
                                                >
                                                    <UserCheck size={12} /> Hire
                                                </button>
                                           )}
                                           <button 
                                              onClick={() => handleApplicationAction(app.id, 'Reject')}
                                              className="flex-1 bg-red-500/10 hover:bg-red-500/20 text-red-400 py-1.5 rounded text-xs font-bold transition-colors flex items-center justify-center gap-1"
                                           >
                                               <UserX size={12} /> Reject
                                           </button>
                                       </div>
                                   </div>
                               ))
                           ) : (
                               <p className="text-center text-skill-500 text-sm py-4">No active applications.</p>
                           )}
                       </div>
                   </div>
               )}

               {/* Admin: User List (Simplified) */}
               {user.role === UserRole.ADMIN && (
                   <div className="bg-skill-800 border border-skill-700 rounded-2xl p-6">
                       <h3 className="text-lg font-bold text-white mb-4">User Directory</h3>
                       <div className="space-y-2 max-h-[400px] overflow-y-auto custom-scrollbar">
                           {allUsers.map((u: any) => (
                               <div key={u.id} className="flex items-center justify-between p-2 hover:bg-skill-700/50 rounded-lg">
                                   <div className="flex items-center gap-2">
                                       <img src={u.avatar} className="w-8 h-8 rounded-full" alt="avatar" />
                                       <div className="overflow-hidden">
                                           <p className="text-white text-sm font-bold truncate w-32">{u.name}</p>
                                           <p className="text-skill-500 text-xs uppercase">{u.role}</p>
                                       </div>
                                   </div>
                                   {onSwitchUser && (
                                       <button onClick={() => onSwitchUser(u)} className="text-xs bg-skill-700 hover:bg-white hover:text-skill-900 text-white px-2 py-1 rounded transition-colors">
                                           Login
                                       </button>
                                   )}
                               </div>
                           ))}
                       </div>
                   </div>
               )}
          </div>
      </div>

      {/* Add Funds Modal */}
      {isAddFundsOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4">
              <div className="bg-skill-800 border border-skill-700 rounded-2xl w-full max-w-sm p-6 shadow-2xl animate-in zoom-in-95">
                  <h3 className="text-xl font-bold text-white mb-4">Add Funds to Wallet</h3>
                  <div className="space-y-4">
                      <div>
                          <label className="text-sm text-skill-400">Amount (INR)</label>
                          <input 
                            type="number" 
                            value={fundAmount} 
                            onChange={(e) => setFundAmount(e.target.value)}
                            className="w-full bg-skill-900 border border-skill-600 rounded-lg p-3 text-white text-lg font-bold outline-none focus:border-green-500"
                            placeholder="e.g. 5000"
                          />
                      </div>
                      <div className="flex gap-2">
                          {[1000, 5000, 10000].map(amt => (
                              <button key={amt} onClick={() => setFundAmount(amt.toString())} className="flex-1 bg-skill-700 hover:bg-skill-600 text-white py-1 rounded text-xs">
                                  +₹{amt}
                              </button>
                          ))}
                      </div>
                      <button 
                        onClick={handleAddFunds}
                        disabled={isProcessingFunds || !fundAmount}
                        className="w-full bg-green-600 hover:bg-green-500 text-white py-3 rounded-xl font-bold transition-all shadow-lg flex justify-center items-center gap-2"
                      >
                          {isProcessingFunds ? <Loader2 className="animate-spin"/> : <CreditCard size={18}/>} 
                          {isProcessingFunds ? 'Processing...' : 'Proceed to Pay'}
                      </button>
                      <button onClick={() => setIsAddFundsOpen(false)} className="w-full text-skill-500 hover:text-white text-sm">Cancel</button>
                  </div>
              </div>
          </div>
      )}

      {/* Interview Schedule Modal */}
      {isInterviewModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4">
              <div className="bg-skill-800 border border-skill-700 rounded-2xl w-full max-w-md p-6 shadow-2xl animate-in zoom-in-95">
                  <div className="flex justify-between items-center mb-6">
                      <h3 className="text-xl font-bold text-white">Schedule Interview</h3>
                      <button onClick={() => setIsInterviewModalOpen(false)}><X size={20} className="text-skill-500"/></button>
                  </div>
                  
                  <div className="space-y-4">
                      <div>
                          <label className="text-sm text-skill-400 block mb-1">Date</label>
                          <input 
                            type="date" 
                            value={interviewForm.date}
                            onChange={(e) => setInterviewForm({...interviewForm, date: e.target.value})}
                            className="w-full bg-skill-900 border border-skill-600 rounded-lg p-3 text-white outline-none focus:border-skill-accent"
                          />
                      </div>
                      <div>
                          <label className="text-sm text-skill-400 block mb-1">Time</label>
                          <input 
                            type="time" 
                            value={interviewForm.time}
                            onChange={(e) => setInterviewForm({...interviewForm, time: e.target.value})}
                            className="w-full bg-skill-900 border border-skill-600 rounded-lg p-3 text-white outline-none focus:border-skill-accent"
                          />
                      </div>
                      <div>
                          <label className="text-sm text-skill-400 block mb-1">Meeting Link</label>
                          <div className="flex gap-2">
                              <input 
                                type="text" 
                                value={interviewForm.link}
                                onChange={(e) => setInterviewForm({...interviewForm, link: e.target.value})}
                                className="flex-1 bg-skill-900 border border-skill-600 rounded-lg p-3 text-white outline-none focus:border-skill-accent"
                                placeholder="https://meet.google.com/..."
                              />
                              <button onClick={generateMeetLink} className="bg-skill-700 hover:bg-skill-600 text-white p-3 rounded-lg" title="Generate Google Meet Link">
                                  <Video size={18}/>
                              </button>
                          </div>
                      </div>
                      
                      <button 
                        onClick={confirmScheduleInterview}
                        className="w-full bg-skill-accent hover:bg-blue-600 text-white py-3 rounded-xl font-bold transition-all shadow-lg mt-2"
                      >
                          Send Invitation
                      </button>
                  </div>
              </div>
          </div>
      )}

      {/* Skill Score Detail Modal (Freelancer) */}
      {isScoreModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
              <div className="bg-skill-800 border border-skill-700 rounded-2xl w-full max-w-lg p-6 shadow-2xl animate-in zoom-in-95">
                  <div className="flex justify-between items-center mb-6">
                      <h3 className="text-2xl font-bold text-white flex items-center gap-2"><Award className="text-purple-500"/> Skill Score Breakdown</h3>
                      <button onClick={() => setIsScoreModalOpen(false)}><X size={24} className="text-skill-500 hover:text-white"/></button>
                  </div>
                  
                  <div className="flex items-center justify-center mb-8">
                      <div className="relative w-40 h-40 flex items-center justify-center">
                          <svg className="w-full h-full" viewBox="0 0 36 36">
                              <path d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" fill="none" stroke="#1e293b" strokeWidth="3" />
                              <path d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" fill="none" stroke="#a855f7" strokeWidth="3" strokeDasharray={`${skillScore/10}, 100`} />
                          </svg>
                          <div className="absolute inset-0 flex flex-col items-center justify-center">
                              <span className="text-4xl font-bold text-white">{skillScore}</span>
                              <span className="text-xs text-skill-400">/ 1000</span>
                          </div>
                      </div>
                  </div>

                  <div className="space-y-3">
                      {scoreBreakdown.map((item, idx) => (
                          <div key={idx} className="flex justify-between items-center bg-skill-900/50 p-3 rounded-lg border border-skill-700/50">
                              <span className="text-skill-300">{item.label}</span>
                              <span className="text-green-400 font-bold">+{item.points}</span>
                          </div>
                      ))}
                  </div>
              </div>
          </div>
      )}
    </div>
  );
};

export default Dashboard;
