import { Cookies } from "react-cookie";
import {
  IS_AUTO_LOGIN,
  LANGFLOW_AUTO_LOGIN_OPTION,
} from "@/constants/constants";
import { useMicrosoftAuth } from "@/hooks/useMicrosoftAuth";
import { useMsal } from "@/hooks/useMsal";
import useAlertStore from "@/stores/alertStore";
import useAuthStore from "@/stores/authStore";
import useFlowStore from "@/stores/flowStore";
import useFlowsManagerStore from "@/stores/flowsManagerStore";
import { useFolderStore } from "@/stores/foldersStore";
import type { useMutationFunctionType } from "@/types/api";
import { getAuthCookie } from "@/utils/utils";
import { api } from "../../api";
import { getURL } from "../../helpers/constants";
import { UseRequestProcessor } from "../../services/request-processor";

export const useLogout: useMutationFunctionType<undefined, void> = (
  options?,
) => {
  const { mutate, queryClient } = UseRequestProcessor();
  const cookies = new Cookies();
  const logout = useAuthStore((state) => state.logout);
  const setSuccessData = useAlertStore((state) => state.setSuccessData);
  const isAutoLoginEnv = IS_AUTO_LOGIN;
  const msalInstance = useMsal();
  const { logoutFromMicrosoft } = useMicrosoftAuth({ msalInstance });

  async function logoutUser(): Promise<any> {
    const autoLogin =
      useAuthStore.getState().autoLogin ||
      getAuthCookie(cookies, LANGFLOW_AUTO_LOGIN_OPTION) === "auto" ||
      isAutoLoginEnv;

    if (autoLogin) {
      return {};
    }
    const res = await api.post(`${getURL("LOGOUT")}`);
    return res.data;
  }

  const mutation = mutate(["useLogout"], logoutUser, {
    onSuccess: async () => {
      // Logout from Langflow
      logout();

      // Also logout from Microsoft if user is authenticated with Microsoft
      try {
        if (msalInstance && msalInstance.getActiveAccount()) {
          await logoutFromMicrosoft();
        }
      } catch (error) {
        console.error("Microsoft logout failed:", error);
        // Don't throw error, continue with normal logout
      }

      useFlowStore.getState().resetFlowState();
      useFlowsManagerStore.getState().resetStore();
      useFolderStore.getState().resetStore();

      // Clear React Query cache to prevent any queries from refetching without auth
      queryClient.clear();
      // Re-fetch only the Microsoft auth status to update the login state
      queryClient.invalidateQueries({ queryKey: ["microsoftAuthStatus"] });

      // Show success message
      setSuccessData({
        title: "Logged out successfully",
      });
    },
    onError: (error) => {
      console.error(error);
    },
    ...options,
  });

  return mutation;
};
