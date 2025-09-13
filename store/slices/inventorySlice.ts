import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit'
import { 
  inventoryService, 
  type InventoryItem, 
  type InventoryParams, 
  type AddInventoryItemData, 
  type UpdateInventoryItemData,
  type StockAlerts,
  type InventoryReport
} from '../../services/inventoryService'

export interface InventoryState {
  items: InventoryItem[]
  alerts: StockAlerts | null
  report: InventoryReport | null
  pagination: {
    total: number
    page: number
    limit: number
    totalPages: number
    hasNextPage: boolean
    hasPrevPage: boolean
  }
  filters: {
    search: string
    category: string
    status: string
  }
  dialogs: {
    isEditingItem: boolean
    selectedItem: InventoryItem | null
  }
  isLoading: boolean
  isAddingItem: boolean
  isUpdatingItem: boolean
  isDeletingItem: boolean
  isSendingAlerts: boolean
  error: string | null
}

const initialState: InventoryState = {
  items: [],
  alerts: null,
  report: null,
  pagination: {
    total: 0,
    page: 1,
    limit: 10,
    totalPages: 1,
    hasNextPage: false,
    hasPrevPage: false
  },
  filters: {
    search: '',
    category: 'all',
    status: 'all'
  },
  dialogs: {
    isEditingItem: false,
    selectedItem: null
  },
  isLoading: false,
  isAddingItem: false,
  isUpdatingItem: false,
  isDeletingItem: false,
  isSendingAlerts: false,
  error: null,
}

// Async thunks
export const fetchInventoryItemsAsync = createAsyncThunk<
  { items: InventoryItem[], pagination: any },
  InventoryParams | undefined,
  { rejectValue: string }
>('inventory/fetchItems', async (params = {}, { rejectWithValue }) => {
  try {
    console.log('Fetching inventory items with params:', params)
    const response = await inventoryService.getItems(params)
    
    if (response.success) {
      return {
        items: response.data,
        pagination: response.pagination
      }
    } else {
      return rejectWithValue(response.message)
    }
  } catch (error: any) {
    console.error('Fetch inventory items error:', error)
    const errorMessage = error.response?.data?.message || error.message || 'Failed to fetch inventory items'
    return rejectWithValue(errorMessage)
  }
})

export const addInventoryItemAsync = createAsyncThunk<
  InventoryItem,
  AddInventoryItemData,
  { rejectValue: string }
>('inventory/addItem', async (itemData, { rejectWithValue }) => {
  try {
    console.log('Adding inventory item:', itemData)
    const response = await inventoryService.addItem(itemData)
    
    if (response.success) {
      return response.data
    } else {
      return rejectWithValue(response.message)
    }
  } catch (error: any) {
    console.error('Add inventory item error:', error)
    const errorMessage = error.response?.data?.message || error.message || 'Failed to add inventory item'
    return rejectWithValue(errorMessage)
  }
})

export const updateInventoryItemAsync = createAsyncThunk<
  InventoryItem,
  { itemId: string; updateData: UpdateInventoryItemData },
  { rejectValue: string }
>('inventory/updateItem', async ({ itemId, updateData }, { rejectWithValue }) => {
  try {
    console.log('Updating inventory item:', itemId, updateData)
    const response = await inventoryService.updateItem(itemId, updateData)
    
    if (response.success) {
      return response.data
    } else {
      return rejectWithValue(response.message)
    }
  } catch (error: any) {
    console.error('Update inventory item error:', error)
    const errorMessage = error.response?.data?.message || error.message || 'Failed to update inventory item'
    return rejectWithValue(errorMessage)
  }
})

export const deleteInventoryItemAsync = createAsyncThunk<
  string,
  string,
  { rejectValue: string }
