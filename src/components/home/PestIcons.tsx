import type { ReactNode } from "react";

/** Small line drawings of the four pests, in the same stroke style as the site's other icons. */
function Icon({ children }: { children: ReactNode }) {
  return (
    <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {children}
    </svg>
  );
}

export const AntIcon = () => (
  <Icon>
    <circle cx="12" cy="5.5" r="2" />
    <ellipse cx="12" cy="10.5" rx="1.5" ry="2.5" />
    <ellipse cx="12" cy="17.5" rx="3" ry="4" />
    <path d="M10.7 4 9 2M13.3 4 15 2M10.5 9.5 7 8 5 5.5M13.5 9.5 17 8l2-2.500M10.500 11 6 12l-2 2M13.500 11l4.500 1 2 2M10.500 12.500 8 15l-1.500 5M13.500 12.500 16 15l1.500 5" />
  </Icon>
);

export const CockroachIcon = () => (
  <Icon>
    <ellipse cx="12" cy="14" rx="4" ry="7" />
    <path d="M8.500 10.500c1-3.500 6-3.500 7 0M12 11v9M11 6.500C9 3 6 2 3.500 3M13 6.500C15 3 18 2 20.500 3M8.200 12 5 10 4 8M15.800 12 19 10l1-2M8 15l-4 1-1 2M16 15l4 1 1 2M9 18.500 6.500 20 6 22.500M15 18.500l2.500 1.500.500 2.500" />
  </Icon>
);

export const TermiteIcon = () => (
  <Icon>
    <circle cx="12" cy="5.500" r="2.700" />
    <rect x="9.800" y="8.200" width="4.400" height="3.600" rx="1.800" />
    <ellipse cx="12" cy="17" rx="3.600" ry="5.200" />
    <path d="M8.700 15.500h6.600M8.500 18.500h7M10.500 3.200 8.500 1.500M13.500 3.200l2-1.700M9.800 9.500 6 8 4.500 6M14.200 9.500 18 8l1.500-2M9.800 10.800 5.500 12l-1.500 2.500M14.200 10.800l4.300 1.200 1.500 2.500M9 13l-3 3-.500 3.500M15 13l3 3 .500 3.500" />
  </Icon>
);

export const MosquitoIcon = () => (
  <Icon>
    <circle cx="12" cy="7" r="1.600" />
    <ellipse cx="12" cy="10.500" rx="1.600" ry="1.900" />
    <ellipse cx="12" cy="16.500" rx="1.500" ry="4.200" />
    <path d="M12 5.400V1.500M10.800 6 9 4M13.200 6 15 4M10.600 11.500C6 13 3 17 3.500 18.500c1 1.500 5-1.500 7.300-6M13.400 11.500C18 13 21 17 20.500 18.500c-1 1.500-5-1.500-7.300-6M10.500 9.500 6.500 8 3 10M13.500 9.500l4-1.500 3.500 2M10.800 12.300 7 20l-1 3M13.200 12.300 17 20l1 3" />
  </Icon>
);
