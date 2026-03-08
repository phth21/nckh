import React, { useState } from "react";
import { ethers } from "ethers";
import axios from "axios";

/* ================= CONFIGURATION ================= */
const BASE_URL = "http://localhost:5056/api/Contract";
const SAFE_ADDRESS = "0x383816308FaFE98EBe527752583662161E1A324C";
const DIPLOMA_CONTRACT = "0x4973036EC499bDa5710e471CbA492Ad212DFd1C1";

const SAFE_ABI = [
  "function nonce() view returns (uint256)",
  "function isOwner(address) view returns (bool)",
  "function getOwners() view returns (address[])",
  "function getTransactionHash(address,uint256,bytes,uint8,uint256,uint256,uint256,address,address,uint256) view returns (bytes32)",
  "function execTransaction(address to,uint256 value,bytes data,uint8 operation,uint256 safeTxGas,uint256 baseGas,uint256 gasPrice,address gasToken,address refundReceiver,bytes signatures) returns (bool)"
];

const DIPLOMA_DEBUG_ABI = [
  "function owner() view returns (address)",
  "function replaceDiploma(string _oldId, string _adjustmentContent, (\
string holderName,\
string citizenId,\
string birthDate,\
string birthPlace,\
string gender,\
string ethnicity,\
string nationality,\
string major,\
uint256 graduationYear,\
string graduationRank,\
string serialNumber,\
string Id,\
string recipientSignatureName,\
string notes,\
bytes32 documentHash,\
string arweaveId,\
uint256 issueTimestamp,\
bool isValid,\
uint256 amendmentCount\
) _newInfo)"
];



/* ================= UTILS ================= */
const bigIntReplacer = (key, value) => (typeof value === "bigint" ? value.toString() : value);

function normalizeBytes32(hash) {
  if (!hash) return ethers.ZeroHash;
  let clean = hash.startsWith("0x") ? hash.slice(2) : hash;
  return "0x" + clean.padStart(64, "0");
}

