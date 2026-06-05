"use client"

import { useState } from "react"
import { updateProfile } from "./actions"
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"

type ProfileFormProps = {
  profile: {
    email: string;
    fullName: string;
    degree: string | null;
    yearOfStudy: number | null;
  }
}

export function ProfileForm({ profile }: ProfileFormProps) {
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  const [fullName, setFullName] = useState(profile.fullName ?? "");
  const [degree, setDegree] = useState(profile.degree ?? "");
  const [yearOfStudy, setYearOfStudy] = useState(profile.yearOfStudy?.toString() ?? "");

  async function handleSubmit(formData: FormData) {
    setLoading(true);
    setSuccess(false);
    try {
      await updateProfile(formData);
      setSuccess(true);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  }

  return (
    <Card className="w-full max-w-2xl">
      <form action={handleSubmit}>
        <CardHeader>
          <CardTitle>Tu Perfil</CardTitle>
          <CardDescription>
            Gestiona tu información personal y académica.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label>Email (solo lectura)</Label>
            <Input value={profile.email} disabled className="bg-gray-50" />
            {/* Un input hidden no es necesario para email ya que no lo editamos, pero value estático con disabled no da warning si no cambia de undefined a valor */}
          </div>
          
          <div className="space-y-2">
            <Label htmlFor="fullName">Nombre Completo</Label>
            <Input 
              id="fullName" 
              name="fullName" 
              value={fullName} 
              onChange={(e) => setFullName(e.target.value)} 
              placeholder="Ej. Juan Pérez" 
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="degree">Grado Académico</Label>
            <Input 
              id="degree" 
              name="degree" 
              value={degree} 
              onChange={(e) => setDegree(e.target.value)} 
              placeholder="Ej. Medicina, Enfermería..." 
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="yearOfStudy">Año de Estudio</Label>
            <Input 
              id="yearOfStudy" 
              name="yearOfStudy" 
              type="number" 
              min="1" 
              max="10" 
              value={yearOfStudy} 
              onChange={(e) => setYearOfStudy(e.target.value)} 
              placeholder="Ej. 3" 
            />
          </div>
          
          {success && <p className="text-sm font-medium text-green-600">Perfil actualizado correctamente.</p>}
        </CardContent>
        <CardFooter>
          <Button type="submit" disabled={loading}>
            {loading ? "Guardando..." : "Guardar cambios"}
          </Button>
        </CardFooter>
      </form>
    </Card>
  )
}
