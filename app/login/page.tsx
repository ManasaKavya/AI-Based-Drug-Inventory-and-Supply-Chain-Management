'use client'

import Link from 'next/link'
import { LoginPage } from '@/components/login-page'

export default function Page() {
  return (
    <div className="min-h-screen flex flex-col">
      {/* Header with branding and back link */}
      <div className="bg-gradient-to-r from-teal-600 to-teal-700 text-white p-4">
        <div className="max-w-md mx-auto flex items-center justify-between">
          <Link href="/" className="text-sm hover:text-teal-100 transition">
            ← Back to Home
          </Link>
          <div className="text-center flex-1">
            <h1 className="font-bold text-lg">PharmaChain</h1>
          </div>
        </div>
      </div>
      
      {/* Login form */}
      <div className="flex-1 flex items-center justify-center">
        <LoginPage />
      </div>
    </div>
  )
}
