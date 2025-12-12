
import React, { useState, useMemo, useEffect } from 'react';
import { Search, Filter, DollarSign, Clock, MapPin, Briefcase, Star, ArrowUpRight, X, ChevronDown, Plus, CheckCircle2, History, Video, ExternalLink, Wallet, Bot, Sparkles, Loader2, User, AlertCircle, CreditCard, Wand2, PenLine } from 'lucide-react';
import { User as UserType, UserRole, Job, Application, Notification, Transaction } from '../types';
import { useLocation, useNavigate } from 'react-router-dom';
import { scoutTalent, generateFreelancerProposal } from '../services/geminiService';

interface JobsProps {
  user: UserType;
}

const initialMockJobs: Job[] = [
  { id: '1', title: "Senior React Native Developer", client: "FinTech Global", clientId: 'mock1', description: 'Build a secure banking app.', budget: "₹8L - ₹12L", budgetVal: 800000, type: "Project", tags: ["Mobile", "React", "Finance"], postedDate: "2h ago", postedTime: Date.now() - 7200000, color: "from-blue-500 to-cyan-500", applicants: [] },
  { id: '2', title: "3D Character Modeler", client: "Indie Game Studio", clientId: 'mock2', description: 'Create low-poly characters for a mobile game.', budget: "₹2.5L", budgetVal: 250000, type: "Fixed", tags: ["Blender", "3D", "Gaming"], postedDate: "5h ago", postedTime: Date.now() - 18000000, color: "from-purple-500 to-pink-500", applicants: [] },
  { id: '3', title: "Supply Chain Logistics Expert", client: "Green Earth Exports", clientId: 'mock3', description: 'Optimize route planning.', budget: "₹12k/hr", budgetVal: 12000, type: "Hourly", tags: ["Logistics", "Sustainability"], postedDate: "1d ago", postedTime: Date.now() - 86400000, color: "from-green-500 to-emerald-500", applicants: [] },
  { id: '4', title: "Brand Identity Design", client: "Startup X", clientId: 'mock4', description: 'Logo and brand book.', budget: "₹4L", budgetVal: 400000, type: "Fixed", tags: ["Design", "Branding"], postedDate: "6h ago", postedTime: Date.now() - 21600000, color: "from-indigo-500 to-violet-500", applicants: [] },
];

