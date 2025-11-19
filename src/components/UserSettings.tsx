"use client";

import { useState } from "react";
import { User, LogOut, Loader2, CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter,
} from "@/components/ui/dialog";
import { Card, CardContent } from "@/components/ui/card";
import { isRegnoFormatValid } from "@/lib/attendanceApi";

interface UserSettingsProps {
  currentRegno: string;
  onChangeUser: (newRegno: string) => Promise<boolean>;
  onClearData: () => void;
  isLoading?: boolean;
}

export default function UserSettings({
  currentRegno,
  onChangeUser,
  onClearData,
  isLoading = false,
}: UserSettingsProps) {
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [newRegno, setNewRegno] = useState("");
  const [localError, setLocalError] = useState<string | null>(null);
  const [isChanging, setIsChanging] = useState(false);

  const handleChangeUser = async (e: React.FormEvent) => {
    e.preventDefault();
    setLocalError(null);

    if (!newRegno.trim()) {
      setLocalError("Please enter a registration number");
      return;
    }

    if (!isRegnoFormatValid(newRegno)) {
      setLocalError("Invalid format. Should be 6-15 alphanumeric characters");
      return;
    }

    if (newRegno.toUpperCase() === currentRegno.toUpperCase()) {
      setLocalError("This is already your current registration number");
      return;
    }

    setIsChanging(true);
    const success = await onChangeUser(newRegno);
    setIsChanging(false);

    if (success) {
      setIsDialogOpen(false);
      setNewRegno("");
    }
  };

  const handleClearData = () => {
    if (
      confirm(
        "Are you sure you want to clear all data? This will remove all stored attendance records and you'll need to fetch them again."
      )
    ) {
      onClearData();
      setIsDialogOpen(false);
    }
  };

  return (
    <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
      <DialogTrigger asChild>
        <Button variant="ghost" size="icon" className="rounded-full">
          <User className="w-5 h-5" />
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>User Settings</DialogTitle>
          <DialogDescription>
            Manage your registration number and data
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-4">
          {/* Current User */}
          <Card>
            <CardContent className="pt-4">
              <div className="space-y-1">
                <p className="text-xs text-muted-foreground">Current USN</p>
                <p className="text-lg font-mono font-semibold tracking-wider">
                  {currentRegno}
                </p>
              </div>
            </CardContent>
          </Card>

          {/* Change User Form */}
          <form onSubmit={handleChangeUser} className="space-y-3">
            <div className="space-y-2">
              <label htmlFor="newRegno" className="text-sm font-medium">
                Switch to different USN
              </label>
              <Input
                id="newRegno"
                type="text"
                placeholder="Enter new registration number"
                value={newRegno}
                onChange={(e) => {
                  setNewRegno(e.target.value.toUpperCase());
                  setLocalError(null);
                }}
                disabled={isChanging || isLoading}
                className="font-mono"
                maxLength={15}
              />
              {localError && (
                <p className="text-sm text-red-600 dark:text-red-400">
                  {localError}
                </p>
              )}
            </div>

            <Button
              type="submit"
              className="w-full"
              disabled={isChanging || isLoading || !newRegno.trim()}
            >
              {isChanging ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Switching...
                </>
              ) : (
                <>
                  <CheckCircle2 className="w-4 h-4 mr-2" />
                  Switch USN
                </>
              )}
            </Button>
          </form>

          {/* Clear Data */}
          <div className="pt-4 border-t">
            <Button
              variant="destructive"
              className="w-full"
              onClick={handleClearData}
              disabled={isLoading}
            >
              <LogOut className="w-4 h-4 mr-2" />
              Clear All Data
            </Button>
            <p className="text-xs text-muted-foreground text-center mt-2">
              This will remove all stored attendance records
            </p>
          </div>
        </div>

        {isChanging && (
          <div className="p-4 bg-muted rounded-lg">
            <div className="flex items-start gap-3">
              <Loader2 className="w-5 h-5 animate-spin text-primary flex-shrink-0 mt-0.5" />
              <div className="space-y-1">
                <p className="text-sm font-medium">
                  Fetching data for new USN...
                </p>
                <p className="text-xs text-muted-foreground">
                  This may take 30-60 seconds
                </p>
              </div>
            </div>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
