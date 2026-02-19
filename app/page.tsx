'use client'

import React, { useState, useEffect, useCallback, useRef } from 'react'
import { callAIAgent } from '@/lib/aiAgent'
import { cn } from '@/lib/utils'
import { useLyzrAgentEvents } from '@/lib/lyzrAgentEvents'
import { AgentActivityPanel } from '@/components/AgentActivityPanel'
import { Button } from '@/components/ui/button'
// Card components available but using GlassCard pattern for glass morphism effect
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Badge } from '@/components/ui/badge'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Progress } from '@/components/ui/progress'
import { Separator } from '@/components/ui/separator'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Sheet, SheetContent, SheetHeader, SheetTitle } from '@/components/ui/sheet'
import { Skeleton } from '@/components/ui/skeleton'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Switch } from '@/components/ui/switch'
import { Label } from '@/components/ui/label'
import {
  Plus,
  Download,
  Copy,
  FileText,
  BarChart3,
  Loader2,
  Megaphone,
  Check,
  ChevronRight,
  LayoutDashboard,
  FolderOpen,
  ImageIcon,
  ArrowLeft,
  Sparkles,
  Target,
  Hash,
  Globe,
  MessageSquare,
  User,
  AlertCircle,
  ExternalLink,
  Eye,
  Edit3,
  X
} from 'lucide-react'

// ─── TypeScript Interfaces ───────────────────────────────────────────

interface Campaign {
  id: string
  title: string
  date: string
  status: 'draft' | 'in_progress' | 'completed'
  contentTypes: string[]
  contentResult?: ContentResult
  graphicsResult?: GraphicsResult
}

interface ContentResult {
  blogPost: {
    title: string
    content: string
    wordCount: number
  }
  socialPosts: Array<{
    platform: string
    content: string
    characterCount: number
    hashtags: string[]
  }>
  seoReport: {
    keywords: Array<{
      keyword: string
      volume: string
      difficulty: string
      intent: string
    }>
    headingStructure: Array<{
      level: string
      text: string
    }>
    metaDescriptions: string[]
    contentGaps: string[]
    optimizationTarget: number
  }
  seoMetadata: {
    titleTag: string
    metaDescription: string
    focusKeyword: string
  }
}

interface GraphicsResult {
  images: Array<{
    url: string
    name: string
    type: string
  }>
  metadata: Record<string, unknown>
}

interface BriefData {
  topic: string
  audience: string
  contentTypes: string[]
  tone: string
  instructions: string
}

// ─── Sample Data ─────────────────────────────────────────────────────

const SAMPLE_CAMPAIGNS: Campaign[] = [
  {
    id: 's1',
    title: 'AI-Powered Customer Service Revolution',
    date: '2/18/2026',
    status: 'completed',
    contentTypes: ['Blog Post', 'Social Media'],
  },
  {
    id: 's2',
    title: 'Sustainable Business Practices 2026',
    date: '2/17/2026',
    status: 'in_progress',
    contentTypes: ['Blog Post'],
  },
  {
    id: 's3',
    title: 'Remote Work Productivity Guide',
    date: '2/15/2026',
    status: 'draft',
    contentTypes: ['Social Media'],
  },
  {
    id: 's4',
    title: 'Cloud Migration Strategy for SMBs',
    date: '2/14/2026',
    status: 'completed',
    contentTypes: ['Blog Post', 'Social Media'],
  },
]

const SAMPLE_CONTENT_RESULT: ContentResult = {
  blogPost: {
    title: 'How AI is Transforming Customer Service in 2026',
    content: `# How AI is Transforming Customer Service in 2026

The landscape of customer service is undergoing a radical transformation. With AI-powered solutions becoming more sophisticated, businesses are finding new ways to delight their customers while reducing costs.

## The Rise of Intelligent Chatbots

Modern AI chatbots have evolved far beyond simple rule-based systems. Today's conversational AI can understand context, sentiment, and even cultural nuances, providing responses that feel genuinely human.

**Key advancements include:**

- Natural language understanding with 98% accuracy
- Multi-language support across 50+ languages
- Emotional intelligence and sentiment detection
- Seamless handoff to human agents when needed

## Personalization at Scale

AI enables businesses to deliver personalized experiences to millions of customers simultaneously. By analyzing interaction patterns, purchase history, and behavioral data, AI systems can anticipate customer needs before they even arise.

### Benefits of AI-Driven Personalization

1. 40% increase in customer satisfaction scores
2. 25% reduction in support ticket volume
3. 60% faster resolution times
4. 35% improvement in first-contact resolution

## The Human-AI Partnership

The future of customer service is not about replacing humans but augmenting their capabilities. AI handles routine inquiries, freeing human agents to focus on complex, high-value interactions that require empathy and creative problem-solving.

## Getting Started

Organizations looking to implement AI in their customer service operations should begin with a phased approach, starting with automated FAQ responses and gradually expanding to more complex use cases.`,
    wordCount: 1250,
  },
  socialPosts: [
    {
      platform: 'Twitter/X',
      content: 'AI is revolutionizing customer service in 2026. From intelligent chatbots to hyper-personalization, the future is here. Is your business ready?',
      characterCount: 148,
      hashtags: ['#AICustomerService', '#CX2026', '#CustomerExperience', '#AI'],
    },
    {
      platform: 'LinkedIn',
      content: 'The customer service landscape is transforming rapidly. Our latest research shows AI-powered solutions delivering 40% higher satisfaction scores and 60% faster resolution times.\n\nKey trends:\n- Intelligent chatbots with 98% accuracy\n- Personalization at scale\n- Human-AI collaboration\n\nThe question is no longer IF you should adopt AI in customer service, but HOW FAST can you implement it.',
      characterCount: 398,
      hashtags: ['#CustomerService', '#ArtificialIntelligence', '#DigitalTransformation'],
    },
    {
      platform: 'Instagram',
      content: 'The future of customer service is here, and it is powered by AI. Swipe to see how businesses are achieving 40% higher satisfaction scores.',
      characterCount: 142,
      hashtags: ['#AI', '#CustomerService', '#Business', '#Innovation', '#Tech2026'],
    },
    {
      platform: 'Facebook',
      content: 'Did you know that AI-powered customer service can reduce support ticket volume by 25% while increasing satisfaction scores by 40%? Learn how businesses are making the shift to intelligent, personalized customer experiences in our latest blog post.',
      characterCount: 258,
      hashtags: ['#AIRevolution', '#CustomerFirst'],
    },
  ],
  seoReport: {
    keywords: [
      { keyword: 'AI customer service', volume: 'High', difficulty: 'Medium', intent: 'Informational' },
      { keyword: 'AI chatbot for business', volume: 'High', difficulty: 'Hard', intent: 'Commercial' },
      { keyword: 'customer service automation', volume: 'Medium', difficulty: 'Easy', intent: 'Informational' },
      { keyword: 'AI personalization', volume: 'Medium', difficulty: 'Medium', intent: 'Informational' },
      { keyword: 'customer experience 2026', volume: 'Low', difficulty: 'Easy', intent: 'Informational' },
    ],
    headingStructure: [
      { level: 'H1', text: 'How AI is Transforming Customer Service in 2026' },
      { level: 'H2', text: 'The Rise of Intelligent Chatbots' },
      { level: 'H2', text: 'Personalization at Scale' },
      { level: 'H3', text: 'Benefits of AI-Driven Personalization' },
      { level: 'H2', text: 'The Human-AI Partnership' },
      { level: 'H2', text: 'Getting Started' },
    ],
    metaDescriptions: [
      'Discover how AI is transforming customer service in 2026. Learn about intelligent chatbots, personalization at scale, and the human-AI partnership.',
      'AI-powered customer service delivers 40% higher satisfaction. Explore the latest trends in chatbots, personalization, and automation.',
    ],
    contentGaps: [
      'Cost analysis and ROI calculations for AI implementation',
      'Industry-specific case studies and success stories',
      'Comparison of top AI customer service platforms',
      'Data privacy and security considerations',
    ],
    optimizationTarget: 82,
  },
  seoMetadata: {
    titleTag: 'How AI is Transforming Customer Service in 2026 | Complete Guide',
    metaDescription: 'Discover how AI is transforming customer service in 2026. Learn about intelligent chatbots, personalization at scale, and the human-AI partnership.',
    focusKeyword: 'AI customer service',
  },
}

