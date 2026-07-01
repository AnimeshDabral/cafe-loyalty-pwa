import { useState, useEffect } from "react";
import StepDots from "./components/StepDots";
import SignupScreen from "./screens/SignupScreen";
import OtpScreen from "./screens/OtpScreen";
import EntryScreen from "./screens/EntryScreen";
import OffersScreen from "./screens/OffersScreen";
import PhoneScreen from "./screens/PhoneScreen";
import CounterScreen from "./screens/CounterScreen";
import SuccessScreen from "./screens/SuccessScreen";

export default function App() {
  const [user, setUser] = useState(null);
  const [tempUser, setTempUser] = useState(null);
  const [step, setStep] = useState(0);
  const [billAmount, setBillAmount] = useState(0);
  const [selectedOffer, setSelectedOffer] = useState(null);
  const [verificationPhone, setVerificationPhone] = useState("");

  // Load user session on mount
  useEffect(() => {
    const savedUser = localStorage.getItem("loyalty_user");
    if (savedUser) {
      try {
        const parsed = JSON.parse(savedUser);
        setUser(parsed);
        setStep(2); // Skip directly to Cafe Profile screen
      } catch (e) {
        console.error("Failed to parse user session", e);
      }
    }
  }, []);

  const handleLogout = () => {
    localStorage.removeItem("loyalty_user");
    setUser(null);
    setTempUser(null);
    setStep(0);
    setBillAmount(0);
    setSelectedOffer(null);
    setVerificationPhone("");
  };

  const handleSignupNext = (signupData) => {
    setTempUser(signupData);
    setStep(1); // Go to signup OTP screen
  };

  const handleAuthOtpNext = () => {
    // Save user session
    localStorage.setItem("loyalty_user", JSON.stringify(tempUser));
    setUser(tempUser);
    setStep(2); // Go to Entry Screen
  };

  const reset = () => {
    // If logged in, go back to Cafe Profile screen (Step 2)
    setBillAmount(0);
    setSelectedOffer(null);
    setVerificationPhone("");
    if (user) {
      setStep(2);
    } else {
      setStep(0);
    }
  };

  // Determine relative step index and total steps for progress bar
  const isNewUserFlow = !user;
  const totalSteps = isNewUserFlow ? 8 : 6;
  const currentStepDot = isNewUserFlow ? step : step - 2;

  return (
    <div className="app-shell">
      {/* Hide step dots on success screen (Step 7) */}
      {step < 7 && <StepDots current={currentStepDot} total={totalSteps} />}

      {step === 0 && (
        <SignupScreen onNext={handleSignupNext} />
      )}

      {step === 1 && (
        <OtpScreen
          phone={tempUser?.phone || ""}
          mode="auth"
          onNext={handleAuthOtpNext}
          onBack={() => setStep(0)}
        />
      )}

      {step === 2 && (
        <EntryScreen
          user={user}
          onLogout={handleLogout}
          onNext={(amount) => {
            setBillAmount(amount);
            setStep(3);
          }}
        />
      )}

      {step === 3 && (
        <OffersScreen
          billAmount={billAmount}
          onNext={(offer) => {
            setSelectedOffer(offer);
            setStep(4);
          }}
          onBack={() => setStep(2)}
        />
      )}

      {step === 4 && (
        <PhoneScreen
          billAmount={billAmount}
          selectedOffer={selectedOffer}
          userPhone={user?.phone || ""}
          onNext={(ph) => {
            setVerificationPhone(ph);
            setStep(5);
          }}
          onBack={() => setStep(3)}
        />
      )}

      {step === 5 && (
        <OtpScreen
          phone={verificationPhone}
          mode="coupon"
          onNext={() => setStep(6)}
          onBack={() => setStep(4)}
        />
      )}

      {step === 6 && (
        <CounterScreen
          billAmount={billAmount}
          selectedOffer={selectedOffer}
          onNext={() => setStep(7)}
          onBack={() => setStep(5)}
        />
      )}

      {step === 7 && (
        <SuccessScreen
          billAmount={billAmount}
          selectedOffer={selectedOffer}
          user={user}
          onReset={reset}
        />
      )}
    </div>
  );
}
