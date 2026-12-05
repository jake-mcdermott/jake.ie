import type { Metadata } from "next";
import Header from "@/components/common/Header";
import Footer from "@/components/common/Footer";
import Countdown from "./Countdown";

// Tab title "Bank holiday - Jake.ie" (the "%s - Jake.ie" template is in the root layout).
export const metadata: Metadata = {
  title: "Bank holiday",
  description:
    "Countdown to the next bank holiday in Ireland, with working days to go.",
  alternates: { canonical: "/bank-holiday" },
};

// The root layout has no header or footer; each page adds its own.
export default function BankHolidayPage() {
  return (
    <div className="min-h-screen flex flex-col">
      <Header breadcrumb={{ label: "Bank holiday" }} />

      <main className="page-content flex-1">
        <Countdown />
      </main>

      <Footer />
    </div>
  );
}
