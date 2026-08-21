"use client"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Switch } from "@/components/ui/switch"
import { Label } from "@/components/ui/label"
import { GripVertical } from "lucide-react"

export default function HomepageAdminPage() {
  const sections = [
    { id: 1, name: "البانر الرئيسي (Hero Slider)", active: true },
    { id: 2, name: "التصنيفات البارزة", active: true },
    { id: 3, name: "المنتجات الأكثر مبيعاً", active: true },
    { id: 4, name: "عروض خاصة", active: true },
    { id: 5, name: "العلامات التجارية", active: true },
    { id: 6, name: "آراء العملاء", active: true },
    { id: 7, name: "النشرة البريدية", active: false },
  ]

  return (
    <div className="space-y-6 max-w-4xl">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">إدارة الصفحة الرئيسية</h1>
        <p className="text-muted-foreground mt-1">التحكم في أقسام الصفحة الرئيسية وترتيبها</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>أقسام الصفحة</CardTitle>
          <CardDescription>قم بتفعيل وإلغاء تفعيل الأقسام وإعادة ترتيبها بالسحب والإفلات.</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {sections.map((section) => (
              <div key={section.id} className="flex items-center justify-between p-4 bg-white border rounded-lg shadow-sm">
                <div className="flex items-center gap-4">
                  <div className="cursor-grab text-gray-400 hover:text-gray-600">
                    <GripVertical className="h-5 w-5" />
                  </div>
                  <Label className="text-base font-medium">{section.name}</Label>
                </div>
                <div className="flex items-center gap-4">
                  <Button variant="outline" size="sm">تعديل المحتوى</Button>
                  <Switch checked={section.active} dir="ltr" />
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      <div className="flex justify-end gap-4">
        <Button className="bg-primary-tailwind hover:bg-primary-tailwind/90">حفظ الترتيب</Button>
      </div>
    </div>
  )
}
