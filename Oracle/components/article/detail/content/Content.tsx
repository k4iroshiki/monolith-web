import React from "react";
import { GridLine } from "@/components/layout/grid/GridLine";
import type { TocItem } from "@/lib/extractHeadings";
import type { PostResource, PostSeriesContext } from "@/types/post";
import { TableContent } from "../table-content/TableContent";
import { DetailSidebar } from "./DetailSidebar";
import styles from "./Content.module.css";

interface DetailContentProps {
  children: React.ReactNode;
  tocItems: TocItem[];
  series?: PostSeriesContext | null;
  resources?: PostResource[];
}

export function Content({
  children,
  tocItems,
  series,
  resources = [],
}: DetailContentProps) {
  return (
    <section className={styles.wrapper}>
      <div className={styles.rail}>
        <div className={styles.layout}>
          {/* Kiri (sticky): penggaris baca */}
          <aside className={styles.leftSidebar}>
            <div className={styles.leftSticky}>
              <TableContent items={tocItems} variant="desktop" />
            </div>
          </aside>

          <GridLine
            orientation="vertical"
            origin="top"
            delay={0.08}
            className={styles.divider}
          />

          {/* Tengah: tombol lipat TOC mobile + isi artikel (±70ch) */}
          <article className={styles.main}>
            <div className={styles.mobileTocSlot}>
              <TableContent items={tocItems} variant="mobile" />
            </div>
            {children}
          </article>

          <GridLine
            orientation="vertical"
            origin="top"
            delay={0.12}
            className={styles.divider}
          />

          {/* Kanan (sticky di desktop, bawah artikel di mobile) */}
          <aside className={styles.rightSidebar}>
            <div className={styles.rightSticky}>
              <DetailSidebar series={series} resources={resources} />
            </div>
          </aside>
        </div>

        <GridLine orientation="horizontal" origin="left" delay={0.14} />
      </div>
    </section>
  );
}
