"use client";

import { useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Lock, Mail, Phone, User, UserPlus } from "lucide-react";
import {
  Alert,
  Button,
  DatePicker,
  Input,
  RadioGroup,
  useToast,
} from "@/components/ui";
import {
  authService,
  extractApiErrorMessage,
} from "../services/authService";
import { getDashboardRouteForRole, saveAuthSession } from "../utils/session";
import { RegisterFormValues, registerSchema } from "../utils/validation";

const genderOptions = [
  { value: "MALE", label: "Male" },
  { value: "FEMALE", label: "Female" },
] as const;

const subscribeToday = () => () => {};
const getTodayIso = () => new Date().toISOString().split("T")[0];
const getServerTodayIso = () => undefined;

export function RegisterForm() {
  const router = useRouter();
  const toast = useToast();
  const [serverError, setServerError] = useState<string | null>(null);
  const maxBirthday = useSyncExternalStore(
    subscribeToday,
    getTodayIso,
    getServerTodayIso
  );

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<RegisterFormValues>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      name: "",
      email: "",
      phone: "",
      gender: "MALE",
      birthday: "",
      password: "",
    },
  });

  const onSubmit = async (values: RegisterFormValues) => {
    setServerError(null);
    try {
      const session = await authService.register(values);
      saveAuthSession(session);
      toast({
        variant: "success",
        message: `Welcome to RecruitIQ, ${session.user.name}! Your Job Seeker account is ready.`,
      });
      router.push(getDashboardRouteForRole(session.user.role));
    } catch (err) {
      setServerError(extractApiErrorMessage(err));
    }
  };

  return (
    <div className="space-y-5">
      {serverError && (
        <Alert variant="error" className="rq-animate-fade-up">
          {serverError}
        </Alert>
      )}

      <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
        <div className="rq-animate-fade-up" style={{ animationDelay: "90ms" }}>
          <Input
            label="Full Name"
            placeholder="Nimali Perera"
            autoComplete="name"
            leadingIcon={<User />}
            error={errors.name?.message}
            required
            {...register("name")}
          />
        </div>

        <div className="rq-animate-fade-up" style={{ animationDelay: "130ms" }}>
          <Input
            label="Email"
            type="email"
            placeholder="you@example.com"
            autoComplete="email"
            leadingIcon={<Mail />}
            error={errors.email?.message}
            required
            {...register("email")}
          />
        </div>

        <div className="rq-animate-fade-up" style={{ animationDelay: "170ms" }}>
          <Input
            label="Phone Number"
            type="tel"
            placeholder="+94 77 123 4567"
            autoComplete="tel"
            leadingIcon={<Phone />}
            error={errors.phone?.message}
            required
            {...register("phone")}
          />
        </div>

        <div
          className="rq-animate-fade-up grid gap-4 sm:grid-cols-2"
          style={{ animationDelay: "210ms" }}
        >
          <RadioGroup
            label="Gender"
            options={genderOptions}
            error={errors.gender?.message}
            required
            className="rounded-md border border-border bg-surface-secondary/50 p-3"
            {...register("gender")}
          />

          <DatePicker
            label="Birthday"
            max={maxBirthday}
            error={errors.birthday?.message}
            required
            {...register("birthday")}
          />
        </div>

        <div className="rq-animate-fade-up" style={{ animationDelay: "250ms" }}>
          <Input
            label="Password"
            type="password"
            placeholder="Create a strong password"
            autoComplete="new-password"
            leadingIcon={<Lock />}
            helperText="At least 8 characters with uppercase, lowercase, and a number."
            error={errors.password?.message}
            required
            {...register("password")}
          />
        </div>

        <div className="rq-animate-fade-up pt-1" style={{ animationDelay: "290ms" }}>
          <Button
            type="submit"
            size="lg"
            fullWidth
            loading={isSubmitting}
            leftIcon={<UserPlus />}
            className="motion-safe:transition-transform motion-safe:active:scale-[0.99]"
          >
            Create Account
          </Button>
        </div>
      </form>

      <p
        className="rq-animate-fade-up text-center text-sm text-muted pt-1"
        style={{ animationDelay: "330ms" }}
      >
        Already have an account?{" "}
        <Link
          href="/login"
          className="rq-focus rounded-sm font-semibold text-primary hover:text-primary-hover"
        >
          Sign in
        </Link>
      </p>
    </div>
  );
}
