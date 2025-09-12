"use client"

import { useEffect } from "react"
import { useRouter } from "next/navigation"
import { useDispatch, useSelector } from "react-redux"
import { Button } from "@/components/ui/button"
import { Card, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { initializeAuth } from "@/store/slices/authSlice"
import { RootState, AppDispatch } from "@/store"

export default function HomePage() {
  const router = useRouter()
  const dispatch = useDispatch<AppDispatch>()
  const { user, isAuthenticated, selectedBranch } = useSelector((state: RootState) => state.auth)

  useEffect(() => {
    dispatch(initializeAuth())
  }, [dispatch])

  useEffect(() => {
    if (isAuthenticated && user) {
      if (user.role === 'ADMIN' && !selectedBranch) {
        router.push("/branch-selection")
      } else if (user.branchId) {
        const branchToUse = selectedBranch || user.branchId
        router.push(`/branch/${branchToUse}/dashboard`)
      }
    }
  }, [user, isAuthenticated, selectedBranch, router])

  const handleGetStarted = () => {
    router.push("/login")
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b border-border bg-card">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center">
              <span className="text-primary-foreground font-bold text-sm">H+</span>
            </div>
            <h1 className="text-xl font-bold text-foreground">HealthCare Pro</h1>
          </div>
          <Button onClick={handleGetStarted} className="bg-primary hover:bg-primary/90">
            Sign In
          </Button>
        </div>
      </header>

      {/* Hero Section */}
      <main className="container mx-auto px-4 py-12">
        <div className="text-center mb-12">
          <h2 className="text-4xl font-bold text-foreground mb-4 text-balance">
            Comprehensive Healthcare Management System
          </h2>
          <p className="text-xl text-muted-foreground mb-8 text-pretty max-w-2xl mx-auto">
            Streamline patient care, lab workflows, and administrative tasks with our secure, professional healthcare
            management platform.
          </p>
          <Button
            size="lg"
            onClick={handleGetStarted}
            className="bg-primary hover:bg-primary/90 text-primary-foreground"
          >
            Get Started
          </Button>
        </div>

        {/* Features Grid */}
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 mb-12">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <div className="w-6 h-6 bg-primary rounded text-primary-foreground flex items-center justify-center text-sm">
                  👤
                </div>
                Patient Management
              </CardTitle>
              <CardDescription>
                Comprehensive patient records, medical history, and appointment scheduling
              </CardDescription>
            </CardHeader>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <div className="w-6 h-6 bg-primary rounded text-primary-foreground flex items-center justify-center text-sm">
                  🔬
                </div>
                Lab Workflow
              </CardTitle>
              <CardDescription>Efficient test ordering, sample tracking, and results management</CardDescription>
            </CardHeader>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <div className="w-6 h-6 bg-primary rounded text-primary-foreground flex items-center justify-center text-sm">
                  👨‍⚕️
                </div>
                Doctor Portal
              </CardTitle>
              <CardDescription>Specialized interface for healthcare providers and medical staff</CardDescription>
            </CardHeader>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <div className="w-6 h-6 bg-primary rounded text-primary-foreground flex items-center justify-center text-sm">
                  💰
                </div>
                Financial Management
              </CardTitle>
              <CardDescription>Payment processing, billing, and financial reporting tools</CardDescription>
            </CardHeader>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <div className="w-6 h-6 bg-primary rounded text-primary-foreground flex items-center justify-center text-sm">
                  📊
                </div>
                Analytics & Reports
              </CardTitle>
              <CardDescription>Comprehensive reporting and data visualization for insights</CardDescription>
            </CardHeader>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <div className="w-6 h-6 bg-primary rounded text-primary-foreground flex items-center justify-center text-sm">
                  🔒
                </div>
                Security & Compliance
              </CardTitle>
              <CardDescription>HIPAA-compliant security with role-based access control</CardDescription>
            </CardHeader>
          </Card>
        </div>
      </main>

    </div>
  )
}
