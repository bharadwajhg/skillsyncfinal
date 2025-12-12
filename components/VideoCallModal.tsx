
import React, { useEffect, useRef, useState } from 'react';
import { Mic, MicOff, Video as VideoIcon, VideoOff, PhoneOff, User, MoreVertical, Settings } from 'lucide-react';

interface VideoCallModalProps {
  recipientName: string;
  recipientAvatar?: string;
  isVideo: boolean;
  onClose: () => void;
}

const VideoCallModal: React.FC<VideoCallModalProps> = ({ recipientName, recipientAvatar, isVideo, onClose }) => {
  const localVideoRef = useRef<HTMLVideoElement>(null);
  const [stream, setStream] = useState<MediaStream | null>(null);
  const [isMuted, setIsMuted] = useState(false);
  const [isVideoOff, setIsVideoOff] = useState(!isVideo);
  const [callStatus, setCallStatus] = useState('Connecting...');
  const [duration, setDuration] = useState(0);

  useEffect(() => {
    // 1. Access Real Hardware
    const startCall = async () => {
      try {
        const mediaStream = await navigator.mediaDevices.getUserMedia({
          video: isVideo,
          audio: true
        });
        setStream(mediaStream);
        if (localVideoRef.current) {
          localVideoRef.current.srcObject = mediaStream;
        }
        
        // Simulate connection delay
        setTimeout(() => setCallStatus('Connected'), 1500);
      } catch (err) {
        console.error("Error accessing media devices:", err);
        setCallStatus('Failed to access camera/mic');
      }
    };

    startCall();

    // Timer
    const timer = setInterval(() => {
        setDuration(prev => prev + 1);
    }, 1000);

    return () => {
      // Cleanup: Stop all tracks (Turn off camera light)
      if (stream) {
        stream.getTracks().forEach(track => track.stop());
      }
      clearInterval(timer);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Toggle Video Track
  const toggleVideo = () => {
    if (stream) {
      const videoTrack = stream.getVideoTracks()[0];
      if (videoTrack) {
        videoTrack.enabled = !videoTrack.enabled;
        setIsVideoOff(!videoTrack.enabled);
      } else {
        // If we started with audio only, we might need to renegotiate, 
        // but for this demo, we'll just toggle UI state if no track exists.
        setIsVideoOff(!isVideoOff);
      }
    }
  };

  // Toggle Audio Track
  const toggleMic = () => {
    if (stream) {
      const audioTrack = stream.getAudioTracks()[0];
      if (audioTrack) {
        audioTrack.enabled = !audioTrack.enabled;
        setIsMuted(!audioTrack.enabled);
      }
    }
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <div className="fixed inset-0 z-50 bg-[#0f172a] flex flex-col animate-in fade-in duration-300">
      
      {/* Header */}
      <div className="absolute top-0 left-0 right-0 p-6 flex justify-between items-start z-10 bg-gradient-to-b from-black/70 to-transparent">
         <div>
             <h2 className="text-2xl font-bold text-white shadow-black drop-shadow-md">{recipientName}</h2>
             <p className="text-white/80 text-sm flex items-center gap-2">
                 <span className={`w-2 h-2 rounded-full ${callStatus === 'Connected' ? 'bg-green-500 animate-pulse' : 'bg-yellow-500'}`}></span>
                 {callStatus} • {formatTime(duration)}
             </p>
         </div>
         <div className="bg-white/10 p-2 rounded-full backdrop-blur-md">
             <Settings className="text-white" size={20} />
         </div>
      </div>

      {/* Main Content Area */}
      <div className="flex-1 relative flex items-center justify-center overflow-hidden">
          
          {/* Remote User Placeholder (Since we can't connect P2P without server in this demo) */}
          <div className="absolute inset-0 flex items-center justify-center bg-gradient-to-br from-skill-900 to-skill-800">
              <div className="flex flex-col items-center animate-pulse">
                   <div className="w-32 h-32 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 p-[2px] mb-4 shadow-[0_0_40px_rgba(59,130,246,0.3)]">
                       <div className="w-full h-full rounded-full bg-skill-900 overflow-hidden flex items-center justify-center">
                           {recipientAvatar ? (
                               <img src={recipientAvatar} alt={recipientName} className="w-full h-full object-cover" />
                           ) : (
                               <User size={64} className="text-white/50" />
                           )}
                       </div>
                   </div>
                   <p className="text-skill-400">Remote Feed (Simulated)</p>
              </div>
          </div>

          {/* Local User Video (Real Hardware Feed) - Draggable/Floating style */}
          <div className="absolute bottom-24 right-6 w-32 md:w-48 aspect-[3/4] bg-black rounded-2xl overflow-hidden shadow-2xl border border-white/20 transform hover:scale-105 transition-transform">
              {!isVideoOff ? (
                  <video 
                    ref={localVideoRef} 
                    autoPlay 
                    muted // Always mute local video to prevent feedback loop
                    playsInline 
                    className="w-full h-full object-cover mirror-mode"
                    style={{ transform: 'scaleX(-1)' }} // Mirror effect
                  />
              ) : (
                  <div className="w-full h-full flex items-center justify-center bg-gray-900">
                      <User className="text-gray-500" />
                  </div>
              )}
              <div className="absolute bottom-2 left-2 text-[10px] text-white bg-black/50 px-2 py-0.5 rounded">You</div>
          </div>
      </div>

      {/* Control Bar */}
      <div className="h-24 bg-[#1e293b] border-t border-skill-700 flex items-center justify-center gap-6 pb-4">
          
          <button 
            onClick={toggleMic}
            className={`p-4 rounded-full transition-all ${isMuted ? 'bg-red-500 hover:bg-red-600 text-white' : 'bg-skill-700 hover:bg-skill-600 text-white'}`}
          >
              {isMuted ? <MicOff size={24} /> : <Mic size={24} />}
          </button>

          <button 
            onClick={onClose}
            className="p-4 rounded-full bg-red-600 hover:bg-red-700 text-white shadow-lg shadow-red-600/30 transform hover:scale-110 transition-all px-8"
          >
              <PhoneOff size={28} />
          </button>

          <button 
            onClick={toggleVideo}
            className={`p-4 rounded-full transition-all ${isVideoOff ? 'bg-red-500 hover:bg-red-600 text-white' : 'bg-skill-700 hover:bg-skill-600 text-white'}`}
          >
              {isVideoOff ? <VideoOff size={24} /> : <VideoIcon size={24} />}
          </button>

          <button className="p-3 rounded-full bg-skill-900/50 text-skill-400 hover:text-white absolute right-8 hidden md:block">
              <MoreVertical size={20} />
          </button>
      </div>
    </div>
  );
};

export default VideoCallModal;
