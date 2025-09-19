"use client"

import { useState, useEffect } from "react"
import { Plus, Search, Filter, MoreHorizontal, Edit, Archive, GripVertical } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import type { Job } from "@/lib/types"
import { mockApi } from "@/lib/mock-api"
import { JobForm } from "@/components/job-form"
import { DragDropContext, Droppable, Draggable, type DropResult } from "@hello-pangea/dnd"
import Link from "next/link"

export default function JobsPage() {
  const [jobs, setJobs] = useState<Job[]>([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState("")
  const [statusFilter, setStatusFilter] = useState<string>("all")
  const [currentPage, setCurrentPage] = useState(1)
  const [totalPages, setTotalPages] = useState(1)
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false)
  const [editingJob, setEditingJob] = useState<Job | null>(null)
  const [draggedJobs, setDraggedJobs] = useState<Job[]>([])

  const pageSize = 12

  const fetchJobs = async () => {
    try {
      setLoading(true)
      const response = await mockApi.getJobs({
        search: searchTerm,
        status: statusFilter === "all" ? undefined : statusFilter,
        page: currentPage,
        pageSize,
        sort: "order",
      })
      setJobs(response.data)
      setDraggedJobs(response.data)
      setTotalPages(response.pagination.totalPages)
    } catch (error) {
      console.error("Failed to fetch jobs:", error)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchJobs()
  }, [searchTerm, statusFilter, currentPage])

  const handleCreateJob = async (jobData: Omit<Job, "id" | "createdAt" | "updatedAt">) => {
    try {
      await mockApi.createJob(jobData)
      setIsCreateDialogOpen(false)
      fetchJobs()
    } catch (error) {
      console.error("Failed to create job:", error)
    }
  }

  const handleUpdateJob = async (jobData: Omit<Job, "id" | "createdAt" | "updatedAt">) => {
    if (!editingJob) return

    try {
      await mockApi.updateJob(editingJob.id, jobData)
      setEditingJob(null)
      fetchJobs()
    } catch (error) {
      console.error("Failed to update job:", error)
    }
  }

  const handleArchiveJob = async (job: Job) => {
    try {
      await mockApi.updateJob(job.id, {
        status: job.status === "active" ? "archived" : "active",
      })
      fetchJobs()
    } catch (error) {
      console.error("Failed to archive job:", error)
    }
  }

  const handleDragEnd = async (result: DropResult) => {
    if (!result.destination) return

    const items = Array.from(draggedJobs)
    const [reorderedItem] = items.splice(result.source.index, 1)
    items.splice(result.destination.index, 0, reorderedItem)

    // Optimistic update
    setDraggedJobs(items)

    try {
      await mockApi.reorderJob(reorderedItem.id, result.source.index, result.destination.index)
      fetchJobs() // Refresh to get updated order
    } catch (error) {
      console.error("Failed to reorder job:", error)
      // Rollback on failure
      setDraggedJobs(jobs)
    }
  }

  const getStatusColor = (status: string) => {
    return status === "active" ? "bg-green-100 text-green-800" : "bg-gray-100 text-gray-800"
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
              <h1 className="text-2xl font-bold text-foreground">Jobs Board</h1>
            </div>

            <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
              <DialogTrigger asChild>
                <Button>
                  <Plus className="w-4 h-4 mr-2" />
                  Create Job
                </Button>
              </DialogTrigger>
              <DialogContent className="max-w-2xl">
                <DialogHeader>
                  <DialogTitle>Create New Job</DialogTitle>
                  <DialogDescription>Add a new job posting to your board</DialogDescription>
                </DialogHeader>
                <JobForm onSubmit={handleCreateJob} />
              </DialogContent>
            </Dialog>
          </div>
        </div>
      </header>

      {/* Filters */}
      <div className="container mx-auto px-6 py-6">
        <div className="flex flex-col sm:flex-row gap-4 mb-6">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-4 h-4" />
            <Input
              placeholder="Search jobs..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10"
            />
          </div>

          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className="w-full sm:w-48">
              <Filter className="w-4 h-4 mr-2" />
              <SelectValue placeholder="Filter by status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Jobs</SelectItem>
              <SelectItem value="active">Active</SelectItem>
              <SelectItem value="archived">Archived</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {/* Jobs Grid */}
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {Array.from({ length: 6 }).map((_, i) => (
              <Card key={i} className="animate-pulse">
                <CardHeader>
                  <div className="h-4 bg-muted rounded w-3/4"></div>
                  <div className="h-3 bg-muted rounded w-1/2"></div>
                </CardHeader>
                <CardContent>
                  <div className="space-y-2">
                    <div className="h-3 bg-muted rounded"></div>
                    <div className="h-3 bg-muted rounded w-2/3"></div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        ) : (
          <DragDropContext onDragEnd={handleDragEnd}>
            <Droppable droppableId="jobs-list">
              {(provided) => (
                <div
                  {...provided.droppableProps}
                  ref={provided.innerRef}
                  className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
                >
                  {draggedJobs.map((job, index) => (
                    <Draggable key={job.id} draggableId={job.id} index={index}>
                      {(provided, snapshot) => (
                        <Card
                          ref={provided.innerRef}
                          {...provided.draggableProps}
                          className={`bg-card border-border transition-shadow ${
                            snapshot.isDragging ? "shadow-lg" : ""
                          }`}
                        >
                          <CardHeader className="pb-3">
                            <div className="flex items-start justify-between">
                              <div className="flex-1">
                                <div className="flex items-center gap-2 mb-2">
                                  <div {...provided.dragHandleProps}>
                                    <GripVertical className="w-4 h-4 text-muted-foreground cursor-grab" />
                                  </div>
                                  <Badge className={getStatusColor(job.status)}>{job.status}</Badge>
                                </div>
                                <CardTitle className="text-lg text-card-foreground line-clamp-2">
                                  <Link href={`/jobs/${job.id}`} className="hover:text-primary transition-colors">
                                    {job.title}
                                  </Link>
                                </CardTitle>
                                <CardDescription className="text-sm">
                                  {job.location} • {job.type}
                                </CardDescription>
                              </div>

                              <DropdownMenu>
                                <DropdownMenuTrigger asChild>
                                  <Button variant="ghost" size="sm">
                                    <MoreHorizontal className="w-4 h-4" />
                                  </Button>
                                </DropdownMenuTrigger>
                                <DropdownMenuContent align="end">
                                  <DropdownMenuItem onClick={() => setEditingJob(job)}>
                                    <Edit className="w-4 h-4 mr-2" />
                                    Edit
                                  </DropdownMenuItem>
                                  <DropdownMenuItem onClick={() => handleArchiveJob(job)}>
                                    <Archive className="w-4 h-4 mr-2" />
                                    {job.status === "active" ? "Archive" : "Unarchive"}
                                  </DropdownMenuItem>
                                </DropdownMenuContent>
                              </DropdownMenu>
                            </div>
                          </CardHeader>

                          <CardContent>
                            <p className="text-sm text-muted-foreground mb-3 line-clamp-2">{job.description}</p>

                            <div className="flex flex-wrap gap-1 mb-3">
                              {job.tags.slice(0, 3).map((tag) => (
                                <Badge key={tag} variant="outline" className="text-xs">
                                  {tag}
                                </Badge>
                              ))}
                              {job.tags.length > 3 && (
                                <Badge variant="outline" className="text-xs">
                                  +{job.tags.length - 3}
                                </Badge>
                              )}
                            </div>

                            <div className="text-xs text-muted-foreground">
                              Created {new Date(job.createdAt).toLocaleDateString()}
                            </div>
                          </CardContent>
                        </Card>
                      )}
                    </Draggable>
                  ))}
                  {provided.placeholder}
                </div>
              )}
            </Droppable>
          </DragDropContext>
        )}

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="flex justify-center items-center gap-2 mt-8">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setCurrentPage((prev) => Math.max(1, prev - 1))}
              disabled={currentPage === 1}
            >
              Previous
            </Button>

            <div className="flex items-center gap-1">
              {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                const page = i + 1
                return (
                  <Button
                    key={page}
                    variant={currentPage === page ? "default" : "outline"}
                    size="sm"
                    onClick={() => setCurrentPage(page)}
                  >
                    {page}
                  </Button>
                )
              })}
            </div>

            <Button
              variant="outline"
              size="sm"
              onClick={() => setCurrentPage((prev) => Math.min(totalPages, prev + 1))}
              disabled={currentPage === totalPages}
            >
              Next
            </Button>
          </div>
        )}
      </div>

      {/* Edit Dialog */}
      <Dialog open={!!editingJob} onOpenChange={() => setEditingJob(null)}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Edit Job</DialogTitle>
            <DialogDescription>Update job posting details</DialogDescription>
          </DialogHeader>
          {editingJob && <JobForm initialData={editingJob} onSubmit={handleUpdateJob} />}
        </DialogContent>
      </Dialog>
    </div>
  )
}
