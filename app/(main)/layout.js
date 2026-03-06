import "../globals.css";
import Header from "./_components/Header.jsx";
import ChatBubble from "./_components/ChatBubble.jsx";

import { config } from "@fortawesome/fontawesome-svg-core";
import "@fortawesome/fontawesome-svg-core/styles.css";
config.autoAddCss = false;

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>
        <Header />
        {children}
        <ChatBubble />
        <footer>Footer Trang Người Dùng</footer>
      </body>
    </html>
  );
}
