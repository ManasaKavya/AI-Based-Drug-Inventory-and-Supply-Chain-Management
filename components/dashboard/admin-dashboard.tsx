"use client"

import { useData } from "@/lib/data-context"
import { StatsCard } from "./stats-card"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { Pill, Boxes, AlertTriangle, Users, Clock, ShieldAlert, Star, TrendingUp, TrendingDown } from "lucide-react"
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line } from "recharts"
import { mockUsers, mockShipments } from "@/lib/mock-data"

interface VendorScore {
  id: string
  name: string
  organization: string
  overallScore: number
  deliveryRate: number
  onTimeRate: number
  qualityScore: number
  complianceScore: number
  shipmentsHandled: number
  trend: "up" | "down" | "stable"
}

function calculateVendorScores(): VendorScore[] {
  const vendors = mockUsers.filter((u) => u.role === "vendor")

  return vendors.map((vendor) => {
    const vendorShipments = mockShipments.filter((s) => s.fromId === vendor.id || s.toId === vendor.id)
    const deliveredShipments = vendorShipments.filter((s) => s.status === "delivered")
    const totalShipments = vendorShipments.length

    // Calculate metrics
    const deliveryRate = totalShipments > 0 ? (deliveredShipments.length / totalShipments) * 100 : 0
    const onTimeRate = 85 + Math.random() * 15 // Simulated on-time delivery rate
    const qualityScore = 80 + Math.random() * 20 // Simulated quality score
    const complianceScore = 90 + Math.random() * 10 // Simulated compliance score

    const overallScore = deliveryRate * 0.3 + onTimeRate * 0.3 + qualityScore * 0.2 + complianceScore * 0.2

    return {
      id: vendor.id,
      name: vendor.name,
      organization: vendor.organization,
      overallScore: Math.round(overallScore),
      deliveryRate: Math.round(deliveryRate),
      onTimeRate: Math.round(onTimeRate),
      qualityScore: Math.round(qualityScore),
      complianceScore: Math.round(complianceScore),
      shipmentsHandled: totalShipments,
      trend: Math.random() > 0.5 ? "up" : Math.random() > 0.5 ? "down" : "stable",
    }
  })
}

