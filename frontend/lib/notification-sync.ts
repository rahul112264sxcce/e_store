const CHANNEL_NAME = "estore-notifications";
const STORAGE_KEY = "estore:notifications-changed";

export function notifyNotificationsChanged() {
  if (typeof window === "undefined") {
    return;
  }

  try {
    const channel = new BroadcastChannel(CHANNEL_NAME);
    channel.postMessage({ type: "changed", at: Date.now() });
    channel.close();
  } catch {
    // BroadcastChannel may be unavailable in some environments.
  }

  localStorage.setItem(STORAGE_KEY, String(Date.now()));
}

export function subscribeToNotificationsChanged(onChange: () => void) {
  if (typeof window === "undefined") {
    return () => {};
  }

  let channel: BroadcastChannel | null = null;

  try {
    channel = new BroadcastChannel(CHANNEL_NAME);
    channel.onmessage = () => onChange();
  } catch {
    // Fall back to the storage event listener below.
  }

  const onStorage = (event: StorageEvent) => {
    if (event.key === STORAGE_KEY) {
      onChange();
    }
  };

  window.addEventListener("storage", onStorage);

  return () => {
    channel?.close();
    window.removeEventListener("storage", onStorage);
  };
}
