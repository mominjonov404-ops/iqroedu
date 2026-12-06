import type { Metadata } from "next";
import { CreditCard } from "lucide-react";
import { FeaturePage } from "@/components/feature-page";
import { SubscriptionManager } from "@/components/subscription-manager";
export const metadata: Metadata = { title: "Obuna" };
export default function SubscriptionPage(){return <FeaturePage title="Obuna va tariflar" eyebrow="IQRO PLUS" subtitle="Tarif, to‘lov holati va obuna muddatini kuzating." Icon={CreditCard}><SubscriptionManager/></FeaturePage>;}
