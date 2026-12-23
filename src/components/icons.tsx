"use client";

/**
 * Bộ icon của app: Phosphor Icons (MIT, https://phosphoricons.com).
 * Giữ tên kiểu Lucide để các thành phần copy từ vercel/chatbot và prompt-kit không phải sửa nhiều.
 */
export {
  ArrowUp as ArrowUpIcon,
  Circuitry as CircuitryIcon,
  ClockCounterClockwise as ClockIcon,
  Cpu as CpuIcon,
  FolderSimple as FolderIcon,
  Gear as GearIcon,
  Toolbox as ToolboxIcon,
  UsersThree as UsersIcon,
  SquaresFour as TemplatesIcon,
  ArrowsClockwise as Rotate3dIcon,
  ArrowCounterClockwise as RotateCcwIcon,
  CaretDown as ChevronDownIcon,
  CaretDown as ChevronDown,
  CaretLeft as ChevronLeftIcon,
  CaretRight as ChevronRightIcon,
  CaretUp as ChevronUpIcon,
  ChatCircle as MessageSquareIcon,
  Check as CheckIcon,
  CheckCircle as CircleCheckIcon,
  Circle as CircleIcon,
  Code as CodeIcon,
  Cube as BoxIcon,
  DownloadSimple as DownloadIcon,
  Factory as FactoryIcon,
  Minus as MinusIcon,
  NotePencil as PenSquareIcon,
  Package as PackageIcon,
  Paperclip as PaperclipIcon,
  Pause as PauseIcon,
  Plus as PlusIcon,
  Printer as PrinterIcon,
  Prohibit as BanIcon,
  QrCode as QrCodeIcon,
  SealCheck as PackageCheckIcon,
  SidebarSimple as PanelLeftIcon,
  SlidersHorizontal as SlidersHorizontalIcon,
  Star as StarIcon,
  Tray as InboxIcon,
  Truck as TruckIcon,
  Warning as TriangleAlertIcon,
  X as XIcon,
} from "@phosphor-icons/react";

/** Logo Phác: các lớp nhựa xếp chồng như một bản in FDM. Vẽ riêng cho app. */
export function PhacMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 16 16" fill="currentColor" className={className} aria-hidden="true">
      <rect x="5" y="2" width="6" height="2.4" rx="1.2" />
      <rect x="3.5" y="5.6" width="9" height="2.4" rx="1.2" opacity="0.8" />
      <rect x="2" y="9.2" width="12" height="2.4" rx="1.2" opacity="0.62" />
      <rect x="1" y="12.8" width="14" height="1.6" rx="0.8" opacity="0.38" />
    </svg>
  );
}
