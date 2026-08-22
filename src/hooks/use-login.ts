import { useRouter } from "next/navigation";
import { useMutation } from "@tanstack/react-query";
import { authApi } from "@/lib/api/auth";
import { useAuthStore } from "@/store/auth-store";
import { useUsersCacheStore } from "@/store/users-cache-store";

export function useLogin(redirectTo: string = "/") {
  const router = useRouter();
  const setSession = useAuthStore((s) => s.setSession);
  const addUsers = useUsersCacheStore((s) => s.addUsers);

  return useMutation({
    mutationFn: authApi.login,
    onSuccess: (data) => {
      setSession(data.token, data.user);
      addUsers([data.user]);
      router.push(redirectTo);
    },
  });
}
