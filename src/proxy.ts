import { type NextRequest } from 'next/server'
import { updateSession } from '@/utils/supabase/middleware'

export async function proxy(request: NextRequest) {
  return await updateSession(request)
}

export const config = {
  // Only the control panel needs a server-side session check. Store pages read
  // auth in the browser, so skipping the proxy there removes a Supabase
  // round-trip from every page view and lets those pages be cached.
  matcher: ['/admin/:path*'],
}
