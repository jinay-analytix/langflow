import { useState } from "react";
import { Button } from "@/components/ui/button";
import { useMicrosoftAuth } from "@/hooks/useMicrosoftAuth";
import { useMicrosoftAuthStatus } from "@/hooks/useMicrosoftAuthStatus";
import { useMsal } from "@/hooks/useMsal";

interface MicrosoftLoginButtonProps {
  disabled?: boolean;
  className?: string;
}

export const MicrosoftLoginButton = ({
  disabled = false,
  className = "",
}: MicrosoftLoginButtonProps) => {
  const [isLoading, setIsLoading] = useState(false);
  const msalInstance = useMsal();
  const { loginWithMicrosoft } = useMicrosoftAuth({ msalInstance });
  const { isEnabled, loading: statusLoading } = useMicrosoftAuthStatus();

  const handleMicrosoftLogin = async () => {
    setIsLoading(true);
    try {
      await loginWithMicrosoft();
    } catch (error) {
      console.error("Microsoft login failed:", error);
    } finally {
      setIsLoading(false);
    }
  };

  // Don't render if Microsoft SSO is not enabled or if still loading status
  if (statusLoading) {
    return (
      <div className="w-full text-center text-sm text-muted-foreground">
        Loading Microsoft SSO...
      </div>
    );
  }

  if (!isEnabled) {
    return null;
  }

  // If MSAL instance is not available, show the button but with a refresh action
  if (!msalInstance) {
    return (
      <Button
        onClick={() => window.location.reload()}
        disabled={disabled}
        className={`w-full bg-[#0078d4] hover:bg-[#106ebe] text-white border-none ${className}`}
        type="button"
        title="Microsoft SSO needs to be reinitialized. Click to refresh."
      >
        <div className="flex items-center justify-center gap-2">
          <svg
            width="16"
            height="16"
            viewBox="0 0 24 24"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            <path
              d="M11.5 0H0v11.5h11.5V0zM24 0H12.5v11.5H24V0zM11.5 12.5H0V24h11.5V12.5zM24 12.5H12.5V24H24V12.5z"
              fill="currentColor"
            />
          </svg>
          Continue with Microsoft (Refresh)
        </div>
      </Button>
    );
  }

  return (
    <Button
      onClick={handleMicrosoftLogin}
      disabled={disabled || isLoading}
      className={`w-full bg-[#0078d4] hover:bg-[#106ebe] text-white border-none ${className}`}
      type="button"
    >
      <div className="flex items-center justify-center gap-2">
        <svg
          width="16"
          height="16"
          viewBox="0 0 24 24"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <path
            d="M11.5 0H0v11.5h11.5V0zM24 0H12.5v11.5H24V0zM11.5 12.5H0V24h11.5V12.5zM24 12.5H12.5V24H24V12.5z"
            fill="currentColor"
          />
        </svg>
        {isLoading ? "Signing in..." : "Continue with Microsoft"}
      </div>
    </Button>
  );
};
