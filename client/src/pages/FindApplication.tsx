import PortalLayout from "@/components/PortalLayout";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { 
  Search, 
  Filter, 
  FileText,
  Calendar,
  MapPin,
  Phone,
  Eye,
  MoreHorizontal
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

export default function FindApplication() {
  const [searchResults, setSearchResults] = useState<any[]>([]);
  const [showResults, setShowResults] = useState(false);

  const mockApps = [
    { id: "NIDCA21609585", name: "Md. Rahat Ahmed", type: "New Issue", date: "12 Nov 2024", status: "Processing", mobile: "01711-XXXXXX" },
    { id: "NIDCA21609586", name: "Nasreen Sultana", type: "Correction", date: "12 Nov 2024", status: "Verified", mobile: "01819-XXXXXX" },
    { id: "NIDCA21609587", name: "Karim Uddin", type: "Re-issue", date: "11 Nov 2024", status: "Pending", mobile: "01912-XXXXXX" },
  ];

  const handleSearch = () => {
    const results = mockApps.map(app => {
      const approvalStatus = localStorage.getItem(`app_status_${app.id}`);
      return {
        ...app,
        status: approvalStatus || app.status
      };
    });
    setSearchResults(results);
    setShowResults(true);
  };

  useEffect(() => {
    const handleApplicationStatusChanged = () => {
      if (showResults) {
        handleSearch();
      }
    };

    window.addEventListener('applicationStatusChanged', handleApplicationStatusChanged);

    return () => {
      window.removeEventListener('applicationStatusChanged', handleApplicationStatusChanged);
    };
  }, [showResults]);
  return (
    <PortalLayout>
      <div className="max-w-4xl mx-auto space-y-8">
        <div className="text-center space-y-2">
          <h1 className="text-3xl font-bold tracking-tight text-foreground">Find Application</h1>
          <p className="text-muted-foreground">Search for NID applications using various criteria.</p>
        </div>

        <Card className="shadow-md border-primary/10">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Search className="h-5 w-5 text-primary" />
              Search Criteria
            </CardTitle>
            <CardDescription>Enter at least one field to search</CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <Label htmlFor="app-id">Application ID / NID Number</Label>
                <div className="relative">
                  <FileText className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                  <Input id="app-id" placeholder="e.g. NIDCA21609585" className="pl-9" />
                </div>
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="phone">Mobile Number</Label>
                <div className="relative">
                  <Phone className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                  <Input id="phone" placeholder="e.g. 01711XXXXXX" className="pl-9" />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="dob">Date of Birth</Label>
                <div className="relative">
                  <Calendar className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                  <Input id="dob" type="date" className="pl-9" />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="district">District</Label>
                <Select>
                  <SelectTrigger id="district" className="pl-9 relative">
                    <MapPin className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                    <SelectValue placeholder="Select District" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="dhaka">Dhaka</SelectItem>
                    <SelectItem value="chittagong">Chittagong</SelectItem>
                    <SelectItem value="rajshahi">Rajshahi</SelectItem>
                    <SelectItem value="khulna">Khulna</SelectItem>
                    <SelectItem value="barisal">Barisal</SelectItem>
                    <SelectItem value="sylhet">Sylhet</SelectItem>
                    <SelectItem value="rangpur">Rangpur</SelectItem>
                    <SelectItem value="mymensingh">Mymensingh</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="flex items-center justify-end gap-3 pt-2">
              <Button variant="outline" className="gap-2">
                <Filter className="h-4 w-4" />
                Advanced Filters
              </Button>
              <Button className="bg-primary hover:bg-primary/90 gap-2 min-w-[120px]" onClick={handleSearch}>
                <Search className="h-4 w-4" />
                Search
              </Button>
            </div>
          </CardContent>
        </Card>

        {showResults ? (
          <Card className="shadow-md">
            <CardHeader className="bg-muted/30">
              <CardTitle className="flex items-center gap-2">
                <FileText className="h-5 w-5 text-primary" />
                Search Results ({searchResults.length})
              </CardTitle>
            </CardHeader>
            <CardContent className="pt-6">
              <div className="rounded-md border overflow-hidden">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>App ID</TableHead>
                      <TableHead>Applicant Name</TableHead>
                      <TableHead className="hidden md:table-cell">Type</TableHead>
                      <TableHead>Date</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {searchResults.map((app) => (
                      <TableRow key={app.id} className={app.status === "Approved" ? "bg-green-50/40" : app.status === "Rejected" ? "bg-red-50/40" : ""}>
                        <TableCell className="font-medium">
                          <div className="flex items-center gap-2">
                            <FileText className="h-4 w-4 text-muted-foreground" />
                            {app.id}
                          </div>
                        </TableCell>
                        <TableCell className="font-medium">{app.name}</TableCell>
                        <TableCell className="hidden md:table-cell text-sm">{app.type}</TableCell>
                        <TableCell className="text-sm text-muted-foreground">{app.date}</TableCell>
                        <TableCell>
                          <Badge className={
                            app.status === "Processing" ? "bg-blue-100 text-blue-700 hover:bg-blue-100" :
                            app.status === "Verified" ? "bg-purple-100 text-purple-700 hover:bg-purple-100" :
                            app.status === "Pending" ? "bg-yellow-100 text-yellow-700 hover:bg-yellow-100" :
                            app.status === "Completed" ? "bg-green-100 text-green-700 hover:bg-green-100" :
                            app.status === "Approved" ? "bg-green-600 text-white hover:bg-green-600" :
                            app.status === "Rejected" ? "bg-red-600 text-white hover:bg-red-600" :
                            "bg-red-100 text-red-700 hover:bg-red-100"
                          }>
                            {app.status}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-right">
                          <div className="flex justify-end gap-2">
                            <Link href={`/cms-portal/application-detail/${app.id}`}>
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
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-4">
            <h3 className="text-lg font-semibold text-muted-foreground">Recent Searches</h3>
            <div className="flex flex-wrap gap-2">
              <div className="bg-muted/50 hover:bg-muted px-3 py-1.5 rounded-full text-sm text-muted-foreground cursor-pointer border transition-colors flex items-center gap-2">
                <Search className="h-3 w-3" /> NIDCA21609585
              </div>
              <div className="bg-muted/50 hover:bg-muted px-3 py-1.5 rounded-full text-sm text-muted-foreground cursor-pointer border transition-colors flex items-center gap-2">
                <Search className="h-3 w-3" /> 01711556677
              </div>
              <div className="bg-muted/50 hover:bg-muted px-3 py-1.5 rounded-full text-sm text-muted-foreground cursor-pointer border transition-colors flex items-center gap-2">
                <Search className="h-3 w-3" /> Rahim Uddin
              </div>
            </div>
          </div>
        )}
      </div>
    </PortalLayout>
  );
}
