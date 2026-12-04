import { redirect } from "next/navigation";
import { AuthSplitShell } from "@/components/auth/AuthSplitShell";
import { EditProfileForm } from "@/components/auth/EditProfileForm";
import { getSessionUser } from "@/lib/auth/session";

export const dynamic = "force-dynamic";

export default async function EditarPerfilPage() {
  const user = await getSessionUser();
  if (!user) {
    redirect("/entrar");
  }

  return (
    <AuthSplitShell
      title="Editar perfil"
      subtitle="Atualize o nome exibido quando você entrar em uma fila."
      backHref="/conta"
      backLabel="Voltar para conta"
    >
      <EditProfileForm initialName={user.name} email={user.email} />
    </AuthSplitShell>
  );
}
