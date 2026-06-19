import { useState, useMemo } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { useAuth } from "@/shared/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { Loader2, AlertCircle } from "lucide-react";
import { usePersistentFormState } from "@/hooks/persistent-form";
import { FormResetButton } from "@/components/FormResetButton";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { resolveApiBaseUrl } from "@/lib/api/baseUrl";

const initialFormData = {
  username: "",
  password: "",
};

export function LoginForm() {
  const { signIn } = useAuth();
  const { toast } = useToast();
  const navigate = useNavigate();
  const [isLoading, setIsLoading] = useState(false);

  // Check if there's a configuration issue
  const configWarning = useMemo(() => {
    const currentHost = window.location.host;
    const apiBaseUrl = resolveApiBaseUrl(import.meta.env.VITE_API_BASE_URL);
    const isLocalApi = apiBaseUrl.includes("localhost");

    return { show: false };
  }, []);

  const { formValues, getInputProps, resetForm, hasPersistedData } =
    usePersistentFormState(initialFormData, {
      customKey: "login-form",
      syncWithUrl: false, // Don't sync login credentials with URL for security
      excludeFields: ["password"], // Don't persist password for security
      expirationHours: 1,
      debounceMs: 100,
    });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    console.log("🚀 LoginForm.handleSubmit START:", {
      username: formValues.username,
      hasPassword: !!formValues.password,
    });

    try {
      console.log("📞 Calling signIn from useAuth...");
      const { error } = await signIn(formValues.username, formValues.password);
      console.log("📞 signIn returned:", { hasError: !!error, error });

      if (error) {
        console.error("❌ Login error, showing toast");
        toast({
          title: "Login failed",
          description: error.message || "Invalid credentials",
          variant: "destructive",
        });
        return;
      }

      console.log("✅ Login successful, showing success toast");
      toast({
        title: "Welcome back!",
        description: "You have been successfully logged in.",
      });

      // Clear form data after successful login
      resetForm();

      // Redirect to dashboard
      console.log("🚀 Navigating to /dashboard...");
      navigate("/dashboard");
      console.log("✅ Navigation triggered");
    } catch (error) {
      console.error("❌ LoginForm exception:", error);
      toast({
        title: "An error occurred",
        description: "Please try again later.",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
      console.log("🏁 LoginForm.handleSubmit END");
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
      <Card className="w-full max-w-md">
        <CardHeader className="space-y-1">
          <CardTitle className="text-2xl font-bold text-center">
            Login
          </CardTitle>
          <CardDescription className="text-center">
            Enter your username and password to access your account
          </CardDescription>
        </CardHeader>

        <form onSubmit={handleSubmit}>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="username">Username</Label>
              <Input
                id="username"
                type="text"
                placeholder="Enter your username"
                required
                disabled={isLoading}
                {...getInputProps("username")}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="password">Password</Label>
              <Input
                id="password"
                type="password"
                placeholder="Enter your password"
                required
                disabled={isLoading}
                {...getInputProps("password")}
              />
            </div>
          </CardContent>
          <CardFooter className="flex flex-col space-y-4">
            <div className="flex justify-between items-center w-full">
              <FormResetButton
                onReset={resetForm}
                hasData={hasPersistedData()}
                variant="outline"
                size="sm"
              >
                Clear Form
              </FormResetButton>
              <Button
                type="submit"
                disabled={isLoading}
                className="flex-1 ml-2"
              >
                {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                Login
              </Button>
            </div>
          </CardFooter>
        </form>
      </Card>
    </div>
  );
}
