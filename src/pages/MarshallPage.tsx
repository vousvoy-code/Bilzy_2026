import BackButton from '../components/BackButton.tsx'
import BackToTopButton from '../components/BackToTopButton.tsx'
import Intro from '../components/marshall/Intro.tsx'
import LiveSite from '../components/marshall/LiveSite.tsx'
import Mission from '../components/marshall/Mission.tsx'
import Overview from '../components/marshall/Overview.tsx'
import Typography from '../components/marshall/Typography.tsx'

export default function MarshallPage() {
  return (
    <div className="min-h-dvh bg-black">
      <div className="fixed top-6 left-6 z-30 sm:top-10 sm:left-12 lg:top-12 lg:left-16">
        <BackButton solid />
      </div>

      <main>
        <Intro />
        <Overview />
        <Mission />
        <Typography />
        <LiveSite />
      </main>

      <BackToTopButton accent="#E06542" />
    </div>
  )
}
