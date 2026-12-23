import { createAuthClient } from "better-auth/react";
import { clientEnv } from "./env";

// Better Auth server lives on the API origin (NEXT_PUBLIC_API_URL) and uses
// cross-site cookies, so every auth request must include credentials.
export const authClient = createAuthClient({
  baseURL: clientEnv.apiUrl,
  basePath: "/api/auth",
  fetchOptions: {
    credentials: "include",
  },
});

export const { signIn, signUp, signOut, useSession } = authClient;