import React from "react";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import LoginPage from "@/app/login/page";
import ForgotPasswordPage from "@/app/forgot-password/page";
import { apiClient, ApiClientError } from "@/lib/apiClient";

const mockSearchGet = vi.fn<(_key: string) => string | null>();
const mockPush = vi.fn();

vi.mock("next/navigation", () => ({
  useRouter: () => ({ push: mockPush }),
  useSearchParams: () => ({
    get: mockSearchGet,
  }),
  usePathname: () => "/login/",
}));

vi.mock("@/components/PageShell", () => ({
  PageShell: ({ children }: { children: React.ReactNode }) => (
    <div data-testid="page-shell">{children}</div>
  ),
}));

vi.mock("@/context/AuthContext", () => ({
  useAuth: () => ({
    setSessionFromAuth: vi.fn(),
  }),
}));

vi.mock("@/lib/apiClient", () => {
  class MockApiClientError extends Error {
    public readonly status: number;
    public readonly code: string;
    constructor(status: number, code: string, message: string) {
      super(message);
      this.status = status;
      this.code = code;
    }
  }
  return {
    ApiClientError: MockApiClientError,
    apiClient: {
      post: vi.fn(),
      get: vi.fn(),
    },
  };
});

describe("Auth Login & Forgot Password Flow", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockSearchGet.mockReturnValue(null);
  });

  it("toggles password visibility on LoginPage and passes typed email to Forgot password link", () => {
    render(<LoginPage />);

    const emailInput = screen.getByLabelText(/Email Address/i);
    const passwordInput = screen.getByLabelText("Password");
    expect(passwordInput).toHaveAttribute("type", "password");

    fireEvent.click(screen.getByRole("button", { name: "Show password" }));
    expect(passwordInput).toHaveAttribute("type", "text");

    fireEvent.click(screen.getByRole("button", { name: "Hide password" }));
    expect(passwordInput).toHaveAttribute("type", "password");

    fireEvent.change(emailInput, { target: { value: "AriesXpert@gmail.com" } });
    expect(screen.getByRole("link", { name: /Forgot password\?/i })).toHaveAttribute(
      "href",
      expect.stringMatching(/^\/forgot-password\/?\?email=ariesxpert%40gmail\.com$/)
    );
  });

  it("prefills email on ForgotPasswordPage, handles success, and renders server ApiClientError message on 503", async () => {
    mockSearchGet.mockImplementation((key) => (key === "email" ? "ariesxpert@gmail.com" : null));

    vi.mocked(apiClient.post).mockRejectedValueOnce(
      new ApiClientError(
        503,
        "EMAIL_DELIVERY_FAILED",
        "We could not deliver the password reset email right now."
      )
    );

    render(<ForgotPasswordPage />);

    const emailInput = screen.getByLabelText(/Email Address/i) as HTMLInputElement;
    expect(emailInput.value).toBe("ariesxpert@gmail.com");

    fireEvent.click(screen.getByRole("button", { name: /Send Reset Link/i }));

    await waitFor(() => {
      expect(apiClient.post).toHaveBeenCalledWith(
        "/auth/forgot-password",
        { email: "ariesxpert@gmail.com" },
        { skipAuth: true }
      );
      expect(screen.getByRole("alert")).toHaveTextContent(
        "We could not deliver the password reset email right now."
      );
    });

    vi.mocked(apiClient.post).mockResolvedValueOnce({
      sent: true,
      message: "If an active account exists for this email address, a password reset link has been sent.",
    });

    fireEvent.click(screen.getByRole("button", { name: /Send Reset Link/i }));

    await waitFor(() => {
      expect(
        screen.getByText(/If an active account exists for this email address, a password reset link has been sent\./i)
      ).toBeInTheDocument();
    });
  });

  it("shows Resend Verification Link on EMAIL_NOT_VERIFIED login error and handles success or 503 failure", async () => {
    vi.mocked(apiClient.post).mockRejectedValueOnce(
      new ApiClientError(
        403,
        "EMAIL_NOT_VERIFIED",
        "Please verify your email address before signing in."
      )
    );

    render(<LoginPage />);

    fireEvent.change(screen.getByLabelText(/Email Address/i), {
      target: { value: "Student.New@physiosphere.in" },
    });
    fireEvent.change(screen.getByLabelText("Password"), {
      target: { value: "Student@123456" },
    });
    fireEvent.click(screen.getByRole("button", { name: /^Sign In$/i }));

    await waitFor(() => {
      expect(screen.getByRole("alert")).toHaveTextContent(
        "Please verify your email address before signing in."
      );
    });

    const resendBtn = screen.getByRole("button", { name: /Resend Verification Link/i });
    expect(resendBtn).toBeInTheDocument();

    vi.mocked(apiClient.post).mockResolvedValueOnce({
      sent: true,
      message: "If an unverified account exists for this email address, a new verification link has been sent.",
    });

    fireEvent.click(resendBtn);

    await waitFor(() => {
      expect(apiClient.post).toHaveBeenLastCalledWith(
        "/auth/resend-verification",
        { email: "student.new@physiosphere.in" },
        { skipAuth: true }
      );
      expect(
        screen.getByText(/a new verification link has been sent\./i)
      ).toBeInTheDocument();
    });
  });
});
