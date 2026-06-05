import { X } from "lucide-react";
import { useState } from "react";

export function NotesPanel({ onClose }: { onClose: () => void }) {
  const [text, setText] = useState("");

  return (
    <aside className="w-80 bg-[#fffdf0] border-l flex flex-col shadow-inner">
      <div className="p-4 border-b flex justify-between items-center bg-[#fdfaf0]">
        <h3 className="font-semibold text-gray-800">Tus Notas Clínicas</h3>
        <button onClick={onClose} className="p-1 hover:bg-orange-100 rounded-md transition"><X size={18} /></button>
      </div>
      <div className="flex-1 p-2">
        <textarea 
          className="w-full h-full bg-transparent resize-none p-2 focus:outline-none text-sm text-gray-800 leading-relaxed placeholder:text-gray-400"
          placeholder="Escribe tus observaciones del caso aquí. Estos apuntes no influirán en la simulación..."
          value={text}
          onChange={(e) => setText(e.target.value)}
        />
      </div>
    </aside>
  )
}
