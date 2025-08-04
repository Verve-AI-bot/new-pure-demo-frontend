import { getOrCreateSessionId } from "@/lib/helpers";
import { shuffleArray } from "@/lib/utils";
import { ChevronDown, Search, Send, Sparkle, Sparkles } from "lucide-react";
import React, { useEffect, useRef, useState } from "react";
import pdata from "../components/products.json";




const revolvingText = [
  "Something for dry skin",
  "Serums but no Vitamin C",
  "Something for brightening",
  "Treatments for frizzy hair"
]
export type GPTResponderProps = {
  setRecommendations: React.Dispatch<React.SetStateAction<any[]>>;
  setRecommendationsLoading: React.Dispatch<React.SetStateAction<boolean>>;
  oneLiner?: string;
  productQuestions?: string[];
};
const GPTResponder = ({ setRecommendations, setRecommendationsLoading, oneLiner, productQuestions }: GPTResponderProps) => {
  const [userInput, setUserInput] = useState("");
  const [gptOutput, setGptOutput] = useState("");
  const [isFetching, setIsFetching] = useState(false);
  const textareaRef = useRef(null);
  // const navigate = useNavigate();
  const [placeholderText, setPlaceholderText] = useState("");
  const [hasUserTyped, setHasUserTyped] = useState(false);
  const [questionsShown, setQuestionsShown] = useState<boolean>(false)
  const sessionId = getOrCreateSessionId(); // Get or create session ID

  // const [recommendationsLoading, setRecommendationsLoading] = useState(false)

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

  useEffect(() => {
    if (oneLiner && !hasUserTyped && !userInput) {
      setUserInput(oneLiner);
      setGptOutput(oneLiner)
    }
    // Remove oneLiner from input if user clears or types
    if ((!oneLiner || hasUserTyped) && userInput === oneLiner) {
      setUserInput("");
      setGptOutput("")
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [oneLiner, hasUserTyped]);




  const handleSend = async () => {
    if (!userInput.trim()) return;

    const message = userInput;
    setUserInput("");
    setIsFetching(true); // Start fetching
    setPlaceholderText("Loading...")


    try {
      const response = await fetch(
        ` https://langchain-chatbot-ey17.onrender.com/chat/${sessionId}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ message, sessionId }),
        }
      );

      const data = await response.json();

      setGptOutput(data.response);
      setUserInput(data.response); // Clear input after sending

      const mentionedProducts = pdata.filter((product) =>
        data.response.toLowerCase().includes(product.name.toLowerCase())
      );

      if (mentionedProducts.length > 0) {
        setRecommendationsLoading(true);
        setTimeout(() => {
          setRecommendations(mentionedProducts);
          setRecommendationsLoading(false);

        }, 1000);
      }
    } catch (error) {
      console.error("Error fetching chat response:", error);
      setGptOutput("Sorry, I'm having trouble connecting right now.");
    } finally {
      setIsFetching(false); // Done fetching
      setPlaceholderText("Ask a question...")
    }
  };


  return (
    // <div className="sticky top-[140px] left-0 right-0 z-50 w-full max-w-full mx-auto flex flex-col bg-orange-500">
    <div className=" max-md:bg-neutral-200 w-full max-w-full mx-auto flex flex-col px-2">
      <div className="max-md:order-2 relative w-full p-[1px] rounded-full flex items-center bg-gradient-to-r from-indigo-300 via-blue-300 to-green-300">
        {/* Inner white background with padding to show gradient border */}
        <div className="flex-1 flex items-center rounded-full bg-white px-2 py-1">
          {/* Search Icon (fixed to left, aligned vertically) */}
          <Sparkles className="ml-2 mr-2 h-4 w-4 text-gray-400" />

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
            className="flex-1 h-auto text-sm resize-none bg-transparent focus:outline-none placeholder:italic placeholder:text-gray-400 placeholder:font-light"
            disabled={isFetching}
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
            disabled={isFetching || !userInput.trim()}
            className="w-8 h-8 rounded-full flex items-center justify-center bg-gray-300 hover:bg-gray-400 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <Send className="w-4 h-4 text-black rotate-45" strokeWidth={3} />
          </button>
        </div>
      </div>

      <div className="text-sm py-1 md:py-2 flex flex-col md:flex-row md:items-center gap-1.5 md:gap-4 max-md:px-1">
        <div
          onClick={() => setQuestionsShown(!questionsShown)}
          className="md:hidden w-full flex items-center justify-center hover:bg-neutral-300"
        >
          <button>
            <ChevronDown
              size={16}
              className={`transition-transform duration-200 ${questionsShown ? "rotate-180" : ""}`}
            />
          </button>
        </div>
        {!questionsShown && productQuestions && productQuestions.map((question, idx) => (
          <div
            key={idx}
            onClick={() => { setUserInput(question); handleSend(); setQuestionsShown(true); }}
            className="bg-white cursor-pointer rounded-lg p-1 px-2 md:p-2 shadow-md hover:bg-white/10"
          >
            <span className="text-sm text-gray-600">{question}</span>
          </div>
        ))}

        {(gptOutput && gptOutput.trim() !== "") && (
          <div onClick={() => { setUserInput(""); setGptOutput(""); setPlaceholderText("Ask a question..."); }} className="bg-white hover:bg-white/10 cursor-pointer rounded-lg p-1 px-2 md:p-2 shadow-md">
            <span className="text-sm text-gray-600">Ask a question?</span>
          </div>
        )}
      </div>
    </div>
  );
};

export default GPTResponder;