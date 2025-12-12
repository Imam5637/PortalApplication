import PortalLayout from "@/components/PortalLayout";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { 
  Users, 
  FileText, 
  CheckCircle2, 
  AlertTriangle,
  ArrowUpRight,
  ArrowDownRight,
  Search,
  Filter,
  MoreHorizontal,
  Eye
} from "lucide-react";
import { Link } from "wouter";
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
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { useState, useEffect } from "react";

export default function Dashboard() {
  const [searchQuery, setSearchQuery] = useState("");
  const [verifyLoading, setVerifyLoading] = useState(false);
  const [verifyResult, setVerifyResult] = useState<any>(null);
  const [verifyError, setVerifyError] = useState<string | null>(null);
  const [allApplications, setAllApplications] = useState<any[]>([]);
  const [applicationsLoading, setApplicationsLoading] = useState(false);
  const [showExtractDialog, setShowExtractDialog] = useState(false);
  const [extractText, setExtractText] = useState("");
  const [extractedData, setExtractedData] = useState<any>(null);
  const [showExtractResults, setShowExtractResults] = useState<'current' | 'requested' | false>(false);

  const handleNIDVerifySearch = async () => {
    if (!searchQuery.trim()) {
      setVerifyResult(null);
      setVerifyError("Please enter an Application ID or NID number");
      return;
    }

    setVerifyLoading(true);
    setVerifyError(null);
    setVerifyResult(null);

    const searchTerm = searchQuery.trim().toLowerCase();
    let foundApp = null;

    try {
      // First search localStorage
      const submittedApps = JSON.parse(localStorage.getItem('submitted_applications') || '[]');
      foundApp = submittedApps.find((app: any) => {
        const displayId = (app.displayId || app.id || '').toLowerCase();
        const appId = (app.id || '').toLowerCase();
        const nid = (app.nid || app.cardInfo?.nid || '').toLowerCase();
        return displayId.includes(searchTerm) || appId.includes(searchTerm) || nid.includes(searchTerm);
      });

      // If found in localStorage, use it
      if (foundApp) {
        setVerifyResult({
          application_id: foundApp.displayId || foundApp.id,
          applicant_name: foundApp.name,
          nid: foundApp.nid || foundApp.cardInfo?.nid || "N/A",
          application_type: foundApp.type,
          status: foundApp.status || localStorage.getItem(`app_status_${foundApp.id}`) || "Pending"
        });
        return;
      }

      // Try the database API endpoint
      const response = await fetch(`/api/applications/search?query=${encodeURIComponent(searchQuery.trim())}`);
      
      if (response.ok) {
        const data = await response.json();
        
        if (data && data.length > 0) {
          const app = data[0];
          setVerifyResult({
            application_id: app.displayId || app.id,
            applicant_name: app.name,
            nid: app.nid || app.personalInfo?.nid || app.cardInfo?.nid || "N/A",
            application_type: app.type,
            status: app.status
          });
        } else {
          setVerifyError("No application found with the provided Application ID or NID");
        }
      } else {
        setVerifyError("No application found with the provided Application ID or NID");
      }
    } catch (error) {
      setVerifyError("Error connecting to server. Please try again.");
    } finally {
      setVerifyLoading(false);
    }
  };

  // Load all applications from database
  const loadAllApplications = async () => {
    setApplicationsLoading(true);
    try {
      const response = await fetch('/php_app/get_all_applications_replit.php');
      const data = await response.json();
      
      if (data.status === 'success') {
        setAllApplications(data.data || []);
      } else {
        setAllApplications([]);
      }
    } catch (error) {
      console.log('Using demo data...');
      setAllApplications([]);
    } finally {
      setApplicationsLoading(false);
    }
  };

  // Load applications on component mount
  useEffect(() => {
    loadAllApplications();
    // Refresh every 30 seconds
    const interval = setInterval(loadAllApplications, 30000);
    return () => clearInterval(interval);
  }, []);

  const extractDocumentData = (text: string) => {
    const extracted: any = {};
    
    // Extract Serial Number (ক্রমিক নম্বর)
    const serialMatch = text.match(/ক্রমিক\s*নম্বর\s*[:]*\s*([A-Z0-9]+)/i);
    if (serialMatch) extracted.serialNumber = serialMatch[1].trim();

    // Extract applicant name (নাম:)
    const nameMatch = text.match(/\(ক\)\s*নাম\s*\n?\s*([^\n0-9]+)/i);
    if (nameMatch) {
      const name = nameMatch[1].trim().split('\n')[0];
      extracted.applicantName = name;
      extracted.currNameBn = name;
    }

    // Extract NID (জাতীয় পরিচিতি নম্বর)
    const nidMatch = text.match(/\(খ\)\s*জাতীয়\s*পরিচিতি\s*নম্বর.*?\n?\s*([0-9]{10,})/i);
    if (nidMatch) {
      extracted.nid = nidMatch[1].trim();
    }

    // Extract section with current vs requested info
    const lines = text.split('\n');
    let inCurrentSection = false;
    let currentField = '';
    let currentValue = '';
    let requestedValue = '';

    for (let i = 0; i < lines.length; i++) {
      const line = lines[i].trim();
      
      // Detect field markers
      if (line.includes('পিতার নাম') || line.includes('(०१)')) {
        currentField = 'father';
        inCurrentSection = true;
      } else if (line.includes('মাতার নাম') || line.includes('(०२)')) {
        currentField = 'mother';
      } else if (line.includes('মাতার NID') || line.includes('মাতার নিড') || line.includes('(०३)')) {
        currentField = 'motherNid';
      } else if (line.includes('মাতার মৃত্যু') || line.includes('(०४)')) {
        currentField = 'motherDeathDate';
      } else if (line.includes('সনাক্তকারী চিহ্ন') || line.includes('(०५)')) {
        currentField = 'distinguishingMark';
      } else if (line.includes('জন্মনিবন্ধন') || line.includes('(०६)')) {
        currentField = 'birthReg';
      }
      
      // Extract values from the formatted section
      if (currentField && line && !line.includes('(०') && !line.includes('বর্তমান') && !line.includes('চাহিত')) {
        if (!currentValue && line !== 'বিদ্যমান তথ্য...') {
          currentValue = line;
          if (currentField === 'father') extracted.currFather = currentValue;
          else if (currentField === 'mother') extracted.currMother = currentValue;
          else if (currentField === 'motherNid') extracted.currMotherNid = currentValue;
          else if (currentField === 'motherDeathDate') extracted.currMotherDeathDate = currentValue;
          else if (currentField === 'distinguishingMark') extracted.currDistinguishingMark = currentValue;
          else if (currentField === 'birthReg') extracted.currBirthReg = currentValue;
        } else if (currentValue && !requestedValue) {
          requestedValue = line;
          if (currentField === 'father') extracted.reqFather = requestedValue;
          else if (currentField === 'mother') extracted.reqMother = requestedValue;
          else if (currentField === 'motherNid') extracted.reqMotherNid = requestedValue;
          else if (currentField === 'motherDeathDate') extracted.reqMotherDeathDate = requestedValue;
          else if (currentField === 'distinguishingMark') extracted.reqDistinguishingMark = requestedValue;
          else if (currentField === 'birthReg') extracted.reqBirthReg = requestedValue;
          currentValue = '';
          requestedValue = '';
          currentField = '';
        }
      }
    }

    return extracted;
  };

  const handleExtract = () => {
    if (extractText.trim()) {
      const extracted = extractDocumentData(extractText);
      setExtractedData(extracted);
      setShowExtractResults('current');
    }
  };

  return (
    <PortalLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold tracking-tight">Dashboard</h1>
            <p className="text-muted-foreground">Overview of NID application processing status.</p>
          </div>
          <div className="flex items-center gap-2">
             <Link href="/cms-portal/new-correction">
                <Button className="bg-primary hover:bg-primary/90">
                  + New Correction
                </Button>
             </Link>
             <Button size="sm" onClick={() => setShowExtractDialog(true)} data-testid="button-extract-data">Extract Data</Button>
          </div>
        </div>

        {/* Extract Data Dialog */}
        <Dialog open={showExtractDialog} onOpenChange={setShowExtractDialog}>
          <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>Extract Document Data</DialogTitle>
              <DialogDescription>Paste your document text here to extract information</DialogDescription>
            </DialogHeader>
            
            {!showExtractResults ? (
              <div className="space-y-4">
                <Textarea
                  placeholder="Paste your document text here..."
                  value={extractText}
                  onChange={(e) => setExtractText(e.target.value)}
                  className="min-h-64"
                  data-testid="textarea-extract-data"
                />
                <DialogFooter>
                  <Button variant="outline" onClick={() => setShowExtractDialog(false)}>
                    Cancel
                  </Button>
                  <Button onClick={handleExtract} data-testid="button-process-extract">
                    Extract
                  </Button>
                </DialogFooter>
              </div>
            ) : (
              <div className="space-y-4">
                <div className="bg-white border rounded-md p-6 space-y-2 font-mono text-sm whitespace-pre-wrap select-all" style={{ userSelect: 'all' }}>
                  <div className="font-semibold">বর্তমান তথ্য</div>
                  <div>Name (Bengali): {extractedData?.currNameBn || ''}</div>
                  <div className="font-semibold">চাহিত তথ্য</div>
                  <div>Name (Bengali): {extractedData?.reqNameBn || ''}</div>
                  <div></div>
                  
                  <div className="font-semibold">বর্তমান তথ্য</div>
                  <div>Name (English): {extractedData?.currNameEn || ''}</div>
                  <div className="font-semibold">চাহিত তথ্য</div>
                  <div>Name (English): {extractedData?.reqNameEn || ''}</div>
                  <div></div>
                  
                  <div className="font-semibold">বর্তমান তথ্য</div>
                  <div>Date of Birth: {extractedData?.currDob || ''}</div>
                  <div className="font-semibold">চাহিত তথ্য</div>
                  <div>Date of Birth: {extractedData?.reqDob || ''}</div>
                  <div></div>
                  
                  <div className="font-semibold">বর্তমান তথ্য</div>
                  <div>Birth Registration: {extractedData?.currBirthReg || ''}</div>
                  <div className="font-semibold">চাহিত তথ্য</div>
                  <div>Birth Registration: {extractedData?.reqBirthReg || ''}</div>
                  <div></div>
                  
                  <div className="font-semibold">বর্তমান তথ্য</div>
                  <div>Father's Name: {extractedData?.currFather || ''}</div>
                  <div className="font-semibold">চাহিত তথ্য</div>
                  <div>Father's Name: {extractedData?.reqFather || ''}</div>
                  <div></div>
                  
                  <div className="font-semibold">বর্তমান তথ্য</div>
                  <div>Father's Death Date: {extractedData?.currFatherDeathDate || ''}</div>
                  <div className="font-semibold">চাহিত তথ্য</div>
                  <div>Father's Death Date: {extractedData?.reqFatherDeathDate || ''}</div>
                  <div></div>
                  
                  <div className="font-semibold">বর্তমান তথ্য</div>
                  <div>Mother's Name: {extractedData?.currMother || ''}</div>
                  <div className="font-semibold">চাহিত তথ্য</div>
                  <div>Mother's Name: {extractedData?.reqMother || ''}</div>
                  <div></div>
                  
                  <div className="font-semibold">বর্তমান তথ্য</div>
                  <div>Mother's NID: {extractedData?.currMotherNid || ''}</div>
                  <div className="font-semibold">চাহিত তথ্য</div>
                  <div>Mother's NID: {extractedData?.reqMotherNid || ''}</div>
                  <div></div>
                  
                  <div className="font-semibold">বর্তমান তথ্য</div>
                  <div>Mother's Death Date: {extractedData?.currMotherDeathDate || ''}</div>
                  <div className="font-semibold">চাহিত তথ্য</div>
                  <div>Mother's Death Date: {extractedData?.reqMotherDeathDate || ''}</div>
                  <div></div>
                  
                  <div className="font-semibold">বর্তমান তথ্য</div>
                  <div>Distinguishing Mark: {extractedData?.currDistinguishingMark || ''}</div>
                  <div className="font-semibold">চাহিত তথ্য</div>
                  <div>Distinguishing Mark: {extractedData?.reqDistinguishingMark || ''}</div>
                </div>

                <p className="text-xs text-muted-foreground">সব টেক্সট সিলেক্ট করে Ctrl+C দিয়ে কপি করুন</p>

                <DialogFooter>
                  <Button variant="outline" onClick={() => {
                    setShowExtractResults(false);
                    setExtractedData(null);
                    setExtractText("");
                  }}>
                    Back
                  </Button>
                  <Button onClick={() => setShowExtractDialog(false)}>
                    Close
                  </Button>
                </DialogFooter>
              </div>
            )}
          </DialogContent>
        </Dialog>

        {/* NID Verify Section */}
        <Card className="shadow-sm">
          <CardHeader>
            <CardTitle>NID Verify</CardTitle>
            <CardDescription>Search applications by NID number or Application ID</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex gap-2">
              <input 
                type="text" 
                placeholder="Enter Application ID (e.g., NIDCA21482000) or NID (e.g., 3736304662)..." 
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && handleNIDVerifySearch()}
                className="flex-1 h-10 px-4 rounded-md border border-input bg-background text-sm focus:outline-none focus:ring-1 focus:ring-primary"
                data-testid="input-nid-verify"
                disabled={verifyLoading}
              />
              <Button 
                onClick={handleNIDVerifySearch} 
                data-testid="button-search-nid"
                disabled={verifyLoading}
              >
                {verifyLoading ? "Searching..." : "Verify"}
              </Button>
            </div>

            {/* Verification Result */}
            {verifyResult && (
              <div className="bg-green-50 border border-green-200 rounded-lg p-6 space-y-4">
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="h-5 w-5 text-green-600" />
                  <h3 className="text-lg font-semibold text-green-900">Application Found</h3>
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <p className="text-xs font-medium text-green-700 uppercase tracking-wider">Application ID</p>
                    <p className="text-lg font-mono font-bold text-foreground mt-1">{verifyResult.application_id}</p>
                  </div>
                  
                  <div>
                    <p className="text-xs font-medium text-green-700 uppercase tracking-wider">Applicant Name</p>
                    <p className="text-lg font-bold text-foreground mt-1">{verifyResult.applicant_name}</p>
                  </div>
                  
                  <div>
                    <p className="text-xs font-medium text-green-700 uppercase tracking-wider">NID Number</p>
                    <p className="text-lg font-mono font-bold text-foreground mt-1">{verifyResult.nid}</p>
                  </div>
                  
                  <div>
                    <p className="text-xs font-medium text-green-700 uppercase tracking-wider">Application Type</p>
                    <p className="text-lg font-bold text-foreground mt-1">{verifyResult.application_type}</p>
                  </div>
                  
                  <div className="md:col-span-2">
                    <p className="text-xs font-medium text-green-700 uppercase tracking-wider">Status</p>
                    <div className="mt-2">
                      <Badge className={
                        verifyResult.status === 'Approved' ? 'bg-green-100 text-green-700 border-green-200 hover:bg-green-100' :
                        verifyResult.status === 'Pending' ? 'bg-yellow-100 text-yellow-700 border-yellow-200 hover:bg-yellow-100' :
                        verifyResult.status === 'Investigation' ? 'bg-blue-100 text-blue-700 border-blue-200 hover:bg-blue-100' :
                        verifyResult.status === 'Rejected' ? 'bg-red-100 text-red-700 border-red-200 hover:bg-red-100' :
                        'bg-gray-100 text-gray-700 border-gray-200 hover:bg-gray-100'
                      } variant="outline">
                        {verifyResult.status}
                      </Badge>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Error Message */}
            {verifyError && (
              <div className="bg-red-50 border border-red-200 rounded-lg p-4 flex gap-3">
                <AlertTriangle className="h-5 w-5 text-red-600 flex-shrink-0 mt-0.5" />
                <p className="text-sm text-red-700">{verifyError}</p>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Applications Table - Live Data from Database */}
        <Card className="shadow-sm">
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle>Live Applications ({allApplications.length})</CardTitle>
              <CardDescription>All NID applications from InfinityFree database</CardDescription>
            </div>
            <Button onClick={loadAllApplications} variant="outline" size="sm" disabled={applicationsLoading}>
              {applicationsLoading ? "Loading..." : "Refresh"}
            </Button>
          </CardHeader>
          <CardContent>
            {allApplications.length > 0 ? (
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
                  {allApplications.map((row: any, idx: number) => (
                    <TableRow key={idx} data-testid={`row-application-${row.application_id}`}>
                      <TableCell className="font-mono text-sm font-medium">{row.application_id}</TableCell>
                      <TableCell className="font-medium">{row.applicant_name}</TableCell>
                      <TableCell className="text-sm text-muted-foreground">{row.nid}</TableCell>
                      <TableCell className="hidden md:table-cell text-sm">
                        <Badge variant="outline" className="bg-blue-50 text-blue-700 border-blue-200">
                          {row.application_type}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <Badge variant="outline" className={
                           row.status === "Pending" ? "bg-yellow-100 text-yellow-700 border-yellow-200 hover:bg-yellow-100" :
                           row.status === "Approved" ? "bg-green-100 text-green-700 border-green-200 hover:bg-green-100" :
                           row.status === "Investigation" ? "bg-blue-100 text-blue-700 border-blue-200 hover:bg-blue-100" :
                           row.status === "Rejected" ? "bg-red-100 text-red-700 border-red-200 hover:bg-red-100" :
                           "bg-gray-100 text-gray-700 border-gray-200 hover:bg-gray-100"
                        }
                        data-testid={`badge-status-${row.application_id}`}>
                          {row.status}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-right">
                        <Link href={`/cms-portal/application-detail/${row.application_id}`}>
                          <Button variant="ghost" size="sm" className="gap-2 text-primary hover:text-primary hover:bg-primary/10 h-8" data-testid={`button-view-${row.application_id}`}>
                            <Eye className="h-4 w-4" />
                            View
                          </Button>
                        </Link>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            ) : (
              <div className="text-center py-8">
                <p className="text-muted-foreground">No applications found. Please run database setup first.</p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </PortalLayout>
  );
}
