import { cookies } from "next/headers";
import { NextResponse } from "next/server";

export async function POST(req: Request) {
  const { username } = await req.json();

  // In a real app, you'd validate credentials here
  // For this demo, we just accept any username and set it in a cookie
  const cookieStore = await cookies();
  cookieStore.set("user", username, {
    httpOnly: true,
    maxAge: 60 * 60 * 24, // 1 day
  });
  return NextResponse.json({ success: true });
}

export async function DELETE() {
  const cookieStore = await cookies();
  cookieStore.delete("user");
  return NextResponse.json({ success: true });
}
