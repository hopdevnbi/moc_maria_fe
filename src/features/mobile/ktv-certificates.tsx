"use client";

import Image from "next/image";
import { GraduationCap, Award, ArrowUpRight } from "lucide-react";
import { useLocale } from "@/shared/i18n/locale-provider";
import type { KtvShowcaseCertificate } from "./ktv-showcase-types";
import "./ktv-certificates.css";

export function KtvCertificates({ certificates }: { certificates?: KtvShowcaseCertificate[] }) {
  const { t } = useLocale();
  const items = (certificates ?? []).filter(
    (item) =>
      item.title?.trim() &&
      /^https:\/\/giangxa-media-cdn\.b-cdn\.net\/moc-maria\/provider-showcase\/[0-9a-f-]{36}\/certificates\/[0-9a-f-]{36}\.webp$/i.test(
        item.url,
      ),
  );
  if (!items.length) return null;
  return (
    <section className="ktv-certificates" aria-labelledby="ktv-certificates-title" id="bang-cap">
      <div className="ktv-certificates-heading">
        <span className="ktv-certificates-emblem">
          <GraduationCap size={28} />
        </span>
        <div>
          <span className="ktv-showcase-kicker">{t("profile.credentialsKicker")}</span>
          <h2 id="ktv-certificates-title">{t("profile.credentials")}</h2>
          <p>{t("profile.credentialsDescription")}</p>
        </div>
        <span className="ktv-certificates-count">
          <Award size={16} /> {items.length}
        </span>
      </div>
      <div className="ktv-certificates-grid">
        {items.map((item) => (
          <article key={item.id} className="ktv-certificate-card">
            <a
              href={item.url}
              target="_blank"
              rel="noopener noreferrer"
              className="ktv-certificate-image"
              aria-label={`${t("profile.credentialsView")}: ${item.title}`}
            >
              <Image
                src={item.url}
                alt={item.title}
                width={1000}
                height={750}
                sizes="(max-width: 600px) 90vw, 45vw"
                unoptimized
              />
            </a>
            <div className="ktv-certificate-copy">
              <h3>{item.title}</h3>
              {item.issuer && <p>{item.issuer}</p>}
              {item.detail && <span className="ktv-certificate-detail">{item.detail}</span>}
              <a href={item.url} target="_blank" rel="noopener noreferrer">
                {t("profile.credentialsView")} <ArrowUpRight size={15} />
              </a>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
