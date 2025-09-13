"use client"

import { useState, useEffect } from "react"
import { useDispatch, useSelector } from 'react-redux'
import type { RootState, AppDispatch } from '@/store'
import {
  fetchInventoryItemsAsync,
  addInventoryItemAsync,
  updateInventoryItemAsync,
  fetchStockAlertsAsync,
  fetchStockAlertsByBranchAsync,
  sendStockAlertsAsync,
  sendStockAlertsByBranchAsync,
  fetchInventoryReportAsync,
  fetchInventoryReportByBranchAsync,
  setSearchFilter,
  setCategoryFilter,
  setStatusFilter,
  setPage,
  clearError,
  openEditDialog,
  closeEditDialog
} from '@/store/slices/inventorySlice'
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
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Progress } from "@/components/ui/progress"
import { INVENTORY_CATEGORIES, inventoryService } from "@/services/inventoryService"

interface InventoryManagementProps {
  user: any
}

interface LocalInventoryItem {
  id: string
  _id?: string
  itemId?: string
  name: string
  itemName?: string
  category: string
  currentStock: number
  quantity?: number
  minStock: number
  minStockLevel?: number
  maxStock: number
  maxStockLevel?: number
  unitPrice: number
  supplier: string
  location?: string
  expiryDate: string
  batchNumber?: string
  lastRestocked?: string
  lastUpdated?: string
  createdAt?: string
  updatedAt?: string
  branchId?: string
  status: string
}


