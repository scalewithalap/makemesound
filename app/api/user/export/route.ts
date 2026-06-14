import { NextResponse } from "next/server";
import { exportUserData } from "@/app/dashboard/settings/actions";

export async function GET() {
  const response = await exportUserData();
  if (!response.success) {
    const status = response.error === "Unauthorized" ? 401 : 400;
    return NextResponse.json({ error: response.error }, { status });
  }
  
  return new NextResponse(JSON.stringify(response.data, null, 2), {
    headers: {
      "Content-Type": "application/json",
      "Content-Disposition": `attachment; filename=makemesound-user-data.json`,
    },
  });
}
