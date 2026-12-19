"use client";
import React, { useState } from "react";
import { motion } from "framer-motion";
import { FaLinkedin, FaMicrosoft } from "react-icons/fa";
import {
  SiCisco,
  SiJavascript,
  SiPython,
  SiUdemy,
  SiWordpress,
} from "react-icons/si";
import {
  ArrowUpRight,
  Award,
  BarChart3,
  Building2,
  Calendar,
  Cloud,
  Code2,
  Globe,
  GraduationCap,
  Sparkles,
  Terminal,
} from "lucide-react";
import { UNIFIED_DATA } from "@/app/lib/data";

type FilterGroup =
  | "all"
  | "badges"
  | "ai-data"
  | "programming"
  | "cms-academic";

interface CredentialItem {
  title: string;
  issuer: string;
  id: string;
  category: string;
  filterGroup: string;
  iconKey: string;
  issuerKey: string;
  summary: string;
  isBadge?: boolean;
  featured?: boolean;
  link?: string;
  badgeLink?: string;
}

const FILTERS: { id: FilterGroup; label: string }[] = [
  { id: "all", label: "All Credentials" },
  { id: "badges", label: "Badges" },
  { id: "ai-data", label: "AI & Data" },
  { id: "programming", label: "Programming" },
  { id: "cms-academic", label: "CMS & Academic" },
];

const SUBJECT_ICONS: Record<
  string,
  { icon: React.ReactNode; badgeClass: string }
> = {
  "azure-ai": {
    icon: <Cloud size={22} />,
    badgeClass:
      "bg-sky-500/18 border-sky-400/50 text-sky-300 group-hover:border-sky-300/80 group-hover:bg-sky-500/28",
  },
  prompt: {
    icon: <Terminal size={21} />,
    badgeClass:
      "bg-sky-500/15 border-sky-400/40 text-sky-300 group-hover:border-sky-300/70 group-hover:bg-sky-500/25",
  },
  swe: {
    icon: <Code2 size={22} />,
    badgeClass:
      "bg-sky-500/12 border-sky-400/35 text-sky-300 group-hover:border-sky-300/65 group-hover:bg-sky-500/22",
  },
  ai: {
    icon: <Sparkles size={22} />,
    badgeClass:
      "bg-sky-500/15 border-sky-400/40 text-sky-300 group-hover:border-sky-300/70 group-hover:bg-sky-500/25",
  },
  data: {
    icon: <BarChart3 size={22} />,
    badgeClass:
      "bg-sky-500/12 border-sky-400/35 text-sky-300 group-hover:border-sky-300/65 group-hover:bg-sky-500/20",
  },
  python: {
    icon: <SiPython size={21} />,
    badgeClass:
      "bg-sky-500/12 border-sky-400/35 text-sky-300 group-hover:border-sky-300/65 group-hover:bg-sky-500/20",
  },
  javascript: {
    icon: <SiJavascript size={20} />,
    badgeClass:
      "bg-amber-500/14 border-amber-400/40 text-amber-300 group-hover:border-amber-300/70 group-hover:bg-amber-500/22",
  },
  wordpress: {
    icon: <SiWordpress size={21} />,
    badgeClass:
      "bg-sky-500/12 border-sky-400/35 text-sky-300 group-hover:border-sky-300/65 group-hover:bg-sky-500/20",
  },
  academic: {
    icon: <GraduationCap size={22} />,
    badgeClass:
      "bg-emerald-500/12 border-emerald-400/35 text-emerald-300 group-hover:border-emerald-300/65 group-hover:bg-emerald-500/20",
  },
};

const ISSUER_ICONS: Record<string, React.ReactNode> = {
  microsoft: <FaMicrosoft size={13} className="text-sky-300 shrink-0" />,
  linkedin: <FaLinkedin size={14} className="text-sky-300 shrink-0" />,
  udemy: <SiUdemy size={14} className="text-sky-300 shrink-0" />,
  cisco: <SiCisco size={18} className="text-sky-300 shrink-0" />,
  virtualworkph: <Globe size={14} className="text-sky-300 shrink-0" />,
  college: <Building2 size={14} className="text-emerald-300 shrink-0" />,
};

