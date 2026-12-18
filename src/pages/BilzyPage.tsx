import BackToTopButton from '../components/BackToTopButton.tsx'
import GreenCursor from '../components/bilzy/GreenCursor.tsx'
import Intro from '../components/bilzy/Intro.tsx'
import Challenge from '../components/bilzy/Challenge.tsx'
import Problem from '../components/bilzy/Problem.tsx'
import Ideation from '../components/bilzy/Ideation.tsx'
import HowItWorks from '../components/bilzy/HowItWorks.tsx'
import FlowOverview from '../components/bilzy/FlowOverview.tsx'
import FlowChart from '../components/bilzy/FlowChart.tsx'
import Bridge from '../components/bilzy/Bridge.tsx'
import Onboarding from '../components/bilzy/Onboarding.tsx'
import ScanFlow from '../components/bilzy/ScanFlow.tsx'
import SettlementFlow from '../components/bilzy/SettlementFlow.tsx'
import ParticipantFlow from '../components/bilzy/ParticipantFlow.tsx'

export default function BilzyPage() {
  return (
    <div className="min-h-dvh bg-black">
      <main>
        <Intro />
        <Challenge />
        <Problem />
        <Ideation />
        <HowItWorks />
        <FlowOverview />
        <FlowChart />
        <Bridge />
        <Onboarding />
        <ScanFlow />
        <SettlementFlow />
        <ParticipantFlow />
      </main>

      <BackToTopButton accent="#6ADB74" />
      <GreenCursor />
    </div>
  )
}
