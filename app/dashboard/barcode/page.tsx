"use client"

import { useSearchParams } from "next/navigation"
import { useAuth } from "@/lib/auth-context"
import { useData } from "@/lib/data-context"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Download, Printer, QrCode } from "lucide-react"
import { useState, useEffect, useRef } from "react"
import QRCode from "qrcode"

export default function BarcodePage() {
  const searchParams = useSearchParams()
  const batchIdParam = searchParams.get("batch")
  const { user } = useAuth()
  const { batches, drugs } = useData()
  const [selectedBatchId, setSelectedBatchId] = useState(batchIdParam || "")
  const qrCanvasRef = useRef<HTMLCanvasElement>(null)

  const myBatches = user?.role === "manufacturer" ? batches.filter((b) => b.manufacturerId === user.id) : batches

  const selectedBatch = myBatches.find((b) => b.id === selectedBatchId)
  const selectedDrug = selectedBatch ? drugs.find((d) => d.id === selectedBatch.drugId) : null

  useEffect(() => {
    if (batchIdParam) {
      setSelectedBatchId(batchIdParam)
    }
  }, [batchIdParam])

  // Generate scannable QR code when batch is selected
  useEffect(() => {
    if (selectedBatch && qrCanvasRef.current && selectedDrug) {
      try {
        // Create QR code data with comprehensive drug information
        const qrData = JSON.stringify({
          batchId: selectedBatch.id,
          batchNumber: selectedBatch.batchNumber,
          drugId: selectedBatch.drugId,
          drugName: selectedBatch.drugName,
          genericName: selectedDrug.genericName,
          manufacturer: selectedBatch.manufacturerName,
          strength: selectedDrug.strength,
          dosageForm: selectedDrug.dosageForm,
          ndcCode: selectedDrug.ndcCode,
          manufactureDate: selectedBatch.manufactureDate,
          expiryDate: selectedBatch.expiryDate,
          quantity: selectedBatch.quantity,
          status: selectedBatch.status,
        })

        QRCode.toCanvas(qrCanvasRef.current, qrData, {
          errorCorrectionLevel: "H",
          type: "image/png",
          quality: 0.95,
          margin: 2,
          width: 300,
          color: {
            dark: "#000000",
            light: "#ffffff",
          },
        })
      } catch (error) {
        console.error("Error generating QR code:", error)
      }
    }
  }, [selectedBatch, selectedDrug])

  // Download QR code as PNG
  const handleDownload = () => {
    if (!qrCanvasRef.current || !selectedBatch) return

    const link = document.createElement("a")
    link.href = qrCanvasRef.current.toDataURL("image/png")
    link.download = `qr-code-${selectedBatch.batchNumber}.png`
    link.click()
  }

  // Print QR code
  const handlePrint = () => {
    if (!qrCanvasRef.current || !selectedBatch || !selectedDrug) return

    const qrImage = qrCanvasRef.current.toDataURL("image/png")
    const printWindow = window.open("", "_blank")

    if (printWindow) {
      printWindow.document.write(`
        <!DOCTYPE html>
        <html>
          <head>
            <title>QR Code - ${selectedBatch.batchNumber}</title>
            <style>
              body {
                display: flex;
                flex-direction: column;
                align-items: center;
                justify-content: center;
                min-height: 100vh;
                margin: 0;
                padding: 20px;
                font-family: system-ui, sans-serif;
                background: #f5f5f5;
              }
              .container {
                background: white;
                padding: 40px;
                border-radius: 8px;
                box-shadow: 0 2px 8px rgba(0,0,0,0.1);
              }
              img {
                max-width: 400px;
                height: auto;
                margin-bottom: 20px;
                border: 2px solid #000;
                padding: 10px;
              }
              .info {
                text-align: center;
              }
              .info h2 {
                margin: 0 0 10px 0;
                font-size: 18px;
              }
              .info p {
                margin: 5px 0;
                font-size: 14px;
              }
              .label {
                font-weight: bold;
              }
              @media print {
                body { background: white; padding: 0; }
                .container { box-shadow: none; padding: 0; }
              }
            </style>
          </head>
          <body>
            <div class="container">
              <img src="${qrImage}" alt="QR Code" />
              <div class="info">
                <h2>Drug Information Label</h2>
                <p><span class="label">Drug:</span> ${selectedBatch.drugName}</p>
                <p><span class="label">Generic Name:</span> ${selectedDrug.genericName}</p>
                <p><span class="label">Strength:</span> ${selectedDrug.strength}</p>
                <p><span class="label">Batch Number:</span> ${selectedBatch.batchNumber}</p>
                <p><span class="label">Manufacturer:</span> ${selectedBatch.manufacturerName}</p>
                <p><span class="label">Expiry Date:</span> ${new Date(selectedBatch.expiryDate).toLocaleDateString()}</p>
                <p style="margin-top: 15px; font-size: 12px; color: #666;">Scan QR code to view complete drug details</p>
              </div>
            </div>
            <script>
              window.onload = function() {
                window.print();
                window.onafterprint = function() { window.close(); }
              }
            </script>
          </body>
        </html>
      `)
      printWindow.document.close()
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold tracking-tight">QR Code Generator</h2>
        <p className="text-muted-foreground">Generate scannable QR codes that display complete drug details when scanned</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Select Batch</CardTitle>
          <CardDescription>Choose a batch to generate barcode</CardDescription>
        </CardHeader>
        <CardContent>
          <Select value={selectedBatchId} onValueChange={setSelectedBatchId}>
            <SelectTrigger className="max-w-md">
              <SelectValue placeholder="Select a batch" />
            </SelectTrigger>
            <SelectContent>
              {myBatches.map((batch) => (
                <SelectItem key={batch.id} value={batch.id}>
                  {batch.batchNumber} - {batch.drugName}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </CardContent>
      </Card>

      {selectedBatch && (
        <div className="grid gap-6 lg:grid-cols-2">
          {/* QR Code Card */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <QrCode className="h-5 w-5" />
                Scannable QR Code
                <Badge variant="outline" className="font-mono">
                  JSON
                </Badge>
              </CardTitle>
              <CardDescription>Scan with any QR code reader to view complete drug details</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex justify-center p-6 bg-white rounded-lg border overflow-hidden">
                <canvas
                  ref={qrCanvasRef}
                  style={{ maxWidth: "300px", height: "auto" }}
                />
              </div>

              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Batch:</span>
                  <span className="font-mono">{selectedBatch.batchNumber}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Drug:</span>
                  <span>{selectedBatch.drugName}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Contains:</span>
                  <span className="text-xs">Drug info, dosage, expiry, manufacturer</span>
                </div>
              </div>

              <div className="flex gap-2">
                <Button variant="outline" size="sm" className="flex-1 bg-transparent" onClick={handleDownload}>
                  <Download className="h-4 w-4 mr-2" />
                  Download PNG
                </Button>
                <Button variant="outline" size="sm" className="flex-1 bg-transparent" onClick={handlePrint}>
                  <Printer className="h-4 w-4 mr-2" />
                  Print
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* Batch Details Card */}
          <Card>
            <CardHeader>
              <CardTitle>Batch Details</CardTitle>
              <CardDescription>Information encoded in QR code</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid gap-4">
                <div className="space-y-1">
                  <p className="text-sm text-muted-foreground">Batch Number</p>
                  <p className="font-mono font-medium">{selectedBatch.batchNumber}</p>
                </div>
                <div className="space-y-1">
                  <p className="text-sm text-muted-foreground">Drug Name</p>
                  <p className="font-medium">{selectedBatch.drugName}</p>
                </div>
                <div className="space-y-1">
                  <p className="text-sm text-muted-foreground">Manufacturer</p>
                  <p className="font-medium">{selectedBatch.manufacturerName}</p>
                </div>
                <div className="space-y-1">
                  <p className="text-sm text-muted-foreground">Status</p>
                  <Badge className="capitalize">{selectedBatch.status.replace("_", " ")}</Badge>
                </div>
                <div className="space-y-1">
                  <p className="text-sm text-muted-foreground">Quantity</p>
                  <p className="font-medium">{selectedBatch.quantity.toLocaleString()} units</p>
                </div>
                <div className="space-y-1">
                  <p className="text-sm text-muted-foreground">Manufacture Date</p>
                  <p className="font-medium">{new Date(selectedBatch.manufactureDate).toLocaleDateString()}</p>
                </div>
                <div className="space-y-1">
                  <p className="text-sm text-muted-foreground">Expiry Date</p>
                  <p className="font-medium">{new Date(selectedBatch.expiryDate).toLocaleDateString()}</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {!selectedBatch && (
        <Card>
          <CardContent className="py-12">
            <p className="text-center text-muted-foreground">Select a batch above to generate its QR code</p>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
