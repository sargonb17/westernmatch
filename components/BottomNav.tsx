
import React from 'react';
import { Flame, MessageCircle, User } from 'lucide-react';
import { ViewState } from '../types';

interface BottomNavProps {
  currentView: ViewState;
  setView: (view: ViewState) => void;
  hasNewMatches?: boolean;
}

const BottomNav: React.FC<BottomNavProps> = ({ currentView, setView, hasNewMatches }) => {
  const activeColor = "text-[#4F2683]";
  const inactiveColor = "text-[#8E8E93]";

  return (
    <div className="fixed bottom-0 left-0 right-0 h-24 glass border-t border-gray-100 flex items-center justify-around px-8 pb-8 z-50 rounded-t-[2.5rem] ios-shadow">
      <button 
        onClick={() => setView('swipe')}
        className={`p-4 rounded-2xl transition-all relative group ${currentView === 'swipe' ? activeColor : inactiveColor}`}
      >
        <Flame className={`w-8 h-8 transition-all ${currentView === 'swipe' ? 'fill-current scale-110 drop-shadow-[0_4px_8px_rgba(79,38,131,0.3)]' : 'group-active:scale-90 opacity-60'}`} />
        {currentView === 'swipe' && <div className="absolute -bottom-1 left-1/2 -translate-x-1/2 w-1.5 h-1.5 bg-[#4F2683] rounded-full" />}
      </button>

      <button 
        onClick={() => setView('matches')}
        className={`p-4 rounded-2xl transition-all relative group ${currentView === 'matches' || currentView === 'chat' ? activeColor : inactiveColor}`}
      >
        <MessageCircle className={`w-8 h-8 transition-all ${currentView === 'matches' || currentView === 'chat' ? 'fill-current scale-110 drop-shadow-[0_4px_8px_rgba(79,38,131,0.3)]' : 'group-active:scale-90 opacity-60'}`} />
        {hasNewMatches && (
          <span className="absolute top-3 right-3 w-3.5 h-3.5 bg-[#FF3B30] border-[3px] border-white rounded-full shadow-sm animate-pulse" />
        )}
        {(currentView === 'matches' || currentView === 'chat') && <div className="absolute -bottom-1 left-1/2 -translate-x-1/2 w-1.5 h-1.5 bg-[#4F2683] rounded-full" />}
      </button>

      <button 
        onClick={() => setView('profile')}
        className={`p-4 rounded-2xl transition-all relative group ${currentView === 'profile' ? activeColor : inactiveColor}`}
      >
        <User className={`w-8 h-8 transition-all ${currentView === 'profile' ? 'fill-current scale-110 drop-shadow-[0_4px_8px_rgba(79,38,131,0.3)]' : 'group-active:scale-90 opacity-60'}`} />
        {currentView === 'profile' && <div className="absolute -bottom-1 left-1/2 -translate-x-1/2 w-1.5 h-1.5 bg-[#4F2683] rounded-full" />}
      </button>
    </div>
  );
};

export default BottomNav;
