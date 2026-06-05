"use client";
import { useState } from "react";
import { SendHorizontal } from "lucide-react";

export function ChatInput({ onSendMessage, disabled }: { onSendMessage: (msg: string) => void, disabled: boolean }) {
  const [text, setText] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (text.trim() && !disabled) {
      onSendMessage(text.trim());
      setText("");
    }
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-row space-x-2">
      <input
        type="text"
        placeholder="Escribe tu intervención como terapeuta..."
        className="flex-1 rounded-full border border-gray-300 bg-gray-50 px-6 py-3 focus:outline-none focus:ring-2 focus:ring-blue-500/50 transition-all"
        value={text}
        onChange={(e) => setText(e.target.value)}
        disabled={disabled}
      />
      <button 
        type="submit" 
        disabled={disabled || !text.trim()}
        className="rounded-full bg-blue-600 p-3 text-white shadow hover:bg-blue-700 disabled:opacity-50 transition"
      >
        <SendHorizontal size={22} />
      </button>
    </form>
  )
}
