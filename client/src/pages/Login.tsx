import { useState } from "react";
import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card } from "@/components/ui/card";
import { toast } from "sonner";
import electionLogo from "@assets/Screenshot 2025-11-29 062033.png";

export default function Login() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [, navigate] = useLocation();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!username || !password) {
      toast.error("ব্যবহারকারী নাম এবং পাসওয়ার্ড উভয়ই প্রয়োজন");
      return;
    }

    setIsLoading(true);

    setTimeout(() => {
      // Store auth state in localStorage
      localStorage.setItem("auth_token", "mock_token_" + Date.now());
      localStorage.setItem("auth_user", username);
      localStorage.setItem("is_logged_in", "true");
      
      toast.success("সফলভাবে লগইন করা হয়েছে");
      
      // Auto login - navigate immediately
      navigate("/cms-portal/dashboard");
      setIsLoading(false);
    }, 600);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center p-4">
      <Card className="w-full max-w-md shadow-2xl border-0">
        <div className="p-8 space-y-6">
          {/* Logo and Header */}
          <div className="flex flex-col items-center space-y-4">
            <img 
              src={electionLogo} 
              alt="Bangladesh Election Commission" 
              className="h-16 w-16 rounded-full object-cover"
            />
            <div className="text-center">
              <h1 className="text-2xl font-bold text-gray-900">বাংলাদেশ নির্বাচন কমিশন</h1>
              <p className="text-sm text-gray-600 mt-1">BANGLADESH ELECTION COMMISSION</p>
              <p className="text-xs text-gray-500 mt-3 font-medium">CMS PORTAL</p>
            </div>
          </div>

          {/* Login Form */}
          <form onSubmit={handleLogin} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="username" className="text-gray-700 font-medium">User ID</Label>
              <Input
                id="username"
                type="text"
                placeholder=""
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                className="h-10 border-gray-300 focus:border-blue-500 focus:ring-blue-500"
                disabled={isLoading}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="password" className="text-gray-700 font-medium">Password</Label>
              <Input
                id="password"
                type="password"
                placeholder=""
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="h-10 border-gray-300 focus:border-blue-500 focus:ring-blue-500"
                disabled={isLoading}
              />
            </div>

            <Button
              type="submit"
              className="w-full h-11 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-md"
              disabled={isLoading}
            >
              {isLoading ? "লগইন হচ্ছে..." : "লগইন করুন"}
            </Button>
          </form>

          {/* Footer */}
          <div className="text-center text-xs text-gray-600 pt-4 border-t border-gray-200">
            <p>© ২০২৫ বাংলাদেশ নির্বাচন কমিশন</p>
            <p className="mt-2 text-gray-500">সংরক্ষিত সিস্টেম - অননুমোদিত প্রবেশ নিষিদ্ধ</p>
          </div>
        </div>
      </Card>
    </div>
  );
}
