import { PageTransition } from '../components/motion/PageTransition';
import { HomeAiBand } from '../components/landing/HomeAiBand';
import { HomeCta } from '../components/landing/HomeCta';
import { HomeFooter } from '../components/landing/HomeFooter';
import { HomeHero } from '../components/landing/HomeHero';
import { HomeLanes } from '../components/landing/HomeLanes';
import { HomeNav } from '../components/landing/HomeNav';
import '../components/landing/landing.css';

const COUNTER_TYPES = [
  'Grocery & kirana',
  'Supermarkets',
  'Pharmacies',
  'Apparel',
  'Electronics',
  'Restaurants',
];

export function LandingPage() {
  return (
    <PageTransition>
      <div className="hp">
        <HomeNav />

        <main>
          <HomeHero />

          <div className="hp-strip">
            <span className="hp-strip__label">Built for every counter</span>
            <ul>
              {COUNTER_TYPES.map((type) => (
                <li key={type}>{type}</li>
              ))}
            </ul>
          </div>

          <HomeLanes />
          <HomeAiBand />
          <HomeCta />
        </main>

        <HomeFooter />
      </div>
    </PageTransition>
  );
}
