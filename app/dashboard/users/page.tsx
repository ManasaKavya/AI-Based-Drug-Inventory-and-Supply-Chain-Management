"use client"

import { useAuth } from "@/lib/auth-context"
import { Card, CardContent, CardHeader } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Search, Building2, Factory, Truck, Hospital } from "lucide-react"
import { useState } from "react"
import { mockUsers } from "@/lib/mock-data"

const roleIcons = {
  admin: Building2,
  manufacturer: Factory,
  vendor: Truck,
  hospital: Hospital,
}

export default function UsersPage() {
  const { user } = useAuth()
  const [search, setSearch] = useState("")

  if (user?.role !== "admin") {
    return (
      <div className="flex items-center justify-center h-64">
        <p className="text-muted-foreground">Only administrators can view users.</p>
      </div>
    )
  }

  const filteredUsers = mockUsers.filter(
    (u) =>
      u.name.toLowerCase().includes(search.toLowerCase()) ||
      u.email.toLowerCase().includes(search.toLowerCase()) ||
      u.organization.toLowerCase().includes(search.toLowerCase()),
  )

  const usersByRole = {
    admin: mockUsers.filter((u) => u.role === "admin").length,
    manufacturer: mockUsers.filter((u) => u.role === "manufacturer").length,
    vendor: mockUsers.filter((u) => u.role === "vendor").length,
    hospital: mockUsers.filter((u) => u.role === "hospital").length,
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold tracking-tight">User Management</h2>
        <p className="text-muted-foreground">Manage platform users and access</p>
      </div>

      {/* Role Summary */}
      <div className="grid gap-4 md:grid-cols-4">
        {Object.entries(usersByRole).map(([role, count]) => {
          const Icon = roleIcons[role as keyof typeof roleIcons]
          return (
            <Card key={role}>
              <CardHeader className="pb-2 flex flex-row items-center justify-between">
                <p className="text-sm text-muted-foreground capitalize">{role}s</p>
                <Icon className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{count}</div>
              </CardContent>
            </Card>
          )
        })}
      </div>

      <Card>
        <CardHeader>
          <div className="flex items-center gap-4">
            <div className="relative flex-1 max-w-sm">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search by name, email, or organization..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="pl-9"
              />
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Name</TableHead>
                <TableHead>Email</TableHead>
                <TableHead>Role</TableHead>
                <TableHead>Organization</TableHead>
                <TableHead>Joined</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredUsers.map((u) => {
                const Icon = roleIcons[u.role]
                return (
                  <TableRow key={u.id}>
                    <TableCell className="font-medium">{u.name}</TableCell>
                    <TableCell>{u.email}</TableCell>
                    <TableCell>
                      <Badge variant="outline" className="capitalize gap-1">
                        <Icon className="h-3 w-3" />
                        {u.role}
                      </Badge>
                    </TableCell>
                    <TableCell>{u.organization}</TableCell>
                    <TableCell>{new Date(u.createdAt).toLocaleDateString()}</TableCell>
                  </TableRow>
                )
              })}
              {filteredUsers.length === 0 && (
                <TableRow>
                  <TableCell colSpan={5} className="text-center py-8 text-muted-foreground">
                    No users found
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  )
}
