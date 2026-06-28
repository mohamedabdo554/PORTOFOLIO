export interface OrderItem {
  id: string
  name: string
  price: number
  category: string
  quantity: number
}

export interface Order {
  id: string
  items: OrderItem[]
  total: number
  timestamp: number
  table: string
}

export interface DoctorStatus {
  name: string
  dept: string
  online: boolean
  patients: number
}

export interface LogEntry {
  time: string
  msg: string
  type: 'info' | 'ping' | 'alert' | 'success'
}

export interface TerminalCmd {
  input: string
  output: string | string[]
}
