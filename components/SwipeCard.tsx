
import React from 'react';
import { motion, PanInfo, useMotionValue, useTransform } from 'framer-motion';
import { Profile } from '../types';
import { MapPin, Info, ShieldCheck, GraduationCap } from 'lucide-react';

interface SwipeCardProps {
  profile: Profile;
  onSwipe: (direction: 'left' | 'right') => void;
  onInfoClick: (profile: Profile) => void;
}

const SwipeCard: React.FC<SwipeCardProps> = ({ profile, onSwipe, onInfoClick }) => {
  const x = useMotionValue(0);
  const rotate = useTransform(x, [-200, 200], [-25, 25]);
  const opacity = useTransform(x, [-200, -150, 0, 150, 200], [0.8, 1, 1, 1, 0.8]);
  const likeOpacity = useTransform(x, [50, 150], [0, 1]);
  const nopeOpacity = useTransform(x, [-50, -150], [0, 1]);
  const scale = useTransform(x, [-150, 0, 150], [1.05, 1, 1.05]);

  const handleDragEnd = (event: any, info: PanInfo) => {
    if (info.offset.x > 120) {
      onSwipe('right');
    } else if (info.offset.x < -120) {
      onSwipe('left');
    }
  };

  return (
    <motion.div
      style={{ x, rotate, opacity, scale }}
      drag="x"
      dragConstraints={{ left: 0, right: 0 }}
      onDragEnd={handleDragEnd}
      whileHover={{ scale: 1.02 }}
      whileTap={{ scale: 0.98 }}
      whileDrag={{ 
        cursor: 'grabbing',
        boxShadow: "0 20px 40px rgba(0,0,0,0.2)"
      }}
      transition={{ type: "spring", stiffness: 400, damping: 25 }}
      className="absolute w-full h-full cursor-grab active:cursor-grabbing transition-shadow"
    >
      <div className="relative w-full h-full bg-white rounded-[2.5rem] overflow-hidden ios-shadow border border-gray-100/50">
        <img 
          src={profile.photos[0]} 
          alt={profile.name}
          className="w-full h-full object-cover pointer-events-none select-none"
        />
        
        <motion.div 
          style={{ opacity: likeOpacity }}
          className="absolute top-12 left-12 border-[6px] border-[#34C759] rounded-2xl px-6 py-2 rotate-[-15deg] z-20 backdrop-blur-sm bg-[#34C759]/10"
        >
          <span className="text-[#34C759] font-[900] text-5xl uppercase tracking-tighter italic">LIKE</span>
        </motion.div>
        
        <motion.div 
          style={{ opacity: nopeOpacity }}
          className="absolute top-12 right-12 border-[6px] border-[#FF3B30] rounded-2xl px-6 py-2 rotate-[15deg] z-20 backdrop-blur-sm bg-[#FF3B30]/10"
        >
          <span className="text-[#FF3B30] font-[900] text-5xl uppercase tracking-tighter italic">NOPE</span>
        </motion.div>

        <div className="absolute bottom-0 left-0 right-0 h-3/5 bg-gradient-to-t from-black/95 via-black/40 to-transparent pointer-events-none" />

        <div className="absolute bottom-0 left-0 right-0 p-8 text-white">
          <div className="flex items-center gap-3 mb-2">
            <h2 className="text-4xl font-[900] tracking-tighter italic leading-none">{profile.name}, {profile.age}</h2>
            <ShieldCheck className="w-8 h-8 text-[#4F2683] fill-current" />
          </div>
          
          <div className="flex items-center gap-2 text-sm font-black opacity-80 mb-5 tracking-widest uppercase text-[11px]">
            <MapPin className="w-4 h-4" />
            <span>London, ON • {profile.year}</span>
          </div>

          <div className="flex flex-wrap gap-3 mb-4">
            <span className="bg-[#4F2683] px-5 py-2 rounded-2xl text-[10px] font-black uppercase tracking-widest border border-white/20 shadow-lg">
              {profile.major}
            </span>
            <span className="bg-white/10 backdrop-blur-md px-5 py-2 rounded-2xl text-[10px] font-black uppercase tracking-widest border border-white/10">
              UWO Verified
            </span>
          </div>

          <button 
            onClick={(e) => {
              e.stopPropagation();
              onInfoClick(profile);
            }}
            className="absolute bottom-8 right-8 p-3.5 rounded-2xl glass active:scale-90 transition-all shadow-xl pointer-events-auto border border-white/30"
          >
            <Info className="w-7 h-7 text-[#1c1c1e]" />
          </button>
        </div>
      </div>
    </motion.div>
  );
};

export default SwipeCard;
