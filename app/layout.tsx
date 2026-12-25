import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Operations Team Tracker",
  description: "Track operations team tasks",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
