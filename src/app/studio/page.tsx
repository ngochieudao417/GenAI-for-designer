"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { BoxIcon } from "@/components/icons";
import { PageHeader } from "@/components/page-frame";
import { ChatComposer } from "@/components/chat-composer";
import { ChatMessages } from "@/components/studio/chat-messages";
import { DesignArtifact } from "@/components/studio/design-artifact";
import { ApproveDialog } from "@/components/studio/approve-dialog";
import { PromptSuggestion } from "@/components/prompt-kit/prompt-suggestion";
import { StatusBadge } from "@/components/StatusBadge";
import { Button } from "@/components/ui/button";
import { useIsMobile } from "@/hooks/use-mobile";
import { useCurrentProject, useStore } from "@/lib/store";
import { cn } from "@/lib/utils";

const QUICK = ["Rộng hơn chút", "Dày hơn cho chắc", "Nghiêng 60 độ", "Đổi sang màu đen", "Dùng PETG"];

export default function Studio() {
  const project = useCurrentProject();
  const { orders, approve, thinking, sendMessage, restoreVersion } = useStore();
  const router = useRouter();
  const isMobile = useIsMobile();
  const [artifactOpen, setArtifactOpen] = useState(true);
  const [approving, setApproving] = useState(false);
  const order = orders.find((o) => o.id === project.orderId);
  const locked = project.status === "approved";
  const showArtifact = artifactOpen && (project.versions.length > 0 || !!thinking);

  const artifact = (
    <DesignArtifact
      project={project}
      order={order}
      onClose={() => setArtifactOpen(false)}
      onApprove={() => setApproving(true)}
      onOpenOrder={() => router.push("/orders")}
    />
  );

  return (
    <div className="flex h-full w-full flex-row overflow-hidden bg-sidebar">
      <div
        className={cn(
          "flex min-w-0 flex-col transition-[width] duration-300 ease-[cubic-bezier(0.32,0.72,0,1)]",
          showArtifact && !isMobile ? "w-[40%]" : "w-full",
        )}
      >
        <PageHeader
          right={
            !showArtifact && project.versions.length > 0 ? (
              <Button variant="outline" size="sm" onClick={() => setArtifactOpen(true)}>
                <BoxIcon /> Xem mẫu 3D
              </Button>
            ) : null
          }
        >
          <span className="truncate text-[13px] font-medium">{project.title}</span>
          <StatusBadge status={order ? order.status : project.status === "draft" ? "draft" : "revising"} className="hidden sm:inline-flex" />
        </PageHeader>

        <div className="relative flex min-h-0 flex-1 flex-col overflow-hidden bg-background md:rounded-tl-[12px] md:border-t md:border-l md:border-border/40">
          <ChatMessages
            project={project}
            thinking={thinking}
            onOpenVersion={(n) => {
              restoreVersion(n);
              setArtifactOpen(true);
            }}
          />
          <div className="mx-auto w-full max-w-3xl px-2 pb-3 md:px-4 md:pb-4">
            {!locked && project.versions.length > 0 && (
              <div className="no-scrollbar mb-2 flex gap-1.5 overflow-x-auto">
                {QUICK.map((q) => (
                  <PromptSuggestion
                    key={q}
                    disabled={!!thinking}
                    onClick={() => sendMessage(q)}
                    className="h-7 shrink-0 border-border/50 bg-card/30 px-2.5 text-[12px] font-normal text-muted-foreground hover:text-foreground"
                  >
                    {q}
                  </PromptSuggestion>
                ))}
              </div>
            )}
            <ChatComposer
              onSubmit={sendMessage}
              busy={!!thinking}
              disabled={locked}
              placeholder={locked ? "Thiết kế đã duyệt và gửi xưởng" : "Góp ý để agent sửa thiết kế…"}
            />
          </div>
        </div>
      </div>

      {showArtifact &&
        (isMobile ? (
          <div className="fixed inset-0 z-50 flex flex-col bg-background">{artifact}</div>
        ) : (
          <div className="h-full w-[60%] shrink-0 overflow-hidden border-l border-border/50">{artifact}</div>
        ))}

      <ApproveDialog
        project={project}
        open={approving}
        onOpenChange={setApproving}
        onConfirm={(shopId, qty) => {
          const id = approve(shopId, qty);
          setApproving(false);
          if (id) router.push(`/orders#${id}`);
        }}
      />
    </div>
  );
}
