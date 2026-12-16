import { z } from "zod";

export const indianPhoneSchema = z
  .string()
  .trim()
  .regex(/^(\+91[\s-]?)?[6-9]\d{9}$/, {
    message: "Please enter a valid 10-digit Indian mobile number.",
  });

export const signupOtpSchema = z.object({
  fullName: z.string().trim().min(2, "Please enter your full name."),
  email: z.string().trim().email("Please enter a valid email address."),
  phone: indianPhoneSchema,
  acceptedPolicy: z.literal(true, {
    message: "You must accept the Anti-Piracy & Content Usage Policy to continue.",
  }),
});

export const loginOtpSchema = z.object({
  email: z.string().trim().email("Please enter a valid email address."),
});

export const verifyOtpSchema = z.object({
  email: z.string().trim().email(),
  token: z
    .string()
    .trim()
    .regex(/^\d{6}$/, "Please enter the 6-digit OTP sent to your email."),
});
