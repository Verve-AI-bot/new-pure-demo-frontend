import React, { useState, useRef, useEffect } from 'react';
import StreamingAvatar, { AvatarQuality, StreamingEvents, TaskType, VoiceEmotion } from '@heygen/streaming-avatar';
import { useNavigate } from 'react-router-dom';
import productData from '../components/products.json';
import Modal from 'react-modal';
import { doc, setDoc, arrayUnion } from "firebase/firestore";
import { db } from '@/api/firebaseConfig';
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
    const [productRecommendations, setProductRecommendations] = useState<{ id: number; name: string; description: string; image: string }[]>([]);

    // New state variables for comparison/category modal
    const [comparisonDialogOpen, setComparisonDialogOpen] = useState(false);
    const [comparisonDialogType, setComparisonDialogType] = useState<"compare" | "category">("compare"); // Default to compare
    const [comparisonDialogData, setComparisonDialogData] = useState<{ keywords?: string[], categoryType?: string }>({});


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

    const extractCategory = (text: string) => {
        for (const regex of categoryKeywords) {
            if (regex.test(text)) {
                const match = text.match(regex);
                if (match) {
                    // Remove the trailing 's' if present, to singularize (e.g., "serums" -> "serum")
                    return match[0].replace(/s$/, '');
                }
            }
        }
        return null; // Or a default category if appropriate
    };

    const checkForComparisonAndCategory = (text: string) => {
        const cleanedText = cleanText(text, replacements);
        const lowercasedText = cleanedText.toLowerCase();

        // Check for comparison keywords
        let comparisonMatch = false;
        for (const regex of comparisonKeywords) {
            if (regex.test(lowercasedText)) {
                comparisonMatch = true;
                break;
            }
        }

        // Check for category keywords
        let categoryMatch = false;
        let matchedCategory: string | null = null;
        for (const regex of categoryKeywords) {
            if (regex.test(lowercasedText)) {
                categoryMatch = true;
                matchedCategory = extractCategory(lowercasedText)
                break;
            }
        }

        if (comparisonMatch) {
            // Extract specific products mentioned for comparison
            const matchedProducts = Object.keys(keywordActions).filter(keyword =>
                new RegExp(`\\b${keyword}\\b`, 'i').test(lowercasedText)
            );

            setComparisonDialogType("compare");
            setComparisonDialogData({ keywords: matchedProducts });
            setComparisonDialogOpen(true);
            setAvatarStopped(true);
        } else if (categoryMatch && matchedCategory) {
            setComparisonDialogType("category");
            setComparisonDialogData({ categoryType: matchedCategory });
            setComparisonDialogOpen(true);
            setAvatarStopped(true);

        }
    };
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
            setDialogOpen(true);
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
        setAggregatedMessage('');
    };

    const handleComparisonDialogClose = () => {
        setComparisonDialogOpen(false);
        setComparisonDialogData({});
        setAggregatedMessage('');
    };

    const handleComparisonDialogConfirm = () => {

        navigate(`/compare/serum`);
        handleComparisonDialogClose();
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
                knowledgeId: '0f303045d84e41f797f6b33682577fe0',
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
            await newAvatar.speak({ text: 'Hi', taskType: TaskType.TALK });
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
            checkForComparisonAndCategory(aggregatedMessage);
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

    const handleDialogConfirm = (productId: number) => {
        const product = productRecommendations.find((p) => p.id === productId);
        if (product) {
            storeProductClickInDB(productId, product.name);
            const route = `/product/${productId}`;
            navigate(route);
            setAggregatedMessage('');
            setDialogOpen(false);
            setProductRecommendations([]);
            logConversation('user', `Navigating to product page for: ${product.name} (ID: ${productId})`);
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
        <div className="fixed top-4 bottom-2 right-4 w-36 h-56 bg-white rounded-md shadow-lg flex flex-col items-center z-50">
            {isLoading && (
                <div className="absolute inset-0 flex flex-col items-center justify-center bg-white bg-opacity-80 rounded-md">
                    <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-orange-500"></div>
                    <p className="text-sm text-gray-600 mt-4 px-4 text-center">{quirkyMessages[currentMessageIndex]}</p>
                </div>
            )}

            {isVideoVisible && (
                <video ref={videoRef} className="w-36 h-56 rounded-md shadow-lg object-cover" autoPlay aria-label="Video feed" playsInline />
            )}

            {isVideoVisible && (
                <button
                    onClick={async () => {
                        await terminateAvatarSession();
                        onClose();
                    }}
                    className="absolute top-2 right-2 bg-gray-100 text-gray-800 px-1.5 py-0.5 text-xs rounded-full shadow-md hover:bg-gray-200 transition"
                    style={{ zIndex: 9999 }}
                >
                    ✕
                </button>
            )}

            {isVideoVisible && (
                <button
                    className="absolute bottom-2 right-2 bg-orange-600 text-white text-xs px-2 py-1 rounded-full shadow-md hover:bg-orange-700 transition"
                    onClick={handlePauseResume}
                >
                    {isMicOn ? "⏸" : "▶"}
                </button>
            )}

            {/* Product Recommendation Modal */}
            {dialogOpen && productRecommendations.length > 0 && (
                <Modal
                    isOpen={dialogOpen}
                    onRequestClose={handleDialogClose}
                    contentLabel="Recommended Products"
                    style={{
                        overlay: { backgroundColor: 'rgba(0, 0, 0, 0.5)', zIndex: 1000 },
                        content: {
                            top: '50%', left: '50%', transform: 'translate(-50%, -50%)', width: '90%',
                            maxWidth: '600px', borderRadius: '8px', padding: '20px', boxShadow: '0 4px 6px rgba(0, 0, 0, 0.1)',
                        },
                    }}
                >
                    <div className="flex justify-between items-center mb-4">
                        <h3 className="text-2xl font-bold text-gray-800">Recommended Products</h3>
                        <button onClick={handleDialogClose} className="text-gray-600 hover:text-gray-800 focus:outline-none" aria-label="Close Modal">✕</button>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        {productRecommendations.map((product) => (
                            <div key={product.id} className="p-4 border rounded-lg shadow-md">
                                <div className="w-full h-48 flex justify-center items-center overflow-hidden mb-4">
                                    <img src={product.image} alt={product.name} className="object-cover h-full w-full rounded-lg" />
                                </div>
                                <h4 className="text-lg font-semibold text-gray-700">{product.name}</h4>
                                <p className="text-sm text-gray-600">{product.description}</p>
                                <button onClick={() => handleDialogConfirm(product.id)} className="mt-4 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition w-full">View Details</button>
                            </div>
                        ))}
                    </div>
                    <div className="flex justify-end mt-4">
                        <button onClick={handleDialogClose} className="px-4 py-2 bg-gray-300 text-gray-800 rounded-lg hover:bg-gray-400 transition">Close</button>
                    </div>
                </Modal>
            )}

            {/* Comparison/Category Modal */}
            <Modal
    isOpen={comparisonDialogOpen}
    onRequestClose={handleComparisonDialogClose}
    contentLabel="Comparison/Category Information"
    style={{
        overlay: {
            backgroundColor: 'rgba(0, 0, 0, 0.5)',
            zIndex: 1000,
        },
        content: {
            top: 'auto',           // Remove top positioning
            left: 'auto',          // Remove left positioning
            right: '20px',         // Position from the right
            bottom: '20px',        // Position from the bottom
            transform: 'none',     // Remove centering transform
            width: 'auto',         // Automatic width based on content
            maxWidth: '300px',    // Limit maximum width
            borderRadius: '8px',
            padding: '16px',       // Reduced padding
            boxShadow: '0 2px 4px rgba(0, 0, 0, 0.2)', // Subtler shadow
            border: 'none',        // Remove border
            overflow: 'hidden',   // prevent scrollbar
        },
    }}
>
    <div className="flex justify-between items-center">
        <h2 className="text-lg font-semibold text-gray-800"> {/* Reduced font size */}
            {comparisonDialogType === "compare" ? "Compare?" : "Category?"}  {/* Simplified title */}
        </h2>
        <button
            onClick={handleComparisonDialogClose}
            className="text-gray-600 hover:text-gray-800 focus:outline-none"
            aria-label="Close Modal"
        >
            ✕
        </button>
    </div>

    {/*  Content (simplified) */}
   {comparisonDialogType === "compare" && comparisonDialogData.keywords && (
        <p className="text-sm text-gray-700 mt-2"> {/* Reduced font and added margin */}
          Do you want to compare Serums?
        </p>
    )}
    {comparisonDialogType === "category" && comparisonDialogData.categoryType && (
         <p className="text-sm text-gray-700 mt-2">
            Do you want to view {comparisonDialogData.categoryType}?
         </p>
    )}

    <div className="flex justify-end mt-4">
        <button
            onClick={handleComparisonDialogConfirm}
            className="px-3 py-1 bg-blue-600 text-white rounded-md text-sm hover:bg-blue-700 transition"  // Smaller button
        >
            Yes
        </button>
        <button
          onClick={handleComparisonDialogClose}
          className='px-3 py-1 ml-2 bg-gray-300 text-gray-800 rounded-md text-sm hover:bg-gray-400 transition'
        >
            No
        </button>
    </div>
</Modal>
        </div>
    );
};