export function InventoryManagement({ user }: InventoryManagementProps) {
  const dispatch = useDispatch<AppDispatch>()
  const { 
    items: inventory, 
    alerts, 
    report, 
    pagination, 
    filters, 
    dialogs,
    isLoading, 
    isAddingItem, 
    isSendingAlerts, 
    error 
  } = useSelector((state: RootState) => state.inventory)
  
  // Get current user from Redux (fallback to props)
  const currentUser = useSelector((state: RootState) => state.auth.user) || user
  const selectedBranch = useSelector((state: RootState) => state.auth.selectedBranch)
  
  // Helper function to check if user is admin (case-insensitive)
  const isAdmin = () => {
    return currentUser?.role?.toLowerCase() === 'admin'
  }
  
  // Branch names mapping
  const branchNames = {
    downtown: "Downtown Medical Center",
    uptown: "Uptown Health Clinic",
    westside: "Westside Community Hospital",
    eastside: "Eastside Medical Plaza",
  }
  
  // Get the display name for the current branch
  const getCurrentBranchName = () => {
    const branchId = selectedBranch || currentUser?.branchId || currentUser?.branch || user?.branchId || user?.branch
    console.log('getCurrentBranchName debug:', {
      selectedBranch,
      currentUserBranchId: currentUser?.branchId,
      currentUserBranch: currentUser?.branch,
      userBranchId: user?.branchId,
      userBranch: user?.branch,
      finalBranchId: branchId,
      branchNames,
      result: branchId && branchNames[branchId as keyof typeof branchNames] ? branchNames[branchId as keyof typeof branchNames] : 'Current Branch'
    })
    if (branchId && branchNames[branchId as keyof typeof branchNames]) {
      return branchNames[branchId as keyof typeof branchNames]
    }
    return 'Current Branch'
  }

  // Local state for forms and UI only

  const [newItem, setNewItem] = useState({
    name: "",
    category: "" as 'MEDICINE' | 'LAB_SUPPLY' | 'EQUIPMENT' | 'OTHER' | '',
    currentStock: "",
    minStock: "",
    maxStock: "",
    unitPrice: "",
    supplier: "",
    location: "",
    expiryDate: "",
    batchNumber: "",
    branchId: "",
  })

  const [isAddingItemDialog, setIsAddingItemDialog] = useState(false)
  const [editItem, setEditItem] = useState({
    name: "",
    quantity: "",
    minStockLevel: "",
    maxStockLevel: "",
    unitPrice: "",
    supplier: "",
    expiryDate: "",
  })

  const categories = INVENTORY_CATEGORIES.map(cat => cat.label)

  // Helper functions
  const getCategoryLabel = (category: string) => {
    const cat = INVENTORY_CATEGORIES.find(c => c.value === category)
    return cat ? cat.label : category
  }

  const getCategoryValue = (label: string) => {
    const cat = INVENTORY_CATEGORIES.find(c => c.label === label)
    return cat ? cat.value : 'OTHER' as any
  }

  const getItemStatus = (quantity: number, minStock: number) => {
    if (quantity === 0) return "Out of Stock"
    if (quantity <= minStock) return "Low Stock"
    return "In Stock"
  }

  // Convert Redux items to local format for compatibility
  console.log('selectedBranch from Redux:', selectedBranch)
  console.log('Raw inventory items from API:', inventory.length)

  const convertedInventory: LocalInventoryItem[] = inventory.map(item => ({
    id: item._id,
    _id: item._id,
    itemId: item.itemId,
    name: item.itemName,
    itemName: item.itemName,
    category: getCategoryLabel(item.category),
    currentStock: item.quantity,
    quantity: item.quantity,
    minStock: item.minStockLevel,
    minStockLevel: item.minStockLevel,
    maxStock: item.maxStockLevel,
    maxStockLevel: item.maxStockLevel,
    unitPrice: item.unitPrice,
    supplier: item.supplier,
    location: "Storage Room A", // Default location
    expiryDate: item.expiryDate.split('T')[0],
    batchNumber: item.itemId,
    lastRestocked: item.lastUpdated?.split('T')[0] || new Date().toISOString().split('T')[0],
    lastUpdated: item.lastUpdated,
    createdAt: item.createdAt,
    updatedAt: item.updatedAt,
    branchId: item.branchId,
    status: getItemStatus(item.quantity, item.minStockLevel),
  }))

  // Event handlers
  const handleSendAlerts = async () => {
    try {
      if (selectedBranch) {
        await dispatch(sendStockAlertsByBranchAsync(selectedBranch)).unwrap()
      } else {
        await dispatch(sendStockAlertsAsync()).unwrap()
      }
      // Optionally show success message
    } catch (error) {
      console.error('Failed to send alerts:', error)
    }
  }
  
  const handleSearchChange = (value: string) => {
    dispatch(setSearchFilter(value))
  }
  
  const handleCategoryChange = (value: string) => {
    dispatch(setCategoryFilter(value))
  }
  
  const handleStatusChange = (value: string) => {
    dispatch(setStatusFilter(value))
  }

  
  const handlePageChange = (page: number) => {
    dispatch(setPage(page))
  }

  // Helper function to refresh inventory data with branch support
  const refreshInventoryData = () => {
    const params: any = {
      page: pagination.page,
      limit: pagination.limit,
    }
    
    if (filters.search) {
      params.search = filters.search
    }
    if (filters.category !== 'all') {
      params.category = getCategoryValue(filters.category)
    }
    if (filters.status === 'Low Stock') {
      params.lowStock = 'true'
    }
    
    // Add branchId from selectedBranch state
    if (selectedBranch) {
      params.branchId = selectedBranch
    }
    
    console.log('Refresh API call params with selectedBranch:', params, 'selectedBranch:', selectedBranch)
    dispatch(fetchInventoryItemsAsync(params))
  }

  // Load data on component mount and when filters change
  useEffect(() => {
    const loadData = async () => {
      // Build params for inventory items
      const params: any = {
        page: pagination.page,
        limit: pagination.limit,
      }
      
      // Only add optional parameters if they have values
      if (filters.search) {
        params.search = filters.search
      }
      if (filters.category !== 'all') {
        params.category = getCategoryValue(filters.category)
      }
      if (filters.status === 'Low Stock') {
        params.lowStock = 'true'
      }
      
      // Add branchId from selectedBranch state
      if (selectedBranch) {
        params.branchId = selectedBranch
      }
      
      console.log('API call params with selectedBranch:', params, 'selectedBranch:', selectedBranch)
      dispatch(fetchInventoryItemsAsync(params))
    }

    // Load alerts and report (alerts only for admin users)
    if (selectedBranch) {
      // Load branch-specific alerts and report when branch is selected
      if (isAdmin()) {
        dispatch(fetchStockAlertsByBranchAsync(selectedBranch))
      }
      dispatch(fetchInventoryReportByBranchAsync({ branchId: selectedBranch }))
    } else {
      // Load general alerts and report when no specific branch is selected
      if (isAdmin()) {
        dispatch(fetchStockAlertsAsync())
      }
      dispatch(fetchInventoryReportAsync())
    }

    loadData()

    // Cleanup function
    return () => {
      if (pagination.page === 1 && !filters.search) {
        dispatch(clearError())
      }
    }
  }, [dispatch, pagination.page, pagination.limit, filters, selectedBranch])

  // Populate edit form when dialog opens
  useEffect(() => {
    if (dialogs.isEditingItem && dialogs.selectedItem) {
      const item = dialogs.selectedItem
      setEditItem({
        name: item.itemName,
        quantity: item.quantity.toString(),
        minStockLevel: item.minStockLevel.toString(),
        maxStockLevel: item.maxStockLevel.toString(),
        unitPrice: item.unitPrice.toString(),
        supplier: item.supplier,
        expiryDate: item.expiryDate.split('T')[0],
      })
    }
  }, [dialogs.isEditingItem, dialogs.selectedItem])


  const handleAddItem = async () => {
    try {
      const branchId = selectedBranch || newItem.branchId
      console.log('Adding item with branchId:', branchId, 'selectedBranch:', selectedBranch)
      
      const itemData = {
        itemName: newItem.name,
        category: getCategoryValue(newItem.category),
        quantity: parseInt(newItem.currentStock) || 0,
        minStockLevel: parseInt(newItem.minStock) || 0,
        maxStockLevel: parseInt(newItem.maxStock) || 0,
        unitPrice: parseFloat(newItem.unitPrice) || 0,
        supplier: newItem.supplier,
        expiryDate: newItem.expiryDate,
        branchId: branchId,
      }

      await dispatch(addInventoryItemAsync(itemData)).unwrap()
      
      // Reset form and close dialog on success
      setNewItem({
        name: "",
        category: "" as any,
        currentStock: "",
        minStock: "",
        maxStock: "",
        unitPrice: "",
        supplier: "",
        location: "",
        expiryDate: "",
        batchNumber: "",
        branchId: selectedBranch || "",
      })
      setIsAddingItemDialog(false)
      
      // Refresh the list with branch ID
      refreshInventoryData()
    } catch (error) {
      console.error('Failed to add item:', error)
    }
  }


  const updateStock = async (itemId: string, newStock: number) => {
    try {
      await dispatch(updateInventoryItemAsync({ 
        itemId, 
        updateData: { quantity: newStock } 
      })).unwrap()
      
      // Refresh the list to get updated data
      refreshInventoryData()
    } catch (error) {
      console.error('Failed to update stock:', error)
    }
  }

  const handleEditItem = (item: LocalInventoryItem) => {
    // Convert back to InventoryItem format for Redux
    const inventoryItem = inventory.find(inv => inv._id === item._id || inv._id === item.id)
    if (inventoryItem) {
      dispatch(openEditDialog(inventoryItem))
    }
  }


  const handleSubmitEdit = async () => {
    if (!dialogs.selectedItem) return
    
    try {
      await dispatch(updateInventoryItemAsync({
        itemId: dialogs.selectedItem._id,
        updateData: {
          itemName: editItem.name,
          quantity: parseInt(editItem.quantity) || 0,
          minStockLevel: parseInt(editItem.minStockLevel) || 0,
          maxStockLevel: parseInt(editItem.maxStockLevel) || 0,
          unitPrice: parseFloat(editItem.unitPrice) || 0,
          supplier: editItem.supplier,
          expiryDate: editItem.expiryDate,
        }
      })).unwrap()
      
      dispatch(closeEditDialog())
      
      // Refresh the list to get updated data
      refreshInventoryData()
    } catch (error) {
      console.error('Failed to update item:', error)
    }
  }

  const filteredInventory = convertedInventory.filter((item) => {
    const matchesSearch = filters.search === '' ||
      item.name.toLowerCase().includes(filters.search.toLowerCase()) ||
      item.id.toLowerCase().includes(filters.search.toLowerCase()) ||
      (item.batchNumber || '').toLowerCase().includes(filters.search.toLowerCase())

    const matchesCategory = filters.category === "all" || item.category === filters.category
    const matchesStatus = filters.status === "all" || item.status === filters.status

    return matchesSearch && matchesCategory && matchesStatus
  })

  console.log('Filtered inventory after UI filters:', filteredInventory.length)
  console.log('Filter conditions:', { search: filters.search, category: filters.category, status: filters.status })

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "In Stock":
        return {
          variant: "default" as const,
          className: "bg-green-100 text-green-800 border-green-200 hover:bg-green-100",
          icon: "✓"
        }
      case "Low Stock":
        return {
          variant: "secondary" as const,
          className: "bg-orange-100 text-orange-800 border-orange-200 hover:bg-orange-100",
          icon: "⚠"
        }
      case "Out of Stock":
        return {
          variant: "destructive" as const,
          className: "bg-red-100 text-red-800 border-red-200 hover:bg-red-100",
          icon: "✗"
        }
      case "Expired":
        return {
          variant: "secondary" as const,
          className: "bg-gray-100 text-gray-800 border-gray-200 hover:bg-gray-100",
          icon: "⏰"
        }
      default:
        return {
          variant: "secondary" as const,
          className: "bg-gray-100 text-gray-800 border-gray-200 hover:bg-gray-100",
          icon: "?"
        }
    }
  }


  const getStockLevel = (item: LocalInventoryItem) => {
    return ((item.currentStock / item.maxStock) * 100).toFixed(1)
  }

  const getLowStockItems = () => {
    return filteredInventory.filter((item) => item.currentStock <= item.minStock)
  }

  const getOutOfStockItems = () => {
    return filteredInventory.filter((item) => item.currentStock === 0)
  }

  const getTotalInventoryValue = () => {
    return filteredInventory.reduce((sum, item) => sum + item.currentStock * item.unitPrice, 0)
  }

  if (isLoading && convertedInventory.length === 0) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-center">
          <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-primary"></div>
          <p className="mt-4 text-muted-foreground">Loading inventory...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {error && (
        <div className="bg-destructive/10 border border-destructive/20 rounded-md p-4">
          <p className="text-destructive text-sm">{error}</p>
        </div>
      )}

      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-foreground">Inventory Management</h2>
          <p className="text-muted-foreground">Manage medical supplies, equipment, and stock levels</p>
        </div>
        <div className="flex gap-2">
          {isAdmin() && (
            <Button 
              variant="outline" 
              onClick={handleSendAlerts}
              disabled={isSendingAlerts}
            >
              {isSendingAlerts ? 'Sending...' : 'Send Alerts'}
            </Button>
          )}
          
          <Dialog open={isAddingItemDialog} onOpenChange={setIsAddingItemDialog}>
            <DialogTrigger asChild>
              <Button className="bg-primary hover:bg-primary/90">Add Item</Button>
            </DialogTrigger>
            <DialogContent className="max-w-2xl">
              <DialogHeader>
                <DialogTitle className="flex items-center gap-2">
                  Add New Inventory Item
                  <div className={`ml-auto px-3 py-1 rounded-full ${
                    selectedBranch 
                      ? 'bg-blue-100 border border-blue-300' 
                      : 'bg-orange-100 border border-orange-300'
                  }`}>
                    <span className={`text-xs font-medium ${
                      selectedBranch ? 'text-blue-800' : 'text-orange-800'
                    }`}>
                      Branch: {selectedBranch ? selectedBranch.slice(-6) : 'Not Selected'}
                    </span>
                  </div>
                </DialogTitle>
                <DialogDescription>
                  {selectedBranch 
                    ? 'Add a new item to the inventory system for the current branch'
                    : 'Please select a branch first to add inventory items'
                  }
                </DialogDescription>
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
                    <Select onValueChange={(value) => setNewItem({ ...newItem, category: getCategoryValue(value) })}>
                      <SelectTrigger>
                        <SelectValue placeholder="Select category" />
                      </SelectTrigger>
                      <SelectContent>
                        {INVENTORY_CATEGORIES.map((category) => (
                          <SelectItem key={category.value} value={category.label}>
                            {category.label}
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
                    <Label htmlFor="unitPrice">Unit Price (₹)</Label>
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
                    <Input
                      id="supplier"
                      value={newItem.supplier}
                      onChange={(e) => setNewItem({ ...newItem, supplier: e.target.value })}
                      placeholder="Enter supplier name"
                    />
                  </div>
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
              <div className="flex justify-end gap-2">
                <Button variant="outline" onClick={() => setIsAddingItemDialog(false)}>
                  Cancel
                </Button>
                <Button
                  onClick={handleAddItem}
                  className="bg-primary hover:bg-primary/90"
                  disabled={!newItem.name || !newItem.category || !newItem.currentStock || isAddingItem}
                >
                  {isAddingItem ? 'Adding...' : 'Add Item'}
                </Button>
              </div>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      <Tabs defaultValue="inventory" className="space-y-4">
        <TabsList>
          <TabsTrigger value="inventory">Inventory</TabsTrigger>
          <TabsTrigger value="reports">Reports</TabsTrigger>
          {alerts && isAdmin() && <TabsTrigger value="alerts">Alerts</TabsTrigger>}
        </TabsList>

        <TabsContent value="inventory" className="space-y-4">
          {/* Filters */}
          <div className="flex gap-4 flex-wrap">
            <Input
              placeholder="Search items by name, ID, or batch number..."
              value={filters.search}
              onChange={(e) => handleSearchChange(e.target.value)}
              className="max-w-sm"
            />
            <Select value={filters.category} onValueChange={handleCategoryChange}>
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
            <Select value={filters.status} onValueChange={handleStatusChange}>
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
                <div className="text-2xl font-bold">{filteredInventory.length}</div>
                <p className="text-xs text-muted-foreground">Inventory items</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Low Stock</CardTitle>
                <span className="text-2xl">⚠️</span>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-secondary">
                  {getLowStockItems().length}
                </div>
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
                <div className="text-2xl font-bold">
                  ₹{getTotalInventoryValue().toLocaleString()}
                </div>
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
                        <Badge 
                          variant={getStatusBadge(item.status).variant}
                          className={getStatusBadge(item.status).className}
                        >
                          <span className="mr-1">{getStatusBadge(item.status).icon}</span>
                          {item.status}
                        </Badge>
                      </CardTitle>
                      <CardDescription>
                        {item.category} • {item.supplier}
                      </CardDescription>
                    </div>
                    <div className="text-right">
                      <p className="text-sm text-muted-foreground">Expires: {item.expiryDate}</p>
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    {/* Stock Information */}
                    <div className="grid grid-cols-3 gap-4 text-sm">
                      <div>
                        <p className="text-muted-foreground">Current Stock</p>
                        <p className="font-semibold text-lg">{item.currentStock} units</p>
                      </div>
                      <div>
                        <p className="text-muted-foreground">Min Required</p>
                        <p className="font-medium">{item.minStock} units</p>
                      </div>
                      <div>
                        <p className="text-muted-foreground">Max Capacity</p>
                        <p className="font-medium">{item.maxStock} units</p>
                      </div>
                    </div>

                    {/* Price and Actions */}
                    <div className="flex items-center justify-between pt-2 border-t">
                      <div>
                        <p className="text-muted-foreground text-sm">Unit Price</p>
                        <p className="font-semibold">₹{item.unitPrice}</p>
                      </div>
                      <Button 
                        variant="outline" 
                        size="sm"
                        onClick={() => handleEditItem(item)}
                      >
                        Edit
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>

          {/* Pagination */}
          {pagination.totalPages > 1 && (
            <div className="flex items-center justify-between">
              <div className="text-sm text-muted-foreground">
                Showing {((pagination.page - 1) * pagination.limit) + 1} to {Math.min(pagination.page * pagination.limit, pagination.total)} of {pagination.total} items
              </div>
              <div className="flex gap-2">
                <Button 
                  variant="outline" 
                  size="sm"
                  disabled={!pagination.hasPrevPage}
                  onClick={() => handlePageChange(pagination.page - 1)}
                >
                  Previous
                </Button>
                <Button 
                  variant="outline" 
                  size="sm"
                  disabled={!pagination.hasNextPage}
                  onClick={() => handlePageChange(pagination.page + 1)}
                >
                  Next
                </Button>
              </div>
            </div>
          )}
        </TabsContent>


        {alerts && isAdmin() && (
          <TabsContent value="alerts" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>Alert Summary</CardTitle>
                <CardDescription>Current inventory alerts overview</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-3 gap-4">
                  <div className="text-center">
                    <div className="text-2xl font-bold">{alerts.summary.totalAlerts}</div>
                    <p className="text-xs text-muted-foreground">Total Alerts</p>
                  </div>
                  <div className="text-center">
                    <div className="text-2xl font-bold text-destructive">{alerts.summary.criticalAlerts}</div>
                    <p className="text-xs text-muted-foreground">Critical</p>
                  </div>
                  <div className="text-center">
                    <div className="text-2xl font-bold text-secondary">{alerts.summary.warningAlerts}</div>
                    <p className="text-xs text-muted-foreground">Warning</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            {alerts.alerts.lowStock.length > 0 && (
              <Card>
                <CardHeader>
                  <CardTitle>Low Stock Items</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-2">
                    {alerts.alerts.lowStock.map((alert, index) => (
                      <div key={index} className="flex items-center justify-between p-2 border rounded">
                        <div>
                          <p className="font-medium">{alert.itemName}</p>
                          <p className="text-sm text-muted-foreground">{alert.message}</p>
                        </div>
                        <Badge variant="secondary">{alert.quantity} remaining</Badge>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            )}

            {alerts.alerts.expiring.length > 0 && (
              <Card>
                <CardHeader>
                  <CardTitle>Expiring Items</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-2">
                    {alerts.alerts.expiring.map((alert, index) => (
                      <div key={index} className="flex items-center justify-between p-2 border rounded">
                        <div>
                          <p className="font-medium">{alert.itemName}</p>
                          <p className="text-sm text-muted-foreground">{alert.message}</p>
                        </div>
                        <Badge variant="secondary">{alert.daysToExpiry} days</Badge>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            )}

            {alerts.alerts.expired.length > 0 && (
              <Card>
                <CardHeader>
                  <CardTitle>Expired Items</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-2">
                    {alerts.alerts.expired.map((alert, index) => (
                      <div key={index} className="flex items-center justify-between p-2 border rounded">
                        <div>
                          <p className="font-medium">{alert.itemName}</p>
                          <p className="text-sm text-muted-foreground">{alert.message}</p>
                        </div>
                        <Badge variant="destructive">Expired {alert.daysSinceExpiry} days ago</Badge>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            )}
          </TabsContent>
        )}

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
                    <span className="font-bold">{filteredInventory.length}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span>In Stock</span>
                    <span className="font-bold text-primary">
                      {filteredInventory.filter((i) => i.status === "In Stock").length}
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
                    <span className="font-bold">
                      ₹{getTotalInventoryValue().toLocaleString()}
                    </span>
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
                  {categories.map((category: string) => {
                    const categoryItems = filteredInventory.filter((item: LocalInventoryItem) => item.category === category)
                    const categoryValue = categoryItems.reduce(
                      (sum: number, item: LocalInventoryItem) => sum + item.currentStock * item.unitPrice,
                      0,
                    )
                    // Only show categories that have items
                    if (categoryItems.length === 0) return null
                    
                    return (
                      <div key={category} className="flex justify-between items-center">
                        <span>{category}</span>
                        <div className="text-right">
                          <span className="font-bold">{categoryItems.length} items</span>
                          <span className="text-sm text-muted-foreground ml-2">
                            ₹{categoryValue.toLocaleString()}
                          </span>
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

      {filteredInventory.length === 0 && !isLoading && (
        <Card>
          <CardContent className="text-center py-8">
            <p className="text-muted-foreground">No inventory items found matching your search criteria.</p>
          </CardContent>
        </Card>
      )}

      {/* Edit Item Dialog */}
      <Dialog open={dialogs.isEditingItem} onOpenChange={(open) => !open && dispatch(closeEditDialog())}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Edit Item</DialogTitle>
            <DialogDescription>
              Update the inventory item details.
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="edit-name" className="text-right">
                Name
              </Label>
              <Input
                id="edit-name"
                value={editItem.name}
                onChange={(e) => setEditItem({ ...editItem, name: e.target.value })}
                className="col-span-3"
              />
            </div>
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="edit-quantity" className="text-right">
                Quantity
              </Label>
              <Input
                id="edit-quantity"
                type="number"
                value={editItem.quantity}
                onChange={(e) => setEditItem({ ...editItem, quantity: e.target.value })}
                className="col-span-3"
              />
            </div>
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="edit-min-stock" className="text-right">
                Min Stock
              </Label>
              <Input
                id="edit-min-stock"
                type="number"
                value={editItem.minStockLevel}
                onChange={(e) => setEditItem({ ...editItem, minStockLevel: e.target.value })}
                className="col-span-3"
              />
            </div>
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="edit-max-stock" className="text-right">
                Max Stock
              </Label>
              <Input
                id="edit-max-stock"
                type="number"
                value={editItem.maxStockLevel}
                onChange={(e) => setEditItem({ ...editItem, maxStockLevel: e.target.value })}
                className="col-span-3"
              />
            </div>
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="edit-unit-price" className="text-right">
                Unit Price (₹)
              </Label>
              <Input
                id="edit-unit-price"
                type="number"
                step="0.01"
                value={editItem.unitPrice}
                onChange={(e) => setEditItem({ ...editItem, unitPrice: e.target.value })}
                className="col-span-3"
              />
            </div>
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="edit-supplier" className="text-right">
                Supplier
              </Label>
              <Input
                id="edit-supplier"
                value={editItem.supplier}
                onChange={(e) => setEditItem({ ...editItem, supplier: e.target.value })}
                className="col-span-3"
              />
            </div>
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="edit-expiry" className="text-right">
                Expiry Date
              </Label>
              <Input
                id="edit-expiry"
                type="date"
                value={editItem.expiryDate}
                onChange={(e) => setEditItem({ ...editItem, expiryDate: e.target.value })}
                className="col-span-3"
              />
            </div>
          </div>
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => dispatch(closeEditDialog())}>
              Cancel
            </Button>
            <Button onClick={handleSubmitEdit}>
              Save Changes
            </Button>
          </div>
        </DialogContent>
      </Dialog>

    </div>
  )
}