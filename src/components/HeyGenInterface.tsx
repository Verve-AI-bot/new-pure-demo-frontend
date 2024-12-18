import React, { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import StreamingAvatar, { AvatarQuality, StreamingEvents, TaskType } from "@heygen/streaming-avatar";

export const HeyGenInterface: React.FC = () => {
  const [avatar, setAvatar] = useState<StreamingAvatar | null>(null);
  const avatarRef = useRef<StreamingAvatar | null>(null); // Ref for immediate access to avatar
  const [avatarResponse, setAvatarResponse] = useState<string>("");
  const [isListening, setIsListening] = useState<boolean>(false);
  const [isSessionActive, setIsSessionActive] = useState<boolean>(false);
  const sessionActiveRef = useRef<boolean>(false); // Ref for session state
  const recognitionRef = useRef<any>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const isRecognitionActive = useRef<boolean>(false);

  const navigate = useNavigate(); // For in-app navigation

  // Map product names to IDs
  const productIds = {
    "Hydration Serum": "1",
    "Daily Moisturizer": "2",
    "Soothing Face Mask": "3",
  };

  const updateStatus = (message: string) => {
    console.log(`[Status]: ${message}`);
  };

  useEffect(() => {
    sessionActiveRef.current = isSessionActive;
  }, [isSessionActive]);

  useEffect(() => {
    avatarRef.current = avatar; // Keep the ref in sync with the state
  }, [avatar]);

  const fetchAccessToken = async (): Promise<string> => {
    const apiKey = import.meta.env.VITE_HEYGEN_API_KEY;
    if (!apiKey) {
      updateStatus("No API key found. Ensure VITE_HEYGEN_API_KEY is set.");
      throw new Error("API key missing.");
    }

    try {
      const response = await fetch("https://api.heygen.com/v1/streaming.create_token", {
        method: "POST",
        headers: { "x-api-key": apiKey },
      });

      if (!response.ok) {
        const errorText = await response.text();
        updateStatus(`Token fetch failed: ${errorText}`);
        throw new Error(`API error: ${response.status}`);
      }

      const data = await response.json();
      updateStatus("Access token fetched.");
      return data.data.token;
    } catch (error) {
      updateStatus(`Token fetch error: ${error}`);
      throw error;
    }
  };

  const initializeSpeechRecognition = () => {
    const SpeechRecognition =
      (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;

    if (!SpeechRecognition) {
      updateStatus("Speech recognition is unsupported in this browser.");
      return null;
    }

    const recognition = new SpeechRecognition();
    recognition.continuous = true;
    recognition.interimResults = false;
    recognition.lang = "en-US";

    recognition.onstart = () => {
      isRecognitionActive.current = true;
      setIsListening(true);
      updateStatus("Voice recognition started.");
    };

    recognition.onresult = async (event: any) => {
      const transcript = Array.from(event.results)
        .map((result) => result[0].transcript)
        .join("");
      updateStatus(`Recognized input: "${transcript}"`);

      if (sessionActiveRef.current) {
        await sendTextToAvatar(transcript);
      } else {
        updateStatus("Session is not active. Ignoring input.");
      }
    };

    recognition.onerror = (event: any) => {
      updateStatus(`Voice recognition error: ${event.error}`);
    };

    recognition.onend = () => {
      isRecognitionActive.current = false;
      setIsListening(false);
      if (sessionActiveRef.current) {
        updateStatus("Voice recognition stopped. Restarting...");
        recognition.start();
      }
    };

    return recognition;
  };

  const createAvatarSession = async () => {
    if (isSessionActive) {
      updateStatus("Session already active. Skipping initialization.");
      return;
    }

    try {
      const token = await fetchAccessToken();
      const newAvatar = new StreamingAvatar({ token });
      setAvatar(newAvatar);
      avatarRef.current = newAvatar; // Update ref immediately

      await newAvatar.createStartAvatar({
        quality: AvatarQuality.Medium,
        avatarName: "73c84e2b886940099c5793b085150f2f",
        knowledgeId: "386047c1c8e24d8c93a6c3fea214c224",
      });

      updateStatus("Avatar session created.");
      setIsSessionActive(true);
      sessionActiveRef.current = true;

      newAvatar.on(StreamingEvents.STREAM_READY, (event: any) => {
        const videoElement = videoRef.current;
        if (event.detail && videoElement) {
          videoElement.srcObject = event.detail;
          videoElement.play().catch(() => updateStatus("Error playing video."));
        }

        updateStatus("Stream ready.");
        startVoiceRecognition();
      });

      newAvatar.on(StreamingEvents.AVATAR_TALKING_MESSAGE, (message: any) => {
        const response = message?.detail?.message || "";
        setAvatarResponse((prev) => {
          const newResponse = `${prev} ${response}`.trim();
          updateStatus(newResponse);

          navigateBasedOnResponse(newResponse); // Trigger navigation based on the response
          return newResponse;
        });
      });


      newAvatar.on(StreamingEvents.STREAM_DISCONNECTED, () => {
        updateStatus("Stream disconnected.");
        if (videoRef.current) videoRef.current.srcObject = null;
        terminateAvatarSession();
      });
    } catch (error) {
      updateStatus(`Error creating avatar session: ${error}`);
    }
  };

  const sendTextToAvatar = async (text: string) => {
    const currentAvatar = avatarRef.current; // Access avatar from ref

    if (!currentAvatar) {
      updateStatus("Cannot send text. Avatar is not initialized.");
      return;
    }

    try {
      await currentAvatar.speak({ text, taskType: TaskType.TALK });
      updateStatus("Text sent to avatar.");
    } catch (error) {
      updateStatus(`Error sending text: ${error}`);
    }
  };

  const terminateAvatarSession = async () => {
    const currentAvatar = avatarRef.current;

    if (!currentAvatar) {
      updateStatus("No active avatar session to terminate.");
      return;
    }

    try {
      await currentAvatar.stopAvatar();
      setAvatar(null);
      avatarRef.current = null; // Clear the ref
      setIsSessionActive(false);
      sessionActiveRef.current = false;
      updateStatus("Avatar session terminated.");
    } catch (error) {
      updateStatus(`Error terminating session: ${error}`);
    }
    stopVoiceRecognition();
  };

  const startVoiceRecognition = () => {
    if (!recognitionRef.current) {
      recognitionRef.current = initializeSpeechRecognition();
    }
    if (!isRecognitionActive.current) {
      recognitionRef.current?.start();
    }
  };

  const stopVoiceRecognition = () => {
    if (isRecognitionActive.current) {
      recognitionRef.current?.stop();
    }
  };

  const navigateBasedOnResponse = (response: string) => {
    // Normalize the response: remove special characters, extra spaces, and fix split words
    const normalizedResponse = response
      .replace(/[^a-zA-Z0-9\s]/g, "") // Remove special characters
      .replace(/\s+/g, " ") // Replace multiple spaces with a single space
      .replace(/(\b[a-zA-Z])\s+([a-zA-Z]\b)/g, "$1$2") // Fix split words like 'hyd ration' -> 'hydration'
      .toLowerCase();
  
    updateStatus(`Normalized Avatar Response: ${normalizedResponse}`);
  
    // Loop through productIds to find a match
    Object.keys(productIds).forEach((product) => {
      const normalizedProduct = product
        .replace(/[^a-zA-Z0-9\s]/g, "")
        .replace(/\s+/g, " ")
        .replace(/(\b[a-zA-Z])\s+([a-zA-Z]\b)/g, "$1$2") // Normalize product names the same way
        .toLowerCase();
  
      updateStatus(`Checking match for: ${normalizedProduct}`);
  
      if (normalizedResponse.includes(normalizedProduct)) {
        const productId = productIds[product];
        updateStatus(`Navigating to product page: ${product}`);
        navigate(`/product/${productId}`);
      }
    });
  };
  
  

  useEffect(() => {
    return () => {
      terminateAvatarSession();
    };
  }, []);

  return (
    <div className="fixed top-5 right-5 w-96 bg-white p-6 rounded-lg shadow-lg z-50 space-y-4">
      <h2 className="text-xl font-bold text-neutral-800">HeyGen Assistant</h2>
      <video ref={videoRef} className="w-full rounded-lg shadow-md" autoPlay></video>
      {avatarResponse && (
        <div className="p-4 bg-neutral-100 border border-neutral-300 rounded-lg">
          <h3 className="text-lg font-bold text-neutral-700">Avatar Says:</h3>
          <p className="text-neutral-600">{avatarResponse}</p>
        </div>
      )}
      <div className="flex justify-between">
        <button
          onClick={createAvatarSession}
          className="px-4 py-2 bg-green-500 text-white rounded-lg hover:bg-green-600 transition"
        >
          Start Session
        </button>
        <button
          onClick={terminateAvatarSession}
          className="px-4 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600 transition"
        >
          End Session
        </button>
      </div>
      <div className="text-sm">
        <span className="font-semibold">Microphone Status: </span>
        {isListening ? "Listening..." : "Inactive"}
      </div>
    </div>
  );
};
