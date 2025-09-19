"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { Checkbox } from "@/components/ui/checkbox"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Upload } from "lucide-react"
import type { Assessment, AssessmentQuestion } from "@/lib/types"

interface AssessmentPreviewProps {
  assessment: Assessment
}

export function AssessmentPreview({ assessment }: AssessmentPreviewProps) {
  const [responses, setResponses] = useState<Record<string, any>>({})

  const updateResponse = (questionId: string, value: any) => {
    setResponses((prev) => ({ ...prev, [questionId]: value }))
  }

  const shouldShowQuestion = (question: AssessmentQuestion) => {
    if (!question.conditionalLogic) return true

    const dependentValue = responses[question.conditionalLogic.dependsOn]
    return dependentValue === question.conditionalLogic.showWhen
  }

  const renderQuestion = (question: AssessmentQuestion) => {
    if (!shouldShowQuestion(question)) return null

    const response = responses[question.id]

    return (
      <div key={question.id} className="space-y-3">
        <div className="flex items-center gap-2">
          <Label className="text-sm font-medium">{question.question}</Label>
          {question.required && (
            <Badge variant="destructive" className="text-xs">
              Required
            </Badge>
          )}
        </div>

        {question.type === "short-text" && (
          <Input
            value={response || ""}
            onChange={(e) => updateResponse(question.id, e.target.value)}
            placeholder="Your answer..."
          />
        )}

        {question.type === "long-text" && (
          <Textarea
            value={response || ""}
            onChange={(e) => updateResponse(question.id, e.target.value)}
            placeholder="Your answer..."
            rows={4}
          />
        )}

        {question.type === "single-choice" && question.options && (
          <RadioGroup value={response || ""} onValueChange={(value) => updateResponse(question.id, value)}>
            {question.options.map((option, index) => (
              <div key={index} className="flex items-center space-x-2">
                <RadioGroupItem value={option} id={`${question.id}-${index}`} />
                <Label htmlFor={`${question.id}-${index}`} className="text-sm">
                  {option}
                </Label>
              </div>
            ))}
          </RadioGroup>
        )}

        {question.type === "multi-choice" && question.options && (
          <div className="space-y-2">
            {question.options.map((option, index) => {
              const selectedOptions = response || []
              const isChecked = selectedOptions.includes(option)

              return (
                <div key={index} className="flex items-center space-x-2">
                  <Checkbox
                    id={`${question.id}-${index}`}
                    checked={isChecked}
                    onCheckedChange={(checked) => {
                      const newSelection = checked
                        ? [...selectedOptions, option]
                        : selectedOptions.filter((item: string) => item !== option)
                      updateResponse(question.id, newSelection)
                    }}
                  />
                  <Label htmlFor={`${question.id}-${index}`} className="text-sm">
                    {option}
                  </Label>
                </div>
              )
            })}
          </div>
        )}

        {question.type === "numeric" && (
          <Input
            type="number"
            value={response || ""}
            onChange={(e) => updateResponse(question.id, Number(e.target.value))}
            placeholder="Enter a number..."
            min={question.validation?.min}
            max={question.validation?.max}
          />
        )}

        {question.type === "file-upload" && (
          <div className="border-2 border-dashed border-border rounded-lg p-6 text-center">
            <Upload className="w-8 h-8 text-muted-foreground mx-auto mb-2" />
            <p className="text-sm text-muted-foreground mb-2">Click to upload or drag and drop</p>
            <Button variant="outline" size="sm">
              Choose File
            </Button>
          </div>
        )}

        {/* Validation hints */}
        {question.validation && (
          <div className="text-xs text-muted-foreground">
            {question.validation.minLength && question.validation.maxLength && (
              <span>
                Length: {question.validation.minLength}-{question.validation.maxLength} characters
              </span>
            )}
            {question.validation.min !== undefined && question.validation.max !== undefined && (
              <span>
                Range: {question.validation.min}-{question.validation.max}
              </span>
            )}
          </div>
        )}
      </div>
    )
  }

  if (assessment.sections.length === 0) {
    return (
      <div className="text-center py-8">
        <p className="text-muted-foreground">Add sections and questions to see the preview</p>
      </div>
    )
  }

  return (
    <div className="space-y-6 max-h-96 overflow-y-auto">
      <div className="space-y-2">
        <h3 className="text-lg font-semibold">{assessment.title}</h3>
        {assessment.description && <p className="text-sm text-muted-foreground">{assessment.description}</p>}
      </div>

      {assessment.sections.map((section) => (
        <Card key={section.id} className="bg-muted/30">
          <CardHeader className="pb-3">
            <CardTitle className="text-base">{section.title}</CardTitle>
            {section.description && <CardDescription className="text-sm">{section.description}</CardDescription>}
          </CardHeader>
          <CardContent className="space-y-4">{section.questions.map(renderQuestion)}</CardContent>
        </Card>
      ))}

      <Button className="w-full">Submit Assessment</Button>
    </div>
  )
}
