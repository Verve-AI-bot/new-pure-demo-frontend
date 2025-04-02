import React, { useState, useEffect, useRef } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import pdata from "../components/products.json";

// TypingEffect Component
const TypingEffect = ({
  text,
  onDone,
  speed = 30,
}: {
  text: string;
  onDone?: () => void;
  speed?: number;
}) => {
  const [displayedText, setDisplayedText] = useState("");
  const timeoutRef = useRef<NodeJS.Timeout | null>(null);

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

  return (
    <span dangerouslySetInnerHTML={{ __html: displayedText }} />
  );
  
};

// Modal Component
const RecommendationModal = ({
  show,
  onClose,
  handleDialogConfirm,
}: {
  show: boolean;
  onClose: () => void;
  handleDialogConfirm: (productId: number) => void;
}) => {
  if (!show) return null;

  return (
    <div className="fixed inset-0 z-50 bg-black bg-opacity-20 flex items-center justify-center px-4">
      <div className="bg-white rounded-lg w-full max-w-sm p-4">
        <div className="flex justify-between items-center mb-2">
          <h2 className="text-base font-semibold">Recommended Products</h2>
          <button onClick={onClose} className="text-gray-500 text-xl font-bold">
            ×
          </button>
        </div>
        <div className="grid grid-cols-2 gap-3">
          {pdata
            .filter((item) => item.id === 10 || item.id === 13)
            .map((item) => (
              <div
                key={item.id}
                onClick={() => handleDialogConfirm(item.id)}
                className="cursor-pointer bg-gray-50 p-2 rounded-md hover:bg-gray-100 transition"
              >
                <img
                  src={item.image}
                  alt={item.name}
                  className="w-full h-24 object-cover rounded mb-1"
                />
                <div className="text-xs font-medium">{item.name}</div>
              </div>
            ))}
        </div>
      </div>
    </div>
  );
};

// GPTResponder Component
const GPTResponder: React.FC = () => {
  const [userInput, setUserInput] = useState("");
  const [gptOutput, setGptOutput] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const [isTypingDone, setIsTypingDone] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [responseIndex, setResponseIndex] = useState(0);
  const [followUp, setFollowUp] = useState("");
  const [isFollowUpTyping, setIsFollowUpTyping] = useState(false);

  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const navigate = useNavigate();
  const location = useLocation();

  const fakeResponses = [
    "Frizzy hair can be tricky! How does your scalp feel? And do you also get any hair fall?",
    "In that case, I recommend <strong>Gentle Hair Mask</strong> with shea butter to deeply nourish your ends and <strong>Clarifying Shampoo</strong> with Tea Tree Oil for a refreshing cleanse.",
  ];

  useEffect(() => {
    const followUpMessage = location.state?.followUpMessage;
    if (followUpMessage) {
      setUserInput("");
      setGptOutput("");
      setIsTyping(false);
      setIsTypingDone(true);

      setFollowUp(followUpMessage);
      setIsFollowUpTyping(true);

      window.history.replaceState({}, document.title);
    }
  }, [location.state]);

  const handleSend = async () => {
    if (!userInput.trim()) return;

    setIsTypingDone(false);
    setFollowUp("");
    setGptOutput("");

    const response = await fakeGptApi(responseIndex);
    setGptOutput(response);
    setResponseIndex((prev) => (prev + 1) % fakeResponses.length);
    setIsTyping(true);
  };

  const fakeGptApi = async (index: number): Promise<string> => {
    return new Promise((resolve) => {
      setTimeout(() => resolve(fakeResponses[index]), 300);
    });
  };

  const handleTypingDone = () => {
    setIsTyping(false);
    setIsTypingDone(true);
    setIsFollowUpTyping(false);

    if (gptOutput.includes("Clarifying Shampoo")) {
      setTimeout(() => setShowModal(true), 500);
    }
  };

  const handleContinue = () => {
    setUserInput("");
    setGptOutput("");
    setFollowUp("");
    setIsTyping(false);
    setIsTypingDone(false);
    setIsFollowUpTyping(false);
    setTimeout(() => textareaRef.current?.focus(), 100);
  };

  const handleDialogConfirm = (productId: number) => {
    setShowModal(false);
    const followUpMessage =
      "Enriched with aloe vera and tea tree oil, it will balance your scalp and prevent hairfall.";
    navigate(`/product/${productId}`, {
      state: { followUpMessage },
    });
  };

  return (
    <div className="fixed bottom-4 left-2 right-2 sm:left-auto sm:right-6 z-50 max-w-[22rem] w-full mx-auto">
      <div
        className={`relative w-full bg-white border border-gray-300 shadow-md px-4 pr-12 transition-all
          ${
            isTyping || isFollowUpTyping || isTypingDone
              ? "py-4 rounded-xl min-h-[5.5rem] max-h-[18rem] overflow-y-auto"
              : "py-3 rounded-full"
          }`}
      >
        {/* Hidden textarea for dynamic height and input */}
        <textarea
          ref={textareaRef}
          value={isTyping || isFollowUpTyping || isTypingDone ? "" : userInput}
          onChange={(e) => {
            if (!isTyping && !isTypingDone && !isFollowUpTyping)
              setUserInput(e.target.value);
          }}
          readOnly={isTyping || isFollowUpTyping}
          rows={1}
          className="w-full text-base leading-5 font-medium bg-transparent resize-none overflow-hidden focus:outline-none"
          style={{ height: "1.25rem", maxHeight: "6rem" }}
          onInput={(e) => {
            e.currentTarget.style.height = "auto";
            e.currentTarget.style.height = `${e.currentTarget.scrollHeight}px`;
          }}
          placeholder={
            isTyping || isTypingDone || isFollowUpTyping
              ? ""
              : "Ask me anything..."
          }
        />

        {/* Typing effect or final message display */}
        {(isTyping || isFollowUpTyping || isTypingDone) && (
          <div className="absolute inset-0 px-4 pr-12 py-2 text-sm font-medium leading-5 text-black whitespace-pre-wrap break-words pointer-events-none rounded-xl overflow-y-auto">
            {isTyping || isFollowUpTyping ? (
              <TypingEffect
                text={isTyping ? gptOutput : followUp}
                onDone={handleTypingDone}
              />
            ) : (
              <><span dangerouslySetInnerHTML={{ __html: gptOutput || followUp }} />
</>
            )}
          </div>
        )}

        {/* Circular send/refresh button */}
        <button
          onClick={isTypingDone ? handleContinue : handleSend}
          disabled={isTyping}
          title={isTypingDone ? "Continue" : "Send"}
          className={`absolute top-1/2 right-3 transform -translate-y-1/2 w-10 h-10 rounded-full flex items-center justify-center text-white transition ${
            isTyping
              ? "bg-gray-300 cursor-not-allowed"
              : "bg-black hover:bg-gray-900"
          }`}
        >
{isTypingDone ? (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    className="w-5 h-5"
    fill="none"
    viewBox="0 0 24 24"
    stroke="currentColor"
    strokeWidth={2}
  >
    <path
      strokeLinecap="round"
      strokeLinejoin="round"
      d="M3 10l7-7v4c6.627 0 10 2.239 11 9-2-4-6-5-11-5v4l-7-7z"
    />
  </svg>
) : (
  "✓"
)}


        </button>
      </div>

      {/* Modal remains unchanged */}
      <RecommendationModal
        show={showModal}
        onClose={() => setShowModal(false)}
        handleDialogConfirm={handleDialogConfirm}
      />
    </div>
  );
};
export default GPTResponder;
