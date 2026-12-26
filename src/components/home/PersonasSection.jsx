import React from 'react';
import { motion } from 'framer-motion';
import { Clock, Wallet, Heart } from 'lucide-react';

const personas = [
  {
    name: 'Reema',
    title: 'The Time-Poor Mum',
    description: 'Dual-income family in Dubai. Needs weekly halal groceries for 4 but can\'t spend 30 minutes browsing an app.',
    quote: '"I just want to say what I need and have it arrive — no surprises."',
    icon: Clock,
    color: 'from-primary/20 to-amber-100',
    lang: 'Arabic & English',
  },
  {
    name: 'Arjun',
    title: 'The Expat Bachelor',
    description: 'Software engineer from India. Shops for one, price-sensitive, often cooks familiar recipes from home.',
    quote: '"Show me what\'s on offer and build my cart from a recipe."',
    icon: Wallet,
    color: 'from-blue-100 to-violet-100',
    lang: 'Hindi & English',
  },
  {
    name: 'Fatima',
    title: 'The Caregiver Shopper',
    description: 'Orders for her elderly parents in another emirate. Needs trust that the right items arrive.',
    quote: '"I need to know what got substituted before it reaches them."',
    icon: Heart,
    color: 'from-rose-100 to-pink-100',
    lang: 'Arabic',
  },
];

export default function PersonasSection() {
  return (
    <section className="py-20 px-6">
      <div className="max-w-7xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-16"
        >
          <h2 className="text-3xl md:text-4xl font-display font-bold text-accent mb-4">
            Built for real UAE shoppers
          </h2>
          <p className="text-muted-foreground text-lg max-w-xl mx-auto">
            Designed around the actual needs of time-poor families, expat professionals, and caregivers
          </p>
        </motion.div>

        <div className="grid md:grid-cols-3 gap-6">
          {personas.map((persona, i) => (
            <motion.div
              key={persona.name}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.15 }}
              className="rounded-2xl overflow-hidden border border-border/50"
            >
              <div className={`bg-gradient-to-br ${persona.color} p-6 pb-8`}>
                <div className="flex items-center gap-3 mb-3">
                  <div className="w-12 h-12 rounded-full bg-white/60 backdrop-blur flex items-center justify-center">
                    <persona.icon className="w-5 h-5 text-accent" />
                  </div>
                  <div>
                    <h3 className="font-heading font-bold text-accent">{persona.name}</h3>
                    <p className="text-sm text-accent/70">{persona.title}</p>
                  </div>
                </div>
              </div>
              <div className="p-6 bg-card -mt-2 rounded-t-2xl relative">
                <p className="text-muted-foreground text-sm mb-4 leading-relaxed">{persona.description}</p>
                <blockquote className="text-sm italic text-accent/80 border-l-2 border-primary pl-3 mb-3">
                  {persona.quote}
                </blockquote>
                <div className="flex items-center gap-2">
                  <span className="text-xs bg-secondary rounded-full px-3 py-1 text-muted-foreground">
                    {persona.lang}
                  </span>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}