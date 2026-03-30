import Link from "next/link";

export type BreadcrumbTrailItem =
  | {
      href: string;
      label: string;
    }
  | {
      label: string;
    };

type BreadcrumbTrailProps = {
  items: BreadcrumbTrailItem[];
};

export const BreadcrumbTrail = ({ items }: BreadcrumbTrailProps) => {
  return (
    <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-2">
      {items.map((item, index) => {
        const isLastItem = index === items.length - 1;
        const key = `${item.label}-${index}`;

        return (
          <div className="flex items-center gap-2" key={key}>
            {"href" in item ? (
              <Link
                className="text-xs font-medium text-muted-foreground transition hover:text-foreground"
                href={item.href}
              >
                {item.label}
              </Link>
            ) : (
              <span className="text-xs font-medium text-foreground">
                {item.label}
              </span>
            )}
            {isLastItem ? null : (
              <span className="text-xs text-muted-foreground/70">/</span>
            )}
          </div>
        );
      })}
    </nav>
  );
};
