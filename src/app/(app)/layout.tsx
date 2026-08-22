import { AppShell } from "@/components/app-shell";
import { AuthGuard } from "@/components/auth-guard";
import { SocketProvider } from "@/components/socket-provider";

export default function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <AuthGuard>
      <SocketProvider>
        <AppShell>{children}</AppShell>
      </SocketProvider>
    </AuthGuard>
  );
}
