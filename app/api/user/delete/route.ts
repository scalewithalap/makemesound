import { NextResponse } from "next/server";
import { deleteAccount } from "@/app/dashboard/settings/actions";

export async function POST(request: Request) {
  try {
    const { confirmationText } = await request.json();
    const response = await deleteAccount(confirmationText);
    
    if (!response.success) {
      const status = response.error === "Unauthorized" ? 401 : 400;
      return NextResponse.json({ error: response.error }, { status });
    }
    
    return NextResponse.json({ success: true });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Server error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
