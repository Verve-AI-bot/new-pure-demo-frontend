import React, { useState, useRef, useEffect } from 'react';
import StreamingAvatar, { AvatarQuality, StreamingEvents, TaskType } from '@heygen/streaming-avatar';
import { useNavigate } from 'react-router-dom';
import { Mic, MicOff } from 'lucide-react';
import productData from '../components/products.json';



export const HeyGenInterface: React.FC = () => {
  const [avatar, setAvatar] = useState<StreamingAvatar | null>(null);
  const [sessionData, setSessionData] = useState<any>(null);
  const [isVideoVisible, setIsVideoVisible] = useState<boolean>(true);
  const [status, setStatus] = useState<string[]>([]);
  const [avatarResponse, setAvatarResponse] = useState<string>('');
  const [aggregatedMessage, setAggregatedMessage] = useState<string>('');
  const [rawResponses, setRawResponses] = useState<any[]>([]);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [dialogRoute, setDialogRoute] = useState<string | null>(null);
  const [isListening, setIsListening] = useState<boolean>(false);
  const [productPreview, setProductPreview] = useState<{ name: string; description: string; image: string } | null>(null);
  const [isMicOn, setIsMicOn] = useState<boolean>(true);


  const [products, setProducts] = useState([]);

  const getProductDetails = (keyword: string) => {
    const normalizedKeyword = keyword.toLowerCase().trim();
    const product = productData.find((p) => p.name.toLowerCase() === normalizedKeyword);
    console.log('Matching Keyword:', normalizedKeyword);
    console.log('Matched Product:', product);
    return product || null;
  };
  
  
  
  
  const videoRef = useRef<HTMLVideoElement>(null);

  const navigate = useNavigate();

  const keywordActions: Record<string, string> = {
    'hydration serum': '/product/1',
    'glow boost serum': '/product/2',
    'soothing face mask': '/product/4',
    'eye cream': '/product/3',
    'daily moisturizer': '/product/5',
    'exfoliating scrub': '/product/6',
  };

  const replacements = {
    'Hyd\\s*ration\\s*Serum': 'Hydration Serum',
    'Glow\\s*Boost\\s*Serum': 'Glow Boost Serum',
    'So\\s*othing\\s*Face\\s*Mask': 'Soothing Face Mask',
    'Daily\\s*Moist\\s*ur\\s*izer': 'Daily Moisturizer',
    'Ex\\s*fol\\s*iating\\s*Scr\\s*ub': 'Exfoliating Scrub',
  };

  const cleanText = (text: string, replacements: Record<string, string>) => {
    let cleanedText = text;
    // Apply replacements for split words or patterns
    Object.keys(replacements).forEach((pattern) => {
      const regex = new RegExp(pattern, 'gi');
      cleanedText = cleanedText.replace(regex, replacements[pattern]);
    });

    // Normalize punctuation spacing and hyphenation
    cleanedText = cleanedText
      .replace(/\s*([.,:!?])\s*/g, '$1 ') // Ensure proper spacing around punctuation
      .replace(/\s*-\s*/g, '-') // Remove spaces around hyphens
      .replace(/\s+/g, ' ') // Replace multiple spaces with a single space
      .trim(); // Trim leading and trailing spaces

    return cleanedText;
  };

  const checkForKeywords = (text: string) => {
    // First, clean the text using replacements
    const cleanedText = cleanText(text, replacements);
    const lowercasedText = cleanedText.toLowerCase();
    console.log('Normalized and Cleaned Text:', lowercasedText);

    Object.keys(keywordActions).forEach((keyword) => {
      const regex = new RegExp(`\\b${keyword}\\b`, 'i');
      const isMatch = regex.test(lowercasedText);

      console.log(`Checking Keyword: "${keyword}" - Match Found: ${isMatch}`);

      if (isMatch) {
        const productDetails = getProductDetails(keyword);
        if (productDetails) {
          setProductPreview(productDetails);
          setDialogRoute(keywordActions[keyword]);
          setDialogOpen(true);
        }
      }
    });
  };

  const updateStatus = (message: string) => {
    const timestamp = new Date().toLocaleTimeString();
    setStatus((prev) => [...prev, `[${timestamp}] ${message}`]);
    console.log(`[Debug: ${timestamp}] ${message}`);
  };
  const toggleMic = () => {
    setIsMicOn(!isMicOn);
  };

  const fetchAccessToken = async (): Promise<string> => {
    const apiKey = import.meta.env.VITE_HEYGEN_API_KEY;
    if (!apiKey) {
      updateStatus('No API key found. Please ensure VITE_HEYGEN_API_KEY is set.');
      throw new Error('No API key provided');
    }

    try {
      updateStatus('Fetching access token...');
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
      const newAvatar = new StreamingAvatar({ token });
      setAvatar(newAvatar);
  
      const session = await newAvatar.createStartAvatar({
        quality: AvatarQuality.Medium,
        avatarName: '73c84e2b886940099c5793b085150f2f',
        knowledgeId: '386047c1c8e24d8c93a6c3fea214c224',
      });
  
      setSessionData(session);
      updateStatus('Avatar session initialized successfully.');
      updateStatus(`Session Data: ${JSON.stringify(session)}`);
  
      newAvatar.on(StreamingEvents.STREAM_READY, handleStreamReady);
      newAvatar.on(StreamingEvents.STREAM_DISCONNECTED, handleStreamDisconnected);
  
      newAvatar.on(StreamingEvents.AVATAR_TALKING_MESSAGE, (message: any) => {
        console.log('Avatar talking message:', message);
  
        const responseText = message?.detail?.message || 'No response text available';
        updateStatus(`Avatar talking: ${responseText}`);
  
        // Normalize and aggregate the response
        const normalizedText = responseText.replace(/\s+/g, ' ').trim();
  
        setAggregatedMessage((prev) => {
          const updatedMessage = prev ? `${prev} ${normalizedText}` : normalizedText;
          console.log('Updated Aggregated Message:', updatedMessage);
          return updatedMessage;
        });
  
        setAvatarResponse(normalizedText);
        setRawResponses((prev) => [...prev, message]);
      });
  
      // Make the avatar greet the user
      await newAvatar.speak({
        text: 'Hi',
        taskType: TaskType.TALK,
      });
      updateStatus('Avatar greeted the user.');
    } catch (error) {
      updateStatus(`Error initializing avatar session: ${String(error)}`);
    }
  };
  

  useEffect(() => {
    if (aggregatedMessage.trim()) {
      console.log('Final Aggregated Message for Keyword Check:', aggregatedMessage);
      checkForKeywords(aggregatedMessage); // Perform keyword matching on the full cleaned message
    }
  }, [aggregatedMessage]);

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
  };

  const terminateAvatarSession = async () => {
    updateStatus('Terminating avatar session...');
    if (!avatar || !sessionData) {
      updateStatus('No active session to terminate.');
      return;
    }
    try {
      await avatar.stopAvatar();
      if (videoRef.current) videoRef.current.srcObject = null;

      setAvatar(null);
      setSessionData(null);
      updateStatus('Avatar session terminated successfully.');
    } catch (error) {
      updateStatus(`Failed to terminate avatar session: ${String(error)}`);
    }
  };
  const handleUserSilence = () => {
    console.log("User is silent. Prompting for response...");
    if (avatar) {
      avatar.speak({
        text: "It's been a while! You can tell me about your skin type or hair type to get started.",
        taskType: TaskType.REPEAT,
      });
    }
    setAggregatedMessage((prev) => `${prev}\nIt's been a while! You can tell me about your skin type or hair type to get started.`);
  };

  const handleSpeak = async (text: string) => {
    updateStatus(`Sending text to avatar: "${text}"`);
    if (!avatar) {
      updateStatus('Avatar session is not active. Unable to send text.');
      return;
    }
    if (!text.trim()) {
      updateStatus('No input provided. Please enter text to send.');
      return;
    }
  
    try {
      // Interrupt the current task if the avatar is speaking
        await avatar.interrupt(); // Call the interruptTask API
        updateStatus('Interrupted current avatar response.');  
      // Send new text to the avatar
      setAvatarResponse('');
      await avatar.speak({ text, taskType: TaskType.TALK });
      updateStatus(`Text sent to avatar: "${text}"`);
    } catch (error) {
      updateStatus(`Failed to send text to avatar: ${String(error)}`);
    }
  };
  

  const handleDialogConfirm = () => {
    if (dialogRoute) {
      navigate(dialogRoute);
      setAggregatedMessage("")
      setDialogOpen(false);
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
  
      // Interrupt the current avatar response and process the new input
      await handleSpeak(transcript);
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

  const toggleVideoVisibility = () => {
    setIsVideoVisible(!isVideoVisible);
  };
  
  const handleDialogCancel = () => {
    setDialogOpen(false);
    setAggregatedMessage("")
  };

  const renderAggregatedMessages = () => {
    if (!aggregatedMessage.trim()) return null;
    return (
      <div className="mt-6 p-4 bg-neutral-100 border border-neutral-300 rounded-lg">
        <h2 className="text-lg font-bold text-neutral-800">Conversation History</h2>
        <p className="text-neutral-600 whitespace-pre-wrap">{aggregatedMessage}</p>
      </div>
    );
  };

  let silenceTimeout;

  const resetSilenceTimer = () => {
    clearTimeout(silenceTimeout);
    silenceTimeout = setTimeout(() => {
      handleUserSilence();
    }, 60000); // Adjust the timeout duration as needed
  }; 

  useEffect(() => {
    if (avatar) {
      avatar.on(StreamingEvents.AVATAR_TALKING_MESSAGE, resetSilenceTimer);
      resetSilenceTimer();
    }
  
    return () => {
      clearTimeout(silenceTimeout);
      if (avatar) {
        avatar.off(StreamingEvents.AVATAR_TALKING_MESSAGE, resetSilenceTimer);
      }
    };
  }, [avatar]);
  

  useEffect(() => {
    return () => {
      if (avatar && sessionData) {
        avatar.stopAvatar().catch((err) => updateStatus(`Error stopping avatar on unmount: ${String(err)}`));
      }
    };
  }, [avatar, sessionData]);
  return (
    <div className="max-w-7xl mx-auto p-8 bg-gray-50 shadow-lg rounded-lg mt-10 space-y-6">
      <h2 className="text-4xl font-bold text-center text-gray-800 font-serif">Meet Your Skincare Companion</h2>

      {/* Draggable and Resizable Video Container */}
      {isVideoVisible && (
        <div
          className={`w-[320px] h-[240px] bg-white border border-gray-300 shadow-lg rounded-lg overflow-hidden ${isVideoVisible ? '' : 'hidden'}`}
        >            <video
              ref={videoRef}
              className="w-full h-full object-cover"
              autoPlay
              aria-label="Video feed"
            ></video>
          </div>
      )}

      {/* Session Controls */}
      <div className="flex justify-center space-x-4">
        <button
          onClick={initializeAvatarSession}
          className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition font-medium"
        >
          Start Session
        </button>
        <button
          onClick={terminateAvatarSession}
          className="px-6 py-3 bg-red-500 text-white rounded-lg hover:bg-red-600 transition font-medium"
        >
          End Session
        </button>
      </div>
      <button
            onClick={handleVoiceInput}
            className="px-6 py-3 bg-green-500 text-white rounded-lg hover:bg-green-600 transition font-medium flex items-center space-x-2"
          >
            {isMicOn ? <Mic className="w-5 h-5" /> : <MicOff className="w-5 h-5" />}<span>{isMicOn ? 'Mic On' : 'Mic Off'}</span>
          </button>
      {/* Conversation Output */}
      <div className="p-4 bg-white shadow-md rounded-lg">
        <h3 className="font-semibold text-gray-700 text-lg mb-2">Conversation Output</h3>
        <div className="h-48 overflow-y-auto bg-gray-50 border border-gray-200 rounded-lg p-4 text-sm text-gray-700">
          {aggregatedMessage || 'No conversation output yet.'}
        </div>
      </div>

      {/* Product Preview Modal */}
      {dialogOpen && productPreview && (
        <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-50">
          <div className="bg-white p-6 rounded-lg shadow-lg space-y-4 w-96">
            <div className="w-full h-48 flex justify-center items-center overflow-hidden">
              <img
                src={productPreview.image}
                alt={productPreview.name}
                className="object-cover h-full w-full rounded-lg"
              />
            </div>
            <h3 className="text-2xl font-bold text-gray-800">{productPreview.name}</h3>
            <div className="flex justify-end space-x-4">
              <button
                onClick={handleDialogCancel}
                className="px-4 py-2 bg-gray-300 text-gray-800 rounded-lg hover:bg-gray-400 transition"
              >
                Cancel
              </button>
              <button
                onClick={handleDialogConfirm}
                className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition"
              >
                Confirm
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
