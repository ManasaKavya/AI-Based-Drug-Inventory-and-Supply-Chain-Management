"use client"

import { useAuth } from "@/lib/auth-context"
import { useData } from "@/lib/data-context"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { AlertTriangle, XCircle, Package, Truck } from "lucide-react"

export default function RecallsPage() {
  const { user } = useAuth()
  const { drugs, batches, shipments, transactions } = useData()

  const recalledDrugs = drugs.filter((d) => d.status === "recalled")
  const recalledBatches = batches.filter((b) => b.status === "recalled")
  const recallTransactions = transactions.filter((t) => t.type === "recall")

  // Find affected shipments
  const affectedShipments = shipments.filter((s) => recalledBatches.some((b) => b.id === s.batchId))

  if (user?.role !== "admin") {
    return (
      <div className="flex items-center justify-center h-64">
        <p className="text-muted-foreground">Only administrators can manage recalls.</p>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold tracking-tight">Recall Management</h2>
        <p className="text-muted-foreground">Monitor and manage product recalls</p>
      </div>

      {recalledDrugs.length > 0 && (
        <Alert variant="destructive">
          <AlertTriangle className="h-4 w-4" />
          <AlertTitle>Active Recalls</AlertTitle>
          <AlertDescription>
            There are {recalledDrugs.length} drug(s) currently under recall. All affected batches and shipments are
            listed below.
          </AlertDescription>
        </Alert>
      )}

      {/* Summary Cards */}
      <div className="grid gap-4 md:grid-cols-3">
        <Card className="border-red-200">
          <CardHeader className="pb-2">
            <CardDescription className="text-red-600">Recalled Drugs</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-red-600">{recalledDrugs.length}</div>
          </CardContent>
        </Card>
        <Card className="border-red-200">
          <CardHeader className="pb-2">
            <CardDescription className="text-red-600">Recalled Batches</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-red-600">{recalledBatches.length}</div>
          </CardContent>
        </Card>
        <Card className="border-amber-200">
          <CardHeader className="pb-2">
            <CardDescription className="text-amber-600">Affected Shipments</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-amber-600">{affectedShipments.length}</div>
          </CardContent>
        </Card>
      </div>

      {/* Recalled Drugs */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base flex items-center gap-2">
            <XCircle className="h-4 w-4 text-red-600" />
            Recalled Drugs
          </CardTitle>
          <CardDescription>Products that have been recalled from the market</CardDescription>
        </CardHeader>
        <CardContent>
          {recalledDrugs.length > 0 ? (
            <div className="space-y-4">
              {recalledDrugs.map((drug) => (
                <div key={drug.id} className="p-4 border border-red-200 bg-red-50/50 rounded-lg">
                  <div className="flex items-start justify-between">
                    <div>
                      <div className="flex items-center gap-2">
                        <h4 className="font-medium">{drug.name}</h4>
                        <Badge variant="destructive">Recalled</Badge>
                      </div>
                      <p className="text-sm text-muted-foreground mt-1">{drug.genericName}</p>
                      <div className="flex gap-4 mt-2 text-sm">
                        <span className="text-muted-foreground">
                          NDC: <span className="font-mono">{drug.ndcCode}</span>
                        </span>
                        <span className="text-muted-foreground">
                          Manufacturer: <span>{drug.manufacturer}</span>
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-sm text-muted-foreground text-center py-8">No recalled drugs</p>
          )}
        </CardContent>
      </Card>

      {/* Recalled Batches */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base flex items-center gap-2">
            <Package className="h-4 w-4 text-red-600" />
            Recalled Batches
          </CardTitle>
        </CardHeader>
        <CardContent>
          {recalledBatches.length > 0 ? (
            <div className="space-y-3">
              {recalledBatches.map((batch) => (
                <div key={batch.id} className="flex items-center justify-between py-2 border-b last:border-0">
                  <div>
                    <p className="font-medium">{batch.drugName}</p>
                    <p className="text-xs text-muted-foreground font-mono">{batch.batchNumber}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm">{batch.remainingQuantity.toLocaleString()} units remaining</p>
                    <p className="text-xs text-muted-foreground">{batch.manufacturerName}</p>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-sm text-muted-foreground text-center py-4">No recalled batches</p>
          )}
        </CardContent>
      </Card>

      {/* Affected Shipments */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base flex items-center gap-2">
            <Truck className="h-4 w-4 text-amber-600" />
            Affected Shipments
          </CardTitle>
          <CardDescription>Shipments containing recalled products</CardDescription>
        </CardHeader>
        <CardContent>
          {affectedShipments.length > 0 ? (
            <div className="space-y-3">
              {affectedShipments.map((shipment) => (
                <div key={shipment.id} className="flex items-center justify-between py-2 border-b last:border-0">
                  <div>
                    <p className="font-medium">{shipment.drugName}</p>
                    <p className="text-xs text-muted-foreground">
                      {shipment.fromName} → {shipment.toName}
                    </p>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="text-right">
                      <p className="text-sm">{shipment.quantity.toLocaleString()} units</p>
                      <p className="text-xs text-muted-foreground font-mono">{shipment.trackingNumber}</p>
                    </div>
                    <Badge
                      variant={shipment.status === "delivered" ? "destructive" : "secondary"}
                      className="capitalize"
                    >
                      {shipment.status.replace("_", " ")}
                    </Badge>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-sm text-muted-foreground text-center py-4">No affected shipments</p>
          )}
        </CardContent>
      </Card>

      {/* Recall History */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Recall History</CardTitle>
        </CardHeader>
        <CardContent>
          {recallTransactions.length > 0 ? (
            <div className="space-y-3">
              {recallTransactions.map((txn) => (
                <div key={txn.id} className="flex items-center justify-between py-2 border-b last:border-0">
                  <div>
                    <p className="font-medium">{txn.drugName}</p>
                    <p className="text-xs text-muted-foreground">{txn.notes}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm">{txn.quantity.toLocaleString()} units</p>
                    <p className="text-xs text-muted-foreground">{new Date(txn.timestamp).toLocaleDateString()}</p>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-sm text-muted-foreground text-center py-4">No recall history</p>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
