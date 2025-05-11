import React, { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import pdata from "../components/products.json";
import { Send } from "lucide-react";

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

const GPTResponder = () => {
  const [userInput, setUserInput] = useState("");
  const [gptOutput, setGptOutput] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const [isTypingDone, setIsTypingDone] = useState(false);
  const [sessionId, setSessionId] = useState("");
  const textareaRef = useRef(null);
  const navigate = useNavigate();
  const messagesEndRef = useRef(null); // Ref for auto-scrolling

  useEffect(() => {
    const currentSessionId = getOrCreateSessionId();
    setSessionId(currentSessionId);
  }, []);

  useEffect(() => {
    // Scroll to bottom when new messages arrive or typing finishes
    if (messagesEndRef.current) {
      messagesEndRef.current.scrollIntoView({ behavior: "smooth" });
    }
  }, [gptOutput, isTypingDone]);


  const handleSend = async () => {
    if (!userInput.trim()) return;

    const message = userInput;
    setUserInput("");
    setIsTypingDone(false); // Reset typing done state for next response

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

      setGptOutput(data.response);
      setIsTyping(true); // Start typing effect for the new response

      const mentionedProducts = pdata.filter((product) =>
        data.response.toLowerCase().includes(product.name.toLowerCase())
      );

      if (mentionedProducts.length > 0) {
        navigate("/recommendations", {
          state: { message: data.response, recommendations: mentionedProducts },
        });
      }
    } catch (error) {
      console.error("Error fetching chat response:", error);
      setGptOutput("Sorry, I'm having trouble connecting right now.");
      setIsTyping(true); // Start typing effect for the error message
    }
  };

  const handleTypingDone = () => {
    setIsTyping(false);
    setIsTypingDone(true);
  };

  return (
    // MODIFIED:
    // - Changed bottom-0 to top-4 (moves the entire fixed container down 4 units from the top).
    // - Changed max-w-md to max-w-full (makes it take full width within its padding).
    // - Added bg-neutral-50 to give it a background.
<div className="fixed top-40 left-0 right-0 px-4 pt-4 pb-2 z-50 w-full max-w-full mx-auto flex flex-col max-h-screen bg-neutral-50">
      {/* Message Display Area (Flex-grow and scrollable) */}
      {/* This section will appear ABOVE the input bar now */}
      {(isTyping || isTypingDone) && (
        <div className="flex-grow overflow-y-auto mb-2"> {/* mb-2 adds space between messages and input */}
          {/* Individual Message Bubble Container */}
          <div className="flex justify-start"> {/* Use justify-end for user messages if you add them */}
            <div className="w-full rounded-full bg-gradient-to-r from-indigo-300 via-blue-300 to-green-300 p-[2px]">
              <div className="bg-white rounded-full px-4 py-2">
                <div className="text-sm text-gray-800 font-medium leading-relaxed break-words">
                  {isTyping ? (
                    <TypingEffect text={gptOutput} onDone={handleTypingDone} />
                  ) : (
                    <span dangerouslySetInnerHTML={{ __html: gptOutput }} />
                  )}
                </div>
              </div>
            </div>
          </div>
           {/* Add a ref for scrolling to the latest message */}
           <div ref={messagesEndRef} />
        </div>
      )}

      {/* Input Bar Area (Flex-shrink-0) */}
      {/* This section is now at the bottom of the flex column */}
      <div className="relative bg-white border border-gray-300 rounded-full px-4 py-2 flex items-center flex-shrink-0">
        <textarea
          ref={textareaRef}
          value={userInput}
          onChange={(e) => setUserInput(e.target.value)}
          rows={1}
          placeholder="Type your message..."
          className="flex-1 bg-transparent resize-none text-base font-medium focus:outline-none"
          style={{ height: "1.25rem", maxHeight: "6rem" }}
          disabled={isTyping}
          onInput={(e) => {
            // Auto-resize textarea height
            e.currentTarget.style.height = "auto";
            e.currentTarget.style.height = `${e.currentTarget.scrollHeight}px`;
          }}
          onKeyPress={(e) => {
             // Allow sending with Enter key (but not Shift+Enter)
             if (e.key === 'Enter' && !e.shiftKey) {
               e.preventDefault(); // Prevent default newline
               handleSend();
             }
           }}
        />
        <button
          onClick={handleSend}
          disabled={isTyping || !userInput.trim()} // Disable send button if typing or input is empty
          className="ml-2 w-10 h-10 rounded-full flex items-center justify-center bg-gray-200 hover:bg-gray-300 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          <Send className="w-5 h-5 text-black" />
        </button>
      </div>
    </div>
  );
};

export default GPTResponder;