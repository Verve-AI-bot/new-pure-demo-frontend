import { v4 as uuidv4 } from "uuid";

export const getOrCreateSessionId = (forceNew: boolean = false) => {
  if (forceNew) {
    const newSessionId = uuidv4();
    sessionStorage.setItem("chatSessionId", newSessionId);
    console.log("New session ID created:", newSessionId);
    return newSessionId;
  }

  const storedSessionId = sessionStorage.getItem("chatSessionId");
  if (storedSessionId) return storedSessionId;

  const newSessionId = uuidv4();
  sessionStorage.setItem("chatSessionId", newSessionId);
  return newSessionId;
};
