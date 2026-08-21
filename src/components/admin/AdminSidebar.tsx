"use client"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { 
  LayoutDashboard, 
  Package, 
  FolderTree, 
  Star, 
  ShoppingCart, 
  Users, 
  MessageSquare, 
  Ticket, 
  Tag, 
  MonitorPlay, 
  Image as ImageIcon, 
  Settings, 
  Newspaper
} from "lucide-react"

const sidebarLinks = [
  { href: "/admin", label: "الرئيسية", icon: LayoutDashboard },
  { href: "/admin/products", label: "المنتجات", icon: Package },
  { href: "/admin/categories", label: "التصنيفات", icon: FolderTree },
  { href: "/admin/brands", label: "العلامات التجارية", icon: Star },
  { href: "/admin/orders", label: "الطلبات", icon: ShoppingCart },
  { href: "/admin/customers", label: "العملاء", icon: Users },
  { href: "/admin/reviews", label: "المراجعات", icon: MessageSquare },
  { href: "/admin/coupons", label: "الكوبونات", icon: Ticket },
  { href: "/admin/offers", label: "العروض", icon: Tag },
  { href: "/admin/blog", label: "المقالات", icon: Newspaper },
  { href: "/admin/homepage", label: "إدارة الصفحة الرئيسية", icon: MonitorPlay },
  { href: "/admin/media", label: "مكتبة الوسائط", icon: ImageIcon },
  { href: "/admin/settings", label: "الإعدادات", icon: Settings },
]

export function AdminSidebar() {
  const pathname = usePathname()

  return (
    <aside className="w-64 bg-white border-l hidden md:flex flex-col h-screen">
      <div className="p-6 border-b">
        <Link href="/" className="flex items-center gap-2">
          <span className="font-bold text-2xl text-primary-tailwind">روح الرشاقة</span>
        </Link>
      </div>
      <div className="flex-1 overflow-y-auto py-4">
        <nav className="space-y-1 px-3">
          {sidebarLinks.map((link) => {
            const isActive = pathname === link.href || (pathname.startsWith(link.href) && link.href !== '/admin')
            return (
              <Link
                key={link.href}
                href={link.href}
                className={`flex items-center gap-3 px-3 py-2 rounded-md transition-colors ${
                  isActive 
                    ? "bg-primary-tailwind/10 text-primary-tailwind font-bold" 
                    : "text-muted-foreground hover:bg-gray-100 hover:text-foreground"
                }`}
              >
                <link.icon className="h-5 w-5" />
                <span>{link.label}</span>
              </Link>
            )
          })}
        </nav>
      </div>
    </aside>
  )
}
