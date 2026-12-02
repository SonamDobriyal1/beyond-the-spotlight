"use client";

import { useEffect, useState } from "react";
import { useAuth } from "@/context/AuthContext";
import { subscribeAllResponses, subscribeMyResponses } from "./responses";
import type { DeviceResponse } from "./types";

/**
 * Live device responses for the signed-in user: admins get everyone's,
 * other users only those the device uploaded under their own email.
 */
export function useResponses() {
  const { user, role } = useAuth();
  const email = user?.email || "";
  const [responses, setResponses] = useState<DeviceResponse[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!email) return;
    const onChange = (next: DeviceResponse[]) => {
      setResponses(next);
      setError("");
      setLoading(false);
    };
    const onError = (err: Error) => {
      setError(err.message);
      setLoading(false);
    };
    return role === "admin"
      ? subscribeAllResponses(onChange, onError)
      : subscribeMyResponses(email, onChange, onError);
  }, [email, role]);

  return { responses, loading, error, isAdmin: role === "admin", email };
}
