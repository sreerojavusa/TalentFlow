import type { Job, Candidate, Assessment, CandidateTimelineEvent, AssessmentResponse } from "./types"

const DB_NAME = "TalentFlowDB"
const DB_VERSION = 1

interface TalentFlowDB extends IDBDatabase {
  // Type-safe database interface
}

class StorageManager {
  private db: IDBDatabase | null = null

  async init(): Promise<void> {
    return new Promise((resolve, reject) => {
      const request = indexedDB.open(DB_NAME, DB_VERSION)

      request.onerror = () => reject(request.error)
      request.onsuccess = () => {
        this.db = request.result
        resolve()
      }

      request.onupgradeneeded = (event) => {
        const db = (event.target as IDBOpenDBRequest).result

        // Create object stores
        if (!db.objectStoreNames.contains("jobs")) {
          db.createObjectStore("jobs", { keyPath: "id" })
        }

        if (!db.objectStoreNames.contains("candidates")) {
          const candidateStore = db.createObjectStore("candidates", { keyPath: "id" })
          candidateStore.createIndex("jobId", "jobId", { unique: false })
          candidateStore.createIndex("stage", "stage", { unique: false })
        }

        if (!db.objectStoreNames.contains("assessments")) {
          const assessmentStore = db.createObjectStore("assessments", { keyPath: "id" })
          assessmentStore.createIndex("jobId", "jobId", { unique: false })
        }

        if (!db.objectStoreNames.contains("timeline")) {
          const timelineStore = db.createObjectStore("timeline", { keyPath: "id" })
          timelineStore.createIndex("candidateId", "candidateId", { unique: false })
        }

        if (!db.objectStoreNames.contains("assessmentResponses")) {
          const responseStore = db.createObjectStore("assessmentResponses", { keyPath: "id" })
          responseStore.createIndex("assessmentId", "assessmentId", { unique: false })
          responseStore.createIndex("candidateId", "candidateId", { unique: false })
        }
      }
    })
  }

  // Jobs storage
  async saveJobs(jobs: Job[]): Promise<void> {
    if (!this.db) await this.init()

    const transaction = this.db!.transaction(["jobs"], "readwrite")
    const store = transaction.objectStore("jobs")

    // Clear existing data
    await new Promise<void>((resolve, reject) => {
      const clearRequest = store.clear()
      clearRequest.onsuccess = () => resolve()
      clearRequest.onerror = () => reject(clearRequest.error)
    })

    // Add new data
    for (const job of jobs) {
      await new Promise<void>((resolve, reject) => {
        const addRequest = store.add(job)
        addRequest.onsuccess = () => resolve()
        addRequest.onerror = () => reject(addRequest.error)
      })
    }
  }

  async getJobs(): Promise<Job[]> {
    if (!this.db) await this.init()

    return new Promise((resolve, reject) => {
      const transaction = this.db!.transaction(["jobs"], "readonly")
      const store = transaction.objectStore("jobs")
      const request = store.getAll()

      request.onsuccess = () => resolve(request.result)
      request.onerror = () => reject(request.error)
    })
  }

  async saveJob(job: Job): Promise<void> {
    if (!this.db) await this.init()

    return new Promise((resolve, reject) => {
      const transaction = this.db!.transaction(["jobs"], "readwrite")
      const store = transaction.objectStore("jobs")
      const request = store.put(job)

      request.onsuccess = () => resolve()
      request.onerror = () => reject(request.error)
    })
  }

  // Candidates storage
  async saveCandidates(candidates: Candidate[]): Promise<void> {
    if (!this.db) await this.init()

    const transaction = this.db!.transaction(["candidates"], "readwrite")
    const store = transaction.objectStore("candidates")

    // Clear existing data
    await new Promise<void>((resolve, reject) => {
      const clearRequest = store.clear()
      clearRequest.onsuccess = () => resolve()
      clearRequest.onerror = () => reject(clearRequest.error)
    })

    // Add new data
    for (const candidate of candidates) {
      await new Promise<void>((resolve, reject) => {
        const addRequest = store.add(candidate)
        addRequest.onsuccess = () => resolve()
        addRequest.onerror = () => reject(addRequest.error)
      })
    }
  }

  async getCandidates(): Promise<Candidate[]> {
    if (!this.db) await this.init()

    return new Promise((resolve, reject) => {
      const transaction = this.db!.transaction(["candidates"], "readonly")
      const store = transaction.objectStore("candidates")
      const request = store.getAll()

      request.onsuccess = () => resolve(request.result)
      request.onerror = () => reject(request.error)
    })
  }

