export function TypingIndicator() {
  return (
    <div className="flex w-full justify-start">
      <div className="bg-white border rounded-2xl rounded-bl-none p-4 shadow-sm flex space-x-1.5 items-center">
        <span className="w-2 h-2 rounded-full bg-gray-300 animate-bounce" style={{ animationDelay: '0ms' }} />
        <span className="w-2 h-2 rounded-full bg-gray-300 animate-bounce" style={{ animationDelay: '150ms' }} />
        <span className="w-2 h-2 rounded-full bg-gray-400 animate-bounce" style={{ animationDelay: '300ms' }} />
      </div>
    </div>
  )
}
