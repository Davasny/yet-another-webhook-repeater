"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useForm } from "react-hook-form";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import {
  type CreateProjectInput,
  createProjectInputSchema,
} from "@/features/projects/schemas/create-project-input-schema";
import { useTRPC } from "@/lib/trpc/trpc-react-provider";

export const CreateProjectForm = () => {
  const trpc = useTRPC();
  const queryClient = useQueryClient();
  const form = useForm<CreateProjectInput>({
    resolver: zodResolver(createProjectInputSchema),
    defaultValues: {
      name: "",
    },
  });
  const createProject = useMutation(
    trpc.projects.create.mutationOptions({
      onSuccess: async () => {
        await queryClient.invalidateQueries();
        form.reset({
          name: "",
        });
      },
      onError: (error) => {
        form.setError("name", {
          message: error.message,
        });
      },
    }),
  );

  const handleSubmit = form.handleSubmit(async (values) => {
    await createProject.mutateAsync(values);
  });

  return (
    <Card className="border-l-2 border-l-primary">
      <CardHeader className="pb-4">
        <CardTitle className="text-base">Create project</CardTitle>
        <CardDescription className="text-xs">
          Provision a stable ingest endpoint for a new webhook source.
        </CardDescription>
      </CardHeader>
      <CardContent className="pt-0">
        <Form {...form}>
          <form className="flex flex-col gap-3" onSubmit={handleSubmit}>
            <FormField
              control={form.control}
              name="name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-xs">Name</FormLabel>
                  <FormControl>
                    <Input
                      placeholder="my-webhook-source"
                      type="text"
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <Button disabled={createProject.isPending} type="submit">
              {createProject.isPending ? "Creating..." : "Create project"}
            </Button>
          </form>
        </Form>
      </CardContent>
    </Card>
  );
};
