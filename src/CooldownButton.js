import React, { useState, useEffect } from 'react';
import './CooldownButton.css'; // ไฟล์ CSS สำหรับตกแต่ง

const COOLDOWN_SECONDS = 20; // ตั้งเวลา Cooldown ที่ 20 วินาที

const CooldownButton = ({ children, onClick }) => {
  const [isLoading, setIsLoading] = useState(false);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    let interval;
    if (isLoading) {
      // เริ่มนับเวลาเมื่อ isLoading เป็น true
      const startTime = Date.now();
      const endTime = startTime + COOLDOWN_SECONDS * 1000;

      interval = setInterval(() => {
        const now = Date.now();
        const elapsedTime = now - startTime;
        const newProgress = (elapsedTime / (COOLDOWN_SECONDS * 1000)) * 100;

        if (newProgress >= 100) {
          clearInterval(interval);
          setIsLoading(false);
          setProgress(0); // รีเซ็ต progress bar
        } else {
          setProgress(newProgress);
        }
      }, 50); // อัปเดตทุกๆ 50ms เพื่อให้ animation เนียน
    }

    // Cleanup function: จะทำงานเมื่อ component ถูก unmount หรือ re-render
    return () => clearInterval(interval);
  }, [isLoading]); // useEffect จะทำงานใหม่ทุกครั้งที่ค่า isLoading เปลี่ยน

  const handleClick = () => {
    if (!isLoading) {
      setIsLoading(true);
      onClick(); // เรียกใช้ฟังก์ชันที่ส่งมาจาก props
    }
  };

  return (
    <div className="cooldown-wrapper">
      <button
        className="custom-button"
        onClick={handleClick}
        disabled={isLoading}
      >
        {children}
      </button>
      {isLoading && (
        <div className="progress-bar-container">
          <div
            className="progress-bar-filler"
            style={{ width: `${progress}%` }}
          ></div>
        </div>
      )}
    </div>
  );
};

export default CooldownButton;