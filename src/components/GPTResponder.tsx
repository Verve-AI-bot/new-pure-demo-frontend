import React, { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import pdata from "../components/products.json";
import { Search, Send } from "lucide-react";
import { shuffleArray } from "@/lib/utils";

const generateSessionId = () =>
  `session${Math.random().toString(36).substring(2, 15)}`;

const getOrCreateSessionId = () => {
  const storedSessionId = localStorage.getItem("chatSessionId");
  if (storedSessionId) return storedSessionId;
  const newSessionId = generateSessionId();
  localStorage.setItem("chatSessionId", newSessionId);
  return newSessionId;
};

const TypingEffect = ({ text, onDone, speed = 30 }) => {
  const [displayedText, setDisplayedText] = useState("");
  const timeoutRef = useRef(null);

  useEffect(() => {
    let currentIndex = 0;
    let currentText = "";

    const type = () => {
      if (currentIndex < text.length) {
        currentText += text.charAt(currentIndex);
        setDisplayedText(currentText);
        currentIndex++;
        timeoutRef.current = setTimeout(type, speed);
      } else {
        onDone?.();
      }
    };

    setDisplayedText("");
    if (timeoutRef.current) clearTimeout(timeoutRef.current);
    timeoutRef.current = setTimeout(type, 0);

    return () => {
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
    };
  }, [text, onDone, speed]);

  return <span dangerouslySetInnerHTML={{ __html: displayedText }} />;
};

const revolvingText = [
  "Something for dry skin",
  "Serums but no Vitamin C",
  "Something for brightening but I don't take Niacinamide well",
  "Treatments for frizzy hair"
]

const GPTResponder = ({ setRecommendations }: { setRecommendations?: React.Dispatch<React.SetStateAction<any[]>> }) => {
  const [userInput, setUserInput] = useState("");
  const [gptOutput, setGptOutput] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const [isTypingDone, setIsTypingDone] = useState(false);
  const [sessionId, setSessionId] = useState("");
  const [isFetching, setIsFetching] = useState(false);
  const textareaRef = useRef(null);
  const navigate = useNavigate();
  const [placeholderText, setPlaceholderText] = useState("");
  const [hasUserTyped, setHasUserTyped] = useState(false);

  // const messagesEndRef = useRef(null); // Ref for auto-scrolling

  useEffect(() => {
    const currentSessionId = getOrCreateSessionId();
    setSessionId(currentSessionId);
  }, []);

  // useEffect(() => {
  //   // Scroll to bottom when new messages arrive or typing finishes
  //   if (messagesEndRef.current) {
  //     messagesEndRef.current.scrollIntoView({ behavior: "smooth" });
  //   }
  // }, [gptOutput, isTypingDone]);

  // revolving text effect
  useEffect(() => {
    if (hasUserTyped) return; // Stop rotation if user has typed

    const shuffled = shuffleArray(revolvingText);
    let index = 0;

    setPlaceholderText(shuffled[index]);

    const interval = setInterval(() => {
      index = (index + 1) % shuffled.length;
      setPlaceholderText(shuffled[index]);
    }, 3000);

    return () => clearInterval(interval);
  }, [hasUserTyped]);


  const handleSend = async () => {
    if (!userInput.trim()) return;

    const message = userInput;
    setUserInput("");
    setIsTypingDone(false); // Reset typing done state for next response
    setIsFetching(true); // Start fetching


    try {
      const response = await fetch(
        `https://textagentbaseline-kekj.onrender.com/chat/${sessionId}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ message, sessionId }),
        }
      );

      const data = await response.json();
      console.log("Response from server:", data);

      setGptOutput(data.response);
      setIsTyping(true); // Start typing effect for the new response

      const mentionedProducts = pdata.filter((product) =>
        data.response.toLowerCase().includes(product.name.toLowerCase())
      );

      if (mentionedProducts.length > 0) {
        setRecommendations(mentionedProducts);
        // navigate("/recommendations", {
        //   state: { message: data.response, recommendations: mentionedProducts },
        // });
      }
    } catch (error) {
      console.error("Error fetching chat response:", error);
      setGptOutput("Sorry, I'm having trouble connecting right now.");
      setIsTyping(true); // Start typing effect for the error message
    } finally {
      setIsFetching(false); // Done fetching
    }
  };

  const handleTypingDone = () => {
    setIsTyping(false);
    setIsTypingDone(true);
  };

  return (
    // <div className="sticky top-[140px] left-0 right-0 z-50 w-full max-w-full mx-auto flex flex-col bg-orange-500">
    <div className=" w-full max-w-full mx-auto flex flex-col">
      <div className="relative w-full border border-gray-400 rounded-full flex items-center px-2 py-1 bg-white">
        {/* Search Icon (fixed to left, aligned vertically) */}
        <Search className="ml-2 mr-2 h-4 w-4 text-gray-400" />

        {/* Textarea input */}
        <textarea
          ref={textareaRef}
          value={userInput}
          onChange={(e) => {
            if (!hasUserTyped && e.target.value.trim() !== "") {
              setHasUserTyped(true);
            }
            setUserInput(e.target.value);
          }}
          rows={1}
          placeholder={`"${placeholderText}...`}
          className="flex-1 resize-none text-sm bg-transparent focus:outline-none placeholder:italic placeholder:text-gray-400 placeholder:font-light placeholder:text-sm"
          disabled={isTyping}
          onInput={(e) => {
            e.currentTarget.style.height = "auto";
            e.currentTarget.style.height = `${e.currentTarget.scrollHeight}px`;
          }}
          onKeyPress={(e) => {
            if (e.key === 'Enter' && !e.shiftKey) {
              e.preventDefault();
              handleSend();
            }
          }}
        />


        {/* Send Button */}
        <button
          onClick={handleSend}
          disabled={isTyping || !userInput.trim()}
          className=" w-8 h-8 rounded-full flex items-center justify-center bg-gray-300 hover:bg-gray-400 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          <Send className="w-4 h-4 text-black rotate-45" strokeWidth={3} />
        </button>
      </div>

      {/* {(isTyping || isTypingDone) && ( */}
      {(isFetching || isTyping || isTypingDone) && (
        <div className="flex-grow overflow-y-auto mt-1"> {/* mb-2 adds space between messages and input */}
          {/* Individual Message Bubble Container */}
          <div className="flex justify-start"> {/* Use justify-end for user messages if you add them */}
            <div className="w-full rounded-full bg-gradient-to-r from-indigo-300 via-blue-300 to-green-300 p-[1px]">
              <div className="bg-white rounded-full px-4 py-2">
                <div className="text-sm leading-relaxed break-words">
                  {/* {isTyping ? (
                    <TypingEffect text={gptOutput} onDone={handleTypingDone} />
                  ) : (
                    <span dangerouslySetInnerHTML={{ __html: gptOutput }} />
                  )} */}
                  {isFetching ? (
                    <span className="text-sm text-gray-400">Just a sec . . .</span>
                  ) : isTyping ? (
                    <TypingEffect text={gptOutput} onDone={handleTypingDone} />
                  ) : (
                    <span dangerouslySetInnerHTML={{ __html: gptOutput }} />
                  )}

                </div>
              </div>
            </div>
          </div>
          {/* Add a ref for scrolling to the latest message */}
          {/* <div ref={messagesEndRef} /> */}
        </div>
      )}
    </div>
  );
};

export default GPTResponder;