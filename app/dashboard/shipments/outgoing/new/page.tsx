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
import { mockUsers } from "@/lib/mock-data"

export default function NewOutgoingShipmentPage() {
  const { user } = useAuth()
  const { inventory, batches, addShipment } = useData()
  const router = useRouter()
  const [isSubmitting, setIsSubmitting] = useState(false)

  const myInventory = inventory.filter((i) => i.entityId === user?.id && i.quantity > 0)

  // Determine valid recipients based on user role
  const getValidRecipients = () => {
    if (user?.role === "manufacturer") {
      return mockUsers.filter((u) => u.role === "vendor")
    }
    if (user?.role === "vendor") {
      return mockUsers.filter((u) => u.role === "hospital" || u.role === "vendor")
    }
    return []
  }

  const validRecipients = getValidRecipients()

  const [formData, setFormData] = useState({
    inventoryId: "",
    recipientId: "",
    quantity: "",
  })

  const selectedInventory = myInventory.find((i) => i.id === formData.inventoryId)
  const selectedRecipient = validRecipients.find((u) => u.id === formData.recipientId)

  const generateTrackingNumber = () => {
    const year = new Date().getFullYear()
    const random = Math.floor(Math.random() * 10000)
      .toString()
      .padStart(4, "0")
    return `TRK-${random}-${year}`
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!selectedInventory || !selectedRecipient || !user) return

    const quantity = Number.parseInt(formData.quantity)
    if (quantity > selectedInventory.quantity) {
      toast.error("Quantity exceeds available stock")
      return
    }

    setIsSubmitting(true)
    await new Promise((resolve) => setTimeout(resolve, 500))

    const batch = batches.find((b) => b.id === selectedInventory.batchId)

    addShipment({
      batchId: selectedInventory.batchId,
      batchNumber: selectedInventory.batchNumber,
      drugName: selectedInventory.drugName,
      fromId: user.id,
      fromName: user.organization,
      fromType: user.role,
      toId: selectedRecipient.id,
      toName: selectedRecipient.organization,
      toType: selectedRecipient.role,
      quantity,
      status: "pending",
      createdAt: new Date(),
      trackingNumber: generateTrackingNumber(),
    })

    toast.success("Shipment created successfully")
    router.push("/dashboard/shipments/outgoing")
  }

  if (!user || (user.role !== "manufacturer" && user.role !== "vendor")) {
    return (
      <div className="flex items-center justify-center h-64">
        <p className="text-muted-foreground">You cannot create shipments.</p>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="icon" asChild>
          <Link href="/dashboard/shipments/outgoing">
            <ArrowLeft className="h-4 w-4" />
          </Link>
        </Button>
        <div>
          <h2 className="text-2xl font-bold tracking-tight">Create Shipment</h2>
          <p className="text-muted-foreground">Ship inventory to a recipient</p>
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Shipment Details</CardTitle>
          <CardDescription>Select inventory to ship and choose a recipient</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="grid gap-4 md:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="inventory">Select Inventory *</Label>
                <Select
                  value={formData.inventoryId}
                  onValueChange={(value) => setFormData({ ...formData, inventoryId: value, quantity: "" })}
                  required
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select inventory item" />
                  </SelectTrigger>
                  <SelectContent>
                    {myInventory.map((item) => (
                      <SelectItem key={item.id} value={item.id}>
                        {item.drugName} - {item.batchNumber} ({item.quantity.toLocaleString()} available)
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="recipient">Recipient *</Label>
                <Select
                  value={formData.recipientId}
                  onValueChange={(value) => setFormData({ ...formData, recipientId: value })}
                  required
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select recipient" />
                  </SelectTrigger>
                  <SelectContent>
                    {validRecipients.map((recipient) => (
                      <SelectItem key={recipient.id} value={recipient.id}>
                        {recipient.organization} ({recipient.role})
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="quantity">Quantity *</Label>
                <Input
                  id="quantity"
                  type="number"
                  min="1"
                  max={selectedInventory?.quantity || 1}
                  placeholder={`Max: ${selectedInventory?.quantity?.toLocaleString() || 0}`}
                  value={formData.quantity}
                  onChange={(e) => setFormData({ ...formData, quantity: e.target.value })}
                  required
                />
                {selectedInventory && (
                  <p className="text-xs text-muted-foreground">
                    Available: {selectedInventory.quantity.toLocaleString()} units
                  </p>
                )}
              </div>
            </div>

            {selectedInventory && selectedRecipient && (
              <div className="p-4 bg-muted rounded-lg">
                <h4 className="font-medium mb-2">Shipment Summary</h4>
                <div className="grid gap-2 text-sm md:grid-cols-2">
                  <div>
                    <span className="text-muted-foreground">Drug:</span> <span>{selectedInventory.drugName}</span>
                  </div>
                  <div>
                    <span className="text-muted-foreground">Batch:</span>{" "}
                    <span className="font-mono">{selectedInventory.batchNumber}</span>
                  </div>
                  <div>
                    <span className="text-muted-foreground">From:</span> <span>{user.organization}</span>
                  </div>
                  <div>
                    <span className="text-muted-foreground">To:</span> <span>{selectedRecipient.organization}</span>
                  </div>
                </div>
              </div>
            )}

            <div className="flex gap-4">
              <Button type="submit" disabled={isSubmitting || !formData.inventoryId || !formData.recipientId}>
                {isSubmitting ? "Creating..." : "Create Shipment"}
              </Button>
              <Button type="button" variant="outline" asChild>
                <Link href="/dashboard/shipments/outgoing">Cancel</Link>
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  )
}
