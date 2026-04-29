"use client"

import { useAuth } from "@/lib/auth-context"
import { useData } from "@/lib/data-context"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Plus, Truck, CheckCircle, Clock } from "lucide-react"
import Link from "next/link"
import { toast } from "sonner"

export default function OutgoingShipmentsPage() {
  const { user } = useAuth()
  const { shipments, updateShipmentStatus, addTransaction } = useData()

  const outgoingShipments = shipments.filter((s) => s.fromId === user?.id)

  const handleShip = (shipmentId: string) => {
    const shipment = shipments.find((s) => s.id === shipmentId)
    if (!shipment) return

    updateShipmentStatus(shipmentId, "in_transit")

    addTransaction({
      type: "ship",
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

    toast.success("Shipment marked as in transit")
  }

  const pendingShipments = outgoingShipments.filter((s) => s.status === "pending")
  const inTransitShipments = outgoingShipments.filter((s) => s.status === "in_transit")
  const deliveredShipments = outgoingShipments.filter((s) => s.status === "delivered")

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">Outgoing Shipments</h2>
          <p className="text-muted-foreground">Manage shipments to your customers</p>
        </div>
        <Button asChild>
          <Link href="/dashboard/shipments/outgoing/new">
            <Plus className="h-4 w-4 mr-2" />
            Create Shipment
          </Link>
        </Button>
      </div>

      {/* Pending Shipments */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base flex items-center gap-2">
            <Clock className="h-4 w-4 text-amber-600" />
            Pending ({pendingShipments.length})
          </CardTitle>
          <CardDescription>Shipments ready to be dispatched</CardDescription>
        </CardHeader>
        <CardContent>
          {pendingShipments.length > 0 ? (
            <div className="space-y-4">
              {pendingShipments.map((shipment) => (
                <div key={shipment.id} className="p-4 border rounded-lg">
                  <div className="flex items-start justify-between">
                    <div className="space-y-1">
                      <p className="font-medium">{shipment.drugName}</p>
                      <p className="text-sm text-muted-foreground">Batch: {shipment.batchNumber}</p>
                      <p className="text-sm text-muted-foreground">To: {shipment.toName}</p>
                    </div>
                    <div className="text-right">
                      <p className="font-medium">{shipment.quantity.toLocaleString()} units</p>
                      <p className="text-xs text-muted-foreground font-mono">{shipment.trackingNumber}</p>
                    </div>
                  </div>
                  <div className="mt-4">
                    <Button onClick={() => handleShip(shipment.id)} size="sm">
                      <Truck className="h-4 w-4 mr-2" />
                      Mark as Shipped
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-sm text-muted-foreground text-center py-8">No pending shipments</p>
          )}
        </CardContent>
      </Card>

      {/* In Transit Shipments */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base flex items-center gap-2">
            <Truck className="h-4 w-4 text-blue-600" />
            In Transit ({inTransitShipments.length})
          </CardTitle>
        </CardHeader>
        <CardContent>
          {inTransitShipments.length > 0 ? (
            <div className="space-y-3">
              {inTransitShipments.map((shipment) => (
                <div key={shipment.id} className="flex items-center justify-between py-2 border-b last:border-0">
                  <div>
                    <p className="font-medium">{shipment.drugName}</p>
                    <p className="text-xs text-muted-foreground">
                      To: {shipment.toName} | {shipment.batchNumber}
                    </p>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="text-right">
                      <p className="font-medium">{shipment.quantity.toLocaleString()} units</p>
                      <p className="text-xs text-muted-foreground">
                        Shipped: {shipment.shippedAt && new Date(shipment.shippedAt).toLocaleDateString()}
                      </p>
                    </div>
                    <Badge>In Transit</Badge>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-sm text-muted-foreground text-center py-4">No shipments in transit</p>
          )}
        </CardContent>
      </Card>

      {/* Delivered Shipments */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base flex items-center gap-2">
            <CheckCircle className="h-4 w-4 text-green-600" />
            Delivered ({deliveredShipments.length})
          </CardTitle>
        </CardHeader>
        <CardContent>
          {deliveredShipments.length > 0 ? (
            <div className="space-y-3">
              {deliveredShipments.slice(0, 5).map((shipment) => (
                <div key={shipment.id} className="flex items-center justify-between py-2 border-b last:border-0">
                  <div>
                    <p className="font-medium">{shipment.drugName}</p>
                    <p className="text-xs text-muted-foreground">
                      To: {shipment.toName} | {shipment.batchNumber}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="font-medium">{shipment.quantity.toLocaleString()} units</p>
                    <p className="text-xs text-muted-foreground">
                      {shipment.deliveredAt && new Date(shipment.deliveredAt).toLocaleDateString()}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-sm text-muted-foreground text-center py-4">No delivered shipments</p>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
