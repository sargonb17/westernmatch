
import React, { useState, useEffect, useRef } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { 
  X, Heart, Star, Undo2, MessageSquare, ChevronLeft, 
  Send, Sparkles, Flame, ShieldCheck, GraduationCap, 
  MapPin, Bell, Camera, UserCheck, Search, Settings, 
  LogOut, Check, ArrowRight, Mail, Scan, Smartphone,
  Info, Lock, Zap, ShieldAlert, Flag, UserX, AlertTriangle,
  Edit3, Save
} from 'lucide-react';
import SwipeCard from './components/SwipeCard';
import BottomNav from './components/BottomNav';
import { Profile, ViewState, Match, Message } from './types';
import { generateIcebreaker } from './services/geminiService';

const MOCK_PROFILES: Profile[] = [
  {
    id: '1',
    name: 'Chloe',
    age: 20,
    major: 'Health Sciences',
    year: 'Junior',
    bio: 'Caught between studying at Weldon and grabbing a bagel at The Spoke. Looking for a workout buddy or someone to hit Richmond Row with!',
    photos: ['https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&q=80&w=600&h=800'],
    interests: ['Fitness', 'Brunch', 'Networking'],
    university: 'Western University'
  },
  {
    id: '2',
    name: 'Jordan',
    age: 21,
    major: 'Ivey Business',
    year: 'Senior',
    bio: 'HBS cases by day, Rick McGhie by night. I promise I don\'t wear my Ivey sweater 24/7 (just most of the time).',
    photos: ['https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&q=80&w=600&h=800'],
    interests: ['Stocks', 'Golf', 'Sushi'],
    university: 'Western University'
  },
  {
    id: '3',
    name: 'Liam',
    age: 19,
    major: 'Software Engineering',
    year: 'Sophomore',
    bio: 'Spend most of my time in the SEB computer labs. Send me your @uwo.ca email so I know it\'s real.',
    photos: ['https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&q=80&w=600&h=800'],
    interests: ['Gaming', 'Tech', 'Music'],
    university: 'Western University'
  },
  {
    id: '4',
    name: 'Maya',
    age: 22,
    major: 'Media Studies',
    year: 'Senior',
    bio: 'Usually found at the UCC or tanning at Concrete Beach when it\'s actually warm. Let\'s explore London together!',
    photos: ['https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&q=80&w=600&h=800'],
    interests: ['Photography', 'Travel', 'Art'],
    university: 'Western University'
  }
];

const REPORT_REASONS = [
  "Inappropriate Photos",
  "Harassment or Bullying",
  "Spam or Fake Account",
  "Solicitation",
  "Underage",
  "Other"
];

const YEAR_OPTIONS = ["Freshman", "Sophomore", "Junior", "Senior", "Master's", "PhD", "Alumni"];

