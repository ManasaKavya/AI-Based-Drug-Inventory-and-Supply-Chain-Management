"use client"

import type React from "react"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { useAuth } from "@/lib/auth-context"
import { useData } from "@/lib/data-context"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { ArrowLeft } from "lucide-react"
import Link from "next/link"
import { toast } from "sonner"

export default function NewBatchPage() {
  const { user } = useAuth()
  const { drugs, addBatch, addTransaction } = useData()
  const router = useRouter()
  const [isSubmitting, setIsSubmitting] = useState(false)

  const myDrugs = drugs.filter((d) => d.manufacturerId === user?.id && d.status === "active")

  const [formData, setFormData] = useState({
    drugId: "",
    quantity: "",
    unitPrice: "",
    expiryMonths: "24",
  })

  const selectedDrug = myDrugs.find((d) => d.id === formData.drugId)

  const generateBatchNumber = () => {
    const prefix = selectedDrug?.name.substring(0, 3).toUpperCase() || "BAT"
    const year = new Date().getFullYear()
    const random = Math.floor(Math.random() * 1000)
      .toString()
      .padStart(3, "0")
    return `${prefix}-${year}-${random}`
  }

  const generateBarcode = () => {
    return Math.floor(100000000000 + Math.random() * 900000000000).toString()
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!selectedDrug) return

    setIsSubmitting(true)
    await new Promise((resolve) => setTimeout(resolve, 500))

    const batchNumber = generateBatchNumber()
    const quantity = Number.parseInt(formData.quantity)
    const manufactureDate = new Date()
    const expiryDate = new Date()
    expiryDate.setMonth(expiryDate.getMonth() + Number.parseInt(formData.expiryMonths))

    const newBatch = addBatch({
      drugId: selectedDrug.id,
      drugName: selectedDrug.name,
      batchNumber,
      manufacturerId: user?.id || "",
      manufacturerName: user?.organization || "",
      manufactureDate,
      expiryDate,
      quantity,
      remainingQuantity: quantity,
      unitPrice: Number.parseFloat(formData.unitPrice),
      status: "manufactured",
      barcode: generateBarcode(),
      qrCode: `QR-${batchNumber}`,
    })

    addTransaction({
      type: "manufacture",
      drugId: selectedDrug.id,
      drugName: selectedDrug.name,
      batchId: newBatch.id,
      batchNumber,
      quantity,
      timestamp: new Date(),
      userId: user?.id || "",
      userName: user?.name || "",
      notes: "New batch manufactured",
    })

    toast.success(`Batch ${batchNumber} created successfully`)
    router.push("/dashboard/batches")
  }

  if (user?.role !== "manufacturer") {
    return (
      <div className="flex items-center justify-center h-64">
        <p className="text-muted-foreground">Only manufacturers can create batches.</p>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="icon" asChild>
          <Link href="/dashboard/batches">
            <ArrowLeft className="h-4 w-4" />
          </Link>
        </Button>
        <div>
          <h2 className="text-2xl font-bold tracking-tight">Create New Batch</h2>
          <p className="text-muted-foreground">Create a new production batch for a registered drug</p>
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Batch Information</CardTitle>
          <CardDescription>Select a drug and enter production details</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="grid gap-4 md:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="drug">Drug *</Label>
                <Select
                  value={formData.drugId}
                  onValueChange={(value) => setFormData({ ...formData, drugId: value })}
                  required
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select a drug" />
                  </SelectTrigger>
                  <SelectContent>
                    {myDrugs.map((drug) => (
                      <SelectItem key={drug.id} value={drug.id}>
                        {drug.name} ({drug.strength})
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="quantity">Quantity (units) *</Label>
                <Input
                  id="quantity"
                  type="number"
                  min="1"
                  placeholder="e.g., 10000"
                  value={formData.quantity}
                  onChange={(e) => setFormData({ ...formData, quantity: e.target.value })}
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="unitPrice">Unit Price ($) *</Label>
                <Input
                  id="unitPrice"
                  type="number"
                  step="0.01"
                  min="0.01"
                  placeholder="e.g., 0.50"
                  value={formData.unitPrice}
                  onChange={(e) => setFormData({ ...formData, unitPrice: e.target.value })}
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="expiryMonths">Shelf Life (months) *</Label>
                <Select
                  value={formData.expiryMonths}
                  onValueChange={(value) => setFormData({ ...formData, expiryMonths: value })}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="12">12 months</SelectItem>
                    <SelectItem value="18">18 months</SelectItem>
                    <SelectItem value="24">24 months</SelectItem>
                    <SelectItem value="36">36 months</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            {selectedDrug && (
              <div className="p-4 bg-muted rounded-lg">
                <h4 className="font-medium mb-2">Selected Drug Details</h4>
                <div className="grid gap-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Generic Name:</span>
                    <span>{selectedDrug.genericName}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Category:</span>
                    <span>{selectedDrug.category}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">NDC Code:</span>
                    <span className="font-mono">{selectedDrug.ndcCode}</span>
                  </div>
                </div>
              </div>
            )}

            <div className="flex gap-4">
              <Button type="submit" disabled={isSubmitting || !formData.drugId}>
                {isSubmitting ? "Creating..." : "Create Batch"}
              </Button>
              <Button type="button" variant="outline" asChild>
                <Link href="/dashboard/batches">Cancel</Link>
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  )
}
