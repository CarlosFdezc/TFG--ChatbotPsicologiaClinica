export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen items-center justify-center bg-gray-50/50 p-4">
      <div className="w-full max-w-md rounded-2xl bg-white shadow-xl ring-1 ring-gray-200/50 p-8">
        {children}
      </div>
    </div>
  )
}
