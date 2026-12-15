// client/src/lib/auth-helpers.ts
export interface PasswordCheckResult {
  valid: boolean;
  message?: string;
}

export function validatePassword(password: string): PasswordCheckResult {
  if (password.length < 6) {
    return { valid: false, message: "Password must be at least 6 characters long." };
  }
  if (!/[A-Z]/.test(password)) {
    return { valid: false, message: "Password must contain at least one uppercase letter." };
  }
  if (!/[a-z]/.test(password)) {
    return { valid: false, message: "Password must contain at least one lowercase letter." };
  }
  return { valid: true };
}

export async function uploadImageToImgbb(file: File): Promise<string> {
  const apiKey = process.env.NEXT_PUBLIC_IMGBB_API_KEY;
  if (!apiKey) {
    throw new Error("Missing NEXT_PUBLIC_IMGBB_API_KEY configuration.");
  }

  const formData = new FormData();
  formData.append("image", file);

  const response = await fetch(`https://api.imgbb.com/1/upload?key=${apiKey}`, {
    method: "POST",
    body: formData,
  });

  const data = await response.json();
  if (!response.ok || !data?.success || !data?.data?.url) {
    throw new Error(data?.error?.message || "Failed to upload image to imgbb.");
  }

  return data.data.url as string;
}