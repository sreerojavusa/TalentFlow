import type {
  Job,
  Candidate,
  Assessment,
  CandidateTimelineEvent,
  ApiResponse,
  PaginatedResponse,
  AssessmentResponse,
} from "./types"
import { storage } from "./storage"

// Mock data generators
const generateJobs = (): Job[] => {
  const titles = [
    "Senior Frontend Developer",
    "Backend Engineer",
    "Product Manager",
    "UX Designer",
    "Data Scientist",
    "DevOps Engineer",
    "Marketing Manager",
    "Sales Representative",
    "Customer Success Manager",
    "Technical Writer",
    "QA Engineer",
    "Mobile Developer",
    "Security Engineer",
    "Business Analyst",
    "HR Specialist",
    "Finance Manager",
    "Operations Manager",
    "Content Creator",
    "Social Media Manager",
    "Project Manager",
    "Software Architect",
    "Database Administrator",
    "Network Engineer",
    "AI Engineer",
    "Cloud Engineer",
  ]

  const tags = [
    "Remote",
    "Full-time",
    "Senior",
    "Junior",
    "Mid-level",
    "Contract",
    "Urgent",
    "Tech",
    "Marketing",
    "Sales",
  ]

  return titles.map((title, index) => ({
    id: `job-${index + 1}`,
    title,
    slug: title.toLowerCase().replace(/\s+/g, "-"),
    status: Math.random() > 0.3 ? "active" : ("archived" as const),
    tags: tags.slice(0, Math.floor(Math.random() * 4) + 1),
    order: index,
    description: `We are looking for a talented ${title} to join our growing team.`,
    requirements: ["Bachelor's degree", "3+ years experience", "Strong communication skills"],
    location: ["San Francisco", "New York", "Remote", "London", "Berlin"][Math.floor(Math.random() * 5)],
    type: ["full-time", "part-time", "contract"][Math.floor(Math.random() * 3)] as const,
    createdAt: new Date(Date.now() - Math.random() * 30 * 24 * 60 * 60 * 1000),
    updatedAt: new Date(),
  }))
}

const generateCandidates = (jobs: Job[]): Candidate[] => {
  const firstNames = ["John", "Jane", "Mike", "Sarah", "David", "Lisa", "Chris", "Emma", "Alex", "Maria"]
  const lastNames = [
    "Smith",
    "Johnson",
    "Williams",
    "Brown",
    "Jones",
    "Garcia",
    "Miller",
    "Davis",
    "Rodriguez",
    "Martinez",
  ]
  const stages = ["applied", "screen", "tech", "offer", "hired", "rejected"] as const

  const candidates: Candidate[] = []

  for (let i = 0; i < 1000; i++) {
    const firstName = firstNames[Math.floor(Math.random() * firstNames.length)]
    const lastName = lastNames[Math.floor(Math.random() * lastNames.length)]
    const jobId = jobs[Math.floor(Math.random() * jobs.length)].id

    candidates.push({
      id: `candidate-${i + 1}`,
      name: `${firstName} ${lastName}`,
      email: `${firstName.toLowerCase()}.${lastName.toLowerCase()}@email.com`,
      stage: stages[Math.floor(Math.random() * stages.length)],
      jobId,
      phone: `+1-555-${String(Math.floor(Math.random() * 9000) + 1000)}`,
      createdAt: new Date(Date.now() - Math.random() * 60 * 24 * 60 * 60 * 1000),
      updatedAt: new Date(),
    })
  }

  return candidates
}

let jobs: Job[] = []
let candidates: Candidate[] = []
let timeline: CandidateTimelineEvent[] = []

// Initialize data on first load
const initializeData = async () => {
  try {
    const isInitialized = await storage.isDataInitialized()

    if (isInitialized) {
      jobs = await storage.getJobs()
      candidates = await storage.getCandidates()
      timeline = await storage.getAllTimeline()
    } else {
      // Generate initial data
      jobs = generateJobs()
      candidates = generateCandidates(jobs)
      timeline = []

      // Save to storage
      await storage.saveJobs(jobs)
      await storage.saveCandidates(candidates)
    }
  } catch (error) {
    console.error("Failed to initialize data:", error)
    // Fallback to in-memory data
    jobs = generateJobs()
    candidates = generateCandidates(jobs)
    timeline = []
  }
}

// Initialize data immediately
initializeData()

