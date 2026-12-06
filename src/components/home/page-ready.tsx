"use client";

import { useEffect } from "react";
import { useAppContext } from "@/context/AppContext";

/** The home page's data arrives with the HTML, so the page loader can finish straight away. */
export default function PageReady() {
  const { setDataLoaded } = useAppContext();
  useEffect(() => setDataLoaded(true), [setDataLoaded]);
  return null;
}
