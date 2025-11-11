"use client";
import dynamic from "next/dynamic";
const RoutingMap = dynamic(() => import("./RoutingMap"), { ssr: false });
export default RoutingMap;
