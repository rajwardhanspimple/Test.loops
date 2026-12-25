import { FooterSection } from './components/FooterSection';
import { GlobalNav } from './components/GlobalNav';
import { HeroSection } from './components/HeroSection';
import { ProductSubNav } from './components/ProductSubNav';

export function App() {
  return (
    <>
      <GlobalNav />
      <ProductSubNav />
      <main id="main-content">
        <HeroSection />
      </main>
      <FooterSection />
    </>
  );
}

export default App;
