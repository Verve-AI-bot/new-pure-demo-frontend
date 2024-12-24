import React, { useState, useRef, useEffect } from 'react';
import StreamingAvatar, { AvatarQuality, StreamingEvents, TaskType, VoiceEmotion } from '@heygen/streaming-avatar';
import { useNavigate } from 'react-router-dom';
import { Mic, MicOff } from 'lucide-react';
import productData from '../components/products.json';
import Modal from 'react-modal';

Modal.setAppElement('#root'); // Set the root app element for accessibility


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

  const [productRecommendations, setProductRecommendations] = useState<{ id: number; name: string; description: string; image: string }[]>([]);

  const getProductDetails = (keyword: string) => {
    const normalizedKeyword = keyword.toLowerCase().trim();
    const product = productData.find((p) => p.name.toLowerCase() === normalizedKeyword);
    return product || null;
  };
  
  
  
  
  const videoRef = useRef<HTMLVideoElement>(null);

  const navigate = useNavigate();


  const keywordActions: Record<string, string> = productData.reduce((actions, product) => {
    const normalizedName = product.name.toLowerCase().trim(); // Normalize product name for consistent matching
    actions[normalizedName] = `/product/${product.id}`; // Map product name to its route
    return actions;
  }, {} as Record<string, string>);
  
  

  const replacements = {
    'Hyd\\s*ration\\s*Serum': 'Hydration Serum',
    'Glow\\s*Boost\\s*Serum': 'Glow Boost Serum',
    'Re\\s*juven\\s*ating\\s*Eye\\s*Cream': 'Rejuvenating Eye Cream',
    'So\\s*othing\\s*Face\\s*Mask': 'Soothing Face Mask',
    'Daily\\s*Moist\\s*ur\\s*izer': 'Daily Moisturizer',
    'Ex\\s*fol\\s*iating\\s*Scr\\s*ub': 'Exfoliating Scrub',
    'Refresh\\s*ing\\s*Facial\\s*Ton\\s*er': 'Refreshing Facial Toner',
    'Vitamin\\s*C\\s*Serum': 'Vitamin C Serum',
    'Bright\\s*ening\\s*Ton\\s*er': 'Brightening Toner',
    'Repair\\s*ing\\s*Night\\s*Cream': 'Repairing Night Cream',
    'Nour\\s*ishing\\s*Shampoo': 'Nourishing Shampoo',
    'Clar\\s*ifying\\s*Shampoo': 'Clarifying Shampoo',
    'Gentle\\s*Hair\\s*Mask': 'Gentle Hair Mask',
    'Herbal\\s*Shampoo': 'Herbal Shampoo',
    'Jade\\s*Roller': 'Jade Roller',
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
  
    const matchedProducts: any[] = []; // Array to accumulate matched products
  
    Object.keys(keywordActions).forEach((keyword) => {
      const regex = new RegExp(`\\b${keyword}\\b`, 'i');
      const isMatch = regex.test(lowercasedText);
  
      console.log(`Checking Keyword: "${keyword}" - Match Found: ${isMatch}`);
  
      if (isMatch) {
        const productDetails = getProductDetails(keyword);
        if (productDetails) {
          matchedProducts.push(productDetails); // Add the matched product to the array
        }
      }
    });
  
    // Update state once with all matched products
    if (matchedProducts.length > 0) {
      setProductRecommendations(matchedProducts);
      setDialogOpen(true);
    }
  };
  

  const updateStatus = (message: string) => {
    const timestamp = new Date().toLocaleTimeString();
    setStatus((prev) => [...prev, `[${timestamp}] ${message}`]);
    console.log(`[Debug: ${timestamp}] ${message}`);
  };
  const toggleMic = async () => {
    if (!avatar) {
      updateStatus('Avatar session is not active. Unable to toggle mic.');
      return;
    }
  
    try {
      if (isMicOn) {
        await avatar.closeVoiceChat();
        updateStatus('Microphone turned off.');
      } else {
        await avatar.startVoiceChat();
        updateStatus('Microphone turned on.');
      }
      setIsMicOn(!isMicOn);
    } catch (error) {
      updateStatus(`Error toggling microphone: ${String(error)}`);
    }
  };
  const handleDialogOpen = () => {
    setDialogOpen(true);
  };

  const handleDialogClose = () => {
    setDialogOpen(false);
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
        avatarName: 'Judy_Teacher_Standing_public',
        knowledgeId: '386047c1c8e24d8c93a6c3fea214c224',
        voice:{
          emotion: VoiceEmotion.FRIENDLY

        }
      });
  
      setSessionData(session);
      updateStatus('Avatar session initialized successfully.');
      updateStatus(`Session Data: ${JSON.stringify(session)}`);
  
      newAvatar.on(StreamingEvents.STREAM_READY, handleStreamReady);
      newAvatar.on(StreamingEvents.STREAM_DISCONNECTED, handleStreamDisconnected);
  
      newAvatar.on(StreamingEvents.AVATAR_TALKING_MESSAGE, (message: any) => {
  
        const responseText = message?.detail?.message || 'No response text available';
  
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
        videoRef.current
          ?.play()
          .then(() => updateStatus('Video started playing.'))
          .catch((err) => updateStatus(`Error playing video: ${String(err)}`));
      };
  
      // Start voice chat after stream is ready
      if (avatar) {
        avatar.startVoiceChat().then(() => {
          updateStatus('Voice chat started automatically.');
          setIsMicOn(true); // Ensure mic state reflects voice chat status
        });
      }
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
  

  const handleDialogConfirm = (productId: number) => {
    const route = `/product/${productId}`; // Construct the route dynamically
    navigate(route); // Use the `navigate` function to go to the product page
    setAggregatedMessage(""); // Clear the aggregated message
    setDialogOpen(false); // Close the modal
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
<div className="relative mx-auto p-4">
  {/* Video */}
  {isVideoVisible && (
    <video
  ref={videoRef}
  className="w-full max-w-[240px] aspect-[9/16] rounded-lg shadow-lg object-cover mx-auto"
  autoPlay
  aria-label="Video feed"
/>

  )}

  {/* End Session Button */}
  {isVideoVisible && (
    <button
      onClick={terminateAvatarSession}
      className="absolute top-2 right-4 bg-gray-100 text-gray-800 p-2 rounded-full shadow-md hover:bg-gray-200 transition"
      aria-label="End Session"
    >
      ✕
    </button>
  )}

  {/* Buttons */}
  <div className="flex justify-center space-x-4 mt-6">
    <button
      onClick={initializeAvatarSession}
      className="flex items-center justify-center px-5 py-2 rounded-full bg-blue-500 text-white hover:bg-blue-600 transition shadow-md"
    >
      Chat With Your Skincare Companion
    </button>

    <button
      onClick={toggleMic}
      className={`flex items-center justify-center px-5 py-2 rounded-full ${
        isMicOn ? 'bg-green-500 text-white hover:bg-green-600' : 'bg-red-500 text-white hover:bg-red-600'
      } transition shadow-md`}
    >
      {isMicOn ? <Mic className="w-5 h-5 mr-2" /> : <MicOff className="w-5 h-5 mr-2" />}
      {isMicOn ? 'Mic On' : 'Mic Off'}
    </button>
  </div>
      {/* Conversation Output */}
      {/* <div className="p-6 bg-gray-50 shadow-lg rounded-lg">
  <h3 className="font-serif text-2xl font-bold text-gray-800 mb-4 text-center">
    Conversation Output
  </h3>
  <div className="relative h-56 overflow-y-auto bg-white border border-gray-300 rounded-lg p-4 text-sm text-gray-700">
    {aggregatedMessage ? (
      <p className="whitespace-pre-wrap leading-relaxed">{aggregatedMessage}</p>
    ) : (
      <div className="flex flex-col items-center justify-center h-full">
        <svg
          xmlns="http://www.w3.org/2000/svg"
          fill="none"
          viewBox="0 0 24 24"
          strokeWidth="2"
          stroke="currentColor"
          className="w-12 h-12 text-gray-400 mb-4"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M8 10h.01M12 10h.01M16 10h.01M9 16h6M8 20h8a2 2 0 002-2V6a2 2 0 00-2-2H8a2 2 0 00-2 2v12a2 2 0 002 2z"
          />
        </svg>
        <p className="text-gray-500 text-sm">No conversation output yet.</p>
      </div>
    )}
  </div>
</div> */}


      {/* Product Preview Modal */}
{/* Product Recommendation Modal */}
{dialogOpen && productRecommendations.length > 0 && (
  <Modal
  isOpen={dialogOpen}
  onRequestClose={handleDialogClose}
  contentLabel="Recommended Products"
  style={{
    overlay: {
      backgroundColor: 'rgba(0, 0, 0, 0.5)',
      zIndex: 1000,
    },
    content: {
      top: '50%',
      left: '50%',
      right: 'auto',
      bottom: 'auto',
      marginRight: '-50%',
      transform: 'translate(-50%, -50%)',
      width: '90%',
      maxWidth: '600px',
      borderRadius: '8px',
      padding: '20px',
      boxShadow: '0 4px 6px rgba(0, 0, 0, 0.1)',
    },
  }}
>
  <h3 className="text-2xl font-bold text-gray-800 mb-4">Recommended Products</h3>
  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
    {productRecommendations.map((product) => (
      <div key={product.id} className="p-4 border rounded-lg shadow-md">
        <div className="w-full h-48 flex justify-center items-center overflow-hidden mb-4">
          <img
            src={product.image}
            alt={product.name}
            className="object-cover h-full w-full rounded-lg"
          />
        </div>
        <h4 className="text-lg font-semibold text-gray-700">{product.name}</h4>
        <p className="text-sm text-gray-600">{product.description}</p>
        <button
        onClick={() => handleDialogConfirm(product.id)} // Pass the product ID
        className="mt-4 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition w-full"
      >
          View Details
        </button>
      </div>
    ))}
  </div>
  <div className="flex justify-end mt-4">
    <button
      onClick={handleDialogClose}
      className="px-4 py-2 bg-gray-300 text-gray-800 rounded-lg hover:bg-gray-400 transition"
    >
      Close
    </button>
  </div>
</Modal>


)}

    </div>
  );
};