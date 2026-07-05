import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { useAuth } from "@/hooks/use-auth";
import { AVAILABILITY_LABEL, AvailabilityStatus } from "@/lib/types";
import { StatusDot } from "@/components/ui/status-dot";
import { ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";

const OPTIONS: AvailabilityStatus[] = [
  "AVAILABLE",
  "BUSY",
  "WORKING_FROM_HOME",
  "ON_LEAVE",
  "MEDICAL_LEAVE",
  "TRAINING",
];

export function AvailabilityPicker() {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const [open, setOpen] = useState(false);
  const status = user?.availability?.status ?? "AVAILABLE";

  const mutation = useMutation({
    mutationFn: (newStatus: AvailabilityStatus) => api.patch("/users/me/availability", { status: newStatus }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["me"] }),
  });

  return (
    <div className="relative">
      <button
        onClick={() => setOpen((v) => !v)}
        className="flex items-center gap-2 rounded-sm border border-border bg-surface px-3 py-1.5 text-sm font-medium hover:bg-bg"
      >
        <StatusDot status={status} pulse />
        {AVAILABILITY_LABEL[status]}
        <ChevronDown className="h-3.5 w-3.5 text-muted" />
      </button>

      {open && (
        <>
          <div className="fixed inset-0 z-10" onClick={() => setOpen(false)} />
          <div className="absolute right-0 z-20 mt-1.5 w-52 rounded-sm border border-border bg-surface py-1 shadow-raised">
            {OPTIONS.map((option) => (
              <button
                key={option}
                onClick={() => {
                  mutation.mutate(option);
                  setOpen(false);
                }}
                className={cn(
                  "flex w-full items-center gap-2.5 px-3 py-1.5 text-left text-sm hover:bg-bg",
                  option === status && "font-medium"
                )}
              >
                <StatusDot status={option} />
                {AVAILABILITY_LABEL[option]}
              </button>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
