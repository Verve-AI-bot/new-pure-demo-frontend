import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function shuffleArray(array: string[]) {
  return array
    .map((value) => ({ value, sort: Math.random() }))
    .sort((a, b) => a.sort - b.sort)
    .map(({ value }) => value);
}

const generateSessionId = () =>
  `session${Math.random().toString(36).substring(2, 15)}`;

export const getOrCreateSessionId = () => {
  const storedSessionId = sessionStorage.getItem("chatSessionId");
  if (storedSessionId) return storedSessionId;
  const newSessionId = generateSessionId();
  sessionStorage.setItem("chatSessionId", newSessionId);
  return newSessionId;
};
