import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Package, ShoppingCart, Users, DollarSign } from "lucide-react"

export default function AdminDashboard() {
  // In a real scenario, these would be fetched from Supabase
  const stats = [
    { title: "إجمالي المبيعات", value: "SAR 45,231", icon: DollarSign, trend: "+20.1% من الشهر الماضي" },
    { title: "إجمالي الطلبات", value: "1,205", icon: ShoppingCart, trend: "+15% من الشهر الماضي" },
    { title: "إجمالي العملاء", value: "3,422", icon: Users, trend: "+8% من الشهر الماضي" },
    { title: "إجمالي المنتجات", value: "124", icon: Package, trend: "+2 منذ الأسبوع الماضي" },
  ]

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold tracking-tight">الرئيسية</h1>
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
              <p className="text-xs text-muted-foreground mt-1">
                {stat.trend}
              </p>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-7">
        <Card className="col-span-4">
          <CardHeader>
            <CardTitle>نظرة عامة على المبيعات</CardTitle>
          </CardHeader>
          <CardContent className="pl-2">
            <div className="h-[300px] flex items-center justify-center bg-gray-50 rounded-md border border-dashed">
              <span className="text-muted-foreground">الرسم البياني سيظهر هنا</span>
            </div>
          </CardContent>
        </Card>
        
        <Card className="col-span-3">
          <CardHeader>
            <CardTitle>أحدث الطلبات</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {[1,2,3,4,5].map((i) => (
                <div key={i} className="flex items-center justify-between border-b pb-2 last:border-0">
                  <div>
                    <p className="text-sm font-medium">طلب #{1000 + i}</p>
                    <p className="text-xs text-muted-foreground">عميل {i}</p>
                  </div>
                  <div className="font-medium">SAR 150.00</div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
