import { useEffect } from 'react';
import { CheckCircle2, XCircle, Server, Globe, Mail, Clock } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { useGetDomainRecord } from '../hooks/useQueries';

interface DomainVerificationResultProps {
  domain: string;
}

export default function DomainVerificationResult({ domain }: DomainVerificationResultProps) {
  const { data: record, isLoading, refetch } = useGetDomainRecord(domain);

  useEffect(() => {
    // Refetch after a short delay to get the latest data
    const timer = setTimeout(() => {
      refetch();
    }, 1000);
    return () => clearTimeout(timer);
  }, [domain, refetch]);

  if (isLoading) {
    return (
      <Card>
        <CardHeader>
          <Skeleton className="h-6 w-48" />
          <Skeleton className="h-4 w-64" />
        </CardHeader>
        <CardContent className="space-y-4">
          <Skeleton className="h-20 w-full" />
          <Skeleton className="h-20 w-full" />
          <Skeleton className="h-20 w-full" />
        </CardContent>
      </Card>
    );
  }

  if (!record) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>No Results</CardTitle>
          <CardDescription>Unable to retrieve verification results for {domain}</CardDescription>
        </CardHeader>
      </Card>
    );
  }

  const formatTimestamp = (timestamp: bigint) => {
    const date = new Date(Number(timestamp) / 1000000);
    return date.toLocaleString();
  };

  return (
    <Card>
      <CardHeader>
        <div className="flex items-start justify-between">
          <div>
            <CardTitle className="flex items-center gap-2">
              {domain}
              {record.currentVerificationSuccess ? (
                <Badge variant="default" className="gap-1">
                  <CheckCircle2 className="h-3 w-3" />
                  Verified
                </Badge>
              ) : (
                <Badge variant="destructive" className="gap-1">
                  <XCircle className="h-3 w-3" />
                  Failed
                </Badge>
              )}
            </CardTitle>
            <CardDescription className="mt-1 flex items-center gap-1">
              <Clock className="h-3 w-3" />
              Last verified: {formatTimestamp(record.lastVerificationTime)}
            </CardDescription>
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Domain Status */}
        <div className="rounded-lg border bg-card p-4">
          <div className="flex items-center gap-3">
            <div className={`rounded-full p-2 ${record.currentStatus ? 'bg-green-500/10' : 'bg-red-500/10'}`}>
              <Globe className={`h-5 w-5 ${record.currentStatus ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400'}`} />
            </div>
            <div className="flex-1">
              <h3 className="font-semibold">Domain Status</h3>
              <p className="text-sm text-muted-foreground">
                {record.currentStatus ? 'Domain is registered and active' : 'Domain not found or inactive'}
              </p>
            </div>
            {record.currentStatus ? (
              <CheckCircle2 className="h-5 w-5 text-green-600 dark:text-green-400" />
            ) : (
              <XCircle className="h-5 w-5 text-red-600 dark:text-red-400" />
            )}
          </div>
        </div>

        {/* DNS Records */}
        <div className="rounded-lg border bg-card p-4">
          <div className="mb-3 flex items-center gap-3">
            <div className="rounded-full bg-blue-500/10 p-2">
              <Server className="h-5 w-5 text-blue-600 dark:text-blue-400" />
            </div>
            <div>
              <h3 className="font-semibold">DNS Records</h3>
              <p className="text-sm text-muted-foreground">Domain Name System configuration</p>
            </div>
          </div>
          <div className="space-y-2 pl-11">
            <div className="flex items-center justify-between rounded-md bg-muted/50 px-3 py-2">
              <span className="text-sm font-medium">A Records</span>
              <span className="text-sm text-muted-foreground">
                {record.currentDnsRecords.aRecords.length > 0 && record.currentDnsRecords.aRecords[0] !== null
                  ? record.currentDnsRecords.aRecords.filter(r => r !== null).join(', ')
                  : 'Not available'}
              </span>
            </div>
            <div className="flex items-center justify-between rounded-md bg-muted/50 px-3 py-2">
              <span className="text-sm font-medium">CNAME Records</span>
              <span className="text-sm text-muted-foreground">
                {record.currentDnsRecords.cnameRecords.length > 0 && record.currentDnsRecords.cnameRecords[0] !== null
                  ? record.currentDnsRecords.cnameRecords.filter(r => r !== null).join(', ')
                  : 'Not available'}
              </span>
            </div>
            <div className="flex items-center justify-between rounded-md bg-muted/50 px-3 py-2">
              <span className="text-sm font-medium">MX Records</span>
              <span className="text-sm text-muted-foreground">
                {record.currentDnsRecords.mxRecords.length > 0 && record.currentDnsRecords.mxRecords[0] !== null
                  ? record.currentDnsRecords.mxRecords.filter(r => r !== null).join(', ')
                  : 'Not available'}
              </span>
            </div>
          </div>
        </div>

        {/* Hosting Provider */}
        <div className="rounded-lg border bg-card p-4">
          <div className="flex items-center gap-3">
            <div className="rounded-full bg-purple-500/10 p-2">
              <Mail className="h-5 w-5 text-purple-600 dark:text-purple-400" />
            </div>
            <div className="flex-1">
              <h3 className="font-semibold">Hosting Provider</h3>
              <p className="text-sm text-muted-foreground">
                {record.currentHostingProvider || 'Not available'}
              </p>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
