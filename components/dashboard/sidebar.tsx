"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { useAuth } from "@/lib/auth-context"
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@/components/ui/sidebar"
import {
  Pill,
  LayoutDashboard,
  Package,
  Boxes,
  Truck,
  Warehouse,
  FileText,
  Bell,
  Users,
  BarChart3,
  QrCode,
  AlertTriangle,
  Settings,
  LogOut,
  ShieldCheck,
  Brain,
  ShoppingCart,
} from "lucide-react"

const menuItems = {
  admin: [
    { title: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
    { title: "Users", href: "/dashboard/users", icon: Users },
    { title: "All Drugs", href: "/dashboard/drugs", icon: Pill },
    { title: "All Batches", href: "/dashboard/batches", icon: Boxes },
    { title: "All Shipments", href: "/dashboard/shipments", icon: Truck },
    { title: "Transactions", href: "/dashboard/transactions", icon: FileText },
    { title: "Recalls", href: "/dashboard/recalls", icon: AlertTriangle },
    { title: "Analytics", href: "/dashboard/analytics", icon: BarChart3 },
    { title: "Compliance", href: "/dashboard/compliance", icon: ShieldCheck },
    { title: "Alerts", href: "/dashboard/alerts", icon: Bell },
  ],
  manufacturer: [
    { title: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
    { title: "My Drugs", href: "/dashboard/drugs", icon: Pill },
    { title: "Batches", href: "/dashboard/batches", icon: Boxes },
    { title: "Create Batch", href: "/dashboard/batches/new", icon: Package },
    { title: "Shipments", href: "/dashboard/shipments", icon: Truck },
    { title: "Barcode/QR", href: "/dashboard/barcode", icon: QrCode },
    { title: "Inventory", href: "/dashboard/inventory", icon: Warehouse },
    { title: "Transactions", href: "/dashboard/transactions", icon: FileText },
    { title: "Alerts", href: "/dashboard/alerts", icon: Bell },
  ],
  vendor: [
    { title: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
    { title: "Inventory", href: "/dashboard/inventory", icon: Warehouse },
    { title: "Incoming", href: "/dashboard/shipments/incoming", icon: Package },
    { title: "Outgoing", href: "/dashboard/shipments/outgoing", icon: Truck },
    { title: "Scan Drug", href: "/dashboard/scan", icon: QrCode },
    { title: "Transactions", href: "/dashboard/transactions", icon: FileText },
    { title: "Alerts", href: "/dashboard/alerts", icon: Bell },
  ],
  hospital: [
    { title: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
    { title: "Inventory", href: "/dashboard/inventory", icon: Warehouse },
    { title: "Place Order", href: "/dashboard/orders/new", icon: ShoppingCart },
    { title: "Incoming", href: "/dashboard/shipments/incoming", icon: Package },
    { title: "Dispense", href: "/dashboard/dispense", icon: Pill },
    { title: "Scan Drug", href: "/dashboard/scan", icon: QrCode },
    { title: "AI Forecast", href: "/dashboard/predictions", icon: Brain },
    { title: "Transactions", href: "/dashboard/transactions", icon: FileText },
    { title: "Alerts", href: "/dashboard/alerts", icon: Bell },
  ],
}

export function DashboardSidebar() {
  const pathname = usePathname()
  const { user, logout } = useAuth()

  if (!user) return null

  const items = menuItems[user.role]

  return (
    <Sidebar>
      <SidebarHeader className="border-b border-sidebar-border">
        <div className="flex items-center gap-3 px-2 py-2">
          <div className="p-1.5 bg-sidebar-primary rounded-lg">
            <Pill className="h-5 w-5 text-sidebar-primary-foreground" />
          </div>
          <div className="flex flex-col">
            <span className="font-semibold text-sm">PharmaChain</span>
            <span className="text-xs text-sidebar-foreground/70 capitalize">{user.role}</span>
          </div>
        </div>
      </SidebarHeader>

      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel>Navigation</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {items.map((item) => (
                <SidebarMenuItem key={item.href}>
                  <SidebarMenuButton asChild isActive={pathname === item.href}>
                    <Link href={item.href}>
                      <item.icon className="h-4 w-4" />
                      <span>{item.title}</span>
                    </Link>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>

      <SidebarFooter className="border-t border-sidebar-border">
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton asChild>
              <Link href="/dashboard/settings">
                <Settings className="h-4 w-4" />
                <span>Settings</span>
              </Link>
            </SidebarMenuButton>
          </SidebarMenuItem>
          <SidebarMenuItem>
            <SidebarMenuButton onClick={logout}>
              <LogOut className="h-4 w-4" />
              <span>Logout</span>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarFooter>
    </Sidebar>
  )
}
