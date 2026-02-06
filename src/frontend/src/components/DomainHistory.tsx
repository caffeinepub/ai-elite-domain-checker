import { History, Clock, CheckCircle2, XCircle, ChevronDown, ChevronUp } from 'lucide-react';
import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible';
import { useGetVerificationHistory } from '../hooks/useQueries';

export default function DomainHistory() {
  const { data: history, isLoading } = useGetVerificationHistory();
  const [expandedDomains, setExpandedDomains] = useState<Set<string>>(new Set());

  const toggleDomain = (domain: string) => {
    setExpandedDomains((prev) => {
      const next = new Set(prev);
      if (next.has(domain)) {
        next.delete(domain);
      } else {
        next.add(domain);
      }
      return next;
    });
  };

  const formatTimestamp = (timestamp: bigint) => {
    const date = new Date(Number(timestamp) / 1000000);
    return date.toLocaleString();
  };

  if (isLoading) {
    return (
      <Card>
        <CardHeader>
          <Skeleton className="h-6 w-48" />
          <Skeleton className="h-4 w-64" />
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {[1, 2, 3].map((i) => (
              <Skeleton key={i} className="h-20 w-full" />
            ))}
          </div>
        </CardContent>
      </Card>
    );
  }

  if (!history || history.length === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Verification History</CardTitle>
          <CardDescription>No verification history available</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col items-center justify-center py-12 text-center">
            <div className="rounded-full bg-muted p-6">
              <History className="h-12 w-12 text-muted-foreground" />
            </div>
            <h3 className="mt-4 text-lg font-semibold">No History Found</h3>
            <p className="mt-2 text-sm text-muted-foreground">
              Verification history will appear here after you verify domains.
            </p>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Verification History</CardTitle>
        <CardDescription>Complete history of all domain verifications</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {history.map(([domain, entries]) => (
            <Collapsible
              key={domain}
              open={expandedDomains.has(domain)}
              onOpenChange={() => toggleDomain(domain)}
            >
              <div className="rounded-lg border bg-card">
                <CollapsibleTrigger asChild>
                  <Button
                    variant="ghost"
                    className="w-full justify-between p-4 hover:bg-accent/50"
                  >
                    <div className="flex items-center gap-3">
                      <div className="rounded-full bg-primary/10 p-2">
                        <History className="h-4 w-4 text-primary" />
                      </div>
                      <div className="text-left">
                        <h3 className="font-semibold">{domain}</h3>
                        <p className="text-sm text-muted-foreground">
                          {entries.length} verification{entries.length !== 1 ? 's' : ''}
                        </p>
                      </div>
                    </div>
                    {expandedDomains.has(domain) ? (
                      <ChevronUp className="h-4 w-4" />
                    ) : (
                      <ChevronDown className="h-4 w-4" />
                    )}
                  </Button>
                </CollapsibleTrigger>
                <CollapsibleContent>
                  <div className="border-t p-4">
                    <div className="space-y-3">
                      {entries.map((entry, index) => (
                        <div
                          key={index}
                          className="flex items-start gap-3 rounded-md border bg-muted/30 p-3"
                        >
                          <div className={`mt-0.5 rounded-full p-1 ${entry.verificationSuccess ? 'bg-green-500/10' : 'bg-red-500/10'}`}>
                            {entry.verificationSuccess ? (
                              <CheckCircle2 className="h-4 w-4 text-green-600 dark:text-green-400" />
                            ) : (
                              <XCircle className="h-4 w-4 text-red-600 dark:text-red-400" />
                            )}
                          </div>
                          <div className="flex-1 space-y-1">
                            <div className="flex items-center justify-between">
                              <div className="flex items-center gap-2">
                                <Clock className="h-3 w-3 text-muted-foreground" />
                                <span className="text-sm font-medium">
                                  {formatTimestamp(entry.timestamp)}
                                </span>
                              </div>
                              {entry.verificationSuccess ? (
                                <Badge variant="default" className="text-xs">Success</Badge>
                              ) : (
                                <Badge variant="destructive" className="text-xs">Failed</Badge>
                              )}
                            </div>
                            <div className="text-sm text-muted-foreground">
                              Status: {entry.domainStatus ? 'Active' : 'Inactive'}
                              {entry.hostingProvider && ` • Provider: ${entry.hostingProvider}`}
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </CollapsibleContent>
              </div>
            </Collapsible>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
