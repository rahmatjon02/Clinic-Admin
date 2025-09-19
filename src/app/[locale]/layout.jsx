import { Inter } from "next/font/google";
import "../globals.css";
import { Providers } from "@/components/layout/Providers";
import { ThemeProvider } from "next-themes";
import { Toaster } from "react-hot-toast";
import { NextIntlClientProvider } from "next-intl";
import { getMessages } from "next-intl/server";
import Header from "@/components/layout/header";
import Sidebar from "@/components/layout/sidebar";

const inter = Inter({
  subsets: ["latin", "cyrillic"],
});

export async function generateMetadata(props) {
  const params = await props.params;
  const locale = params.locale;

  const supportedLocales = ["en", "ru", "tj"];
  const safeLocale = supportedLocales.includes(locale) ? locale : "en";

  const messages = (await import(`../../../messages/${safeLocale}.json`))
    .default;
  const t = messages.Layout;

  return {
    title: "Админ клиника",
    description: t.description,
  };
}

export default async function RootLayout(props) {
  const { children } = props;
  const params = await props.params;
  const locale = params.locale;

  const supportedLocales = ["en", "ru", "tj"];
  const safeLocale = supportedLocales.includes(locale) ? locale : "en";

  const messages = await getMessages(safeLocale);

  return (
    <html lang={safeLocale} suppressHydrationWarning>
      <head>
        <link
          rel="stylesheet"
          href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css"
        />
      </head>
      <body className={`${inter.className} antialiased`}>
        <NextIntlClientProvider locale={safeLocale} messages={messages}>
          <ThemeProvider attribute="class" defaultTheme="system" enableSystem>
            <Providers>{children}</Providers>
          </ThemeProvider>
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
