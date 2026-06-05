"use server"

import prisma from "@/lib/prisma"
import { getCurrentUserWithProfile } from "@/lib/auth/guards"
import { revalidatePath } from "next/cache"

export async function updateProfile(formData: FormData) {
  const current = await getCurrentUserWithProfile();
  if (!current) {
    throw new Error("No autenticado");
  }

  const fullName = formData.get("fullName") as string;
  const degree = formData.get("degree") as string;
  const yearOfStudyStr = formData.get("yearOfStudy") as string;
  const yearOfStudy = yearOfStudyStr ? parseInt(yearOfStudyStr, 10) : null;

  await prisma.profile.update({
    where: { id: current.profile.id },
    data: {
      fullName,
      degree,
      yearOfStudy
    }
  });

  revalidatePath("/profile");
  revalidatePath("/dashboard", "layout");
}