export default function CredentialsPanel() {
  const [filter, setFilter] = useState<FilterGroup>("all");
  const credentials = UNIFIED_DATA.credentials as CredentialItem[];

  const visibleCredentials =
    filter === "all"
      ? credentials
      : filter === "badges"
        ? credentials.filter((cred) => Boolean(cred.isBadge))
        : credentials.filter((cred) => cred.filterGroup === filter);

  return (
    <div className="space-y-6">
      {/* HEADER + FILTER STRIP */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div>
          <h2 className="font-display text-3xl sm:text-4xl font-extrabold text-slate-50 tracking-tight">
            Credentials &amp; Badges
          </h2>
          <p className="text-sm text-slate-400 mt-1.5">
            Certifications, digital badges, and academic credentials — open any
            badge or certificate directly.
          </p>
        </div>

        <div className="flex flex-nowrap sm:flex-wrap items-center gap-1.5 overflow-x-auto no-scrollbar shrink-0">
          {FILTERS.map((f) => {
            const active = filter === f.id;
            return (
              <button
                key={f.id}
                type="button"
                onClick={() => setFilter(f.id)}
                className={`shrink-0 whitespace-nowrap px-3 py-1.5 rounded-lg text-xs font-semibold border transition-all cursor-pointer ${
                  active
                    ? "bg-sky-500/15 border-sky-400/55 text-sky-200"
                    : "bg-slate-800/55 border-slate-700/60 text-slate-400 hover:text-slate-100 hover:border-slate-600"
                }`}
              >
                {f.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* MODERN CREDENTIAL & BADGE CARDS */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {visibleCredentials.map((cred, idx) => {
          const subject = SUBJECT_ICONS[cred.iconKey] ?? SUBJECT_ICONS.academic;
          const issuerIcon = ISSUER_ICONS[cred.issuerKey] ?? (
            <Globe size={14} className="text-sky-300 shrink-0" />
          );
          const hasBothLinks = Boolean(cred.link && cred.badgeLink);

          return (
            <motion.div
              key={cred.title}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.2, delay: idx * 0.04 }}
              whileHover={{ y: -3 }}
              className="relative overflow-hidden p-5 rounded-2xl bg-slate-800/55 border border-slate-700/65 hover:border-sky-400/55 hover:bg-slate-800/80 flex flex-col justify-between gap-4 group transition-all shadow-lg shadow-slate-950/20"
            >
              {/* Subtle top sheen on hover */}
              <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-linear-to-r from-transparent via-sky-400/60 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />

              {/* TOP: ICON MEDALLION + TITLE + TAGS */}
              <div className="flex items-start gap-4">
                <div
                  className={`w-12 h-12 rounded-xl border flex items-center justify-center shrink-0 transition-all ${subject.badgeClass}`}
                >
                  {subject.icon}
                </div>

                <div className="min-w-0 flex-1 space-y-2">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="font-mono text-[10px] font-semibold text-sky-300 bg-sky-500/10 border border-sky-400/25 px-2 py-0.5 rounded-md">
                      {cred.category}
                    </span>
                    {cred.isBadge && (
                      <span className="inline-flex items-center gap-1 font-mono text-[10px] font-semibold text-emerald-300 bg-emerald-500/10 border border-emerald-400/30 px-2 py-0.5 rounded-md">
                        <Award size={11} />
                        Credly Badge
                      </span>
                    )}
                    {cred.featured && (
                      <span className="font-mono text-[10px] font-semibold text-amber-300 bg-amber-500/12 border border-amber-400/35 px-2 py-0.5 rounded-md">
                        Latest
                      </span>
                    )}
                  </div>

                  <h3 className="font-display text-base sm:text-[17px] font-bold text-slate-50 group-hover:text-sky-300 transition-colors leading-snug">
                    {cred.title}
                  </h3>

                  <p className="text-xs sm:text-[13px] text-slate-300 leading-relaxed">
                    {cred.summary}
                  </p>
                </div>
              </div>

              {/* FOOTER: ISSUER + DATE + ACTION LINKS */}
              <div className="flex flex-wrap items-center justify-between gap-2.5 pt-3 border-t border-slate-700/55 text-xs">
                <div className="flex items-center gap-3 min-w-0">
                  <span className="inline-flex items-center gap-2 text-slate-200 font-medium min-w-0">
                    <span className="w-6 h-6 rounded-md bg-slate-900/80 border border-slate-700/70 flex items-center justify-center shrink-0">
                      {issuerIcon}
                    </span>
                    <span className="truncate">{cred.issuer}</span>
                  </span>

                  <span className="inline-flex items-center gap-1 font-mono text-[11px] text-slate-400 shrink-0">
                    <Calendar size={12} className="text-slate-500" />
                    {cred.id}
                  </span>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  {hasBothLinks ? (
                    <>
                      <a
                        href={cred.badgeLink}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-900/85 border border-slate-700/75 hover:border-sky-400/60 text-slate-200 hover:text-sky-200 font-semibold text-xs transition-all"
                      >
                        <Award size={12} className="text-sky-400" />
                        <span>Badge</span>
                      </a>
                      <a
                        href={cred.link}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-amber-500/15 border border-amber-400/45 hover:bg-amber-500/25 text-amber-300 hover:text-amber-200 font-semibold text-xs transition-all"
                      >
                        <span>Certificate</span>
                        <ArrowUpRight size={13} />
                      </a>
                    </>
                  ) : cred.badgeLink ? (
                    <a
                      href={cred.badgeLink}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-amber-500/15 border border-amber-400/45 hover:bg-amber-500/25 text-amber-300 hover:text-amber-200 font-semibold text-xs transition-all"
                    >
                      <span>View Badge</span>
                      <ArrowUpRight size={13} />
                    </a>
                  ) : cred.link ? (
                    <a
                      href={cred.link}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-amber-500/15 border border-amber-400/45 hover:bg-amber-500/25 text-amber-300 hover:text-amber-200 font-semibold text-xs transition-all"
                    >
                      <span>Certificate</span>
                      <ArrowUpRight size={13} />
                    </a>
                  ) : null}
                </div>
              </div>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}
