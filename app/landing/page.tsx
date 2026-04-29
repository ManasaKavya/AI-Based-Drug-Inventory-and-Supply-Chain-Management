'use client'

import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Package, Shield, TrendingUp, Users, Zap, CheckCircle } from 'lucide-react'

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-gradient-to-b from-teal-50 to-white">
      {/* Navigation */}
      <nav className="fixed top-0 left-0 right-0 z-50 bg-white/80 backdrop-blur border-b border-teal-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between h-16">
          <div className="flex items-center gap-2">
            <Package className="h-6 w-6 text-teal-600" />
            <span className="font-bold text-lg text-teal-900">PharmaChain</span>
          </div>
          <Button asChild className="bg-teal-600 hover:bg-teal-700">
            <Link href="/login">Login</Link>
          </Button>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="pt-32 pb-20 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
        <div className="text-center space-y-6">
          <h1 className="text-5xl sm:text-6xl font-bold text-gray-900">
            Drug Supply Chain <span className="text-teal-600">Traceability</span>
          </h1>
          <p className="text-xl text-gray-600 max-w-2xl mx-auto">
            Complete transparency from manufacturer to patient. Track medicines, ensure authenticity, and optimize inventory with our advanced supply chain management platform.
          </p>
          <div className="flex gap-4 justify-center pt-4">
            <Button asChild size="lg" className="bg-teal-600 hover:bg-teal-700">
              <Link href="/login">Get Started</Link>
            </Button>
            <Button asChild variant="outline" size="lg">
              <Link href="#features">Learn More</Link>
            </Button>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="bg-white py-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <h2 className="text-4xl font-bold text-center mb-16">Key Features</h2>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            {[
              {
                icon: Shield,
                title: 'Secure Authentication',
                description: 'Role-based access control with secure login for manufacturers, vendors, hospitals, and administrators.'
              },
              {
                icon: Package,
                title: 'Complete Traceability',
                description: 'Track every drug from manufacturing to end-user. Full transaction history and shipment monitoring.'
              },
              {
                icon: Zap,
                title: 'Real-time Tracking',
                description: 'Monitor shipments in real-time with temperature and humidity tracking for sensitive medicines.'
              },
              {
                icon: TrendingUp,
                title: 'AI-Powered Predictions',
                description: 'Demand forecasting using machine learning to optimize inventory and reduce wastage.'
              },
              {
                icon: Users,
                title: 'Multi-Role Dashboards',
                description: 'Customized dashboards for each stakeholder with relevant analytics and KPIs.'
              },
              {
                icon: CheckCircle,
                title: 'Compliance & Recalls',
                description: 'Automated recall management and compliance reporting for regulatory requirements.'
              }
            ].map((feature, idx) => {
              const Icon = feature.icon
              return (
                <div key={idx} className="p-6 border border-gray-200 rounded-lg hover:border-teal-300 hover:shadow-lg transition">
                  <Icon className="h-8 w-8 text-teal-600 mb-4" />
                  <h3 className="text-lg font-semibold mb-2">{feature.title}</h3>
                  <p className="text-gray-600">{feature.description}</p>
                </div>
              )
            })}
          </div>
        </div>
      </section>

      {/* Roles Section */}
      <section className="py-20 px-4 sm:px-6 lg:px-8 bg-gray-50">
        <div className="max-w-7xl mx-auto">
          <h2 className="text-4xl font-bold text-center mb-16">For Every Role</h2>
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            {[
              {
                role: 'Manufacturers',
                items: ['Drug Registration', 'Batch Creation', 'Production Tracking', 'Vendor Management']
              },
              {
                role: 'Vendors',
                items: ['Inventory Management', 'Order Fulfillment', 'Shipment Tracking', 'Performance Scoring']
              },
              {
                role: 'Hospitals',
                items: ['Drug Ordering', 'Stock Management', 'Barcode Scanning', 'Consumption Tracking']
              },
              {
                role: 'Administrators',
                items: ['System Analytics', 'User Management', 'Compliance Oversight', 'Recall Management']
              }
            ].map((item, idx) => (
              <div key={idx} className="bg-white p-6 rounded-lg border border-gray-200">
                <h3 className="font-bold text-lg mb-4 text-teal-600">{item.role}</h3>
                <ul className="space-y-2">
                  {item.items.map((feature, i) => (
                    <li key={i} className="flex items-center gap-2 text-gray-700">
                      <CheckCircle className="h-4 w-4 text-teal-600 flex-shrink-0" />
                      {feature}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-900 text-white py-8 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Package className="h-6 w-6" />
            <span className="font-bold">PharmaChain</span>
          </div>
          <p className="text-gray-400">© 2024 PharmaChain. All rights reserved.</p>
        </div>
      </footer>
    </div>
  )
}
