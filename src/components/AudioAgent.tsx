import React, { useEffect, useRef, useState } from 'react';

interface DailyCallObject {
  on: (event: string, callback: (event?: any) => void) => void;
  join: (config: { url: string; token: string }) => Promise<void>;
  leave: () => void;
  participants: () => Record<string, any>;
}

export default function VoiceAgentConnector() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const audioRef = useRef<HTMLAudioElement>(null);
  const [isConnected, setIsConnected] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const animationFrameRef = useRef<number>();
  const audioContextRef = useRef<AudioContext>();
  const analyserRef = useRef<AnalyserNode>();
  const dataArrayRef = useRef<Uint8Array>();
  const hasStartedRef = useRef(false);

  useEffect(() => {
    if (hasStartedRef.current) return;
    hasStartedRef.current = true;

    let callObject: DailyCallObject | null = null;

    const setupVisualizer = (stream: MediaStream) => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const canvasCtx = canvas.getContext('2d');
      if (!canvasCtx) return;

      const audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
      const analyser = audioContext.createAnalyser();
      const source = audioContext.createMediaStreamSource(stream);

      source.connect(analyser);
      analyser.connect(audioContext.destination);

      analyser.fftSize = 256;
      const bufferLength = analyser.frequencyBinCount;
      const dataArray = new Uint8Array(bufferLength);

      audioContextRef.current = audioContext;
      analyserRef.current = analyser;
      dataArrayRef.current = dataArray;

      const draw = () => {
        animationFrameRef.current = requestAnimationFrame(draw);

        analyser.getByteFrequencyData(dataArray);

        canvasCtx.fillStyle = '#f3f4f6';
        canvasCtx.fillRect(0, 0, canvas.width, canvas.height);

        const barWidth = (canvas.width / bufferLength) * 2.5;
        let x = 0;

        for (let i = 0; i < bufferLength; i++) {
          const barHeight = (dataArray[i] / 255) * canvas.height;

          const gradient = canvasCtx.createLinearGradient(0, canvas.height, 0, canvas.height - barHeight);
          gradient.addColorStop(0, '#f97316');
          gradient.addColorStop(1, '#ef4444');

          canvasCtx.fillStyle = gradient;
          canvasCtx.fillRect(x, canvas.height - barHeight, barWidth, barHeight);

          x += barWidth + 1;
        }
      };

      draw();
    };

    const playStream = (stream: MediaStream) => {
      if (audioRef.current) {
        audioRef.current.srcObject = stream;
        audioRef.current.play().catch((err) => {
          console.warn('Autoplay blocked:', err);
        });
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
          body: JSON.stringify({
            createDailyRoom: true,
            body: { custom: 'data' }
          }),
        });

        const { dailyRoom, dailyToken } = await res.json();

        const DailyIframe = await import('@daily-co/daily-js');
        const daily = DailyIframe.default;

        callObject = daily.createCallObject() as DailyCallObject;

        callObject.on('joined-meeting', () => {
          setIsConnected(true);
          setIsLoading(false);

          const participants = callObject!.participants();
          const remote = Object.values(participants).find((p: any) => p.local === false);

          if (remote?.tracks?.audio?.state === 'playable' && remote.audioTrack) {
            const stream = new MediaStream([remote.audioTrack]);
            playStream(stream);
            setupVisualizer(stream);
          }

          callObject!.on('track-started', (e: any) => {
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
        setIsLoading(false);
      }
    };

    startCall();

    return () => {
      if (callObject) {
        callObject.leave();
      }
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
      if (audioContextRef.current) {
        audioContextRef.current.close();
      }
    };
  }, []);

  return (
    <div className="fixed bottom-4 left-2 right-2 sm:left-auto sm:right-6 z-50 max-w-[22rem] w-full mx-auto">
      <div className="bg-white border border-gray-300 shadow-md rounded-xl overflow-hidden">
        <div className="p-4">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <span className="text-xl">🎤</span>
              <h2 className="text-lg font-medium">Voice Agent</h2>
            </div>
            {isConnected && (
              <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
                Connected
              </span>
            )}
          </div>

          {isLoading ? (
            <div className="flex items-center justify-center py-8">
              <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-orange-500"></div>
              <p className="ml-3 text-gray-600">Connecting...</p>
            </div>
          ) : isConnected ? (
            <div className="space-y-4">
              <canvas
                ref={canvasRef}
                width={300}
                height={80}
                className="w-full rounded-lg bg-gray-50"
              />
            </div>
          ) : (
            <div className="py-4 text-center">
              <p className="text-red-600 text-sm">Failed to connect to voice agent</p>
              <button 
                onClick={() => window.location.reload()} 
                className="mt-2 text-sm text-gray-600 hover:text-gray-800 underline"
              >
                Try again
              </button>
            </div>
          )}
        </div>
      </div>
      <audio ref={audioRef} autoPlay playsInline className="hidden" />
    </div>
  );
}
