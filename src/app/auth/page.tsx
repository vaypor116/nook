import { Suspense } from "react";
import { AuthForm } from "@/components/auth/AuthForm";
import { Skeleton } from "@/components/ui/Skeleton";

function safeNext(raw: string | string[] | undefined): string {
  const val = Array.isArray(raw) ? raw[0] : raw;
  if (!val || !val.startsWith("/") || val.startsWith("//")) {
    return "/pulse";
  }
  return val;
}

async function AuthPageContent({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const params = await searchParams;
  return <AuthForm nextPath={safeNext(params.next)} />;
}

export default function AuthPage(props: PageProps<"/auth">) {
  return (
    <Suspense
      fallback={
        <div className="mx-auto flex min-h-[calc(100dvh-4rem)] max-w-sm flex-col justify-center gap-4">
          <Skeleton className="mx-auto h-12 w-12 rounded-2xl" />
          <Skeleton className="h-80 w-full rounded-3xl" />
        </div>
      }
    >
      <AuthPageContent searchParams={props.searchParams} />
    </Suspense>
  );
}
