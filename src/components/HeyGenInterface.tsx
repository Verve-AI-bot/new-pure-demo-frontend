import React, { useState, useRef, useEffect } from 'react';
import StreamingAvatar, { AvatarQuality, StreamingEvents, TaskType, VoiceEmotion } from '@heygen/streaming-avatar';
import { useNavigate } from 'react-router-dom';
import productData from '../components/products.json';
import Modal from 'react-modal';
import { doc, setDoc, arrayUnion } from "firebase/firestore";
import { db } from '@/api/firebaseConfig';
import { useProductClick } from './productClickedContext';
Modal.setAppElement('#root'); // Set the root app element for accessibility


export const HeyGenInterface: React.FC<{ userId: string; onClose: () => void }> = ({ userId, onClose }) => {
    const [conversationLog, setConversationLog] = useState<any[]>([]);
    const [avatar, setAvatar] = useState<StreamingAvatar | null>(null);
    const [sessionData, setSessionData] = useState<any>(null);
    const [isVideoVisible, setIsVideoVisible] = useState<boolean>(true);
    const [status, setStatus] = useState<string[]>([]);
    const [avatarStopped, setAvatarStopped] = useState<Boolean>(false);
    const [avatarResponse, setAvatarResponse] = useState<string>('');
    const [aggregatedMessage, setAggregatedMessage] = useState<string>('');
    const [rawResponses, setRawResponses] = useState<any[]>([]);
    const [dialogOpen, setDialogOpen] = useState(false);
    const [isMicOn, setIsMicOn] = useState<boolean>(true);
    const [isLoading, setIsLoading] = useState<boolean>(false);
    const [startTime, setStartTime] = useState<Date | null>(null);
    const [currentMessageIndex, setCurrentMessageIndex] = useState(0);
    const { productNotClicked, setProductNotClicked } = useProductClick();

    const [productRecommendations, setProductRecommendations] = useState<{ id: number; name: string; description: string; image: string }[]>([]);

    const navigate = useNavigate();

    const keywordActions: Record<string, string> = productData.reduce((actions, product) => {
        const normalizedName = product.name.toLowerCase().trim();
        actions[normalizedName] = `/product/${product.id}`;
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
        Object.keys(replacements).forEach((pattern) => {
            const regex = new RegExp(pattern, 'gi');
            cleanedText = cleanedText.replace(regex, replacements[pattern]);
        });
        cleanedText = cleanedText
            .replace(/\s*([.,:!?])\s*/g, '$1 ')
            .replace(/\s*-\s*/g, '-')
            .replace(/\s+/g, ' ')
            .trim();
        return cleanedText;
    };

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



    // Keywords for comparisons and categories (using regular expressions)
    const comparisonKeywords = [
        /compare/i,
        /vs\.?/i,  // Matches "vs" or "vs."
        /versus/i,
        /difference between/i,
        /better than/i,
        /which is better/i
    ];

    const categoryKeywords = [
        /serums?/i,
        /shampoos?/i,
        /moisturizers?/i,
        /toners?/i,
        /masks?/i,
        /cleansers?/i,
        /eye creams?/i,
        /scrubs?/i,
        /body wash/i,
    ];



const checkForKeywords = (text: string) => {
  const cleanedText = cleanText(text, replacements);
  const lowercasedText = cleanedText.toLowerCase();
  const matchedProducts: any[] = [];

  Object.keys(keywordActions).forEach((keyword) => {
            const regex = new RegExp(`\\b${keyword}\\b`, 'i');
            if (regex.test(lowercasedText)) {
      const productDetails = getProductDetails(keyword);
                if (productDetails) matchedProducts.push(productDetails);
    }
  });

  if (matchedProducts.length > 0) {
            setProductRecommendations((prevRecommendations) => [
                ...prevRecommendations,
                ...matchedProducts.filter((newProduct) => !prevRecommendations.some((p) => p.id === newProduct.id)),
            ]);
            setProductNotClicked(true)
    setDialogOpen(true);
    setAvatarStopped(true);
  }
};

useEffect(() => {
  console.log("Updated recommendations:", productRecommendations);
}, [productRecommendations]);

useEffect(() => {
    if (productRecommendations.length > 0) {
        navigate("/recommendations", {
            state: {
                message: "Here are some recommendations for you!",
                recommendations: productRecommendations,
                key: Date.now(), // 👈 Unique key to force route re-evaluation
            },
        });
    }
}, [productRecommendations]);




    const updateStatus = (message: string) => {
        const timestamp = new Date().toLocaleTimeString();
        setStatus((prev) => [...prev, `[${timestamp}] ${message}`]);
        console.log(`[Debug: ${timestamp}] ${message}`);
    };



    const fetchAccessToken = async (): Promise<string> => {
        const apiKey = import.meta.env.VITE_HEYGEN_API_KEY;
        if (!apiKey) {
            updateStatus('No API key found.');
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
        setIsLoading(true);
        setStartTime(new Date());
        updateStatus('Initializing avatar session...');
        try {
            const token = await fetchAccessToken();
            const newAvatar = new StreamingAvatar({ token });
            setAvatar(newAvatar);

            const session = await newAvatar.createStartAvatar({
                quality: AvatarQuality.Medium,
                avatarName: 'June_HR_public',
                knowledgeId: '825da15946564e9cb7d885c6b62a3a10',
                voice: { emotion: VoiceEmotion.EXCITED },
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

            newAvatar.on(StreamingEvents.AVATAR_TALKING_MESSAGE, (event) => {
                const chunk = event.detail.message;
                 let avatarReply = "";
                avatarReply += chunk;

                // If the message is complete, process it
                if (isMessageComplete(chunk)) {
                    console.log("Avatar full message:", avatarResponse);
                    avatarReply = ""; // Reset for the next message
                }

                function isMessageComplete(chunk: string) {
                    // Add logic here to determine if the message is complete.
                    // For instance, if the response ends with a period or other punctuation.
                    return chunk.endsWith(".") || chunk.endsWith("!") || chunk.endsWith("?");
                }
                setTimeout(() => {
                    const normalizedText = chunk.replace(/\s+/g, ' ').trim();
                    setAggregatedMessage((prev) => (prev ? `${prev} ${normalizedText}` : normalizedText));
                    setAvatarResponse(normalizedText);
                    setRawResponses((prev) => [...prev, chunk]);
                    updateStatus(`Avatar response after delay: ${normalizedText}`);
                }, 2000);
            });

            await newAvatar.startVoiceChat();
            setIsMicOn(true);
            updateStatus('Microphone turned on automatically.');
          
            await newAvatar.speak({ text: 'Welcome to Pure Skincare! I’m excited to help you shop. Can you tell me about your skincare or haircare needs?', taskType: TaskType.REPEAT });
            updateStatus('Avatar greeted the user.');
        } catch (error) {
            updateStatus(`Error initializing avatar session: ${String(error)}`);
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        if (avatarStopped) {
            console.log('Avatar stopped speaking.');
            logConversation('avatar', aggregatedMessage);
            setAggregatedMessage('');
            setAvatarStopped(false);
        }
    }, [aggregatedMessage, avatarStopped]);

    useEffect(() => {
        if (aggregatedMessage.trim()) {
            checkForKeywords(aggregatedMessage);
        }
    }, [aggregatedMessage]);

    const handleStreamReady = (event: any) => {
        updateStatus('Avatar stream is ready.');
        if (event.detail && videoRef.current) {
            videoRef.current.srcObject = event.detail;
            videoRef.current.onloadedmetadata = () => {
                videoRef.current?.play()
                    .then(() => updateStatus('Video started playing.'))
                    .catch((err) => updateStatus(`Error playing video: ${String(err)}`));
            };
        } else {
            updateStatus('Stream is not available.');
        }
    };

    const storeConversationLogInDB = async () => {
        try {
            console.log('Storing conversation log in Firestore...');
            const userDocRef = doc(db, 'conversationSessions', userId);
            await setDoc(userDocRef, {
                sessionId: userId,
                messages: arrayUnion(...conversationLog),
                lastInteraction: new Date().toISOString(),
            }, { merge: true });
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
        const endTime = new Date();
        storeConversationLogInDB();
        const engagementSeconds = startTime ? Math.floor((endTime.getTime() - startTime.getTime()) / 1000) : 0;

        try {
            const userDocRef = doc(db, 'conversationSessions', userId);
            await setDoc(userDocRef, {
                sessionId: userId,
                messages: arrayUnion(...conversationLog),
                engagementSeconds,
                lastInteraction: endTime.toISOString(),
            }, { merge: true });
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
            avatar.speak({ text: "It's been a while!  Tell me about your skin/hair type.", taskType: TaskType.REPEAT });
        }
        setAggregatedMessage((prev) => `${prev}\nIt's been a while! Tell me about your skin/hair type.`);
    };

    const storeProductClickInDB = async (productId: number, productName: string) => {
        try {
            console.log(`User clicked on product: ${productName} (ID: ${productId})`);
            const userDocRef = doc(db, 'conversationSessions', userId);
            await setDoc(userDocRef, {
                clickedProducts: arrayUnion({ productId, productName, clickedAt: new Date().toISOString() }),
            }, { merge: true });
            console.log('Successfully logged product click in Firestore.');
        } catch (error) {
            console.error('Error logging product click in Firestore:', error);
        }
    };


    let silenceTimeout;

    const resetSilenceTimer = () => {
        clearTimeout(silenceTimeout);
        silenceTimeout = setTimeout(() => {
            handleUserSilence();
        }, 80000);
    };

    useEffect(() => {
        if (avatar) {
            avatar.on(StreamingEvents.AVATAR_TALKING_MESSAGE, resetSilenceTimer);
            resetSilenceTimer();
        }
        return () => {
            clearTimeout(silenceTimeout);
            if (avatar) avatar.off(StreamingEvents.AVATAR_TALKING_MESSAGE, resetSilenceTimer);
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
            initializeAvatarSession();
        }, 10);
        return () => clearTimeout(delay);
    }, []);

    const handlePauseResume = async () => {
        if (!avatar) return;
        try {
            if (isMicOn) {
                await avatar.closeVoiceChat();
                await avatar.interrupt();
                setIsMicOn(false);
            } else {
                await avatar.startVoiceChat();
                setIsMicOn(true);
            }
        } catch (error) {
            console.error("Error pausing/resuming:", error); // More specific error logging
        }
    };

    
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

    useEffect(() => {
        let intervalId;
        if (isLoading) {
            intervalId = setInterval(() => {
                setCurrentMessageIndex((prevIndex) => (prevIndex + 1) % quirkyMessages.length);
            }, 3000);
        } else {
            clearInterval(intervalId);
        }
        return () => clearInterval(intervalId);
    }, [isLoading]);
    return (
        <div className="flex-1 w-full flex justify-center items-center relative mt-1">
            {isLoading && (
                <div className="absolute inset-0 flex flex-col items-center justify-center bg-white bg-opacity-80 rounded-md">
                    <div className="animate-spin rounded-full h-6 w-6 border-t-2 border-b-2 border-orange-500"></div>
                    <p className="text-xs text-gray-600 mt-3 px-2 text-center">{quirkyMessages[currentMessageIndex]}</p>
                </div>
            )}
    
            {isVideoVisible && (
                <video ref={videoRef} className="w-28 h-44 rounded-md shadow-lg object-cover" autoPlay aria-label="Video feed" playsInline />
            )}
    
            {isVideoVisible && (
                <button
                    onClick={async () => {
                        await terminateAvatarSession();
                        onClose();
                    }}
                    className="absolute top-1.5 right-1.5 bg-gray-100 text-gray-800 px-1 py-0.5 text-[10px] rounded-full shadow-md hover:bg-gray-200 transition"
                    style={{ zIndex: 9999 }}
                >
                    ✕
                </button>
            )}
    
            {isVideoVisible && (
                <button
                    className="absolute bottom-1.5 right-1.5 bg-orange-600 text-white text-[10px] px-1.5 py-0.5 rounded-full shadow-md hover:bg-orange-700 transition"
                    onClick={handlePauseResume}
                >
                    {isMicOn ? "⏸" : "▶"}
                </button>
            )}
        </div>
    );
    
};