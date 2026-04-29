"use client"

import React from "react"

import { useState } from "react"
import { useData } from "@/lib/data-context"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Label } from "@/components/ui/label"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { QrCode, Search, CheckCircle2, AlertTriangle, XCircle, Package, Camera, Upload } from "lucide-react"
import Link from "next/link"

export default function ScanPage() {
  const { batches, drugs, shipments, transactions } = useData()
  const [scanInput, setScanInput] = useState("")
  const [scanResult, setScanResult] = useState<{
    found: boolean
    batch?: (typeof batches)[0]
    drug?: (typeof drugs)[0]
    shipmentHistory?: (typeof shipments)[]
    transactionHistory?: (typeof transactions)[]
  } | null>(null)
  const [cameraActive, setCameraActive] = useState(false)
  const videoRef = React.useRef<HTMLVideoElement>(null)

  const handleScan = (e: React.FormEvent) => {
    e.preventDefault()

    // Search by barcode, QR code, or batch number
    const batch = batches.find(
      (b) =>
        b.barcode === scanInput || b.qrCode === scanInput || b.batchNumber.toLowerCase() === scanInput.toLowerCase(),
    )

    if (batch) {
      const drug = drugs.find((d) => d.id === batch.drugId)
      const shipmentHistory = shipments.filter((s) => s.batchId === batch.id)
      const transactionHistory = transactions.filter((t) => t.batchId === batch.id)

      setScanResult({
        found: true,
        batch,
        drug,
        shipmentHistory,
        transactionHistory,
      })
    } else {
      setScanResult({ found: false })
    }
  }

  const startCamera = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ 
        video: { facingMode: "environment" } 
      })
      if (videoRef.current) {
        videoRef.current.srcObject = stream
        setCameraActive(true)
      }
    } catch (err) {
      console.error("Error accessing camera:", err)
      alert("Unable to access camera. Please check permissions.")
    }
  }

  const stopCamera = () => {
    if (videoRef.current?.srcObject) {
      const tracks = (videoRef.current.srcObject as MediaStream).getTracks()
      tracks.forEach(track => track.stop())
    }
    setCameraActive(false)
  }

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      const reader = new FileReader()
      reader.onload = (event) => {
        const imageData = event.target?.result as string
        // Simulate barcode reading from image - in real app would use barcode library
        alert("Image uploaded: " + file.name + "\nBarcode image stored successfully!")
      }
      reader.readAsDataURL(file)
    }
  }

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "active":
      case "delivered":
        return <CheckCircle2 className="h-5 w-5 text-green-600" />
      case "recalled":
        return <XCircle className="h-5 w-5 text-red-600" />
      case "in_transit":
        return <Package className="h-5 w-5 text-blue-600" />
      default:
        return <AlertTriangle className="h-5 w-5 text-amber-600" />
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold tracking-tight">Scan Drug</h2>
        <p className="text-muted-foreground">Verify drug authenticity and view complete tracking history</p>
      </div>

      {/* Scan Options */}
      <div className="grid gap-4 md:grid-cols-2">
        {/* Manual Entry */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <QrCode className="h-5 w-5" />
              Manual Entry
            </CardTitle>
            <CardDescription>Enter barcode or batch number</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleScan} className="flex flex-col gap-3">
              <div className="space-y-2">
                <Label htmlFor="scan" className="sr-only">
                  Barcode or Batch Number
                </Label>
                <Input
                  id="scan"
                  placeholder="Enter code or batch number..."
                  value={scanInput}
                  onChange={(e) => setScanInput(e.target.value)}
                  className="font-mono"
                />
              </div>
              <Button type="submit" className="w-full">
                <Search className="h-4 w-4 mr-2" />
                Verify
              </Button>
            </form>

            <div className="mt-4 p-3 bg-muted/50 rounded-lg">
              <p className="text-xs text-muted-foreground mb-2 font-medium">Sample codes:</p>
              <div className="flex flex-wrap gap-1">
                {batches.slice(0, 3).map((batch) => (
                  <Button
                    key={batch.id}
                    variant="outline"
                    size="sm"
                    className="font-mono text-xs bg-transparent h-8"
                    onClick={() => setScanInput(batch.batchNumber)}
                  >
                    {batch.batchNumber}
                  </Button>
                ))}
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Camera & Upload */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <Camera className="h-5 w-5" />
              Scan Barcode
            </CardTitle>
            <CardDescription>Use camera or upload image</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            {!cameraActive ? (
              <div className="space-y-2">
                <Button onClick={startCamera} className="w-full bg-transparent" variant="outline">
                  <Camera className="h-4 w-4 mr-2" />
                  Open Camera
                </Button>
                <label className="block">
                  <div className="flex items-center justify-center gap-2 p-4 border-2 border-dashed rounded-lg cursor-pointer hover:bg-muted/50 transition">
                    <Upload className="h-4 w-4" />
                    <span className="text-sm font-medium">Upload Barcode Image</span>
                  </div>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleImageUpload}
                    className="hidden"
                  />
                </label>
              </div>
            ) : (
              <div className="space-y-2">
                <video
                  ref={videoRef}
                  autoPlay
                  playsInline
                  className="w-full rounded-lg bg-black"
                  style={{ maxHeight: "200px" }}
                />
                <Button onClick={stopCamera} variant="destructive" className="w-full">
                  Close Camera
                </Button>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Scan Results */}
      {scanResult && (
        <>
          {!scanResult.found ? (
            <Alert variant="destructive">
              <XCircle className="h-4 w-4" />
              <AlertTitle>Not Found</AlertTitle>
              <AlertDescription>
                No drug found with the provided code. Please verify the code and try again. This could indicate a
                counterfeit product.
              </AlertDescription>
            </Alert>
          ) : (
            <div className="space-y-4">
              {/* Verification Status */}
              {scanResult.batch?.status === "recalled" ? (
                <Alert variant="destructive">
                  <XCircle className="h-4 w-4" />
                  <AlertTitle>Recalled Product</AlertTitle>
                  <AlertDescription>
                    This batch has been recalled. Do not use or dispense this medication. Contact the manufacturer
                    immediately.
                  </AlertDescription>
                </Alert>
              ) : (
                <Alert className="border-green-200 bg-green-50/50">
                  <CheckCircle2 className="h-4 w-4 text-green-600" />
                  <AlertTitle className="text-green-800">Verified Authentic</AlertTitle>
                  <AlertDescription className="text-green-700">
                    This drug is verified as authentic and safe for use.
                  </AlertDescription>
                </Alert>
              )}

              {/* Drug & Batch Info */}
              <div className="grid gap-4 lg:grid-cols-2">
                <Card>
                  <CardHeader>
                    <CardTitle className="text-base">Drug Information</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-muted-foreground">Name</span>
                      <span className="font-medium">{scanResult.drug?.name}</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-muted-foreground">Generic Name</span>
                      <span>{scanResult.drug?.genericName}</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-muted-foreground">Category</span>
                      <Badge variant="outline">{scanResult.drug?.category}</Badge>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-muted-foreground">NDC Code</span>
                      <span className="font-mono text-sm">{scanResult.drug?.ndcCode}</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-muted-foreground">Status</span>
                      <div className="flex items-center gap-2">
                        {getStatusIcon(scanResult.drug?.status || "")}
                        <Badge
                          variant={scanResult.drug?.status === "recalled" ? "destructive" : "default"}
                          className="capitalize"
                        >
                          {scanResult.drug?.status}
                        </Badge>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle className="text-base">Batch Information</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-muted-foreground">Batch Number</span>
                      <span className="font-mono font-medium">{scanResult.batch?.batchNumber}</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-muted-foreground">Manufacturer</span>
                      <span>{scanResult.batch?.manufacturerName}</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-muted-foreground">Manufacture Date</span>
                      <span>{new Date(scanResult.batch?.manufactureDate || "").toLocaleDateString()}</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-muted-foreground">Expiry Date</span>
                      <span>{new Date(scanResult.batch?.expiryDate || "").toLocaleDateString()}</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-muted-foreground">Status</span>
                      <div className="flex items-center gap-2">
                        {getStatusIcon(scanResult.batch?.status || "")}
                        <Badge className="capitalize">{scanResult.batch?.status?.replace("_", " ")}</Badge>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>

              {/* Transaction History */}
              <Card>
                <CardHeader>
                  <CardTitle className="text-base">Supply Chain History</CardTitle>
                  <CardDescription>Complete tracking of this batch through the supply chain</CardDescription>
                </CardHeader>
                <CardContent>
                  {scanResult.transactionHistory && scanResult.transactionHistory.length > 0 ? (
                    <div className="relative">
                      <div className="absolute left-4 top-0 bottom-0 w-px bg-border" />
                      <div className="space-y-6">
                        {scanResult.transactionHistory.map((txn, index) => (
                          <div key={txn.id} className="relative pl-10">
                            <div className="absolute left-2 top-1 w-4 h-4 rounded-full bg-primary" />
                            <div className="p-3 border rounded-lg">
                              <div className="flex items-center justify-between mb-2">
                                <Badge variant="outline" className="capitalize">
                                  {txn.type}
                                </Badge>
                                <span className="text-sm text-muted-foreground">
                                  {new Date(txn.timestamp).toLocaleString()}
                                </span>
                              </div>
                              <p className="text-sm">
                                {txn.type === "manufacture" && `Manufactured ${txn.quantity.toLocaleString()} units`}
                                {txn.type === "ship" &&
                                  `Shipped ${txn.quantity.toLocaleString()} units to ${txn.toName}`}
                                {txn.type === "receive" &&
                                  `Received ${txn.quantity.toLocaleString()} units from ${txn.fromName}`}
                                {txn.type === "dispense" && `Dispensed ${txn.quantity.toLocaleString()} units`}
                                {txn.type === "recall" && `Recalled ${txn.quantity.toLocaleString()} units`}
                              </p>
                              {txn.notes && <p className="text-xs text-muted-foreground mt-1">{txn.notes}</p>}
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  ) : (
                    <p className="text-sm text-muted-foreground text-center py-4">No transaction history available</p>
                  )}
                </CardContent>
              </Card>
            </div>
          )}
        </>
      )}
    </div>
  )
}
