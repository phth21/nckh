/* eslint-disable no-unused-vars */
import React, { useState, useEffect } from 'react';
import { 
  Award, FileText, Calendar, MapPin, User, Baby, 
  ShieldCheck, ChevronLeft, ChevronRight, Mail, IdCard, Globe, Plus 
} from 'lucide-react';
import { getInfor } from "../../services/authServices";
import { useNavigate,useSearchParams } from 'react-router-dom';
import { jwtDecode } from "jwt-decode";

const Infor = () => {
  const [data, setData] = useState({
    diplomas: [],
    users: [],
    certificates: []
  });

  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [searchParams] = useSearchParams();
  const id = searchParams.get("id");

  const [diplomaPage, setDiplomaPage] = useState(1);
  const [certPage, setCertPage] = useState(1);
  const size = 5;

  const [isAdmin, setIsAdmin] = useState(false);
  const [userId, setUserId] = useState("");

  useEffect(() => {
    const token = localStorage.getItem("accessToken");
    if (!token) return;

    const decoded = jwtDecode(token);

    const role = decoded["http://schemas.microsoft.com/ws/2008/06/identity/claims/role"];
    if (role === "Admin") setIsAdmin(true);

    if (id != null) {
      setUserId(id);
    } else {
      setUserId(decoded["http://schemas.xmlsoap.org/ws/2005/05/identity/claims/name"]);
    }
  }, [id]);

  useEffect(() => {
    if (!userId) return;

    const fetchData = async () => {
      setLoading(true);
      try {
        const response = await getInfor(userId, diplomaPage, certPage, size);
        setData(response.data || response);
      } catch (error) {
        console.error("Lỗi lấy dữ liệu:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [userId, diplomaPage, certPage]);

  const user = data.users?.[0] || {};
  const fullName = `${user.lastName || ''} ${user.firstName || ''}`.trim();

  const InfoBox = ({ label, value, icon: Icon }) => (
    <div className="p-3 rounded-xl bg-slate-50 border border-slate-100">
      <p className="text-[10px] uppercase font-bold text-slate-400 mb-1 flex items-center gap-1">
        {Icon && <Icon size={12} />} {label}
      </p>
      <p className="font-bold text-sm text-slate-700">{value || "---"}</p>
    </div>
  );

  const PaginationControls = ({ currentPage, onPageChange, hasMore, label }) => (
    <div className="flex justify-center items-center gap-4 mt-6 py-2 border-t border-slate-50">
      <button 
        disabled={currentPage === 1}
        onClick={() => onPageChange(currentPage - 1)}
        className="p-1.5 rounded-full hover:bg-slate-200 disabled:opacity-30 transition-colors border border-slate-200"
      >
        <ChevronLeft size={18} />
      </button>
      <span className="text-xs font-bold text-slate-500 uppercase tracking-widest">
        {label} {currentPage}
      </span>
      <button 
        disabled={!hasMore}
        onClick={() => onPageChange(currentPage + 1)}
        className="p-1.5 rounded-full hover:bg-slate-200 disabled:opacity-30 transition-colors border border-slate-200"
      >
        <ChevronRight size={18} />
      </button>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#f8fafc] p-4 md:p-8 text-slate-700">
      <div className="max-w-6xl mx-auto space-y-8">
        
        <div className="bg-white rounded-3xl shadow-sm border border-slate-200 p-6 flex flex-col md:flex-row items-center gap-8">
          <img 
            src="../../public/images/avt.jpg"
            alt="Avatar" 
            className="w-24 h-24 object-cover rounded-2xl shadow-md border border-gray-200" 
          />
          <div className="flex-1 text-center md:text-left">
            <h1 className="text-3xl font-black text-slate-800 uppercase tracking-tight">
              {fullName || "Hồ sơ cá nhân"}
            </h1>
            <div className="flex flex-wrap justify-center md:justify-start gap-4 mt-2 text-sm font-medium text-slate-500">
              <span className="flex items-center gap-1 text-blue-600 font-bold">
                <ShieldCheck size={16}/> Đã xác thực
              </span>
              <span className="flex items-center gap-1">
                <Globe size={16}/> {user.nationality || "Việt Nam"}
              </span>
            </div>
          </div>

          {isAdmin && (
            <button
              onClick={() => navigate(`/issue?id=${userId}`)}
              className="flex items-center gap-2 bg-green-600 hover:bg-green-700 text-white text-xs font-bold py-2.5 px-4 rounded-xl transition-all shadow-lg shadow-green-100 active:scale-95"
            >
              <Plus size={16} />
              Cấp phát văn bằng
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          <div className="lg:col-span-4">
            <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6 sticky top-8">
              <h2 className="text-xs font-black text-slate-400 uppercase tracking-widest mb-6 border-b pb-2">
                Lý lịch trích ngang
              </h2>
              <div className="grid grid-cols-1 gap-3">
                <InfoBox label="Số định danh (CCCD)" value={user.citizenId} icon={IdCard} />
                <InfoBox label="Ngày sinh" value={user.birthDate} icon={Baby} />
                <InfoBox label="Nơi sinh" value={user.birthPlace} icon={MapPin} />
                <InfoBox label="Dân tộc" value={user.ethnicity} icon={User} />
                <InfoBox label="Email liên hệ" value={user.email} icon={Mail} />
              </div>
            </div>
          </div>

          <div className="lg:col-span-8 space-y-12">
            
            <section className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm">
              <h3 className="flex items-center gap-2 font-black text-slate-800 uppercase text-sm mb-6">
                <div className="p-1.5 bg-blue-600 rounded-lg text-white shadow-lg shadow-blue-100">
                  <FileText size={16}/>
                </div>
                Danh sách Văn bằng
              </h3>

              <div className="space-y-4 min-h-[200px]">
                {data.diplomas?.map((dp, idx) => (
                  <div 
                    key={idx} 
                    onClick={() => navigate(`/show?id=${dp.id}`)} 
                    className="bg-slate-50/50 p-5 rounded-2xl border border-slate-100 flex justify-between items-center hover:bg-white hover:border-blue-200 transition-all group cursor-pointer"
                  >
                    <div>
                      <p className="text-[10px] font-bold text-blue-500 uppercase mb-1">
                        Số hiệu: {dp.serial}
                      </p>
                      <h4 className="font-bold text-slate-800 uppercase group-hover:text-blue-700 transition-colors">
                        {dp.major}
                      </h4>
                      <div className="flex gap-4 mt-1 text-xs text-slate-500">
                        <span className="flex items-center gap-1 font-bold">
                          <Award size={14} className="text-orange-500"/> {dp.rank}
                        </span>
                        <span className="flex items-center gap-1">
                          <Calendar size={14}/> Khóa {dp.year}
                        </span>
                      </div>
                    </div>
                    <div className="opacity-0 group-hover:opacity-100 transition-opacity">
                      <ChevronRight size={20} className="text-blue-500" />
                    </div>
                  </div>
                ))}
                {data.diplomas?.length === 0 && (
                  <p className="text-sm italic text-slate-400 py-4 text-center">
                    Chưa có dữ liệu văn bằng.
                  </p>
                )}
              </div>

              <PaginationControls 
                label="Văn bằng trang"
                currentPage={diplomaPage}
                onPageChange={setDiplomaPage}
                hasMore={data.diplomas?.length === size}
              />
            </section>

            <section className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm">
              <h3 className="flex items-center gap-2 font-black text-slate-800 uppercase text-sm mb-6">
                <div className="p-1.5 bg-purple-600 rounded-lg text-white shadow-lg shadow-purple-100">
                  <Award size={16}/>
                </div>
                Chứng chỉ chuyên môn
              </h3>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 min-h-[200px]">
                {data.certificates?.map((ce, idx) => (
                  <div key={idx} className="bg-slate-50/50 p-4 rounded-xl border border-slate-100 hover:bg-white hover:border-purple-200 transition-all shadow-sm">
                    <div className="flex justify-between items-start mb-2">
                      <span className="px-2 py-0.5 bg-purple-50 text-purple-700 text-[10px] font-bold rounded-md uppercase border border-purple-100">
                        Type: {ce.type}
                      </span>
                      <span className="font-black text-slate-800 text-lg leading-none">
                        {ce.score}
                      </span>
                    </div>
                    <h4 className="font-bold text-slate-800 uppercase text-sm mb-2 truncate">
                      {ce.name}
                    </h4>
                    <p className="text-[10px] text-slate-400 flex items-center gap-1">
                      <Calendar size={12}/> Ngày cấp: {new Date(ce.fromDate).toLocaleDateString('vi-VN')}
                    </p>
                  </div>
                ))}
                {data.certificates?.length === 0 && (
                  <div className="col-span-full text-sm italic text-slate-400 py-4 text-center">
                    Chưa có dữ liệu chứng chỉ.
                  </div>
                )}
              </div>

              <PaginationControls 
                label="Chứng chỉ trang"
                currentPage={certPage}
                onPageChange={setCertPage}
                hasMore={data.certificates?.length === size}
              />
            </section>

          </div>
        </div>
      </div>
    </div>
  );
};

export default Infor;