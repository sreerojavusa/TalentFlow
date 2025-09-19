"use client"

import { useState, useEffect } from "react"
import { Search, Filter, List, Plus, MoreHorizontal, User, Mail, Phone, Calendar } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import type { Candidate } from "@/lib/types"
import { mockApi } from "@/lib/mock-api"
import { DragDropContext, Droppable, Draggable, type DropResult } from "@hello-pangea/dnd"
import Link from "next/link"

const STAGES = [
  { id: "applied", label: "Applied", color: "bg-blue-100 text-blue-800", count: 0 },
  { id: "screen", label: "Screen", color: "bg-yellow-100 text-yellow-800", count: 0 },
  { id: "tech", label: "Technical", color: "bg-purple-100 text-purple-800", count: 0 },
  { id: "offer", label: "Offer", color: "bg-green-100 text-green-800", count: 0 },
  { id: "hired", label: "Hired", color: "bg-emerald-100 text-emerald-800", count: 0 },
  { id: "rejected", label: "Rejected", color: "bg-red-100 text-red-800", count: 0 },
]

export default function CandidatesKanbanPage() {
  const [allCandidates, setAllCandidates] = useState<Candidate[]>([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState("")
  const [jobFilter, setJobFilter] = useState<string>("all")

  useEffect(() => {
    const fetchCandidates = async () => {
      try {
        setLoading(true)
        const response = await mockApi.getCandidates({
          page: 1,
          pageSize: 1000,
        })
        setAllCandidates(response.data)
      } catch (error) {
        console.error("Failed to fetch candidates:", error)
      } finally {
        setLoading(false)
      }
    }

    fetchCandidates()
  }, [])

  // Filter candidates based on search and job filter
  const filteredCandidates = allCandidates.filter((candidate) => {
    const matchesSearch =
      candidate.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      candidate.email.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesJob = jobFilter === "all" || candidate.jobId === jobFilter
    return matchesSearch && matchesJob
  })

  // Group candidates by stage
  const candidatesByStage = STAGES.reduce(
    (acc, stage) => {
      acc[stage.id] = filteredCandidates.filter((candidate) => candidate.stage === stage.id)
      return acc
    },
    {} as Record<string, Candidate[]>,
  )

  // Update stage counts
  const stagesWithCounts = STAGES.map((stage) => ({
    ...stage,
    count: candidatesByStage[stage.id]?.length || 0,
  }))

  const handleDragEnd = async (result: DropResult) => {
    const { destination, source, draggableId } = result

    if (!destination) return
    if (destination.droppableId === source.droppableId && destination.index === source.index) return

    const candidateId = draggableId
    const newStage = destination.droppableId as Candidate["stage"]

    // Optimistic update
    setAllCandidates((prev) =>
      prev.map((candidate) => (candidate.id === candidateId ? { ...candidate, stage: newStage } : candidate)),
    )

    try {
      await mockApi.updateCandidate(candidateId, { stage: newStage })
    } catch (error) {
      console.error("Failed to update candidate stage:", error)
      // Revert optimistic update on error
      setAllCandidates((prev) =>
        prev.map((candidate) =>
          candidate.id === candidateId ? { ...candidate, stage: source.droppableId as Candidate["stage"] } : candidate,
        ),
      )
    }
  }

  const getInitials = (name: string) => {
    return name
      .split(" ")
      .map((n) => n[0])
      .join("")
      .toUpperCase()
  }

  // Get unique job IDs for filter
  const uniqueJobIds = Array.from(new Set(allCandidates.map((c) => c.jobId)))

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
              <h1 className="text-2xl font-bold text-foreground">Candidates Kanban</h1>
              <Badge variant="secondary" className="text-xs">
                {filteredCandidates.length} candidates
              </Badge>
            </div>

            <div className="flex items-center gap-2">
              <Button variant="outline" asChild>
                <Link href="/candidates">
                  <List className="w-4 h-4 mr-2" />
                  List View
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
      <div className="container mx-auto px-6 py-4 border-b border-border">
        <div className="flex flex-col sm:flex-row gap-4">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-4 h-4" />
            <Input
              placeholder="Search candidates..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10"
            />
          </div>

          <Select value={jobFilter} onValueChange={setJobFilter}>
            <SelectTrigger className="w-full sm:w-48">
              <Filter className="w-4 h-4 mr-2" />
              <SelectValue placeholder="Filter by job" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Jobs</SelectItem>
              {uniqueJobIds.map((jobId) => (
                <SelectItem key={jobId} value={jobId}>
                  Job {jobId.split("-")[1]}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Kanban Board */}
      <div className="container mx-auto px-6 py-6">
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-6 gap-4">
            {STAGES.map((stage) => (
              <Card key={stage.id} className="animate-pulse">
                <CardHeader className="pb-3">
                  <div className="h-4 bg-muted rounded w-20"></div>
                  <div className="h-3 bg-muted rounded w-8"></div>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    {Array.from({ length: 3 }).map((_, i) => (
                      <div key={i} className="h-20 bg-muted rounded"></div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        ) : (
          <DragDropContext onDragEnd={handleDragEnd}>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-6 gap-4 min-h-[600px]">
              {stagesWithCounts.map((stage) => (
                <Card key={stage.id} className="bg-card border-border flex flex-col">
                  <CardHeader className="pb-3 flex-shrink-0">
                    <div className="flex items-center justify-between">
                      <CardTitle className="text-sm font-medium">{stage.label}</CardTitle>
                      <Badge className={stage.color}>{stage.count}</Badge>
                    </div>
                  </CardHeader>

                  <Droppable droppableId={stage.id}>
                    {(provided, snapshot) => (
                      <CardContent
                        ref={provided.innerRef}
                        {...provided.droppableProps}
                        className={`flex-1 space-y-3 transition-colors ${snapshot.isDraggingOver ? "bg-muted/50" : ""}`}
                      >
                        {candidatesByStage[stage.id]?.map((candidate, index) => (
                          <Draggable key={candidate.id} draggableId={candidate.id} index={index}>
                            {(provided, snapshot) => (
                              <Card
                                ref={provided.innerRef}
                                {...provided.draggableProps}
                                {...provided.dragHandleProps}
                                className={`bg-background border-border cursor-grab active:cursor-grabbing transition-shadow ${
                                  snapshot.isDragging ? "shadow-lg rotate-2" : "hover:shadow-md"
                                }`}
                              >
                                <CardContent className="p-3">
                                  <div className="flex items-start gap-3">
                                    <Avatar className="h-8 w-8 flex-shrink-0">
                                      <AvatarFallback className="bg-primary text-primary-foreground text-xs">
                                        {getInitials(candidate.name)}
                                      </AvatarFallback>
                                    </Avatar>

                                    <div className="flex-1 min-w-0">
                                      <div className="flex items-center justify-between mb-1">
                                        <Link
                                          href={`/candidates/${candidate.id}`}
                                          className="font-medium text-sm text-card-foreground hover:text-primary transition-colors truncate"
                                        >
                                          {candidate.name}
                                        </Link>

                                        <DropdownMenu>
                                          <DropdownMenuTrigger asChild>
                                            <Button variant="ghost" size="sm" className="h-6 w-6 p-0">
                                              <MoreHorizontal className="w-3 h-3" />
                                            </Button>
                                          </DropdownMenuTrigger>
                                          <DropdownMenuContent align="end">
                                            <DropdownMenuItem asChild>
                                              <Link href={`/candidates/${candidate.id}`}>
                                                <User className="w-3 h-3 mr-2" />
                                                View Profile
                                              </Link>
                                            </DropdownMenuItem>
                                            <DropdownMenuItem>
                                              <Mail className="w-3 h-3 mr-2" />
                                              Send Email
                                            </DropdownMenuItem>
                                          </DropdownMenuContent>
                                        </DropdownMenu>
                                      </div>

                                      <div className="space-y-1">
                                        <div className="flex items-center gap-1 text-xs text-muted-foreground">
                                          <Mail className="w-3 h-3" />
                                          <span className="truncate">{candidate.email}</span>
                                        </div>

                                        {candidate.phone && (
                                          <div className="flex items-center gap-1 text-xs text-muted-foreground">
                                            <Phone className="w-3 h-3" />
                                            <span>{candidate.phone}</span>
                                          </div>
                                        )}

                                        <div className="flex items-center gap-1 text-xs text-muted-foreground">
                                          <Calendar className="w-3 h-3" />
                                          <span>{new Date(candidate.createdAt).toLocaleDateString()}</span>
                                        </div>
                                      </div>
                                    </div>
                                  </div>
                                </CardContent>
                              </Card>
                            )}
                          </Draggable>
                        ))}
                        {provided.placeholder}

                        {candidatesByStage[stage.id]?.length === 0 && (
                          <div className="text-center py-8 text-muted-foreground">
                            <User className="w-8 h-8 mx-auto mb-2 opacity-50" />
                            <p className="text-sm">No candidates</p>
                          </div>
                        )}
                      </CardContent>
                    )}
                  </Droppable>
                </Card>
              ))}
            </div>
          </DragDropContext>
        )}

        {/* Summary */}
        {!loading && (
          <div className="mt-6 text-center text-sm text-muted-foreground">
            Showing {filteredCandidates.length} of {allCandidates.length} candidates
            {searchTerm && ` matching "${searchTerm}"`}
            {jobFilter !== "all" && ` for selected job`}
          </div>
        )}
      </div>
    </div>
  )
}
