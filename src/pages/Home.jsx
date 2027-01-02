import React from 'react';
import HeroSection from '@/components/home/HeroSection';
import FeaturesSection from '@/components/home/FeaturesSection';
import HowItWorks from '@/components/home/HowItWorks';
import PersonasSection from '@/components/home/PersonasSection';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { MessageSquare, ArrowRight, Monitor, Film, FileText, GitBranch, Store } from 'lucide-react';
import AamadmiLogo from '../components/AamadmiLogo';

export default function Home() {
  return (
    <div className="min-h-screen">
      <HeroSection />
      <FeaturesSection />
      <HowItWorks />
      <PersonasSection />

      {/* CTA Section */}
      <section className="py-20 px-6">
        <div className="max-w-3xl mx-auto text-center">
          <h2 className="text-3xl md:text-4xl font-display font-bold text-accent mb-4">
            Ready to shop smarter?
          </h2>
          <p className="text-muted-foreground text-lg mb-8">
            Tell VISH what you need and experience grocery shopping that actually works.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link to="/chat">
              <Button size="lg" className="h-14 px-8 text-base rounded-2xl shadow-lg shadow-primary/25">
                <MessageSquare className="w-5 h-5 mr-2" />
                Try VISH Now
                <ArrowRight className="w-5 h-5 ml-2" />
              </Button>
            </Link>
            <Link to="/presentation">
              <Button size="lg" variant="outline" className="h-14 px-8 text-base rounded-2xl">
                <Monitor className="w-5 h-5 mr-2" />
                View Presentation
              </Button>
            </Link>
            <Link to="/video">
              <Button size="lg" variant="outline" className="h-14 px-8 text-base rounded-2xl border-primary/30 text-primary hover:bg-primary/5">
                <Film className="w-5 h-5 mr-2" />
                Investor Video
              </Button>
            </Link>
            <Link to="/docs">
              <Button size="lg" variant="outline" className="h-14 px-8 text-base rounded-2xl border-primary/30 text-primary hover:bg-primary/5">
                <FileText className="w-5 h-5 mr-2" />
                Tech Document
              </Button>
            </Link>
            <Link to="/shop">
              <Button size="lg" variant="outline" className="h-14 px-8 text-base rounded-2xl border-primary/30 text-primary hover:bg-primary/5">
                <Store className="w-5 h-5 mr-2" />
                Shop Now
              </Button>
            </Link>
            <Link to="/flow">
              <Button size="lg" variant="outline" className="h-14 px-8 text-base rounded-2xl border-primary/30 text-primary hover:bg-primary/5">
                <GitBranch className="w-5 h-5 mr-2" />
                Flow Diagrams
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-border py-8 px-6">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <AamadmiLogo className="h-8 w-auto rounded-lg" />
            <span className="font-heading font-semibold text-accent">VISH by Example Retail</span>
          </div>
          <p className="text-sm text-muted-foreground">
            © 2025 Example Retail. 45 stores across all 7 UAE emirates.
          </p>
        </div>
      </footer>
    </div>
  );
}