export default function DiplomaSafeFinal() {
  const [account, setAccount] = useState("");
  const [status, setStatus] = useState("Idle");
  const [busy, setBusy] = useState(false);

  async function connect() {
    const provider = new ethers.BrowserProvider(window.ethereum);
    const [acc] = await provider.send("eth_requestAccounts", []);
    setAccount(acc);
  }

  function buildSafeTxTypedData(calldata, safeNonce, chainId) {
    return {
      domain: {
      
        chainId,
        verifyingContract: SAFE_ADDRESS
      },
      types: {
        EIP712Domain: [
         
          { name: "chainId", type: "uint256" },
          { name: "verifyingContract", type: "address" }
        ],
        SafeTx: [
          { name: "to", type: "address" },
          { name: "value", type: "uint256" },
          { name: "data", type: "bytes" },
          { name: "operation", type: "uint8" },
          { name: "safeTxGas", type: "uint256" },
          { name: "baseGas", type: "uint256" },
          { name: "gasPrice", type: "uint256" },
          { name: "gasToken", type: "address" },
          { name: "refundReceiver", type: "address" },
          { name: "nonce", type: "uint256" }
        ]
      },
      primaryType: "SafeTx",
      message: {
        to: DIPLOMA_CONTRACT,
        value: 0n,
        data: calldata,
        operation: 0,
        safeTxGas: 0n,
        baseGas: 0n,
        gasPrice: 0n,
        gasToken: ethers.ZeroAddress,
        refundReceiver: ethers.ZeroAddress,
        nonce: BigInt(safeNonce)
      }
    };
  }

  async function startProcess() {
    if (busy) return;
    setBusy(true);
    setStatus("🚀 Starting...");

    // try
     {
      const provider = new ethers.BrowserProvider(window.ethereum);
      const signer = await provider.getSigner();
      const network = await provider.getNetwork();
      const chainId = Number(network.chainId);

      // --- BƯỚC 1: KIỂM TRA QUYỀN CHỦ SỞ HỮU ---
      const dipContract = new ethers.Contract(DIPLOMA_CONTRACT, DIPLOMA_DEBUG_ABI, provider);
      const currentOwnerSC = await dipContract.owner();
      
      console.group("🛡️ PERMISSION DIAGNOSTICS");
      console.log("Safe Address:", SAFE_ADDRESS);
      console.log("Contract Owner:", currentOwnerSC);
      if (currentOwnerSC.toLowerCase() !== SAFE_ADDRESS.toLowerCase()) {
         console.warn("Lưu ý: Safe chưa phải owner của Diploma Contract.");
      }
      console.groupEnd();

      // --- BƯỚC 2: LẤY CALLDATA TỪ API (GIỮ NGUYÊN DTO CŨ) ---
      const safeContract = new ethers.Contract(SAFE_ADDRESS, SAFE_ABI, signer);
      const safeNonce = await safeContract.nonce();

      const diplomaDto = {
        oldId: "468bbda4-c9b5-458f-9fe4-a4d8e1e0328e",
       
        content: "Cập nhật dữ liệu qua Safe Multisig",
        newInfo: { 
          serialNumber: "DIP-" + Date.now().toString(),
          holderName: "Pham Van C",
          citizenId: Date.now().toString(),
          birthDate: "2000-03-01",
          birthPlace: "Hanoi",
          gender: "Male",
          ethnicity: "Kinh",
          nationality: "Vietnam",
          major: "Blockchain",
          graduationYear: 2025,
          graduationRank: "Excellent",
          Id: "none",
          recipientSignatureName: "Pham Van C",
          notes: "Good student",
          documentHash: normalizeBytes32("3f8b2c4e9d1a7f6c5b0e2a4d9c7f8e1b6a3c5d9e2f4a8b7c6d1e0f9a2b4c8f"),
          issueTimestamp : 12121212,
          isValid : true,
          arweaveId: "arweave-xyz",
          amendmentCount: 0
        }
      };

      setStatus("📦 Fetching Calldata...");
      const { data: cRes } = await axios.post(`${BASE_URL}/revoke/calldata`, diplomaDto);
      console.log(cRes);
      const { calldata, txId } = cRes;

      if (!calldata || calldata === "0x") {
  throw new Error("❌ Backend returned EMPTY calldata. DTO / ABI mismatch.");
}


      // --- BƯỚC 4: KIỂM TRA HASH VÀ KÝ (EIP-712) ---
      const typedData = buildSafeTxTypedData(calldata, safeNonce, chainId);
      const chainHash = await safeContract.getTransactionHash(
        DIPLOMA_CONTRACT, 0, calldata, 0, 0, 0, 0,
        ethers.ZeroAddress, ethers.ZeroAddress, safeNonce
      );
      const feHash = ethers.TypedDataEncoder.hash(typedData.domain, { SafeTx: typedData.types.SafeTx }, typedData.message);
      
      console.log("Hash Match:", feHash === chainHash);

      setStatus("✍️ Signing...");
      const signature = await signer.signTypedData(typedData.domain, { SafeTx: typedData.types.SafeTx }, typedData.message);

      // --- BƯỚC 3: STATIC CALL (KIỂM TRA LỖI REVERT TRƯỚC KHI KÝ) ---
      setStatus("🔍 Simulating Transaction...");
//       try {
//           console.log(calldata);
//           console.log(diplomaDto.newInfo.documentHash);
//              console.log(diplomaDto.newInfo.documentHash.length);
//              console.log("Length:", diplomaDto.newInfo.documentHash.length);
// console.log("Is hex string:", ethers.isHexString(diplomaDto.newInfo.documentHash));
// console.log("Is bytes32:", ethers.isHexString(diplomaDto.newInfo.documentHash, 32));
// console.log("Raw value:", JSON.stringify(diplomaDto.newInfo.documentHash));
// console.log("CALLEDATA RAW:", calldata);
// console.log("CALLEDATA LENGTH:", calldata?.length);

//           console.log(diplomaDto);
//           const dipInterface = new ethers.Interface(DIPLOMA_DEBUG_ABI);
//           // Decode calldata để lấy các tham số truyền vào
//           const decoded = dipInterface.decodeFunctionData("replaceDiploma", calldata);
          
//           // Giả lập cuộc gọi từ Safe Address
//           await dipContract.replaceDiploma.staticCall(
//               decoded[0], decoded[1], decoded[2],
//               { from: SAFE_ADDRESS }
//           );
//           console.log("✅ Simulation Successful: Logic is valid.");
//       } catch (simError) {
//           console.group("🛑 STATIC CALL FAILED (REVERT REASON)");
//           console.error("Reason:", simError.reason || simError.message);
//           console.error("Error Object:", simError);
//           console.groupEnd();
//           // Quăng lỗi ra để catch bên ngoài xử lý hiển thị status
//           throw new Error(`SC Revert: ${simError.reason || "Dữ liệu calldata không hợp lệ"}`);
//       }
try {
    await dipContract.replaceDiploma.staticCall(
        diplomaDto.oldId,
        diplomaDto.content,
        diplomaDto.newInfo,
        { from: SAFE_ADDRESS }
    );

    console.log("✅ Simulation Successful: Logic is valid.");
} catch (simError) {
    console.group("🛑 STATIC CALL FAILED (REVERT REASON)");
    console.error("Reason:", simError.reason || simError.message);
    console.error("Error Object:", simError);
    console.groupEnd();

    throw new Error(`SC Revert: ${simError.reason || "Invalid data"}`);
}

      // --- BƯỚC 5: GỬI CHỮ KÝ VÀ THỰC THI ---
      setStatus("📤 Submitting Signature...");
      const { data: signRes } = await axios.post(`${BASE_URL}/sign`, {
        txId,
        type: 1,
        typedDataJson: JSON.stringify(typedData, bigIntReplacer),
        signatureHex: signature,
        expectedSigner: account
      });

      if (signRes.status === "READY") {
        setStatus("🚀 Executing Transaction...");
        const combined = "0x" + signRes.signatures
            .sort((a, b) => a.signer.toLowerCase().localeCompare(b.signer.toLowerCase()))
            .map(s => s.signature.replace("0x", ""))
            .join("");

        const tx = await safeContract.execTransaction(
          DIPLOMA_CONTRACT, 0n, calldata, 0, 0n, 0n, 0n,
          ethers.ZeroAddress, ethers.ZeroAddress, combined,
          { gasLimit: 2000000 }
        );
        
        console.log("Tx Hash:", tx.hash);
        await tx.wait();
        setStatus("🎉 Giao dịch thành công!");
      } else {
        setStatus(`⏳ Chờ thêm chữ ký (${signRes.currentCount}/${signRes.requiredCount})`);
      }

    } 
    // catch (e) {
    //   console.error("StartProcess Error:", e);
    //   setStatus("❌ " + (e.reason || e.message));
    // } finally {
    //   setBusy(false);
    // }
  }

  return (
    <div style={{ padding: 40, fontFamily: "sans-serif" }}>
      <h2>Safe Multisig Diploma Manager</h2>
      <button onClick={connect} style={{ marginRight: 10 }}>Connect Wallet</button>
      <button onClick={startProcess} disabled={busy || !account}>
        {busy ? "Processing..." : "Sign & Execute"}
      </button>
      <div style={{ marginTop: 20, padding: 15, background: "#f0f0f0", borderRadius: 8 }}>
        <strong>Status:</strong> {status}
      </div>
    </div>
  );
}