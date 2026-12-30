export interface Notification {
  id: number
  type: string
  title: string
  body: string
  data: Record<string, string | number>
  is_read: boolean
  created_at: string
}
