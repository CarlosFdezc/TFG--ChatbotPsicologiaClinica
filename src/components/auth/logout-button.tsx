"use client"
import { createClient } from "@/lib/supabase/client"
import { useRouter } from "next/navigation"

export function LogoutButton() {
  const router = useRouter()

  const handleLogout = async () => {
    const supabase = createClient()
    await supabase.auth.signOut()
    router.push("/login")
    router.refresh()
  }

  return (
    <button 
      onClick={handleLogout}
      className="text-sm font-medium text-red-600 hover:text-red-700 cursor-pointer transition text-left w-full"
    >
      Cerrar sesión
    </button>
  )
}
