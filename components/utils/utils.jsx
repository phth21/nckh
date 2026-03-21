
import { ethers } from "ethers";
import axios from 'axios';
import React from "react";
import abi from "../abi.json";
export const SAFE_ABI = [
  "function nonce() view returns (uint256)",
  "function domainSeparator() view returns (bytes32)", // Thêm để debug domain separator
  "function getTransactionHash(address to,uint256 value,bytes data,uint8 operation,uint256 safeTxGas,uint256 baseGas,uint256 gasPrice,address gasToken,address refundReceiver,uint256 nonce) view returns (bytes32)",
  "function execTransaction(address to,uint256 value,bytes data,uint8 operation,uint256 safeTxGas,uint256 baseGas,uint256 gasPrice,address gasToken,address refundReceiver,bytes signatures) returns (bool)"
];

export const SIGNATURE_TYPE = { SAFETX: 1 };



export const bigIntReplacer = (key, value) => 
  typeof value === 'bigint' ? value.toString() : value;


export async function connect() {
    if (!window.ethereum) return alert("Install MetaMask");
    const provider = new ethers.BrowserProvider(window.ethereum);
    const [acc] = await provider.send("eth_requestAccounts", []);
    // setAccount(acc);
    console.log("Connected account:", acc);
  }

export function combineSignatures(list) {
    return (
      "0x" +
      [...list]
        .sort((a, b) => a.signer.toLowerCase().localeCompare(b.signer.toLowerCase()))
        .map((s) => s.signature.replace(/^0x/, ""))
        .join("")
    );
  }


  export  async function handleFileUpload(e, type) {
    const file = e.target.files[0];
    if (!file) return;
    const formData = new FormData();
    formData.append("file", file);

    try {
      console.log("📄 Reading CSV...");
      const { data } = await axios.post(`${import.meta.env.VITE_BASE_URL}Contract/readcsv?type=${type}`, formData);
      console.log(data);
      console.log(data.errors);
      if (data.errors.length!=0){
         const validationErrors = data.errors;
          let errorMessage = "";

          if (validationErrors) {
            const allErrors = Object.values(validationErrors).flat();
            
            errorMessage = allErrors.join("\n");
          } else {
            errorMessage = data.errors || "Đã có lỗi xảy ra!";
          }

          alert(errorMessage);
      }
      console.log(`Loaded ${data.data.length} diplomas`);
      console.log(data.data);
      return data.data;
    } catch (err) {
      console.log("❌ CSV error: " + err.message);
    }
  }


export async function startBulkProcess(type, dataList) {
  const chainId = "11155111";
  if (dataList.length === 0) return;

  console.log(import.meta.env.VITE_SAFE_ADDRESS)
  try {

    const provider = new ethers.BrowserProvider(window.ethereum);
    const signer = await provider.getSigner();
    const user = await signer.getAddress();
    
    const safe = new ethers.Contract(
      import.meta.env.VITE_SAFE_ADDRESS,
      SAFE_ABI,
      signer
    );

    const currentNonce = await safe.nonce();

    let apiUrl = "";

    switch (type) {

      case "diploma":
        apiUrl = `${import.meta.env.VITE_BASE_URL}Contract/diploma/bulk/calldata`;
        break;

      case "amend":
        apiUrl = `${import.meta.env.VITE_BASE_URL}amend/bulk/calldata`;
        break;

      case "revoke":
        apiUrl = `${import.meta.env.VITE_BASE_URL}Contract/revoke/bulk/calldata`;
        break;

      default:
        throw new Error("Invalid type");

    }

    console.log(apiUrl);
    console.log(JSON.stringify({
      dto: dataList,
      SafeNonce: Number(currentNonce)
    }));
    console.log(JSON.stringify({
      dto: dataList,
      SafeNonce: Number(currentNonce)
    }, null, 2));
    try {
const { data: bulk } = await axios.post(apiUrl, {
      dto: dataList,
      SafeNonce: Number(currentNonce)
    });

    

   
    // const { calldata,diplomaId } = bulk;
    console.log(bulk);
    const diplomaId = bulk.diplomaId
    const calldata = bulk.calldata;
    console.log(bulk.calldata);
    console.log(diplomaId);
    console.log(bulk.txId);
    // const id = diplomaid.map(item => item.modelId).join(',');
    const txId = bulk.txId;
    // console.log(id);

    const typedData = {
       domain: {
        chainId,
        verifyingContract: import.meta.env.VITE_SAFE_ADDRESS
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
        to: import.meta.env.VITE_MULTI_SEND_ADDRESS,
        value: 0n,
        data: calldata,
        operation: 0,
        safeTxGas: 0n,
        baseGas: 0n,
        gasPrice: 0n,
        gasToken: ethers.ZeroAddress,
        refundReceiver: ethers.ZeroAddress,
        nonce: BigInt(currentNonce)
      }
    
    };

    const signature = await signer.signTypedData(
      typedData.domain,
      { SafeTx: typedData.types.SafeTx },
      typedData.message
    );

    console.log(`${import.meta.env.VITE_BASE_URL}Contract/sign`);
    const { data: sigRes } = await axios.post(`${import.meta.env.VITE_BASE_URL}Contract/sign`, {
      TxId: txId,
      type: SIGNATURE_TYPE.SAFETX,
      signatureHex: signature,
      expectedSigner: user,
      typedDataJson: JSON.stringify(typedData, bigIntReplacer)
    });
    

    const combinedSigs = combineSignatures(sigRes.signatures);
    console.log(import.meta.env.VITE_MULTI_SEND_ADDRESS);
    const execTx = await safe.execTransaction(
      import.meta.env.VITE_MULTI_SEND_ADDRESS,
      0,
      calldata,
      1,
      0,
      0,
      0,
      ethers.ZeroAddress,
      ethers.ZeroAddress,
      combinedSigs
    );

    const receipt = await execTx.wait();
       if (receipt.status === 1) {
           
          
            await axios.post(`${import.meta.env.VITE_BASE_URL}Contract/database?`,diplomaId);
            
        } else {
           alert("Revert")
        }


    return execTx.hash;
    }
    catch (err) {
          const validationErrors = err.response?.data?.errors;
          let errorMessage = "";

          if (validationErrors) {
            const allErrors = Object.values(validationErrors).flat();
            
            errorMessage = allErrors.join("\n");
          } else {
            errorMessage = err.response?.data?.title || "Đã có lỗi xảy ra!";
          }

          alert(errorMessage);
}

  }
  catch (e){
    console.log(e);
  }

}


