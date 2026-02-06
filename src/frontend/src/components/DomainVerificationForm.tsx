import { useState } from 'react';
import { Search, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { toast } from 'sonner';
import { useVerifyDomain } from '../hooks/useQueries';
import DomainVerificationResult from './DomainVerificationResult';

interface DomainVerificationFormProps {
  onSuccess?: () => void;
}

export default function DomainVerificationForm({ onSuccess }: DomainVerificationFormProps) {
  const [domain, setDomain] = useState('');
  const [verifiedDomain, setVerifiedDomain] = useState<string | null>(null);
  const verifyMutation = useVerifyDomain();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!domain.trim()) {
      toast.error('Please enter a domain name');
      return;
    }

    // Clean domain input
    const cleanDomain = domain.trim().toLowerCase().replace(/^https?:\/\//, '').replace(/\/$/, '');

    try {
      await verifyMutation.mutateAsync(cleanDomain);
      setVerifiedDomain(cleanDomain);
      toast.success('Domain verification completed!');
      if (onSuccess) {
        setTimeout(onSuccess, 1500);
      }
    } catch (error) {
      toast.error('Failed to verify domain. Please try again.');
      console.error('Verification error:', error);
    }
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Verify Domain</CardTitle>
          <CardDescription>
            Enter a domain name to check its registration status, DNS records, and hosting information.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="domain">Domain Name</Label>
              <div className="flex gap-2">
                <Input
                  id="domain"
                  type="text"
                  placeholder="example.com"
                  value={domain}
                  onChange={(e) => setDomain(e.target.value)}
                  disabled={verifyMutation.isPending}
                  className="flex-1"
                />
                <Button type="submit" disabled={verifyMutation.isPending} className="gap-2">
                  {verifyMutation.isPending ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      Verifying...
                    </>
                  ) : (
                    <>
                      <Search className="h-4 w-4" />
                      Verify
                    </>
                  )}
                </Button>
              </div>
            </div>
          </form>
        </CardContent>
      </Card>

      {verifiedDomain && <DomainVerificationResult domain={verifiedDomain} />}
    </div>
  );
}
