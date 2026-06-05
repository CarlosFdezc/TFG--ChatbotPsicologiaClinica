import { createClient } from '@/lib/supabase/server';
import prisma from '@/lib/prisma';

export type CurrentUserWithProfile = {
  user: {
    id: string;
    email: string;
  };
  profile: {
    id: string;
    fullName: string;
    email: string;
    degree?: string | null;
    yearOfStudy?: number | null;
    avatarUrl?: string | null;
  };
};

/**
 * Obtiene el usuario autenticado actualmente y su Profile vinculado.
 * Si el usuario existe en Supabase Auth pero no tiene profile, lo crea al vuelo.
 * 
 * Debe ser ejecutado únicamente en Server Context.
 */
export async function getCurrentUserWithProfile(): Promise<CurrentUserWithProfile | null> {
  // Retorno de Mock Seguro para Visualización UI si aún no se configuró Supabase.
  if (!process.env.NEXT_PUBLIC_SUPABASE_URL) {
    return {
      user: { id: "mock-id-preview", email: "alumno@upsa.es" },
      profile: { id: "profile-mock", fullName: "Alumno Residente (Desconectado)", email: "alumno@upsa.es", degree: "Psicología" }
    };
  }

  const supabase = await createClient();

  const { data: { user }, error } = await supabase.auth.getUser();

  if (error || !user || !user.email) {
    return null;
  }

  let profile;
  try {
    // Buscar perfil vinculado
    profile = await prisma.profile.findUnique({
      where: { userId: user.id },
    });

    // Creación "on-the-fly" si no existiese Profile
    if (!profile) {
      profile = await prisma.profile.create({
        data: {
          userId: user.id,
          email: user.email,
          fullName: user.user_metadata?.full_name || '', // Recoge metadata si hubiere al hacer register
          degree: null,
          yearOfStudy: null,
          avatarUrl: user.user_metadata?.avatar_url || null,
        },
      });
    }
  } catch (dbError) {
    console.error("[DATABASE CONNECTION ERROR] No se pudo conectar a la base de datos a través de Prisma.");
    console.error("Detalle del error:", dbError);
    console.error("CONSEJO: Si tu contraseña de la base de datos de Supabase contiene caracteres especiales (como '$' o ','), DEBES codificarlos en formato URL (por ejemplo: '$' -> '%24', ',' -> '%2C') tanto en DATABASE_URL como en DIRECT_URL.");
    throw new Error("Error de conexión con la base de datos. Por favor, verifica la configuración de las variables de entorno en Vercel.");
  }

  return {
    user: {
      id: user.id,
      email: user.email,
    },
    profile: {
      id: profile.id,
      fullName: profile.fullName,
      email: profile.email,
      degree: profile.degree,
      yearOfStudy: profile.yearOfStudy,
      avatarUrl: profile.avatarUrl,
    },
  };
}
