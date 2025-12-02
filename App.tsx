
import React, { useState, useEffect, useRef } from 'react';
import { User, Post, Alert, Group, UserRole, ChatMessage } from './types';
import * as Store from './services/store';
import { analyzeEcoPost } from './services/geminiService';

// --- Icons (FontAwesome classes) ---
const ICONS = {
  home: "fa-solid fa-earth-americas",
  groups: "fa-solid fa-users-rectangle",
  alerts: "fa-solid fa-shield-heart",
  profile: "fa-solid fa-user-leaf",
  coin: "fa-solid fa-coins",
  leaf: "fa-solid fa-leaf",
  plus: "fa-solid fa-plus",
  check: "fa-solid fa-check",
  spinner: "fa-solid fa-circle-notch fa-spin",
  search: "fa-solid fa-magnifying-glass",
  location: "fa-solid fa-location-crosshairs",
  send: "fa-solid fa-paper-plane",
  siren: "fa-solid fa-lightbulb", 
  back: "fa-solid fa-arrow-left",
  camera: "fa-solid fa-camera-retro",
  store: "fa-solid fa-store",
  scan: "fa-solid fa-expand", 
};

// --- Sub-Components ---

const BottomNav: React.FC<{ activeTab: string, setTab: (t: string) => void }> = ({ activeTab, setTab }) => {
  const tabs = [
    { id: 'home', label: 'Feed', icon: ICONS.home },
    { id: 'groups', label: 'Groups', icon: ICONS.groups },
    { id: 'alerts', label: 'Alerts', icon: ICONS.alerts },
    { id: 'profile', label: 'Profile', icon: ICONS.profile },
  ];

  return (
    <div className="fixed bottom-0 left-0 right-0 bg-white dark:bg-gray-800 border-t border-gray-200 dark:border-gray-700 pb-safe pt-2 px-6 flex justify-between z-40 shadow-[0_-5px_10px_rgba(0,0,0,0.05)]">
      {tabs.map((tab) => (
        <button
          key={tab.id}
          onClick={() => setTab(tab.id)}
          className={`flex flex-col items-center justify-center w-16 h-14 space-y-1 transition-all duration-200 ${
            activeTab === tab.id ? 'text-eco-primary -translate-y-2' : 'text-gray-400 dark:text-gray-500'
          }`}
        >
          <i className={`${tab.icon} text-xl`}></i>
          <span className="text-[10px] font-medium">{tab.label}</span>
          {activeTab === tab.id && <div className="w-1 h-1 bg-eco-primary rounded-full"></div>}
        </button>
      ))}
    </div>
  );
};

const Header: React.FC<{ user: User | null, onOpenWallet: () => void }> = ({ user, onOpenWallet }) => (
  <header className="sticky top-0 z-30 bg-eco-bg/90 dark:bg-gray-900/90 backdrop-blur-md px-4 py-3 flex justify-between items-center shadow-sm border-b border-gray-200/50 dark:border-gray-700/50">
    <div className="flex items-center space-x-2">
      <div className="bg-eco-primary w-8 h-8 rounded-full flex items-center justify-center text-white shadow-lg shadow-green-500/30">
        <i className={ICONS.leaf}></i>
      </div>
      <h1 className="text-xl font-bold text-eco-secondary dark:text-white tracking-tight">EcoSphere</h1>
    </div>
    {user && (
      <button 
        onClick={onOpenWallet}
        className="flex items-center space-x-3 bg-white dark:bg-gray-800 px-3 py-1 rounded-full shadow-sm border border-eco-accent/30 active:scale-95 transition-transform"
      >
        <i className={`${ICONS.coin} text-yellow-500`}></i>
        <span className="font-bold text-gray-700 dark:text-gray-200">{user.coins}</span>
      </button>
    )}
  </header>
);

const FeedCard: React.FC<{ post: Post, currentUserId: string, onLike: (id: string) => void, onComment: (id: string, text: string) => void }> = ({ post, currentUserId, onLike, onComment }) => {
  const [commentText, setCommentText] = useState('');
  const [showComments, setShowComments] = useState(false);
  
  const isLiked = post.likes.includes(currentUserId);
  const urgencyColor = (u: number) => {
    if (u >= 4) return 'bg-red-100 text-red-700 border-red-200';
    if (u === 3) return 'bg-orange-100 text-orange-700 border-orange-200';
    return 'bg-green-100 text-green-700 border-green-200';
  };

  const handleCommentSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (commentText.trim()) {
      onComment(post.id, commentText);
      setCommentText('');
    }
  };

  return (
    <div className="bg-white dark:bg-gray-800 rounded-2xl p-4 mb-4 shadow-sm border border-gray-100 dark:border-gray-700">
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center space-x-3">
          <img src={post.userAvatar} alt="avatar" className="w-10 h-10 rounded-full object-cover border-2 border-eco-accent/20" />
          <div>
            <h3 className="font-bold text-sm text-gray-800 dark:text-gray-100">{post.userName}</h3>
            <p className="text-xs text-gray-400">{new Date(post.timestamp).toLocaleDateString()} • {post.zone}</p>
          </div>
        </div>
        {post.aiAnalysis && (
            <span className={`text-xs px-2 py-1 rounded-full font-bold border ${urgencyColor(post.aiAnalysis.urgency)}`}>
              Urgency: {post.aiAnalysis.urgency}/5
            </span>
        )}
      </div>

      <p className="text-gray-700 dark:text-gray-300 mb-3 leading-relaxed text-sm">{post.content}</p>

      {post.imageUrl && (
        <div className="mb-4 rounded-xl overflow-hidden shadow-inner bg-gray-100 dark:bg-gray-900">
           <img src={post.imageUrl} alt="post content" className="w-full h-auto max-h-96 object-cover" />
        </div>
      )}

      {post.aiAnalysis && (
        <div className="bg-eco-bg dark:bg-gray-700/50 rounded-xl p-3 mb-3 text-xs border border-eco-accent/20">
            <div className="flex flex-wrap gap-2 mb-2">
                {post.aiAnalysis.tags.map(tag => (
                    <span key={tag} className="bg-white dark:bg-gray-600 text-eco-dark dark:text-eco-accent px-2 py-0.5 rounded shadow-sm">#{tag}</span>
                ))}
            </div>
            <div className="flex items-start space-x-2 text-eco-dark dark:text-gray-300">
                <i className="fa-solid fa-robot mt-1 text-eco-primary"></i>
                <p className="italic">"{post.aiAnalysis.advice}"</p>
            </div>
        </div>
      )}

      <div className="flex items-center justify-start gap-4 pt-2 border-t border-gray-100 dark:border-gray-700">
        <button 
            onClick={() => onLike(post.id)}
            className={`transition-colors flex items-center space-x-1 text-sm ${isLiked ? 'text-red-500' : 'text-gray-500 hover:text-red-500'}`}
        >
            <i className={`${isLiked ? 'fa-solid' : 'fa-regular'} fa-heart`}></i>
            <span>{post.likes.length}</span>
        </button>
        <button 
            onClick={() => setShowComments(!showComments)}
            className="text-gray-500 hover:text-eco-primary transition-colors text-sm"
        >
            <i className="fa-regular fa-comment-alt mr-1"></i> {post.comments.length} Comments
        </button>
      </div>

      {showComments && (
        <div className="mt-3 pt-3 border-t border-gray-100 dark:border-gray-700">
            {post.comments.map(c => (
                <div key={c.id} className="text-xs mb-2">
                    <span className="font-bold text-gray-800 dark:text-gray-200 mr-2">{c.userName}</span>
                    <span className="text-gray-600 dark:text-gray-400">{c.text}</span>
                </div>
            ))}
            <form onSubmit={handleCommentSubmit} className="flex gap-2 mt-2">
                <input 
                    type="text" 
                    value={commentText}
                    onChange={(e) => setCommentText(e.target.value)}
                    placeholder="Write a comment..." 
                    className="flex-1 bg-gray-100 dark:bg-gray-900 rounded-full px-3 py-2 text-sm text-gray-800 dark:text-white outline-none focus:ring-1 focus:ring-eco-primary"
                />
                <button type="submit" className="text-eco-primary font-bold text-sm">Post</button>
            </form>
        </div>
      )}
    </div>
  );
};

