// types/next.d.ts

// ✅ Base reusable props type for App Router pages
export type AppPageProps<TParams extends Record<string, string> = {}> = {
  params: TParams;
  searchParams?: Record<string, string | string[] | undefined>;
};

// ✅ Optional helper for route handlers (API endpoints)
export type ApiHandler = (
  req: Request
) => Response | Promise<Response> | Promise<void>;
