import type { Metadata } from "next";
import PolarisProvider from "./components/PolarisProvider";
import ReactQueryProvider from "./components/ReactQueryProvider";
import "./globals.css";

export const metadata: Metadata = {
  title: "Products | Admin",
  description: "Product management dashboard using Shopify Polaris",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body suppressHydrationWarning>
        <ReactQueryProvider>
          <PolarisProvider>{children}</PolarisProvider>
        </ReactQueryProvider>
      </body>
    </html>
  );
}