>('inventory/deleteItem', async (itemId, { rejectWithValue }) => {
  try {
    console.log('Deleting inventory item:', itemId)
    const response = await inventoryService.deleteItem(itemId)
    
    if (response.success) {
      return itemId
    } else {
      return rejectWithValue(response.message)
    }
  } catch (error: any) {
    console.error('Delete inventory item error:', error)
    const errorMessage = error.response?.data?.message || error.message || 'Failed to delete inventory item'
    return rejectWithValue(errorMessage)
  }
})

export const fetchStockAlertsAsync = createAsyncThunk<
  StockAlerts,
  void,
  { rejectValue: string }
>('inventory/fetchAlerts', async (_, { rejectWithValue }) => {
  try {
    console.log('Fetching stock alerts')
    const response = await inventoryService.getAlerts()
    
    if (response.success) {
      return response.data
    } else {
      return rejectWithValue(response.message)
    }
  } catch (error: any) {
    console.error('Fetch stock alerts error:', error)
    const errorMessage = error.response?.data?.message || error.message || 'Failed to fetch stock alerts'
    return rejectWithValue(errorMessage)
  }
})

export const sendStockAlertsAsync = createAsyncThunk<
  { itemsAlerted: number; staffNotified: number },
  void,
  { rejectValue: string }
>('inventory/sendAlerts', async (_, { rejectWithValue }) => {
  try {
    console.log('Sending stock alerts')
    const response = await inventoryService.sendAlerts()
    
    if (response.success) {
      return response.data
    } else {
      return rejectWithValue(response.message)
    }
  } catch (error: any) {
    console.error('Send stock alerts error:', error)
    const errorMessage = error.response?.data?.message || error.message || 'Failed to send stock alerts'
    return rejectWithValue(errorMessage)
  }
})

export const fetchInventoryReportAsync = createAsyncThunk<
  InventoryReport,
  { startDate?: string; endDate?: string } | undefined,
  { rejectValue: string }
>('inventory/fetchReport', async (params = {}, { rejectWithValue }) => {
  try {
    console.log('Fetching inventory report with params:', params)
    const response = await inventoryService.getReport(params)
    
    if (response.success) {
      return response.data
    } else {
      return rejectWithValue(response.message)
    }
  } catch (error: any) {
    console.error('Fetch inventory report error:', error)
    const errorMessage = error.response?.data?.message || error.message || 'Failed to fetch inventory report'
    return rejectWithValue(errorMessage)
  }
})


