import { FooterSection } from './components/FooterSection';
import { GlobalNav } from './components/GlobalNav';
import { HeroSection } from './components/HeroSection';

export function App() {
  return (
    <>
      <GlobalNav />
      <main id="main-content">
        <HeroSection />
      </main>
      <FooterSection />
    </>
  );
}

export default App;
