// HeyGenInterface.tsx
import React, { useState, useRef, useEffect } from 'react';
import StreamingAvatar, { AvatarQuality, StreamingEvents, TaskType, VoiceEmotion } from '@heygen/streaming-avatar';
import { useNavigate } from 'react-router-dom';
import productData from '../components/products.json';
import Modal from 'react-modal';
import { doc, setDoc, arrayUnion } from "firebase/firestore";
import { db } from '@/api/firebaseConfig';
Modal.setAppElement('#root'); // Set the root app element for accessibility

export const HeyGenInterface: React.FC<{ userId: string; onClose: () => void }> = ({ userId, onClose }) => {
  const [conversationLog, setConversationLog] = useState<any[]>([]); // To store conversation logs
  const [avatar, setAvatar] = useState<StreamingAvatar | null>(null);
  const [sessionData, setSessionData] = useState<any>(null);
  const [isVideoVisible, setIsVideoVisible] = useState<boolean>(true);
  const [status, setStatus] = useState<string[]>([]);
  const [avatarStopped, setAvatarStopped] = useState<Boolean>(false); // Buffer for avatar's response
  const [avatarResponse, setAvatarResponse] = useState<string>('');
  const [aggregatedMessage, setAggregatedMessage] = useState<string>('');
  const [rawResponses, setRawResponses] = useState<any[]>([]);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [isMicOn, setIsMicOn] = useState<boolean>(true);
  const [isLoading, setIsLoading] = useState<boolean>(false); // Loader state
  const [startTime, setStartTime] = useState<Date | null>(null); // Track session start time

  const [productRecommendations, setProductRecommendations] = useState<{ id: number; name: string; description: string; image: string }[]>([]);
  const [showRecommendationsInPage, setShowRecommendationsInPage] = useState<boolean>(false); // New state

  const getProductDetails = (keyword: string) => {
    const normalizedKeyword = keyword.toLowerCase().trim();
    const product = productData.find((p) => p.name.toLowerCase() === normalizedKeyword);
    return product || null;
  };

  const logConversation = (role: 'user' | 'avatar', message: string) => {
    const timestamp = new Date().toISOString();
    const logEntry = { timestamp, role, message };
    setConversationLog((prevLog) => [...prevLog, logEntry]);
    console.log(`[${timestamp}] ${role.toUpperCase()}: ${message}`);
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
    'Gent\\s*le\\s*Hair\\s*Mask': 'Gentle Hair Mask',
    'Her\\s*bal\\s*Shampoo': 'Herbal Shampoo',
    'Jade\\s*Roller': 'Jade Roller',
    'N\\s*our\\s*ishing\\s*Shampoo': 'Nourishing Shampoo',
    'Clar\\s*ifying\\s*Shampoo': 'Clarifying Shampoo',
    'Her\\s*bal\\s*Body\\s*Wash': 'Herbal Body Wash'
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

      if (isMatch) {
        const productDetails = getProductDetails(keyword);
        if (productDetails) {
          matchedProducts.push(productDetails); // Add the matched product to the array
        }
      }
    });

    // Update state once with all matched products
    if (matchedProducts.length > 0) {
      setProductRecommendations((prevRecommendations) => {
        // Merge new matches with existing recommendations, avoiding duplicates
        const uniqueProducts = [
          ...prevRecommendations,
          ...matchedProducts.filter(
            (newProduct) => !prevRecommendations.some((p) => p.id === newProduct.id)
          ),
        ];if (uniqueProducts.length > 2) {
          // Navigate to ProductPage with filtered products
          navigate('/shop', { state: { filteredProducts: uniqueProducts } });
          logConversation('user', 'Navigated to Product Page with filtered products.');
        } else {
          // Open the modal for 2 or fewer recommendations
          setDialogOpen(true);
        }
        return uniqueProducts;
      });

    

      setAvatarStopped(true);
    }
  };

  const updateStatus = (message: string) => {
    const timestamp = new Date().toLocaleTimeString();
    setStatus((prev) => [...prev, `[${timestamp}] ${message}`]);
    console.log(`[Debug: ${timestamp}] ${message}`);
  };

  const handleDialogClose = () => {
    setDialogOpen(false);
    setProductRecommendations([]);
    setAggregatedMessage(''); // Optionally clear the aggregated message
    setShowRecommendationsInPage(false); // Reset the page recommendations display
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
    setIsLoading(true); // Show loader
    setStartTime(new Date()); // Set start time when session initializes

    updateStatus('Initializing avatar session...');
    try {
      const token = await fetchAccessToken();
      const newAvatar = new StreamingAvatar({ token });
      setAvatar(newAvatar);

      const session = await newAvatar.createStartAvatar({
        quality: AvatarQuality.Medium,
        avatarName: 'Judy_Teacher_Standing_public',
        knowledgeId: '386047c1c8e24d8c93a6c3fea214c224',
        voice: {
          emotion: VoiceEmotion.EXCITED,
        },
      });

      setSessionData(session);
      updateStatus('Avatar session initialized successfully.');
      updateStatus(`Session Data: ${JSON.stringify(session)}`);

      newAvatar.on(StreamingEvents.STREAM_READY, handleStreamReady);
      newAvatar.on(StreamingEvents.STREAM_DISCONNECTED, handleStreamDisconnected);

      newAvatar.on(StreamingEvents.USER_TALKING_MESSAGE, (event) => {
        const userMessage = event.detail.message;
        logConversation('user', userMessage);
        setAvatarStopped(false);
      });

      newAvatar.on(StreamingEvents.AVATAR_TALKING_MESSAGE, (message: any) => {
        const responseText = message?.detail?.message || 'No response text available';

        const normalizedText = responseText.replace(/\s+/g, ' ').trim();
        setAggregatedMessage((prev) => {
          const updatedMessage = prev ? `${prev} ${normalizedText}` : normalizedText;
          return updatedMessage;
        });
        newAvatar.on(StreamingEvents.AVATAR_STOP_TALKING, () => {
          // Log the full message when the avatar stops speaking
          setAvatarStopped(true);
        });

        setAvatarResponse(normalizedText);
        setRawResponses((prev) => [...prev, message]);
      });

      // Automatically start voice chat (microphone) after the session is ready
      await newAvatar.startVoiceChat();
      setIsMicOn(true);
      updateStatus('Microphone turned on automatically.');

      // Make the avatar greet the user
      await newAvatar.speak({
        text: 'Hi',
        taskType: TaskType.TALK,
      });
      updateStatus('Avatar greeted the user.');
    } catch (error) {
      updateStatus(`Error initializing avatar session: ${String(error)}`);
    }
    finally {
      setIsLoading(false); // Hide loader
    }
  };

  useEffect(() => {
    if (avatarStopped) {
      console.log('Avatar stopped speaking.');
      logConversation('avatar', aggregatedMessage); // Log the current message
      setAggregatedMessage(''); // Clear the aggregated message
      setAvatarStopped(false); // Reset the stop flag
    }
  }, [aggregatedMessage, avatarStopped]);

  useEffect(() => {
    if (aggregatedMessage.trim()) {
      checkForKeywords(aggregatedMessage); // Perform keyword matching in real-time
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
    } else {
      updateStatus('Stream is not available.');
    }
  };

  const storeConversationLogInDB = async () => {
    try {
      console.log('Storing conversation log in Firestore...');
      const userDocRef = doc(db, 'conversationSessions', userId);

      // Update or merge the conversation log
      await setDoc(
        userDocRef,
        {
          sessionId: userId,
          messages: arrayUnion(...conversationLog),
          lastInteraction: new Date().toISOString(),
        },
        { merge: true } // Merge to retain existing data
      );

      console.log('Successfully stored conversation log in Firestore.');
    } catch (error) {
      console.error('Error storing conversation log in Firestore:', error);
    }
  };

  const handleStreamDisconnected = () => {
    updateStatus('Avatar stream disconnected.');
    if (videoRef.current) videoRef.current.srcObject = null;
  };

  const terminateAvatarSession = async () => {
    const endTime = new Date(); // Capture session end time

    storeConversationLogInDB();
    const engagementSeconds = startTime ? Math.floor((endTime.getTime() - startTime.getTime()) / 1000) : 0;

    try {
      // Log session details to Firestore
      const userDocRef = doc(db, 'conversationSessions', userId);
      await setDoc(
        userDocRef,
        {
          sessionId: userId,
          messages: arrayUnion(...conversationLog),
          engagementSeconds,
          lastInteraction: endTime.toISOString(),
        },
        { merge: true }
      );

      console.log(`Engagement duration: ${engagementSeconds} seconds.`);
    } catch (error) {
      console.error('Error storing session data in Firestore:', error);
    }
    updateStatus('Terminating avatar session...');
    avatar?.closeVoiceChat();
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

  const storeProductClickInDB = async (productId: number, productName: string) => {
    try {
      console.log(`User clicked on product: ${productName} (ID: ${productId})`);
      const userDocRef = doc(db, 'conversationSessions', userId);

      // Update the user's document with the clicked product details
      await setDoc(
        userDocRef,
        {
          clickedProducts: arrayUnion({
            productId,
            productName,
            clickedAt: new Date().toISOString(),
          }),
        },
        { merge: true } // Merge to retain existing data
      );

      console.log('Successfully logged product click in Firestore.');
    } catch (error) {
      console.error('Error logging product click in Firestore:', error);
    }
  };

  const handleDialogConfirm = (productId: number) => {
    const product = productRecommendations.find((p) => p.id === productId);
    if (product) {
      // Log the product click
      storeProductClickInDB(productId, product.name);

      // Navigate to the product page
      const route = `/product/${productId}`;
      navigate(route);

      // Clear modal and conversation context
      setAggregatedMessage('');
      setDialogOpen(false);
      setProductRecommendations([]);
      setShowRecommendationsInPage(false); // Reset the page recommendations display
      logConversation('user', `Navigating to product page for: ${product.name} (ID: ${productId})`);
    }
  };

  let silenceTimeout: NodeJS.Timeout;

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

  useEffect(() => {
    const delay = setTimeout(() => {
      initializeAvatarSession(); // Call the function after the delay
    }, 10); // 10ms delay (adjust as needed)

    return () => clearTimeout(delay); // Cleanup the timeout if the component unmounts
  }, []);

  return (
    <div className="fixed bottom-4 right-4 w-24 h-24 bg-white rounded-full shadow-lg flex items-center justify-center z-50">
      {isLoading && (
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="loader animate-spin w-6 h-6 border-2 border-gray-400 border-t-transparent rounded-full"></div>
        </div>
      )}

      {isVideoVisible && (
        <video
          ref={videoRef}
          className="w-full h-full object-cover rounded-full"
          autoPlay
          aria-label="Video feed"
          style={{ zIndex: 0 }}
          playsInline
        />
      )}

      {isVideoVisible && (
        <button
          onClick={async () => {
            await avatar?.stopAvatar();
            onClose();
          }}
          className="absolute top-1 right-1 w-6 h-6 bg-gray-100 text-gray-800 rounded-full flex items-center justify-center shadow hover:bg-gray-200"
          aria-label="End Session"
          style={{ zIndex: 9999 }}
        >
          ✕
        </button>
      )}

      {/* Modal for 2 or fewer recommendations */}
      {dialogOpen && (
        <Modal
          isOpen={dialogOpen}
          onRequestClose={handleDialogClose} // Correctly invoking the function
          contentLabel="Recommended Products"
          style={{
            overlay: {
              backgroundColor: 'rgba(0, 0, 0, 0.5)',
              zIndex: 1000,
            },
            content: {
              top: '50%',
              left: '50%',
              transform: 'translate(-50%, -50%)',
              width: '90%',
              maxWidth: '600px',
              borderRadius: '8px',
              padding: '20px',
            },
          }}
        >
          <div className="flex justify-between items-center mb-4">
            <h3 className="text-2xl font-bold text-gray-800">Recommended Products</h3>
            {/* Close Button */}
            <button
              onClick={handleDialogClose}
              className="text-gray-600 hover:text-gray-800 focus:outline-none"
              aria-label="Close Modal"
            >
              ✕
            </button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {productRecommendations.map((product) => (
              <div key={product.id} className="p-4 border rounded-lg shadow-md">
                <img
                  src={product.image}
                  alt={product.name}
                  className="object-cover h-32 w-full rounded-lg mb-4"
                />
                <h4 className="text-lg font-semibold text-gray-700">{product.name}</h4>
                <p className="text-sm text-gray-600">{product.description}</p>
                <button
                  onClick={() => handleDialogConfirm(product.id)} // Correctly invoking the function with product.id
                  className="mt-4 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition"
                >
                  View Details
                </button>
              </div>
            ))}
          </div>
        </Modal>
      )}

      {/* Section for more than 2 recommendations */}
      {showRecommendationsInPage && (
        <div className="fixed bottom-32 right-4 w-80 bg-white rounded-lg shadow-lg p-4 z-40 overflow-y-auto max-h-96">
          <div className="flex justify-between items-center mb-4">
            <h3 className="text-xl font-bold text-gray-800">Recommended Products</h3>
            <button
              onClick={handleDialogClose}
              className="text-gray-600 hover:text-gray-800 focus:outline-none"
              aria-label="Close Recommendations"
            >
              ✕
            </button>
          </div>
          <div className="space-y-4">
            {productRecommendations.map((product) => (
              <div key={product.id} className="flex items-center space-x-4">
                <img
                  src={product.image}
                  alt={product.name}
                  className="w-16 h-16 object-cover rounded-lg"
                />
                <div>
                  <h4 className="text-md font-semibold text-gray-700">{product.name}</h4>
                  <p className="text-sm text-gray-600">${parseFloat(product.price.replace('$', '')).toFixed(2)}</p>
                  <button
                    onClick={() => handleDialogConfirm(product.id)}
                    className="mt-1 px-2 py-1 bg-blue-600 text-white text-xs rounded hover:bg-blue-700 transition"
                  >
                    View
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default HeyGenInterface;
