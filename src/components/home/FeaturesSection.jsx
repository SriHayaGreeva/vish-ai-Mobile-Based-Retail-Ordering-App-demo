import React from 'react';
import { motion } from 'framer-motion';
import { MessageSquare, ShieldCheck, Globe, Clock, RefreshCw, Package } from 'lucide-react';

const features = [
  {
    icon: MessageSquare,
    title: 'Natural Language Shopping',
    description: 'Just say what you need — "machboos ingredients for 6" or "weekly essentials under AED 200".',
    color: 'bg-primary/10 text-primary',
  },
  {
    icon: ShieldCheck,
    title: 'Guardrailed Substitutions',
    description: 'Out of stock? Hala suggests approved swaps — never surprises you with random replacements.',
    color: 'bg-emerald-50 text-emerald-600',
  },
  {
    icon: Globe,
    title: '5 Languages Supported',
    description: 'Shop in English, Arabic, Hindi, Malayalam, or Tagalog. Hala understands your language.',
    color: 'bg-blue-50 text-blue-600',
  },
  {
    icon: Clock,
    title: 'Live Stock Check',
    description: 'Every item in your basket is verified against real-time inventory before you pay.',
    color: 'bg-violet-50 text-violet-600',
  },
  {
    icon: RefreshCw,
    title: 'Smart Reorder',
    description: 'One tap to repeat your usual shop. Hala remembers your preferences and household size.',
    color: 'bg-amber-50 text-amber-600',
  },
  {
    icon: Package,
    title: 'Delivery or Pickup',
    description: 'Choose a slot, track in real time, or pick up from any of 45 stores across all 7 emirates.',
    color: 'bg-rose-50 text-rose-600',
  },
];

export default function FeaturesSection() {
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
            Everything you need, intelligently handled
          </h2>
          <p className="text-muted-foreground text-lg max-w-xl mx-auto">
            Hala combines conversational AI with real grocery operations to deliver a shopping experience that truly works.
          </p>
        </motion.div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {features.map((feature, i) => (
            <motion.div
              key={feature.title}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.1 }}
              className="group bg-card rounded-2xl p-6 border border-border/50 hover:border-primary/20 hover:shadow-lg hover:shadow-primary/5 transition-all duration-300"
            >
              <div className={`w-12 h-12 rounded-xl ${feature.color} flex items-center justify-center mb-4 group-hover:scale-110 transition-transform`}>
                <feature.icon className="w-6 h-6" />
              </div>
              <h3 className="font-heading font-semibold text-lg text-accent mb-2">{feature.title}</h3>
              <p className="text-muted-foreground text-sm leading-relaxed">{feature.description}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}