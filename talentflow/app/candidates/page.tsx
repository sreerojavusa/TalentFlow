"use client"

import type React from "react"

import { useState, useEffect, useMemo } from "react"
import { Search, Filter, Plus, MoreHorizontal, User, Mail, Phone, Calendar, Columns } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import type { Candidate } from "@/lib/types"
import { mockApi } from "@/lib/mock-api"
import { FixedSizeList as List } from "react-window"
import Link from "next/link"

const ITEM_HEIGHT = 120
const VISIBLE_ITEMS = 8

export default function CandidatesPage() {
  const [allCandidates, setAllCandidates] = useState<Candidate[]>([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState("")
  const [stageFilter, setStageFilter] = useState<string>("all")

  // Fetch all candidates for client-side virtualization
  useEffect(() => {
    const fetchAllCandidates = async () => {
      try {
        setLoading(true)
        const response = await mockApi.getCandidates({
          page: 1,
          pageSize: 1000, // Get all candidates
        })
        setAllCandidates(response.data)
      } catch (error) {
        console.error("Failed to fetch candidates:", error)
      } finally {
        setLoading(false)
      }
    }

    fetchAllCandidates()
  }, [])

  // Client-side filtering
  const filteredCandidates = useMemo(() => {
    let filtered = [...allCandidates]

    if (searchTerm) {
      filtered = filtered.filter(
        (candidate) =>
          candidate.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
          candidate.email.toLowerCase().includes(searchTerm.toLowerCase()),
      )
    }

    if (stageFilter !== "all") {
      filtered = filtered.filter((candidate) => candidate.stage === stageFilter)
    }

    return filtered
  }, [allCandidates, searchTerm, stageFilter])

  const handleStageChange = async (candidateId: string, newStage: string) => {
    try {
      await mockApi.updateCandidate(candidateId, {
        stage: newStage as Candidate["stage"],
      })

      // Update local state
      setAllCandidates((prev) =>
        prev.map((candidate) =>
          candidate.id === candidateId ? { ...candidate, stage: newStage as Candidate["stage"] } : candidate,
        ),
      )
    } catch (error) {
      console.error("Failed to update candidate stage:", error)
    }
  }

  const getStageColor = (stage: string) => {
    const colors = {
      applied: "bg-blue-100 text-blue-800",
      screen: "bg-yellow-100 text-yellow-800",
      tech: "bg-purple-100 text-purple-800",
      offer: "bg-green-100 text-green-800",
      hired: "bg-emerald-100 text-emerald-800",
      rejected: "bg-red-100 text-red-800",
    }
    return colors[stage as keyof typeof colors] || "bg-gray-100 text-gray-800"
  }

  const getInitials = (name: string) => {
    return name
      .split(" ")
      .map((n) => n[0])
      .join("")
      .toUpperCase()
  }

  // Virtualized list item component
  const CandidateItem = ({ index, style }: { index: number; style: React.CSSProperties }) => {
    const candidate = filteredCandidates[index]

    return (
      <div style={style} className="px-4">
        <Card className="bg-card border-border h-[110px] flex items-center">
          <CardContent className="flex items-center gap-4 p-4 w-full">
            <Avatar className="h-12 w-12">
              <AvatarFallback className="bg-primary text-primary-foreground">
                {getInitials(candidate.name)}
              </AvatarFallback>
            </Avatar>

            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 mb-1">
                <Link
                  href={`/candidates/${candidate.id}`}
                  className="font-semibold text-card-foreground hover:text-primary transition-colors truncate"
                >
                  {candidate.name}
                </Link>
                <Badge className={getStageColor(candidate.stage)}>{candidate.stage}</Badge>
              </div>

              <div className="flex items-center gap-4 text-sm text-muted-foreground mb-2">
                <span className="flex items-center gap-1">
                  <Mail className="w-3 h-3" />
                  {candidate.email}
                </span>
                {candidate.phone && (
                  <span className="flex items-center gap-1">
                    <Phone className="w-3 h-3" />
                    {candidate.phone}
                  </span>
                )}
              </div>

              <div className="flex items-center gap-1 text-xs text-muted-foreground">
                <Calendar className="w-3 h-3" />
                Applied {new Date(candidate.createdAt).toLocaleDateString()}
              </div>
            </div>

            <div className="flex items-center gap-2">
              <Select value={candidate.stage} onValueChange={(value) => handleStageChange(candidate.id, value)}>
                <SelectTrigger className="w-32">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="applied">Applied</SelectItem>
                  <SelectItem value="screen">Screen</SelectItem>
                  <SelectItem value="tech">Technical</SelectItem>
                  <SelectItem value="offer">Offer</SelectItem>
                  <SelectItem value="hired">Hired</SelectItem>
                  <SelectItem value="rejected">Rejected</SelectItem>
                </SelectContent>
              </Select>

              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" size="sm">
                    <MoreHorizontal className="w-4 h-4" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                  <DropdownMenuItem asChild>
                    <Link href={`/candidates/${candidate.id}`}>
                      <User className="w-4 h-4 mr-2" />
                      View Profile
                    </Link>
                  </DropdownMenuItem>
                  <DropdownMenuItem>
                    <Mail className="w-4 h-4 mr-2" />
                    Send Email
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          </CardContent>
        </Card>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b border-border bg-card">
        <div className="container mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <Link href="/" className="text-sm text-muted-foreground hover:text-foreground">
                ← Back to Dashboard
              </Link>
              <h1 className="text-2xl font-bold text-foreground">Candidates</h1>
              <Badge variant="secondary" className="text-xs">
                {filteredCandidates.length} candidates
              </Badge>
            </div>

            <div className="flex items-center gap-2">
              <Button variant="outline" asChild>
                <Link href="/candidates/kanban">
                  <Columns className="w-4 h-4 mr-2" />
                  Kanban View
                </Link>
              </Button>
              <Button>
                <Plus className="w-4 h-4 mr-2" />
                Add Candidate
              </Button>
            </div>
          </div>
        </div>
      </header>

      {/* Filters */}
      <div className="container mx-auto px-6 py-6">
        <div className="flex flex-col sm:flex-row gap-4 mb-6">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-4 h-4" />
            <Input
              placeholder="Search candidates by name or email..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10"
            />
          </div>

          <Select value={stageFilter} onValueChange={setStageFilter}>
            <SelectTrigger className="w-full sm:w-48">
              <Filter className="w-4 h-4 mr-2" />
              <SelectValue placeholder="Filter by stage" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Stages</SelectItem>
              <SelectItem value="applied">Applied</SelectItem>
              <SelectItem value="screen">Screen</SelectItem>
              <SelectItem value="tech">Technical</SelectItem>
              <SelectItem value="offer">Offer</SelectItem>
              <SelectItem value="hired">Hired</SelectItem>
              <SelectItem value="rejected">Rejected</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {/* Stage Summary */}
        <div className="grid grid-cols-2 md:grid-cols-6 gap-4 mb-6">
          {[
            { stage: "applied", label: "Applied", color: "bg-blue-100 text-blue-800" },
            { stage: "screen", label: "Screen", color: "bg-yellow-100 text-yellow-800" },
            { stage: "tech", label: "Technical", color: "bg-purple-100 text-purple-800" },
            { stage: "offer", label: "Offer", color: "bg-green-100 text-green-800" },
            { stage: "hired", label: "Hired", color: "bg-emerald-100 text-emerald-800" },
            { stage: "rejected", label: "Rejected", color: "bg-red-100 text-red-800" },
          ].map(({ stage, label, color }) => {
            const count = allCandidates.filter((c) => c.stage === stage).length
            return (
              <Card key={stage} className="bg-card border-border">
                <CardContent className="p-4 text-center">
                  <div className="text-2xl font-bold text-card-foreground mb-1">{count}</div>
                  <Badge className={color}>{label}</Badge>
                </CardContent>
              </Card>
            )
          })}
        </div>

        {/* Virtualized Candidates List */}
        {loading ? (
          <div className="space-y-4">
            {Array.from({ length: 6 }).map((_, i) => (
              <Card key={i} className="animate-pulse h-[110px]">
                <CardContent className="flex items-center gap-4 p-4">
                  <div className="w-12 h-12 bg-muted rounded-full"></div>
                  <div className="flex-1 space-y-2">
                    <div className="h-4 bg-muted rounded w-1/3"></div>
                    <div className="h-3 bg-muted rounded w-1/2"></div>
                    <div className="h-3 bg-muted rounded w-1/4"></div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        ) : filteredCandidates.length === 0 ? (
          <Card className="bg-card border-border">
            <CardContent className="text-center py-12">
              <User className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
              <h3 className="text-lg font-semibold text-card-foreground mb-2">No candidates found</h3>
              <p className="text-muted-foreground mb-4">
                {searchTerm || stageFilter !== "all"
                  ? "Try adjusting your search or filters"
                  : "Get started by adding your first candidate"}
              </p>
              <Button>
                <Plus className="w-4 h-4 mr-2" />
                Add Candidate
              </Button>
            </CardContent>
          </Card>
        ) : (
          <div className="bg-card rounded-lg border border-border">
            <List
              height={ITEM_HEIGHT * Math.min(VISIBLE_ITEMS, filteredCandidates.length)}
              itemCount={filteredCandidates.length}
              itemSize={ITEM_HEIGHT}
              className="scrollbar-thin scrollbar-thumb-muted scrollbar-track-transparent"
            >
              {CandidateItem}
            </List>
          </div>
        )}

        {/* Results Summary */}
        {!loading && filteredCandidates.length > 0 && (
          <div className="text-center text-sm text-muted-foreground mt-4">
            Showing {filteredCandidates.length} of {allCandidates.length} candidates
          </div>
        )}
      </div>
    </div>
  )
}
