"use client";

import * as React from "react";
import * as SheetPrimitive from "@radix-ui/react-dialog";
import { XIcon } from "lucide-react";

import { cn } from "./utils";
import { useTheme } from "../../../shared/hooks/useTheme";

function Sheet({ ...props }: React.ComponentProps<typeof SheetPrimitive.Root>) {
  return <SheetPrimitive.Root data-slot="sheet" {...props} />;
}

function SheetTrigger({
  ...props
}: React.ComponentProps<typeof SheetPrimitive.Trigger>) {
  return <SheetPrimitive.Trigger data-slot="sheet-trigger" {...props} />;
}

function SheetClose({
  ...props
}: React.ComponentProps<typeof SheetPrimitive.Close>) {
  return <SheetPrimitive.Close data-slot="sheet-close" {...props} />;
}

function SheetPortal({
  ...props
}: React.ComponentProps<typeof SheetPrimitive.Portal>) {
  return <SheetPrimitive.Portal data-slot="sheet-portal" {...props} />;
}

function SheetOverlay({
  className,
  ...props
}: React.ComponentProps<typeof SheetPrimitive.Overlay>) {
  const theme = useTheme();
  return (
    <SheetPrimitive.Overlay
      data-slot="sheet-overlay"
      className={cn(
        "data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0 fixed inset-0 z-50",
        className,
      )}
      style={{
        backgroundColor: `${theme.textColor}66`,
        backdropFilter: "blur(6px)",
      }}
      {...props}
    />
  );
}

function SheetContent({
  className,
  children,
  side = "right",
  ...props
}: React.ComponentProps<typeof SheetPrimitive.Content> & {
  side?: "top" | "right" | "bottom" | "left";
}) {
  const theme = useTheme();
  return (
    <SheetPortal>
      <SheetOverlay className="backdrop-blur-sm" />

      <SheetPrimitive.Content
        data-slot="sheet-content"
        className={cn(
          "fixed z-50 flex flex-col transition-all data-[state=open]:ease-out data-[state=closed]:ease-in",
          "data-[state=open]:animate-in data-[state=closed]:animate-out",
          "data-[state=closed]:duration-200 data-[state=open]:duration-300",

          // RIGHT
          side === "right" &&
            "inset-y-0 right-0 h-full w-3/4 border-l bg-background shadow-2xl data-[state=closed]:slide-out-to-right data-[state=open]:slide-in-from-right sm:max-w-sm",

          // LEFT
          side === "left" &&
            "inset-y-0 left-0 h-full w-3/4 border-r bg-background shadow-2xl data-[state=closed]:slide-out-to-left data-[state=open]:slide-in-from-left sm:max-w-sm",

          // TOP
          side === "top" &&
            "inset-x-0 top-0 h-auto border-b bg-background shadow-xl data-[state=closed]:slide-out-to-top data-[state=open]:slide-in-from-top",

          // 🔥 NEW BOTTOM STYLE
          side === "bottom" &&
            `
            inset-x-0 bottom-0
            h-[75vh]
            rounded-t-3xl
            border-t
            backdrop-blur-xl
            data-[state=closed]:slide-out-to-bottom
            data-[state=open]:slide-in-from-bottom
          `,

          className,
        )}
        style={{
          backgroundColor: theme.sectionBgColor,
          borderColor: theme.secondaryBgColor,
          boxShadow:
            side === "bottom"
              ? `0 -20px 60px ${theme.textColor}26`
              : undefined,
        }}
        {...props}
      >
        {/* Drag Handle */}
        {side === "bottom" && (
          <div className="flex justify-center pt-3 pb-1">
            <div
              className="h-1.5 w-12 rounded-full"
              style={{ backgroundColor: theme.secondaryBgColor }}
            />
          </div>
        )}

        <div className="flex-1 overflow-y-auto px-5 pb-6">{children}</div>

        <SheetPrimitive.Close className="absolute top-4 right-4 rounded-full opacity-70 transition hover:opacity-100">
          <XIcon className="size-5" />
        </SheetPrimitive.Close>
      </SheetPrimitive.Content>
    </SheetPortal>
  );
}

function SheetHeader({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="sheet-header"
      className={cn("flex flex-col gap-1.5 p-4", className)}
      {...props}
    />
  );
}

function SheetFooter({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="sheet-footer"
      className={cn("mt-auto flex flex-col gap-2 p-4", className)}
      {...props}
    />
  );
}

function SheetTitle({
  className,
  ...props
}: React.ComponentProps<typeof SheetPrimitive.Title>) {
  return (
    <SheetPrimitive.Title
      data-slot="sheet-title"
      className={cn("text-foreground font-semibold", className)}
      {...props}
    />
  );
}

function SheetDescription({
  className,
  ...props
}: React.ComponentProps<typeof SheetPrimitive.Description>) {
  return (
    <SheetPrimitive.Description
      data-slot="sheet-description"
      className={cn("text-muted-foreground text-sm", className)}
      {...props}
    />
  );
}

export {
  Sheet,
  SheetTrigger,
  SheetClose,
  SheetContent,
  SheetHeader,
  SheetFooter,
  SheetTitle,
  SheetDescription,
};
