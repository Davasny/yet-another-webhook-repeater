"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useForm } from "react-hook-form";

import { Button } from "@/components/ui/button";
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
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  type AddOrganizationMemberInput,
  addOrganizationMemberInputSchema,
} from "@/features/organizations/schemas/add-organization-member-input-schema";
import { useTRPC } from "@/lib/trpc/trpc-react-provider";

type AddOrganizationMemberFormProps = {
  canManageMembers: boolean;
};

export const AddOrganizationMemberForm = ({
  canManageMembers,
}: AddOrganizationMemberFormProps) => {
  const trpc = useTRPC();
  const queryClient = useQueryClient();
  const form = useForm<AddOrganizationMemberInput>({
    resolver: zodResolver(addOrganizationMemberInputSchema),
    defaultValues: {
      email: "",
      role: "member",
    },
  });
  const addMember = useMutation(
    trpc.organizations.addMember.mutationOptions({
      onSuccess: async () => {
        await queryClient.invalidateQueries();
        form.reset({
          email: "",
          role: "member",
        });
      },
      onError: (error) => {
        form.setError("email", {
          message: error.message,
        });
      },
    }),
  );

  const handleSubmit = form.handleSubmit(async (values) => {
    await addMember.mutateAsync(values);
  });

  return (
    <Form {...form}>
      <form className="flex flex-col gap-4" onSubmit={handleSubmit}>
        <div className="grid gap-4 md:grid-cols-[minmax(0,1fr)_12rem_auto]">
          <FormField
            control={form.control}
            name="email"
            render={({ field }) => {
              return (
                <FormItem>
                  <FormLabel>Email</FormLabel>
                  <FormControl>
                    <Input
                      disabled={!canManageMembers || addMember.isPending}
                      placeholder="user@company.com"
                      type="email"
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              );
            }}
          />
          <FormField
            control={form.control}
            name="role"
            render={({ field }) => {
              return (
                <FormItem>
                  <FormLabel>Role</FormLabel>
                  <Select
                    disabled={!canManageMembers || addMember.isPending}
                    onValueChange={field.onChange}
                    value={field.value}
                  >
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder="Select role" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      <SelectItem value="member">member</SelectItem>
                      <SelectItem value="owner">owner</SelectItem>
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              );
            }}
          />
          <div className="flex flex-col justify-end">
            <Button
              disabled={!canManageMembers || addMember.isPending}
              type="submit"
            >
              {addMember.isPending ? "Adding..." : "Add member"}
            </Button>
          </div>
        </div>
      </form>
    </Form>
  );
};
