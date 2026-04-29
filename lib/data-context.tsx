"use client"

import { createContext, useContext, useState, type ReactNode } from "react"
import type { Drug, Batch, Shipment, Inventory, Transaction, Alert, User } from "./types"
import { mockDrugs, mockBatches, mockShipments, mockInventory, mockTransactions, mockAlerts, mockUsers } from "./mock-data"

interface DataContextType {
  drugs: Drug[]
  batches: Batch[]
  shipments: Shipment[]
  inventory: Inventory[]
  transactions: Transaction[]
  alerts: Alert[]
  vendors: User[]
  addDrug: (drug: Omit<Drug, "id">) => Drug
  addBatch: (batch: Omit<Batch, "id">) => Batch
  addShipment: (shipment: Omit<Shipment, "id">) => Shipment
  updateShipmentStatus: (id: string, status: Shipment["status"]) => void
  updateInventory: (entityId: string, batchId: string, quantity: number) => void
  addTransaction: (transaction: Omit<Transaction, "id">) => void
  markAlertRead: (id: string) => void
  resolveAlert: (id: string) => void
}

const DataContext = createContext<DataContextType | undefined>(undefined)

export function DataProvider({ children }: { children: ReactNode }) {
  const [drugs, setDrugs] = useState<Drug[]>(mockDrugs)
  const [batches, setBatches] = useState<Batch[]>(mockBatches)
  const [shipments, setShipments] = useState<Shipment[]>(mockShipments)
  const [inventory, setInventory] = useState<Inventory[]>(mockInventory)
  const [transactions, setTransactions] = useState<Transaction[]>(mockTransactions)
  const [alerts, setAlerts] = useState<Alert[]>(mockAlerts)
  const vendors = mockUsers.filter(u => u.role === "vendor")

  const addDrug = (drug: Omit<Drug, "id">): Drug => {
    const newDrug: Drug = { ...drug, id: `drug-${Date.now()}` }
    setDrugs((prev) => [...prev, newDrug])
    return newDrug
  }

  const addBatch = (batch: Omit<Batch, "id">): Batch => {
    const newBatch: Batch = { ...batch, id: `batch-${Date.now()}` }
    setBatches((prev) => [...prev, newBatch])
    return newBatch
  }

  const addShipment = (shipment: Omit<Shipment, "id">): Shipment => {
    const newShipment: Shipment = { ...shipment, id: `ship-${Date.now()}` }
    setShipments((prev) => [...prev, newShipment])
    return newShipment
  }

  const updateShipmentStatus = (id: string, status: Shipment["status"]) => {
    setShipments((prev) =>
      prev.map((s) => {
        if (s.id === id) {
          return {
            ...s,
            status,
            ...(status === "in_transit" ? { shippedAt: new Date() } : {}),
            ...(status === "delivered" ? { deliveredAt: new Date() } : {}),
          }
        }
        return s
      }),
    )
  }

  const updateInventory = (entityId: string, batchId: string, quantity: number) => {
    setInventory((prev) =>
      prev.map((inv) => {
        if (inv.entityId === entityId && inv.batchId === batchId) {
          return { ...inv, quantity, lastUpdated: new Date() }
        }
        return inv
      }),
    )
  }

  const addTransaction = (transaction: Omit<Transaction, "id">) => {
    const newTransaction: Transaction = { ...transaction, id: `txn-${Date.now()}` }
    setTransactions((prev) => [newTransaction, ...prev])
  }

  const markAlertRead = (id: string) => {
    setAlerts((prev) => prev.map((a) => (a.id === id ? { ...a, isRead: true } : a)))
  }

  const resolveAlert = (id: string) => {
    setAlerts((prev) => prev.map((a) => (a.id === id ? { ...a, isResolved: true } : a)))
  }

  return (
    <DataContext.Provider
      value={{
        drugs,
        batches,
        shipments,
        inventory,
        transactions,
        alerts,
        vendors,
        addDrug,
        addBatch,
        addShipment,
        updateShipmentStatus,
        updateInventory,
        addTransaction,
        markAlertRead,
        resolveAlert,
      }}
    >
      {children}
    </DataContext.Provider>
  )
}

export function useData() {
  const context = useContext(DataContext)
  if (context === undefined) {
    throw new Error("useData must be used within a DataProvider")
  }
  return context
}
