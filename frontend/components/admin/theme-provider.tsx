"use client";

import * as React from "react";
import {
  ThemeProvider as NextThemesProvider,
  type ThemeProviderProps,
} from "next-themes";

export function ThemeProvider({
  children,
  scriptProps,
  ...props
}: ThemeProviderProps) {
  const resolvedScriptProps = React.useMemo(() => {
    if (typeof window === "undefined") {
      return scriptProps;
    }

    return {
      type: "application/json",
      ...scriptProps,
    } as ThemeProviderProps["scriptProps"];
  }, [scriptProps]);

  return (
    <NextThemesProvider {...props} scriptProps={resolvedScriptProps}>
      {children}
    </NextThemesProvider>
  );
}
