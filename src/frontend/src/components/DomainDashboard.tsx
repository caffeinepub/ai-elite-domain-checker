import { RefreshCw, TrendingUp, Globe, CheckCircle2, XCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { toast } from 'sonner';
import { useGetAllDomains, usePerformDailyMonitoring } from '../hooks/useQueries';

export default function DomainDashboard() {
  const { data: domains, isLoading } = useGetAllDomains();
  const monitoringMutation = usePerformDailyMonitoring();

  const handleRefreshAll = async () => {
    try {
      await monitoringMutation.mutateAsync();
      toast.success('All domains refreshed successfully!');
    } catch (error) {
      toast.error('Failed to refresh domains');
      console.error('Refresh error:', error);
    }
  };

  const formatTimestamp = (timestamp: bigint) => {
    const date = new Date(Number(timestamp) / 1000000);
    return date.toLocaleString();
  };

  if (isLoading) {
    return (
      <div className="space-y-6">
        <Card>
          <CardHeader>
            <Skeleton className="h-6 w-48" />
            <Skeleton className="h-4 w-64" />
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {[1, 2, 3].map((i) => (
                <Skeleton key={i} className="h-24 w-full" />
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (!domains || domains.length === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Domain Dashboard</CardTitle>
          <CardDescription>No domains monitored yet</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col items-center justify-center py-12 text-center">
            <div className="rounded-full bg-muted p-6">
              <Globe className="h-12 w-12 text-muted-foreground" />
            </div>
            <h3 className="mt-4 text-lg font-semibold">No Domains Found</h3>
            <p className="mt-2 text-sm text-muted-foreground">
              Start by verifying your first domain in the "Verify Domain" tab.
            </p>
          </div>
        </CardContent>
      </Card>
    );
  }

  const activeDomains = domains.filter(([_, record]) => record.currentStatus).length;
  const totalDomains = domains.length;

  return (
    <div className="space-y-6">
      {/* Stats Overview */}
      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Domains</CardTitle>
            <Globe className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalDomains}</div>
            <p className="text-xs text-muted-foreground">Monitored domains</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Active Domains</CardTitle>
            <CheckCircle2 className="h-4 w-4 text-green-600 dark:text-green-400" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{activeDomains}</div>
            <p className="text-xs text-muted-foreground">Currently active</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Success Rate</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {totalDomains > 0 ? Math.round((activeDomains / totalDomains) * 100) : 0}%
            </div>
            <p className="text-xs text-muted-foreground">Verification success</p>
          </CardContent>
        </Card>
      </div>

      {/* Domain List */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle>Monitored Domains</CardTitle>
              <CardDescription>Overview of all domains being monitored</CardDescription>
            </div>
            <Button
              onClick={handleRefreshAll}
              disabled={monitoringMutation.isPending}
              variant="outline"
              size="sm"
              className="gap-2"
            >
              <RefreshCw className={`h-4 w-4 ${monitoringMutation.isPending ? 'animate-spin' : ''}`} />
              Refresh All
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {domains.map(([domain, record]) => (
              <div
                key={domain}
                className="flex items-center justify-between rounded-lg border bg-card p-4 transition-colors hover:bg-accent/50"
              >
                <div className="flex items-center gap-4">
                  <div className={`rounded-full p-2 ${record.currentStatus ? 'bg-green-500/10' : 'bg-red-500/10'}`}>
                    {record.currentStatus ? (
                      <CheckCircle2 className="h-5 w-5 text-green-600 dark:text-green-400" />
                    ) : (
                      <XCircle className="h-5 w-5 text-red-600 dark:text-red-400" />
                    )}
                  </div>
                  <div>
                    <h3 className="font-semibold">{domain}</h3>
                    <p className="text-sm text-muted-foreground">
                      Last checked: {formatTimestamp(record.lastVerificationTime)}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  {record.currentVerificationSuccess ? (
                    <Badge variant="default">Verified</Badge>
                  ) : (
                    <Badge variant="destructive">Failed</Badge>
                  )}
                  <Badge variant="outline">
                    {record.verificationHistory.length} check{record.verificationHistory.length !== 1 ? 's' : ''}
                  </Badge>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
