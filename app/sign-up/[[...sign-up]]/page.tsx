import { SignUp } from "@clerk/nextjs";
import { auth } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";

export default async function SignUpPage() {
    const { userId } = await auth();
    if (userId) redirect("/dashboard");

    return (
        <main className="topo-bg flex min-h-[calc(100svh-4.5rem)] items-center justify-center px-6 py-12">
            <SignUp routing="path" path="/sign-up" forceRedirectUrl="/" signInForceRedirectUrl="/" />
        </main>
    );
}
