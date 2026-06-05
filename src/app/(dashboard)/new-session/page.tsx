import { NewSessionForm } from "./new-session-form";

export const metadata = {
  title: "Nueva Sesión - TFG Psicología",
};

export default async function NewSessionPage() {
  return (
    <div className="max-w-4xl mx-auto space-y-8 animate-in fade-in slide-in-from-bottom-8 duration-500">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Nueva Práctica Clínica</h1>
        <p className="text-muted-foreground mt-2">
          Configura los parámetros de tu próxima entrevista o evalúa tus diagnósticos mediante casos ciegos.
        </p>
      </div>

      <div className="grid gap-6">
        <NewSessionForm />
      </div>
    </div>
  );
}
