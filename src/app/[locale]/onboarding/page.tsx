import { getTranslations } from 'next-intl/server'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Button } from '@/components/ui/button'

const INDUSTRY_TEMPLATES = [
  { id: 'rice', name: 'Rice Milling', icon: '🌾' },
  { id: 'cassava', name: 'Cassava Processing', icon: '🥔' },
  { id: 'cashew', name: 'Cashew Processing', icon: '🥜' },
  { id: 'retail', name: 'Retail/Shop', icon: '🏪' },
  { id: 'restaurant', name: 'Restaurant/Food', icon: '🍜' },
  { id: 'other', name: 'Other Business', icon: '📦' },
]

export default async function OnboardingPage({
  params,
}: {
  params: Promise<{ locale: string }>
}) {
  const { locale } = await params
  const t = await getTranslations({ locale, namespace: 'onboarding' })

  return (
    <div className="min-h-screen bg-muted/30 flex items-center justify-center p-4">
      <Card className="w-full max-w-lg">
        <CardHeader className="text-center">
          <CardTitle className="text-2xl">Welcome! Let's set up your business</CardTitle>
          <CardDescription>This takes about 2 minutes</CardDescription>
        </CardHeader>
        <CardContent>
          <form action={`/${locale}/api/onboarding/complete`} method="POST" className="space-y-6">
            {/* Step 1: Business Name */}
            <div className="space-y-2">
              <label className="text-sm font-medium">Business Name</label>
              <input
                name="businessName"
                type="text"
                required
                placeholder="e.g., Phnom Penh Rice Mill"
                className="w-full rounded-md border border-input px-3 py-2"
              />
            </div>

            {/* Step 2: Industry */}
            <div className="space-y-2">
              <label className="text-sm font-medium">What type of business?</label>
              <div className="grid grid-cols-2 gap-2">
                {INDUSTRY_TEMPLATES.map((industry) => (
                  <label
                    key={industry.id}
                    className="flex items-center gap-2 p-3 rounded-md border cursor-pointer hover:bg-muted"
                  >
                    <input type="radio" name="industry" value={industry.id} className="sr-only" />
                    <span className="text-xl">{industry.icon}</span>
                    <span className="text-sm">{industry.name}</span>
                  </label>
                ))}
              </div>
            </div>

            {/* Step 3: Currency */}
            <div className="space-y-2">
              <label className="text-sm font-medium">Primary Currency</label>
              <select name="currency" className="w-full rounded-md border border-input px-3 py-2">
                <option value="USD">USD ($)</option>
                <option value="KHR">Khmer Riel (៛)</option>
              </select>
            </div>

            <Button type="submit" className="w-full">
              Get Started
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  )
}
