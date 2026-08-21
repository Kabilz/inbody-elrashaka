"use client"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { UploadCloud, Folder, FileImage, Trash2, Copy } from "lucide-react"

export default function MediaAdminPage() {
  const mockImages = [
    { id: 1, url: "https://placehold.co/400x300", name: "banner-1.jpg" },
    { id: 2, url: "https://placehold.co/400x300", name: "product-1.jpg" },
    { id: 3, url: "https://placehold.co/400x300", name: "logo.png" },
    { id: 4, url: "https://placehold.co/400x300", name: "blog-cover.jpg" },
  ]

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">مكتبة الوسائط</h1>
          <p className="text-muted-foreground mt-1">إدارة الصور والملفات المرفوعة (Supabase Storage)</p>
        </div>
        <div className="flex items-center gap-2">
          <Input type="file" className="max-w-[200px]" />
          <Button className="bg-primary-tailwind hover:bg-primary-tailwind/90">
            <UploadCloud className="ml-2 h-4 w-4" />
            رفع ملف
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-4">
        <Card className="flex flex-col items-center justify-center p-6 bg-gray-50 border-dashed cursor-pointer hover:bg-gray-100 transition-colors">
          <Folder className="h-10 w-10 text-gray-400 mb-2" />
          <span className="font-medium text-sm">المنتجات (Products)</span>
        </Card>
        <Card className="flex flex-col items-center justify-center p-6 bg-gray-50 border-dashed cursor-pointer hover:bg-gray-100 transition-colors">
          <Folder className="h-10 w-10 text-gray-400 mb-2" />
          <span className="font-medium text-sm">التصنيفات (Categories)</span>
        </Card>
        <Card className="flex flex-col items-center justify-center p-6 bg-gray-50 border-dashed cursor-pointer hover:bg-gray-100 transition-colors">
          <Folder className="h-10 w-10 text-gray-400 mb-2" />
          <span className="font-medium text-sm">البانرات (Banners)</span>
        </Card>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4">
        {mockImages.map((img) => (
          <div key={img.id} className="relative group rounded-lg overflow-hidden border bg-white shadow-sm">
            <div className="aspect-square bg-gray-100 relative">
              <img src={img.url} alt={img.name} className="object-cover w-full h-full" />
              <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
                <Button variant="secondary" size="icon" className="h-8 w-8">
                  <Copy className="h-4 w-4" />
                </Button>
                <Button variant="destructive" size="icon" className="h-8 w-8">
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
            </div>
            <div className="p-2 truncate text-xs font-medium text-center flex items-center justify-center gap-1">
              <FileImage className="h-3 w-3 text-gray-400" />
              {img.name}
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
