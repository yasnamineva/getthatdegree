// Console buttons go through the same API and checks as any other caller.

export async function callAdmin(path: string, method: "POST" | "PATCH", body?: unknown): Promise<{ ok: true } | { ok: false; message: string | null }> {
  try {
    const response = await fetch(`/api/v1/admin/${path}`, {
      method,
      headers: { "Content-Type": "application/json" },
      ...(body !== undefined && { body: JSON.stringify(body) }),
    });
    if (response.ok) return { ok: true };
    const reply = (await response.json().catch(() => null)) as { error?: { message?: string } } | null;
    return { ok: false, message: reply?.error?.message ?? null };
  } catch {
    return { ok: false, message: null };
  }
}
