
import React, { useState } from 'react';
import { UserRole, User } from '../types';
import { ArrowRight, Briefcase, Code2, ShieldCheck, Mail, Lock, Building, User as UserIcon, Check, ChevronLeft, LayoutDashboard, AlertCircle, FileText, Wand2, Loader2, X } from 'lucide-react';
import { parseResume } from '../services/geminiService';

interface LoginProps {
  onLogin: (user: User) => void;
}

type AuthMode = 'LOGIN' | 'REGISTER';
type RegisterStep = 'ROLE' | 'OTP' | 'CREDENTIALS' | 'DETAILS';

const Login: React.FC<LoginProps> = ({ onLogin }) => {
  const [mode, setMode] = useState<AuthMode>('LOGIN');
  const [step, setStep] = useState<RegisterStep>('ROLE');
  const [error, setError] = useState<string>('');
  
  // Registration State
  const [regRole, setRegRole] = useState<UserRole>(UserRole.BUSINESS);
  const [mobile, setMobile] = useState('');
  const [otp, setOtp] = useState('');
  const [generatedOtp, setGeneratedOtp] = useState('');
  const [isOtpSent, setIsOtpSent] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  
  // Role Specific Details
  const [businessName, setBusinessName] = useState('');
  const [gstin, setGstin] = useState('');
  const [freelancerName, setFreelancerName] = useState('');
  const [freelancerSkills, setFreelancerSkills] = useState<string[]>([]);
  const [experienceYears, setExperienceYears] = useState(0);
  const [skillInput, setSkillInput] = useState('');

  // Resume Parsing State
  const [showResumeInput, setShowResumeInput] = useState(false);
  const [resumeText, setResumeText] = useState('');
  const [isParsingResume, setIsParsingResume] = useState(false);

  // Login State
  const [loginRole, setLoginRole] = useState<UserRole>(UserRole.BUSINESS);
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');

  const getUsersDB = (): any[] => {
      try {
        const usersStr = localStorage.getItem('skillSyncUsers');
        const users = usersStr ? JSON.parse(usersStr) : [];
        return Array.isArray(users) ? users : [];
      } catch (e) {
          return [];
      }
  };

  // Handle Login Logic
  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!loginEmail || !loginPassword) {
        setError('Please enter both email and password.');
        return;
    }

    const users = getUsersDB();
    // Try to find user by email and role first
    let foundUser = users.find((u: any) => u.email === loginEmail && u.role === loginRole);

    // If not found by role, try finding by email only (auto-detect role)
    if (!foundUser) {
        foundUser = users.find((u: any) => u.email === loginEmail);
    }

    if (!foundUser) {
         setError('Account not found. Please create a new account.');
         return;
    }

    if (foundUser.password !== loginPassword) {
        setError('Incorrect password. Please try again.');
        return;
    }

    // Success
    const userToLogin: User = {
        id: foundUser.id,
        name: foundUser.name,
        role: foundUser.role,
        avatar: foundUser.avatar,
        verified: foundUser.verified,
        walletBalance: foundUser.walletBalance
    };
    
    // Save active session
    localStorage.setItem('skillSyncActiveUser', JSON.stringify(userToLogin));
    onLogin(userToLogin);
  };

  const handleRegisterComplete = () => {
    setError('');
    
    // Final check, though validation happens at CREDENTIALS step
    if (!email || !password) {
        setError('Email and password are required.');
        return;
    }

    const users = getUsersDB();
    if (users.some((u: any) => u.email === email)) {
        setError('An account with this email already exists. Please login.');
        return;
    }

    const name = regRole === UserRole.BUSINESS ? businessName : freelancerName;
    const finalName = name || (regRole === UserRole.BUSINESS ? 'Business User' : 'Freelancer User');
    
    const newUser = {
      id: Math.random().toString(36).substring(2, 9),
      name: finalName,
      role: regRole,
      email: email,
      password: password,
      verified: true, // Auto-verify for demo
      walletBalance: 0, // Initialize wallet for financial features
      skills: regRole === UserRole.FREELANCER ? freelancerSkills : [],
      experienceYears: regRole === UserRole.FREELANCER ? experienceYears : undefined,
      avatar: `https://ui-avatars.com/api/?name=${finalName}&background=${regRole === 'BUSINESS' ? '3b82f6' : 'a855f7'}&color=fff&bold=true`
    };

    // Save to DB
    users.push(newUser);
    localStorage.setItem('skillSyncUsers', JSON.stringify(users));
    
    // Auto Login
    const userToLogin: User = {
        id: newUser.id,
        name: newUser.name,
        role: newUser.role,
        avatar: newUser.avatar,
        verified: newUser.verified,
        walletBalance: newUser.walletBalance
    };
    localStorage.setItem('skillSyncActiveUser', JSON.stringify(userToLogin));
    onLogin(userToLogin);
  };

  const sendOtp = () => {
    if(mobile.length < 10) {
        setError('Please enter a valid 10-digit mobile number.');
        return;
    }
    const newOtp = Math.floor(1000 + Math.random() * 9000).toString();
    setGeneratedOtp(newOtp);
    setError('');
    setIsOtpSent(true);
  };

  const verifyOtp = () => {
    if(otp === generatedOtp) { 
        setStep('CREDENTIALS');
        setError('');
    } else {
        setError('Invalid OTP. Please check the code and try again.');
    }
  };

  const validatePassword = (pwd: string) => {
      if (pwd.length < 8) return "Password must be at least 8 characters long.";
      if (!/\d/.test(pwd)) return "Password must contain at least one number.";
      if (!/[a-zA-Z]/.test(pwd)) return "Password must contain at least one letter.";
      if (!/[!@#$%^&*(),.?":{}|<>]/.test(pwd)) return "Password must contain at least one special symbol (!@#$...).";
      return "";
  };

  const handleCredentialsNext = () => {
      if (!email) {
          setError('Email is required.');
          return;
      }
      
      const pwdError = validatePassword(password);
      if (pwdError) {
          setError(pwdError);
          return;
      }

      setError('');
      setStep('DETAILS');
  };

  const addSkill = () => {
      if(skillInput && !freelancerSkills.includes(skillInput)) {
          setFreelancerSkills([...freelancerSkills, skillInput]);
          setSkillInput('');
      }
  };

  const handleResumeParse = async () => {
      if (!resumeText.trim()) return;
      setIsParsingResume(true);
      const data = await parseResume(resumeText);
      if (data) {
          if (data.name) setFreelancerName(data.name);
          if (data.skills && data.skills.length > 0) setFreelancerSkills([...new Set([...freelancerSkills, ...data.skills])]);
          if (data.experienceYears) setExperienceYears(data.experienceYears);
      }
      setIsParsingResume(false);
      setShowResumeInput(false);
      setResumeText('');
  };

  // --- RENDER HELPERS ---

  const renderLogin = () => (
    <form className="space-y-5 animate-in fade-in slide-in-from-bottom-4 duration-500" onSubmit={handleLogin}>
       <div className="flex bg-skill-900 rounded-xl p-1 border border-skill-700 mb-6">
           <button
             type="button"
             onClick={() => { setLoginRole(UserRole.BUSINESS); setError(''); }}
             className={`flex-1 py-2.5 rounded-lg text-sm font-bold transition-all ${
                 loginRole === UserRole.BUSINESS ? 'bg-skill-700 text-white shadow-lg' : 'text-skill-500 hover:text-skill-300'
             }`}
           >
               Business
           </button>
           <button
             type="button"
             onClick={() => { setLoginRole(UserRole.FREELANCER); setError(''); }}
             className={`flex-1 py-2.5 rounded-lg text-sm font-bold transition-all ${
                 loginRole === UserRole.FREELANCER ? 'bg-skill-700 text-white shadow-lg' : 'text-skill-500 hover:text-skill-300'
             }`}
           >
               Freelancer
           </button>
           <button
             type="button"
             onClick={() => { setLoginRole(UserRole.ADMIN); setError(''); }}
             className={`flex-1 py-2.5 rounded-lg text-sm font-bold transition-all ${
                 loginRole === UserRole.ADMIN ? 'bg-skill-700 text-white shadow-lg' : 'text-skill-500 hover:text-skill-300'
             }`}
           >
               Admin
           </button>
       </div>

      {error && (
          <div className="bg-red-500/10 border border-red-500/50 rounded-xl p-3 flex items-start gap-3 text-red-200 text-sm">
              <AlertCircle size={18} className="text-red-500 mt-0.5 flex-shrink-0" />
              <span>{error}</span>
          </div>
      )}

      <div>
        <label className="block text-sm font-medium text-skill-400 mb-1.5 ml-1">Email Address</label>
        <div className="relative group">
            <Mail className="absolute left-3 top-3.5 text-skill-500 group-focus-within:text-skill-accent transition-colors" size={18} />
            <input 
                type="email" 
                value={loginEmail}
                onChange={(e) => setLoginEmail(e.target.value)}
                placeholder="name@example.com" 
                className="w-full bg-skill-900/50 border border-skill-700 rounded-xl pl-10 pr-4 py-3.5 text-white placeholder-skill-600 focus:outline-none focus:border-skill-accent focus:ring-1 focus:ring-skill-accent transition-all"
            />
        </div>
      </div>
      <div>
        <label className="block text-sm font-medium text-skill-400 mb-1.5 ml-1">Password</label>
        <div className="relative group">
            <Lock className="absolute left-3 top-3.5 text-skill-500 group-focus-within:text-skill-accent transition-colors" size={18} />
            <input 
                type="password" 
                value={loginPassword}
                onChange={(e) => setLoginPassword(e.target.value)}
                placeholder="••••••••" 
                className="w-full bg-skill-900/50 border border-skill-700 rounded-xl pl-10 pr-4 py-3.5 text-white placeholder-skill-600 focus:outline-none focus:border-skill-accent focus:ring-1 focus:ring-skill-accent transition-all"
            />
        </div>
      </div>

      <button
        type="submit"
        className="w-full bg-gradient-to-r from-skill-accent to-blue-600 hover:from-blue-500 hover:to-blue-600 text-white font-bold py-3.5 rounded-xl flex items-center justify-center gap-2 transition-all mt-6 shadow-lg shadow-blue-500/20 active:scale-[0.98]"
      >
        Login Securely <ArrowRight size={18} />
      </button>

      <div className="text-center mt-6">
          <p className="text-skill-500 text-sm">Don't have an account?</p>
          <button type="button" onClick={() => { setMode('REGISTER'); setError(''); }} className="text-skill-accent hover:text-white font-bold text-sm mt-1 transition-colors">
              Create New Account
          </button>
      </div>
    </form>
  );

  const renderRegister = () => {
      return (
          <div className="animate-in fade-in slide-in-from-right-8 duration-500">
              <div className="flex items-center gap-3 mb-8 text-skill-400">
                  <button onClick={() => {
                      if (step === 'ROLE') setMode('LOGIN');
                      if (step === 'OTP') setStep('ROLE');
                      if (step === 'CREDENTIALS') setStep('OTP');
                      if (step === 'DETAILS') setStep('CREDENTIALS');
                      setError('');
                  }} className="hover:text-white hover:bg-skill-800 p-2 rounded-full transition-all">
                      <ChevronLeft size={20} />
                  </button>
                  <div className="flex-1">
                      <div className="flex justify-between text-xs uppercase tracking-wider font-bold mb-1">
                          <span>Step {step === 'ROLE' ? '1' : step === 'OTP' ? '2' : step === 'CREDENTIALS' ? '3' : '4'}</span>
                          <span>4 Steps</span>
                      </div>
                      <div className="h-1 bg-skill-900 rounded-full overflow-hidden">
                          <div 
                              className="h-full bg-skill-accent transition-all duration-300" 
                              style={{ width: step === 'ROLE' ? '25%' : step === 'OTP' ? '50%' : step === 'CREDENTIALS' ? '75%' : '100%' }}
                          ></div>
                      </div>
                  </div>
              </div>

              {error && (
                <div className="bg-red-500/10 border border-red-500/50 rounded-xl p-3 flex items-start gap-3 text-red-200 text-sm mb-4">
                    <AlertCircle size={18} className="text-red-500 mt-0.5 flex-shrink-0" />
                    <span>{error}</span>
                </div>
              )}

              {step === 'ROLE' && (
                  <div className="space-y-4">
                      <h2 className="text-2xl font-bold text-white mb-6">Choose your path</h2>
                      <div className="grid grid-cols-2 gap-4">
                        <button
                        onClick={() => { setRegRole(UserRole.BUSINESS); setStep('OTP'); }}
                        className="group p-6 rounded-2xl border border-skill-700 bg-skill-900 hover:bg-skill-800 hover:border-skill-accent transition-all flex flex-col items-center gap-4 relative overflow-hidden"
                        >
                            <div className="absolute inset-0 bg-skill-accent/5 opacity-0 group-hover:opacity-100 transition-opacity"></div>
                            <div className="w-16 h-16 rounded-full bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center group-hover:scale-110 transition-transform shadow-lg shadow-blue-500/30">
                                <Briefcase className="text-white" size={32} />
                            </div>
                            <span className="font-bold text-lg text-white">Business</span>
                            <span className="text-xs text-center text-skill-400">Hire talent & manage projects</span>
                        </button>
                        <button
                        onClick={() => { setRegRole(UserRole.FREELANCER); setStep('OTP'); }}
                        className="group p-6 rounded-2xl border border-skill-700 bg-skill-900 hover:bg-skill-800 hover:border-skill-accent transition-all flex flex-col items-center gap-4 relative overflow-hidden"
                        >
                            <div className="absolute inset-0 bg-purple-500/5 opacity-0 group-hover:opacity-100 transition-opacity"></div>
                            <div className="w-16 h-16 rounded-full bg-gradient-to-br from-purple-500 to-pink-600 flex items-center justify-center group-hover:scale-110 transition-transform shadow-lg shadow-purple-500/30">
                                <Code2 className="text-white" size={32} />
                            </div>
                            <span className="font-bold text-lg text-white">Freelancer</span>
                            <span className="text-xs text-center text-skill-400">Find work & access tools</span>
                        </button>
                    </div>
                  </div>
              )}

              {step === 'OTP' && (
                  <div className="space-y-6">
                      <h2 className="text-2xl font-bold text-white">Verify Mobile</h2>
                      <div>
                          <label className="block text-sm font-medium text-skill-400 mb-1.5 ml-1">Mobile Number</label>
                          <div className="relative">
                              <span className="absolute left-3 top-3.5 text-skill-400 font-bold">+91</span>
                              <input 
                                type="text" 
                                value={mobile}
                                onChange={(e) => setMobile(e.target.value.replace(/\D/g,'').slice(0, 10))}
                                placeholder="98765 43210" 
                                className="w-full bg-skill-900/50 border border-skill-700 rounded-xl pl-12 pr-4 py-3.5 text-white focus:outline-none focus:border-skill-accent transition-all font-mono text-lg"
                              />
                          </div>
                      </div>
                      
                      {isOtpSent && (
                           <div className="animate-in fade-in slide-in-from-top-2">
                                <label className="block text-sm font-medium text-skill-400 mb-1.5 ml-1">One Time Password</label>
                                <input 
                                    type="text" 
                                    value={otp}
                                    onChange={(e) => setOtp(e.target.value)}
                                    placeholder={`Enter OTP (${generatedOtp})`} 
                                    className="w-full bg-skill-900/50 border border-skill-700 rounded-xl px-4 py-3.5 text-white focus:outline-none focus:border-skill-accent transition-all text-center tracking-[0.5em] text-xl font-bold"
                                />
                                <p className="text-xs text-skill-500 mt-2 text-center">Use <b>{generatedOtp}</b> for verification</p>
                           </div>
                      )}

                      <button
                        onClick={isOtpSent ? verifyOtp : sendOtp}
                        className="w-full bg-skill-accent hover:bg-blue-600 text-white font-bold py-3.5 rounded-xl flex items-center justify-center gap-2 transition-all shadow-lg shadow-blue-500/20"
                      >
                        {isOtpSent ? 'Verify & Continue' : 'Send OTP'} <ArrowRight size={18} />
                      </button>
                  </div>
              )}

              {step === 'CREDENTIALS' && (
                   <div className="space-y-5">
                      <h2 className="text-2xl font-bold text-white">Secure Account</h2>
                      <div>
                        <label className="block text-sm font-medium text-skill-400 mb-1.5 ml-1">Email Address</label>
                        <input 
                            type="email" 
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            placeholder="you@example.com"
                            className="w-full bg-skill-900/50 border border-skill-700 rounded-xl px-4 py-3.5 text-white focus:outline-none focus:border-skill-accent transition-all"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-skill-400 mb-1.5 ml-1">Create Password</label>
                        <input 
                            type="password" 
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            placeholder="••••••••"
                            className="w-full bg-skill-900/50 border border-skill-700 rounded-xl px-4 py-3.5 text-white focus:outline-none focus:border-skill-accent transition-all"
                        />
                         <p className="text-xs text-skill-500 mt-2 ml-1">
                             Must contain 8+ chars, a number, a special symbol (!@#$), and a letter.
                         </p>
                      </div>
                      <button
                        onClick={handleCredentialsNext}
                        className="w-full bg-skill-accent hover:bg-blue-600 text-white font-bold py-3.5 rounded-xl flex items-center justify-center gap-2 transition-all mt-4"
                      >
                        Next Step <ArrowRight size={18} />
                      </button>
                   </div>
              )}

              {step === 'DETAILS' && (
                  <div className="space-y-5">
                      <h2 className="text-2xl font-bold text-white flex justify-between items-center">
                          <span>{regRole === UserRole.BUSINESS ? 'Business Profile' : 'Freelancer Profile'}</span>
                          {regRole === UserRole.FREELANCER && (
                              <button 
                                onClick={() => setShowResumeInput(true)} 
                                className="text-xs bg-purple-600/20 hover:bg-purple-600/40 text-purple-300 border border-purple-500/50 px-3 py-1.5 rounded-lg flex items-center gap-1.5 transition-all"
                              >
                                  <Wand2 size={12}/> Auto-fill from Resume
                              </button>
                          )}
                      </h2>
                      
                      {/* Resume Import Modal */}
                      {showResumeInput && (
                          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4 animate-in fade-in">
                              <div className="bg-skill-800 border border-skill-700 rounded-xl w-full max-w-lg p-6 shadow-2xl">
                                  <div className="flex justify-between items-center mb-4">
                                      <h3 className="text-lg font-bold text-white flex items-center gap-2"><FileText size={18} className="text-purple-400"/> Paste Resume Text</h3>
                                      <button onClick={() => setShowResumeInput(false)} className="text-skill-500 hover:text-white"><X size={20}/></button>
                                  </div>
                                  <textarea 
                                      value={resumeText}
                                      onChange={(e) => setResumeText(e.target.value)}
                                      className="w-full bg-skill-900 border border-skill-600 rounded-xl p-3 text-white h-48 focus:border-purple-500 outline-none text-sm leading-relaxed"
                                      placeholder="Paste your full resume content here..."
                                  />
                                  <button 
                                      onClick={handleResumeParse}
                                      disabled={isParsingResume}
                                      className="w-full mt-4 bg-purple-600 hover:bg-purple-500 text-white font-bold py-3 rounded-xl flex items-center justify-center gap-2 transition-all"
                                  >
                                      {isParsingResume ? <><Loader2 className="animate-spin" size={18}/> Analyzing...</> : 'Extract Profile Data'}
                                  </button>
                              </div>
                          </div>
                      )}
                      
                      {regRole === UserRole.BUSINESS ? (
                          <>
                            <div>
                                <label className="block text-sm font-medium text-skill-400 mb-1.5 ml-1">Company Name</label>
                                <div className="relative">
                                    <Building className="absolute left-3 top-3.5 text-skill-500" size={18} />
                                    <input type="text" value={businessName} onChange={e => setBusinessName(e.target.value)} className="w-full bg-skill-900/50 border border-skill-700 rounded-xl pl-10 pr-4 py-3.5 text-white focus:outline-none focus:border-skill-accent" />
                                </div>
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-skill-400 mb-1.5 ml-1">GSTIN (Optional)</label>
                                <input type="text" value={gstin} onChange={e => setGstin(e.target.value)} placeholder="22AAAAA0000A1Z5" className="w-full bg-skill-900/50 border border-skill-700 rounded-xl px-4 py-3.5 text-white focus:outline-none focus:border-skill-accent" />
                            </div>
                          </>
                      ) : (
                          <>
                             <div>
                                <label className="block text-sm font-medium text-skill-400 mb-1.5 ml-1">Full Name</label>
                                <div className="relative">
                                    <UserIcon className="absolute left-3 top-3.5 text-skill-500" size={18} />
                                    <input type="text" value={freelancerName} onChange={e => setFreelancerName(e.target.value)} placeholder="Enter your full name" className="w-full bg-skill-900/50 border border-skill-700 rounded-xl pl-10 pr-4 py-3.5 text-white focus:outline-none focus:border-skill-accent" />
                                </div>
                            </div>
                             <div>
                                <label className="block text-sm font-medium text-skill-400 mb-1.5 ml-1">Experience (Years)</label>
                                <input type="number" value={experienceYears} onChange={e => setExperienceYears(parseInt(e.target.value) || 0)} className="w-full bg-skill-900/50 border border-skill-700 rounded-xl px-4 py-3.5 text-white focus:outline-none focus:border-skill-accent" />
                            </div>
                             <div>
                                <label className="block text-sm font-medium text-skill-400 mb-1.5 ml-1">Add Skills</label>
                                <div className="flex gap-2">
                                    <input 
                                        type="text" 
                                        value={skillInput} 
                                        onChange={e => setSkillInput(e.target.value)} 
                                        placeholder="e.g. React, Python"
                                        className="flex-1 bg-skill-900/50 border border-skill-700 rounded-xl px-4 py-3.5 text-white focus:outline-none focus:border-skill-accent" 
                                        onKeyDown={(e) => e.key === 'Enter' && addSkill()}
                                    />
                                    <button onClick={addSkill} className="bg-skill-700 hover:bg-skill-600 text-white px-5 rounded-xl font-bold text-xl">+</button>
                                </div>
                                <div className="flex flex-wrap gap-2 mt-3">
                                    {freelancerSkills.map(s => (
                                        <span key={s} className="text-xs bg-skill-accent/20 text-skill-accent px-2 py-1 rounded-md border border-skill-accent/50 flex items-center gap-1">
                                            {s} <button onClick={() => setFreelancerSkills(freelancerSkills.filter(sk => sk !== s))}><Check size={10} /></button>
                                        </span>
                                    ))}
                                </div>
                            </div>
                          </>
                      )}

                      <button
                        onClick={handleRegisterComplete}
                        className="w-full bg-gradient-to-r from-skill-accent to-purple-600 hover:from-blue-600 hover:to-purple-700 text-white font-bold py-3.5 rounded-xl flex items-center justify-center gap-2 transition-all mt-6 shadow-xl shadow-purple-500/20"
                      >
                        Create Account & Login <ShieldCheck size={18} />
                      </button>
                  </div>
              )}
          </div>
      );
  };

  return (
    <div className="min-h-screen bg-[#0f172a] flex items-center justify-center p-4 relative overflow-hidden">
        {/* Fantastic Background Effects */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
            <div className="absolute top-[-10%] left-[-10%] w-[600px] h-[600px] bg-blue-600/10 rounded-full blur-[120px] animate-pulse"></div>
            <div className="absolute bottom-[-10%] right-[-10%] w-[700px] h-[700px] bg-purple-600/10 rounded-full blur-[140px] animate-pulse" style={{ animationDelay: '2s' }}></div>
            <div className="absolute top-[40%] left-[50%] transform -translate-x-1/2 -translate-y-1/2 w-[300px] h-[300px] bg-skill-accent/5 rounded-full blur-[80px]"></div>
        </div>

      <div className="bg-skill-800/60 backdrop-blur-2xl border border-skill-700/50 p-8 md:p-10 rounded-3xl shadow-2xl max-w-md w-full relative z-10 animate-in zoom-in-95 duration-500">
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-12 h-12 rounded-xl bg-gradient-to-br from-skill-accent to-purple-600 mb-4 shadow-lg shadow-blue-500/30">
             <LayoutDashboard className="text-white" size={24} />
          </div>
          <h1 className="text-3xl font-bold text-white mb-2 tracking-tight">SkillSync</h1>
          <p className="text-skill-400 text-sm font-medium">India's Premier Freelance Ecosystem</p>
        </div>

        {mode === 'LOGIN' ? renderLogin() : renderRegister()}
        
      </div>
    </div>
  );
};

export default Login;
