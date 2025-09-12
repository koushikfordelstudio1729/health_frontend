"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Badge } from "@/components/ui/badge"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Textarea } from "@/components/ui/textarea"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Progress } from "@/components/ui/progress"

interface InventoryManagementProps {
  user: any
}

export function InventoryManagement({ user }: InventoryManagementProps) {
  const [inventory, setInventory] = useState([
    {
      id: "INV001",
      name: "Disposable Syringes (10ml)",
      category: "Medical Supplies",
      currentStock: 150,
      minStock: 50,
      maxStock: 500,
      unitPrice: 0.75,
      supplier: "MedSupply Co.",
      location: "Storage Room A",
      expiryDate: "2025-06-15",
      batchNumber: "SYR2024001",
      lastRestocked: "2024-01-10",
      status: "In Stock",
    },
    {
      id: "INV002",
      name: "Blood Collection Tubes",
      category: "Lab Supplies",
      currentStock: 25,
      minStock: 100,
      maxStock: 1000,
      unitPrice: 0.45,
      supplier: "LabTech Solutions",
      location: "Lab Storage",
      expiryDate: "2024-12-31",
      batchNumber: "BCT2024002",
      lastRestocked: "2024-01-05",
      status: "Low Stock",
    },
    {
      id: "INV003",
      name: "Surgical Gloves (Box of 100)",
      category: "PPE",
      currentStock: 0,
      minStock: 20,
      maxStock: 200,
      unitPrice: 12.5,
      supplier: "SafeGuard Medical",
      location: "PPE Storage",
      expiryDate: "2026-03-20",
      batchNumber: "GLV2024003",
      lastRestocked: "2023-12-20",
      status: "Out of Stock",
    },
    {
      id: "INV004",
      name: "X-Ray Film (14x17 inch)",
      category: "Radiology",
      currentStock: 75,
      minStock: 30,
      maxStock: 200,
      unitPrice: 8.25,
      supplier: "Imaging Plus",
      location: "Radiology Dept",
      expiryDate: "2025-09-10",
      batchNumber: "XRF2024004",
      lastRestocked: "2024-01-12",
      status: "In Stock",
    },
    {
      id: "INV005",
      name: "Cardiac Monitor Electrodes",
      category: "Medical Equipment",
      currentStock: 200,
      minStock: 50,
      maxStock: 500,
      unitPrice: 1.2,
      supplier: "CardioTech Inc.",
      location: "Cardiology Unit",
      expiryDate: "2025-11-30",
      batchNumber: "CME2024005",
      lastRestocked: "2024-01-08",
      status: "In Stock",
    },
  ])

  const [suppliers, setSuppliers] = useState([
    {
      id: "SUP001",
      name: "MedSupply Co.",
      contact: "John Anderson",
      phone: "+1-555-0301",
      email: "orders@medsupply.com",
      address: "123 Medical Ave, Healthcare City, HC 12345",
      rating: 4.8,
      deliveryTime: "2-3 days",
    },
    {
      id: "SUP002",
      name: "LabTech Solutions",
      contact: "Sarah Mitchell",
      phone: "+1-555-0302",
      email: "sales@labtech.com",
      address: "456 Lab Street, Science Park, SP 67890",
      rating: 4.6,
      deliveryTime: "1-2 days",
    },
    {
      id: "SUP003",
      name: "SafeGuard Medical",
      contact: "Mike Roberts",
      phone: "+1-555-0303",
      email: "info@safeguard.com",
      address: "789 Safety Blvd, Protection City, PC 54321",
      rating: 4.9,
      deliveryTime: "3-5 days",
    },
  ])

  const [orders, setOrders] = useState([
    {
      id: "PO001",
      supplierId: "SUP002",
      supplierName: "LabTech Solutions",
      items: [{ itemId: "INV002", itemName: "Blood Collection Tubes", quantity: 500, unitPrice: 0.45 }],
      totalAmount: 225,
      orderDate: "2024-01-15",
      expectedDelivery: "2024-01-17",
      status: "Pending",
      notes: "Urgent restock needed",
    },
    {
      id: "PO002",
      supplierId: "SUP003",
      supplierName: "SafeGuard Medical",
      items: [{ itemId: "INV003", itemName: "Surgical Gloves (Box of 100)", quantity: 50, unitPrice: 12.5 }],
      totalAmount: 625,
      orderDate: "2024-01-14",
      expectedDelivery: "2024-01-19",
      status: "Ordered",
      notes: "Critical PPE restock",
    },
  ])

  const [newItem, setNewItem] = useState({
    name: "",
    category: "",
    currentStock: "",
    minStock: "",
    maxStock: "",
    unitPrice: "",
    supplier: "",
    location: "",
    expiryDate: "",
    batchNumber: "",
  })

  const [newOrder, setNewOrder] = useState({
    supplierId: "",
    items: [] as { itemId: string; itemName: string; quantity: number; unitPrice: number }[],
    notes: "",
  })

  const [searchTerm, setSearchTerm] = useState("")
  const [filterCategory, setFilterCategory] = useState("all")
  const [filterStatus, setFilterStatus] = useState("all")
  const [isAddingItem, setIsAddingItem] = useState(false)
  const [isCreatingOrder, setIsCreatingOrder] = useState(false)

  const categories = ["Medical Supplies", "Lab Supplies", "PPE", "Radiology", "Medical Equipment", "Pharmaceuticals"]
  const locations = ["Storage Room A", "Storage Room B", "Lab Storage", "PPE Storage", "Radiology Dept", "Pharmacy"]

  const handleAddItem = () => {
    const item = {
      id: `INV${String(inventory.length + 1).padStart(3, "0")}`,
      ...newItem,
      currentStock: Number.parseInt(newItem.currentStock),
      minStock: Number.parseInt(newItem.minStock),
      maxStock: Number.parseInt(newItem.maxStock),
      unitPrice: Number.parseFloat(newItem.unitPrice),
      lastRestocked: new Date().toISOString().split("T")[0],
      status: "In Stock",
    }
    setInventory([...inventory, item])
    setNewItem({
      name: "",
      category: "",
      currentStock: "",
      minStock: "",
      maxStock: "",
      unitPrice: "",
      supplier: "",
      location: "",
      expiryDate: "",
      batchNumber: "",
    })
    setIsAddingItem(false)
  }

  const handleCreateOrder = () => {
    const totalAmount = newOrder.items.reduce((sum, item) => sum + item.quantity * item.unitPrice, 0)
    const supplier = suppliers.find((s) => s.id === newOrder.supplierId)

    const order = {
      id: `PO${String(orders.length + 1).padStart(3, "0")}`,
      ...newOrder,
      supplierName: supplier?.name || "",
      totalAmount,
      orderDate: new Date().toISOString().split("T")[0],
      expectedDelivery: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000).toISOString().split("T")[0], // 3 days from now
      status: "Pending",
    }
    setOrders([...orders, order])
    setNewOrder({
      supplierId: "",
      items: [],
      notes: "",
    })
    setIsCreatingOrder(false)
  }

  const updateStock = (itemId: string, newStock: number) => {
    setInventory(
      inventory.map((item) => {
        if (item.id === itemId) {
          let status = "In Stock"
          if (newStock === 0) status = "Out of Stock"
          else if (newStock <= item.minStock) status = "Low Stock"

          return { ...item, currentStock: newStock, status }
        }
        return item
      }),
    )
  }

  const addItemToOrder = (item: any) => {
    const orderItem = {
      itemId: item.id,
      itemName: item.name,
      quantity: 1,
      unitPrice: item.unitPrice,
    }
    setNewOrder({
      ...newOrder,
      items: [...newOrder.items, orderItem],
    })
  }

  const removeItemFromOrder = (index: number) => {
    setNewOrder({
      ...newOrder,
      items: newOrder.items.filter((_, i) => i !== index),
    })
  }

  const updateOrderItemQuantity = (index: number, quantity: number) => {
    const updatedItems = newOrder.items.map((item, i) => (i === index ? { ...item, quantity } : item))
    setNewOrder({ ...newOrder, items: updatedItems })
  }

  const filteredInventory = inventory.filter((item) => {
    const matchesSearch =
      item.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.batchNumber.toLowerCase().includes(searchTerm.toLowerCase())

    const matchesCategory = filterCategory === "all" || item.category === filterCategory
    const matchesStatus = filterStatus === "all" || item.status === filterStatus

    return matchesSearch && matchesCategory && matchesStatus
  })

  const getStatusColor = (status: string) => {
    switch (status) {
      case "In Stock":
        return "bg-primary"
      case "Low Stock":
        return "bg-secondary"
      case "Out of Stock":
        return "bg-destructive"
      case "Expired":
        return "bg-muted"
      default:
        return "bg-muted"
    }
  }

  const getOrderStatusColor = (status: string) => {
    switch (status) {
      case "Pending":
        return "bg-secondary"
      case "Ordered":
        return "bg-accent"
      case "Delivered":
        return "bg-primary"
      case "Cancelled":
        return "bg-destructive"
      default:
        return "bg-muted"
    }
  }

  const getStockLevel = (item: any) => {
    return ((item.currentStock / item.maxStock) * 100).toFixed(1)
  }

  const getLowStockItems = () => {
    return inventory.filter((item) => item.currentStock <= item.minStock)
  }

  const getOutOfStockItems = () => {
    return inventory.filter((item) => item.currentStock === 0)
  }

  const getTotalInventoryValue = () => {
    return inventory.reduce((sum, item) => sum + item.currentStock * item.unitPrice, 0)
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-foreground">Inventory Management</h2>
          <p className="text-muted-foreground">Manage medical supplies, equipment, and stock levels</p>
        </div>
        <div className="flex gap-2">
          <Dialog open={isAddingItem} onOpenChange={setIsAddingItem}>
            <DialogTrigger asChild>
              <Button className="bg-primary hover:bg-primary/90">Add Item</Button>
            </DialogTrigger>
            <DialogContent className="max-w-2xl">
              <DialogHeader>
                <DialogTitle>Add New Inventory Item</DialogTitle>
                <DialogDescription>Add a new item to the inventory system</DialogDescription>
              </DialogHeader>
              <div className="grid gap-4 py-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="name">Item Name</Label>
                    <Input
                      id="name"
                      value={newItem.name}
                      onChange={(e) => setNewItem({ ...newItem, name: e.target.value })}
                      placeholder="Enter item name"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="category">Category</Label>
                    <Select onValueChange={(value) => setNewItem({ ...newItem, category: value })}>
                      <SelectTrigger>
                        <SelectValue placeholder="Select category" />
                      </SelectTrigger>
                      <SelectContent>
                        {categories.map((category) => (
                          <SelectItem key={category} value={category}>
                            {category}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                <div className="grid grid-cols-3 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="currentStock">Current Stock</Label>
                    <Input
                      id="currentStock"
                      type="number"
                      value={newItem.currentStock}
                      onChange={(e) => setNewItem({ ...newItem, currentStock: e.target.value })}
                      placeholder="0"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="minStock">Min Stock</Label>
                    <Input
                      id="minStock"
                      type="number"
                      value={newItem.minStock}
                      onChange={(e) => setNewItem({ ...newItem, minStock: e.target.value })}
                      placeholder="0"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="maxStock">Max Stock</Label>
                    <Input
                      id="maxStock"
                      type="number"
                      value={newItem.maxStock}
                      onChange={(e) => setNewItem({ ...newItem, maxStock: e.target.value })}
                      placeholder="0"
                    />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="unitPrice">Unit Price ($)</Label>
                    <Input
                      id="unitPrice"
                      type="number"
                      step="0.01"
                      value={newItem.unitPrice}
                      onChange={(e) => setNewItem({ ...newItem, unitPrice: e.target.value })}
                      placeholder="0.00"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="supplier">Supplier</Label>
                    <Select onValueChange={(value) => setNewItem({ ...newItem, supplier: value })}>
                      <SelectTrigger>
                        <SelectValue placeholder="Select supplier" />
                      </SelectTrigger>
                      <SelectContent>
                        {suppliers.map((supplier) => (
                          <SelectItem key={supplier.id} value={supplier.name}>
                            {supplier.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="location">Storage Location</Label>
                    <Select onValueChange={(value) => setNewItem({ ...newItem, location: value })}>
                      <SelectTrigger>
                        <SelectValue placeholder="Select location" />
                      </SelectTrigger>
                      <SelectContent>
                        {locations.map((location) => (
                          <SelectItem key={location} value={location}>
                            {location}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="expiryDate">Expiry Date</Label>
                    <Input
                      id="expiryDate"
                      type="date"
                      value={newItem.expiryDate}
                      onChange={(e) => setNewItem({ ...newItem, expiryDate: e.target.value })}
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="batchNumber">Batch Number</Label>
                  <Input
                    id="batchNumber"
                    value={newItem.batchNumber}
                    onChange={(e) => setNewItem({ ...newItem, batchNumber: e.target.value })}
                    placeholder="Enter batch number"
                  />
                </div>
              </div>
              <div className="flex justify-end gap-2">
                <Button variant="outline" onClick={() => setIsAddingItem(false)}>
                  Cancel
                </Button>
                <Button
                  onClick={handleAddItem}
                  className="bg-primary hover:bg-primary/90"
                  disabled={!newItem.name || !newItem.category || !newItem.currentStock}
                >
                  Add Item
                </Button>
              </div>
            </DialogContent>
          </Dialog>

          <Dialog open={isCreatingOrder} onOpenChange={setIsCreatingOrder}>
            <DialogTrigger asChild>
              <Button variant="outline">Create Order</Button>
            </DialogTrigger>
            <DialogContent className="max-w-4xl max-h-[80vh] overflow-y-auto">
              <DialogHeader>
                <DialogTitle>Create Purchase Order</DialogTitle>
                <DialogDescription>Create a new purchase order for inventory restocking</DialogDescription>
              </DialogHeader>
              <div className="grid gap-4 py-4">
                <div className="space-y-2">
                  <Label htmlFor="supplier">Supplier</Label>
                  <Select onValueChange={(value) => setNewOrder({ ...newOrder, supplierId: value })}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select supplier" />
                    </SelectTrigger>
                    <SelectContent>
                      {suppliers.map((supplier) => (
                        <SelectItem key={supplier.id} value={supplier.id}>
                          {supplier.name} - {supplier.deliveryTime}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label>Add Items to Order</Label>
                  <Select
                    onValueChange={(value) => {
                      const item = inventory.find((i) => i.id === value)
                      if (item) addItemToOrder(item)
                    }}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select item to add" />
                    </SelectTrigger>
                    <SelectContent>
                      {inventory
                        .filter((item) => item.status === "Low Stock" || item.status === "Out of Stock")
                        .map((item) => (
                          <SelectItem key={item.id} value={item.id}>
                            {item.name} - Current: {item.currentStock} (Min: {item.minStock})
                          </SelectItem>
                        ))}
                    </SelectContent>
                  </Select>
                </div>

                {newOrder.items.length > 0 && (
                  <div className="space-y-2">
                    <Label>Order Items</Label>
                    <div className="border rounded-lg p-4 space-y-3">
                      {newOrder.items.map((item, index) => (
                        <div key={index} className="flex items-center gap-4">
                          <div className="flex-1">
                            <p className="text-sm font-medium">{item.itemName}</p>
                            <p className="text-xs text-muted-foreground">Unit Price: ${item.unitPrice}</p>
                          </div>
                          <div className="flex items-center gap-2">
                            <Label htmlFor={`quantity-${index}`} className="text-sm">
                              Qty:
                            </Label>
                            <Input
                              id={`quantity-${index}`}
                              type="number"
                              value={item.quantity}
                              onChange={(e) => updateOrderItemQuantity(index, Number.parseInt(e.target.value) || 0)}
                              className="w-20"
                              min="1"
                            />
                          </div>
                          <div className="text-sm font-medium">${(item.quantity * item.unitPrice).toFixed(2)}</div>
                          <Button variant="outline" size="sm" onClick={() => removeItemFromOrder(index)}>
                            Remove
                          </Button>
                        </div>
                      ))}
                      <div className="border-t pt-3 mt-3">
                        <div className="flex justify-between font-medium">
                          <span>Total Amount:</span>
                          <span>
                            ${newOrder.items.reduce((sum, item) => sum + item.quantity * item.unitPrice, 0).toFixed(2)}
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                <div className="space-y-2">
                  <Label htmlFor="orderNotes">Order Notes</Label>
                  <Textarea
                    id="orderNotes"
                    value={newOrder.notes}
                    onChange={(e) => setNewOrder({ ...newOrder, notes: e.target.value })}
                    placeholder="Enter order notes..."
                  />
                </div>
              </div>
              <div className="flex justify-end gap-2">
                <Button variant="outline" onClick={() => setIsCreatingOrder(false)}>
                  Cancel
                </Button>
                <Button
                  onClick={handleCreateOrder}
                  className="bg-primary hover:bg-primary/90"
                  disabled={!newOrder.supplierId || newOrder.items.length === 0}
                >
                  Create Order
                </Button>
              </div>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      <Tabs defaultValue="inventory" className="space-y-4">
        <TabsList>
          <TabsTrigger value="inventory">Inventory</TabsTrigger>
          <TabsTrigger value="orders">Purchase Orders</TabsTrigger>
          <TabsTrigger value="suppliers">Suppliers</TabsTrigger>
          <TabsTrigger value="reports">Reports</TabsTrigger>
        </TabsList>

        <TabsContent value="inventory" className="space-y-4">
          {/* Filters */}
          <div className="flex gap-4 flex-wrap">
            <Input
              placeholder="Search items by name, ID, or batch number..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="max-w-sm"
            />
            <Select value={filterCategory} onValueChange={setFilterCategory}>
              <SelectTrigger className="w-48">
                <SelectValue placeholder="Filter by category" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Categories</SelectItem>
                {categories.map((category) => (
                  <SelectItem key={category} value={category}>
                    {category}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Select value={filterStatus} onValueChange={setFilterStatus}>
              <SelectTrigger className="w-48">
                <SelectValue placeholder="Filter by status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Statuses</SelectItem>
                <SelectItem value="In Stock">In Stock</SelectItem>
                <SelectItem value="Low Stock">Low Stock</SelectItem>
                <SelectItem value="Out of Stock">Out of Stock</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Statistics Cards */}
          <div className="grid gap-4 md:grid-cols-4">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Total Items</CardTitle>
                <span className="text-2xl">📦</span>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{inventory.length}</div>
                <p className="text-xs text-muted-foreground">Inventory items</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Low Stock</CardTitle>
                <span className="text-2xl">⚠️</span>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-secondary">{getLowStockItems().length}</div>
                <p className="text-xs text-muted-foreground">Items need restocking</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Out of Stock</CardTitle>
                <span className="text-2xl">🚫</span>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-destructive">{getOutOfStockItems().length}</div>
                <p className="text-xs text-muted-foreground">Critical items</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Total Value</CardTitle>
                <span className="text-2xl">💰</span>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">${getTotalInventoryValue().toLocaleString()}</div>
                <p className="text-xs text-muted-foreground">Inventory value</p>
              </CardContent>
            </Card>
          </div>

          {/* Inventory List */}
          <div className="grid gap-4">
            {filteredInventory.map((item) => (
              <Card key={item.id}>
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <div>
                      <CardTitle className="flex items-center gap-2">
                        {item.name}
                        <Badge variant="secondary">{item.id}</Badge>
                        <Badge className={getStatusColor(item.status)}>{item.status}</Badge>
                      </CardTitle>
                      <CardDescription>
                        {item.category} • {item.supplier} • Location: {item.location}
                      </CardDescription>
                    </div>
                    <div className="text-right">
                      <p className="text-sm text-muted-foreground">Batch: {item.batchNumber}</p>
                      <p className="text-sm text-muted-foreground">Expires: {item.expiryDate}</p>
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="grid md:grid-cols-3 gap-4">
                    <div>
                      <p className="text-sm font-medium text-foreground mb-2">Stock Information</p>
                      <div className="space-y-1 text-sm">
                        <div className="flex justify-between">
                          <span>Current Stock:</span>
                          <span className="font-medium">{item.currentStock}</span>
                        </div>
                        <div className="flex justify-between">
                          <span>Min Stock:</span>
                          <span className="font-medium">{item.minStock}</span>
                        </div>
                        <div className="flex justify-between">
                          <span>Max Stock:</span>
                          <span className="font-medium">{item.maxStock}</span>
                        </div>
                        <div className="flex justify-between">
                          <span>Unit Price:</span>
                          <span className="font-medium">${item.unitPrice}</span>
                        </div>
                      </div>
                    </div>
                    <div>
                      <p className="text-sm font-medium text-foreground mb-2">Stock Level</p>
                      <div className="space-y-2">
                        <div className="flex items-center justify-between">
                          <span className="text-sm">Capacity</span>
                          <span className="text-sm">{getStockLevel(item)}%</span>
                        </div>
                        <Progress value={Number.parseFloat(getStockLevel(item))} />
                        <p className="text-xs text-muted-foreground">
                          {item.currentStock} / {item.maxStock} units
                        </p>
                      </div>
                    </div>
                    <div>
                      <p className="text-sm font-medium text-foreground mb-2">Actions</p>
                      <div className="space-y-2">
                        <div className="flex items-center gap-2">
                          <Label htmlFor={`stock-${item.id}`} className="text-sm">
                            Update Stock:
                          </Label>
                          <Input
                            id={`stock-${item.id}`}
                            type="number"
                            defaultValue={item.currentStock}
                            className="w-20 h-8"
                            onBlur={(e) => updateStock(item.id, Number.parseInt(e.target.value) || 0)}
                          />
                        </div>
                        <div className="flex gap-1">
                          <Button variant="outline" size="sm">
                            Edit
                          </Button>
                          <Button variant="outline" size="sm">
                            History
                          </Button>
                        </div>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="orders" className="space-y-4">
          <div className="grid gap-4">
            {orders.map((order) => (
              <Card key={order.id}>
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <div>
                      <CardTitle className="flex items-center gap-2">
                        Order {order.id}
                        <Badge className={getOrderStatusColor(order.status)}>{order.status}</Badge>
                      </CardTitle>
                      <CardDescription>
                        Supplier: {order.supplierName} • Total: ${order.totalAmount}
                      </CardDescription>
                    </div>
                    <div className="text-right">
                      <p className="text-sm text-muted-foreground">Ordered: {order.orderDate}</p>
                      <p className="text-sm text-muted-foreground">Expected: {order.expectedDelivery}</p>
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="space-y-2">
                    <p className="text-sm font-medium text-foreground">Order Items</p>
                    {order.items.map((item, index) => (
                      <div key={index} className="flex justify-between text-sm">
                        <span>
                          {item.itemName} x {item.quantity}
                        </span>
                        <span>${(item.quantity * item.unitPrice).toFixed(2)}</span>
                      </div>
                    ))}
                    {order.notes && (
                      <div className="mt-3">
                        <p className="text-sm font-medium text-foreground">Notes</p>
                        <p className="text-sm text-muted-foreground">{order.notes}</p>
                      </div>
                    )}
                  </div>
                  <div className="flex gap-2 mt-4">
                    <Button variant="outline" size="sm">
                      View Details
                    </Button>
                    <Button variant="outline" size="sm">
                      Track Order
                    </Button>
                    <Button variant="outline" size="sm">
                      Print PO
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="suppliers" className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {suppliers.map((supplier) => (
              <Card key={supplier.id}>
                <CardHeader>
                  <CardTitle>{supplier.name}</CardTitle>
                  <CardDescription>Contact: {supplier.contact}</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span>Phone:</span>
                      <span>{supplier.phone}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Email:</span>
                      <span>{supplier.email}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Rating:</span>
                      <span>{supplier.rating}/5.0</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Delivery:</span>
                      <span>{supplier.deliveryTime}</span>
                    </div>
                  </div>
                  <div className="flex gap-2 mt-4">
                    <Button variant="outline" size="sm">
                      Contact
                    </Button>
                    <Button variant="outline" size="sm">
                      View Orders
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="reports" className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle>Inventory Summary</CardTitle>
                <CardDescription>Current inventory status overview</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex justify-between items-center">
                    <span>Total Items</span>
                    <span className="font-bold">{inventory.length}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span>In Stock</span>
                    <span className="font-bold text-primary">
                      {inventory.filter((i) => i.status === "In Stock").length}
                    </span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span>Low Stock</span>
                    <span className="font-bold text-secondary">{getLowStockItems().length}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span>Out of Stock</span>
                    <span className="font-bold text-destructive">{getOutOfStockItems().length}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span>Total Value</span>
                    <span className="font-bold">${getTotalInventoryValue().toLocaleString()}</span>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Category Breakdown</CardTitle>
                <CardDescription>Items by category</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {categories.map((category) => {
                    const categoryItems = inventory.filter((item) => item.category === category)
                    const categoryValue = categoryItems.reduce(
                      (sum, item) => sum + item.currentStock * item.unitPrice,
                      0,
                    )

                    return (
                      <div key={category} className="flex justify-between items-center">
                        <span>{category}</span>
                        <div className="text-right">
                          <span className="font-bold">{categoryItems.length} items</span>
                          <span className="text-sm text-muted-foreground ml-2">${categoryValue.toLocaleString()}</span>
                        </div>
                      </div>
                    )
                  })}
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>

      {filteredInventory.length === 0 && (
        <Card>
          <CardContent className="text-center py-8">
            <p className="text-muted-foreground">No inventory items found matching your search criteria.</p>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
