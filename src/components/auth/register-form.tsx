"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/button";

export function RegisterForm() {
  const router = useRouter();
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  async function handleRegister(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setSuccess(null);

    if (password !== confirmPassword) {
      setError("Las contraseñas no coinciden");
      setLoading(false);
      return;
    }

    const supabase = createClient();
    const { data, error } = await supabase.auth.signUp({ 
      email, 
      password,
      options: {
        data: {
          full_name: fullName
        },
        emailRedirectTo: `${window.location.origin}/api/auth/callback`
      }
    });
    
    if (error) {
      setError(error.message);
      setLoading(false);
    } else {
      if (data.session) {
        // Logueo automático sin confirmación de email
        router.push("/dashboard");
        router.refresh();
      } else {
        // Requiere confirmación de email
        setSuccess("Revisa tu correo para confirmar la cuenta.");
        setLoading(false);
      }
    }
  }

  return (
    <form onSubmit={handleRegister} className="space-y-6">
      <div className="space-y-2 text-center mb-8">
        <h1 className="text-3xl font-bold tracking-tight text-gray-900">Crear Cuenta</h1>
        <p className="text-sm text-gray-500">Regístrate para acceder al simulador clínico.</p>
      </div>
      
      {error && <div className="text-red-500 text-sm bg-red-50 p-2 rounded-md">{error}</div>}
      {success && <div className="text-green-600 text-sm bg-green-50 p-2 rounded-md">{success}</div>}

      <div className="space-y-1 text-sm">
        <label className="font-medium text-gray-700">Nombre completo</label>
        <input 
          type="text" 
          value={fullName}
          onChange={(e) => setFullName(e.target.value)}
          placeholder="Ej. Carlos Fernández Cano" 
          className="w-full rounded-md border border-gray-300 p-2 bg-transparent focus:ring-2 focus:ring-blue-500 focus:outline-none"
          required 
          minLength={3}
          maxLength={100}
        />
      </div>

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
          minLength={6}
        />
      </div>

      <div className="space-y-1 text-sm">
        <label className="font-medium text-gray-700">Confirmar Contraseña</label>
        <input 
          type="password" 
          value={confirmPassword}
          onChange={(e) => setConfirmPassword(e.target.value)}
          placeholder="••••••••"
          className="w-full rounded-md border border-gray-300 p-2 bg-transparent focus:ring-2 focus:ring-blue-500 focus:outline-none"
          required 
          minLength={6}
        />
      </div>

      <Button type="submit" className="w-full h-11 text-md font-medium" disabled={loading || !!success}>
        {loading ? "Creando cuenta..." : "Registrarse"}
      </Button>
      
      <div className="text-center text-sm text-gray-500 mt-4">
        ¿Ya tienes cuenta? <a href="/login" className="text-blue-600 hover:underline">Inicia sesión</a>
      </div>
    </form>
  )
}
