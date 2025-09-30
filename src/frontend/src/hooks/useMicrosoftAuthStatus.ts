import { useQuery } from "@tanstack/react-query";
import { api } from "@/controllers/API/api";

interface MicrosoftAuthStatus {
  enabled: boolean;
  tenant_id: string | null;
  client_id: string | null;
}

const fetchMicrosoftAuthStatus = async (): Promise<MicrosoftAuthStatus> => {
  console.log("Fetching Microsoft auth status...");
  const response = await api.get("/api/v1/auth/microsoft/status");
  console.log("Microsoft auth status response:", response.data);
  return response.data;
};

export const useMicrosoftAuthStatus = () => {
  const {
    data: status,
    isLoading: loading,
    error,
    refetch,
  } = useQuery({
    queryKey: ["microsoftAuthStatus"],
    queryFn: fetchMicrosoftAuthStatus,
    retry: 1,
    refetchOnWindowFocus: false,
    staleTime: 5 * 60 * 1000, // 5 minutes
  });

  return {
    status,
    loading,
    error: error?.message || null,
    isEnabled: status?.enabled || false,
    refresh: refetch,
  };
};