// Utility functions
const delay = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms))
const shouldError = () => Math.random() < 0.08 // 8% error rate
const getRandomDelay = () => Math.random() * 1000 + 200 // 200-1200ms

// API functions
export const mockApi = {
  // Jobs API
  async getJobs(params: {
    search?: string
    status?: string
    page?: number
    pageSize?: number
    sort?: string
  }): Promise<PaginatedResponse<Job>> {
    await delay(getRandomDelay())

    try {
      jobs = await storage.getJobs()
    } catch (error) {
      console.error("Failed to load jobs from storage:", error)
    }

    let filteredJobs = [...jobs]

    if (params.search) {
      filteredJobs = filteredJobs.filter((job) => job.title.toLowerCase().includes(params.search!.toLowerCase()))
    }

    if (params.status) {
      filteredJobs = filteredJobs.filter((job) => job.status === params.status)
    }

    if (params.sort === "title") {
      filteredJobs.sort((a, b) => a.title.localeCompare(b.title))
    } else {
      filteredJobs.sort((a, b) => a.order - b.order)
    }

    const page = params.page || 1
    const pageSize = params.pageSize || 10
    const start = (page - 1) * pageSize
    const end = start + pageSize

    return {
      data: filteredJobs.slice(start, end),
      pagination: {
        page,
        pageSize,
        total: filteredJobs.length,
        totalPages: Math.ceil(filteredJobs.length / pageSize),
      },
    }
  },

  async createJob(jobData: Omit<Job, "id" | "createdAt" | "updatedAt">): Promise<ApiResponse<Job>> {
    await delay(getRandomDelay())

    if (shouldError()) {
      throw new Error("Failed to create job")
    }

    const newJob: Job = {
      ...jobData,
      id: `job-${Date.now()}`,
      createdAt: new Date(),
      updatedAt: new Date(),
    }

    jobs.push(newJob)

    try {
      await storage.saveJob(newJob)
    } catch (error) {
      console.error("Failed to save job to storage:", error)
    }

    return { data: newJob, success: true }
  },

  async updateJob(id: string, updates: Partial<Job>): Promise<ApiResponse<Job>> {
    await delay(getRandomDelay())

    if (shouldError()) {
      throw new Error("Failed to update job")
    }

    const jobIndex = jobs.findIndex((job) => job.id === id)
    if (jobIndex === -1) {
      throw new Error("Job not found")
    }

    jobs[jobIndex] = { ...jobs[jobIndex], ...updates, updatedAt: new Date() }

    try {
      await storage.saveJob(jobs[jobIndex])
    } catch (error) {
      console.error("Failed to update job in storage:", error)
    }

    return { data: jobs[jobIndex], success: true }
  },

  async reorderJob(id: string, fromOrder: number, toOrder: number): Promise<ApiResponse<void>> {
    await delay(getRandomDelay())

    if (shouldError()) {
      throw new Error("Failed to reorder job")
    }

    const jobIndex = jobs.findIndex((job) => job.id === id)
    if (jobIndex === -1) {
      throw new Error("Job not found")
    }

    // Update order for affected jobs
    jobs.forEach((job) => {
      if (job.order >= Math.min(fromOrder, toOrder) && job.order <= Math.max(fromOrder, toOrder)) {
        if (fromOrder < toOrder && job.order > fromOrder) {
          job.order--
        } else if (fromOrder > toOrder && job.order < fromOrder) {
          job.order++
        }
      }
    })

    jobs[jobIndex].order = toOrder

    try {
      await storage.saveJobs(jobs)
    } catch (error) {
      console.error("Failed to save job order to storage:", error)
    }

    return { data: undefined, success: true }
  },

  // Candidates API
  async getCandidates(params: {
    search?: string
    stage?: string
    page?: number
    pageSize?: number
  }): Promise<PaginatedResponse<Candidate>> {
    await delay(getRandomDelay())

    try {
      candidates = await storage.getCandidates()
    } catch (error) {
      console.error("Failed to load candidates from storage:", error)
    }

    let filteredCandidates = [...candidates]

    if (params.search) {
      filteredCandidates = filteredCandidates.filter(
        (candidate) =>
          candidate.name.toLowerCase().includes(params.search!.toLowerCase()) ||
          candidate.email.toLowerCase().includes(params.search!.toLowerCase()),
      )
    }

    if (params.stage) {
      filteredCandidates = filteredCandidates.filter((candidate) => candidate.stage === params.stage)
    }

    const page = params.page || 1
    const pageSize = params.pageSize || 50
    const start = (page - 1) * pageSize
    const end = start + pageSize

    return {
      data: filteredCandidates.slice(start, end),
      pagination: {
        page,
        pageSize,
        total: filteredCandidates.length,
        totalPages: Math.ceil(filteredCandidates.length / pageSize),
      },
    }
  },

  async updateCandidate(id: string, updates: Partial<Candidate>): Promise<ApiResponse<Candidate>> {
    await delay(getRandomDelay())

    if (shouldError()) {
      throw new Error("Failed to update candidate")
    }

    const candidateIndex = candidates.findIndex((candidate) => candidate.id === id)
    if (candidateIndex === -1) {
      throw new Error("Candidate not found")
    }

    const oldCandidate = candidates[candidateIndex]
    candidates[candidateIndex] = { ...oldCandidate, ...updates, updatedAt: new Date() }

    // Add timeline event for stage changes
    if (updates.stage && updates.stage !== oldCandidate.stage) {
      const timelineEvent: CandidateTimelineEvent = {
        id: `timeline-${Date.now()}`,
        candidateId: id,
        type: "stage_change",
        description: `Stage changed from ${oldCandidate.stage} to ${updates.stage}`,
        fromStage: oldCandidate.stage,
        toStage: updates.stage,
        createdAt: new Date(),
      }

      timeline.push(timelineEvent)

      try {
        await storage.saveTimelineEvent(timelineEvent)
      } catch (error) {
        console.error("Failed to save timeline event to storage:", error)
      }
    }

    try {
      await storage.saveCandidate(candidates[candidateIndex])
    } catch (error) {
      console.error("Failed to save candidate to storage:", error)
    }

    return { data: candidates[candidateIndex], success: true }
  },

  async getCandidateTimeline(candidateId: string): Promise<ApiResponse<CandidateTimelineEvent[]>> {
    await delay(getRandomDelay())

    try {
      const candidateTimeline = await storage.getTimelineForCandidate(candidateId)
      return { data: candidateTimeline, success: true }
    } catch (error) {
      console.error("Failed to load timeline from storage:", error)
      const candidateTimeline = timeline.filter((event) => event.candidateId === candidateId)
      return { data: candidateTimeline, success: true }
    }
  },

  // Assessments API
  async getAssessment(jobId: string): Promise<ApiResponse<Assessment | null>> {
    await delay(getRandomDelay())

    try {
      const assessment = await storage.getAssessment(jobId)
      return { data: assessment, success: true }
    } catch (error) {
      console.error("Failed to load assessment from storage:", error)
      return { data: null, success: true }
    }
  },

  async saveAssessment(
    jobId: string,
    assessmentData: Omit<Assessment, "id" | "createdAt" | "updatedAt">,
  ): Promise<ApiResponse<Assessment>> {
    await delay(getRandomDelay())

    if (shouldError()) {
      throw new Error("Failed to save assessment")
    }

    let existingAssessment: Assessment | null = null
    try {
      existingAssessment = await storage.getAssessment(jobId)
    } catch (error) {
      console.error("Failed to check existing assessment:", error)
    }

    let savedAssessment: Assessment

    if (existingAssessment) {
      // Update existing
      savedAssessment = {
        ...existingAssessment,
        ...assessmentData,
        updatedAt: new Date(),
      }
    } else {
      // Create new
      savedAssessment = {
        ...assessmentData,
        id: `assessment-${Date.now()}`,
        createdAt: new Date(),
        updatedAt: new Date(),
      }
    }

    try {
      await storage.saveAssessment(savedAssessment)
    } catch (error) {
      console.error("Failed to save assessment to storage:", error)
    }

    return { data: savedAssessment, success: true }
  },

  async submitAssessmentResponse(
    response: Omit<AssessmentResponse, "id" | "createdAt">,
  ): Promise<ApiResponse<AssessmentResponse>> {
    await delay(getRandomDelay())

    if (shouldError()) {
      throw new Error("Failed to submit assessment response")
    }

    const newResponse: AssessmentResponse = {
      ...response,
      id: `response-${Date.now()}`,
      createdAt: new Date(),
    }

    try {
      await storage.saveAssessmentResponse(newResponse)
    } catch (error) {
      console.error("Failed to save assessment response to storage:", error)
    }

    return { data: newResponse, success: true }
  },
}
