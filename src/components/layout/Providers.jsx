"use client";
import { unstableSetRender } from "antd";
import { createRoot } from "react-dom/client";

unstableSetRender((node, container) => {
  container._reactRoot ||= createRoot(container);
  const root = container._reactRoot;
  root.render(node);
  return async () => {
    await new Promise((resolve) => setTimeout(resolve, 0));
    root.unmount();
  };
});

import { store } from "@/store/store";
import { Provider } from "react-redux";
import { usePathname, useRouter } from "next/navigation";
import { Toaster } from "react-hot-toast";
import Sidebar from "@/components/layout/sidebar";
import Header from "@/components/layout/header";
import { useLocale } from "next-intl";
import { getCurrentUserId } from "@/utils/auth";
import { useGetUserByIdQuery } from "@/store/api";

export function Providers({ children }) {
  const pathName = usePathname();
  const locale = useLocale();

  return (
    <Provider store={store}>
      <div className="flex flex-col justify-between min-h-[100vh]">
        <div>
          <Toaster />
          <div className="flex">
            <Sidebar />
            <div className="w-full">
              <Header />
              <main
                className={`${
                  pathName == `${locale}/login"` ? "h-[100vh]" : "max-h-[90vh]"
                }  w-full  overflow-y-scroll`}
              >
                {children}
              </main>
            </div>
          </div>
        </div>
      </div>
    </Provider>
  );
}
