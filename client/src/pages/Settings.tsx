import PortalLayout from "@/components/PortalLayout";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Separator } from "@/components/ui/separator";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useState, useRef, useEffect } from "react";
import { toast } from "sonner";
import { Trash2, Plus, Upload } from "lucide-react";
import { useProfile } from "@/hooks/useProfile";
import { useUsers } from "@/hooks/useUsers";

interface User {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  designation: string;
  department: string;
  status: "সক্রিয়" | "নিষ্ক্রিয়";
}

export default function Settings() {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [avatarImage, setAvatarImage] = useState<string>("");
  const { profile, updateProfile } = useProfile("NID-ADMIN-001");
  const { users, addUser, deleteUser } = useUsers();

  const [formData, setFormData] = useState({
    firstName: "অ্যাডমিন",
    lastName: "ব্যবহারকারী",
    email: "admin.user@nidw.gov.bd",
    phone: "+880 1555-555555",
    designation: "সিনিয়র যাচাইকরণ অফিসার",
    department: "ঢাকা উত্তর",
    employeeId: "NID-OFF-042",
  });

  // Load saved profile data from Supabase or localStorage
  useEffect(() => {
    if (profile) {
      setFormData(prev => ({
        ...prev,
        firstName: profile.firstName || prev.firstName,
        lastName: profile.lastName || prev.lastName,
        email: profile.email || prev.email,
        phone: profile.phone || prev.phone,
        designation: profile.designation || prev.designation,
        department: profile.department || prev.department,
        employeeId: profile.employeeId || prev.employeeId,
      }));
      if (profile.avatarImage) {
        setAvatarImage(profile.avatarImage);
      }
    } else {
      const savedProfile = localStorage.getItem("adminProfile");
      if (savedProfile) {
        try {
          const parsed = JSON.parse(savedProfile);
          setFormData(prev => ({
            ...prev,
            firstName: parsed.firstName || prev.firstName,
            lastName: parsed.lastName || prev.lastName,
            email: parsed.email || prev.email,
            phone: parsed.phone || prev.phone,
            designation: parsed.designation || prev.designation,
            department: parsed.department || prev.department,
            employeeId: parsed.employeeId || prev.employeeId,
          }));
          if (parsed.avatarImage) {
            setAvatarImage(parsed.avatarImage);
          }
        } catch (e) {
          console.log("Could not load saved profile");
        }
      }
    }
  }, [profile]);

  // New User Creation State
  const [newUserForm, setNewUserForm] = useState({
    firstName: "",
    lastName: "",
    email: "",
    phone: "",
    designation: "",
    department: "",
  });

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


  const handleChange = (field: string, value: string) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const handleNewUserChange = (field: string, value: string) => {
    setNewUserForm(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const handleCreateUser = async () => {
    if (!newUserForm.firstName || !newUserForm.lastName || !newUserForm.email || !newUserForm.phone || !newUserForm.designation || !newUserForm.department) {
      toast.error("সমস্ত ক্ষেত্র পূরণ করুন");
      return;
    }

    const newUser: User = {
      id: Date.now().toString(),
      ...newUserForm,
      status: "সক্রিয়",
    };

    await addUser(newUser);
    setNewUserForm({
      firstName: "",
      lastName: "",
      email: "",
      phone: "",
      designation: "",
      department: "",
    });
    toast.success(`${newUser.firstName} ${newUser.lastName} সফলভাবে যোগ করা হয়েছে`);
  };

  const handleDeleteUser = async (id: string) => {
    const user = users.find(u => u.id === id);
    await deleteUser(id);
    if (user) {
      toast.success(`${user.firstName} ${user.lastName} মুছে দেওয়া হয়েছে`);
    }
  };

  const handleSave = async () => {
    // Save profile data to Supabase and localStorage
    const dataToSave = {
      ...formData,
      avatarImage: avatarImage,
    };
    localStorage.setItem("adminProfile", JSON.stringify(dataToSave));
    
    const result = await updateProfile(dataToSave);
    
    if (result.success) {
      toast.success(`${formData.firstName} ${formData.lastName} এর প্রোফাইল সফলভাবে আপডেট হয়েছে`);
    } else {
      toast.success(`${formData.firstName} ${formData.lastName} এর প্রোফাইল স্থানীয়ভাবে আপডেট হয়েছে`);
    }
  };

  return (
    <PortalLayout>
      <div className="max-w-5xl mx-auto space-y-6">
        {/* Header */}
        <div>
          <h1 className="text-3xl font-bold tracking-tight">সেটিংস</h1>
          <p className="text-muted-foreground mt-2">আপনার অ্যাকাউন্ট এবং পছন্দগুলি পরিচালনা করুন</p>
        </div>

        <Tabs defaultValue="profile" className="w-full">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="profile">প্রোফাইল</TabsTrigger>
            <TabsTrigger value="users">ব্যবহারকারী ব্যবস্থাপনা</TabsTrigger>
            <TabsTrigger value="security">নিরাপত্তা</TabsTrigger>
            <TabsTrigger value="preferences">পছন্দ</TabsTrigger>
          </TabsList>

          {/* Profile Tab */}
          <TabsContent value="profile" className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {/* Profile Card */}
              <Card className="md:col-span-1">
                <CardContent className="pt-6 flex flex-col items-center text-center space-y-4">
                  <div className="relative group">
                    <Avatar className="h-24 w-24">
                      {avatarImage ? (
                        <AvatarImage src={avatarImage} />
                      ) : (
                        <>
                          <AvatarImage src="https://github.com/shadcn.png" />
                          <AvatarFallback className="text-xl">AD</AvatarFallback>
                        </>
                      )}
                    </Avatar>
                    <button
                      onClick={() => fileInputRef.current?.click()}
                      className="absolute inset-0 flex items-center justify-center bg-black/50 rounded-full opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer"
                    >
                      <Upload className="h-5 w-5 text-white" />
                    </button>
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept="image/*"
                      onChange={handleAvatarUpload}
                      className="hidden"
                    />
                  </div>
                  <Button
                    onClick={() => fileInputRef.current?.click()}
                    variant="outline"
                    size="sm"
                    className="gap-2"
                  >
                    <Upload className="h-4 w-4" />
                    ছবি আপলোড করুন
                  </Button>
                  <div>
                    <h2 className="text-xl font-bold">{formData.firstName} {formData.lastName}</h2>
                    <p className="text-sm text-muted-foreground">{formData.designation}</p>
                  </div>
                  <Badge className="bg-primary/10 text-primary hover:bg-primary/20 border-0">
                    সক্রিয় অবস্থা
                  </Badge>
                  <Separator />
                  <div className="w-full space-y-2 text-left text-sm">
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">কর্মচারী আইডি</span>
                      <span className="font-medium">{formData.employeeId}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">বিভাগ</span>
                      <span className="font-medium">{formData.department}</span>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Personal Information Form */}
              <Card className="md:col-span-2">
                <CardHeader>
                  <CardTitle>ব্যক্তিগত তথ্য</CardTitle>
                  <CardDescription>আপনার অফিসিয়াল প্রোফাইলের বিবরণ আপডেট করুন</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="firstName">প্রথম নাম</Label>
                      <Input 
                        id="firstName" 
                        value={formData.firstName}
                        onChange={(e) => handleChange('firstName', e.target.value)}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="lastName">শেষ নাম</Label>
                      <Input 
                        id="lastName" 
                        value={formData.lastName}
                        onChange={(e) => handleChange('lastName', e.target.value)}
                      />
                    </div>
                  </div>
                  
                  <div className="space-y-2">
                    <Label htmlFor="email">অফিসিয়াল ইমেল</Label>
                    <Input 
                      id="email" 
                      type="email" 
                      value={formData.email}
                      onChange={(e) => handleChange('email', e.target.value)}
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="phone">ফোন নম্বর</Label>
                    <Input 
                      id="phone" 
                      value={formData.phone}
                      onChange={(e) => handleChange('phone', e.target.value)}
                    />
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="designation">পদবি</Label>
                      <Input 
                        id="designation" 
                        value={formData.designation}
                        onChange={(e) => handleChange('designation', e.target.value)}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="employeeId">কর্মচারী আইডি</Label>
                      <Input 
                        id="employeeId" 
                        value={formData.employeeId}
                        onChange={(e) => handleChange('employeeId', e.target.value)}
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="department">বিভাগ</Label>
                    <Input 
                      id="department" 
                      value={formData.department}
                      onChange={(e) => handleChange('department', e.target.value)}
                    />
                  </div>

                  <div className="pt-4 flex justify-end gap-3">
                    <Button variant="outline">বাতিল করুন</Button>
                    <Button onClick={handleSave}>পরিবর্তন সংরক্ষণ করুন</Button>
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          {/* User Management Tab */}
          <TabsContent value="users" className="space-y-6">
            {/* Create New User Form */}
            <Card>
              <CardHeader>
                <CardTitle>নতুন ব্যবহারকারী তৈরি করুন</CardTitle>
                <CardDescription>সিস্টেমে একজন নতুন ব্যবহারকারী যোগ করুন</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="newFirstName">প্রথম নাম</Label>
                    <Input 
                      id="newFirstName"
                      placeholder="প্রথম নাম লিখুন"
                      value={newUserForm.firstName}
                      onChange={(e) => handleNewUserChange('firstName', e.target.value)}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="newLastName">শেষ নাম</Label>
                    <Input 
                      id="newLastName"
                      placeholder="শেষ নাম লিখুন"
                      value={newUserForm.lastName}
                      onChange={(e) => handleNewUserChange('lastName', e.target.value)}
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="newEmail">ইমেল</Label>
                  <Input 
                    id="newEmail"
                    type="email"
                    placeholder="ইমেল ঠিকানা লিখুন"
                    value={newUserForm.email}
                    onChange={(e) => handleNewUserChange('email', e.target.value)}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="newPhone">ফোন নম্বর</Label>
                  <Input 
                    id="newPhone"
                    placeholder="+880 17XXXXXXXXX"
                    value={newUserForm.phone}
                    onChange={(e) => handleNewUserChange('phone', e.target.value)}
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="newDesignation">পদবি</Label>
                    <Input 
                      id="newDesignation"
                      placeholder="পদবি লিখুন"
                      value={newUserForm.designation}
                      onChange={(e) => handleNewUserChange('designation', e.target.value)}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="newDepartment">বিভাগ</Label>
                    <Input 
                      id="newDepartment"
                      placeholder="বিভাগ লিখুন"
                      value={newUserForm.department}
                      onChange={(e) => handleNewUserChange('department', e.target.value)}
                    />
                  </div>
                </div>

                <div className="pt-4 flex justify-end gap-3">
                  <Button variant="outline">বাতিল করুন</Button>
                  <Button onClick={handleCreateUser} className="gap-2">
                    <Plus className="h-4 w-4" />
                    নতুন ব্যবহারকারী তৈরি করুন
                  </Button>
                </div>
              </CardContent>
            </Card>

            {/* Users List Table */}
            <Card>
              <CardHeader>
                <CardTitle>সমস্ত ব্যবহারকারী</CardTitle>
                <CardDescription>মোট {users.length} জন ব্যবহারকারী রয়েছে</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead className="border-b">
                      <tr className="bg-muted/50">
                        <th className="text-left px-4 py-3 font-medium">নাম</th>
                        <th className="text-left px-4 py-3 font-medium">ইমেল</th>
                        <th className="text-left px-4 py-3 font-medium">ফোন</th>
                        <th className="text-left px-4 py-3 font-medium">পদবি</th>
                        <th className="text-left px-4 py-3 font-medium">বিভাগ</th>
                        <th className="text-left px-4 py-3 font-medium">অবস্থা</th>
                        <th className="text-center px-4 py-3 font-medium">পদক্ষেপ</th>
                      </tr>
                    </thead>
                    <tbody>
                      {users.map((user) => (
                        <tr key={user.id} className="border-b hover:bg-muted/50 transition-colors">
                          <td className="px-4 py-3 font-medium">{user.firstName} {user.lastName}</td>
                          <td className="px-4 py-3 text-muted-foreground">{user.email}</td>
                          <td className="px-4 py-3 text-muted-foreground">{user.phone}</td>
                          <td className="px-4 py-3">{user.designation}</td>
                          <td className="px-4 py-3">{user.department}</td>
                          <td className="px-4 py-3">
                            <Badge className={user.status === "সক্রিয়" ? "bg-green-100 text-green-800" : "bg-gray-100 text-gray-800"}>
                              {user.status}
                            </Badge>
                          </td>
                          <td className="px-4 py-3 text-center">
                            <Button 
                              variant="ghost" 
                              size="sm"
                              onClick={() => handleDeleteUser(user.id)}
                              className="text-destructive hover:text-destructive hover:bg-destructive/10"
                            >
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Security Tab */}
          <TabsContent value="security" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>পাসওয়ার্ড এবং নিরাপত্তা</CardTitle>
                <CardDescription>আপনার অ্যাকাউন্টের নিরাপত্তা বজায় রাখুন</CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="currentPassword">বর্তমান পাসওয়ার্ড</Label>
                    <Input id="currentPassword" type="password" placeholder="••••••••" />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="newPassword">নতুন পাসওয়ার্ড</Label>
                    <Input id="newPassword" type="password" placeholder="••••••••" />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="confirmPassword">পাসওয়ার্ড নিশ্চিত করুন</Label>
                    <Input id="confirmPassword" type="password" placeholder="••••••••" />
                  </div>
                </div>

                <Separator />

                <div>
                  <h3 className="text-sm font-medium mb-4">দুই-ফ্যাক্টর প্রমাণীকরণ</h3>
                  <div className="flex items-center justify-between p-3 border rounded-md bg-muted/50">
                    <div>
                      <p className="text-sm font-medium">দুই-ফ্যাক্টর প্রমাণীকরণ</p>
                      <p className="text-xs text-muted-foreground">আপনার অ্যাকাউন্টে একটি অতিরিক্ত নিরাপত্তা স্তর যোগ করুন</p>
                    </div>
                    <Button variant="outline">সক্ষম করুন</Button>
                  </div>
                </div>

                <div className="pt-4 flex justify-end">
                  <Button>পাসওয়ার্ড পরিবর্তন করুন</Button>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Preferences Tab */}
          <TabsContent value="preferences" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>সিস্টেম পছন্দ</CardTitle>
                <CardDescription>আপনার অ্যাপ্লিকেশন সেটিংস কাস্টমাইজ করুন</CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="space-y-4">
                  <div>
                    <h3 className="text-sm font-medium mb-3">ভাষা পছন্দ</h3>
                    <div className="flex items-center gap-2">
                      <Badge variant="outline" className="cursor-pointer bg-primary text-primary-foreground">বাংলা</Badge>
                      <Badge variant="outline" className="cursor-pointer">English</Badge>
                    </div>
                  </div>

                  <Separator />

                  <div>
                    <h3 className="text-sm font-medium mb-3">বিজ্ঞপ্তি সেটিংস</h3>
                    <div className="space-y-2">
                      <div className="flex items-center justify-between p-3 border rounded-md">
                        <span className="text-sm">ইমেল বিজ্ঞপ্তি</span>
                        <input type="checkbox" defaultChecked className="w-4 h-4" />
                      </div>
                      <div className="flex items-center justify-between p-3 border rounded-md">
                        <span className="text-sm">এসএমএস সতর্কতা</span>
                        <input type="checkbox" defaultChecked className="w-4 h-4" />
                      </div>
                      <div className="flex items-center justify-between p-3 border rounded-md">
                        <span className="text-sm">সিস্টেম আপডেট</span>
                        <input type="checkbox" className="w-4 h-4" />
                      </div>
                    </div>
                  </div>
                </div>

                <div className="pt-4 flex justify-end">
                  <Button onClick={handleSave}>পছন্দ সংরক্ষণ করুন</Button>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </PortalLayout>
  );
}
