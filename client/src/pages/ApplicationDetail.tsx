import { 
  CheckCircle2, 
  Clock, 
  Download, 
  FileCheck, 
  FileText, 
  Printer, 
  UserCheck,
  AlertCircle,
  ChevronRight,
  MapPin,
  Phone,
  Mail,
  Calendar,
  XCircle,
  CheckSquare,
  UploadCloud,
  Eye,
  X,
  ArrowLeft,
  Home
} from "lucide-react";
import { useState, useEffect } from "react";
import { useRoute } from "wouter";
import PortalLayout from "@/components/PortalLayout";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Separator } from "@/components/ui/separator";
import { Progress } from "@/components/ui/progress";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { useToast } from "@/hooks/use-toast";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";

export default function ApplicationDetail() {
  const [, params] = useRoute("/cms-portal/application-detail/:id");
  const routeId = params?.id || "NIDCA21609585";
  const { toast } = useToast();
  const [status, setStatus] = useState<string | null>(null);
  const [appData, setAppData] = useState<any>(null);
  const [realId, setRealId] = useState<string>(routeId);
  const [selectedDoc, setSelectedDoc] = useState<any>(null);
  const [viewModalOpen, setViewModalOpen] = useState(false);
  const [checkedChanges, setCheckedChanges] = useState<Set<number>>(new Set());
  const [uploadDocType, setUploadDocType] = useState<string>("");
  const [uploadFile, setUploadFile] = useState<File | null>(null);
  const [noteText, setNoteText] = useState<string>("");
  const [queuedUploads, setQueuedUploads] = useState<{ type: string; file: File; dataUrl: string }[]>([]);

  useEffect(() => {
    const loadAppData = async () => {
      // First try localStorage
      const submittedApps = JSON.parse(localStorage.getItem('submitted_applications') || '[]');
      let app = submittedApps.find((a: any) => a.id === routeId || a.displayId === routeId);
      
      if (app) {
        setAppData(app);
        setRealId(app.id);
        setStatus(app.status || localStorage.getItem(`app_status_${app.id}`) || "Pending");
        return;
      }
      
      // Try database - search by query to find by displayId or id
      try {
        const response = await fetch(`/api/applications/search?query=${encodeURIComponent(routeId)}`);
        if (response.ok) {
          const results = await response.json();
          if (results && results.length > 0) {
            const dbApp = results[0];
            setAppData(dbApp);
            setRealId(dbApp.id);
            setStatus(dbApp.status || "Pending");
            
            // Also save to localStorage for future use
            const existingApps = JSON.parse(localStorage.getItem('submitted_applications') || '[]');
            const alreadyExists = existingApps.some((a: any) => a.id === dbApp.id);
            if (!alreadyExists) {
              existingApps.push(dbApp);
              localStorage.setItem('submitted_applications', JSON.stringify(existingApps));
            }
            return;
          }
        }
        
        // Also try fetching all applications and matching
        const allResponse = await fetch('/api/applications');
        if (allResponse.ok) {
          const allApps = await allResponse.json();
          const matchingApp = allApps.find((a: any) => 
            a.id === routeId || 
            a.displayId === routeId || 
            (a.displayId && a.displayId.includes(routeId)) ||
            (a.id && a.id.includes(routeId))
          );
          if (matchingApp) {
            setAppData(matchingApp);
            setRealId(matchingApp.id);
            setStatus(matchingApp.status || "Pending");
          }
        }
      } catch (error) {
        console.log('Could not load from database');
      }
    };
    
    loadAppData();
  }, [routeId]);

  const steps = appData ? [
    { label: "Submitted", date: appData.date, status: "completed", icon: FileText },
    { label: "Pending Review", date: appData.date, status: status === "Pending" ? "current" : status === "Approved" || status === "Rejected" ? "completed" : "pending", icon: UserCheck },
    { label: "Processing", date: status === "Approved" ? new Date().toLocaleDateString('en-GB') : "Pending", status: status === "Approved" ? "current" : status === "Rejected" ? "pending" : "pending", icon: Clock },
    { label: status === "Approved" ? "Approved" : status === "Rejected" ? "Rejected" : "Pending", date: status === "Approved" || status === "Rejected" ? new Date().toLocaleDateString('en-GB') : "Pending", status: status === "Approved" || status === "Rejected" ? "completed" : "pending", icon: status === "Approved" ? CheckCircle2 : XCircle },
  ] : [];

  const handleApprove = async () => {
    setStatus("Approved");
    localStorage.setItem(`app_status_${realId}`, "Approved");
    
    // Update localStorage submitted_applications
    const submittedApps = JSON.parse(localStorage.getItem('submitted_applications') || '[]');
    const updatedApps = submittedApps.map((app: any) => {
      if (app.id === realId || app.displayId === routeId) {
        return { ...app, status: 'Approved' };
      }
      return app;
    });
    localStorage.setItem('submitted_applications', JSON.stringify(updatedApps));
    
    // Update database using real id
    try {
      await fetch(`/api/applications/${encodeURIComponent(realId)}/status`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: 'Approved' })
      });
    } catch (error) {
      console.log('Database update failed, continuing with localStorage');
    }
    
    window.dispatchEvent(new CustomEvent('applicationStatusChanged', { detail: { id: realId, status: 'Approved' } }));
    toast({
      title: "Application Approved",
      description: `Application ${appData?.displayId || routeId} has been approved successfully.`,
      variant: "default",
      className: "bg-primary text-primary-foreground border-none"
    });
  };

  const handleReject = async () => {
    setStatus("Rejected");
    localStorage.setItem(`app_status_${realId}`, "Rejected");
    
    // Update localStorage submitted_applications
    const submittedApps = JSON.parse(localStorage.getItem('submitted_applications') || '[]');
    const updatedApps = submittedApps.map((app: any) => {
      if (app.id === realId || app.displayId === routeId) {
        return { ...app, status: 'Rejected' };
      }
      return app;
    });
    localStorage.setItem('submitted_applications', JSON.stringify(updatedApps));
    
    // Update database using real id
    try {
      await fetch(`/api/applications/${encodeURIComponent(realId)}/status`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: 'Rejected' })
      });
    } catch (error) {
      console.log('Database update failed, continuing with localStorage');
    }
    
    window.dispatchEvent(new CustomEvent('applicationStatusChanged', { detail: { id: realId, status: 'Rejected' } }));
    toast({
      title: "Application Rejected",
      description: `Application ${appData?.displayId || routeId} has been rejected.`,
      variant: "destructive"
    });
  };

  const handleUploadDocument = () => {
    if (!uploadFile || !uploadDocType) {
      toast({
        title: "Error",
        description: "Please select both document type and file",
        variant: "destructive"
      });
      return;
    }

    const reader = new FileReader();
    reader.onload = (e) => {
      const dataUrl = e.target?.result as string;
      
      // Update appData with new document
      const updatedAppData = {
        ...appData,
        documents: [
          ...(appData.documents || []),
          {
            type: uploadDocType,
            name: uploadFile.name,
            dataUrl: dataUrl,
            index: (appData.documents?.length || 0) + 1
          }
        ]
      };

      setAppData(updatedAppData);

      // Update localStorage
      const submittedApps = JSON.parse(localStorage.getItem("submitted_applications") || "[]");
      const updatedApps = submittedApps.map((app: any) => {
        if (app.id === realId || app.displayId === routeId) {
          return updatedAppData;
        }
        return app;
      });
      localStorage.setItem("submitted_applications", JSON.stringify(updatedApps));

      // Reset form
      setUploadFile(null);
      setUploadDocType("");
      const fileInput = document.getElementById('app-detail-file') as HTMLInputElement;
      if (fileInput) fileInput.value = '';
      
      toast({
        title: "Success",
        description: "Document uploaded successfully",
        className: "bg-green-600 text-white border-none"
      });
    };
    reader.readAsDataURL(uploadFile);
  };

  const handleAddToQueue = () => {
    if (!uploadFile || !uploadDocType) {
      toast({
        title: "Error",
        description: "Please select both document type and file",
        variant: "destructive"
      });
      return;
    }

    const reader = new FileReader();
    reader.onload = (e) => {
      const dataUrl = e.target?.result as string;
      setQueuedUploads([...queuedUploads, { type: uploadDocType, file: uploadFile, dataUrl }]);
      setUploadFile(null);
      const fileInput = document.getElementById('app-detail-file') as HTMLInputElement;
      if (fileInput) fileInput.value = '';
      toast({ title: "Success", description: "File added to queue", className: "bg-blue-600 text-white border-none" });
    };
    reader.readAsDataURL(uploadFile);
  };

  const handleSubmitQueue = () => {
    if (queuedUploads.length === 0) {
      toast({ title: "Error", description: "No files in queue", variant: "destructive" });
      return;
    }
    const newDocuments = queuedUploads.map((item) => ({ type: item.type, name: item.file.name, dataUrl: item.dataUrl, index: (appData.documents?.length || 0) + 1 }));
    const updatedAppData = { ...appData, documents: [...(appData.documents || []), ...newDocuments] };
    setAppData(updatedAppData);
    const submittedApps = JSON.parse(localStorage.getItem('submitted_applications') || '[]');
    const updatedApps = submittedApps.map((app: any) => (app.id === realId || app.displayId === routeId) ? updatedAppData : app);
    localStorage.setItem('submitted_applications', JSON.stringify(updatedApps));
    setQueuedUploads([]);
    setUploadFile(null);
    setUploadDocType("");
    toast({ title: "Success", description: `${queuedUploads.length} document(s) uploaded`, className: "bg-green-600 text-white border-none" });
  };

  const handleRemoveFromQueue = (index: number) => {
    setQueuedUploads(queuedUploads.filter((_, i) => i !== index));
  };

  const handleSendNote = () => {
    if (!noteText.trim()) {
      toast({
        title: "Error",
        description: "Please write a note before sending",
        variant: "destructive"
      });
      return;
    }

    // Create new note object
    const newNote = {
      id: Date.now(),
      text: noteText,
      timestamp: new Date().toLocaleString('en-GB'),
      author: "PORTAL_USER"
    };

    // Update appData with new note
    const updatedAppData = {
      ...appData,
      notes: [...(appData.notes || []), newNote]
    };

    setAppData(updatedAppData);

    // Update localStorage
    const submittedApps = JSON.parse(localStorage.getItem('submitted_applications') || '[]');
    const updatedApps = submittedApps.map((app: any) => 
      (app.id === realId || app.displayId === routeId) ? updatedAppData : app
    );
    localStorage.setItem('submitted_applications', JSON.stringify(updatedApps));

    // Reset form
    setNoteText("");
    
    toast({
      title: "Success",
      description: "Note sent successfully",
      className: "bg-green-600 text-white border-none"
    });
  };

  if (!appData) {
    return (
      <PortalLayout>
        <Card className="p-6">
          <p className="text-muted-foreground">Application not found</p>
        </Card>
      </PortalLayout>
    );
  }

  return (
    <PortalLayout>
      {/* Header Section */}
      <div className="mb-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-4">
          <div>
            <div className="flex items-center gap-2 text-sm text-muted-foreground mb-1">
              <span>Applications</span>
              <ChevronRight className="h-4 w-4" />
              <span>Details</span>
              <ChevronRight className="h-4 w-4" />
              <span className="text-foreground font-medium">{appData.displayId || routeId}</span>
            </div>
            <div className="flex items-center gap-3">
              <h1 className="text-2xl md:text-3xl font-bold text-foreground tracking-tight">
                Application #{appData.displayId || routeId}
              </h1>
              <Badge className={
                status === "Approved" ? "bg-primary text-primary-foreground" :
                status === "Rejected" ? "bg-destructive text-destructive-foreground" :
                "bg-blue-100 text-blue-700 hover:bg-blue-200 border-0"
              }>
                {status || "Pending"}
              </Badge>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <Button variant="outline" className="gap-2">
              <Download className="h-4 w-4" />
              Download Receipt
            </Button>
            <Button className="gap-2 shadow-sm" onClick={() => window.print()}>
              Print Details
            </Button>
          </div>
        </div>

        {/* Action Bar - Only show if Pending */}
        {status === "Pending" && (
          <Card className="mb-6 border-primary/20 bg-primary/5 shadow-sm">
            <CardContent className="p-4 flex flex-col sm:flex-row items-center justify-between gap-4">
              <div className="flex items-center gap-4">
                <div className="h-10 w-10 -full bg-primary/10 flex items-center justify-center text-primary animate-pulse">
                  <AlertCircle className="h-5 w-5" />
                </div>
                <div>
                  <h3 className="font-semibold text-foreground">Pending Review</h3>
                  <p className="text-sm text-muted-foreground">This application is pending your approval.</p>
                </div>
              </div>
              <div className="flex items-center gap-3 w-full sm:w-auto">
                <AlertDialog>
                  <AlertDialogTrigger asChild>
                    <Button variant="destructive" className="flex-1 sm:flex-none">Reject</Button>
                  </AlertDialogTrigger>
                  <AlertDialogContent>
                    <AlertDialogHeader>
                      <AlertDialogTitle>Reject Application?</AlertDialogTitle>
                      <AlertDialogDescription>
                        This action cannot be undone. The applicant will be notified immediately.
                      </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                      <AlertDialogCancel>Cancel</AlertDialogCancel>
                      <AlertDialogAction onClick={handleReject} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">
                        Reject Application
                      </AlertDialogAction>
                    </AlertDialogFooter>
                  </AlertDialogContent>
                </AlertDialog>

                <AlertDialog>
                  <AlertDialogTrigger asChild>
                    <Button className="bg-primary hover:bg-primary/90 flex-1 sm:flex-none gap-2">
                      <CheckSquare className="h-4 w-4" />
                      Approve Application
                    </Button>
                  </AlertDialogTrigger>
                  <AlertDialogContent>
                    <AlertDialogHeader>
                      <AlertDialogTitle>Approve Application?</AlertDialogTitle>
                      <AlertDialogDescription>
                        This will move the application to the printing queue. Ensure all details are verified.
                      </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                      <AlertDialogCancel>Cancel</AlertDialogCancel>
                      <AlertDialogAction onClick={handleApprove} className="bg-primary hover:bg-primary/90">
                        Confirm Approval
                      </AlertDialogAction>
                    </AlertDialogFooter>
                  </AlertDialogContent>
                </AlertDialog>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Status Header - Clean Design */}
        {status !== "Pending" && (
          <div className={`mb-6 -lg overflow-hidden shadow-sm ${
            status === "Approved" ? "bg-emerald-50 border border-emerald-200" : "bg-red-50 border border-red-200"
          }`}>
            <div className={`px-6 py-4 flex items-center gap-4 ${
              status === "Approved" ? "bg-gradient-to-r from-emerald-600 to-emerald-700" : "bg-gradient-to-r from-red-600 to-red-700"
            }`}>
              <div className="flex-shrink-0">
                {status === "Approved" ? (
                  <CheckCircle2 className="h-8 w-8 text-white" />
                ) : (
                  <XCircle className="h-8 w-8 text-white" />
                )}
              </div>
              <div className="flex-1">
                <h3 className="text-white font-semibold text-lg">Application {status}</h3>
                <p className="text-white/90 text-sm mt-1">
                  {status === "Approved" 
                    ? "আপনার আবেদনটি অনুমোদিত হয়েছে" 
                    : "আপনার আবেদনটি বাতিল করা হয়েছে"}
                </p>
              </div>
            </div>
          </div>
        )}
      </div>
      {/* Branding Header */}
      <div className="bg-gradient-to-r from-slate-700 to-slate-900 text-white py-4 px-4 mb-8 flex items-center justify-between -lg shadow-md">
        <div className="flex items-center gap-4 print-hidden">
          <button className="hover:bg-white/10 p-2  transition-colors">
            <ArrowLeft className="h-5 w-5" />
          </button>
          <button className="hover:bg-white/10 p-2  transition-colors">
            <Home className="h-5 w-5" />
          </button>
        </div>
        <h1 className="text-xl font-bold flex-1 text-center">Bangladesh Election Commission</h1>
        <button 
          onClick={() => window.print()}
          className="hover:bg-white/10 p-2  transition-colors print-hidden"
          title="Print this application"
          data-testid="button-print"
        >
          <Printer className="h-5 w-5" />
        </button>
      </div>
      <style>{`
        @media print {
          * {
            box-sizing: border-box;
          }
          body {
            background-color: white !important;
            margin: 0;
            padding: 0;
            font-size: 9px;
            line-height: 1.3;
          }
          html {
            margin: 0;
            padding: 0;
          }
          textarea, input[type="file"], select {
            display: none !important;
          }
          button {
            display: none !important;
          }
          .print-hidden {
            display: none !important;
          }
          .max-h-48 {
            max-height: none !important;
          }
          .grid-cols-1.md\:grid-cols-2 {
            display: grid !important;
            grid-template-columns: 1fr 1fr !important;
            gap: 12px !important;
          }
          h1 {
            font-size: 12px;
            margin: 0 0 8px 0;
            font-weight: bold;
          }
          h3 {
            font-size: 10px;
            margin: 4px 0 3px 0;
            font-weight: 600;
            color: #1e40af;
          }
          table {
            width: 100%;
            border-collapse: collapse;
            margin: 0;
            border: 1px solid #999;
            font-size: 8px;
          }
          table thead {
            background-color: #e5e7eb;
          }
          table th {
            border: 1px solid #999;
            padding: 2px 3px;
            text-align: left;
            font-weight: bold;
            font-size: 8px;
          }
          table td {
            border: 1px solid #ccc;
            padding: 2px 3px;
            font-size: 8px;
          }
          table tr:nth-child(even) {
            background-color: #f9f9f9;
          }
          .space-y-6 > * {
            margin-bottom: 8px !important;
          }
          .space-y-2 > * {
            margin-bottom: 2px !important;
          }
          .space-y-3 > * {
            margin-bottom: 3px !important;
          }
          .mb-8 { margin-bottom: 4px !important; }
          .mb-6 { margin-bottom: 3px !important; }
          .p-4 { padding: 3px !important; }
          .p-3 { padding: 2px !important; }
          .p-2 { padding: 1px !important; }
          .px-4 { padding-left: 2px !important; padding-right: 2px !important; }
          .py-2 { padding-top: 1px !important; padding-bottom: 1px !important; }
          ., .-lg {
            border-radius: 0 !important;
          }
          .shadow-md, .shadow-sm {
            box-shadow: none !important;
          }
          .bg-gradient-to-r {
            background: #2d3748 !important;
          }
          .overflow-hidden {
            overflow: visible !important;
          }
          img, embed {
            max-width: 100%;
            max-height: 80px;
          }
          .bg-white {
            background-color: white !important;
          }
          .bg-blue-50, .bg-yellow-50 {
            background-color: white !important;
          }
          .border-blue-300 {
            border-color: #999 !important;
          }
          p {
            margin: 0;
            font-size: 8px;
          }
        }
        @page {
          margin: 10mm;
          size: A4;
        }
      `}</style>
      <div className="space-y-6">
        {/* Row 1: Applied Changes & Attached Documents Side-by-Side */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Applied Changes - No Card, Just Table */}
          <div className="space-y-2">
            <h3 className="text-sm font-semibold text-blue-600">Applied Changes</h3>
            <div className="overflow-hidden  border border-gray-300">
              <table className="w-full bg-white">
                <thead>
                  <tr className="border-b border-gray-300">
                    <th className="w-10 px-3 py-2 text-center border-r border-gray-300 print:hidden"></th>
                    <th className="px-4 py-2 text-left text-xs font-semibold text-gray-900 border-r border-gray-300">Field</th>
                    <th className="px-4 py-2 text-left text-xs font-semibold text-gray-900 border-r border-gray-300">Old Value</th>
                    <th className="px-4 py-2 text-left text-xs font-semibold text-gray-900">New Value</th>
                  </tr>
                </thead>
                <tbody>
                  {appData.fieldChanges && appData.fieldChanges.length > 0 ? (
                    appData.fieldChanges.map((change: any, idx: number) => (
                      <tr key={idx} className={`border-b border-gray-300 hover:bg-gray-50 transition-colors ${idx % 2 === 0 ? "bg-[#f0f1f2]" : ""}`}>
                        <td className="px-3 py-2 text-center border-r border-gray-300 print:hidden">
                          <Checkbox
                            checked={checkedChanges.has(idx)}
                            onCheckedChange={(checked) => {
                              const newSet = new Set(checkedChanges);
                              if (checked) {
                                newSet.add(idx);
                              } else {
                                newSet.delete(idx);
                              }
                              setCheckedChanges(newSet);
                            }}
                            className="border-blue-600 data-[state=checked]:bg-blue-600"
                            data-testid={`checkbox-change-${idx}`}
                          />
                        </td>
                        <td className="px-4 py-2 text-xs text-gray-900 border-r border-gray-300 text-center">{change.field}</td>
                        <td className="px-4 py-2 text-xs text-gray-700 border-r border-gray-300 text-center">{change.current}</td>
                        <td className="px-4 py-2 text-xs text-gray-900 text-center">{change.requested}</td>
                      </tr>
                    ))
                  ) : (
                    <tr className="border-b border-gray-300">
                      <td colSpan={4} className="p-3 text-center text-gray-500 text-xs">No changes recorded</td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>

          {/* Attached Documents - No Card, Just Table */}
          <div className="space-y-2">
            <h3 className="text-sm font-semibold text-blue-600">Attached Documents</h3>
            <div className="overflow-hidden  border border-gray-300">
              <table className="w-full bg-white text-xs">
                <thead>
                  <tr className="border-b border-gray-300">
                    <th className="px-4 py-2 text-left font-semibold text-gray-900 border-r border-gray-300">Document Type</th>
                    <th className="px-4 py-2 text-center font-semibold text-gray-900 border-r border-gray-300">View</th>
                    <th className="px-4 py-2 text-left font-semibold text-gray-900 border-r border-gray-300">Updated By</th>
                  </tr>
                </thead>
                <tbody>
                  {appData.documents && appData.documents.length > 0 ? (
                    appData.documents.map((doc: any, i: number) => (
                      <tr key={i} className={`border-b border-gray-300 hover:bg-gray-50 transition-colors ${i % 2 === 0 ? "bg-[#f0f1f2]" : ""}`}>
                        <td className="px-4 py-2 text-gray-900 border-r border-gray-300 text-center">
                          <div>
                            <p className="font-semibold text-xs">{doc.type}</p>
                            <p className="text-xs text-gray-600">{doc.name}</p>
                          </div>
                        </td>
                        <td className="px-4 py-2 text-center border-r border-gray-300 print:hidden">
                          {doc.dataUrl && (
                            <Button
                              variant="ghost"
                              size="sm"
                              className="h-7 w-7 p-0 hover:bg-gray-200"
                              onClick={() => {
                                setSelectedDoc({ name: doc.name, type: doc.name.includes('.pdf') ? 'pdf' : 'image', dataUrl: doc.dataUrl });
                                setViewModalOpen(true);
                              }}
                              title="View Document"
                              data-testid={`button-view-${i}`}
                            >
                              <Eye className="h-4 w-4 text-blue-600" />
                            </Button>
                          )}
                        </td>
                        <td className="px-4 py-2 text-gray-600 border-r border-gray-300 text-xs">PORTAL_USER</td>
                      </tr>
                    ))
                  ) : (
                    <tr className="border-b border-gray-300">
                      <td colSpan={3} className="p-3 text-center text-gray-500 text-xs">No documents submitted</td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
            <div className="text-center mt-2">
              <button className="text-xs text-blue-600 hover:text-blue-800 font-medium">See more</button>
            </div>
          </div>
        </div>

        {/* Row 2: Notes & Upload Area Side-by-Side */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Notes - No Card, Just Simple Text */}
          <div className="space-y-2">
            <h3 className="text-sm font-semibold text-blue-600">Notes</h3>
            <div className="bg-white p-4 space-y-3">
              <textarea 
                value={noteText}
                onChange={(e) => setNoteText(e.target.value)}
                placeholder="Write a note for this application..."
                className="w-full px-3 py-2 border border-gray-300 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
                rows={4}
                data-testid="textarea-note"
              />
              <Button 
                onClick={handleSendNote}
                className="w-full text-xs gap-1 bg-[#155dfc] text-white hover:bg-[#1250e6]"
                disabled={!noteText.trim()}
              >
                Send Note
              </Button>
              
              {appData?.notes && appData.notes.length > 0 && (
                <div className="space-y-2 max-h-48 overflow-y-auto">
                  <p className="text-xs font-semibold text-gray-600">Previous Notes:</p>
                  {appData.notes.map((note: any) => (
                    <div key={note.id} className="bg-gray-50 p-2 border-l border-gray-300">
                      <p className="text-xs text-gray-700">{note.text}</p>
                      <p className="text-xs text-gray-500 mt-1">{note.author} • {note.timestamp}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Upload Document Area - No Card, Just Simple Form */}
          <div className="space-y-2">
            <h3 className="text-sm font-semibold text-blue-600">Upload Document</h3>
            <div className="bg-white border border-gray-300 p-4 space-y-3">
              <select 
                value={uploadDocType}
                onChange={(e) => setUploadDocType(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 text-sm bg-white"
              >
                <option value="">Select Document Type</option>
                <option value="NID">NID</option>
                <option value="BIRTH_CERTIFICATE">Birth Certificate</option>
                <option value="SSC">SSC</option>
                <option value="HSC">HSC</option>
                <option value="MARRIAGE_CERTIFICATE">Marriage Certificate</option>
                <option value="INVESTIGATION_REPORT">Investigation Report</option>
                <option value="OTHER">Other</option>
                <option value="AFFIDAVIT">Affidavit</option>
                <option value="AFFIDAVIT_02">Affidavit 02</option>
                <option value="F_M_NID">F M NID</option>
                <option value="PASSPORT">Passport</option>
                <option value="PASSPORT_02">Passport 02</option>
                <option value="B_S_NID">B S NID</option>
                <option value="ADMIT_CARD">Admit Card</option>
                <option value="DATA_ENTRY_PROOF_COPY">Data Entry Proof Copy</option>
                <option value="DEATH_CERTIFICATE">Death Certificate</option>
              </select>
              
              <div className="flex items-center gap-2">
                <input 
                  type="file" 
                  id="app-detail-file"
                  className="hidden"
                  accept=".pdf,.png,.jpg,.jpeg"
                  onChange={(e) => setUploadFile(e.target.files?.[0] || null)}
                  data-testid="input-app-detail-file"
                />
                <Button 
                  variant="outline" 
                  size="sm" 
                  className="text-xs"
                  onClick={() => document.getElementById('app-detail-file')?.click()}
                  data-testid="button-choose-file"
                >
                  {uploadFile ? "Change File" : "Choose File"}
                </Button>
                {uploadFile && (
                  <span className="text-xs text-gray-600 truncate">{uploadFile.name}</span>
                )}
              </div>

              <Button 
                size="sm" 
                className="text-xs gap-1 w-full bg-[#155dfc] text-white hover:bg-[#1250e6]"
                onClick={handleUploadDocument}
                disabled={!uploadFile || !uploadDocType}
              >
                <UploadCloud className="h-3 w-3" />
                Upload Now
              </Button>
              
              <p className="text-xs text-gray-600 italic">
                Supported formats: pdf, png, jpg, jpeg (Max 5MB)
              </p>
            </div>
          </div>
        </div>

        {/* Card Info & Delivery Info */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Card Info */}
          <div className="space-y-2">
            <h3 className="text-sm font-semibold text-blue-600">Card Info</h3>
            <div className="border border-gray-300 overflow-hidden ">
              <table className="w-full text-xs">
                <thead>
                  <tr className="border-b border-gray-300 bg-gray-50">
                    <th className="px-4 py-2 font-semibold text-gray-900 border-r border-gray-300 text-center">Field</th>
                    <th className="px-4 py-2 font-semibold text-gray-900 text-center">Value</th>
                  </tr>
                </thead>
                <tbody>
                  <tr className="border-b border-gray-300 hover:bg-gray-50 transition-colors">
                    <td className="px-4 py-2 text-gray-600 border-r border-gray-300 bg-[#f0f1f2] text-center">Source</td>
                    <td className="px-4 py-2 text-gray-900 font-medium bg-[#f0f1f2] text-center">{appData.cardInfo?.source || "ONLINE"}</td>
                  </tr>
                  <tr className="border-b border-gray-300 hover:bg-gray-50 transition-colors">
                    <td className="px-4 py-2 text-gray-600 border-r border-gray-300 text-center">ID</td>
                    <td className="px-4 py-2 text-gray-900 font-medium text-center">{appData.cardInfo?.id || appData.displayId}</td>
                  </tr>
                  <tr className="border-b border-gray-300 hover:bg-gray-50 transition-colors">
                    <td className="px-4 py-2 text-gray-600 border-r border-gray-300 bg-[#f0f1f2] text-center">Applied Date</td>
                    <td className="px-4 py-2 text-gray-900 font-medium bg-[#f0f1f2] text-center">{appData.cardInfo?.appliedDate || appData.date}</td>
                  </tr>
                  <tr className="border-b border-gray-300 hover:bg-gray-50 transition-colors">
                    <td className="px-4 py-2 text-gray-600 border-r border-gray-300 text-center">Delivery Type</td>
                    <td className="px-4 py-2 text-gray-900 font-medium text-center">{appData.cardInfo?.deliveryType || "REGULAR"}</td>
                  </tr>
                  <tr className="border-b border-gray-300 hover:bg-gray-50 transition-colors">
                    <td className="px-4 py-2 text-gray-600 border-r border-gray-300 bg-[#f0f1f2] text-center">NID</td>
                    <td className="px-4 py-2 font-medium text-[#101828] bg-[#f0f1f2] text-center">{appData.cardInfo?.nid || "N/A"}</td>
                  </tr>
                  <tr className="hover:bg-gray-50 transition-colors">
                    <td className="px-4 py-2 text-gray-600 border-r border-gray-300 text-center">Contact Number</td>
                    <td className="px-4 py-2 text-gray-900 font-medium text-center">{appData.cardInfo?.contactNumber || "N/A"}</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

          {/* Delivery Info */}
          <div className="space-y-2">
            <h3 className="text-sm font-semibold text-blue-600">Delivery Info</h3>
            <div className="border border-gray-300 overflow-hidden ">
              <table className="w-full text-xs">
                <thead>
                  <tr className="border-b border-gray-300 bg-gray-50">
                    <th className="px-4 py-2 font-semibold text-gray-900 border-r border-gray-300 text-center">Field</th>
                    <th className="px-4 py-2 font-semibold text-gray-900 bg-[transparent] text-center">Value</th>
                  </tr>
                </thead>
                <tbody>
                  <tr className="border-b border-gray-300 hover:bg-gray-50 transition-colors">
                    <td className="px-4 py-2 text-gray-600 border-r border-gray-300 bg-[#f0f1f2] text-center">Created By</td>
                    <td className="px-4 py-2 text-gray-900 font-medium bg-[#f0f1f2] text-center">{appData.deliveryInfo?.createdBy || "md_nur"}</td>
                  </tr>
                  <tr className="border-b border-gray-300 hover:bg-gray-50 transition-colors">
                    <td className="px-4 py-2 text-gray-600 border-r border-gray-300 text-center">Issue Type</td>
                    <td className="px-4 py-2 text-gray-900 font-medium text-center">{appData.deliveryInfo?.issueType || "MODIFIED"}</td>
                  </tr>
                  <tr className="border-b border-gray-300 hover:bg-gray-50 transition-colors">
                    <td className="px-4 py-2 text-gray-600 border-r border-gray-300 bg-[#f0f1f2] text-center">Reason</td>
                    <td className="px-4 py-2 text-gray-900 font-medium bg-[#f0f1f2] text-center">{appData.deliveryInfo?.reason || "NID_INFO"}</td>
                  </tr>
                  <tr className="border-b border-gray-300 hover:bg-gray-50 transition-colors">
                    <td className="px-4 py-2 text-gray-600 border-r border-gray-300 text-center">Expected Delivery Date</td>
                    <td className="px-4 py-2 text-gray-900 font-medium text-center">{appData.deliveryInfo?.expectedDeliveryDate || "N/A"}</td>
                  </tr>
                  <tr className="border-b border-gray-300 hover:bg-gray-50 transition-colors">
                    <td className="px-4 py-2 text-gray-600 border-r border-gray-300 bg-[#f0f1f2] text-center">Status</td>
                    <td className="px-4 py-2 text-gray-900 font-medium bg-[#f0f1f2] text-center">{appData.deliveryInfo?.status || "Pending"}</td>
                  </tr>
                  <tr className="hover:bg-green-50 transition-colors">
                    <td className="px-4 py-2 text-gray-600 border-r border-gray-300 text-center">Category</td>
                    <td className="px-4 py-2 text-gray-900 font-medium text-center">{appData.deliveryInfo?.category || "N/A"}</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* Transaction Details */}
        <div className="space-y-2">
          <h3 className="text-sm font-semibold text-blue-600">Transaction Details</h3>
          <div className="border border-gray-300 overflow-hidden  max-w-md">
            <table className="w-full text-xs">
              <thead>
                <tr className="border-b border-gray-300 bg-gray-50">
                  <th className="px-4 py-2 text-left font-semibold text-gray-900 border-r border-gray-300">Transaction ID</th>
                  <th className="px-4 py-2 text-left font-semibold text-gray-900 border-r border-gray-300">Bank</th>
                  <th className="px-4 py-2 text-left font-semibold text-gray-900 border-r border-gray-300">Payment Mode</th>
                  <th className="px-4 py-2 text-left font-semibold text-gray-900">Transaction Amount</th>
                </tr>
              </thead>
              <tbody>
                <tr className="border-b border-gray-300 hover:bg-gray-50 transition-colors">
                  <td className="px-4 py-2 text-gray-900 border-r border-gray-300 font-mono text-xs">0FQ78FRTAK</td>
                  <td className="px-4 py-2 text-gray-900 border-r border-gray-300">BKASH_LIMITED</td>
                  <td className="px-4 py-2 text-gray-900 border-r border-gray-300">MOBILE_BANKING</td>
                  <td className="px-4 py-2 text-gray-900 font-medium">230 BDT</td>
                </tr>
              </tbody>
              <tfoot>
                <tr className="border-t border-gray-300 bg-gray-50">
                  <td colSpan={3} className="px-4 py-2 font-semibold text-right text-gray-900 border-r border-gray-300">Total Paid Amount</td>
                  <td className="px-4 py-2 font-semibold text-gray-900">230 BDT</td>
                </tr>
              </tfoot>
            </table>
          </div>
        </div>

        {/* Voter Info */}
        <div className="space-y-2">
          <h3 className="text-sm font-semibold text-blue-600">Voter Info</h3>
          <div className="bg-white border border-gray-300  p-4">
            <Button variant="outline" size="sm" className="text-xs">Show or Hide Voter Info</Button>
          </div>
        </div>

        {/* Document Viewer Modal */}
        <Dialog open={viewModalOpen} onOpenChange={setViewModalOpen}>
          <DialogContent className="max-w-4xl max-h-[80vh] overflow-y-auto">
            <DialogHeader className="flex flex-row items-center justify-between space-y-0 pb-4 border-b">
              <div>
                <DialogTitle>Document Preview</DialogTitle>
                <DialogDescription>{selectedDoc?.name}</DialogDescription>
              </div>
              <Button
                variant="ghost"
                size="sm"
                className="h-8 w-8 p-0"
                onClick={() => setViewModalOpen(false)}
              >
                <X className="h-4 w-4" />
              </Button>
            </DialogHeader>
            <div className="space-y-4 py-4">
              {selectedDoc?.dataUrl ? (
                selectedDoc.dataUrl.includes('data:application/pdf') ? (
                  <div className="bg-muted/50 -lg p-4 min-h-[500px] flex items-center justify-center">
                    <embed 
                      src={selectedDoc.dataUrl} 
                      type="application/pdf" 
                      width="100%" 
                      height="500"
                      className=""
                    />
                  </div>
                ) : (
                  <div className="bg-muted/50 -lg p-4 min-h-[500px] flex items-center justify-center">
                    <img 
                      src={selectedDoc.dataUrl} 
                      alt={selectedDoc.name}
                      className="max-w-full max-h-[500px] "
                    />
                  </div>
                )
              ) : (
                <div className="bg-muted/50 -lg p-8 min-h-[400px] flex items-center justify-center">
                  <div className="text-center space-y-4">
                    <FileText className="h-16 w-16 text-muted-foreground mx-auto" />
                    <div>
                      <p className="font-semibold text-foreground">{selectedDoc?.name}</p>
                      <p className="text-sm text-muted-foreground mt-2">Document preview not available</p>
                    </div>
                  </div>
                </div>
              )}
            </div>
            <DialogFooter className="border-t pt-4">
              {selectedDoc?.dataUrl && (
                <a
                  href={selectedDoc.dataUrl}
                  download={selectedDoc.name || 'document'}
                  className="inline-flex items-center justify-center px-4 py-2 bg-primary text-white text-sm  hover:bg-primary/90 transition-colors"
                >
                  <Download className="h-4 w-4 mr-2" />
                  Download Document
                </a>
              )}
              <Button variant="ghost" onClick={() => setViewModalOpen(false)}>
                Close
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    </PortalLayout>
  );
}
