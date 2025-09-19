"use client"

import { useState, useEffect } from "react"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Database, Trash2, RefreshCw } from "lucide-react"
import { storage } from "@/lib/storage"

export function DataStatus() {
  const [isInitialized, setIsInitialized] = useState(false)
  const [loading, setLoading] = useState(true)

  const checkDataStatus = async () => {
    try {
      setLoading(true)
      const initialized = await storage.isDataInitialized()
      setIsInitialized(initialized)
    } catch (error) {
      console.error("Failed to check data status:", error)
    } finally {
      setLoading(false)
    }
  }

  const clearAllData = async () => {
    try {
      await storage.clearAllData()
      setIsInitialized(false)
      // Reload the page to reinitialize data
      window.location.reload()
    } catch (error) {
      console.error("Failed to clear data:", error)
    }
  }

  useEffect(() => {
    checkDataStatus()
  }, [])

  if (loading) {
    return (
      <Card className="bg-card border-border">
        <CardContent className="p-4">
          <div className="flex items-center gap-2">
            <RefreshCw className="w-4 h-4 animate-spin" />
            <span className="text-sm">Checking data status...</span>
          </div>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card className="bg-card border-border">
      <CardHeader className="pb-3">
        <CardTitle className="text-base flex items-center gap-2">
          <Database className="w-4 h-4" />
          Data Persistence
        </CardTitle>
        <CardDescription className="text-sm">Local IndexedDB storage status</CardDescription>
      </CardHeader>
      <CardContent className="space-y-3">
        <div className="flex items-center justify-between">
          <span className="text-sm">Status:</span>
          <Badge variant={isInitialized ? "default" : "secondary"}>{isInitialized ? "Data Loaded" : "No Data"}</Badge>
        </div>

        <div className="flex gap-2">
          <Button variant="outline" size="sm" onClick={checkDataStatus} className="flex-1 bg-transparent">
            <RefreshCw className="w-3 h-3 mr-1" />
            Refresh
          </Button>

          {isInitialized && (
            <Button variant="destructive" size="sm" onClick={clearAllData} className="flex-1">
              <Trash2 className="w-3 h-3 mr-1" />
              Clear Data
            </Button>
          )}
        </div>

        <p className="text-xs text-muted-foreground">All data persists locally in your browser using IndexedDB</p>
      </CardContent>
    </Card>
  )
}
