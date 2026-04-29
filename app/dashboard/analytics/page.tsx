"use client"

import { useAuth } from "@/lib/auth-context"
import { useData } from "@/lib/data-context"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { ChartContainer } from "@/components/ui/chart"
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  AreaChart,
  Area,
} from "recharts"

export default function AnalyticsPage() {
  const { user } = useAuth()
  const { drugs, batches, shipments, transactions } = useData()

  if (user?.role !== "admin") {
    return (
      <div className="flex items-center justify-center h-64">
        <p className="text-muted-foreground">Only administrators can access analytics.</p>
      </div>
    )
  }

  // Drugs by Category
  const drugsByCategory = drugs.reduce(
    (acc, drug) => {
      acc[drug.category] = (acc[drug.category] || 0) + 1
      return acc
    },
    {} as Record<string, number>,
  )
  const categoryData = Object.entries(drugsByCategory).map(([name, value]) => ({ name, value }))

  // Shipments by Status
  const shipmentsByStatus = [
    { name: "Pending", value: shipments.filter((s) => s.status === "pending").length, color: "#f59e0b" },
    { name: "In Transit", value: shipments.filter((s) => s.status === "in_transit").length, color: "#3b82f6" },
    { name: "Delivered", value: shipments.filter((s) => s.status === "delivered").length, color: "#22c55e" },
  ]

  // Monthly Transaction Volume
  const monthlyData = [
    { month: "Jul", shipments: 12, batches: 3, dispenses: 45 },
    { month: "Aug", shipments: 18, batches: 5, dispenses: 62 },
    { month: "Sep", shipments: 15, batches: 4, dispenses: 58 },
    { month: "Oct", shipments: 22, batches: 6, dispenses: 78 },
    { month: "Nov", shipments: 19, batches: 4, dispenses: 85 },
    { month: "Dec", shipments: 25, batches: 7, dispenses: 92 },
  ]

  // Inventory Value by Category
  const inventoryValue = [
    { category: "Antibiotics", value: 45000 },
    { category: "Cardiovascular", value: 38000 },
    { category: "Diabetes", value: 32000 },
    { category: "Pain Relief", value: 28000 },
    { category: "Gastrointestinal", value: 22000 },
  ]

  // Transaction Types Distribution
  const transactionTypes = transactions.reduce(
    (acc, txn) => {
      acc[txn.type] = (acc[txn.type] || 0) + 1
      return acc
    },
    {} as Record<string, number>,
  )
  const transactionData = Object.entries(transactionTypes).map(([name, value]) => ({
    name: name.charAt(0).toUpperCase() + name.slice(1),
    value,
  }))

  const COLORS = ["#0ea5e9", "#22c55e", "#f59e0b", "#ef4444", "#8b5cf6", "#ec4899"]

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold tracking-tight">Analytics Dashboard</h2>
        <p className="text-muted-foreground">System-wide insights and metrics</p>
      </div>

      {/* Summary Stats */}
      <div className="grid gap-4 md:grid-cols-4">
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Total Drugs</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{drugs.length}</div>
            <p className="text-xs text-muted-foreground">{drugs.filter((d) => d.status === "active").length} active</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Total Batches</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{batches.length}</div>
            <p className="text-xs text-muted-foreground">
              {batches.reduce((sum, b) => sum + b.remainingQuantity, 0).toLocaleString()} units
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Total Shipments</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{shipments.length}</div>
            <p className="text-xs text-muted-foreground">
              {shipments.filter((s) => s.status === "delivered").length} delivered
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Transactions</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{transactions.length}</div>
            <p className="text-xs text-muted-foreground">All time</p>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        {/* Monthly Activity */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Monthly Activity</CardTitle>
            <CardDescription>Shipments, batches, and dispenses over time</CardDescription>
          </CardHeader>
          <CardContent>
            <ChartContainer
              config={{
                shipments: { label: "Shipments", color: "#3b82f6" },
                batches: { label: "Batches", color: "#22c55e" },
                dispenses: { label: "Dispenses", color: "#8b5cf6" },
              }}
              className="h-[300px]"
            >
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={monthlyData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="month" tick={{ fontSize: 12 }} />
                  <YAxis tick={{ fontSize: 12 }} />
                  <Tooltip />
                  <Area
                    type="monotone"
                    dataKey="dispenses"
                    stackId="1"
                    stroke="#8b5cf6"
                    fill="#8b5cf6"
                    fillOpacity={0.3}
                  />
                  <Area
                    type="monotone"
                    dataKey="shipments"
                    stackId="2"
                    stroke="#3b82f6"
                    fill="#3b82f6"
                    fillOpacity={0.3}
                  />
                  <Area
                    type="monotone"
                    dataKey="batches"
                    stackId="3"
                    stroke="#22c55e"
                    fill="#22c55e"
                    fillOpacity={0.3}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </ChartContainer>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">Shipments by Status</CardTitle>
            <CardDescription>Current distribution</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-[240px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart margin={{ top: 0, right: 0, bottom: 0, left: 0 }}>
                  <Pie
                    data={shipmentsByStatus}
                    cx="50%"
                    cy="45%"
                    innerRadius={50}
                    outerRadius={85}
                    paddingAngle={2}
                    dataKey="value"
                    labelLine={false}
                  >
                    {shipmentsByStatus.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip formatter={(value) => [`${value} shipments`, ""]} />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div className="flex justify-center gap-6 mt-2">
              {shipmentsByStatus.map((item) => (
                <div key={item.name} className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full" style={{ backgroundColor: item.color }} />
                  <span className="text-sm text-muted-foreground">
                    {item.name}: {item.value}
                  </span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Drugs by Category */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Drugs by Category</CardTitle>
            <CardDescription>Product catalog breakdown</CardDescription>
          </CardHeader>
          <CardContent>
            <ChartContainer config={{}} className="h-[300px]">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={categoryData} margin={{ top: 5, right: 30, left: 120, bottom: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#e5e7eb" />
                  <XAxis type="number" tick={{ fontSize: 12 }} />
                  <YAxis dataKey="name" type="category" width={110} tick={{ fontSize: 11 }} />
                  <Tooltip contentStyle={{ backgroundColor: "#f3f4f6", border: "1px solid #d1d5db" }} />
                  <Bar dataKey="value" fill="#0ea5e9" radius={[0, 4, 4, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </ChartContainer>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">Transaction Types</CardTitle>
            <CardDescription>Activity distribution</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-[240px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart margin={{ top: 0, right: 0, bottom: 0, left: 0 }}>
                  <Pie data={transactionData} cx="50%" cy="45%" outerRadius={85} dataKey="value" labelLine={false}>
                    {transactionData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip formatter={(value) => [`${value} transactions`, ""]} />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div className="flex flex-wrap justify-center gap-4 mt-2">
              {transactionData.map((item, index) => (
                <div key={item.name} className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full" style={{ backgroundColor: COLORS[index % COLORS.length] }} />
                  <span className="text-sm text-muted-foreground">
                    {item.name}: {item.value}
                  </span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Inventory Value */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Inventory Value by Category</CardTitle>
          <CardDescription>Estimated value in USD</CardDescription>
        </CardHeader>
        <CardContent>
          <ChartContainer config={{}} className="h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={inventoryValue} margin={{ top: 5, right: 30, left: 60, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                <XAxis dataKey="category" angle={-45} textAnchor="end" height={80} tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 12 }} tickFormatter={(value) => `$${(value / 1000).toFixed(0)}k`} />
                <Tooltip formatter={(value: number) => [`$${value.toLocaleString()}`, "Value"]} contentStyle={{ backgroundColor: "#f3f4f6", border: "1px solid #d1d5db" }} />
                <Bar dataKey="value" fill="#22c55e" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </ChartContainer>
        </CardContent>
      </Card>
    </div>
  )
}
