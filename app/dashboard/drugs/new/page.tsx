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
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { ArrowLeft } from "lucide-react"
import Link from "next/link"
import { toast } from "sonner"

const categories = [
  "Antibiotics",
  "Cardiovascular",
  "Diabetes",
  "Gastrointestinal",
  "Pain Relief",
  "Respiratory",
  "Neurological",
  "Dermatological",
]

const dosageForms = ["Tablet", "Capsule", "Syrup", "Injection", "Cream", "Ointment", "Drops", "Inhaler"]

export default function NewDrugPage() {
  const { user } = useAuth()
  const { addDrug } = useData()
  const router = useRouter()
  const [isSubmitting, setIsSubmitting] = useState(false)

  const [formData, setFormData] = useState({
    name: "",
    genericName: "",
    category: "",
    description: "",
    dosageForm: "",
    strength: "",
    ndcCode: "",
  })

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsSubmitting(true)

    // Simulate API call
    await new Promise((resolve) => setTimeout(resolve, 500))

    addDrug({
      ...formData,
      manufacturer: user?.organization || "",
      manufacturerId: user?.id || "",
      registrationDate: new Date(),
      status: "active",
    })

    toast.success("Drug registered successfully")
    router.push("/dashboard/drugs")
  }

  if (user?.role !== "manufacturer") {
    return (
      <div className="flex items-center justify-center h-64">
        <p className="text-muted-foreground">Only manufacturers can register new drugs.</p>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="icon" asChild>
          <Link href="/dashboard/drugs">
            <ArrowLeft className="h-4 w-4" />
          </Link>
        </Button>
        <div>
          <h2 className="text-2xl font-bold tracking-tight">Register New Drug</h2>
          <p className="text-muted-foreground">Add a new pharmaceutical product to the system</p>
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Drug Information</CardTitle>
          <CardDescription>Enter the details of the drug you want to register</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="grid gap-4 md:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="name">Drug Name *</Label>
                <Input
                  id="name"
                  placeholder="e.g., Amoxicillin 500mg"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="genericName">Generic Name *</Label>
                <Input
                  id="genericName"
                  placeholder="e.g., Amoxicillin"
                  value={formData.genericName}
                  onChange={(e) => setFormData({ ...formData, genericName: e.target.value })}
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="category">Category *</Label>
                <Select
                  value={formData.category}
                  onValueChange={(value) => setFormData({ ...formData, category: value })}
                  required
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select category" />
                  </SelectTrigger>
                  <SelectContent>
                    {categories.map((cat) => (
                      <SelectItem key={cat} value={cat}>
                        {cat}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="dosageForm">Dosage Form *</Label>
                <Select
                  value={formData.dosageForm}
                  onValueChange={(value) => setFormData({ ...formData, dosageForm: value })}
                  required
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select form" />
                  </SelectTrigger>
                  <SelectContent>
                    {dosageForms.map((form) => (
                      <SelectItem key={form} value={form}>
                        {form}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="strength">Strength *</Label>
                <Input
                  id="strength"
                  placeholder="e.g., 500mg"
                  value={formData.strength}
                  onChange={(e) => setFormData({ ...formData, strength: e.target.value })}
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="ndcCode">NDC Code *</Label>
                <Input
                  id="ndcCode"
                  placeholder="e.g., 12345-678-90"
                  value={formData.ndcCode}
                  onChange={(e) => setFormData({ ...formData, ndcCode: e.target.value })}
                  required
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="description">Description</Label>
              <Textarea
                id="description"
                placeholder="Enter a brief description of the drug..."
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                rows={3}
              />
            </div>

            <div className="flex gap-4">
              <Button type="submit" disabled={isSubmitting}>
                {isSubmitting ? "Registering..." : "Register Drug"}
              </Button>
              <Button type="button" variant="outline" asChild>
                <Link href="/dashboard/drugs">Cancel</Link>
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  )
}
