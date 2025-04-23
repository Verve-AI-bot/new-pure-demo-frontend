import React, { useEffect, useRef, useState } from 'react';

interface DailyCallFrame {
  on: (event: string, callback: (data?: any) => void) => void;
  join: (config: { url: string; token: string; iframeStyle?: Record<string, string> }) => Promise<void>;
  leave: () => void;
}

export default function VoiceAgentConnector() {
  const audioRef = useRef<HTMLAudioElement>(null);
  const [isConnected, setIsConnected] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let callFrame: DailyCallFrame | null = null;

    const startCall = async () => {
      try {
        // Fetch session data
        const res = await fetch('https://api.pipecat.daily.co/v1/public/voice-agent/start', {
          method: 'POST',
          headers: {
            'Authorization': 'Bearer pk_f3e4108d-c088-4d9b-bdd4-bee211493164', // replace with your real public API key
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            createDailyRoom: true,
            body: { custom: 'data' }
          }),
        });

        const { dailyRoom, dailyToken } = await res.json();

        // Import Daily.co library
        const DailyIframe = await import('@daily-co/daily-js');
        const daily = DailyIframe.default;

        // Create the call frame
        callFrame = daily.createFrame({
          iframeStyle: {
            position: 'absolute',
            width: '100%',
            height: '100%',
            border: '0',
            zIndex: '9999'
          }
        }) as DailyCallFrame;

        callFrame.on('loaded', () => {
          console.log('Voice agent loaded');
          setIsLoading(false);
        });

        callFrame.on('joined-meeting', () => {
          console.log('Connected to voice agent');
          setIsConnected(true);
        });

        callFrame.join({
          url: dailyRoom,
          token: dailyToken
        });
      } catch (error) {
        console.error('Failed to connect to voice agent:', error);
        setIsLoading(false);
      }
    };

    startCall();

    return () => {
      if (callFrame) {
        callFrame.leave();
      }
    };
  }, []);

  return (
    <div className="p-4 bg-gray-100 rounded-xl shadow-md">
      <h2 className="text-xl font-bold mb-2 flex items-center gap-2">
        <span>🎤</span> Voice Agent
      </h2>
      {isLoading ? (
        <p className="text-gray-700 mb-4">Connecting to your voice assistant...</p>
      ) : isConnected ? (
        <p className="text-green-600 mb-4">Connected to voice agent</p>
      ) : (
        <p className="text-red-600 mb-4">Failed to connect to voice agent</p>
      )}
      <audio ref={audioRef} autoPlay></audio>
    </div>
  );
}
