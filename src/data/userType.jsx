import {
  BarChart3,
  Users,
  IndianRupee,
  Settings,
  Home,
  FileText,
  LayoutDashboard,
  MessageSquare,
  Plus,
  Calendar,
  Search,
  Heart,
  Filter,
  Bell,
  Tag,
  Briefcase,
  Calculator,
  TrendingUp,
  User,
  Activity,
  XCircle,
  Bug,
  Eye,
  GitCompare,
  FileSignature,
  UserCog,
  Building2,
} from "lucide-react";

export const sidebars = {
  superadmin: [
    { label: "Platform Analytics", path: "/dashboard", icon: BarChart3 },
    { label: "User Management", path: "/dashboard/users", icon: Users },
    {
      label: "Financial Reports",
      path: "/dashboard/finance",
      icon: IndianRupee,
    },
    { label: "System Settings", path: "/dashboard/system", icon: Settings },
    { label: "Beta Feedback", path: "/dashboard/beta-feedback", icon: Bug },
    { label: "All Properties", path: "/dashboard/properties", icon: Home },
    {
      label: "Content Management",
      path: "/dashboard/content",
      icon: FileText,
      disabled: true,
    },
  ],

  admin: [
    {
      label: "Dashboard",
      path: "/admin",
      icon: LayoutDashboard,
      disabled: true,
    },
    {
      label: "Properties",
      path: "/admin/properties",
      icon: Home,
      disabled: true,
    },
    {
      label: "User Management",
      path: "/admin/users",
      icon: Users,
      disabled: true,
    },
    {
      label: "Inquiries",
      path: "/admin/inquiries",
      icon: MessageSquare,
      disabled: true,
    },
    {
      label: "Reports",
      path: "/admin/reports",
      icon: BarChart3,
      disabled: true,
    },
  ],

  agent: [
    { label: "Dashboard", path: "/agent", icon: LayoutDashboard },
    { label: "Properties", path: "/agent/properties", icon: Home },
    { label: "Add Property", path: "/agent/add-property", icon: Plus },
    { label: "Offers", path: "/agent/offers", icon: Tag },
    { label: "My Clients", path: "/agent/clients", icon: Users },
    { label: "Inquiries", path: "/agent/inquiries", icon: MessageSquare },
    { label: "Schedule", path: "/agent/schedule", icon: Calendar },
    { label: "Pipeline", path: "/agent/pipeline", icon: Activity },
    {
      label: "Performance",
      path: "/agent/analytics",
      icon: BarChart3,
      disabled: true,
    },
    // { label: "Profile", path: "/agent/profile", icon: User },
  ],

  buyer: [
    { label: "Dashboard", path: "/buyer", icon: Home },
    { label: "Find Properties", path: "/buyer/search", icon: Search },
    { label: "Saved Properties", path: "/buyer/favorites", icon: Heart },
    {
      label: "My Criteria & Alerts",
      path: "/buyer/preferences-alerts",
      icon: Filter,
    },
    { label: "Schedule Tours", path: "/buyer/schedule", icon: Calendar },
    { label: "Inquiries", path: "/buyer/inquiries", icon: MessageSquare },
    { label: "My Offers", path: "/buyer/offers", icon: Tag },
    {
      label: "Mortgage Tools",
      path: "/buyer/mortgage-tools",
      icon: Calculator,
    },
    { label: "Documents", path: "/buyer/documents", icon: FileText },
    {
      label: "Market Insights",
      path: "/buyer/market-insight",
      icon: TrendingUp,
    },
  ],

  seller: [
    { label: "Dashboard", path: "/seller", icon: LayoutDashboard },
    { label: "My Properties", path: "/seller/properties", icon: Home },
    { label: "Add Property", path: "/seller/add-property", icon: Plus },
    { label: "Offers", path: "/seller/offers", icon: Tag },
    { label: "Inquiries", path: "/seller/inquiries", icon: MessageSquare },
    {
      label: "Schedule",
      path: "/seller/schedule",
      icon: Calendar,
      disabled: false,
    },
    {
      label: "Analytics",
      path: "/seller/analytics",
      icon: BarChart3,
      disabled: true,
    },
    {
      label: "Notifications",
      path: "/seller/notifications",
      icon: Bell,
      disabled: true,
    },
  ],

  investor: [
    { label: "Dashboard", icon: LayoutDashboard, path: "/investor", to: "/investor" },
    { label: "Discover", icon: Search, path: "/investor/discover", to: "/investor/discover" },
    { label: "My Portfolio", icon: Briefcase, path: "/investor/portfolio", to: "/investor/portfolio" },
    { label: "Market Insights", icon: TrendingUp, path: "/investor/market", to: "/investor/market" },
    { label: "Watchlist", icon: Eye, path: "/investor/watchlist", to: "/investor/watchlist" },
    { label: "Compare", icon: GitCompare, path: "/investor/compare", to: "/investor/compare" },
    { label: "Offers & Deals", icon: FileSignature, path: "/investor/offers", to: "/investor/offers" },
    { label: "Reports", icon: BarChart3, path: "/investor/reports", to: "/investor/reports" },
    { label: "Investment Profile", icon: UserCog, path: "/investor/profile", to: "/investor/profile" },
    // Shared
    { label: "Browse Properties", icon: Building2, path: "/properties", to: "/properties" },
    { label: "Favorites", icon: Heart, path: "/favorites", to: "/favorites" },
    { label: "Messages", icon: MessageSquare, path: "/inquiries", to: "/inquiries" },
  ],
  renter: [
    {
      label: "Dashboard",
      path: "/renter/dashboard",
      icon: LayoutDashboard,
      disabled: true,
    },
    {
      label: "Browse Properties",
      path: "/renter/properties",
      icon: Home,
      disabled: true,
    },
    {
      label: "Saved Listings",
      path: "/renter/saved",
      icon: Heart,
      disabled: true,
    },
    {
      label: "Rental Applications",
      path: "/renter/applications",
      icon: FileText,
      disabled: true,
    },
    {
      label: "Messages",
      path: "/renter/messages",
      icon: MessageSquare,
      disabled: true,
    },
  ],
};

export const filterOptions = {
  roles: [
    { label: "All Roles", value: "All" },
    { label: "Admin", value: "2" },
    { label: "Agent", value: "3" },
    { label: "Broker", value: "4" },
    { label: "Buyer", value: "5" },
    { label: "Seller", value: "6" },
    { label: "Investor", value: "7" },
    { label: "Renter", value: "8" },
  ],

  statuses: [
    { label: "All Statuses", value: "All" },
    { label: "Active", value: "1" },
    { label: "Inactive", value: "0" },
    { label: "Pending Verification", value: "pending" },
    { label: "Suspended", value: "suspended" },
  ],

  propertyStatusData: [
    { status: "Available", count: 50, fill: "#10B981" },
    { status: "Sold", count: 30, fill: "#3B82F6" },
    { status: "Rented", count: 15, fill: "#8B5CF6" },
    { status: "Maintenance", count: 5, fill: "#F59E0B" },
    { status: "Pending", count: 10, fill: "#EC4899" },
  ],
};
