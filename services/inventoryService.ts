import { api } from './api'

export interface InventoryItem {
  _id: string
  itemId: string
  itemName: string
  category: 'MEDICINE' | 'LAB_SUPPLY' | 'EQUIPMENT' | 'OTHER'
  quantity: number
  minStockLevel: number
  maxStockLevel: number
  unitPrice: number
  supplier: string
  expiryDate: string
  branchId: string
  lastUpdated: string
  createdAt: string
  updatedAt: string
  isLowStock?: boolean
  isExpiringSoon?: boolean
  stockValue?: number
  daysToExpiry?: number
}

export interface InventoryParams {
  page?: number
  limit?: number
  search?: string
  category?: 'MEDICINE' | 'LAB_SUPPLY' | 'EQUIPMENT' | 'OTHER'
  lowStock?: 'true' | 'false'
  expiring?: 'true' | 'false'
  branchId?: string
}

export interface PaginatedInventoryResponse {
  success: boolean
  data: InventoryItem[]
  pagination: {
    total: number
    page: number
    limit: number
    totalPages: number
    hasNextPage: boolean
    hasPrevPage: boolean
  }
  message: string
}

export interface AddInventoryItemData {
  itemName: string
  category: 'MEDICINE' | 'LAB_SUPPLY' | 'EQUIPMENT' | 'OTHER'
  quantity: number
  minStockLevel: number
  maxStockLevel: number
  unitPrice: number
  supplier: string
  expiryDate: string
  branchId?: string
}

export interface UpdateInventoryItemData {
  itemName?: string
  quantity?: number
  minStockLevel?: number
  maxStockLevel?: number
  unitPrice?: number
  supplier?: string
  expiryDate?: string
}

export interface StockAlerts {
  alerts: {
    lowStock: Array<{
      _id: string
      itemName: string
      quantity: number
      minStockLevel: number
      alertType: string
      severity: string
      message: string
    }>
    expiring: Array<{
      _id: string
      itemName: string
      expiryDate: string
      alertType: string
      severity: string
      daysToExpiry: number
      message: string
    }>
    expired: Array<{
      _id: string
      itemName: string
      expiryDate: string
      alertType: string
      severity: string
      daysSinceExpiry: number
      message: string
    }>
  }
  summary: {
    totalAlerts: number
    criticalAlerts: number
    warningAlerts: number
  }
}

export interface InventoryReport {
  summary: {
    totalItems: number
    totalValue: number
    lowStockItems: number
    lowStockPercentage: string
  }
  categoryBreakdown: Array<{
    _id: string
    totalItems: number
    totalValue: number
    lowStockItems: number
  }>
  topSuppliers: Array<{
    _id: string
    itemsSupplied: number
    totalValue: number
  }>
  generatedAt: string
  reportPeriod: {
    startDate: string
    endDate: string
  }
}

export const INVENTORY_CATEGORIES = [
  { value: 'MEDICINE', label: 'Medicine' },
  { value: 'LAB_SUPPLY', label: 'Lab Supply' },
  { value: 'EQUIPMENT', label: 'Equipment' },
  { value: 'OTHER', label: 'Other' }
] as const

export const inventoryService = {
  // Get inventory items with filters
  getItems: async (params: InventoryParams = {}): Promise<PaginatedInventoryResponse> => {
    // Filter out undefined values and convert to strings
    const filteredParams: Record<string, string> = {}
    Object.entries(params).forEach(([key, value]) => {
      if (value !== undefined && value !== null) {
        filteredParams[key] = String(value)
      }
    })
    
    const queryString = new URLSearchParams(filteredParams).toString()
    const response = await api.get(`/api/inventory/items?${queryString}`)
    return response.data
  },

  // Add new inventory item
  addItem: async (itemData: AddInventoryItemData): Promise<{ success: boolean; data: InventoryItem; message: string }> => {
    const response = await api.post('/api/inventory/items', itemData)
    return response.data
  },

  // Update inventory item
  updateItem: async (itemId: string, updateData: UpdateInventoryItemData): Promise<{ success: boolean; data: InventoryItem; message: string }> => {
    const response = await api.put(`/api/inventory/items/${itemId}`, updateData)
    return response.data
  },

  // Delete inventory item
  deleteItem: async (itemId: string): Promise<{ success: boolean; data: null; message: string }> => {
    const response = await api.delete(`/api/inventory/items/${itemId}`)
    return response.data
  },

  // Get stock alerts
  getAlerts: async (): Promise<{ success: boolean; data: StockAlerts; message: string }> => {
    const response = await api.get('/api/inventory/alerts')
    return response.data
  },

  // Send low stock alerts
  sendAlerts: async (): Promise<{ success: boolean; data: { itemsAlerted: number; staffNotified: number }; message: string }> => {
    const response = await api.post('/api/inventory/alerts/send')
    return response.data
  },

  // Get inventory report
  getReport: async (params: { startDate?: string; endDate?: string } = {}): Promise<{ success: boolean; data: InventoryReport; message: string }> => {
    // Filter out undefined values and convert to strings
    const filteredParams: Record<string, string> = {}
    Object.entries(params).forEach(([key, value]) => {
      if (value !== undefined && value !== null) {
        filteredParams[key] = String(value)
      }
    })
    
    const queryString = new URLSearchParams(filteredParams).toString()
    const response = await api.get(`/api/inventory/reports?${queryString}`)
    return response.data
  }
}