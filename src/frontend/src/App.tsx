import "@xyflow/react/dist/style.css";
import { PublicClientApplication } from "@azure/msal-browser";
import { createContext, Suspense, useEffect, useState } from "react";
import { RouterProvider } from "react-router-dom";
import { LoadingPage } from "./pages/LoadingPage";
import router from "./routes";
import { msalConfig } from "./services/msalConfig";
import { useDarkStore } from "./stores/darkStore";

// Create MSAL context to share instance across the app
export const MsalContext = createContext<PublicClientApplication | null>(null);

export default function App() {
  const dark = useDarkStore((state) => state.dark);
  const [msalInstance, setMsalInstance] =
    useState<PublicClientApplication | null>(null);
  const [isInitialized, setIsInitialized] = useState(false);

  useEffect(() => {
    if (!dark) {
      document.getElementById("body")!.classList.remove("dark");
    } else {
      document.getElementById("body")!.classList.add("dark");
    }
  }, [dark]);

  useEffect(() => {
    // Initialize MSAL instance
    const initializeMsal = async () => {
      try {
        const instance = new PublicClientApplication(msalConfig);

        // Initialize MSAL
        await instance.initialize();

        // Handle the response from redirect flow
        const response = await instance.handleRedirectPromise();
        if (response) {
          console.log("MSAL redirect response:", response);
          // Set the active account
          instance.setActiveAccount(response.account);
        }

        setMsalInstance(instance);
        setIsInitialized(true);
      } catch (error) {
        console.error("Error initializing MSAL:", error);
        // Even if MSAL init fails, we still want to show the app
        // The MicrosoftLoginButton will handle the missing instance gracefully
        setIsInitialized(true);
      }
    };

    // Only initialize if not already initialized
    if (!isInitialized && !msalInstance) {
      initializeMsal();
    }
  }, [isInitialized, msalInstance]);

  if (!isInitialized) {
    return <LoadingPage />;
  }

  return (
    <MsalContext.Provider value={msalInstance}>
      <Suspense fallback={<LoadingPage />}>
        <RouterProvider router={router} />
      </Suspense>
    </MsalContext.Provider>
  );
}
