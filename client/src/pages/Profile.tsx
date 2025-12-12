import PortalLayout from "@/components/PortalLayout";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Separator } from "@/components/ui/separator";
import { Badge } from "@/components/ui/badge";
import { useState, useEffect, useRef } from "react";
import { toast } from "sonner";
import { Upload } from "lucide-react";
import { useProfile } from "@/hooks/useProfile";

export default function Profile() {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [userName, setUserName] = useState("");
  const [avatarImage, setAvatarImage] = useState<string>("");
  const { profile, updateProfile, loading } = useProfile("NID-ADMIN-001");
  
  const [profileData, setProfileData] = useState({
    firstName: "প্রশাসক",
    lastName: "ব্যবহারকারী",
    email: "admin@nidw.gov.bd",
    phone: "+880 1700-000000",
    designation: "প্রধান যাচাইকরণ অফিসার",
    employeeId: "NID-ADMIN-001",
    department: "প্রশাসন",
    role: "সিস্টেম প্রশাসক",
  });

  useEffect(() => {
    const user = localStorage.getItem("auth_user");
    if (user) {
      setUserName(user);
    }

    // Load from Supabase via hook or localStorage
    if (profile) {
      setProfileData(profile);
      if (profile.avatarImage) {
        setAvatarImage(profile.avatarImage);
      }
    } else {
      const savedProfile = localStorage.getItem("adminProfile");
      if (savedProfile) {
        try {
          const parsed = JSON.parse(savedProfile);
          setProfileData(parsed);
          if (parsed.avatarImage) {
            setAvatarImage(parsed.avatarImage);
          }
        } catch (e) {
          console.log("Could not parse saved profile");
        }
      }
    }
  }, [profile]);

  const handleAvatarUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      toast.error("শুধুমাত্র ছবি ফাইল আপলোড করুন");
      return;
    }

    const reader = new FileReader();
    reader.onload = (event) => {
      const result = event.target?.result as string;
      setAvatarImage(result);
      toast.success("প্রোফাইল ছবি সফলভাবে আপলোড হয়েছে");
    };
    reader.readAsDataURL(file);
  };

  const handleSave = async () => {
    // Save profile data to Supabase and localStorage with avatar
    const dataToSave = {
      ...profileData,
      avatarImage: avatarImage
    };
    localStorage.setItem("adminProfile", JSON.stringify(dataToSave));
    
    // Try to update Supabase
    const result = await updateProfile(dataToSave);
    
    if (result.success) {
      toast.success(`${profileData.firstName} ${profileData.lastName} এর প্রোফাইল সফলভাবে সংরক্ষিত হয়েছে`);
    } else {
      toast.success(`${profileData.firstName} ${profileData.lastName} এর প্রোফাইল স্থানীয়ভাবে সংরক্ষিত হয়েছে`);
    }
  };

  const getInitials = (firstName: string, lastName: string) => {
    return (firstName.charAt(0) + lastName.charAt(0)).toUpperCase();
  };

  return (
    <PortalLayout>
      <div className="max-w-4xl mx-auto space-y-6">
        <div className="flex items-center justify-between">
          <h1 className="text-2xl font-bold tracking-tight">ব্যবহারকারী প্রোফাইল</h1>
          <Button variant="outline">প্রোফাইল সম্পাদনা করুন</Button>
        </div>

        {/* Details Form */}
        <Card className="shadow-sm">
          <div className="relative group mb-6 mt-6 flex justify-center">
            <Avatar className="h-32 w-32">
              {avatarImage ? (
                <AvatarImage src={avatarImage} />
              ) : (
                <AvatarFallback className="text-3xl font-bold bg-gradient-to-br from-blue-500 to-blue-600 text-white">
                  {getInitials(profileData.firstName, profileData.lastName)}
                </AvatarFallback>
              )}
            </Avatar>
            <button
              onClick={() => fileInputRef.current?.click()}
              className="absolute inset-0 flex items-center justify-center bg-black/50 rounded-full opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer"
            >
              <Upload className="h-8 w-8 text-white" />
            </button>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={handleAvatarUpload}
              className="hidden"
            />
          </div>
        <CardHeader>
              <CardTitle>ব্যক্তিগত তথ্য</CardTitle>
              <CardDescription>আপনার অফিসিয়াল প্রোফাইলের বিবরণ সম্পাদনা করুন</CardDescription>
            </CardHeader>
        <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="firstName">প্রথম নাম</Label>
                  <Input 
                    id="firstName" 
                    value={profileData.firstName}
                    onChange={(e) => setProfileData({...profileData, firstName: e.target.value})}
                    placeholder="প্রথম নাম লিখুন"
                    className="cursor-text"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="lastName">শেষ নাম</Label>
                  <Input 
                    id="lastName" 
                    value={profileData.lastName}
                    onChange={(e) => setProfileData({...profileData, lastName: e.target.value})}
                    placeholder="শেষ নাম লিখুন"
                    className="cursor-text"
                  />
                </div>
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="email">অফিসিয়াল ইমেল</Label>
                <Input 
                  id="email" 
                  type="email" 
                  value={profileData.email}
                  onChange={(e) => setProfileData({...profileData, email: e.target.value})}
                  placeholder="ইমেল লিখুন"
                  className="cursor-text"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="phone">ফোন নম্বর</Label>
                <Input 
                  id="phone" 
                  value={profileData.phone}
                  onChange={(e) => setProfileData({...profileData, phone: e.target.value})}
                  placeholder="ফোন নম্বর লিখুন"
                  className="cursor-text"
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="designation">পদবি</Label>
                  <Input 
                    id="designation" 
                    value={profileData.designation}
                    onChange={(e) => setProfileData({...profileData, designation: e.target.value})}
                    placeholder="পদবি পরিবর্তন করুন"
                    className="cursor-text"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="employeeId">কর্মচারী আইডি</Label>
                  <Input 
                    id="employeeId" 
                    value={profileData.employeeId}
                    onChange={(e) => setProfileData({...profileData, employeeId: e.target.value})}
                    placeholder="কর্মচারী আইডি পরিবর্তন করুন"
                    className="cursor-text"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="department">বিভাগ</Label>
                <Input 
                  id="department" 
                  value={profileData.department}
                  onChange={(e) => setProfileData({...profileData, department: e.target.value})}
                  placeholder="বিভাগ পরিবর্তন করুন"
                  className="cursor-text"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="role">ভূমিকা</Label>
                <Input 
                  id="role" 
                  value={profileData.role}
                  onChange={(e) => setProfileData({...profileData, role: e.target.value})}
                  placeholder="ভূমিকা পরিবর্তন করুন"
                  className="cursor-text"
                />
              </div>

              <div className="pt-4 flex justify-end gap-3">
                <Button variant="outline">বাতিল করুন</Button>
                <Button onClick={handleSave}>পরিবর্তন সংরক্ষণ করুন</Button>
              </div>
            </CardContent>
        </Card>
      </div>
    </PortalLayout>
  );
}
