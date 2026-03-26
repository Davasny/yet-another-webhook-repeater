import { Button } from "@/components/ui/button";

export type ReplayEventTarget = {
  id: string;
  name: string;
  url: string;
};

type ReplayEventTargetRowProps = {
  isPending: boolean;
  onReplay: () => void;
  target: ReplayEventTarget;
};

export const ReplayEventTargetRow = ({
  isPending,
  onReplay,
  target,
}: ReplayEventTargetRowProps) => {
  return (
    <tr className="border-b border-border/60 last:border-0">
      <td className="px-4 py-3 align-middle font-medium text-foreground">
        {target.name}
      </td>
      <td className="px-4 py-3 align-middle text-muted-foreground">
        {target.url}
      </td>
      <td className="px-4 py-3 text-right align-middle">
        <Button
          disabled={isPending}
          onClick={onReplay}
          size="sm"
          type="button"
          variant="outline"
        >
          {isPending ? "Resending..." : "Resend"}
        </Button>
      </td>
    </tr>
  );
};
