import { useState } from 'react';
import { FooterSection } from './components/FooterSection';
import { GlobalNav } from './components/GlobalNav';
import { HeroSection } from './components/HeroSection';

export function App() {
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);

  return (
    <>
      <GlobalNav
        isDrawerOpen={isDrawerOpen}
        onDrawerOpenChange={setIsDrawerOpen}
      />
      <main id="main-content" inert={isDrawerOpen}>
        <HeroSection />
      </main>
      <FooterSection inert={isDrawerOpen} />
    </>
  );
}

export default App;