const AlertCard: React.FC<{ alert: Alert, onProtect: (alert: Alert) => void, currentUserId: string }> = ({ alert, onProtect, currentUserId }) => {
  const isOwner = alert.ngoId === currentUserId;

  return (
    <div className="bg-white dark:bg-gray-800 rounded-2xl overflow-hidden shadow-lg border-l-4 border-eco-primary mb-5 relative group">
      <div className="h-32 bg-gray-200 relative">
        <img src={alert.imageUrl} alt={alert.title} className="w-full h-full object-cover" />
        <div className="absolute top-2 left-2 bg-black/60 text-white text-xs px-2 py-1 rounded backdrop-blur-sm">
            {alert.ngoName}
        </div>
        <div className="absolute top-2 right-2 bg-red-500 text-white text-xs px-2 py-1 rounded font-bold animate-pulse">
            LIVE
        </div>
      </div>
      <div className="p-4">
        <h3 className="font-bold text-lg text-gray-800 dark:text-white mb-1">{alert.title}</h3>
        <p className="text-sm text-gray-500 dark:text-gray-400 mb-3">{alert.description}</p>

        <div className="mb-4">
            <div className="flex justify-between text-xs font-medium text-gray-500 dark:text-gray-400 mb-1">
                <span>Views Needed</span>
                <span>{alert.protectedCount} / {alert.requiredCoins}</span>
            </div>
            <div className="w-full bg-gray-200 dark:bg-gray-700 h-2 rounded-full overflow-hidden">
                <div className="bg-eco-primary h-full rounded-full transition-all duration-500" style={{ width: `${Math.min(100, (alert.protectedCount / alert.requiredCoins) * 100)}%` }}></div>
            </div>
        </div>

        <button
            onClick={() => onProtect(alert)}
            disabled={isOwner}
            className={`w-full py-3 rounded-xl font-bold text-white flex items-center justify-center space-x-2 transition-all ${
                isOwner 
                ? 'bg-gray-400 cursor-not-allowed' 
                : 'bg-gradient-to-r from-eco-primary to-eco-secondary shadow-lg shadow-green-500/30 active:scale-95'
            }`}
        >
            <i className={ICONS.alerts}></i>
            <span>{isOwner ? "Own Alert (Cannot Protect)" : "Protect (+2 Coins)"}</span>
        </button>
      </div>
    </div>
  );
};

const GroupCard: React.FC<{ group: Group, isMember: boolean, onJoin: (id: string) => void, onOpen: (group: Group) => void }> = ({ group, isMember, onJoin, onOpen }) => (
    <div 
        onClick={() => isMember && onOpen(group)}
        className={`flex items-center space-x-4 bg-white dark:bg-gray-800 p-4 rounded-2xl shadow-sm mb-3 ${isMember ? 'cursor-pointer active:scale-[0.98] transition-transform' : ''}`}
    >
        <img src={group.imageUrl} className="w-16 h-16 rounded-xl object-cover" alt="Group" />
        <div className="flex-1">
            <h4 className="font-bold text-gray-800 dark:text-white">{group.name}</h4>
            <p className="text-xs text-eco-primary font-medium mb-1"><i className="fa-solid fa-location-dot"></i> {group.zone}</p>
            <p className="text-xs text-gray-500 dark:text-gray-400 line-clamp-1">{group.description}</p>
        </div>
        <button 
            onClick={(e) => { e.stopPropagation(); !isMember && onJoin(group.id); }}
            disabled={isMember}
            className={`px-4 py-2 rounded-lg text-xs font-bold transition-all ${
                isMember 
                ? 'bg-eco-bg dark:bg-gray-700 text-eco-primary dark:text-eco-accent' 
                : 'bg-eco-dark dark:bg-gray-600 text-white'
            }`}
        >
            {isMember ? 'Chat' : 'Join'}
        </button>
    </div>
);

// --- Auth/Onboarding View ---

