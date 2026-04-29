export type UserRole = "admin" | "manufacturer" | "vendor" | "hospital"

export interface User {
  id: string
  email: string
  name: string
  role: UserRole
  organization: string
  createdAt: Date
}

export interface Drug {
  id: string
  name: string
  genericName: string
  manufacturer: string
  manufacturerId: string
  category: string
  description: string
  dosageForm: string
  strength: string
  ndcCode: string
  registrationDate: Date
  status: "active" | "discontinued" | "recalled"
}

export interface Batch {
  id: string
  drugId: string
  drugName: string
  batchNumber: string
  manufacturerId: string
  manufacturerName: string
  manufactureDate: Date
  expiryDate: Date
  quantity: number
  remainingQuantity: number
  unitPrice: number
  status: "manufactured" | "in_transit" | "delivered" | "dispensed" | "recalled" | "expired"
  barcode: string
  qrCode: string
}

export interface Shipment {
  id: string
  batchId: string
  batchNumber: string
  drugName: string
  fromId: string
  fromName: string
  fromType: UserRole
  toId: string
  toName: string
  toType: UserRole
  quantity: number
  status: "pending" | "in_transit" | "delivered" | "cancelled"
  createdAt: Date
  shippedAt?: Date
  deliveredAt?: Date
  trackingNumber: string
  temperature?: number
  humidity?: number
}

export interface Inventory {
  id: string
  entityId: string
  entityType: UserRole
  batchId: string
  drugId: string
  drugName: string
  batchNumber: string
  quantity: number
  expiryDate: Date
  location: string
  lastUpdated: Date
}

export interface Transaction {
  id: string
  type: "manufacture" | "ship" | "receive" | "dispense" | "recall" | "return"
  drugId: string
  drugName: string
  batchId: string
  batchNumber: string
  fromId?: string
  fromName?: string
  toId?: string
  toName?: string
  quantity: number
  timestamp: Date
  userId: string
  userName: string
  notes?: string
}

export interface Alert {
  id: string
  type: "expiry" | "low_stock" | "recall" | "temperature" | "anomaly"
  severity: "low" | "medium" | "high" | "critical"
  title: string
  message: string
  entityId: string
  entityType: UserRole
  relatedBatchId?: string
  relatedDrugId?: string
  createdAt: Date
  isRead: boolean
  isResolved: boolean
}

export interface AnalyticsData {
  totalDrugs: number
  totalBatches: number
  totalShipments: number
  pendingShipments: number
  expiringBatches: number
  lowStockItems: number
  recallsActive: number
  monthlyShipments: { month: string; count: number }[]
  inventoryByCategory: { category: string; count: number }[]
  shipmentsByStatus: { status: string; count: number }[]
}
