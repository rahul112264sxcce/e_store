import { cn } from "@/lib/utils"
import { formatInrPrice } from "@/lib/cart"

type CartPriceProps = {
  line: CartLineItem
  className?: string
}

export default function CartPrice({ line, className }: CartPriceProps) {
  const { effectivePrice, livePrice, snap_price, priceStatus } = line

  if (priceStatus === "same") {
    return (
      <span className={cn("font-semibold text-foreground", className)}>
        {formatInrPrice(effectivePrice)}
      </span>
    )
  }

  if (priceStatus === "dropped") {
    return (
      <div className={cn("flex flex-col items-end gap-0.5", className)}>
        <div className="flex items-center gap-2">
          <span className="font-semibold text-emerald-600">
            {formatInrPrice(effectivePrice)}
          </span>
          <span className="text-sm text-muted-foreground line-through">
            {formatInrPrice(snap_price)}
          </span>
        </div>
        <span className="text-xs font-medium text-emerald-600">
          Price dropped
        </span>
      </div>
    )
  }

  return (
    <div className={cn("flex flex-col items-end gap-0.5", className)}>
      <div className="flex items-center gap-2">
        <span className="font-semibold text-foreground">
          {formatInrPrice(effectivePrice)}
        </span>
        <span className="text-sm text-muted-foreground line-through">
          {formatInrPrice(livePrice)}
        </span>
      </div>
      <span className="text-xs font-medium text-amber-600">
        Locked-in price
      </span>
    </div>
  )
}
