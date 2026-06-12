"use client";

import { useEffect } from "react";
import { toast } from "sonner";

type ApiStatusMessageProps = {
  message?: string;
};

export default function ApiStatusMessage({ message }: ApiStatusMessageProps) {
  useEffect(() => {
    if (message) {
      // The fixed ID ensures it will only render exactly once
      toast.success(message, { id: "api-status-success" });
    }
  }, [message]);

  return null; 
}

// "use client";

// import { useEffect } from "react";
// import { toast } from "sonner";

// type ApiStatusMessageProps = {
//   message?: string;
// };

// export default function ApiStatusMessage({ message }: ApiStatusMessageProps) {
//   useEffect(() => {
//     if (message) {
//       toast.success(message);
//     }
//   }, [message]);

//   // Return null because Sonner handles the actual visual UI rendering globally
//   return null; 
// }


// import { cn } from "@/lib/utils";

// type ApiStatusMessageProps = {
//   message?: string;
//   className?: string;
// };

// export default function ApiStatusMessage({
//   message,
//   className,
// }: ApiStatusMessageProps) {
//   if (!message) return null;

//   return (
//     <div
//       role="status"
//       className={cn(
//         "rounded-md border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-700",
//         className
//       )}
//     >
//       {message}
//     </div>
//   );
// }
