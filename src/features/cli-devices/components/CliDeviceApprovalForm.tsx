"use client";

import { useState } from "react";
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
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { FormErrorMessage } from "@/components/ui/form-error-message/form-error-message";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

type CliDeviceApprovalFormProps = {
  defaultOrganizationId: string;
  memberships: Array<{
    organizationId: string;
    organizationName: string;
    role: string;
  }>;
  userCode: string;
};

export const CliDeviceApprovalForm = ({
  defaultOrganizationId,
  memberships,
  userCode,
}: CliDeviceApprovalFormProps) => {
  const [error, setError] = useState<string | null>(null);
  const [isApproved, setIsApproved] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const form = useForm<{ organizationId: string }>({
    defaultValues: {
      organizationId: defaultOrganizationId,
    },
  });
  const organizationId = form.watch("organizationId");
  const selectedMembership = memberships.find((membership) => {
    return membership.organizationId === organizationId;
  });

  const handleSubmit = form.handleSubmit(async (values) => {
    setIsSubmitting(true);
    setError(null);

    const response = await fetch("/api/cli/device/approve", {
      body: JSON.stringify({
        organizationId: values.organizationId,
        userCode,
      }),
      headers: {
        "content-type": "application/json",
      },
      method: "POST",
    });

    if (!response.ok) {
      const payload = (await response.json().catch(() => null)) as {
        message?: string;
      } | null;

      setError(payload?.message ?? "Could not approve this device.");
      setIsSubmitting(false);
      return;
    }

    setIsApproved(true);
  });

  if (isApproved) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Approved</CardTitle>
          <CardDescription>
            The CLI can finish sign-in now. Return to your terminal.
          </CardDescription>
        </CardHeader>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Authorize CLI device</CardTitle>
        <CardDescription>
          Grant this waiting CLI session access to one organization so it can
          subscribe to project events.
        </CardDescription>
        <p className="text-sm leading-7 text-muted-foreground">
          This approval uses the GitHub account currently signed into the web
          app.
        </p>
      </CardHeader>
      <CardContent>
        <Form {...form}>
          <form className="flex flex-col gap-4" onSubmit={handleSubmit}>
            <FormField
              control={form.control}
              name="organizationId"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Organization</FormLabel>
                  <Select onValueChange={field.onChange} value={field.value}>
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder="Select an organization" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {memberships.map((membership) => (
                        <SelectItem
                          key={membership.organizationId}
                          value={membership.organizationId}
                        >
                          {membership.organizationName}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FormDescription>
                    User code: {userCode} · Role:{" "}
                    {selectedMembership?.role ?? "member"}
                  </FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />
            {error ? <FormErrorMessage>{error}</FormErrorMessage> : null}
            <Button disabled={isSubmitting} type="submit">
              {isSubmitting ? "Authorizing..." : "Authorize device"}
            </Button>
          </form>
        </Form>
      </CardContent>
    </Card>
  );
};
