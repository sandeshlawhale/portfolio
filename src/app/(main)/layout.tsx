import TopBar from "@/components/navbar/top-bar";
import SmoothScroll from "@/components/scroll/smooth-scroll";

export default function MainLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <>
      <a
        href="#content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-full focus:bg-signal focus:px-4 focus:py-2 focus:text-on-signal"
      >
        Skip to content
      </a>
      <SmoothScroll />
      <TopBar />
      <main id="content" className="flex w-full flex-col items-center pt-16">
        {children}
      </main>
    </>
  );
}
