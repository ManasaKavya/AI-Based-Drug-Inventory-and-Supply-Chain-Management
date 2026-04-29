"use client"

import { useAuth } from "@/lib/auth-context"
import { useData } from "@/lib/data-context"
import { StatsCard } from "./stats-card"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Pill, Boxes, Truck, Package, Plus, ArrowRight } from "lucide-react"
import Link from "next/link"
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts"
import { ChartContainer } from "@/components/ui/chart"

export function ManufacturerDashboard() {
  const { user } = useAuth()
  const { drugs, batches, shipments, inventory } = useData()

  const myDrugs = drugs.filter((d) => d.manufacturerId === user?.id)
  const myBatches = batches.filter((b) => b.manufacturerId === user?.id)
  const myShipments = shipments.filter((s) => s.fromId === user?.id)
  const myInventory = inventory.filter((i) => i.entityId === user?.id)

  const pendingShipments = myShipments.filter((s) => s.status === "pending").length
  const manufacturedBatches = myBatches.filter((b) => b.status === "manufactured").length

  const totalInventory = myInventory.reduce((sum, i) => sum + i.quantity, 0)

  const productionData = [
    { month: "Aug", batches: 2 },
    { month: "Sep", batches: 3 },
    { month: "Oct", batches: 4 },
    { month: "Nov", batches: 2 },
    { month: "Dec", batches: 5 },
    { month: "Jan", batches: 3 },
  ]

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">Manufacturer Dashboard</h2>
          <p className="text-muted-foreground">{user?.organization}</p>
        </div>
        <div className="flex gap-2">
          <Button asChild>
            <Link href="/dashboard/drugs/new">
              <Plus className="h-4 w-4 mr-2" />
              Register Drug
            </Link>
          </Button>
          <Button asChild variant="outline">
            <Link href="/dashboard/batches/new">
              <Package className="h-4 w-4 mr-2" />
              Create Batch
            </Link>
          </Button>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <StatsCard title="My Drugs" value={myDrugs.length} description="Registered products" icon={Pill} />
        <StatsCard
          title="Active Batches"
          value={myBatches.length}
          description={`${manufacturedBatches} ready to ship`}
          icon={Boxes}
        />
        <StatsCard
          title="Shipments"
          value={myShipments.length}
          description={`${pendingShipments} pending`}
          icon={Truck}
        />
        <StatsCard
          title="In Stock"
          value={totalInventory.toLocaleString()}
          description="Total units in warehouse"
          icon={Package}
        />
      </div>

      <div className="grid gap-4 lg:grid-cols-1">
        {/* Recent Batches */}
        <Card className="lg:col-span-1">
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle className="text-base">Recent Batches</CardTitle>
              <CardDescription>Your latest production batches</CardDescription>
            </div>
            <Button variant="ghost" size="sm" asChild>
              <Link href="/dashboard/batches">
                View all <ArrowRight className="h-4 w-4 ml-1" />
              </Link>
            </Button>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {myBatches.slice(0, 5).map((batch) => (
                <div key={batch.id} className="flex items-center justify-between py-2 border-b last:border-0">
                  <div>
                    <p className="text-sm font-medium">{batch.drugName}</p>
                    <p className="text-xs text-muted-foreground">{batch.batchNumber}</p>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="text-right">
                      <p className="text-sm">{batch.quantity.toLocaleString()} units</p>
                      <p className="text-xs text-muted-foreground">
                        Exp: {new Date(batch.expiryDate).toLocaleDateString()}
                      </p>
                    </div>
                    <Badge
                      variant={
                        batch.status === "manufactured"
                          ? "secondary"
                          : batch.status === "recalled"
                            ? "destructive"
                            : "default"
                      }
                      className="capitalize"
                    >
                      {batch.status.replace("_", " ")}
                    </Badge>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* My Drugs List */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <div>
            <CardTitle className="text-base">Registered Drugs</CardTitle>
            <CardDescription>Your product catalog</CardDescription>
          </div>
          <Button variant="ghost" size="sm" asChild>
            <Link href="/dashboard/drugs">
              View all <ArrowRight className="h-4 w-4 ml-1" />
            </Link>
          </Button>
        </CardHeader>
        <CardContent>
          <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-3">
            {myDrugs.map((drug) => (
              <div key={drug.id} className="p-3 border rounded-lg">
                <div className="flex items-start justify-between">
                  <div>
                    <p className="font-medium">{drug.name}</p>
                    <p className="text-xs text-muted-foreground">{drug.genericName}</p>
                  </div>
                  <Badge variant={drug.status === "active" ? "default" : "destructive"} className="capitalize">
                    {drug.status}
                  </Badge>
                </div>
                <div className="mt-2 flex gap-2">
                  <Badge variant="outline" className="text-xs">
                    {drug.category}
                  </Badge>
                  <Badge variant="outline" className="text-xs">
                    {drug.dosageForm}
                  </Badge>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
