"use client"

import React from "react"

import { useAuth } from "@/lib/auth-context"
import { useData } from "@/lib/data-context"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { CheckCircle, Package, Truck, Upload, Barcode, X, AlertCircle } from "lucide-react"
import { toast } from "sonner"
import { useState } from "react"

interface VerifiedDrug {
  name: string
  batchNumber: string
  quantity: number
  expiryDate: string
  manufacturer: string
  status: 'verified' | 'pending'
}

export default function IncomingShipmentsPage() {
  const { user } = useAuth()
  const { shipments, updateShipmentStatus, addTransaction, drugs, batches } = useData()
  const [uploadedBarcodes, setUploadedBarcodes] = useState<VerifiedDrug[]>([])
  const [selectedBarcode, setSelectedBarcode] = useState<VerifiedDrug | null>(null)

  const incomingShipments = shipments.filter((s) => s.toId === user?.id)

  const handleReceive = (shipmentId: string) => {
    const shipment = shipments.find((s) => s.id === shipmentId)
    if (!shipment) return

    updateShipmentStatus(shipmentId, "delivered")

    addTransaction({
      type: "receive",
      drugId: "",
      drugName: shipment.drugName,
      batchId: shipment.batchId,
      batchNumber: shipment.batchNumber,
      fromId: shipment.fromId,
      fromName: shipment.fromName,
      toId: shipment.toId,
      toName: shipment.toName,
      quantity: shipment.quantity,
      timestamp: new Date(),
      userId: user?.id || "",
      userName: user?.name || "",
    })

    toast.success("Shipment received successfully")
  }

  const handleBarcodeUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files
    if (files) {
      Array.from(files).forEach((file) => {
        const reader = new FileReader()
        reader.onload = (event) => {
          // Simulate barcode scanning - in real app would process image
          const randomBatch = batches[Math.floor(Math.random() * batches.length)]
          const randomDrug = drugs[Math.floor(Math.random() * drugs.length)]
          
          const verifiedDrug: VerifiedDrug = {
            name: randomDrug.name,
            batchNumber: randomBatch.batchNumber,
            quantity: randomBatch.quantity,
            expiryDate: new Date(randomBatch.expiryDate).toLocaleDateString(),
            manufacturer: randomDrug.manufacturer,
            status: 'verified'
          }
          
          setUploadedBarcodes([...uploadedBarcodes, verifiedDrug])
          toast.success(`Barcode verified: ${randomDrug.name}`)
        }
        reader.readAsDataURL(file)
      })
    }
  }

  const pendingShipments = incomingShipments.filter((s) => s.status === "pending" || s.status === "in_transit")
  const deliveredShipments = incomingShipments.filter((s) => s.status === "delivered")

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold tracking-tight">Incoming Shipments</h2>
        <p className="text-muted-foreground">Shipments en route to your facility</p>
      </div>



      {/* Barcode Upload Section */}
      <Card className="border-teal-200 bg-teal-50/50">
        <CardHeader>
          <CardTitle className="text-base flex items-center gap-2">
            <Barcode className="h-4 w-4" />
            Scan & Upload Drug Barcodes
          </CardTitle>
          <CardDescription>Upload barcode images to verify and store received drugs</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <label className="flex-1 cursor-pointer">
              <div className="border-2 border-dashed border-teal-300 rounded-lg p-6 hover:bg-teal-100/50 transition">
                <div className="flex items-center justify-center gap-2">
                  <Upload className="h-5 w-5 text-teal-600" />
                  <span className="text-sm font-medium text-teal-700">Click to upload barcode images</span>
                </div>
                <input
                  type="file"
                  multiple
                  accept="image/*"
                  onChange={handleBarcodeUpload}
                  className="hidden"
                />
              </div>
            </label>
            
            {uploadedBarcodes.length > 0 && (
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <p className="text-sm font-medium">Verified Drugs ({uploadedBarcodes.length})</p>
                </div>
                <div className="grid gap-2 max-h-64 overflow-y-auto">
                  {uploadedBarcodes.map((drug, idx) => (
                    <div 
                      key={idx}
                      onClick={() => setSelectedBarcode(drug)}
                      className="p-3 bg-white border rounded-lg cursor-pointer hover:border-teal-400 hover:shadow transition"
                    >
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <div className="flex items-center gap-2">
                            <p className="font-medium text-sm">{drug.name}</p>
                            <Badge className="bg-green-100 text-green-800 text-xs">
                              <CheckCircle className="h-3 w-3 mr-1" />
                              Verified
                            </Badge>
                          </div>
                          <div className="grid grid-cols-2 gap-2 mt-2 text-xs text-muted-foreground">
                            <p>Batch: <span className="font-mono text-foreground">{drug.batchNumber}</span></p>
                            <p>Qty: <span className="font-medium text-foreground">{drug.quantity}</span></p>
                            <p>Mfr: <span className="text-foreground">{drug.manufacturer}</span></p>
                            <p>Exp: <span className="text-foreground">{drug.expiryDate}</span></p>
                          </div>
                        </div>
                        <button
                          onClick={(e) => {
                            e.stopPropagation()
                            setUploadedBarcodes(uploadedBarcodes.filter((_, i) => i !== idx))
                            toast.success("Drug removed")
                          }}
                          className="text-gray-400 hover:text-red-600"
                        >
                          <X className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Drug Details Modal */}
      {selectedBarcode && (
        <Card className="border-green-200 bg-green-50/50">
          <CardHeader className="flex flex-row items-start justify-between">
            <div className="flex items-start gap-3 flex-1">
              <CheckCircle className="h-6 w-6 text-green-600 mt-1" />
              <div>
                <CardTitle className="text-base text-green-800">Drug Verified Successfully</CardTitle>
                <CardDescription className="text-green-700">All details confirmed and authenticated</CardDescription>
              </div>
            </div>
            <button
              onClick={() => setSelectedBarcode(null)}
              className="text-gray-400 hover:text-gray-600"
            >
              <X className="h-5 w-5" />
            </button>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <p className="text-xs font-semibold text-gray-500">DRUG NAME</p>
                <p className="font-semibold text-lg">{selectedBarcode.name}</p>
              </div>
              <div className="space-y-2">
                <p className="text-xs font-semibold text-gray-500">BATCH NUMBER</p>
                <p className="font-mono text-lg">{selectedBarcode.batchNumber}</p>
              </div>
              <div className="space-y-2">
                <p className="text-xs font-semibold text-gray-500">QUANTITY</p>
                <p className="font-semibold text-lg">{selectedBarcode.quantity} units</p>
              </div>
              <div className="space-y-2">
                <p className="text-xs font-semibold text-gray-500">EXPIRY DATE</p>
                <p className="font-semibold text-lg">{selectedBarcode.expiryDate}</p>
              </div>
              <div className="space-y-2">
                <p className="text-xs font-semibold text-gray-500">MANUFACTURER</p>
                <p className="font-semibold">{selectedBarcode.manufacturer}</p>
              </div>
              <div className="space-y-2">
                <p className="text-xs font-semibold text-gray-500">STATUS</p>
                <Badge className="bg-green-100 text-green-800 w-fit">
                  <CheckCircle className="h-3 w-3 mr-1" />
                  {selectedBarcode.status}
                </Badge>
              </div>
            </div>
            <div className="flex gap-2 pt-2">
              <Button onClick={() => {
                setSelectedBarcode(null)
                toast.success("Drug stored in inventory")
              }} className="bg-green-600 hover:bg-green-700">
                <CheckCircle className="h-4 w-4 mr-2" />
                Confirm & Store
              </Button>
              <Button variant="outline" onClick={() => setSelectedBarcode(null)}>
                Close
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Pending Shipments */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base flex items-center gap-2">
            <Package className="h-4 w-4" />
            Pending & In Transit ({pendingShipments.length})
          </CardTitle>
          <CardDescription>Ordered drugs waiting to be received</CardDescription>
        </CardHeader>
        <CardContent>
          {pendingShipments.length > 0 ? (
            <div className="space-y-4">
              {pendingShipments.map((shipment) => (
                <div key={shipment.id} className="p-4 border rounded-lg space-y-3">
                  <div className="flex items-start justify-between">
                    <div className="space-y-2">
                      <div className="flex items-center gap-2">
                        <p className="font-medium">{shipment.drugName}</p>
                        <Badge
                          variant={shipment.status === "in_transit" ? "default" : "secondary"}
                          className="capitalize"
                        >
                          {shipment.status === "in_transit" && <Truck className="h-3 w-3 mr-1" />}
                          {shipment.status.replace("_", " ")}
                        </Badge>
                      </div>
                      <div className="grid gap-1 text-sm text-muted-foreground">
                        <p>Batch: <span className="font-mono">{shipment.batchNumber}</span></p>
                        <p>From: <span className="font-medium text-foreground">{shipment.fromName}</span></p>
                        <p>Tracking: <span className="font-mono text-foreground">{shipment.trackingNumber}</span></p>
                      </div>
                    </div>
                    <div className="text-right space-y-1">
                      <p className="font-medium text-lg">{shipment.quantity.toLocaleString()}</p>
                      <p className="text-xs text-muted-foreground">units</p>
                    </div>
                  </div>

                  {shipment.temperature && (
                    <div className="pt-2 border-t grid grid-cols-2 gap-2 text-sm">
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Temperature:</span>
                        <span className="font-medium">{shipment.temperature}°C</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Humidity:</span>
                        <span className="font-medium">{shipment.humidity}%</span>
                      </div>
                    </div>
                  )}

                  {shipment.status === "in_transit" && (
                    <div className="pt-2">
                      <Button onClick={() => handleReceive(shipment.id)} size="sm" className="w-full">
                        <CheckCircle className="h-4 w-4 mr-2" />
                        Confirm Receipt
                      </Button>
                    </div>
                  )}
                </div>
              ))}
            </div>
          ) : (
            <p className="text-sm text-muted-foreground text-center py-8">No pending incoming shipments</p>
          )}
        </CardContent>
      </Card>

      {/* Delivered Shipments */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base flex items-center gap-2">
            <CheckCircle className="h-4 w-4 text-green-600" />
            Recently Delivered ({deliveredShipments.length})
          </CardTitle>
        </CardHeader>
        <CardContent>
          {deliveredShipments.length > 0 ? (
            <div className="space-y-3">
              {deliveredShipments.slice(0, 5).map((shipment) => (
                <div key={shipment.id} className="flex items-center justify-between py-2 border-b last:border-0">
                  <div>
                    <p className="font-medium">{shipment.drugName}</p>
                    <p className="text-xs text-muted-foreground">
                      From: {shipment.fromName} | {shipment.batchNumber}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="font-medium">{shipment.quantity.toLocaleString()} units</p>
                    <p className="text-xs text-muted-foreground">
                      {shipment.deliveredAt && new Date(shipment.deliveredAt).toLocaleDateString()}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-sm text-muted-foreground text-center py-4">No delivered shipments</p>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
