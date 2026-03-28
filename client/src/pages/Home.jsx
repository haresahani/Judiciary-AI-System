import React from 'react'
import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { useAuthStore } from '../store/authStore'
import { LanguagePicker } from '../components/LanguagePicker'
import { Scale, FileText, Users, Shield, CheckCircle, Clock, ArrowRight } from 'lucide-react'

const Home = () => {
  const { t } = useTranslation()
  const { user } = useAuthStore()

  return (
    <div className="min-h-screen bg-light-gray">
      {!user && (
        <header className="header-bar">
          <div className="max-w-7xl mx-auto px-4">
            <div className="flex items-center justify-between gap-3 h-auto min-h-16 py-2 flex-wrap">
              <div className="flex items-center space-x-4">
                <Scale className="w-8 h-8 shrink-0" />
                <div>
                  <h1 className="text-xl font-bold">{t('common.appName')}</h1>
                  <p className="text-xs opacity-90">{t('common.govt')}</p>
                </div>
              </div>
              <div className="flex items-center gap-3 sm:gap-4 ml-auto flex-wrap justify-end">
                <LanguagePicker variant="light" />
                <Link to="/login" className="btn-primary whitespace-nowrap">
                  {t('nav.login')}
                </Link>
              </div>
            </div>
          </div>
        </header>
      )}

      <section className="bg-white border-b border-border-gray">
        <div className="max-w-7xl mx-auto px-4 py-12">
          <div className="grid md:grid-cols-2 gap-8 items-center">
            <div>
              <h2 className="text-3xl font-bold text-gray-900 mb-4">{t('home.heroTitle')}</h2>
              <p className="text-lg text-gray-600 mb-6">{t('home.heroSubtitle')}</p>
              <div className="flex space-x-4">
                <Link to="/register" className="btn-primary flex items-center space-x-2">
                  <span>{t('home.fileCase')}</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
                <Link to="/login" className="btn-secondary">
                  {t('nav.login')}
                </Link>
              </div>
            </div>
            <div className="bg-government-blue rounded-lg p-8 text-white">
              <h3 className="text-xl font-bold mb-4">{t('home.howItWorks')}</h3>
              <div className="space-y-3">
                <div className="flex items-center space-x-3">
                  <FileText className="w-5 h-5" />
                  <span>{t('home.step1')}</span>
                </div>
                <div className="flex items-center space-x-3">
                  <Shield className="w-5 h-5" />
                  <span>{t('home.step2')}</span>
                </div>
                <div className="flex items-center space-x-3">
                  <Users className="w-5 h-5" />
                  <span>{t('home.step3')}</span>
                </div>
                <div className="flex items-center space-x-3">
                  <CheckCircle className="w-5 h-5" />
                  <span>{t('home.step4')}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="py-12">
        <div className="max-w-7xl mx-auto px-4">
          <h2 className="text-2xl font-bold text-center mb-8">{t('home.featuresTitle')}</h2>
          <div className="grid md:grid-cols-3 gap-6">
            <div className="card p-6">
              <Shield className="w-12 h-12 text-government-blue mb-4" />
              <h3 className="text-lg font-semibold mb-2">{t('home.feat1Title')}</h3>
              <p className="text-gray-600">{t('home.feat1Body')}</p>
            </div>
            <div className="card p-6">
              <Clock className="w-12 h-12 text-government-blue mb-4" />
              <h3 className="text-lg font-semibold mb-2">{t('home.feat2Title')}</h3>
              <p className="text-gray-600">{t('home.feat2Body')}</p>
            </div>
            <div className="card p-6">
              <CheckCircle className="w-12 h-12 text-government-blue mb-4" />
              <h3 className="text-lg font-semibold mb-2">{t('home.feat3Title')}</h3>
              <p className="text-gray-600">{t('home.feat3Body')}</p>
            </div>
          </div>
        </div>
      </section>

      <section className="bg-white py-12">
        <div className="max-w-7xl mx-auto px-4">
          <h2 className="text-2xl font-bold text-center mb-8">{t('home.processTitle')}</h2>
          <div className="grid md:grid-cols-4 gap-6">
            <div className="text-center">
              <div className="w-16 h-16 bg-government-blue text-white rounded-full flex items-center justify-center mx-auto mb-4 text-xl font-bold">
                1
              </div>
              <h3 className="font-semibold mb-2">{t('home.p1Title')}</h3>
              <p className="text-gray-600 text-sm">{t('home.p1Body')}</p>
            </div>
            <div className="text-center">
              <div className="w-16 h-16 bg-government-blue text-white rounded-full flex items-center justify-center mx-auto mb-4 text-xl font-bold">
                2
              </div>
              <h3 className="font-semibold mb-2">{t('home.p2Title')}</h3>
              <p className="text-gray-600 text-sm">{t('home.p2Body')}</p>
            </div>
            <div className="text-center">
              <div className="w-16 h-16 bg-government-blue text-white rounded-full flex items-center justify-center mx-auto mb-4 text-xl font-bold">
                3
              </div>
              <h3 className="font-semibold mb-2">{t('home.p3Title')}</h3>
              <p className="text-gray-600 text-sm">{t('home.p3Body')}</p>
            </div>
            <div className="text-center">
              <div className="w-16 h-16 bg-government-blue text-white rounded-full flex items-center justify-center mx-auto mb-4 text-xl font-bold">
                4
              </div>
              <h3 className="font-semibold mb-2">{t('home.p4Title')}</h3>
              <p className="text-gray-600 text-sm">{t('home.p4Body')}</p>
            </div>
          </div>
        </div>
      </section>

      <section className="py-12">
        <div className="max-w-7xl mx-auto px-4">
          <div className="card">
            <div className="p-6">
              <h2 className="text-xl font-bold mb-4">{t('home.noticesTitle')}</h2>
              <div className="space-y-3">
                <div className="border-l-4 border-government-blue pl-4">
                  <h4 className="font-semibold">{t('home.notice1Title')}</h4>
                  <p className="text-sm text-gray-600">{t('home.notice1Body')}</p>
                  <p className="text-xs text-gray-500">{t('home.notice1Date')}</p>
                </div>
                <div className="border-l-4 border-government-blue pl-4">
                  <h4 className="font-semibold">{t('home.notice2Title')}</h4>
                  <p className="text-sm text-gray-600">{t('home.notice2Body')}</p>
                  <p className="text-xs text-gray-500">{t('home.notice2Date')}</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <footer className="bg-gray-800 text-white py-8">
        <div className="max-w-7xl mx-auto px-4">
          <div className="grid md:grid-cols-3 gap-8">
            <div>
              <h3 className="font-semibold mb-3">{t('common.appName')}</h3>
              <p className="text-sm text-gray-300">{t('home.footerAbout')}</p>
            </div>
            <div>
              <h3 className="font-semibold mb-3">{t('home.quickLinks')}</h3>
              <div className="space-y-2 text-sm">
                <p>{t('home.privacy')}</p>
                <p>{t('home.terms')}</p>
                <p>{t('home.guidelines')}</p>
              </div>
            </div>
            <div>
              <h3 className="font-semibold mb-3">{t('home.contact')}</h3>
              <div className="space-y-2 text-sm text-gray-300">
                <p>{t('home.helpline')}</p>
                <p>{t('home.email')}</p>
                <p>{t('home.nic')}</p>
              </div>
            </div>
          </div>
          <div className="border-t border-gray-700 mt-6 pt-6 text-center text-sm text-gray-400">
            {t('home.copyright')}
          </div>
        </div>
      </footer>
    </div>
  )
}

export default Home
