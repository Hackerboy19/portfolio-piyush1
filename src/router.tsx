import { createRouter, useRouter, type ErrorComponentProps } from "@tanstack/react-router";
import { lazy } from "react";
import { routeTree } from "./routeTree.gen";
import { ErrorPage } from "@/components/site/ErrorPage";

function DefaultErrorComponent({ error, reset }: ErrorComponentProps) {
  const router = useRouter();
  return (
    <ErrorPage
      error={error instanceof Error ? error : new Error(String(error))}
      onRetry={() => {
        router.invalidate();
        reset();
      }}
    />
  );
}

const LazyDefaultErrorComponent = lazy(() =>
  Promise.resolve({ default: DefaultErrorComponent }),
);

export const getRouter = () => {
  const router = createRouter({
    routeTree,
    context: {},
    scrollRestoration: true,
    defaultPreloadStaleTime: 0,
    defaultErrorComponent: LazyDefaultErrorComponent,
  });

  return router;
};
