import React from "react";
import LangflowLogo from "@/assets/LangflowLogo.svg?react";
import { useSanitizeRedirectUrl } from "@/hooks/use-sanitize-redirect-url";
import { useMicrosoftAuthStatus } from "@/hooks/useMicrosoftAuthStatus";
import { MicrosoftLoginButton } from "../../components/microsoftLoginButton";

export default function LoginPage(): JSX.Element {
  const { isEnabled: isMicrosoftEnabled, loading } = useMicrosoftAuthStatus();

  useSanitizeRedirectUrl();

  // Show loading while checking Microsoft auth status
  if (loading) {
    return (
      <div className="flex h-screen w-full flex-col items-center justify-center bg-muted">
        <div className="flex w-72 flex-col items-center justify-center gap-4 text-center">
          <LangflowLogo
            title="Langflow logo"
            className="mb-4 h-10 w-10 scale-[1.5]"
          />
          <span className="mb-4 text-2xl font-semibold text-primary">
            Loading...
          </span>
          <p className="text-muted-foreground">
            Checking authentication status...
          </p>
        </div>
      </div>
    );
  }

  // If Microsoft SSO is not enabled, show error message
  if (!isMicrosoftEnabled) {
    return (
      <div className="flex h-screen w-full flex-col items-center justify-center bg-muted">
        <div className="flex w-72 flex-col items-center justify-center gap-4 text-center">
          <LangflowLogo
            title="Langflow logo"
            className="mb-4 h-10 w-10 scale-[1.5]"
          />
          <span className="mb-4 text-2xl font-semibold text-primary">
            Authentication Required
          </span>
          <p className="text-muted-foreground">
            Microsoft SSO authentication is required but not currently enabled.
            Please contact your administrator to configure Microsoft
            authentication.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-screen w-full flex-col items-center justify-center bg-muted">
      <div className="flex w-72 flex-col items-center justify-center gap-2">
        <LangflowLogo
          title="Langflow logo"
          className="mb-4 h-10 w-10 scale-[1.5]"
        />
        <span className="mb-6 text-2xl font-semibold text-primary">
          Sign in to Langflow
        </span>

        <p className="mb-6 text-center text-muted-foreground">
          Use your Microsoft account to access Langflow
        </p>

        {/* Microsoft Login Button - Always show if we reach this point */}
        <div className="w-full">
          <MicrosoftLoginButton />
        </div>
      </div>
    </div>
  );
}