const inventorySlice = createSlice({
  name: 'inventory',
  initialState,
  reducers: {
    clearError: (state) => {
      state.error = null
    },
    setSearchFilter: (state, action: PayloadAction<string>) => {
      state.filters.search = action.payload
      state.pagination.page = 1 // Reset to first page when searching
    },
    setCategoryFilter: (state, action: PayloadAction<string>) => {
      state.filters.category = action.payload
      state.pagination.page = 1 // Reset to first page when filtering
    },
    setStatusFilter: (state, action: PayloadAction<string>) => {
      state.filters.status = action.payload
      state.pagination.page = 1 // Reset to first page when filtering
    },
    setPage: (state, action: PayloadAction<number>) => {
      state.pagination.page = action.payload
    },
    setLimit: (state, action: PayloadAction<number>) => {
      state.pagination.limit = action.payload
      state.pagination.page = 1 // Reset to first page when changing limit
    },
    clearFilters: (state) => {
      state.filters = {
        search: '',
        category: 'all',
        status: 'all'
      }
      state.pagination.page = 1
    },
    resetPagination: (state) => {
      state.pagination = {
        total: 0,
        page: 1,
        limit: 10,
        totalPages: 1,
        hasNextPage: false,
        hasPrevPage: false
      }
    },
    openEditDialog: (state, action: PayloadAction<InventoryItem>) => {
      state.dialogs.isEditingItem = true
      state.dialogs.selectedItem = action.payload
    },
    closeEditDialog: (state) => {
      state.dialogs.isEditingItem = false
      state.dialogs.selectedItem = null
    },
  },
  extraReducers: (builder) => {
    builder
      // Fetch inventory items
      .addCase(fetchInventoryItemsAsync.pending, (state) => {
        state.isLoading = true
        state.error = null
      })
      .addCase(fetchInventoryItemsAsync.fulfilled, (state, action) => {
        state.isLoading = false
        state.items = action.payload.items
        state.pagination = action.payload.pagination
        state.error = null
      })
      .addCase(fetchInventoryItemsAsync.rejected, (state, action) => {
        state.isLoading = false
        state.error = action.payload || 'Failed to fetch inventory items'
      })
      
      // Add inventory item
      .addCase(addInventoryItemAsync.pending, (state) => {
        state.isAddingItem = true
        state.error = null
      })
      .addCase(addInventoryItemAsync.fulfilled, (state, action) => {
        state.isAddingItem = false
        state.items.push(action.payload)
        state.pagination.total += 1
        state.error = null
      })
      .addCase(addInventoryItemAsync.rejected, (state, action) => {
        state.isAddingItem = false
        state.error = action.payload || 'Failed to add inventory item'
      })
      
      // Update inventory item
      .addCase(updateInventoryItemAsync.pending, (state) => {
        state.isUpdatingItem = true
        state.error = null
      })
      .addCase(updateInventoryItemAsync.fulfilled, (state, action) => {
        state.isUpdatingItem = false
        const index = state.items.findIndex(item => item._id === action.payload._id)
        if (index !== -1) {
          state.items[index] = action.payload
        }
        state.error = null
      })
      .addCase(updateInventoryItemAsync.rejected, (state, action) => {
        state.isUpdatingItem = false
        state.error = action.payload || 'Failed to update inventory item'
      })
      
      // Delete inventory item
      .addCase(deleteInventoryItemAsync.pending, (state) => {
        state.isDeletingItem = true
        state.error = null
      })
      .addCase(deleteInventoryItemAsync.fulfilled, (state, action) => {
        state.isDeletingItem = false
        state.items = state.items.filter(item => item._id !== action.payload)
        state.pagination.total = Math.max(0, state.pagination.total - 1)
        state.error = null
      })
      .addCase(deleteInventoryItemAsync.rejected, (state, action) => {
        state.isDeletingItem = false
        state.error = action.payload || 'Failed to delete inventory item'
      })
      
      // Fetch stock alerts
      .addCase(fetchStockAlertsAsync.pending, (state) => {
        state.error = null
      })
      .addCase(fetchStockAlertsAsync.fulfilled, (state, action) => {
        state.alerts = action.payload
        state.error = null
      })
      .addCase(fetchStockAlertsAsync.rejected, (state, action) => {
        state.error = action.payload || 'Failed to fetch stock alerts'
      })
      
      // Send stock alerts
      .addCase(sendStockAlertsAsync.pending, (state) => {
        state.isSendingAlerts = true
        state.error = null
      })
      .addCase(sendStockAlertsAsync.fulfilled, (state, action) => {
        state.isSendingAlerts = false
        state.error = null
        // You could show a success message here or update some state
      })
      .addCase(sendStockAlertsAsync.rejected, (state, action) => {
        state.isSendingAlerts = false
        state.error = action.payload || 'Failed to send stock alerts'
      })
      
      // Fetch inventory report
      .addCase(fetchInventoryReportAsync.pending, (state) => {
        state.error = null
      })
      .addCase(fetchInventoryReportAsync.fulfilled, (state, action) => {
        state.report = action.payload
        state.error = null
      })
      .addCase(fetchInventoryReportAsync.rejected, (state, action) => {
        state.error = action.payload || 'Failed to fetch inventory report'
      })
  },
})

export const { 
  clearError,
  setSearchFilter,
  setCategoryFilter, 
  setStatusFilter,
  setPage,
  setLimit,
  clearFilters,
  resetPagination,
  openEditDialog,
  closeEditDialog
} = inventorySlice.actions

export default inventorySlice.reducer