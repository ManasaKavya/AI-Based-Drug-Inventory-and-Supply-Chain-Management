"use client"

import { useAuth } from "@/lib/auth-context"
import { useData } from "@/lib/data-context"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Bell, AlertTriangle, Clock, Thermometer, ShieldAlert, CheckCircle } from "lucide-react"
import { toast } from "sonner"

const typeIcons = {
  expiry: Clock,
  low_stock: AlertTriangle,
  recall: ShieldAlert,
  temperature: Thermometer,
  anomaly: AlertTriangle,
}

export default function AlertsPage() {
  const { user } = useAuth()
  const { alerts, markAlertRead, resolveAlert } = useData()

  const myAlerts =
    user?.role === "admin" ? alerts : alerts.filter((a) => a.entityId === user?.id || a.entityId === "all")

  const unresolvedAlerts = myAlerts.filter((a) => !a.isResolved)
  const resolvedAlerts = myAlerts.filter((a) => a.isResolved)

  const getSeverityVariant = (severity: string) => {
    switch (severity) {
      case "critical":
        return "destructive"
      case "high":
        return "destructive"
      case "medium":
        return "secondary"
      case "low":
        return "outline"
      default:
        return "secondary"
    }
  }

  const handleMarkRead = (alertId: string) => {
    markAlertRead(alertId)
    toast.success("Alert marked as read")
  }

  const handleResolve = (alertId: string) => {
    resolveAlert(alertId)
    toast.success("Alert resolved")
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold tracking-tight">Alerts</h2>
        <p className="text-muted-foreground">System notifications and warnings requiring attention</p>
      </div>

      {/* Alert Summary */}
      <div className="grid gap-4 md:grid-cols-4">
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Total Alerts</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{myAlerts.length}</div>
          </CardContent>
        </Card>
        <Card className="border-red-200">
          <CardHeader className="pb-2">
            <CardDescription className="text-red-600">Critical</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-red-600">
              {unresolvedAlerts.filter((a) => a.severity === "critical").length}
            </div>
          </CardContent>
        </Card>
        <Card className="border-amber-200">
          <CardHeader className="pb-2">
            <CardDescription className="text-amber-600">Unresolved</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-amber-600">{unresolvedAlerts.length}</div>
          </CardContent>
        </Card>
        <Card className="border-green-200">
          <CardHeader className="pb-2">
            <CardDescription className="text-green-600">Resolved</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">{resolvedAlerts.length}</div>
          </CardContent>
        </Card>
      </div>

      {/* Unresolved Alerts */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base flex items-center gap-2">
            <Bell className="h-4 w-4" />
            Active Alerts ({unresolvedAlerts.length})
          </CardTitle>
          <CardDescription>Alerts requiring your attention</CardDescription>
        </CardHeader>
        <CardContent>
          {unresolvedAlerts.length > 0 ? (
            <div className="space-y-4">
              {unresolvedAlerts.map((alert) => {
                const Icon = typeIcons[alert.type]
                return (
                  <div
                    key={alert.id}
                    className={`p-4 border rounded-lg ${
                      alert.severity === "critical"
                        ? "border-red-200 bg-red-50/50"
                        : alert.severity === "high"
                          ? "border-amber-200 bg-amber-50/50"
                          : ""
                    }`}
                  >
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex items-start gap-3">
                        <div
                          className={`p-2 rounded-lg ${
                            alert.severity === "critical" || alert.severity === "high" ? "bg-red-100" : "bg-muted"
                          }`}
                        >
                          <Icon
                            className={`h-4 w-4 ${
                              alert.severity === "critical" || alert.severity === "high"
                                ? "text-red-600"
                                : "text-muted-foreground"
                            }`}
                          />
                        </div>
                        <div>
                          <div className="flex items-center gap-2 mb-1">
                            <h4 className="font-medium">{alert.title}</h4>
                            <Badge variant={getSeverityVariant(alert.severity)} className="capitalize">
                              {alert.severity}
                            </Badge>
                            {!alert.isRead && (
                              <Badge variant="default" className="text-xs">
                                New
                              </Badge>
                            )}
                          </div>
                          <p className="text-sm text-muted-foreground">{alert.message}</p>
                          <p className="text-xs text-muted-foreground mt-2">
                            {new Date(alert.createdAt).toLocaleString()}
                          </p>
                        </div>
                      </div>
                      <div className="flex gap-2">
                        {!alert.isRead && (
                          <Button variant="ghost" size="sm" onClick={() => handleMarkRead(alert.id)}>
                            Mark Read
                          </Button>
                        )}
                        <Button variant="outline" size="sm" onClick={() => handleResolve(alert.id)}>
                          Resolve
                        </Button>
                      </div>
                    </div>
                  </div>
                )
              })}
            </div>
          ) : (
            <div className="text-center py-8">
              <CheckCircle className="h-12 w-12 text-green-500 mx-auto mb-2" />
              <p className="text-muted-foreground">No active alerts</p>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Resolved Alerts */}
      {resolvedAlerts.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="text-base flex items-center gap-2">
              <CheckCircle className="h-4 w-4 text-green-600" />
              Resolved Alerts ({resolvedAlerts.length})
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {resolvedAlerts.slice(0, 5).map((alert) => {
                const Icon = typeIcons[alert.type]
                return (
                  <div key={alert.id} className="flex items-center justify-between py-2 border-b last:border-0">
                    <div className="flex items-center gap-3">
                      <Icon className="h-4 w-4 text-muted-foreground" />
                      <div>
                        <p className="font-medium">{alert.title}</p>
                        <p className="text-xs text-muted-foreground">{alert.message}</p>
                      </div>
                    </div>
                    <Badge variant="outline" className="text-green-600">
                      Resolved
                    </Badge>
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
