
import { useEffect, useState } from "react";

const TARGET = new Date("2026-12-13T00:00:00+05:30").getTime();

function BirthdayCountdown() {
  const [remaining, setRemaining] = useState(
    Math.max(0, TARGET - Date.now())
  );

  useEffect(() => {
    const timer = setInterval(() => {
      setRemaining(Math.max(0, TARGET - Date.now()));
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  const days = Math.floor(remaining / 86400000);
  const hours = Math.floor((remaining / 3600000) % 24);
  const minutes = Math.floor((remaining / 60000) % 60);
  const seconds = Math.floor((remaining / 1000) % 60);

  const units = [
    ["Days", days],
    ["Hours", hours],
    ["Minutes", minutes],
    ["Seconds", seconds],
  ];

  return (
    <div className="flex justify-center gap-3 mt-8">
      {units.map(([label, value]) => (
        <div
          key={label}
          className="bg-purple-950/60 border border-purple-500/30 rounded-xl p-4 min-w-16"
        >
          <div className="text-2xl font-bold text-purple-300">
            {String(value).padStart(2, "0")}
          </div>
          <div className="text-xs text-gray-400 mt-1">
            {label}
          </div>
        </div>
      ))}
    </div>
  );
}

export default BirthdayCountdown;
