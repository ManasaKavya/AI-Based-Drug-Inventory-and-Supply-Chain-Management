"use client"

import { useAuth } from "@/lib/auth-context"
import { useData } from "@/lib/data-context"
import { Card, CardContent, CardHeader } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Search, Factory, Truck, Package, Pill, AlertTriangle, RotateCcw } from "lucide-react"
import { useState } from "react"

const typeIcons = {
  manufacture: Factory,
  ship: Truck,
  receive: Package,
  dispense: Pill,
  recall: AlertTriangle,
  return: RotateCcw,
}

export default function TransactionsPage() {
  const { user } = useAuth()
  const { transactions } = useData()
  const [search, setSearch] = useState("")
  const [typeFilter, setTypeFilter] = useState<string>("all")

  const filteredTransactions = transactions.filter((txn) => {
    const matchesSearch =
      txn.drugName.toLowerCase().includes(search.toLowerCase()) ||
      txn.batchNumber.toLowerCase().includes(search.toLowerCase()) ||
      txn.userName.toLowerCase().includes(search.toLowerCase())

    const matchesType = typeFilter === "all" || txn.type === typeFilter

    // For non-admin users, filter to relevant transactions
    if (user?.role !== "admin") {
      const isRelevant = txn.userId === user?.id || txn.fromId === user?.id || txn.toId === user?.id
      return matchesSearch && matchesType && isRelevant
    }

    return matchesSearch && matchesType
  })

  const getTypeVariant = (type: string) => {
    switch (type) {
      case "manufacture":
        return "default"
      case "ship":
        return "default"
      case "receive":
        return "default"
      case "dispense":
        return "secondary"
      case "recall":
        return "destructive"
      case "return":
        return "secondary"
      default:
        return "secondary"
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold tracking-tight">Transaction History</h2>
        <p className="text-muted-foreground">Complete audit trail of all drug movements</p>
      </div>

      <Card>
        <CardHeader>
          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4">
            <div className="relative flex-1 max-w-sm">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search by drug, batch, or user..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="pl-9"
              />
            </div>
            <Select value={typeFilter} onValueChange={setTypeFilter}>
              <SelectTrigger className="w-[180px]">
                <SelectValue placeholder="Filter by type" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Types</SelectItem>
                <SelectItem value="manufacture">Manufacture</SelectItem>
                <SelectItem value="ship">Ship</SelectItem>
                <SelectItem value="receive">Receive</SelectItem>
                <SelectItem value="dispense">Dispense</SelectItem>
                <SelectItem value="recall">Recall</SelectItem>
                <SelectItem value="return">Return</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Type</TableHead>
                <TableHead>Drug / Batch</TableHead>
                <TableHead>From</TableHead>
                <TableHead>To</TableHead>
                <TableHead>Quantity</TableHead>
                <TableHead>User</TableHead>
                <TableHead>Date</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredTransactions.map((txn) => {
                const Icon = typeIcons[txn.type]
                return (
                  <TableRow key={txn.id}>
                    <TableCell>
                      <Badge variant={getTypeVariant(txn.type)} className="capitalize gap-1">
                        <Icon className="h-3 w-3" />
                        {txn.type}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <div>
                        <p className="font-medium">{txn.drugName}</p>
                        <p className="text-xs text-muted-foreground font-mono">{txn.batchNumber}</p>
                      </div>
                    </TableCell>
                    <TableCell>{txn.fromName || "-"}</TableCell>
                    <TableCell>{txn.toName || "-"}</TableCell>
                    <TableCell>{txn.quantity.toLocaleString()}</TableCell>
                    <TableCell>{txn.userName}</TableCell>
                    <TableCell>
                      <div>
                        <p>{new Date(txn.timestamp).toLocaleDateString()}</p>
                        <p className="text-xs text-muted-foreground">{new Date(txn.timestamp).toLocaleTimeString()}</p>
                      </div>
                    </TableCell>
                  </TableRow>
                )
              })}
              {filteredTransactions.length === 0 && (
                <TableRow>
                  <TableCell colSpan={7} className="text-center py-8 text-muted-foreground">
                    No transactions found
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  )
}
