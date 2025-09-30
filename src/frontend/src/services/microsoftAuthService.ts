import {
  type AuthenticationResult,
  type PublicClientApplication,
} from "@azure/msal-browser";

export class MicrosoftAuthService {
  private msalInstance: PublicClientApplication;

  constructor(msalInstance: PublicClientApplication) {
    this.msalInstance = msalInstance;
  }

  /**
   * Login with Microsoft using popup flow
   */
  async loginWithPopup(): Promise<AuthenticationResult> {
    try {
      const loginRequest = {
        scopes: ["openid", "profile", "User.Read"],
        prompt: "select_account",
      };

      console.log(
        "Microsoft Auth: Attempting popup login with request:",
        loginRequest,
      );
      console.log(
        "MSAL Instance configuration:",
        this.msalInstance.getConfiguration(),
      );

      const response = await this.msalInstance.loginPopup(loginRequest);

      if (response) {
        // Set the active account
        this.msalInstance.setActiveAccount(response.account);
      }

      return response;
    } catch (error) {
      console.error("Microsoft login failed:", error);
      throw error;
    }
  }

  /**
   * Login with Microsoft using redirect flow
   */
  async loginWithRedirect(): Promise<void> {
    try {
      const loginRequest = {
        scopes: ["openid", "profile", "User.Read"],
        prompt: "select_account",
      };

      await this.msalInstance.loginRedirect(loginRequest);
    } catch (error) {
      console.error("Microsoft redirect login failed:", error);
      throw error;
    }
  }

  /**
   * Get access token for API calls
   */
  async getAccessToken(): Promise<string | null> {
    try {
      const account = this.msalInstance.getActiveAccount();

      if (!account) {
        return null;
      }

      const silentRequest = {
        scopes: ["openid", "profile", "User.Read"],
        account: account,
      };

      const response =
        await this.msalInstance.acquireTokenSilent(silentRequest);
      return response.accessToken;
    } catch (error) {
      console.error("Failed to acquire token silently:", error);

      // If silent token acquisition fails, try interactive
      try {
        const interactiveRequest = {
          scopes: ["openid", "profile", "User.Read"],
          prompt: "select_account",
        };

        const response =
          await this.msalInstance.acquireTokenPopup(interactiveRequest);
        return response.accessToken;
      } catch (interactiveError) {
        console.error(
          "Interactive token acquisition also failed:",
          interactiveError,
        );
        return null;
      }
    }
  }

  /**
   * Logout from Microsoft - Silent logout without Microsoft popup
   */
  async logout(): Promise<void> {
    try {
      const account = this.msalInstance.getActiveAccount();

      if (account) {
        // Clear the MSAL cache without showing Microsoft logout popup
        await this.msalInstance.clearCache();
        // Clear the active account
        this.msalInstance.setActiveAccount(null);
      }
    } catch (error) {
      console.error("Microsoft logout failed:", error);
      // Don't throw error to avoid blocking the logout flow
      console.log("Continuing with logout despite Microsoft logout error");
    }
  }

  /**
   * Get current user account info
   */
  getCurrentAccount() {
    return this.msalInstance.getActiveAccount();
  }

  /**
   * Check if user is authenticated with Microsoft
   */
  isAuthenticated(): boolean {
    return this.msalInstance.getActiveAccount() !== null;
  }
}
