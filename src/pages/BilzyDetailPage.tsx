import BackButton from '../components/BackButton.tsx'
import BackToTopButton from '../components/BackToTopButton.tsx'
import DetailBackground from '../components/bilzy/DetailBackground.tsx'
import DetailBranding from '../components/bilzy/DetailBranding.tsx'
import DetailDesignSystem from '../components/bilzy/DetailDesignSystem.tsx'
import DetailFeatures from '../components/bilzy/DetailFeatures.tsx'
import DetailFlow from '../components/bilzy/DetailFlow.tsx'
import DetailFlowChart from '../components/bilzy/DetailFlowChart.tsx'
import DetailHero from '../components/bilzy/DetailHero.tsx'
import DetailInsight from '../components/bilzy/DetailInsight.tsx'
import DetailOpportunity from '../components/bilzy/DetailOpportunity.tsx'
import DetailOverview from '../components/bilzy/DetailOverview.tsx'
import DetailProblem from '../components/bilzy/DetailProblem.tsx'
import DetailScreens from '../components/bilzy/DetailScreens.tsx'
import { GREEN } from '../components/bilzy/theme.ts'

// Bilzy detail page, reached from the closing call-to-action on /bilzy. The story runs Background →
// Opportunity Ideation → Problem → Insight straight after the overview, then the solution and its
// flow chart, the Branding and Design System, and closes on a screen-by-screen walkthrough.

export default function BilzyDetailPage() {
  return (
    <div className="min-h-dvh bg-black">
      <div className="fixed top-6 left-6 z-30 sm:top-10 sm:left-12 lg:top-12 lg:left-16">
        <BackButton solid to="/bilzy" label="Back to Bilzy" />
      </div>

      <main>
        <DetailHero />
        <DetailOverview />
        <DetailBackground />
        <DetailOpportunity />
        <DetailProblem />
        <DetailInsight />
        <DetailFeatures />
        <DetailFlow />
        <DetailFlowChart />
        <DetailBranding />
        <DetailDesignSystem />
        <DetailScreens />
      </main>

      <BackToTopButton accent={GREEN} />
    </div>
  )
}
