import React, { useState, useRef, useEffect } from 'react';
import Daily from '@daily-co/daily-js';
import { Room } from 'livekit-client';

export default function VideoAgent() {
  const [avatarID, setAvatarID] = useState('June_HR_public');
  const [voiceID, setVoiceID] = useState('');
  const [status, setStatus] = useState('');
  const [transcript, setTranscript] = useState('');
  const videoRef = useRef(null);

  const API_CONFIG = {
    apiKey: "NWRjODM5OTk4YWNhNGY5OGE2NTAxMDY0YmM2OTNhMjMtMTc0Njk0MTE1NA==",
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

  const connectWebSocket = async (sessionId: string) => {
    const params = new URLSearchParams({
      session_id: sessionId,
      session_token: session.current.token,
      silence_response: 'false',
      opening_text: 'Hello, how can I help you?',
      stt_language: 'en',
    });

    const wsUrl = `wss://${new URL(API_CONFIG.serverUrl).hostname}/v1/ws/streaming.chat?${params}`;
    webSocket.current = new WebSocket(wsUrl);

    webSocket.current.addEventListener('message', (event) => {
      console.log('[WebSocket Message]', event.data);
      try {
        const data = JSON.parse(event.data);

        // Check for LLM response
        if (data.type === 'llm_response' && data.text) {
          console.log('[LLM Response Detected]', data.text);
          setTranscript((prev) => `${prev}\nLLM: ${data.text}`);
        }
        // DEBUG: Display any transcript-like message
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

  const startAudioStream = () => {
  if (!session.current.info) return updateStatus('Cannot start audio: No session info');

  dailyCall.current = Daily.createCallObject();
  dailyCall.current.join({ url: 'https://pivots.daily.co/room-shreyas' });

  const pipecatParams = new URLSearchParams({
    session_id: session.current.info.session_id,
    session_token: session.current.info.access_token,
    realtime_endpoint: session.current.info.realtime_endpoint,
  });

  const socket = new WebSocket(`ws://localhost:8000/user-audio-input?${pipecatParams}`);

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

        // Clean up text (remove extra spaces, newlines, and punctuation)
        let cleanedText = data.content.trim().replace(/\s+/g, ' ').replace(/[^\w\s]/g, '');

        console.log('[Cleaned Transcript]', cleanedText);

        // Update transcript with the cleaned text
        setTranscript((prev) =>
          data.is_final ? `${cleanedText}\n` : `${cleanedText}...`
        );

        // Check if the transcript contains any product name
        productList.forEach(product => {
          // Create a case-insensitive regular expression for each product
          const productRegex = new RegExp(`\\b${product}\\b`, 'i');

          // Log the result for each product
          if (productRegex.test(cleanedText)) {
            console.log(`[Product Detected]`, product);
          } else {
            console.log(`[Product Not Detected]`, product);
          }
        });
      }
    } catch (err) {
      console.error('Error parsing audio WebSocket message:', err);
    }
  });

  // Ensure WebSocket connection is closed when the session ends
  return socket;
};



  const closeSession = async () => {
    if (!session.current.info) return updateStatus('No active session');

    await fetch(`${API_CONFIG.serverUrl}/v1/streaming.stop`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${session.current.token}`,
      },
      body: JSON.stringify({ session_id: session.current.info.session_id }),
    });

    webSocket.current?.close();
    room.current?.disconnect();
    if (videoRef.current) videoRef.current.srcObject = null;
    session.current = {};
    updateStatus('Session closed');
  };

  const initialized = useRef(false);

  useEffect(() => {
    if (initialized.current) return;
    initialized.current = true;

    const initialize = async () => {
      await createNewSession();
      await startStreaming();
      startAudioStream();
    };
    initialize();

    // Cleanup function for WebSocket and media stream
    return () => {
      webSocket.current?.close();
      dailyCall.current?.leave();
    };
  }, []);

  return (
    <div className="max-w-3xl mx-auto bg-white p-5 rounded-lg shadow-md">
      <video ref={videoRef} className="w-full max-h-[400px] border rounded-lg my-5" autoPlay></video>

      <div className="mt-4 p-4 border border-blue-400 rounded bg-gray-50 text-sm text-gray-800">
        <strong>Live Transcript:</strong>
        <div className="whitespace-pre-wrap mt-2">{transcript || 'Waiting for transcript...'}</div>
      </div>

      <div className="mt-4 p-2 text-xs text-gray-500 whitespace-pre-wrap bg-gray-100 rounded border">
        <strong>Status Log:</strong>
        <pre>{status}</pre>
      </div>
    </div>
  );
}
