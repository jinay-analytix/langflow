import { useContext } from "react";
import { MsalContext } from "@/App";

export const useMsal = () => {
  const msalInstance = useContext(MsalContext);
  return msalInstance;
};
