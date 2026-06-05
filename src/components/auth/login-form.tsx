"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client"
import { Button } from "@/components/ui/button";

export function LoginForm() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    
    const supabase = createClient();
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    
    if (error) {
      setError(error.message);
      setLoading(false);
    } else {
      router.push("/dashboard");
      router.refresh(); // Asegura que el router actualice el estado y middleware reconozca la sesión
    }
  }

  return (
    <form onSubmit={handleLogin} className="space-y-6">
      <div className="space-y-2 text-center mb-8">
        <h1 className="text-3xl font-bold tracking-tight text-gray-900">Bienvenido/a</h1>
        <p className="text-sm text-gray-500">Inicia sesión para entrar en la plataforma principal de simulación clínica.</p>
      </div>
      
      {error && <div className="text-red-500 text-sm bg-red-50 p-2 rounded-md">{error}</div>}

      <div className="space-y-1 text-sm">
        <label className="font-medium text-gray-700">Correo institucional</label>
        <input 
          type="email" 
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="cfernandezca.inf@upsa.es" 
          className="w-full rounded-md border border-gray-300 p-2 bg-transparent focus:ring-2 focus:ring-blue-500 focus:outline-none"
          required 
        />
      </div>

      <div className="space-y-1 text-sm">
        <label className="font-medium text-gray-700">Contraseña</label>
        <input 
          type="password" 
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="••••••••"
          className="w-full rounded-md border border-gray-300 p-2 bg-transparent focus:ring-2 focus:ring-blue-500 focus:outline-none"
          required 
        />
      </div>

      <Button type="submit" className="w-full h-11 text-md font-medium" disabled={loading}>
        {loading ? "Verificando identidad..." : "Iniciar Sesión"}
      </Button>

      <div className="text-center text-sm text-gray-500 mt-4">
        ¿No tienes cuenta? <a href="/register" className="text-blue-600 hover:underline">Crear cuenta</a>
      </div>
    </form>
  )
}
