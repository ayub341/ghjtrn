import type { Metadata } from "next";
import { requireUser } from "@/server/auth";
import { ChangePasswordForm, ProfileForm } from "@/components/forms/ProfileForms";

export const metadata: Metadata = { title: "Профиль" };

export default async function ProfilePage() {
  const user = await requireUser("/account/profile");
  return (
    <div className="grid gap-6 lg:grid-cols-2 lg:items-start">
      <ProfileForm name={user.name} phone={user.phone ?? ""} email={user.email} />
      <ChangePasswordForm />
    </div>
  );
}
