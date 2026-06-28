"use client";

import { useState, useRef, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { ChatInput } from "./chat-input";
import { MessageBubble } from "./message-bubble";
import { SessionSidebar } from "./session-sidebar";
import { NotesPanel } from "./notes-panel";
import { DiagnosisResultForm } from "../session/diagnosis-result-form";
import { TypingIndicator } from "./typing-indicator";
import { CheckCircle2, XCircle, ArrowLeft, RefreshCw, AlertCircle } from "lucide-react";
import { FEEDBACK_MAP } from "@/lib/disorders";
import { getDisorderLabel } from "@/lib/labels";

interface SimpleSession {
  id: string;
  mode: string;
  difficulty: string;
  resistance: string;
  actualDisorder: string | null;
  visibleDisorder: string | null;
  status: string;
  startedAt: string | Date;
  endedAt: string | Date | null;
  evaluatedAt: string | Date | null;
  studentDiagnosis: string | null;
  diagnosisCorrect: boolean | null;
  studentJustification: string | null;
  notes: string | null;
}

interface SimpleMessage {
  id: string;
  role: string;
  content: string;
  createdAt: string | Date;
}


export function ChatWindow({ 
  session, 
  initialMessages 
}: { 
  session: SimpleSession; 
  initialMessages: SimpleMessage[]; 
}) {
  const router = useRouter();
  const [sessionState, setSessionState] = useState<SimpleSession>(session);
  const [messages, setMessages] = useState<SimpleMessage[]>(initialMessages || []);
  const [isTyping, setIsTyping] = useState(false);
  const [showNotes, setShowNotes] = useState(false);
  const [showDiagnosisModal, setShowDiagnosisModal] = useState(session.status === 'completed');
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);

  // Notes state & autosave logic
  const [notes, setNotes] = useState(session.notes ?? "");
  const lastSavedNotesRef = useRef(session.notes ?? "");
  const notesRef = useRef(notes);
  const saveTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  // Keep notesRef in sync with notes state
  useEffect(() => {
    notesRef.current = notes;
  }, [notes]);

  const saveNotesToServer = async (currentNotes: string) => {
    if (currentNotes === lastSavedNotesRef.current) return;
    try {
      const res = await fetch(`/api/sessions/${sessionState.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ notes: currentNotes })
      });
      if (res.ok) {
        lastSavedNotesRef.current = currentNotes;
      }
    } catch (err) {
      console.error("Error autosaving notes:", err);
    }
  };

  // Autosave with 1s debounce
  useEffect(() => {
    if (notes === lastSavedNotesRef.current) return;

    if (saveTimeoutRef.current) {
      clearTimeout(saveTimeoutRef.current);
    }

    saveTimeoutRef.current = setTimeout(async () => {
      await saveNotesToServer(notes);
    }, 1000);

    return () => {
      if (saveTimeoutRef.current) {
        clearTimeout(saveTimeoutRef.current);
      }
    };
  }, [notes]);

  // Save on unmount (flush)
  useEffect(() => {
    return () => {
      if (saveTimeoutRef.current) {
        clearTimeout(saveTimeoutRef.current);
      }
      if (notesRef.current !== lastSavedNotesRef.current) {
        fetch(`/api/sessions/${sessionState.id}`, {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ notes: notesRef.current })
        }).catch(err => console.error("Error saving on unmount:", err));
      }
    };
  }, [sessionState.id]);

  // Auto-scroll on new messages
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, isTyping]);

  const handleSendMessage = async (content: string) => {
    setError(null);
    // Optimistic UI Update
    const tempStudentMsg: SimpleMessage = { 
      id: Date.now().toString(), 
      role: 'student', 
      content, 
      createdAt: new Date() 
    };
    setMessages((prev) => [...prev, tempStudentMsg]);
    setIsTyping(true);

    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ sessionId: sessionState.id, content })
      });

      if (!res.ok) {
        const errData = await res.json();
        throw new Error(errData.error || "Error al enviar mensaje");
      }

      const data = await res.json();
      setMessages((prev) => [...prev.filter(m => m.id !== tempStudentMsg.id), ...data.messages]);
    } catch (err: unknown) {
      console.error(err);
      const e = err as Error;
      setError(e.message || "Error al comunicar con el paciente.");
      // Remove optimistic message
      setMessages((prev) => prev.filter(m => m.id !== tempStudentMsg.id));
    } finally {
      setIsTyping(false);
    }
  };

  const handleEndSession = async () => {
    setError(null);
    try {
      // Force immediate save of notes if they changed
      if (notes !== lastSavedNotesRef.current) {
        if (saveTimeoutRef.current) {
          clearTimeout(saveTimeoutRef.current);
        }
        await saveNotesToServer(notes);
      }

      const res = await fetch('/api/sessions/complete', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ sessionId: sessionState.id })
      });

      if (!res.ok) {
        const errData = await res.json();
        throw new Error(errData.error || "Error al finalizar entrevista");
      }

      const data = await res.json();
      setSessionState(data.session);
      setShowDiagnosisModal(data.session.status === 'completed');
    } catch (err: unknown) {
      console.error(err);
      const e = err as Error;
      setError(e.message || "Error al finalizar la sesión.");
    }
  };

  const fetchUpdatedSession = async () => {
    setRefreshing(true);
    try {
      const res = await fetch(`/api/sessions/${sessionState.id}`);
      if (res.ok) {
        const data = await res.json();
        setSessionState(data.session);
        if (data.session.messages) {
          setMessages(data.session.messages);
        }
      }
    } catch (err) {
      console.error("Error refreshing session:", err);
    } finally {
      setRefreshing(false);
    }
  };

  const handleDiagnosisSuccess = async () => {
    setShowDiagnosisModal(false);
    await fetchUpdatedSession();
    router.refresh();
  };

  const isActive = sessionState.status === 'active';
  const isCompleted = sessionState.status === 'completed';
  const isEvaluated = sessionState.status === 'evaluated';

  return (
    <div className="flex h-full rounded-2xl overflow-hidden border bg-white shadow-xl min-h-[600px]">
      {/* Sidebar */}
      <SessionSidebar 
        session={sessionState} 
        onEndSession={handleEndSession} 
        onToggleNotes={() => setShowNotes(!showNotes)} 
      />

      {/* Main Chat Area */}
      <div className="flex-1 flex flex-col relative bg-gray-50/50">
        {/* Error Alert */}
        {error && (
          <div className="bg-red-50 border-b border-red-200 px-6 py-3 text-sm text-red-700 flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <AlertCircle size={16} />
              <span>{error}</span>
            </div>
            <button className="text-red-500 font-semibold" onClick={() => setError(null)}>Descartar</button>
          </div>
        )}

        {/* Message History List */}
        <div className="flex-1 p-6 overflow-y-auto space-y-4" ref={scrollRef}>
          {messages.length === 0 && (
            <div className="text-center text-muted-foreground mt-10">
              Inicia la conversación para interactuar con el paciente.
            </div>
          )}
          {messages.map((msg) => (
            <MessageBubble 
              key={msg.id} 
              content={msg.content} 
              isPatient={msg.role === 'patient'} 
            />
          ))}
          {isTyping && <TypingIndicator />}
        </div>
        
        {/* Chat Input Zone & Bottom Screens depending on Status */}
        {isActive && (
          <div className="border-t bg-white p-4">
            <ChatInput onSendMessage={handleSendMessage} disabled={isTyping} />
          </div>
        )}

        {isCompleted && (
          <div className="border-t bg-amber-50 p-6 text-center">
            <p className="text-amber-800 font-semibold mb-2">Entrevista finalizada por el alumno.</p>
            <p className="text-gray-600 text-sm">Esperando que emitas el diagnóstico clínico final...</p>
          </div>
        )}

        {isEvaluated && (
          <div className="border-t bg-white p-8 border-l border-gray-100 shadow-[0_-4px_12px_rgba(0,0,0,0.02)] animate-in slide-in-from-bottom-6 duration-500">
            <div className="max-w-2xl mx-auto space-y-6">
              
              {/* Header result banner */}
              <div className="flex items-center space-x-4">
                {sessionState.diagnosisCorrect ? (
                  <div className="bg-green-100 text-green-800 px-4 py-3 rounded-xl flex items-center space-x-3 w-full border border-green-200">
                    <CheckCircle2 className="h-7 w-7 text-green-600 shrink-0" />
                    <div>
                      <h4 className="font-bold text-lg">¡Diagnóstico Correcto!</h4>
                      <p className="text-sm opacity-90">Has identificado con precisión la patología del caso clínico.</p>
                    </div>
                  </div>
                ) : (
                  <div className="bg-red-100 text-red-800 px-4 py-3 rounded-xl flex items-center space-x-3 w-full border border-red-200">
                    <XCircle className="h-7 w-7 text-red-600 shrink-0" />
                    <div>
                      <h4 className="font-bold text-lg">Diagnóstico Incorrecto</h4>
                      <p className="text-sm opacity-90">El diagnóstico no coincide con el trastorno programado.</p>
                    </div>
                  </div>
                )}
              </div>

              {/* Disorder comparison grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="bg-gray-50 border rounded-xl p-4">
                  <p className="text-xs text-gray-500 font-semibold uppercase">Tu Hipótesis</p>
                  <p className="text-base font-bold text-gray-800 mt-1">
                    {sessionState.studentDiagnosis ? getDisorderLabel(sessionState.studentDiagnosis) : ""}
                  </p>
                </div>
                <div className="bg-blue-50 border border-blue-100 rounded-xl p-4">
                  <p className="text-xs text-blue-600 font-semibold uppercase">Trastorno Real</p>
                  <p className="text-base font-bold text-blue-900 mt-1">
                    {sessionState.actualDisorder ? getDisorderLabel(sessionState.actualDisorder) : ""}
                  </p>
                </div>
              </div>

              {/* Student Justification (if any) */}
              {sessionState.studentJustification && (
                <div className="bg-gray-50 border rounded-xl p-4">
                  <p className="text-xs text-gray-500 font-semibold uppercase">Tu Justificación Clínica</p>
                  <p className="text-sm text-gray-700 mt-2 italic leading-relaxed">
                    &ldquo;{sessionState.studentJustification}&rdquo;
                  </p>
                </div>
              )}

              {/* Feedback box */}
              <div className="bg-purple-50 border border-purple-100 rounded-xl p-6">
                <h5 className="font-bold text-purple-950 mb-2">Explicación Clínica del Caso</h5>
                <p className="text-purple-900 text-sm leading-relaxed">
                  {sessionState.actualDisorder ? (FEEDBACK_MAP[sessionState.actualDisorder] || "No hay explicación disponible para este trastorno.") : ""}
                </p>
              </div>

              {/* Action Buttons */}
              <div className="flex items-center justify-between pt-4 border-t">
                <Button 
                  variant="outline" 
                  size="sm" 
                  onClick={fetchUpdatedSession} 
                  disabled={refreshing}
                  className="border-gray-200"
                >
                  <RefreshCw className={`mr-2 h-4 w-4 ${refreshing ? 'animate-spin' : ''}`} />
                  Recargar datos
                </Button>
                <div className="flex space-x-3">
                  <Button variant="ghost" onClick={() => router.push('/history')} className="font-semibold">
                    <ArrowLeft className="mr-2 h-4 w-4" /> Volver al Historial
                  </Button>
                  <Button onClick={() => router.push('/new-session')} className="bg-blue-600 hover:bg-blue-700 font-semibold">
                    Nueva Práctica
                  </Button>
                </div>
              </div>

            </div>
          </div>
        )}
      </div>

      {/* Notes side-panel */}
      {showNotes && (
        <NotesPanel 
          notes={notes} 
          onChange={setNotes} 
          onClose={() => setShowNotes(false)} 
        />
      )}

      {/* Diagnosis Modal / Overlay */}
      {showDiagnosisModal && (
        <DiagnosisResultForm 
          session={sessionState} 
          onCancel={isActive ? () => setShowDiagnosisModal(false) : undefined}
          onSuccess={handleDiagnosisSuccess}
        />
      )}
    </div>
  )
}
