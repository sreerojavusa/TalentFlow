import Link from "next/link"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Users, Briefcase, FileText, TrendingUp, Plus, Search, Filter } from "lucide-react"
import { DataStatus } from "@/components/data-status"

export default function Dashboard() {
  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b border-border bg-card">
        <div className="container mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center">
                  <Briefcase className="w-4 h-4 text-primary-foreground" />
                </div>
                <h1 className="text-2xl font-bold text-foreground">TalentFlow</h1>
              </div>
              <Badge variant="secondary" className="text-xs">
                HR Platform
              </Badge>
            </div>

            <nav className="flex items-center gap-6">
              <Link href="/jobs" className="text-foreground hover:text-primary transition-colors">
                Jobs
              </Link>
              <Link href="/candidates" className="text-foreground hover:text-primary transition-colors">
                Candidates
              </Link>
              <Link href="/assessments" className="text-foreground hover:text-primary transition-colors">
                Assessments
              </Link>
            </nav>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-6 py-8">
        {/* Welcome Section */}
        <div className="mb-8">
          <h2 className="text-3xl font-bold text-foreground mb-2 text-balance">Welcome to TalentFlow</h2>
          <p className="text-muted-foreground text-lg">
            Streamline your hiring process with our comprehensive platform
          </p>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <Card className="bg-card border-border">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-card-foreground">Active Jobs</CardTitle>
              <Briefcase className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-card-foreground">18</div>
              <p className="text-xs text-muted-foreground">+2 from last month</p>
            </CardContent>
          </Card>

          <Card className="bg-card border-border">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-card-foreground">Total Candidates</CardTitle>
              <Users className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-card-foreground">1,247</div>
              <p className="text-xs text-muted-foreground">+180 from last month</p>
            </CardContent>
          </Card>

          <Card className="bg-card border-border">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-card-foreground">Assessments</CardTitle>
              <FileText className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-card-foreground">12</div>
              <p className="text-xs text-muted-foreground">+3 from last month</p>
            </CardContent>
          </Card>

          <Card className="bg-card border-border">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-card-foreground">Hire Rate</CardTitle>
              <TrendingUp className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-card-foreground">24%</div>
              <p className="text-xs text-muted-foreground">+2% from last month</p>
            </CardContent>
          </Card>
        </div>

        {/* Quick Actions and Data Status */}
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          <Card className="bg-card border-border">
            <CardHeader>
              <CardTitle className="text-card-foreground">Jobs Management</CardTitle>
              <CardDescription>Create, edit, and manage job postings</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex gap-2">
                <Button asChild className="flex-1">
                  <Link href="/jobs/new">
                    <Plus className="w-4 h-4 mr-2" />
                    New Job
                  </Link>
                </Button>
                <Button variant="outline" asChild>
                  <Link href="/jobs">
                    <Search className="w-4 h-4 mr-2" />
                    Browse
                  </Link>
                </Button>
              </div>
              <p className="text-sm text-muted-foreground">18 active jobs, 7 archived</p>
            </CardContent>
          </Card>

          <Card className="bg-card border-border">
            <CardHeader>
              <CardTitle className="text-card-foreground">Candidate Pipeline</CardTitle>
              <CardDescription>Track and manage candidate progress</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex gap-2">
                <Button asChild className="flex-1">
                  <Link href="/candidates">
                    <Users className="w-4 h-4 mr-2" />
                    View All
                  </Link>
                </Button>
                <Button variant="outline" asChild>
                  <Link href="/candidates/kanban">
                    <Filter className="w-4 h-4 mr-2" />
                    Kanban
                  </Link>
                </Button>
              </div>
              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">In Review</span>
                  <span className="text-card-foreground font-medium">342</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Technical</span>
                  <span className="text-card-foreground font-medium">89</span>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="bg-card border-border">
            <CardHeader>
              <CardTitle className="text-card-foreground">Assessments</CardTitle>
              <CardDescription>Create and manage job assessments</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex gap-2">
                <Button asChild className="flex-1">
                  <Link href="/assessments/new">
                    <Plus className="w-4 h-4 mr-2" />
                    Create
                  </Link>
                </Button>
                <Button variant="outline" asChild>
                  <Link href="/assessments">
                    <FileText className="w-4 h-4 mr-2" />
                    Manage
                  </Link>
                </Button>
              </div>
              <p className="text-sm text-muted-foreground">12 assessments created, 89% completion rate</p>
            </CardContent>
          </Card>

          <DataStatus />
        </div>
      </main>
    </div>
  )
}
