"use client"

import { useAuth } from "@/lib/auth-context"
import { useData } from "@/lib/data-context"
import { Card, CardContent, CardHeader } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { Plus, Search, MoreHorizontal, Eye, QrCode, Truck, AlertTriangle } from "lucide-react"
import Link from "next/link"
import { useState } from "react"

export default function BatchesPage() {
  const { user } = useAuth()
  const { batches } = useData()
  const [search, setSearch] = useState("")

  const filteredBatches = batches.filter((batch) => {
    const matchesSearch =
      batch.batchNumber.toLowerCase().includes(search.toLowerCase()) ||
      batch.drugName.toLowerCase().includes(search.toLowerCase())

    if (user?.role === "manufacturer") {
      return matchesSearch && batch.manufacturerId === user.id
    }
    return matchesSearch
  })

  const getStatusVariant = (status: string) => {
    switch (status) {
      case "manufactured":
        return "secondary"
      case "in_transit":
        return "default"
      case "delivered":
        return "default"
      case "recalled":
        return "destructive"
      case "expired":
        return "destructive"
      default:
        return "secondary"
    }
  }

  const getDaysUntilExpiry = (expiryDate: Date) => {
    return Math.ceil((new Date(expiryDate).getTime() - Date.now()) / (1000 * 60 * 60 * 24))
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">
            {user?.role === "manufacturer" ? "My Batches" : "All Batches"}
          </h2>
          <p className="text-muted-foreground">
            {user?.role === "manufacturer"
              ? "Manage your production batches"
              : "View all production batches in the system"}
          </p>
        </div>
        {user?.role === "manufacturer" && (
          <Button asChild>
            <Link href="/dashboard/batches/new">
              <Plus className="h-4 w-4 mr-2" />
              Create Batch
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
                placeholder="Search by batch number or drug name..."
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
                <TableHead>Batch Number</TableHead>
                <TableHead>Drug Name</TableHead>
                <TableHead>Quantity</TableHead>
                <TableHead>Manufacture Date</TableHead>
                <TableHead>Expiry Date</TableHead>
                {user?.role === "admin" && <TableHead>Manufacturer</TableHead>}
                <TableHead>Status</TableHead>
                <TableHead className="w-[50px]"></TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredBatches.map((batch) => {
                const daysUntilExpiry = getDaysUntilExpiry(batch.expiryDate)
                const isExpiringSoon = daysUntilExpiry <= 90 && daysUntilExpiry > 0

                return (
                  <TableRow key={batch.id}>
                    <TableCell className="font-mono font-medium">{batch.batchNumber}</TableCell>
                    <TableCell>{batch.drugName}</TableCell>
                    <TableCell>
                      {batch.remainingQuantity.toLocaleString()} / {batch.quantity.toLocaleString()}
                    </TableCell>
                    <TableCell>{new Date(batch.manufactureDate).toLocaleDateString()}</TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        {new Date(batch.expiryDate).toLocaleDateString()}
                        {isExpiringSoon && (
                          <Badge variant="outline" className="text-amber-600 border-amber-300">
                            {daysUntilExpiry}d
                          </Badge>
                        )}
                      </div>
                    </TableCell>
                    {user?.role === "admin" && <TableCell>{batch.manufacturerName}</TableCell>}
                    <TableCell>
                      <Badge variant={getStatusVariant(batch.status)} className="capitalize">
                        {batch.status === "recalled" && <AlertTriangle className="h-3 w-3 mr-1" />}
                        {batch.status.replace("_", " ")}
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
                          <DropdownMenuItem asChild>
                            <Link href={`/dashboard/barcode?batch=${batch.id}`}>
                              <QrCode className="h-4 w-4 mr-2" />
                              View Barcode
                            </Link>
                          </DropdownMenuItem>
                          {user?.role === "manufacturer" && batch.status === "manufactured" && (
                            <DropdownMenuItem>
                              <Truck className="h-4 w-4 mr-2" />
                              Create Shipment
                            </DropdownMenuItem>
                          )}
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </TableCell>
                  </TableRow>
                )
              })}
              {filteredBatches.length === 0 && (
                <TableRow>
                  <TableCell
                    colSpan={user?.role === "admin" ? 8 : 7}
                    className="text-center py-8 text-muted-foreground"
                  >
                    No batches found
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
