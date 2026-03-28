import React from 'react'
import { Link } from 'react-router-dom'
import { Scale, FileText, Users, Shield, CheckCircle, Clock, ArrowRight } from 'lucide-react'

const Home = () => {
  return (
    <div className="min-h-screen bg-light-gray">
      {/* Header */}
      <header className="header-bar">
        <div className="max-w-7xl mx-auto px-4">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center space-x-4">
              <Scale className="w-8 h-8" />
              <div>
                <h1 className="text-xl font-bold">NyayaAI</h1>
                <p className="text-xs opacity-90">Government of India</p>
              </div>
            </div>
            <Link to="/login" className="btn-primary">
              Login
            </Link>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="bg-white border-b border-border-gray">
        <div className="max-w-7xl mx-auto px-4 py-12">
          <div className="grid md:grid-cols-2 gap-8 items-center">
            <div>
              <h2 className="text-3xl font-bold text-gray-900 mb-4">
                AI-Powered Dispute Resolution Platform
              </h2>
              <p className="text-lg text-gray-600 mb-6">
                Experience faster, fair, and accessible justice with NyayaAI - 
                India's first AI-assisted dispute resolution system.
              </p>
              <div className="flex space-x-4">
                <Link to="/register" className="btn-primary flex items-center space-x-2">
                  <span>File a Case</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
                <Link to="/login" className="btn-secondary">
                  Login
                </Link>
              </div>
            </div>
            <div className="bg-government-blue rounded-lg p-8 text-white">
              <h3 className="text-xl font-bold mb-4">How It Works</h3>
              <div className="space-y-3">
                <div className="flex items-center space-x-3">
                  <FileText className="w-5 h-5" />
                  <span>File your dispute online</span>
                </div>
                <div className="flex items-center space-x-3">
                  <Shield className="w-5 h-5" />
                  <span>AI analyzes your case</span>
                </div>
                <div className="flex items-center space-x-3">
                  <Users className="w-5 h-5" />
                  <span>Opponent responds</span>
                </div>
                <div className="flex items-center space-x-3">
                  <CheckCircle className="w-5 h-5" />
                  <span>Quick resolution or escalation</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="py-12">
        <div className="max-w-7xl mx-auto px-4">
          <h2 className="text-2xl font-bold text-center mb-8">Platform Features</h2>
          <div className="grid md:grid-cols-3 gap-6">
            <div className="card p-6">
              <Shield className="w-12 h-12 text-government-blue mb-4" />
              <h3 className="text-lg font-semibold mb-2">Level 0 AI Judge</h3>
              <p className="text-gray-600">
                Advanced AI analyzes disputes and provides preliminary recommendations 
                before escalation to human judges.
              </p>
            </div>
            <div className="card p-6">
              <Clock className="w-12 h-12 text-government-blue mb-4" />
              <h3 className="text-lg font-semibold mb-2">Fast Resolution</h3>
              <p className="text-gray-600">
                Resolve disputes in days instead of months through automated 
                analysis and streamlined processes.
              </p>
            </div>
            <div className="card p-6">
              <CheckCircle className="w-12 h-12 text-government-blue mb-4" />
              <h3 className="text-lg font-semibold mb-2">Fair & Transparent</h3>
              <p className="text-gray-600">
                Every decision is documented with clear reasoning and confidence 
                scores for complete transparency.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Process Steps */}
      <section className="bg-white py-12">
        <div className="max-w-7xl mx-auto px-4">
          <h2 className="text-2xl font-bold text-center mb-8">Simple 4-Step Process</h2>
          <div className="grid md:grid-cols-4 gap-6">
            <div className="text-center">
              <div className="w-16 h-16 bg-government-blue text-white rounded-full flex items-center justify-center mx-auto mb-4 text-xl font-bold">
                1
              </div>
              <h3 className="font-semibold mb-2">Register</h3>
              <p className="text-gray-600 text-sm">
                Create your account with basic details
              </p>
            </div>
            <div className="text-center">
              <div className="w-16 h-16 bg-government-blue text-white rounded-full flex items-center justify-center mx-auto mb-4 text-xl font-bold">
                2
              </div>
              <h3 className="font-semibold mb-2">File Case</h3>
              <p className="text-gray-600 text-sm">
                Submit dispute details and evidence
              </p>
            </div>
            <div className="text-center">
              <div className="w-16 h-16 bg-government-blue text-white rounded-full flex items-center justify-center mx-auto mb-4 text-xl font-bold">
                3
              </div>
              <h3 className="font-semibold mb-2">AI Analysis</h3>
              <p className="text-gray-600 text-sm">
                Get AI recommendation within minutes
              </p>
            </div>
            <div className="text-center">
              <div className="w-16 h-16 bg-government-blue text-white rounded-full flex items-center justify-center mx-auto mb-4 text-xl font-bold">
                4
              </div>
              <h3 className="font-semibold mb-2">Resolution</h3>
              <p className="text-gray-600 text-sm">
                Accept, respond, or escalate as needed
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Public Notices */}
      <section className="py-12">
        <div className="max-w-7xl mx-auto px-4">
          <div className="card">
            <div className="p-6">
              <h2 className="text-xl font-bold mb-4">Public Notices</h2>
              <div className="space-y-3">
                <div className="border-l-4 border-government-blue pl-4">
                  <h4 className="font-semibold">System Maintenance Notice</h4>
                  <p className="text-sm text-gray-600">
                    Scheduled maintenance on Sunday 2:00 AM - 4:00 AM IST
                  </p>
                  <p className="text-xs text-gray-500">Posted: March 28, 2024</p>
                </div>
                <div className="border-l-4 border-government-blue pl-4">
                  <h4 className="font-semibold">New Features Released</h4>
                  <p className="text-sm text-gray-600">
                    Enhanced AI analysis with improved accuracy and faster processing
                  </p>
                  <p className="text-xs text-gray-500">Posted: March 25, 2024</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-800 text-white py-8">
        <div className="max-w-7xl mx-auto px-4">
          <div className="grid md:grid-cols-3 gap-8">
            <div>
              <h3 className="font-semibold mb-3">NyayaAI</h3>
              <p className="text-sm text-gray-300">
                Government of India's initiative for accessible and efficient dispute resolution.
              </p>
            </div>
            <div>
              <h3 className="font-semibold mb-3">Quick Links</h3>
              <div className="space-y-2 text-sm">
                <p>Privacy Policy</p>
                <p>Terms of Service</p>
                <p>User Guidelines</p>
              </div>
            </div>
            <div>
              <h3 className="font-semibold mb-3">Contact</h3>
              <div className="space-y-2 text-sm text-gray-300">
                <p>Helpline: 1800-NYAYA-AI</p>
                <p>Email: support@nyayaai.gov.in</p>
                <p>Powered by National Informatics Centre</p>
              </div>
            </div>
          </div>
          <div className="border-t border-gray-700 mt-6 pt-6 text-center text-sm text-gray-400">
            © 2024 NyayaAI. Government of India. All rights reserved.
          </div>
        </div>
      </footer>
    </div>
  )
}

export default Home
