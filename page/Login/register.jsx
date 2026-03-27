import React, { useState, useEffect } from 'react';
import { usePrivy, useLoginWithEmail, useWallets } from '@privy-io/react-auth';
import { Mail, Lock, ChevronLeft, Loader2 } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { createModularAccountAlchemyClient } from "@alchemy/aa-alchemy";
import { WalletClientSigner } from "@alchemy/aa-core";
import { createWalletClient, custom,http } from "viem";
import { sepolia } from "viem/chains";
import {getWalletFromDB} from "../../services/authServices";




const RegisterPage = () => {
  const navigate = useNavigate();
  const { authenticated, user } = usePrivy();
  const { sendCode, loginWithCode } = useLoginWithEmail();
  const { wallets } = useWallets();
  
  const [emailInput, setEmailInput] = useState("");
  const [otpInput, setOtpInput] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  
  const [step, setStep] = useState("ENTER_EMAIL"); 
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  useEffect(() => {
    if (authenticated && user) setStep("SET_PASSWORD");
  }, [authenticated, user]);

  const handleSendCode = async () => {
    const email = emailInput.trim().toLowerCase();
    if (!email.endsWith('.edu') && !email.endsWith('.edu.vn')) {
      setErrorMessage("Vui lòng sử dụng email đại học (.edu hoặc .edu.vn)");
      return;
    }

    setIsLoading(true);
    setErrorMessage("");
    try {
      await sendCode({ email: email });
      setStep("ENTER_OTP");
    } catch (err) {
      setErrorMessage("Không thể gửi mã. Vui lòng kiểm tra lại kết nối.");
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleVerifyOtp = async () => {
    if (otpInput.length !== 6) return;
    setIsLoading(true);
    setErrorMessage("");
    try {
      await loginWithCode({ email: emailInput.trim().toLowerCase(), code: otpInput });
    } catch (err) {
      setErrorMessage("Mã xác nhận không đúng hoặc đã hết hạn.");
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleCreateSmartWallet = async () => {
  if (isLoading) return; 

  if (password.length < 8 || password !== confirmPassword) {
    setErrorMessage("Mật khẩu không khớp hoặc quá ngắn.");
    return;
  }

  const ALCHEMY_API_KEY = import.meta.env.VITE_ALCHEMY_API_KEY;
  const GAS_POLICY_ID = import.meta.env.VITE_ALCHEMY_GAS_POLICY_ID;

  if (!ALCHEMY_API_KEY || !GAS_POLICY_ID) {
    setErrorMessage("Thiếu cấu hình Alchemy ENV");
    return;
  }

  setIsLoading(true);
  try {
    let embeddedWallet = wallets.find(
      (w) => w.connectorType === 'embedded' || w.walletClientType === 'privy'
    );
    const existingWallet = await getWalletFromDB(emailInput, true);
    if (!existingWallet) {
      setErrorMessage("Bạn đã có Smart Wallet. Không thể tạo lại.");
      return;
    }

    for (let i = 0; i < 10 && !embeddedWallet; i++) {
      await new Promise(resolve => setTimeout(resolve, 300));
      embeddedWallet = wallets.find(
        (w) => w.connectorType === 'embedded' || w.walletClientType === 'privy'
      );
    }

    if (!embeddedWallet?.address) {
      throw new Error("Wallet chưa sẵn sàng");
    }

    const privyProvider = await embeddedWallet.getEthereumProvider();

    const walletClient = createWalletClient({
      chain: sepolia,
      transport: custom(privyProvider),
      account: embeddedWallet.address,
    });

    const signer = new WalletClientSigner(walletClient, "privy");

    const rpcUrl = `https://eth-sepolia.g.alchemy.com/v2/${ALCHEMY_API_KEY}`;

    
    const smartAccountClient = await createModularAccountAlchemyClient({
      chain: sepolia,
      signer,
      transport: http(rpcUrl),
      rpcUrl, 
      gasManagerConfig: {
        policyId: GAS_POLICY_ID,
      },
    });

    const smartAccountAddress = await smartAccountClient.getAddress();

    // console.log("Thành công! Ví AA:", smartAccountAddress);
    const save = await getWalletFromDB(emailInput, false, password, smartAccountAddress);
    console.log(save);
    console.log("Thành công! Ví AA:", smartAccountAddress);
    navigate("/dashboard");
  } catch (err) {
    console.error("Lỗi tạo ví AA:", err);
    setErrorMessage(`Lỗi: ${err.message || "Không thể khởi tạo ví AA"}`);
  } finally {
    setIsLoading(false);
  }
};
  return (
    <div className="min-h-screen flex bg-slate-50 font-sans">
      <div className="hidden lg:flex w-1/2 items-center justify-center bg-gradient-to-br from-blue-50 to-white overflow-hidden">
        <img src="/images/a.jpg" alt="decoration" className="w-full h-full object-cover" />
      </div>

      <div className="flex w-full lg:w-1/2 items-center justify-center px-6">
        <div className="w-full max-w-md p-10 bg-white shadow-xl rounded-3xl lg:bg-transparent lg:shadow-none">
          
          {step === "ENTER_OTP" && (
            <button onClick={() => setStep("ENTER_EMAIL")} className="flex items-center text-slate-400 hover:text-blue-600 mb-6 transition-colors">
              <ChevronLeft size={18} /> <span className="text-sm font-medium ml-1">Đổi Email</span>
            </button>
          )}

          <div className="mb-8 text-center">
            <h1 className="text-3xl font-bold text-blue-900">
              {step === "SET_PASSWORD" ? "Bảo mật ví" : "Chào mừng tới"}
            </h1>
            <h2 className="text-3xl font-bold text-blue-600">VCertificate</h2>
            <p className="text-slate-400 text-sm mt-2">
              {step === "ENTER_EMAIL" && "Đăng ký bằng email sinh viên của bạn"}
              {step === "ENTER_OTP" && `Nhập mã 6 số đã gửi tới ${emailInput}`}
              {step === "SET_PASSWORD" && "Thiết lập mật khẩu cho ví Smart Wallet của bạn"}
            </p>
          </div>

          {errorMessage && (
            <div className="mb-6 p-4 bg-red-50 text-red-600 text-xs rounded-xl border border-red-100 font-bold animate-pulse">
              {errorMessage}
            </div>
          )}

          {step === "ENTER_EMAIL" && (
            <div className="space-y-4">
              <div className="flex items-center border border-slate-200 rounded-xl px-4 py-3 bg-white focus-within:border-blue-500 focus-within:ring-2 focus-within:ring-blue-100 transition">
                <Mail size={18} className="text-slate-400" />
                <input
                  type="email"
                  placeholder="name@university.edu.vn"
                  className="bg-transparent outline-none ml-3 w-full text-sm"
                  value={emailInput}
                  onChange={(e) => setEmailInput(e.target.value)}
                />
              </div>
              <button
                onClick={handleSendCode}
                disabled={isLoading || !emailInput}
                className="w-full py-3 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-xl transition shadow-md flex justify-center items-center"
              >
                {isLoading ? <Loader2 className="animate-spin" size={20} /> : "Gửi mã xác nhận"}
              </button>
            </div>
          )}

          {step === "ENTER_OTP" && (
            <div className="space-y-6">
              <input
                type="text"
                maxLength={6}
                placeholder="000000"
                className="w-full text-center text-4xl font-mono tracking-[0.3em] outline-none py-2 border-b-2 border-slate-200 focus:border-blue-600 bg-transparent text-slate-700"
                value={otpInput}
                onChange={(e) => setOtpInput(e.target.value.replace(/\D/g, ""))}
                autoFocus
              />
              <button
                onClick={handleVerifyOtp}
                disabled={isLoading || otpInput.length < 6}
                className="w-full py-3 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-xl transition shadow-md flex justify-center items-center"
              >
                {isLoading ? <Loader2 className="animate-spin" size={20} /> : "Xác minh & Tiếp tục"}
              </button>
            </div>
          )}

          {step === "SET_PASSWORD" && (
            <div className="space-y-4">
              <div className="flex items-center border border-slate-200 rounded-xl px-4 py-3 bg-white focus-within:border-blue-500 transition">
                <Lock size={18} className="text-slate-400" />
                <input
                  type="password"
                  placeholder="Mật khẩu mới (ít nhất 8 ký tự)"
                  className="bg-transparent outline-none ml-3 w-full text-sm"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
              </div>
              <div className="flex items-center border border-slate-200 rounded-xl px-4 py-3 bg-white focus-within:border-blue-500 transition">
                <Lock size={18} className="text-slate-400" />
                <input
                  type="password"
                  placeholder="Xác nhận mật khẩu"
                  className="bg-transparent outline-none ml-3 w-full text-sm"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                />
              </div>
              <button
                onClick={handleCreateSmartWallet}
                disabled={isLoading}
                className="w-full py-4 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-2xl transition shadow-lg flex justify-center items-center gap-2"
              >
                {isLoading ? <Loader2 className="animate-spin" size={20} /> : "Hoàn tất tạo tài khoản"}
              </button>
            </div>
          )}

          <div className="text-center text-slate-400 my-8 text-sm">───────── Hoặc ─────────</div>
          <button
            className="w-full py-3 border border-slate-200 rounded-xl font-semibold text-slate-600 hover:bg-slate-50 transition"
            onClick={() => navigate("/login")}
          >
            Đã có tài khoản? Đăng nhập
          </button>
        </div>
      </div>
    </div>
  );
};

export default RegisterPage;