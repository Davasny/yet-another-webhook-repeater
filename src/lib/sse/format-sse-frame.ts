type FormatSseFrameOptions = {
  comment?: string;
  data?: string;
  event?: string;
  id?: string;
  retry?: number;
};

export const formatSseFrame = ({
  comment,
  data,
  event,
  id,
  retry,
}: FormatSseFrameOptions) => {
  const lines: string[] = [];

  if (comment) {
    for (const line of comment.split(/\r?\n/u)) {
      lines.push(`: ${line}`);
    }
  }

  if (id) {
    lines.push(`id: ${id}`);
  }

  if (event) {
    lines.push(`event: ${event}`);
  }

  if (typeof retry === "number") {
    lines.push(`retry: ${retry}`);
  }

  if (typeof data === "string") {
    for (const line of data.split(/\r?\n/u)) {
      lines.push(`data: ${line}`);
    }
  }

  return `${lines.join("\n")}\n\n`;
};