export async function sign(type, dataList){
  const chainId = "11155111";
  if (dataList.length === 0) return;

  console.log(import.meta.env.VITE_SAFE_ADDRESS)
  try {

    const provider = new ethers.BrowserProvider(window.ethereum);
    const signer = await provider.getSigner();
    const user = await signer.getAddress();
    
    const safe = new ethers.Contract(
      import.meta.env.VITE_SAFE_ADDRESS,
      SAFE_ABI,
      signer
    );

    const currentNonce = await safe.nonce();

    let apiUrl = `${import.meta.env.VITE_BASE_URL}Contract/calldata`;

   
    console.log(apiUrl);
    console.log(JSON.stringify({
      dataType: type,
      data:dataList
    }));
    
    try {
const { data: bulk } = await axios.post(apiUrl, [
  {
    dataType: type,
    data: dataList
  }
]);

    

   
    // const { calldata,diplomaId } = bulk;
    console.log(bulk);
    const txId = bulk.txId
    const calldata = bulk.calldata;
    const root = bulk.root;
    console.log(bulk.calldata);
    console.log(root);
    console.log(bulk.txId);
    // const id = diplomaid.map(item => item.modelId).join(',');
   
    // console.log(id);

        const typedData = {
       domain: {
        chainId,
        verifyingContract: import.meta.env.VITE_SAFE_ADDRESS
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
        to: import.meta.env.VITE_CONTRACT_ADDRESS,
        value: 0n,
        data: calldata,
        operation: 0,
        safeTxGas: 0n,
        baseGas: 0n,
        gasPrice: 0n,
        gasToken: ethers.ZeroAddress,
        refundReceiver: ethers.ZeroAddress,
        nonce: BigInt(currentNonce)
      }
    
    };
    alert("ua sao khong ky vay");


    const signature = await signer.signTypedData(
        typedData.domain, 
        { SafeTx: typedData.types.SafeTx }, 
        typedData.message
      );

      console.log(signature);

    console.log(`${import.meta.env.VITE_BASE_URL}Contract/sign`);
    const { data: sigRes } = await axios.post(`${import.meta.env.VITE_BASE_URL}Contract/sign`, {
      TxId: txId,
      type: SIGNATURE_TYPE.SAFETX,
      signatureHex: signature,
      expectedSigner: user,
      typedDataJson: JSON.stringify(typedData, bigIntReplacer)
    });
    

    const combinedSigs = combineSignatures(sigRes.signatures);
    console.log(import.meta.env.VITE_CONTRACT_ADDRESS);


    const execTx = await safe.execTransaction(
          import.meta.env.VITE_CONTRACT_ADDRESS, 0n, calldata, 0, 0n, 0n, 0n,
          ethers.ZeroAddress, ethers.ZeroAddress, combinedSigs
        );
    const iface = new ethers.Interface(abi);    
    const receipt = await execTx.wait();
       if (receipt.status === 1) {

        const diplomaIssuedTopic = iface.getEvent("DiplomaIssued").topicHash;

        const log = receipt.logs.find(l => l.topics[0] === diplomaIssuedTopic);

        if (log) {
          const parsed = iface.parseLog(log);
          const diplomaId = parsed.args.diplomaId;

          console.log("Diploma ID:", diplomaId.toString());
}
           
          alert ("ky thanh cong");
            // await axios.post(`${import.meta.env.VITE_BASE_URL}Contract/database?`,diplomaId);
            
        } else {
           alert("Revert")
        }


    return execTx.hash;
    }
    catch (err) {
          // const validationErrors = err.response?.data?.errors;
          // let errorMessage = "";

          // if (validationErrors) {
          //   const allErrors = Object.values(validationErrors).flat();
            
          //   errorMessage = allErrors.join("\n");
          // } else {
          //   errorMessage = err.response?.data?.title || "Đã có lỗi xảy ra!";
          // }

          alert(err);
          console.log(err);
}

  }
  catch (e){
    console.log(e);
  }
}