  async saveCandidate(candidate: Candidate): Promise<void> {
    if (!this.db) await this.init()

    return new Promise((resolve, reject) => {
      const transaction = this.db!.transaction(["candidates"], "readwrite")
      const store = transaction.objectStore("candidates")
      const request = store.put(candidate)

      request.onsuccess = () => resolve()
      request.onerror = () => reject(request.error)
    })
  }

  // Assessments storage
  async saveAssessment(assessment: Assessment): Promise<void> {
    if (!this.db) await this.init()

    return new Promise((resolve, reject) => {
      const transaction = this.db!.transaction(["assessments"], "readwrite")
      const store = transaction.objectStore("assessments")
      const request = store.put(assessment)

      request.onsuccess = () => resolve()
      request.onerror = () => reject(request.error)
    })
  }

  async getAssessment(jobId: string): Promise<Assessment | null> {
    if (!this.db) await this.init()

    return new Promise((resolve, reject) => {
      const transaction = this.db!.transaction(["assessments"], "readonly")
      const store = transaction.objectStore("assessments")
      const index = store.index("jobId")
      const request = index.get(jobId)

      request.onsuccess = () => resolve(request.result || null)
      request.onerror = () => reject(request.error)
    })
  }

  async getAllAssessments(): Promise<Assessment[]> {
    if (!this.db) await this.init()

    return new Promise((resolve, reject) => {
      const transaction = this.db!.transaction(["assessments"], "readonly")
      const store = transaction.objectStore("assessments")
      const request = store.getAll()

      request.onsuccess = () => resolve(request.result)
      request.onerror = () => reject(request.error)
    })
  }

  // Timeline storage
  async saveTimelineEvent(event: CandidateTimelineEvent): Promise<void> {
    if (!this.db) await this.init()

    return new Promise((resolve, reject) => {
      const transaction = this.db!.transaction(["timeline"], "readwrite")
      const store = transaction.objectStore("timeline")
      const request = store.put(event)

      request.onsuccess = () => resolve()
      request.onerror = () => reject(request.error)
    })
  }

  async getTimelineForCandidate(candidateId: string): Promise<CandidateTimelineEvent[]> {
    if (!this.db) await this.init()

    return new Promise((resolve, reject) => {
      const transaction = this.db!.transaction(["timeline"], "readonly")
      const store = transaction.objectStore("timeline")
      const index = store.index("candidateId")
      const request = index.getAll(candidateId)

      request.onsuccess = () => resolve(request.result)
      request.onerror = () => reject(request.error)
    })
  }

  async getAllTimeline(): Promise<CandidateTimelineEvent[]> {
    if (!this.db) await this.init()

    return new Promise((resolve, reject) => {
      const transaction = this.db!.transaction(["timeline"], "readonly")
      const store = transaction.objectStore("timeline")
      const request = store.getAll()

      request.onsuccess = () => resolve(request.result)
      request.onerror = () => reject(request.error)
    })
  }

  async saveAssessmentResponse(response: AssessmentResponse): Promise<void> {
    if (!this.db) await this.init()

    return new Promise((resolve, reject) => {
      const transaction = this.db!.transaction(["assessmentResponses"], "readwrite")
      const store = transaction.objectStore("assessmentResponses")
      const request = store.put(response)

      request.onsuccess = () => resolve()
      request.onerror = () => reject(request.error)
    })
  }

  async getAssessmentResponses(assessmentId?: string, candidateId?: string): Promise<AssessmentResponse[]> {
    if (!this.db) await this.init()

    return new Promise((resolve, reject) => {
      const transaction = this.db!.transaction(["assessmentResponses"], "readonly")
      const store = transaction.objectStore("assessmentResponses")

      let request: IDBRequest<AssessmentResponse[]>

      if (assessmentId) {
        const index = store.index("assessmentId")
        request = index.getAll(assessmentId)
      } else if (candidateId) {
        const index = store.index("candidateId")
        request = index.getAll(candidateId)
      } else {
        request = store.getAll()
      }

      request.onsuccess = () => resolve(request.result)
      request.onerror = () => reject(request.error)
    })
  }

  async isDataInitialized(): Promise<boolean> {
    try {
      const jobs = await this.getJobs()
      return jobs.length > 0
    } catch {
      return false
    }
  }

  async clearAllData(): Promise<void> {
    if (!this.db) await this.init()

    const storeNames = ["jobs", "candidates", "assessments", "timeline", "assessmentResponses"]

    for (const storeName of storeNames) {
      await new Promise<void>((resolve, reject) => {
        const transaction = this.db!.transaction([storeName], "readwrite")
        const store = transaction.objectStore(storeName)
        const request = store.clear()

        request.onsuccess = () => resolve()
        request.onerror = () => reject(request.error)
      })
    }
  }
}

export const storage = new StorageManager()
