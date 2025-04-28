import React, { useEffect, useRef, useState } from 'react';
import DailyIframe, { DailyCall } from '@daily-co/daily-js';

interface DailyCallObject extends DailyCall {}

export default function VoiceAgentConnector() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const audioRef = useRef<HTMLAudioElement>(null);
  const [isStarted, setIsStarted] = useState(false);
  const [isConnected, setIsConnected] = useState(false);
  const animationFrameRef = useRef<number>();
  const audioContextRef = useRef<AudioContext>();
  const analyserRef = useRef<AnalyserNode>();
  const dataArrayRef = useRef<Uint8Array>();
  const callObjectRef = useRef<DailyCallObject | null>(null);

  const setupVisualizer = (stream: MediaStream) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
    const analyser = audioContext.createAnalyser();
    const source = audioContext.createMediaStreamSource(stream);

    source.connect(analyser);

    analyser.fftSize = 256;
    const bufferLength = analyser.frequencyBinCount;
    const dataArray = new Uint8Array(bufferLength);

    audioContextRef.current = audioContext;
    analyserRef.current = analyser;
    dataArrayRef.current = dataArray;

    const draw = () => {
      animationFrameRef.current = requestAnimationFrame(draw);

      analyser.getByteFrequencyData(dataArray);

      ctx.clearRect(0, 0, canvas.width, canvas.height);

      const gradient = ctx.createLinearGradient(0, 0, canvas.width, 0);
      gradient.addColorStop(0, '#facc15');  // Yellow
      gradient.addColorStop(1, '#4ade80');  // Green
      ctx.fillStyle = gradient;

      const barWidth = (canvas.width / bufferLength) * 2.5;
      let x = 0;
      for (let i = 0; i < bufferLength; i++) {
        const barHeight = (dataArray[i] / 255) * canvas.height;
        ctx.fillRect(x, (canvas.height - barHeight) / 2, barWidth, barHeight);
        x += barWidth + 1;
      }
    };

    draw();
  };

  const playStream = (stream: MediaStream) => {
    if (audioRef.current) {
      audioRef.current.srcObject = stream;
      audioRef.current.play().catch((err) => console.warn('Autoplay blocked:', err));
    }
  };

  const startCall = async () => {
    try {
      const res = await fetch('https://api.pipecat.daily.co/v1/public/voice-agent/start', {
        method: 'POST',
        headers: {
          'Authorization': 'Bearer pk_f3e4108d-c088-4d9b-bdd4-bee211493164',
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ createDailyRoom: true, body: { custom: 'data' } }),
      });

      const { dailyRoom, dailyToken } = await res.json();
      const callObject = DailyIframe.createCallObject();
      callObjectRef.current = callObject;

      callObject.on('joined-meeting', () => {
        setIsConnected(true);
        const participants = callObject.participants();
        const remote = Object.values(participants).find((p: any) => p.local === false);

        if (remote?.tracks?.audio?.state === 'playable' && remote.audioTrack) {
          const stream = new MediaStream([remote.audioTrack]);
          playStream(stream);
          setupVisualizer(stream);
        }

        callObject.on('track-started', (e: any) => {
          if (e.track.kind === 'audio' && !e.participant.local) {
            const stream = new MediaStream([e.track]);
            playStream(stream);
            setupVisualizer(stream);
          }
        });
      });

      await callObject.join({ url: dailyRoom, token: dailyToken });

    } catch (error) {
      console.error('Failed to connect to voice agent:', error);
    }
  };

  const stopCall = () => {
    if (callObjectRef.current) {
      callObjectRef.current.leave();
      callObjectRef.current = null;
    }
    if (animationFrameRef.current) {
      cancelAnimationFrame(animationFrameRef.current);
    }
    if (audioContextRef.current) {
      audioContextRef.current.close();
    }
    setIsConnected(false);
    setIsStarted(false);
  };

  const handleStart = () => {
    setIsStarted(true);
    startCall();
  };

  useEffect(() => {
    return () => stopCall();
  }, []);

  return (
    <div className="fixed bottom-4 left-4 right-4 sm:left-auto sm:right-6 z-50 flex justify-center">
      <div className="flex items-center bg-white rounded-full border border-gradient-to-r from-yellow-400 to-green-400 p-1 pl-3 shadow-md max-w-lg w-full sm:w-auto">
        <div className="flex-1">
          <canvas ref={canvasRef} width={300} height={40} className="w-full h-10" />
        </div>
        <button
          onClick={isStarted ? stopCall : handleStart}
          className="ml-2 bg-gray-100 hover:bg-gray-200 text-black rounded-full p-2"
        >
          {isStarted ? (
            <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" viewBox="0 0 20 20" fill="currentColor">
              <path fillRule="evenodd" d="M6 4a1 1 0 00-1 1v10a1 1 0 001 1h1a1 1 0 001-1V5a1 1 0 00-1-1H6zm7 0a1 1 0 00-1 1v10a1 1 0 001 1h1a1 1 0 001-1V5a1 1 0 00-1-1h-1z" clipRule="evenodd" />
            </svg> // Pause (Stop)
          ) : (
            <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" viewBox="0 0 20 20" fill="currentColor">
              <path d="M6 4l10 6-10 6V4z" />
            </svg> // Play (Start)
          )}
        </button>
      </div>
      <audio ref={audioRef} autoPlay playsInline className="hidden" />
    </div>
  );
}