const Jobs: React.FC<JobsProps> = ({ user }) => {
  const [jobs, setJobs] = useState<Job[]>([]);
  const [applications, setApplications] = useState<Application[]>([]);
  
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [showFilters, setShowFilters] = useState(false);
  const [showMyApps, setShowMyApps] = useState(false);
  
  // Advanced Filters
  const [jobType, setJobType] = useState('All');
  const [budgetRange, setBudgetRange] = useState('All');
  const [dateRange, setDateRange] = useState('All');

  // Post Job Modal State
  const [isPostModalOpen, setIsPostModalOpen] = useState(false);
  const [isPosting, setIsPosting] = useState(false);
  const [newJob, setNewJob] = useState({
      title: '',
      description: '',
      budgetVal: '',
      type: 'Project',
      tags: ''
  });

  // Application Modal State
  const [isApplyModalOpen, setIsApplyModalOpen] = useState(false);
  const [selectedJobIdForApply, setSelectedJobIdForApply] = useState<string | null>(null);
  const [applyUpi, setApplyUpi] = useState('');
  const [coverLetter, setCoverLetter] = useState('');
  const [isGeneratingProposal, setIsGeneratingProposal] = useState(false);

  // AI Headhunter State
  const [showHeadhunter, setShowHeadhunter] = useState(false);
  const [scoutQuery, setScoutQuery] = useState('');
  const [scoutResults, setScoutResults] = useState<any[]>([]);
  const [isScouting, setIsScouting] = useState(false);
  const [availableFreelancers, setAvailableFreelancers] = useState<any[]>([]);

  const location = useLocation();
  const navigate = useNavigate();

  // Load Jobs
  useEffect(() => {
    try {
        const storedJobs = localStorage.getItem('skillSyncJobs');
        if (storedJobs) {
            const parsed = JSON.parse(storedJobs);
            setJobs(Array.isArray(parsed) ? parsed : initialMockJobs);
        } else {
            setJobs(initialMockJobs);
            localStorage.setItem('skillSyncJobs', JSON.stringify(initialMockJobs));
        }

        const storedApps = localStorage.getItem('skillSyncApplications');
        if (storedApps) {
            const parsedApps = JSON.parse(storedApps);
            setApplications(Array.isArray(parsedApps) ? parsedApps : []);
        }

        // Load Freelancers for Scout
        const usersStr = localStorage.getItem('skillSyncUsers');
        if (usersStr) {
            const users = JSON.parse(usersStr);
            if (Array.isArray(users)) {
                setAvailableFreelancers(users.filter((u: any) => u.role === UserRole.FREELANCER));
            }
        }
    } catch (e) {
        console.error("Failed to load jobs/apps", e);
        setJobs(initialMockJobs);
        setApplications([]);
    }
  }, []);

  // Listen for Voice Commands via Navigation State
  useEffect(() => {
    if (location.state && (location.state as any).voiceAction === 'apply' && (location.state as any).query) {
        const query = (location.state as any).query.toLowerCase();
        // Simple fuzzy match on title
        const match = jobs.find(j => j.title.toLowerCase().includes(query));
        if (match) {
            initApply(match.id);
        } else {
            // If no match found, prefill search
            setSearchQuery(query);
        }
    }
  }, [location.state, jobs]);

  const handlePostJob = () => {
      if (!newJob.title || !newJob.budgetVal) return;

      const budgetVal = parseInt(newJob.budgetVal);
      const commission = budgetVal * 0.05; // 5% Commission
      
      // 1. Check Wallet Balance
      const currentBalance = user.walletBalance || 0;
      if (currentBalance < commission) {
          alert(`Insufficient funds. You need ₹${commission.toLocaleString()} (5% commission) to post this job. Please add funds to your wallet.`);
          return;
      }

      setIsPosting(true);

      // Simulate network delay for transaction
      setTimeout(() => {
          // 2. Process Transaction (Deduct from User, Add to Admin)
          const storedUsers = JSON.parse(localStorage.getItem('skillSyncUsers') || '[]');
          
          let adminId = '';
          const updatedUsers = storedUsers.map((u: any) => {
              if (u.id === user.id) {
                  return { ...u, walletBalance: (u.walletBalance || 0) - commission };
              }
              if (u.role === UserRole.ADMIN) {
                  adminId = u.id;
                  return { ...u, walletBalance: (u.walletBalance || 0) + commission };
              }
              return u;
          });
          
          if (!adminId) {
             console.error("No admin found to receive commission");
          }

          localStorage.setItem('skillSyncUsers', JSON.stringify(updatedUsers));
          
          // Update Session User
          const updatedActiveUser = { ...user, walletBalance: currentBalance - commission };
          localStorage.setItem('skillSyncActiveUser', JSON.stringify(updatedActiveUser));

          // 3. Create Transaction Records
          const txId = Math.random().toString(36).substr(2, 9);
          const date = new Date().toISOString();
          
          // User Debit Record
          const userTx: Transaction = {
              id: txId,
              licenseName: `Platform Fee: ${newJob.title}`,
              amount: commission,
              gst: 0,
              total: commission,
              date: date,
              status: 'Success',
              invoiceId: `FEE-${Math.floor(Math.random() * 10000)}`,
              type: 'Debit',
              relatedUserId: 'SkillSync-Platform'
          };
          const userTxKey = `skillSync_transactions_${user.id}`;
          const userTxs = JSON.parse(localStorage.getItem(userTxKey) || '[]');
          localStorage.setItem(userTxKey, JSON.stringify([userTx, ...userTxs]));

          // Admin Credit Record
          if (adminId) {
              const adminTx: Transaction = {
                  id: txId,
                  licenseName: `Commission: ${newJob.title}`,
                  amount: commission,
                  gst: 0,
                  total: commission,
                  date: date,
                  status: 'Success',
                  invoiceId: `COM-${Math.floor(Math.random() * 10000)}`,
                  type: 'Credit',
                  relatedUserId: user.id
              };
              const adminTxKey = `skillSync_transactions_${adminId}`;
              const adminTxs = JSON.parse(localStorage.getItem(adminTxKey) || '[]');
              localStorage.setItem(adminTxKey, JSON.stringify([adminTx, ...adminTxs]));
          }

          // 4. Create Job
          const job: Job = {
              id: Math.random().toString(36).substr(2, 9),
              title: newJob.title,
              client: user.name,
              clientId: user.id,
              description: newJob.description,
              budget: `₹${budgetVal.toLocaleString()}`,
              budgetVal: budgetVal,
              type: newJob.type as any,
              tags: newJob.tags.split(',').map(t => t.trim()),
              postedDate: 'Just now',
              postedTime: Date.now(),
              color: 'from-blue-600 to-indigo-600',
              applicants: []
          };

          const updatedJobs = [job, ...jobs];
          setJobs(updatedJobs);
          localStorage.setItem('skillSyncJobs', JSON.stringify(updatedJobs));

          // 5. Notification
          const notif: Notification = {
              id: Math.random().toString(36).substr(2, 9),
              title: 'Job Posted & Fee Paid',
              message: `Job "${job.title}" is live. ₹${commission.toLocaleString()} commission fee deducted.`,
              type: 'success',
              timestamp: Date.now(),
              read: false
          };
          const key = `skillSyncNotifications_${user.id}`;
          const storedNotifs = JSON.parse(localStorage.getItem(key) || '[]');
          localStorage.setItem(key, JSON.stringify([notif, ...storedNotifs]));
          window.dispatchEvent(new Event('notificationUpdate'));
          
          setIsPosting(false);
          setIsPostModalOpen(false);
          setNewJob({ title: '', description: '', budgetVal: '', type: 'Project', tags: '' });
          
          // Trigger updates elsewhere
          window.dispatchEvent(new Event('storage'));
          window.dispatchEvent(new Event('triggerConfetti'));
      }, 1500);
  };

  const initApply = (jobId: string) => {
      setSelectedJobIdForApply(jobId);
      setApplyUpi('');
      setCoverLetter('');
      setIsApplyModalOpen(true);
  };

  const generateAutoProposal = async () => {
      if (!selectedJobIdForApply) return;
      const job = jobs.find(j => j.id === selectedJobIdForApply);
      if (!job) return;

      setIsGeneratingProposal(true);
      const proposal = await generateFreelancerProposal(user, job.description, job.title);
      setCoverLetter(proposal);
      setIsGeneratingProposal(false);
  };

  const confirmApplication = () => {
      if (!selectedJobIdForApply) return;
      if (!applyUpi || !applyUpi.includes('@')) {
          alert("Please enter a valid UPI ID (e.g., name@bank)");
          return;
      }
      if (!coverLetter.trim()) {
          alert("Please write a cover letter or use the AI generator.");
          return;
      }

      const jobId = selectedJobIdForApply;
      
      const newApp: Application = {
          id: Math.random().toString(36).substr(2, 9),
          jobId,
          freelancerId: user.id,
          freelancerName: user.name,
          date: new Date().toISOString(),
          status: 'Applied',
          upiId: applyUpi,
          coverLetter: coverLetter
      };

      const updatedApps = [...applications, newApp];
      setApplications(updatedApps);
      localStorage.setItem('skillSyncApplications', JSON.stringify(updatedApps));

      // Update job applicants count locally
      const updatedJobs = jobs.map(j => {
          if (j.id === jobId) {
              return { ...j, applicants: [...(j.applicants || []), user.id] };
          }
          return j;
      });
      setJobs(updatedJobs);
      localStorage.setItem('skillSyncJobs', JSON.stringify(updatedJobs));

      const jobDetails = jobs.find(j => j.id === jobId);

      // --- ADD NOTIFICATION (Self - Freelancer) ---
      const notif: Notification = {
          id: Math.random().toString(36).substr(2, 9),
          title: 'Application Sent',
          message: `You successfully applied for "${jobDetails?.title}".`,
          type: 'success',
          timestamp: Date.now(),
          read: false
      };
      const myKey = `skillSyncNotifications_${user.id}`;
      const storedNotifs = JSON.parse(localStorage.getItem(myKey) || '[]');
      localStorage.setItem(myKey, JSON.stringify([notif, ...storedNotifs]));
      window.dispatchEvent(new Event('notificationUpdate'));
      // ------------------------

      // --- ADD NOTIFICATION (Client - Business) ---
      if (jobDetails?.clientId) {
          const clientKey = `skillSyncNotifications_${jobDetails.clientId}`;
          const clientNotif: Notification = {
              id: Math.random().toString(36).substr(2, 9),
              title: 'New Applicant',
              message: `${user.name} applied for "${jobDetails.title}". Review their AI-enhanced proposal.`,
              type: 'info',
              timestamp: Date.now(),
              read: false
          };
          const clientStoredNotifs = JSON.parse(localStorage.getItem(clientKey) || '[]');
          localStorage.setItem(clientKey, JSON.stringify([clientNotif, ...clientStoredNotifs]));
      }
      
      // Celebration!
      window.dispatchEvent(new Event('triggerConfetti'));

      setIsApplyModalOpen(false);
  };

  const handleRunScout = async () => {
      if (!scoutQuery.trim()) return;
      setIsScouting(true);
      setScoutResults([]);
      
      // AI Logic
      const matches = await scoutTalent(scoutQuery, availableFreelancers);
      setScoutResults(matches);
      
      setIsScouting(false);
  };

  const filteredJobs = useMemo(() => {
    return jobs.filter(job => {
      // SAFEGUARD: Ensure job is valid and has tags/arrays initialized
      if (!job) return false;
      const safeTags = job.tags || [];

      // Search Query
      const matchesSearch = 
        (job.title || '').toLowerCase().includes(searchQuery.toLowerCase()) || 
        (job.client || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
        safeTags.some(tag => tag.toLowerCase().includes(searchQuery.toLowerCase()));

      // Category
      const matchesCategory = categoryFilter === 'All' || safeTags.some(tag => {
        if (categoryFilter === 'Development') return ['React', 'Mobile', 'Python', 'Solidity', 'Full Stack'].some(t => tag.includes(t));
        if (categoryFilter === 'Design') return ['Design', 'Blender', '3D'].some(t => tag.includes(t));
        if (categoryFilter === 'Logistics') return ['Logistics'].some(t => tag.includes(t));
        if (categoryFilter === 'AI/ML') return ['AI', 'LLM', 'Python'].some(t => tag.includes(t));
        return true;
      });

      // Job Type
      const matchesType = jobType === 'All' || job.type === jobType;

      // Budget Range (Simple logic based on budgetVal)
      let matchesBudget = true;
      if (budgetRange === 'Under ₹50k') matchesBudget = job.budgetVal < 50000;
      else if (budgetRange === '₹50k - ₹5L') matchesBudget = job.budgetVal >= 50000 && job.budgetVal <= 500000;
      else if (budgetRange === '₹5L - ₹20L') matchesBudget = job.budgetVal > 500000 && job.budgetVal <= 2000000;
      else if (budgetRange === 'Over ₹20L') matchesBudget = job.budgetVal > 2000000;

      // Date Range
      const hoursAgo = (Date.now() - job.postedTime) / (1000 * 60 * 60);
      let matchesDate = true;
      if (dateRange === 'Last 24h') matchesDate = hoursAgo <= 24;
      else if (dateRange === 'Last 3 Days') matchesDate = hoursAgo <= 72;
      else if (dateRange === 'Last Week') matchesDate = hoursAgo <= 168;

      return matchesSearch && matchesCategory && matchesType && matchesBudget && matchesDate;
    });
  }, [jobs, searchQuery, categoryFilter, jobType, budgetRange, dateRange]);

  const clearFilters = () => {
    setJobType('All');
    setBudgetRange('All');
    setDateRange('All');
    setCategoryFilter('All');
    setSearchQuery('');
  };

  const hasApplied = (jobId: string) => {
      return applications.some(a => a.jobId === jobId && a.freelancerId === user.id);
  };
  
  const getMyApplications = () => {
      return applications.filter(a => a.freelancerId === user.id).map(app => {
          const job = jobs.find(j => j.id === app.jobId);
          return { ...app, jobTitle: job?.title || 'Unknown Job', client: job?.client || 'Unknown' };
      });
  };

  // Helper for Fee Calculation
  const estimatedCommission = newJob.budgetVal ? parseInt(newJob.budgetVal) * 0.05 : 0;
  const userBalance = user.walletBalance || 0;
  const canAfford = userBalance >= estimatedCommission;

  return (
    <div className="flex flex-col h-full w-full overflow-hidden">
      {/* Header - Fixed Height */}
      <div className="flex-shrink-0 mb-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
            <h1 className="text-3xl font-bold text-white">Marketplace</h1>
            <p className="text-skill-500 mt-1">Discover high-value projects tailored to your skills.</p>
            </div>
            <div className="flex flex-wrap gap-2">
                <button 
                    onClick={() => setShowFilters(!showFilters)}
                    className={`flex items-center gap-2 px-4 py-2 rounded-xl transition-all border ${
                        showFilters 
                        ? 'bg-skill-accent text-white border-skill-accent' 
                        : 'bg-skill-800 text-slate-300 border-skill-700 hover:bg-skill-700'
                    }`}
                >
                    <Filter size={18} /> Filters
                    {showFilters ? <X size={16} /> : <ChevronDown size={16} />}
                </button>
                
                {user.role === UserRole.BUSINESS && (
                    <>
                        <button 
                            onClick={() => setShowHeadhunter(!showHeadhunter)}
                            className={`flex items-center gap-2 px-5 py-2 rounded-xl font-medium transition-all border ${showHeadhunter ? 'bg-purple-600 text-white border-purple-500' : 'bg-skill-800 text-purple-400 border-purple-500/50 hover:bg-skill-700'}`}
                        >
                            <Bot size={18} /> AI Scout
                        </button>
                        <button 
                            onClick={() => setIsPostModalOpen(true)}
                            className="bg-skill-accent hover:bg-blue-600 text-white px-5 py-2 rounded-xl font-medium transition-all shadow-lg shadow-blue-500/20 flex items-center gap-2"
                        >
                            <Plus size={18} /> Post Job
                        </button>
                    </>
                )}

                {user.role === UserRole.FREELANCER && (
                    <button 
                        onClick={() => setShowMyApps(!showMyApps)}
                        className={`bg-skill-800 hover:bg-skill-700 text-white px-5 py-2 rounded-xl font-medium transition-all border border-skill-700 flex items-center gap-2 ${showMyApps ? 'bg-skill-700' : ''}`}
                    >
                        <History size={18} /> Apps
                    </button>
                )}
            </div>
        </div>
      </div>

      {/* AI HEADHUNTER DRAWER - Fixed height, scrollable content */}
      {showHeadhunter && user.role === UserRole.BUSINESS && (
          <div className="flex-shrink-0 bg-skill-800 border border-purple-500/50 rounded-xl p-6 mb-4 animate-in slide-in-from-top-4 shadow-2xl max-h-[40vh] overflow-y-auto custom-scrollbar">
              <div className="flex justify-between items-start mb-6">
                  <div>
                    <h3 className="font-bold text-white flex items-center gap-2 text-xl"><Sparkles size={20} className="text-purple-400"/> AI Headhunter</h3>
                    <p className="text-skill-500 text-sm mt-1">Describe your ideal candidate, and our AI will rank the best matches from the entire talent pool.</p>
                  </div>
                  <button onClick={() => setShowHeadhunter(false)}><X size={20} className="text-skill-500 hover:text-white"/></button>
              </div>
              
              <div className="flex gap-3 mb-8 flex-col sm:flex-row">
                  <input 
                    type="text" 
                    value={scoutQuery}
                    onChange={(e) => setScoutQuery(e.target.value)}
                    placeholder="e.g., 'Looking for a Python expert with 5+ years experience'"
                    className="flex-1 bg-skill-900 border border-skill-600 rounded-xl p-3 text-white focus:outline-none focus:border-purple-500"
                    onKeyDown={(e) => e.key === 'Enter' && handleRunScout()}
                  />
                  <button 
                    onClick={handleRunScout}
                    disabled={isScouting}
                    className="bg-purple-600 hover:bg-purple-500 text-white px-6 py-2 rounded-xl font-bold flex items-center justify-center gap-2 transition-all disabled:opacity-50"
                  >
                      {isScouting ? <Loader2 className="animate-spin" /> : <Bot />} Scout Talent
                  </button>
              </div>

              {scoutResults.length > 0 && (
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      {scoutResults.map((res, idx) => {
                          const freelancer = availableFreelancers.find(f => f.id === res.id);
                          if (!freelancer) return null;
                          return (
                              <div key={idx} className="bg-skill-900/50 border border-skill-700 p-4 rounded-xl flex flex-col relative overflow-hidden group">
                                  <div className="absolute top-0 right-0 p-2 bg-green-500/20 text-green-400 text-xs font-bold rounded-bl-xl border-l border-b border-green-500/30">
                                      {res.matchScore}% Match
                                  </div>
                                  <div className="flex items-center gap-3 mb-3">
                                      <div className="w-10 h-10 rounded-full bg-skill-700 flex items-center justify-center font-bold text-white border border-skill-600">
                                          {freelancer.name[0]}
                                      </div>
                                      <div>
                                          <h4 className="font-bold text-white leading-tight">{freelancer.name}</h4>
                                          <p className="text-xs text-skill-500">{(freelancer.skills || []).slice(0,2).join(', ')}</p>
                                      </div>
                                  </div>
                                  <p className="text-sm text-skill-300 italic mb-4 bg-skill-800 p-2 rounded-lg border border-skill-700/50">
                                      "{res.reason}"
                                  </p>
                                  <button className="mt-auto w-full bg-skill-700 hover:bg-skill-600 text-white py-2 rounded-lg text-sm font-bold transition-colors">
                                      View Profile
                                  </button>
                              </div>
                          );
                      })}
                  </div>
              )}
          </div>
      )}

      {/* FREELANCER APPLICATIONS DRAWER */}
      {showMyApps && user.role === UserRole.FREELANCER && (
          <div className="flex-shrink-0 bg-skill-800 border border-skill-700 rounded-xl p-4 mb-4 animate-in slide-in-from-right-8 max-h-[40vh] overflow-y-auto custom-scrollbar">
              <div className="flex justify-between items-center mb-4">
                   <h3 className="font-bold text-white flex items-center gap-2"><Briefcase size={16}/> Application Status</h3>
                   <button onClick={() => setShowMyApps(false)}><X size={16} className="text-skill-500 hover:text-white"/></button>
              </div>
              <div className="overflow-x-auto">
                  <table className="w-full text-left min-w-[500px]">
                      <thead>
                          <tr className="text-xs text-skill-500 border-b border-skill-700">
                              <th className="pb-2">Job Title</th>
                              <th className="pb-2">Client</th>
                              <th className="pb-2">Status</th>
                              <th className="pb-2 text-right">Date</th>
                          </tr>
                      </thead>
                      <tbody className="text-sm">
                          {getMyApplications().length > 0 ? getMyApplications().map(app => (
                              <tr key={app.id} className="border-b border-skill-700/50 last:border-0">
                                  <td className="py-3 font-medium text-white">
                                      {app.jobTitle}
                                      {app.status === 'Shortlisted' && app.interviewLink && (
                                          <div className="mt-1">
                                              <a href={app.interviewLink} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-xs text-skill-accent hover:text-blue-400 font-bold bg-blue-500/10 px-2 py-1 rounded">
                                                  <Video size={12} /> Join Interview
                                                  <ExternalLink size={10} />
                                              </a>
                                          </div>
                                      )}
                                  </td>
                                  <td className="py-3 text-skill-400">{app.client}</td>
                                  <td className="py-3">
                                      <span className={`px-2 py-0.5 rounded text-xs font-bold border ${
                                            app.status === 'Shortlisted' ? 'bg-green-500/10 text-green-500 border-green-500/20' :
                                            app.status === 'Hired' ? 'bg-blue-500/10 text-blue-500 border-blue-500/20' :
                                            app.status === 'Rejected' ? 'bg-red-500/10 text-red-500 border-red-500/20' :
                                            'bg-yellow-500/10 text-yellow-500 border-yellow-500/20'
                                       }`}>
                                           {app.status === 'Applied' ? 'Pending' : app.status}
                                      </span>
                                      {app.status === 'Shortlisted' && app.interviewDate && (
                                          <div className="text-[10px] text-skill-500 mt-1 flex items-center gap-1">
                                              <Clock size={10} /> {new Date(app.interviewDate).toLocaleString()}
                                          </div>
                                      )}
                                  </td>
                                  <td className="py-3 text-right text-skill-500 text-xs">
                                      {new Date(app.date).toLocaleDateString()}
                                  </td>
                              </tr>
                          )) : (
                              <tr><td colSpan={4} className="py-4 text-center text-skill-500">No active applications.</td></tr>
                          )}
                      </tbody>
                  </table>
              </div>
          </div>
      )}

      {/* Search & Filters Container */}
      <div className="flex-shrink-0 space-y-4 mb-4">
          <div className="bg-skill-800/50 border border-skill-700 p-2 rounded-2xl flex items-center gap-2 focus-within:border-skill-500 transition-colors">
             <Search className="ml-3 text-skill-500" size={20} />
             <input 
                type="text" 
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search for projects, skills, or clients..." 
                className="bg-transparent border-none text-white w-full focus:outline-none p-2 placeholder-skill-600"
             />
             {searchQuery && (
                 <button onClick={() => setSearchQuery('')} className="mr-2 text-skill-500 hover:text-white">
                     <X size={16} />
                 </button>
             )}
          </div>

          <div className="flex gap-2 overflow-x-auto pb-1 custom-scrollbar">
            {['All', 'Development', 'Design', 'Logistics', 'AI/ML'].map((cat) => (
                <button 
                    key={cat}
                    onClick={() => setCategoryFilter(cat)}
                    className={`px-4 py-1.5 rounded-full text-sm font-medium whitespace-nowrap transition-all border ${
                        categoryFilter === cat 
                        ? 'bg-skill-accent/20 text-skill-accent border-skill-accent/50' 
                        : 'bg-skill-800 text-skill-500 border-skill-700 hover:text-white hover:bg-skill-700'
                    }`}
                >
                    {cat}
                </button>
            ))}
          </div>

          {showFilters && (
              <div className="bg-skill-800 border border-skill-700 rounded-xl p-4 grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4 animate-in slide-in-from-top-2 duration-200">
                  <div className="space-y-1">
                      <label className="text-xs font-bold text-skill-500 uppercase tracking-wider">Job Type</label>
                      <select 
                        value={jobType}
                        onChange={(e) => setJobType(e.target.value)}
                        className="w-full bg-skill-900 border border-skill-600 rounded-lg p-2 text-sm text-white focus:border-skill-accent outline-none"
                      >
                          <option value="All">Any Type</option>
                          <option value="Project">Project</option>
                          <option value="Fixed">Fixed Price</option>
                          <option value="Hourly">Hourly</option>
                      </select>
                  </div>
                  <div className="space-y-1">
                      <label className="text-xs font-bold text-skill-500 uppercase tracking-wider">Budget Range</label>
                      <select 
                        value={budgetRange}
                        onChange={(e) => setBudgetRange(e.target.value)}
                        className="w-full bg-skill-900 border border-skill-600 rounded-lg p-2 text-sm text-white focus:border-skill-accent outline-none"
                      >
                          <option value="All">Any Budget</option>
                          <option value="Under ₹50k">Under ₹50k</option>
                          <option value="₹50k - ₹5L">₹50k - ₹5L</option>
                          <option value="₹5L - ₹20L">₹5L - ₹20L</option>
                          <option value="Over ₹20L">Over ₹20L</option>
                      </select>
                  </div>
                  <div className="space-y-1">
                      <label className="text-xs font-bold text-skill-500 uppercase tracking-wider">Posted Date</label>
                      <select 
                        value={dateRange}
                        onChange={(e) => setDateRange(e.target.value)}
                        className="w-full bg-skill-900 border border-skill-600 rounded-lg p-2 text-sm text-white focus:border-skill-accent outline-none"
                      >
                          <option value="All">Any Time</option>
                          <option value="Last 24h">Last 24 Hours</option>
                          <option value="Last 3 Days">Last 3 Days</option>
                          <option value="Last Week">Last Week</option>
                      </select>
                  </div>
                  <div className="flex items-end">
                      <button 
                        onClick={clearFilters}
                        className="w-full bg-skill-700 hover:bg-skill-600 text-white p-2 rounded-lg text-sm font-medium transition-colors"
                      >
                          Reset Filters
                      </button>
                  </div>
              </div>
          )}
      </div>

      {/* Job Grid - Expandable and scrollable */}
      <div className="flex-1 overflow-y-auto custom-scrollbar pb-6 min-h-0">
          {filteredJobs.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredJobs.map((job) => {
                    const applied = hasApplied(job.id);
                    return (
                        <div key={job.id} className="group relative bg-skill-800 border border-skill-700 rounded-2xl p-6 hover:border-skill-600 hover:-translate-y-1 transition-all duration-300 overflow-hidden flex flex-col h-full">
                            {/* Gradient Top Line */}
                            <div className={`absolute top-0 left-0 w-full h-1 bg-gradient-to-r ${job.color}`}></div>
                            
                            <div className="flex justify-between items-start mb-4">
                                <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${job.color} flex items-center justify-center text-white font-bold text-xl shadow-lg`}>
                                    {job.client[0]}
                                </div>
                                <div className="text-right">
                                    <span className="text-white font-bold block">{job.budget}</span>
                                    <span className="text-[10px] uppercase text-skill-500">{job.type}</span>
                                </div>
                            </div>

                            <h3 className="text-xl font-bold text-white mb-1 group-hover:text-skill-accent transition-colors truncate">{job.title}</h3>
                            <p className="text-sm text-skill-400 mb-2 flex items-center gap-1"><Briefcase size={14} /> {job.client}</p>
                            <p className="text-xs text-skill-500 mb-4 line-clamp-2">{job.description}</p>

                            <div className="flex flex-wrap gap-2 mb-auto">
                                {(job.tags || []).map(tag => (
                                    <span key={tag} className="text-xs font-medium bg-skill-900 text-skill-300 px-2 py-1 rounded-md border border-skill-700/50">
                                        {tag}
                                    </span>
                                ))}
                            </div>

                            <div className="mt-6 pt-4 border-t border-skill-700/50 flex justify-between items-center">
                                <p className="text-skill-500 text-xs flex items-center gap-1"><Clock size={12} /> {job.postedDate}</p>
                                
                                {user.role === UserRole.FREELANCER ? (
                                    <button 
                                        onClick={() => initApply(job.id)}
                                        disabled={applied}
                                        className={`px-4 py-2 rounded-lg text-sm font-bold transition-all ${
                                            applied 
                                            ? 'bg-green-500/20 text-green-500 cursor-default' 
                                            : 'bg-skill-accent hover:bg-blue-600 text-white shadow-lg shadow-blue-500/20'
                                        }`}
                                    >
                                        {applied ? <span className="flex items-center gap-1"><CheckCircle2 size={14}/> Applied</span> : 'Apply Now'}
                                    </button>
                                ) : (
                                    <button className="text-skill-400 hover:text-white p-2">
                                        <ArrowUpRight size={20} />
                                    </button>
                                )}
                            </div>
                        </div>
                    );
                })}
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center h-64 text-skill-500">
                <Search size={48} className="mb-4 opacity-20" />
                <p className="text-lg font-medium">No jobs found matching your filters.</p>
                <button onClick={clearFilters} className="mt-2 text-skill-accent hover:underline">Clear all filters</button>
            </div>
          )}
      </div>

      {/* POST JOB MODAL - Updated with Financial Logic */}
      {isPostModalOpen && (
          <div className="absolute inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4">
              <div className="bg-skill-800 border border-skill-700 rounded-2xl w-full max-w-lg shadow-2xl overflow-hidden animate-in zoom-in-95 duration-200">
                  <div className="p-4 border-b border-skill-700 flex justify-between items-center bg-skill-900">
                      <h3 className="text-lg font-bold text-white flex items-center gap-2"><Briefcase size={18} className="text-skill-accent"/> Post New Job</h3>
                      <button onClick={() => setIsPostModalOpen(false)} disabled={isPosting} className="text-skill-400 hover:text-white"><X size={20}/></button>
                  </div>
                  <div className="p-6 space-y-4">
                      <div>
                          <label className="block text-sm text-skill-400 mb-1">Job Title</label>
                          <input 
                            type="text" 
                            value={newJob.title}
                            onChange={(e) => setNewJob({...newJob, title: e.target.value})}
                            className="w-full bg-skill-900 border border-skill-600 rounded-lg p-3 text-white focus:border-skill-accent outline-none"
                            placeholder="e.g. Senior Frontend Developer"
                          />
                      </div>
                      <div className="grid grid-cols-2 gap-4">
                           <div>
                              <label className="block text-sm text-skill-400 mb-1">Budget (INR)</label>
                              <input 
                                type="number" 
                                value={newJob.budgetVal}
                                onChange={(e) => setNewJob({...newJob, budgetVal: e.target.value})}
                                className="w-full bg-skill-900 border border-skill-600 rounded-lg p-3 text-white focus:border-skill-accent outline-none"
                                placeholder="50000"
                              />
                           </div>
                           <div>
                              <label className="block text-sm text-skill-400 mb-1">Type</label>
                              <select 
                                value={newJob.type}
                                onChange={(e) => setNewJob({...newJob, type: e.target.value})}
                                className="w-full bg-skill-900 border border-skill-600 rounded-lg p-3 text-white focus:border-skill-accent outline-none"
                              >
                                  <option value="Project">Project</option>
                                  <option value="Fixed">Fixed Price</option>
                                  <option value="Hourly">Hourly</option>
                              </select>
                           </div>
                      </div>
                      
                      {/* Financial Breakdown */}
                      <div className="bg-skill-900/50 border border-skill-700 rounded-xl p-4">
                          <label className="block text-xs font-bold text-skill-500 uppercase tracking-wider mb-2 flex items-center gap-1">
                              <Wallet size={12} /> Cost Breakdown
                          </label>
                          <div className="space-y-1 text-sm">
                              <div className="flex justify-between text-skill-300">
                                  <span>Estimated Budget:</span>
                                  <span>₹{newJob.budgetVal ? parseInt(newJob.budgetVal).toLocaleString() : '0'}</span>
                              </div>
                              <div className="flex justify-between text-yellow-400">
                                  <span>Platform Fee (5%):</span>
                                  <span>₹{estimatedCommission.toLocaleString()}</span>
                              </div>
                              <div className="border-t border-skill-700 mt-2 pt-2 flex justify-between font-bold text-white">
                                  <span>Payable Now (Commission):</span>
                                  <span>₹{estimatedCommission.toLocaleString()}</span>
                              </div>
                          </div>
                          
                          {/* Wallet Check */}
                          <div className={`mt-3 flex items-center gap-2 text-xs p-2 rounded ${canAfford ? 'bg-green-500/10 text-green-400' : 'bg-red-500/10 text-red-400'}`}>
                              {canAfford ? <CheckCircle2 size={14}/> : <AlertCircle size={14}/>}
                              <span>Wallet Balance: ₹{userBalance.toLocaleString()}</span>
                              {!canAfford && <button onClick={() => navigate('/dashboard', {state: {voiceAction: 'add_funds'}})} className="ml-auto underline font-bold">Add Funds</button>}
                          </div>
                      </div>

                      <div>
                          <label className="block text-sm text-skill-400 mb-1">Tags (comma separated)</label>
                          <input 
                            type="text" 
                            value={newJob.tags}
                            onChange={(e) => setNewJob({...newJob, tags: e.target.value})}
                            className="w-full bg-skill-900 border border-skill-600 rounded-lg p-3 text-white focus:border-skill-accent outline-none"
                            placeholder="React, Design, Python..."
                          />
                      </div>
                      <div>
                          <label className="block text-sm text-skill-400 mb-1">Description</label>
                          <textarea 
                             value={newJob.description}
                             onChange={(e) => setNewJob({...newJob, description: e.target.value})}
                             className="w-full bg-skill-900 border border-skill-600 rounded-lg p-3 text-white focus:border-skill-accent outline-none h-24 resize-none"
                             placeholder="Briefly describe the requirements..."
                          />
                      </div>
                      <button 
                        onClick={handlePostJob}
                        disabled={isPosting || !canAfford || !newJob.title || !newJob.budgetVal}
                        className={`w-full font-bold py-3 rounded-xl shadow-lg transition-all flex items-center justify-center gap-2 ${
                            (isPosting || !canAfford) 
                            ? 'bg-skill-700 text-skill-500 cursor-not-allowed' 
                            : 'bg-skill-accent hover:bg-blue-600 text-white'
                        }`}
                      >
                          {isPosting ? <><Loader2 className="animate-spin" size={18}/> Processing Payment...</> : <><CreditCard size={18}/> Pay Fee & Publish Job</>}
                      </button>
                  </div>
              </div>
          </div>
      )}

      {/* APPLY JOB MODAL - ENHANCED WITH AI PROPOSAL */}
      {isApplyModalOpen && (
          <div className="absolute inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4">
              <div className="bg-skill-800 border border-skill-700 rounded-2xl w-full max-w-lg shadow-2xl overflow-hidden animate-in zoom-in-95 duration-200 flex flex-col max-h-[90vh]">
                   <div className="p-4 border-b border-skill-700 flex justify-between items-center bg-skill-900 shrink-0">
                      <h3 className="text-lg font-bold text-white flex items-center gap-2">Submit Application</h3>
                      <button onClick={() => setIsApplyModalOpen(false)} className="text-skill-400 hover:text-white"><X size={20}/></button>
                  </div>
                  
                  <div className="p-6 space-y-6 overflow-y-auto custom-scrollbar">
                      <p className="text-sm text-skill-400">
                          Applying for: <strong className="text-white">{jobs.find(j => j.id === selectedJobIdForApply)?.title}</strong>
                      </p>
                      
                      {/* AI Proposal Generator Section */}
                      <div className="space-y-2">
                          <div className="flex justify-between items-center">
                              <label className="block text-xs font-bold text-skill-500 uppercase tracking-wider">Cover Letter / Proposal</label>
                              <button 
                                  onClick={generateAutoProposal}
                                  disabled={isGeneratingProposal}
                                  className="text-xs flex items-center gap-1.5 bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-500 hover:to-pink-500 text-white px-3 py-1.5 rounded-lg font-bold transition-all shadow-md disabled:opacity-50"
                              >
                                  {isGeneratingProposal ? <Loader2 size={12} className="animate-spin"/> : <Wand2 size={12}/>}
                                  {isGeneratingProposal ? 'Writing...' : 'Auto-Write with AI'}
                              </button>
                          </div>
                          <div className="relative">
                              <textarea 
                                  value={coverLetter}
                                  onChange={(e) => setCoverLetter(e.target.value)}
                                  className="w-full bg-skill-900 border border-skill-600 rounded-xl p-4 text-white focus:border-purple-500 outline-none min-h-[150px] text-sm leading-relaxed resize-none"
                                  placeholder="Write your pitch here or use AI to generate a tailored proposal based on your skills..."
                              />
                              <div className="absolute bottom-3 right-3 text-skill-600">
                                  <PenLine size={16} />
                              </div>
                          </div>
                      </div>

                      <div className="bg-skill-900/50 p-4 rounded-xl border border-skill-600/50">
                          <label className="block text-xs font-bold text-skill-500 uppercase tracking-wider mb-2">Payment Details</label>
                          <p className="text-xs text-skill-400 mb-3">Please provide your UPI ID to receive payments directly.</p>
                          <div className="relative">
                               <div className="absolute left-3 top-1/2 -translate-y-1/2 text-skill-500">
                                   <Wallet size={16} />
                               </div>
                               <input 
                                  type="text" 
                                  value={applyUpi}
                                  onChange={(e) => setApplyUpi(e.target.value)}
                                  className="w-full bg-skill-900 border border-skill-600 rounded-lg pl-9 pr-3 py-2.5 text-white focus:border-green-500 outline-none text-sm font-mono"
                                  placeholder="username@oksbi"
                               />
                          </div>
                      </div>
                  </div>

                  <div className="p-4 border-t border-skill-700 bg-skill-900 shrink-0">
                      <button 
                        onClick={confirmApplication}
                        className="w-full bg-green-600 hover:bg-green-500 text-white font-bold py-3 rounded-xl shadow-lg transition-all flex items-center justify-center gap-2"
                      >
                          Confirm Application <ArrowUpRight size={18} />
                      </button>
                  </div>
              </div>
          </div>
      )}
    </div>
  );
};

export default Jobs;
