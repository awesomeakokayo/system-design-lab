import type { Metadata } from "next";
import Link from "next/link";
import BrandMark from "@/components/BrandMark";
import NotFoundPanel from "@/components/NotFoundPanel";
import styles from "./not-found.module.css";

export const metadata: Metadata = {
  title: "Page not found",
  description: "This page isn't in the system. Head back to System Design Lab and keep learning.",
};

export default function NotFound() {
  return (
    <div className={styles.page}>
      <header className={styles.topbar}>
        <div className={styles.nav}>
          <Link className="brand" href="/" aria-label="System Design Lab home">
            <BrandMark />
            <span className="brand-text">
              <span className={`brand-name ${styles.brandName}`}>System Design Lab</span>
              <span className={`brand-sub ${styles.brandSub}`}>Practice studio for engineers</span>
            </span>
          </Link>
          <nav className={styles.navLinks} aria-label="Helpful links">
            <Link href="/">Home</Link>
            <Link href="/signin">Sign in</Link>
          </nav>
        </div>
      </header>

      <main id="main-content" className={styles.main}>
        <NotFoundPanel />
      </main>

      <footer className={styles.footer}>
        <span>Study aids, not guarantees. © {new Date().getFullYear()} System Design Lab.</span>
        <span className={styles.footerMono}>404 · nothing cached here</span>
      </footer>
    </div>
  );
}
