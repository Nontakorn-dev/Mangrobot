import React, { useState, useEffect, useRef } from 'react';
import './App.css';
import { GoogleMap, useJsApiLoader, MarkerF } from '@react-google-maps/api';
import CooldownButton from './CooldownButton';

// --- ⚠️ ตั้งค่าที่นี่ ---
const ESP32_IP_ADDRESS = "172.20.10.2"; // 👈 แก้ไขเป็น IP ของ ESP32
const Maps_API_KEY = "AIzaSyD4ZuA9WoHKsa-O5C0FC90XWKfvskYph74"; // 👈 วาง API Key ของคุณที่นี่

// --- โค้ดสำหรับ Dashboard (เหมือนเดิม) ---
const App = () => {
  const [sensorData, setSensorData] = useState({
    temperature: 0, ph: 0, tds: 0, turbidity: 0,
  });
  const [isConnected, setIsConnected] = useState(false);
  const ws = useRef(null);

  useEffect(() => {
    const connectWebSocket = () => {
      ws.current = new WebSocket(`ws://${ESP32_IP_ADDRESS}/ws`);
      ws.current.onopen = () => {
        console.log("WebSocket Connected");
        setIsConnected(true);
      };
      ws.current.onclose = () => {
        console.log("WebSocket Disconnected");
        setIsConnected(false);
        setTimeout(connectWebSocket, 3000);
      };
      ws.current.onmessage = (event) => {
        try {
          const data = JSON.parse(event.data);
          setSensorData(data);
        } catch (error) {
          console.error("Error parsing JSON data:", error);
        }
      };
      ws.current.onerror = (error) => {
        console.error("WebSocket Error:", error);
        ws.current.close();
      };
    };
    connectWebSocket();
    return () => {
      if (ws.current) ws.current.close();
    };
  }, []);

  const handleToggleRelay = () => {
    if (ws.current && ws.current.readyState === WebSocket.OPEN) {
      const command = { action: "toggle_relay" };
      ws.current.send(JSON.stringify(command));
      console.log("Sent command to ESP32:", command);
    } else {
      console.log("WebSocket is not connected.");
    }
  };

  const handleStartPlanting = () => {
    console.log("Starting the planting process...");
    handleToggleRelay();
  };

  return (
    <div className="dashboard-container">
      <header className="dashboard-header">
        <h1>💧 Water Quality & Location Dashboard</h1>
        <div className="status">
          Status:
          <span className={`status-indicator ${isConnected ? 'connected' : 'disconnected'}`}></span>
          {isConnected ? 'Connected' : 'Disconnected'}
        </div>
      </header>

      <main className="sensor-grid">
        <SensorCard icon="🌡️" label="Temperature" value={sensorData.temperature.toFixed(2)} unit="°C"/>
        <SensorCard icon="🧪" label="pH Level" value={sensorData.ph.toFixed(2)} unit=""/>
        <SensorCard icon="⚗️" label="TDS" value={sensorData.tds.toFixed(0)} unit="ppm"/>
        <SensorCard icon="🌫️" label="Turbidity" value={sensorData.turbidity.toFixed(2)} unit="NTU"/>
      </main>

      {/* --- ส่วนของแผนที่ที่เพิ่มเข้ามา --- */}
      <section className="map-section">
        <h2>📍 Real-time Location</h2>
        <LocationMap />
      </section>
      {/* ----------------------------- */}
      
      

      <div className="control-panel">
        <h2>Robot Arm Status</h2>
        <div className="controls">
          <CooldownButton onClick={handleStartPlanting}>
            Start Planting
          </CooldownButton>
        </div>
      </div>

    </div>
    
  );

  
};

// --- Component สำหรับการ์ดแสดงผล (เหมือนเดิม) ---
const SensorCard = ({ icon, label, value, unit }) => (
  <div className="sensor-card">
    <div className="card-icon">{icon}</div>
    <div className="card-label">{label}</div>
    <div className="card-value">
      {value} <span className="card-unit">{unit}</span>
    </div>
  </div>
);

// --- 🗺️ Component ใหม่สำหรับแผนที่และตำแหน่ง ---
const LocationMap = () => {
  const [currentPosition, setCurrentPosition] = useState(null);

  // โหลด Google Maps JavaScript API
  const { isLoaded } = useJsApiLoader({
    id: 'google-map-script',
    googleMapsApiKey: Maps_API_KEY,
  });

  useEffect(() => {
    // ขอตำแหน่งปัจจุบันของผู้ใช้
    const watchId = navigator.geolocation.watchPosition(
      (position) => {
        const { latitude, longitude } = position.coords;
        setCurrentPosition({ lat: latitude, lng: longitude });
        console.log(`Location updated: ${latitude}, ${longitude}`);
      },
      (error) => {
        console.error("Error getting location: ", error);
      },
      {
        enableHighAccuracy: true, // ขอตำแหน่งที่แม่นยำที่สุด
        timeout: 5000,
        maximumAge: 0,
      }
    );

    // Cleanup function: หยุดติดตามตำแหน่งเมื่อ component หายไป
    return () => navigator.geolocation.clearWatch(watchId);
  }, []); // ทำงานแค่ครั้งเดียวเมื่อ component โหลด

  const mapContainerStyle = {
    height: '400px',
    width: '100%',
    borderRadius: '12px',
  };

  // Center แผนที่ที่ตำแหน่งเริ่มต้น (กรุงเทพ) หากยังไม่ได้รับตำแหน่งปัจจุบัน
  const defaultCenter = {
    lat: 13.7563,
    lng: 100.5018,
  };

  if (!isLoaded) return <div>Loading Map...</div>;

  return (
    <GoogleMap
      mapContainerStyle={mapContainerStyle}
      center={currentPosition || defaultCenter}
      zoom={currentPosition ? 17 : 10} // Zoom เข้าไปเยอะๆ เมื่อได้ตำแหน่งแล้ว
    >
      {currentPosition && <MarkerF position={currentPosition} />}
    </GoogleMap>
  );

  
};

export default App;