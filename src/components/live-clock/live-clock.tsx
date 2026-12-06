"use client";
import React, { useEffect, useState } from "react";
import TextEffect from "../effect/text-effect";

const LiveClock = () => {
  const [time, setTime] = useState(new Date());

  useEffect(() => {
    const delay = 60000 - (time.getSeconds() * 1000 + time.getMilliseconds());

    const interval = setInterval(() => {
      setTime(new Date());
    }, delay);

    return () => clearInterval(interval);
  }, [time]);

  return (
    <div className="font-mono tracking-wider text-mutedText">
      <TextEffect>
        {time.toLocaleTimeString([], {
          hour: "2-digit",
          minute: "2-digit",
        })}
      </TextEffect>
    </div>
  );
};

export default LiveClock;
