import { Link, useLocation } from "wouter";
import { cn } from "@/lib/utils";
import { 
  LayoutDashboard, 
  FileText, 
  User, 
  Settings, 
  LogOut, 
  Menu,
  Bell,
  Search,
  ChevronDown,
  FileSearch,
  Clock
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { useState, useEffect } from "react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import Screenshot_2025_11_29_062033 from "@assets/Screenshot 2025-11-29 062033.png";

export default function PortalLayout({ children }: { children: React.ReactNode }) {
  const [location] = useLocation();
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [userName, setUserName] = useState("Admin User");

  useEffect(() => {
    const user = localStorage.getItem("auth_user");
    if (user) {
      setUserName(user);
    }
  }, []);

  const navItems = [
    { icon: LayoutDashboard, label: "Dashboard", href: "/cms-portal/dashboard" },
    { icon: FileText, label: "Applications", href: "/cms-portal/applications" },
    { icon: Clock, label: "Pending", href: "/cms-portal/pending-applications" },
    { icon: FileSearch, label: "Find Application", href: "/cms-portal/find-application" },
    { icon: User, label: "Profile", href: "/cms-portal/profile" },
    { icon: Settings, label: "Settings", href: "/cms-portal/settings" },
  ];

  return (
    <div className="min-h-screen bg-background flex flex-col">
      {/* Top Navigation Bar */}
      <header className="h-16 border-b flex items-center px-4 justify-between sticky top-0 z-30 shadow-md bg-[#0f2647]">
        <div className="flex items-center gap-4">
          <Button 
            variant="ghost" 
            size="icon" 
            onClick={() => setSidebarOpen(!sidebarOpen)}
            className="inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-md text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0 hover-elevate active-elevate-2 border border-transparent h-9 w-9 hover:bg-white/10"
          >
            <Menu className="h-5 w-5 text-white" />
          </Button>
          <img src={Screenshot_2025_11_29_062033} alt="Bangladesh Election Commission" className="h-12 w-12 rounded-full object-cover border-2 border-white/20" />
          <div className="hidden md:block">
            <h1 className="text-sm font-bold leading-none text-white">CMS PORTAL</h1>
            <p className="text-[10px] font-medium uppercase tracking-wider mt-0.5 text-white/80">Bangladesh Election Commission</p>
          </div>
        </div>

        <div className="flex items-center gap-2 md:gap-4">
          <div className="relative hidden md:block w-64">
            <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-white/50" />
            <input 
              type="text" 
              placeholder="Search application ID..." 
              className="w-full h-9 pl-9 pr-4 rounded-md border border-white/20 bg-white/10 text-sm text-white placeholder:text-white/50 focus:outline-none focus:ring-1 focus:ring-white/30"
            />
          </div>
          
          <Button variant="ghost" size="icon" className="relative hover:bg-white/10">
            <Bell className="h-5 w-5 text-white" />
            <span className="absolute top-2 right-2 h-2 w-2 bg-red-500 rounded-full border-2 border-white"></span>
          </Button>

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" className="justify-center whitespace-nowrap rounded-md text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0 hover:bg-white/10 border border-transparent min-h-9 px-4 py-2 flex items-center gap-2 pl-2 pr-1 h-9 text-white">
                <Avatar className="h-6 w-6 bg-gradient-to-br from-emerald-500 to-emerald-600 border border-white/30">
                  <AvatarFallback className="text-xs font-bold text-white">
                    {userName.substring(0, 2).toUpperCase()}
                  </AvatarFallback>
                </Avatar>
                <span className="text-sm font-medium hidden sm:inline-block">{userName}</span>
                <ChevronDown className="h-4 w-4 text-white/70" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-56">
              <DropdownMenuLabel>আমার অ্যাকাউন্ট</DropdownMenuLabel>
              <DropdownMenuSeparator />
              <DropdownMenuItem>প্রোফাইল</DropdownMenuItem>
              <DropdownMenuItem>সেটিংস</DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem 
                className="text-destructive cursor-pointer"
                onClick={() => {
                  localStorage.removeItem("auth_token");
                  localStorage.removeItem("auth_user");
                  window.location.href = "/login";
                }}
              >
                <LogOut className="mr-2 h-4 w-4" />
                লগ আউট করুন
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </header>
      <div className="flex flex-1 overflow-hidden">
        {/* Sidebar */}
        <aside 
          className={cn(
            "bg-white border-r transition-all duration-300 ease-in-out flex flex-col fixed md:relative z-20 h-[calc(100vh-64px)]",
            sidebarOpen ? "w-64 translate-x-0" : "w-0 -translate-x-full md:w-64 md:translate-x-0"
          )}
        >
          <nav className="p-4 space-y-2">
            {navItems.map((item) => (
              <Link key={item.href} href={item.href}>
                <div 
                  className={cn(
                    "flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-colors cursor-pointer group",
                    (location === item.href || location.includes(item.href) && item.href !== "/cms-portal/dashboard") 
                      ? "bg-primary text-white shadow-sm" 
                      : "text-muted-foreground hover:bg-muted hover:text-foreground"
                  )}
                >
                  <item.icon className={cn("h-5 w-5 flex-shrink-0 transition-colors", 
                    (location === item.href || location.includes(item.href) && item.href !== "/cms-portal/dashboard") ? "text-white" : "text-muted-foreground group-hover:text-foreground"
                  )} />
                  <span className="whitespace-nowrap">
                    {item.label}
                  </span>
                </div>
              </Link>
            ))}
          </nav>

          <div className="p-4 border-t">
             <div className={cn("bg-muted/50 rounded-lg p-3", !sidebarOpen && "md:hidden")}>
                <p className="text-xs font-medium text-foreground">System Status</p>
                <div className="flex items-center gap-2 mt-1">
                  <div className="h-2 w-2 rounded-full bg-green-500 animate-pulse"></div>
                  <span className="text-[10px] text-muted-foreground">Online • v2.4.0</span>
                </div>
             </div>
          </div>
        </aside>

        {/* Main Content */}
        <main className="flex-1 overflow-y-auto p-4 md:p-8 bg-[#fcfcfc]">
          <div className="max-w-6xl mx-auto">
             {children}
          </div>
        </main>
      </div>
    </div>
  );
}
