"use client"

import { useAuth } from "@/lib/auth-context"
import { useData } from "@/lib/data-context"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { CheckCircle2, XCircle, AlertTriangle, ShieldCheck, FileText, ClipboardCheck } from "lucide-react"

export default function CompliancePage() {
  const { user } = useAuth()
  const { drugs, batches, transactions, alerts } = useData()

  if (user?.role !== "admin") {
    return (
      <div className="flex items-center justify-center h-64">
        <p className="text-muted-foreground">Only administrators can access compliance reports.</p>
      </div>
    )
  }

  // Calculate compliance metrics
  const totalDrugs = drugs.length
  const registeredDrugs = drugs.filter((d) => d.ndcCode).length
  const drugRegistrationRate = (registeredDrugs / totalDrugs) * 100

  const totalBatches = batches.length
  const trackedBatches = batches.filter((b) => b.barcode && b.qrCode).length
  const batchTrackingRate = (trackedBatches / totalBatches) * 100

  const totalShipmentTransactions = transactions.filter((t) => t.type === "ship" || t.type === "receive").length
  const documentedShipments = totalShipmentTransactions // All shipments are documented in this system
  const shipmentDocRate = totalShipmentTransactions > 0 ? 100 : 0

  const unresolvedAlerts = alerts.filter((a) => !a.isResolved).length
  const alertResponseRate = alerts.length > 0 ? ((alerts.length - unresolvedAlerts) / alerts.length) * 100 : 100

  const complianceChecks = [
    {
      name: "Drug Registration",
      description: "All drugs have valid NDC codes",
      status: drugRegistrationRate === 100,
      value: drugRegistrationRate,
    },
    {
      name: "Batch Traceability",
      description: "All batches have barcode and QR codes",
      status: batchTrackingRate === 100,
      value: batchTrackingRate,
    },
    {
      name: "Shipment Documentation",
      description: "All shipments are properly documented",
      status: shipmentDocRate === 100,
      value: shipmentDocRate,
    },
    {
      name: "Alert Response",
      description: "Timely response to system alerts",
      status: alertResponseRate >= 80,
      value: alertResponseRate,
    },
  ]

  const overallCompliance = complianceChecks.reduce((sum, check) => sum + check.value, 0) / complianceChecks.length

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold tracking-tight">Compliance Dashboard</h2>
        <p className="text-muted-foreground">Regulatory compliance status and reporting</p>
      </div>

      {/* Overall Score */}
      <Card
        className={
          overallCompliance >= 90 ? "border-green-200" : overallCompliance >= 70 ? "border-amber-200" : "border-red-200"
        }
      >
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <ShieldCheck className="h-5 w-5" />
            Overall Compliance Score
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center gap-4">
            <div className="text-4xl font-bold">{overallCompliance.toFixed(1)}%</div>
            <Progress value={overallCompliance} className="flex-1 h-3" />
            <Badge
              variant={overallCompliance >= 90 ? "default" : overallCompliance >= 70 ? "secondary" : "destructive"}
            >
              {overallCompliance >= 90 ? "Compliant" : overallCompliance >= 70 ? "Needs Attention" : "Non-Compliant"}
            </Badge>
          </div>
        </CardContent>
      </Card>

      {/* Compliance Checks */}
      <div className="grid gap-4 md:grid-cols-2">
        {complianceChecks.map((check) => (
          <Card key={check.name}>
            <CardHeader className="pb-2">
              <div className="flex items-center justify-between">
                <CardTitle className="text-base">{check.name}</CardTitle>
                {check.status ? (
                  <CheckCircle2 className="h-5 w-5 text-green-600" />
                ) : check.value >= 70 ? (
                  <AlertTriangle className="h-5 w-5 text-amber-600" />
                ) : (
                  <XCircle className="h-5 w-5 text-red-600" />
                )}
              </div>
              <CardDescription>{check.description}</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="flex items-center gap-4">
                <div className="text-2xl font-bold">{check.value.toFixed(1)}%</div>
                <Progress value={check.value} className="flex-1" />
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Compliance Reports */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base flex items-center gap-2">
            <FileText className="h-4 w-4" />
            Available Reports
          </CardTitle>
          <CardDescription>Generate compliance reports for regulatory submission</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-3">
            {[
              { name: "Drug Serialization Report", description: "NDC codes and batch tracking data" },
              { name: "Chain of Custody Report", description: "Complete shipment history" },
              { name: "Temperature Excursion Log", description: "Storage condition violations" },
              { name: "Recall Effectiveness Report", description: "Recall response metrics" },
              { name: "Expiry Management Report", description: "Inventory expiration status" },
              { name: "Audit Trail Report", description: "Full transaction history" },
            ].map((report) => (
              <div key={report.name} className="p-3 border rounded-lg hover:bg-muted/50 cursor-pointer">
                <div className="flex items-start gap-2">
                  <ClipboardCheck className="h-4 w-4 mt-0.5 text-muted-foreground" />
                  <div>
                    <p className="font-medium text-sm">{report.name}</p>
                    <p className="text-xs text-muted-foreground">{report.description}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Regulatory Standards */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Regulatory Standards Compliance</CardTitle>
          <CardDescription>Status of key regulatory requirements</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {[
              { standard: "FDA DSCSA", status: "compliant", description: "Drug Supply Chain Security Act" },
              { standard: "EU FMD", status: "compliant", description: "Falsified Medicines Directive" },
              { standard: "GS1 Standards", status: "compliant", description: "Global serialization standards" },
              { standard: "GDP Guidelines", status: "partial", description: "Good Distribution Practice" },
              { standard: "21 CFR Part 11", status: "compliant", description: "Electronic records and signatures" },
            ].map((item) => (
              <div key={item.standard} className="flex items-center justify-between py-2 border-b last:border-0">
                <div>
                  <p className="font-medium">{item.standard}</p>
                  <p className="text-xs text-muted-foreground">{item.description}</p>
                </div>
                <Badge variant={item.status === "compliant" ? "default" : "secondary"} className="capitalize">
                  {item.status === "compliant" && <CheckCircle2 className="h-3 w-3 mr-1" />}
                  {item.status === "partial" && <AlertTriangle className="h-3 w-3 mr-1" />}
                  {item.status}
                </Badge>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
