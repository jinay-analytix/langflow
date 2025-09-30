import type { PublicClientApplication } from "@azure/msal-browser";
import { useCallback, useContext } from "react";
import { AuthContext } from "@/contexts/authContext";
import { api } from "@/controllers/API/api";
import { MicrosoftAuthService } from "@/services/microsoftAuthService";
import useAlertStore from "@/stores/alertStore";
import useAuthStore from "@/stores/authStore";

interface MicrosoftAuthHookProps {
  msalInstance: PublicClientApplication | null;
}

export const useMicrosoftAuth = ({ msalInstance }: MicrosoftAuthHookProps) => {
  const { login: contextLogin } = useContext(AuthContext);
  const setErrorData = useAlertStore((state) => state.setErrorData);
  const setSuccessData = useAlertStore((state) => state.setSuccessData);

  const loginWithMicrosoft = useCallback(async () => {
    if (!msalInstance) {
      setErrorData({
        title: "Microsoft Authentication Error",
        list: ["Microsoft authentication is not properly initialized"],
      });
      return;
    }

    try {
      console.log("Microsoft Auth: Starting authentication process");
      console.log("MSAL Instance:", msalInstance);
      console.log("Tenant ID:", import.meta.env.VITE_AZURE_TENANT_ID);
      console.log("Client ID:", import.meta.env.VITE_AZURE_CLIENT_ID);

      const microsoftAuthService = new MicrosoftAuthService(msalInstance);

      // Step 1: Authenticate with Microsoft
      const microsoftResponse = await microsoftAuthService.loginWithPopup();

      console.log("Microsoft auth response:", {
        hasAccessToken: !!microsoftResponse.accessToken,
        hasAccount: !!microsoftResponse.account,
        account: microsoftResponse.account?.username || "N/A",
      });

      if (!microsoftResponse.accessToken) {
        throw new Error("No access token received from Microsoft");
      }

      // Step 2: Send Microsoft token to Langflow backend
      console.log("Sending Microsoft token to backend...");
      const response = await api.post(
        "/api/v1/auth/microsoft",
        {},
        {
          headers: {
            Authorization: `Bearer ${microsoftResponse.accessToken}`,
          },
        },
      );

      console.log("Backend response:", {
        hasData: !!response.data,
        hasAccessToken: !!(response.data && response.data.access_token),
        status: response.status,
      });

      if (response.data && response.data.access_token) {
        // Step 3: Use the Langflow JWT token for app authentication
        contextLogin(
          response.data.access_token,
          "false", // Not auto-login since it's interactive Microsoft SSO
          response.data.refresh_token,
        );

        setSuccessData({
          title: "Successfully logged in with Microsoft",
        });
      } else {
        console.error("Invalid backend response:", response.data);
        throw new Error("Invalid response from authentication server");
      }
    } catch (error: any) {
      console.error("Microsoft authentication failed:", error);
      console.error("Error details:", {
        message: error.message,
        response: error.response?.data,
        status: error.response?.status,
        config: error.config,
      });

      let errorMessage = "Microsoft authentication failed";

      if (error.response?.data?.detail) {
        if (typeof error.response.data.detail === "string") {
          errorMessage = error.response.data.detail;
        } else if (error.response.data.detail.message) {
          errorMessage = error.response.data.detail.message;
        }
      } else if (error.response?.data?.message) {
        errorMessage = error.response.data.message;
      } else if (error.message) {
        errorMessage = error.message;
      }

      setErrorData({
        title: "Microsoft Authentication Error",
        list: [errorMessage],
      });
    }
  }, [msalInstance, contextLogin, setErrorData, setSuccessData]);

  const logoutFromMicrosoft = useCallback(async () => {
    if (!msalInstance) {
      return;
    }

    try {
      const microsoftAuthService = new MicrosoftAuthService(msalInstance);
      await microsoftAuthService.logout();
    } catch (error) {
      console.error("Microsoft logout failed:", error);
    }
  }, [msalInstance]);

  const getMicrosoftUser = useCallback(() => {
    if (!msalInstance) {
      return null;
    }

    const microsoftAuthService = new MicrosoftAuthService(msalInstance);
    return microsoftAuthService.getCurrentAccount();
  }, [msalInstance]);

  const isMicrosoftAuthenticated = useCallback(() => {
    if (!msalInstance) {
      return false;
    }

    const microsoftAuthService = new MicrosoftAuthService(msalInstance);
    return microsoftAuthService.isAuthenticated();
  }, [msalInstance]);

  return {
    loginWithMicrosoft,
    logoutFromMicrosoft,
    getMicrosoftUser,
    isMicrosoftAuthenticated,
  };
};
