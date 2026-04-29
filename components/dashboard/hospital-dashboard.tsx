"use client"

import { useAuth } from "@/lib/auth-context"
import { useData } from "@/lib/data-context"
import { StatsCard } from "./stats-card"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Warehouse, Package, Pill, AlertTriangle, ArrowRight, QrCode, Clock } from "lucide-react"
import Link from "next/link"

export function HospitalDashboard() {
  const { user } = useAuth()
  const { shipments, inventory, alerts, transactions } = useData()

  const incomingShipments = shipments.filter((s) => s.toId === user?.id)
  const myInventory = inventory.filter((i) => i.entityId === user?.id)
  const myAlerts = alerts.filter((a) => a.entityId === user?.id && !a.isResolved)
  const myDispenses = transactions.filter((t) => t.userId === user?.id && t.type === "dispense")

  const pendingIncoming = incomingShipments.filter((s) => s.status === "pending" || s.status === "in_transit").length
  const totalStock = myInventory.reduce((sum, i) => sum + i.quantity, 0)
  const totalDispensed = myDispenses.reduce((sum, t) => sum + t.quantity, 0)

  const lowStockItems = myInventory.filter((i) => i.quantity < 500)
  const expiringItems = myInventory.filter((i) => {
    const daysUntilExpiry = Math.ceil((new Date(i.expiryDate).getTime() - Date.now()) / (1000 * 60 * 60 * 24))
    return daysUntilExpiry <= 60 && daysUntilExpiry > 0
  })

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">Hospital Dashboard</h2>
          <p className="text-muted-foreground">{user?.organization}</p>
        </div>
        <div className="flex gap-2">
          <Button asChild variant="outline">
            <Link href="/dashboard/scan">
              <QrCode className="h-4 w-4 mr-2" />
              Scan Drug
            </Link>
          </Button>
          <Button asChild>
            <Link href="/dashboard/dispense">
              <Pill className="h-4 w-4 mr-2" />
              Dispense
            </Link>
          </Button>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <StatsCard
          title="Pharmacy Stock"
          value={totalStock.toLocaleString()}
          description="Total units available"
          icon={Warehouse}
        />
        <StatsCard
          title="Incoming"
          value={pendingIncoming}
          description="Shipments to receive"
          icon={Package}
          variant={pendingIncoming > 0 ? "warning" : "default"}
        />
        <StatsCard
          title="Dispensed"
          value={totalDispensed.toLocaleString()}
          description="Units dispensed to patients"
          icon={Pill}
        />
        <StatsCard
          title="Alerts"
          value={myAlerts.length}
          description="Active notifications"
          icon={AlertTriangle}
          variant={myAlerts.length > 0 ? "warning" : "success"}
        />
      </div>

      {/* Low Stock & Expiring Warnings */}
      {(lowStockItems.length > 0 || expiringItems.length > 0) && (
        <div className="grid gap-4 lg:grid-cols-2">
          {lowStockItems.length > 0 && (
            <Card className="border-red-200 bg-red-50/50">
              <CardHeader>
                <CardTitle className="text-base flex items-center gap-2 text-red-700">
                  <AlertTriangle className="h-4 w-4" />
                  Low Stock Items
                </CardTitle>
                <CardDescription>Items below threshold (500 units)</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  {lowStockItems.map((item) => (
                    <div
                      key={item.id}
                      className="flex items-center justify-between p-2 bg-background rounded-lg border"
                    >
                      <div>
                        <p className="font-medium text-sm">{item.drugName}</p>
                        <p className="text-xs text-muted-foreground">{item.batchNumber}</p>
                      </div>
                      <Badge variant="destructive">{item.quantity} units</Badge>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}

          {expiringItems.length > 0 && (
            <Card className="border-amber-200 bg-amber-50/50">
              <CardHeader>
                <CardTitle className="text-base flex items-center gap-2 text-amber-700">
                  <Clock className="h-4 w-4" />
                  Expiring Soon
                </CardTitle>
                <CardDescription>Items expiring within 60 days</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  {expiringItems.map((item) => {
                    const daysUntilExpiry = Math.ceil(
                      (new Date(item.expiryDate).getTime() - Date.now()) / (1000 * 60 * 60 * 24),
                    )
                    return (
                      <div
                        key={item.id}
                        className="flex items-center justify-between p-2 bg-background rounded-lg border"
                      >
                        <div>
                          <p className="font-medium text-sm">{item.drugName}</p>
                          <p className="text-xs text-muted-foreground">{item.quantity.toLocaleString()} units</p>
                        </div>
                        <Badge variant="secondary" className="text-amber-600">
                          {daysUntilExpiry} days
                        </Badge>
                      </div>
                    )
                  })}
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      )}

      <div className="grid gap-4 lg:grid-cols-2">
        {/* Incoming Shipments */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle className="text-base flex items-center gap-2">
                <Package className="h-4 w-4" />
                Incoming Shipments
              </CardTitle>
              <CardDescription>Expected deliveries</CardDescription>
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
                <p className="text-sm text-muted-foreground text-center py-4">No pending shipments</p>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Current Inventory */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle className="text-base flex items-center gap-2">
                <Warehouse className="h-4 w-4" />
                Pharmacy Inventory
              </CardTitle>
              <CardDescription>Current stock levels</CardDescription>
            </div>
            <Button variant="ghost" size="sm" asChild>
              <Link href="/dashboard/inventory">
                View all <ArrowRight className="h-4 w-4 ml-1" />
              </Link>
            </Button>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {myInventory.slice(0, 4).map((item) => (
                <div key={item.id} className="flex items-center justify-between py-2 border-b last:border-0">
                  <div>
                    <p className="text-sm font-medium">{item.drugName}</p>
                    <p className="text-xs text-muted-foreground">{item.batchNumber}</p>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="text-right">
                      <p className="text-sm">{item.quantity.toLocaleString()} units</p>
                      <p className="text-xs text-muted-foreground">{item.location}</p>
                    </div>
                    {item.quantity < 500 && <Badge variant="destructive">Low</Badge>}
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Recent Dispenses */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base flex items-center gap-2">
            <Pill className="h-4 w-4" />
            Recent Dispenses
          </CardTitle>
          <CardDescription>Latest medication dispensing activity</CardDescription>
        </CardHeader>
        <CardContent>
          {myDispenses.length > 0 ? (
            <div className="space-y-3">
              {myDispenses.slice(0, 5).map((txn) => (
                <div key={txn.id} className="flex items-center justify-between py-2 border-b last:border-0">
                  <div>
                    <p className="text-sm font-medium">{txn.drugName}</p>
                    <p className="text-xs text-muted-foreground">{txn.batchNumber}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm">{txn.quantity} units</p>
                    <p className="text-xs text-muted-foreground">{new Date(txn.timestamp).toLocaleString()}</p>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-sm text-muted-foreground text-center py-4">No recent dispenses</p>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
