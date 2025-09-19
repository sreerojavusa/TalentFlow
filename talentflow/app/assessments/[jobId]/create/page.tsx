"use client"

import { useState, useEffect } from "react"
import { useParams, useRouter } from "next/navigation"
import Link from "next/link"
import { ArrowLeft, Plus, Save, Eye, GripVertical, Trash2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Checkbox } from "@/components/ui/checkbox"
import type { Job, Assessment, AssessmentSection, AssessmentQuestion } from "@/lib/types"
import { mockApi } from "@/lib/mock-api"
import { DragDropContext, Droppable, Draggable, type DropResult } from "@hello-pangea/dnd"
import { AssessmentPreview } from "@/components/assessment-preview"

export default function CreateAssessmentPage() {
  const params = useParams()
  const router = useRouter()
  const jobId = params.jobId as string

  const [job, setJob] = useState<Job | null>(null)
  const [assessment, setAssessment] = useState<Assessment>({
    id: "",
    jobId,
    title: "",
    description: "",
    sections: [],
    createdAt: new Date(),
    updatedAt: new Date(),
  })
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [showPreview, setShowPreview] = useState(false)

  useEffect(() => {
    const fetchJob = async () => {
      try {
        const response = await mockApi.getJobs({ page: 1, pageSize: 100 })
        const foundJob = response.data.find((j) => j.id === jobId)
        setJob(foundJob || null)

        if (foundJob) {
          setAssessment((prev) => ({
            ...prev,
            title: `${foundJob.title} Assessment`,
          }))
        }
      } catch (error) {
        console.error("Failed to fetch job:", error)
      } finally {
        setLoading(false)
      }
    }

    fetchJob()
  }, [jobId])

  const addSection = () => {
    const newSection: AssessmentSection = {
      id: `section-${Date.now()}`,
      title: "New Section",
      description: "",
      questions: [],
      order: assessment.sections.length,
    }

    setAssessment((prev) => ({
      ...prev,
      sections: [...prev.sections, newSection],
    }))
  }

  const updateSection = (sectionId: string, updates: Partial<AssessmentSection>) => {
    setAssessment((prev) => ({
      ...prev,
      sections: prev.sections.map((section) => (section.id === sectionId ? { ...section, ...updates } : section)),
    }))
  }

  const deleteSection = (sectionId: string) => {
    setAssessment((prev) => ({
      ...prev,
      sections: prev.sections.filter((section) => section.id !== sectionId),
    }))
  }

  const addQuestion = (sectionId: string) => {
    const newQuestion: AssessmentQuestion = {
      id: `question-${Date.now()}`,
      type: "short-text",
      question: "New Question",
      required: false,
      order: 0,
    }

    setAssessment((prev) => ({
      ...prev,
      sections: prev.sections.map((section) =>
        section.id === sectionId
          ? {
              ...section,
              questions: [...section.questions, { ...newQuestion, order: section.questions.length }],
            }
          : section,
      ),
    }))
  }

  const updateQuestion = (sectionId: string, questionId: string, updates: Partial<AssessmentQuestion>) => {
    setAssessment((prev) => ({
      ...prev,
      sections: prev.sections.map((section) =>
        section.id === sectionId
          ? {
              ...section,
              questions: section.questions.map((question) =>
                question.id === questionId ? { ...question, ...updates } : question,
              ),
            }
          : section,
      ),
    }))
  }

  const deleteQuestion = (sectionId: string, questionId: string) => {
    setAssessment((prev) => ({
      ...prev,
      sections: prev.sections.map((section) =>
        section.id === sectionId
          ? {
              ...section,
              questions: section.questions.filter((question) => question.id !== questionId),
            }
          : section,
      ),
    }))
  }

  const handleDragEnd = (result: DropResult) => {
    if (!result.destination) return

    const { source, destination, type } = result

    if (type === "section") {
      const newSections = Array.from(assessment.sections)
      const [reorderedSection] = newSections.splice(source.index, 1)
      newSections.splice(destination.index, 0, reorderedSection)

      setAssessment((prev) => ({
        ...prev,
        sections: newSections.map((section, index) => ({ ...section, order: index })),
      }))
    } else if (type === "question") {
      const sectionId = source.droppableId
      const section = assessment.sections.find((s) => s.id === sectionId)
      if (!section) return

      const newQuestions = Array.from(section.questions)
      const [reorderedQuestion] = newQuestions.splice(source.index, 1)
      newQuestions.splice(destination.index, 0, reorderedQuestion)

      updateSection(sectionId, {
        questions: newQuestions.map((question, index) => ({ ...question, order: index })),
      })
    }
  }

  const saveAssessment = async () => {
    try {
      setSaving(true)
      await mockApi.saveAssessment(jobId, assessment)
      router.push("/assessments")
    } catch (error) {
      console.error("Failed to save assessment:", error)
    } finally {
      setSaving(false)
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-background">
        <div className="container mx-auto px-6 py-8">
          <div className="animate-pulse space-y-6">
            <div className="h-8 bg-muted rounded w-1/3"></div>
            <div className="h-32 bg-muted rounded"></div>
          </div>
        </div>
      </div>
    )
  }

  if (!job) {
    return (
      <div className="min-h-screen bg-background">
        <div className="container mx-auto px-6 py-8">
          <div className="text-center">
            <h1 className="text-2xl font-bold text-foreground mb-4">Job Not Found</h1>
            <Button asChild>
              <Link href="/assessments">
                <ArrowLeft className="w-4 h-4 mr-2" />
                Back to Assessments
              </Link>
            </Button>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b border-border bg-card sticky top-0 z-10">
        <div className="container mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <Button variant="ghost" size="sm" asChild>
                <Link href="/assessments">
                  <ArrowLeft className="w-4 h-4 mr-2" />
                  Back
                </Link>
              </Button>
              <div>
                <h1 className="text-xl font-bold text-foreground">Create Assessment</h1>
                <p className="text-sm text-muted-foreground">{job.title}</p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <Button variant="outline" onClick={() => setShowPreview(!showPreview)}>
                <Eye className="w-4 h-4 mr-2" />
                {showPreview ? "Hide Preview" : "Show Preview"}
              </Button>
              <Button onClick={saveAssessment} disabled={saving}>
                <Save className="w-4 h-4 mr-2" />
                {saving ? "Saving..." : "Save Assessment"}
              </Button>
            </div>
          </div>
        </div>
      </header>

      <div className="container mx-auto px-6 py-6">
        <div className={`grid gap-6 ${showPreview ? "grid-cols-1 lg:grid-cols-2" : "grid-cols-1"}`}>
          {/* Builder */}
          <div className="space-y-6">
            {/* Assessment Details */}
            <Card>
              <CardHeader>
                <CardTitle>Assessment Details</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="title">Title</Label>
                  <Input
                    id="title"
                    value={assessment.title}
                    onChange={(e) => setAssessment((prev) => ({ ...prev, title: e.target.value }))}
                    placeholder="Assessment title"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="description">Description</Label>
                  <Textarea
                    id="description"
                    value={assessment.description}
                    onChange={(e) => setAssessment((prev) => ({ ...prev, description: e.target.value }))}
                    placeholder="Brief description of the assessment"
                    rows={3}
                  />
                </div>
              </CardContent>
            </Card>

            {/* Sections */}
            <DragDropContext onDragEnd={handleDragEnd}>
              <Droppable droppableId="sections" type="section">
                {(provided) => (
                  <div {...provided.droppableProps} ref={provided.innerRef} className="space-y-4">
                    {assessment.sections.map((section, sectionIndex) => (
                      <Draggable key={section.id} draggableId={section.id} index={sectionIndex}>
                        {(provided) => (
                          <Card ref={provided.innerRef} {...provided.draggableProps} className="bg-card border-border">
                            <CardHeader className="pb-3">
                              <div className="flex items-center gap-2">
                                <div {...provided.dragHandleProps}>
                                  <GripVertical className="w-4 h-4 text-muted-foreground cursor-grab" />
                                </div>
                                <div className="flex-1">
                                  <Input
                                    value={section.title}
                                    onChange={(e) => updateSection(section.id, { title: e.target.value })}
                                    className="font-semibold"
                                    placeholder="Section title"
                                  />
                                </div>
                                <Button variant="ghost" size="sm" onClick={() => deleteSection(section.id)}>
                                  <Trash2 className="w-4 h-4" />
                                </Button>
                              </div>
                              <Textarea
                                value={section.description}
                                onChange={(e) => updateSection(section.id, { description: e.target.value })}
                                placeholder="Section description (optional)"
                                rows={2}
                              />
                            </CardHeader>

                            <CardContent>
                              <Droppable droppableId={section.id} type="question">
                                {(provided) => (
                                  <div {...provided.droppableProps} ref={provided.innerRef} className="space-y-3">
                                    {section.questions.map((question, questionIndex) => (
                                      <QuestionBuilder
                                        key={question.id}
                                        question={question}
                                        index={questionIndex}
                                        onUpdate={(updates) => updateQuestion(section.id, question.id, updates)}
                                        onDelete={() => deleteQuestion(section.id, question.id)}
                                        allQuestions={assessment.sections.flatMap((s) => s.questions)}
                                      />
                                    ))}
                                    {provided.placeholder}

                                    <Button
                                      variant="outline"
                                      size="sm"
                                      onClick={() => addQuestion(section.id)}
                                      className="w-full"
                                    >
                                      <Plus className="w-4 h-4 mr-2" />
                                      Add Question
                                    </Button>
                                  </div>
                                )}
                              </Droppable>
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

            <Button onClick={addSection} variant="outline" className="w-full bg-transparent">
              <Plus className="w-4 h-4 mr-2" />
              Add Section
            </Button>
          </div>

          {/* Preview */}
          {showPreview && (
            <div className="lg:sticky lg:top-24 lg:h-fit">
              <Card>
                <CardHeader>
                  <CardTitle>Live Preview</CardTitle>
                  <CardDescription>See how candidates will experience this assessment</CardDescription>
                </CardHeader>
                <CardContent>
                  <AssessmentPreview assessment={assessment} />
                </CardContent>
              </Card>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

// Question Builder Component
interface QuestionBuilderProps {
  question: AssessmentQuestion
  index: number
  onUpdate: (updates: Partial<AssessmentQuestion>) => void
  onDelete: () => void
  allQuestions: AssessmentQuestion[]
}

function QuestionBuilder({ question, index, onUpdate, onDelete, allQuestions }: QuestionBuilderProps) {
  const addOption = () => {
    const newOptions = [...(question.options || []), "New Option"]
    onUpdate({ options: newOptions })
  }

  const updateOption = (optionIndex: number, value: string) => {
    const newOptions = [...(question.options || [])]
    newOptions[optionIndex] = value
    onUpdate({ options: newOptions })
  }

  const removeOption = (optionIndex: number) => {
    const newOptions = question.options?.filter((_, i) => i !== optionIndex) || []
    onUpdate({ options: newOptions })
  }

  return (
    <Draggable draggableId={question.id} index={index}>
      {(provided) => (
        <div
          ref={provided.innerRef}
          {...provided.draggableProps}
          className="border border-border rounded-lg p-4 bg-muted/30"
        >
          <div className="flex items-start gap-2 mb-3">
            <div {...provided.dragHandleProps}>
              <GripVertical className="w-4 h-4 text-muted-foreground cursor-grab mt-1" />
            </div>
            <div className="flex-1 space-y-3">
              <div className="flex items-center gap-2">
                <Select
                  value={question.type}
                  onValueChange={(value: AssessmentQuestion["type"]) => onUpdate({ type: value })}
                >
                  <SelectTrigger className="w-40">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="short-text">Short Text</SelectItem>
                    <SelectItem value="long-text">Long Text</SelectItem>
                    <SelectItem value="single-choice">Single Choice</SelectItem>
                    <SelectItem value="multi-choice">Multi Choice</SelectItem>
                    <SelectItem value="numeric">Numeric</SelectItem>
                    <SelectItem value="file-upload">File Upload</SelectItem>
                  </SelectContent>
                </Select>

                <div className="flex items-center space-x-2">
                  <Checkbox
                    id={`required-${question.id}`}
                    checked={question.required}
                    onCheckedChange={(checked) => onUpdate({ required: !!checked })}
                  />
                  <Label htmlFor={`required-${question.id}`} className="text-sm">
                    Required
                  </Label>
                </div>
              </div>

              <Input
                value={question.question}
                onChange={(e) => onUpdate({ question: e.target.value })}
                placeholder="Enter your question"
              />

              {/* Question Type Specific Fields */}
              {(question.type === "single-choice" || question.type === "multi-choice") && (
                <div className="space-y-2">
                  <Label className="text-sm font-medium">Options</Label>
                  {question.options?.map((option, optionIndex) => (
                    <div key={optionIndex} className="flex items-center gap-2">
                      <Input
                        value={option}
                        onChange={(e) => updateOption(optionIndex, e.target.value)}
                        placeholder={`Option ${optionIndex + 1}`}
                      />
                      <Button variant="ghost" size="sm" onClick={() => removeOption(optionIndex)}>
                        <Trash2 className="w-3 h-3" />
                      </Button>
                    </div>
                  ))}
                  <Button variant="outline" size="sm" onClick={addOption}>
                    <Plus className="w-3 h-3 mr-1" />
                    Add Option
                  </Button>
                </div>
              )}

              {question.type === "numeric" && (
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <Label className="text-sm">Min Value</Label>
                    <Input
                      type="number"
                      value={question.validation?.min || ""}
                      onChange={(e) =>
                        onUpdate({
                          validation: { ...question.validation, min: Number(e.target.value) },
                        })
                      }
                    />
                  </div>
                  <div>
                    <Label className="text-sm">Max Value</Label>
                    <Input
                      type="number"
                      value={question.validation?.max || ""}
                      onChange={(e) =>
                        onUpdate({
                          validation: { ...question.validation, max: Number(e.target.value) },
                        })
                      }
                    />
                  </div>
                </div>
              )}

              {(question.type === "short-text" || question.type === "long-text") && (
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <Label className="text-sm">Min Length</Label>
                    <Input
                      type="number"
                      value={question.validation?.minLength || ""}
                      onChange={(e) =>
                        onUpdate({
                          validation: { ...question.validation, minLength: Number(e.target.value) },
                        })
                      }
                    />
                  </div>
                  <div>
                    <Label className="text-sm">Max Length</Label>
                    <Input
                      type="number"
                      value={question.validation?.maxLength || ""}
                      onChange={(e) =>
                        onUpdate({
                          validation: { ...question.validation, maxLength: Number(e.target.value) },
                        })
                      }
                    />
                  </div>
                </div>
              )}

              {/* Conditional Logic */}
              <div className="space-y-2">
                <Label className="text-sm font-medium">Conditional Logic (Optional)</Label>
                <div className="grid grid-cols-2 gap-2">
                  <Select
                    value={question.conditionalLogic?.dependsOn || "none"}
                    onValueChange={(value) =>
                      onUpdate({
                        conditionalLogic:
                          value !== "none" ? { ...question.conditionalLogic, dependsOn: value } : undefined,
                      })
                    }
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Depends on question" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="none">None</SelectItem>
                      {allQuestions
                        .filter((q) => q.id !== question.id)
                        .map((q) => (
                          <SelectItem key={q.id} value={q.id}>
                            {q.question.substring(0, 30)}...
                          </SelectItem>
                        ))}
                    </SelectContent>
                  </Select>

                  {question.conditionalLogic?.dependsOn && (
                    <Input
                      value={question.conditionalLogic.showWhen || ""}
                      onChange={(e) =>
                        onUpdate({
                          conditionalLogic: { ...question.conditionalLogic!, showWhen: e.target.value },
                        })
                      }
                      placeholder="Show when value equals"
                    />
                  )}
                </div>
              </div>
            </div>

            <Button variant="ghost" size="sm" onClick={onDelete}>
              <Trash2 className="w-4 h-4" />
            </Button>
          </div>
        </div>
      )}
    </Draggable>
  )
}
