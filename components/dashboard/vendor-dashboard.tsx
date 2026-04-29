"use client"

import { useAuth } from "@/lib/auth-context"
import { useData } from "@/lib/data-context"
import { StatsCard } from "./stats-card"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Warehouse, Package, Truck, AlertTriangle, ArrowRight, Clock, Plus } from "lucide-react"
import Link from "next/link"

export function VendorDashboard() {
  const { user } = useAuth()
  const { shipments, inventory, alerts } = useData()

  const incomingShipments = shipments.filter((s) => s.toId === user?.id)
  const outgoingShipments = shipments.filter((s) => s.fromId === user?.id)
  const myInventory = inventory.filter((i) => i.entityId === user?.id)
  const myAlerts = alerts.filter((a) => a.entityId === user?.id && !a.isResolved)

  const pendingIncoming = incomingShipments.filter((s) => s.status === "pending" || s.status === "in_transit").length
  const pendingOutgoing = outgoingShipments.filter((s) => s.status === "pending").length
  const totalStock = myInventory.reduce((sum, i) => sum + i.quantity, 0)

  const expiringItems = myInventory.filter((i) => {
    const daysUntilExpiry = Math.ceil((new Date(i.expiryDate).getTime() - Date.now()) / (1000 * 60 * 60 * 24))
    return daysUntilExpiry <= 90 && daysUntilExpiry > 0
  })

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">Vendor Dashboard</h2>
          <p className="text-muted-foreground">{user?.organization}</p>
        </div>
          <div className="flex gap-2">
            <Button asChild variant="outline">
              <Link href="/dashboard/barcode">
                <Package className="h-4 w-4 mr-2" />
                View Barcode
              </Link>
            </Button>
            <Button asChild>
              <Link href="/dashboard/shipments/outgoing/new">
                <Truck className="h-4 w-4 mr-2" />
                Create Shipment
              </Link>
            </Button>
          </div>
      </div>

      {/* Stats Grid */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <StatsCard
          title="Total Stock"
          value={totalStock.toLocaleString()}
          description="Units in warehouse"
          icon={Warehouse}
        />
        <StatsCard
          title="Incoming"
          value={pendingIncoming}
          description="Shipments to receive"
          icon={Package}
          variant={pendingIncoming > 0 ? "warning" : "default"}
        />
        <StatsCard title="Outgoing" value={pendingOutgoing} description="Pending shipments" icon={Truck} />
        <StatsCard
          title="Alerts"
          value={myAlerts.length}
          description="Active notifications"
          icon={AlertTriangle}
          variant={myAlerts.length > 0 ? "warning" : "success"}
        />
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        {/* Incoming Shipments */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle className="text-base flex items-center gap-2">
                <Package className="h-4 w-4" />
                Incoming Shipments
              </CardTitle>
              <CardDescription>Shipments en route to you</CardDescription>
            </div>
            <Button variant="ghost" size="sm" asChild>
              <Link href="/dashboard/shipments/incoming">
                View all <ArrowRight className="h-4 w-4 ml-1" />
              </Link>
            </Button>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {incomingShipments
                .filter((s) => s.status !== "delivered")
                .slice(0, 4)
                .map((shipment) => (
                  <div key={shipment.id} className="flex items-center justify-between py-2 border-b last:border-0">
                    <div>
                      <p className="text-sm font-medium">{shipment.drugName}</p>
                      <p className="text-xs text-muted-foreground">From: {shipment.fromName}</p>
                    </div>
                    <div className="flex items-center gap-3">
                      <div className="text-right">
                        <p className="text-sm">{shipment.quantity.toLocaleString()} units</p>
                        <p className="text-xs text-muted-foreground">{shipment.trackingNumber}</p>
                      </div>
                      <Badge
                        variant={shipment.status === "in_transit" ? "default" : "secondary"}
                        className="capitalize"
                      >
                        {shipment.status.replace("_", " ")}
                      </Badge>
                    </div>
                  </div>
                ))}
              {incomingShipments.filter((s) => s.status !== "delivered").length === 0 && (
                <p className="text-sm text-muted-foreground text-center py-4">No pending incoming shipments</p>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Inventory Overview */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle className="text-base flex items-center gap-2">
                <Warehouse className="h-4 w-4" />
                Current Inventory
              </CardTitle>
              <CardDescription>Stock levels by product</CardDescription>
            </div>
            <Button variant="ghost" size="sm" asChild>
              <Link href="/dashboard/inventory">
                View all <ArrowRight className="h-4 w-4 ml-1" />
              </Link>
            </Button>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {myInventory.slice(0, 4).map((item) => {
                const daysUntilExpiry = Math.ceil(
                  (new Date(item.expiryDate).getTime() - Date.now()) / (1000 * 60 * 60 * 24),
                )
                const isExpiringSoon = daysUntilExpiry <= 90

                return (
                  <div key={item.id} className="flex items-center justify-between py-2 border-b last:border-0">
                    <div>
                      <p className="text-sm font-medium">{item.drugName}</p>
                      <p className="text-xs text-muted-foreground">{item.batchNumber}</p>
                    </div>
                    <div className="flex items-center gap-3">
                      <div className="text-right">
                        <p className="text-sm">{item.quantity.toLocaleString()} units</p>
                        <p className={`text-xs ${isExpiringSoon ? "text-amber-600" : "text-muted-foreground"}`}>
                          Exp: {new Date(item.expiryDate).toLocaleDateString()}
                        </p>
                      </div>
                      {isExpiringSoon && (
                        <Badge variant="secondary" className="text-amber-600">
                          <Clock className="h-3 w-3 mr-1" />
                          {daysUntilExpiry}d
                        </Badge>
                      )}
                    </div>
                  </div>
                )
              })}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Expiring Items Alert */}
      {expiringItems.length > 0 && (
        <Card className="border-amber-200 bg-amber-50/50">
          <CardHeader>
            <CardTitle className="text-base flex items-center gap-2 text-amber-700">
              <AlertTriangle className="h-4 w-4" />
              Items Expiring Soon
            </CardTitle>
            <CardDescription>These items will expire within 90 days</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid gap-2 md:grid-cols-2 lg:grid-cols-3">
              {expiringItems.map((item) => {
                const daysUntilExpiry = Math.ceil(
                  (new Date(item.expiryDate).getTime() - Date.now()) / (1000 * 60 * 60 * 24),
                )
                return (
                  <div key={item.id} className="p-3 bg-background rounded-lg border">
                    <p className="font-medium text-sm">{item.drugName}</p>
                    <p className="text-xs text-muted-foreground">{item.batchNumber}</p>
                    <div className="flex items-center justify-between mt-2">
                      <span className="text-sm">{item.quantity.toLocaleString()} units</span>
                      <Badge variant="outline" className="text-amber-600 border-amber-300">
                        {daysUntilExpiry} days left
                      </Badge>
                    </div>
                  </div>
                )
              })}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
