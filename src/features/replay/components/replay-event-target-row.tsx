import { useMutation, useQueryClient } from "@tanstack/react-query";

import { Button } from "@/components/ui/button";
import { FormErrorMessage } from "@/components/ui/form-error-message/form-error-message";
import { useTRPC } from "@/lib/trpc/trpc-react-provider";

export type ReplayEventTarget = {
  id: string;
  name: string;
  url: string;
};

type ReplayCreatedPayload = {
  replayedAt: Date;
  targetCount: number;
};

type ReplayEventTargetRowProps = {
  eventId: string;
  onReplayCreated: (payload: ReplayCreatedPayload) => void;
  projectId: string;
  target: ReplayEventTarget;
};

export const ReplayEventTargetRow = ({
  eventId,
  onReplayCreated,
  projectId,
  target,
}: ReplayEventTargetRowProps) => {
  const trpc = useTRPC();
  const queryClient = useQueryClient();
  const runReplay = useMutation(
    trpc.replay.runSingleEvent.mutationOptions({
      onSuccess: async () => {
        await queryClient.invalidateQueries();
      },
    }),
  );

  const handleReplay = async () => {
    const result = await runReplay.mutateAsync({
      eventId,
      projectId,
      targetIds: [target.id],
    });

    onReplayCreated({
      replayedAt: result.replayedAt,
      targetCount: result.targetCount,
    });
  };

  return (
    <tr className="border-b border-border/60 last:border-0">
      <td className="px-4 py-3 align-middle font-medium text-foreground">
        {target.name}
      </td>
      <td className="px-4 py-3 align-middle text-muted-foreground">
        {target.url}
      </td>
      <td className="px-4 py-3 text-right align-middle">
        <div className="flex flex-col items-end gap-2">
          <Button
            disabled={runReplay.isPending}
            onClick={() => {
              void handleReplay();
            }}
            size="sm"
            type="button"
            variant="outline"
          >
            {runReplay.isPending ? "Resending..." : "Resend"}
          </Button>
          {runReplay.error?.message ? (
            <FormErrorMessage>{runReplay.error.message}</FormErrorMessage>
          ) : null}
        </div>
      </td>
    </tr>
  );
};
