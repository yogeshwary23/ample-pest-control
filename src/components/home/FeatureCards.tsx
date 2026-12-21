import type { ReactNode } from "react";

/** Line icons drawn for these four cards; they take the text colour. */
function Icon({ children }: { children: ReactNode }) {
  return (
    <svg viewBox="0 0 64 64" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {children}
    </svg>
  );
}

const BuildingIcon = () => (
  <Icon>
    <path d="M4 56h56M30 56V8h26v48M8 56V37l13-11 13 11v19M17 56V44h8v12" />
    <path d="M37 16h4M47 16h4M37 26h4M47 26h4M37 36h4M47 36h4M37 46h4M47 46h4" />
  </Icon>
);

const SprayerIcon = () => (
  <Icon>
    <path d="M12 26q0-6 6-6h14q6 0 6 6v28q0 4-4 4H16q-4 0-4-4zM19 20v-8h12v8M19 12h-7l-3 6M31 12h7v5" />
    <path d="M19 46c0-9 6-13 14-13 0 9-5 14-14 13zm0 0 7-7" />
    <path d="M45 10h.01M51 7h.01M51 15h.01M57 11h.01M57 20h.01M46 19h.01" strokeWidth="4" />
  </Icon>
);

const RupeeHandIcon = () => (
  <Icon>
    <circle cx="34" cy="18" r="14" />
    <path d="M28 12h12M28 17h12M30 12c9 0 9 10 0 10l8 7" strokeWidth="2.6" />
    <path d="M5 40h8v19H5zM13 43c7-5 12-4 18-1h7c5 0 5 7 0 7H27M42 47l11-7c5-3 9 3 4 7L42 57c-3 2-6 2-9 1l-20-3" />
  </Icon>
);

const CustomersIcon = () => (
  <Icon>
    <circle cx="30" cy="15" r="8" />
    <circle cx="13" cy="21" r="6" />
    <circle cx="48" cy="21" r="6" />
    <path d="M18 42c0-9 4-13 12-13 6 0 10 3 11 8M3 46c0-9 3-13 10-13 3 0 5 1 7 2M52 33c5 1 8 4 9 9" />
    <path d="M45 33l13 5v8c0 8-6 12-13 15-7-3-13-7-13-15v-8z" fill="var(--white)" />
    <path d="M45 53l-6-6c-3-4 2-9 6-4 4-5 9 0 6 4z" fill="currentColor" strokeWidth="1.5" />
  </Icon>
);

const FEATURES = [
  { Icon: BuildingIcon, title: "Residential & Commercial", text: "Homes, societies and businesses" },
  { Icon: SprayerIcon, title: "Modern Methods", text: "Matched to the pest and the place" },
  { Icon: RupeeHandIcon, title: "Affordable Options", text: "Practical choices for your need" },
  { Icon: CustomersIcon, title: "Customer Focused", text: "We listen before we recommend" },
];

export function FeatureCards() {
  return (
    <div className="features">
      <ul className="features-list">
        {FEATURES.map(({ Icon: FeatureIcon, title, text }) => (
          <li key={title} className="feature">
            <span className="feature-icon"><FeatureIcon /></span>
            <h2>{title}</h2>
            <p>{text}</p>
            <svg className="feature-wave" viewBox="0 0 160 56" preserveAspectRatio="none" aria-hidden="true">
              <path d="M0 56C54 52 92 4 160 2v54z" fill="var(--lime)" />
              <path d="M48 56C90 50 112 24 160 22v34z" fill="#5f9e1f" />
            </svg>
          </li>
        ))}
      </ul>
    </div>
  );
}
