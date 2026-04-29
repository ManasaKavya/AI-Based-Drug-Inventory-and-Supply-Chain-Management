"use client"

import React from "react"

import { useState } from "react"
import { useAuth } from "@/lib/auth-context"
import { useData } from "@/lib/data-context"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Badge } from "@/components/ui/badge"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { ShoppingCart, Plus, Minus, AlertCircle, CheckCircle2 } from "lucide-react"
import { toast } from "sonner"
import Link from "next/link"

interface OrderItem {
  drugId: string
  drugName: string
  quantity: number
  unitPrice: number
}

export default function PlaceOrderPage() {
  const { user } = useAuth()
  const { drugs, vendors, shipments, addShipment } = useData()
  const [selectedDrugs, setSelectedDrugs] = useState<OrderItem[]>([])
  const [selectedVendor, setSelectedVendor] = useState<string>("")
  const [submitted, setSubmitted] = useState(false)

  // Get available vendors
  const availableVendors = vendors.filter(v => v.role === "vendor")

  const activeDrugs = drugs.filter(d => d.status === "active")

  const addDrugToOrder = (drugId: string) => {
    const drug = activeDrugs.find(d => d.id === drugId)
    if (!drug) return

    const existingItem = selectedDrugs.find(item => item.drugId === drugId)
    if (existingItem) {
      setSelectedDrugs(
        selectedDrugs.map(item =>
          item.drugId === drugId ? { ...item, quantity: item.quantity + 1 } : item
        )
      )
    } else {
      setSelectedDrugs([
        ...selectedDrugs,
        {
          drugId,
          drugName: drug.name,
          quantity: 1,
          unitPrice: 0.5, // Mock price
        },
      ])
    }
  }

  const updateQuantity = (drugId: string, quantity: number) => {
    if (quantity <= 0) {
      setSelectedDrugs(selectedDrugs.filter(item => item.drugId !== drugId))
    } else {
      setSelectedDrugs(
        selectedDrugs.map(item =>
          item.drugId === drugId ? { ...item, quantity } : item
        )
      )
    }
  }

  const removeDrug = (drugId: string) => {
    setSelectedDrugs(selectedDrugs.filter(item => item.drugId !== drugId))
  }

  const totalAmount = selectedDrugs.reduce((sum, item) => sum + item.quantity * item.unitPrice, 0)

  const handleSubmitOrder = (e: React.FormEvent) => {
    e.preventDefault()

    if (!selectedVendor) {
      toast.error("Please select a vendor")
      return
    }

    if (selectedDrugs.length === 0) {
      toast.error("Please add at least one drug to order")
      return
    }

    // Create shipment for first drug as mock (in real app would create multiple)
    const firstDrug = selectedDrugs[0]
    const vendor = availableVendors.find(v => v.id === selectedVendor)

    if (vendor) {
      addShipment({
        batchId: "batch-order-" + Date.now(),
        batchNumber: "ORD-" + Date.now().toString().slice(-6),
        drugName: firstDrug.drugName,
        fromId: vendor.id,
        fromName: vendor.organization,
        fromType: "vendor",
        toId: user?.id || "",
        toName: user?.organization || "",
        toType: "hospital",
        quantity: selectedDrugs.reduce((sum, item) => sum + item.quantity, 0),
        status: "pending",
        trackingNumber: "TRK-" + Math.random().toString(36).substr(2, 9).toUpperCase(),
      })

      toast.success(`Order placed successfully for ${selectedDrugs.length} drug(s)`)
      setSubmitted(true)
      setTimeout(() => {
        setSelectedDrugs([])
        setSelectedVendor("")
        setSubmitted(false)
      }, 2000)
    }
  }

  if (submitted) {
    return (
      <div className="space-y-6">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">Place Order</h2>
          <p className="text-muted-foreground">Order drugs from vendors</p>
        </div>

        <Card className="border-green-200 bg-green-50/50">
          <CardContent className="pt-6">
            <div className="flex items-start gap-4">
              <CheckCircle2 className="h-6 w-6 text-green-600 mt-0.5 flex-shrink-0" />
              <div>
                <h3 className="font-semibold text-green-800">Order Placed Successfully</h3>
                <p className="text-sm text-green-700 mt-1">
                  Your order has been placed and is pending shipment. You can track it in Incoming Shipments.
                </p>
                <Button asChild className="mt-4 bg-transparent" variant="outline">
                  <Link href="/dashboard/shipments/incoming">
                    View Incoming Shipments
                  </Link>
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold tracking-tight">Place Order</h2>
        <p className="text-muted-foreground">Order drugs from vendors for your hospital</p>
      </div>

      <form onSubmit={handleSubmitOrder} className="space-y-6">
        {/* Vendor Selection */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Select Vendor</CardTitle>
            <CardDescription>Choose a vendor to order from</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              <Label htmlFor="vendor">Vendor</Label>
              <Select value={selectedVendor} onValueChange={setSelectedVendor}>
                <SelectTrigger id="vendor">
                  <SelectValue placeholder="Select a vendor..." />
                </SelectTrigger>
                <SelectContent>
                  {availableVendors.map(vendor => (
                    <SelectItem key={vendor.id} value={vendor.id}>
                      {vendor.organization}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </CardContent>
        </Card>

        {/* Select Drugs */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Add Drugs to Order</CardTitle>
            <CardDescription>Select drugs you want to order</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {activeDrugs.length > 0 ? (
                activeDrugs.map(drug => (
                  <div key={drug.id} className="flex items-center justify-between p-3 border rounded-lg">
                    <div className="flex-1">
                      <p className="font-medium">{drug.name}</p>
                      <p className="text-sm text-muted-foreground">{drug.genericName}</p>
                      <p className="text-xs text-muted-foreground">
                        {drug.category} • {drug.dosageForm}
                      </p>
                    </div>
                    <Button
                      type="button"
                      size="sm"
                      onClick={() => addDrugToOrder(drug.id)}
                      variant={selectedDrugs.some(item => item.drugId === drug.id) ? "default" : "outline"}
                    >
                      <Plus className="h-4 w-4" />
                    </Button>
                  </div>
                ))
              ) : (
                <Alert>
                  <AlertCircle className="h-4 w-4" />
                  <AlertTitle>No Drugs Available</AlertTitle>
                  <AlertDescription>
                    No active drugs are currently available for ordering.
                  </AlertDescription>
                </Alert>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Order Summary */}
        {selectedDrugs.length > 0 && (
          <Card className="border-teal-200 bg-teal-50/50">
            <CardHeader>
              <CardTitle className="text-base flex items-center gap-2">
                <ShoppingCart className="h-4 w-4" />
                Order Summary
              </CardTitle>
              <CardDescription>Review and finalize your order</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-3">
                {selectedDrugs.map(item => (
                  <div key={item.drugId} className="flex items-center justify-between p-3 bg-background rounded-lg border">
                    <div className="flex-1">
                      <p className="font-medium">{item.drugName}</p>
                      <p className="text-sm text-muted-foreground">${item.unitPrice.toFixed(2)} per unit</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <Button
                        type="button"
                        size="sm"
                        variant="outline"
                        onClick={() => updateQuantity(item.drugId, item.quantity - 1)}
                      >
                        <Minus className="h-3 w-3" />
                      </Button>
                      <span className="w-12 text-center font-medium">{item.quantity}</span>
                      <Button
                        type="button"
                        size="sm"
                        variant="outline"
                        onClick={() => updateQuantity(item.drugId, item.quantity + 1)}
                      >
                        <Plus className="h-3 w-3" />
                      </Button>
                      <Button
                        type="button"
                        size="sm"
                        variant="ghost"
                        className="text-red-600 hover:text-red-700 hover:bg-red-50"
                        onClick={() => removeDrug(item.drugId)}
                      >
                        ✕
                      </Button>
                    </div>
                    <div className="text-right min-w-24">
                      <p className="font-semibold">${(item.quantity * item.unitPrice).toFixed(2)}</p>
                      <p className="text-xs text-muted-foreground">Subtotal</p>
                    </div>
                  </div>
                ))}
              </div>

              <div className="border-t pt-4 space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Subtotal:</span>
                  <span>${totalAmount.toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Shipping:</span>
                  <span>Free</span>
                </div>
                <div className="flex justify-between font-semibold text-base border-t pt-2">
                  <span>Total Amount:</span>
                  <span className="text-teal-600">${totalAmount.toFixed(2)}</span>
                </div>
              </div>

              <Button type="submit" size="lg" className="w-full">
                <ShoppingCart className="h-4 w-4 mr-2" />
                Confirm Order
              </Button>
            </CardContent>
          </Card>
        )}
      </form>
    </div>
  )
}
