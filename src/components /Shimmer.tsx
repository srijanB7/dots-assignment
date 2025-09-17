import { cn } from "../lib/utils";

export const ShimmerItem = ({ type }: { type: "person" | "file" }) => (
    <div className="flex items-center gap-3 p-3 animate-pulse">
      <div className={cn("rounded-full bg-gray-200", type === "person" ? "w-10 h-10" : "w-8 h-8")} />
      <div className="flex-1 space-y-2">
        <div className="h-4 bg-gray-200 rounded w-3/4" />
        <div className="h-3 bg-gray-200 rounded w-1/2" />
      </div>
    </div>
  )