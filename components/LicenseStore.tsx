
import React, { useState, useEffect } from 'react';
import { License, Transaction, Notification, User } from '../types';
import { Check, ShoppingBag, ShieldCheck, Download, Settings, IndianRupee, FileText, Lock, Loader2, CreditCard, X, Cloud, Code, PenTool, LockKeyhole, Layers, Zap, Star, Info, Box, Wallet, Smartphone, QrCode } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const generateLicenses = (): License[] => {
    const list: License[] = [
        // --- COMBO PACKS ---
        { id: 'c-diamond-1', name: 'Combo Diamond: Full Stack Enterprise', provider: 'SkillSync Exclusive', price: 12000, period: 'Monthly', icon: 'https://cdn-icons-png.flaticon.com/512/3135/3135715.png', active: false, category: 'Combo Diamond' },
        { id: 'c-diamond-2', name: 'Combo Diamond: Creative Ultimate', provider: 'SkillSync Exclusive', price: 11500, period: 'Monthly', icon: 'https://cdn-icons-png.flaticon.com/512/3135/3135768.png', active: false, category: 'Combo Diamond' },
        { id: 'c-gold-1', name: 'Combo Gold: Frontend Master', provider: 'SkillSync Exclusive', price: 6500, period: 'Monthly', icon: 'https://cdn-icons-png.flaticon.com/512/2583/2583264.png', active: false, category: 'Combo Gold' },
        { id: 'c-gold-2', name: 'Combo Gold: Backend Pro', provider: 'SkillSync Exclusive', price: 7000, period: 'Monthly', icon: 'https://cdn-icons-png.flaticon.com/512/2583/2583418.png', active: false, category: 'Combo Gold' },
        { id: 'c-silver-1', name: 'Combo Silver: Starter Dev', provider: 'SkillSync Exclusive', price: 2500, period: 'Monthly', icon: 'https://cdn-icons-png.flaticon.com/512/2583/2583344.png', active: false, category: 'Combo Silver' },
        { id: 'c-silver-2', name: 'Combo Silver: Design Essentials', provider: 'SkillSync Exclusive', price: 3000, period: 'Monthly', icon: 'https://cdn-icons-png.flaticon.com/512/2583/2583319.png', active: false, category: 'Combo Silver' },
        
        // --- DESIGN ---
        { id: '1', name: 'Creative Cloud All Apps', provider: 'Adobe', price: 4600, period: 'Monthly', icon: 'https://upload.wikimedia.org/wikipedia/commons/thumb/a/ac/Creative_Cloud.svg/1200px-Creative_Cloud.svg.png', active: true, category: 'Design' },
        { id: '2', name: 'Figma Professional', provider: 'Figma', price: 1200, period: 'Monthly', icon: 'https://upload.wikimedia.org/wikipedia/commons/3/33/Figma-logo.svg', active: false, category: 'Design' },
        { id: '3', name: 'Canva Pro Enterprise', provider: 'Canva', price: 499, period: 'Monthly', icon: 'https://upload.wikimedia.org/wikipedia/commons/0/08/Canva_icon_2021.svg', active: false, category: 'Design' },
        { id: '4', name: 'Blender Studio', provider: 'Blender Foundation', price: 850, period: 'Monthly', icon: 'https://upload.wikimedia.org/wikipedia/commons/0/0c/Blender_logo_no_text.svg', active: false, category: 'Design' },
        { id: '5', name: 'Sketch', provider: 'Sketch B.V.', price: 800, period: 'Monthly', icon: 'https://upload.wikimedia.org/wikipedia/commons/5/59/Sketch_Logo.svg', active: false, category: 'Design' },
        { id: 'd-1', name: 'Cinema 4D', provider: 'Maxon', price: 3200, period: 'Monthly', icon: 'https://upload.wikimedia.org/wikipedia/commons/3/37/Cinema_4D_Logo.png', active: false, category: 'Design' },
        { id: 'd-2', name: 'CorelDRAW Graphics', provider: 'Corel', price: 1500, period: 'Monthly', icon: 'https://upload.wikimedia.org/wikipedia/commons/2/23/CorelDRAW_2020_Logo.png', active: false, category: 'Design' },
        { id: 'd-3', name: 'InVision Studio', provider: 'InVision', price: 900, period: 'Monthly', icon: 'https://assets.website-files.com/5e2d970a86f417102b21abd2/5e2d981886f41753e021ad41_invision-icon-pink.svg', active: false, category: 'Design' },
        { id: 'd-4', name: 'Affinity Designer', provider: 'Serif', price: 4000, period: 'One-time', icon: 'https://upload.wikimedia.org/wikipedia/commons/2/22/Affinity_Designer_Icon.svg', active: false, category: 'Design' },
        { id: 'd-5', name: 'Maya Creative', provider: 'Autodesk', price: 5500, period: 'Monthly', icon: 'https://upload.wikimedia.org/wikipedia/commons/9/91/Autodesk_Maya_2017_Logo.svg', active: false, category: 'Design' },

        // --- DEVELOPMENT ---
        { id: '6', name: 'JetBrains All Products', provider: 'JetBrains', price: 5800, period: 'Monthly', icon: 'https://upload.wikimedia.org/wikipedia/commons/1/1a/JetBrains_Logo_2016.svg', active: false, category: 'Development' },
        { id: '7', name: 'GitHub Copilot Business', provider: 'GitHub', price: 1600, period: 'Monthly', icon: 'https://upload.wikimedia.org/wikipedia/commons/9/91/Octicons-mark-github.svg', active: true, category: 'Development' },
        { id: '8', name: 'Vercel Pro', provider: 'Vercel', price: 1650, period: 'Monthly', icon: 'https://assets.vercel.com/image/upload/v1588805858/repositories/vercel/logo.png', active: false, category: 'Development' },
        { id: '9', name: 'Postman Professional', provider: 'Postman', price: 1200, period: 'Monthly', icon: 'https://upload.wikimedia.org/wikipedia/commons/c/c2/Postman_%28software%29.png', active: false, category: 'Development' },
        { id: '10', name: 'Docker Business', provider: 'Docker', price: 1900, period: 'Monthly', icon: 'https://upload.wikimedia.org/wikipedia/commons/4/4e/Docker_%28container_engine%29_logo.svg', active: false, category: 'Development' },
        { id: 'dev-1', name: 'WebStorm', provider: 'JetBrains', price: 1100, period: 'Monthly', icon: 'https://upload.wikimedia.org/wikipedia/commons/c/c0/WebStorm_Icon.png', active: false, category: 'Development' },
        { id: 'dev-2', name: 'PyCharm Professional', provider: 'JetBrains', price: 1200, period: 'Monthly', icon: 'https://upload.wikimedia.org/wikipedia/commons/1/1c/PyCharm_Icon.svg', active: false, category: 'Development' },
        { id: 'dev-3', name: 'Sublime Text', provider: 'Sublime HQ', price: 6000, period: 'One-time', icon: 'https://upload.wikimedia.org/wikipedia/commons/7/77/Sublime_text_icon.png', active: false, category: 'Development' },
        { id: 'dev-4', name: 'BrowserStack Team', provider: 'BrowserStack', price: 2500, period: 'Monthly', icon: 'https://upload.wikimedia.org/wikipedia/commons/2/23/BrowserStack_Logo.png', active: false, category: 'Development' },
        { id: 'dev-5', name: 'Sentry Business', provider: 'Sentry', price: 2100, period: 'Monthly', icon: 'https://upload.wikimedia.org/wikipedia/commons/thumb/6/60/Sentry_logo.svg/1200px-Sentry_logo.svg.png', active: false, category: 'Development' },

        // --- CLOUD & SAAS ---
        { id: '11', name: 'AWS Credits Package', provider: 'Amazon Web Services', price: 50000, period: 'Yearly', icon: 'https://upload.wikimedia.org/wikipedia/commons/9/93/Amazon_Web_Services_Logo.svg', active: false, category: 'Cloud' },
        { id: '12', name: 'Google Cloud Platform', provider: 'Google', price: 45000, period: 'Yearly', icon: 'https://upload.wikimedia.org/wikipedia/commons/5/51/Google_Cloud_logo.svg', active: false, category: 'Cloud' },
        { id: '13', name: 'Microsoft 365 Business', provider: 'Microsoft', price: 660, period: 'Monthly', icon: 'https://upload.wikimedia.org/wikipedia/commons/thumb/4/44/Microsoft_logo.svg/2048px-Microsoft_logo.svg.png', active: true, category: 'Cloud' },
        { id: '14', name: 'Slack Business+', provider: 'Slack', price: 900, period: 'Monthly', icon: 'https://upload.wikimedia.org/wikipedia/commons/d/d5/Slack_icon_2019.svg', active: false, category: 'Cloud' },
        { id: '15', name: 'Zoho One Suite', provider: 'Zoho Corp', price: 1800, period: 'Monthly', icon: 'https://upload.wikimedia.org/wikipedia/commons/thumb/6/65/Zoho_Corporation_logo.svg/1200px-Zoho_Corporation_logo.svg.png', active: false, category: 'Cloud' },
        { id: 'c-1', name: 'DigitalOcean Droplets', provider: 'DigitalOcean', price: 1500, period: 'Monthly', icon: 'https://upload.wikimedia.org/wikipedia/commons/f/ff/DigitalOcean_logo.svg', active: false, category: 'Cloud' },
        { id: 'c-2', name: 'Heroku Enterprise', provider: 'Salesforce', price: 2000, period: 'Monthly', icon: 'https://upload.wikimedia.org/wikipedia/commons/e/ec/Heroku_logo.svg', active: false, category: 'Cloud' },
        { id: 'c-3', name: 'Notion Team', provider: 'Notion', price: 800, period: 'Monthly', icon: 'https://upload.wikimedia.org/wikipedia/commons/4/45/Notion_app_logo.png', active: false, category: 'Cloud' },
        { id: 'c-4', name: 'Jira Software', provider: 'Atlassian', price: 700, period: 'Monthly', icon: 'https://upload.wikimedia.org/wikipedia/commons/8/8a/Jira_Logo.svg', active: false, category: 'Cloud' },
        { id: 'c-5', name: 'Linear', provider: 'Linear', price: 900, period: 'Monthly', icon: 'https://upload.wikimedia.org/wikipedia/commons/a/a0/Linear_logo.svg', active: false, category: 'Cloud' },
        
        // --- SECURITY & UTILS ---
        { id: 's-1', name: '1Password Business', provider: 'AgileBits', price: 600, period: 'Monthly', icon: 'https://upload.wikimedia.org/wikipedia/commons/5/5b/1Password_logo.svg', active: false, category: 'Security' },
        { id: 's-2', name: 'NordVPN Teams', provider: 'Nord Security', price: 800, period: 'Monthly', icon: 'https://upload.wikimedia.org/wikipedia/commons/d/d3/NordVPN_logo.svg', active: false, category: 'Security' },
        { id: 's-3', name: 'Cloudflare Pro', provider: 'Cloudflare', price: 1600, period: 'Monthly', icon: 'https://upload.wikimedia.org/wikipedia/commons/9/94/Cloudflare_Logo.png', active: false, category: 'Security' },
        { id: 's-4', name: 'Auth0 B2B', provider: 'Okta', price: 2500, period: 'Monthly', icon: 'https://upload.wikimedia.org/wikipedia/commons/c/c8/Auth0_Logo.svg', active: false, category: 'Security' },
    ];
    return list;
};

