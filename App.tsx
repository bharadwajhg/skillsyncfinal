
import React, { useState, useEffect } from 'react';
import { HashRouter, Routes, Route, Navigate } from 'react-router-dom';
import Layout from './components/Layout';
import Login from './components/Login';
import Dashboard from './components/Dashboard';
import CodingEnv from './components/CodingEnv';
import LicenseStore from './components/LicenseStore';
import LogisticsMap from './components/LogisticsMap';
import ProjectTracker from './components/ProjectTracker';
import Jobs from './components/Jobs';
import Messages from './components/Messages';
import SkillSyncSupport from './components/SkillSyncSupport';
import { User, UserRole, Notification, Project } from './types';

const App: React.FC = () => {
  const [user, setUser] = useState<User | null>(null);
  const [isInitialized, setIsInitialized] = useState(false);

  useEffect(() => {
    const initializeApp = () => {
      try {
        // 1. Load Active Session
        const storedUserStr = localStorage.getItem('skillSyncActiveUser');
        if (storedUserStr) {
          try {
            const storedUser = JSON.parse(storedUserStr);
            if (storedUser && storedUser.id) {
                setUser(storedUser);
            }
          } catch (e) {
            console.error("Session parse error", e);
            localStorage.removeItem('skillSyncActiveUser');
          }
        }

        // 2. Load User Database
        const usersStr = localStorage.getItem('skillSyncUsers');
        let users: any[] = [];
        
        try {
            if (usersStr) {
                const parsed = JSON.parse(usersStr);
                if (Array.isArray(parsed)) {
                    users = parsed;
                }
            }
        } catch (e) {
            console.error("Database corruption detected. Resetting to empty.", e);
            users = [];
        }

        let hasChanges = false;
        let updatedUsers = [...users];

        // 3. Admin Integrity Check
        const adminEmail = 'skillsync@gmail.com';
        if (!updatedUsers.some((u: any) => u.email === adminEmail)) {
            console.log("System: Injecting Admin Account...");
            const adminUser = {
                id: 'admin-master-id',
                name: 'System Admin',
                email: adminEmail,
                password: '12345',
                role: UserRole.ADMIN,
                verified: true,
                walletBalance: 10000000,
                avatar: 'https://ui-avatars.com/api/?name=System+Admin&background=1e293b&color=fff&bold=true'
            };
            updatedUsers.push(adminUser);
            hasChanges = true;
        }

        // 4. Seed 5 Business & 5 Freelancer Accounts if missing
        const requiredAccounts = [
          // Businesses
          { id: 'biz-1', name: 'TechFlow Solutions', email: 'biz1@skill.com', role: UserRole.BUSINESS },
          { id: 'biz-2', name: 'Creative Minds Agency', email: 'biz2@skill.com', role: UserRole.BUSINESS },
          { id: 'biz-3', name: 'Apex Logistics', email: 'biz3@skill.com', role: UserRole.BUSINESS },
          { id: 'biz-4', name: 'NextGen Startups', email: 'biz4@skill.com', role: UserRole.BUSINESS },
          { id: 'biz-5', name: 'Cloud Systems Inc', email: 'biz5@skill.com', role: UserRole.BUSINESS },
          // Freelancers with Skills and Experience
          { id: 'free-1', name: 'Arjun Sharma', email: 'free1@skill.com', role: UserRole.FREELANCER, skills: ['React', 'Node.js', 'Typescript', 'AWS'], experienceYears: 5 },
          { id: 'free-2', name: 'Priya Singh', email: 'free2@skill.com', role: UserRole.FREELANCER, skills: ['Python', 'Django', 'Machine Learning', 'AI'], experienceYears: 3 },
          { id: 'free-3', name: 'Rohan Das', email: 'free3@skill.com', role: UserRole.FREELANCER, skills: ['UI/UX', 'Figma', 'Blender', 'Adobe XD'], experienceYears: 7 },
          { id: 'free-4', name: 'Ananya Gupta', email: 'free4@skill.com', role: UserRole.FREELANCER, skills: ['Supply Chain', 'Logistics', 'SAP', 'Operations'], experienceYears: 4 },
          { id: 'free-5', name: 'Vikram Malhotra', email: 'free5@skill.com', role: UserRole.FREELANCER, skills: ['Java', 'Spring Boot', 'Microservices', 'Kubernetes'], experienceYears: 8 },
        ];

        requiredAccounts.forEach(acc => {
          if (!updatedUsers.some((u: any) => u.email === acc.email)) {
            const newUser = {
              id: acc.id,
              name: acc.name,
              email: acc.email,
              password: '12345', // Default password for all seeds
              role: acc.role,
              verified: true,
              skills: acc.skills || [],
              experienceYears: acc.experienceYears || 1,
              walletBalance: acc.role === UserRole.BUSINESS ? 500000 : 15000,
              avatar: `https://ui-avatars.com/api/?name=${acc.name}&background=${acc.role === 'BUSINESS' ? '3b82f6' : 'a855f7'}&color=fff&bold=true`
            };
            updatedUsers.push(newUser);
            hasChanges = true;
          }
        });

        if (hasChanges) {
            console.log("System: Seeding DB with missing accounts.");
            localStorage.setItem('skillSyncUsers', JSON.stringify(updatedUsers));
        }

        // 5. Seed Projects if missing
        const projectsStr = localStorage.getItem('skillSyncProjects');
        if (!projectsStr) {
            const seedProjects: Project[] = [
                { 
                    id: 'proj-1', 
                    title: 'FinTech Mobile App', 
                    status: 'In Progress', 
                    progress: 65, 
                    budget: 5000000, 
                    spent: 3200000, 
                    description: "Developing a cross-platform banking application.",
                    startDate: '2023-10-01',
                    deadline: '2024-03-15',
                    ownerId: 'biz-1',
                    freelancerIds: ['free-1', 'free-2'],
                    tasks: [
                        { id: 't1', title: 'Setup Repo', assignee: 'Arjun Sharma', status: 'Done', dueDate: '2023-10-05', estimatedHours: 8, loggedHours: 8, priority: 'High' },
                        { id: 't2', title: 'API Integration', assignee: 'Arjun Sharma', status: 'In Progress', dueDate: '2023-11-20', estimatedHours: 40, loggedHours: 25, priority: 'High' }
                    ]
                },
                { 
                    id: 'proj-2', 
                    title: 'Corporate Rebranding', 
                    status: 'Review', 
                    progress: 90, 
                    budget: 1500000, 
                    spent: 1420000, 
                    description: "Full brand identity overhaul and asset generation.",
                    ownerId: 'biz-2',
                    freelancerIds: ['free-3'],
                    tasks: [
                         { id: 't3', title: 'Logo Drafts', assignee: 'Rohan Das', status: 'Done', dueDate: '2023-10-10', estimatedHours: 20, loggedHours: 22, priority: 'Medium' }
                    ]
                },
                { 
                    id: 'proj-3', 
                    title: 'Logistics AI Model', 
                    status: 'Planning', 
                    progress: 15, 
                    budget: 12000000, 
                    spent: 500000, 
                    description: "Machine learning model for route optimization.",
                    ownerId: 'biz-3',
                    freelancerIds: ['free-4', 'free-5'],
                    tasks: []
                },
                // Completed project to demonstrate Score Calculation
                { 
                    id: 'proj-4', 
                    title: 'E-commerce Dashboard', 
                    status: 'Completed', 
                    progress: 100, 
                    budget: 800000, 
                    spent: 800000, 
                    description: "Admin panel for tracking sales.",
                    ownerId: 'biz-1',
                    freelancerIds: ['free-1'], // Arjun Sharma gets a boost
                    tasks: []
                },
            ];
            localStorage.setItem('skillSyncProjects', JSON.stringify(seedProjects));
        }

        // 6. Init finished
        setIsInitialized(true);
      } catch (error) {
        console.error("Critical App Init Error:", error);
        setIsInitialized(true); // Allow app to render even if error
      }
    };

    initializeApp();
  }, []);

  const handleLogin = (loggedInUser: User) => {
    setUser(loggedInUser);

    // Check for personal welcome notification
    const key = `skillSyncNotifications_${loggedInUser.id}`;
    if (!localStorage.getItem(key)) {
        const welcomeNotif: Notification = {
            id: 'welcome',
            title: 'Welcome to SkillSync',
            message: 'Your investor-grade project hub is ready. Start by exploring the Dashboard.',
            type: 'info',
            timestamp: Date.now(),
            read: false
        };
        localStorage.setItem(key, JSON.stringify([welcomeNotif]));
    }
  };

  const handleLogout = () => {
    setUser(null);
    localStorage.removeItem('skillSyncActiveUser');
  };

  const handleDeleteAccount = () => {
    if (!user) return;
    
    if (window.confirm("Are you sure you want to delete your account? This action cannot be undone and you will lose all data.")) {
        const storedUsersStr = localStorage.getItem('skillSyncUsers');
        if (storedUsersStr) {
            const users = JSON.parse(storedUsersStr);
            const updatedUsers = users.filter((u: any) => u.id !== user.id);
            localStorage.setItem('skillSyncUsers', JSON.stringify(updatedUsers));
        }
        
        // Also clean up isolated data
        localStorage.removeItem(`skillSync_fs_${user.id}`);
        localStorage.removeItem(`skillSync_licenses_${user.id}`);
        localStorage.removeItem(`skillSync_transactions_${user.id}`);
        localStorage.removeItem(`skillSyncNotifications_${user.id}`); // Clear notifications
        
        handleLogout();
        alert("Account deleted successfully.");
    }
  };

  if (!isInitialized) {
      return (
          <div className="h-screen bg-[#0f172a] flex items-center justify-center">
              <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
          </div>
      );
  }

  return (
    <HashRouter>
      <Layout user={user} onLogout={handleLogout} onDeleteAccount={handleDeleteAccount}>
        <Routes>
          <Route 
            path="/" 
            element={user ? <Navigate to="/dashboard" /> : <Login onLogin={handleLogin} />} 
          />
          <Route 
            path="/dashboard" 
            element={user ? <Dashboard user={user} onSwitchUser={handleLogin} /> : <Navigate to="/" />} 
          />
          <Route 
            path="/jobs" 
            element={user ? <Jobs user={user} /> : <Navigate to="/" />} 
          />
          <Route 
            path="/tracker" 
            element={user ? <ProjectTracker user={user} /> : <Navigate to="/" />} 
          />
          <Route 
            path="/coding" 
            element={user ? <CodingEnv user={user} /> : <Navigate to="/" />} 
          />
          <Route 
            path="/licenses" 
            element={user ? <LicenseStore user={user} /> : <Navigate to="/" />} 
          />
          <Route 
            path="/logistics" 
            element={user ? <LogisticsMap /> : <Navigate to="/" />} 
          />
          <Route 
            path="/messages" 
            element={user ? <Messages user={user} /> : <Navigate to="/" />} 
          />
           <Route 
            path="/support" 
            element={user ? <SkillSyncSupport user={user} /> : <Navigate to="/" />} 
          />
          {/* Fallback */}
          <Route path="*" element={<Navigate to="/" />} />
        </Routes>
      </Layout>
    </HashRouter>
  );
};

export default App;
