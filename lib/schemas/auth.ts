import { z } from "zod";
export const signUpSchema = z.object(
    {
        firstName: z.string().min(1, { message: "First name is required" }),
        lastName: z.string().min(1, { message: "Last name is required" }),
        email: z.email("Enter a valid email.").trim().min(1,"Email is required."),
        password: z.string().min(8, { message: "Password must be at least 8 characters long" }),
    }
);

export type signUpFormSchema = z.infer<typeof signUpSchema>;

export const signInSchema = z.object({
    email:z.email("Enter a valid email.").trim().min(1,"Email is required."),
    password: z.string().min(1, { message: "Password is required" }),
}); 
export type SignInFormValues = z.infer<typeof signInSchema>;

export const codeSchema = z.object({
    code: z.string().min(1, { message: "Enter the verification code" }),
});

export type codeFormValues = z.infer<typeof codeSchema>;