"use client";

import { useState } from "react";
import { Wheel } from "@/components/casino/Wheel";
import { ProfileGate, type WheelProfile } from "@/components/casino/ProfileGate";

export function RouePageClient() {
  const [profile, setProfile] = useState<WheelProfile | null>(null);

  if (!profile) return <ProfileGate onSubmit={setProfile} />;
  return <Wheel profile={profile} />;
}