// ─── Markdown Renderer ───────────────────────────────────────────────

function formatInline(text: string) {
  const parts = text.split(/\*\*(.*?)\*\*/g)
  if (parts.length === 1) return text
  return parts.map((part, i) =>
    i % 2 === 1 ? (
      <strong key={i} className="font-semibold">
        {part}
      </strong>
    ) : (
      part
    )
  )
}

function renderMarkdown(text: string) {
  if (!text) return null
  return (
    <div className="space-y-2">
      {text.split('\n').map((line, i) => {
        if (line.startsWith('### '))
          return (
            <h4 key={i} className="font-semibold text-sm mt-3 mb-1">
              {line.slice(4)}
            </h4>
          )
        if (line.startsWith('## '))
          return (
            <h3 key={i} className="font-semibold text-base mt-3 mb-1">
              {line.slice(3)}
            </h3>
          )
        if (line.startsWith('# '))
          return (
            <h2 key={i} className="font-bold text-lg mt-4 mb-2">
              {line.slice(2)}
            </h2>
          )
        if (line.startsWith('- ') || line.startsWith('* '))
          return (
            <li key={i} className="ml-4 list-disc text-sm">
              {formatInline(line.slice(2))}
            </li>
          )
        if (/^\d+\.\s/.test(line))
          return (
            <li key={i} className="ml-4 list-decimal text-sm">
              {formatInline(line.replace(/^\d+\.\s/, ''))}
            </li>
          )
        if (!line.trim()) return <div key={i} className="h-1" />
        return (
          <p key={i} className="text-sm">
            {formatInline(line)}
          </p>
        )
      })}
    </div>
  )
}

// ─── Utility Functions ───────────────────────────────────────────────

function copyToClipboard(text: string) {
  navigator.clipboard.writeText(text).catch(() => {
    const ta = document.createElement('textarea')
    ta.value = text
    document.body.appendChild(ta)
    ta.select()
    document.execCommand('copy')
    document.body.removeChild(ta)
  })
}

async function downloadImage(url: string, filename: string) {
  try {
    const response = await fetch(url)
    const blob = await response.blob()
    const link = document.createElement('a')
    link.href = URL.createObjectURL(blob)
    link.download = filename || 'marketing-visual.png'
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
    URL.revokeObjectURL(link.href)
  } catch {
    window.open(url, '_blank')
  }
}

// ─── Agent Config ────────────────────────────────────────────────────

const AGENTS = [
  {
    id: '69973531b1d5fbf72e33cfee',
    name: 'Marketing Coordinator',
    description: 'Orchestrates content creation across blog, social, and SEO',
  },
  {
    id: '6997353108c71ee275255c9d',
    name: 'Graphics Generator',
    description: 'Creates marketing visuals and graphics',
  },
]

// ─── Glass Card Wrapper ─────────────────────────────────────────────

function GlassCard({ children, className, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn(
        'backdrop-blur-[16px] bg-card/75 border border-white/[0.18] rounded-[0.875rem] shadow-md',
        className
      )}
      {...props}
    >
      {children}
    </div>
  )
}

// ─── Status Badge ────────────────────────────────────────────────────

function StatusBadge({ status }: { status: Campaign['status'] }) {
  const variants: Record<string, string> = {
    completed: 'bg-green-100 text-green-700 border-green-200',
    in_progress: 'bg-orange-100 text-orange-700 border-orange-200',
    draft: 'bg-secondary text-secondary-foreground border-border',
  }
  const labels: Record<string, string> = {
    completed: 'Completed',
    in_progress: 'In Progress',
    draft: 'Draft',
  }
  return (
    <span className={cn('inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border', variants[status] ?? variants.draft)}>
      {labels[status] ?? 'Draft'}
    </span>
  )
}

// ─── Difficulty Badge ────────────────────────────────────────────────

function DifficultyBadge({ difficulty }: { difficulty: string }) {
  const lower = (difficulty ?? '').toLowerCase()
  if (lower === 'easy') return <Badge className="bg-green-100 text-green-700 border-green-200 hover:bg-green-100">Easy</Badge>
  if (lower === 'hard') return <Badge className="bg-red-100 text-red-700 border-red-200 hover:bg-red-100">Hard</Badge>
  return <Badge className="bg-orange-100 text-orange-700 border-orange-200 hover:bg-orange-100">Medium</Badge>
}

// ─── Volume Badge ────────────────────────────────────────────────────

function VolumeBadge({ volume }: { volume: string }) {
  const lower = (volume ?? '').toLowerCase()
  if (lower === 'high') return <Badge className="bg-primary/10 text-primary border-primary/20 hover:bg-primary/10">High</Badge>
  if (lower === 'low') return <Badge className="bg-muted text-muted-foreground border-border hover:bg-muted">Low</Badge>
  return <Badge className="bg-secondary text-secondary-foreground border-border hover:bg-secondary">Medium</Badge>
}

// ─── Platform Icon ───────────────────────────────────────────────────

function PlatformIcon({ platform }: { platform: string }) {
  const lower = (platform ?? '').toLowerCase()
  if (lower.includes('twitter') || lower.includes('x')) return <MessageSquare className="h-4 w-4" />
  if (lower.includes('linkedin')) return <Globe className="h-4 w-4" />
  if (lower.includes('instagram')) return <ImageIcon className="h-4 w-4" />
  if (lower.includes('facebook')) return <User className="h-4 w-4" />
  return <Hash className="h-4 w-4" />
}

// ─── ErrorBoundary ───────────────────────────────────────────────────