const App: React.FC = () => {
  const [profiles, setProfiles] = useState<Profile[]>(() => {
    const saved = localStorage.getItem('wm_profiles');
    return saved ? JSON.parse(saved) : MOCK_PROFILES;
  });
  const [matches, setMatches] = useState<Match[]>(() => {
    const saved = localStorage.getItem('wm_matches');
    return saved ? JSON.parse(saved) : [];
  });
  const [myProfileData, setMyProfileData] = useState(() => {
    const saved = localStorage.getItem('wm_my_profile');
    return saved ? JSON.parse(saved) : { 
      name: '', 
      major: '', 
      age: 21, 
      email: '', 
      interests: '', 
      bio: 'Just another Mustang ready for some fun!',
      year: 'Junior'
    };
  });
  
  const [onboardingStep, setOnboardingStep] = useState<
    'welcome' | 'email' | 'verify_email' | 'setup_profile' | 'face_scan' | 'permissions' | 'final_check' | 'complete'
  >(() => {
    const isDone = localStorage.getItem('wm_onboarding_done') === 'true';
    return isDone ? 'complete' : 'welcome';
  });

  const [view, setView] = useState<ViewState>('swipe');
  const [selectedMatch, setSelectedMatch] = useState<Match | null>(null);
  const [showMatchOverlay, setShowMatchOverlay] = useState<Profile | null>(null);
  const [detailedProfile, setDetailedProfile] = useState<Profile | null>(null);
  const [messageInput, setMessageInput] = useState('');
  const [icebreaker, setIcebreaker] = useState<string | null>(null);
  const [isGeneratingIcebreaker, setIsGeneratingIcebreaker] = useState(false);
  const [permissionDialog, setPermissionDialog] = useState<'location' | 'camera' | 'notifications' | null>(null);
  
  // Safety/Reporting State
  const [showSafetyOptions, setShowSafetyOptions] = useState(false);
  const [reportStep, setReportStep] = useState<'menu' | 'reasons' | 'success'>('menu');
  const [selectedReason, setSelectedReason] = useState<string | null>(null);

  // Edit Profile State
  const [isEditingProfile, setIsEditingProfile] = useState(false);
  const [tempProfileData, setTempProfileData] = useState(myProfileData);
  
  const videoRef = useRef<HTMLVideoElement>(null);
  const [isScanning, setIsScanning] = useState(false);
  const [scanProgress, setScanProgress] = useState(0);

  useEffect(() => {
    localStorage.setItem('wm_profiles', JSON.stringify(profiles));
    localStorage.setItem('wm_matches', JSON.stringify(matches));
    localStorage.setItem('wm_my_profile', JSON.stringify(myProfileData));
  }, [profiles, matches, myProfileData]);

  useEffect(() => {
    if (onboardingStep === 'face_scan') {
      const setupCamera = async () => {
        try {
          const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'user' } });
          if (videoRef.current) videoRef.current.srcObject = stream;
        } catch (err) { console.error(err); }
      };
      setupCamera();
    }
  }, [onboardingStep]);

  useEffect(() => {
    if (onboardingStep === 'final_check') {
      const timer = setTimeout(() => {
        setOnboardingStep('complete');
        localStorage.setItem('wm_onboarding_done', 'true');
      }, 3500);
      return () => clearTimeout(timer);
    }
  }, [onboardingStep]);

  const MY_PROFILE: Profile = {
    id: 'me',
    name: myProfileData.name || 'Mustang',
    age: myProfileData.age,
    major: myProfileData.major || 'Unknown Major',
    year: myProfileData.year || 'Junior',
    bio: myProfileData.bio || `Western student. ${myProfileData.major}. Spoke Bagel Enthusiast.`,
    photos: ['https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?auto=format&fit=crop&q=80&w=600&h=800'],
    interests: myProfileData.interests ? myProfileData.interests.split(',').map((i: string) => i.trim()).filter((i: string) => i) : ['Campus Life', 'UWO Pride', 'Weldon Library'],
    university: 'Western University'
  };

  const nextStep = () => {
    const sequence: any = {
      'welcome': 'email', 'email': 'verify_email', 'verify_email': 'setup_profile',
      'setup_profile': 'face_scan', 'face_scan': 'permissions', 'permissions': 'final_check'
    };
    setOnboardingStep(sequence[onboardingStep]);
  };

  const startFaceScan = () => {
    setIsScanning(true);
    let progress = 0;
    const interval = setInterval(() => {
      progress += 2;
      setScanProgress(progress);
      if (progress >= 100) {
        clearInterval(interval);
        setTimeout(nextStep, 600);
      }
    }, 40);
  };

  const handleSwipe = (direction: 'left' | 'right') => {
    const swipedProfile = profiles[profiles.length - 1];
    if (!swipedProfile) return;
    setProfiles(prev => prev.slice(0, -1));
    if (direction === 'right' && Math.random() > 0.4) {
      const newMatch: Match = {
        id: `match-${swipedProfile.id}-${Date.now()}`,
        profile: swipedProfile,
        timestamp: Date.now(),
        messages: []
      };
      setMatches(prev => [newMatch, ...prev]);
      setShowMatchOverlay(swipedProfile);
    }
  };

  const handleBlockProfile = (profileId: string) => {
    setProfiles(prev => prev.filter(p => p.id !== profileId));
    setMatches(prev => prev.filter(m => m.profile.id !== profileId));
    setDetailedProfile(null);
    setShowSafetyOptions(false);
    setReportStep('menu');
    if (selectedMatch?.profile.id === profileId) {
      setSelectedMatch(null);
      setView('matches');
    }
    alert("User blocked and removed from WesternMatch.");
  };

  const handleReportProfile = () => {
    setReportStep('success');
    setTimeout(() => {
      handleBlockProfile(detailedProfile!.id);
    }, 2000);
  };

  const handleSaveProfile = () => {
    setMyProfileData(tempProfileData);
    setIsEditingProfile(false);
  };

  const getIcebreaker = async (matchProfile: Profile) => {
    setIsGeneratingIcebreaker(true);
    try {
      const result = await generateIcebreaker(MY_PROFILE, matchProfile);
      setIcebreaker(result);
    } catch (e) { console.error(e); } finally { setIsGeneratingIcebreaker(false); }
  };

  const handleSendMessage = () => {
    if (!messageInput.trim() || !selectedMatch) return;
    const msg: Message = { id: Date.now().toString(), senderId: 'me', text: messageInput, timestamp: Date.now() };
    const updated = matches.map(m => m.id === selectedMatch.id ? { ...m, messages: [...m.messages, msg], lastMessage: messageInput, timestamp: Date.now() } : m);
    setMatches(updated);
    setSelectedMatch(prev => prev ? { ...prev, messages: [...prev.messages, msg] } : null);
    setMessageInput('');
    setTimeout(() => {
      const reply: Message = { id: (Date.now() + 1).toString(), senderId: selectedMatch.profile.id, text: "Hey! That's awesome. Catch you at UCC soon?", timestamp: Date.now() };
      setMatches(prev => prev.map(m => m.id === selectedMatch.id ? { ...m, messages: [...m.messages, reply], lastMessage: reply.text, timestamp: Date.now() } : m));
      setSelectedMatch(prev => prev ? { ...prev, messages: [...prev.messages, reply] } : null);
    }, 1800);
  };

  // --- Render Components ---

  const OnboardingHeader = ({ title, subtitle }: { title: string, subtitle: string }) => (
    <div className="mb-10 mt-12">
      <h2 className="text-4xl font-black text-[#1c1c1e] tracking-tight leading-none mb-3">{title}</h2>
      <p className="text-[#8e8e93] font-medium leading-relaxed">{subtitle}</p>
    </div>
  );

  const OnboardingButton = ({ text, onClick, disabled = false, loading = false }: any) => (
    <button 
      disabled={disabled || loading}
      onClick={onClick}
      className={`w-full py-4.5 rounded-2xl font-black text-lg transition-all active:scale-[0.97] flex items-center justify-center gap-2 shadow-lg ${
        disabled ? 'bg-gray-100 text-gray-400' : 'purple-gradient text-white shadow-purple-200'
      }`}
    >
      {loading ? <div className="w-6 h-6 border-3 border-white/30 border-t-white rounded-full animate-spin" /> : text}
    </button>
  );

  if (onboardingStep === 'welcome') {
    return (
      <div className="flex flex-col h-screen max-w-md mx-auto bg-white overflow-hidden relative">
        <div className="absolute inset-0 purple-gradient-mesh opacity-10" />
        <div className="flex-1 flex flex-col items-center justify-center p-10 z-10">
          <motion.div 
            initial={{ scale: 0.8, opacity: 0 }} 
            animate={{ scale: 1, opacity: 1 }} 
            className="w-28 h-28 rounded-[2.5rem] purple-gradient flex items-center justify-center mb-10 shadow-2xl shadow-purple-200 animate-float"
          >
            <Flame className="text-white w-14 h-14 fill-current" />
          </motion.div>
          <motion.h1 
            initial={{ y: 20, opacity: 0 }} 
            animate={{ y: 0, opacity: 1 }} 
            transition={{ delay: 0.2 }}
            className="text-6xl font-[900] text-[#4F2683] italic tracking-tighter mb-4"
          >
            WesternMatch
          </motion.h1 >
          <motion.p 
            initial={{ y: 20, opacity: 0 }} 
            animate={{ y: 0, opacity: 1 }} 
            transition={{ delay: 0.3 }}
            className="text-[#8e8e93] font-black text-xs uppercase tracking-[0.4em]"
          >
            The Mustang Exclusive
          </motion.p>
        </div>
        <div className="p-10 z-10 w-full space-y-4">
          <OnboardingButton text="GET STARTED" onClick={nextStep} />
          <p className="text-[11px] text-[#8e8e93] text-center font-medium leading-relaxed px-4">
            By continuing you agree to the Mustang Community Guidelines. Must verify <span className="text-[#4F2683] font-bold">@uwo.ca</span> identity.
          </p>
        </div>
      </div>
    );
  }

  if (onboardingStep === 'email') {
    return (
      <div className="flex flex-col h-screen max-w-md mx-auto bg-white p-8">
        <OnboardingHeader title="Mustang Mail" subtitle="Enter your official university email to secure your account." />
        <div className="relative mb-auto mt-4 group">
          <Mail className="absolute left-0 top-1/2 -translate-y-1/2 text-[#4F2683] w-6 h-6 transition-transform group-focus-within:scale-110" />
          <input 
            autoFocus
            type="email" 
            placeholder="username@uwo.ca" 
            value={myProfileData.email}
            onChange={(e) => setMyProfileData({ ...myProfileData, email: e.target.value })}
            className="w-full pl-10 border-b-2 border-gray-100 focus:border-[#4F2683] py-5 outline-none text-2xl font-black text-[#1c1c1e] transition-all placeholder:text-gray-200"
          />
        </div>
        <div className="pb-10">
          <OnboardingButton 
            text="VERIFY EMAIL" 
            onClick={nextStep} 
            disabled={!myProfileData.email.toLowerCase().endsWith('@uwo.ca')}
          />
        </div>
      </div>
    );
  }

  if (onboardingStep === 'verify_email') {
    return (
      <div className="flex flex-col h-screen max-w-md mx-auto bg-white p-8">
        <OnboardingHeader title="Check Weldon?" subtitle="Just kidding, check your inbox. We sent a 6-digit code to your UWO email." />
        <div className="flex justify-between items-center mb-auto mt-8">
          {[1,2,3,4,5,6].map(i => (
            <input 
              key={i} 
              type="tel" 
              maxLength={1} 
              className="w-12 h-16 bg-[#F2F2F7] rounded-2xl text-center text-3xl font-black text-[#4F2683] focus:ring-2 focus:ring-[#4F2683]/20 outline-none transition-all" 
              defaultValue={Math.floor(Math.random() * 9)}
            />
          ))}
        </div>
        <div className="pb-10">
          <OnboardingButton text="CONTINUE" onClick={nextStep} />
          <button className="w-full text-center mt-6 text-[#4F2683] font-black text-xs uppercase tracking-widest">Resend Code</button>
        </div>
      </div>
    );
  }

  if (onboardingStep === 'setup_profile') {
    return (
      <div className="flex flex-col h-screen max-w-md mx-auto bg-white p-8 overflow-y-auto hide-scrollbar">
        <OnboardingHeader title="Mustang Bio" subtitle="Tell the campus a little about yourself. Make it count." />
        <div className="space-y-8 mb-10">
          <div className="space-y-2 group">
            <label className="text-[10px] font-black text-[#8e8e93] uppercase tracking-[0.2em]">Name</label>
            <input type="text" placeholder="Alex" value={myProfileData.name} onChange={(e) => setMyProfileData({ ...myProfileData, name: e.target.value })} className="w-full border-b-2 border-gray-100 focus:border-[#4F2683] py-3 outline-none font-bold text-xl transition-all" />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2 group">
              <label className="text-[10px] font-black text-[#8e8e93] uppercase tracking-[0.2em]">Age</label>
              <input type="number" placeholder="21" value={myProfileData.age} onChange={(e) => setMyProfileData({ ...myProfileData, age: parseInt(e.target.value) || 21 })} className="w-full border-b-2 border-gray-100 focus:border-[#4F2683] py-3 outline-none font-bold text-xl transition-all" />
            </div>
            <div className="space-y-2 group">
              <label className="text-[10px] font-black text-[#8e8e93] uppercase tracking-[0.2em]">Year</label>
              <select 
                value={myProfileData.year} 
                onChange={(e) => setMyProfileData({ ...myProfileData, year: e.target.value })} 
                className="w-full border-b-2 border-gray-100 focus:border-[#4F2683] py-3 outline-none font-bold text-xl transition-all bg-transparent"
              >
                {YEAR_OPTIONS.map(y => <option key={y} value={y}>{y}</option>)}
              </select>
            </div>
          </div>
          <div className="space-y-2 group">
            <label className="text-[10px] font-black text-[#8e8e93] uppercase tracking-[0.2em]">Academic Major</label>
            <input type="text" placeholder="e.g. Media Studies" value={myProfileData.major} onChange={(e) => setMyProfileData({ ...myProfileData, major: e.target.value })} className="w-full border-b-2 border-gray-100 focus:border-[#4F2683] py-3 outline-none font-bold text-xl transition-all" />
          </div>
          <div className="space-y-2 group">
            <label className="text-[10px] font-black text-[#8e8e93] uppercase tracking-[0.2em]">Interests (comma separated)</label>
            <input type="text" placeholder="e.g. The Spoke, Fitness, Art" value={myProfileData.interests} onChange={(e) => setMyProfileData({ ...myProfileData, interests: e.target.value })} className="w-full border-b-2 border-gray-100 focus:border-[#4F2683] py-3 outline-none font-bold text-xl transition-all" />
          </div>
          <div className="space-y-2 group">
            <label className="text-[10px] font-black text-[#8e8e93] uppercase tracking-[0.2em]">Bio</label>
            <textarea 
              placeholder="Tell us something fun..." 
              value={myProfileData.bio} 
              onChange={(e) => setMyProfileData({ ...myProfileData, bio: e.target.value })} 
              className="w-full border-b-2 border-gray-100 focus:border-[#4F2683] py-3 outline-none font-bold text-lg transition-all min-h-[100px] resize-none" 
            />
          </div>
        </div>
        <div className="mt-auto pb-10">
          <OnboardingButton text="NEXT" onClick={nextStep} disabled={!myProfileData.name || !myProfileData.major} />
        </div>
      </div>
    );
  }

  if (onboardingStep === 'face_scan') {
    return (
      <div className="flex flex-col h-screen max-w-md mx-auto bg-black p-10 justify-between text-center">
        <div className="mt-12">
          <h2 className="text-3xl font-[900] text-white italic tracking-tight mb-2">Authenticity Check</h2>
          <p className="text-gray-500 text-xs font-black uppercase tracking-[0.2em]">Face Verification Scan</p>
        </div>
        
        <div className="relative w-72 h-72 mx-auto rounded-[3.5rem] overflow-hidden border-4 border-white/5 shadow-[0_0_50px_rgba(79,38,131,0.2)]">
          <video ref={videoRef} autoPlay playsInline muted className="w-full h-full object-cover brightness-75 contrast-125 grayscale" />
          <div className="absolute inset-0 bg-gradient-to-b from-black/20 via-transparent to-black/20" />
          
          <AnimatePresence>
            {isScanning && (
              <motion.div 
                initial={{ top: '-10%' }}
                animate={{ top: '110%' }}
                transition={{ duration: 1.5, repeat: Infinity, ease: "linear" }}
                className="absolute left-0 right-0 h-1.5 bg-[#4F2683] shadow-[0_0_20px_#4F2683] z-20"
              />
            )}
          </AnimatePresence>

          <div className="absolute inset-0 border-[15px] border-black/40 rounded-[3.5rem]" />
          {!isScanning && <Scan className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 text-white/30 w-24 h-24" />}
        </div>

        <div className="mb-10 space-y-6">
          <p className="text-gray-500 text-xs font-medium px-4 leading-relaxed">Position your face in the center. We use this only to verify you're a real Mustang student.</p>
          <OnboardingButton 
            text={isScanning ? `SCANNING ${scanProgress}%` : "START VERIFICATION"} 
            onClick={startFaceScan}
            loading={isScanning}
          />
        </div>
      </div>
    );
  }

  if (onboardingStep === 'permissions') {
    return (
      <div className="flex flex-col h-screen max-w-md mx-auto bg-white p-10 pt-20">
        <OnboardingHeader title="Connection Ready" subtitle="Enable these to unlock the full campus experience." />
        <div className="space-y-10 flex-1 mt-10">
          <div className="flex items-center gap-6">
            <div className="w-16 h-16 rounded-[1.5rem] bg-[#F2F2F7] flex items-center justify-center text-[#4F2683] shadow-inner"><MapPin className="w-8 h-8" /></div>
            <div><h4 className="font-black text-[#1c1c1e]">Campus Proximity</h4><p className="text-sm text-[#8e8e93] font-medium">Find Mustangs in Weldon, Saugeen, or the UCC.</p></div>
          </div>
          <div className="flex items-center gap-6">
            <div className="w-16 h-16 rounded-[1.5rem] bg-[#F2F2F7] flex items-center justify-center text-[#4F2683] shadow-inner"><Bell className="w-8 h-8" /></div>
            <div><h4 className="font-black text-[#1c1c1e]">Instant Matches</h4><p className="text-sm text-[#8e8e93] font-medium">Get notified immediately when someone likes you back.</p></div>
          </div>
        </div>
        <div className="pb-10">
          <OnboardingButton text="GRANT PERMISSIONS" onClick={() => setPermissionDialog('location')} />
        </div>

        <AnimatePresence>
          {permissionDialog && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-[100] bg-black/40 flex items-center justify-center p-8 backdrop-blur-sm">
              <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="glass rounded-[2rem] w-full max-w-[280px] text-center overflow-hidden ios-shadow border border-white/50">
                <div className="p-8">
                  <div className="w-12 h-12 rounded-2xl bg-[#F2F2F7] flex items-center justify-center text-[#4F2683] mx-auto mb-4">
                    {permissionDialog === 'location' ? <MapPin /> : permissionDialog === 'camera' ? <Camera /> : <Bell />}
                  </div>
                  <h3 className="text-lg font-black text-[#1c1c1e] mb-2 leading-tight">
                    Allow "WesternMatch" to access your {permissionDialog === 'location' ? 'Location' : permissionDialog === 'camera' ? 'Camera' : 'Notifications'}?
                  </h3>
                  <p className="text-xs text-[#8e8e93] font-bold leading-relaxed px-2">Used to match you with Mustangs nearby on campus and send real-time alerts.</p>
                </div>
                <div className="flex flex-col border-t border-gray-100">
                  <button onClick={() => {
                    if (permissionDialog === 'location') setPermissionDialog('camera');
                    else if (permissionDialog === 'camera') setPermissionDialog('notifications');
                    else { setPermissionDialog(null); nextStep(); }
                  }} className="py-4.5 text-[#007AFF] font-black text-lg border-b border-gray-100 active:bg-gray-100/50">Allow</button>
                  <button onClick={() => { setPermissionDialog(null); nextStep(); }} className="py-4.5 text-[#8e8e93] font-bold active:bg-gray-100/50">Don't Allow</button>
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    );
  }

  if (onboardingStep === 'final_check') {
    return (
      <div className="flex flex-col h-screen max-w-md mx-auto bg-white items-center justify-center p-12 text-center">
        <div className="purple-gradient-mesh absolute inset-0 opacity-5" />
        <motion.div 
          initial={{ scale: 0.8, rotate: -45, opacity: 0 }}
          animate={{ scale: 1, rotate: 0, opacity: 1 }}
          className="w-40 h-40 bg-white rounded-[3rem] ios-shadow flex items-center justify-center mb-10 border border-[#F2F2F7] relative z-10"
        >
          <div className="w-32 h-32 rounded-[2.5rem] bg-green-50 flex items-center justify-center text-green-500">
            <Check className="w-16 h-16 stroke-[4]" />
          </div>
        </motion.div>
        <h2 className="text-4xl font-black text-[#4F2683] italic mb-3 relative z-10 tracking-tighter">VERIFIED</h2>
        <p className="text-[#8e8e93] font-black text-[11px] uppercase tracking-[0.4em] mb-12 relative z-10 leading-none">Account Activated</p>
        <div className="flex items-center gap-3 bg-[#F2F2F7] px-6 py-3 rounded-2xl relative z-10 shadow-inner">
           <div className="w-2 h-2 bg-[#4F2683] rounded-full animate-pulse" />
           <span className="text-[10px] font-black text-[#4F2683] uppercase tracking-widest">Mustang Network Active</span>
        </div>
      </div>
    );
  }

  // --- Main App Shell ---

  return (
    <div className="flex flex-col h-screen max-w-md mx-auto bg-white overflow-hidden relative shadow-2xl">
      <header className="h-20 flex items-center justify-between px-6 bg-white/80 backdrop-blur-2xl border-b border-gray-100 shrink-0 z-40 pt-6">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl purple-gradient flex items-center justify-center shadow-lg shadow-purple-200">
            <Flame className="text-white w-5.5 h-5.5 fill-current" />
          </div>
          <h1 className="text-2xl font-[900] text-[#4F2683] tracking-tighter italic leading-none pt-1">WesternMatch</h1>
        </div>
        <div className="flex items-center gap-1.5 text-[9px] font-black text-[#4F2683] bg-purple-50 px-3 py-1.5 rounded-full border border-purple-100 shadow-sm">
          <ShieldCheck className="w-3.5 h-3.5 fill-current" />
          MUSTANG VERIFIED
        </div>
      </header>

      <main className="flex-1 relative overflow-hidden px-4 pt-4 pb-24 bg-[#FCFCFD]">
        <AnimatePresence mode="wait">
          {view === 'swipe' && (
            <motion.div key="swipe" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="relative h-full pt-2">
              {profiles.length > 0 ? (
                <>
                  {profiles.map(p => <SwipeCard key={p.id} profile={p} onSwipe={handleSwipe} onInfoClick={setDetailedProfile} />)}
                  <div className="absolute bottom-[-20px] left-0 right-0 flex items-center justify-center gap-4 z-20">
                    <button className="p-4 bg-white ios-shadow text-[#FFCC00] rounded-2xl active:scale-90 transition-all border border-gray-50"><Undo2 className="w-7 h-7 stroke-[3]" /></button>
                    <button onClick={() => handleSwipe('left')} className="p-6 bg-white shadow-2xl text-[#FF3B30] rounded-3xl active:scale-90 transition-all border border-gray-50"><X className="w-9 h-9 stroke-[3]" /></button>
                    <button onClick={() => handleSwipe('right')} className="p-6 bg-white shadow-2xl text-[#34C759] rounded-3xl active:scale-90 transition-all border border-gray-50"><Heart className="w-9 h-9 fill-current" /></button>
                    <button className="p-4 bg-white ios-shadow text-[#007AFF] rounded-2xl active:scale-90 transition-all border border-gray-50"><Star className="w-7 h-7 fill-current" /></button>
                  </div>
                </>
              ) : (
                <div className="flex flex-col items-center justify-center h-full text-center p-10 bg-white rounded-[3rem] border border-gray-100 ios-shadow">
                  <div className="w-24 h-24 bg-purple-50 rounded-[2rem] flex items-center justify-center mb-8 shadow-inner"><Search className="w-12 h-12 text-[#4F2683]" /></div>
                  <h3 className="text-2xl font-black text-[#1c1c1e] mb-3 leading-tight">Campus is Quiet</h3>
                  <p className="text-sm text-[#8e8e93] font-bold mb-10 uppercase tracking-[0.2em]">You've connected with every mustang nearby.</p>
                  <button onClick={() => setProfiles(MOCK_PROFILES)} className="px-14 py-4.5 bg-[#4F2683] text-white font-black rounded-2xl shadow-xl shadow-purple-200 active:scale-95 transition-all text-xs tracking-[0.2em] uppercase">REFRESH CAMPUS</button>
                </div>
              )}
            </motion.div>
          )}

          {view === 'matches' && (
            <motion.div key="matches" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="h-full flex flex-col pt-2">
              <h2 className="text-[11px] font-[900] text-[#4F2683] tracking-[0.3em] uppercase mb-5 px-2">New Connections</h2>
              <div className="flex gap-5 overflow-x-auto pb-6 px-2 hide-scrollbar">
                {matches.filter(m => !m.lastMessage).map(m => (
                  <button key={m.id} onClick={() => { setSelectedMatch(m); setView('chat'); }} className="shrink-0 flex flex-col items-center gap-3 group">
                    <div className="p-1 rounded-[2rem] purple-gradient shadow-xl group-active:scale-90 transition-all"><img src={m.profile.photos[0]} className="w-18 h-18 rounded-[1.8rem] object-cover border-4 border-white" alt="" /></div>
                    <span className="text-[10px] font-black text-[#1c1c1e] tracking-tight uppercase leading-none">{m.profile.name}</span>
                  </button>
                ))}
                {matches.filter(m => !m.lastMessage).length === 0 && (
                  <div className="h-24 w-full flex items-center justify-center bg-[#F2F2F7] rounded-[2rem] border-2 border-dashed border-gray-200"><p className="text-[10px] font-black text-gray-300 uppercase tracking-widest">No New Matches</p></div>
                )}
              </div>
              <h2 className="text-[11px] font-[900] text-[#4F2683] tracking-[0.3em] uppercase mb-5 px-2 mt-4">Active Chats</h2>
              <div className="flex-1 overflow-y-auto space-y-3 px-2">
                {matches.filter(m => m.lastMessage).length > 0 ? (
                  matches.filter(m => m.lastMessage).sort((a,b) => b.timestamp - a.timestamp).map(m => (
                    <button key={m.id} onClick={() => { setSelectedMatch(m); setView('chat'); }} className="w-full flex items-center gap-4 p-4.5 bg-white hover:bg-gray-50 rounded-[2rem] transition-all active:scale-[0.98] ios-shadow border border-transparent hover:border-gray-50">
                      <img src={m.profile.photos[0]} className="w-16 h-16 rounded-2xl object-cover shadow-sm" alt="" />
                      <div className="flex-1 text-left"><div className="flex justify-between items-center mb-1"><h4 className="font-black text-[#1c1c1e] text-lg leading-none">{m.profile.name}</h4><span className="text-[10px] text-[#8e8e93] font-bold">Now</span></div><p className="text-sm text-[#8e8e93] font-medium truncate italic leading-none">{m.lastMessage}</p></div>
                    </button>
                  ))
                ) : (
                  <div className="flex flex-col items-center justify-center h-48 opacity-20"><MessageSquare className="w-14 h-14 mb-3" /><p className="text-[10px] font-[900] uppercase tracking-widest">Inbox Empty</p></div>
                )}
              </div>
            </motion.div>
          )}

          {view === 'chat' && selectedMatch && (
            <motion.div key="chat" initial={{ x: '100%' }} animate={{ x: 0 }} exit={{ x: '100%' }} className="absolute inset-0 bg-white z-[60] flex flex-col pt-6">
              <div className="h-20 flex items-center px-6 border-b border-gray-50 shrink-0">
                <button onClick={() => setView('matches')} className="p-2.5 text-[#4F2683] active:scale-90 transition-all bg-purple-50 rounded-xl mr-2"><ChevronLeft className="w-7 h-7" /></button>
                <div className="flex items-center gap-4 flex-1">
                  <img src={selectedMatch.profile.photos[0]} className="w-12 h-12 rounded-2xl object-cover border-2 border-purple-50 shadow-sm" alt="" />
                  <div><h3 className="font-black text-[#1c1c1e] leading-none mb-1.5 text-lg">{selectedMatch.profile.name}</h3><span className="text-[9px] font-black text-[#34C759] uppercase flex items-center gap-1.5"><div className="w-1.5 h-1.5 bg-[#34C759] rounded-full animate-pulse" />STUDYING NOW</span></div>
                </div>
              </div>
              <div className="flex-1 overflow-y-auto p-5 space-y-4 bg-[#F2F2F7]/30 hide-scrollbar">
                <div className="text-center py-6 opacity-40"><p className="text-[10px] font-black uppercase tracking-[0.3em]">Mustang Encryption Active</p></div>
                {selectedMatch.messages.map(msg => (
                  <div key={msg.id} className={`flex ${msg.senderId === 'me' ? 'justify-end' : 'justify-start'}`}>
                    <div className={`max-w-[75%] px-5 py-3.5 rounded-[1.8rem] text-[15px] font-medium shadow-sm leading-relaxed ${msg.senderId === 'me' ? 'purple-gradient text-white rounded-tr-none' : 'bg-white text-[#1c1c1e] rounded-tl-none'}`}>{msg.text}</div>
                  </div>
                ))}
                {icebreaker && (
                  <motion.div initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} className="p-6 bg-white rounded-[2.5rem] border border-purple-100 mx-1 ios-shadow relative overflow-hidden">
                    <Sparkles className="absolute -top-2 -right-2 text-purple-100 w-24 h-24 rotate-12" />
                    <div className="flex items-center gap-2.5 mb-3 relative z-10"><Sparkles className="w-4.5 h-4.5 text-[#4F2683]" /><span className="text-[10px] font-black text-[#4F2683] uppercase tracking-[0.2em]">Mustang Magic AI</span></div>
                    <p className="text-[15px] text-[#1c1c1e] italic font-bold leading-relaxed relative z-10 mb-5">"{icebreaker}"</p>
                    <button onClick={() => { setMessageInput(icebreaker); setIcebreaker(null); }} className="w-full py-3 bg-purple-50 text-[#4F2683] text-[10px] font-[900] uppercase rounded-xl tracking-[0.1em] active:scale-[0.98] relative z-10">SEND AI MESSAGE</button>
                  </motion.div>
                )}
              </div>
              <div className="p-6 bg-white border-t border-gray-50">
                 {!icebreaker && selectedMatch.messages.length === 0 && (
                   <button 
                    disabled={isGeneratingIcebreaker} 
                    onClick={() => getIcebreaker(selectedMatch.profile)} 
                    className="w-full py-4 mb-5 bg-[#F2F2F7] text-[#4F2683] rounded-2xl text-[10px] font-[900] uppercase tracking-[0.2em] flex items-center justify-center gap-3 transition-all active:scale-[0.98] border border-transparent hover:border-purple-100"
                   >
                     {isGeneratingIcebreaker ? <div className="w-4 h-4 border-2 border-[#4F2683]/30 border-t-[#4F2683] rounded-full animate-spin" /> : <Zap className="w-4 h-4 fill-current" />} 
                     {isGeneratingIcebreaker ? 'Calculating Magic...' : 'Generate Mustang Magic'}
                   </button>
                 )}
                 <div className="flex items-center gap-3">
                   <input value={messageInput} onChange={(e) => setMessageInput(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && handleSendMessage()} placeholder="Type something flirty..." className="flex-1 bg-[#F2F2F7] rounded-2xl px-6 py-4.5 text-[15px] font-medium outline-none border-2 border-transparent focus:border-[#4F2683]/10 focus:bg-white transition-all" />
                   <button onClick={handleSendMessage} disabled={!messageInput.trim()} className="p-4.5 purple-gradient text-white rounded-2xl shadow-xl shadow-purple-200 active:scale-90 transition-all disabled:opacity-30"><Send className="w-6 h-6 stroke-[2.5]" /></button>
                 </div>
              </div>
            </motion.div>
          )}

          {view === 'profile' && (
            <motion.div key="profile" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="h-full overflow-y-auto px-6 pt-10 hide-scrollbar pb-10">
              <div className="flex flex-col items-center py-8">
                <div className="relative mb-8 group">
                  <div className="w-40 h-40 rounded-[3rem] purple-gradient p-1.5 shadow-2xl rotate-3 shadow-purple-100 group-hover:rotate-0 transition-transform duration-500">
                    <img src={MY_PROFILE.photos[0]} className="w-full h-full rounded-[2.6rem] object-cover border-4 border-white" alt="" />
                  </div>
                  <button 
                    onClick={() => { setTempProfileData(myProfileData); setIsEditingProfile(true); }}
                    className="absolute -bottom-3 -right-3 bg-white text-[#4F2683] p-4 rounded-2xl shadow-2xl border border-gray-50 active:scale-90 transition-all"
                  >
                    <Edit3 className="w-7 h-7" />
                  </button>
                </div>
                <h2 className="text-4xl font-[900] text-[#1c1c1e] tracking-tight mb-2 leading-none">{MY_PROFILE.name}, {MY_PROFILE.age}</h2>
                <div className="flex items-center gap-2 bg-white ios-shadow px-6 py-2.5 rounded-full border border-gray-50">
                  <GraduationCap className="w-4.5 h-4.5 text-[#4F2683]" />
                  <span className="text-[11px] font-[900] text-[#4F2683] uppercase tracking-tight">{MY_PROFILE.major} • {MY_PROFILE.year}</span>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-6 mb-12">
                <div className="flex flex-col items-center gap-3 group">
                  <div className="w-16 h-16 bg-white ios-shadow rounded-2xl flex items-center justify-center text-[#8e8e93] active:scale-90 transition-all border border-gray-50"><ShieldCheck className="w-8 h-8" /></div>
                  <span className="text-[10px] font-black text-[#8e8e93] uppercase tracking-[0.2em]">Safety</span>
                </div>
                <div className="flex flex-col items-center gap-3 group" onClick={() => { setTempProfileData(myProfileData); setIsEditingProfile(true); }}>
                  <div className="w-20 h-20 purple-gradient rounded-3xl flex items-center justify-center text-white shadow-2xl shadow-purple-200 active:scale-90 transition-all -mt-3"><Heart className="w-10 h-10 fill-current" /></div>
                  <span className="text-[10px] font-black text-[#4F2683] uppercase tracking-[0.2em]">Edit Bio</span>
                </div>
                <div className="flex flex-col items-center gap-3 group" onClick={() => { localStorage.clear(); window.location.reload(); }}>
                  <div className="w-16 h-16 bg-white ios-shadow rounded-2xl flex items-center justify-center text-[#8e8e93] active:scale-90 transition-all border border-gray-50"><LogOut className="w-8 h-8" /></div>
                  <span className="text-[10px] font-black text-[#8e8e93] uppercase tracking-[0.2em]">Logout</span>
                </div>
              </div>

              <div className="bg-white ios-shadow p-8 rounded-[2.5rem] border border-gray-50 mb-12 relative overflow-hidden group">
                <div className="absolute inset-0 purple-gradient-mesh opacity-0 group-hover:opacity-5 transition-opacity duration-1000" />
                <Sparkles className="absolute top-4 right-4 text-purple-100 w-16 h-16 rotate-12" />
                <h3 className="text-[#4F2683] font-[900] uppercase text-[11px] tracking-[0.3em] mb-4 leading-none">Your Mustang Bio</h3>
                <p className="text-[13px] text-[#8e8e93] font-bold mb-8 leading-relaxed italic">"{MY_PROFILE.bio}"</p>
                <div className="flex items-center gap-2.5 text-[#34C759] font-black text-[10px] uppercase tracking-[0.3em]"><div className="w-2 h-2 bg-[#34C759] rounded-full" /> Verified Mustang Account</div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      <AnimatePresence>
        {isEditingProfile && (
          <motion.div 
            initial={{ y: '100%' }} animate={{ y: 0 }} exit={{ y: '100%' }}
            className="fixed inset-0 z-[100] bg-white overflow-y-auto pt-20 px-8 pb-32 hide-scrollbar"
          >
            <div className="flex items-center justify-between mb-10">
              <button onClick={() => setIsEditingProfile(false)} className="p-3 bg-gray-100 rounded-2xl"><ChevronLeft className="w-6 h-6" /></button>
              <h2 className="text-2xl font-black text-[#1c1c1e] tracking-tight">Edit Profile</h2>
              <button onClick={handleSaveProfile} className="p-3 bg-purple-50 text-[#4F2683] rounded-2xl"><Save className="w-6 h-6" /></button>
            </div>

            <div className="space-y-8">
              <div className="space-y-2">
                <label className="text-[10px] font-black text-[#8e8e93] uppercase tracking-[0.2em]">Name</label>
                <input type="text" value={tempProfileData.name} onChange={(e) => setTempProfileData({ ...tempProfileData, name: e.target.value })} className="w-full border-b-2 border-gray-100 focus:border-[#4F2683] py-3 outline-none font-bold text-xl transition-all" />
              </div>
              
              <div className="grid grid-cols-2 gap-6">
                <div className="space-y-2">
                  <label className="text-[10px] font-black text-[#8e8e93] uppercase tracking-[0.2em]">Age</label>
                  <input type="number" value={tempProfileData.age} onChange={(e) => setTempProfileData({ ...tempProfileData, age: parseInt(e.target.value) || 21 })} className="w-full border-b-2 border-gray-100 focus:border-[#4F2683] py-3 outline-none font-bold text-xl transition-all" />
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] font-black text-[#8e8e93] uppercase tracking-[0.2em]">Year</label>
                  <select 
                    value={tempProfileData.year} 
                    onChange={(e) => setTempProfileData({ ...tempProfileData, year: e.target.value })} 
                    className="w-full border-b-2 border-gray-100 focus:border-[#4F2683] py-3 outline-none font-bold text-xl transition-all bg-transparent"
                  >
                    {YEAR_OPTIONS.map(y => <option key={y} value={y}>{y}</option>)}
                  </select>
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-[10px] font-black text-[#8e8e93] uppercase tracking-[0.2em]">Academic Major</label>
                <input type="text" value={tempProfileData.major} onChange={(e) => setTempProfileData({ ...tempProfileData, major: e.target.value })} className="w-full border-b-2 border-gray-100 focus:border-[#4F2683] py-3 outline-none font-bold text-xl transition-all" />
              </div>

              <div className="space-y-2">
                <label className="text-[10px] font-black text-[#8e8e93] uppercase tracking-[0.2em]">Interests</label>
                <input type="text" value={tempProfileData.interests} onChange={(e) => setTempProfileData({ ...tempProfileData, interests: e.target.value })} className="w-full border-b-2 border-gray-100 focus:border-[#4F2683] py-3 outline-none font-bold text-xl transition-all" />
              </div>

              <div className="space-y-2">
                <label className="text-[10px] font-black text-[#8e8e93] uppercase tracking-[0.2em]">Bio</label>
                <textarea 
                  value={tempProfileData.bio} 
                  onChange={(e) => setTempProfileData({ ...tempProfileData, bio: e.target.value })} 
                  className="w-full border-b-2 border-gray-100 focus:border-[#4F2683] py-3 outline-none font-bold text-lg transition-all min-h-[120px] resize-none" 
                />
              </div>

              <button 
                onClick={handleSaveProfile}
                className="w-full py-5 purple-gradient text-white rounded-[2rem] font-black text-lg shadow-2xl shadow-purple-200 mt-8"
              >
                SAVE MUSTANG PROFILE
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {showMatchOverlay && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-[100] bg-black/98 flex flex-col items-center justify-center p-12 backdrop-blur-3xl">
             <div className="absolute inset-0 purple-gradient-mesh opacity-20" />
             <motion.div initial={{ scale: 0.8, y: -20, opacity: 0 }} animate={{ scale: 1, y: 0, opacity: 1 }} transition={{ duration: 0.6 }} className="text-center mb-16 relative z-10">
                <h1 className="text-7xl font-[900] text-white italic leading-tight mb-4 tracking-tighter">NEW<br/><span className="text-[#4F2683] drop-shadow-[0_0_20px_rgba(126,87,194,0.6)]">MUSTANG</span><br/>MATCH!</h1>
                <p className="text-white/40 font-black uppercase tracking-[0.5em] text-[10px]">A Mustang connection was made</p>
             </motion.div>
             <div className="flex items-center gap-4 mb-24 relative z-10">
               <motion.div initial={{ x: -100, rotate: -30, opacity: 0 }} animate={{ x: 0, rotate: -12, opacity: 1 }} transition={{ delay: 0.2, type: 'spring' }} className="w-36 h-36 rounded-[2.5rem] border-4 border-white overflow-hidden shadow-2xl shadow-purple-500/20 bg-white"><img src={MY_PROFILE.photos[0]} className="w-full h-full object-cover" alt="" /></motion.div>
               <motion.div initial={{ scale: 0 }} animate={{ scale: 1.2 }} transition={{ delay: 0.4, type: 'spring' }} className="w-16 h-16 rounded-full purple-gradient flex items-center justify-center shadow-2xl absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 z-20 border-4 border-black"><Heart className="text-white w-8 h-8 fill-current" /></motion.div>
               <motion.div initial={{ x: 100, rotate: 30, opacity: 0 }} animate={{ x: 0, rotate: 12, opacity: 1 }} transition={{ delay: 0.2, type: 'spring' }} className="w-36 h-36 rounded-[2.5rem] border-4 border-white overflow-hidden shadow-2xl shadow-purple-500/20 bg-white"><img src={showMatchOverlay.photos[0]} className="w-full h-full object-cover" alt="" /></motion.div>
             </div>
             <div className="w-full space-y-5 relative z-10">
              <button onClick={() => { const m = matches.find(x => x.profile.id === showMatchOverlay.id); if (m) { setSelectedMatch(m); setView('chat'); } setShowMatchOverlay(null); }} className="w-full py-5.5 bg-white text-[#4F2683] font-[900] rounded-2xl shadow-2xl active:scale-95 transition-all text-xl tracking-tighter italic">SAY HI TO {showMatchOverlay.name.toUpperCase()}</button>
              <button onClick={() => setShowMatchOverlay(null)} className="w-full py-5.5 border-2 border-white/20 text-white font-[900] rounded-2xl active:bg-white/10 active:scale-95 transition-all text-xl tracking-tighter italic">KEEP SWIPING</button>
             </div>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {detailedProfile && (
          <motion.div initial={{ y: '100%' }} animate={{ y: 0 }} exit={{ y: '100%' }} transition={{ type: 'spring', damping: 28, stiffness: 220 }} className="fixed inset-0 z-[70] bg-white overflow-y-auto pb-44 hide-scrollbar">
            <div className="relative h-[75vh] w-full">
              <img src={detailedProfile.photos[0]} className="w-full h-full object-cover" alt="" />
              <button onClick={() => setDetailedProfile(null)} className="absolute top-14 left-6 p-4 glass rounded-2xl text-[#1c1c1e] active:scale-90 transition-all ios-shadow border border-white/40 z-20"><ChevronLeft className="w-9 h-9" /></button>
              
              <button onClick={() => setShowSafetyOptions(true)} className="absolute top-14 right-6 p-4 glass rounded-2xl text-[#FF3B30] active:scale-90 transition-all ios-shadow border border-white/40 z-20">
                <ShieldAlert className="w-8 h-8" />
              </button>

              <div className="absolute bottom-0 left-0 right-0 h-48 bg-gradient-to-t from-white via-white/40 to-transparent" />
            </div>
            <div className="px-10 -mt-16 relative z-10">
              <div className="flex items-center gap-4 mb-3">
                <h2 className="text-5xl font-[900] text-[#1c1c1e] tracking-tighter italic">{detailedProfile.name}, {detailedProfile.age}</h2>
                <ShieldCheck className="w-10 h-10 text-[#4F2683] fill-current" />
              </div>
              <p className="text-[#8e8e93] font-black mb-10 uppercase tracking-[0.3em] text-[12px] italic">{detailedProfile.university} • {detailedProfile.year}</p>
              
              <div className="flex gap-4 mb-12 overflow-x-auto hide-scrollbar">
                <div className="px-6 py-3.5 bg-purple-50 rounded-[1.4rem] border border-purple-100 flex items-center gap-3 shrink-0"><GraduationCap className="w-5.5 h-5.5 text-[#4F2683]" /><span className="text-[13px] font-black text-[#4F2683] uppercase tracking-tight leading-none">{detailedProfile.major}</span></div>
                <div className="px-6 py-3.5 bg-[#F2F2F7] rounded-[1.4rem] border border-gray-100 flex items-center gap-3 shrink-0"><MapPin className="w-5.5 h-5.5 text-[#8e8e93]" /><span className="text-[13px] font-black text-[#8e8e93] uppercase tracking-tight leading-none">London, ON</span></div>
              </div>

              <div className="bg-[#F2F2F7]/50 p-8 rounded-[2.5rem] mb-12 border border-white/50">
                <h4 className="text-[10px] font-black text-[#8e8e93] uppercase tracking-[0.4em] mb-4">Mustang Vibe</h4>
                <p className="text-[#1c1c1e] text-2xl leading-[1.4] font-bold italic">"{detailedProfile.bio}"</p>
              </div>

              <h4 className="text-[10px] font-black text-[#8e8e93] uppercase tracking-[0.4em] mb-6">Campus Interests</h4>
              <div className="flex flex-wrap gap-3.5 pb-10">
                {detailedProfile.interests.map(i => <span key={i} className="px-7 py-3.5 bg-white ios-shadow text-[#1c1c1e] rounded-2xl text-[12px] font-black uppercase tracking-widest border border-gray-50">{i}</span>)}
              </div>
            </div>
            <div className="fixed bottom-12 left-0 right-0 px-8 flex gap-6 pointer-events-none">
               <button onClick={() => { handleSwipe('left'); setDetailedProfile(null); }} className="flex-1 py-5.5 bg-white border-4 border-[#FF3B30] text-[#FF3B30] rounded-2xl font-black text-xl ios-shadow active:scale-95 transition-all pointer-events-auto italic tracking-tighter">NOPE</button>
               <button onClick={() => { handleSwipe('right'); setDetailedProfile(null); }} className="flex-1 py-5.5 purple-gradient text-white rounded-2xl font-black text-xl shadow-2xl shadow-purple-300 active:scale-95 transition-all pointer-events-auto italic tracking-tighter">LOVE</button>
            </div>

            {/* Safety Options Sheet with Reporting Flow */}
            <AnimatePresence>
              {showSafetyOptions && (
                <motion.div 
                  initial={{ opacity: 0 }} 
                  animate={{ opacity: 1 }} 
                  exit={{ opacity: 0 }} 
                  onClick={() => { setShowSafetyOptions(false); setReportStep('menu'); }}
                  className="fixed inset-0 z-[100] bg-black/60 backdrop-blur-sm flex items-end justify-center"
                >
                  <motion.div 
                    initial={{ y: '100%' }} 
                    animate={{ y: 0 }} 
                    exit={{ y: '100%' }}
                    onClick={(e) => e.stopPropagation()}
                    className="w-full max-w-md bg-white rounded-t-[3rem] p-8 pb-14 shadow-2xl"
                  >
                    <div className="w-12 h-1.5 bg-gray-200 rounded-full mx-auto mb-10" />
                    
                    {reportStep === 'menu' && (
                      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
                        <h3 className="text-3xl font-black text-[#1c1c1e] mb-2 tracking-tight">Safety Center</h3>
                        <p className="text-[#8e8e93] text-sm font-medium mb-10 leading-relaxed">Protect your Mustang experience. Actions here are anonymous and permanent.</p>
                        <div className="space-y-4">
                          <button 
                            onClick={() => handleBlockProfile(detailedProfile.id)}
                            className="w-full flex items-center gap-4 p-6 bg-[#FFF2F2] text-[#FF3B30] rounded-3xl active:scale-[0.98] transition-all"
                          >
                            <UserX className="w-8 h-8" />
                            <div className="text-left">
                              <p className="font-black text-lg leading-none mb-1">Block {detailedProfile.name}</p>
                              <p className="text-[10px] font-bold uppercase tracking-widest opacity-60">They won't see your profile anymore</p>
                            </div>
                          </button>
                          
                          <button 
                            onClick={() => setReportStep('reasons')}
                            className="w-full flex items-center gap-4 p-6 bg-gray-50 text-gray-800 rounded-3xl active:scale-[0.98] transition-all"
                          >
                            <Flag className="w-8 h-8" />
                            <div className="text-left">
                              <p className="font-black text-lg leading-none mb-1">Report Profile</p>
                              <p className="text-[10px] font-bold uppercase tracking-widest opacity-60">Report inappropriate content or behavior</p>
                            </div>
                          </button>
                        </div>
                      </motion.div>
                    )}

                    {reportStep === 'reasons' && (
                      <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }}>
                        <div className="flex items-center gap-3 mb-4">
                          <button onClick={() => setReportStep('menu')} className="p-2 bg-gray-100 rounded-full"><ChevronLeft className="w-5 h-5" /></button>
                          <h3 className="text-2xl font-black text-[#1c1c1e] tracking-tight">Report Reason</h3>
                        </div>
                        <p className="text-[#8e8e93] text-sm font-medium mb-8">What seems to be the problem with this profile?</p>
                        <div className="grid grid-cols-1 gap-3">
                          {REPORT_REASONS.map((reason) => (
                            <button 
                              key={reason}
                              onClick={() => { setSelectedReason(reason); handleReportProfile(); }}
                              className="w-full text-left p-5 rounded-2xl border-2 border-gray-100 hover:border-[#4F2683] hover:bg-purple-50 transition-all active:scale-[0.98] font-bold text-gray-700"
                            >
                              {reason}
                            </button>
                          ))}
                        </div>
                      </motion.div>
                    )}

                    {reportStep === 'success' && (
                      <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="text-center py-10">
                        <div className="w-20 h-20 bg-green-50 rounded-full flex items-center justify-center text-green-500 mx-auto mb-6">
                          <Check className="w-10 h-10 stroke-[3]" />
                        </div>
                        <h3 className="text-2xl font-black text-[#1c1c1e] mb-2">Report Submitted</h3>
                        <p className="text-[#8e8e93] text-sm font-medium px-4 mb-8">Thank you for keeping our campus safe. We will review this report within 24 hours.</p>
                      </motion.div>
                    )}

                    <button 
                      onClick={() => { setShowSafetyOptions(false); setReportStep('menu'); }}
                      className="w-full py-6 mt-4 text-gray-400 font-black uppercase tracking-[0.2em] text-xs"
                    >
                      Close
                    </button>
                  </motion.div>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>
        )}
      </AnimatePresence>

      <BottomNav currentView={view} setView={setView} hasNewMatches={matches.filter(m => !m.lastMessage).length > 0} />
    </div>
  );
};

export default App;
