import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "콕콕",
  description: "친구들과 함께 한 해를 돌아보고 이브 자정에 알을 깨요.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="ko" className="h-full antialiased">
      <head>
        <link
          rel="stylesheet"
          href="https://cdn.jsdelivr.net/gh/orioncactus/pretendard@v1.3.9/dist/web/variable/pretendardvariable-dynamic-subset.min.css"
        />
      </head>
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
