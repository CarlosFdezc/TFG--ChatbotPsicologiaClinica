import { Suspense } from "react";
import { LoginForm } from "@/components/auth/login-form";

export const metadata = {
  title: "Inicio de Sesión | Entrenamiento Clínico",
};

export default function LoginPage() {
  return (
    <Suspense fallback={<div>Cargando pantalla de acceso...</div>}>
      <LoginForm />
    </Suspense>
  )
}
