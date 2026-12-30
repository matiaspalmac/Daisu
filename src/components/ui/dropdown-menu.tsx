"use client"

import * as Menu from "@radix-ui/react-dropdown-menu"

export const DropdownMenu = Menu.Root
export const DropdownMenuTrigger = Menu.Trigger
export const DropdownMenuLabel = Menu.Label

export function DropdownMenuContent({ className = "", ...props }: React.ComponentProps<typeof Menu.Content>) {
  return (
    <Menu.Portal>
      <Menu.Content sideOffset={4} className={`rise z-50 min-w-[8rem] overflow-hidden ${className}`} {...props} />
    </Menu.Portal>
  )
}

export function DropdownMenuItem({ className = "", ...props }: React.ComponentProps<typeof Menu.Item>) {
  return <Menu.Item className={`flex items-center select-none text-sm outline-none transition-colors data-[highlighted]:bg-[var(--surface2)] ${className}`} {...props} />
}

export const DropdownMenuSeparator = () => <Menu.Separator className="h-px my-1 bg-[var(--border)]" />
