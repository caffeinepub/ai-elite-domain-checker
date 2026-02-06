import { useState } from 'react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import DomainVerificationForm from '../components/DomainVerificationForm';
import DomainDashboard from '../components/DomainDashboard';
import DomainHistory from '../components/DomainHistory';

export default function DomainChecker() {
  const [activeTab, setActiveTab] = useState('verify');

  return (
    <div className="container py-8">
      <div className="mx-auto max-w-7xl space-y-8">
        {/* Hero Section */}
        <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-blue-500/10 via-purple-500/10 to-pink-500/10 p-8 md:p-12">
          <div className="relative z-10 space-y-4">
            <h2 className="text-3xl font-bold tracking-tight md:text-4xl">
              Domain Verification & Monitoring
            </h2>
            <p className="max-w-2xl text-lg text-muted-foreground">
              Check domain registration status, DNS records, and hosting information with continuous monitoring capabilities.
            </p>
          </div>
          <div className="absolute right-0 top-0 h-full w-1/3 opacity-20">
            <img
              src="/assets/generated/dashboard-hero.dim_800x400.png"
              alt="Dashboard"
              className="h-full w-full object-cover"
            />
          </div>
        </div>

        {/* Main Content */}
        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="verify">Verify Domain</TabsTrigger>
            <TabsTrigger value="dashboard">Dashboard</TabsTrigger>
            <TabsTrigger value="history">History</TabsTrigger>
          </TabsList>

          <TabsContent value="verify" className="space-y-6">
            <DomainVerificationForm onSuccess={() => setActiveTab('dashboard')} />
          </TabsContent>

          <TabsContent value="dashboard" className="space-y-6">
            <DomainDashboard />
          </TabsContent>

          <TabsContent value="history" className="space-y-6">
            <DomainHistory />
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
