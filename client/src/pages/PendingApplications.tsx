import PortalLayout from "@/components/PortalLayout";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { 
  Eye, 
  AlertCircle,
  Clock,
  FileText,
  Zap
} from "lucide-react";
import { Link } from "wouter";
import { useState, useEffect } from "react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

export default function PendingApplications() {
  const allApps = [
    { id: "1", name: "রাহাত আহমেদ", type: "NID_INFO", nid: "5106303695", status: "Pending" },
    { id: "2", name: "রাফিকুল ইসলাম", type: "BOTH_INFO", nid: "5106303700", status: "Rejected" },
    { id: "3", name: "করিম উদ্দিন", type: "NID_INFO", nid: "5106303697", status: "Investigation" },
    { id: "4", name: "তাসনিম জাহান", type: "BOTH_INFO", nid: "5106303701", status: "Pending" },
    { id: "5", name: "সালমা বেগম", type: "NID_INFO", nid: "5106303699", status: "Investigation" },
  ];

  const getDisplayId = (id: string) => {
    if (id.includes('-')) {
      return id.split('-')[0];
    }
    return id;
  };

  const [appsWithStatus, setAppsWithStatus] = useState<any[]>([]);

  const loadAppsWithStatus = async () => {
    const submittedApps = JSON.parse(localStorage.getItem('submitted_applications') || '[]');
    
    // Also try to fetch from database
    let dbApps: any[] = [];
    try {
      const response = await fetch('/api/applications');
      if (response.ok) {
        dbApps = await response.json();
      }
    } catch (error) {
      console.log('Could not fetch from database');
    }
    
    // Merge database apps with localStorage (avoid duplicates)
    const existingIds = new Set(submittedApps.map((a: any) => a.id));
    const newDbApps = dbApps.filter((a: any) => !existingIds.has(a.id));
    
    const combinedApps = [...allApps, ...submittedApps, ...newDbApps];
    const apps = combinedApps.map(app => ({
      ...app,
      nid: app.nid || app.cardInfo?.nid || "N/A",
      approvalStatus: app.status || localStorage.getItem(`app_status_${app.id}`) || null
    }));
    setAppsWithStatus(apps);
  };

  useEffect(() => {
    loadAppsWithStatus();

    const handleStorageChange = () => {
      loadAppsWithStatus();
    };

    const handleApplicationStatusChanged = () => {
      loadAppsWithStatus();
    };

    const handleNewApplicationSubmitted = () => {
      loadAppsWithStatus();
    };

    window.addEventListener('storage', handleStorageChange);
    window.addEventListener('focus', handleStorageChange);
    window.addEventListener('applicationStatusChanged', handleApplicationStatusChanged);
    window.addEventListener('newApplicationSubmitted', handleNewApplicationSubmitted);

    return () => {
      window.removeEventListener('storage', handleStorageChange);
      window.removeEventListener('focus', handleStorageChange);
      window.removeEventListener('applicationStatusChanged', handleApplicationStatusChanged);
      window.removeEventListener('newApplicationSubmitted', handleNewApplicationSubmitted);
    };
  }, []);

  const getStatusColor = (status: string) => {
    switch (status) {
      case "Pending":
        return "bg-yellow-100 text-yellow-700 border-yellow-200";
      case "Approved":
        return "bg-green-100 text-green-700 border-green-200";
      case "Rejected":
        return "bg-red-100 text-red-700 border-red-200";
      case "Investigation":
        return "bg-blue-100 text-blue-700 border-blue-200";
      default:
        return "bg-gray-100 text-gray-700 border-gray-200";
    }
  };

  return (
    <PortalLayout>
      <div className="space-y-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold tracking-tight text-foreground">Pending Applications</h1>
            <p className="text-muted-foreground mt-1">Review and approve applications awaiting action.</p>
          </div>
        </div>

        {/* Applications Table */}
        <Card className="shadow-sm">
          <CardHeader className="bg-muted/30">
            <CardTitle className="flex items-center gap-2 text-lg">
              <Clock className="h-5 w-5 text-orange-600" />
              All Applications
            </CardTitle>
            <CardDescription className="mt-1">Click Review to view details and take action</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="rounded-md border overflow-hidden">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Applications ID</TableHead>
                    <TableHead>Applicant Name</TableHead>
                    <TableHead>NID</TableHead>
                    <TableHead className="hidden md:table-cell">Type</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="text-right">Action</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {appsWithStatus.map((app, index) => (
                    <TableRow key={app.id} className={app.approvalStatus === "Approved" ? "bg-green-50/40" : app.approvalStatus === "Rejected" ? "bg-red-50/40" : ""}>
                      <TableCell className="font-mono text-sm">{getDisplayId(app.id)}</TableCell>
                      <TableCell className="font-medium">{app.name}</TableCell>
                      <TableCell className="text-sm text-muted-foreground">{app.nid}</TableCell>
                      <TableCell className="hidden md:table-cell text-sm">
                        <Badge variant="outline" className={app.type === "Correction" ? "bg-blue-50 text-blue-700 border-blue-200" : "bg-green-50 text-green-700 border-green-200"}>
                          {app.type}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <Badge variant="outline" className={getStatusColor(app.approvalStatus || app.status)}>
                          {app.approvalStatus || app.status || "Pending"}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-right">
                        <Link href={`/cms-portal/application-detail/${app.id}`}>
                          <Button variant="ghost" size="sm" className="gap-2 text-primary hover:text-primary hover:bg-primary/10">
                            <Eye className="h-4 w-4" />
                            View
                          </Button>
                        </Link>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </CardContent>
        </Card>

        {/* Correction vs Regular Applications Info */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Card className="bg-blue-50 border-blue-200 shadow-sm">
            <CardHeader>
              <CardTitle className="text-base flex items-center gap-2">
                <FileText className="h-5 w-5 text-blue-600" />
                Correction Applications
              </CardTitle>
            </CardHeader>
            <CardContent className="text-sm text-blue-900 space-y-2">
              <p>Correction requests for existing NID data changes:</p>
              <ul className="list-disc list-inside space-y-1">
                <li>Review requested field changes</li>
                <li>Verify supporting documents</li>
                <li>Approve or request amendments</li>
              </ul>
            </CardContent>
          </Card>

          <Card className="bg-green-50 border-green-200 shadow-sm">
            <CardHeader>
              <CardTitle className="text-base flex items-center gap-2">
                <FileText className="h-5 w-5 text-green-600" />
                New & Re-issue Applications
              </CardTitle>
            </CardHeader>
            <CardContent className="text-sm text-green-900 space-y-2">
              <p>Full card issuance or reissuance requests:</p>
              <ul className="list-disc list-inside space-y-1">
                <li>Verify complete applicant information</li>
                <li>Check all required documents</li>
                <li>Approve for printing and delivery</li>
              </ul>
            </CardContent>
          </Card>
        </div>

        {/* Quick Tips */}
        <Card className="bg-blue-50 border-blue-200 shadow-sm">
          <CardHeader>
            <CardTitle className="text-base flex items-center gap-2">
              <AlertCircle className="h-5 w-5 text-blue-600" />
              Review Workflow
            </CardTitle>
          </CardHeader>
          <CardContent className="text-sm text-blue-900 space-y-2">
            <p><strong>For Corrections:</strong> Review applied changes → Verify documents → Approve correction or request amendments.</p>
            <p><strong>For New/Re-issue:</strong> Verify all applicant details → Check attached documents → Approve for printing queue.</p>
            <p>• All application types follow the same review and approval process.</p>
            <p>• Click "Review" to access the full application detail page with approval options.</p>
          </CardContent>
        </Card>
      </div>
    </PortalLayout>
  );
}
