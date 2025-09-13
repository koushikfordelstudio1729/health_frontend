"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { useDispatch, useSelector } from "react-redux"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { setSelectedBranch, initializeAuth } from "@/store/slices/authSlice"
import { getAllBranchesAsync, getBranchByIdAsync, createBranchAsync, clearError } from "@/store/slices/branchSlice"
import { RootState, AppDispatch } from "@/store"

export default function BranchSelectionPage() {
  const router = useRouter()
  const dispatch = useDispatch<AppDispatch>()
  const { user, isAuthenticated } = useSelector((state: RootState) => state.auth)
  const { branches, isLoading, error } = useSelector((state: RootState) => state.branches)
  
  const [showCreateDialog, setShowCreateDialog] = useState(false)
  const [createForm, setCreateForm] = useState({
    name: "",
    address: "",
    contact: "",
    email: "",
  })

  // Convert branch name to URL-friendly slug
  const createBranchSlug = (branchName: string): string => {
    return branchName
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-') // Replace non-alphanumeric with dashes
      .replace(/^-+|-+$/g, '') // Remove leading/trailing dashes
  }

  useEffect(() => {
    dispatch(initializeAuth())
  }, [dispatch])

  useEffect(() => {
    if (!isAuthenticated) {
      router.push("/login")
      return
    }

    if (user) {
      // For admin users, check if they have a stored last page to return to
      if (user.role === 'ADMIN') {
        const adminLastPage = localStorage.getItem('admin_last_page')
        if (adminLastPage && adminLastPage.startsWith('/branch/') && adminLastPage.includes('/dashboard')) {
          console.log('Admin has stored last page, redirecting to:', adminLastPage)
          localStorage.removeItem('admin_last_page') // Clear it after use
          router.push(adminLastPage)
          return
        }
        
        // Only fetch if branches are not loaded and not currently loading
        if (branches.length === 0 && !isLoading) {
          dispatch(getAllBranchesAsync())
        }
      } else if (user.branchId) {
        // For non-admin users, only fetch their branch if not already in the branches array
        const userBranchExists = branches.some(branch => branch._id === user.branchId)
        if (!userBranchExists && !isLoading) {
          dispatch(getBranchByIdAsync(user.branchId))
        }
      }
    }
  }, [user, isAuthenticated, router, dispatch, branches.length, isLoading])

  // Handle non-admin redirect after branches are loaded
  useEffect(() => {
    if (user && user.role !== 'ADMIN' && branches.length > 0) {
      console.log('Non-admin user detected, finding their branch')
      // Find user's branch by ID
      const userBranch = branches.find(branch => branch._id === user.branchId)
      
      if (userBranch) {
        const branchSlug = createBranchSlug(userBranch.name)
        console.log('Redirecting non-admin user to their branch:', userBranch.name, 'slug:', branchSlug)
        
        // Store branch info
        dispatch(setSelectedBranch(user.branchId))
        localStorage.setItem('selected_branch_slug', branchSlug)
        localStorage.setItem('selected_branch_name', userBranch.name)
        
        router.push(`/branch/${branchSlug}/dashboard`)
      } else {
        console.log('User branch not found, redirecting to login')
        router.push("/login")
      }
    }
  }, [user, branches, router, dispatch])

  const handleBranchSelect = (branch: any) => {
    const branchSlug = createBranchSlug(branch.name)
    console.log('Branch selected:', branch.name, 'ID:', branch._id)
    console.log('Branch slug:', branchSlug)
    console.log('Navigating to:', `/branch/${branchSlug}/dashboard`)
    
    // Fetch the latest branch data by ID
    dispatch(getBranchByIdAsync(branch._id))
    
    // Store both the branch ID and slug for later use
    dispatch(setSelectedBranch(branch._id))
    localStorage.setItem('selected_branch_slug', branchSlug)
    localStorage.setItem('selected_branch_name', branch.name)
    
    try {
      router.push(`/branch/${branchSlug}/dashboard`)
    } catch (error) {
      console.error('Navigation error:', error)
    }
  }

  const handleCreateBranch = async (e: React.FormEvent) => {
    e.preventDefault()
    dispatch(clearError())
    
    try {
      await dispatch(createBranchAsync(createForm)).unwrap()
      setShowCreateDialog(false)
      setCreateForm({ name: "", address: "", contact: "", email: "" })
    } catch (error) {
      console.error('Create branch failed:', error)
    }
  }

  const handleInputChange = (field: string, value: string) => {
    setCreateForm((prev) => ({ ...prev, [field]: value }))
  }

  if (!user) {
    return <div>Loading...</div>
  }

  if (isLoading) {
    return <div className="min-h-screen bg-background flex items-center justify-center">
      <div>Loading branches...</div>
    </div>
  }

  return (
    <div className="min-h-screen bg-background p-6">
      <div className="container mx-auto">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-foreground mb-2">
            {user?.role === 'ADMIN' ? 'Select Healthcare Branch' : 'Your Branch'}
          </h1>
          <p className="text-muted-foreground">
            {user?.role === 'ADMIN' 
              ? 'Choose a branch to access its dashboard and data' 
              : 'Accessing your assigned branch dashboard'
            }
          </p>
        </div>

        {user?.role === 'ADMIN' && (
          <div className="flex justify-center mb-6">
            <Dialog open={showCreateDialog} onOpenChange={setShowCreateDialog}>
              <DialogTrigger asChild>
                <Button className="bg-primary hover:bg-primary/90">
                  Create New Branch
                </Button>
              </DialogTrigger>
            <DialogContent className="sm:max-w-md">
              <DialogHeader>
                <DialogTitle>Create New Branch</DialogTitle>
                <DialogDescription>
                  Add a new branch to the healthcare system
                </DialogDescription>
              </DialogHeader>

              <form onSubmit={handleCreateBranch} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="name">Branch Name</Label>
                  <Input
                    id="name"
                    type="text"
                    value={createForm.name}
                    onChange={(e) => handleInputChange("name", e.target.value)}
                    placeholder="Enter branch name"
                    required
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="address">Address</Label>
                  <Input
                    id="address"
                    type="text"
                    value={createForm.address}
                    onChange={(e) => handleInputChange("address", e.target.value)}
                    placeholder="Enter branch address"
                    required
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="contact">Contact</Label>
                  <Input
                    id="contact"
                    type="text"
                    value={createForm.contact}
                    onChange={(e) => handleInputChange("contact", e.target.value)}
                    placeholder="Enter contact number"
                    required
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="email">Email</Label>
                  <Input
                    id="email"
                    type="email"
                    value={createForm.email}
                    onChange={(e) => handleInputChange("email", e.target.value)}
                    placeholder="Enter branch email"
                    required
                  />
                </div>

                {error && (
                  <Alert variant="destructive">
                    <AlertDescription>{error}</AlertDescription>
                  </Alert>
                )}

                <div className="flex justify-end gap-3">
                  <Button type="button" variant="outline" onClick={() => setShowCreateDialog(false)}>
                    Cancel
                  </Button>
                  <Button type="submit" disabled={isLoading}>
                    {isLoading ? "Creating..." : "Create Branch"}
                  </Button>
                </div>
              </form>
            </DialogContent>
          </Dialog>
          </div>
        )}

        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-2 max-w-6xl mx-auto">
          {branches.map((branch) => (
            <Card
              key={branch._id}
              className="cursor-pointer hover:shadow-lg transition-all duration-200 hover:scale-105"
              onClick={() => handleBranchSelect(branch)}
            >
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle className="text-xl">{branch.name}</CardTitle>
                  <Badge variant="secondary" className="bg-green-100 text-green-800">
                    {branch.isActive ? 'ACTIVE' : 'INACTIVE'}
                  </Badge>
                </div>
                <CardDescription>{branch.address}</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  <div className="flex justify-between">
                    <span className="text-sm text-muted-foreground">Branch ID:</span>
                    <span className="text-sm font-medium">{branch.branchId}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm text-muted-foreground">Contact:</span>
                    <span className="text-sm font-medium">{branch.contact}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm text-muted-foreground">Email:</span>
                    <span className="text-sm font-medium">{branch.email}</span>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {branches.length === 0 && !isLoading && (
          <div className="text-center py-12">
            <p className="text-muted-foreground">No branches found. Create your first branch to get started.</p>
          </div>
        )}
      </div>
    </div>
  )
}