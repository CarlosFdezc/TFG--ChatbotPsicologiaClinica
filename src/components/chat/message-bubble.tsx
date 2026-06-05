import { cn } from "@/lib/utils";

export function MessageBubble({ content, isPatient }: { content: string, isPatient: boolean }) {
  return (
    <div className={cn("flex w-full", isPatient ? "justify-start" : "justify-end")}>
      <div className={cn(
        "max-w-[75%] rounded-2xl p-4 text-[15px] shadow-sm",
        isPatient 
          ? "bg-white border text-gray-800 rounded-bl-none" 
          : "bg-blue-600 text-white rounded-br-none"
      )}>
        <p className="whitespace-pre-wrap leading-relaxed">{content}</p>
      </div>
    </div>
  )
}
