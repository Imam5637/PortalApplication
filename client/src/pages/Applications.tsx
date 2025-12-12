import PortalLayout from "@/components/PortalLayout";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { 
  Eye, 
  Search, 
  Filter, 
  Download,
  ChevronLeft,
  ChevronRight,
  MoreHorizontal,
  FileText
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
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

export default function Applications() {
  // Mock data for the full list
  const baseApplications = [
    { id: "NIDCA21609585", name: "Md. Rahat Ahmed", type: "New Issue", status: "Processing", nid: "5106303695" },
    { id: "NIDCA21609586", name: "Nasreen Sultana", type: "Correction", status: "Verified", nid: "5106303696" },
    { id: "NIDCA21609587", name: "Karim Uddin", type: "Re-issue", status: "Pending", nid: "5106303697" },
    { id: "NIDCA21609588", name: "Jamal Hossain", type: "New Issue", status: "Completed", nid: "5106303698" },
    { id: "NIDCA21609589", name: "Salma Begum", type: "Correction", status: "Rejected", nid: "5106303699" },
    { id: "NIDCA21609590", name: "Rafiqul Islam", type: "New Issue", status: "Processing", nid: "5106303700" },
    { id: "NIDCA21609591", name: "Tasnim Jahan", type: "Correction", status: "Pending", nid: "5106303701" },
    { id: "NIDCA21609592", name: "Abdul Hakim", type: "Re-issue", status: "Completed", nid: "5106303702" },
    { id: "NIDCA21609593", name: "Farhana Akter", type: "New Issue", status: "Verified", nid: "5106303703" },
    { id: "NIDCA21609594", name: "Kamal Pasha", type: "Correction", status: "Processing", nid: "5106303704" },
  ];

  const [applications, setApplications] = useState<any[]>([]);
  const [searchId, setSearchId] = useState<string>("");

  const loadApplicationsWithStatus = async () => {
    // Load base applications
    const baseApps = baseApplications.map(app => {
      const approvalStatus = localStorage.getItem(`app_status_${app.id}`);
      return {
        ...app,
        id: app.id,
        displayId: app.id,
        status: approvalStatus || app.status
      };
    });

    // Load submitted applications from localStorage
    const submittedApps = JSON.parse(localStorage.getItem('submitted_applications') || '[]').map((app: any) => {
      return {
        ...app,
        id: app.id || app.displayId,
        displayId: app.displayId || app.id,
        status: app.status || 'Pending',
        nid: app.nid || app.cardInfo?.nid || app.personalInfo?.nid || "N/A",
        type: app.type || "Correction"
      };
    });

    // Also try to fetch from database
    let dbApps: any[] = [];
    try {
      const response = await fetch('/api/applications');
      if (response.ok) {
        dbApps = await response.json();
        dbApps = dbApps.map((app: any) => ({
          ...app,
          id: app.id || app.displayId,
          displayId: app.displayId || app.id,
          nid: app.nid || app.cardInfo?.nid || "N/A",
          type: app.type || "Correction"
        }));
      }
    } catch (error) {
      console.log('Could not fetch from database');
    }

    // Merge all sources (avoid duplicates by id)
    const existingIds = new Set([...baseApps.map(a => a.id), ...submittedApps.map((a: any) => a.id)]);
    const newDbApps = dbApps.filter((a: any) => !existingIds.has(a.id));
    const allApps = [...baseApps, ...submittedApps, ...newDbApps];
    
    // Filter by search ID if provided
    if (searchId.trim()) {
      const filtered = allApps.filter(app => {
        const displayId = app.displayId || app.id;
        const fullId = app.id;
        const searchTerm = searchId.toUpperCase();
        return displayId.toUpperCase().includes(searchTerm) || fullId.toUpperCase().includes(searchTerm);
      });
      setApplications(filtered);
    } else {
      setApplications(allApps);
    }
  };

  useEffect(() => {
    loadApplicationsWithStatus();
  }, [searchId]);

  useEffect(() => {
    const handleApplicationStatusChanged = () => {
      loadApplicationsWithStatus();
    };

    const handleNewApplicationSubmitted = () => {
      loadApplicationsWithStatus();
    };

    const handleStorageChange = () => {
      loadApplicationsWithStatus();
    };

    window.addEventListener('applicationStatusChanged', handleApplicationStatusChanged);
    window.addEventListener('newApplicationSubmitted', handleNewApplicationSubmitted);
    window.addEventListener('storage', handleStorageChange);
    window.addEventListener('focus', handleApplicationStatusChanged);

    // Load immediately on mount
    loadApplicationsWithStatus();

    return () => {
      window.removeEventListener('applicationStatusChanged', handleApplicationStatusChanged);
      window.removeEventListener('newApplicationSubmitted', handleNewApplicationSubmitted);
      window.removeEventListener('storage', handleStorageChange);
      window.removeEventListener('focus', handleApplicationStatusChanged);
    };
  }, []);

  return (
    <PortalLayout>
      <div className="space-y-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold tracking-tight">Application Management</h1>
            <p className="text-muted-foreground">View and manage all NID applications.</p>
          </div>
          <div className="flex items-center gap-2">
             <Button variant="outline">
               <Download className="mr-2 h-4 w-4" />
               Export CSV
             </Button>
             <Link href="/cms-portal/new-correction">
                <Button className="bg-primary hover:bg-primary/90">
                  + New Application
                </Button>
             </Link>
          </div>
        </div>

        <Card className="shadow-sm">
          <CardHeader>
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              <CardTitle>All Applications</CardTitle>
              <div className="flex items-center gap-2 flex-1 md:justify-end">
                <div className="relative w-full md:w-64">
                  <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                  <Input 
                    type="text" 
                    placeholder="Search by ID..." 
                    className="pl-9"
                    value={searchId}
                    onChange={(e) => setSearchId(e.target.value)}
                  />
                </div>
                <Select defaultValue="all">
                  <SelectTrigger className="w-[130px]">
                    <SelectValue placeholder="Status" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Status</SelectItem>
                    <SelectItem value="pending">Pending</SelectItem>
                    <SelectItem value="processing">Processing</SelectItem>
                    <SelectItem value="verified">Verified</SelectItem>
                    <SelectItem value="completed">Completed</SelectItem>
                    <SelectItem value="rejected">Rejected</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <div className="rounded-md border">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Applications ID</TableHead>
                    <TableHead>Applicant Name</TableHead>
                    <TableHead className="hidden md:table-cell">Type</TableHead>
                    <TableHead>NID</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {applications.map((app) => (
                    <TableRow key={app.id}>
                      <TableCell className="font-mono text-sm">{app.displayId || app.id}</TableCell>
                      <TableCell className="font-medium">{app.name}</TableCell>
                      <TableCell className="hidden md:table-cell">{app.type}</TableCell>
                      <TableCell className="text-muted-foreground text-sm">{app.nid || app.cardInfo?.nid || "N/A"}</TableCell>
                      <TableCell>
                        <Badge variant="secondary" className={
                           app.status === "Processing" ? "bg-blue-100 text-blue-700 hover:bg-blue-100" :
                           app.status === "Verified" ? "bg-purple-100 text-purple-700 hover:bg-purple-100" :
                           app.status === "Pending" ? "bg-yellow-100 text-yellow-700 hover:bg-yellow-100" :
                           app.status === "Completed" ? "bg-green-100 text-green-700 hover:bg-green-100" :
                           app.status === "Approved" ? "bg-green-600 text-white hover:bg-green-600" :
                           app.status === "Rejected" ? "bg-red-600 text-white hover:bg-red-600" :
                           app.status === "Investigation Required" ? "bg-blue-600 text-white hover:bg-blue-600" :
                           "bg-gray-100 text-gray-700 hover:bg-gray-100"
                        }>
                          {app.status}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex justify-end gap-2">
                          <Link href={`/cms-portal/application-detail/${app.displayId || app.id}`}>
                            <Button variant="ghost" size="icon" className="h-8 w-8 text-primary hover:text-primary hover:bg-primary/10" title="View Details">
                              <Eye className="h-4 w-4" />
                            </Button>
                          </Link>
                          <Button variant="ghost" size="icon" className="h-8 w-8 text-muted-foreground">
                            <MoreHorizontal className="h-4 w-4" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
            
            {/* Pagination */}
            <div className="flex items-center justify-end space-x-2 py-4">
              <div className="flex-1 text-sm text-muted-foreground">
                Showing 10 of 124 applications
              </div>
              <Button variant="outline" size="sm" disabled>
                <ChevronLeft className="h-4 w-4 mr-2" />
                Previous
              </Button>
              <Button variant="outline" size="sm">
                Next
                <ChevronRight className="h-4 w-4 ml-2" />
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </PortalLayout>
  );
}
