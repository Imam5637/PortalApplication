import PortalLayout from "@/components/PortalLayout";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import { Textarea } from "@/components/ui/textarea";
import { Upload, ArrowLeft, Zap, CheckSquare2, Square } from "lucide-react";
import { useLocation } from "wouter";
import { useState, useEffect } from "react";
import { useToast } from "@/hooks/use-toast";

export default function CorrectionForm() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const [applicantName, setApplicantName] = useState("");
  const [applicationType, setApplicationType] = useState("Correction");
  const [isLoading, setIsLoading] = useState(false);

  // NID Auto Generate State
  const [nidPasteText, setNidPasteText] = useState("");

  // Current Information State
  const [currNameBn, setCurrNameBn] = useState("");
  const [currNameEn, setCurrNameEn] = useState("");
  const [currDob, setCurrDob] = useState("");
  const [currBirthReg, setCurrBirthReg] = useState("");
  const [currBlood, setCurrBlood] = useState("");
  const [currFather, setCurrFather] = useState("");
  const [currFatherNid, setCurrFatherNid] = useState("");
  const [currFatherDeathDate, setCurrFatherDeathDate] = useState("");
  const [currMother, setCurrMother] = useState("");
  const [currMotherNid, setCurrMotherNid] = useState("");
  const [currMotherDeathDate, setCurrMotherDeathDate] = useState("");
  const [currMarital, setCurrMarital] = useState("");
  const [currSpouse, setCurrSpouse] = useState("");
  const [currSpouseNid, setCurrSpouseNid] = useState("");
  const [currEducation, setCurrEducation] = useState("");
  const [currMobile, setCurrMobile] = useState("");
  const [currDistinguishingMark, setCurrDistinguishingMark] = useState("");

  // Requested Information State
  const [reqNameBn, setReqNameBn] = useState("");
  const [reqNameEn, setReqNameEn] = useState("");
  const [reqDob, setReqDob] = useState("");
  const [reqBirthReg, setReqBirthReg] = useState("");
  const [reqBlood, setReqBlood] = useState("");
  const [reqFather, setReqFather] = useState("");
  const [reqFatherNid, setReqFatherNid] = useState("");
  const [reqFatherDeathDate, setReqFatherDeathDate] = useState("");
  const [reqMother, setReqMother] = useState("");
  const [reqMotherNid, setReqMotherNid] = useState("");
  const [reqMotherDeathDate, setReqMotherDeathDate] = useState("");
  const [reqMarital, setReqMarital] = useState("");
  const [reqSpouse, setReqSpouse] = useState("");
  const [reqSpouseNid, setReqSpouseNid] = useState("");
  const [reqEducation, setReqEducation] = useState("");
  const [reqMobile, setReqMobile] = useState("");
  const [reqDistinguishingMark, setReqDistinguishingMark] = useState("");

  // Application Details State
  const [appSource, setAppSource] = useState("CMS");
  const [serialNumber, setSerialNumber] = useState("NIDCAXXXXXX");
  const [appliedDate, setAppliedDate] = useState("2024-11-28");
  const [deliveryType, setDeliveryType] = useState("REGULAR");
  const [nid, setNid] = useState("82XXXXXXXXX");
  const [contactNo, setContactNo] = useState("018XXXXXX");
  const [createBy, setCreateBy] = useState("nur_01");
  const [issueType, setIssueType] = useState("MODIFIED");
  const [reason, setReason] = useState("NID_INFO");
  const [expectedDelivery, setExpectedDelivery] = useState("");
  const [status, setStatus] = useState("Issue");
  const [category, setCategory] = useState("Ka,kha,Gha");

  // Transaction Details State
  const [transactionId, setTransactionId] = useState("IUHGTE7EY890");
  const [bank, setBank] = useState("BKASH_LIMITED");
  const [paymentMode, setPaymentMode] = useState("MOBILE_BANKING");
  const [amount, setAmount] = useState("230");

  // Document Upload State
  const [uploadedFiles, setUploadedFiles] = useState<{ [key: string]: { file: File; dataUrl: string }[] }>({});
  const [selectedDocuments, setSelectedDocuments] = useState<string[]>([]);


  const handleFileUpload = (docType: string, file: File | null) => {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (e) => {
      const dataUrl = e.target?.result as string;
      setUploadedFiles(prev => ({
        ...prev,
        [docType]: [...(prev[docType] || []), { file, dataUrl }]
      }));
    };
    reader.readAsDataURL(file);
  };

  const removeFile = (docType: string, index: number) => {
    setUploadedFiles(prev => ({
      ...prev,
      [docType]: prev[docType]?.filter((_, i) => i !== index) || []
    }));
  };

  const parseNidText = (text: string) => {
    const data: any = {};
    const lines = text.split('\n');
    
    const patterns = [
      { key: 'currNameBn', reqKey: 'reqNameBn', patterns: ['Name.*Bengali', 'নাম.*বাংলা', 'Name \\(Bengali'] },
      { key: 'currNameEn', reqKey: 'reqNameEn', patterns: ['Name.*English', 'English', 'নাম.*ইংরেজি', 'Name \\(English'] },
      { key: 'currDob', reqKey: 'reqDob', patterns: ['Date of Birth', 'DOB', 'জন্ম.*তারিখ'] },
      { key: 'currBirthReg', reqKey: 'reqBirthReg', patterns: ['Birth Registration', 'জন্ম.*নিবন্ধন'] },
      { key: 'currBlood', reqKey: 'reqBlood', patterns: ['Blood Group', 'রক্তের'] },
      { key: 'currFather', reqKey: 'reqFather', patterns: ["Father.*Name", "পিতার.*নাম", "Father's Name"] },
      { key: 'currFatherNid', reqKey: 'reqFatherNid', patterns: ["Father.*NID", "পিতার.*NID", "Father's NID"] },
      { key: 'currFatherDeathDate', reqKey: 'reqFatherDeathDate', patterns: ["Father.*Death", "পিতার.*মৃত্যু", "Father's Death Date"] },
      { key: 'currMother', reqKey: 'reqMother', patterns: ["Mother.*Name", "মাতার.*নাম", "Mother's Name"] },
      { key: 'currMotherNid', reqKey: 'reqMotherNid', patterns: ["Mother.*NID", "মাতার.*NID", "Mother's NID"] },
      { key: 'currMotherDeathDate', reqKey: 'reqMotherDeathDate', patterns: ["Mother.*Death", "মাতার.*মৃত্যু", "Mother's Death Date"] },
      { key: 'currMarital', reqKey: 'reqMarital', patterns: ['Marital Status', 'বৈবাহিক'] },
      { key: 'currSpouse', reqKey: 'reqSpouse', patterns: ["Spouse.*Name", "স্বামী", "Spouse's Name"] },
      { key: 'currSpouseNid', reqKey: 'reqSpouseNid', patterns: ["Spouse.*NID", "স্বামী.*NID", "Spouse's NID"] },
      { key: 'currEducation', reqKey: 'reqEducation', patterns: ['Educational', 'শিক্ষা'] },
      { key: 'currMobile', reqKey: 'reqMobile', patterns: ['Mobile', 'মোবাইল'] },
      { key: 'currDistinguishingMark', reqKey: 'reqDistinguishingMark', patterns: ['Distinguishing Mark', 'শনাক্তকারী.*চিহ্ন'] }
    ];

    const currentSectionRegex = /বর্তমান\s*তথ্য|current\s*information/i;
    const requestedSectionRegex = /চাহিত\s*তথ্য|requested\s*information/i;
    const topLevelRegex = /^(Applicant Name|আবেদনকারীর|NID|Serial number|আবেদনকারীর নাম)[\s:]/i;
    
    let inCurrentSection = false;
    let inRequestedSection = false;
    
    for (let idx = 0; idx < lines.length; idx++) {
      const line = lines[idx].trim();
      
      if (!line) continue;
      
      if (requestedSectionRegex.test(line)) {
        inRequestedSection = true;
        inCurrentSection = false;
        continue;
      }
      
      if (currentSectionRegex.test(line) && !requestedSectionRegex.test(line)) {
        inCurrentSection = true;
        inRequestedSection = false;
        continue;
      }
      
      if (topLevelRegex.test(line) && !inCurrentSection && !inRequestedSection) {
        const [labelPart, valuePart] = line.split(':').map(s => s.trim());
        if (labelPart && valuePart) {
          if (/Applicant Name|আবেদনকারীর নাম/i.test(labelPart) && !data.applicantName) {
            data.applicantName = valuePart;
          } else if (/^NID$/.test(labelPart) && !data.nid) {
            data.nid = valuePart;
          } else if (/Serial number/i.test(labelPart) && !data.serialNumber) {
            data.serialNumber = valuePart;
          }
        }
      }
      
      patterns.forEach(pattern => {
        const isMatched = pattern.patterns.some(p => new RegExp(p, 'i').test(line));
        if (!isMatched) return;
        
        let value = '';
        
        if (line.includes(':')) {
          value = line.split(':')[1]?.trim() || '';
        }
        
        if (!value && idx + 1 < lines.length) {
          const nextLine = lines[idx + 1].trim();
          if (nextLine && !currentSectionRegex.test(nextLine) && !requestedSectionRegex.test(nextLine) && !nextLine.includes(':')) {
            value = nextLine;
          }
        }
        
        if (value && !currentSectionRegex.test(value) && !requestedSectionRegex.test(value)) {
          const fieldKey = inRequestedSection ? pattern.reqKey : inCurrentSection ? pattern.key : null;
          if (fieldKey && !data[fieldKey]) {
            data[fieldKey] = value;
          }
        }
      });
    }

    return data;
  };

  const handleAutoGenerate = () => {
    if (!nidPasteText.trim()) {
      toast({
        title: "Error",
        description: "Please paste NID information",
        variant: "destructive"
      });
      return;
    }

    const parsedData = parseNidText(nidPasteText);
    
    if (Object.keys(parsedData).length === 0) {
      toast({
        title: "Warning",
        description: "No data could be extracted. Please check the format.",
        variant: "destructive"
      });
      return;
    }

    if (parsedData.applicantName) {
      setApplicantName(parsedData.applicantName);
    }
    if (parsedData.nid) {
      setNid(parsedData.nid);
    }
    if (parsedData.serialNumber) {
      setSerialNumber(parsedData.serialNumber);
    }
    
    if (parsedData.currNameBn) {
      setCurrNameBn(parsedData.currNameBn);
      if (!parsedData.applicantName) setApplicantName(parsedData.currNameBn);
    }
    if (parsedData.currNameEn) setCurrNameEn(parsedData.currNameEn);
    if (parsedData.currDob) setCurrDob(parsedData.currDob);
    if (parsedData.currBirthReg) setCurrBirthReg(parsedData.currBirthReg);
    if (parsedData.currBlood) setCurrBlood(parsedData.currBlood);
    if (parsedData.currFather) setCurrFather(parsedData.currFather);
    if (parsedData.currFatherNid) setCurrFatherNid(parsedData.currFatherNid);
    if (parsedData.currFatherDeathDate) setCurrFatherDeathDate(parsedData.currFatherDeathDate);
    if (parsedData.currMother) setCurrMother(parsedData.currMother);
    if (parsedData.currMotherNid) setCurrMotherNid(parsedData.currMotherNid);
    if (parsedData.currMotherDeathDate) setCurrMotherDeathDate(parsedData.currMotherDeathDate);
    if (parsedData.currMarital) setCurrMarital(parsedData.currMarital);
    if (parsedData.currSpouse) setCurrSpouse(parsedData.currSpouse);
    if (parsedData.currSpouseNid) setCurrSpouseNid(parsedData.currSpouseNid);
    if (parsedData.currEducation) setCurrEducation(parsedData.currEducation);
    if (parsedData.currMobile) setCurrMobile(parsedData.currMobile);
    if (parsedData.currDistinguishingMark) setCurrDistinguishingMark(parsedData.currDistinguishingMark);
    
    // Fill Requested Information if available
    if (parsedData.reqNameBn) setReqNameBn(parsedData.reqNameBn);
    if (parsedData.reqNameEn) setReqNameEn(parsedData.reqNameEn);
    if (parsedData.reqDob) setReqDob(parsedData.reqDob);
    if (parsedData.reqBirthReg) setReqBirthReg(parsedData.reqBirthReg);
    if (parsedData.reqBlood) setReqBlood(parsedData.reqBlood);
    if (parsedData.reqFather) setReqFather(parsedData.reqFather);
    if (parsedData.reqFatherNid) setReqFatherNid(parsedData.reqFatherNid);
    if (parsedData.reqFatherDeathDate) setReqFatherDeathDate(parsedData.reqFatherDeathDate);
    if (parsedData.reqMother) setReqMother(parsedData.reqMother);
    if (parsedData.reqMotherNid) setReqMotherNid(parsedData.reqMotherNid);
    if (parsedData.reqMotherDeathDate) setReqMotherDeathDate(parsedData.reqMotherDeathDate);
    if (parsedData.reqMarital) setReqMarital(parsedData.reqMarital);
    if (parsedData.reqSpouse) setReqSpouse(parsedData.reqSpouse);
    if (parsedData.reqSpouseNid) setReqSpouseNid(parsedData.reqSpouseNid);
    if (parsedData.reqEducation) setReqEducation(parsedData.reqEducation);
    if (parsedData.reqMobile) setReqMobile(parsedData.reqMobile);
    if (parsedData.reqDistinguishingMark) setReqDistinguishingMark(parsedData.reqDistinguishingMark);

    toast({
      title: "Success",
      description: `Extracted and filled ${Object.keys(parsedData).length} fields automatically!`,
      className: "bg-primary text-primary-foreground border-none"
    });

    setNidPasteText("");
  };

  const documentTypes = [
    "NID",
    "BIRTH CERTIFICATE",
    "SSC",
    "MARRIAGE CERTIFICATE",
    "INVESTIGATION REPORT",
    "OTHER",
    "AFFIDAVIT",
    "AFFIDAVIT 02",
    "F M NID",
    "PASSPORT",
    "B S NID",
    "ADMIT CARD"
  ];

  return (
    <PortalLayout>
      <div className="max-w-4xl mx-auto mb-8">
        <Button 
          variant="ghost" 
          className="mb-4 pl-0 hover:bg-transparent hover:text-primary"
          onClick={() => setLocation("/cms-portal/dashboard")}
        >
          <ArrowLeft className="mr-2 h-4 w-4" />
          Back to Dashboard
        </Button>

        <div className="mb-6">
          <h1 className="text-3xl font-bold tracking-tight text-foreground">New Correction Application</h1>
          <p className="text-muted-foreground mt-1">Submit corrections for NID information with supporting documents.</p>
        </div>

        <form className="space-y-6" onSubmit={async (e) => {
          e.preventDefault();
          if (!applicantName.trim()) {
            toast({
              title: "Error",
              description: "Please enter applicant name",
              variant: "destructive"
            });
            return;
          }
          
          setIsLoading(true);

          // Generate unique ID for each submission (allows duplicate submissions)
          const uniqueId = `${serialNumber}-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;

          // Get uploaded documents (with support for multiple files per type)
          const submittedDocuments: any[] = [];
          Object.keys(uploadedFiles).forEach(docType => {
            const files = uploadedFiles[docType] || [];
            files.forEach((fileObj, index) => {
              submittedDocuments.push({
                type: docType,
                name: fileObj.file.name,
                dataUrl: fileObj.dataUrl,
                index: index + 1  // Show 1st, 2nd, 3rd etc. if duplicates
              });
            });
          });

          // Build field changes comparing current vs requested
          const fieldChanges: any[] = [];
          const fieldMap: any = {
            currNameBn: { label: 'Name (Bengali)', reqKey: 'reqNameBn' },
            currNameEn: { label: 'Name (English)', reqKey: 'reqNameEn' },
            currDob: { label: 'Date of Birth', reqKey: 'reqDob' },
            currBirthReg: { label: 'Birth Registration', reqKey: 'reqBirthReg' },
            currBlood: { label: 'Blood Group', reqKey: 'reqBlood' },
            currFather: { label: "Father's Name", reqKey: 'reqFather' },
            currFatherNid: { label: "Father's NID", reqKey: 'reqFatherNid' },
            currFatherDeathDate: { label: "Father's Death Date", reqKey: 'reqFatherDeathDate' },
            currMother: { label: "Mother's Name", reqKey: 'reqMother' },
            currMotherNid: { label: "Mother's NID", reqKey: 'reqMotherNid' },
            currMotherDeathDate: { label: "Mother's Death Date", reqKey: 'reqMotherDeathDate' },
            currMarital: { label: 'Marital Status', reqKey: 'reqMarital' },
            currSpouse: { label: "Spouse's Name", reqKey: 'reqSpouse' },
            currSpouseNid: { label: "Spouse's NID", reqKey: 'reqSpouseNid' },
            currEducation: { label: 'Educational Qualifications', reqKey: 'reqEducation' },
            currMobile: { label: 'Mobile Number', reqKey: 'reqMobile' },
            currDistinguishingMark: { label: 'Distinguishing Mark', reqKey: 'reqDistinguishingMark' }
          };

          const currentValues: any = {
            currNameBn, currNameEn, currDob, currBirthReg, currBlood, currFather, currFatherNid, currFatherDeathDate,
            currMother, currMotherNid, currMotherDeathDate, currMarital, currSpouse, currSpouseNid, currEducation, currMobile, currDistinguishingMark
          };
          const requestedValues: any = {
            reqNameBn, reqNameEn, reqDob, reqBirthReg, reqBlood, reqFather, reqFatherNid, reqFatherDeathDate,
            reqMother, reqMotherNid, reqMotherDeathDate, reqMarital, reqSpouse, reqSpouseNid, reqEducation, reqMobile, reqDistinguishingMark
          };

          Object.keys(fieldMap).forEach(currKey => {
            const currVal = currentValues[currKey];
            const reqVal = requestedValues[fieldMap[currKey].reqKey];
            if (currVal || reqVal) {
              fieldChanges.push({
                field: fieldMap[currKey].label,
                current: currVal || 'N/A',
                requested: reqVal || 'N/A'
              });
            }
          });

          const newApp = {
            id: uniqueId,
            displayId: serialNumber,
            name: applicantName,
            type: applicationType,
            nid: nid,
            changeField: reason,
            date: new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }),
            days: 0,
            status: "Pending",
            priority: "High",
            documents: submittedDocuments,
            fieldChanges: fieldChanges,
            cardInfo: {
              source: appSource,
              id: serialNumber,
              appliedDate: appliedDate,
              deliveryType: deliveryType,
              nid: nid,
              contactNumber: contactNo
            },
            deliveryInfo: {
              createdBy: createBy,
              issueType: issueType,
              reason: reason,
              expectedDeliveryDate: expectedDelivery,
              status: status,
              category: category
            },
            transactionInfo: {
              transactionId: transactionId,
              bank: bank,
              paymentMode: paymentMode,
              amount: amount
            }
          };

          try {
            // Save to database via API
            const response = await fetch('/api/applications', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify(newApp)
            });
            
            if (!response.ok) throw new Error('Failed to save application');
            
            // Also keep in localStorage for immediate access
            const submittedApps = JSON.parse(localStorage.getItem('submitted_applications') || '[]');
            submittedApps.push(newApp);
            localStorage.setItem('submitted_applications', JSON.stringify(submittedApps));
            
            window.dispatchEvent(new CustomEvent('newApplicationSubmitted', { detail: newApp }));

            toast({
              title: "Success",
              description: `Application ${serialNumber} submitted successfully!`,
              variant: "default",
              className: "bg-primary text-primary-foreground border-none"
            });

            setTimeout(() => {
              setLocation("/cms-portal/pending-applications");
            }, 1500);
          } catch (error: any) {
            toast({
              title: "Error",
              description: error.message || "Failed to submit application",
              variant: "destructive"
            });
            setIsLoading(false);
          }
        }}>
          
          {/* Auto Generate from NID Document */}
          <Card className="shadow-sm border-primary/20 bg-primary/5">
            <CardHeader>
              <CardTitle className="text-primary flex items-center gap-2">
                <Zap className="h-5 w-5" />
                অটো জেনারেট (Auto Generate from NID Document)
              </CardTitle>
              <CardDescription>আপনার NID কার্ডের তথ্য নিচের টেক্সট বক্সে কপি-পেস্ট করুন। আমরা স্বয়ংক্রিয়ভাবে তথ্য পূরণ করে দেব।</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label htmlFor="nid-paste" className="text-sm font-semibold mb-2 block">NID তথ্য এখানে পেস্ট করুন:</Label>
                <Textarea 
                  id="nid-paste"
                  placeholder="এখানে আপনার NID কার্ডের তথ্য পেস্ট করুন। উদাহরণ:&#10;Name (Bengali): মহিউদ্দিনামান&#10;Name (English): Mohiuddinaman&#10;Date of Birth: 1985-01-01&#10;..."
                  value={nidPasteText}
                  onChange={(e) => setNidPasteText(e.target.value)}
                  className="text-sm min-h-[150px]"
                  data-testid="textarea-nid-paste"
                />
                <p className="text-xs text-muted-foreground mt-2">তথ্য যেকোনো ফরম্যাটে পেস্ট করতে পারেন। সিস্টেম স্বয়ংক্রিয়ভাবে প্রয়োজনীয় তথ্য খুঁজে নেবে।</p>
              </div>
              <Button 
                type="button"
                onClick={handleAutoGenerate}
                className="w-full bg-primary hover:bg-primary/90 gap-2"
                data-testid="button-auto-generate"
              >
                <Zap className="h-4 w-4" />
                Auto Fill Current Information
              </Button>
            </CardContent>
          </Card>

          {/* Applicant Information */}
          <Card className="shadow-sm">
            <CardHeader>
              <CardTitle className="text-primary">Applicant Information</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="applicant-name" className="text-sm font-semibold">Applicant Name (আবেদনকারীর নাম) *</Label>
                  <p className="text-xs text-muted-foreground mb-2">আবেদনকারীর পূর্ণ নাম লিখুন</p>
                  <Input 
                    id="applicant-name"
                    placeholder="আবেদনকারীর পূর্ণ নাম লিখুন"
                    value={applicantName}
                    onChange={(e) => setApplicantName(e.target.value)}
                    className="text-sm"
                  />
                </div>
                <div>
                  <Label htmlFor="application-type" className="text-sm font-semibold">Type *</Label>
                  <p className="text-xs text-muted-foreground mb-2">আবেদনের ধরন নির্বাচন করুন</p>
                  <Input 
                    id="application-type"
                    placeholder="যেমন: Correction, New Issue, Re-issue"
                    value={applicationType}
                    onChange={(e) => setApplicationType(e.target.value)}
                    className="text-sm"
                  />
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Current Information */}
          <Card className="shadow-sm">
            <CardHeader>
              <CardTitle className="text-primary">Current Information (বর্তমান তথ্য)</CardTitle>
              <CardDescription>Existing NID information on record</CardDescription>
            </CardHeader>
            <CardContent className="space-y-5">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="curr-name-bn" className="text-xs font-semibold">Name (Bengali)</Label>
                  <p className="text-xs text-muted-foreground mb-1">বাংলায় নাম লিখুন</p>
                  <Input id="curr-name-bn" placeholder="বাংলায় নাম লিখুন" value={currNameBn} onChange={(e) => setCurrNameBn(e.target.value)} className="font-serif text-sm" data-testid="input-curr-name-bn" />
                </div>
                <div>
                  <Label htmlFor="curr-name-en" className="text-xs font-semibold">Name (English)</Label>
                  <p className="text-xs text-muted-foreground mb-1">Enter name in English</p>
                  <Input id="curr-name-en" placeholder="Enter name in English" value={currNameEn} onChange={(e) => setCurrNameEn(e.target.value)} className="text-sm" data-testid="input-curr-name-en" />
                </div>
                <div>
                  <Label htmlFor="curr-dob" className="text-xs font-semibold">Date of Birth</Label>
                  <p className="text-xs text-muted-foreground mb-1">dd/mm/yyyy</p>
                  <Input id="curr-dob" type="text" placeholder="dd/mm/yyyy" value={currDob} onChange={(e) => setCurrDob(e.target.value)} className="text-sm" data-testid="input-curr-dob" />
                </div>
                <div>
                  <Label htmlFor="curr-birth-reg" className="text-xs font-semibold">Birth Registration</Label>
                  <p className="text-xs text-muted-foreground mb-1">জন্ম নিবন্ধন নম্বর</p>
                  <Input id="curr-birth-reg" placeholder="জন্ম নিবন্ধন নম্বর" value={currBirthReg} onChange={(e) => setCurrBirthReg(e.target.value)} className="text-sm" data-testid="input-curr-birth-reg" />
                </div>
                <div>
                  <Label htmlFor="curr-blood" className="text-xs font-semibold">Blood Group</Label>
                  <p className="text-xs text-muted-foreground mb-1">রক্তের গ্রুপ (যেমন: A+, B+, O+)</p>
                  <Input id="curr-blood" placeholder="A+, B+, O+" value={currBlood} onChange={(e) => setCurrBlood(e.target.value)} className="text-sm" data-testid="input-curr-blood" />
                </div>
                <div>
                  <Label htmlFor="curr-father" className="text-xs font-semibold">Father's Name</Label>
                  <p className="text-xs text-muted-foreground mb-1">পিতার নাম</p>
                  <Input id="curr-father" placeholder="পিতার নাম" value={currFather} onChange={(e) => setCurrFather(e.target.value)} className="text-sm" data-testid="input-curr-father" />
                </div>
                <div>
                  <Label htmlFor="curr-father-nid" className="text-xs font-semibold">Father's NID</Label>
                  <p className="text-xs text-muted-foreground mb-1">পিতার জাতীয় পরিচয়পত্র নম্বর</p>
                  <Input id="curr-father-nid" placeholder="পিতার NID" value={currFatherNid} onChange={(e) => setCurrFatherNid(e.target.value)} className="text-sm" data-testid="input-curr-father-nid" />
                </div>
                <div>
                  <Label htmlFor="curr-mother" className="text-xs font-semibold">Mother's Name</Label>
                  <p className="text-xs text-muted-foreground mb-1">মাতার নাম</p>
                  <Input id="curr-mother" placeholder="মাতার নাম" value={currMother} onChange={(e) => setCurrMother(e.target.value)} className="text-sm" data-testid="input-curr-mother" />
                </div>
                <div>
                  <Label htmlFor="curr-mother-nid" className="text-xs font-semibold">Mother's NID</Label>
                  <p className="text-xs text-muted-foreground mb-1">মাতার জাতীয় পরিচয়পত্র নম্বর</p>
                  <Input id="curr-mother-nid" placeholder="মাতার NID" value={currMotherNid} onChange={(e) => setCurrMotherNid(e.target.value)} className="text-sm" data-testid="input-curr-mother-nid" />
                </div>
                <div>
                  <Label htmlFor="curr-mother-death-date" className="text-xs font-semibold">Mother's Death Date</Label>
                  <p className="text-xs text-muted-foreground mb-1">মাতার মৃত্যু তারিখ</p>
                  <Input id="curr-mother-death-date" type="text" placeholder="dd/mm/yyyy" value={currMotherDeathDate} onChange={(e) => setCurrMotherDeathDate(e.target.value)} className="text-sm" data-testid="input-curr-mother-death-date" />
                </div>
                <div>
                  <Label htmlFor="curr-father-death-date" className="text-xs font-semibold">Father's Death Date</Label>
                  <p className="text-xs text-muted-foreground mb-1">পিতার মৃত্যু তারিখ</p>
                  <Input id="curr-father-death-date" type="text" placeholder="dd/mm/yyyy" value={currFatherDeathDate} onChange={(e) => setCurrFatherDeathDate(e.target.value)} className="text-sm" data-testid="input-curr-father-death-date" />
                </div>
                <div>
                  <Label htmlFor="curr-distinguishing-mark" className="text-xs font-semibold">Distinguishing Mark (শনাক্তকারী চিহ্ন)</Label>
                  <p className="text-xs text-muted-foreground mb-1">দৃশ্যমান বৈশিষ্ট্য যেমন তিল, দাগ ইত্যাদি</p>
                  <Input id="curr-distinguishing-mark" placeholder="যেমন: তিল, দাগ, উপস্থিতি" value={currDistinguishingMark} onChange={(e) => setCurrDistinguishingMark(e.target.value)} className="text-sm" data-testid="input-curr-distinguishing-mark" />
                </div>
                <div>
                  <Label htmlFor="curr-marital" className="text-xs font-semibold">Marital Status</Label>
                  <p className="text-xs text-muted-foreground mb-1">বৈবাহিক অবস্থা</p>
                  <Input id="curr-marital" placeholder="বিবাহিত, অবিবাহিত" value={currMarital} onChange={(e) => setCurrMarital(e.target.value)} className="text-sm" data-testid="input-curr-marital" />
                </div>
                <div>
                  <Label htmlFor="curr-spouse" className="text-xs font-semibold">Spouse's Name</Label>
                  <p className="text-xs text-muted-foreground mb-1">স্বামী/স্ত্রীর নাম</p>
                  <Input id="curr-spouse" placeholder="স্বামী/স্ত্রীর নাম" value={currSpouse} onChange={(e) => setCurrSpouse(e.target.value)} className="text-sm" data-testid="input-curr-spouse" />
                </div>
                <div>
                  <Label htmlFor="curr-spouse-nid" className="text-xs font-semibold">Spouse's NID</Label>
                  <p className="text-xs text-muted-foreground mb-1">স্বামী/স্ত্রীর NID</p>
                  <Input id="curr-spouse-nid" placeholder="স্বামী/স্ত্রীর NID" value={currSpouseNid} onChange={(e) => setCurrSpouseNid(e.target.value)} className="text-sm" data-testid="input-curr-spouse-nid" />
                </div>
                <div>
                  <Label htmlFor="curr-education" className="text-xs font-semibold">Educational Qualifications</Label>
                  <p className="text-xs text-muted-foreground mb-1">শিক্ষাগত যোগ্যতা</p>
                  <Input id="curr-education" placeholder="শিক্ষাগত যোগ্যতা" value={currEducation} onChange={(e) => setCurrEducation(e.target.value)} className="text-sm" data-testid="input-curr-education" />
                </div>
                <div>
                  <Label htmlFor="curr-mobile" className="text-xs font-semibold">Mobile Number</Label>
                  <p className="text-xs text-muted-foreground mb-1">মোবাইল নম্বর</p>
                  <Input id="curr-mobile" placeholder="মোবাইল নম্বর" value={currMobile} onChange={(e) => setCurrMobile(e.target.value)} className="text-sm" data-testid="input-curr-mobile" />
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Requested Information */}
          <Card className="shadow-sm">
            <CardHeader>
              <CardTitle className="text-primary">Requested Information (চাহিত তথ্য)</CardTitle>
              <CardDescription>Corrected information as per supporting documents</CardDescription>
            </CardHeader>
            <CardContent className="space-y-5">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="req-name-bn" className="text-xs font-semibold">Name (Bengali)</Label>
                  <p className="text-xs text-muted-foreground mb-1">বাংলায় নাম লিখুন</p>
                  <Input id="req-name-bn" placeholder="বাংলায় নাম লিখুন" className="font-serif text-sm" value={reqNameBn} onChange={(e) => setReqNameBn(e.target.value)} data-testid="input-req-name-bn" />
                </div>
                <div>
                  <Label htmlFor="req-name-en" className="text-xs font-semibold">Name (English)</Label>
                  <p className="text-xs text-muted-foreground mb-1">Enter name in English</p>
                  <Input id="req-name-en" placeholder="Enter name in English" className="text-sm" value={reqNameEn} onChange={(e) => setReqNameEn(e.target.value)} data-testid="input-req-name-en" />
                </div>
                <div>
                  <Label htmlFor="req-dob" className="text-xs font-semibold">Date of Birth</Label>
                  <p className="text-xs text-muted-foreground mb-1">dd/mm/yyyy</p>
                  <Input id="req-dob" type="text" placeholder="dd/mm/yyyy" className="text-sm" value={reqDob} onChange={(e) => setReqDob(e.target.value)} data-testid="input-req-dob" />
                </div>
                <div>
                  <Label htmlFor="req-birth-reg" className="text-xs font-semibold">Birth Registration</Label>
                  <p className="text-xs text-muted-foreground mb-1">জন্ম নিবন্ধন নম্বর</p>
                  <Input id="req-birth-reg" placeholder="জন্ম নিবন্ধন নম্বর" className="text-sm" value={reqBirthReg} onChange={(e) => setReqBirthReg(e.target.value)} data-testid="input-req-birth-reg" />
                </div>
                <div>
                  <Label htmlFor="req-blood" className="text-xs font-semibold">Blood Group</Label>
                  <p className="text-xs text-muted-foreground mb-1">রক্তের গ্রুপ</p>
                  <Input id="req-blood" placeholder="A+, B+, O+" className="text-sm" value={reqBlood} onChange={(e) => setReqBlood(e.target.value)} data-testid="input-req-blood" />
                </div>
                <div>
                  <Label htmlFor="req-father" className="text-xs font-semibold">Father's Name</Label>
                  <p className="text-xs text-muted-foreground mb-1">পিতার নাম</p>
                  <Input id="req-father" placeholder="পিতার নাম" className="text-sm" value={reqFather} onChange={(e) => setReqFather(e.target.value)} data-testid="input-req-father" />
                </div>
                <div>
                  <Label htmlFor="req-father-nid" className="text-xs font-semibold">Father's NID</Label>
                  <p className="text-xs text-muted-foreground mb-1">পিতার NID</p>
                  <Input id="req-father-nid" placeholder="পিতার NID" className="text-sm" value={reqFatherNid} onChange={(e) => setReqFatherNid(e.target.value)} data-testid="input-req-father-nid" />
                </div>
                <div>
                  <Label htmlFor="req-mother" className="text-xs font-semibold">Mother's Name</Label>
                  <p className="text-xs text-muted-foreground mb-1">মাতার নাম</p>
                  <Input id="req-mother" placeholder="মাতার নাম" className="text-sm" value={reqMother} onChange={(e) => setReqMother(e.target.value)} data-testid="input-req-mother" />
                </div>
                <div>
                  <Label htmlFor="req-mother-nid" className="text-xs font-semibold">Mother's NID</Label>
                  <p className="text-xs text-muted-foreground mb-1">মাতার NID</p>
                  <Input id="req-mother-nid" placeholder="মাতার NID" className="text-sm" value={reqMotherNid} onChange={(e) => setReqMotherNid(e.target.value)} data-testid="input-req-mother-nid" />
                </div>
                <div>
                  <Label htmlFor="req-mother-death-date" className="text-xs font-semibold">Mother's Death Date</Label>
                  <p className="text-xs text-muted-foreground mb-1">মাতার মৃত্যু তারিখ</p>
                  <Input id="req-mother-death-date" type="text" placeholder="dd/mm/yyyy" value={reqMotherDeathDate} onChange={(e) => setReqMotherDeathDate(e.target.value)} className="text-sm" data-testid="input-req-mother-death-date" />
                </div>
                <div>
                  <Label htmlFor="req-father-death-date" className="text-xs font-semibold">Father's Death Date</Label>
                  <p className="text-xs text-muted-foreground mb-1">পিতার মৃত্যু তারিখ</p>
                  <Input id="req-father-death-date" type="text" placeholder="dd/mm/yyyy" value={reqFatherDeathDate} onChange={(e) => setReqFatherDeathDate(e.target.value)} className="text-sm" data-testid="input-req-father-death-date" />
                </div>
                <div>
                  <Label htmlFor="req-distinguishing-mark" className="text-xs font-semibold">Distinguishing Mark (শনাক্তকারী চিহ্ন)</Label>
                  <p className="text-xs text-muted-foreground mb-1">দৃশ্যমান বৈশিষ্ট্য যেমন তিল, দাগ ইত্যাদি</p>
                  <Input id="req-distinguishing-mark" placeholder="যেমন: তিল, দাগ, উপস্থিতি" className="text-sm" value={reqDistinguishingMark} onChange={(e) => setReqDistinguishingMark(e.target.value)} data-testid="input-req-distinguishing-mark" />
                </div>
                <div>
                  <Label htmlFor="req-marital" className="text-xs font-semibold">Marital Status</Label>
                  <p className="text-xs text-muted-foreground mb-1">বৈবাহিক অবস্থা</p>
                  <Input id="req-marital" placeholder="বিবাহিত, অবিবাহিত" className="text-sm" value={reqMarital} onChange={(e) => setReqMarital(e.target.value)} data-testid="input-req-marital" />
                </div>
                <div>
                  <Label htmlFor="req-spouse" className="text-xs font-semibold">Spouse's Name</Label>
                  <p className="text-xs text-muted-foreground mb-1">স্বামী/স্ত্রীর নাম</p>
                  <Input id="req-spouse" placeholder="স্বামী/স্ত্রীর নাম" className="text-sm" value={reqSpouse} onChange={(e) => setReqSpouse(e.target.value)} data-testid="input-req-spouse" />
                </div>
                <div>
                  <Label htmlFor="req-spouse-nid" className="text-xs font-semibold">Spouse's NID</Label>
                  <p className="text-xs text-muted-foreground mb-1">স্বামী/স্ত্রীর NID</p>
                  <Input id="req-spouse-nid" placeholder="স্বামী/স্ত্রীর NID" className="text-sm" value={reqSpouseNid} onChange={(e) => setReqSpouseNid(e.target.value)} data-testid="input-req-spouse-nid" />
                </div>
                <div>
                  <Label htmlFor="req-education" className="text-xs font-semibold">Educational Qualifications</Label>
                  <p className="text-xs text-muted-foreground mb-1">শিক্ষাগত যোগ্যতা</p>
                  <Input id="req-education" placeholder="শিক্ষাগত যোগ্যতা" className="text-sm" value={reqEducation} onChange={(e) => setReqEducation(e.target.value)} data-testid="input-req-education" />
                </div>
                <div>
                  <Label htmlFor="req-mobile" className="text-xs font-semibold">Mobile Number</Label>
                  <p className="text-xs text-muted-foreground mb-1">মোবাইল নম্বর</p>
                  <Input id="req-mobile" placeholder="মোবাইল নম্বর" className="text-sm" value={reqMobile} onChange={(e) => setReqMobile(e.target.value)} data-testid="input-req-mobile" />
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Document Attachments */}
          <Card className="shadow-sm">
            <CardHeader>
              <CardTitle className="text-primary">Document Attachments</CardTitle>
              <CardDescription>Upload required documents for verification</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {documentTypes.map((docType) => {
                  const files = uploadedFiles[docType] || [];
                  
                  return (
                    <div key={docType} className="p-4 border border-muted rounded-lg hover:bg-muted/30 transition-colors space-y-3">
                      <Label className="text-sm font-medium block">{docType}</Label>
                      <div className="space-y-2">
                        <input 
                          type="file" 
                          id={`file-${docType}`}
                          className="hidden"
                          accept=".pdf,.png,.jpg,.jpeg"
                          onChange={(e) => handleFileUpload(docType, e.target.files?.[0] || null)}
                          data-testid={`input-file-${docType}`}
                        />
                        <Button 
                          type="button"
                          variant="outline" 
                          size="sm" 
                          className="text-xs w-full gap-2"
                          onClick={() => document.getElementById(`file-${docType}`)?.click()}
                          data-testid={`button-upload-${docType}`}
                        >
                          <Upload className="h-3.5 w-3.5" />
                          Choose File
                        </Button>
                        {files.length > 0 ? (
                          <div className="space-y-1 bg-green-50 p-2 rounded border border-green-200">
                            {files.map((fileObj, idx) => (
                              <div key={idx} className="flex items-center justify-between text-xs">
                                <a href={fileObj.dataUrl} download={fileObj.file.name} className="text-green-700 hover:text-green-900 hover:underline truncate flex-1">
                                  {fileObj.file.name}
                                </a>
                                <button
                                  type="button"
                                  onClick={() => removeFile(docType, idx)}
                                  className="text-red-600 hover:text-red-800 ml-2 flex-shrink-0"
                                >
                                  ✕
                                </button>
                              </div>
                            ))}
                          </div>
                        ) : (
                          <p className="text-xs text-muted-foreground">No files chosen</p>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
              <div className="p-3 bg-blue-50 border border-blue-200 rounded-lg">
                <p className="text-xs text-blue-900">
                  <span className="font-semibold">Supported formats:</span> pdf, png, jpg, jpeg (Max 5MB)
                </p>
              </div>
            </CardContent>
          </Card>

          {/* Application Details */}
          <Card className="shadow-sm">
            <CardHeader>
              <CardTitle className="text-primary">Application Details</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="app-source" className="text-xs font-semibold">Source:</Label>
                  <Input 
                    id="app-source"
                    value={appSource}
                    onChange={(e) => setAppSource(e.target.value)}
                    className="text-sm mt-1"
                  />
                </div>
                <div>
                  <Label htmlFor="serial-number" className="text-xs font-semibold">Serial number:</Label>
                  <Input 
                    id="serial-number"
                    value={serialNumber}
                    onChange={(e) => setSerialNumber(e.target.value)}
                    className="text-sm mt-1"
                  />
                </div>
                <div>
                  <Label htmlFor="applied-date" className="text-xs font-semibold">Applied Date:</Label>
                  <Input 
                    id="applied-date"
                    type="text"
                    placeholder="dd/mm/yyyy"
                    value={appliedDate}
                    onChange={(e) => setAppliedDate(e.target.value)}
                    className="text-sm mt-1"
                  />
                </div>
                <div>
                  <Label htmlFor="delivery-type" className="text-xs font-semibold">Delivery Type:</Label>
                  <Input 
                    id="delivery-type"
                    value={deliveryType}
                    onChange={(e) => setDeliveryType(e.target.value)}
                    className="text-sm mt-1"
                  />
                </div>
                <div>
                  <Label htmlFor="nid-field" className="text-xs font-semibold">NID:</Label>
                  <Input 
                    id="nid-field"
                    value={nid}
                    onChange={(e) => setNid(e.target.value)}
                    className="text-sm mt-1"
                  />
                </div>
                <div>
                  <Label htmlFor="contact-no" className="text-xs font-semibold">Application's Contact No.:</Label>
                  <Input 
                    id="contact-no"
                    value={contactNo}
                    onChange={(e) => setContactNo(e.target.value)}
                    className="text-sm mt-1"
                  />
                </div>
              </div>

              <Separator />

              <div className="space-y-3">
                <h4 className="font-semibold text-sm">Card Info</h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="create-by" className="text-xs font-semibold">Create By:</Label>
                    <Input 
                      id="create-by"
                      value={createBy}
                      onChange={(e) => setCreateBy(e.target.value)}
                      className="text-sm mt-1"
                    />
                  </div>
                  <div>
                    <Label htmlFor="issue-type" className="text-xs font-semibold">Issue Type:</Label>
                    <Input 
                      id="issue-type"
                      value={issueType}
                      onChange={(e) => setIssueType(e.target.value)}
                      className="text-sm mt-1"
                    />
                  </div>
                  <div>
                    <Label htmlFor="reason-field" className="text-xs font-semibold">Reason:</Label>
                    <Input 
                      id="reason-field"
                      value={reason}
                      onChange={(e) => setReason(e.target.value)}
                      className="text-sm mt-1"
                    />
                  </div>
                  <div>
                    <Label htmlFor="expected-delivery" className="text-xs font-semibold">Expected Delivery:</Label>
                    <Input 
                      id="expected-delivery"
                      type="text"
                      placeholder="dd/mm/yyyy"
                      value={expectedDelivery}
                      onChange={(e) => setExpectedDelivery(e.target.value)}
                      className="text-sm mt-1"
                    />
                  </div>
                  <div>
                    <Label htmlFor="status-field" className="text-xs font-semibold">Status:</Label>
                    <Input 
                      id="status-field"
                      value={status}
                      onChange={(e) => setStatus(e.target.value)}
                      className="text-sm mt-1"
                    />
                  </div>
                  <div>
                    <Label htmlFor="category-field" className="text-xs font-semibold">Category:</Label>
                    <Input 
                      id="category-field"
                      value={category}
                      onChange={(e) => setCategory(e.target.value)}
                      className="text-sm mt-1"
                    />
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Transaction Details */}
          <Card className="shadow-sm">
            <CardHeader>
              <CardTitle className="text-primary">Transaction Details</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="transaction-id" className="text-xs font-semibold">Transaction ID:</Label>
                  <Input 
                    id="transaction-id"
                    value={transactionId}
                    onChange={(e) => setTransactionId(e.target.value)}
                    className="text-sm mt-1"
                  />
                </div>
                <div>
                  <Label htmlFor="bank-field" className="text-xs font-semibold">Bank:</Label>
                  <Input 
                    id="bank-field"
                    value={bank}
                    onChange={(e) => setBank(e.target.value)}
                    className="text-sm mt-1"
                  />
                </div>
                <div>
                  <Label htmlFor="payment-mode" className="text-xs font-semibold">Payment Mode:</Label>
                  <Input 
                    id="payment-mode"
                    value={paymentMode}
                    onChange={(e) => setPaymentMode(e.target.value)}
                    className="text-sm mt-1"
                  />
                </div>
                <div>
                  <Label htmlFor="amount-field" className="text-xs font-semibold">Amount (TK):</Label>
                  <Input 
                    id="amount-field"
                    value={amount}
                    onChange={(e) => setAmount(e.target.value)}
                    className="text-sm mt-1"
                  />
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Submit Button */}
          <div className="flex items-center justify-end gap-4 sticky bottom-4 bg-background/80 backdrop-blur-sm p-4 border rounded-lg shadow-lg">
            <Button variant="outline" type="button" disabled={isLoading}>Save Draft</Button>
            <Button type="submit" disabled={isLoading} className="bg-primary text-primary-foreground hover:bg-primary/90 min-w-[150px]">
              {isLoading ? "Submitting..." : "Submit Application"}
            </Button>
          </div>
        </form>
      </div>
    </PortalLayout>
  );
}
