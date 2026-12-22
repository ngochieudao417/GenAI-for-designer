"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { FactoryIcon, PackageIcon, PenSquareIcon, PhacMark } from "@/components/icons";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuBadge,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarRail,
  SidebarTrigger,
  useSidebar,
} from "@/components/ui/sidebar";
import { useStore } from "@/lib/store";
import type { Project } from "@/lib/types";

const NOW = () => Date.now();

function groupProjects(list: Project[]) {
  const day = 86_400_000;
  const now = NOW();
  const groups: { label: string; items: Project[] }[] = [
    { label: "Hôm nay", items: [] },
    { label: "7 ngày qua", items: [] },
    { label: "Cũ hơn", items: [] },
  ];
  for (const p of list) {
    const last = p.messages[p.messages.length - 1]?.createdAt ?? p.createdAt;
    const age = now - new Date(last).getTime();
    groups[age < day ? 0 : age < 7 * day ? 1 : 2].items.push(p);
  }
  return groups.filter((g) => g.items.length);
}

export function AppSidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const { projects, orders, currentId, setCurrent } = useStore();
  const { setOpenMobile } = useSidebar();
  const close = () => setOpenMobile(false);
  const pendingShop = orders.filter((o) => o.status === "sent").length;
  const activeOrders = orders.filter((o) => o.status !== "delivered").length;

  return (
    <Sidebar collapsible="icon">
      <SidebarHeader className="pt-3 pb-0">
        <SidebarMenu>
          <SidebarMenuItem className="flex items-center justify-between">
            <SidebarMenuButton asChild tooltip="Phác" className="h-8 w-auto gap-2 px-1.5">
              <Link href="/" onClick={close}>
                <span className="flex size-5 items-center justify-center rounded-md bg-foreground text-background">
                  <PhacMark className="size-3" />
                </span>
                <span className="text-[13px] font-semibold tracking-tight text-sidebar-foreground group-data-[collapsible=icon]:hidden">
                  Phác
                </span>
              </Link>
            </SidebarMenuButton>
            <div className="group-data-[collapsible=icon]:hidden">
              <SidebarTrigger className="text-sidebar-foreground/60 hover:text-sidebar-foreground" />
            </div>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarHeader>

      <SidebarContent>
        <SidebarGroup className="pt-2">
          <SidebarGroupContent>
            <SidebarMenu>
              <SidebarMenuItem>
                <SidebarMenuButton
                  asChild
                  tooltip="Thiết kế mới"
                  className="h-8 rounded-lg border border-sidebar-border text-[13px] text-sidebar-foreground/70 hover:bg-sidebar-accent/50 hover:text-sidebar-foreground"
                >
                  <Link href="/" onClick={close}>
                    <PenSquareIcon className="size-4" />
                    <span className="font-medium">Thiết kế mới</span>
                  </Link>
                </SidebarMenuButton>
              </SidebarMenuItem>
              <SidebarMenuItem>
                <SidebarMenuButton asChild tooltip="Đơn hàng" isActive={pathname.startsWith("/orders")} className="text-[13px]">
                  <Link href="/orders" onClick={close}>
                    <PackageIcon className="size-4" />
                    <span>Đơn hàng</span>
                  </Link>
                </SidebarMenuButton>
                {activeOrders > 0 && <SidebarMenuBadge className="text-[11px] text-sidebar-foreground/50">{activeOrders}</SidebarMenuBadge>}
              </SidebarMenuItem>
              <SidebarMenuItem>
                <SidebarMenuButton asChild tooltip="Cổng xưởng in" isActive={pathname.startsWith("/shop")} className="text-[13px]">
                  <Link href="/shop" onClick={close}>
                    <FactoryIcon className="size-4" />
                    <span>Cổng xưởng in</span>
                  </Link>
                </SidebarMenuButton>
                {pendingShop > 0 && (
                  <SidebarMenuBadge className="text-[11px] text-sidebar-foreground/50">{pendingShop} mới</SidebarMenuBadge>
                )}
              </SidebarMenuItem>
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>

        {groupProjects(projects).map((g) => (
          <SidebarGroup key={g.label} className="group-data-[collapsible=icon]:hidden">
            <SidebarGroupLabel className="text-[11px] text-sidebar-foreground/40">{g.label}</SidebarGroupLabel>
            <SidebarGroupContent>
              <SidebarMenu>
                {g.items.map((p) => (
                  <SidebarMenuItem key={p.id}>
                    <SidebarMenuButton
                      isActive={pathname.startsWith("/studio") && p.id === currentId}
                      onClick={() => {
                        setCurrent(p.id);
                        router.push("/studio");
                        close();
                      }}
                      className="h-8 text-[13px] text-sidebar-foreground/80"
                    >
                      <span className="truncate">{p.title}</span>
                    </SidebarMenuButton>
                    {p.status === "approved" && (
                      <SidebarMenuBadge>
                        <span className="size-1.5 rounded-full bg-emerald-500" title="Đã duyệt" />
                      </SidebarMenuBadge>
                    )}
                  </SidebarMenuItem>
                ))}
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        ))}
      </SidebarContent>

      <SidebarFooter className="border-t border-sidebar-border pt-2 pb-3">
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton className="h-10" tooltip="Khách demo">
              <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-neutral-300 to-neutral-500 text-[10px] font-semibold text-white">
                KD
              </span>
              <span className="flex min-w-0 flex-col leading-tight">
                <span className="truncate text-[13px] font-medium text-sidebar-foreground">Khách demo</span>
                <span className="truncate text-[11px] text-sidebar-foreground/50">Prototype · dữ liệu giả</span>
              </span>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarFooter>
      <SidebarRail />
    </Sidebar>
  );
}
