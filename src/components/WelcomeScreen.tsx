"use client";

import { useState } from "react";
import { GraduationCap, Loader2, CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { isRegnoFormatValid } from "@/lib/attendanceApi";

interface WelcomeScreenProps {
  onSubmit: (regno: string) => Promise<boolean>;
  isLoading?: boolean;
  error?: string | null;
}

export default function WelcomeScreen({
  onSubmit,
  isLoading = false,
  error,
}: WelcomeScreenProps) {
  const [regno, setRegno] = useState("");
  const [localError, setLocalError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLocalError(null);

    // Basic validation
    if (!regno.trim()) {
      setLocalError("Please enter your registration number");
      return;
    }

    if (!isRegnoFormatValid(regno)) {
      setLocalError(
        "Invalid format. Registration number should be 6-15 alphanumeric characters"
      );
      return;
    }

    await onSubmit(regno);
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-gradient-to-br from-purple-50 via-white to-blue-50 dark:from-gray-950 dark:via-gray-900 dark:to-gray-950">
      <Card className="w-full max-w-md">
        <CardHeader className="text-center space-y-4">
          <div className="mx-auto w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center">
            <GraduationCap className="w-8 h-8 text-primary" />
          </div>
          <div>
            <CardTitle className="text-2xl">
              Welcome to Attendance Tracker
            </CardTitle>
            <CardDescription className="mt-2">
              Enter your university registration number to get started
            </CardDescription>
          </div>
        </CardHeader>

        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <label htmlFor="regno" className="text-sm font-medium">
                Registration Number
              </label>
              <Input
                id="regno"
                type="text"
                placeholder="e.g., NNM22AD006"
                value={regno}
                onChange={(e) => {
                  setRegno(e.target.value.toUpperCase());
                  setLocalError(null);
                }}
                disabled={isLoading}
                className="h-11 text-center text-lg font-mono tracking-wider"
                maxLength={15}
                autoFocus
              />
              {(localError || error) && (
                <p className="text-sm text-red-600 dark:text-red-400">
                  {localError || error}
                </p>
              )}
            </div>

            <Button
              type="submit"
              className="w-full h-11"
              disabled={isLoading || !regno.trim()}
            >
              {isLoading ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Fetching your data...
                </>
              ) : (
                <>
                  <CheckCircle2 className="w-4 h-4 mr-2" />
                  Continue
                </>
              )}
            </Button>
          </form>

          {isLoading && (
            <div className="mt-6 p-4 bg-muted rounded-lg">
              <div className="flex items-start gap-3">
                <Loader2 className="w-5 h-5 animate-spin text-primary flex-shrink-0 mt-0.5" />
                <div className="space-y-1">
                  <p className="text-sm font-medium">
                    Fetching your attendance records...
                  </p>
                  <p className="text-xs text-muted-foreground">
                    This may take 30-60 seconds as we retrieve all your data
                    from the university portal
                  </p>
                </div>
              </div>
            </div>
          )}

          <div className="mt-6 pt-6 border-t space-y-2">
            <p className="text-xs text-center text-muted-foreground">
              Your data is stored locally on your device and never sent to any
              third-party servers
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
