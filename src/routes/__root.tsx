import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  Outlet,
  Link,
  createRootRouteWithContext,
  useRouter,
  HeadContent,
  Scripts,
} from "@tanstack/react-router";
import { useEffect, type ReactNode } from "react";

import appCss from "../styles.css?url";
import { reportLovableError } from "../lib/lovable-error-reporting";
import { Toaster } from "@/components/ui/sonner";
import { THEME_SCRIPT } from "@/components/theme-toggle";

function NotFoundComponent() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="max-w-md text-center">
        <h1 className="text-7xl font-bold text-foreground">404</h1>
        <h2 className="mt-4 text-xl font-semibold text-foreground">Page not found</h2>
        <p className="mt-2 text-sm text-muted-foreground">
          The page you're looking for doesn't exist or has been moved.
        </p>
        <div className="mt-6">
          <Link
            to="/"
            className="inline-flex items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
          >
            Go home
          </Link>
        </div>
      </div>
    </div>
  );
}

function ErrorComponent({ error, reset }: { error: unknown; reset: () => void }) {
  console.error(error);
  const router = useRouter();
  useEffect(() => {
    reportLovableError(error, { boundary: "tanstack_root_error_component" });
  }, [error]);

  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="max-w-md text-center">
        <h1 className="text-xl font-semibold tracking-tight text-foreground">
          This page didn't load
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Something went wrong on our end. You can try refreshing or head back home.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-2">
          <button
            onClick={() => {
              router.invalidate();
              reset();
            }}
            className="inline-flex items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
          >
            Try again
          </button>
          <a
            href="/"
            className="inline-flex items-center justify-center rounded-md border border-input bg-background px-4 py-2 text-sm font-medium text-foreground transition-colors hover:bg-accent"
          >
            Go home
          </a>
        </div>
      </div>
    </div>
  );
}

export const Route = createRootRouteWithContext<{ queryClient: QueryClient }>()({
  head: () => ({
    // meta: [
    //   { charSet: "utf-8" },
    //   { name: "viewport", content: "width=device-width, initial-scale=1" },
    //   { title: "Bennufly Technology — Building Ideas. Engineering the Future." },
    //   {
    //     name: "description",
    //     content:
    //       "Bennufly Technology Pvt. Ltd. builds modern software, AI solutions, mobile apps and digital products.",
    //   },
    //   { name: "author", content: "Bennufly Technology Pvt. Ltd." },
    //   { property: "og:title", content: "Bennufly Technology" },
    //   {
    //     property: "og:description",
    //     content:
    //       "Bennufly Technology Pvt. Ltd. builds modern software, AI solutions, mobile apps and digital products.",
    //   },
    //   { property: "og:type", content: "website" },
    //   { name: "twitter:card", content: "summary_large_image" },
    // ],
    meta: [
  { charSet: "utf-8" },
  { name: "viewport", content: "width=device-width, initial-scale=1" },
  { title: "Bennufly Technology — Building Ideas. Engineering the Future." },
  {
    name: "description",
    content:
      "Bennufly Technology Pvt. Ltd. builds modern software, AI solutions, mobile apps and digital products.",
  },
  { name: "author", content: "Bennufly Technology Pvt. Ltd." },
  { property: "og:title", content: "Bennufly Technology" },
  {
    property: "og:description",
    content:
      "Bennufly Technology Pvt. Ltd. builds modern software, AI solutions, mobile apps and digital products.",
  },
  { property: "og:type", content: "website" },
  { property: "og:site_name", content: "Bennufly Technology" },
  { name: "twitter:card", content: "summary_large_image" },
],
    scripts: [
      {
        type: "application/ld+json",
        children: JSON.stringify({
          "@context": "https://schema.org",
          "@type": "Organization",
          name: "Bennufly Technology Pvt. Ltd.",
          url: "https://bennufly.in",
          description:
            "Software, AI and digital product development company based in Nagpur, Maharashtra, India.",
          foundingDate: "2026",
          email: "support@bennufly.in",
          telephone: "+91 94041 44550",
          address: {
            "@type": "PostalAddress",
            streetAddress: "IT Park",
            addressLocality: "Nagpur",
            addressRegion: "Maharashtra",
            addressCountry: "IN",
          },
          sameAs: [
            "https://www.linkedin.com/company/bennuflytech/",
            "https://www.instagram.com/officialbennufly/",
          ],
        }),
      },
      // {
      //   type: "application/ld+json",
      //   children: JSON.stringify({
      //     "@context": "https://schema.org",
      //     "@type": "WebSite",
      //     name: "Bennufly Technology",
      //     inLanguage: "en",
      //   }),
      // },

      {
  type: "application/ld+json",
  children: JSON.stringify({
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: "Bennufly Technology",
    alternateName: ["Bennufly", "Bennufly Technologies"],
    url: "https://bennufly.in/",
    inLanguage: "en",
  }),
},
    ],
    links: [
      {
        rel: "stylesheet",
        href: appCss,
      },
      { rel: "icon", href: "/favicon.png", type: "image/png" },
      { rel: "preconnect", href: "https://fonts.googleapis.com" },
      { rel: "preconnect", href: "https://fonts.gstatic.com", crossOrigin: "anonymous" },
      {
        rel: "stylesheet",
        href: "https://fonts.googleapis.com/css2?family=Sora:wght@400;600;700;800&family=Manrope:wght@400;500;600;700&display=swap",
      },
    ],
  }),
  shellComponent: RootShell,
  component: RootComponent,
  notFoundComponent: NotFoundComponent,
  errorComponent: ErrorComponent,
});

function RootShell({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className="dark">
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_SCRIPT }} />
        <HeadContent />
      </head>
      <body>
        {children}
        <Scripts />
      </body>
    </html>
  );
}

function RootComponent() {
  const { queryClient } = Route.useRouteContext();

  return (
    <QueryClientProvider client={queryClient}>
      {/* Required: nested routes render here. Removing <Outlet /> breaks all child routes. */}
      <Outlet />
      <Toaster position="top-right" richColors />
    </QueryClientProvider>
  );
}