// Define contents for each bundle
const bundleContents: Record<string, string[]> = {
    'c-diamond-1': ['JetBrains All Products', 'GitHub Copilot Business', 'AWS Credits (Tier 1)', 'Slack Business+', 'Jira Software', '1Password Business', 'Docker Business'],
    'c-diamond-2': ['Adobe Creative Cloud', 'Cinema 4D', 'Figma Professional', 'Sketch', 'InVision Studio', 'Maya Creative'],
    'c-gold-1': ['WebStorm', 'GitHub Copilot Business', 'DigitalOcean Droplets', 'Postman Professional', 'Linear'],
    'c-gold-2': ['PyCharm Professional', 'Docker Business', 'Sentry Business', 'Heroku Enterprise', 'Auth0 B2B'],
    'c-silver-1': ['Sublime Text', 'Heroku Hobby', 'Notion Team', 'BrowserStack Team'],
    'c-silver-2': ['Canva Pro Enterprise', 'Figma Professional', 'Affinity Designer']
};

interface LicenseStoreProps {
    user: User;
}

const LicenseStore: React.FC<LicenseStoreProps> = ({ user }) => {
  const navigate = useNavigate();
  const [licenses, setLicenses] = useState<License[]>(() => {
      // Isolate licenses per user
      if (user) {
          const key = `skillSync_licenses_${user.id}`;
          const stored = localStorage.getItem(key);
          if (stored) return JSON.parse(stored);
      }
      return generateLicenses();
  });
  
  const [transactions, setTransactions] = useState<Transaction[]>(() => {
      // Isolate transactions per user
      if (user) {
          const key = `skillSync_transactions_${user.id}`;
          const stored = localStorage.getItem(key);
          return stored ? JSON.parse(stored) : [];
      }
      return [];
  });

  const [filter, setFilter] = useState('All');
  
  // UI States
  const [viewBundleId, setViewBundleId] = useState<string | null>(null);
  
  // Payment Modal State
  const [paymentModalOpen, setPaymentModalOpen] = useState(false);
  const [selectedLicense, setSelectedLicense] = useState<License | null>(null);
  const [processingId, setProcessingId] = useState<string | null>(null);
  
  // Payment Method State
  const [paymentMethod, setPaymentMethod] = useState<'WALLET' | 'UPI'>('WALLET');
  const [upiId, setUpiId] = useState('');

  // Sync state with localStorage on change
  useEffect(() => {
      if (user) {
          localStorage.setItem(`skillSync_licenses_${user.id}`, JSON.stringify(licenses));
          localStorage.setItem(`skillSync_transactions_${user.id}`, JSON.stringify(transactions));
      }
  }, [licenses, transactions, user]);

  const handleBuyClick = (license: License) => {
      setSelectedLicense(license);
      setPaymentMethod('WALLET');
      setUpiId('');
      setPaymentModalOpen(true);
  };

  const getFreshBalance = () => {
      const stored = localStorage.getItem('skillSyncActiveUser');
      if (stored) {
          const u = JSON.parse(stored);
          return u.walletBalance || 0;
      }
      return user.walletBalance || 0;
  };

  const confirmPurchase = () => {
    if (!selectedLicense) return;
    
    // Validation
    const totalCost = selectedLicense.price * 1.18; // 18% GST

    if (paymentMethod === 'WALLET') {
        const currentBalance = getFreshBalance();
        if (currentBalance < totalCost) {
            if(window.confirm("Insufficient wallet balance. Would you like to add funds in your Dashboard?")) {
                navigate('/dashboard');
            }
            return;
        }
    } else {
        // UPI Validation
        if (!upiId || !upiId.includes('@')) {
            alert("Please enter a valid UPI ID (e.g. name@bank).");
            return;
        }
    }

    setProcessingId(selectedLicense.id);
    
    setTimeout(() => {
        // 1. Deduct Balance (Only if Wallet)
        if (paymentMethod === 'WALLET') {
            const currentBalance = getFreshBalance();
            const newBalance = currentBalance - totalCost;

            const storedUsers = JSON.parse(localStorage.getItem('skillSyncUsers') || '[]');
            const updatedUsers = storedUsers.map((u: any) => 
                u.id === user.id ? { ...u, walletBalance: newBalance } : u
            );
            localStorage.setItem('skillSyncUsers', JSON.stringify(updatedUsers));
            
            // Update Session User
            const activeUser = JSON.parse(localStorage.getItem('skillSyncActiveUser') || '{}');
            activeUser.walletBalance = newBalance;
            localStorage.setItem('skillSyncActiveUser', JSON.stringify(activeUser));
        }

        // 2. Create Transaction
        const amount = selectedLicense.price;
        const gst = amount * 0.18;
        const total = amount + gst;
        
        const newTransaction: Transaction = {
            id: Math.random().toString(36).substr(2, 9),
            licenseName: selectedLicense.name,
            amount,
            gst,
            total,
            date: new Date().toISOString(),
            status: 'Success',
            invoiceId: `INV-${Math.floor(Math.random() * 10000)}`,
            type: 'Debit',
            relatedUserId: user.id
        };
        
        // 3. Update State
        setTransactions([newTransaction, ...transactions]);
        setLicenses(licenses.map(l => l.id === selectedLicense.id ? { ...l, active: true } : l));
        
        // 4. Notification
        const notif: Notification = {
            id: Math.random().toString(36).substr(2, 9),
            title: 'License Activated',
            message: `${selectedLicense.name} has been successfully purchased via ${paymentMethod}.`,
            type: 'success',
            timestamp: Date.now(),
            read: false
        };
        const myKey = `skillSyncNotifications_${user.id}`;
        const storedNotifs = JSON.parse(localStorage.getItem(myKey) || '[]');
        localStorage.setItem(myKey, JSON.stringify([notif, ...storedNotifs]));
        window.dispatchEvent(new Event('notificationUpdate'));

        setProcessingId(null);
        setPaymentModalOpen(false);
        setSelectedLicense(null);
    }, 2000);
  };

  const filteredLicenses = filter === 'All' ? licenses : licenses.filter(l => l.category === filter || (filter === 'Bundles' && l.category?.startsWith('Combo')));

  const getCategoryColor = (cat: string) => {
      if (cat.includes('Diamond')) return 'from-cyan-500 to-blue-500';
      if (cat.includes('Gold')) return 'from-yellow-400 to-orange-500';
      if (cat.includes('Silver')) return 'from-slate-300 to-slate-400';
      return 'from-skill-700 to-skill-800';
  };

  const currentWalletBalance = getFreshBalance();

  return (
    <div className="flex flex-col xl:flex-row h-full md:h-[calc(100vh-8rem)] gap-6 overflow-hidden relative">
      {/* Main Store Area */}
      <div className="flex-1 flex flex-col gap-6 overflow-hidden">
        
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 flex-shrink-0">
            <div>
                <h1 className="text-3xl font-bold text-white flex items-center gap-2">
                    <ShoppingBag className="text-skill-accent"/> Software Hub
                </h1>
                <p className="text-skill-500 mt-1">One-click provisioning for premium enterprise tools.</p>
            </div>
            
            <div className="flex gap-2 overflow-x-auto pb-1 custom-scrollbar w-full md:w-auto">
                {['All', 'Bundles', 'Design', 'Development', 'Cloud', 'Security'].map(cat => (
                    <button 
                        key={cat}
                        onClick={() => setFilter(cat)}
                        className={`px-4 py-1.5 rounded-full text-sm font-medium transition-all whitespace-nowrap border ${
                            filter === cat 
                            ? 'bg-skill-accent text-white border-skill-accent shadow-lg shadow-blue-500/20' 
                            : 'bg-skill-800 text-skill-500 border-skill-700 hover:text-white hover:bg-skill-700'
                        }`}
                    >
                        {cat}
                    </button>
                ))}
            </div>
        </div>

        <div className="flex-1 overflow-y-auto custom-scrollbar pr-2 pb-6">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                {filteredLicenses.map((license) => {
                    const isCombo = license.category?.startsWith('Combo');
                    const color = getCategoryColor(license.category || '');
                    
                    return (
                        <div key={license.id} className={`bg-skill-800 border ${isCombo ? 'border-transparent' : 'border-skill-700'} rounded-2xl p-1 relative hover:-translate-y-1 transition-transform duration-300 shadow-xl group`}>
                             {/* Gradient Border for Combos */}
                            {isCombo && <div className={`absolute inset-0 bg-gradient-to-br ${color} rounded-2xl opacity-20`}></div>}
                            {isCombo && <div className={`absolute inset-0 bg-gradient-to-br ${color} rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity -z-10 blur-sm`}></div>}

                            <div className="bg-skill-900/90 backdrop-blur-sm rounded-xl p-5 h-full flex flex-col relative overflow-hidden">
                                {license.active && (
                                    <div className="absolute top-0 right-0 bg-green-500/20 text-green-400 text-[10px] font-bold px-3 py-1 rounded-bl-xl border-l border-b border-green-500/30 flex items-center gap-1 z-10">
                                        <Check size={10} /> ACTIVE
                                    </div>
                                )}
                                
                                {isCombo && (
                                    <div className={`absolute top-0 left-0 px-3 py-1 text-[10px] font-bold text-white rounded-br-xl bg-gradient-to-r ${color} shadow-lg z-10 uppercase tracking-wider`}>
                                        {license.category}
                                    </div>
                                )}

                                <div className="flex items-start justify-between mb-4 mt-2">
                                    <div className={`p-2 rounded-xl h-14 w-14 flex items-center justify-center shadow-md ${isCombo ? 'bg-gradient-to-br ' + color : 'bg-white'}`}>
                                        {isCombo ? (
                                            <Layers className="text-white" size={24} />
                                        ) : (
                                            <img src={license.icon} alt={license.name} className="max-w-full max-h-full object-contain" />
                                        )}
                                    </div>
                                    <div className="text-right">
                                        <span className="block text-xl font-bold text-white">₹{license.price.toLocaleString()}</span>
                                        <span className="text-[10px] text-skill-500 uppercase tracking-wider">/{license.period}</span>
                                    </div>
                                </div>

                                <div className="flex items-start justify-between">
                                    <h3 className="text-lg font-bold text-white mb-1 leading-tight">{license.name}</h3>
                                    {isCombo && (
                                        <button 
                                            onClick={() => setViewBundleId(license.id)}
                                            className="text-skill-500 hover:text-white transition-colors"
                                            title="View Included Licenses"
                                        >
                                            <Info size={16} />
                                        </button>
                                    )}
                                </div>
                                <p className="text-xs text-skill-500 mb-4">{license.provider}</p>

                                <div className="mt-auto pt-4 border-t border-skill-700/50">
                                    {license.active ? (
                                        <button className="w-full bg-skill-700 text-skill-300 font-bold py-2.5 rounded-xl text-sm flex items-center justify-center gap-2 cursor-default">
                                            <Settings size={16} /> Manage
                                        </button>
                                    ) : (
                                        <button 
                                            onClick={() => handleBuyClick(license)}
                                            className={`w-full text-white font-bold py-2.5 rounded-xl text-sm flex items-center justify-center gap-2 transition-all shadow-lg ${
                                                isCombo 
                                                ? `bg-gradient-to-r ${color} hover:contrast-125` 
                                                : 'bg-skill-accent hover:bg-blue-600 shadow-blue-500/20'
                                            }`}
                                        >
                                            Buy {isCombo ? 'Bundle' : 'License'}
                                        </button>
                                    )}
                                </div>
                            </div>
                        </div>
                    );
                })}
            </div>
        </div>
      </div>

      {/* Transaction History Sidebar */}
      <div className="w-full xl:w-80 bg-skill-800 border border-skill-700 rounded-2xl flex flex-col overflow-hidden max-h-[300px] xl:max-h-full shrink-0">
          <div className="p-4 border-b border-skill-700 bg-skill-900/50">
              <h3 className="font-bold text-white flex items-center gap-2">
                  <FileText size={18} className="text-skill-500" /> Transaction History
              </h3>
          </div>
          <div className="flex-1 overflow-y-auto custom-scrollbar p-2">
              {transactions.length > 0 ? (
                  <div className="space-y-2">
                      {transactions.map(tx => (
                          <div key={tx.id} className="bg-skill-900/50 border border-skill-700 p-3 rounded-xl hover:bg-skill-700/50 transition-colors">
                              <div className="flex justify-between items-start mb-2">
                                  <span className="text-xs text-skill-500 font-mono">{tx.date.split('T')[0]}</span>
                                  <span className="text-[10px] bg-green-500/10 text-green-400 px-1.5 py-0.5 rounded border border-green-500/20">{tx.status}</span>
                              </div>
                              <h4 className="text-sm font-bold text-white mb-1">{tx.licenseName}</h4>
                              <div className="flex justify-between items-end">
                                  <p className="text-xs text-skill-400">Inv: {tx.invoiceId}</p>
                                  <p className={`font-bold ${tx.type === 'Credit' ? 'text-green-400' : 'text-skill-300'}`}>
                                      {tx.type === 'Credit' ? '+' : '-'} ₹{tx.total.toLocaleString()}
                                  </p>
                              </div>
                          </div>
                      ))}
                  </div>
              ) : (
                  <div className="text-center text-skill-500 py-10 px-4">
                      <CreditCard size={32} className="mx-auto mb-2 opacity-20" />
                      <p className="text-sm">No recent transactions</p>
                  </div>
              )}
          </div>
      </div>

      {/* BUNDLE CONTENTS MODAL */}
      {viewBundleId && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4 animate-in fade-in">
              <div className="bg-skill-800 border border-skill-700 rounded-2xl w-full max-w-sm shadow-2xl overflow-hidden">
                  <div className="p-4 border-b border-skill-700 bg-skill-900 flex justify-between items-center">
                      <h3 className="font-bold text-white flex items-center gap-2"><Box size={18} className="text-skill-accent"/> Bundle Contents</h3>
                      <button onClick={() => setViewBundleId(null)} className="text-skill-500 hover:text-white"><X size={20}/></button>
                  </div>
                  <div className="p-4 bg-skill-800">
                      <h4 className="font-bold text-white mb-3 text-lg">{licenses.find(l => l.id === viewBundleId)?.name}</h4>
                      <div className="space-y-2 max-h-[300px] overflow-y-auto custom-scrollbar">
                          {bundleContents[viewBundleId]?.map((item, idx) => (
                              <div key={idx} className="flex items-center gap-2 p-2 rounded bg-skill-900/50 border border-skill-700/50">
                                  <Check size={14} className="text-green-500" />
                                  <span className="text-sm text-skill-200">{item}</span>
                              </div>
                          )) || <p className="text-skill-500 italic">No details available.</p>}
                      </div>
                      <div className="mt-4 pt-4 border-t border-skill-700">
                           <button 
                             onClick={() => setViewBundleId(null)}
                             className="w-full py-2 bg-skill-700 hover:bg-skill-600 text-white rounded-lg font-bold"
                           >
                               Close
                           </button>
                      </div>
                  </div>
              </div>
          </div>
      )}

      {/* PAYMENT GATEWAY MODAL */}
      {paymentModalOpen && selectedLicense && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm animate-in zoom-in-95 p-4">
              <div className="bg-skill-800 border border-skill-700 rounded-2xl w-full max-w-md shadow-2xl overflow-hidden">
                   <div className="h-2 bg-gradient-to-r from-skill-accent to-purple-600"></div>
                   
                   <div className="p-6">
                       <div className="flex justify-between items-center mb-6">
                           <div>
                               <h2 className="text-2xl font-bold text-white flex items-center gap-2">
                                   <LockKeyhole className="text-green-500" /> Secure Checkout
                               </h2>
                               <p className="text-skill-500 text-sm">Review your order details</p>
                           </div>
                           <button onClick={() => setPaymentModalOpen(false)} disabled={!!processingId} className="text-skill-500 hover:text-white">
                               <X size={24} />
                           </button>
                       </div>

                       <div className="bg-skill-900/50 rounded-xl p-4 border border-skill-700 mb-6">
                           <div className="flex items-center gap-3 mb-4 border-b border-skill-700 pb-4">
                               <div className="w-12 h-12 bg-white rounded-lg p-2 flex items-center justify-center">
                                   <img src={selectedLicense.icon} alt="Icon" className="max-w-full max-h-full" />
                               </div>
                               <div>
                                   <h3 className="font-bold text-white">{selectedLicense.name}</h3>
                                   <p className="text-xs text-skill-400">{selectedLicense.provider}</p>
                               </div>
                           </div>
                           <div className="space-y-2 text-sm">
                               <div className="flex justify-between">
                                   <span className="text-skill-400">Subtotal</span>
                                   <span className="text-white">₹{selectedLicense.price.toLocaleString()}</span>
                               </div>
                               <div className="flex justify-between">
                                   <span className="text-skill-400">GST (18%)</span>
                                   <span className="text-white">₹{(selectedLicense.price * 0.18).toLocaleString()}</span>
                               </div>
                               <div className="border-t border-skill-700 pt-2 flex justify-between font-bold text-lg">
                                   <span className="text-white">Total</span>
                                   <span className="text-green-400">₹{(selectedLicense.price * 1.18).toLocaleString()}</span>
                               </div>
                           </div>
                       </div>

                       {/* Payment Method Selector */}
                       <div className="mb-6">
                            <label className="block text-xs font-bold text-skill-500 uppercase tracking-wider mb-2">Payment Method</label>
                            <div className="grid grid-cols-2 gap-3">
                                <button 
                                    onClick={() => setPaymentMethod('WALLET')}
                                    className={`p-3 rounded-xl border flex flex-col items-center justify-center gap-2 transition-all ${paymentMethod === 'WALLET' ? 'bg-skill-700 border-skill-accent text-white' : 'bg-skill-900 border-skill-700 text-skill-500 hover:bg-skill-800'}`}
                                >
                                    <Wallet size={20} />
                                    <span className="text-xs font-bold">Wallet</span>
                                </button>
                                <button 
                                    onClick={() => setPaymentMethod('UPI')}
                                    className={`p-3 rounded-xl border flex flex-col items-center justify-center gap-2 transition-all ${paymentMethod === 'UPI' ? 'bg-skill-700 border-skill-accent text-white' : 'bg-skill-900 border-skill-700 text-skill-500 hover:bg-skill-800'}`}
                                >
                                    <Smartphone size={20} />
                                    <span className="text-xs font-bold">UPI</span>
                                </button>
                            </div>
                       </div>

                       {paymentMethod === 'WALLET' && (
                           <div className="flex justify-between items-center mb-6 text-sm bg-skill-900/50 p-3 rounded-lg border border-skill-700">
                               <span className="text-skill-400">Available Balance</span>
                               <span className={`font-bold ${((currentWalletBalance || 0) < selectedLicense.price * 1.18) ? 'text-red-500' : 'text-green-400'}`}>
                                   ₹{(currentWalletBalance || 0).toLocaleString()}
                               </span>
                           </div>
                       )}

                       {paymentMethod === 'UPI' && (
                           <div className="mb-6">
                                <label className="block text-xs font-bold text-skill-400 uppercase mb-1">UPI ID</label>
                                <div className="relative">
                                    <Smartphone className="absolute left-3 top-3 text-skill-500" size={16} />
                                    <input 
                                        type="text" 
                                        value={upiId}
                                        onChange={(e) => setUpiId(e.target.value)}
                                        placeholder="username@bank"
                                        className="w-full bg-skill-900 border border-skill-600 rounded-lg pl-9 pr-3 py-2.5 text-white focus:border-skill-accent outline-none"
                                    />
                                </div>
                           </div>
                       )}

                       <button 
                           onClick={confirmPurchase}
                           disabled={!!processingId}
                           className={`w-full py-4 rounded-xl font-bold text-white flex items-center justify-center gap-2 transition-all shadow-lg ${
                               processingId 
                               ? 'bg-skill-700 cursor-not-allowed' 
                               : 'bg-green-600 hover:bg-green-500 shadow-green-500/20'
                           }`}
                       >
                           {processingId ? (
                               <>
                                   <Loader2 size={20} className="animate-spin" /> Processing Payment...
                               </>
                           ) : (
                               <>Confirm Payment <CreditCard size={18} /></>
                           )}
                       </button>
                       <p className="text-center text-xs text-skill-500 mt-4 flex items-center justify-center gap-1">
                           <Lock size={10} /> Encrypted Transaction via SkillSync Pay
                       </p>
                   </div>
              </div>
          </div>
      )}
    </div>
  );
};

export default LicenseStore;
