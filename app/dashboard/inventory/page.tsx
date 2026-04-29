"use client"

import { useAuth } from "@/lib/auth-context"
import { useData } from "@/lib/data-context"
import { Card, CardContent, CardDescription, CardHeader } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Search, AlertTriangle, Clock } from "lucide-react"
import { useState } from "react"

export default function InventoryPage() {
  const { user } = useAuth()
  const { inventory } = useData()
  const [search, setSearch] = useState("")

  const myInventory = user?.role === "admin" ? inventory : inventory.filter((i) => i.entityId === user?.id)

  const filteredInventory = myInventory.filter(
    (item) =>
      item.drugName.toLowerCase().includes(search.toLowerCase()) ||
      item.batchNumber.toLowerCase().includes(search.toLowerCase()) ||
      item.location?.toLowerCase().includes(search.toLowerCase()),
  )

  const getDaysUntilExpiry = (expiryDate: Date) => {
    return Math.ceil((new Date(expiryDate).getTime() - Date.now()) / (1000 * 60 * 60 * 24))
  }

  const totalItems = filteredInventory.length
  const totalQuantity = filteredInventory.reduce((sum, i) => sum + i.quantity, 0)
  const lowStockItems = filteredInventory.filter((i) => i.quantity < 500).length
  const expiringItems = filteredInventory.filter((i) => getDaysUntilExpiry(i.expiryDate) <= 90).length

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold tracking-tight">Inventory</h2>
        <p className="text-muted-foreground">
          {user?.role === "admin" ? "System-wide inventory overview" : "Your current stock levels"}
        </p>
      </div>

      {/* Summary Cards */}
      <div className="grid gap-4 md:grid-cols-4">
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Total Items</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalItems}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Total Quantity</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalQuantity.toLocaleString()}</div>
          </CardContent>
        </Card>
        <Card className={lowStockItems > 0 ? "border-red-200" : ""}>
          <CardHeader className="pb-2">
            <CardDescription className="flex items-center gap-1">
              <AlertTriangle className={`h-4 w-4 ${lowStockItems > 0 ? "text-red-500" : ""}`} />
              Low Stock
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className={`text-2xl font-bold ${lowStockItems > 0 ? "text-red-600" : ""}`}>{lowStockItems}</div>
          </CardContent>
        </Card>
        <Card className={expiringItems > 0 ? "border-amber-200" : ""}>
          <CardHeader className="pb-2">
            <CardDescription className="flex items-center gap-1">
              <Clock className={`h-4 w-4 ${expiringItems > 0 ? "text-amber-500" : ""}`} />
              Expiring Soon
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className={`text-2xl font-bold ${expiringItems > 0 ? "text-amber-600" : ""}`}>{expiringItems}</div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <div className="flex items-center gap-4">
            <div className="relative flex-1 max-w-sm">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search by drug name or batch..."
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
                <TableHead>Batch Number</TableHead>
                <TableHead>Quantity</TableHead>
                <TableHead>Location</TableHead>
                <TableHead>Expiry Date</TableHead>
                <TableHead>Last Updated</TableHead>
                <TableHead>Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredInventory.map((item) => {
                const daysUntilExpiry = getDaysUntilExpiry(item.expiryDate)
                const isExpiringSoon = daysUntilExpiry <= 90 && daysUntilExpiry > 0
                const isLowStock = item.quantity < 500

                return (
                  <TableRow key={item.id}>
                    <TableCell className="font-medium">{item.drugName}</TableCell>
                    <TableCell className="font-mono">{item.batchNumber}</TableCell>
                    <TableCell>
                      <span className={isLowStock ? "text-red-600 font-medium" : ""}>
                        {item.quantity.toLocaleString()}
                      </span>
                    </TableCell>
                    <TableCell>{item.location}</TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        {new Date(item.expiryDate).toLocaleDateString()}
                        {isExpiringSoon && (
                          <Badge variant="outline" className="text-amber-600 border-amber-300">
                            {daysUntilExpiry}d
                          </Badge>
                        )}
                      </div>
                    </TableCell>
                    <TableCell>{new Date(item.lastUpdated).toLocaleDateString()}</TableCell>
                    <TableCell>
                      <div className="flex gap-1">
                        {isLowStock && (
                          <Badge variant="destructive" className="text-xs">
                            Low Stock
                          </Badge>
                        )}
                        {isExpiringSoon && (
                          <Badge variant="secondary" className="text-amber-600 text-xs">
                            Expiring
                          </Badge>
                        )}
                        {!isLowStock && !isExpiringSoon && (
                          <Badge variant="default" className="text-xs">
                            OK
                          </Badge>
                        )}
                      </div>
                    </TableCell>
                  </TableRow>
                )
              })}
              {filteredInventory.length === 0 && (
                <TableRow>
                  <TableCell colSpan={7} className="text-center py-8 text-muted-foreground">
                    No inventory items found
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
