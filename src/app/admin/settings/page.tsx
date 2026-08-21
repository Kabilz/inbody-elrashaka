"use client"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Label } from "@/components/ui/label"

export default function SettingsAdminPage() {
  return (
    <div className="space-y-6 max-w-4xl">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">الإعدادات</h1>
        <p className="text-muted-foreground mt-1">تكوين إعدادات المتجر الأساسية ومعلومات التواصل</p>
      </div>

      <div className="grid gap-6">
        <Card>
          <CardHeader>
            <CardTitle>الإعدادات العامة</CardTitle>
            <CardDescription>المعلومات الأساسية للمتجر</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid gap-2">
              <Label htmlFor="storeName">اسم المتجر</Label>
              <Input id="storeName" defaultValue="روح الرشاقة" />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="storeDesc">وصف المتجر (SEO)</Label>
              <Input id="storeDesc" defaultValue="متجر روح الرشاقة للمكملات الغذائية" />
            </div>
            <div className="grid gap-2">
              <Label>الشعار (Logo)</Label>
              <Input type="file" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>معلومات التواصل</CardTitle>
            <CardDescription>أرقام الهواتف والبريد الإلكتروني للعملاء</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="grid gap-2">
                <Label htmlFor="whatsapp">رقم الواتساب</Label>
                <Input id="whatsapp" defaultValue="+966591640335" dir="ltr" />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="email">البريد الإلكتروني</Label>
                <Input id="email" type="email" defaultValue="contact@rashaka.com" dir="ltr" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>الشبكات الاجتماعية</CardTitle>
            <CardDescription>روابط الحسابات الخاصة بالمتجر</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid gap-2">
              <Label htmlFor="instagram">انستجرام</Label>
              <Input id="instagram" defaultValue="https://instagram.com/rashaka" dir="ltr" />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="twitter">تويتر / X</Label>
              <Input id="twitter" defaultValue="https://x.com/rashaka" dir="ltr" />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="tiktok">تيك توك</Label>
              <Input id="tiktok" defaultValue="https://tiktok.com/@rashaka" dir="ltr" />
            </div>
          </CardContent>
        </Card>

        <div className="flex justify-end gap-4">
          <Button variant="outline">إلغاء</Button>
          <Button className="bg-primary-tailwind hover:bg-primary-tailwind/90">حفظ الإعدادات</Button>
        </div>
      </div>
    </div>
  )
}
