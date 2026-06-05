import { getCurrentUserWithProfile } from "@/lib/auth/guards"
import { redirect } from "next/navigation"
import { ProfileForm } from "./profile-form"

export default async function ProfilePage() {
  const current = await getCurrentUserWithProfile()
  if (!current) redirect("/login")

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Configuración de Perfil</h1>
        <p className="text-muted-foreground mt-1 text-gray-500">
          Actualiza tus datos para personalizar la experiencia de simulación.
        </p>
      </div>
      
      <ProfileForm profile={{ ...current.profile, degree: current.profile.degree ?? null, yearOfStudy: current.profile.yearOfStudy ?? null }} />
    </div>
  )
}
