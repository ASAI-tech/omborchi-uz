import Navbar from './components/Navbar';
import HeroSection from './components/HeroSection';
import ProblemSolutionSection from './components/ProblemSolutionSection';
import CompetitionMarketSection from './components/CompetitionMarketSection';
import FinancialsSection from './components/FinancialsSection';
import TeamContactFooter from './components/TeamContactFooter';

export default function App() {
  return (
    <div className="min-h-screen bg-[#F7F5F0] text-[#111111]">
      <Navbar />
      <main>
        <HeroSection />
        <ProblemSolutionSection />
        <CompetitionMarketSection />
        <FinancialsSection />
      </main>
      <TeamContactFooter />
    </div>
  );
}
