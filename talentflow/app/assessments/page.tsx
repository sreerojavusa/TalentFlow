"use client"

import { useState, useEffect } from "react"
import { Plus, Search, FileText, Edit, Eye, MoreHorizontal } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import type { Job, Assessment } from "@/lib/types"
import { mockApi } from "@/lib/mock-api"
import Link from "next/link"

export default function AssessmentsPage() {
  const [jobs, setJobs] = useState<Job[]>([])
  const [assessments, setAssessments] = useState<Assessment[]>([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState("")

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true)

        // Fetch all jobs
        const jobsResponse = await mockApi.getJobs({ page: 1, pageSize: 100 })
        setJobs(jobsResponse.data)

        // Fetch assessments for each job
        const assessmentPromises = jobsResponse.data.map((job) => mockApi.getAssessment(job.id))
        const assessmentResponses = await Promise.all(assessmentPromises)

        const validAssessments = assessmentResponses.map((response) => response.data).filter(Boolean) as Assessment[]

        setAssessments(validAssessments)
      } catch (error) {
        console.error("Failed to fetch data:", error)
      } finally {
        setLoading(false)
      }
    }

    fetchData()
  }, [])

  const filteredJobs = jobs.filter((job) => job.title.toLowerCase().includes(searchTerm.toLowerCase()))

  const getAssessmentForJob = (jobId: string) => {
    return assessments.find((assessment) => assessment.jobId === jobId)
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
              <h1 className="text-2xl font-bold text-foreground">Assessments</h1>
              <Badge variant="secondary" className="text-xs">
                {assessments.length} created
              </Badge>
            </div>
          </div>
        </div>
      </header>

      {/* Content */}
      <div className="container mx-auto px-6 py-6">
        {/* Search */}
        <div className="flex gap-4 mb-6">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-4 h-4" />
            <Input
              placeholder="Search jobs..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10"
            />
          </div>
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
                  <div className="h-8 bg-muted rounded"></div>
                </CardContent>
              </Card>
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredJobs.map((job) => {
              const assessment = getAssessmentForJob(job.id)

              return (
                <Card key={job.id} className="bg-card border-border">
                  <CardHeader className="pb-3">
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-2">
                          <Badge variant={job.status === "active" ? "default" : "secondary"}>{job.status}</Badge>
                          {assessment && (
                            <Badge variant="outline" className="bg-green-50 text-green-700">
                              <FileText className="w-3 h-3 mr-1" />
                              Assessment Ready
                            </Badge>
                          )}
                        </div>
                        <CardTitle className="text-lg text-card-foreground line-clamp-2">{job.title}</CardTitle>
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
                          {assessment ? (
                            <>
                              <DropdownMenuItem asChild>
                                <Link href={`/assessments/${job.id}/edit`}>
                                  <Edit className="w-4 h-4 mr-2" />
                                  Edit Assessment
                                </Link>
                              </DropdownMenuItem>
                              <DropdownMenuItem asChild>
                                <Link href={`/assessments/${job.id}/preview`}>
                                  <Eye className="w-4 h-4 mr-2" />
                                  Preview
                                </Link>
                              </DropdownMenuItem>
                            </>
                          ) : (
                            <DropdownMenuItem asChild>
                              <Link href={`/assessments/${job.id}/create`}>
                                <Plus className="w-4 h-4 mr-2" />
                                Create Assessment
                              </Link>
                            </DropdownMenuItem>
                          )}
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </div>
                  </CardHeader>

                  <CardContent>
                    {assessment ? (
                      <div className="space-y-3">
                        <div>
                          <h4 className="font-medium text-card-foreground mb-1">{assessment.title}</h4>
                          <p className="text-sm text-muted-foreground line-clamp-2">{assessment.description}</p>
                        </div>

                        <div className="flex items-center justify-between text-sm">
                          <span className="text-muted-foreground">{assessment.sections.length} sections</span>
                          <span className="text-muted-foreground">
                            {assessment.sections.reduce((total, section) => total + section.questions.length, 0)}{" "}
                            questions
                          </span>
                        </div>

                        <div className="flex gap-2">
                          <Button size="sm" className="flex-1" asChild>
                            <Link href={`/assessments/${job.id}/edit`}>
                              <Edit className="w-3 h-3 mr-1" />
                              Edit
                            </Link>
                          </Button>
                          <Button size="sm" variant="outline" asChild>
                            <Link href={`/assessments/${job.id}/preview`}>
                              <Eye className="w-3 h-3 mr-1" />
                              Preview
                            </Link>
                          </Button>
                        </div>
                      </div>
                    ) : (
                      <div className="text-center py-6">
                        <FileText className="w-8 h-8 text-muted-foreground mx-auto mb-2" />
                        <p className="text-sm text-muted-foreground mb-3">No assessment created yet</p>
                        <Button size="sm" asChild>
                          <Link href={`/assessments/${job.id}/create`}>
                            <Plus className="w-3 h-3 mr-1" />
                            Create Assessment
                          </Link>
                        </Button>
                      </div>
                    )}
                  </CardContent>
                </Card>
              )
            })}
          </div>
        )}
      </div>
    </div>
  )
}
