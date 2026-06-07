import { redirect } from 'next/navigation';
import Link from 'next/link';
import { getCurrentUserWithProfile } from '@/lib/auth/guards';
import { LogoutButton } from '@/components/auth/logout-button';

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  let current;
  try {
    current = await getCurrentUserWithProfile();
  } catch (error) {
    // Evitará crashear App si los usuarios no tienen el DB inicializado.
    console.warn("Faltan las credenciales de Supabase o Base de Datos en .env.local", error);
    current = null;
  }

  // Redirección si el Guards.ts detecta rechazo o null
  if (!current) {
    redirect('/login');
  }

  return (
    <div className="flex h-screen overflow-hidden bg-gray-50/30">
      {/* Sidebar */}
      <aside className="w-64 border-r border-gray-200 bg-white h-full hidden md:flex flex-col px-6 py-8">
        <h2 className="text-xl font-bold mb-6">Simulador Clínico</h2>
        <nav className="space-y-4 text-sm font-medium text-gray-600 flex-1">
          <Link href="/dashboard" className="block hover:text-blue-600 transition">Dashboard</Link>
          <Link href="/new-session" className="block hover:text-blue-600 transition">Nueva entrevista</Link>
          <Link href="/history" className="block hover:text-blue-600 transition">Historial</Link>
          <Link href="/profile" className="block hover:text-blue-600 transition">Perfil</Link>
        </nav>
        
        <div className="mt-auto pt-6 border-t border-gray-100 space-y-3">
          <p className="text-sm font-medium text-gray-900 truncate">
            {current?.profile?.fullName || current?.user?.email || "Estudiante Virtual"}
          </p>
          <LogoutButton />
        </div>
      </aside>
      
      <main className="flex-1 overflow-y-auto p-8 relative">
        {children}
      </main>
    </div>
  );
}
