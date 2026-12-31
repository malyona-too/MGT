const paths = {
  brand: "M5 3L19 11L13 13L10 20Z",
  dashboard: "M3 3h7v7h-7zM14 3h7v7h-7zM14 14h7v7h-7zM3 14h7v7h-7z",
  chart: "M3 3V21H21M8 17V13M13 17V8M18 17V5",
  settings: "M4 7H13M19 7H20M13 7a3 3 0 1 0 6 0a3 3 0 1 0-6 0M4 17H5M11 17H20M5 17a3 3 0 1 0 6 0a3 3 0 1 0-6 0",
  logout: "M9 21H5C3.9 21 3 20.1 3 19V5C3 3.9 3.9 3 5 3H9M16 17L21 12L16 7M21 12H9",
  open: "M6 9L12 15L18 9",
  previous: "M15 18L9 12L15 6",
  next: "M9 18L15 12L9 6",
  shield: "M12 3L20 6V12C20 16.5 16.8 19.8 12 21C7.2 19.8 4 16.5 4 12V6Z",
  back: "M19 12H5M12 19L5 12L12 5",
  edit: "M16.5 3.5C17.33 2.67 18.67 2.67 19.5 3.5C20.33 4.33 20.33 5.67 19.5 6.5L7 19L3 20L4 16ZM14 6L17 9",
  add: "M12 5V19M5 12H19",
  email: "M3 5h18v14h-18zM3 7L12 13L21 7",
  password: "M5 11h14v10h-14zM8 11V7C8 4.79 9.79 3 12 3C14.21 3 16 4.79 16 7V11",
  eye: "M2 12C2 12 6 5 12 5C18 5 22 12 22 12C22 12 18 19 12 19C6 19 2 12 2 12M9 12a3 3 0 1 0 6 0a3 3 0 1 0-6 0",
  trash: "M4 6H20M9 6V4H15V6M6 6L7 20H17L18 6M10 11V16M14 11V16",
};

export type IconName = keyof typeof paths;

export function Icon({ name, className = "" }: { name: IconName; className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      className={`size-6 shrink-0 ${className}`}
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
    >
      <path d={paths[name]} />
    </svg>
  );
}