export function AdminDashboard() {
  const { drugs, batches, shipments, alerts, transactions } = useData()

  const activeDrugs = drugs.filter((d) => d.status === "active").length
  const recalledDrugs = drugs.filter((d) => d.status === "recalled").length
  const pendingShipments = shipments.filter((s) => s.status === "pending").length
  const inTransitShipments = shipments.filter((s) => s.status === "in_transit").length
  const criticalAlerts = alerts.filter((a) => a.severity === "critical" && !a.isResolved).length

  const expiringBatches = batches.filter((b) => {
    const daysUntilExpiry = Math.ceil((new Date(b.expiryDate).getTime() - Date.now()) / (1000 * 60 * 60 * 24))
    return daysUntilExpiry <= 90 && daysUntilExpiry > 0
  }).length

  const shipmentStatusData = [
    { name: "Pending", count: pendingShipments, fill: "#f59e0b" },
    { name: "In Transit", count: inTransitShipments, fill: "#3b82f6" },
    { name: "Delivered", count: shipments.filter((s) => s.status === "delivered").length, fill: "#22c55e" },
  ]

  const drugsByCategory = drugs.reduce(
    (acc, drug) => {
      acc[drug.category] = (acc[drug.category] || 0) + 1
      return acc
    },
    {} as Record<string, number>,
  )
  const categoryData = Object.entries(drugsByCategory).map(([name, value]) => ({
    name: name.length > 12 ? name.slice(0, 12) + "..." : name,
    count: value,
  }))

  const monthlyTransactions = [
    { month: "Jul", count: 15 },
    { month: "Aug", count: 23 },
    { month: "Sep", count: 18 },
    { month: "Oct", count: 31 },
    { month: "Nov", count: 28 },
    { month: "Dec", count: 35 },
  ]

  const vendorScores = calculateVendorScores()

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold tracking-tight">Admin Dashboard</h2>
        <p className="text-muted-foreground">System-wide overview and analytics</p>
      </div>

      {/* Stats Grid */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <StatsCard title="Total Users" value={mockUsers.length} description="Active platform users" icon={Users} />
        <StatsCard
          title="Active Drugs"
          value={activeDrugs}
          description={`${recalledDrugs} recalled`}
          icon={Pill}
          variant={recalledDrugs > 0 ? "warning" : "default"}
        />
        <StatsCard
          title="Total Batches"
          value={batches.length}
          description={`${expiringBatches} expiring soon`}
          icon={Boxes}
          variant={expiringBatches > 0 ? "warning" : "default"}
        />
        <StatsCard
          title="Critical Alerts"
          value={criticalAlerts}
          description="Require immediate attention"
          icon={AlertTriangle}
          variant={criticalAlerts > 0 ? "destructive" : "success"}
        />
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {/* Shipments by Status - Bar Chart */}
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-base">Shipments by Status</CardTitle>
            <CardDescription>Current shipment distribution</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-[200px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={shipmentStatusData} margin={{ top: 10, right: 10, left: -10, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} />
                  <XAxis dataKey="name" tick={{ fontSize: 11 }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fontSize: 11 }} axisLine={false} tickLine={false} />
                  <Tooltip
                    contentStyle={{ fontSize: 12, borderRadius: 8 }}
                    formatter={(value) => [`${value} shipments`, "Count"]}
                  />
                  <Bar dataKey="count" radius={[4, 4, 0, 0]}>
                    {shipmentStatusData.map((entry, index) => (
                      <Bar key={index} dataKey="count" fill={entry.fill} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        {/* Drugs by Category - Horizontal Bar Chart */}
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-base">Drugs by Category</CardTitle>
            <CardDescription>Distribution across categories</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-[200px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={categoryData} layout="vertical" margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" horizontal={false} />
                  <XAxis type="number" tick={{ fontSize: 11 }} axisLine={false} tickLine={false} />
                  <YAxis
                    dataKey="name"
                    type="category"
                    width={80}
                    tick={{ fontSize: 10 }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <Tooltip
                    contentStyle={{ fontSize: 12, borderRadius: 8 }}
                    formatter={(value) => [`${value} drugs`, "Count"]}
                  />
                  <Bar dataKey="count" fill="#0ea5e9" radius={[0, 4, 4, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        {/* Monthly Transactions - Line Chart */}
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-base">Transaction Volume</CardTitle>
            <CardDescription>Last 6 months activity</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-[200px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={monthlyTransactions} margin={{ top: 10, right: 10, left: -10, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="month" tick={{ fontSize: 11 }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fontSize: 11 }} axisLine={false} tickLine={false} />
                  <Tooltip
                    contentStyle={{ fontSize: 12, borderRadius: 8 }}
                    formatter={(value) => [`${value} transactions`, "Volume"]}
                  />
                  <Line
                    type="monotone"
                    dataKey="count"
                    stroke="#22c55e"
                    strokeWidth={2}
                    dot={{ fill: "#22c55e", r: 4 }}
                    activeDot={{ r: 6 }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base flex items-center gap-2">
            <Star className="h-4 w-4 text-yellow-500" />
            Vendor Performance Scores
          </CardTitle>
          <CardDescription>Performance metrics based on delivery, quality, and compliance</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-6">
            {vendorScores.map((vendor) => (
              <div key={vendor.id} className="space-y-3 pb-4 border-b last:border-0 last:pb-0">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="flex items-center justify-center w-10 h-10 rounded-full bg-primary/10">
                      <span className="text-sm font-bold text-primary">{vendor.overallScore}</span>
                    </div>
                    <div>
                      <p className="font-medium">{vendor.organization}</p>
                      <p className="text-sm text-muted-foreground">
                        {vendor.name} • {vendor.shipmentsHandled} shipments
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    {vendor.trend === "up" && (
                      <Badge variant="outline" className="text-green-600 border-green-200 bg-green-50">
                        <TrendingUp className="h-3 w-3 mr-1" />
                        Improving
                      </Badge>
                    )}
                    {vendor.trend === "down" && (
                      <Badge variant="outline" className="text-red-600 border-red-200 bg-red-50">
                        <TrendingDown className="h-3 w-3 mr-1" />
                        Declining
                      </Badge>
                    )}
                    {vendor.trend === "stable" && (
                      <Badge variant="outline" className="text-gray-600">
                        Stable
                      </Badge>
                    )}
                  </div>
                </div>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  <div className="space-y-1">
                    <div className="flex justify-between text-xs">
                      <span className="text-muted-foreground">Delivery Rate</span>
                      <span className="font-medium">{vendor.deliveryRate}%</span>
                    </div>
                    <Progress value={vendor.deliveryRate} className="h-2" />
                  </div>
                  <div className="space-y-1">
                    <div className="flex justify-between text-xs">
                      <span className="text-muted-foreground">On-Time</span>
                      <span className="font-medium">{vendor.onTimeRate}%</span>
                    </div>
                    <Progress value={vendor.onTimeRate} className="h-2" />
                  </div>
                  <div className="space-y-1">
                    <div className="flex justify-between text-xs">
                      <span className="text-muted-foreground">Quality</span>
                      <span className="font-medium">{vendor.qualityScore}%</span>
                    </div>
                    <Progress value={vendor.qualityScore} className="h-2" />
                  </div>
                  <div className="space-y-1">
                    <div className="flex justify-between text-xs">
                      <span className="text-muted-foreground">Compliance</span>
                      <span className="font-medium">{vendor.complianceScore}%</span>
                    </div>
                    <Progress value={vendor.complianceScore} className="h-2" />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Recent Activity & Alerts */}
      <div className="grid gap-4 lg:grid-cols-2">
        {/* Recent Transactions */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base flex items-center gap-2">
              <Clock className="h-4 w-4" />
              Recent Transactions
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {transactions.slice(0, 5).map((txn) => (
                <div key={txn.id} className="flex items-center justify-between py-2 border-b last:border-0">
                  <div className="flex items-center gap-3">
                    <Badge variant="outline" className="capitalize">
                      {txn.type}
                    </Badge>
                    <div>
                      <p className="text-sm font-medium">{txn.drugName}</p>
                      <p className="text-xs text-muted-foreground">{txn.batchNumber}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-sm">{txn.quantity.toLocaleString()} units</p>
                    <p className="text-xs text-muted-foreground">{new Date(txn.timestamp).toLocaleDateString()}</p>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Active Alerts */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base flex items-center gap-2">
              <ShieldAlert className="h-4 w-4" />
              Active Alerts
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {alerts
                .filter((a) => !a.isResolved)
                .slice(0, 5)
                .map((alert) => (
                  <div key={alert.id} className="flex items-start gap-3 py-2 border-b last:border-0">
                    <Badge
                      variant={
                        alert.severity === "critical"
                          ? "destructive"
                          : alert.severity === "high"
                            ? "destructive"
                            : "secondary"
                      }
                      className="mt-0.5"
                    >
                      {alert.severity}
                    </Badge>
                    <div className="flex-1">
                      <p className="text-sm font-medium">{alert.title}</p>
                      <p className="text-xs text-muted-foreground line-clamp-2">{alert.message}</p>
                    </div>
                  </div>
                ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
