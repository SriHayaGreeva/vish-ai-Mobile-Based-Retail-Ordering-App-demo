import React from 'react';
import { motion } from 'framer-motion';
import { MessageCircle, ShoppingBasket, CheckCircle, Truck } from 'lucide-react';

const steps = [
  {
    icon: MessageCircle,
    step: '01',
    title: 'Tell Hala what you need',
    description: 'Type your request naturally — in any of 5 languages. "Family dinner for 6, under AED 150."',
  },
  {
    icon: ShoppingBasket,
    step: '02',
    title: 'Review your smart basket',
    description: 'Hala builds a basket, checks live stock, stays within your budget, and flags any substitutions.',
  },
  {
    icon: CheckCircle,
    step: '03',
    title: 'Approve & customize',
    description: 'Edit quantities, approve or reject substitutions, and add anything Hala missed.',
  },
  {
    icon: Truck,
    step: '04',
    title: 'Delivery or pickup',
    description: 'Pick a time slot, track your order live, and get proactive updates in your language.',
  },
];

export default function HowItWorks() {
  return (
    <section className="py-20 px-6 bg-accent/[0.03]">
      <div className="max-w-7xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-16"
        >
          <h2 className="text-3xl md:text-4xl font-display font-bold text-accent mb-4">
            How Hala works
          </h2>
          <p className="text-muted-foreground text-lg max-w-xl mx-auto">
            From request to delivery in four simple steps
          </p>
        </motion.div>

        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
          {steps.map((step, i) => (
            <motion.div
              key={step.step}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.15 }}
              className="relative"
            >
              <div className="text-6xl font-display font-bold text-primary/10 mb-4">{step.step}</div>
              <div className="w-12 h-12 rounded-xl bg-primary/10 text-primary flex items-center justify-center mb-4">
                <step.icon className="w-6 h-6" />
              </div>
              <h3 className="font-heading font-semibold text-lg text-accent mb-2">{step.title}</h3>
              <p className="text-muted-foreground text-sm leading-relaxed">{step.description}</p>
              {i < steps.length - 1 && (
                <div className="hidden lg:block absolute top-10 right-0 translate-x-1/2 w-16 h-px bg-border" />
              )}
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}