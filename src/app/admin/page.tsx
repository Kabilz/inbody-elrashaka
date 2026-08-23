import { createClient } from "@/utils/supabase/server"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Package, ShoppingCart, Users, Tag } from "lucide-react"

export default async function AdminDashboard() {
  const supabase = await createClient()

  // Fetch real stats in parallel
  const [
    { count: productsCount },
    { count: ordersCount },
    { count: customersCount },
    { count: categoriesCount },
    { data: recentOrders },
  ] = await Promise.all([
    supabase.from('products').select('*', { count: 'exact', head: true }).eq('is_active', true),
    supabase.from('orders').select('*', { count: 'exact', head: true }),
    supabase.from('profiles').select('*', { count: 'exact', head: true }).eq('role', 'customer'),
    supabase.from('categories').select('*', { count: 'exact', head: true }).eq('is_active', true),
    supabase.from('orders').select('id, total, status, created_at, profiles(full_name, email)').order('created_at', { ascending: false }).limit(5),
  ])

  const stats = [
    { title: "المنتجات النشطة", value: productsCount?.toString() || '0', icon: Package, sub: "منتج في المتجر" },
    { title: "إجمالي الطلبات", value: ordersCount?.toString() || '0', icon: ShoppingCart, sub: "طلب مسجل" },
    { title: "العملاء", value: customersCount?.toString() || '0', icon: Users, sub: "عميل مسجل" },
    { title: "التصنيفات", value: categoriesCount?.toString() || '0', icon: Tag, sub: "تصنيف نشط" },
  ]

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold tracking-tight">لوحة التحكم</h1>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {stats.map((stat, i) => (
          <Card key={i}>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">
                {stat.title}
              </CardTitle>
              <stat.icon className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stat.value}</div>
              <p className="text-xs text-muted-foreground mt-1">{stat.sub}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-7">
        <Card className="col-span-4">
          <CardHeader>
            <CardTitle>نظرة عامة</CardTitle>
          </CardHeader>
          <CardContent className="pl-2">
            <div className="h-[300px] flex items-center justify-center bg-gray-50 rounded-md border border-dashed">
              <span className="text-muted-foreground">الرسم البياني للمبيعات سيظهر هنا</span>
            </div>
          </CardContent>
        </Card>
        
        <Card className="col-span-3">
          <CardHeader>
            <CardTitle>أحدث الطلبات</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {recentOrders && recentOrders.length > 0 ? recentOrders.map((order) => (
                <div key={order.id} className="flex items-center justify-between border-b pb-2 last:border-0">
                  <div>
                    <p className="text-sm font-medium">طلب #{order.id.slice(0, 8)}</p>
                    <p className="text-xs text-muted-foreground">
                      {(order.profiles as any)?.full_name || (order.profiles as any)?.email || 'عميل'}
                    </p>
                  </div>
                  <div className="text-left">
                    <div className="font-medium text-sm">SAR {Number(order.total).toFixed(2)}</div>
                    <span className={`text-xs px-1.5 py-0.5 rounded-full ${
                      order.status === 'delivered' ? 'bg-green-100 text-green-700' :
                      order.status === 'pending' ? 'bg-yellow-100 text-yellow-700' :
                      'bg-blue-100 text-blue-700'
                    }`}>{order.status}</span>
                  </div>
                </div>
              )) : (
                <p className="text-sm text-muted-foreground text-center py-4">لا توجد طلبات بعد</p>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
