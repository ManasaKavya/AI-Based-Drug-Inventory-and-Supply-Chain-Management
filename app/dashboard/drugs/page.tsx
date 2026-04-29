"use client"

import { useAuth } from "@/lib/auth-context"
import { useData } from "@/lib/data-context"
import { Card, CardContent, CardHeader } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { Plus, Search, MoreHorizontal, Eye, Edit, AlertTriangle } from "lucide-react"
import Link from "next/link"
import { useState } from "react"

export default function DrugsPage() {
  const { user } = useAuth()
  const { drugs } = useData()
  const [search, setSearch] = useState("")

  const filteredDrugs = drugs.filter((drug) => {
    const matchesSearch =
      drug.name.toLowerCase().includes(search.toLowerCase()) ||
      drug.genericName.toLowerCase().includes(search.toLowerCase()) ||
      drug.ndcCode.includes(search)

    if (user?.role === "manufacturer") {
      return matchesSearch && drug.manufacturerId === user.id
    }
    return matchesSearch
  })

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">
            {user?.role === "manufacturer" ? "My Drugs" : "All Drugs"}
          </h2>
          <p className="text-muted-foreground">
            {user?.role === "manufacturer"
              ? "Manage your registered pharmaceutical products"
              : "View all registered drugs in the system"}
          </p>
        </div>
        {user?.role === "manufacturer" && (
          <Button asChild>
            <Link href="/dashboard/drugs/new">
              <Plus className="h-4 w-4 mr-2" />
              Register Drug
            </Link>
          </Button>
        )}
      </div>

      <Card>
        <CardHeader>
          <div className="flex items-center gap-4">
            <div className="relative flex-1 max-w-sm">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search by name, generic name, or NDC..."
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
                <TableHead>Drug Name</TableHead>
                <TableHead>Generic Name</TableHead>
                <TableHead>Category</TableHead>
                <TableHead>Dosage</TableHead>
                <TableHead>NDC Code</TableHead>
                {user?.role === "admin" && <TableHead>Manufacturer</TableHead>}
                <TableHead>Status</TableHead>
                <TableHead className="w-[50px]"></TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredDrugs.map((drug) => (
                <TableRow key={drug.id}>
                  <TableCell className="font-medium">{drug.name}</TableCell>
                  <TableCell>{drug.genericName}</TableCell>
                  <TableCell>
                    <Badge variant="outline">{drug.category}</Badge>
                  </TableCell>
                  <TableCell>
                    {drug.dosageForm} - {drug.strength}
                  </TableCell>
                  <TableCell className="font-mono text-sm">{drug.ndcCode}</TableCell>
                  {user?.role === "admin" && <TableCell>{drug.manufacturer}</TableCell>}
                  <TableCell>
                    <Badge
                      variant={
                        drug.status === "active" ? "default" : drug.status === "recalled" ? "destructive" : "secondary"
                      }
                      className="capitalize"
                    >
                      {drug.status === "recalled" && <AlertTriangle className="h-3 w-3 mr-1" />}
                      {drug.status}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="icon">
                          <MoreHorizontal className="h-4 w-4" />
                          <span className="sr-only">Actions</span>
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem>
                          <Eye className="h-4 w-4 mr-2" />
                          View Details
                        </DropdownMenuItem>
                        {user?.role === "manufacturer" && (
                          <DropdownMenuItem>
                            <Edit className="h-4 w-4 mr-2" />
                            Edit
                          </DropdownMenuItem>
                        )}
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </TableCell>
                </TableRow>
              ))}
              {filteredDrugs.length === 0 && (
                <TableRow>
                  <TableCell
                    colSpan={user?.role === "admin" ? 8 : 7}
                    className="text-center py-8 text-muted-foreground"
                  >
                    No drugs found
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
