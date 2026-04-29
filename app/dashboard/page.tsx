"use client"

import { useAuth } from "@/lib/auth-context"
import { AdminDashboard } from "@/components/dashboard/admin-dashboard"
import { ManufacturerDashboard } from "@/components/dashboard/manufacturer-dashboard"
import { VendorDashboard } from "@/components/dashboard/vendor-dashboard"
import { HospitalDashboard } from "@/components/dashboard/hospital-dashboard"

export default function DashboardPage() {
  const { user } = useAuth()

  if (!user) return null

  switch (user.role) {
    case "admin":
      return <AdminDashboard />
    case "manufacturer":
      return <ManufacturerDashboard />
    case "vendor":
      return <VendorDashboard />
    case "hospital":
      return <HospitalDashboard />
    default:
      return <div>Unknown role</div>
  }
}
