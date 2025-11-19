"use client";

import { useState } from "react";
import { RefreshCw, Clock, Check, AlertCircle, Download } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSeparator,
  DropdownMenuLabel,
} from "@/components/ui/dropdown-menu";
import { formatDistanceToNow } from "date-fns";

interface SyncControlProps {
  lastSyncTime: string | null;
  onFullSync: () => Promise<boolean>;
  onIncrementalSync: () => Promise<boolean>;
  isSyncing?: boolean;
}

export default function SyncControl({
  lastSyncTime,
  onFullSync,
  onIncrementalSync,
  isSyncing = false,
}: SyncControlProps) {
  const [showSuccess, setShowSuccess] = useState(false);
  const [showError, setShowError] = useState(false);

  const handleSync = async (type: "incremental" | "full") => {
    setShowSuccess(false);
    setShowError(false);

    const success =
      type === "incremental" ? await onIncrementalSync() : await onFullSync();

    if (success) {
      setShowSuccess(true);
      setTimeout(() => setShowSuccess(false), 3000);
    } else {
      setShowError(true);
      setTimeout(() => setShowError(false), 5000);
    }
  };

  const getLastSyncText = () => {
    if (!lastSyncTime) return "Never synced";

    try {
      const date = new Date(lastSyncTime);
      return formatDistanceToNow(date, { addSuffix: true });
    } catch {
      return "Unknown";
    }
  };

  return (
    <div className="flex items-center gap-2">
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button
            variant={
              showSuccess ? "default" : showError ? "destructive" : "outline"
            }
            size="sm"
            disabled={isSyncing}
            className="gap-2"
          >
            {isSyncing ? (
              <>
                <RefreshCw className="w-4 h-4 animate-spin" />
                <span className="hidden sm:inline">Syncing...</span>
              </>
            ) : showSuccess ? (
              <>
                <Check className="w-4 h-4" />
                <span className="hidden sm:inline">Updated!</span>
              </>
            ) : showError ? (
              <>
                <AlertCircle className="w-4 h-4" />
                <span className="hidden sm:inline">Failed</span>
              </>
            ) : (
              <>
                <RefreshCw className="w-4 h-4" />
                <span className="hidden sm:inline">Sync</span>
                <span className="sm:hidden">Sync</span>
              </>
            )}
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end">
          <DropdownMenuLabel>Sync Options</DropdownMenuLabel>
          <DropdownMenuSeparator />
          <DropdownMenuItem
            onClick={() => handleSync("incremental")}
            disabled={isSyncing}
          >
            <RefreshCw className="w-4 h-4 mr-2" />
            <div>
              <div className="font-medium">Quick Sync</div>
              <div className="text-xs text-muted-foreground">
                Fetch recent attendance only
              </div>
            </div>
          </DropdownMenuItem>
          <DropdownMenuItem
            onClick={() => handleSync("full")}
            disabled={isSyncing}
          >
            <Download className="w-4 h-4 mr-2" />
            <div>
              <div className="font-medium">Full Sync</div>
              <div className="text-xs text-muted-foreground">
                Re-fetch all attendance data
              </div>
            </div>
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>

      {lastSyncTime && !isSyncing && (
        <div className="hidden md:flex items-center gap-1.5 text-xs text-muted-foreground">
          <Clock className="w-3.5 h-3.5" />
          <span>{getLastSyncText()}</span>
        </div>
      )}
    </div>
  );
}
