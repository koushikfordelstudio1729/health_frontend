"use client"

import { useEffect } from "react"
import { useDispatch, useSelector } from "react-redux"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { RootState, AppDispatch } from "@/store"
import { 
  loadAllPaymentAnalyticsAsync,
  clearError,
  clearAllData 
} from "@/store/slices/paymentAnalyticsSlice"

interface PaymentManagementProps {
  user: any
  selectedBranch?: string
}

export function PaymentManagement({ user, selectedBranch }: PaymentManagementProps) {
  const dispatch = useDispatch<AppDispatch>()
  const { 
    dailyCollection,
    paymentSummary,
    outstandingDues,
    revenueAnalytics,
    commissionSummary,
    testRevenue,
    financialStatement,
    isLoading,
    error 
  } = useSelector((state: RootState) => state.paymentAnalytics)
  
  // Get branch name from localStorage for display
  const branchName = localStorage.getItem('selected_branch_name') || selectedBranch || 'Unknown Branch'
  
  // Load analytics data when component mounts or branch changes
  useEffect(() => {
    if (selectedBranch) {
      dispatch(loadAllPaymentAnalyticsAsync({ branchId: selectedBranch }))
    } else {
      dispatch(clearAllData())
    }
  }, [selectedBranch, dispatch])
  
  // Retry loading analytics
  const handleRetryAnalytics = () => {
    if (selectedBranch) {
      dispatch(clearError())
      dispatch(loadAllPaymentAnalyticsAsync({ branchId: selectedBranch }))
    }
  }

  const getTotalRevenue = () => {
    if (dailyCollection?.data && dailyCollection.data.summary) {
      return dailyCollection.data.summary.totalCollection
    }
    return 0
  }

  const getPendingAmount = () => {
    if (outstandingDues?.data && outstandingDues.data.summary) {
      return outstandingDues.data.summary.grandTotal
    }
    return 0
  }

  const getMonthlyRevenue = () => {
    if (revenueAnalytics?.data && revenueAnalytics.data.analytics) {
      const currentMonth = new Date().getMonth() + 1
      const currentYear = new Date().getFullYear()
      const currentMonthData = revenueAnalytics.data.analytics.find(
        (item) => item.period.month === currentMonth && item.period.year === currentYear
      )
      return currentMonthData?.totalRevenue || 0
    }
    return 0
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-foreground">Payment & Financial Management</h2>
          <p className="text-muted-foreground">Manage billing, payments, and financial tracking for {branchName}</p>
        </div>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded">
          {error}
          <button 
            onClick={handleRetryAnalytics}
            className="ml-2 underline hover:no-underline"
          >
            Retry
          </button>
        </div>
      )}

      <div className="space-y-6">
          {isLoading ? (
            <div className="flex justify-center items-center py-8">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
              <span className="ml-2">Loading analytics...</span>
            </div>
          ) : (
            <div className="space-y-6">
              {/* Daily Collection Stats */}
              <div className="grid gap-4 md:grid-cols-4">
                <Card>
                  <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium">Today's Collection</CardTitle>
                    <span className="text-2xl">💰</span>
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold">
                      ₹{getTotalRevenue().toLocaleString()}
                    </div>
                    <p className="text-xs text-muted-foreground">
                      {dailyCollection?.data?.date || 'Today'}
                    </p>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium">Outstanding Dues</CardTitle>
                    <span className="text-2xl">⏳</span>
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold">
                      ₹{getPendingAmount().toLocaleString()}
                    </div>
                    <p className="text-xs text-muted-foreground">
                      {outstandingDues?.data && outstandingDues.data.summary 
                        ? `${outstandingDues.data.summary.totalVisitsDue + outstandingDues.data.summary.totalTestsDue} pending` 
                        : 'No pending dues'}
                    </p>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium">Monthly Revenue</CardTitle>
                    <span className="text-2xl">📊</span>
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold">₹{getMonthlyRevenue().toLocaleString()}</div>
                    <p className="text-xs text-muted-foreground">This month</p>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium">Net Income</CardTitle>
                    <span className="text-2xl">💵</span>
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold">
                      ₹{financialStatement?.data?.netIncome?.toLocaleString() || '0'}
                    </div>
                    <p className="text-xs text-muted-foreground">
                      Profit margin: {financialStatement?.data?.profitMargin || '0'}%
                    </p>
                  </CardContent>
                </Card>
              </div>

              {/* Payment Mode Breakdown */}
              {dailyCollection?.data && dailyCollection.data.collections && (
                <Card>
                  <CardHeader>
                    <CardTitle>Today's Collection by Payment Mode</CardTitle>
                    <CardDescription>Breakdown of payments received today</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>Payment Mode</TableHead>
                          <TableHead>Consultation</TableHead>
                          <TableHead>Tests</TableHead>
                          <TableHead>Total Amount</TableHead>
                          <TableHead>Transaction Count</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {dailyCollection.data.collections.map((collection) => (
                          <TableRow key={collection.paymentMode}>
                            <TableCell className="font-medium">{collection.paymentMode}</TableCell>
                            <TableCell>₹{collection.consultationAmount.toLocaleString()}</TableCell>
                            <TableCell>₹{collection.testAmount.toLocaleString()}</TableCell>
                            <TableCell className="font-bold">₹{collection.totalAmount.toLocaleString()}</TableCell>
                            <TableCell>{collection.totalCount}</TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </CardContent>
                </Card>
              )}

              {/* Outstanding Dues Details */}
              {outstandingDues?.data && (
                <div className="grid gap-4 md:grid-cols-2">
                  <Card>
                    <CardHeader>
                      <CardTitle>Outstanding Consultations</CardTitle>
                      <CardDescription>Pending consultation payments</CardDescription>
                    </CardHeader>
                    <CardContent>
                      {outstandingDues.data.outstandingVisits && outstandingDues.data.outstandingVisits.length > 0 ? (
                        <div className="space-y-2">
                          {outstandingDues.data.outstandingVisits.slice(0, 5).map((visit) => (
                            <div key={visit.visitId} className="flex justify-between items-center p-2 border rounded">
                              <div>
                                <p className="font-medium">Patient: {visit.patientId}</p>
                                <p className="text-sm text-muted-foreground">
                                  Dr. {visit.doctorId.name} - {visit.doctorId.specialization}
                                </p>
                              </div>
                              <div className="text-right">
                                <p className="font-bold">₹{visit.consultationFee}</p>
                                <Badge variant="outline">{visit.paymentStatus}</Badge>
                              </div>
                            </div>
                          ))}
                          {outstandingDues.data.outstandingVisits.length > 5 && (
                            <p className="text-sm text-muted-foreground">
                              ... and {outstandingDues.data.outstandingVisits.length - 5} more
                            </p>
                          )}
                        </div>
                      ) : (
                        <p className="text-muted-foreground">No outstanding consultations</p>
                      )}
                    </CardContent>
                  </Card>

                  <Card>
                    <CardHeader>
                      <CardTitle>Outstanding Tests</CardTitle>
                      <CardDescription>Pending test payments</CardDescription>
                    </CardHeader>
                    <CardContent>
                      {outstandingDues.data.outstandingTests && outstandingDues.data.outstandingTests.length > 0 ? (
                        <div className="space-y-2">
                          {outstandingDues.data.outstandingTests.slice(0, 5).map((test) => (
                            <div key={test.orderId} className="flex justify-between items-center p-2 border rounded">
                              <div>
                                <p className="font-medium">Order: {test.orderId}</p>
                                <p className="text-sm text-muted-foreground">
                                  Patient: {test.patientId}
                                </p>
                              </div>
                              <div className="text-right">
                                <p className="font-bold">₹{test.totalAmount}</p>
                                <Badge variant="outline">{test.paymentStatus}</Badge>
                              </div>
                            </div>
                          ))}
                          {outstandingDues.data.outstandingTests.length > 5 && (
                            <p className="text-sm text-muted-foreground">
                              ... and {outstandingDues.data.outstandingTests.length - 5} more
                            </p>
                          )}
                        </div>
                      ) : (
                        <p className="text-muted-foreground">No outstanding tests</p>
                      )}
                    </CardContent>
                  </Card>
                </div>
              )}

              {/* Revenue Analytics */}
              {revenueAnalytics?.data && revenueAnalytics.data.analytics && (
                <Card>
                  <CardHeader>
                    <CardTitle>Revenue Trend</CardTitle>
                    <CardDescription>Monthly revenue breakdown</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-2">
                      {revenueAnalytics.data.analytics.slice(-6).map((item, index) => (
                        <div key={index} className="flex justify-between items-center p-2 border rounded">
                          <div>
                            <p className="font-medium">
                              {item.period.month && item.period.year ? 
                                `${item.period.month}/${item.period.year}` : 
                                'Unknown Period'
                              }
                            </p>
                            <p className="text-sm text-muted-foreground">
                              Consultations: ₹{item.consultationRevenue.toLocaleString()} | 
                              Tests: ₹{item.testRevenue.toLocaleString()}
                            </p>
                          </div>
                          <div className="text-right">
                            <p className="font-bold">₹{item.totalRevenue.toLocaleString()}</p>
                            <p className="text-sm text-green-600">Net: ₹{item.netRevenue.toLocaleString()}</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              )}

              {/* Commission Summary */}
              {commissionSummary?.data && commissionSummary.data.commissionSummary && (
                <Card>
                  <CardHeader>
                    <CardTitle>Doctor Commission Summary</CardTitle>
                    <CardDescription>Commission breakdown by doctor for the selected period</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>Doctor Name</TableHead>
                          <TableHead>Total Commission</TableHead>
                          <TableHead>Paid</TableHead>
                          <TableHead>Pending</TableHead>
                          <TableHead>Status</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {commissionSummary.data.commissionSummary.map((doctor: any) => {
                          const paidBreakdown = doctor.commissionBreakdown.find((c: any) => c.paymentStatus === 'PAID') || { amount: 0, count: 0 }
                          const pendingBreakdown = doctor.commissionBreakdown.find((c: any) => c.paymentStatus === 'PENDING') || { amount: 0, count: 0 }
                          
                          return (
                            <TableRow key={doctor._id.doctorId}>
                              <TableCell className="font-medium">{doctor._id.doctorName}</TableCell>
                              <TableCell className="font-bold">₹{doctor.totalCommission.toLocaleString()}</TableCell>
                              <TableCell className="text-green-600">₹{paidBreakdown.amount.toLocaleString()}</TableCell>
                              <TableCell className="text-orange-600">₹{pendingBreakdown.amount.toLocaleString()}</TableCell>
                              <TableCell>
                                {pendingBreakdown.amount > 0 ? (
                                  <Badge variant="destructive">Pending</Badge>
                                ) : (
                                  <Badge variant="default">Paid</Badge>
                                )}
                              </TableCell>
                            </TableRow>
                          )
                        })}
                      </TableBody>
                    </Table>
                  </CardContent>
                </Card>
              )}

              {/* Test Revenue Analysis */}
              {testRevenue?.data && testRevenue.data.testRevenue && (
                <div className="grid gap-4 md:grid-cols-2">
                  <Card>
                    <CardHeader>
                      <CardTitle>Top Performing Tests</CardTitle>
                      <CardDescription>Revenue by individual tests</CardDescription>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-2">
                        {testRevenue.data.testRevenue.slice(0, 10).map((test: any) => (
                          <div key={test._id.testId} className="flex justify-between items-center p-2 border rounded">
                            <div>
                              <p className="font-medium">{test._id.testName}</p>
                              <p className="text-sm text-muted-foreground">
                                Category: {test._id.category} • Orders: {test.orderCount}
                              </p>
                            </div>
                            <div className="text-right">
                              <p className="font-bold">₹{test.totalRevenue.toLocaleString()}</p>
                              <p className="text-sm text-muted-foreground">Commission: ₹{test.totalCommission.toLocaleString()}</p>
                            </div>
                          </div>
                        ))}
                      </div>
                    </CardContent>
                  </Card>

                  <Card>
                    <CardHeader>
                      <CardTitle>Revenue by Category</CardTitle>
                      <CardDescription>Test category performance</CardDescription>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-2">
                        {testRevenue.data.categoryRevenue?.map((category: any) => (
                          <div key={category._id} className="flex justify-between items-center p-2 border rounded">
                            <div>
                              <p className="font-medium">{category._id}</p>
                              <p className="text-sm text-muted-foreground">
                                {category.orderCount} orders
                              </p>
                            </div>
                            <div className="text-right">
                              <p className="font-bold">₹{category.totalRevenue.toLocaleString()}</p>
                            </div>
                          </div>
                        )) || []}
                      </div>
                    </CardContent>
                  </Card>
                </div>
              )}
            </div>
          )}
      </div>
    </div>
  )
}