const AuthView: React.FC<{ onLogin: (user: User) => void }> = ({ onLogin }) => {
  const [step, setStep] = useState<'login' | 'profile' | 'location'>('login');
  const [email, setEmail] = useState('');
  const [name, setName] = useState('');
  const [bio, setBio] = useState('');
  const [locationZone, setLocationZone] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (email) setStep('profile');
  };

  const handleProfile = (e: React.FormEvent) => {
    e.preventDefault();
    if (name) setStep('location');
  }

  const handleLocation = (simulated: boolean) => {
      setIsLoading(true);
      setTimeout(() => {
          // Mock geolocation logic
          const zone = simulated ? 'Zone-Simulated-7X' : 'Zone-Geo-9A'; 
          setLocationZone(zone);
          
          const newUser: User = {
            id: crypto.randomUUID(),
            email,
            name,
            bio,
            avatarUrl: `https://api.dicebear.com/7.x/avataaars/svg?seed=${name}`,
            role: UserRole.WARRIOR,
            coins: 50,
            protections: 0,
            joinedGroups: [],
            locationZone: zone,
            carbonSaved: 0,
            verificationStatus: 'none'
        };
        Store.saveUser(newUser);
        onLogin(newUser);
        setIsLoading(false);
      }, 1500);
  }

  if (step === 'login') {
    return (
        <div className="min-h-screen flex flex-col justify-center px-6 bg-eco-bg dark:bg-gray-900">
            <div className="text-center mb-8">
                <div className="bg-eco-primary w-20 h-20 rounded-3xl mx-auto flex items-center justify-center text-white text-4xl mb-4 shadow-xl rotate-3">
                    <i className={ICONS.leaf}></i>
                </div>
                <h1 className="text-3xl font-bold text-eco-dark dark:text-white mb-2">EcoSphere</h1>
                <p className="text-gray-500 dark:text-gray-400">Join the movement to heal our planet.</p>
            </div>
            <form onSubmit={handleLogin} className="space-y-4">
                <input
                    type="email"
                    required
                    placeholder="Enter email"
                    value={email}
                    onChange={e => setEmail(e.target.value)}
                    className="w-full p-4 rounded-xl border border-gray-200 bg-white text-gray-900 placeholder-gray-400 dark:border-gray-700 dark:bg-gray-800 dark:text-white outline-none focus:border-eco-primary focus:ring-2 focus:ring-eco-primary/20 transition-all"
                />
                <button type="submit" className="w-full bg-eco-primary text-white py-4 rounded-xl font-bold text-lg hover:bg-eco-secondary transition-colors shadow-lg shadow-green-500/30">
                    Get Started
                </button>
            </form>
        </div>
    );
  }

  if (step === 'profile') {
    return (
        <div className="min-h-screen flex flex-col px-6 pt-12 bg-white dark:bg-gray-900">
            <h2 className="text-2xl font-bold mb-6 text-gray-800 dark:text-white">Setup Profile</h2>
            <form onSubmit={handleProfile} className="space-y-6">
                <div className="flex justify-center">
                    <img src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${name || 'default'}`} className="w-32 h-32 rounded-full border-4 border-eco-bg" alt="Avatar Preview" />
                </div>
                <input
                    type="text"
                    required
                    placeholder="Display Name"
                    value={name}
                    onChange={e => setName(e.target.value)}
                    className="w-full p-4 rounded-xl border border-gray-200 bg-white text-gray-900 placeholder-gray-400 dark:border-gray-700 dark:bg-gray-800 dark:text-white outline-none focus:border-eco-primary transition-all"
                />
                <textarea
                    placeholder="Short Bio"
                    value={bio}
                    onChange={e => setBio(e.target.value)}
                    className="w-full p-4 rounded-xl border border-gray-200 bg-white text-gray-900 placeholder-gray-400 dark:border-gray-700 dark:bg-gray-800 dark:text-white outline-none focus:border-eco-primary transition-all h-24 resize-none"
                />
                <button
                    type="submit"
                    className="w-full bg-eco-dark text-white py-4 rounded-xl font-bold text-lg hover:opacity-90 transition-opacity"
                >
                    Next
                </button>
            </form>
        </div>
      );
  }

  return (
    <div className="min-h-screen flex flex-col px-6 justify-center bg-white dark:bg-gray-900">
        <div className="text-center mb-8">
            <i className={`${ICONS.location} text-5xl text-eco-primary mb-4`}></i>
            <h2 className="text-2xl font-bold mb-2 text-gray-800 dark:text-white">Set Local Zone</h2>
            <p className="text-gray-500 dark:text-gray-400">We need your location to connect you with nearby groups and alerts (~1.2km precision).</p>
        </div>
        
        <div className="space-y-4">
            <button
                onClick={() => handleLocation(false)}
                disabled={isLoading}
                className="w-full bg-eco-primary text-white py-4 rounded-xl font-bold text-lg hover:bg-eco-secondary transition-colors flex justify-center items-center shadow-lg shadow-green-500/30"
            >
                {isLoading ? <i className={ICONS.spinner}></i> : "Use Current Location"}
            </button>
            <button
                onClick={() => handleLocation(true)}
                disabled={isLoading}
                className="w-full bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 py-4 rounded-xl font-bold text-lg hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors"
            >
                Simulate Location (Demo)
            </button>
        </div>
    </div>
  );
};

// --- Mock Ad Component ---
const AdOverlay: React.FC<{ onComplete: () => void }> = ({ onComplete }) => {
    const [timeLeft, setTimeLeft] = useState(5);

    useEffect(() => {
        if (timeLeft > 0) {
            const timer = setTimeout(() => setTimeLeft(timeLeft - 1), 1000);
            return () => clearTimeout(timer);
        } else {
            onComplete();
        }
    }, [timeLeft, onComplete]);

    return (
        <div className="fixed inset-0 z-50 bg-black flex flex-col items-center justify-center p-6 text-white">
            <div className="absolute top-4 right-4 bg-gray-800 px-3 py-1 rounded-full text-sm">
                Ad • {timeLeft}s
            </div>
            <div className="w-full max-w-sm aspect-video bg-gray-800 rounded-xl mb-6 flex items-center justify-center border border-gray-700">
                <div className="text-center">
                    <h3 className="text-2xl font-bold text-eco-accent mb-2">Sustainable Energy Co.</h3>
                    <p className="text-gray-400">Switch to solar today.</p>
                </div>
            </div>
            <div className="text-center">
                <h2 className="text-xl font-bold mb-2">Helping the Planet...</h2>
                <p className="text-gray-400 text-sm">Your attention funds this protection.</p>
            </div>
            {timeLeft === 0 && (
                 <button onClick={onComplete} className="mt-8 bg-white text-black px-8 py-3 rounded-full font-bold animate-pulse">
                    Close & Reward
                </button>
            )}
        </div>
    );
};

// --- Mock Scanner Component (AI Feature) ---
const ScannerOverlay: React.FC<{ onClose: () => void }> = ({ onClose }) => {
    const [scanState, setScanState] = useState<'scanning' | 'analyzing' | 'result'>('scanning');

    useEffect(() => {
        const timer1 = setTimeout(() => setScanState('analyzing'), 2000);
        const timer2 = setTimeout(() => setScanState('result'), 4000);
        return () => { clearTimeout(timer1); clearTimeout(timer2); };
    }, []);

    return (
        <div className="fixed inset-0 z-50 bg-black flex flex-col">
            {/* Camera Viewport Mock */}
            <div className="relative flex-1 bg-gray-800 overflow-hidden">
                {/* Background (Camera Feed Simulation) */}
                <div className="absolute inset-0 opacity-50 bg-[url('https://picsum.photos/seed/bottle/800/1200')] bg-cover bg-center"></div>
                
                {/* HUD Overlay */}
                <div className="absolute inset-0 p-6 flex flex-col justify-between">
                    <div className="flex justify-between items-center text-eco-accent">
                        <i className="fa-solid fa-expand text-2xl"></i>
                        <span className="bg-black/50 px-2 py-1 rounded text-xs uppercase tracking-widest">AI Vision V2.0</span>
                        <i className="fa-solid fa-expand text-2xl rotate-90"></i>
                    </div>

                    {/* Scanning Animation */}
                    {scanState !== 'result' && (
                        <div className="absolute top-0 left-0 w-full h-1 bg-eco-primary shadow-[0_0_15px_#4CAF50] animate-[float_2s_linear_infinite] opacity-80"></div>
                    )}

                    {/* Central Reticle */}
                    <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-64 h-64 border-2 border-eco-accent/50 rounded-lg flex items-center justify-center">
                         <div className="w-60 h-60 border border-white/20 rounded"></div>
                         {scanState === 'analyzing' && <div className="absolute text-white font-mono text-sm bg-black/70 px-2 py-1">Analyzing Object...</div>}
                    </div>

                    <div className="flex justify-between items-center text-eco-accent">
                        <i className="fa-solid fa-expand text-2xl -rotate-90"></i>
                        <i className="fa-solid fa-expand text-2xl rotate-180"></i>
                    </div>
                </div>
            </div>

            {/* Results Panel */}
            <div className="bg-white dark:bg-gray-900 rounded-t-3xl p-6 min-h-[30vh]">
                {scanState === 'result' ? (
                    <div className="animate-float">
                        <div className="flex items-center space-x-3 mb-4">
                            <div className="bg-green-100 text-green-600 p-3 rounded-full">
                                <i className="fa-solid fa-recycle text-xl"></i>
                            </div>
                            <div>
                                <h3 className="font-bold text-lg dark:text-white">PET Plastic Bottle</h3>
                                <p className="text-green-500 text-sm font-bold">100% Recyclable</p>
                            </div>
                        </div>
                        <div className="grid grid-cols-2 gap-4 mb-6">
                            <div className="bg-gray-50 dark:bg-gray-800 p-3 rounded-xl">
                                <div className="text-xs text-gray-500 mb-1">Carbon Footprint</div>
                                <div className="font-bold text-gray-800 dark:text-white">~82g CO2</div>
                            </div>
                            <div className="bg-gray-50 dark:bg-gray-800 p-3 rounded-xl">
                                <div className="text-xs text-gray-500 mb-1">Est. Value</div>
                                <div className="font-bold text-eco-primary">+5 Coins</div>
                            </div>
                        </div>
                        <button onClick={onClose} className="w-full bg-eco-primary text-white py-3 rounded-xl font-bold">Done</button>
                    </div>
                ) : (
                    <div className="text-center pt-8">
                        <i className="fa-solid fa-circle-notch fa-spin text-3xl text-eco-primary mb-4"></i>
                        <p className="text-gray-500">Scanning environment...</p>
                    </div>
                )}
            </div>
            
            <button onClick={onClose} className="absolute top-4 left-4 z-50 bg-black/50 text-white w-10 h-10 rounded-full flex items-center justify-center">
                <i className="fa-solid fa-times"></i>
            </button>
        </div>
    );
};

// --- Main App Logic ---

const App: React.FC = () => {
  const [user, setUser] = useState<User | null>(null);
  const [activeTab, setActiveTab] = useState('home');
  const [posts, setPosts] = useState<Post[]>([]);
  const [alerts, setAlerts] = useState<Alert[]>([]);
  const [groups, setGroups] = useState<Group[]>([]);
  const [showPostModal, setShowPostModal] = useState(false);
  const [theme, setTheme] = useState<'light'|'dark'>('light');
  
  // Ad State
  const [adActive, setAdActive] = useState(false);
  const [pendingAlertId, setPendingAlertId] = useState<string|null>(null);

  // Search State
  const [groupSearch, setGroupSearch] = useState('');

  // NGO & Alert Creation State
  const [showNgoModal, setShowNgoModal] = useState(false);
  const [showCreateAlertModal, setShowCreateAlertModal] = useState(false);
  const [ngoForm, setNgoForm] = useState({ orgName: '', docName: '' });
  const ngoDocRef = useRef<HTMLInputElement>(null);
  const [ngoLoading, setNgoLoading] = useState(false);
  
  // Create Alert Form
  const [newAlertForm, setNewAlertForm] = useState({ title: '', desc: '', type: 'Pollution', coins: '1000' });
  const [newAlertImage, setNewAlertImage] = useState<string | undefined>(undefined);

  // Health Form State
  const [showHealth, setShowHealth] = useState(false);
  const [healthForm, setHealthForm] = useState({ height: '', weight: '', status: '' });

  // Wallet State
  const [showWallet, setShowWallet] = useState(false);
  const [isWithdrawing, setIsWithdrawing] = useState(false);
  const [withdrawSuccess, setWithdrawSuccess] = useState(false);

  // Group Chat State
  const [activeGroup, setActiveGroup] = useState<Group | null>(null);
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([]);
  const [chatInput, setChatInput] = useState('');
  const [isEmergencyMsg, setIsEmergencyMsg] = useState(false);

  // Mock AI Scanner State
  const [showScanner, setShowScanner] = useState(false);

  // Load data
  useEffect(() => {
    const u = Store.getStoredUser();
    setUser(u);
    if(u?.healthData) {
        setHealthForm({
            height: u.healthData.height, 
            weight: u.healthData.weight, 
            status: u.healthData.status 
        });
    }
    setTheme(Store.getTheme());
    setAlerts(Store.getAlerts());
    setPosts(Store.getPosts());
    setGroups(Store.getGroups());
  }, []);

  // Dark Mode Toggle
  const toggleTheme = () => {
    const newTheme = theme === 'light' ? 'dark' : 'light';
    setTheme(newTheme);
    Store.saveTheme(newTheme);
  };

  // --- Interaction Handlers ---

  const handleLike = (postId: string) => {
      if (!user) return;
      const updatedPosts = posts.map(p => {
          if (p.id === postId) {
              const likes = p.likes.includes(user.id) 
                ? p.likes.filter(id => id !== user.id)
                : [...p.likes, user.id];
              return { ...p, likes };
          }
          return p;
      });
      setPosts(updatedPosts);
      Store.updatePost(updatedPosts.find(p => p.id === postId)!);
  };

  const handleComment = (postId: string, text: string) => {
      if (!user) return;
      const newComment: any = {
          id: crypto.randomUUID(),
          userId: user.id,
          userName: user.name,
          text,
          timestamp: Date.now()
      };
      const updatedPosts = posts.map(p => {
          if (p.id === postId) {
              return { ...p, comments: [...p.comments, newComment] };
          }
          return p;
      });
      setPosts(updatedPosts);
      Store.updatePost(updatedPosts.find(p => p.id === postId)!);
  };

  const startProtection = (alert: Alert) => {
      setPendingAlertId(alert.id);
      setAdActive(true);
  };

  const completeAd = () => {
    setAdActive(false);
    if (!user || !pendingAlertId) return;

    // Reward Logic
    const updatedUser = {
        ...user,
        coins: user.coins + 2,
        protections: user.protections + 1,
        carbonSaved: user.carbonSaved + 0.5
    };
    setUser(updatedUser);
    Store.saveUser(updatedUser);
    
    // Update Alert State
    const updatedAlerts = alerts.map(a => a.id === pendingAlertId ? {...a, protectedCount: a.protectedCount + 1} : a);
    setAlerts(updatedAlerts);
    Store.updateAlert(updatedAlerts.find(a => a.id === pendingAlertId)!);
    setPendingAlertId(null);
  };

  // --- Group Logic ---
  const handleJoinGroup = (groupId: string) => {
      if (!user) return;
      const updatedUser = { ...user, joinedGroups: [...user.joinedGroups, groupId] };
      setUser(updatedUser);
      Store.saveUser(updatedUser);
  };

  const createLocalGroup = () => {
      if (!user) return;
      const newGroup: Group = {
          id: crypto.randomUUID(),
          name: `${user.name}'s Local Circle`,
          zone: user.locationZone,
          memberCount: 1,
          description: `A local group for ${user.locationZone} residents.`,
          imageUrl: `https://picsum.photos/200/200?random=${Date.now()}`
      };
      Store.addGroup(newGroup);
      setGroups([...groups, newGroup]);
      handleJoinGroup(newGroup.id);
  };

  const openGroupChat = (group: Group) => {
      setActiveGroup(group);
      setChatMessages(Store.getGroupMessages(group.id));
  };

  const sendGroupMessage = () => {
      if (!chatInput.trim() || !activeGroup || !user) return;
      
      const msg: ChatMessage = {
          id: crypto.randomUUID(),
          userId: user.id,
          userName: user.name,
          userAvatar: user.avatarUrl,
          text: chatInput,
          timestamp: Date.now(),
          isEmergency: isEmergencyMsg
      };
      
      Store.addGroupMessage(activeGroup.id, msg);
      setChatMessages([...chatMessages, msg]);
      setChatInput('');
      setIsEmergencyMsg(false);
  };

  // --- Post Creation ---
  const [newPostText, setNewPostText] = useState('');
  const [newPostImage, setNewPostImage] = useState<string | undefined>(undefined);
  const [isPosting, setIsPosting] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const alertImageRef = useRef<HTMLInputElement>(null);

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>, setter: (s: string) => void) => {
    const file = e.target.files?.[0];
    if (file) {
        const reader = new FileReader();
        reader.onloadend = () => {
            setter(reader.result as string);
        };
        reader.readAsDataURL(file);
    }
  };

  const submitPost = async () => {
    if (!newPostText || !user) return;
    setIsPosting(true);

    try {
        const analysis = await analyzeEcoPost(newPostText, newPostImage);
        
        const post: Post = {
            id: crypto.randomUUID(),
            userId: user.id,
            userName: user.name,
            userAvatar: user.avatarUrl,
            content: newPostText,
            imageUrl: newPostImage,
            timestamp: Date.now(),
            likes: [],
            comments: [],
            zone: user.locationZone,
            aiAnalysis: analysis
        };

        Store.addPost(post);
        setPosts([post, ...posts]);
        setNewPostText('');
        setNewPostImage(undefined);
        setShowPostModal(false);
    } catch (e) {
        alert("Failed to analyze post. Try again.");
    } finally {
        setIsPosting(false);
    }
  };

  // --- NGO Logic ---
  const handleNgoDocUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
        setNgoForm({ ...ngoForm, docName: e.target.files[0].name });
    }
  };

  const submitNgoRegistration = () => {
      setNgoLoading(true);
      setTimeout(() => {
          if (user) {
              const updated = { ...user, role: UserRole.NGO, verificationStatus: 'verified' as const };
              setUser(updated);
              Store.saveUser(updated);
          }
          setNgoLoading(false);
          setShowNgoModal(false);
      }, 2000);
  };

  const createAlert = () => {
      if(!user) return;
      const alert: Alert = {
          id: crypto.randomUUID(),
          ngoName: ngoForm.orgName || user.name, // Fallback if simple prompt
          ngoId: user.id,
          title: newAlertForm.title,
          description: newAlertForm.desc,
          type: newAlertForm.type as any,
          requiredCoins: parseInt(newAlertForm.coins),
          protectedCount: 0,
          imageUrl: newAlertImage || 'https://picsum.photos/400/200'
      };
      
      Store.addAlert(alert);
      setAlerts([alert, ...alerts]);
      setShowCreateAlertModal(false);
      setNewAlertForm({ title: '', desc: '', type: 'Pollution', coins: '1000' });
      setNewAlertImage(undefined);
  };

  // --- Wallet Logic ---
  const handleWithdraw = () => {
      if (!user || user.coins < 1000) return;
      setIsWithdrawing(true);
      setTimeout(() => {
          const updated = { ...user, coins: user.coins - 1000 };
          setUser(updated);
          Store.saveUser(updated);
          setIsWithdrawing(false);
          setWithdrawSuccess(true);
      }, 2000);
  };


  // --- Health Logic ---
  const saveHealthData = () => {
      if (user) {
          const updated = { 
              ...user, 
              healthData: { ...healthForm, lastUpdated: Date.now() } 
          };
          setUser(updated);
          Store.saveUser(updated);
          setShowHealth(false);
      }
  };


  if (!user) {
    return <AuthView onLogin={setUser} />;
  }

  // --- Render Views ---
  const renderContent = () => {
    switch(activeTab) {
        case 'home':
            return (
                <div className="pb-20 pt-4 px-4">
                     {/* Floating Actions */}
                    <div className="fixed bottom-24 right-6 z-30 flex flex-col space-y-3 items-end">
                        <button 
                            onClick={() => setShowScanner(true)}
                            className="bg-white dark:bg-gray-700 text-eco-dark dark:text-white w-12 h-12 rounded-full shadow-lg flex items-center justify-center text-xl transition-transform hover:scale-105"
                        >
                            <i className={ICONS.scan}></i>
                        </button>
                        <button 
                            onClick={() => setShowPostModal(true)}
                            className="bg-eco-dark text-white w-14 h-14 rounded-full shadow-xl shadow-green-900/30 flex items-center justify-center text-2xl transition-transform hover:scale-105 active:scale-95"
                        >
                            <i className={ICONS.plus}></i>
                        </button>
                    </div>

                    {posts.length === 0 ? (
                        <div className="text-center py-20 opacity-50">
                            <i className="fa-solid fa-wind text-4xl mb-4"></i>
                            <p>It's quiet here. Be the first to post!</p>
                        </div>
                    ) : (
                        posts.map(post => (
                            <FeedCard 
                                key={post.id} 
                                post={post} 
                                currentUserId={user.id} 
                                onLike={handleLike} 
                                onComment={handleComment} 
                            />
                        ))
                    )}
                </div>
            );
        case 'groups':
            // Nested View: Chat
            if (activeGroup) {
                return (
                    <div className="pb-24 pt-0 min-h-screen bg-gray-50 dark:bg-gray-900 flex flex-col">
                        <div className="bg-white dark:bg-gray-800 p-4 sticky top-14 z-20 shadow-sm flex items-center space-x-3">
                            <button onClick={() => setActiveGroup(null)} className="text-gray-500 hover:text-eco-primary">
                                <i className={ICONS.back}></i>
                            </button>
                            <img src={activeGroup.imageUrl} className="w-8 h-8 rounded-full" />
                            <div>
                                <h3 className="font-bold text-sm dark:text-white">{activeGroup.name}</h3>
                                <p className="text-xs text-gray-500">{activeGroup.memberCount} members</p>
                            </div>
                        </div>

                        <div className="flex-1 p-4 overflow-y-auto space-y-4">
                            {chatMessages.length === 0 && <p className="text-center text-gray-400 text-xs mt-10">Start the conversation!</p>}
                            {chatMessages.map(msg => (
                                <div key={msg.id} className={`flex flex-col ${msg.userId === user.id ? 'items-end' : 'items-start'}`}>
                                    <div className={`max-w-[80%] rounded-2xl px-4 py-2 text-sm shadow-sm 
                                        ${msg.isEmergency 
                                            ? 'bg-red-100 text-red-900 border border-red-300 dark:bg-red-900 dark:text-red-100' 
                                            : msg.userId === user.id 
                                                ? 'bg-eco-primary text-white rounded-tr-none' 
                                                : 'bg-white dark:bg-gray-700 dark:text-gray-200 rounded-tl-none'
                                        }`}>
                                        {msg.isEmergency && <div className="font-bold text-xs mb-1 uppercase flex items-center"><i className="fa-solid fa-triangle-exclamation mr-1"></i> Emergency</div>}
                                        {msg.text}
                                    </div>
                                    <span className="text-[10px] text-gray-400 mt-1 mx-1">
                                        {msg.userName} • {new Date(msg.timestamp).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
                                    </span>
                                </div>
                            ))}
                        </div>

                        <div className="p-3 bg-white dark:bg-gray-800 sticky bottom-20 border-t border-gray-200 dark:border-gray-700">
                             <div className={`flex items-center bg-gray-100 dark:bg-gray-700 rounded-full px-2 py-1 ${isEmergencyMsg ? 'ring-2 ring-red-500 bg-red-50 dark:bg-red-900/30' : ''}`}>
                                <button 
                                    onClick={() => setIsEmergencyMsg(!isEmergencyMsg)}
                                    className={`w-8 h-8 rounded-full flex items-center justify-center transition-colors ${isEmergencyMsg ? 'bg-red-500 text-white' : 'text-gray-400 hover:bg-gray-200'}`}
                                >
                                    <i className={ICONS.siren}></i>
                                </button>
                                <input 
                                    type="text" 
                                    value={chatInput}
                                    onChange={(e) => setChatInput(e.target.value)}
                                    placeholder={isEmergencyMsg ? "Type emergency alert..." : "Type a message..."}
                                    className="flex-1 bg-transparent px-3 py-2 text-sm outline-none text-gray-800 dark:text-white"
                                    onKeyPress={(e) => e.key === 'Enter' && sendGroupMessage()}
                                />
                                <button onClick={sendGroupMessage} className="text-eco-primary w-8 h-8 flex items-center justify-center hover:bg-eco-bg rounded-full">
                                    <i className={ICONS.send}></i>
                                </button>
                             </div>
                        </div>
                    </div>
                )
            }

            const filteredGroups = groups.filter(g => 
                g.name.toLowerCase().includes(groupSearch.toLowerCase()) || 
                g.zone.toLowerCase().includes(groupSearch.toLowerCase())
            );

            return (
                <div className="pb-20 pt-4 px-4">
                    <div className="relative mb-6">
                        <input 
                            type="text" 
                            placeholder="Search groups..." 
                            value={groupSearch}
                            onChange={(e) => setGroupSearch(e.target.value)}
                            className="w-full pl-10 pr-4 py-3 rounded-xl bg-white dark:bg-gray-800 shadow-sm border border-gray-100 dark:border-gray-700 outline-none focus:ring-2 focus:ring-eco-primary"
                        />
                        <i className={`${ICONS.search} absolute left-3 top-3.5 text-gray-400`}></i>
                    </div>

                    <div className="flex justify-between items-center mb-4">
                        <h2 className="font-bold text-lg text-gray-800 dark:text-white">Your Zone: {user.locationZone}</h2>
                        <button onClick={createLocalGroup} className="text-xs bg-eco-primary text-white px-3 py-1.5 rounded-lg font-bold shadow-md active:scale-95 transition-transform">
                            <i className={ICONS.plus}></i> Create
                        </button>
                    </div>

                    {filteredGroups.map(g => (
                        <GroupCard 
                            key={g.id} 
                            group={g} 
                            isMember={user.joinedGroups.includes(g.id)} 
                            onJoin={handleJoinGroup}
                            onOpen={openGroupChat}
                        />
                    ))}
                    
                    {filteredGroups.length === 0 && (
                        <div className="text-center py-10 text-gray-500">
                            No groups found. Create one!
                        </div>
                    )}
                </div>
            );
        case 'alerts':
            return (
                <div className="pb-20 pt-4 px-4">
                    <div className="bg-gradient-to-r from-blue-500 to-teal-400 rounded-2xl p-5 text-white mb-6 shadow-lg">
                        <h2 className="font-bold text-lg mb-1">Protector Mode</h2>
                        <p className="text-sm opacity-90 mb-3">Watch ads to fund environmental protection.</p>
                        <div className="flex items-center space-x-2 text-sm font-bold bg-white/20 p-2 rounded-lg inline-block">
                             <i className={ICONS.coin}></i>
                             <span>Earn +2 Coins per ad</span>
                        </div>
                    </div>

                    {user.role === UserRole.NGO && (
                        <button 
                            onClick={() => setShowCreateAlertModal(true)}
                            className="w-full bg-white dark:bg-gray-800 border-2 border-dashed border-gray-300 dark:border-gray-600 rounded-2xl p-4 mb-6 flex items-center justify-center text-gray-500 hover:border-eco-primary hover:text-eco-primary transition-colors"
                        >
                            <i className="fa-solid fa-plus-circle text-2xl mr-2"></i>
                            <span className="font-bold">Create New Alert</span>
                        </button>
                    )}

                    {alerts.map(a => <AlertCard key={a.id} alert={a} onProtect={startProtection} currentUserId={user.id} />)}
                </div>
            );
        case 'profile':
            return (
                <div className="pb-20 pt-4 px-4">
                    <div className="flex flex-col items-center mb-8">
                        <div className="relative">
                            <img src={user.avatarUrl} className="w-24 h-24 rounded-full border-4 border-white dark:border-gray-800 shadow-lg bg-gray-100" alt="Profile" />
                            {user.role === UserRole.NGO && (
                                <div className="absolute top-0 right-0 bg-blue-500 text-white p-1 rounded-full w-6 h-6 flex items-center justify-center text-xs border-2 border-white">
                                    <i className={ICONS.check}></i>
                                </div>
                            )}
                        </div>
                        <h2 className="text-xl font-bold mt-3 text-gray-800 dark:text-white flex items-center">
                            {user.name}
                            {user.role === UserRole.NGO && <span className="ml-2 text-xs bg-blue-100 text-blue-800 px-2 py-0.5 rounded-full">NGO</span>}
                        </h2>
                        <p className="text-gray-500 dark:text-gray-400 text-sm">{user.bio}</p>
                    </div>

                    <div className="grid grid-cols-2 gap-4 mb-6">
                        <div onClick={() => setShowWallet(true)} className="bg-white dark:bg-gray-800 p-4 rounded-2xl shadow-sm text-center active:scale-95 transition-transform cursor-pointer">
                            <div className="text-2xl font-bold text-eco-primary mb-1">{user.coins}</div>
                            <div className="text-xs text-gray-500 dark:text-gray-400 uppercase tracking-wide flex items-center justify-center">
                                Eco Coins <i className="fa-solid fa-chevron-right ml-1 text-[10px]"></i>
                            </div>
                        </div>
                        <div className="bg-white dark:bg-gray-800 p-4 rounded-2xl shadow-sm text-center">
                            <div className="text-2xl font-bold text-blue-500 mb-1">{user.carbonSaved}kg</div>
                            <div className="text-xs text-gray-500 dark:text-gray-400 uppercase tracking-wide">CO2 Saved</div>
                        </div>
                    </div>

                    {/* Health Tracker */}
                    <div className="bg-white dark:bg-gray-800 rounded-2xl p-4 shadow-sm mb-4">
                        <button onClick={() => setShowHealth(!showHealth)} className="w-full flex justify-between items-center">
                            <div className="flex items-center space-x-3">
                                <i className="fa-solid fa-heart-pulse text-red-500 text-xl"></i>
                                <div className="text-left">
                                    <h3 className="font-bold text-gray-800 dark:text-white">Health Stats</h3>
                                    <p className="text-xs text-gray-500">Track your personal wellness</p>
                                </div>
                            </div>
                            <i className={`fa-solid fa-chevron-${showHealth ? 'up' : 'down'} text-gray-400`}></i>
                        </button>
                        
                        {showHealth && (
                            <div className="mt-4 pt-4 border-t border-gray-100 dark:border-gray-700 space-y-3">
                                <div className="grid grid-cols-2 gap-3">
                                    <div>
                                        <label className="text-xs text-gray-500 dark:text-gray-400 block mb-1">Height (cm)</label>
                                        <input 
                                            type="number" 
                                            value={healthForm.height}
                                            onChange={(e) => setHealthForm({...healthForm, height: e.target.value})}
                                            className="w-full bg-gray-50 dark:bg-gray-900 rounded-lg p-2 text-sm border border-gray-200 dark:border-gray-700 dark:text-white"
                                        />
                                    </div>
                                    <div>
                                        <label className="text-xs text-gray-500 dark:text-gray-400 block mb-1">Weight (kg)</label>
                                        <input 
                                            type="number" 
                                            value={healthForm.weight}
                                            onChange={(e) => setHealthForm({...healthForm, weight: e.target.value})}
                                            className="w-full bg-gray-50 dark:bg-gray-900 rounded-lg p-2 text-sm border border-gray-200 dark:border-gray-700 dark:text-white"
                                        />
                                    </div>
                                </div>
                                <div>
                                    <label className="text-xs text-gray-500 dark:text-gray-400 block mb-1">Status</label>
                                    <input 
                                        type="text" 
                                        placeholder="e.g. Healthy, Recovering..."
                                        value={healthForm.status}
                                        onChange={(e) => setHealthForm({...healthForm, status: e.target.value})}
                                        className="w-full bg-gray-50 dark:bg-gray-900 rounded-lg p-2 text-sm border border-gray-200 dark:border-gray-700 dark:text-white"
                                    />
                                </div>
                                <button onClick={saveHealthData} className="w-full bg-eco-accent/20 text-eco-dark dark:text-eco-accent py-2 rounded-lg text-sm font-bold">
                                    Update Stats
                                </button>
                            </div>
                        )}
                    </div>

                    {/* NGO Registration Button */}
                    {user.role !== UserRole.NGO && (
                        <button 
                            onClick={() => setShowNgoModal(true)}
                            className="w-full bg-gradient-to-r from-blue-600 to-blue-500 text-white p-4 rounded-2xl shadow-lg shadow-blue-500/30 mb-6 flex items-center justify-between"
                        >
                            <div className="flex items-center space-x-3">
                                <div className="bg-white/20 w-10 h-10 rounded-full flex items-center justify-center">
                                    <i className="fa-solid fa-building-ngo"></i>
                                </div>
                                <div className="text-left">
                                    <h3 className="font-bold">Register as NGO</h3>
                                    <p className="text-xs opacity-90">Post alerts & get funding</p>
                                </div>
                            </div>
                            <i className="fa-solid fa-chevron-right opacity-80"></i>
                        </button>
                    )}

                    <div className="bg-white dark:bg-gray-800 rounded-2xl overflow-hidden shadow-sm mb-6">
                         <button onClick={toggleTheme} className="w-full flex items-center justify-between p-4 border-b border-gray-100 dark:border-gray-700">
                            <span className="font-medium text-gray-700 dark:text-gray-200">Dark Mode</span>
                            <div className={`w-12 h-6 rounded-full p-1 transition-colors ${theme === 'dark' ? 'bg-eco-primary' : 'bg-gray-300'}`}>
                                <div className={`bg-white w-4 h-4 rounded-full shadow-md transform transition-transform ${theme === 'dark' ? 'translate-x-6' : ''}`}></div>
                            </div>
                         </button>
                         <button onClick={() => { Store.logoutUser(); setUser(null); }} className="w-full flex items-center justify-between p-4 text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors">
                            <span className="font-medium">Log Out</span>
                            <i className="fa-solid fa-arrow-right-from-bracket"></i>
                         </button>
                    </div>
                </div>
            );
        default: return null;
    }
  };

  return (
    <div className="min-h-screen bg-eco-bg dark:bg-gray-900 transition-colors duration-300 font-sans">
      {adActive && <AdOverlay onComplete={completeAd} />}
      {showScanner && <ScannerOverlay onClose={() => setShowScanner(false)} />}
      
      <Header user={user} onOpenWallet={() => setShowWallet(true)} />
      
      <main className="max-w-md mx-auto min-h-screen relative">
         {renderContent()}
      </main>

      {!activeGroup && <BottomNav activeTab={activeTab} setTab={setActiveTab} />}

      {/* Post Modal Overlay */}
      {showPostModal && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-end sm:items-center justify-center p-4">
            <div className="bg-white dark:bg-gray-800 w-full max-w-lg rounded-3xl p-6 shadow-2xl">
                <div className="flex justify-between items-center mb-4">
                    <h3 className="font-bold text-lg dark:text-white">Post Concern / Idea</h3>
                    <button onClick={() => setShowPostModal(false)} className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-200">
                        <i className="fa-solid fa-times text-xl"></i>
                    </button>
                </div>
                
                <textarea
                    className="w-full bg-gray-50 dark:bg-gray-700 rounded-xl p-4 mb-4 text-gray-800 dark:text-white outline-none focus:ring-2 focus:ring-eco-primary/50 resize-none h-32"
                    placeholder="What's happening?"
                    value={newPostText}
                    onChange={(e) => setNewPostText(e.target.value)}
                />

                {newPostImage && (
                    <div className="relative mb-4">
                        <img src={newPostImage} alt="Preview" className="h-32 rounded-lg object-cover" />
                        <button onClick={() => setNewPostImage(undefined)} className="absolute top-1 right-1 bg-black/50 text-white rounded-full p-1 w-6 h-6 flex items-center justify-center text-xs">
                            <i className="fa-solid fa-times"></i>
                        </button>
                    </div>
                )}

                <div className="flex items-center justify-between">
                    <button onClick={() => fileInputRef.current?.click()} className="text-eco-primary font-medium flex items-center space-x-2 px-3 py-2 rounded-lg hover:bg-eco-bg dark:hover:bg-gray-700 transition-colors">
                        <i className="fa-solid fa-camera"></i>
                        <span>Add Photo</span>
                    </button>
                    <input type="file" ref={fileInputRef} onChange={(e) => handleImageUpload(e, setNewPostImage)} accept="image/*" className="hidden" />

                    <button 
                        onClick={submitPost}
                        disabled={isPosting || !newPostText}
                        className={`px-6 py-2 rounded-xl font-bold text-white transition-all ${isPosting || !newPostText ? 'bg-gray-300 dark:bg-gray-600' : 'bg-eco-primary hover:bg-eco-secondary'}`}
                    >
                        {isPosting ? <i className={ICONS.spinner}></i> : 'Post'}
                    </button>
                </div>
            </div>
        </div>
      )}

      {/* NGO Registration Modal */}
      {showNgoModal && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4">
            <div className="bg-white dark:bg-gray-800 w-full max-w-lg rounded-3xl p-6 shadow-2xl">
                 <h3 className="font-bold text-xl mb-4 text-gray-800 dark:text-white">Register Organization</h3>
                 <p className="text-sm text-gray-500 mb-6">Verify your identity to post alerts and receive community protection funding.</p>
                 
                 <div className="space-y-4 mb-6">
                    <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Organization Name</label>
                        <input 
                            type="text" 
                            className="w-full p-3 rounded-xl border border-gray-200 dark:border-gray-700 dark:bg-gray-900 dark:text-white"
                            value={ngoForm.orgName}
                            onChange={e => setNgoForm({...ngoForm, orgName: e.target.value})}
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Identity Proof (PDF/JPG)</label>
                        <div 
                            onClick={() => ngoDocRef.current?.click()}
                            className="border-2 border-dashed border-gray-300 dark:border-gray-600 rounded-xl p-6 text-center text-gray-500 cursor-pointer hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors"
                        >
                            {ngoForm.docName ? (
                                <div className="text-eco-primary font-bold flex items-center justify-center">
                                    <i className="fa-solid fa-file-check mr-2"></i>
                                    {ngoForm.docName}
                                </div>
                            ) : (
                                <>
                                    <i className="fa-solid fa-cloud-arrow-up text-2xl mb-2"></i>
                                    <p className="text-xs">Tap to upload document</p>
                                </>
                            )}
                            <input type="file" ref={ngoDocRef} onChange={handleNgoDocUpload} className="hidden" />
                        </div>
                    </div>
                 </div>

                 <div className="flex gap-3">
                     <button onClick={() => setShowNgoModal(false)} className="flex-1 py-3 bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-white rounded-xl font-bold">Cancel</button>
                     <button 
                        onClick={submitNgoRegistration}
                        disabled={ngoLoading || !ngoForm.orgName} 
                        className="flex-1 py-3 bg-blue-600 text-white rounded-xl font-bold flex justify-center items-center disabled:opacity-50"
                    >
                         {ngoLoading ? <i className={ICONS.spinner}></i> : "Submit for Verification"}
                     </button>
                 </div>
            </div>
        </div>
      )}

      {/* Create Alert Modal (NGO Only) */}
      {showCreateAlertModal && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4">
             <div className="bg-white dark:bg-gray-800 w-full max-w-lg rounded-3xl p-6 shadow-2xl h-[80vh] overflow-y-auto">
                <div className="flex justify-between items-center mb-4">
                    <h3 className="font-bold text-xl dark:text-white">Create Protection Alert</h3>
                    <button onClick={() => setShowCreateAlertModal(false)}><i className="fa-solid fa-times text-gray-400"></i></button>
                </div>
                
                <div className="space-y-4">
                    <input 
                        type="text" 
                        placeholder="Alert Title (e.g. Save River Yamuna)"
                        className="w-full p-3 rounded-xl border dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                        value={newAlertForm.title}
                        onChange={e => setNewAlertForm({...newAlertForm, title: e.target.value})}
                    />
                    <textarea 
                        placeholder="Description of the issue..."
                        className="w-full p-3 rounded-xl border dark:bg-gray-700 dark:border-gray-600 dark:text-white h-24"
                        value={newAlertForm.desc}
                        onChange={e => setNewAlertForm({...newAlertForm, desc: e.target.value})}
                    />
                    
                    <div className="grid grid-cols-2 gap-3">
                        <div>
                             <label className="block text-xs font-bold text-gray-500 mb-1">Type</label>
                             <select 
                                className="w-full p-3 rounded-xl border dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                                value={newAlertForm.type}
                                onChange={e => setNewAlertForm({...newAlertForm, type: e.target.value})}
                             >
                                 <option value="Pollution">Pollution</option>
                                 <option value="Wildlife">Wildlife</option>
                                 <option value="Climate">Climate</option>
                                 <option value="Deforestation">Deforestation</option>
                             </select>
                        </div>
                        <div>
                             <label className="block text-xs font-bold text-gray-500 mb-1">Target Coins</label>
                             <input 
                                type="number" 
                                className="w-full p-3 rounded-xl border dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                                value={newAlertForm.coins}
                                onChange={e => setNewAlertForm({...newAlertForm, coins: e.target.value})}
                             />
                        </div>
                    </div>

                    <div onClick={() => alertImageRef.current?.click()} className="border-2 border-dashed border-gray-300 dark:border-gray-600 rounded-xl h-32 flex items-center justify-center cursor-pointer overflow-hidden relative">
                         {newAlertImage ? (
                             <img src={newAlertImage} className="w-full h-full object-cover" />
                         ) : (
                             <div className="text-center text-gray-400">
                                 <i className="fa-solid fa-image text-2xl"></i>
                                 <p className="text-xs">Add Cover Image</p>
                             </div>
                         )}
                         <input type="file" ref={alertImageRef} onChange={(e) => handleImageUpload(e, setNewAlertImage)} className="hidden" accept="image/*"/>
                    </div>

                    <button 
                        onClick={createAlert}
                        disabled={!newAlertForm.title || !newAlertForm.desc}
                        className="w-full py-3 bg-eco-primary text-white rounded-xl font-bold hover:bg-eco-secondary disabled:opacity-50"
                    >
                        Publish Alert
                    </button>
                </div>
             </div>
        </div>
      )}

      {/* Wallet Modal */}
      {showWallet && (
          <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4">
              <div className="bg-white dark:bg-gray-800 w-full sm:max-w-md rounded-t-3xl sm:rounded-3xl p-6 shadow-2xl animate-float">
                  <div className="flex justify-between items-center mb-6">
                      <h3 className="font-bold text-xl dark:text-white">Eco Wallet</h3>
                      <button onClick={() => { setShowWallet(false); setWithdrawSuccess(false); }} className="bg-gray-100 dark:bg-gray-700 p-2 rounded-full w-8 h-8 flex items-center justify-center">
                          <i className="fa-solid fa-times text-gray-500"></i>
                      </button>
                  </div>

                  {!withdrawSuccess ? (
                      <>
                        <div className="bg-gradient-to-br from-yellow-400 to-orange-500 p-6 rounded-2xl text-white shadow-lg mb-6 relative overflow-hidden">
                            <div className="relative z-10">
                                <p className="text-sm opacity-90 mb-1">Available Balance</p>
                                <h2 className="text-4xl font-bold mb-4">{user?.coins} <span className="text-lg opacity-80">Coins</span></h2>
                                <div className="flex justify-between items-end">
                                    <div className="text-sm font-medium bg-black/20 px-2 py-1 rounded">
                                        ≈ ₹ {(user!.coins / 10).toFixed(2)} INR
                                    </div>
                                    <i className="fa-solid fa-wallet text-5xl opacity-20 absolute right-4 bottom-4"></i>
                                </div>
                            </div>
                        </div>

                        <div className="mb-6">
                            <div className="flex justify-between text-sm mb-2 text-gray-600 dark:text-gray-300">
                                <span>Progress to withdraw</span>
                                <span className={user!.coins >= 1000 ? "text-green-500 font-bold" : ""}>{user!.coins} / 1000</span>
                            </div>
                            <div className="w-full bg-gray-200 dark:bg-gray-700 h-3 rounded-full overflow-hidden">
                                <div 
                                    className={`h-full rounded-full transition-all duration-500 ${user!.coins >= 1000 ? 'bg-green-500' : 'bg-yellow-400'}`} 
                                    style={{ width: `${Math.min(100, (user!.coins / 1000) * 100)}%` }}
                                ></div>
                            </div>
                            <p className="text-xs text-gray-400 mt-2">Minimum withdrawal: 1000 Coins = ₹100 INR</p>
                        </div>

                        <div className="space-y-3">
                            <button 
                                onClick={handleWithdraw}
                                disabled={user!.coins < 1000 || isWithdrawing}
                                className={`w-full py-4 rounded-xl font-bold text-lg flex items-center justify-center space-x-2 transition-all ${
                                    user!.coins >= 1000 
                                    ? 'bg-eco-primary text-white hover:bg-eco-secondary shadow-lg shadow-green-500/30' 
                                    : 'bg-gray-200 dark:bg-gray-700 text-gray-400 cursor-not-allowed'
                                }`}
                            >
                                {isWithdrawing ? <i className={ICONS.spinner}></i> : (
                                    <>
                                        <span>Withdraw Funds</span>
                                        <i className="fa-solid fa-arrow-right"></i>
                                    </>
                                )}
                            </button>
                            
                            {/* Mock Marketplace Button */}
                            <button disabled className="w-full py-3 rounded-xl font-bold text-gray-400 bg-gray-100 dark:bg-gray-700/50 border border-dashed border-gray-300 dark:border-gray-600 flex items-center justify-center space-x-2">
                                <i className={ICONS.store}></i>
                                <span>Redeem in Marketplace (Coming Soon)</span>
                            </button>
                        </div>
                      </>
                  ) : (
                      <div className="text-center py-8">
                          <div className="w-20 h-20 bg-green-100 text-green-500 rounded-full flex items-center justify-center mx-auto mb-4 text-4xl">
                              <i className="fa-solid fa-check"></i>
                          </div>
                          <h3 className="text-2xl font-bold text-gray-800 dark:text-white mb-2">Request Sent!</h3>
                          <p className="text-gray-500 mb-6">Your withdrawal of ₹100 is being processed. It will reflect in your bank account within 24 hours.</p>
                          <button onClick={() => setShowWallet(false)} className="w-full py-3 bg-gray-100 dark:bg-gray-700 rounded-xl font-bold text-gray-700 dark:text-white">Close</button>
                      </div>
                  )}
              </div>
          </div>
      )}

    </div>
  );
};

export default App;
