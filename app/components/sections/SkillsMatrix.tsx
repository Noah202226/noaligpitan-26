"use client";
import React from "react";
import { motion } from "framer-motion";
import { Database, Layout, Server, Workflow, Wrench } from "lucide-react";
import { UNIFIED_DATA } from "@/app/lib/data";

type TierTone = "amber" | "sky" | "emerald";

const TIER_STYLES: Record<TierTone, string> = {
  amber:
    "text-amber-300 bg-amber-500/12 border-amber-400/35",
  sky: "text-sky-300 bg-sky-500/12 border-sky-400/30",
  emerald:
    "text-emerald-300 bg-emerald-500/10 border-emerald-400/30",
};

const SkillsMatrix = () => {
  const skillGroups: {
    category: string;
    tier: string;
    tone: TierTone;
    focus: string;
    icon: React.ReactNode;
    skills: string[];
  }[] = [
    {
      category: "Automation & AI",
      tier: "Core Specialty",
      tone: "amber",
      focus: "n8n pipelines, LLM assistants, webhooks & Google Workspace sync",
      icon: <Workflow size={17} className="text-amber-300" />,
      skills: UNIFIED_DATA.stack.automation_ai,
    },
    {
      category: "Frontend Architecture",
      tier: "Primary Stack",
      tone: "sky",
      focus: "App Router web apps, installable PWAs & desktop interfaces",
      icon: <Layout size={17} className="text-sky-300" />,
      skills: UNIFIED_DATA.stack.frontend,
    },
    {
      category: "Backend & API Design",
      tier: "Production",
      tone: "emerald",
      focus: "REST services, auth flows, webhooks & automated notifications",
      icon: <Server size={17} className="text-emerald-300" />,
      skills: UNIFIED_DATA.stack.backend,
    },
    {
      category: "Database & BaaS",
      tier: "Production",
      tone: "emerald",
      focus: "Real-time cloud backends, document stores & multi-tenant data",
      icon: <Database size={17} className="text-emerald-300" />,
      skills: UNIFIED_DATA.stack.database,
    },
    {
      category: "Tools & Platforms",
      tier: "Daily Driver",
      tone: "sky",
      focus: "Version control, auth, custom CMS & client operations platforms",
      icon: <Wrench size={17} className="text-sky-300" />,
      skills: UNIFIED_DATA.stack.tools,
    },
  ];

  return (
    <div className="w-full space-y-6">
      {/* CORE OPERATIONAL CAPABILITIES */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
        {UNIFIED_DATA.capabilities.map((cap, idx) => (
          <motion.div
            key={cap.title}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: idx * 0.04 }}
            className="p-4 rounded-xl bg-sky-500/8 border border-sky-400/25 space-y-1.5"
          >
            <p className="font-display text-sm font-bold text-sky-300 tracking-tight">
              {cap.title}
            </p>
            <p className="text-sm text-slate-300 leading-relaxed">
              {cap.detail}
            </p>
          </motion.div>
        ))}
      </div>

      {/* TECHNICAL STACK MODULES */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {skillGroups.map((group, idx) => (
          <motion.div
            key={group.category}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: idx * 0.05 }}
            className={`p-5 rounded-xl border border-slate-700/60 bg-slate-800/55 hover:border-sky-400/45 hover:bg-slate-800/75 transition-all group space-y-3.5 ${
              idx === skillGroups.length - 1 ? "md:col-span-2" : ""
            }`}
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-start gap-3 min-w-0">
                <div className="w-9 h-9 rounded-lg bg-slate-900/85 border border-slate-700/75 flex items-center justify-center shrink-0 mt-0.5">
                  {group.icon}
                </div>
                <div className="min-w-0">
                  <h3 className="font-display text-base font-bold text-slate-50 group-hover:text-sky-300 transition-colors leading-snug">
                    {group.category}
                  </h3>
                  <p className="text-xs text-slate-400 mt-0.5 leading-snug">
                    {group.focus}
                  </p>
                </div>
              </div>

              <span
                className={`shrink-0 font-mono text-[11px] font-semibold px-2.5 py-1 rounded-md border ${TIER_STYLES[group.tone]}`}
              >
                {group.tier}
              </span>
            </div>

            <div className="flex flex-wrap gap-2 pt-0.5">
              {group.skills.map((skill) => (
                <span
                  key={skill}
                  className="px-2.5 py-1 font-mono text-xs text-slate-200 bg-slate-900/75 border border-slate-700/70 rounded-md hover:border-sky-400/50 hover:text-white transition-colors"
                >
                  {skill}
                </span>
              ))}
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
};

export default SkillsMatrix;
