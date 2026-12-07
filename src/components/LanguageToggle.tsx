import React, { useId } from "react";
import { useLanguage } from "@/contexts/LanguageContext";

const GeorgiaFlag: React.FC = () => (
  <svg viewBox="0 0 30 20" className="h-full w-full" aria-hidden="true">
    <rect width="30" height="20" fill="#fff" />
    <path d="M15 0v20M0 10h30" stroke="#e8112d" strokeWidth="4" />
    <path
      d="M6.25 2.25v3M4.75 3.75h3M23.75 2.25v3M22.25 3.75h3M6.25 14.75v3M4.75 16.25h3M23.75 14.75v3M22.25 16.25h3"
      stroke="#e8112d"
      strokeWidth="1.2"
    />
  </svg>
);

const UkFlag: React.FC = () => {
  const id = useId();
  return (
    <svg viewBox="0 0 60 30" preserveAspectRatio="none" className="h-full w-full" aria-hidden="true">
      <clipPath id={`${id}-s`}>
        <path d="M0,0 v30 h60 v-30 z" />
      </clipPath>
      <clipPath id={`${id}-t`}>
        <path d="M30,15 h30 v15 z v15 h-30 z h-30 v-15 z v-15 h30 z" />
      </clipPath>
      <g clipPath={`url(#${id}-s)`}>
        <path d="M0,0 v30 h60 v-30 z" fill="#012169" />
        <path d="M0,0 L60,30 M60,0 L0,30" stroke="#fff" strokeWidth="6" />
        <path d="M0,0 L60,30 M60,0 L0,30" clipPath={`url(#${id}-t)`} stroke="#C8102E" strokeWidth="4" />
        <path d="M30,0 v30 M0,15 h60" stroke="#fff" strokeWidth="10" />
        <path d="M30,0 v30 M0,15 h60" stroke="#C8102E" strokeWidth="6" />
      </g>
    </svg>
  );
};

/** Shows the flag of the language the click switches to. */
const LanguageToggle: React.FC = () => {
  const { language, changeLanguage } = useLanguage();
  const next = language === "en" ? "ka" : "en";
  const label = next === "ka" ? "ქართული" : "English";

  return (
    <button
      type="button"
      onClick={() => changeLanguage(next)}
      aria-label={label}
      title={label}
      className="flex items-center justify-center rounded-full p-2 text-gray-700 hover:bg-black/5 focus:outline-none dark:text-gray-300 dark:hover:bg-white/5"
    >
      <span className="block h-4 w-6 overflow-hidden rounded-[3px] shadow-sm ring-1 ring-black/15">
        {next === "ka" ? <GeorgiaFlag /> : <UkFlag />}
      </span>
    </button>
  );
};

export default LanguageToggle;
