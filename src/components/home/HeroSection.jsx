import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { MessageSquare, ArrowRight, Sparkles } from 'lucide-react';
import { Button } from '@/components/ui/button';

export default function HeroSection() {
  return (
    <section className="relative overflow-hidden min-h-[85vh] flex items-center">
      {/* Background gradient */}
      <div className="absolute inset-0 bg-gradient-to-br from-amber-50 via-orange-50/50 to-background" />
      <div className="absolute top-20 right-10 w-96 h-96 bg-primary/10 rounded-full blur-3xl" />
      <div className="absolute bottom-20 left-10 w-72 h-72 bg-amber-200/20 rounded-full blur-3xl" />

      <div className="relative z-10 max-w-7xl mx-auto px-6 py-16 w-full">
        <div className="grid lg:grid-cols-2 gap-12 items-center">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, ease: "easeOut" }}
          >
            <div className="inline-flex items-center gap-2 bg-primary/10 text-primary px-4 py-2 rounded-full text-sm font-medium mb-6">
              <Sparkles className="w-4 h-4" />
              AI-Powered Shopping Assistant
            </div>

            <h1 className="text-4xl md:text-6xl lg:text-7xl font-display font-bold text-accent leading-tight mb-6">
              Say hello
              <br />
              to <span className="text-gradient">VISH</span>
            </h1>

            <p className="text-lg md:text-xl text-muted-foreground leading-relaxed mb-8 max-w-lg">
              Your personal AI grocery assistant. Just tell VISH what you need — in your language — and get your basket built, stock-checked, and delivered.
            </p>

            <div className="flex flex-col sm:flex-row gap-4">
              <Link to="/chat">
                <Button size="lg" className="h-14 px-8 text-base rounded-2xl shadow-lg shadow-primary/25 hover:shadow-xl hover:shadow-primary/30 transition-all">
                  <MessageSquare className="w-5 h-5 mr-2" />
                  Start Shopping with VISH
                  <ArrowRight className="w-5 h-5 ml-2" />
                </Button>
              </Link>
            </div>

            <div className="flex items-center gap-6 mt-10">
              <div>
                <p className="text-2xl font-display font-bold text-accent">45</p>
                <p className="text-xs text-muted-foreground">Stores</p>
              </div>
              <div className="w-px h-8 bg-border" />
              <div>
                <p className="text-2xl font-display font-bold text-accent">7</p>
                <p className="text-xs text-muted-foreground">Emirates</p>
              </div>
              <div className="w-px h-8 bg-border" />
              <div>
                <p className="text-2xl font-display font-bold text-accent">5</p>
                <p className="text-xs text-muted-foreground">Languages</p>
              </div>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.7, delay: 0.2 }}
            className="relative hidden lg:block"
          >
            <div className="relative w-80 mx-auto">
              {/* Phone mockup */}
              <div className="bg-accent rounded-[2.5rem] p-3 shadow-2xl">
                <div className="bg-background rounded-[2rem] overflow-hidden">
                  <div className="bg-primary/5 p-4 flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-primary flex items-center justify-center">
                      <span className="text-white font-display font-bold">H</span>
                    </div>
                    <div>
                      <p className="font-heading font-semibold text-sm text-accent">VISH</p>
                      <p className="text-xs text-green-500">Online</p>
                    </div>
                  </div>
                  <div className="p-4 space-y-3 min-h-[320px]">
                    <motion.div
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: 0.8 }}
                      className="bg-primary/10 rounded-2xl rounded-tl-md p-3 max-w-[85%]"
                    >
                      <p className="text-sm">مرحباً! I'm VISH 👋 What groceries do you need today?</p>
                    </motion.div>
                    <motion.div
                      initial={{ opacity: 0, x: 20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: 1.2 }}
                      className="bg-primary text-white rounded-2xl rounded-tr-md p-3 max-w-[85%] ml-auto"
                    >
                      <p className="text-sm">Weekly groceries for 4, halal, under AED 350</p>
                    </motion.div>
                    <motion.div
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: 1.6 }}
                      className="bg-primary/10 rounded-2xl rounded-tl-md p-3 max-w-[85%]"
                    >
                      <p className="text-sm">I'm building your basket now... checking stock across 3 nearby stores 🛒</p>
                    </motion.div>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}