import { createServerClient } from '@supabase/ssr'
import { NextResponse, type NextRequest } from 'next/server'

export async function updateSession(request: NextRequest) {
  let supabaseResponse = NextResponse.next({
    request,
  })

  // Prevent crash during visual-preview if environment variables are missing
  if (!process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY) {
    console.warn("No Supabase URL found. Bypassing middleware for visual UI preview.");
    return supabaseResponse;
  }

  // Set up the Supabase client specifically for the middleware Context
  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll()
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value))
          supabaseResponse = NextResponse.next({
            request,
          })
          cookiesToSet.forEach(({ name, value, options }) =>
            supabaseResponse.cookies.set(name, value, options)
          )
        },
      },
    }
  )

  // IMPORTANT: Avoid writing any logic between createServerClient and
  // supabase.auth.getUser(). A simple mistake can make it very hard to debug
  // issues with users being signed out.
  const {
    data: { user },
  } = await supabase.auth.getUser()

  const currentPath = request.nextUrl.pathname

  // Helper para realizar redirección copiando todas las cookies refrescadas en supabaseResponse
  const redirectResponse = (path: string) => {
    const url = request.nextUrl.clone()
    url.pathname = path
    const response = NextResponse.redirect(url)
    
    // Copiar todas las cookies de la respuesta de Supabase a la redirección
    supabaseResponse.cookies.getAll().forEach((cookie) => {
      response.cookies.set(cookie)
    })
    
    return response
  }

  // 1. Definir rutas públicas (accesibles sin sesión activa)
  const isPublicRoute =
    currentPath === '/login' ||
    currentPath === '/register' ||
    currentPath.startsWith('/api/auth/callback')

  // 2. Definir rutas de acceso inicial o auth donde un usuario logueado no debe quedarse
  const isAuthEntryRoute =
    currentPath === '/' ||
    currentPath === '/login' ||
    currentPath === '/register'

  // Caso A: Usuario no autenticado intentando acceder a una ruta protegida
  if (!user && !isPublicRoute) {
    return redirectResponse('/login')
  }

  // Caso B: Usuario ya autenticado intentando acceder a la raíz o a las páginas de login/registro
  if (user && isAuthEntryRoute) {
    return redirectResponse('/dashboard')
  }

  return supabaseResponse
}
