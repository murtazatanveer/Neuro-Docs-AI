import { useEffect, useState } from "react";

export default function useCooldown(duration = 60) {
  const [cooldown, setCooldown] = useState(0);

  useEffect(() => {
    if (cooldown <= 0) {
      return undefined;
    }

    const timer = window.setTimeout(() => {
      setCooldown((current) => current - 1);
    }, 1000);

    return () => window.clearTimeout(timer);
  }, [cooldown]);

  const startCooldown = () => {
    setCooldown(duration);
  };

  const isActive = cooldown > 0;

  return { cooldown, isActive, startCooldown };
}
