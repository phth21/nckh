import React, { createContext, useContext, useEffect, useState } from "react";
import * as signalR from "@microsoft/signalr";
import toast from "react-hot-toast";
import * as notiApi from "../../services/hubServices";
import { useRef } from "react";



const NotificationContext = createContext();

export const NotificationProvider = ({ children, token }) => {
    const [notifications, setNotifications] = useState([]);
    const [unreadCount, setUnreadCount] = useState(0);
    const connectionRef = useRef(null);
    const [selectedNoti, setSelectedNoti] = useState(null);

    const loadInitialData = async () => {
        if (!token) return;
        try {
            // alert("load");
            const res = await notiApi.getNoti();
            console.log(res.data);
            const items = res?.data?.items || res?.data || [];
            console.log(items);
            setNotifications(items);
            setUnreadCount(items.filter(n => !n.isRead).length);
        } catch (err) {
            console.error("Lỗi tải thông báo:", err);
        }
    };

    const handleOpenModal = (noti) => {
        setSelectedNoti(noti);
        markAsRead(noti.id);
    };

    const handleCloseModal = () => {
        setSelectedNoti(null);
    };

    useEffect(() => {
        if (!token) return;

        loadInitialData();
        if (connectionRef.current) return;
        const connection = new signalR.HubConnectionBuilder()
            .withUrl("http://localhost:5056/chat", {
                accessTokenFactory: () => token,
            })
            .withAutomaticReconnect()
            .build();
        connectionRef.current = connection;    
        connection.on("Receive", (notiItem) => {
            console.log("🔥 nhận realtime:", notiItem);
            // alert("nhan trong toast tu user");
            setNotifications(prev => [
                { ...notiItem, isRead: false },
                ...prev
            ]);

            setUnreadCount(prev => prev + 1);

            toast((t) => (
                <div
                    onClick={() => {
                        toast.dismiss(t.id);
                        handleOpenModal(notiItem);
                    }}
                    className="cursor-pointer"
                >
                    <p className="font-semibold">{notiItem.title}</p>
                    <p className="text-sm text-gray-500">
                        {notiItem.message?.slice(0, 40)}...
                    </p>
                </div>
            ), {
                duration: 4000,
            });
        });

        connection.start().catch(err =>
            console.error("SignalR Error:", err)
        );

        return () => {
            connection.off("Receive"); 
            connection?.stop();
            connectionRef.current = null;
        };
    }, [token]);

    const markAsRead = async (id) => {
        try {
            await notiApi.read(id);

            setNotifications(prev =>
                prev.map(n =>
                    n.id === id ? { ...n, isRead: true } : n
                )
            );

            setUnreadCount(prev => Math.max(0, prev - 1));
        } catch (err) {
            console.error(err);
        }
    };

    return (
        <NotificationContext.Provider
            value={{
                notifications,
                unreadCount,
                markAsRead,
                handleOpenModal
            }}
        >
            {children}

            {selectedNoti && (
                <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
                    <div className="bg-white p-6 rounded-lg w-[400px] shadow-lg">
                        <h2 className="text-lg font-bold mb-2">
                            {selectedNoti.title}
                        </h2>

                        <p className="text-gray-600 mb-4">
                            {selectedNoti.message}
                        </p>

                        <p className="text-xs text-gray-400 mb-4">
                            {new Date(selectedNoti.createdAt).toLocaleString()}
                        </p>

                        <button
                            onClick={handleCloseModal}
                            className="bg-blue-500 text-white px-4 py-2 rounded"
                        >
                            Đóng
                        </button>
                    </div>
                </div>
            )}
        </NotificationContext.Provider>
    );
};


export const useNotification = () => {
    const context = useContext(NotificationContext);
    console.log("------");
    console.log(context);
    if (!context) {
        throw new Error("useNotification must be used within NotificationProvider");
    }
    return context;
};