"use client"

import { useAuth } from "@/lib/auth-context"
import { useData } from "@/lib/data-context"
import { Card, CardContent, CardHeader } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { Search, MoreHorizontal, Eye, Truck, CheckCircle } from "lucide-react"
import { useState } from "react"
import { toast } from "sonner"

export default function ShipmentsPage() {
  const { user } = useAuth()
  const { shipments, updateShipmentStatus, addTransaction } = useData()
  const [search, setSearch] = useState("")

  const filteredShipments = shipments.filter((shipment) => {
    const matchesSearch =
      shipment.trackingNumber.toLowerCase().includes(search.toLowerCase()) ||
      shipment.drugName.toLowerCase().includes(search.toLowerCase()) ||
      shipment.batchNumber.toLowerCase().includes(search.toLowerCase())

    if (user?.role === "manufacturer") {
      return matchesSearch && shipment.fromId === user.id
    }
    return matchesSearch
  })

  const getStatusVariant = (status: string) => {
    switch (status) {
      case "pending":
        return "secondary"
      case "in_transit":
        return "default"
      case "delivered":
        return "default"
      case "cancelled":
        return "destructive"
      default:
        return "secondary"
    }
  }

  const handleUpdateStatus = (shipmentId: string, newStatus: "in_transit" | "delivered") => {
    const shipment = shipments.find((s) => s.id === shipmentId)
    if (!shipment) return

    updateShipmentStatus(shipmentId, newStatus)

    addTransaction({
      type: newStatus === "in_transit" ? "ship" : "receive",
      drugId: "",
      drugName: shipment.drugName,
      batchId: shipment.batchId,
      batchNumber: shipment.batchNumber,
      fromId: shipment.fromId,
      fromName: shipment.fromName,
      toId: shipment.toId,
      toName: shipment.toName,
      quantity: shipment.quantity,
      timestamp: new Date(),
      userId: user?.id || "",
      userName: user?.name || "",
    })

    toast.success(`Shipment marked as ${newStatus.replace("_", " ")}`)
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold tracking-tight">All Shipments</h2>
        <p className="text-muted-foreground">Track and manage all shipments in the system</p>
      </div>

      <Card>
        <CardHeader>
          <div className="flex items-center gap-4">
            <div className="relative flex-1 max-w-sm">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search by tracking number, drug, or batch..."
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
                <TableHead>Tracking #</TableHead>
                <TableHead>Drug / Batch</TableHead>
                <TableHead>From</TableHead>
                <TableHead>To</TableHead>
                <TableHead>Quantity</TableHead>
                <TableHead>Created</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="w-[50px]"></TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredShipments.map((shipment) => (
                <TableRow key={shipment.id}>
                  <TableCell className="font-mono font-medium">{shipment.trackingNumber}</TableCell>
                  <TableCell>
                    <div>
                      <p className="font-medium">{shipment.drugName}</p>
                      <p className="text-xs text-muted-foreground">{shipment.batchNumber}</p>
                    </div>
                  </TableCell>
                  <TableCell>
                    <div>
                      <p className="font-medium">{shipment.fromName}</p>
                      <p className="text-xs text-muted-foreground capitalize">{shipment.fromType}</p>
                    </div>
                  </TableCell>
                  <TableCell>
                    <div>
                      <p className="font-medium">{shipment.toName}</p>
                      <p className="text-xs text-muted-foreground capitalize">{shipment.toType}</p>
                    </div>
                  </TableCell>
                  <TableCell>{shipment.quantity.toLocaleString()}</TableCell>
                  <TableCell>{new Date(shipment.createdAt).toLocaleDateString()}</TableCell>
                  <TableCell>
                    <Badge variant={getStatusVariant(shipment.status)} className="capitalize">
                      {shipment.status.replace("_", " ")}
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
                        {shipment.status === "pending" && shipment.fromId === user?.id && (
                          <DropdownMenuItem onClick={() => handleUpdateStatus(shipment.id, "in_transit")}>
                            <Truck className="h-4 w-4 mr-2" />
                            Mark In Transit
                          </DropdownMenuItem>
                        )}
                        {shipment.status === "in_transit" && shipment.toId === user?.id && (
                          <DropdownMenuItem onClick={() => handleUpdateStatus(shipment.id, "delivered")}>
                            <CheckCircle className="h-4 w-4 mr-2" />
                            Mark Delivered
                          </DropdownMenuItem>
                        )}
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </TableCell>
                </TableRow>
              ))}
              {filteredShipments.length === 0 && (
                <TableRow>
                  <TableCell colSpan={8} className="text-center py-8 text-muted-foreground">
                    No shipments found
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
