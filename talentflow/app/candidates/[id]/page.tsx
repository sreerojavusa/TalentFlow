"use client"

import { useState, useEffect } from "react"
import { useParams } from "next/navigation"
import Link from "next/link"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Separator } from "@/components/ui/separator"
import { Textarea } from "@/components/ui/textarea"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { ArrowLeft, Mail, Phone, Calendar, FileText, MessageSquare, Clock, User } from "lucide-react"
import type { Candidate, CandidateTimelineEvent } from "@/lib/types"
import { mockApi } from "@/lib/mock-api"

export default function CandidateProfilePage() {
  const params = useParams()
  const candidateId = params.id as string
  const [candidate, setCandidate] = useState<Candidate | null>(null)
  const [timeline, setTimeline] = useState<CandidateTimelineEvent[]>([])
  const [loading, setLoading] = useState(true)
  const [newNote, setNewNote] = useState("")

  useEffect(() => {
    const fetchCandidateData = async () => {
      try {
        setLoading(true)

        // Fetch candidate data
        const candidatesResponse = await mockApi.getCandidates({ page: 1, pageSize: 1000 })
        const foundCandidate = candidatesResponse.data.find((c) => c.id === candidateId)
        setCandidate(foundCandidate || null)

        // Fetch timeline
        if (foundCandidate) {
          const timelineResponse = await mockApi.getCandidateTimeline(candidateId)
          setTimeline(timelineResponse.data)
        }
      } catch (error) {
        console.error("Failed to fetch candidate data:", error)
      } finally {
        setLoading(false)
      }
    }

    fetchCandidateData()
  }, [candidateId])

  const getInitials = (name: string) => {
    return name
      .split(" ")
      .map((n) => n[0])
      .join("")
      .toUpperCase()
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

  const handleStageChange = async (newStage: string) => {
    if (!candidate) return

    try {
      await mockApi.updateCandidate(candidate.id, {
        stage: newStage as Candidate["stage"],
      })

      setCandidate((prev) => (prev ? { ...prev, stage: newStage as Candidate["stage"] } : null))

      // Refresh timeline
      const timelineResponse = await mockApi.getCandidateTimeline(candidateId)
      setTimeline(timelineResponse.data)
    } catch (error) {
      console.error("Failed to update candidate stage:", error)
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-background">
        <div className="container mx-auto px-6 py-8">
          <div className="animate-pulse space-y-6">
            <div className="h-8 bg-muted rounded w-1/3"></div>
            <div className="h-32 bg-muted rounded"></div>
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <div className="lg:col-span-2 space-y-6">
                <div className="h-48 bg-muted rounded"></div>
              </div>
              <div className="h-64 bg-muted rounded"></div>
            </div>
          </div>
        </div>
      </div>
    )
  }

  if (!candidate) {
    return (
      <div className="min-h-screen bg-background">
        <div className="container mx-auto px-6 py-8">
          <div className="text-center">
            <h1 className="text-2xl font-bold text-foreground mb-4">Candidate Not Found</h1>
            <p className="text-muted-foreground mb-6">
              The candidate you're looking for doesn't exist or has been removed.
            </p>
            <Button asChild>
              <Link href="/candidates">
                <ArrowLeft className="w-4 h-4 mr-2" />
                Back to Candidates
              </Link>
            </Button>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-6 py-8">
        {/* Header */}
        <div className="flex items-center gap-4 mb-6">
          <Button variant="ghost" size="sm" asChild>
            <Link href="/candidates">
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back to Candidates
            </Link>
          </Button>
        </div>

        {/* Candidate Header */}
        <Card className="mb-6">
          <CardHeader>
            <div className="flex items-start gap-6">
              <Avatar className="h-20 w-20">
                <AvatarFallback className="bg-primary text-primary-foreground text-2xl">
                  {getInitials(candidate.name)}
                </AvatarFallback>
              </Avatar>

              <div className="flex-1">
                <div className="flex items-center gap-2 mb-2">
                  <Badge className={getStageColor(candidate.stage)}>{candidate.stage}</Badge>
                </div>
                <CardTitle className="text-3xl text-card-foreground mb-2">{candidate.name}</CardTitle>
                <CardDescription className="flex items-center gap-4 text-base">
                  <span className="flex items-center gap-1">
                    <Mail className="w-4 h-4" />
                    {candidate.email}
                  </span>
                  {candidate.phone && (
                    <span className="flex items-center gap-1">
                      <Phone className="w-4 h-4" />
                      {candidate.phone}
                    </span>
                  )}
                  <span className="flex items-center gap-1">
                    <Calendar className="w-4 h-4" />
                    Applied {new Date(candidate.createdAt).toLocaleDateString()}
                  </span>
                </CardDescription>
              </div>

              <div className="flex gap-2">
                <Button variant="outline">
                  <Mail className="w-4 h-4 mr-2" />
                  Send Email
                </Button>
                <Button>
                  <FileText className="w-4 h-4 mr-2" />
                  View Resume
                </Button>
              </div>
            </div>
          </CardHeader>
        </Card>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-6">
            {/* Timeline */}
            <Card>
              <CardHeader>
                <CardTitle>Timeline</CardTitle>
                <CardDescription>Track the candidate's progress through the hiring process</CardDescription>
              </CardHeader>
              <CardContent>
                {timeline.length === 0 ? (
                  <div className="text-center py-8">
                    <Clock className="w-8 h-8 text-muted-foreground mx-auto mb-2" />
                    <p className="text-muted-foreground">No timeline events yet</p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {timeline.map((event) => (
                      <div key={event.id} className="flex gap-4">
                        <div className="w-2 h-2 bg-primary rounded-full mt-2 flex-shrink-0"></div>
                        <div className="flex-1">
                          <p className="text-sm text-card-foreground">{event.description}</p>
                          <p className="text-xs text-muted-foreground">{new Date(event.createdAt).toLocaleString()}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Notes */}
            <Card>
              <CardHeader>
                <CardTitle>Notes</CardTitle>
                <CardDescription>Add notes about the candidate (supports @mentions)</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <Textarea
                    placeholder="Add a note about this candidate... Use @name to mention team members"
                    value={newNote}
                    onChange={(e) => setNewNote(e.target.value)}
                    rows={3}
                  />
                  <Button size="sm">
                    <MessageSquare className="w-4 h-4 mr-2" />
                    Add Note
                  </Button>
                </div>

                {candidate.notes && candidate.notes.length > 0 ? (
                  <div className="mt-6 space-y-4">
                    {candidate.notes.map((note) => (
                      <div key={note.id} className="border-l-2 border-primary pl-4">
                        <p className="text-sm text-card-foreground">{note.content}</p>
                        <div className="flex items-center gap-2 mt-1">
                          <span className="text-xs text-muted-foreground">by {note.author}</span>
                          <span className="text-xs text-muted-foreground">
                            {new Date(note.createdAt).toLocaleString()}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="mt-6 text-center py-4">
                    <MessageSquare className="w-8 h-8 text-muted-foreground mx-auto mb-2" />
                    <p className="text-muted-foreground">No notes yet</p>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Stage Management</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-2 gap-2">
                  {[
                    { stage: "applied", label: "Applied" },
                    { stage: "screen", label: "Screen" },
                    { stage: "tech", label: "Technical" },
                    { stage: "offer", label: "Offer" },
                    { stage: "hired", label: "Hired" },
                    { stage: "rejected", label: "Rejected" },
                  ].map(({ stage, label }) => (
                    <Button
                      key={stage}
                      variant={candidate.stage === stage ? "default" : "outline"}
                      size="sm"
                      onClick={() => handleStageChange(stage)}
                      className="text-xs"
                    >
                      {label}
                    </Button>
                  ))}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Quick Actions</CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                <Button className="w-full bg-transparent" variant="outline">
                  <Mail className="w-4 h-4 mr-2" />
                  Send Email
                </Button>
                <Button className="w-full bg-transparent" variant="outline">
                  <Phone className="w-4 h-4 mr-2" />
                  Schedule Call
                </Button>
                <Button className="w-full bg-transparent" variant="outline">
                  <FileText className="w-4 h-4 mr-2" />
                  View Resume
                </Button>
                <Button className="w-full bg-transparent" variant="outline">
                  <User className="w-4 h-4 mr-2" />
                  View Assessment
                </Button>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Candidate Info</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <h4 className="font-medium text-foreground mb-1">Email</h4>
                  <p className="text-muted-foreground text-sm">{candidate.email}</p>
                </div>

                {candidate.phone && (
                  <>
                    <Separator />
                    <div>
                      <h4 className="font-medium text-foreground mb-1">Phone</h4>
                      <p className="text-muted-foreground text-sm">{candidate.phone}</p>
                    </div>
                  </>
                )}

                <Separator />

                <div>
                  <h4 className="font-medium text-foreground mb-1">Applied</h4>
                  <p className="text-muted-foreground text-sm">{new Date(candidate.createdAt).toLocaleDateString()}</p>
                </div>

                <Separator />

                <div>
                  <h4 className="font-medium text-foreground mb-1">Current Stage</h4>
                  <Badge className={getStageColor(candidate.stage)}>{candidate.stage}</Badge>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  )
}
