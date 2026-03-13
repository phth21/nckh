import React, { useState } from 'react';
import DynamicTable from '../../components/dynamicTable';
import * as utils from "../../components/utils/utils";
import { 
  Clock, CheckCircle, ShieldAlert, ExternalLink, ArrowUpDown, 
  Filter, Download, Search, Send, History, ClipboardCheck, AlertCircle 
} from 'lucide-react';

const Approval = () => {
  const [activeTab, setActiveTab] = useState('create'); // 'create', 'history', 'results'

  // --- MOCK DATA (Dữ liệu mẫu) ---
  const [pendingItems, setPendingItems] = useState([
    { id: 1, signerName: "Alice Johnson", copyIssueDate: "20/02/2026", holderName: "Nguyen Van A", diplomaSerial: "B123456", copyQuantity: 2, status: 'pending' },
    { id: 2, signerName: "Robert Chen", copyIssueDate: "19/02/2026", holderName: "Tran Thi B", diplomaSerial: "C789012", copyQuantity: 1, status: 'pending' },
  ]);

  const historyData = [
    { id: 101, requestDate: "18/02/2026", type: "Văn bằng", requester: "Phòng đào tạo", status: "Đang xử lý" },
    { id: 102, requestDate: "15/02/2026", type: "Bản sao", requester: "Phòng hành chính", status: "Hoàn thành" },
  ];

  // --- HANDLERS ---
  const handleDiplomaSubmit = async (data) => {
    try {
      const txHash = await utils.startBulkProcess("diploma", [data]);
      console.log("TX:", txHash);
      alert("Đã gửi yêu cầu phê duyệt thành công!");
    } catch (err) {
      console.error(err);
    }
  };

  // --- COLUMNS DEFINITION ---
  const createColumns = [
    { 
      header: "Người ký & Ngày cấp", 
      render: (row) => (
        <div>
          <div className="font-bold text-slate-700 text-sm">{row.signerName}</div>
          <div className="text-[11px] text-slate-400 italic">{row.copyIssueDate}</div>
        </div>
      )
    },
    { header: "Người được cấp", key: "holderName" },
    { header: "Số hiệu bằng", key: "diplomaSerial" },
    { 
      header: "Số lượng", 
      render: (row) => <span className="px-3 py-1 bg-blue-50 text-blue-600 rounded-lg text-xs font-bold">{row.copyQuantity} bản</span>
    }
  ];

  const historyColumns = [
    { header: "Ngày yêu cầu", key: "requestDate" },
    { header: "Loại hình", key: "type" },
    { header: "Người yêu cầu", key: "requester" },
    { 
      header: "Trạng thái", 
      render: (row) => (
        <span className={`px-2 py-1 rounded-full text-[10px] font-bold uppercase ${row.status === 'Hoàn thành' ? 'bg-green-100 text-green-600' : 'bg-amber-100 text-amber-600'}`}>
          {row.status}
        </span>
      )
    }
  ];

  return (
    <div className="space-y-6 max-w-7xl mx-auto p-4">
      {/* HEADER & TABS */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-1 flex gap-1 w-fit">
        <TabButton active={activeTab === 'create'} onClick={() => setActiveTab('create')} icon={<Send size={16}/>} label="Tạo yêu cầu" />
        <TabButton active={activeTab === 'history'} onClick={() => setActiveTab('history')} icon={<History size={16}/>} label="Lịch sử yêu cầu" />
        <TabButton active={activeTab === 'results'} onClick={() => setActiveTab('results')} icon={<ClipboardCheck size={16}/>} label="Kết quả phê duyệt" />
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        {/* TOOLBAR */}
        <div className="p-6 border-b border-slate-100 flex flex-col md:flex-row justify-between items-center gap-4">
          <h3 className="text-lg font-bold text-blue-900 uppercase tracking-tight">
            {activeTab === 'create' && "Danh sách chờ gửi phê duyệt"}
            {activeTab === 'history' && "Nhật ký gửi yêu cầu"}
            {activeTab === 'results' && "Kết quả trả về từ hệ thống"}
          </h3>

          <div className="flex flex-wrap items-center gap-3">
            <div className="relative group">
              <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-slate-400"><Search size={14} /></span>
              <input type="text" placeholder="Tìm kiếm..." className="bg-slate-50 border border-slate-200 text-xs rounded-xl py-2 pl-9 pr-4 outline-none focus:border-blue-400 w-48 transition-all" />
            </div>
            <button className="p-2 bg-slate-50 border border-slate-200 rounded-xl hover:bg-slate-100 text-slate-600 transition-colors"><Filter size={16} /></button>
          </div>
        </div>

        {/* DYNAMIC CONTENT BASED ON TAB */}
        <div className="min-h-[400px]">
          {activeTab === 'create' && (
            <DynamicTable 
              columns={createColumns} 
              data={pendingItems} 
              showActions={true} 
              onApprove={handleDiplomaSubmit}
              onReject={(row) => console.log("Hủy yêu cầu:", row)}
            />
          )}

          {activeTab === 'history' && (
            <DynamicTable 
              columns={historyColumns} 
              data={historyData} 
              showActions={false}
            />
          )}

          {activeTab === 'results' && (
            <div className="flex flex-col items-center justify-center py-20 text-slate-400">
              <AlertCircle size={48} strokeWidth={1} className="mb-3 opacity-20" />
              <p className="text-sm italic">Chưa có kết quả phản hồi mới nào từ Blockchain.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

// Component con cho Tab Button cho gọn
const TabButton = ({ active, onClick, icon, label }) => (
  <button
    onClick={onClick}
    className={`flex items-center gap-2 px-6 py-2.5 rounded-xl text-sm font-semibold transition-all ${
      active ? 'bg-blue-600 text-white shadow-md' : 'text-slate-500 hover:bg-slate-100'
    }`}
  >
    {icon}
    {label}
  </button>
);

export default Approval;