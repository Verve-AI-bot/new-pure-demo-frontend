import React, { useState, useRef, useEffect } from 'react';
import Daily from '@daily-co/daily-js';
import { Room } from 'livekit-client';
import { useNavigate } from 'react-router-dom';
import productData from '../components/products.json';

const quirkyMessages = [
  "Loading... Don't worry, we're not applying a snail mask (yet). 🐌😜",
  "Buffering... like your skin after a good exfoliation! ✨🧖‍♀️",
  "Connecting... just like your skin cells after a hydrating serum. 💧🧬",
  "Almost there... getting ready to glow! ✨🌟",
  "Loading... finding the perfect moisturizer for this moment. 🧴🤔",
  "Just a sec... even avatars need a beauty routine. 💅🤖",
  "Hang tight... we're preparing your personalized skincare advice. 📝🧖",
  "Loading... like a face mask absorbing impurities. 🎭💨",
  "Be right back... applying digital sunscreen. ☀️💻🛡️",
];

export default function VideoAgent({ onClose }: { onClose?: () => void }) {
  const [avatarID, setAvatarID] = useState('June_HR_public');
  const [voiceID, setVoiceID] = useState('');
  const [status, setStatus] = useState('');
  const [transcript, setTranscript] = useState('');
  const [productRecommendations, setProductRecommendations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [currentMessageIndex, setCurrentMessageIndex] = useState(0);
  const [isMicOn, setIsMicOn] = useState(true);
  const initialized = useRef(false);
  const [productNotClicked, setProductNotClicked] = useState(true);

  const videoRef = useRef(null);
  const navigate = useNavigate();

  const API_CONFIG = {
    apiKey: "NGZiNTliNTEwODRkNGM0Zjg1ODUyMDkyYTgyZGFhOTItMTczMzAxODI1Nw==",
    serverUrl: "https://api.heygen.com",
  };

  const session = useRef({});
  const mediaStream = useRef(new MediaStream());
  const room = useRef<Room | null>(null);
  const webSocket = useRef<WebSocket | null>(null);
  const dailyCall = useRef<any>(null);

  const updateStatus = (message: string) => {
    const timestamp = new Date().toLocaleTimeString();
    setStatus((prev) => `${prev}[${timestamp}] ${message}\n`);
  };

  const getSessionToken = async () => {
    const res = await fetch(`${API_CONFIG.serverUrl}/v1/streaming.create_token`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-Api-Key': API_CONFIG.apiKey,
      },
    });
    const data = await res.json();
    session.current.token = data.data.token;
    updateStatus('Session token obtained');
  };

  const getProductDetails = (keyword: string) => {
    const normalizedKeyword = keyword.toLowerCase().trim();
    return productData.find((p) => p.name.toLowerCase() === normalizedKeyword) || null;
  };

  const connectWebSocket = async (sessionId: string) => {
    const params = new URLSearchParams({
      session_id: sessionId,
      session_token: session.current.token,
      silence_response: 'false',
      opening_text: 'Welcome to Pure Skincare. I am excited to help you shop. Can you share more about skincare or haircare needs?',
      stt_language: 'en',
    });

    const wsUrl = `wss://${new URL(API_CONFIG.serverUrl).hostname}/v1/ws/streaming.chat?${params}`;
    webSocket.current = new WebSocket(wsUrl);

    webSocket.current.addEventListener('message', (event) => {
      console.log('[WebSocket Message]', event.data);
      try {
        const data = JSON.parse(event.data);
        if (data.type === 'llm_response' && data.text) {
          console.log('[LLM Response Detected]', data.text);
          setTranscript((prev) => `${prev}\nLLM: ${data.text}`);
        }
        if (data.text) {
          console.log('[Transcript Detected]', data.text, 'Final:', data.is_final);
          setTranscript((prev) =>
            data.is_final ? `${data.text}\n` : `${data.text}...`
          );
        }
      } catch (err) {
        console.error('Error parsing WebSocket message:', err);
      }
    });
  };

  const createNewSession = async () => {
    if (!session.current.token) await getSessionToken();

    const res = await fetch(`${API_CONFIG.serverUrl}/v1/streaming.new`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${session.current.token}`,
      },
      body: JSON.stringify({
        quality: 'high',
        avatar_name: avatarID,
        voice: { voice_id: voiceID, rate: 1.0 },
        version: 'v2',
        video_encoding: 'H264',
      }),
    });
    const data = await res.json();
    session.current.info = data.data;
    updateStatus('Session created');

    room.current = new Room({ adaptiveStream: true, dynacast: true });

    room.current.on('trackSubscribed', (track) => {
      mediaStream.current.addTrack(track.mediaStreamTrack);
      if (
        mediaStream.current.getVideoTracks().length > 0 &&
        mediaStream.current.getAudioTracks().length > 0 &&
        videoRef.current
      ) {
        videoRef.current.srcObject = mediaStream.current;
        updateStatus('Media stream ready');
      }
    });

    room.current.on('trackUnsubscribed', (track) => {
      mediaStream.current.removeTrack(track.mediaStreamTrack);
    });

    room.current.on('disconnected', (reason) => {
      updateStatus(`Room disconnected: ${reason}`);
    });

    await room.current.prepareConnection(data.data.url, data.data.access_token);
    await connectWebSocket(data.data.session_id);
  };

  const startStreaming = async () => {
    await fetch(`${API_CONFIG.serverUrl}/v1/streaming.start`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${session.current.token}`,
      },
      body: JSON.stringify({ session_id: session.current.info.session_id }),
    });

    await room.current.connect(session.current.info.url, session.current.info.access_token);
    updateStatus('Streaming started');
  };

  useEffect(() => {
    if (productRecommendations.length > 0) {
      navigate("/recommendations", {
        state: {
          message: "Here are some recommendations for you!",
          recommendations: productRecommendations,
          key: Date.now(),
        },
      });
    }
  }, [productRecommendations]);

  const startAudioStream = () => {
    if (!session.current.info) return updateStatus('Cannot start audio: No session info');

    dailyCall.current = Daily.createCallObject();
    dailyCall.current.join({ url: 'https://pivots.daily.co/room-shreyas' });

    const pipecatParams = new URLSearchParams({
      session_id: session.current.info.session_id,
      session_token: session.current.info.access_token,
      realtime_endpoint: session.current.info.realtime_endpoint,
    });

    const socket = new WebSocket(`wss://videoagentbaseline-t3jk.onrender.com/user-audio-input?${pipecatParams}`);

    socket.addEventListener('open', () => {
      console.log('Audio WebSocket connection established');
      updateStatus('Audio stream started');
    });

    const productList = [
      "Hydration Serum",
      "Glow Boost",
      "Rejuvenating Eye Cream",
      "Daily Moisturizer",
      "Exfoliating Scrub",
      "Refreshing Facial Toner",
      "Nourishing Shampoo",
      "Jade Roller",
      "Clarifying Shampoo",
      "Brightening Toner",
      "Herbal Shampoo",
      "Gentle Hair Mask",
      "Herbal Body Wash",
      "Repairing Night Cream",
      "Vitamin C Serum"
    ];

    socket.addEventListener('message', (event) => {
      console.log('[Audio WS Message]', event.data);

      try {
        const data = JSON.parse(event.data);

        if (data.content) {
          console.log('[Transcript]', data.content);

          let cleanedText = data.content.trim().replace(/\s+/g, ' ').replace(/[^\w\s]/g, '');

          console.log('[Cleaned Transcript]', cleanedText);

          setTranscript((prev) =>
            data.is_final ? `${cleanedText}\n` : `${cleanedText}...`
          );

          productList.forEach(product => {
            const productRegex = new RegExp(`\\b${product}\\b`, 'i');

            if (productRegex.test(cleanedText)) {
              console.log('[Product Detected]', product);

              const productDetails = getProductDetails(product);

              setProductRecommendations(prev => {
                const alreadyExists = prev.some(p => p.id === productDetails.id);
                if (!alreadyExists) {
                  setProductNotClicked(true); // Reset the flag for unclicked product
                  return [...prev, productDetails];
                }
                return prev;
              });
            }
          });
        }
      }
      catch (err) {
        console.error('Error parsing audio WebSocket message:', err);
      }
    });

    return socket;
  };

  const closeSession = async () => {
    if (!session.current.info) return updateStatus('No active session');

    try {
      await fetch(`${API_CONFIG.serverUrl}/v1/streaming.stop`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${session.current.token}`,
        },
        body: JSON.stringify({ session_id: session.current.info.session_id }),
      });
      updateStatus('Streaming stopped');
    } catch (err) {
      console.error('Failed to stop streaming:', err);
    }

    try {
      if (dailyCall.current) {
        await dailyCall.current.leave();
        await dailyCall.current.destroy();
        dailyCall.current = null;
        updateStatus('Daily audio session ended');
      }
    } catch (err) {
      console.error('Error cleaning up Daily call:', err);
    }

    webSocket.current?.close();
    room.current?.disconnect();

    if (videoRef.current) videoRef.current.srcObject = null;
    mediaStream.current = new MediaStream();

    session.current = {};
    setLoading(true);
    updateStatus('Session fully closed');
  };

  const toggleMic = async () => {
    try {
      if (isMicOn) {
        await dailyCall.current?.setLocalAudio(false);
        updateStatus('Mic turned off');
      } else {
        await dailyCall.current?.setLocalAudio(true);
        updateStatus('Mic turned on');
      }
      setIsMicOn((prev) => !prev);
    } catch (error) {
      console.error("Mic toggle error:", error);
    }
  };

  useEffect(() => {
    if (initialized.current) return;
    initialized.current = true;

    const interval = setInterval(() => {
      setLoadingMsgIndex((prev) => (prev + 1) % funMessages.length);
    }, 2500);

    const initialize = async () => {
      await createNewSession();
      await startStreaming();
      startAudioStream();
      setLoading(false); // Loader complete
    };

    initialize();

    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    let intervalId: NodeJS.Timeout;
    if (loading) {
      intervalId = setInterval(() => {
        setCurrentMessageIndex((prev) => (prev + 1) % quirkyMessages.length);
      }, 3000);
    }
    return () => clearInterval(intervalId);
  }, [loading]);

  return (
    <div className="w-full h-full bg-white rounded-md overflow-hidden relative flex justify-center items-center">

      {loading && (
        <div className="absolute inset-0 flex flex-col items-center justify-center bg-white bg-opacity-80 z-10">
          <div className="animate-spin rounded-full h-6 w-6 border-t-2 border-b-2 border-orange-500"></div>
          <p className="text-xs text-gray-600 mt-3 px-2 text-center">{quirkyMessages[currentMessageIndex]}</p>
        </div>
      )}

      <video
        ref={videoRef}
        className="w-32 h-44 rounded-md shadow-lg object-cover"
        autoPlay
        playsInline
        aria-label="Video feed"
        style={{ visibility: loading ? 'hidden' : 'visible' }}
      />

      {!loading && (
        <>
          <button
            onClick={async () => {
              await closeSession();
              if (onClose) onClose();
            }}
            className="absolute top-2 right-2 bg-gray-100 text-gray-800 px-1.5 py-0.5 text-xs rounded-full shadow-md hover:bg-gray-200 transition z-20"
          >
            ✕
          </button>

          <button
            onClick={toggleMic}
            className="absolute bottom-2 right-2 bg-blue-600 text-white text-xs px-2 py-1 rounded-full shadow-md hover:bg-blue-700 transition"
          >
            {isMicOn ? "⏸" : "▶"}
          </button>
        </>
      )}
    </div>
  );
}
