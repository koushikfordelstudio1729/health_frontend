"use client"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"

interface BranchSelectorProps {
  onBranchSelect: (branch: string) => void
}

export function BranchSelector({ onBranchSelect }: BranchSelectorProps) {
  const branches = [
    {
      id: "downtown",
      name: "Downtown Medical Center",
      description: "Main facility with full services",
      stats: {
        patients: 1234,
        staff: 89,
        tests: 156,
        revenue: "$45,231",
      },
      status: "active",
    },
    {
      id: "uptown",
      name: "Uptown Health Clinic",
      description: "Specialized outpatient services",
      stats: {
        patients: 856,
        staff: 45,
        tests: 98,
        revenue: "$28,450",
      },
      status: "active",
    },
    {
      id: "suburban",
      name: "Suburban Family Care",
      description: "Community healthcare center",
      stats: {
        patients: 567,
        staff: 32,
        tests: 67,
        revenue: "$18,920",
      },
      status: "active",
    },
    {
      id: "emergency",
      name: "Emergency Response Unit",
      description: "24/7 emergency medical services",
      stats: {
        patients: 234,
        staff: 28,
        tests: 45,
        revenue: "$12,340",
      },
      status: "active",
    },
  ]

  return (
    <div className="min-h-screen bg-background p-6">
      <div className="container mx-auto">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-foreground mb-2">Select Healthcare Branch</h1>
          <p className="text-muted-foreground">Choose a branch to access its dashboard and data</p>
        </div>

        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-2 max-w-6xl mx-auto">
          {branches.map((branch) => (
            <Card
              key={branch.id}
              className="cursor-pointer hover:shadow-lg transition-all duration-200 hover:scale-105"
              onClick={() => onBranchSelect(branch.id)}
            >
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle className="text-xl">{branch.name}</CardTitle>
                  <Badge variant="secondary" className="bg-green-100 text-green-800">
                    {branch.status.toUpperCase()}
                  </Badge>
                </div>
                <CardDescription>{branch.description}</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-2 gap-4">
                  <div className="text-center">
                    <div className="text-2xl font-bold text-primary">{branch.stats.patients}</div>
                    <div className="text-sm text-muted-foreground">Patients</div>
                  </div>
                  <div className="text-center">
                    <div className="text-2xl font-bold text-secondary">{branch.stats.staff}</div>
                    <div className="text-sm text-muted-foreground">Staff</div>
                  </div>
                  <div className="text-center">
                    <div className="text-2xl font-bold text-accent">{branch.stats.tests}</div>
                    <div className="text-sm text-muted-foreground">Tests</div>
                  </div>
                  <div className="text-center">
                    <div className="text-2xl font-bold text-green-600">{branch.stats.revenue}</div>
                    <div className="text-sm text-muted-foreground">Revenue</div>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </div>
  )
}
