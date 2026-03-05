import React, { useState, useRef, useEffect } from 'react';
import YouTube from 'react-youtube'; 
import SpaceTimeline from './SpaceTimeline';
import CodeEditor from './CodeEditor'; 
import VoiceViva from './VoiceViva';
import { Maximize } from 'lucide-react';

const TOPICS = [
  {
    id: 0,
    title: "Planet Arrays",
    videoId: "NTHVTY6w2Co", 
    checkpoints: [
      { time: 15, title: "Mid-Lecture Array Challenge", isFinal: false },
      { time: 45, title: "Final Array Challenge & Viva", isFinal: true }  
    ]
  },
  {
    id: 1,
    title: "Planet Linked Lists",
    videoId: "oAja8-Ulz6o",
    checkpoints: [
      { time: 20, title: "Node Creation Challenge", isFinal: false },
      { time: 60, title: "Reversal Challenge & Viva", isFinal: true }
    ]
  },
  {
    id: 2,
    title: "Planet Trees",
    videoId: "-DzowlcaUmE",
    checkpoints: [
      { time: 25, title: "Binary Tree Traversal", isFinal: false },
      { time: 70, title: "Depth-First Search & Viva", isFinal: true }
    ]
  }
];

export default function MainWorkspace() {
  const [hasStarted, setHasStarted] = useState(false);
  const [currentTopicIndex, setCurrentTopicIndex] = useState(0);
  
  const [phase, setPhase] = useState('flying'); 
  const [videoInterrupted, setVideoInterrupted] = useState(false);
  const [currentCheckpointIndex, setCurrentCheckpointIndex] = useState(0);

  const playerRef = useRef(null);
  const progressIntervalRef = useRef(null);

  // 🔥 CHECK FOR COURSE COMPLETION FIRST!
  const isCourseComplete = currentTopicIndex >= TOPICS.length;

  useEffect(() => {
    return () => clearInterval(progressIntervalRef.current);
  }, []);

  const handleArrival = () => {
    setPhase('video');
  };

  const startProgressTracker = (player) => {
    if (progressIntervalRef.current) clearInterval(progressIntervalRef.current);

    progressIntervalRef.current = setInterval(() => {
      // If we are currently interrupted, do not check the time!
      if (videoInterrupted) return;

      const currentTopic = TOPICS[currentTopicIndex];
      // Prevent crashing if topic doesn't exist
      if (!currentTopic) return; 

      const currentTime = player.getCurrentTime();
      const currentCheckpoint = currentTopic.checkpoints[currentCheckpointIndex];

      if (currentCheckpoint && currentTime >= currentCheckpoint.time) {
        player.pauseVideo(); 
        setVideoInterrupted(true);
        clearInterval(progressIntervalRef.current); 
      }
    }, 1000); 
  };

  const onPlayerReady = (event) => {
    playerRef.current = event.target;
    // Only auto-play if we are in the video phase!
    if (phase === 'video') {
      event.target.playVideo();
    }
  };

  const onPlayerStateChange = (event) => {
    if (event.data === 1 && !videoInterrupted) {
      startProgressTracker(event.target);
    } else {
      clearInterval(progressIntervalRef.current);
    }
  };

  const enterFullscreenIDE = () => {
    if (document.documentElement.requestFullscreen) {
      document.documentElement.requestFullscreen().catch(e => console.log(e));
    }
    setPhase('ide');
  };

  // 🔥 UPDATED LOGIC TO HANDLE MID-VIDEO VS END-VIDEO JUMPS
  const handleIdeSuccess = () => {
    if (document.exitFullscreen && document.fullscreenElement) {
      document.exitFullscreen().catch(e => console.log(e));
    }
    
    const currentTopic = TOPICS[currentTopicIndex];
    
    // Are there more checkpoints left in this video?
    if (currentCheckpointIndex < currentTopic.checkpoints.length - 1) {
      // YES: Move to the next checkpoint and unpause the video!
      setCurrentCheckpointIndex(prev => prev + 1);
      setPhase('video'); 
      setVideoInterrupted(false);
      
      // Auto-resume video
      if (playerRef.current) {
        playerRef.current.playVideo();
      }
    } else {
      // NO: This was the final checkpoint. Jump to the next planet!
      setVideoInterrupted(false);
      setCurrentCheckpointIndex(0);
      setPhase('flying'); 
      setCurrentTopicIndex(prev => prev + 1); 
    }
  };

  // We don't need handleVivaSuccess anymore since it's built into handleIdeSuccess, 
  // but kept to prevent errors if you still reference it anywhere.

  if (!hasStarted) {
    return (
      <div className="w-screen h-screen bg-slate-950 flex flex-col items-center justify-center text-white relative overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-indigo-900/20 via-slate-950 to-slate-950"></div>
        <div className="z-10 flex flex-col items-center animate-in fade-in slide-in-from-bottom-8 duration-1000">
          <div className="w-24 h-24 mb-8 rounded-full border-b-2 border-indigo-500 animate-spin">
            <div className="w-full h-full rounded-full border-t-2 border-cyan-400 animate-pulse"></div>
          </div>
          <h1 className="text-5xl font-black uppercase tracking-[0.3em] mb-4 text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 to-cyan-400">
            Orbit Builder
          </h1>
          <p className="text-slate-400 tracking-widest mb-12 text-lg uppercase">
            Data Structures & Algorithms
          </p>
          <button 
            onClick={() => setHasStarted(true)}
            className="group relative px-10 py-4 bg-indigo-600 hover:bg-indigo-500 text-white font-bold tracking-[0.2em] rounded overflow-hidden transition-all shadow-[0_0_40px_rgba(79,70,229,0.4)] hover:shadow-[0_0_60px_rgba(79,70,229,0.6)]"
          >
            <span className="relative z-10">INITIATE LAUNCH SEQUENCE</span>
          </button>
        </div>
      </div>
    );
  }

  // 🔥 THE SECTOR CLEARED FINALE SCREEN!
  if (isCourseComplete) {
    return (
      <div className="w-screen h-screen bg-[#15202B] flex flex-col items-center justify-center font-sans text-white overflow-hidden relative">
        <div className="absolute inset-0 bg-gradient-to-b from-[#04AA6D]/10 to-transparent opacity-50 pointer-events-none"></div>
        <div className="absolute inset-0 z-0 pointer-events-none opacity-40" 
             style={{ backgroundImage: 'radial-gradient(circle, #ffffff 1px, transparent 1px), radial-gradient(circle, #ffffff 1px, transparent 1px)', backgroundSize: '50px 50px, 100px 100px', backgroundPosition: '0 0, 25px 25px' }}>
        </div>
        <div className="z-10 text-center flex flex-col items-center max-w-2xl p-8 bg-[#1D2A35] rounded-2xl border border-[#04AA6D]/30 shadow-[0_0_50px_rgba(4,170,109,0.1)]">
          <div className="w-24 h-24 mb-6 rounded-full bg-[#04AA6D]/20 flex items-center justify-center border-2 border-[#04AA6D] shadow-[0_0_30px_rgba(4,170,109,0.4)] animate-bounce">
            <svg className="w-12 h-12 text-[#04AA6D]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M5 13l4 4L19 7" />
            </svg>
          </div>
          <h1 className="text-4xl font-black text-white mb-2 tracking-widest uppercase">Sector Cleared</h1>
          <h2 className="text-xl font-bold text-[#04AA6D] mb-6 tracking-widest uppercase">Orbit Secure Clearance Granted</h2>
          <p className="text-[#A0AAB2] mb-10 leading-relaxed">
            You have successfully navigated all planetary data structures, bypassed the strict syntax protocols, and passed the final AI Viva interrogations.
          </p>
          <button onClick={() => window.location.reload()} className="px-8 py-4 bg-[#04AA6D] hover:bg-[#059862] text-white font-bold rounded-lg uppercase tracking-[0.2em] shadow-lg transition-all">
            Return to Base
          </button>
        </div>
      </div>
    );
  }

  const currentTopic = TOPICS[currentTopicIndex];

  return (
    <div className="relative w-screen h-screen overflow-hidden bg-black text-white">
      
      {/* 🔥 UNIVERSAL STARS BACKGROUND: This ensures stars are always visible behind planets! */}
      <div 
        className="absolute inset-0 z-[1] pointer-events-none opacity-40" 
        style={{ 
          backgroundImage: 'radial-gradient(circle, #ffffff 1px, transparent 1px), radial-gradient(circle, #ffffff 1px, transparent 1px)', 
          backgroundSize: '50px 50px, 100px 100px', 
          backgroundPosition: '0 0, 25px 25px' 
        }}
      ></div>

      <div className="absolute inset-0 z-[2]">
        <SpaceTimeline 
          currentTopicIndex={currentTopicIndex} 
          isFlying={phase === 'flying'} 
          onArrival={handleArrival} 
        />
      </div>

      <div className={`absolute inset-0 z-10 flex flex-col items-center justify-center bg-black transition-opacity duration-500 ${phase === 'video' ? 'opacity-100' : 'opacity-0 pointer-events-none'}`}>
        
        {/* Removed max-w-5xl, aspect-video, rounded corners, and borders. Now it's 100% full screen! */}
        <div className="relative w-full h-full bg-black overflow-hidden">
          
          <div className={`absolute inset-0 ${videoInterrupted ? 'opacity-0 pointer-events-none' : 'opacity-100'} transition-opacity duration-300`}>
            <YouTube 
              videoId={currentTopic.videoId}
              opts={{
                width: '100%',
                height: '100%',
                playerVars: {
                  autoplay: 0, 
                  modestbranding: 1,
                  rel: 0,
                  origin: typeof window !== 'undefined' ? window.location.origin : ''
                }
              }}
              className="absolute top-0 left-0 w-full h-full"
              iframeClassName="w-full h-full"
              onReady={onPlayerReady}
              onStateChange={onPlayerStateChange}
            />
          </div>

          {videoInterrupted && (
            <div className="absolute inset-0 z-20 bg-slate-950/90 flex flex-col items-center justify-center text-center p-8 animate-in fade-in duration-500 backdrop-blur-md">
              <div className="w-16 h-16 rounded-full border-4 border-red-500 border-t-transparent animate-spin mb-6"></div>
              <h2 className="text-3xl md:text-4xl font-black uppercase tracking-widest text-white mb-2 text-red-400">
                Signal Intercepted
              </h2>
              <h3 className="text-xl font-bold text-slate-300 mb-8">
                {currentTopic.checkpoints[currentCheckpointIndex]?.title}
              </h3>
              <p className="text-slate-400 mb-10 max-w-lg">
                To resume the transmission, you must prove your logic in the isolated terminal.
              </p>
              <button 
                onClick={enterFullscreenIDE}
                className="flex items-center gap-3 bg-indigo-600 text-white px-8 py-4 rounded font-bold text-lg hover:bg-indigo-500 transition-all shadow-[0_0_20px_rgba(79,70,229,0.4)]"
              >
                <Maximize className="w-6 h-6" />
                Enter Secure Terminal
              </button>
            </div>
          )}
        </div>
      </div>
      
      {phase === 'ide' && (
        <div className="fixed inset-0 z-[9999] bg-[#282A35] w-screen h-screen flex flex-col">
          
          <div className="w-full h-12 bg-[#15202B] border-b border-[#38444D] flex items-center px-4 justify-between shrink-0 shadow-md">
            <div className="flex gap-2">
              <div className="w-3.5 h-3.5 rounded-full bg-[#ff5f57] border border-black/20"></div>
              <div className="w-3.5 h-3.5 rounded-full bg-[#febc2e] border border-black/20"></div>
              <div className="w-3.5 h-3.5 rounded-full bg-[#28c840] border border-black/20"></div>
            </div>
            <span className="text-sm font-semibold text-white tracking-wide flex items-center gap-2">
              Orbit Secure Terminal <span className="text-[#A0AAB2] mx-2">|</span> {currentTopic.title}
            </span>
            <div className="w-10"></div>
          </div>

          <div className="flex-grow relative overflow-hidden flex items-center justify-center">
            {/* 🔥 Pass down the dynamic props based on current checkpoint! */}
            <CodeEditor 
              onComplete={handleIdeSuccess} 
              requiresViva={currentTopic.checkpoints[currentCheckpointIndex]?.isFinal}
              buttonText={currentTopic.checkpoints[currentCheckpointIndex]?.isFinal ? "Initiate Hyperjump" : "Resume Transmission"}
            />
          </div>
          
        </div>
      )}
    </div>
  );
}