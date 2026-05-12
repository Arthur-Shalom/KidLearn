import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { useAuth } from '../components/AuthProvider';
import { db } from '../firebase';
import { doc, getDoc, updateDoc } from 'firebase/firestore';

const SUBJECT_MODES: Record<string, any[]> = {
  shapes: [
    { mode: 'lesson', title: 'Listen & Learn', icon: '🎧', bg: 'from-[#ce93d8] to-[#7b1fa2]', label: 'Learn shapes', premium: false },
    { mode: 'quiz', title: 'Shape Quiz', icon: '❓', bg: 'from-[#4ECAFC] to-[#0288d1]', label: 'Guess the shape!', premium: false },
    { mode: 'match', title: 'Shape Match', icon: '🧩', bg: 'from-[#ff8fa3] to-[#c9184a]', label: 'Find the matching pairs', premium: true },
  ],
  letters: [
    { mode: 'lesson', title: 'Listen & Learn', icon: '🎧', bg: 'from-[#ce93d8] to-[#7b1fa2]', label: 'Learn letters', premium: false },
    { mode: 'quiz', title: 'Letter Quiz', icon: '❓', bg: 'from-[#FFD93D] to-[#FF8C42]', label: 'Guess the letter!', premium: false },
    { mode: 'match', title: 'Letter Match', icon: '🧩', bg: 'from-[#ff8fa3] to-[#c9184a]', label: 'Find the matching pairs', premium: true },
  ],
  colors: [
    { mode: 'lesson', title: 'Listen & Learn', icon: '🎧', bg: 'from-[#ce93d8] to-[#7b1fa2]', label: 'Learn colors', premium: false },
    { mode: 'quiz', title: 'Color Quiz', icon: '❓', bg: 'from-[#ff8fa3] to-[#c9184a]', label: 'Guess the color!', premium: false },
    { mode: 'match', title: 'Color Match', icon: '🧩', bg: 'from-[#8DE365] to-[#388e3c]', label: 'Find matching colors', premium: true },
  ],
  numbers: [
    { mode: 'lesson', title: 'Listen & Learn', icon: '🎧', bg: 'from-[#ce93d8] to-[#7b1fa2]', label: 'Learn numbers', premium: false },
    { mode: 'quiz', title: 'Number Quiz', icon: '❓', bg: 'from-[#8DE365] to-[#388e3c]', label: 'Guess the number!', premium: false },
    { mode: 'match', title: 'Number Match', icon: '🧩', bg: 'from-[#4ECAFC] to-[#0288d1]', label: 'Match the numbers', premium: true },
  ],
  animals: [
    { mode: 'lesson', title: 'Listen & Learn', icon: '🎧', bg: 'from-[#ce93d8] to-[#7b1fa2]', label: 'Learn about animals', premium: false },
    { mode: 'quiz', title: 'Animal Quiz', icon: '❓', bg: 'from-[#ff8fa3] to-[#c9184a]', label: 'Guess the animal!', premium: false },
  ],
  rhymes: [
    { mode: 'lesson', title: 'Listen & Learn', icon: '🎧', bg: 'from-[#80deea] to-[#00838f]', label: 'Listen to rhymes', premium: true },
  ],
  stories: [
    { mode: 'lesson', title: 'Story Time', icon: '🎧', bg: 'from-[#9fa8da] to-[#3949ab]', label: 'Listen to a story', premium: true },
    { mode: 'interactive', title: 'Play a Story', icon: '✨', bg: 'from-[#f48fb1] to-[#c2185b]', label: 'Interactive story game!', premium: true },
  ]
};

const SUBJECT_INFO: Record<string, { title: string; emotion: string }> = {
  shapes: { title: 'Shapes', emotion: '🔷' },
  letters: { title: 'Letters', emotion: '🔤' },
  colors: { title: 'Colors', emotion: '🎨' },
  numbers: { title: 'Numbers', emotion: '🔢' },
  animals: { title: 'Animals', emotion: '🦁' },
  rhymes: { title: 'Rhymes', emotion: '🎵' },
  stories: { title: 'Stories', emotion: '📖' },
};

