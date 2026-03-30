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
  type CreateOrganizationInput,
  createOrganizationInputSchema,
} from "@/features/organizations/schemas/create-organization-input-schema";
import { useTRPC } from "@/lib/trpc/trpc-react-provider";

type CreateOrganizationFormProps = {
  mode?: "card" | "plain";
  onSuccess?: () => void;
};

export const CreateOrganizationForm = ({
  mode = "card",
  onSuccess,
}: CreateOrganizationFormProps) => {
  const trpc = useTRPC();
  const queryClient = useQueryClient();
  const form = useForm<CreateOrganizationInput>({
    resolver: zodResolver(createOrganizationInputSchema),
    defaultValues: {
      name: "",
    },
  });
  const createOrganization = useMutation(
    trpc.organizations.create.mutationOptions({
      onSuccess: async () => {
        await queryClient.invalidateQueries();
        form.reset({
          name: "",
        });
        onSuccess?.();
      },
      onError: (error) => {
        form.setError("name", {
          message: error.message,
        });
      },
    }),
  );

  const handleSubmit = form.handleSubmit(async (values) => {
    await createOrganization.mutateAsync(values);
  });

  const formMarkup = (
    <Form {...form}>
      <form className="flex flex-col gap-4" onSubmit={handleSubmit}>
        <FormField
          control={form.control}
          name="name"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Name</FormLabel>
              <FormControl>
                <Input placeholder="Auralab Core" type="text" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <Button disabled={createOrganization.isPending} type="submit">
          {createOrganization.isPending ? "Creating..." : "Create organization"}
        </Button>
      </form>
    </Form>
  );

  if (mode === "plain") {
    return formMarkup;
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Create organization</CardTitle>
        <CardDescription>
          Every project belongs to an organization context.
        </CardDescription>
      </CardHeader>
      <CardContent>{formMarkup}</CardContent>
    </Card>
  );
};
