import { createClient } from "@/utils/supabase/server"
import { Button } from "@/components/ui/button"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { CheckCircle, XCircle } from "lucide-react"

export default async function ReviewsAdminPage() {
  const supabase = await createClient()
  
  const { data: reviews } = await supabase
    .from('reviews')
    .select('*, products(name), profiles(full_name)')
    .order('created_at', { ascending: false })

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">المراجعات</h1>
          <p className="text-muted-foreground mt-1">إدارة تقييمات ومراجعات المنتجات</p>
        </div>
      </div>

      <div className="bg-white rounded-md border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="text-right">المنتج</TableHead>
              <TableHead className="text-right">العميل</TableHead>
              <TableHead className="text-right">التقييم</TableHead>
              <TableHead className="text-right">التعليق</TableHead>
              <TableHead className="text-right">الحالة</TableHead>
              <TableHead className="text-left">الإجراءات</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {reviews && reviews.length > 0 ? (
              reviews.map((review) => (
                <TableRow key={review.id}>
                  <TableCell className="font-medium text-sm">{(review.products as any)?.name}</TableCell>
                  <TableCell>{(review.profiles as any)?.full_name}</TableCell>
                  <TableCell>{review.rating} / 5</TableCell>
                  <TableCell className="max-w-[200px] truncate">{review.comment}</TableCell>
                  <TableCell>
                    <span className={`px-2 py-1 rounded-full text-xs ${review.status === 'approved' ? 'bg-green-100 text-green-700' : review.status === 'rejected' ? 'bg-red-100 text-red-700' : 'bg-yellow-100 text-yellow-700'}`}>
                      {review.status === 'pending' ? 'قيد الانتظار' : review.status === 'approved' ? 'مقبول' : 'مرفوض'}
                    </span>
                  </TableCell>
                  <TableCell className="text-left">
                    <div className="flex items-center justify-end gap-2">
                      <Button variant="ghost" size="icon">
                        <CheckCircle className="h-4 w-4 text-green-600" />
                      </Button>
                      <Button variant="ghost" size="icon">
                        <XCircle className="h-4 w-4 text-red-600" />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))
            ) : (
              <TableRow>
                <TableCell colSpan={6} className="h-24 text-center text-muted-foreground">
                  لا توجد مراجعات حتى الآن.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  )
}