export default function SubjectDashboard() {
  const { childId, subject } = useParams();
  const { user, loading } = useAuth();
  const navigate = useNavigate();
  const [isPremium, setIsPremium] = useState(false);

  useEffect(() => {
    if (!loading && !user) navigate('/login');
  }, [user, loading, navigate]);

  useEffect(() => {
    if (!user) return;
    const fetchPremium = async () => {
      const subRef = doc(db, 'subscriptions', user.uid);
      const subSnap = await getDoc(subRef);
      if (subSnap.exists()) {
        const data = subSnap.data();
        if (data.subscriptionStatus === 'active') {
          const expiresEnd = data.expiresAt?.toDate ? data.expiresAt.toDate() : new Date(0);
          const now = new Date();
          const diffTime = expiresEnd.getTime() - now.getTime();
          if (diffTime > 0) {
            setIsPremium(true);
          } else {
            setIsPremium(false);
            await updateDoc(subRef, { subscriptionStatus: 'expired' });
          }
        }
      }
    };
    fetchPremium();
  }, [user]);

  if (loading || !subject || !SUBJECT_MODES[subject]) return <div className="min-h-screen bg-[#f0f4ff] pt-[62px]"></div>;

  const modes = SUBJECT_MODES[subject];
  const info = SUBJECT_INFO[subject];

  return (
    <div className="bg-[#f0f4ff] min-h-screen text-[#1a1a2e] pt-[62px] font-['Nunito']">
      <nav className="fixed top-0 left-0 right-0 z-[200] h-[62px] bg-white border-b-2 border-[#e8e8f4] flex items-center justify-between px-4 md:px-9 shadow-sm">
        <div className="flex items-center gap-4">
          <Link to={`/child/${childId}`} className="bg-[#f0f4ff] text-[#4a4a6a] px-3 py-1.5 rounded-full text-[13px] font-bold no-underline">← Back</Link>
          <span className="text-[20px] font-extrabold font-['Baloo_2'] text-[#1aaee8]">{info.emotion} {info.title} Room</span>
        </div>
      </nav>

      <main className="max-w-[900px] mx-auto p-4 md:p-9 pt-8 overflow-x-hidden">
        <h2 className="font-['Baloo_2'] text-3xl md:text-4xl font-black text-center mb-8">Choose a game! 🎮</h2>
        
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
          {modes.map((modeInfo, i) => {
            const locked = modeInfo.premium && !isPremium;
            return (
              <div key={modeInfo.mode} className="relative h-full w-full">
                {locked && (
                  <div className="absolute inset-0 bg-white/60 backdrop-blur-sm z-20 rounded-[32px] flex flex-col items-center justify-center p-6 text-center transform transition-all duration-300">
                    <span className="text-5xl mb-2">👑</span>
                    <h3 className="font-['Baloo_2'] text-2xl font-black text-[#1a1a2e] mb-1">Premium Mode</h3>
                    <p className="text-sm font-bold text-[#4a4a6a]">Ask your parents to unlock this feature!</p>
                  </div>
                )}
                <Link 
                  to={locked ? '#' : `/game/${childId}/${subject}/${modeInfo.mode}`} 
                  className={`relative block h-full overflow-hidden group rounded-[32px] p-8 text-white no-underline transform transition-all duration-300 ${!locked && 'hover:-translate-y-2 hover:shadow-[0_16px_32px_rgba(0,0,0,0.15)]'} bg-gradient-to-br ${modeInfo.bg}`}
                  style={{ animation: `fadeUp 0.5s ease-out ${i * 0.1}s both` }}
                >
                  <div className="absolute top-[-20%] right-[-10%] text-[140px] opacity-20 transform group-hover:scale-110 transition-transform duration-500 group-hover:rotate-12">
                    {modeInfo.icon}
                  </div>
                  <div className="relative z-10">
                    <span className="text-6xl block mb-4 filter drop-shadow-md">{modeInfo.icon}</span>
                    <h3 className="font-['Baloo_2'] text-4xl font-black mb-1">{modeInfo.title}</h3>
                    <p className="font-bold opacity-90 text-lg">{modeInfo.label}</p>
                  </div>
                </Link>
              </div>
            );
          })}
        </div>
      </main>

      <style>{`
        @keyframes fadeUp {
          from { opacity: 0; transform: translateY(20px); }
          to { opacity: 1; transform: translateY(0); }
        }
      `}</style>
    </div>
  );
}
