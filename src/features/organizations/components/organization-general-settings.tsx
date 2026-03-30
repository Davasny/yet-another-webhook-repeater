"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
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
import { isOrganizationOwnerRole } from "@/features/organizations/lib/is-organization-owner-role";
import {
  type UpdateOrganizationInput,
  updateOrganizationInputSchema,
} from "@/features/organizations/schemas/update-organization-input-schema";
import { useTRPC } from "@/lib/trpc/trpc-react-provider";

type OrganizationGeneralSettingsFormProps = {
  canManageSettings: boolean;
  organizationName: string;
};

const OrganizationGeneralSettingsForm = ({
  canManageSettings,
  organizationName,
}: OrganizationGeneralSettingsFormProps) => {
  const trpc = useTRPC();
  const queryClient = useQueryClient();
  const form = useForm<UpdateOrganizationInput>({
    resolver: zodResolver(updateOrganizationInputSchema),
    defaultValues: {
      name: organizationName,
    },
  });
  const updateOrganization = useMutation(
    trpc.organizations.update.mutationOptions({
      onSuccess: async (organization) => {
        form.reset({
          name: organization.name,
        });
        await queryClient.invalidateQueries();
      },
      onError: (error) => {
        form.setError("name", {
          message: error.message,
        });
      },
    }),
  );

  const handleSubmit = form.handleSubmit(async (values) => {
    await updateOrganization.mutateAsync(values);
  });

  return (
    <Card>
      <CardHeader>
        <CardTitle>General</CardTitle>
        <CardDescription>
          Update the organization name shown in navigation and workspace
          contexts.
        </CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col gap-3">
        <Form {...form}>
          <form className="flex flex-col gap-4" onSubmit={handleSubmit}>
            <FormField
              control={form.control}
              name="name"
              render={({ field }) => {
                return (
                  <FormItem>
                    <FormLabel>Organization name</FormLabel>
                    <FormControl>
                      <Input
                        disabled={
                          !canManageSettings || updateOrganization.isPending
                        }
                        placeholder="Auralab Core"
                        type="text"
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                );
              }}
            />
            <Button
              className="self-start"
              disabled={!canManageSettings || updateOrganization.isPending}
              type="submit"
            >
              {updateOrganization.isPending ? "Saving..." : "Save changes"}
            </Button>
          </form>
        </Form>
        {!canManageSettings ? (
          <p className="text-sm text-muted-foreground">
            Only owners can update organization settings.
          </p>
        ) : null}
      </CardContent>
    </Card>
  );
};

export const OrganizationGeneralSettings = () => {
  const trpc = useTRPC();
  const currentOrganization = useQuery(
    trpc.organizations.getCurrent.queryOptions(),
  );

  if (
    !currentOrganization.data?.organization ||
    !currentOrganization.data.membership
  ) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>General</CardTitle>
          <CardDescription>Loading organization settings...</CardDescription>
        </CardHeader>
      </Card>
    );
  }

  return (
    <OrganizationGeneralSettingsForm
      canManageSettings={isOrganizationOwnerRole(
        currentOrganization.data.membership.role,
      )}
      key={currentOrganization.data.organization.id}
      organizationName={currentOrganization.data.organization.name}
    />
  );
};
