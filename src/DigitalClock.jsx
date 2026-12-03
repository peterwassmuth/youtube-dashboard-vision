import { useState, useEffect } from 'react';

export default function DigitalClock() {
  const [time, setTime] = useState(new Date());

  useEffect(() => {
    const timer = setInterval(() => {
      setTime(new Date());
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  const hours = time.getHours().toString().padStart(2, '0');
  const minutes = time.getMinutes().toString().padStart(2, '0');
  const seconds = time.getSeconds().toString().padStart(2, '0');

  return (
    <div style={{
      fontFamily: 'monospace',
      fontSize: '48px',
      fontWeight: 'bold',
      color: '#00ff00',
      backgroundColor: '#000',
      padding: '20px',
      borderRadius: '10px',
      display: 'inline-block',
      letterSpacing: '4px'
    }}>
      {hours}:{minutes}:{seconds}
    </div>
  );
}
