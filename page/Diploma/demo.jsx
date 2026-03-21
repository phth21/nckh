import React, { useState, useEffect } from 'react';
import { usePrivy, useLoginWithEmail } from '@privy-io/react-auth';
import { Mail, Lock, ShieldCheck, ChevronLeft, Loader2 } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

// ALCHEMY & VIEM IMPORTS
import { createModularAccountAlchemyClient } from "@alchemy/aa-alchemy";
import { polygonAmoy } from "viem/chains"; // Thay bằng chain bạn sử dụng
import { WalletClientSigner } from "@alchemy/aa-core";
import { createWalletClient, custom } from "viem";

const RegisterPage = () => {
  const navigate = useNavigate();
  const { authenticated, user } = usePrivy();
  const { sendCode, loginWithCode } = useLoginWithEmail();

  // States cho Form
  const [emailInput, setEmailInput] = useState("");
  const [otpInput, setOtpInput] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  
  // States cho UI luồng đăng ký
  const [step, setStep] = useState("ENTER_EMAIL"); 
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  // Tự động chuyển sang bước đặt mật khẩu khi Privy xác thực email thành công
  useEffect(() => {
    if (authenticated && user) {
      setStep("SET_PASSWORD");
    }
  }, [authenticated, user]);

  // --- BƯỚC 1: GỬI MÃ OTP ---
  const handleSendCode = async (e) => {
    if (e) e.preventDefault();
    const email = emailInput.trim().toLowerCase();

    if (!email.endsWith('.edu') && !email.endsWith('.edu.vn')) {
      setErrorMessage("Vui lòng sử dụng Email sinh viên (.edu.vn)");
      return;
    }

    setIsLoading(true);
    setErrorMessage("");
    try {
      // Truyền object để tránh lỗi "Email required"
      await sendCode({ email: email }); 
      setStep("ENTER_OTP");
    } catch (err) {
      console.error(err);
      setErrorMessage("Không thể gửi mã. Vui lòng kiểm tra lại email.");
    } finally {
      setIsLoading(false);
    }
  };

  // --- BƯỚC 2: XÁC THỰC OTP ---
  const handleVerifyOtp = async () => {
    if (otpInput.length !== 6) return;
    setIsLoading(true);
    setErrorMessage("");
    try {
      await loginWithCode({ 
        email: emailInput.trim().toLowerCase(), 
        code: otpInput 
      });
      // Khi thành công, useEffect phía trên sẽ tự nhảy sang bước SET_PASSWORD
    } catch (err) {
      setErrorMessage("Mã xác thực không chính xác hoặc đã hết hạn.");
    } finally {
      setIsLoading(false);
    }
  };

  // --- BƯỚC 3: TẠO SMART ACCOUNT (AA) ---
  const handleCreateSmartWallet = async () => {
    if (password.length < 8) {
      setErrorMessage("Mật khẩu ví phải có ít nhất 8 ký tự.");
      return;
    }
    if (password !== confirmPassword) {
      setErrorMessage("Mật khẩu xác nhận không khớp.");
      return;
    }

    setIsLoading(true);
    setErrorMessage("");

    try {
      // 1. Lấy EOA Provider từ Privy
      const privyProvider = await user.getEthereumProvider();
      
      // 2. Thiết lập Signer qua Viem
      const walletClient = createWalletClient({
        chain: polygonAmoy, 
        transport: custom(privyProvider),
      });
      const signer = new WalletClientSigner(walletClient, "privy");

      // 3. Khởi tạo Alchemy Smart Account Client
      const smartAccountClient = await createModularAccountAlchemyClient({
        apiKey: import.meta.env.VITE_ALCHEMY_API_KEY,
        chain: polygonAmoy,
        signer: signer,
        gasManagerConfig: {
          policyId: import.meta.env.VITE_ALCHEMY_GAS_POLICY_ID, // Paymaster ID
        },
      });

      // 4. Lấy địa chỉ ví AA thực tế
      const smartAccountAddress = smartAccountClient.getAddress();
      
      console.log("SUCCESS: Smart Account Created:", smartAccountAddress);

      // Ở đây bạn có thể gọi API Backend để lưu smartAccountAddress vào database
      // await myBackend.saveUser({ email: emailInput, wallet: smartAccountAddress });

      // Hoàn tất, chuyển về Dashboard
      navigate("/dashboard");
    } catch (err) {
      console.error("AA Creation Error:", err);
      setErrorMessage("Lỗi khởi tạo ví Smart Account. Vui lòng thử lại.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex bg-slate-50 font-sans">
      
      {/* TRÁI: DECOR */}
      <div className="hidden lg:flex w-1/2 items-center justify-center bg-gradient-to-br from-blue-50 to-white overflow-hidden border-r border-slate-100">
        <img
          src="/images/a.jpg"
          alt="VCertificate Decor"
          className="w-full h-full object-cover opacity-90"
        />
      </div>

      {/* PHẢI: FORM CHÍNH */}
      <div className="flex w-full lg:w-1/2 items-center justify-center px-6 py-12">
        <div className="w-full max-w-md">
          
          {/* Nút quay lại (Chỉ hiện ở bước OTP) */}
          {step === "ENTER_OTP" && (
            <button 
              onClick={() => setStep("ENTER_EMAIL")} 
              className="flex items-center text-slate-400 hover:text-blue-600 mb-8 transition-colors group"
            >
              <ChevronLeft size={18} className="group-hover:-translate-x-1 transition-transform" /> 
              <span className="text-sm font-medium ml-1">Thay đổi Email</span>
            </button>
          )}

          <div className="mb-10 text-center">
            <h1 className="text-3xl font-extrabold text-blue-900 tracking-tight">
              {step === "SET_PASSWORD" ? "Thiết lập bảo mật" : "Chào mừng đến với"}
            </h1>
            <h2 className="text-4xl font-black text-blue-600 mt-1">
              VCertificate
            </h2>
            <p className="text-slate-400 text-sm mt-3 leading-relaxed">
              {step === "ENTER_EMAIL" && "Đăng ký bằng Email sinh viên để nhận văn bằng số."}
              {step === "ENTER_OTP" && `Nhập mã xác thực vừa được gửi đến ${emailInput}`}
              {step === "SET_PASSWORD" && "Tạo mật khẩu để bảo vệ ví Smart Account của bạn."}
            </p>
          </div>

          {errorMessage && (
            <div className="mb-6 p-4 bg-red-50 text-red-600 text-xs rounded-2xl border border-red-100 font-bold animate-in fade-in zoom-in-95">
              {errorMessage}
            </div>
          )}

          {/* STEP 1: EMAIL */}
          {step === "ENTER_EMAIL" && (
            <form onSubmit={handleSendCode} className="space-y-5 animate-in fade-in slide-in-from-right-4 duration-500">
              <div>
                <label className="text-xs font-bold text-slate-500 uppercase ml-1">Email sinh viên</label>
                <div className="flex items-center border border-slate-200 rounded-2xl px-4 py-4 mt-2 bg-white focus-within:border-blue-500 focus-within:ring-4 focus-within:ring-blue-50 transition-all">
                  <Mail size={20} className="text-slate-300" />
                  <input
                    type="email"
                    placeholder="sv@university.edu.vn"
                    className="bg-transparent outline-none ml-3 w-full text-sm font-medium"
                    value={emailInput}
                    onChange={(e) => setEmailInput(e.target.value)}
                    required
                  />
                </div>
              </div>
              <button
                type="submit"
                disabled={isLoading || !emailInput}
                className="w-full py-4 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-2xl transition shadow-lg shadow-blue-100 active:scale-[0.98] flex justify-center items-center gap-2"
              >
                {isLoading ? <Loader2 className="animate-spin" size={20} /> : "Gửi mã xác nhận"}
              </button>
            </form>
          )}

          {/* STEP 2: OTP */}
          {step === "ENTER_OTP" && (
            <div className="space-y-8 animate-in fade-in slide-in-from-right-4 duration-500">
              <div className="flex justify-center">
                <input
                  type="text"
                  maxLength={6}
                  placeholder="000000"
                  className="w-full text-center text-5xl font-mono tracking-[0.3em] outline-none py-4 border-b-2 border-slate-200 focus:border-blue-600 bg-transparent text-slate-700"
                  value={otpInput}
                  onChange={(e) => setOtpInput(e.target.value.replace(/\D/g, ""))}
                  autoFocus
                />
              </div>
              <button
                onClick={handleVerifyOtp}
                disabled={isLoading || otpInput.length < 6}
                className="w-full py-4 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-2xl transition shadow-lg flex justify-center items-center gap-2"
              >
                {isLoading ? <Loader2 className="animate-spin" size={20} /> : "Xác thực & Tiếp tục"}
              </button>
            </div>
          )}

          {/* STEP 3: SET PASSWORD */}
          {step === "SET_PASSWORD" && (
            <div className="space-y-5 animate-in zoom-in-95 duration-500">
              <div className="space-y-4">
                <div>
                  <label className="text-xs font-bold text-slate-500 uppercase ml-1">Mật khẩu ví</label>
                  <div className="flex items-center border border-slate-200 rounded-2xl px-4 py-4 mt-2 bg-white focus-within:border-blue-500 focus-within:ring-4 focus-within:ring-blue-50 transition-all">
                    <Lock size={20} className="text-slate-300" />
                    <input
                      type="password"
                      placeholder="Tối thiểu 8 ký tự"
                      className="bg-transparent outline-none ml-3 w-full text-sm font-medium"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                    />
                  </div>
                </div>
                <div>
                  <label className="text-xs font-bold text-slate-500 uppercase ml-1">Xác nhận mật khẩu</label>
                  <div className="flex items-center border border-slate-200 rounded-2xl px-4 py-4 mt-2 bg-white focus-within:border-blue-500 focus-within:ring-4 focus-within:ring-blue-50 transition-all">
                    <Lock size={20} className="text-slate-300" />
                    <input
                      type="password"
                      placeholder="Nhập lại mật khẩu"
                      className="bg-transparent outline-none ml-3 w-full text-sm font-medium"
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                    />
                  </div>
                </div>
              </div>
              <button
                onClick={handleCreateSmartWallet}
                disabled={isLoading}
                className="w-full py-4 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-2xl transition shadow-lg mt-4 flex justify-center items-center gap-2"
              >
                {isLoading ? <Loader2 className="animate-spin" size={20} /> : "Hoàn tất tạo tài khoản"}
              </button>
            </div>
          )}

          {/* FOOTER */}
          <div className="mt-10 pt-8 border-t border-slate-100">
            <p className="text-center text-slate-400 text-sm mb-6">Bạn đã có tài khoản?</p>
            <button
              className="w-full py-4 border-2 border-slate-100 rounded-2xl font-bold text-slate-600 hover:bg-slate-50 hover:border-slate-200 transition-all active:scale-[0.99]"
              onClick={() => navigate("/login")}
            >
              Đăng nhập ngay
            </button>
          </div>

          <p className="mt-8 text-center text-[10px] text-slate-300 font-bold uppercase tracking-[0.2em]">
            Secured by Privy & Alchemy AA
          </p>
        </div>
      </div>
    </div>
  );
};

export default RegisterPage;