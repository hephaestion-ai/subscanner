import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'

export default function Home() {
  return (
    <div className="min-h-screen bg-zinc-950 text-white">
      {/* Nav */}
      <nav className="border-b border-zinc-800 bg-zinc-950/80 backdrop-blur sticky top-0 z-50">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-emerald-500 flex items-center justify-center">
              <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
              </svg>
            </div>
            <span className="text-xl font-bold text-white">SubScanner</span>
          </div>
          <Link href="/scan">
            <Button className="bg-emerald-500 hover:bg-emerald-600 text-white font-semibold">
              Scan My Subscriptions
            </Button>
          </Link>
        </div>
      </nav>

      {/* Hero */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 pt-24 pb-20 text-center">
        <Badge className="mb-6 bg-emerald-500/10 text-emerald-400 border-emerald-500/20 px-4 py-1.5 text-sm font-medium">
          Free Subscription Audit
        </Badge>
        <h1 className="text-5xl sm:text-7xl font-extrabold tracking-tight text-white leading-tight mb-6">
          Stop Overpaying for{' '}
          <span className="text-emerald-400">Subscriptions</span>
        </h1>
        <p className="text-xl text-zinc-400 max-w-2xl mx-auto mb-10 leading-relaxed">
          The average American household spends <span className="text-white font-semibold">$219/month</span> on subscriptions — and wastes $50+ on duplicates, missed bundles, and unused card perks. We find those savings in 60 seconds.
        </p>
        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <Link href="/scan">
            <Button size="lg" className="bg-emerald-500 hover:bg-emerald-600 text-white font-bold text-lg px-8 py-6 rounded-xl shadow-lg shadow-emerald-500/20">
              Scan My Subscriptions →
            </Button>
          </Link>
          <Button size="lg" variant="outline" className="border-zinc-700 text-zinc-300 hover:bg-zinc-800 text-lg px-8 py-6 rounded-xl">
            See Example Report
          </Button>
        </div>
        <p className="mt-4 text-zinc-600 text-sm">No account required. Results in 60 seconds.</p>
      </section>

      {/* Social Proof */}
      <section className="border-y border-zinc-800 bg-zinc-900/50 py-12">
        <div className="max-w-6xl mx-auto px-4 sm:px-6">
          <div className="grid grid-cols-3 gap-8 text-center">
            <div>
              <div className="text-4xl font-extrabold text-emerald-400">$47</div>
              <div className="text-zinc-400 mt-1 text-sm">avg monthly savings found</div>
            </div>
            <div>
              <div className="text-4xl font-extrabold text-white">10,000+</div>
              <div className="text-zinc-400 mt-1 text-sm">subscriptions analyzed</div>
            </div>
            <div>
              <div className="text-4xl font-extrabold text-emerald-400">60s</div>
              <div className="text-zinc-400 mt-1 text-sm">to complete your scan</div>
            </div>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 py-24">
        <div className="text-center mb-16">
          <h2 className="text-3xl sm:text-4xl font-bold text-white mb-4">Every way we find you savings</h2>
          <p className="text-zinc-400 text-lg">We analyze your subscriptions from multiple angles to find the most money.</p>
        </div>
        <div className="grid sm:grid-cols-3 gap-6">
          <Card className="rounded-xl border border-zinc-800 bg-zinc-900 p-6">
            <CardHeader className="p-0 mb-4">
              <div className="w-12 h-12 rounded-xl bg-emerald-500/10 flex items-center justify-center mb-4">
                <svg className="w-6 h-6 text-emerald-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
                </svg>
              </div>
              <CardTitle className="text-white text-xl">Find Bundle Deals</CardTitle>
            </CardHeader>
            <CardContent className="p-0">
              <p className="text-zinc-400 leading-relaxed">Disney+, Hulu, and ESPN+ together cost less than paying separately. We identify every bundle opportunity for your specific services.</p>
            </CardContent>
          </Card>

          <Card className="rounded-xl border border-zinc-800 bg-zinc-900 p-6">
            <CardHeader className="p-0 mb-4">
              <div className="w-12 h-12 rounded-xl bg-emerald-500/10 flex items-center justify-center mb-4">
                <svg className="w-6 h-6 text-emerald-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z" />
                </svg>
              </div>
              <CardTitle className="text-white text-xl">Unlock Card Perks</CardTitle>
            </CardHeader>
            <CardContent className="p-0">
              <p className="text-zinc-400 leading-relaxed">Premium cards like Amex Gold, Chase Sapphire, and others include subscription credits. Stop leaving free money on the table.</p>
            </CardContent>
          </Card>

          <Card className="rounded-xl border border-zinc-800 bg-zinc-900 p-6">
            <CardHeader className="p-0 mb-4">
              <div className="w-12 h-12 rounded-xl bg-emerald-500/10 flex items-center justify-center mb-4">
                <svg className="w-6 h-6 text-emerald-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 14l6-6m-5.5.5h.01m4.99 5h.01M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16l3.5-2 3.5 2 3.5-2 3.5 2z" />
                </svg>
              </div>
              <CardTitle className="text-white text-xl">Cut the Overlap</CardTitle>
            </CardHeader>
            <CardContent className="p-0">
              <p className="text-zinc-400 leading-relaxed">Most households have 3-4 streaming services but realistically watch 1-2. We help you cut the fat without missing the content you love.</p>
            </CardContent>
          </Card>
        </div>
      </section>

      {/* How it works */}
      <section className="border-t border-zinc-800 bg-zinc-900/30 py-24">
        <div className="max-w-6xl mx-auto px-4 sm:px-6">
          <div className="text-center mb-16">
            <h2 className="text-3xl sm:text-4xl font-bold text-white mb-4">How it works</h2>
            <p className="text-zinc-400 text-lg">Three steps to discover your savings.</p>
          </div>
          <div className="grid sm:grid-cols-3 gap-8">
            {[
              {
                step: '01',
                title: 'Add your subscriptions',
                desc: 'Search and add the services you pay for. Our database has hundreds of services with current pricing.',
              },
              {
                step: '02',
                title: 'Tell us your cards',
                desc: "Select which credit cards you carry. We'll check for statement credits and perks you might not be using.",
              },
              {
                step: '03',
                title: 'Get your report',
                desc: 'Receive a personalized breakdown of every savings opportunity with exact dollar amounts and step-by-step instructions.',
              },
            ].map((item) => (
              <div key={item.step} className="flex flex-col items-center text-center">
                <div className="w-14 h-14 rounded-2xl bg-zinc-800 border border-zinc-700 flex items-center justify-center mb-6">
                  <span className="text-emerald-400 font-bold text-lg">{item.step}</span>
                </div>
                <h3 className="text-white font-semibold text-xl mb-3">{item.title}</h3>
                <p className="text-zinc-400 leading-relaxed">{item.desc}</p>
              </div>
            ))}
          </div>
          <div className="text-center mt-16">
            <Link href="/scan">
              <Button size="lg" className="bg-emerald-500 hover:bg-emerald-600 text-white font-bold text-lg px-10 py-6 rounded-xl shadow-lg shadow-emerald-500/20">
                Start My Free Scan →
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-zinc-800 py-10">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 rounded bg-emerald-500 flex items-center justify-center">
              <svg className="w-3 h-3 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
              </svg>
            </div>
            <span className="text-zinc-400 text-sm font-medium">SubScanner</span>
          </div>
          <p className="text-zinc-600 text-sm">© 2026 SubScanner.io — Helping you keep more of your money.</p>
          <div className="flex gap-6 text-zinc-600 text-sm">
            <a href="#" className="hover:text-zinc-400 transition-colors">Privacy</a>
            <a href="#" className="hover:text-zinc-400 transition-colors">Terms</a>
          </div>
        </div>
      </footer>
    </div>
  )
}
