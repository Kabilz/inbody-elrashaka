"use client"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Label } from "@/components/ui/label"
import { createClient } from "@/utils/supabase/client"
import { useState, useEffect } from "react"
import { toast } from "sonner"

export default function ProfileAdminPage() {
  const supabase = createClient()
  const [email, setEmail] = useState("")

  useEffect(() => {
    supabase.auth.getUser().then(({ data }) => {
      if (data.user) {
        setEmail(data.user.email || "")
      }
    })
  }, [])

  return (
    <div className="space-y-6 max-w-4xl">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">الملف الشخصي والحماية</h1>
        <p className="text-muted-foreground mt-1">إدارة بيانات حساب المسؤول وكلمة المرور</p>
      </div>

      <div className="grid gap-6">
        <Card>
          <CardHeader>
            <CardTitle>تحديث البريد الإلكتروني</CardTitle>
            <CardDescription>تغيير البريد الإلكتروني المستخدم لتسجيل الدخول</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid gap-2">
              <Label htmlFor="email">البريد الإلكتروني الحالي</Label>
              <Input id="email" type="email" value={email} readOnly dir="ltr" className="bg-gray-50" />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="newEmail">البريد الإلكتروني الجديد</Label>
              <Input id="newEmail" type="email" dir="ltr" />
            </div>
            <Button className="bg-primary-tailwind hover:bg-primary-tailwind/90">تحديث البريد الإلكتروني</Button>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>تغيير كلمة المرور</CardTitle>
            <CardDescription>قم بتحديث كلمة المرور الخاصة بحسابك بانتظام للحماية</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid gap-2">
              <Label htmlFor="currentPassword">كلمة المرور الحالية</Label>
              <Input id="currentPassword" type="password" dir="ltr" />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="newPassword">كلمة المرور الجديدة</Label>
              <Input id="newPassword" type="password" dir="ltr" />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="confirmPassword">تأكيد كلمة المرور الجديدة</Label>
              <Input id="confirmPassword" type="password" dir="ltr" />
            </div>
            <Button variant="destructive">تحديث كلمة المرور</Button>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
