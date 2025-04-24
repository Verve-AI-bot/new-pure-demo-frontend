import React, { useState, useRef, useEffect } from 'react';
import Daily from '@daily-co/daily-js';
import { Room } from 'livekit-client';

export default function VideoAgent() {
  const [avatarID, setAvatarID] = useState('June_HR_public');
  const [voiceID, setVoiceID] = useState('');
  const [taskInput, setTaskInput] = useState('');
  const [status, setStatus] = useState('');
  const videoRef = useRef(null);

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
      const eventData = JSON.parse(event.data);
      console.log('WebSocket message:', eventData);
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

  const sendText = async (text: string, taskType = 'talk') => {
    if (!session.current.info) return updateStatus('No active session');

    await fetch(`${API_CONFIG.serverUrl}/v1/streaming.task`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${session.current.token}`,
      },
      body: JSON.stringify({
        session_id: session.current.info.session_id,
        text,
        task_type: taskType,
      }),
    });

    updateStatus(`Sent text (${taskType}): ${text}`);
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

    
    // const socket = new WebSocket(`wss://videoagentbaseline-t3jk.onrender.com/user-audio-input?${pipecatParams}`);

    const socket = new WebSocket(`wss://videoagent.onrender.com/user-audio-input?${pipecatParams}`);

    socket.addEventListener('open', () => {
      console.log('Audio WebSocket connection established');
      updateStatus('Audio stream started');
    });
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

  // ✅ Prevent duplicate initialization in Strict Mode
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
  }, []);

  return (
    <div className="max-w-3xl mx-auto bg-white p-5 rounded-lg shadow-md">
      <video ref={videoRef} className="w-full max-h-[400px] border rounded-lg my-5" autoPlay></video>
    </div>
  );
}
