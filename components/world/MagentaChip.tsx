// The one accent of the world. Magenta on dark ink, hard-edged, unmixed.
// Reserved for the primary action, the live cursor, and filtration numbers.
import Link from "next/link";
import { cn } from "@/lib/utils";

type Base = { className?: string; children: React.ReactNode };
type AsLink = Base & { href: string; onClick?: never };
type AsButton = Base & { href?: never; onClick?: () => void; type?: "button" | "submit" };

export function MagentaChip(props: AsLink | AsButton) {
  const classes = cn("chip-magenta", props.className);
  if ("href" in props && props.href) {
    return (
      <Link href={props.href} className={classes}>
        {props.children}
      </Link>
    );
  }
  return (
    <button type="button" onClick={(props as AsButton).onClick} className={classes}>
      {props.children}
    </button>
  );
}
