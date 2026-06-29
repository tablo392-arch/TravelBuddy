'use client';

import { motion, useInView } from 'framer-motion';
import { useRef, useState } from 'react';
import { Check } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Switch } from '@/components/ui/switch';

const plans = [
  {
    name: 'Starter',
    description: 'Perfect for individuals and small projects.',
    monthlyPrice: 0,
    yearlyPrice: 0,
    features: [
      'Up to 3 projects',
      'Basic analytics',
      'Community support',
      'Standard templates',
      '1GB storage',
    ],
    cta: 'Get Started',
    popular: false,
  },
  {
    name: 'Pro',
    description: 'For growing teams and professional work.',
    monthlyPrice: 29,
    yearlyPrice: 290,
    features: [
      'Unlimited projects',
      'Advanced analytics',
      'Priority support',
      'Premium templates',
      '50GB storage',
      'Custom domains',
      'Team collaboration',
    ],
    cta: 'Start Free Trial',
    popular: true,
  },
  {
    name: 'Enterprise',
    description: 'For organizations with advanced needs.',
    monthlyPrice: 99,
    yearlyPrice: 990,
    features: [
      'Everything in Pro',
      'Dedicated support',
      'SLA guarantee',
      'SSO & SAML',
      'Unlimited storage',
      'Custom integrations',
      'Audit logs',
      'On-premise option',
    ],
    cta: 'Contact Sales',
    popular: false,
  },
];

export default function Pricing() {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, margin: '-100px' });
  const [yearly, setYearly] = useState(false);

  return (
    <section id="pricing" className="py-32 bg-white">
      <div className="max-w-7xl mx-auto px-6">
        <motion.div
          ref={ref}
          initial={{ opacity: 0, y: 20 }}
          animate={isInView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.6 }}
          className="text-center mb-12"
        >
          <span className="text-sm font-semibold text-emerald-600 uppercase tracking-wider">Pricing</span>
          <h2 className="text-4xl md:text-5xl font-bold text-gray-900 mt-3 mb-5 tracking-tight">
            Simple, transparent pricing
          </h2>
          <p className="text-lg text-gray-500 max-w-2xl mx-auto">
            Choose the plan that fits your needs. No hidden fees, no surprises.
          </p>
        </motion.div>

        <div className="flex items-center justify-center gap-3 mb-16">
          <span className={`text-sm font-medium ${!yearly ? 'text-gray-900' : 'text-gray-400'}`}>Monthly</span>
          <Switch checked={yearly} onCheckedChange={setYearly} />
          <span className={`text-sm font-medium ${yearly ? 'text-gray-900' : 'text-gray-400'}`}>
            Yearly <span className="text-emerald-600">(Save 20%)</span>
          </span>
        </div>

        <div className="grid md:grid-cols-3 gap-8">
          {plans.map((plan, i) => (
            <motion.div
              key={plan.name}
              initial={{ opacity: 0, y: 30 }}
              animate={isInView ? { opacity: 1, y: 0 } : {}}
              transition={{ duration: 0.5, delay: i * 0.15 }}
              className={`relative rounded-2xl border p-8 flex flex-col ${
                plan.popular
                  ? 'border-gray-900 bg-gray-900 text-white shadow-2xl shadow-gray-900/20'
                  : 'border-gray-200 bg-white text-gray-900 hover:border-gray-300 transition-colors'
              }`}
            >
              {plan.popular && (
                <div className="absolute -top-4 left-1/2 -translate-x-1/2 px-4 py-1 rounded-full bg-emerald-500 text-white text-xs font-semibold">
                  Most Popular
                </div>
              )}

              <div className="mb-6">
                <h3 className="text-xl font-bold mb-2">{plan.name}</h3>
                <p className={`text-sm ${plan.popular ? 'text-white/60' : 'text-gray-500'}`}>
                  {plan.description}
                </p>
              </div>

              <div className="mb-8">
                <span className="text-4xl font-bold">${yearly ? plan.yearlyPrice : plan.monthlyPrice}</span>
                <span className={`text-sm ${plan.popular ? 'text-white/60' : 'text-gray-400'}`}>
                  /{yearly ? 'year' : 'month'}
                </span>
              </div>

              <ul className="space-y-3 mb-8 flex-grow">
                {plan.features.map((feature) => (
                  <li key={feature} className="flex items-center gap-3">
                    <Check className={`w-4 h-4 flex-shrink-0 ${plan.popular ? 'text-emerald-400' : 'text-emerald-600'}`} />
                    <span className={`text-sm ${plan.popular ? 'text-white/80' : 'text-gray-600'}`}>{feature}</span>
                  </li>
                ))}
              </ul>

              <Button
                className={`w-full rounded-full py-6 text-base font-semibold ${
                  plan.popular
                    ? 'bg-white text-gray-900 hover:bg-white/90'
                    : 'bg-gray-900 text-white hover:bg-gray-800'
                }`}
              >
                {plan.cta}
              </Button>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
