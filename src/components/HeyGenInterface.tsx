import React, { useState, useRef, useEffect } from 'react';
import StreamingAvatar, { AvatarQuality, StreamingEvents } from '@heygen/streaming-avatar';

export const HeyGenInterface: React.FC = () => {
  const [avatar, setAvatar] = useState<StreamingAvatar | null>(null);
  const [sessionData, setSessionData] = useState<any>(null);
  const [userInput, setUserInput] = useState<string>('');
  const [status, setStatus] = useState<string[]>([]);
  const [isListening, setIsListening] = useState<boolean>(false);
  const [compact, setCompact] = useState<boolean>(false);

  const videoRef = useRef<HTMLVideoElement>(null);
  const startButtonRef = useRef<HTMLButtonElement>(null);
  const endButtonRef = useRef<HTMLButtonElement>(null);

  const updateStatus = (message: string) => {
    const timestamp = new Date().toLocaleTimeString();
    setStatus((prev) => [...prev, `[${timestamp}] ${message}`]);
    console.log(`[Debug: ${timestamp}] ${message}`);
  };

  const fetchAccessToken = async (): Promise<string> => {
    const apiKey = import.meta.env.VITE_HEYGEN_API_KEY;
    if (!apiKey) {
      updateStatus('No API key found. Please ensure VITE_HEYGEN_API_KEY is set.');
      throw new Error('No API key provided');
    }
    updateStatus('Fetching access token...');
    try {
      const response = await fetch('https://api.heygen.com/v1/streaming.create_token', {
        method: 'POST',
        headers: { 'x-api-key': apiKey },
      });

      if (!response.ok) {
        const errorText = await response.text();
        updateStatus(`Failed to fetch access token. Status: ${response.status}, Body: ${errorText}`);
        throw new Error(`API returned status ${response.status}`);
      }

      const json = await response.json();
      updateStatus('Access token fetched successfully.');
      return json.data.token;
    } catch (error) {
      updateStatus(`Error fetching access token: ${String(error)}`);
      throw error;
    }
  };

  const initializeAvatarSession = async () => {
    updateStatus('Initializing avatar session...');
    try {
      const token = await fetchAccessToken();
      if (!token) throw new Error('No token returned from fetchAccessToken');

      const newAvatar = new StreamingAvatar({ token });
      setAvatar(newAvatar);

      const session = await newAvatar.createStartAvatar({
        quality: AvatarQuality.Medium,
        avatarName: '73c84e2b886940099c5793b085150f2f',
        knowledgeId: '386047c1c8e24d8c93a6c3fea214c224',
      });

      setSessionData(session);
      updateStatus('Avatar session initialized successfully.');

      if (startButtonRef.current) startButtonRef.current.disabled = true;
      if (endButtonRef.current) {
        endButtonRef.current.disabled = false;
        updateStatus('End Session button enabled.');
      }

      newAvatar.on(StreamingEvents.STREAM_READY, handleStreamReady);
      newAvatar.on(StreamingEvents.STREAM_DISCONNECTED, handleStreamDisconnected);
    } catch (error) {
      updateStatus(`Failed to initialize avatar session: ${String(error)}`);
    }
  };

  const handleStreamReady = (event: any) => {
    updateStatus('Avatar stream is ready.');
    if (event.detail && videoRef.current) {
      videoRef.current.srcObject = event.detail;
      videoRef.current.onloadedmetadata = () => {
        videoRef.current?.play().catch((err) => updateStatus(`Error playing video: ${String(err)}`));
      };
    } else {
      updateStatus('Stream is not available.');
    }
  };

  const handleStreamDisconnected = () => {
    updateStatus('Avatar stream disconnected.');
    if (videoRef.current) videoRef.current.srcObject = null;

    if (startButtonRef.current) startButtonRef.current.disabled = false;
    if (endButtonRef.current) endButtonRef.current.disabled = true;
  };

  const terminateAvatarSession = async () => {
    updateStatus('Terminating avatar session...');
  
    if (!avatar || !sessionData) {
      updateStatus('No active session to terminate.');
      return;
    }
  
    try {
      updateStatus('Stopping avatar session...');
      await avatar.stopAvatar();
      
      updateStatus('Clearing video element...');
      if (videoRef.current) {
        videoRef.current.srcObject = null;
      }
  
      updateStatus('Resetting state...');
      setAvatar(null);
      setSessionData(null);
  
      updateStatus('Avatar session terminated successfully.');

      if (startButtonRef.current) startButtonRef.current.disabled = false;
      if (endButtonRef.current) endButtonRef.current.disabled = true;
    } catch (error) {
      updateStatus(`Failed to terminate avatar session: ${String(error)}`);
    }
  };

  const handleSpeak = async (text: string) => {
    updateStatus(`Attempting to speak text: "${text}"`);
    if (!avatar) {
      updateStatus('Avatar session is not active. Unable to speak.');
      return;
    }
    if (!text.trim()) {
      updateStatus('No input provided. Please enter text to speak.');
      return;
    }

    try {
      await avatar.speak({ text });
      updateStatus(`Avatar spoke: "${text}"`);
      setUserInput('');
    } catch (error) {
      updateStatus(`Failed to make avatar speak: ${String(error)}`);
    }
  };

  const handleVoiceInput = () => {
    const SpeechRecognition =
      (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRecognition) {
      updateStatus('Speech recognition is not supported in this browser.');
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.continuous = false;
    recognition.interimResults = false;
    recognition.lang = 'en-US';

    recognition.onstart = () => {
      setIsListening(true);
      updateStatus('Listening for voice input...');
    };

    recognition.onresult = async (event: any) => {
      const transcript = event.results[0][0].transcript;
      updateStatus(`Recognized voice input: "${transcript}"`);
      setIsListening(false);
      await handleSpeak(transcript); // Auto-trigger Speak with recognized text
    };

    recognition.onerror = (event: any) => {
      updateStatus(`Voice input error: ${event.error}`);
      setIsListening(false);
    };

    recognition.onend = () => {
      setIsListening(false);
    };

    recognition.start();
  };

  useEffect(() => {
    return () => {
      if (avatar && sessionData) {
        avatar.stopAvatar().catch((err) => updateStatus(`Error stopping avatar on unmount: ${String(err)}`));
      }
    };
  }, [avatar, sessionData]);

  return (
    <div
      className={`max-w-4xl mx-auto ${
        compact ? 'p-4 rounded-full bg-neutral-200 flex items-center justify-center' : 'p-8 rounded-lg bg-neutral-50'
      } shadow-md mt-10 ${compact ? 'space-y-0' : 'space-y-6'}`}
    >
      <h2 className="text-2xl font-serif text-center text-neutral-800">
        {compact ? '' : 'Meet Your Skincare Companion: Glowy McGlowFace'}
      </h2>
      <video
        ref={videoRef}
        className={`${
          compact
            ? 'w-24 h-24 rounded-full border border-neutral-300 shadow-lg'
            : 'w-full border border-neutral-200 rounded-md shadow-lg max-h-[300px]'
        }`}
        autoPlay
      ></video>
      {!compact && (
        <>
          <div className="flex flex-col md:flex-row gap-4 justify-center">
            <button
              ref={startButtonRef}
              onClick={initializeAvatarSession}
              className="w-full md:w-auto px-6 py-3 bg-green-500 text-white rounded-md hover:bg-green-600 transition"
            >
              Start Session
            </button>
            <button
              ref={endButtonRef}
              onClick={terminateAvatarSession}
              className="w-full md:w-auto px-6 py-3 bg-red-500 text-white rounded-md hover:bg-red-600 transition"            >
              End Session
            </button>
          </div>
          <div className="flex flex-col md:flex-row gap-4">
            <input
              type="text"
              value={userInput}
              onChange={(e) => setUserInput(e.target.value)}
              placeholder="Type something for Glowy to say..."
              className="flex-1 p-3 border border-neutral-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-400"
            />
            <button
              onClick={() => handleSpeak(userInput)}
              className="w-full md:w-auto px-6 py-3 bg-blue-500 text-white rounded-md hover:bg-blue-600 transition"
            >
              Enter
            </button>
            <button
              onClick={handleVoiceInput}
              className={`w-full md:w-auto px-6 py-3 ${
                isListening ? 'bg-gray-500' : 'bg-yellow-500'
              } text-white rounded-md hover:bg-yellow-600 transition`}
            >
              {isListening ? 'Listening...' : 'Use Voice Input'}
            </button>
          </div>
          <div className="p-4 bg-neutral-100 border border-neutral-300 rounded-lg h-[150px] overflow-y-auto text-sm">
            {status.map((line, index) => (
              <div key={index}>{line}</div>
            ))}
          </div>
        </>
      )}
      <div className="flex justify-center mt-4">
        <button
          onClick={() => setCompact(!compact)}
          className="px-4 py-2 bg-gray-500 text-white rounded-md hover:bg-gray-600 transition"
        >
          {compact ? 'Switch to Large View' : 'Switch to Compact View'}
        </button>
      </div>
    </div>
  );
};