class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  { hasError: boolean; error: string }
> {
  constructor(props: { children: React.ReactNode }) {
    super(props)
    this.state = { hasError: false, error: '' }
  }
  static getDerivedStateFromError(error: Error) {
    return { hasError: true, error: error.message }
  }
  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-background text-foreground">
          <div className="text-center p-8 max-w-md">
            <h2 className="text-xl font-semibold mb-2">Something went wrong</h2>
            <p className="text-muted-foreground mb-4 text-sm">{this.state.error}</p>
            <button
              onClick={() => this.setState({ hasError: false, error: '' })}
              className="px-4 py-2 bg-primary text-primary-foreground rounded-md text-sm"
            >
              Try again
            </button>
          </div>
        </div>
      )
    }
    return this.props.children
  }
}

// ─── Main Page Component ─────────────────────────────────────────────

export default function Page() {
  // Navigation
  const [activeSection, setActiveSection] = useState<'dashboard' | 'campaigns' | 'assets'>('dashboard')
  const [currentView, setCurrentView] = useState<'dashboard' | 'review' | 'assets'>('dashboard')

  // Campaign data
  const [campaigns, setCampaigns] = useState<Campaign[]>([])
  const [activeCampaignId, setActiveCampaignId] = useState<string | null>(null)

  // Brief form
  const [showBriefForm, setShowBriefForm] = useState(false)
  const [briefData, setBriefData] = useState<BriefData>({
    topic: '',
    audience: '',
    contentTypes: ['Blog Post'],
    tone: 'Professional',
    instructions: '',
  })

  // Content generation
  const [isGenerating, setIsGenerating] = useState(false)
  const [generationStage, setGenerationStage] = useState('')
  const [generationProgress, setGenerationProgress] = useState(0)
  const [contentResult, setContentResult] = useState<ContentResult | null>(null)
  const [errorMessage, setErrorMessage] = useState<string | null>(null)

  // Graphics generation
  const [isGeneratingGraphics, setIsGeneratingGraphics] = useState(false)
  const [graphicsResult, setGraphicsResult] = useState<GraphicsResult | null>(null)

  // Review state
  const [activeTab, setActiveTab] = useState('blog')
  const [isEditingBlog, setIsEditingBlog] = useState(false)
  const [editedBlogContent, setEditedBlogContent] = useState('')

  // Copy confirmation
  const [copiedIndex, setCopiedIndex] = useState<number | null>(null)

  // Sample data toggle
  const [showSampleData, setShowSampleData] = useState(false)

  // Active agent tracking
  const [activeAgentId, setActiveAgentId] = useState<string | null>(null)

  // Session for agent events
  const [sessionId, setSessionId] = useState<string | null>(null)

  // Agent activity monitoring
  const agentActivity = useLyzrAgentEvents(sessionId)

  // Timer refs for cleanup
  const stageTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const stageTimer2Ref = useRef<ReturnType<typeof setTimeout> | null>(null)
  const progressTimerRef = useRef<ReturnType<typeof setInterval> | null>(null)

  // Computed values
  const displayCampaigns = showSampleData && campaigns.length === 0 ? SAMPLE_CAMPAIGNS : campaigns
  const displayContent = showSampleData && !contentResult ? SAMPLE_CONTENT_RESULT : contentResult

  const totalCampaigns = displayCampaigns.length
  const contentPieces = displayCampaigns.reduce((acc, c) => {
    let count = 0
    if (c.contentTypes.includes('Blog Post')) count += 1
    if (c.contentTypes.includes('Social Media')) count += 4
    return acc + count
  }, 0)
  const assetsCreated = displayCampaigns.filter(c => c.status === 'completed').length * 3

  // Cleanup timers on unmount
  useEffect(() => {
    return () => {
      if (stageTimerRef.current) clearTimeout(stageTimerRef.current)
      if (stageTimer2Ref.current) clearTimeout(stageTimer2Ref.current)
      if (progressTimerRef.current) clearInterval(progressTimerRef.current)
    }
  }, [])

  // ─── Handlers ────────────────────────────────────────────────────

  const toggleContentType = useCallback((type: string) => {
    setBriefData(prev => ({
      ...prev,
      contentTypes: prev.contentTypes.includes(type)
        ? prev.contentTypes.filter(t => t !== type)
        : [...prev.contentTypes, type],
    }))
  }, [])

  const handleGenerateContent = useCallback(async () => {
    if (!briefData.topic.trim()) return

    setIsGenerating(true)
    setErrorMessage(null)
    setGenerationStage('Analyzing SEO and researching keywords...')
    setGenerationProgress(10)
    setActiveAgentId('69973531b1d5fbf72e33cfee')
    agentActivity.setProcessing(true)

    const message = `Creative Brief:
Topic: ${briefData.topic}
Target Audience: ${briefData.audience || 'General audience'}
Content Types: ${briefData.contentTypes.join(', ')}
Tone: ${briefData.tone}
Special Instructions: ${briefData.instructions || 'None'}`

    stageTimerRef.current = setTimeout(() => {
      setGenerationStage('Writing content and optimizing...')
      setGenerationProgress(45)
    }, 8000)
    stageTimer2Ref.current = setTimeout(() => {
      setGenerationStage('Finalizing content package...')
      setGenerationProgress(75)
    }, 16000)

    progressTimerRef.current = setInterval(() => {
      setGenerationProgress(prev => (prev < 90 ? prev + 1 : prev))
    }, 500)

    try {
      const result = await callAIAgent(message, '69973531b1d5fbf72e33cfee')

      if (stageTimerRef.current) clearTimeout(stageTimerRef.current)
      if (stageTimer2Ref.current) clearTimeout(stageTimer2Ref.current)
      if (progressTimerRef.current) clearInterval(progressTimerRef.current)

      if (result.success) {
        if (result.session_id) setSessionId(result.session_id)

        const data = result?.response?.result
        const parsed: ContentResult = {
          blogPost: {
            title: data?.blogPost?.title ?? '',
            content: data?.blogPost?.content ?? '',
            wordCount: data?.blogPost?.wordCount ?? 0,
          },
          socialPosts: Array.isArray(data?.socialPosts)
            ? data.socialPosts.map((sp: Record<string, unknown>) => ({
                platform: (sp?.platform as string) ?? '',
                content: (sp?.content as string) ?? '',
                characterCount: (sp?.characterCount as number) ?? 0,
                hashtags: Array.isArray(sp?.hashtags) ? (sp.hashtags as string[]) : [],
              }))
            : [],
          seoReport: {
            keywords: Array.isArray(data?.seoReport?.keywords) ? data.seoReport.keywords : [],
            headingStructure: Array.isArray(data?.seoReport?.headingStructure) ? data.seoReport.headingStructure : [],
            metaDescriptions: Array.isArray(data?.seoReport?.metaDescriptions) ? data.seoReport.metaDescriptions : [],
            contentGaps: Array.isArray(data?.seoReport?.contentGaps) ? data.seoReport.contentGaps : [],
            optimizationTarget: data?.seoReport?.optimizationTarget ?? 0,
          },
          seoMetadata: {
            titleTag: data?.seoMetadata?.titleTag ?? '',
            metaDescription: data?.seoMetadata?.metaDescription ?? '',
            focusKeyword: data?.seoMetadata?.focusKeyword ?? '',
          },
        }

        setContentResult(parsed)
        setEditedBlogContent(parsed.blogPost.content)
        setGenerationProgress(100)

        const newCampaign: Campaign = {
          id: Date.now().toString(),
          title: briefData.topic,
          date: new Date().toLocaleDateString(),
          status: 'in_progress',
          contentTypes: [...briefData.contentTypes],
          contentResult: parsed,
        }
        setCampaigns(prev => [newCampaign, ...prev])
        setActiveCampaignId(newCampaign.id)
        setCurrentView('review')
        setShowBriefForm(false)
      } else {
        setErrorMessage(result?.error ?? 'Failed to generate content. Please try again.')
      }
    } catch {
      setErrorMessage('An unexpected error occurred. Please try again.')
    }

    setIsGenerating(false)
    setActiveAgentId(null)
    agentActivity.setProcessing(false)
  }, [briefData, agentActivity])

  const handleGenerateGraphics = useCallback(async () => {
    if (!contentResult) return

    setIsGeneratingGraphics(true)
    setErrorMessage(null)
    setActiveAgentId('6997353108c71ee275255c9d')
    agentActivity.setProcessing(true)

    const message = `Create marketing visuals for the following content:
Title: ${contentResult?.blogPost?.title ?? ''}
Topic Summary: ${(contentResult?.blogPost?.content ?? '').substring(0, 500)}
Focus Keyword: ${contentResult?.seoMetadata?.focusKeyword ?? ''}

Please create:
1. A blog hero image
2. A social media graphic
3. A promotional banner`

    try {
      const result = await callAIAgent(message, '6997353108c71ee275255c9d')

      if (result.success) {
        if (result.session_id) setSessionId(result.session_id)

        const images = result?.module_outputs?.artifact_files
        const parsed: GraphicsResult = {
          images: Array.isArray(images)
            ? images.map((f: Record<string, unknown>) => ({
                url: (f?.file_url as string) ?? '',
                name: (f?.name as string) ?? 'Marketing Visual',
                type: (f?.format_type as string) ?? 'image',
              }))
            : [],
          metadata: (result?.response?.result as Record<string, unknown>) ?? {},
        }

        setGraphicsResult(parsed)

        if (activeCampaignId) {
          setCampaigns(prev =>
            prev.map(c =>
              c.id === activeCampaignId
                ? { ...c, status: 'completed' as const, graphicsResult: parsed }
                : c
            )
          )
        }

        setCurrentView('assets')
      } else {
        setErrorMessage(result?.error ?? 'Failed to generate graphics. Please try again.')
      }
    } catch {
      setErrorMessage('An unexpected error occurred. Please try again.')
    }

    setIsGeneratingGraphics(false)
    setActiveAgentId(null)
    agentActivity.setProcessing(false)
  }, [contentResult, activeCampaignId, agentActivity])

  const handleCopy = useCallback((text: string, index: number) => {
    copyToClipboard(text)
    setCopiedIndex(index)
    setTimeout(() => setCopiedIndex(null), 2000)
  }, [])

  const handleViewCampaign = useCallback((campaign: Campaign) => {
    setActiveCampaignId(campaign.id)
    if (campaign.contentResult) {
      setContentResult(campaign.contentResult)
      setEditedBlogContent(campaign.contentResult.blogPost.content)
    }
    if (campaign.graphicsResult) {
      setGraphicsResult(campaign.graphicsResult)
    }
    setCurrentView('review')
    setActiveSection('campaigns')
  }, [])

  const handleBackToDashboard = useCallback(() => {
    setCurrentView('dashboard')
    setActiveSection('dashboard')
    setContentResult(null)
    setGraphicsResult(null)
    setActiveCampaignId(null)
    setErrorMessage(null)
  }, [])

  const handleNewCampaign = useCallback(() => {
    setBriefData({
      topic: '',
      audience: '',
      contentTypes: ['Blog Post'],
      tone: 'Professional',
      instructions: '',
    })
    setContentResult(null)
    setGraphicsResult(null)
    setActiveCampaignId(null)
    setErrorMessage(null)
    setShowBriefForm(true)
  }, [])

  // ─── Sidebar ─────────────────────────────────────────────────────

  function SidebarNav() {
    const navItems = [
      { key: 'dashboard' as const, label: 'Dashboard', icon: LayoutDashboard },
      { key: 'campaigns' as const, label: 'Campaigns', icon: FolderOpen },
      { key: 'assets' as const, label: 'Asset Library', icon: ImageIcon },
    ]

    return (
      <div className="w-[260px] min-h-screen border-r border-border bg-card/50 backdrop-blur-[16px] flex flex-col shrink-0">
        {/* Logo */}
        <div className="p-6 pb-4">
          <div className="flex items-center gap-3">
            <div className="h-9 w-9 rounded-xl bg-primary flex items-center justify-center shadow-md shadow-primary/25">
              <Megaphone className="h-5 w-5 text-primary-foreground" />
            </div>
            <div>
              <h1 className="text-base font-semibold text-foreground leading-tight">Marketing</h1>
              <p className="text-xs text-muted-foreground">Agent Team</p>
            </div>
          </div>
        </div>

        <Separator />

        {/* Nav Items */}
        <nav className="flex-1 p-4 space-y-1">
          {navItems.map(item => (
            <button
              key={item.key}
              onClick={() => {
                setActiveSection(item.key)
                if (item.key === 'dashboard') handleBackToDashboard()
                if (item.key === 'assets') {
                  if (graphicsResult) {
                    setCurrentView('assets')
                  } else {
                    setCurrentView('dashboard')
                  }
                }
              }}
              className={cn(
                'flex items-center gap-3 px-4 py-3 rounded-lg cursor-pointer transition-all w-full text-left',
                activeSection === item.key
                  ? 'bg-primary text-primary-foreground shadow-md'
                  : 'hover:bg-secondary text-muted-foreground hover:text-foreground'
              )}
            >
              <item.icon className="h-4 w-4" />
              <span className="text-sm font-medium">{item.label}</span>
            </button>
          ))}
        </nav>

        <Separator />

        {/* Agent Info */}
        <div className="p-4">
          <p className="text-xs font-medium text-muted-foreground mb-3 uppercase tracking-wider">Agents</p>
          <div className="space-y-2">
            {AGENTS.map(agent => (
              <div key={agent.id} className="flex items-center gap-2 px-2 py-1.5">
                <div
                  className={cn(
                    'h-2 w-2 rounded-full shrink-0',
                    activeAgentId === agent.id
                      ? 'bg-green-500 animate-pulse'
                      : 'bg-muted-foreground/30'
                  )}
                />
                <div className="min-w-0 flex-1">
                  <p className="text-xs font-medium text-foreground truncate">{agent.name}</p>
                  <p className="text-[10px] text-muted-foreground truncate">{agent.description}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    )
  }

  // ─── Header ──────────────────────────────────────────────────────

  function AppHeader() {
    return (
      <div className="h-16 border-b border-border bg-card/50 backdrop-blur-[16px] flex items-center justify-between px-8 shrink-0">
        <div className="flex items-center gap-3">
          {currentView !== 'dashboard' && (
            <Button variant="ghost" size="sm" onClick={handleBackToDashboard} className="mr-2">
              <ArrowLeft className="h-4 w-4 mr-1" />
              Back
            </Button>
          )}
          <h2 className="text-lg font-semibold text-foreground">
            {currentView === 'dashboard' && 'Dashboard'}
            {currentView === 'review' && 'Content Review'}
            {currentView === 'assets' && 'Asset Gallery'}
          </h2>
        </div>
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2">
            <Label htmlFor="sample-toggle" className="text-xs text-muted-foreground cursor-pointer">
              Sample Data
            </Label>
            <Switch
              id="sample-toggle"
              checked={showSampleData}
              onCheckedChange={setShowSampleData}
            />
          </div>
          <div className="h-9 w-9 rounded-full bg-primary/10 border border-primary/20 flex items-center justify-center">
            <User className="h-4 w-4 text-primary" />
          </div>
        </div>
      </div>
    )
  }

  // ─── Dashboard Screen ────────────────────────────────────────────

  function DashboardScreen() {
    return (
      <div className="space-y-6">
        {/* Stats Row */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <GlassCard className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Total Campaigns</p>
                <p className="text-3xl font-semibold text-foreground mt-1">{totalCampaigns}</p>
              </div>
              <div className="h-12 w-12 rounded-xl bg-primary/10 flex items-center justify-center">
                <FolderOpen className="h-6 w-6 text-primary" />
              </div>
            </div>
          </GlassCard>
          <GlassCard className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Content Pieces</p>
                <p className="text-3xl font-semibold text-foreground mt-1">{contentPieces}</p>
              </div>
              <div className="h-12 w-12 rounded-xl bg-green-100 flex items-center justify-center">
                <FileText className="h-6 w-6 text-green-600" />
              </div>
            </div>
          </GlassCard>
          <GlassCard className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Assets Created</p>
                <p className="text-3xl font-semibold text-foreground mt-1">{assetsCreated}</p>
              </div>
              <div className="h-12 w-12 rounded-xl bg-purple-100 flex items-center justify-center">
                <ImageIcon className="h-6 w-6 text-purple-600" />
              </div>
            </div>
          </GlassCard>
        </div>

        {/* Campaigns Grid */}
        <div className="flex items-center justify-between">
          <h3 className="text-base font-semibold text-foreground">Recent Campaigns</h3>
          <Button onClick={handleNewCampaign} className="gap-2 rounded-[0.875rem]">
            <Plus className="h-4 w-4" />
            New Campaign
          </Button>
        </div>

        {displayCampaigns.length === 0 ? (
          <GlassCard className="p-12">
            <div className="text-center max-w-md mx-auto">
              <div className="h-20 w-20 rounded-2xl bg-primary/10 flex items-center justify-center mx-auto mb-6">
                <Megaphone className="h-10 w-10 text-primary" />
              </div>
              <h3 className="text-xl font-semibold text-foreground mb-2">Create Your First Campaign</h3>
              <p className="text-sm text-muted-foreground mb-6">
                Submit a creative brief and let our AI team produce SEO-optimized content and graphics for your marketing campaigns.
              </p>
              <Button onClick={handleNewCampaign} size="lg" className="gap-2 rounded-[0.875rem]">
                <Sparkles className="h-4 w-4" />
                New Campaign
              </Button>
            </div>
          </GlassCard>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {displayCampaigns.map(campaign => (
              <GlassCard
                key={campaign.id}
                className="p-6 cursor-pointer transition-all duration-300 hover:shadow-lg hover:scale-[1.01]"
                onClick={() => {
                  if (campaign.contentResult) {
                    handleViewCampaign(campaign)
                  }
                }}
              >
                <div className="flex items-start justify-between mb-3">
                  <h4 className="text-sm font-semibold text-foreground leading-snug pr-4">
                    {campaign.title}
                  </h4>
                  <StatusBadge status={campaign.status} />
                </div>
                <p className="text-xs text-muted-foreground mb-4">{campaign.date}</p>
                <div className="flex items-center gap-2">
                  {campaign.contentTypes.map(type => (
                    <Badge key={type} variant="secondary" className="text-xs">
                      {type === 'Blog Post' && <FileText className="h-3 w-3 mr-1" />}
                      {type === 'Social Media' && <MessageSquare className="h-3 w-3 mr-1" />}
                      {type}
                    </Badge>
                  ))}
                </div>
                <div className="flex items-center gap-1 mt-4 text-xs text-muted-foreground">
                  <span>View details</span>
                  <ChevronRight className="h-3 w-3" />
                </div>
              </GlassCard>
            ))}
          </div>
        )}
      </div>
    )
  }

  // ─── Loading Screen ──────────────────────────────────────────────

  function GenerationLoadingScreen() {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <GlassCard className="p-8 max-w-lg w-full">
          <div className="text-center space-y-6">
            <div className="h-16 w-16 rounded-2xl bg-primary/10 flex items-center justify-center mx-auto">
              <Loader2 className="h-8 w-8 text-primary animate-spin" />
            </div>
            <div>
              <h3 className="text-lg font-semibold text-foreground mb-2">Generating Content</h3>
              <p className="text-sm text-muted-foreground">{generationStage}</p>
            </div>
            <Progress value={generationProgress} className="h-2" />
            <div className="space-y-3">
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-4 w-3/4" />
              <Skeleton className="h-4 w-5/6" />
              <Skeleton className="h-4 w-2/3" />
            </div>
          </div>
        </GlassCard>
      </div>
    )
  }

  // ─── Content Review Screen ───────────────────────────────────────

  function ContentReviewScreen() {
    const cr = displayContent
    if (!cr) return null

    return (
      <div className="space-y-6">
        {/* Header with SEO Metadata Badges */}
        <GlassCard className="p-6">
          <div className="flex flex-wrap items-center gap-3">
            <Badge className="bg-primary/10 text-primary border-primary/20 hover:bg-primary/10 gap-1">
              <Target className="h-3 w-3" />
              {cr.seoMetadata?.focusKeyword || 'N/A'}
            </Badge>
            <Badge variant="secondary" className="gap-1">
              <FileText className="h-3 w-3" />
              {cr.blogPost?.wordCount ?? 0} words
            </Badge>
            <Badge variant="secondary" className="gap-1">
              <BarChart3 className="h-3 w-3" />
              SEO Score: {cr.seoReport?.optimizationTarget ?? 0}%
            </Badge>
          </div>
          {cr.seoMetadata?.titleTag && (
            <div className="mt-3">
              <p className="text-xs font-medium text-muted-foreground mb-1">Title Tag</p>
              <p className="text-sm text-foreground">{cr.seoMetadata.titleTag}</p>
            </div>
          )}
          {cr.seoMetadata?.metaDescription && (
            <div className="mt-2">
              <p className="text-xs font-medium text-muted-foreground mb-1">Meta Description</p>
              <p className="text-sm text-muted-foreground">{cr.seoMetadata.metaDescription}</p>
            </div>
          )}
        </GlassCard>

        {/* Tabbed Content */}
        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <TabsList className="w-full justify-start bg-card/50 backdrop-blur-[8px] border border-white/[0.12]">
            <TabsTrigger value="blog" className="gap-2">
              <FileText className="h-4 w-4" />
              Blog Content
            </TabsTrigger>
            <TabsTrigger value="social" className="gap-2">
              <MessageSquare className="h-4 w-4" />
              Social Media
            </TabsTrigger>
            <TabsTrigger value="seo" className="gap-2">
              <BarChart3 className="h-4 w-4" />
              SEO Report
            </TabsTrigger>
          </TabsList>

          {/* Blog Tab */}
          <TabsContent value="blog" className="mt-4">
            <GlassCard className="p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-semibold text-foreground">
                  {cr.blogPost?.title || 'Untitled'}
                </h3>
                <div className="flex items-center gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      if (!isEditingBlog) setEditedBlogContent(cr.blogPost?.content ?? '')
                      setIsEditingBlog(!isEditingBlog)
                    }}
                    className="gap-1"
                  >
                    {isEditingBlog ? <Eye className="h-3 w-3" /> : <Edit3 className="h-3 w-3" />}
                    {isEditingBlog ? 'Preview' : 'Edit'}
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handleCopy(cr.blogPost?.content ?? '', -1)}
                    className="gap-1"
                  >
                    {copiedIndex === -1 ? (
                      <Check className="h-3 w-3" />
                    ) : (
                      <Copy className="h-3 w-3" />
                    )}
                    {copiedIndex === -1 ? 'Copied' : 'Copy'}
                  </Button>
                </div>
              </div>
              <Separator className="mb-4" />
              <ScrollArea className="max-h-[600px]">
                {isEditingBlog ? (
                  <Textarea
                    value={editedBlogContent}
                    onChange={e => setEditedBlogContent(e.target.value)}
                    className="min-h-[400px] font-mono text-sm"
                  />
                ) : (
                  <div className="prose prose-sm max-w-none">
                    {renderMarkdown(editedBlogContent || cr.blogPost?.content || '')}
                  </div>
                )}
              </ScrollArea>
            </GlassCard>
          </TabsContent>

          {/* Social Media Tab */}
          <TabsContent value="social" className="mt-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {Array.isArray(cr.socialPosts) && cr.socialPosts.length > 0 ? (
                cr.socialPosts.map((post, index) => (
                  <GlassCard key={index} className="p-6">
                    <div className="flex items-center justify-between mb-3">
                      <div className="flex items-center gap-2">
                        <div className="h-8 w-8 rounded-lg bg-primary/10 flex items-center justify-center">
                          <PlatformIcon platform={post?.platform ?? ''} />
                        </div>
                        <span className="text-sm font-semibold text-foreground">
                          {post?.platform ?? 'Unknown'}
                        </span>
                      </div>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleCopy(post?.content ?? '', index)}
                        className="h-8 w-8 p-0"
                      >
                        {copiedIndex === index ? (
                          <Check className="h-4 w-4 text-green-600" />
                        ) : (
                          <Copy className="h-4 w-4" />
                        )}
                      </Button>
                    </div>
                    <p className="text-sm text-foreground leading-relaxed mb-3 whitespace-pre-wrap">
                      {post?.content ?? ''}
                    </p>
                    <div className="flex items-center justify-between">
                      <div className="flex flex-wrap gap-1">
                        {Array.isArray(post?.hashtags) &&
                          post.hashtags.map((tag, ti) => (
                            <Badge key={ti} variant="secondary" className="text-xs">
                              {tag}
                            </Badge>
                          ))}
                      </div>
                      <span className="text-xs text-muted-foreground whitespace-nowrap ml-2">
                        {post?.characterCount ?? 0} chars
                      </span>
                    </div>
                  </GlassCard>
                ))
              ) : (
                <GlassCard className="p-8 col-span-2 text-center">
                  <p className="text-sm text-muted-foreground">No social media posts generated.</p>
                </GlassCard>
              )}
            </div>
          </TabsContent>

          {/* SEO Report Tab */}
          <TabsContent value="seo" className="mt-4 space-y-4">
            {/* Optimization Score */}
            <GlassCard className="p-6">
              <div className="flex items-center justify-between mb-3">
                <h4 className="text-sm font-semibold text-foreground">Optimization Target</h4>
                <span className="text-2xl font-semibold text-primary">
                  {cr.seoReport?.optimizationTarget ?? 0}%
                </span>
              </div>
              <Progress value={cr.seoReport?.optimizationTarget ?? 0} className="h-3" />
            </GlassCard>

            {/* Keywords Table */}
            <GlassCard className="p-6">
              <h4 className="text-sm font-semibold text-foreground mb-4">Target Keywords</h4>
              {Array.isArray(cr.seoReport?.keywords) && cr.seoReport.keywords.length > 0 ? (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Keyword</TableHead>
                      <TableHead>Volume</TableHead>
                      <TableHead>Difficulty</TableHead>
                      <TableHead>Intent</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {cr.seoReport.keywords.map((kw, ki) => (
                      <TableRow key={ki}>
                        <TableCell className="font-medium text-sm">{kw?.keyword ?? ''}</TableCell>
                        <TableCell>
                          <VolumeBadge volume={kw?.volume ?? 'Medium'} />
                        </TableCell>
                        <TableCell>
                          <DifficultyBadge difficulty={kw?.difficulty ?? 'Medium'} />
                        </TableCell>
                        <TableCell className="text-sm text-muted-foreground">
                          {kw?.intent ?? ''}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              ) : (
                <p className="text-sm text-muted-foreground">No keywords data available.</p>
              )}
            </GlassCard>

            {/* Heading Structure */}
            <GlassCard className="p-6">
              <h4 className="text-sm font-semibold text-foreground mb-4">Heading Structure</h4>
              {Array.isArray(cr.seoReport?.headingStructure) &&
              cr.seoReport.headingStructure.length > 0 ? (
                <div className="space-y-2">
                  {cr.seoReport.headingStructure.map((h, hi) => {
                    const paddingLeft =
                      h?.level === 'H1'
                        ? 'pl-3'
                        : h?.level === 'H2'
                          ? 'pl-6'
                          : 'pl-9'
                    return (
                      <div
                        key={hi}
                        className={cn(
                          'flex items-center gap-3 px-3 py-2 rounded-lg bg-background/50',
                          paddingLeft
                        )}
                      >
                        <Badge variant="outline" className="text-xs font-mono">
                          {h?.level ?? ''}
                        </Badge>
                        <span className="text-sm text-foreground">{h?.text ?? ''}</span>
                      </div>
                    )
                  })}
                </div>
              ) : (
                <p className="text-sm text-muted-foreground">
                  No heading structure data available.
                </p>
              )}
            </GlassCard>

            {/* Meta Descriptions */}
            <GlassCard className="p-6">
              <h4 className="text-sm font-semibold text-foreground mb-4">
                Meta Description Suggestions
              </h4>
              {Array.isArray(cr.seoReport?.metaDescriptions) &&
              cr.seoReport.metaDescriptions.length > 0 ? (
                <div className="space-y-3">
                  {cr.seoReport.metaDescriptions.map((md, mi) => (
                    <div
                      key={mi}
                      className="flex items-start gap-3 p-3 rounded-lg bg-background/50 border border-border/50"
                    >
                      <span className="text-xs font-mono text-muted-foreground mt-0.5">
                        #{mi + 1}
                      </span>
                      <p className="text-sm text-foreground flex-1">{md ?? ''}</p>
                      <Button
                        variant="ghost"
                        size="sm"
                        className="h-7 w-7 p-0 shrink-0"
                        onClick={() => handleCopy(md ?? '', 100 + mi)}
                      >
                        {copiedIndex === 100 + mi ? (
                          <Check className="h-3 w-3 text-green-600" />
                        ) : (
                          <Copy className="h-3 w-3" />
                        )}
                      </Button>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-sm text-muted-foreground">No meta descriptions available.</p>
              )}
            </GlassCard>

            {/* Content Gaps */}
            <GlassCard className="p-6">
              <h4 className="text-sm font-semibold text-foreground mb-4">Content Gaps</h4>
              {Array.isArray(cr.seoReport?.contentGaps) &&
              cr.seoReport.contentGaps.length > 0 ? (
                <div className="space-y-2">
                  {cr.seoReport.contentGaps.map((gap, gi) => (
                    <div
                      key={gi}
                      className="flex items-center gap-3 px-3 py-2 rounded-lg bg-orange-50 border border-orange-100"
                    >
                      <AlertCircle className="h-4 w-4 text-orange-500 shrink-0" />
                      <span className="text-sm text-foreground">{gap ?? ''}</span>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-sm text-muted-foreground">No content gaps identified.</p>
              )}
            </GlassCard>
          </TabsContent>
        </Tabs>

        {/* Generate Graphics CTA */}
        <GlassCard className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <h4 className="text-sm font-semibold text-foreground">Ready for visuals?</h4>
              <p className="text-xs text-muted-foreground mt-1">
                Generate marketing graphics based on your content
              </p>
            </div>
            <Button
              onClick={handleGenerateGraphics}
              disabled={isGeneratingGraphics || !contentResult}
              className="gap-2 rounded-[0.875rem]"
            >
              {isGeneratingGraphics ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Generating...
                </>
              ) : (
                <>
                  <ImageIcon className="h-4 w-4" />
                  Generate Graphics
                </>
              )}
            </Button>
          </div>
        </GlassCard>
      </div>
    )
  }

  // ─── Asset Gallery Screen ────────────────────────────────────────

  function AssetGalleryScreen() {
    const images = graphicsResult?.images ?? []
    const meta = graphicsResult?.metadata

    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <h3 className="text-base font-semibold text-foreground">Generated Assets</h3>
          {contentResult && (
            <Button
              variant="outline"
              onClick={() => setCurrentView('review')}
              className="gap-2"
            >
              <ArrowLeft className="h-4 w-4" />
              Back to Content
            </Button>
          )}
        </div>

        {/* Image metadata */}
        {meta && Object.keys(meta).length > 0 && (
          <GlassCard className="p-6">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {meta?.imageDescription && (
                <div>
                  <p className="text-xs font-medium text-muted-foreground mb-1">Description</p>
                  <p className="text-sm text-foreground">{String(meta.imageDescription)}</p>
                </div>
              )}
              {meta?.imageType && (
                <div>
                  <p className="text-xs font-medium text-muted-foreground mb-1">Type</p>
                  <p className="text-sm text-foreground">{String(meta.imageType)}</p>
                </div>
              )}
              {meta?.suggestedDimensions && (
                <div>
                  <p className="text-xs font-medium text-muted-foreground mb-1">Dimensions</p>
                  <p className="text-sm text-foreground">{String(meta.suggestedDimensions)}</p>
                </div>
              )}
            </div>
            {Array.isArray(meta?.colorPalette) &&
              (meta.colorPalette as string[]).length > 0 && (
                <div className="mt-4">
                  <p className="text-xs font-medium text-muted-foreground mb-2">Color Palette</p>
                  <div className="flex items-center gap-2 flex-wrap">
                    {(meta.colorPalette as string[]).map((color: string, ci: number) => (
                      <div key={ci} className="flex items-center gap-1">
                        <div
                          className="h-6 w-6 rounded-md border border-border"
                          style={{ backgroundColor: color }}
                        />
                        <span className="text-xs text-muted-foreground">{color}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            {meta?.designNotes && (
              <div className="mt-4">
                <p className="text-xs font-medium text-muted-foreground mb-1">Design Notes</p>
                <p className="text-sm text-muted-foreground">{String(meta.designNotes)}</p>
              </div>
            )}
          </GlassCard>
        )}

        {/* Images Grid */}
        {images.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {images.map((img, ii) => (
              <GlassCard key={ii} className="overflow-hidden">
                <div className="aspect-video relative bg-muted">
                  {img.url ? (
                    <img
                      src={img.url}
                      alt={img.name || `Marketing visual ${ii + 1}`}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="flex items-center justify-center h-full">
                      <ImageIcon className="h-12 w-12 text-muted-foreground/30" />
                    </div>
                  )}
                </div>
                <div className="p-4 flex items-center justify-between">
                  <div className="min-w-0 flex-1 mr-2">
                    <p className="text-sm font-medium text-foreground truncate">
                      {img.name || `Visual ${ii + 1}`}
                    </p>
                    <p className="text-xs text-muted-foreground">{img.type || 'image'}</p>
                  </div>
                  <div className="flex items-center gap-1">
                    {img.url && (
                      <>
                        <Button
                          variant="ghost"
                          size="sm"
                          className="h-8 w-8 p-0"
                          onClick={() => window.open(img.url, '_blank')}
                        >
                          <ExternalLink className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          className="h-8 w-8 p-0"
                          onClick={() =>
                            downloadImage(
                              img.url,
                              img.name || `marketing-visual-${ii + 1}.png`
                            )
                          }
                        >
                          <Download className="h-4 w-4" />
                        </Button>
                      </>
                    )}
                  </div>
                </div>
              </GlassCard>
            ))}
          </div>
        ) : isGeneratingGraphics ? (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {[1, 2, 3].map(i => (
              <GlassCard key={i} className="overflow-hidden">
                <Skeleton className="aspect-video w-full" />
                <div className="p-4 space-y-2">
                  <Skeleton className="h-4 w-2/3" />
                  <Skeleton className="h-3 w-1/3" />
                </div>
              </GlassCard>
            ))}
          </div>
        ) : (
          <GlassCard className="p-12">
            <div className="text-center max-w-md mx-auto">
              <div className="h-16 w-16 rounded-2xl bg-muted flex items-center justify-center mx-auto mb-4">
                <ImageIcon className="h-8 w-8 text-muted-foreground/50" />
              </div>
              <h3 className="text-base font-semibold text-foreground mb-2">No Assets Yet</h3>
              <p className="text-sm text-muted-foreground mb-4">
                Generate content first, then create marketing graphics from the content review
                screen.
              </p>
              {contentResult && (
                <Button
                  onClick={handleGenerateGraphics}
                  className="gap-2 rounded-[0.875rem]"
                >
                  <Sparkles className="h-4 w-4" />
                  Generate Graphics
                </Button>
              )}
            </div>
          </GlassCard>
        )}
      </div>
    )
  }

  // ─── Brief Form Sheet ────────────────────────────────────────────

  function BriefFormSheet() {
    return (
      <Sheet open={showBriefForm} onOpenChange={setShowBriefForm}>
        <SheetContent className="w-[420px] sm:w-[500px] overflow-y-auto">
          <SheetHeader>
            <SheetTitle className="flex items-center gap-2">
              <Sparkles className="h-5 w-5 text-primary" />
              Creative Brief
            </SheetTitle>
          </SheetHeader>
          <div className="mt-6 space-y-5">
            {/* Topic */}
            <div>
              <Label htmlFor="topic" className="text-sm font-medium">
                Topic / Title *
              </Label>
              <Input
                id="topic"
                placeholder="e.g. How AI is Transforming Customer Service"
                value={briefData.topic}
                onChange={e =>
                  setBriefData(prev => ({ ...prev, topic: e.target.value }))
                }
                className="mt-1.5"
              />
            </div>

            {/* Target Audience */}
            <div>
              <Label htmlFor="audience" className="text-sm font-medium">
                Target Audience
              </Label>
              <Input
                id="audience"
                placeholder="e.g. B2B SaaS decision makers"
                value={briefData.audience}
                onChange={e =>
                  setBriefData(prev => ({ ...prev, audience: e.target.value }))
                }
                className="mt-1.5"
              />
            </div>

            {/* Content Types */}
            <div>
              <Label className="text-sm font-medium">Content Types</Label>
              <div className="flex flex-wrap gap-2 mt-1.5">
                {['Blog Post', 'Social Media'].map(type => (
                  <Button
                    key={type}
                    variant={
                      briefData.contentTypes.includes(type) ? 'default' : 'outline'
                    }
                    size="sm"
                    onClick={() => toggleContentType(type)}
                    className="rounded-full gap-1"
                  >
                    {type === 'Blog Post' ? (
                      <FileText className="h-3 w-3" />
                    ) : (
                      <MessageSquare className="h-3 w-3" />
                    )}
                    {type}
                  </Button>
                ))}
              </div>
            </div>

            {/* Tone */}
            <div>
              <Label htmlFor="tone" className="text-sm font-medium">
                Tone
              </Label>
              <Select
                value={briefData.tone}
                onValueChange={val =>
                  setBriefData(prev => ({ ...prev, tone: val }))
                }
              >
                <SelectTrigger className="mt-1.5">
                  <SelectValue placeholder="Select tone" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Professional">Professional</SelectItem>
                  <SelectItem value="Casual">Casual</SelectItem>
                  <SelectItem value="Persuasive">Persuasive</SelectItem>
                  <SelectItem value="Educational">Educational</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* Special Instructions */}
            <div>
              <Label htmlFor="instructions" className="text-sm font-medium">
                Special Instructions
              </Label>
              <Textarea
                id="instructions"
                placeholder="Any specific requirements, keywords to include, or style preferences..."
                value={briefData.instructions}
                onChange={e =>
                  setBriefData(prev => ({ ...prev, instructions: e.target.value }))
                }
                rows={4}
                className="mt-1.5"
              />
            </div>

            {/* Error */}
            {errorMessage && (
              <div className="flex items-start gap-2 p-3 rounded-lg bg-destructive/10 border border-destructive/20">
                <AlertCircle className="h-4 w-4 text-destructive mt-0.5 shrink-0" />
                <p className="text-sm text-destructive">{errorMessage}</p>
              </div>
            )}

            {/* Submit */}
            <Button
              onClick={handleGenerateContent}
              disabled={isGenerating || !briefData.topic.trim()}
              className="w-full gap-2 rounded-[0.875rem]"
              size="lg"
            >
              {isGenerating ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Generating...
                </>
              ) : (
                <>
                  <Sparkles className="h-4 w-4" />
                  Generate Content
                </>
              )}
            </Button>
          </div>
        </SheetContent>
      </Sheet>
    )
  }

  // ─── Render ──────────────────────────────────────────────────────

  function renderMainContent() {
    if (isGenerating) return <GenerationLoadingScreen />

    switch (currentView) {
      case 'review':
        return <ContentReviewScreen />
      case 'assets':
        return <AssetGalleryScreen />
      default:
        return <DashboardScreen />
    }
  }

  return (
    <ErrorBoundary>
      <div
        className="min-h-screen bg-background text-foreground"
        style={{
          background:
            'linear-gradient(135deg, hsl(30, 50%, 97%) 0%, hsl(20, 45%, 95%) 35%, hsl(40, 40%, 96%) 70%, hsl(15, 35%, 97%) 100%)',
        }}
      >
        <div className="flex min-h-screen">
          {/* Sidebar */}
          <SidebarNav />

          {/* Main Area */}
          <div className="flex-1 flex flex-col min-w-0">
            <AppHeader />
            <main className="flex-1 p-8 overflow-y-auto">
              {/* Error Banner */}
              {errorMessage && currentView !== 'dashboard' && (
                <div className="mb-6 flex items-start gap-2 p-4 rounded-[0.875rem] bg-destructive/10 border border-destructive/20">
                  <AlertCircle className="h-5 w-5 text-destructive mt-0.5 shrink-0" />
                  <div className="flex-1">
                    <p className="text-sm font-medium text-destructive">Error</p>
                    <p className="text-sm text-destructive/80">{errorMessage}</p>
                  </div>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="h-7 w-7 p-0 shrink-0"
                    onClick={() => setErrorMessage(null)}
                  >
                    <X className="h-4 w-4" />
                  </Button>
                </div>
              )}

              {renderMainContent()}
            </main>
          </div>
        </div>

        {/* Brief Form Sheet */}
        <BriefFormSheet />

        {/* Agent Activity Panel */}
        <AgentActivityPanel
          isConnected={agentActivity.isConnected}
          events={agentActivity.events}
          thinkingEvents={agentActivity.thinkingEvents}
          lastThinkingMessage={agentActivity.lastThinkingMessage}
          activeAgentId={agentActivity.activeAgentId}
          activeAgentName={agentActivity.activeAgentName}
          isProcessing={agentActivity.isProcessing}
          className="fixed bottom-4 right-4 w-80 h-96 z-50"
        />
      </div>
    </ErrorBoundary>
  )
}
