import { useCallback, useEffect, useState } from "react";
import { getUnreadCount } from "./notificationsApi";

const EVENT = 'notifications:changed';

export const announceNotificationChange = () => window.dispatchEvent(new Event(EVENT));

export default function useUnreadCount() {
    const [count, setCount] = useState(0);

    const refresh = useCallback(() => {
        getUnreadCount().then(setCount).catch(() => { });
    }, []);

    useEffect(() => {
        refresh();
        const timer = setInterval(refresh, 60000);
        window.addEventListener(EVENT, refresh);
        return () => {
            clearInterval(timer);
            window.removeEventListener(EVENT, refresh);
        };
    }, [refresh]);

    return count;
}