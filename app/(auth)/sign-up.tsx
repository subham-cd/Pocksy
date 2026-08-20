import {
  View,
  Text,
  KeyboardAvoidingView,
  Platform,
  Image,
  TextInput,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
} from "react-native";
import React, { useState } from "react";
import { useAuth, useSignUp } from "@clerk/expo";
import { Link, useRouter } from "expo-router";
import {
  codeSchema,
  signUpFormSchema,
  signUpSchema,
} from "@/lib/schemas/auth";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";

export default function SignUpScreen() {
  const { signUp, errors, fetchStatus } = useSignUp();
  const { isSignedIn } = useAuth();
  const router = useRouter();

  const [email, setEmail] = useState("");

  const isLoading = fetchStatus === "fetching";

  // ---------------- SIGN UP FORM ----------------

  const {
    control,
    handleSubmit,
    formState: { errors: formErrors },
  } = useForm<signUpFormSchema>({
    resolver: zodResolver(signUpSchema),
    mode: "onBlur",
    defaultValues: {
      firstName: "",
      lastName: "",
      email: "",
      password: "",
    },
  });

  // ---------------- VERIFICATION FORM ----------------

  const {
    control: codeControl,
    handleSubmit: handleCodeSubmit,
    formState: { errors: codeErrors },
  } = useForm<{ code: string }>({
    resolver: zodResolver(codeSchema),
    mode: "onBlur",
    defaultValues: {
      code: "",
    },
  });

  // ---------------- CREATE ACCOUNT ----------------

  const onSignUpPress = async (values: signUpFormSchema) => {
    try {
      setEmail(values.email);

      const { error } = await signUp.password({
        emailAddress: values.email,
        password: values.password,
        firstName: values.firstName,
        lastName: values.lastName,
      });

      if (error) {
        console.error(JSON.stringify(error, null, 2));
        return;
      }

      await signUp.verifications.sendEmailCode();
    } catch (error) {
      console.error("Sign up error:", error);
    }
  };

  // ---------------- VERIFY EMAIL ----------------

  const onVerifyPress = async ({ code }: { code: string }) => {
    try {
      await signUp.verifications.verifyEmailCode({
        code,
      });

      if (signUp.status === "complete") {
        await signUp.finalize({
          navigate: ({ session, decorateUrl }) => {
            if (session?.currentTask) return;

            const url = decorateUrl("/");
            router.replace(url as any);
          },
        });
      } else {
        console.error("Sign-up attempt not complete:", signUp);
      }
    } catch (error) {
      console.error("Verification error:", error);
    }
  };

  // ---------------- ALREADY SIGNED IN ----------------

  if (isSignedIn) {
    return null;
  }

  // ==================================================
  // EMAIL VERIFICATION SCREEN
  // ==================================================

  if (
    signUp.status === "missing_requirements" &&
    signUp.unverifiedFields.includes("email_address") &&
    signUp.missingFields.length === 0
  ) {
    return (
      <KeyboardAvoidingView
        className="flex-1 bg-brand-body"
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        keyboardVerticalOffset={0}
      >
        <ScrollView
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={{
            flexGrow: 1,
            justifyContent: "center",
            paddingHorizontal: 24,
            paddingVertical: 40,
          }}
          showsVerticalScrollIndicator={false}
        >
          <View>
            {/* Logo + Heading */}
            <View className="items-center mb-8">
              <Image
                source={require("../../assets/images/pocksylogo.png")}
                className="w-56 h-24 mb-4"
                resizeMode="contain"
              />

              <Text className="text-3xl font-bold text-[#1A1D26] mb-2 text-center">
                Verify Your Account
              </Text>

              <Text className="text-brand-text-muted text-base text-center">
                We sent a verification code to {email}
              </Text>
            </View>

            <Controller
              control={codeControl}
              name="code"
              render={({ field: { value, onChange, onBlur } }) => (
                <TextInput
                  className="border border-[#E8E6DF] bg-white rounded-xl px-4 py-3 mb-2 text-[#1A1D26]"
                  placeholder="Enter verification code"
                  placeholderTextColor="#8A8D96"
                  value={value}
                  onChangeText={onChange}
                  onBlur={onBlur}
                  keyboardType="number-pad"
                />
              )}
            />

            {codeErrors.code && (
              <Text className="text-brand-coral mb-4 text-sm">
                {codeErrors.code.message}
              </Text>
            )}

            {errors.fields.code && (
              <Text className="text-brand-coral mb-4 text-sm">
                {errors.fields.code.message}
              </Text>
            )}

            <TouchableOpacity
              onPress={handleCodeSubmit(onVerifyPress)}
              disabled={isLoading}
              className="w-full bg-brand-blue py-4 rounded-xl items-center mb-4"
            >
              {isLoading ? (
                <ActivityIndicator color="white" />
              ) : (
                <Text className="text-white font-semibold text-base">
                  Verify
                </Text>
              )}
            </TouchableOpacity>

            <TouchableOpacity
              onPress={() => signUp.verifications.sendEmailCode()}
              className="py-2"
            >
              <Text className="text-brand-blue text-sm text-center">
                I need a new code
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              onPress={() => signUp.reset()}
              className="py-2"
            >
              <Text className="text-brand-blue text-sm text-center">
                Start over
              </Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    );
  }

  // ==================================================
  // CREATE ACCOUNT SCREEN
  // ==================================================

  return (
    <KeyboardAvoidingView
      className="flex-1 bg-brand-body"
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <ScrollView
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={{
          flexGrow: 1,
          justifyContent: "center",
          paddingHorizontal: 24,
          paddingVertical: 40,
        }}
        showsVerticalScrollIndicator={false}
      >
        <View>
          {/* Logo + Heading */}
          <View className="items-center mb-8">
            <Image
              source={require("../../assets/images/pocksylogo.png")}
              className="w-56 h-24 mb-4"
              resizeMode="contain"
            />

            <Text className="text-3xl font-bold text-[#1A1D26] mb-2 text-center">
              Create Account
            </Text>

            <Text className="text-brand-text-muted text-base text-center">
              Your smarter way to manage money, powered by AI.
            </Text>
          </View>

          {/* FIRST NAME + LAST NAME */}

          <View className="flex-row gap-3 mb-2">
            <Controller
              control={control}
              name="firstName"
              render={({ field: { value, onChange, onBlur } }) => (
                <TextInput
                  className="flex-1 border border-[#E8E6DF] bg-white rounded-xl px-4 py-3 text-[#1A1D26]"
                  placeholder="First Name"
                  placeholderTextColor="#8A8D96"
                  value={value}
                  onChangeText={onChange}
                  onBlur={onBlur}
                  autoCapitalize="words"
                />
              )}
            />

            <Controller
              control={control}
              name="lastName"
              render={({ field: { value, onChange, onBlur } }) => (
                <TextInput
                  className="flex-1 border border-[#E8E6DF] bg-white rounded-xl px-4 py-3 text-[#1A1D26]"
                  placeholder="Last Name"
                  placeholderTextColor="#8A8D96"
                  value={value}
                  onChangeText={onChange}
                  onBlur={onBlur}
                  autoCapitalize="words"
                />
              )}
            />
          </View>

          {(formErrors.firstName || formErrors.lastName) && (
            <Text className="text-brand-coral mb-4 text-sm">
              {formErrors.firstName?.message ||
                formErrors.lastName?.message}
            </Text>
          )}

          {/* EMAIL */}

          <Controller
            control={control}
            name="email"
            render={({ field: { value, onChange, onBlur } }) => (
              <TextInput
                className="border border-[#E8E6DF] bg-white rounded-xl px-4 py-3 mb-2 text-[#1A1D26]"
                placeholder="Email Address"
                placeholderTextColor="#8A8D96"
                value={value}
                onChangeText={onChange}
                onBlur={onBlur}
                autoCapitalize="none"
                keyboardType="email-address"
                autoComplete="email"
              />
            )}
          />

          {formErrors.email && (
            <Text className="text-brand-coral mb-4 text-sm">
              {formErrors.email.message}
            </Text>
          )}

          {errors.fields.emailAddress && (
            <Text className="text-brand-coral mb-4 text-sm">
              {errors.fields.emailAddress.message}
            </Text>
          )}

          {/* PASSWORD */}

          <Controller
            control={control}
            name="password"
            render={({ field: { value, onChange, onBlur } }) => (
              <TextInput
                className="border border-[#E8E6DF] bg-white rounded-xl px-4 py-3 mb-2 text-[#1A1D26]"
                placeholder="Password"
                placeholderTextColor="#8A8D96"
                value={value}
                onChangeText={onChange}
                onBlur={onBlur}
                secureTextEntry
                autoComplete="password-new"
              />
            )}
          />

          {formErrors.password && (
            <Text className="text-brand-coral mb-4 text-sm">
              {formErrors.password.message}
            </Text>
          )}

          {errors.fields.password && (
            <Text className="text-brand-coral mb-4 text-sm">
              {errors.fields.password.message}
            </Text>
          )}

          {/* SIGN UP BUTTON */}

          <TouchableOpacity
            onPress={handleSubmit(onSignUpPress)}
            disabled={isLoading}
            className="w-full bg-brand-blue py-4 rounded-xl items-center mb-4"
          >
            {isLoading ? (
              <ActivityIndicator color="white" />
            ) : (
              <Text className="text-white font-semibold text-base">
                Sign Up
              </Text>
            )}
          </TouchableOpacity>

          {/* SIGN IN */}

          <View className="flex-row justify-center">
            <Text className="text-brand-text-muted">
              Already have an account?{" "}
            </Text>

            <Link href="/sign-in">
              <Text className="text-brand-blue font-semibold">
                Sign In
              </Text>
            </Link>
          </View>

          {/* Clerk bot protection */}
          <View nativeID="clerk-captcha" />
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}