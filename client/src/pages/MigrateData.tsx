import { useState, useEffect } from 'react';
import PortalLayout from '@/components/PortalLayout';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { AlertCircle, CheckCircle2, Loader } from 'lucide-react';

export default function MigrateData() {
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<any>(null);
  const [isMigrated, setIsMigrated] = useState(() => 
    localStorage.getItem('migrated_to_supabase') === 'true'
  );

  const handleMigrate = async () => {
    setLoading(true);
    try {
      const localApps = JSON.parse(localStorage.getItem('submitted_applications') || '[]');
      
      if (localApps.length === 0) {
        setResult({ success: true, count: 0, message: 'No applications to migrate' });
        setLoading(false);
        return;
      }

      const response = await fetch('/api/migrate-to-supabase', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ applications: localApps }),
      });

      const result = await response.json();

      if (response.ok && result.success) {
        setResult(result);
        setIsMigrated(true);
        localStorage.setItem('migrated_to_supabase', 'true');
      } else {
        setResult({ success: false, error: result.error || 'Migration failed' });
      }
    } catch (error: any) {
      console.error('Migration error:', error);
      setResult({ success: false, error: error.message || 'Migration failed' });
    } finally {
      setLoading(false);
    }
  };

  return (
    <PortalLayout>
      <div className="max-w-2xl mx-auto py-8">
        <Card>
          <CardHeader>
            <CardTitle>Migrate Data to Supabase</CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            {isMigrated ? (
              <div className="flex items-center gap-3 p-4 bg-green-50 border border-green-200 rounded">
                <CheckCircle2 className="h-5 w-5 text-green-600" />
                <div>
                  <p className="font-medium text-green-900">Data Migration Complete</p>
                  <p className="text-sm text-green-700">Your data has been successfully migrated to Supabase</p>
                </div>
              </div>
            ) : (
              <>
                <div className="flex items-center gap-3 p-4 bg-blue-50 border border-blue-200 rounded">
                  <AlertCircle className="h-5 w-5 text-blue-600" />
                  <p className="text-sm text-blue-900">
                    Click below to migrate your localStorage data to Supabase cloud database
                  </p>
                </div>

                {result && !result.success && (
                  <div className="flex items-center gap-3 p-4 bg-red-50 border border-red-200 rounded">
                    <AlertCircle className="h-5 w-5 text-red-600" />
                    <div>
                      <p className="font-medium text-red-900">Migration Failed</p>
                      <p className="text-sm text-red-700">{result.error}</p>
                    </div>
                  </div>
                )}

                {result && result.success && (
                  <div className="flex items-center gap-3 p-4 bg-green-50 border border-green-200 rounded">
                    <CheckCircle2 className="h-5 w-5 text-green-600" />
                    <div>
                      <p className="font-medium text-green-900">Migration Successful</p>
                      <p className="text-sm text-green-700">
                        {result.count} application(s) migrated to Supabase
                      </p>
                    </div>
                  </div>
                )}

                <Button
                  onClick={handleMigrate}
                  disabled={loading}
                  className="w-full"
                  size="lg"
                >
                  {loading ? (
                    <>
                      <Loader className="h-4 w-4 mr-2 animate-spin" />
                      Migrating...
                    </>
                  ) : (
                    'Start Migration'
                  )}
                </Button>
              </>
            )}
          </CardContent>
        </Card>
      </div>
    </PortalLayout>
  );
}
