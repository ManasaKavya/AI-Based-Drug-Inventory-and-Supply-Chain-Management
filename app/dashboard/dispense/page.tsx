"use client"

import type React from "react"

import { useState } from "react"
import { useAuth } from "@/lib/auth-context"
import { useData } from "@/lib/data-context"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Badge } from "@/components/ui/badge"
import { Pill, Clock, CheckCircle } from "lucide-react"
import { toast } from "sonner"

export default function DispensePage() {
  const { user } = useAuth()
  const { inventory, transactions, addTransaction, updateInventory } = useData()
  const [isSubmitting, setIsSubmitting] = useState(false)

  const myInventory = inventory.filter((i) => i.entityId === user?.id && i.quantity > 0)
  const myDispenses = transactions.filter((t) => t.userId === user?.id && t.type === "dispense")

  const [formData, setFormData] = useState({
    inventoryId: "",
    quantity: "",
    notes: "",
  })

  const selectedInventory = myInventory.find((i) => i.id === formData.inventoryId)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!selectedInventory || !user) return

    const quantity = Number.parseInt(formData.quantity)
    if (quantity > selectedInventory.quantity) {
      toast.error("Quantity exceeds available stock")
      return
    }

    setIsSubmitting(true)
    await new Promise((resolve) => setTimeout(resolve, 500))

    addTransaction({
      type: "dispense",
      drugId: selectedInventory.drugId,
      drugName: selectedInventory.drugName,
      batchId: selectedInventory.batchId,
      batchNumber: selectedInventory.batchNumber,
      quantity,
      timestamp: new Date(),
      userId: user.id,
      userName: user.name,
      notes: formData.notes || "Dispensed to patient",
    })

    updateInventory(user.id, selectedInventory.batchId, selectedInventory.quantity - quantity)

    toast.success(`Dispensed ${quantity} units of ${selectedInventory.drugName}`)
    setFormData({ inventoryId: "", quantity: "", notes: "" })
    setIsSubmitting(false)
  }

  if (user?.role !== "hospital") {
    return (
      <div className="flex items-center justify-center h-64">
        <p className="text-muted-foreground">Only hospitals can dispense medications.</p>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold tracking-tight">Dispense Medication</h2>
        <p className="text-muted-foreground">Record medication dispensed to patients</p>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Dispense Form */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Pill className="h-5 w-5" />
              New Dispense
            </CardTitle>
            <CardDescription>Select medication and quantity to dispense</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="medication">Medication *</Label>
                <Select
                  value={formData.inventoryId}
                  onValueChange={(value) => setFormData({ ...formData, inventoryId: value, quantity: "" })}
                  required
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select medication" />
                  </SelectTrigger>
                  <SelectContent>
                    {myInventory.map((item) => (
                      <SelectItem key={item.id} value={item.id}>
                        {item.drugName} - {item.quantity.toLocaleString()} available
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {selectedInventory && (
                <div className="p-3 bg-muted rounded-lg text-sm">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Batch:</span>
                    <span className="font-mono">{selectedInventory.batchNumber}</span>
                  </div>
                  <div className="flex justify-between mt-1">
                    <span className="text-muted-foreground">Expiry:</span>
                    <span>{new Date(selectedInventory.expiryDate).toLocaleDateString()}</span>
                  </div>
                  <div className="flex justify-between mt-1">
                    <span className="text-muted-foreground">Available:</span>
                    <span className="font-medium">{selectedInventory.quantity.toLocaleString()} units</span>
                  </div>
                </div>
              )}

              <div className="space-y-2">
                <Label htmlFor="quantity">Quantity *</Label>
                <Input
                  id="quantity"
                  type="number"
                  min="1"
                  max={selectedInventory?.quantity || 1}
                  placeholder="Enter quantity"
                  value={formData.quantity}
                  onChange={(e) => setFormData({ ...formData, quantity: e.target.value })}
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="notes">Notes</Label>
                <Textarea
                  id="notes"
                  placeholder="Optional notes about this dispense..."
                  value={formData.notes}
                  onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                  rows={2}
                />
              </div>

              <Button type="submit" className="w-full" disabled={isSubmitting || !formData.inventoryId}>
                {isSubmitting ? "Processing..." : "Dispense Medication"}
              </Button>
            </form>
          </CardContent>
        </Card>

        {/* Recent Dispenses */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Clock className="h-5 w-5" />
              Recent Dispenses
            </CardTitle>
            <CardDescription>Your latest dispensing activity</CardDescription>
          </CardHeader>
          <CardContent>
            {myDispenses.length > 0 ? (
              <div className="space-y-4">
                {myDispenses.slice(0, 8).map((txn) => (
                  <div key={txn.id} className="flex items-center justify-between py-2 border-b last:border-0">
                    <div className="flex items-center gap-3">
                      <div className="p-2 bg-green-100 rounded-full">
                        <CheckCircle className="h-4 w-4 text-green-600" />
                      </div>
                      <div>
                        <p className="font-medium">{txn.drugName}</p>
                        <p className="text-xs text-muted-foreground">{txn.batchNumber}</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <Badge variant="secondary">{txn.quantity} units</Badge>
                      <p className="text-xs text-muted-foreground mt-1">{new Date(txn.timestamp).toLocaleString()}</p>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-sm text-muted-foreground text-center py-8">No dispense records yet</p>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
