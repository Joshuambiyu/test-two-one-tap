// app/page.tsx
import GoogleOneTap from "@/components/GoogleOneTap";
import { getServerSession } from "next-auth/next";
import { authOptions } from "./api/auth/[...nextauth]/route"; // if you export options

export default async function Home() {
  // server-side check session if needed
  return (
    <>
      <GoogleOneTap />
      <main>
        <h1>Welcome</h1>
      </main>
    </>
  );
}
