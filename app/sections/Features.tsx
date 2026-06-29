'use client';

import { motion } from 'framer-motion';
import { Palette, Zap, Shield, Globe, Layers, BarChart3 } from 'lucide-react';
import { useInView } from 'framer-motion';
import { useRef } from 'react';

const features = [
  {
    icon: Palette,
    title: 'Beautiful Design',
    description: 'Create stunning visuals with our professionally crafted design system and components.',
  },
  {
    icon: Zap,
    title: 'Lightning Fast',
    description: 'Optimized performance ensures your projects load instantly and feel incredibly responsive.',
  },
  {
    icon: Shield,
    title: 'Enterprise Security',
    description: 'Bank-level encryption and security protocols protect your data and your users.',
  },
  {
    icon: Globe,
    title: 'Global Scale',
    description: 'Deploy to a global edge network with one click. Your app is fast everywhere.',
  },
  {
    icon: Layers,
    title: 'Modular Architecture',
    description: 'Built with composability in mind. Mix, match, and extend components with ease.',
  },
  {
    icon: BarChart3,
    title: 'Real-time Analytics',
    description: 'Track performance, engagement, and conversions with our built-in analytics dashboard.',
  },
];

function FeatureCard({ feature, index }: { feature: typeof features[0]; index: number }) {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, margin: '-100px' });
  const Icon = feature.icon;

  return (
    <motion.div
      ref={ref}
      initial={{ opacity: 0, y: 30 }}
      animate={isInView ? { opacity: 1, y: 0 } : {}}
      transition={{ duration: 0.5, delay: index * 0.1 }}
      className="group relative p-6 rounded-2xl border border-gray-200 bg-white hover:border-gray-300 hover:shadow-lg transition-all duration-300"
    >
      <div className="w-12 h-12 rounded-xl bg-gray-50 flex items-center justify-center mb-4 group-hover:bg-gray-100 transition-colors">
        <Icon className="w-5 h-5 text-gray-700" />
      </div>
      <h3 className="text-lg font-semibold mb-2 text-gray-900">{feature.title}</h3>
      <p className="text-sm text-gray-500 leading-relaxed">{feature.description}</p>
    </motion.div>
  );
}

export default function Features() {
  const titleRef = useRef(null);
  const titleInView = useInView(titleRef, { once: true, margin: '-100px' });

  return (
    <section id="features" className="py-32 bg-white">
      <div className="max-w-7xl mx-auto px-6">
        <motion.div
          ref={titleRef}
          initial={{ opacity: 0, y: 20 }}
          animate={titleInView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.6 }}
          className="text-center mb-20"
        >
          <span className="text-sm font-semibold text-emerald-600 uppercase tracking-wider">Features</span>
          <h2 className="text-4xl md:text-5xl font-bold text-gray-900 mt-3 mb-5 tracking-tight">
            Everything you need
          </h2>
          <p className="text-lg text-gray-500 max-w-2xl mx-auto">
            A complete toolkit for building, launching, and scaling your next great project.
          </p>
        </motion.div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {features.map((feature, i) => (
            <FeatureCard key={feature.title} feature={feature} index={i} />
          ))}
        </div>
      </div>
    </section>
  );
}
