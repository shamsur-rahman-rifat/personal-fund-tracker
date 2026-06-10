import { SignUp } from "@clerk/nextjs";

export const metadata = { title: "Sign Up" };

export default function SignUpPage() {
  return (
    <SignUp
      appearance={{
        elements: {
          // Root & card
          rootBox: "w-full max-w-md",
          card: "shadow-lg shadow-slate-200/80 border border-slate-200 bg-white rounded-2xl",

          // Header
          headerTitle: "text-slate-900 font-bold",
          headerSubtitle: "text-slate-500",

          // Social buttons
          socialButtonsBlockButton:
            "border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 font-medium",
          socialButtonsBlockButtonText: "text-slate-700 font-medium",
          socialButtonsBlockButtonArrow: "text-slate-400",

          // Divider
          dividerLine: "bg-slate-200",
          dividerText: "text-slate-400 bg-white",
          dividerRow: "my-4",

          // Form fields
          formFieldLabel: "text-slate-700 font-medium",
          formFieldInput:
            "bg-white border-slate-200 text-slate-900 placeholder:text-slate-400 focus:border-teal-500 focus:ring-2 focus:ring-teal-500/20 rounded-lg",
          formFieldInputShowPasswordButton: "text-slate-400 hover:text-slate-600",
          formFieldErrorText: "text-rose-500",
          formFieldSuccessText: "text-emerald-600",
          formFieldHintText: "text-slate-400",

          // Submit button
          formButtonPrimary:
            "bg-teal-500 hover:bg-teal-600 text-white font-semibold shadow-sm shadow-teal-500/20 rounded-lg",

          // Footer — "Already have an account?"
          footer: "bg-slate-50 border-t border-slate-100 rounded-b-2xl",
          footerAction: "text-center",
          footerActionText: "text-slate-500",
          footerActionLink: "text-teal-600 hover:text-teal-700 font-semibold",

          // "Secured by Clerk" badge
          footerPages: "bg-slate-50",
          badge: "text-slate-400",
          internal__developerPreview: "text-slate-400",

          // Identity preview
          identityPreviewText: "text-slate-700",
          identityPreviewEditButton: "text-teal-600 hover:text-teal-700",
          identityPreviewEditButtonIcon: "text-teal-600",

          // Alert / error banners
          alert: "bg-rose-50 border border-rose-200 text-rose-700 rounded-xl",
          alertText: "text-rose-700",
        },
      }}
    />
  );
}
