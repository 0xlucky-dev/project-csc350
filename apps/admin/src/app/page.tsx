// redirect หน้าแรกไป /login
import { redirect } from 'next/navigation'
export default function RootPage() {
  redirect('/login')
}
